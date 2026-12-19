// node atlas/plates/transfer.cjs http://localhost:8011
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function verify(page, path) {
  const prints = path.startsWith("prints");
  const input = page.locator("input").first();
  await page.goto(new URL(path, process.argv[2]).href);
  await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
  const problems = await page.evaluate(async () =>
    (await axe.run()).violations.map(v => [v.id, v.nodes[0].target]));
  assert.deepEqual(problems, []);
  for (const width of [320,360,430,768,1440,390]) {
    await page.setViewportSize({width,height:844});
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await input.press("End");
  await page.tap(prints ? "#grid" : "#guide");
  await page.tap("#compare");
  assert.equal(await input.inputValue(), prints ? "0" : path.includes("pose") ? "70" : "50");
  await input.press("ArrowRight");
  assert.equal(await page.getAttribute("#compare","aria-pressed"), "false");
  if (path.endsWith("camera/") || path.endsWith("city/")) {
    await page.locator("input").last().press("End");
    assert.match(await page.getAttribute("#entry","href"), /A-021/);
    await page.tap("#compare");
    assert.match(await page.getAttribute("#entry","href"), /A-020/);
  }
  if (path.includes("pose")) {
    await page.selectOption("select","5");
    assert.doesNotMatch(await page.getAttribute("#make","href"), /&p=/);
  }
  const link = await page.getAttribute(prints ? "#studio" : "#make","href");
  assert.match(link, /transfer=new&scene=(city|cape|camera|harbor)/);
  if (path.endsWith("landscape")) assert.match(link, /scene=cape/);
  assert.match(await page.getAttribute("#merge","href"), /transfer=merge&(light|a|c|p)=[^&]+$/);
  const [download] = await Promise.all([
    page.waitForEvent("download"), page.tap(prints ? "#save" : "#png")
  ]);
  assert(!await download.failure());
  console.log(path, link, await input.ariaSnapshot());
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    for (const path of ["prints/#city","prints/#landscape","exhibition/city/",
        "exhibition/sea/","exhibition/camera/","exhibition/pose/"]) {
      await verify(page,path);
    }
  } finally {
    await browser.close();
  }
})();
