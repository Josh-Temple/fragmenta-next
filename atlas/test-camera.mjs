import assert from "node:assert/strict";
import { settings, render, lessons } from "./camera.mjs";
import { createHash } from "node:crypto";
const near = (x, y) => assert(Math.abs(x - y) < 1e-9);
for (let step = 0; step <= 100; step++) {
  const t = step / 100;
  const low = settings("A-008", t);
  near(0.5 + (low.f / 24) * Math.tan(low.p), 0.5 + 0.3 * t);
  const orbit = settings("A-014", t);
  near(Math.hypot(orbit.d * Math.cos(orbit.a), orbit.d * Math.sin(orbit.a)), 4);
  near(orbit.a, (Math.PI * t) / 4);
  const tele = settings("A-021", t),
    fixed = settings("A-021", t, true);
  near(tele.f / tele.d, 8);
  near(fixed.d, 3);
  near(fixed.f, tele.f);
  near(fixed.f / (fixed.d + 14) / (fixed.f / fixed.d), 3 / 17);
}
assert.equal(lessons.length, 24);
assert.equal(new Set(lessons.map(([id]) => id)).size, 24);
const wide = settings("A-001", 1);
assert((1.8 * wide.f) / (24 * wide.d) <= 0.1);
near(settings("A-011", 1).p, -Math.PI / 2);
near(settings("A-016", 1).a, Math.PI);
for (const [id, a, b] of [
  ["A-022", 11, 1.4],
  ["A-023", 1.4, 11],
]) {
  near(settings(id, 0).stop, a);
  near(settings(id, 1).stop, b);
}
for (const [id] of lessons) {
  const hash = new Set();
  for (let step = 0; step <= 10; step++) {
    const pixels = render(settings(id, step / 10), 300, 200);
    assert.equal(pixels.length, 240000);
    hash.add(createHash("sha256").update(pixels).digest("hex"));
  }
  assert.equal(hash.size, 11, id);
}
console.log(
  "Camera geometry at 101 positions and 264 distinct-view checks passed",
);
