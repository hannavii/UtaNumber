import type { Song } from "./catalog";

// The source's JOYstandard is the selection number. JOYURL is only a page ID.
export const source =
  "https://github.com/sakurayoru/nanoha_karaoke_search/blob/0e676c48a1a0cce1454eb8c062efbeb1d8289a0e/json/nanoha_song.json";
export type Reference = Song & {
  history?: { standard: string; page: string };
  announcement?: string;
};
const yukari = {
  artist: "田村ゆかり",
  aliases: [],
  artistAliases: ["타무라 유카리", "다무라 유카리", "Tamura Yukari"],
};
export const references: Reference[] = [
  {
    id: "ref-spica",
    title: "星空のSpica",
    translation: "별하늘의 스피카",
    reading: "호시조라노 스피카",
    ...yukari,
    listings: {},
    history: { standard: "162880", page: "103351" },
  },
  {
    id: "ref-plumage",
    title: "微笑みのプルマージュ",
    translation: "미소의 깃털",
    reading: "호호에미노 푸루마주",
    ...yukari,
    readingAliases: ["호호에미노 푸루마쥬"],
    listings: {},
    history: { standard: "199149", page: "232217" },
  },
  {
    id: "ref-innocent",
    title: "innocent starter",
    translation: "순수한 시작자",
    reading: "이노센트 스타터",
    artist: "水樹奈々",
    aliases: [],
    artistAliases: ["미즈키 나나", "Mizuki Nana"],
    listings: {},
    history: { standard: "65127", page: "46789" },
  },
  {
    id: "ref-nani",
    title: "迷響詩酔",
    translation: "",
    reading: "",
    artist: "な～にP",
    aliases: [],
    artistAliases: ["나니P"],
    listings: {},
    announcement:
      "https://github.com/niusounds/na-ni-p/blob/1b9e39c830816b186d8af89646a23261ebeb496c/README.md",
  },
];
