import { EnvHttpProxyAgent, fetch } from "undici";
import { permit, pauseFor } from "./limit.ts";
import { normalizeName } from "./meaning.ts";
const dispatcher = new EnvHttpProxyAgent();
type Row = {
  title?: string;
  aliases?: { name?: string }[];
  "artist-credit"?: {
    name?: string;
    artist?: { name?: string; aliases?: { name?: string }[] };
  }[];
  releases?: { media?: { track?: { title?: string }[] }[] }[];
};
export function recordings(data: unknown, input: string, artist: string) {
  const rows = (data as { recordings?: Row[] })?.recordings;
  if (!normalizeName(input) || !Array.isArray(rows)) return [];
  const matches = new Map<string, { title: string; artist: string }>();
  for (const row of rows) {
    const primary = row["artist-credit"]?.[0];
    const credit = primary?.artist?.name || primary?.name;
    const namesForArtist = [
      credit,
      primary?.name,
      ...(primary?.artist?.aliases ?? []).map((a) => a.name),
    ];
    if (
      !credit ||
      !normalizeName(credit) ||
      (artist &&
        !namesForArtist.some(
          (n) => n && normalizeName(n) === normalizeName(artist),
        ))
    )
      continue;
    const names = [row.title, ...(row.aliases ?? []).map((a) => a.name)];
    for (const release of row.releases ?? [])
      for (const medium of release.media ?? [])
        for (const track of medium.track ?? []) names.push(track.title);
    if (!names.some((n) => n && normalizeName(n) === normalizeName(input)))
      continue;
    for (const title of names) {
      if (!title || title.length > 100 || !/[ぁ-ヿ一-龯]/.test(title)) continue;
      matches.set(JSON.stringify([title, credit]), { title, artist: credit });
    }
  }
  return [...matches.values()];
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
