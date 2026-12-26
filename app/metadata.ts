import { EnvHttpProxyAgent, fetch } from "undici";
import { permit, pauseFor } from "./limit.ts";
import { normalizeName } from "./meaning.ts";
const dispatcher = new EnvHttpProxyAgent();
type Row = {
  title?: string;
  aliases?: { name?: string }[];
  "artist-credit"?: { name?: string }[];
};
export function recordings(data: unknown, input: string, artist: string) {
  const rows = (data as { recordings?: Row[] })?.recordings;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((r) => {
    const title = r.title,
      credit = r["artist-credit"]?.[0]?.name;
    if (!title || !credit || title.length > 100 || !/[ぁ-ヿ一-龯]/.test(title))
      return [];
    if (artist && normalizeName(credit) !== normalizeName(artist)) return [];
    if (
      ![title, ...(r.aliases ?? []).map((a) => a.name)].some(
        (t) => t && normalizeName(t) === normalizeName(input),
      )
    )
      return [];
    return [{ title, artist: credit }];
  });
}
const pending = new Map<string, Promise<ReturnType<typeof recordings>>>();
export function metadata(title: string, artist: string) {
  const url = new URL("https://musicbrainz.org/ws/2/recording/");
  const quote = (s: string) => '"' + s.replace(/["\\]/g, " ") + '"';
  url.search = new URLSearchParams({
    query:
      "recording:" +
      quote(title) +
      (artist ? " AND artist:" + quote(artist) : ""),
    limit: "10",
    fmt: "json",
  }).toString();
  const old = pending.get(url.href);
  if (old) return old;
  const job = lookup().finally(() => pending.delete(url.href));
  pending.set(url.href, job);
  return job;
  async function lookup() {
    const done = await permit(url.hostname);
    let pause = 0;
    try {
      const response = await fetch(url, {
        dispatcher,
        signal: AbortSignal.timeout(3200),
        redirect: "error",
        cache: "no-store",
        headers: {
          "User-Agent": "UtaNumber/1.0 (https://github.com/hannavii/UtaNumber)",
        },
      });
      pause = pauseFor(response.status, response.headers.get("retry-after"));
      if (!response.ok) {
        await response.body?.cancel();
        return [];
      }
      return recordings(await response.json(), title, artist);
    } catch {
      pause = Math.max(pause, 10000);
      return [];
    } finally {
      await done(pause);
    }
  }
}
