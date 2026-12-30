const names: Record<string, string> = {
  "ポップス・アレンジ": "팝 편곡",
  "ディスコ・アレンジ": "디스코 편곡",
  "デュエット・バージョン": "듀엣",
  オートボーカルエフェクト: "자동 보컬 효과",
  レコおと: "레코오토",
  歌唱指導: "가창 지도",
  本人映像: "본인 영상",
  アニメカラオケ: "애니메이션 영상",
  アニメ映像: "애니메이션 영상",
  生演奏: "라이브 연주",
  LIVEカラオケ: "라이브 영상",
  ギタナビ: "기타 내비",
  ボーカルアシスト: "보컬 보조",
  ガイドボーカル入り: "가이드 보컬",
  "ハモリ☆デラックス": "화음 가이드",
  SHOW劇クリップ: "SHOW극 클립",
  本人歌唱映像: "본인 가창 영상",
};
export function versionLabel(title: string, standard: string) {
  const tags = Array.from(
    title.matchAll(/《([^》]+)》/g),
    (m) => names[m[1]] ?? m[1],
  );
  if (/アニメ映像/.test(title)) tags.push("애니메이션 영상");
  if (/本人映像|\[music video\]/i.test(title)) tags.push("본인 영상");
  if (/movie ver\./i.test(title)) tags.push("영화 버전");
  if (/original ver\./i.test(title)) tags.push("오리지널 버전");
  if (/TVサイズ/.test(title)) tags.push("TV 버전");
  if (/サビカラ/.test(title)) tags.push("후렴 버전");
  if (tags.length) return [...new Set(tags)].join(" · ");
  return title === standard ? "일반 반주" : "별도 버전";
}

// Only strip recognized trailing version markers, never arbitrary subtitles.
export const baseTitle = (s: string) =>
  s
    .normalize("NFKC")
    .replace(
      /(?:\s*(?:《[^》]+》|\[(?:music video|original ver\.|live at [^\]]+)\]|\(movie ver\.\)))+$/i,
      "",
    )
    .trim();
export const titleKey = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "");
export function titleRank(title: string, query: string) {
  const key = titleKey(query);
  if (titleKey(title.replace(/\s*\(movie ver\.\)$/i, "")) === key) return 0;
  if (titleKey(baseTitle(title)) === key) return 1;
  return 2;
}

// TJ appends tie-in credits in parentheses. Do not treat unrelated partial
// matches as numbers for a song explicitly selected at JOYSOUND.
export function matchesTJ(title: string, selected: string) {
  const target = titleKey(baseTitle(selected));
  const clean = title.normalize("NFKC").replace(/^.*?전용곡\s*/, "");
  return (
    !!target &&
    (titleKey(clean) === target || titleKey(clean.split("(")[0]) === target)
  );
}
