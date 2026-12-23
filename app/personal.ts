import Papa from "papaparse";
import { normalize, services, type Service } from "./catalog.ts";

export const fields = [
  "title",
  "artist",
  "translation",
  "reading",
  ...services,
] as const;
type Field = (typeof fields)[number];
export type Entry = Record<Field, string> & { id: string };
export type Backup = {
  version: 1;
  songs: Entry[];
  stars: string[];
  aliases: Record<string, string>;
  recent: string[];
};
export const empty: Backup = {
  version: 1,
  songs: [],
  stars: [],
  aliases: {},
  recent: [],
};
const fail = (reason: string): never => {
  throw Error(reason);
};
function record(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}
const key = (x: Entry) =>
  JSON.stringify([normalize(x.title), normalize(x.artist)]);
function text(x: unknown, max = 200) {
  if (typeof x !== "string" || x.length > max || x.includes("\0"))
    return fail("문자열 형식이나 길이를 확인하세요.");
  return x.trim();
}
export function entry(
  input: unknown,
  id = ("user-" + crypto.randomUUID()) as string,
): Entry {
  if (
    !record(input) ||
    Object.keys(input).some((k) => k !== "id" && !fields.some((f) => f === k))
  )
    return fail("지원하지 않는 필드입니다. 개인 곡 양식을 확인하세요.");
  const result = { id } as Entry;
  for (const field of fields) {
    const value = input[field] === undefined ? "" : text(input[field]);
    if (services.includes(field as Service) && !/^\d{0,20}$/.test(value))
      fail(field + " 번호는 숫자 20자리 이내의 문자열이어야 합니다.");
    result[field] = value;
  }
  if (!normalize(result.title) || !normalize(result.artist))
    fail("원제와 가수를 입력하세요.");
  return result;
}
export function check(songs: Entry[]) {
  const names = new Set(),
    ids = new Set(),
    numbers = new Map();
  for (const s of songs) {
    if (names.has(key(s)) || ids.has(s.id))
      fail("중복 곡입니다. 병합을 이용하세요. " + s.title);
    names.add(key(s));
    ids.add(s.id);
    for (const service of services) {
      if (!s[service]) continue;
      const n = service + ":" + s[service];
      if (numbers.has(n))
        fail(n + " 번호 중복 · " + numbers.get(n) + " / " + s.title);
      numbers.set(n, s.title);
    }
  }
}
export function merge(base: Entry[], incoming: Entry[], preferNew = false) {
  const map = new Map(base.map((s) => [key(s), s]));
  let duplicates = 0,
    conflicts = 0;
  const changes: string[] = [];
  for (const s of incoming) {
    const k = key(s),
      prev = map.get(k);
    if (!prev) {
      map.set(k, s);
      continue;
    }
    duplicates++;
    const next = { ...prev };
    for (const f of fields) {
      if (!s[f] || prev[f] === s[f]) continue;
      if (prev[f]) {
        conflicts++;
        if (changes.length < 8)
          changes.push(s.title + " · " + f + " · " + prev[f] + " → " + s[f]);
      }
      if (!prev[f] || preferNew) next[f] = s[f];
    }
    map.set(k, next);
  }
  const songs = [...map.values()];
  return { songs, duplicates, conflicts, changes };
}
export function readBackup(x: unknown): Backup {
  if (
    !record(x) ||
    x.version !== 1 ||
    !Array.isArray(x.songs) ||
    !Array.isArray(x.stars) ||
    !Array.isArray(x.recent) ||
    !record(x.aliases)
  )
    return fail("지원하지 않는 백업 형식입니다.");
  const songs = x.songs.map((s) => {
    if (
      !record(s) ||
      typeof s.id !== "string" ||
      !/^user-[a-zA-Z0-9-]{1,80}$/.test(s.id)
    )
      return fail("개인 곡 ID 오류");
    return entry(s, s.id);
  });
  check(songs);
  const stars = [...new Set(x.stars.map((v) => text(v)))];
  const aliases = Object.fromEntries(
    Object.entries(x.aliases).map(([k, v]) => [text(k), text(v, 80)]),
  );
  const recent = x.recent.map((v) => text(v)).slice(0, 10);
  return { version: 1, songs, stars, aliases, recent };
}
// Protect spreadsheet formulas, apostrophes and leading zeros on round-trip.
const sensitive = /^[\s\uFEFF]*[=+@'\-＝＋＠－]|^0\d|^\d{15,}$/u;
export function csv(songs: Entry[]) {
  return (
    "\uFEFF" +
    Papa.unparse(
      [
        Array.from(fields),
        ...songs.map((s) =>
          fields.map((f) => (sensitive.test(s[f]) ? "'" + s[f] : s[f])),
        ),
      ],
      { quotes: true },
    )
  );
}
export function parseFile(
  raw: string,
  isCsv: boolean,
): { incoming: Entry[]; backup?: Backup } {
  if (!isCsv) {
    const data: unknown = JSON.parse(raw.replace(/^\uFEFF/, ""));
    if (Array.isArray(data)) return { incoming: data.map((s) => entry(s)) };
    const backup = readBackup(data);
    return { backup, incoming: backup.songs.map((s) => entry(s)) };
  }
  const parsed = Papa.parse<string[]>(raw, {
    delimiter: ",",
    skipEmptyLines: true,
  });
  if (parsed.errors.length) fail("CSV 따옴표와 열 구분을 확인하세요.");
  const [header, ...rows] = parsed.data;
  if (
    !header ||
    !header.includes("title") ||
    !header.includes("artist") ||
    new Set(header).size !== header.length ||
    header.some((k) => !fields.some((f) => f === k))
  )
    fail("CSV 헤더를 확인하세요. title, artist가 필요합니다.");
  return {
    incoming: rows.map((row, i) => {
      if (row.length !== header.length)
        fail("CSV 열 개수 오류 · " + (i + 2) + "행");
      return entry(
        Object.fromEntries(
          header.map((f, j) => {
            const v = row[j];
            return [
              f,
              v.startsWith("'") && sensitive.test(v.slice(1)) ? v.slice(1) : v,
            ];
          }),
        ),
      );
    }),
  };
}
