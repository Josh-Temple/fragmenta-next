const { chromium } = require("playwright"),
  fs = require("node:fs");
const dist = process.env.OLD + "/dist/",
  base = "http://127.0.0.1:4173";
const paths = [
  ...fs
    .readFileSync(dist + "sitemap.xml", "utf8")
    .matchAll(/<loc>(.*?)<\/loc>/g),
].map((m) => new URL(m[1]).pathname);
paths.push("/search", "/404");
const index = require(dist + "catalog/index/search.json");
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/chromium",
  });
  const all = {};
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const p = await browser.newPage();
      let errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      while (paths.length) {
        const url = paths.shift(),
          item = index.find((x) => x.path === url);
        errors = [];
        await p.setViewportSize({ width: 360, height: 850 });
        const res = await p.goto(base + url, { waitUntil: "load" });
        if (await p.locator("[data-widget]").count())
          await p
            .waitForSelector("[data-widget][data-ready=true]", {
              state: "attached",
              timeout: 5000,
            })
            .catch(() => errors.push("widget"));
        const data = await p.evaluate(() => ({
          heading: document.querySelector("main h1")?.innerText,
          canonical: document.querySelector("[rel=canonical]")?.href,
          cards: [...document.querySelectorAll("main a[href]")].map(
            (a) => a.pathname,
          ),
          text: document.querySelector("main")?.innerText || "",
        }));
        const row = (all[url] = {
          status: res.status(),
          heading: data.heading,
          canonical: data.canonical,
          errors,
          overflow: [],
          broken: [],
        });
        if (item)
          row.statusVisible = data.text.includes(
            require(dist + "catalog/items" + url + ".json").statusLabel,
          );
        else row.links = [...new Set(data.cards)];
        for (const width of [360, 390, 430, 768, 1440]) {
          await p.setViewportSize({ width, height: 850 });
          const delta = await p.evaluate(async () => {
            await new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            );
            return document.documentElement.scrollWidth - innerWidth;
          });
          if (delta > 1) row.overflow.push([width, delta]);
          if (
            [
              "/",
              "/composition/C-001",
              "/prompt-builder",
              "/p/elastic-button",
              "/knowledge/idea-color-01",
            ].includes(url) &&
            [360, 1440].includes(width)
          )
            await p.screenshot({
              path:
                process.env.OLD +
                "/shot" +
                url.replaceAll("/", "_") +
                width +
                ".png",
            });
        }
        row.broken = await p.evaluate(() =>
          [...document.images]
            .filter(
              (i) => i.hasAttribute("src") && i.complete && !i.naturalWidth,
            )
            .map((i) => i.getAttribute("src")),
        );
      }
    }),
  );
  await browser.close();
  fs.writeFileSync(
    "docs/inventory/browser.json",
    JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 2) +
      "\n",
  );
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
