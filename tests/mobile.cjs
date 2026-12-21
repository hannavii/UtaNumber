const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 360, height: 760 } });
    p.setDefaultTimeout(5000);
    await p.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    const click = (text) => p.getByText(text, { exact: true }).click();
    await p.getByText("검증된 곡").waitFor();
    const input = p.getByRole("searchbox");
    await input.fill("타무라 162880");
    assert.deepEqual(await p.locator("h2").allTextContents(), ["星空のSpica"]);
    await p.getByText("당시 선곡 번호 · 현재 수록 미확인").waitFor();
    assert.equal(
      await p.getByText("곡 상세 ↗").getAttribute("href"),
      "https://www.joysound.com/web/search/song/103351",
    );
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await click("162880 복사");
    await p.getByText("162880 복사 완료").waitFor();
    assert.equal(
      await p.evaluate(() => navigator.clipboard.readText()),
      "162880",
    );
    await click("원제 복사");
    await p.getByText("星空のSpica 복사 완료").waitFor();
    assert.equal(
      await p.evaluate(() => navigator.clipboard.readText()),
      "星空のSpica",
    );
    await p.getByRole("button", { name: "JOYSOUND 업소용" }).click();
    assert.equal(await p.locator("h2").count(), 0);
    await click("예시로 체험");
    await p.locator("input").fill("푸른 밤");
    assert.equal(await p.locator("article").count(), 1);
    await p.getByLabel("青い夜 즐겨찾기").click();
    await p.reload({ waitUntil: "networkidle" });
    await click("예시로 체험");
    await click("★ 즐겨찾기");
    assert.equal(
      await p
        .locator("h2")
        .allTextContents()
        .then((x) => x.join()),
      "青い夜",
    );
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
    await p.getByRole("button", { name: "PS5" }).click();
    await p.getByText("조건에 맞는 곡이 없습니다.").waitFor();
    console.log("mobile passed");
  } finally {
    await browser.close();
  }
})();
