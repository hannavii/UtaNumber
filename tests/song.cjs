// One live lookup. Supply multilingual input, expected title and an artist fragment.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const [term, title, artist] = process.argv.slice(2);
const key = (s) =>
  s
    .normalize("NFKC")
    .replace(/[\s\p{P}]/gu, "")
    .toLowerCase();
(async () => {
  assert(term && title && artist);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const replies = [];
    p.on("response", (r) => {
      if (r.url().endsWith("/api/search")) replies.push(r.json());
    });
    await p.goto(process.env.PREVIEW_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    await p.getByRole("searchbox").fill(term);
    const live = p.locator(".live");
    async function search(btn) {
      const response = p.waitForResponse(
        (r) => r.url().endsWith("/api/search"),
        { timeout: 48000 },
      );
      await btn.click();
      await response;
      await live
        .getByText("조회 중…")
        .waitFor({ state: "hidden", timeout: 48000 });
    }
    await search(live.getByText("번호 찾기", { exact: true }));
    const found = await replies[0];
    console.log(
      term,
      found.keyword,
      found.auto?.title,
      found.auto?.artist,
      found.error,
      found.choices?.slice(0, 3).map((c) => c.title + " " + c.artist),
    );
    const match = (c) =>
      key(c.title) === key(title) && key(c.artist).includes(key(artist));
    if (!found.auto && found.choices?.some(match)) {
      const filter = live.locator(".identified select");
      if (await filter.count()) {
        const more = live.getByRole("button", { name: /더 보기/ });
        if (await more.count()) await more.click();
        await filter.selectOption(found.choices.find(match).artist);
      }
      console.log("selection");
      await search(
        live
          .locator(".identified > button")
          .filter({
            hasText:
              found.choices.find(match).title +
              " · " +
              found.choices.find(match).artist,
          })
          .first(),
      );
    }
    const results = await Promise.all(replies);
    assert(found.choices?.some(match), "expected title and artist absent");
    assert(!found.auto || match(found.auto), "wrong automatic selection");
    assert(!results.some((r) => r.error), "official lookup failed");
    const hits = results.flatMap((r) => r.hits ?? []);
    let copied = 0;
    for (const kind of ["TJ", "JOYSOUND 업소용", "PS4"]) {
      const hit = hits.find(
        (h) =>
          h.kind.startsWith(kind) &&
          key(h.title).includes(key(title)) &&
          key(h.artist).includes(key(artist)),
      );
      if (!hit) {
        console.log(
          kind,
          "unconfirmed",
          hits
            .filter((h) => h.kind.startsWith(kind))
            .slice(0, 2)
            .map((h) => [h.title, h.artist]),
          results.map((r) => r.error),
        );
        continue;
      }
      const row = live
        .locator(".hit")
        .filter({ hasText: kind })
        .filter({ hasText: hit.title })
        .filter({ hasText: hit.artist })
        .filter({ hasText: hit.number + " 복사" })
        .first();
      assert.match(hit.number, /^\d+$/);
      await p.evaluate(() => navigator.clipboard.writeText(""));
      await row.getByRole("button").click();
      await p.waitForFunction(
        async (n) => (await navigator.clipboard.readText()) === n,
        hit.number,
        { timeout: 3000 },
      );
      if (kind !== "PS4") copied++;
      console.log(kind, "copied", hit.title, hit.artist, hit.number);
    }
    assert(copied > 0, "no official number copied");
  } finally {
    await browser.close();
  }
})();
