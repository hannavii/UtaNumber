const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 360, height: 760 } });
    p.setDefaultTimeout(7000);
    p.on("dialog", (dialog) => dialog.accept());
    const requests = [];
    p.on("request", (r) => {
      if (r.url().includes("api/search")) requests.push(r.url());
    });
    await p.goto(process.env.PREVIEW_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    const click = (text) => p.getByText(text, { exact: true }).click();
    const wait = (text) => p.getByText(text, { exact: true }).waitFor();
    const fill = (key, val) => p.locator('input[name="' + key + '"]').fill(val);
    const upload = async (name, text) =>
      p
        .locator("input[type=file]")
        .setInputFiles({
          name,
          mimeType: "text/plain",
          buffer: Buffer.from(text),
        });
    const download = async (text) => {
      const d = p.waitForEvent("download");
      await click(text);
      return fs.readFileSync(await (await d).path(), "utf8");
    };
    await click("＋ 곡 등록");
    await fill("title", "テスト");
    await fill("artist", "TEST");
    await fill("translation", "가상곡");
    await fill("TJ", "001");
    await click("곡 저장");
    await wait("개인 곡을 등록했습니다.");
    await p.getByLabel("テスト 즐겨찾기").click();
    await p
      .getByLabel("テスト 즐겨찾기")
      .and(p.locator("[aria-pressed=true]"))
      .waitFor();
    await click("수정");
    await fill("reading", "테스트");
    await click("곡 저장");
    await wait("수정했습니다.");
    const query = p.getByRole("searchbox");
    await query.fill("테스트");
    await query.press("Enter");
    await wait("최근 검색 · 1");
    await click("백업 · 가져오기");
    const backup = await download("JSON 전체 백업");
    assert.equal(JSON.parse(backup).songs[0].TJ, "001");
    assert.equal(JSON.parse(backup).stars.length, 1);
    assert((await download("CSV 곡 내보내기")).includes("001"));
    await upload("test.csv", "title,artist,TJ,PS4\nテスト,TEST,002,1001");
    await click("곡 병합 적용");
    await wait("개인 곡을 병합했습니다.");
    await wait("001 복사");
    await wait("1001 복사");
    await click("삭제");
    await wait("삭제했습니다.");
    await click("백업 · 가져오기");
    await upload("test.json", backup);
    await click("전체 복원");
    await wait("백업을 복원했습니다.");
    await p.reload({ waitUntil: "networkidle" });
    await click("★ 즐겨찾기");
    await wait("001 복사");
    assert.equal(await p.getByText("1001 복사").count(), 0);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
    assert.deepEqual(requests, []);
    console.log("personal CRUD, history, CSV merge, backup, restore passed");
  } finally {
    await browser.close();
  }
})();
