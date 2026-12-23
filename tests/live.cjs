const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 420, height: 920 } });
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.PREVIEW_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    await p.getByRole("searchbox").fill(process.env.QUERY || "이노센트 스타터");
    await p.getByText("번호 찾기", { exact: true }).click();
    await p.getByText("조회 중…").waitFor({ state: "hidden", timeout: 40000 });
    const live = p.locator(".live");
    console.log(await live.innerText(), errors);
    for (const kind of ["TJ", "JOYSOUND 업소용", "PS4 · PS5 하위 호환"]) {
      const row = live.locator(".hit").filter({ hasText: kind }).first();
      const button = row.getByRole("button");
      const n = (await button.innerText()).split(" ")[0];
      assert.match(n, /^\d+$/);
      await button.click();
      await p.getByText(n + " 복사 완료").waitFor();
      assert.equal(await p.evaluate(() => navigator.clipboard.readText()), n);
    }
    assert.equal(errors.length, 0);
    if (process.env.SHOT) {
      await p
        .getByRole("status")
        .filter({ hasText: "복사 완료" })
        .waitFor({ state: "hidden" });
      await live.screenshot({ path: process.env.SHOT });
    }
  } finally {
    await browser.close();
  }
})();
