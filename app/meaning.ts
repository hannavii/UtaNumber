import glossary from "../lexicon/ja.json" with { type: "json" };
import { words, readings, phonetic } from "./query.ts";
import { hiragana, splitReading, verbStem } from "./language.ts";

// Concepts and productive predicates, independent of recordings and artists.
const concepts: Record<string, string> = {
  ...words,
  목숨: "命",
  생명: "命",
  삶: "命",
  인생: "人生",
  세상: "世界",
  한여름: "真夏",
  여름한복판: "真夏",
  소나기: "通り雨",
  지나가는비: "通り雨",
  여우비: "天気雨",
  지구: "地球",
  최후: "最後",
  끝: "終わり",
  고백: "告白",
  태양계: "太陽系",
  디스코: "ディスコ",
  포화: "飽和",
  그: "あの",
  저: "あの",
  그날: "あの日",
  네가: "君の",
  니가: "君の",
  너가: "君の",
  네: "君の",
  너는: "君は",
  내: "僕の",
  얘기: "物語",
  스토리: "物語",
  알리는: "告げる",
  알리다: "告げる",
  고하는: "告げる",
  고하다: "告げる",
  전하는: "伝える",
  달려: "駆ける",
  달린다: "駆ける",
  달려가다: "駆ける",
  달리기: "駆ける",
  질주하다: "駆ける",
  하는: "する",
  한다: "する",
  하다: "する",
  된다: "する",
  되어: "して",
  모르고있는: "知らない",
  알지못하는: "知らない",
  모른다: "知らない",
  알고있는: "知っている",
  몰랐던: "知らなかった",
  내리는: "降る",
  떠나는: "去る",
  에게: "に",
  한테: "に",
  으로: "に",
  로: "に",
  은: "は",
  는: "は",
  에서: "で",
  처럼: "ように",
  에게서: "に",
  미움받다: "嫌われる",
  미움받는: "嫌われる",
  미움받: "嫌われ",
  미움받고: "嫌われて",
  미움을받고: "嫌われて",
  미워하고: "嫌って",
  빠져: "落ちて",
  빠지고: "落ちて",
  빠졌다: "落ちた",
  있다: "いる",
  있어: "いる",
  있다네: "いる",
  있어요: "いる",
  있습니다: "いる",
  마음에드는: "気に入る",
  마음에들다: "気に入る",
  마음에드시다: "お気に召す",
  마음에드시는: "お気に召す",
  뜻: "意",
  원하는: "望む",
  좋아하는: "好きな",
  대로: "まま",
  그대로: "そのまま",
  방법: "方法",
  방식: "方",
  먹다: "食べる",
  먹는: "食べる",
  먹기: "食べる",
  먹어: "食べて",
  쓰는: "書く",
  보는: "見る",
  사는: "生きる",
  걷는: "歩く",
  웃는: "笑う",
  읽는: "読む",
  만드는: "作る",
  사람: "人",
  소녀: "少女",
  소년: "少年",
  영웅: "英雄",
  시대: "時代",
  불: "火",
  이유: "理由",
  행복: "幸せ",
  life: "命",
  eat: "食べる",
  write: "書く",
  live: "生きる",
  love: "恋",
  summer: "夏",
  night: "夜",
  spring: "春",
  winter: "冬",
  world: "世界",
  song: "歌",
  dream: "夢",
  rain: "雨",
  star: "星",
  moon: "月",
  sun: "太陽",
  sky: "空",
  heart: "心",
  light: "光",
  flower: "花",
};
const mora = new Map<string, string>();
const canon = (s: string) =>
  hiragana(s)
    .replace(/ー/g, "")
    .replace(/([こごそぞとどのほもよろょゅ])う/g, "$1");
for (const word of Object.values(concepts)) {
  if (!/[一-龯]/.test(word)) continue;
  const sound = canon(splitReading(word));
  if (sound.length >= 2 && !mora.has(sound)) mora.set(sound, word);
}
for (const [ko, ja] of Object.entries(readings))
  if (phonetic(ko)) mora.set(canon(phonetic(ko)), ja);
for (const [ja, sound] of Object.entries({
  お気に召す: "おきにめす",
  気: "き",
  召す: "めす",
  まま: "まま",
  の: "の",
  を: "を",
  に: "に",
  は: "は",
  が: "が",
  食べ: "たべ",
  方: "かた",
  知らない: "しらない",
  嫌われて: "きらわれて",
  いる: "いる",
  落ちて: "おちて",
  する: "する",
  あの: "あの",
  通り雨: "とおりあめ",
  デスコ: "ですこ",
  て: "て",
}))
  mora.set(canon(sound), ja);

// Extend the reverse index only with attested reading/spelling pairs.
// Ambiguous readings stay available through other routes, not arbitrary kanji.
const paired = new Map<string, string>();
for (const forms of Object.values(glossary)) {
  for (let i = 1; i < forms.length; i++) {
    const kana = forms[i - 1],
      spelling = forms[i];
    if (!/^[ぁ-ゖー]{3,}$/.test(kana) || !/[一-龯]/.test(spelling)) continue;
    const key = canon(kana);
    paired.set(
      key,
      paired.has(key) && paired.get(key) !== spelling ? "" : spelling,
    );
  }
}

// A complete parse is required. Do not discard unknown parts of a title.
function parse(
  s: string,
  get: (key: string) => string | undefined,
  literal: RegExp,
) {
  const best = new Array<string[] | undefined>(s.length + 1);
  best[s.length] = [];
  for (let i = s.length - 1; i >= 0; i--) {
    for (let n = Math.min(14, s.length - i); n > 0; n--) {
      const rest = best[i + n];
      if (!rest) continue;
      const part = s.slice(i, i + n);
      const value = get(part) || (literal.test(part) ? part : "");
      if (value && (!best[i] || rest.length + 1 < best[i]!.length))
        best[i] = [value, ...rest];
    }
  }
  return best[0];
}
function nominalize(verb: string, object: string) {
  const base = verbStem(verb);
  return base && object ? object + "の" + base + "方" : "";
}
const corrections = new Map<string, string>();
for (const term of Object.keys(concepts)) {
  if (!/^[가-힣]{3,}$/.test(term)) continue;
  for (let i = 0; i < term.length; i++) {
    const mask = term.slice(0, i) + "?" + term.slice(i + 1);
    corrections.set(
      mask,
      corrections.has(mask) &&
        concepts[corrections.get(mask)!] !== concepts[term]
        ? ""
        : term,
    );
  }
}
function correct(input: string) {
  if (!/^[가-힣]{4,40}$/.test(input)) return "";
  const results = new Set<string>();
  for (let i = 0; i < input.length; i++) {
    for (let j = Math.max(0, i - 8); j <= i; j++)
      for (let k = i + 1; k <= Math.min(j + 9, input.length); k++) {
        const original = input.slice(j, k);
        if (Object.hasOwn(concepts, original)) continue;
        const replacement = corrections.get(
          input.slice(j, i) + "?" + input.slice(i + 1, k),
        );
        if (replacement) {
          const candidate = sentence(
            input.slice(0, j) + replacement + input.slice(k),
          );
          if (candidate) results.add(candidate);
        }
      }
  }
  return results.size === 1 ? [...results][0] : "";
}
// Korean relative clauses mark the object before a predicate. Look up the
// dictionary form, then use the Japanese continuative stem before 方.
const dictionary: Record<string, string[]> = glossary;
function relative(term: string) {
  if (!term.endsWith("는") || term.length < 2) return;
  return dictionary[term.slice(0, -1) + "다"]?.find(
    (word) => /[一-龯]/.test(word) && verbStem(word),
  );
}
function sentence(input: string) {
  if (input.startsWith("howto")) {
    const phrase = parse(
      input.slice(5),
      (k) => (Object.hasOwn(concepts, k) ? concepts[k] : undefined),
      /^$/,
    );
    if (phrase) return nominalize(phrase[0], phrase.slice(1).join(""));
  }
  const parts = parse(
    input,
    (k) => (Object.hasOwn(concepts, k) ? concepts[k] : relative(k)),
    /[가-힣]/.test(input) ? /^[ぁ-ヿ一-龯A-Za-z0-9]+$/ : /^[ぁ-ヿ一-龯A-Z]+$/,
  );
  if (!parts) return "";
  const ending = parts.at(-1),
    verb = parts.at(-2);
  if (verb && (ending === "方法" || ending === "方") && parts.at(-3) === "を")
    return nominalize(verb, parts.slice(0, -3).join(""));
  if (
    ending === "まま" &&
    verb &&
    ["気に入る", "望む", "好きな", "意の", "心の"].includes(verb)
  )
    parts[parts.length - 2] = "お気に召す";
  return parts
    .join("")
    .replace(/を駆ける/g, "に駆ける")
    .replace(/の最後/g, "最後")
    .replace(/が知らない/g, "の知らない")
    .replace(/落ちてる/g, "落ちている")
    .replace(/嫌われてる/g, "嫌われている");
}
export function meaning(input: string, scope: string) {
  if (scope === "직접" || scope === "가수" || scope === "원제") return [];
  const raw = input.normalize("NFKC").replace(/[\s\p{P}]/gu, "");
  const s = /^[a-z]+$/i.test(raw) ? raw.toLowerCase() : raw;
  const semantic = scope === "발음" ? "" : sentence(s);
  const correction = scope === "발음" || semantic ? "" : correct(s);
  const kana = canon(raw.replace(/[가-힣]+/g, (t) => phonetic(t) || t));
  const decode = (wide: boolean) =>
    parse(
      kana,
      (k) =>
        mora.get(k) || (k === "わ" ? "は" : wide ? paired.get(k) : undefined),
      /^[A-Za-z一-龯]+$/,
    );
  const pieces = scope === "번역" ? undefined : (decode(false) ?? decode(true));
  const restored = pieces?.join("") ?? "";
  const result: string[] = [];
  for (const form of [semantic, correction, restored, raw]) {
    if (!form || /[가-힣]/.test(form)) continue;
    if (form !== raw) result.push(form);
    const mixed = form.replace(/^([一-龯]{1,4})(?=[のにはがを])/u, (token) =>
      hiragana(splitReading(token)),
    );
    if (mixed !== form) result.push(mixed);
    if (form.includes("ディスコ"))
      result.push(form.replace(/ディスコ/g, "デスコ"));
  }
  return [...new Set(result)].filter((t) => t.length <= 100);
}

// Surface spellings of artists, never linked to a recording.
const names = [
  ["Eve", "이브", "いぶ", "イブ"],
  ["YOASOBI", "요아소비", "夜遊び"],
  ["Ado", "아도"],
  ["yama", "야마"],
  ["米津玄師", "요네즈 켄시", "Kenshi Yonezu"],
  ["宇多田ヒカル", "우타다 히카루", "Hikaru Utada"],
  ["あいみょん", "아이묭"],
  ["ヨルシカ", "요루시카", "yorushika"],
  ["ずっと真夜中でいいのに。", "즛토마요"],
  ["Mrs. GREEN APPLE", "미세스 그린 애플"],
  ["DECO*27", "데코니나"],
  ["初音ミク", "하츠네 미쿠"],
  ["LiSA", "리사"],
  ["藤井風", "후지이 카제"],
  ["Official髭男dism", "히게단"],
  ["カンザキイオリ", "칸자키 이오리"],
];
export const normalizeName = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\s\p{P}]/gu, "")
    .toLowerCase();
export function intent(term: string, scope: string) {
  const plain = { title: term, artist: "" };
  if (!["통합", "가수"].includes(scope)) return plain;
  const pair = term.split(/\s+[-–—]\s+|\s*[|／]\s*/);
  if (pair.length === 2 && pair.every(Boolean)) {
    const name = names.find((group) =>
      group.some((n) => normalizeName(n) === normalizeName(pair[0])),
    );
    return { artist: name?.[0] ?? pair[0], title: pair[1] };
  }
  const words = term.normalize("NFKC").trim().split(/\s+/);
  for (const group of names) {
    for (const name of group) {
      const key = normalizeName(name);
      if (normalizeName(term) === key) return { artist: group[0], title: "" };
      if (scope === "가수") continue;
      for (let n = 1; n <= Math.min(words.length - 1, 4); n++) {
        if (normalizeName(words.slice(0, n).join("")) === key)
          return { artist: group[0], title: words.slice(n).join(" ") };
        if (normalizeName(words.slice(-n).join("")) === key)
          return { artist: group[0], title: words.slice(0, -n).join(" ") };
      }
    }
  }
  return plain;
}
