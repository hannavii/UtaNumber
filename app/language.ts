import continuative from "../lexicon/continuative.json" with { type: "json" };
import stems from "../lexicon/stems.json" with { type: "json" };
import ipa from "../lexicon/ipa.json" with { type: "json" };
import vowels from "../lexicon/long.json" with { type: "json" };
import { toKatakana, toHiragana, toRomaji } from "wanakana";
function dictionary(data: string) {
  const index = new Map<string, string>();
  for (const line of data.split("\n")) {
    const [surface, reading] = line.split(" ");
    index.set(surface, reading);
  }
  return index;
}
const stemsByVerb = dictionary(continuative);
export const verbStem = (word: string) =>
  word === "する" ? "し" : stemsByVerb.get(word);
const japanese = dictionary(ipa),
  loans = dictionary(vowels);
for (const [text, kana] of dictionary(stems))
  if (!japanese.has(text)) japanese.set(text, kana);
export const known = (term: string) => japanese.has(term);
export function restore(input: string) {
  return input.replace(
    /[ぁ-ゖァ-ヶー]+/g,
    (s) => loans.get(toKatakana(s)) ?? s,
  );
}
export function splitReading(text: string, extra?: Map<string, string>) {
  let out = "";
  for (let i = 0; i < text.length;) {
    let value = "",
      n = Math.min(9, text.length - i);
    for (; n; n--) {
      const token = text.slice(i, i + n);
      value = japanese.get(token) ?? extra?.get(token) ?? "";
      if (value) break;
    }
    out += value || text[i];
    i += n || 1;
  }
  return out;
}
export const latin = (text: string) => toRomaji(text).toLowerCase();
export const hiragana = (text: string) =>
  toHiragana(text, { passRomaji: true });
