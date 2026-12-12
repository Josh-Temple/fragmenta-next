import assert from "node:assert/strict";
import {
  initial,
  world,
  project,
  refs,
  corrected,
  samples,
  sub,
} from "./model.js";
import { json, run } from "./harness.js";
const presets = [{}, { d: 12 }, { d: 12, v: corrected }, { v: corrected }];
const cpu = presets.map((p) => {
  const s = { ...initial, ...p },
    uv = refs.map((p) => project(s, p));
  const height = uv[0][1] - uv[1][1],
    width = uv[3][0] - uv[2][0];
  return { uv, width, height, ratio: width / height };
});
assert(Math.abs(cpu[2].width / cpu[0].width - 1.5) < 1e-12);
assert(Math.abs(cpu[0].ratio / cpu[3].ratio - 1) < 1e-12);
assert(Math.abs(cpu[0].height - 0.41212) < 0.00001);
assert(Math.abs(cpu[1].height * 2 - cpu[2].height) < 1e-12);
const legs = [];
for (let i = -10; i <= 10; i++) {
  const shift = i / 100,
    w = world({ ...initial, shift });
  for (const l of w.legs) {
    assert(l.error <= 0.01 && l.knee[2] > 0);
    for (const end of [l.a, l.end])
      assert(Math.abs(Math.hypot(...sub(l.knee, end)) - 0.45) < 1e-12);
  }
  legs.push({ shift, legs: w.legs });
}
const out = world({ ...initial, lift: 0.21 });
assert(
  out.legs.every((l) => l.error > 0.1) && !JSON.stringify(out).includes("null"),
);
json("geometry", {
  schema: 1,
  axes: "right-handed +Y up, -Z forward, m",
  seed: 17,
  samples,
  initial,
  refs,
  ...world(initial),
});
json("reference", { cpu, legs, out: out.legs });
await run(async (b, url) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(url);
  const apply = (s) => p.evaluate((s) => lab.update(s), s);
  const snap = async (name) =>
    p.locator("#stage").screenshot({ path: "results/" + name + ".png" });
  const state = () => p.evaluate(() => lab.state());
  const start = await state();
  await snap("paper");
  await p.evaluate(() => lab.enable());
  const renderer = await p.evaluate(() => {
    const g = lab.gpu().gl;
    return g.getParameter(
      g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
    );
  });
  const projections = [],
    shadows = [],
    costs = {};
  for (const view of ["GL", "SVG", "なし"]) {
    for (const [i, opts] of presets.entries()) {
      await apply({ ...initial, ...opts, view });
      const result = await p.evaluate(() => {
        const g = lab.gpu(),
          { width, height } = document
            .querySelector("#shot")
            .getBoundingClientRect();
        return {
          width,
          height,
          hits: g.probe(),
          stats: g.stats(),
          versions: ["shot", "info", "aux"].map(
            (k) => document.getElementById(k).dataset.version,
          ),
        };
      });
      const { width, height, hits, versions } = result;
      assert.equal(new Set(versions).size, 1);
      // Points outside the frustum are excluded, never clamped.
      const pts = cpu[i].uv.filter(
        ([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1,
      );
      const error = Math.max(
        ...pts.map(([x, y]) =>
          Math.min(
            ...hits.map(([u, v]) =>
              Math.hypot((u - x) * width, (v - y) * height),
            ),
          ),
        ),
      );
      assert(error <= 1, "projection " + error);
      projections.push({ view, i, ...result, error });
      await apply(opts);
      if (view === "GL") await snap("projection" + i);
    }
  }
  const ratios = [],
    soft = [];
  for (const view of ["GL", "SVG", "なし"]) {
    const values = projections
      .filter((r) => r.view === view && (r.i === 1 || r.i === 2))
      .map(({ hits }) => {
        assert.equal(hits.length, 4);
        return (1.5 * (hits[2][0] - hits[1][0])) / (hits[0][1] - hits[3][1]);
      });
    const relative = Math.abs(values[1] / values[0] - 1);
    assert(relative <= 0.01);
    ratios.push({ view, values, relative });
  }
  for (const shadow of [512, 1024]) {
    await apply({ ...initial, scene: "灯り", el: 45, az: 0, shadow, blur: 2 });
    const profile = await p.evaluate(() => lab.gpu().shadowProbe(true));
    const delta = profile.at(-1) - profile[0];
    assert(delta > 0);
    const crossing = (t) =>
      profile.findIndex((v) => v >= profile[0] + t * delta);
    soft.push({ shadow, profile, widthCm: crossing(0.9) - crossing(0.1) });
  }
  for (const shadow of [512, 1024])
    for (const az of [0, 180]) {
      await apply({ ...initial, scene: "灯り", el: 45, az, shadow, blur: 0 });
      const edge = await p.evaluate(() => lab.gpu().shadowProbe());
      const length = (az === 0 ? -edge[0] : edge[1]) - 0.06;
      assert(Math.abs(length - 2) < 0.05);
      shadows.push({ shadow, az, edge, length });
    }
  for (const [name, opts] of Object.entries({
    ink: { scene: "P-001", view: "GL", lineOnly: true },
    continuous: { bands: 0 },
    binary: { bands: 2 },
    toon: {},
    hard: { blur: 0 },
    high: { shadow: 1024 },
    line: { outline: true },
    flat: { shadow: 0 },
    dual: { view: "GL" },
    hybrid: { view: "SVG" },
    pose: {
      scene: "P-001",
      view: "GL",
      single: true,
      shift: 0.14,
      hip: 8,
      shoulder: -6,
      guides: true,
      support: true,
    },
    bones: { scene: "P-001", view: "GL", body: false, bones: true },
    reach: { scene: "P-001", view: "GL", lift: 0.21 },
    rear: { scene: "P-001", view: "GL", back: true, turn: 45, outline: true },
  })) {
    await apply({ ...initial, scene: "灯り", view: "なし", ...opts });
    costs[name] = await p.evaluate(() => lab.gpu().stats());
    await snap(name);
  }
  for (let i = 0; i < 4; i++) {
    await apply({
      ...initial,
      scene: "灯り",
      outline: true,
      view: "なし",
      az: -45 + i * 3,
      shift: i * 0.02,
    });
    await snap("move" + i);
    await apply({ ...initial, d: 6 + i * 0.1, view: "なし" });
    await snap("far" + i);
  }
  const saved = await state();
  await p.reload();
  const restored = await state();
  assert.deepEqual(restored.s, saved.s);
  assert.equal(restored.version, saved.version);
  const cdp = await p.context().newCDPSession(p);
  await p.evaluate(() => lab.enable());
  const resized = [];
  for (const [width, height, deviceScaleFactor] of [
    [390, 844, 2],
    [844, 390, 1],
    [430, 932, 1.5],
    [1440, 900, 1],
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor,
      mobile: false,
    });
    await apply({ ...initial, d: 12, v: corrected, view: "なし" });
    const r = await p.evaluate(() => ({
      hits: lab.gpu().probe(),
      w: document.querySelector("#shot").clientWidth,
    }));
    const err = Math.max(
      ...cpu[2].uv.map(([x, y]) =>
        Math.min(
          ...r.hits.map(([a, b]) => Math.hypot(x - a, (y - b) / 1.5) * r.w),
        ),
      ),
    );
    assert(err <= 1);
    resized.push({ width, height, deviceScaleFactor, ...r, err });
  }
  const loss = [];
  for (let i = 0; i < 3; i++) {
    await p.evaluate(() => {
      window.loss = lab.gpu().gl.getExtension("WEBGL_lose_context");
      window.loss.loseContext();
    });
    await p.waitForFunction(() => !lab.gpu());
    await apply({ shift: i * 0.02 });
    const before = await state();
    loss.push(await p.locator("#notice").textContent());
    await p.waitForTimeout(250);
    await p.evaluate(() => window.loss.restoreContext());
    await p.waitForFunction(() => !!lab.gpu());
    const after = await state();
    assert.deepEqual(before.s, after.s);
    assert.equal((await p.evaluate(() => lab.gpu().probe())).length, 4);
  }
  await p.waitForTimeout(1000);
  const idle = await state();
  await p.waitForTimeout(1100);
  assert.equal((await state()).frames, idle.frames);
  await p.click("#stop");
  const heap = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    return (await cdp.send("Runtime.getHeapUsage")).usedSize;
  };
  const before = await heap();
  for (let i = 0; i < 20; i++) {
    await p.evaluate(() => lab.enable());
    await p.evaluate(() => document.querySelector("#stop").click());
  }
  const after = await heap();
  json("verification", {
    browser: b.version(),
    renderer,
    start,
    projections,
    ratios,
    soft,
    shadows,
    costs,
    resized,
    loss,
    idleFrames: 0,
    before,
    after,
    errors,
  });
  assert.deepEqual(errors, []);
  console.log("Verified", renderer, shadows, after - before);
});
