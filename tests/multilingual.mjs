import test from "node:test";
import assert from "node:assert/strict";
import { plan, describe, resolveTitle } from "../app/identify.ts";
import { identify } from "../app/providers.ts";
import { intent, meaning } from "../app/meaning.ts";
import { recordings } from "../app/metadata.ts";
const song = (title, artist, id = "17") => ({ title, artist, id });
test("nominalization crosses object order, languages and alternative kana spellings", () => {
  for (const text of [
    "노래를 쓰는 방법",
    "노래를 쓰는 방식",
    "How to Write Song",
  ])
    assert(meaning(text, "통합").includes("歌の書き方"));
  assert(meaning("강을 건너는 방법", "통합").includes("川の渡り方"));
  assert(meaning("星을 보는 방법", "통합").includes("星の見方"));
  assert(meaning("봄의Blue", "통합").includes("春のBlue"));
  assert(!meaning("힣힣힣봄의Blue", "통합").length);
  assert(meaning("마음에 드시늠 대로", "통합").includes("お気に召すまま"));
});
test("okurigana, particles and stem readings resolve mixed scripts", () => {
  const row = song("いのちの食べ方", "Eve");
  assert.match(describe(row.title).reading, /타베카타/);
  assert.equal(resolveTitle([row], ["いのちのたべかた"]).auto, row);
  for (const q of [
    "생명을 먹는 방법",
    "목숨을먹는방식",
    "イノチノタベカタ",
    "이노치노 타베카타",
    "How to Eat Life",
    "命の食べ方",
  ])
    assert(plan(q, "통합").includes(row.title), q);
  assert.equal(plan("物語。", "통합")[0], "物語");
});
test("artist constraints filter other performances and preserve selected IDs", async () => {
  const original = song("星の歌", "Eve", "1"),
    cover = song("星の歌", "Other", "2");
  const search = async () => ({ choices: [cover, original], url: "test" });
  for (const q of ["이브 별의 노래", "星の歌 Eve", "Eve - 星の歌"]) {
    const result = await identify(q, "통합", "", search);
    assert.equal(result.auto?.id, "1", q);
  }
  assert.equal(
    (await identify("별의 노래", "통합", "", search)).auto,
    undefined,
  );
  assert.deepEqual(intent("에버", "통합"), { title: "에버", artist: "" });
  const list = await identify("이브", "통합", "", async (q, _, artist) => {
    assert.equal(q, "Eve");
    assert(artist);
    return { choices: [original], url: "test" };
  });
  assert(list.artistOnly);
});
test("recording aliases and alternate track credits require corroboration", () => {
  const data = {
    recordings: [
      {
        title: "星の歌",
        "artist-credit": [{ artist: { name: "A" } }],
        releases: [{ media: [{ track: [{ title: "Song of Stars" }] }] }],
      },
    ],
  };
  assert.deepEqual(recordings(data, "Song of Stars", "A"), [
    { title: "星の歌", artist: "A" },
  ]);
  assert.deepEqual(recordings(data, "Song of Stars", "B"), []);
  assert.deepEqual(recordings(data, "Different", "A"), []);
  assert.deepEqual(recordings(null, "abc", ""), []);
});
test("query and official title both contribute readings, including loan syllables", () => {
  const row = song("星の歌", "A");
  assert.equal(resolveTitle([row], ["星のうた"]).auto, row);
  assert(plan("체스", "발음").includes("チェス"));
  assert(plan("위크", "발음").includes("ウィク"));
});
test("mixed kana retries preserve the kanji and long vowel", async () => {
  const row = song("星のヒーロー", "A");
  const queries = [];
  const result = await identify("星ノひーろー", "통합", "", async (q) => {
    queries.push(q);
    return { choices: q === "星のひーろー" ? [row] : [], url: "test" };
  });
  assert.deepEqual(queries, ["星ノひーろー", "星のひーろー"]);
  assert.equal(result.auto, row);
});
test("artist aliases corroborate only the matching official pair", async () => {
  const data = {
    recordings: [
      {
        title: "星の歌",
        aliases: [{ name: "Star Song" }],
        "artist-credit": [
          { artist: { name: "本名", aliases: [{ name: "Alias" }] } },
        ],
      },
    ],
  };
  const lookup = async (q, a) => recordings(data, q, a);
  const row = song("星の歌", "本名");
  const search = async () => ({
    choices: [song("星の歌", "Cover", "1"), row],
    url: "test",
  });
  const result = await identify(
    "Alias - Star Song",
    "통합",
    "",
    search,
    true,
    lookup,
  );
  assert.equal(result.auto, row);
  assert.deepEqual(
    result.choices.map((c) => c.artist),
    ["本名"],
  );
  const ambiguous = await identify(
    "Star Song",
    "통합",
    "",
    search,
    true,
    async () => [
      ...(await lookup("Star Song", "")),
      { title: "星の曲", artist: "Other" },
    ],
  );
  assert.equal(ambiguous.auto, undefined);
  assert.equal(ambiguous.choices[0].artist, "本名");
});
