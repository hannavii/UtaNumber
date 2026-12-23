import { indexSongs, lookup } from "../app/catalog.ts";
import assert from "node:assert/strict";
for (const count of [5000, 30000]) {
  const songs = Array.from({ length: count }, (_, i) => ({
    id: "bench-" + i,
    title: "架空テスト" + i,
    artist: "仮歌手" + (i % 100),
    reading: "가쿠테스트" + i,
    translation: "가상곡" + i,
    aliases: [],
    listings: {},
    personal: { TJ: String(100000 + i) },
  }));
  const start = performance.now();
  const idx = indexSongs(songs);
  const build = performance.now() - start;
  const timings = [];
  for (let i = 0; i < 40; i++) {
    const q = [
      "架空テスト" + (count - 1),
      "ㄱㅅㄱ",
      "가쿠테스트1",
      "仮歌手20",
      "100023",
    ][i % 5];
    const time = performance.now();
    const result = lookup(idx, q);
    timings.push(performance.now() - time);
    assert(result.length > 0);
    if (i % 5 === 0) assert.equal(result[0].id, "bench-" + (count - 1));
  }
  timings.sort((a, b) => a - b);
  console.log({
    count,
    indexMs: Math.round(build),
    medianMs: timings[19].toFixed(1),
    p95Ms: timings[37].toFixed(1),
  });
}
