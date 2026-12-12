import fs from "node:fs";
import http from "node:http";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
const server = http.createServer((req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  if (!/^[\w.]+$/.test(file) || !fs.existsSync("dist/" + file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  const ext = file.split(".").pop();
  const data = fs.readFileSync("dist/" + file);
  res.setHeader(
    "Content-Type",
    {
      html: "text/html",
      css: "text/css",
      js: "text/javascript",
      png: "image/png",
      json: "application/json",
    }[ext],
  );
  res.setHeader("Content-Encoding", "gzip");
  res.end(gzipSync(data));
});
server.listen(4175, "127.0.0.1");
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--disable-gpu", "--no-sandbox"],
});
const out = { browser: browser.version(), cold: [], motion: [] };
const file = "evidence/performance.json";
const save = () => fs.writeFileSync(file, JSON.stringify(out));
const percent = (arr, q) =>
  [...arr].sort((a, b) => a - b)[Math.ceil(arr.length * q) - 1];
let p, session;
for (let i = 0; i < 10; i++) {
  if (p) await p.close();
  p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  session = await p.context().newCDPSession(p);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  await session.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 500000,
    uploadThroughput: 500000,
  });
  await p.addInitScript(() => {
    window.lcp = 0;
    window.cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await p.goto("http://127.0.0.1:4175/");
  await p.waitForTimeout(300);
  await p.tap("#flip");
  await p.tap("#tab1");
  await p.tap("#tilt");
  await p.waitForFunction(
    () => performance.getEntriesByName("tilt-ready").length,
  );
  const sample = await p.evaluate(() => {
    const mark = (k) => performance.getEntriesByName(k)[0].startTime;
    const traffic = [
      ...performance.getEntriesByType("navigation"),
      ...performance.getEntriesByType("resource"),
    ].map((e) => [e.name, e.transferSize, e.encodedBodySize, e.duration]);
    return {
      basic: mark("basic-ready"),
      advanced: mark("tilt-ready") - mark("tilt-start"),
      lcp,
      cls,
      traffic,
    };
  });
  out.cold.push(sample);
  save();
}
for (const key of ["basic", "advanced", "lcp", "cls"])
  console.log(
    key,
    percent(
      out.cold.map((v) => v[key]),
      0.75,
    ),
  );
const heap = async () => {
  await session.send("HeapProfiler.collectGarbage");
  return (await session.send("Runtime.getHeapUsage")).usedSize;
};
out.heapBefore = await heap();
await p.evaluate(() => {
  for (let i = 0; i < 40; i++) document.getElementById("tab1").click();
});
out.heapAfter = await heap();
for (const rate of [1, 4]) {
  await session.send("Emulation.setCPUThrottlingRate", { rate });
  for (let run = 0; run < 3; run++) {
    const values = await p.evaluate(
      () =>
        new Promise((resolve) => {
          const slider = document.querySelector("#d");
          let start = performance.now(),
            prev = 0,
            last = 0,
            frames = [],
            latency = [];
          function tick(t) {
            if (last) {
              frames.push(t - prev);
              latency.push(performance.now() - last);
            }
            if (t - start >= 30000) {
              resolve({ frames, latency });
              return;
            }
            slider.value = 9 + 3 * Math.sin(((t - start) * Math.PI) / 1500);
            prev = t;
            last = performance.now();
            slider.dispatchEvent(new Event("input", { bubbles: true }));
            requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }),
    );
    const r = {
      rate,
      run,
      frame95: percent(values.frames, 0.95),
      latency95: percent(values.latency, 0.95),
      ...values,
    };
    console.log(rate, run, r.frame95, r.latency95);
    out.motion.push(r);
    save();
  }
}
await browser.close();
server.close();
