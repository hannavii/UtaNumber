import lexicon from "../lexicon/ja.json" with { type: "json" };
import { phonetic, suggest } from "./query.ts";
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
const read = (s: string) =>
  s.replace(/[一-龯々]+/g, (k) => readings.get(k) ?? k);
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
      const terms =
        key === "의" && i
          ? ["の"]
          : Object.hasOwn(words, key)
            ? words[key]
            : stem
              ? words[stem]
              : undefined;
      if (!terms) continue;
      for (const p of best) {
        paths[i + n].push({
          cost: p.cost + 1 + (n === 1 && key !== "의" ? 1 : 0),
          forms: p.forms
            .flatMap((prefix) => terms.map((t) => prefix + t))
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
    .replace(/와(?=\s+[가-힣])/g, "は")
    .replace(/\s/g, "")
    .replace(/[가-힣]+/g, (s) => phonetic(s) || s);
  const extended = sound
    .replace(/([ゅょ])(?=[^うん]|$)/g, "$1う")
    .replace(/([こごそぞとどのほもよろ])お/g, "$1う");
  return [particle, extended].filter(
    (t) => t !== sound && t.length <= 100 && !/[가-힣]/.test(t),
  );
}
export function plan(term: string, scope: string, model = "") {
  const input = term.normalize("NFKC").replace(/\s/g, "");
  const sound = input.replace(/[가-힣]+/g, (s) => phonetic(s) || s);
  const spoken =
    scope === "번역"
      ? []
      : [read(sound), sound, ...phoneticVariants(term, sound)];
  const translated =
    scope === "가수" || scope === "발음" ? [] : [model, ...translate(input)];
  const preferMeaning =
    scope === "번역" ||
    model ||
    Object.hasOwn(words, input) ||
    input.includes("의");
  return [
    ...new Set([
      ...(preferMeaning
        ? [...translated, ...spoken]
        : [...spoken, ...translated]),
      ...suggest(term, scope),
    ]),
  ].filter((t) => t && t.length <= 100 && !/[가-힣]/.test(t));
}
const key = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/[\s\p{P}ー]/gu, "");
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
export function rank(
  choices: Result["choices"],
  queries: string[],
  artist: boolean,
) {
  const targets = queries.map(key).filter(Boolean);
  return choices
    .map((c, i) => {
      const field = key(artist ? c.artist : c.title);
      const reading = key(read(artist ? c.artist : c.title));
      // Preserve provider order when kanji readings cannot be compared.
      let score = 0;
      for (const t of targets) {
        if (field === t) score = 100;
        else if (reading === t) score = Math.max(score, 90);
        else if (
          t.length >= 3 &&
          Math.abs(field.length - t.length) <= 1 &&
          distance(t, field) === 1
        )
          score = Math.max(score, 65);
        else if (field.includes(t)) score = Math.max(score, 30);
      }
      if (/メドレー|サビカラ/.test(c.title)) score -= 15;
      return { c, score, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.c);
}
