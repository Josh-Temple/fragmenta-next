import { run, json } from "./harness.js";
import { initial, corrected } from "./model.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const events = [
  { d: 6 },
  { d: 12 },
  { v: corrected },
  { d: 6, v: 40, scene: "灯り", el: 45, blur: 0, az: 0 },
  { az: 180 },
  { scene: "P-001", shift: -0.1 },
  { shift: 0.1 },
  { single: true, hip: 8, shoulder: -6 },
  { lift: 0.21 },
  { lift: 0, back: true },
].map((patch, i) => ({ ms: i * 250, patch }));
await run(async (b) => {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.setContent(readFileSync("offline/Fragmenta-04.html", "utf8"));
  const runs = {};
  for (const [mode, opts] of Object.entries({
    svg: {},
    quick: { quick: true, view: "なし" },
    dual: { view: "GL" },
    hybrid: {},
    single: { view: "なし" },
    outline: { outline: true },
    high: { shadow: 1024 },
    flat: { shadow: 0 },
    smooth: { bands: 0 },
    binary: { bands: 2 },
  })) {
    if (mode === "dual") await p.evaluate(() => lab.enable());
    runs[mode] = await p.evaluate(
      async ({ events, init }) => {
        lab.update(init);
        const tick = () =>
          new Promise((r) => requestAnimationFrame(() => r(performance.now())));
        const rows = [],
          start = await tick();
        for (const { ms, patch } of events) {
          await new Promise((r) =>
            setTimeout(r, Math.max(0, start + ms - performance.now())),
          );
          const t = performance.now();
          lab.update(patch);
          const { s, version } = lab.state();
          const synced = ["shot", "aux", "info"].every(
            (k) =>
              Number(document.getElementById(k).dataset.version) === version,
          );
          const end = await tick();
          rows.push({
            time: t - start,
            d: s.d,
            v: s.v,
            scene: s.scene,
            version,
            synced,
            toRAF: end - t,
            gl: !!lab.gpu(),
          });
        }
        return rows;
      },
      { events, init: { ...initial, ...opts } },
    );
    assert(
      runs[mode].every(
        (r, i) =>
          r.synced &&
          r.gl === !["svg", "quick"].includes(mode) &&
          r.version === runs[mode][0].version + i,
      ),
    );
  }
  json("replay", { events, runs });
});
