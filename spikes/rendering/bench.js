import { run, json } from "./harness.js";
import { writeFileSync } from "node:fs";
import { initial } from "./model.js";
const series = Array.from({ length: 120 }, (_, i) => ({
  ms: i * 250,
  d: 9 - 3 * Math.cos((i * Math.PI) / 30),
  shift: 0.1 * Math.sin((i * Math.PI) / 15),
  az: i * 3 - 180,
}));
json("trajectory", series);
await run(async (b, url) => {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(url);
  const results = [];
  let csv = "mode,repeat,input,elapsed_ms,interval_ms,js_ms\n";
  for (const [mode, config] of Object.entries({
    svg: null,
    full: {},
    half: { shadow: 512 },
    noShadow: { shadow: 0 },
    noLine: { shadow: 0, outline: false },
    hybrid: { shadow: 0, outline: false, view: "SVG" },
    single: { shadow: 0, outline: false, view: "なし" },
    smooth: { bands: 0 },
    binary: { bands: 2 },
  })) {
    if (config) await p.evaluate(() => lab.enable());
    const opts = {
      ...initial,
      shadow: 1024,
      outline: true,
      view: "GL",
      ...config,
    };
    await p.evaluate((s) => lab.update(s), opts);
    for (
      let n = 0;
      n < (["svg", "full", "single"].includes(mode) ? 3 : 1);
      n++
    ) {
      const values = await p.evaluate(async (series) => {
        const tick = () =>
          new Promise((r) => requestAnimationFrame(() => r(performance.now())));
        let start = await tick(),
          last = start,
          rows = [],
          i = 0;
        while (last - start < 30000 || i < series.length) {
          const t = last - start;
          while (i < series.length && series[i].ms <= t) i++;
          const { ms, ...s } = series[i - 1];
          lab.update(s);
          const js = performance.now() - last,
            now = await tick();
          rows.push([i - 1, t, now - last, js]);
          last = now;
        }
        return rows;
      }, series);
      csv += values
        .map(
          (row) => [mode, n, ...row.map((x) => +x.toFixed(3))].join(",") + "\n",
        )
        .join("");
      const p95 = (k) =>
        values.map((r) => r[k]).sort((a, b) => a - b)[
          Math.ceil(values.length * 0.95) - 1
        ];
      const row = { mode, n, count: values.length, p95: p95(2), js95: p95(3) };
      results.push(row);
      console.log(row);
      writeFileSync("results/frames.csv", csv);
      json("bench", results);
    }
  }
});
