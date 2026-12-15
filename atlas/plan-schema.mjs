// Only the ID directory and control limits ship here. No thumbnails, prompt
// recipes, visitor input, or executable examples are bundled into state data.
import { readFileSync } from "node:fs";

export function planDirectory(catalog) {
  const titles = Object.fromEntries(catalog.map(({id, titleJa}) => [id, titleJa]));
  const ui = {};
  for (const spec of catalog.filter(x => x.section === "browse")) {
    const work = modules.get(spec.id);
    if (!work) throw Error("UI definition not found: " + spec.id);
    ui[spec.id] = [...spec.parameters, ...(work.extra || [])].map(
      ({key, min, max, step, label}) => [key, min, max, step, label],
    );
  }
  const retired = JSON.parse(readFileSync(
    new URL("../docs/requirements/DISCOVERY.json", import.meta.url), "utf8",
  )).retired;
  return { titles, ui, retired:Object.fromEntries(Object.entries(retired).filter(([,id])=>Object.hasOwn(titles,id))) };
}
export function planScript(catalog) {
  const read = file => readFileSync(new URL(file, import.meta.url), "utf8");
  const source = "(() => {\n" + read("./plans-data.mjs").replace("export function ", "function ") +
    "\n" + read("./plans.js") + "\n" + read("./plans-panel.js") + "\n})();\n";
  return source.replace("/* PLAN_DATA */null", () =>
    JSON.stringify(planDirectory(catalog)).replaceAll("<", "\\u003c"),
  );
}

// Reuse the same definitions as ui/pages.mjs. Import the registry, not all
// source files in the folder; the artwork modules are cached at build time.
import { guide } from "./ui/guide.mjs";
const modules = new Map();
for (const id of Object.keys(guide)) {
  modules.set(id, (await import("./ui/works/" + id + ".mjs")).default);
}
