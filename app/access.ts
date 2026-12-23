import { createHash, timingSafeEqual } from "node:crypto";

export const privateMode = () =>
  Boolean(process.env.VERCEL || process.env.UTA_PRIVATE === "1");
export function access(request: Request) {
  if (!privateMode()) return null;
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  const secret = process.env.UTA_PASSWORD;
  const deny = (
    error: string,
    status: number,
    extra: Record<string, string> = {},
  ) => Response.json({ error }, { status, headers: { ...headers, ...extra } });
  if (!secret || !/^[-A-Za-z0-9_]{32,128}$/.test(secret))
    return deny("개인 비밀번호 설정이 필요합니다.", 503);
  const digest = (s: string) => createHash("sha256").update(s).digest();
  const expected = "Basic " + Buffer.from("uta:" + secret).toString("base64");
  if (
    !timingSafeEqual(
      digest(request.headers.get("authorization") ?? ""),
      digest(expected),
    )
  )
    return deny("로그인이 필요합니다.", 401, {
      "WWW-Authenticate": 'Basic realm="UtaNumber"',
    });
  return null;
}

export function servicesEnabled() {
  const mode = privateMode() ? process.env.UTA_ALLOW_LIVE : "1";
  return {
    tj: mode === "1" || mode === "tj",
    joy: mode === "1" || mode === "joy",
  };
}
