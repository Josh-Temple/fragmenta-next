import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fixed, tan } from "./projection.js";
assert(Math.abs(1.8 / (24 * tan(fixed(12))) - 1.8 / (12 * tan(40))) < 1e-12);
assert(Math.abs((18 * tan(40)) / (24 * tan(fixed(12))) - 1.5) < 1e-12);
const server = await preview({
  preview: { host: "127.0.0.1", port: 4225, strictPort: true },
});
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
let p = await b.newPage({ viewport: { width: 360, height: 800 } });
p.setDefaultTimeout(4500);
let keys = [];
try {
  await p.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("denied");
      },
    }),
  );
  await p.goto("http://127.0.0.1:4225/");
  async function press(key) {
    await p.keyboard.press(key);
    keys.push(key + " " + (await p.evaluate(() => document.activeElement.id)));
  }
  async function tab(id) {
    for (let i = 0; i < 45; i++) {
      if ((await p.evaluate(() => document.activeElement.id)) === id) return;
      await press("Tab");
    }
    throw Error(id);
  }
  await tab("gpu");
  await press("Enter");
  await p.waitForSelector("#notice:not(:empty)");
  await tab("cam");
  await press("ArrowLeft");
  assert.match(await p.innerText("#reading"), /6.1/);
  await tab("compare");
  await press("Enter");
  await tab("split");
  await press("Enter");
  await press("Escape");
  assert.equal(await p.evaluate(() => document.activeElement.id), "compare");
  await p.click("#stash");
  await p.getByText("保存領域を利用できません").waitFor();
  await press("Escape");
  await p.route("**/index.json", (r) => r.abort());
  await p.click("#list");
  await p.waitForSelector("#retry");
  await p.unroute("**/index.json");
  await p.click("#retry");
  await p.waitForSelector("#hits button");
  await p.fill("#q", "zznonentryzz");
  assert.match(await p.innerText("#hits"), /0 件/);
  await p.click("#clear");
  assert.equal(await p.locator("#hits button").count(), 334);
  await p.click("#link0");
  await p.waitForSelector("#pairs");
  await press("Escape");
  await p.click("#pre1");
  await p.click("#lock");
  await p.setViewportSize({ width: 800, height: 360 });
  await p.click("#foot");
  assert.match(await p.innerText("#reading"), /6.0 m/);
  await p.click("#foot");
  assert.match(await p.innerText("#reading"), /20.63/);
  await p.context().setOffline(true);
  await p.click("#near");
  assert.match(await p.innerText("#reading"), /11.0 m/);
  fs.writeFileSync("evidence/keyboard.txt", keys.join("\n") + "\n");
  console.log(
    "projection, keyboard, WebGL denial, storage denial, index retry, empty search, rotation, footprint and offline controls OK",
  );
} finally {
  await b.close();
  await server.close();
}
