// Derive readings and vowel-length alternatives from IPADIC, not song data.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const data = (name) =>
  gunzipSync(readFileSync("node_modules/kuromoji/dict/" + name + ".dat.gz"));
const features = data("tid_pos"),
  index = data("tid");
const stems = new Map(),
  continuative = new Map();
const alternatives = new Map();
const terms = new Map(),
  loan = new Map();
for (let i = 0; i + 10 <= index.length; i += 10) {
  const offset = index.readUInt32LE(i + 6);
  const cols = features
    .toString("utf8", offset, features.indexOf(0, offset))
    .split(",");
  const word = cols[0],
    kana = cols[8],
    cost = index.readInt16LE(i + 4);
  if (!kana || !/^[ァ-ヶー]+$/.test(kana)) continue;
  if (
    cols[1] === "動詞" &&
    cols[6] === "連用形" &&
    cols[7] !== "*" &&
    (!continuative.has(cols[7]) || continuative.get(cols[7]).cost > cost)
  )
    continuative.set(cols[7], { cost, kana: word });
  if (
    cols[1] === "動詞" &&
    /^[一-龯々]+[ぁ-ゖ]+$/.test(word) &&
    cols[6] !== "基本形"
  ) {
    if (!stems.has(word) || stems.get(word).cost > cost)
      stems.set(word, { cost, kana });
  }
  let map = terms,
    key = word;
  if (/^[ァ-ヶー]+$/.test(word) && word.includes("ー")) {
    map = loan;
    key = word.replaceAll("ー", "");
  } else if (
    !/[一-龯々]/.test(word) ||
    word.length > 9 ||
    (cols[5] !== "*" && cols[6] !== "基本形")
  )
    continue;
  if (map === terms && map.has(key) && map.get(key).kana !== kana) {
    const list = alternatives.get(key) ?? new Set();
    list.add(map.get(key).kana);
    list.add(kana);
    alternatives.set(key, list);
  }
  if (!map.has(key) || map.get(key).cost > cost) map.set(key, { cost, kana });
}
for (const [name, map] of [
  ["continuative", continuative],
  ["stems", stems],
  ["ipa", terms],
  ["long", loan],
]) {
  const rows = Array.from(map, ([word, { kana }]) => word + " " + kana);
  console.log(name, rows.length);
  writeFileSync(
    "lexicon/" + name + ".json",
    JSON.stringify(rows.join("\n")) + "\n",
  );
}
copyFileSync("node_modules/kuromoji/NOTICE.md", "lexicon/IPADIC-NOTICE.md");

writeFileSync(
  "lexicon/other.json",
  JSON.stringify(
    Array.from(alternatives, ([k, v]) => [k, [...v].slice(0, 4)]),
  ) + "\n",
);
