import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import fs from "node:fs";
const server = await preview({
  preview: { port: 4185, strictPort: true, host: "127.0.0.1" },
});
const url = "http://127.0.0.1:4185/";
let b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let log = { browser: b.version(), runs: [], errors: [] };
try {
  for (let [width, height] of [
    [1440, 900],
    [360, 800],
    [390, 844],
    [800, 360],
    [430, 920],
    [768, 1024],
  ]) {
    let p = await b.newPage({
      viewport: { width, height },
      isMobile: width < 740,
      hasTouch: width < 740,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => {
      console.error(e);
      log.errors.push(e.message);
    });
    const click = (id) => p.locator("#" + id).click(),
      snap = async (key) => {
        await p.waitForTimeout(180);
        await p.screenshot({
          path: "evidence/" + width + "-" + key + ".jpg",
          quality: 90,
        });
      };
    await p.goto(url);
    await p.waitForFunction(() => performance.getEntriesByName("basic").length);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    let run = await p.evaluate(() => ({
      width: innerWidth,
      basic: performance.getEntriesByName("basic")[0].startTime,
      resources: performance
        .getEntriesByType("resource")
        .map((e) => [e.name, e.transferSize, e.responseEnd]),
    }));
    log.runs.push(run);
    await snap("01");
    if (width === 430 || width === 768) {
      await p.emulateMedia({ forcedColors: "active" });
      await click("list");
      await p.fill("#q", "Ｃ－１０６");
      await p.waitForSelector("#hits button");
      await p.keyboard.press("Escape");
      await p.close();
      continue;
    }
    await click("gpu");
    await p.waitForFunction(() => performance.getEntriesByName("paint").length);
    run.gpu = await p.evaluate(() => {
      let e = performance
        .getEntriesByType("resource")
        .find((e) => e.name.includes("stage-"));
      return [
        e.transferSize,
        performance.getEntriesByName("paint")[0].startTime - e.startTime,
      ];
    });
    await snap("02");
    let c = await p.locator("#cam").boundingBox();
    await p.mouse.move(c.x + 24, c.y + 24);
    await p.mouse.down();
    await p.mouse.move(c.x + 24 - (78 * width) / 1400, c.y + 34, { steps: 3 });
    await p.mouse.up();
    assert(!(await p.isDisabled("#lock")));
    await click("pre1");
    await p.evaluate(() => scrollTo(0, 0));
    await snap("03");
    await click("lock");
    await p.evaluate(() => scrollTo(0, 0));
    await snap("04");
    assert.match(await p.innerText("#reading"), /20.63/);
    await click("compare");
    await click("split");
    await snap("05");
    await p.keyboard.press("Escape");
    await click("stash");
    await click("put");
    await p.waitForSelector("#restore");
    await p.reload();
    await click("stash");
    await click("restore");
    assert.match(await p.innerText("#reading"), /20.63/);
    await click("stash");
    await click("versus");
    await p.keyboard.press("Escape");
    await click("stash");
    await click("remove");
    await p.waitForSelector("#remove", { state: "detached" });
    await p.keyboard.press("Escape");
    await p.goto(url + "#inline-validation");
    await p.waitForSelector("#code");
    await snap("failure");
    await p.fill("#code", "AB123");
    await p.keyboard.press("Tab");
    assert.match(await p.innerText("#feedback"), /一致/);
    await p.goto(url + "#tool-japanese-typography");
    await p.focus("#extra input[type=range]");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    assert.match(await p.inputValue("textarea"), /1.9/);
    await p.close();
    console.log(run);
  }
  assert.deepEqual(log.errors, []);
} finally {
  fs.writeFileSync("evidence/log.json", JSON.stringify(log, null, 2));
  await b.close();
  await server.close();
}
