// Replay normalized official fields from private audit records. No network access.
import fs from "node:fs";
import { tjRows, joyRows } from "../app/providers.ts";
import papa from "papaparse";
import assert from "node:assert/strict";
const load = (name) =>
  fs.readFileSync(name, "utf8").trim().split("\n").map(JSON.parse);
const prev = papa
  .parse(fs.readFileSync(process.argv[2], "utf8"), { skipEmptyLines: true })
  .data.slice(1)
  .filter((r) => /^\d+$/.test(r[6]));
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const out = [
  [
    "순번",
    "검증 원제",
    "유형",
    "서비스",
    "이전 표시 제목",
    "이전 실측 번호",
    "회귀 출력",
    "일치",
    "기록 URL",
  ],
];
const seen = new Set();
assert.equal(prev.length, 248);
assert.equal(new Set(prev.map((r) => r[0])).size, 38);
for (const d of [...load(process.argv[3]), ...load(process.argv[4])]) {
  for (const { url, ref } of d.sources) {
    if (seen.has(url)) continue;
    seen.add(url);
    let hits;
    if (Array.isArray(ref)) {
      const html =
        ref
          .map(
            ([n, t, a]) =>
              '<ul class="grid-container list"><li class="pos-type"><span class="num2">' +
              n.replace("곡번호", "").trim() +
              '</span></li><li class="title3"><p>' +
              esc(t) +
              '</p></li><li class="singer">' +
              esc(a) +
              "</li></ul>",
          )
          .join("") || "검색 결과를 찾을 수 없습니다";
      hits = tjRows(html, url);
      if (!ref.length) assert.equal(hits.length, 0);
    } else {
      const [name, artist] = ref.title.split("／");
      const html =
        "<div><h1>" +
        esc(name) +
        '</h1></div><a href="/web/search/artist/1">' +
        esc(artist) +
        "</a>" +
        ref.rows
          .map(
            ([t, n, type, ok, compat]) =>
              "<li><p>" +
              esc(t) +
              "</p><div><div><span>曲番号:</span>" +
              n +
              "</div>" +
              (ok ? "配信予定:配信済み" : "") +
              "</div>" +
              (type === "venue"
                ? "JOYSOUND MAX"
                : "対応サービス" +
                  (type === "PS" ? "JOYSOUND.TV Plus（PS4" : "") +
                  (compat ? "PS5®後方互換機能対応" : "")) +
              "</li>",
          )
          .join("");
      hits = joyRows(html, url);
    }
    for (const row of prev.filter((r) => r[11] === url)) {
      const found = hits.find(
        (h) => h.title === row[3] && h.kind === row[2] && h.number === row[6],
      );
      out.push([
        d.idx,
        d.title,
        found?.version ?? "",
        row[2],
        row[3],
        row[6],
        found?.number ?? "",
        !!found,
        url,
      ]);
    }
  }
}
console.log(
  prev.length,
  out.length - 1,
  out.filter((r) => r[7] === false).length,
);
for (const type of ["TJ", "JOY", "PS"])
  console.log(type, out.filter((r) => r[3].startsWith(type)).length);
assert.equal(out.length - 1, prev.length);
assert.equal(out.filter((r) => r[7] === false).length, 0);
fs.writeFileSync(
  process.argv[5],
  "\ufeff" + papa.unparse(out, { escapeFormulae: true }),
);
