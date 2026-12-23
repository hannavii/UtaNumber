import test from "node:test";
import assert from "node:assert/strict";
import { validate, search, samples, catalog } from "../app/catalog.ts";
const [a, b] = samples;
const evidence = {
  status: "수록",
  source: "https://example.invalid",
  checked: "2025-01-01",
  permission: "test only",
};
const song = (listings, base = a) => ({
  ...base,
  id: "test-" + base.id,
  listings,
});
for (const q of [
  "青い夜",
  "푸른밤",
  "아오이 요루",
  "月の駅",
  "츠키노에키 푸른",
])
  test(q, () => assert.deepEqual(search(samples, q), [a]));
test("no synthetic results in catalog", () =>
  assert.ok(catalog.every((s) => !s.id.startsWith("demo-"))));
test("platform isolation", () => {
  const songs = validate([
    song({
      PS4: evidence,
      PS5: {
        status: "미수록",
        source: evidence.source,
        permission: "test",
        checked: evidence.checked,
      },
      TJ: { status: "조회 실패" },
    }),
  ]);
  assert.equal(search(songs, "", "PS4").length, 1);
  for (const name of ["PS5", "마네키네코 한국", "TJ", "JOYSOUND 업소용"])
    assert.deepEqual(search(songs, "", name), []);
});
test("reject unsupported claims", () => {
  for (const listing of [
    { ...evidence, permission: "" },
    { ...evidence, checked: "2025-02-30" },
    { ...evidence, source: "javascript:void(0)" },
    { status: "미확인", number: "0" },
    { ...evidence, status: "미수록", number: "0" },
  ])
    assert.throws(() => validate([song({ TJ: listing })]));
  assert.throws(() => validate([song({ "마네키네코 한국": evidence })]));
  assert.throws(() => validate(samples));
});
test("reject duplicate service number and duplicate song", () => {
  const listing = { TJ: { ...evidence, number: "0" } };
  assert.throws(() => validate([song(listing), song(listing, b)]), /번호/);
  assert.throws(
    () =>
      validate([song(listing), song({ PS4: evidence }, { ...a, id: "other" })]),
    /곡/,
  );
});
test("branch evidence does not imply commercial catalog coverage", () => {
  const entry = song({ "마네키네코 한국": { ...evidence, branch: "test" } });
  assert.deepEqual(search(validate([entry]), "", "마네키네코 한국"), [entry]);
  assert.deepEqual(search([entry], "", "JOYSOUND 업소용"), []);
});
import { references } from "../app/references.ts";
test("historical records are searchable, never current listings", () => {
  const extra = (s) => (s.history ? [s.history.standard] : []);
  for (const q of [
    "星空のSpica",
    "별하늘의 스피카",
    "호시조라노 스피카",
    "타무라 １６２８８０",
    "田村ゆかり Spica",
  ]) {
    assert.deepEqual(
      search(references, q, undefined, extra).map((s) => s.id),
      ["ref-spica"],
    );
  }
  assert.deepEqual(search(references, "103351", undefined, extra), []);
  assert.deepEqual(search(references, "", "JOYSOUND 업소용", extra), []);
  assert.throws(() => validate(references));
  assert.equal(new Set(references.map((x) => x.id)).size, references.length);
});
test("punctuation does not match every song", () => {
  assert.deepEqual(search(samples, "！？"), []);
  assert.deepEqual(search(samples, "  "), samples);
});
test("reject misleading sources and unknown state metadata", () => {
  for (const entry of [
    { ...evidence, source: "https://trusted.invalid@other.invalid" },
    { status: "조회 실패", source: evidence.source },
    { status: "미확인", branch: "test" },
  ])
    assert.throws(() => validate([song({ TJ: entry, PS5: evidence })]));
});
test("number matches are scoped to the selected service", () => {
  const songs = validate([
    song({ TJ: { ...evidence, number: "0" }, PS4: evidence }),
  ]);
  assert.deepEqual(search(songs, "0", "TJ"), songs);
  assert.deepEqual(search(songs, "0", "PS4"), []);
});

test("scoped multilingual search, mixed initials and kana", () => {
  const [spica] = references;
  for (const [term, field] of [
    ["ㅅㅍㅋ 타무라", "통합"], ["ㅂㅎㄴ", "번역"], ["호시조라노", "발음"],
    ["타무라", "가수"], ["ゆかり", "가수"],
    ["ユカリ", "가수"], ["ﾕｶﾘ", "가수"], ["星空のＳＰＩＣＡ", "원제"],
  ]) {
    assert.deepEqual(search([spica], term, undefined, undefined, field), [spica], term);
  }
  for (const [term, field] of [["스피카", "가수"], ["타무라", "원제"], ["호시조라", "번역"]])
    assert.deepEqual(search(references, term, undefined, undefined, field), []);
});
test("exact matches precede partial matches without changing source order", () => {
  const songs = [{ ...a, title: "星空" }, { ...b, title: "星" }];
  assert.deepEqual(search(songs, "星"), [songs[1], songs[0]]);
  assert.equal(songs[0].title, "星空");
});
test("alternate reading stays in the pronunciation scope", () => {
  assert.deepEqual(search(references, "푸루마쥬", undefined, undefined, "발음"), [references[1]]);
  assert.deepEqual(search(references, "푸루마쥬", undefined, undefined, "가수"), []);
  assert.throws(() => validate([{ ...song({ TJ: evidence }), readingAliases: [42] }]));
});
