import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  }),
  p = await b.newPage({ viewport: { width: 1440, height: 960 } });
p.on("pageerror", console.error);
p.on("console", (m) => console.log(m.text().slice(0, 200)));
await p.goto("http://localhost:5173/bake.html");
await p.waitForFunction(() => window.bake !== undefined);
for (let [name, ...a] of [
  ["map", "map"],
  ["photo", "photo"],
  ["far", "photo", 12],
  [
    "lock",
    "photo",
    12,
    (2 * Math.atan(Math.tan(Math.PI / 9) / 2) * 180) / Math.PI,
  ],
]) {
  await p.evaluate((a) => window.bake(...a), a);
  await p.screenshot({ path: "/tmp/" + name + ".png", omitBackground: true });
  execFileSync("convert", [
    "/tmp/" + name + ".png",
    "-quality",
    "89",
    "public/" + name + ".webp",
  ]);
}
await b.close();
