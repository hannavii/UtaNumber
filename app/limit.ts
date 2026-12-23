import { randomUUID } from "node:crypto";
import { privateMode } from "./access.ts";

export class LimitError extends Error {
  status: number;
  seconds: number;
  constructor(message: string, status = 503, seconds = 0) {
    super(message);
    this.status = status;
    this.seconds = seconds;
  }
}
const unavailable = () =>
  new LimitError(
    "공동 요청 제한을 확인할 수 없습니다. Redis 연결과 설정을 확인하세요.",
  );
type Run = (script: string, keys: string[], args: string[]) => Promise<number>;
const redis: Run = async (script, keys, args) => {
  const endpoint =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (
    !endpoint ||
    !token ||
    !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.upstash\.io\/?$/i.test(endpoint)
  )
    throw unavailable();
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        "EVAL",
        script,
        String(keys.length),
        ...keys,
        ...args,
      ]),
      signal: AbortSignal.timeout(2500),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw unavailable();
    const data = await response.json();
    if (data.error || !Number.isSafeInteger(data.result)) throw unavailable();
    return data.result;
  } catch {
    throw unavailable();
  }
};
// All keys for one host share a Redis cluster hash slot. Only anonymous
// counters, a lease token and TTLs cross this boundary.
const acquire = `
local delay=redis.call("PTTL",KEYS[1])
if delay>=0 then return -delay-1 end
if redis.call("EXISTS",KEYS[2])==1 then return -1 end
for i=3,4 do
 if tonumber(redis.call("GET",KEYS[i]) or "0")>=tonumber(ARGV[i]) then
  return -math.max(1,redis.call("PTTL",KEYS[i]))-1
 end
end
local gap=redis.call("PTTL",KEYS[5])
if gap>=0 then return gap+1 end
redis.call("SET",KEYS[2],ARGV[1],"PX",30000)
redis.call("SET",KEYS[5],"1","PX",ARGV[2])
if redis.call("INCR",KEYS[3])==1 then redis.call("EXPIRE",KEYS[3],60) end
if redis.call("INCR",KEYS[4])==1 then redis.call("EXPIRE",KEYS[4],86400) end
return 0`;
const finish = `
local ms=tonumber(ARGV[2])
if ms>0 and ms>redis.call("PTTL",KEYS[1]) then redis.call("SET",KEYS[1],"1","PX",ms) end
if redis.call("GET",KEYS[2])==ARGV[1] then return redis.call("DEL",KEYS[2]) end
return 0`;
function busy(ms: number) {
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  return new LimitError(
    ms === 0
      ? "진행 중인 조회가 끝난 뒤 다시 시도하세요."
      : seconds + "초 후 다시 조회하세요.",
    429,
    seconds,
  );
}
export async function reserve(host: string, run: Run = redis) {
  const keys = ["pause", "lease", "minute", "day", "gap"].map(
    (k) => "{uta:" + host + "}:" + k,
  );
  const id = randomUUID();
  const take = () => run(acquire, keys, [id, "1500", "12", "120"]);
  let delay = await take();
  if (delay > 0 && delay <= 1501) {
    await new Promise((resolve) => setTimeout(resolve, delay + 20));
    delay = await take();
  }
  if (delay !== 0) throw busy(delay < 0 ? -delay - 1 : delay);
  return async (ms: number) => {
    if ((await run(finish, keys, [id, String(ms)])) !== 1) throw unavailable();
  };
}
const active = new Set<string>(),
  next = new Map<string, number>();
export async function permit(host: string) {
  if (privateMode()) return reserve(host);
  if (active.has(host)) throw busy(0);
  const wait = (next.get(host) ?? 0) - Date.now();
  if (wait > 1500) throw busy(wait);
  active.add(host);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait + 10));
  next.set(host, Date.now() + 1500);
  return async (ms: number) => {
    active.delete(host);
    if (ms) next.set(host, Date.now() + ms);
  };
}
export function pauseFor(status: number, retry: string | null) {
  const wait =
    retry && /^\d+$/.test(retry)
      ? Number(retry) * 1000
      : Date.parse(retry ?? "") - Date.now();
  const minimum =
    status === 403
      ? 3600000
      : status === 429 || status === 503
        ? 60000
        : status >= 500
          ? 10000
          : 0;
  return Math.max(minimum, Number.isSafeInteger(wait) ? wait : 0);
}
