const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
async function run() {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/chromium",
  });
  const results = [];
  for (const width of [360, 390, 430, 768, 1440]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      baseURL: "http://127.0.0.1:4173",
    });
    p.setDefaultTimeout(8000);
    for (const path of ["/composition/C-001", "/angles/A-001", "/poses/P-001"])
      await check(path, async () => {
        await p.goto(path);
        await p.click("[data-compare-mode=toggle]");
        const variant = p.locator("[data-variant-btn]").last();
        await variant.click();
        assert.equal(
          await p.locator("[data-thirds]").getAttribute("data-active-variant"),
          await variant.getAttribute("data-variant-btn"),
        );
        await p.click("[data-compare-mode=slider]");
        await p.locator("[data-split-range]").press("End");
        assert.equal(await p.inputValue("[data-split-range]"), "98");
      });
    await check("invalidColor", async () => {
      await p.goto("/tools/contrast");
      await p.waitForSelector("[data-ready=true]");
      await p.fill("#foreground", "#zzzzzz");
      await p
        .getByText(/入力を確認してください/)
        .first()
        .waitFor();
    });
    await check("fit", async () => {
      await p.goto("/prompt-builder?a=A-005&p=P-001");
      await p.waitForFunction(() =>
        document.querySelector("#pb-fit").innerText.includes("A-002"),
      );
    });
    await check("guide", async () => {
      await p.goto("/guide");
      await p.waitForSelector("[data-ready=true]");
      await p
        .getByRole("button", { name: "動きを減らすCSS例をコピー" })
        .click();
      await p.getByText("CSS例をコピーしました。", { exact: true }).waitFor();
    });
    await check("preview", async () => {
      await p.goto("/p/elastic-button");
      await p.waitForSelector("[data-ready=true]");
      for (const name of [
        "375px",
        "768px",
        "Dark",
        "ホバー",
        "よくある失敗 (Bad)",
        "改善例 (Good)",
      ]) {
        const btn = p.getByRole("button", { name, exact: true }).first();
        await btn.click();
        assert.equal(await btn.getAttribute("aria-pressed"), "true");
      }
      await p.getByRole("button", { name: "X-RAY OFF", exact: true }).click();
      await p.getByText("X-RAY ON", { exact: true }).waitFor();
      await p.goto("/p/smart-skeleton");
      await p.waitForSelector("[data-ready=true]");
      const pause = p.getByRole("button", {
        name: "プレビューの動きを一時停止",
      });
      await pause.click();
      assert.equal(await pause.getAttribute("aria-pressed"), "true");
    });
    await check("tokens", async () => {
      await p.goto("/styles/swiss");
      await p.waitForSelector("[data-ready=true]");
      await p.click("[aria-controls=atlas-css]");
      const opts = p.locator(
        '#atlas-css [aria-label="デザイントークン形式の切替"] button',
      );
      assert.equal(await opts.count(), 3);
      const values = new Set();
      for (const btn of await opts.all()) {
        await btn.click();
        values.add(await p.locator("#atlas-css textarea").inputValue());
      }
      assert.equal(values.size, 3);
    });
    await check("restore", async () => {
      await p.goto("/prompt-builder?c=C-001");
      await p.fill("#pb-subject", "静かな 海");
      await p.click('[data-pb-mode="tokens"]');
      await p.selectOption("#pb-style", "bauhaus");
      await p.reload();
      await p.waitForFunction(() =>
        document.querySelector("#pb-output").innerText.includes("静かな 海"),
      );
      assert.equal(await p.inputValue("#pb-style"), "bauhaus");
      assert.equal(new URL(p.url()).searchParams.get("mode"), "tokens");
    });
    async function check(name, test) {
      try {
        await test();
        results.push({ width, name, pass: true });
      } catch (e) {
        results.push({
          width,
          name,
          pass: false,
          error: e.message.slice(0, 220),
        });
      }
    }
    await check("carousel", async () => {
      await p.goto("/");
      if (await p.locator("[data-slide]").last().isDisabled()) {
        assert(
          await p
            .locator(".exhibit-track")
            .evaluate((t) => t.scrollWidth <= t.clientWidth + 2),
        );
        return;
      }
      await p.locator("[data-slide]").last().click();
      await p.waitForFunction(
        () => document.querySelector(".exhibit-track").scrollLeft > 0,
      );
    });
    await check("pagination", async () => {
      await p.goto("/knowledge");
      await p.locator('a[href="/knowledge/page/2"]').first().click();
      await p.waitForURL("**/knowledge/page/2");
    });
    await check("parameter", async () => {
      await p.goto("/p/elastic-button");
      await p.waitForSelector("[data-ready=true]");
      await p.click('a[href="#ai-code"]');
      const before = await p.locator("pre").first().innerText();
      await p.getByRole("button", { name: "詳細", exact: true }).click();
      await p.locator("#pattern-param-lift").press("ArrowRight");
      await p.getByRole("button", { name: "コード", exact: true }).click();
      await p.waitForFunction(
        (t) => document.querySelector("pre").innerText !== t,
        before,
      );
    });
    await check("images", async () => {
      await p.goto("/prompt-builder?c=C-001");
      await p.click("#pb-review summary");
      const inputs = p.locator(".review-grid input");
      const buffer = await p.screenshot({
        clip: { x: 0, y: 0, width: 12, height: 12 },
      });
      for (const i of [0, 1])
        await inputs
          .nth(i)
          .setInputFiles({ name: "test.png", mimeType: "image/png", buffer });
      await p.waitForFunction(
        () =>
          [...document.querySelectorAll(".review-grid img")].filter(
            (x) => x.naturalWidth,
          ).length === 2,
      );
      await p.locator(".review-grid button").first().click();
      await inputs
        .first()
        .setInputFiles({ name: "bad.txt", mimeType: "text/plain", buffer });
      assert.match(await p.innerText(".review-grid"), /20 MB/);
    });
    await check("shelf", async () => {
      await p.goto("/composition/C-001");
      await p.click("#save-item");
      await p.reload();
      await p.click("#shelf-open");
      await p.waitForSelector("#entries [data-remove]");
      const [download] = await Promise.all([
        p.waitForEvent("download"),
        p.click("#export"),
      ]);
      const buffer = fs.readFileSync(await download.path());
      assert.equal(JSON.parse(buffer.toString())[0].path, "/composition/C-001");
      await p.click("#entries [data-remove]");
      const input = p.locator("#shelf input[type=file]");
      await input.setInputFiles({
        name: "test.json",
        mimeType: "application/json",
        buffer,
      });
      await p.waitForSelector("#entries [data-remove]");
      await input.setInputFiles({
        name: "bad.json",
        mimeType: "application/json",
        buffer: Buffer.from("{}"),
      });
      await p.waitForFunction(() =>
        document.querySelector("#shelf").innerText.includes("容量"),
      );
      assert.equal(await p.locator("#entries [data-remove]").count(), 1);
    });
    await p.close();
    console.log(
      width,
      results.filter((x) => x.width === width && !x.pass),
    );
  }
  await b.close();
  fs.writeFileSync(
    "docs/inventory/actions.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  if (results.some((r) => !r.pass)) process.exitCode = 1;
}
run();
