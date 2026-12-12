import { chromium } from "playwright";
import { preview } from "vite";
import fs from "node:fs";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4201, strictPort: true },
});
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let results = { browser: b.version(), runs: [] };
try {
  for (let i = 0; i < 10; i++) {
    let p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    let c = await p.context().newCDPSession(p);
    await c.send("Network.enable");
    await c.send("Network.setCacheDisabled", { cacheDisabled: true });
    await c.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 500000,
      uploadThroughput: 500000,
    });
    await p.addInitScript(() => {
      window.metrics = { cls: 0 };
      new PerformanceObserver((l) => {
        for (let e of l.getEntries())
          if (!e.hadRecentInput) metrics.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver(
        (l) => (metrics.lcp = l.getEntries().at(-1).startTime),
      ).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await p.goto("http://127.0.0.1:4201/");
    await p.waitForTimeout(300);
    await p.evaluate(() => {
      performance.mark("begin");
      document.querySelector("#gpu").click();
    });
    await p.waitForFunction(() => performance.getEntriesByName("paint").length);
    let measurements = await p.evaluate(async () => {
      let mark = (n) => performance.getEntriesByName(n)[0].startTime;
      let frame = () => new Promise((r) => requestAnimationFrame(r));
      await frame();
      await frame();
      return {
        ...metrics,
        basicMs: mark("basic"),
        gpuSubmitMs: mark("paint") - mark("begin"),
        gpuTwoFramesMs: performance.now() - mark("begin"),
        network: [
          ...performance.getEntriesByType("navigation"),
          ...performance.getEntriesByType("resource"),
        ].map((e) => [e.name, e.transferSize, e.responseEnd]),
      };
    });
    if (i === 9) {
      for (let layer of ["gpu", "svg"]) {
        if (layer === "svg") await p.click("#gpu");
        measurements[layer] = await p.evaluate(async () => {
          let input = document.querySelector("#controls input[type=range]"),
            samples = [];
          let frame = () => new Promise((r) => requestAnimationFrame(r));
          await frame();
          for (let i = 0; i < 50; i++) {
            let t = performance.now();
            input.value = 6 + i * 0.1;
            input.dispatchEvent(new Event("input"));
            await frame();
            samples.push(performance.now() - t);
          }
          return { samples, p95: [...samples].sort((a, b) => a - b)[47] };
        });
      }
    }
    results.runs.push(measurements);
    fs.writeFileSync("evidence/perf.json", JSON.stringify(results, null, 2));
    console.log(i, measurements.basicMs, measurements.gpuTwoFramesMs);
    await p.close();
  }
} finally {
  await b.close();
  await server.close();
}
