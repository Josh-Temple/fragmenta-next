import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { camera, base, match } from "./art.js";
const url = "http://127.0.0.1:4173/";
const capture = process.env.CAPTURE === "1";
const near = (a, b) => assert(Math.abs(a - b) < 1e-7);
const height = (c) => camera(c)(0, 0)[1] - camera(c)(0, 1.8)[1];
near(height(base), height(match));
near(height({ ...base, d: 12 }), height(base) / 2);
near(height({ ...base, v: match.v }), height(base) * 2);
near(
  (camera(match)(1, 0, 12)[0] - 600) / (camera(base)(1, 0, 12)[0] - 600),
  1.5,
);
let log = [];
function pass(t) {
  console.log(t);
  log.push(t);
}
pass("投影高・距離単独・画角単独・背景倍率");
for (const type of process.env.ALL ? [chromium, firefox, webkit] : [chromium]) {
  const chrome = type === chromium;
  const browser = await type.launch(
    chrome
      ? {
          executablePath: process.env.CHROME || "/usr/bin/chromium",
          args: ["--disable-gpu", "--no-sandbox"],
        }
      : {},
  );
  pass(type.name() + " " + browser.version());
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [800, 360],
    [1440, 900],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 900,
      colorScheme: width === 430 ? "dark" : "light",
      reducedMotion: width === 390 ? "reduce" : "no-preference",
      forcedColors: width === 768 && chrome ? "active" : "none",
    });
    p.setDefaultTimeout(5000);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error" && m.text().includes("attribute"))
        errors.push(m.text().slice(0, 150));
    });
    const click = (id) => p.locator("#" + id).click();
    const shot = async (name) => {
      if (chrome && capture && ![430, 768].includes(width)) {
        await p.mouse.move(0, 0);
        await p.waitForTimeout(310);
        await p.screenshot({
          path: "evidence/" + width + "-" + name + ".jpg",
          quality: 92,
        });
      }
    };
    const fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " overflow " + p.url(),
      );
    await p.goto(url);
    await fit();
    await shot("01-first");
    const ruler = () =>
      p
        .locator("#frame [data-guide] path")
        .first()
        .evaluate((e) => {
          let r = e.getBoundingClientRect();
          return [r.y, r.height];
        });
    const a = await ruler();
    for (let i = 0; i < 10; i++) {
      await click("flip");
      const b = await ruler();
      assert(
        Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[0] - b[0]) <= 1,
        JSON.stringify({ width, a, b }),
      );
      await click("flip");
    }
    await click("flip");
    await shot("02-second");
    await click("marks");
    await shot("03-height");
    await click("edges");
    await shot("04-edges");
    await click("only");
    await shot("05-distance");
    assert.match(await p.innerText("#measures"), /40°/);
    await click("only");
    assert.match(await p.innerText("#measures"), /20.6/);
    await shot("06-correct");
    await click("tab0");
    await click("pair");
    await fit();
    assert.equal(await p.locator("#frame svg").count(), 2);
    await click("wipe");
    await fit();
    await click("start");
    assert.equal(await p.inputValue("#split"), "0");
    await click("end");
    assert.equal(await p.inputValue("#split"), "100");
    await click("single");
    await click("tab1");
    await fit();
    await shot("07-controls");
    await click("tilt");
    await p.waitForSelector("#p:enabled");
    await p.locator("#p").press("ArrowRight");
    await p.waitForSelector("#frame svg");
    assert.equal(await p.inputValue("#p"), "1");
    await click("correct");
    await click("lock");
    await p.locator("#d").press("End");
    assert.equal(await p.inputValue("#d"), "20.7");
    await click("correct");
    await click("tab2");
    await fit();
    await click("share");
    let preview = await p.locator("#preview textarea").inputValue();
    assert(!preview.includes("AB12"));
    await click("save");
    await p.waitForSelector('#notice:has-text("保存しました")');
    await p.reload();
    await click("saved");
    await click("restore");
    await p.waitForSelector("#frame.pair");
    await click("saved");
    await click("remove");
    await click("saved");
    await p.waitForSelector('#modal:has-text("保存はまだ")');
    await p.keyboard.press("Escape");
    await p.goto(url + preview);
    await p.waitForSelector('#measures:has-text("20.6")');
    await p.goto(url + "#C-001");
    await p.waitForSelector('#title:has-text("一本松")');
    await click("flip");
    await click("marks");
    await fit();
    await shot("pine");
    await p.goto(url + "#inline-validation");
    await p.waitForSelector("#flight");
    await fit();
    await shot("error");
    await click("flip");
    await p.fill("#flight", "AB123");
    await p.keyboard.press("Tab");
    assert.match(await p.innerText("#feedback"), /合っています/);
    await click("tab1");
    await click("無効");
    assert(await p.isDisabled("#flight"));
    await click("エラー");
    await click("night");
    await click("narrow");
    await fit();
    await p.goto(url + "#tool-japanese-typography");
    await p.waitForSelector(".folio");
    await click("flip");
    await shot("type");
    await click("tab1");
    await p.locator("#line").press("ArrowRight");
    assert.equal(
      await p.locator(".folio p").evaluate((el) => el.style.lineHeight),
      "1.9",
    );
    await click("tab2");
    assert.match(await p.inputValue("#out"), /line-height: 1.9/);
    await p.goto(url + "#index");
    await p.waitForSelector("#search");
    assert.equal(await p.locator("#results a").count(), 334);
    await p.fill("#search", "Ｃ－００１");
    assert.equal(await p.locator("#results a").count(), 1);
    await click("speed");
    assert.equal(await p.locator("#results a").count(), 4);
    await p.fill("#search", "zz987654");
    assert.match(await p.innerText("#results"), /0 件/);
    await click("clear");
    await fit();
    await p.goto(url + "#idea-color-01");
    await p.waitForSelector('#page:has-text("未検証")');
    await p.goto(url + "#tool-markdown-editor");
    await p.waitForSelector('#page:has-text("未決定")');
    await fit();
    assert.deepEqual(errors, []);
    await p.close();
    pass(
      width +
        "×" +
        height +
        " 10往復・比較・仰角・固定限界・保存復帰削除・共有・松・便名・行高・索引・資料・企画",
    );
  }
  const p = await browser.newPage({ viewport: { width: 360, height: 800 } });
  p.setDefaultTimeout(5000);
  await p.goto(url);
  const key = async (k) => {
    await p.keyboard.press(k);
    return p.evaluate(
      () =>
        document.activeElement.id ||
        document.activeElement.textContent.trim().slice(0, 12),
    );
  };
  let trace = [];
  for (let i = 0; i < 15; i++) {
    let id = await key("Tab");
    trace.push(id);
    if (id === "flip") break;
  }
  assert.equal(trace.at(-1), "flip");
  await key("Enter");
  assert.match(await p.innerText("#edition"), /B/);
  for (let i = 0; i < 10; i++) {
    let id = await key("Tab");
    trace.push(id);
    if (id === "tab0") break;
  }
  await key("Enter");
  trace.push(await key("Escape"));
  assert(await p.isHidden("#sheet"));
  pass("Tab → " + trace.join(" → ") + " / EnterでB、比較を開きEsc");
  await p.context().setOffline(true);
  await p.locator('nav a[href="#index"]').click();
  await p.waitForSelector("#retry");
  await p.context().setOffline(false);
  await p.click("#retry");
  await p.waitForSelector("#search");
  await p.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("denied");
      },
    }),
  );
  await p.goto(url + "#harbor");
  await p.reload();
  await p.click("#tab2");
  await p.click("#save");
  await p.waitForSelector('#notice:has-text("保存できません")');
  assert.match(await p.inputValue("#out"), /distanceM/);
  pass("オフライン取得失敗と再試行・保存拒否後の全文保持");
  await browser.close();
}
if (capture) fs.writeFileSync("evidence/test.txt", log.join("\n") + "\n");
