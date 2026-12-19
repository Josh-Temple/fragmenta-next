// Inspect model space without adding a test API to the exhibition.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
const src = readFileSync(new URL("pose.js", import.meta.url), "utf8");
const context = { window: {}, document: { createElement: () => ({}) } };
runInNewContext(src.replace("const models =", "window.model=model; window.view=view; const models ="), context);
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
    for (const n of [length(hip, knee), length(knee, ankle)]) assert.ok(Math.abs(n - 43) < 1e-6);
  }
  assert.ok(Math.min(...low) > -1e-6);
  if (i === 3) assert.ok(Math.min(...low) > 15);
  else assert.ok(Math.max(...low) < 0.01);
  console.log(i, points.size, low);
}

// Check the mesh at the full range of elevations, including the actual
// 16:9 cover trim. The guide must use the same projection as the figure.
for (let pose = 0; pose < 6; pose++) {
  const { points } = context.window.model(pose);
  for (const angle of [0, 25, 50, 70, 100]) {
    for (const pitch of [0, 15, 50, 75, 100]) {
      const { project } = context.window.view(pose, angle, pitch);
      const cover = pose === 3 && angle === 70 && pitch === 15;
      const inset = cover ? (800 - (1200 * 9) / 16) / 2 : 0;
      for (const point of points.keys()) {
        const [x, y, scale] = project(point);
        assert.ok(
          x > 0 && x < 1200 && y > inset && y < 800 - inset && scale > 0,
          [pose, angle, pitch, x, y].join(" "),
        );
      }
    }
  }
}
