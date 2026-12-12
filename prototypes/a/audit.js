import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--disable-gpu", "--no-sandbox"],
});
const url = "http://127.0.0.1:4173/";
let results = [];
for (let width of [360, 390, 430, 768, 800, 1440]) {
  let p = await browser.newPage({
    viewport: { width, height: { 360: 800, 390: 844, 800: 360 }[width] || 900 },
  });
  p.setDefaultTimeout(4000);
  await p.goto(url);
  let events = [];
  async function press(key) {
    await p.keyboard.press(key);
    events.push(
      key +
        " → " +
        (await p.evaluate(
          () =>
            document.activeElement.id ||
            document.activeElement.innerText.slice(0, 12),
        )),
    );
  }
  async function tab(id) {
    for (let i = 0; i < 24; i++) {
      await press("Tab");
      if ((await p.evaluate(() => document.activeElement.id)) === id) return;
    }
    throw Error("tab stop " + id);
  }
  await press("Tab");
  await press("Enter");
  assert.equal(await p.evaluate(() => document.activeElement.id), "title");
  await tab("flip");
  await press("Enter");
  await tab("marks");
  await press("Enter");
  await tab("edges");
  await press("Enter");
  await tab("only");
  await press("Enter");
  assert.match(await p.innerText("#measures"), /40°/);
  await press("Enter");
  await tab("tab1");
  await press("Enter");
  await tab("d");
  await press("Home");
  assert.equal(await p.inputValue("#d"), "2");
  await press("ArrowRight");
  assert.equal(await p.inputValue("#d"), "2.1");
  await press("Escape");
  await tab("tab2");
  await press("Enter");
  await tab("select");
  await press("Enter");
  assert.match(await p.inputValue("#out"), /2\.1/);
  results.push({ width, events });
  await p.reload();
  await p.click("#tab1");
  await p.route("**/tilt.json", (r) => r.abort());
  await p.click("#tilt");
  await p.waitForSelector('#tilt:has-text("再試行")');
  await p.evaluate(() =>
    document.querySelector("#tilt").scrollIntoView({ block: "center" }),
  );
  await p.waitForTimeout(350);
  if (width !== 430 && width !== 768)
    await p.screenshot({
      path: "evidence/" + width + "-load-failure.jpg",
      quality: 90,
    });
  await p.unroute("**/tilt.json");
  await p.click("#tilt");
  await p.waitForSelector("#p:enabled");
  await p.click("#reverse");
  await p.click("#stay");
  assert.match(await p.innerText("#measures"), /6 m/);
  await p.click("#reverse");
  await p.click("#keep");
  assert.match(await p.innerText("#measures"), /12 m/);
  await p.locator("#p").press("ArrowRight");
  await p.click("#tab2");
  await p.click("#share");
  let value = await p.inputValue("#preview textarea");
  await p.goto(url + "#harbor/%7B%22schema%22%3A123%7D");
  await p.waitForSelector('#notice:has-text("復元できません")');
  assert.equal(
    value,
    "#harbor/" +
      encodeURIComponent(
        JSON.stringify(
          JSON.parse(
            (await p.inputValue("#out")).split("／ ")[1].split("\n固定")[0],
          ),
        ),
      ),
  );
  await p.goto(url + "#c-106");
  await p.waitForSelector('#title:has-text("松")');
  await p.close();
  console.log(width, "OK");
}
fs.writeFileSync("evidence/keyboard.json", JSON.stringify(results, null, 2));
await browser.close();
