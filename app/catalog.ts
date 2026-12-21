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
  listings: Partial<Record<Service, Listing>>;
};
export function normalize(s: string) {
  return s
    .normalize("NFKC")
    .toLowerCase()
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
export function search<T extends Song>(
  songs: T[],
  query: string,
  service?: Service,
  extra?: (s: T) => string[],
) {
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  if (query.trim() && !words.length) return [];
  return songs.filter((s) => {
    const fields = [
      s.title,
      s.translation,
      s.reading,
      s.artist,
      ...s.aliases,
      ...Object.entries(s.listings).flatMap(([key, l]) =>
        (!service || service === key) && l.status === "수록" && l.number
          ? [l.number]
          : [],
      ),
      ...(extra?.(s) ?? []),
    ].map(normalize);
    return (
      (!service || s.listings[service]?.status === "수록") &&
      words.every((w) => fields.some((f) => f.includes(w)))
    );
  });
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
    aliases: ["츠키노에키", "달의 역"],
    listings: {},
  },
  {
    id: "demo-2",
    title: "星の手紙",
    translation: "별의 편지",
    reading: "호시노 테가미",
    artist: "春色便",
    aliases: ["하루이로빈"],
    listings: {},
  },
];
