// Local production build only. Never calls the external providers.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const password = require("node:crypto").randomBytes(32).toString("hex");
const port = process.env.TEST_PRIVATE_PORT || "3197",
  base = "http://127.0.0.1:" + port;
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  {
    env: {
      ...process.env,
      UTA_PRIVATE: "1",
      UTA_PASSWORD: password,
      UTA_ALLOW_LIVE: "0",
    },
    stdio: "inherit",
  },
);
(async () => {
  let browser;
  try {
    for (let i = 0; i < 50; i++) {
      if (child.exitCode !== null) throw Error("Start failed");
      try {
        await fetch(base);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    const unauth = await fetch(base);
    assert.equal(unauth.status, 401);
    const api = base + "/api/search",
      headers = { "Content-Type": "application/json", "x-uta-search": "1" };
    const options = {
      method: "POST",
      headers,
      body: JSON.stringify({ provider: "tj", query: "test" }),
    };
    assert.equal((await fetch(api, options)).status, 401);
    headers.authorization =
      "Basic " + Buffer.from("uta:" + password).toString("base64");
    const gated = await fetch(api, options);
    assert.equal(gated.status, 403);
    assert.match((await gated.json()).error, /꺼져/);
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    });
    const p = await browser.newPage({
      viewport: { width: 360, height: 780 },
      httpCredentials: { username: "uta", password },
    });
    p.setDefaultTimeout(12000);
    await p.goto(base, { waitUntil: "networkidle" });
    const manifest = await (await fetch(base + "/manifest.webmanifest")).json();
    assert.equal(manifest.display, "standalone");
    for (const icon of manifest.icons)
      assert.equal((await fetch(base + icon.src)).status, 200);
    await p.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.getByRole("searchbox").fill("토마토");
    await p.getByText("원제 찾기", { exact: true }).click();
    await p.getByText(/공식 조회가 꺼져/).waitFor();
    assert.equal(await p.locator(".live select").count(), 1);
    const link = p.locator(".live nav a").last();
    assert.equal(
      new URL(await link.getAttribute("href")).searchParams.get("keyword"),
      "tomato",
    );
    await p.locator(".live select").selectOption("トマト");
    assert.match(await link.getAttribute("href"), /keyword=%/);
    assert.equal(
      new URL(await link.getAttribute("href")).searchParams.get("keyword"),
      "トマト",
    );
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      360,
    );
    assert.deepEqual(
      await p.evaluate(async () => {
        const c = await caches.open("uta-offline-v1");
        return (await c.keys()).map((r) => new URL(r.url).pathname);
      }),
      ["/offline.html"],
    );
    await p.context().setOffline(true);
    await p.reload();
    await p.getByText("연결이 끊겼습니다").waitFor();
    console.log(
      "Private mode, API gate, PWA manifest, service worker and offline fallback passed",
    );
  } finally {
    if (browser) await browser.close();
    child.kill();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
