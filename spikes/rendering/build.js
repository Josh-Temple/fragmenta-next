import { build } from "esbuild";
import {
  readdirSync,
  unlinkSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  copyFileSync,
} from "node:fs";
import { initial, world } from "./model.js";
import { svg } from "./svg.js";
mkdirSync("dist", { recursive: true });
for (const file of readdirSync("dist"))
  if (/^module-[A-Z0-9]+\.js$/.test(file)) unlinkSync("dist/" + file);
await build({
  entryPoints: ["app.js"],
  bundle: true,
  format: "esm",
  splitting: true,
  minify: true,
  outdir: "dist",
  chunkNames: "module-[hash]",
});
writeFileSync(
  "dist/index.html",
  readFileSync("index.html", "utf8")
    .replace("<!--still-->", svg(initial, world(initial)))
    .replace("<!--map-->", svg(initial, world(initial), true)),
);
copyFileSync("node_modules/three/LICENSE", "dist/THREE-LICENSE.txt");
