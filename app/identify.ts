import { baseTitle } from "./versions.ts";
import { loanForms } from "./loans.ts";
import { meaning } from "./meaning.ts";
import { spellings } from "./pronunciation.ts";
import other from "../lexicon/other.json" with { type: "json" };
import lexicon from "../lexicon/ja.json" with { type: "json" };
import prefixData from "../lexicon/prefix.json" with { type: "json" };
import { splitReading, restore, known, latin, hiragana } from "./language.ts";
import { koreanReading, phonetic, suggest } from "./query.ts";
import type { Result } from "./providers.ts";

const words: Record<string, string[]> = lexicon;
// Reverse the supplied reading / spelling pairs once, for mixed script.
const readings = new Map<string, string>();
for (const forms of Object.values(words)) {
  let reading = "";
  for (const form of forms) {
    if (/^[ぁ-ゖァ-ヶー]+$/.test(form)) reading = form;
    else if (reading && !readings.has(form)) readings.set(form, reading);
  }
}
const read = (s: string) => splitReading(s, readings);
const prefixes: Record<string, string[]> = prefixData;
const gloss = new Map<string, string>();
for (const [ko, forms] of Object.entries(words))
  for (const ja of forms) {
    if (!gloss.has(ja)) gloss.set(ja, ko);
    else if (gloss.get(ja) !== ko) gloss.set(ja, "");
  }
const alternatives = new Map(other as [string, string[]][]);
export function describe(title: string) {
  const labels = [
    ...new Set(
      [read(title), ...(alternatives.get(title) ?? [])]
        .map((r) => koreanReading(hiragana(r)))
        .filter(Boolean),
    ),
  ];
  return { reading: labels.join(" / "), translation: gloss.get(title) ?? "" };
}
type Path = { cost: number; forms: string[] };
// Keep several complete segmentations. Never drop an unknown syllable.
export function translate(input: string) {
  const paths: Path[][] = Array.from({ length: input.length + 1 }, () => []);
  paths[0].push({ cost: 0, forms: [""] });
  for (let i = 0; i < input.length; i++) {
    const best = paths[i].sort((a, b) => a.cost - b.cost).slice(0, 3);
    for (let n = Math.min(12, input.length - i); n; n--) {
      const key = input.slice(i, i + n);
      const code = key.charCodeAt(n - 1);
      const stem =
        (code - 0xac00) % 28 === 4
          ? key.slice(0, -1) + String.fromCharCode(code - 4) + "다"
          : "";
      const base =
        key === "의" && i
          ? ["の"]
          : Object.hasOwn(words, key)
            ? words[key]
            : stem
              ? words[stem]
              : undefined;
      const prefix = i === 0 && n < input.length ? prefixes[key] : undefined;
      const terms = prefix ? [...prefix, ...(base ?? [])] : base;
      if (!terms?.length) continue;
      for (const p of best) {
        paths[i + n].push({
          cost: p.cost + 1 + (n === 1 && key !== "의" ? 1 : 0),
          forms: p.forms
            .flatMap((prefix) => terms.map((t) => prefix + t))
            .sort(
              (a, b) =>
                Number(known(b)) - Number(known(a)) ||
                Number(/^[一-龯]+$/.test(b)) - Number(/^[一-龯]+$/.test(a)),
            )
            .slice(0, 12),
        });
      }
    }
  }
  return paths[input.length]
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 2)
    .flatMap((p) => p.forms);
}
// Only transformations of the same reading belong in a phonetic retry.
// Unrelated homonyms from a possible translation stay in the manual selector.
export function phoneticVariants(term: string, sound: string) {
  const particle = term
    .normalize("NFKC")
    .replace(/오(?=\s+[가-힣])/g, "を")
    .replace(/[가와](?=\s+[가-힣])/g, "は")
    .replace(/\s/g, "")
    .replace(/[가-힣]+/g, (s) => phonetic(s) || s);
  const extended = sound
    .replace(/([ゅょ])(?=[^うん]|$)/g, "$1う")
    .replace(/([こごそぞとどのほもよろ])お/g, "$1う");
  const variants: string[] = [];
  if (
    sound.length >= 4 &&
    sound.length <= 12 &&
    !/\s/.test(term) &&
    /^[ぁ-ゖ]+$/.test(sound)
  ) {
    for (let i = sound.length - 1; i >= 2; i--) {
      if (/[っんゃゅょ]/.test(sound[i]) || /[っん]/.test(sound[i - 1]))
        continue;
      variants.push(sound.slice(0, i) + "ー" + sound.slice(i));
    }
    if (sound.length >= 5)
      variants.push(
        sound.slice(0, 2) + "ー" + sound.slice(2, 3) + "ー" + sound.slice(3),
      );
  }
  const original = term
    .normalize("NFKC")
    .replace(/[가-힣]+/g, (s) => restore(phonetic(s) || s))
    .replace(/\s/g, "");
  return [
    ...new Set([
      particle,
      extended,
      restore(sound),
      original,
      ...variants,
      particle.replace(/([ゅょ])(?=[^うん]|$)/g, "$1う"),
    ]),
  ].filter((t) => t !== sound && t.length <= 100 && !/[가-힣]/.test(t));
}
export function plan(term: string, scope: string, model = "") {
  const input = term.normalize("NFKC").replace(/\s/g, "");
  const sound = input.replace(/[가-힣]+/g, (s) => phonetic(s) || s);
  const forms =
    scope === "번역" || !/[가-힣]/.test(input) ? [] : spellings(input, words);
  const spoken =
    scope === "번역"
      ? []
      : [
          ...forms.slice(0, 2),
          read(sound),
          sound,
          ...phoneticVariants(term, sound),
        ];
  const translated =
    scope === "가수" || scope === "발음" ? [] : [model, ...translate(input)];
  const preferMeaning =
    scope === "번역" ||
    model ||
    Object.hasOwn(words, input) ||
    input.includes("의");
  return [
    ...new Set([
      ...(!/[가-힣]/.test(input) && scope !== "번역"
        ? [term.trim().replace(/。+$/u, ""), term.trim()]
        : []),
      ...(["통합", "발음"].includes(scope) ? loanForms(term) : []),
      ...meaning(term, scope),
      ...(preferMeaning
        ? [...translated, ...spoken]
        : [...spoken, ...translated]),
      ...suggest(term, scope),
      ...forms.slice(2),
    ]),
  ].filter((t) => t && t.length <= 100 && !/[가-힣]/.test(t));
}
const key = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/[\s\p{P}\p{S}ー]/gu, "");
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const prev = row;
    row = [i + 1];
    for (let j = 0; j < b.length; j++)
      row.push(
        Math.min(row[j] + 1, prev[j + 1] + 1, prev[j] + Number(a[i] !== b[j])),
      );
  }
  return row[b.length];
}
// A mixed-script query can itself contain okurigana or a phonetic suffix.
// Apply the same reading transform to both sides of the comparison.
function comparable(queries: string[]) {
  const keys = new Set<string>();
  for (const query of queries) {
    keys.add(key(query));
    if (/[一-龯]/.test(query) && /[ぁ-ゖァ-ヶ]/.test(query))
      keys.add(key(read(query)));
  }
  keys.delete("");
  return keys;
}
export function rank(
  choices: Result["choices"],
  queries: string[],
  artist: boolean,
  requireMatch = false,
) {
  const targets = [...comparable(queries)];
  const variants = targets.map((t) => ({
    t,
    simple: loose(t),
    roman: latin(t),
  }));
  return choices
    .map((c, i) => {
      const value = artist ? c.artist : baseTitle(c.title);
      const field = key(value),
        reading = key(read(value));
      const simple = loose(reading);
      let score = 0;
      for (const { t, simple: q, roman } of variants) {
        if (field === t || (!artist && key(c.title) === t))
          score = Math.max(score, artist || key(c.title) === t ? 100 : 98);
        else if (reading === t || field === roman) score = Math.max(score, 94);
        else if (simple === q && q.length >= 2) score = Math.max(score, 88);
        else if (
          t.length >= 3 &&
          [field, reading, simple].some(
            (v) => Math.abs(v.length - t.length) <= 1 && distance(t, v) === 1,
          )
        )
          score = Math.max(score, 68);
        else if (t.length >= 2 && (field.includes(t) || reading.includes(t)))
          score = Math.max(
            score,
            35 + (20 * t.length) / Math.max(t.length, reading.length),
          );
      }
      if (/メドレー|サビカラ/.test(c.title)) score -= 15;
      return { c, score, i };
    })
    .filter((x) => !requireMatch || x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.c);
}
function loose(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u3099\u309aっ]/g, "")
    .replace(/([おこそとのほもよろょゅ])う/g, "$1")
    .replace(/[ゃゅょ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 1))
    .replace(/を/g, "お");
}

// Only complete readings may trigger an automatic detail request.
export function resolveTitle(rows: Result["choices"], targets: string[]) {
  const exact = comparable(targets);
  const matches = rows.filter(
    (c) =>
      exact.has(key(c.title)) ||
      exact.has(key(baseTitle(c.title))) ||
      exact.has(key(read(baseTitle(c.title)))),
  );
  const relaxed = new Set([...exact].map(loose).filter((t) => t.length >= 3));
  const candidates = matches.length
    ? matches
    : rows.filter((c) => relaxed.has(loose(key(read(c.title)))));
  const artists = new Set(candidates.map((c) => key(c.artist)));
  return {
    candidates,
    auto:
      artists.size === 1 &&
      new Set(candidates.map((c) => key(c.title))).size === 1
        ? candidates[0]
        : undefined,
  };
}
