// Inspect model space without adding a test API to the exhibition.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
const src = readFileSync(new URL("pose.js", import.meta.url), "utf8");
const context = { window: {}, document: { createElement: () => ({}) } };
runInNewContext(
  src.replace("const models =", "window.model=model; const models ="),
  context,
);
for (let i = 0; i < 6; i++) {
  const { points, anchors } = context.window.model(i);
  const low = [Infinity, Infinity];
  for (const p of points.keys()) {
    assert.ok(p.every(Number.isFinite));
    const j = p[0] > 0 ? 1 : 0;
    low[j] = Math.min(low[j], p[1]);
  }
  for (const [, hip, knee, ankle] of anchors) {
    const length = (p, q) => Math.hypot(...p.map((v, j) => v - q[j]));
    for (const n of [length(hip, knee), length(knee, ankle)])
      assert.ok(Math.abs(n - 43) < 1e-6);
  }
  assert.ok(Math.min(...low) > -1e-6);
  if (i === 3) assert.ok(Math.min(...low) > 15);
  else assert.ok(Math.max(...low) < 0.01);
  console.log(i, points.size, low);
}
