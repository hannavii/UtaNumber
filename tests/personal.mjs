import test from "node:test";
import assert from "node:assert/strict";
import {
  entry,
  empty,
  csv,
  parseFile,
  readBackup,
  merge,
  check,
} from "../app/personal.ts";
import { indexSongs, lookup } from "../app/catalog.ts";
import { tjRows, joyChoices, joyRows } from "../app/providers.ts";
const a = entry({
  title: 'テスト, "A"',
  artist: "=TEST",
  translation: "테스트",
  reading: "테\n스트",
  TJ: "00123",
});
test("CSV preserves quotes, line breaks, leading zeros and guards formulas", () => {
  const file = csv([a]);
  assert.match(file, /"'=TEST"/);
  const [row] = parseFile(file, true).incoming;
  assert.deepEqual({ ...row, id: a.id }, a);
  assert.throws(() => parseFile("title,artist,TJ\nx,y,wrong", true));
  assert.throws(() => parseFile("title,title,artist\nx,x,y", true));
});
test("backup cannot grant official status", () => {
  const data = {
    ...empty,
    songs: [a],
    stars: [a.id],
    recent: ["테스트"],
    aliases: { [a.id]: "별칭" },
  };
  assert.deepEqual(parseFile(JSON.stringify(data), false).backup, data);
  assert.throws(() => entry({ ...a, listings: {} }));
  assert.throws(() =>
    readBackup({ ...data, songs: [{ ...a, id: "ref-test" }] }),
  );
  assert.throws(() => readBackup({ ...data, version: 9 }));
});
test("merge uses normalized artist and title, preserves id and checks collisions", () => {
  const b = entry({ ...a, title: "テストA", TJ: "200", PS5: "100" });
  const merged = merge([a], [b]);
  assert.equal(merged.duplicates, 1);
  assert.equal(merged.songs[0].PS5, "100");
  assert.equal(merged.songs[0].TJ, "00123");
  assert.equal(merge([a], [b], true).songs[0].TJ, "200");
  assert.equal(merged.songs[0].id, a.id);
  assert.throws(() => check([a, entry({ ...a, title: "another" })]));
});
test("personal numbers are scoped and have no verified listing", () => {
  const s = { ...a, aliases: [], listings: {}, personal: a };
  const idx = indexSongs([s]);
  assert.equal(lookup(idx, "00123", "TJ").length, 1);
  assert.equal(lookup(idx, "00123", "PS5").length, 0);
});
test("extract only labeled TJ result fields", () => {
  const html =
    '<ul class="grid-container list"><li class="pos-type"><span class="num2">001</span></li><li class="title3"><p></p><p>TEST</p></li><li class="singer">A</li></ul>';
  assert.equal(tjRows(html, "test")[0].number, "001");
  assert.throws(() => tjRows("blocked", "test"));
});
test("JOY page IDs, standard numbers and PS compatibility are distinct", () => {
  const links =
    '<a href="/web/search/song/123"><div><p>TEST</p></div><div>A</div></a>';
  assert.equal(joyChoices(links)[0].id, "123");
  const row = (n, label) =>
    "<div><p>TEST</p><div><div><span>曲番号:</span>" +
    n +
    "</div>配信予定:配信済み</div>" +
    label +
    "</div>";
  const html =
    '<div><h1>TEST</h1></div><a href="/web/search/artist/12">A</a>' +
    row("0001", "JOYSOUND X1") +
    row("0002", "対応サービス Steam") +
    row("0003", "対応サービス JOYSOUND.TV Plus（PS4®/PS5®後方互換機能対応）");
  assert.deepEqual(
    joyRows(html, "test").map((h) => [h.number, h.kind]),
    [
      ["0001", "JOYSOUND 업소용"],
      ["0003", "PS4 · PS5 하위 호환"],
    ],
  );
  assert.throws(() => joyRows(html.replaceAll("配信済み", "未定"), "test"));
});
