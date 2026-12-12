import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
export const json = (name, data) =>
  writeFileSync(
    "results/" + name + ".json",
    JSON.stringify(data, null, 2) + "\n",
  );
export async function run(test) {
  const server = createServer((req, res) => {
    try {
      const name = req.url === "/" ? "index.html" : req.url.slice(1);
      if (!/^[\w.-]+$/.test(name)) throw Error();
      const data = gzipSync(readFileSync("dist/" + name));
      res.writeHead(200, {
        "Content-Type": name.endsWith(".js") ? "text/javascript" : "text/html",
        "Content-Encoding": "gzip",
        "Content-Length": data.length,
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    await test(b, "http://127.0.0.1:" + server.address().port);
  } finally {
    await b.close();
    server.close();
  }
}
