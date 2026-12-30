import assert from "node:assert/strict";
import test from "node:test";
import { loanForms } from "../app/loans.ts";
import { identify, joyChoices } from "../app/providers.ts";
import { resolveTitle, rank } from "../app/identify.ts";
import { matchesTJ, titleRank } from "../app/versions.ts";

test("composes loanwords across scripts, spaces, variants and punctuation", () => {
  for (const input of [
    "고스트스타",
    "고스트 스타",
    "ゴースト・スター",
    "ｺﾞｰｽﾄｽﾀｰ",
    "ＧＨＯＳＴ★ＳＴＡＲ",
    "ghost 스타",
  ]) {
    const forms = loanForms(input);
    assert(forms.includes("ghost star"), input);
    assert(forms.includes("ゴーストスター"), input);
  }
  assert(loanForms("씨스터").includes("sister"));
  assert(loanForms("베이베").includes("baby"));
  assert(loanForms("피스").includes("piece"));
  assert(loanForms("피스").includes("peace"));
  assert.deepEqual(loanForms("휳고스트"), []);
  assert.deepEqual(loanForms("마이".repeat(40)), []);
});
test("title list retains later IDs, sorts exact before variants and partials", async () => {
  const names = [
    "Resister",
    ...Array(9).fill("Big Sister"),
    "sister《レコおと》",
    "ＳＩＳＴＥＲ",
    "Sister《本人映像》",
  ];
  const html =
    "<section><h2>曲一覧(113件)</h2>" +
    names
      .map(
        (t, i) =>
          '<a href="/web/search/song/' +
          i +
          '"><div><p>' +
          t +
          "</p></div><div>" +
          (i === 10 ? "Eve" : "Other") +
          "</div></a>",
      )
      .join("") +
    "</section>";
  const rows = joyChoices(html, true);
  assert.equal(rows.length, 13);
  const sorted = rank(rows, ["Sister"], false, true);
  assert.deepEqual(
    sorted.slice(0, 3).map((c) => c.id),
    ["11", "10", "12"],
  );
  assert.equal(resolveTitle(sorted, ["Sister"]).auto, undefined);
  const search = async () => ({ choices: rows, url: "test" });
  for (const input of ["시스터", "Sister", "sister", "シスター"]) {
    const out = await identify(input, "통합", "", search);
    assert.equal(out.auto, undefined);
    assert.equal(out.choices[1].id, "10");
  }
  for (const input of [
    "이브 시스터",
    "시스터 이브",
    "Eve - sister",
    "sister Eve",
  ]) {
    const out = await identify(input, "통합", "", search);
    assert.equal(out.auto.id, "10");
    assert.equal(out.auto.title, names[10]);
  }
});
test("version and service comparisons do not promote partial matches", () => {
  assert(titleRank("Star《レコおと》", "STAR") < titleRank("Starship", "star"));
  assert(matchesTJ("Star (OP)", "Star《本人映像》"));
  assert(!matchesTJ("Starship", "Star《本人映像》"));
  assert(!matchesTJ("Star's Noise", "Star"));
});

test("a Latin namesake cannot prematurely hide the kana recording", async () => {
  const log = [];
  const result = await identify("블루 스타", "통합", "", async (q) => {
    log.push(q);
    return {
      choices: [
        q === "blue star"
          ? { title: "Blue Star", artist: "A", id: "1" }
          : { title: "ブルースター", artist: "B", id: "2" },
      ],
      url: "test",
    };
  });
  assert.deepEqual(log, ["blue star", "ブルースター"]);
  assert.equal(result.auto, undefined);
  assert.deepEqual(
    result.choices.map((r) => r.artist),
    ["A", "B"],
  );
});
test("general dictionary words compose independently of title data", () => {
  assert(loanForms("앨범 액션").includes("album action"));
  assert(loanForms("アクセサリー").includes("accessory"));
  assert(loanForms("accessory").includes("アクセサリー"));
});
