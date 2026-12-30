// Offline UI fixture. Real provider and clipboard checks use tests/song.cjs.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 360, height: 740 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    const choices = Array.from({ length: 20 }, (_, i) => ({
      title: i === 18 ? "Star《レコおと》" : "Star",
      artist: "Artist " + i,
      id: String(i + 1),
    }));
    const calls = [];
    await p.route("**/api/search", async (r) => {
      const { provider, query } = r.request().postDataJSON();
      calls.push([provider, query]);
      const url =
        "https://www.joysound.com/web/search/song?keyword=Star&match=1";
      const json =
        provider === "identify"
          ? { choices, options: ["Star"], keyword: "Star", url }
          : provider === "detail"
            ? {
                hits: [
                  {
                    ...choices[18],
                    kind: "JOYSOUND 업소용",
                    version: "레코오토",
                    number: "012345",
                    url,
                  },
                ],
              }
            : {
                hits: [
                  {
                    title: "Starship",
                    artist: "Other",
                    kind: "TJ",
                    number: "54321",
                    url,
                  },
                ],
              };
      await r.fulfill({ json });
    });
    await p.goto(process.env.PREVIEW_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    await p.getByRole("searchbox").fill("Star");
    const live = p.locator(".live");
    await live.getByText("번호 찾기", { exact: true }).click();
    const more = live.getByRole("button", { name: /더 보기/ });
    await more.waitFor();
    const candidate = live.getByRole("button", { name: /Star《レコおと》/ });
    assert.equal(await candidate.count(), 0);
    await more.click();
    await candidate.waitFor();
    assert.equal(calls.length, 1);
    await live.getByLabel("가수 필터").selectOption("Artist 18");
    assert.equal(await live.locator(".identified > button").count(), 1);
    await candidate.click();
    await live.getByText("012345 복사").waitFor();
    await live.getByText("번호 찾기", { exact: true }).waitFor();
    assert.equal(await live.getByText("54321 복사").count(), 0);
    assert.deepEqual(calls.slice(1).sort(), [
      ["detail", "19"],
      ["tj", "Star"],
    ]);
    await live.getByText(/PS4·PS5 지원은 확인되지/).waitFor();
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(
      "Mobile loanword filter, expansion, version selection and service isolation passed",
    );
  } finally {
    await browser.close();
  }
})();
