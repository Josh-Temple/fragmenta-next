import { chromium } from "playwright-core";
import { createServer } from "node:http";
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { angle, rad } from "./art.mjs";
assert(
  Math.abs(12 * Math.tan((angle(12) * rad) / 2) - 6 * Math.tan(20 * rad)) <
    1e-10,
);
let server = createServer((req, res) => {
  let name = req.url.slice(1) || "index.html";
  if (!fs.readdirSync("dist").includes(name)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, {
    "Content-Encoding": "gzip",
    "Content-Type": name.endsWith("mjs")
      ? "text/javascript"
      : name.endsWith("css")
        ? "text/css"
        : name.endsWith("html")
          ? "text/html"
          : "application/json",
  });
  res.end(gzipSync(fs.readFileSync("dist/" + name)));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
let url = "http://127.0.0.1:" + server.address().port + "/";
let browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--disable-gpu", "--disable-webgl"],
});
let errors = [],
  log = {
    browser: browser.version(),
    os: process.platform,
    gpu: "disabled",
    cold: [],
    keys: [],
    checks: [],
  };
fs.mkdirSync("evidence", { recursive: true });
function capture(p, name) {
  return p.screenshot({ path: "evidence/" + name + ".jpg", quality: 86 });
}
function watch(p) {
  p.setDefaultTimeout(3800);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (!r.url().startsWith(url)) errors.push(r.url());
  });
}
async function ready(p) {
  await p.goto(url);
  await p.waitForSelector("#d");
  await p.evaluate(() => document.fonts.ready);
}
try {
  for (let [width, height] of [
    [360, 800],
    [390, 844],
    [800, 360],
    [1440, 900],
    [430, 900],
    [768, 1024],
  ]) {
    let p = await browser.newPage({ viewport: { width, height } });
    watch(p);
    await ready(p);
    let fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " overflow " + p.url(),
      );
    await fit();
    if (width !== 430 && width !== 768) {
      await capture(p, width + "-first");
      await p.click("#tabs button:nth-child(2)");
      await p.click("#pre1");
      assert.match(await p.innerText("#result"), /20.61%/);
      await p.click("#pre2");
      assert.match(await p.innerText("#result"), /82.42%/);
      await p.click("#pre0");
      await p.click("#tabs button:first-child");
      await p.click("#solve");
      await p.click("#person");
      assert.match(await p.innerText("#result"), /41.21%.*1.5倍/);
      await p.click("#mode button:last-child");
      await p
        .locator(".frame")
        .evaluate((el) => el.scrollIntoView({ block: "nearest" }));
      await p.evaluate(() => scrollTo(0, 0));
      await capture(p, width + "-edit");
      await p.click("#left");
      assert.equal(await p.inputValue("#cut"), "0");
      await p.click("#right");
      assert.equal(await p.inputValue("#cut"), "100");
      await p.click("#tabs button:last-child");
      await p.click("#share");
      assert.equal(
        JSON.parse(await p.inputValue("#body textarea")).camera.v,
        angle(12),
      );
      await p.keyboard.press("Escape");
      await p.click("#export summary");
      assert.match(
        await p.inputValue("#export textarea"),
        /撮影距離.*6m.*垂直画角-19.37°/,
      );
      await p.click("#reset");
      await p.goto(url + "#inline-validation/error");
      await p.waitForSelector("#flight");
      await capture(p, width + "-error");
      await p.fill("#flight", "AB123");
      await p.keyboard.press("Tab");
      assert.match(await p.innerText("#hint"), /形式が合っています/);
    }
    for (let id of [
      "C-001",
      "inline-validation",
      "tool-japanese-typography",
      "idea-color-01",
      "tool-markdown-editor",
      "harbor",
    ]) {
      await p.goto(url + "#" + id);
      await p.waitForTimeout(90);
      await fit();
      if (id === "C-001") {
        await p.click("#tree button:first-child");
        assert.match(await p.innerText("#result"), /横 0%/);
        await p.click("#tree button:last-child");
        assert.match(await p.innerText("#result"), /16.67%/);
      }
    }
    await p.close();
    log.checks.push(width);
  }
  let p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    forcedColors: "active",
    colorScheme: "dark",
  });
  watch(p);
  await ready(p);
  async function key(k) {
    await p.keyboard.press(k);
    log.keys.push([
      k,
      await p.evaluate(
        () =>
          document.activeElement.id ||
          document.activeElement.innerText?.slice(0, 14),
      ),
    ]);
  }
  async function to(selector) {
    for (let i = 0; i < 55; i++) {
      if (await p.evaluate((s) => document.activeElement.matches(s), selector))
        return;
      await key("Tab");
    }
    throw Error("keyboard " + selector);
  }
  await to("#find");
  await key("Enter");
  await p.waitForSelector("#results a");
  await p.keyboard.type("xyzzy");
  await p.waitForSelector('#hits:text("0件")');
  await key("Tab");
  await key("Enter");
  assert.equal(await p.locator("#results a").count(), 4);
  await key("Escape");
  assert(
    await p.locator("#find").evaluate((x) => x === document.activeElement),
  );
  await to("#tabs button:nth-child(2)");
  await key("Enter");
  await to("#pre3");
  await key("Enter");
  await to("#tabs button:last-child");
  await key("Enter");
  await to("#save");
  await key("Enter");
  await p.waitForSelector('#count:text("1")');
  await p.reload();
  await p.waitForSelector('#count:text("1")');
  await to("#shelf");
  await key("Enter");
  await p.waitForSelector("#versus");
  await to("#versus");
  await key("Enter");
  assert.match(await p.innerText("#diff"), /保存案/);
  await p.click("#shelf");
  await p.click("#resume");
  assert.equal(await p.inputValue("#d"), "12");
  await p.click("#lock");
  await p.click("#d");
  await p.press("#d", "End");
  assert.equal(await p.inputValue("#d"), "36");
  await p.click("#lock");
  assert.equal(await p.inputValue("#d"), "20.7");
  await p.click("#shelf");
  await p.click("#delete");
  await p.waitForSelector('#body:text("削除しました")');
  await p.close();
  p = await browser.newPage();
  watch(p);
  await p.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("denied");
      },
    }),
  );
  await ready(p);
  await p.click("#tabs button:last-child");
  await p.click("#save");
  assert.match(await p.innerText("#message"), /手動/);
  await p.context().setOffline(true);
  await p.click("#find");
  await p.waitForSelector("#retry");
  await p.context().setOffline(false);
  await p.click("#retry");
  await p.waitForSelector("#results a");
  await p.keyboard.press("Escape");
  await p.goto(url + "#tool-japanese-typography");
  await p.press("#lh", "ArrowRight");
  await p.click("#take summary");
  assert.match(await p.inputValue("#take textarea"), /line-height: 1.9/);
  await p.close();
  for (let i = 0; i < 10; i++) {
    p = await browser.newPage({ viewport: { width: 360, height: 800 } });
    watch(p);
    let session = await p.context().newCDPSession(p);
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 500000,
      uploadThroughput: 500000,
    });
    await p.addInitScript(() => {
      window.stats = { lcp: [], cls: [] };
      for (let [type, key] of [
        ["largest-contentful-paint", "lcp"],
        ["layout-shift", "cls"],
      ])
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            if (!e.hadRecentInput) stats[key].push(e.value ?? e.startTime);
          }),
        ).observe({ type, buffered: true });
    });
    await ready(p);
    let start = await p.evaluate(() => performance.now());
    await p.waitForTimeout(350);
    log.cold.push(
      await p.evaluate(
        (start) => ({
          start,
          ...stats,
          network: performance
            .getEntries()
            .filter((e) => ["navigation", "resource"].includes(e.entryType))
            .map((e) => [e.name.split("/").pop(), e.transferSize, e.duration]),
        }),
        start,
      ),
    );
    if (i < 9) await p.close();
  }
  log.frames = await p.evaluate(async () => {
    let a = [],
      input = document.querySelector("#d");
    for (let i = 0; i < 120; i++) {
      let start = performance.now();
      input.value = 6 + i / 10;
      input.dispatchEvent(new Event("input"));
      await new Promise(requestAnimationFrame);
      a.push(+(performance.now() - start).toFixed(2));
    }
    return a;
  });
  let session = await p.context().newCDPSession(p);
  async function heap() {
    await session.send("HeapProfiler.collectGarbage");
    return (await session.send("Runtime.getHeapUsage")).usedSize;
  }
  log.heap = [await heap()];
  for (let i = 0; i < 20; i++) {
    await p.click("#solve");
    await p.keyboard.press("Escape");
  }
  log.heap.push(await heap());
  assert.deepEqual(errors, []);
  let q = (a, k) => a.toSorted((a, b) => a - b)[Math.ceil(a.length * k) - 1];
  log.summary = {
    ready75: q(
      log.cold.map((c) => c.start),
      0.75,
    ),
    lcp75: q(
      log.cold.map((c) => c.lcp.at(-1)),
      0.75,
    ),
    cls75: q(
      log.cold.map((c) => c.cls.reduce((a, b) => a + b, 0)),
      0.75,
    ),
    frame95: q(log.frames, 0.95),
  };
  console.log(log.summary);
  fs.writeFileSync("evidence/log.json", JSON.stringify(log, null, 2) + "\n");
} finally {
  await browser.close();
  server.close();
}
