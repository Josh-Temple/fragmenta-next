import { run, json } from "./harness.js";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
const chunk =
  "/" +
  readdirSync("dist").find(
    (f) => statSync("dist/" + f).size > 300000 && f.endsWith(".js"),
  );
await run(async (b, url) => {
  const logs = [];
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [800, 360],
    [1440, 900],
    [430, 932],
    [768, 1024],
    [932, 430],
    [1024, 768],
    [844, 390],
    [900, 1440],
  ]) {
    const save = logs.length < 4;
    const p = await b.newPage({
      viewport: { width, height },
      colorScheme: save ? "light" : "dark",
      forcedColors: save ? "none" : "active",
      reducedMotion: "reduce",
    });
    const shot = async (name) => {
      if (save)
        await p.screenshot({ path: "results/" + width + "-" + name + ".png" });
    };
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === "webgl2" ? null : get.call(this, name, ...args);
      };
      if (matchMedia("(forced-colors: active)").matches)
        Object.defineProperty(window, "sessionStorage", {
          get() {
            throw Error("storage denied");
          },
        });
    });
    await p.goto(url);
    await shot("first");
    await p.keyboard.press("Tab");
    const keys = [];
    for (let i = 0; i < 5; i++) {
      keys.push(await p.evaluate(() => document.activeElement.textContent));
      await p.keyboard.press("Tab");
    }
    await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(() => lab.state().s.d), 12);
    await p.evaluate(() => window.scrollTo(0, 0));
    await shot("change");
    await p.click("#enable");
    await p.waitForFunction(() =>
      document.querySelector("#notice").textContent.includes("開始できません"),
    );
    await shot("failure");
    await p.context().setOffline(true);
    await p.locator("#d").focus();
    await p.keyboard.press("ArrowRight");
    const log = await p.evaluate(() => ({
      d: lab.state().s.d,
      overflow: document.documentElement.scrollWidth > innerWidth,
      notice: document.querySelector("#notice").textContent,
      focus: document.activeElement.id,
    }));
    assert.equal(log.d, 12.1);
    assert(!log.overflow, JSON.stringify({ width, log }));
    logs.push({ width, height, keys, ...log });
    await p.close();
  }
  const p = await b.newPage();
  await p.route("**" + chunk, (r) => r.abort());
  await p.goto(url);
  await p.evaluate(() => lab.update({ d: 11 }));
  await p.evaluate(() => lab.enable());
  logs.push({
    abort: await p.locator("#notice").textContent(),
    d: (await p.evaluate(() => lab.state())).s.d,
  });
  assert.equal(logs.at(-1).d, 11);
  assert.match(logs.at(-1).abort, /SVG/);
  await p.close();
  json("failures", logs);
  const runs = [];
  for (let i = 0; i < 10; i++) {
    const page = await b.newPage({ viewport: { width: 390, height: 844 } });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 500000,
      uploadThroughput: 500000,
    });
    await page.addInitScript(() => {
      window.cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          if (!e.hadRecentInput) window.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver(
        (l) => (window.lcp = l.getEntries().at(-1).startTime),
      ).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(url);
    await page.waitForTimeout(500);
    const result = await page.evaluate(async () => {
      const resources = () =>
        [
          ...performance.getEntriesByType("navigation"),
          ...performance.getEntriesByType("resource"),
        ].map((e) => ({
          name: new URL(e.name).pathname,
          bytes: e.encodedBodySize,
          transfer: e.transferSize,
          duration: e.duration,
        }));
      const first = resources(),
        { lcp, cls } = window;
      const start = performance.now();
      await lab.enable();
      const tick = () =>
        new Promise((r) => requestAnimationFrame(() => r(performance.now())));
      await tick();
      const ready = (await tick()) - start;
      return { first, lcp, cls, ready, all: resources(), active: !!lab.gpu() };
    });
    assert(result.active && !result.first.some((r) => r.name === chunk));
    runs.push(result);
    json("cold", runs);
    await page.close();
  }
});
