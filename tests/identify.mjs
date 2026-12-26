import test from "node:test";
import assert from "node:assert/strict";
import { plan, translate, rank } from "../app/identify.ts";
import { joyChoices } from "../app/providers.ts";
import { onDevice } from "../app/translator.ts";

test("whole translation segments and mixed scripts", () => {
  assert(translate("학교의도서관").includes("学校の図書館"));
  assert.deepEqual(translate("학교힣"), []);
  assert(plan("토마ト", "발음").includes("とまト"));
  assert.equal(plan("토마토", "번역", "モデル")[0], "モデル");
  assert(!plan("토마토", "발음", "モデル").includes("モデル"));
  assert.deepEqual(plan("constructor", "번역"), []);
});
test("normalization, one edit and artist intent preserve original IDs", () => {
  const rows = ["コトリノウタ", "コトロ", "ことり"].map((title, i) => ({
    id: String(i),
    artist: i === 0 ? "ペン" : "other",
    title,
  }));
  assert.deepEqual(
    rank(rows, ["ことり"], false).map((c) => c.id),
    ["2", "1", "0"],
  );
  assert.equal(rank(rows, ["ぺん"], true)[0].id, "0");
  assert.equal(rows[0].id, "0");
});
test("cross-search lyrics do not establish title identity", () => {
  const section = (h, id) =>
    `<section><h2>${h}</h2><a href="/web/search/song/${id}"><div><p>T</p></div><div>A</div></a></section>`;
  assert.deepEqual(
    joyChoices(section("曲一覧（0件）", null) + section("歌詞一覧", 1), true),
    [],
  );
  assert.equal(
    joyChoices(section("曲一覧", 2) + section("歌詞一覧", 1), true).length,
    1,
  );
});
test("browser translation never initiates a model download", async () => {
  const old = globalThis.Translator;
  try {
    let called = false;
    globalThis.Translator = {
      availability: async () => "downloadable",
      create: () => {
        called = true;
      },
    };
    assert.equal(await onDevice("토마토"), "");
    assert.equal(called, false);
  } finally {
    globalThis.Translator = old;
  }
});

import { artistId } from "../app/providers.ts";
test("artist route only follows numeric official links and uses artist heading", () => {
  const link = (id, text) => `<a href="/web/search/artist/${id}">${text}</a>`;
  assert.equal(
    artistId(link("40/ranking", "B") + link(3, "A") + link(5, "B"), "b"),
    "5",
  );
  assert.equal(artistId(link("../song/29", "B"), "B"), undefined);
  const page = '<h1>Vocal</h1><a href="/web/search/song/83"><p>Track</p></a>';
  assert.deepEqual(joyChoices(page, false, true), [
    { id: "83", title: "Track", artist: "Vocal" },
  ]);
});

import { phoneticVariants } from "../app/identify.ts";
test("phonetic retries change vowel length or particles, never add unrelated meanings", () => {
  assert.deepEqual(phoneticVariants("코오리", "こおり"), ["こうり"]);
  assert.deepEqual(phoneticVariants("미즈오 노무", "みずおのむ"), [
    "みずをのむ",
  ]);
  assert.deepEqual(phoneticVariants("토케이", "とけい"), []);
});

import { resolveTitle } from "../app/identify.ts";
import { identify } from "../app/providers.ts";

test("loan words compose across boundaries without rewriting kanji or English", () => {
  const mixed = plan("星러브 록ABC", "발음");
  assert(mixed.includes("星ラブロックABC"));
  assert(mixed.includes("星らぶろっくABC"));
  const forms = plan("히카리", "발음");
  assert(forms.includes("ピカリ") && forms.includes("ビカリ"));
});
test("only complete readings resolve automatically, preserving separate artist choices", () => {
  const row = { id: "33", artist: "A", title: "ビョーット" };
  assert.equal(resolveTitle([row], ["ひよと"]).auto, row);
  assert.equal(resolveTitle([row], ["びょ"]).auto, undefined);
  assert.equal(
    resolveTitle([row, { ...row, id: "34" }], ["びょっと"]).auto,
    row,
  );
  assert.equal(
    resolveTitle([row, { ...row, id: "35", artist: "B" }], ["びょっと"]).auto,
    undefined,
  );
});
test("retry a distinct reading after an unrelated match and stop at the official ID", async () => {
  const seen = [];
  const result = await identify("키라키라", "발음", "", async (q) => {
    seen.push(q);
    return {
      url: "test",
      choices: [
        {
          id: "42",
          title: seen.length === 1 ? "別曲" : "きらきら",
          artist: "A",
        },
      ],
    };
  });
  assert.deepEqual(seen, ["キラキラ", "きらきら"]);
  assert.equal(result.auto.id, "42");
});
test("empty retries are bounded and transport errors stop the sequence", async () => {
  const seen = [];
  await identify("키라키라", "발음", "", async (q) => {
    seen.push(q);
    return { url: "", choices: [] };
  });
  assert.equal(new Set(seen).size, 3);
  assert.equal(seen.length, 3);
  let calls = 0;
  await assert.rejects(
    identify("키라키라", "발음", "", async () => {
      calls++;
      throw Error("429");
    }),
    /429/,
  );
  assert.equal(calls, 1);
});
