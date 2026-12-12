import fs from "node:fs";
import { PNG } from "pngjs";
import { art, base } from "./art.js";
const read = (f) => fs.readFileSync(f, "utf8");
fs.mkdirSync("dist", { recursive: true });
const write = (f, v) => fs.writeFileSync("dist/" + f, v);
const catalog = JSON.parse(
  read("../../docs/requirements/CONTENT_CATALOG.json"),
).map(({ id, titleJa, titleEn, publication, sectionJa }) => [
  id,
  titleJa,
  titleEn,
  publication,
  sectionJa,
]);
const { directions, retired } = JSON.parse(
  read("../../docs/requirements/DISCOVERY.json"),
);
write(
  "index.json",
  JSON.stringify({
    catalog,
    retired,
    speed: directions.find((t) => t[0] === "疾走感"),
  }),
);
const tile = new PNG({ width: 256, height: 256 });
let seed = 135;
for (let i = 0; i < tile.data.length; i += 4) {
  seed = (seed * 16807) % 2147483647;
  tile.data.fill(seed % 256, i, i + 3);
  tile.data[i + 3] = 255;
}
write("grain.png", PNG.sync.write(tile, { colorType: 0 }));
write(
  "index.html",
  read("index.html").replace("<!--print-->", art(base, "static")),
);
for (let f of ["style.css", "app.js", "art.js"]) write(f, read(f));
// Expand relative path commands only for the optional tilted camera.
import svgpath from "svgpath";
import { layers } from "./art.js";
write(
  "tilt.json",
  JSON.stringify(
    layers.map(([z, drawing]) => {
      const parts = [""];
      const append = (s) => (parts[parts.length - 1] += s);
      let end = 0;
      for (let m of drawing.matchAll(/ d="([^"]+)"/g)) {
        append(drawing.slice(end, m.index + 4));
        svgpath(m[1])
          .abs()
          .unshort()
          .unarc()
          .iterate(([cmd, ...args], i, x, y) => {
            if (cmd === "H") {
              cmd = "L";
              args.push(y);
            }
            if (cmd === "V") {
              cmd = "L";
              args.unshift(x);
            }
            append(cmd);
            for (let j = 0; j < args.length; j += 2)
              parts.push(
                [args[j], args[j + 1]].map((n) => +n.toFixed(3)),
                "",
              );
          });
        end = m.index + m[0].length - 1;
      }
      append(drawing.slice(end));
      return [z, parts];
    }),
  ),
);
