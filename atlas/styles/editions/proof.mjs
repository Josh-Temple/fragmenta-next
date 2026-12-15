// Render plates alone, without the book's surrounding UI. Dev use only.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { assets } from "../assets.mjs";
import { poster, order } from "../art.mjs";
import { notes } from "../notes.mjs";

const dest = resolve(process.argv[2]);
const save = (path, data) => {
  const target = resolve(dest, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
};
assets(save);
for (const id of order) {
  const { start, steps } = notes[id];
  const max = steps ? steps.length - 1 : 100;
  for (const [i, [v, alt]] of [
    [start, false],
    [start > max / 2 ? 0 : max, false],
    [start, true],
    [Math.round(max / 2), true],
  ].entries()) {
    save(
      id + i + ".html",
      `<!doctype html><html lang="ja"><meta charset="UTF-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="/styles/gallery.css"><style>body{margin:0}</style><body>${poster(id, v, alt)}</body></html>`,
    );
  }
}
save("order.json", JSON.stringify(order));
