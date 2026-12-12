import fs from "node:fs";
import { art, base } from "./art.mjs";
fs.mkdirSync("dist", { recursive: true });
for (let f of ["art.mjs", "app.mjs", "style.css"])
  fs.copyFileSync(f, "dist/" + f);
fs.writeFileSync(
  "dist/index.html",
  fs.readFileSync("template.html", "utf8").replace("<!--print-->", art(base)),
);
const data = (name) =>
  JSON.parse(fs.readFileSync("../../docs/requirements/" + name + ".json"));
let index = data("CONTENT_CATALOG").map(
  ({ id, titleJa, titleEn, publication, sectionJa }) => ({
    id,
    titleJa,
    titleEn,
    publication,
    sectionJa,
  }),
);
if (new Set(index.map((x) => x.id)).size !== 334) throw Error("catalog");
fs.writeFileSync(
  "dist/index.json",
  JSON.stringify({ index, directions: data("DISCOVERY").directions }),
);
