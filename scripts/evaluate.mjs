// Offline only. Each line supplies intent | query | expected title | artist.
// Only Japanese metadata is passed to the ranker. No network access or imports into the app.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { plan, rank } from "../app/identify.ts";
import Papa from "papaparse";
const [file, output] = process.argv.slice(2);
const rows = fs
  .readFileSync(file, "utf8")
  .trim()
  .split(/\r?\n/)
  .map((line) => line.split("|"));
const queries = new Set(rows.map((r) => r[1]));
if (
  queries.size !== rows.length ||
  rows.some((r) => r.length !== 4 || r.some((t) => !t.trim()))
)
  throw Error("Invalid or repeated evaluation input");
const candidates = rows
  .map(([, , title, artist]) => ({
    title,
    artist,
    id: createHash("sha256").update([title, artist].join("|")).digest("hex"),
  }))
  .sort((a, b) => a.id.localeCompare(b.id));
const results = [];
for (const [group, q, title, artist] of rows) {
  const scope = ["혼합", "오타"].includes(group) ? "통합" : group;
  const keys = plan(q, scope);
  const artistOnly = scope === "가수";
  const choices = rank(candidates, keys, artistOnly, true);
  const unique = choices.filter(
    (item, i) =>
      !artistOnly || choices.findIndex((v) => v.artist === item.artist) === i,
  );
  const index = unique.findIndex((c) =>
    artistOnly ? artist === c.artist : c.title === title && c.artist === artist,
  );
  const reason =
    index >= 0 && index < 5
      ? ""
      : !keys.length
        ? "변환할 수 없음"
        : index >= 5
          ? "5위 밖"
          : !unique.length
            ? "문자·독음 일치 없음"
            : "다른 후보만 일치";
  results.push([
    group,
    q,
    title,
    artist,
    keys[0] ?? "",
    index + 1,
    unique
      .slice(0, 5)
      .map((c) => (artistOnly ? c.artist : c.title + " / " + c.artist))
      .join(" · "),
    reason,
  ]);
}
for (const group of [...new Set(rows.map((r) => r[0])), "전체"]) {
  const set = results.filter((r) => group === "전체" || r[0] === group);
  console.log(
    group,
    set.length,
    set.filter((r) => r[5] === 1).length,
    set.filter((r) => r[5] > 0 && r[5] <= 5).length,
  );
}
fs.writeFileSync(
  output,
  "\ufeff" +
    Papa.unparse(
      [
        [
          "범위",
          "입력",
          "평가 원제",
          "평가 가수",
          "최초 변환",
          "순위(0 미일치)",
          "상위 5개 후보",
          "미달 사유",
        ],
        ...results,
      ],
      { escapeFormulae: true },
    ),
);
