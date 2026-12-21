export const services = [
  "TJ",
  "JOYSOUND 업소용",
  "PS4",
  "PS5",
  "마네키네코 한국",
] as const;
export type Service = (typeof services)[number];
type Evidence = {
  source: string;
  checked: string;
  permission: string;
  branch?: string;
};
type Listing =
  | (({ status: "수록"; number?: string } | { status: "미수록" }) & Evidence)
  | { status: "조회 실패" }
  | { status: "미확인" };
export type Song = {
  id: string;
  title: string;
  translation: string;
  reading: string;
  artist: string;
  aliases: string[];
  artistAliases?: string[];
  readingAliases?: string[];
  listings: Partial<Record<Service, Listing>>;
};
export function normalize(s: string) {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/[\s\p{P}]/gu, "");
}
export function validate(songs: Song[]) {
  const ids = new Set<string>(),
    identities = new Set<string>(),
    numbers = new Set<string>();
  for (const s of songs) {
    const key = [s.title, s.artist].map(normalize).join("|");
    if (
      !s.id.trim() ||
      s.id !== s.id.trim() ||
      /^(demo|ref)-/.test(s.id) ||
      typeof s.translation !== "string" ||
      typeof s.reading !== "string" ||
      !Array.isArray(s.aliases) ||
      !s.aliases.every((x) => typeof x === "string") ||
      [s.artistAliases, s.readingAliases].some((list) =>
        list !== undefined && (!Array.isArray(list) ||
          !list.every((x) => typeof x === "string"))) ||
      !normalize(s.title) ||
      !normalize(s.artist) ||
      ids.has(s.id) ||
      identities.has(key)
    )
      throw Error("곡 식별자 또는 제목·가수 중복/누락");
    ids.add(s.id);
    identities.add(key);
    let verified = false;
    for (const [name, l] of Object.entries(s.listings)) {
      if (!services.includes(name as Service)) throw Error("서비스 오류");
      if (l.status === "미확인" || l.status === "조회 실패") {
        if (Object.keys(l).length !== 1) throw Error("미검증 번호");
        continue;
      }
      if (
        !["수록", "미수록"].includes(l.status) ||
        typeof l.source !== "string" ||
        new URL(l.source).protocol !== "https:" ||
        new URL(l.source).username ||
        new URL(l.source).password ||
        typeof l.checked !== "string" ||
        !l.permission.trim() ||
        !/^\d{4}-\d\d-\d\d$/.test(l.checked) ||
        new Date(l.checked).toISOString().slice(0, 10) !== l.checked ||
        Date.parse(l.checked) > Date.now() ||
        (name === "마네키네코 한국" && !l.branch?.trim())
      )
        throw Error("검증 근거 오류");
      verified = true;
      if ("number" in l) {
        const k = name + ":" + l.number;
        if (
          l.status !== "수록" ||
          typeof l.number !== "string" ||
          !/^\d+$/.test(l.number) ||
          numbers.has(k)
        )
          throw Error("번호 오류 또는 중복");
        numbers.add(k);
      }
    }
    if (!verified) throw Error("검증된 서비스 없음");
  }
  return songs;
}
export const scopes = ["통합", "원제", "번역", "발음", "가수"] as const;
export type Scope = (typeof scopes)[number];

// NFKC converts compatibility jamo to leading consonants.
function initials(value: string) {
  return value.replace(/[가-힣]/g, (c) =>
    String.fromCharCode(0x1100 + Math.floor((c.charCodeAt(0) - 0xac00) / 588)),
  );
}

export function search<T extends Song>(
  songs: T[],
  query: string,
  service?: Service,
  extra?: (s: T) => string[],
  scope: Scope = "통합",
) {
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  if (query.trim() && !words.length) return [];
  const ranked: { song: T; score: number }[] = [];
  for (const s of songs) {
    if (service && s.listings[service]?.status !== "수록") continue;
    const fields = {
      원제: [s.title],
      번역: [s.translation],
      발음: [s.reading, ...(s.readingAliases ?? [])],
      가수: [s.artist, ...(s.artistAliases ?? [])],
    };
    const values = scope === "통합" ? [
      ...Object.values(fields).flat(), ...s.aliases,
      ...Object.entries(s.listings).flatMap(([key, l]) =>
        (!service || service === key) && l.status === "수록" && l.number
          ? [l.number] : [],
      ),
      ...(extra?.(s) ?? []),
    ] : fields[scope];
    const keys = values.map(normalize).filter(Boolean);
    const matches = words.every((w) => keys.some((k) =>
      k.includes(w) || (/^[ᄀ-ᄒ]+$/u.test(w) && initials(k).includes(w)),
    ));
    if (matches) {
      const phrase = words.join("");
      const score = keys.includes(phrase) ? 2 : keys.some(k => k.startsWith(phrase)) ? 1 : 0;
      ranked.push({ song: s, score });
    }
  }
  return ranked.sort((a, b) => b.score - a.score).map(({ song }) => song);
}
import records from "./verified.json" with { type: "json" };
export const catalog = validate(records as Song[]);
export const samples: Song[] = [
  {
    id: "demo-1",
    title: "青い夜",
    translation: "푸른 밤",
    reading: "아오이 요루",
    artist: "月の駅",
    aliases: [],
    artistAliases: ["츠키노에키", "달의 역"],
    listings: {},
  },
  {
    id: "demo-2",
    title: "星の手紙",
    translation: "별의 편지",
    reading: "호시노 테가미",
    artist: "春色便",
    aliases: [],
    artistAliases: ["하루이로빈"],
    listings: {},
  },
];
