// The controls patch attributes on existing SVG nodes. Every state must set
// the same attributes, otherwise a previous setting could leak into a reset.
import assert from "node:assert/strict";
import { order, poster } from "./styles/art.mjs";
import { changes } from "./styles/effects.mjs";
import { notes } from "./styles/notes.mjs";

const shape = (parts) =>
  Object.fromEntries(Object.entries(parts).map(([key, attributes]) => [key, Object.keys(attributes).sort()]));

let count = 0;
assert.equal(order.length, 24);
for (const id of order) {
  const { start, steps } = notes[id];
  const max = steps ? steps.length - 1 : 100;
  const lenses = id === "pixel-art" ? 3 : 1;
  assert(Number.isInteger(start) && start >= 0 && start <= max, id);
  // poster() also checks both directions of the data-part bindings.
  const first = poster(id);
  const expected = shape(changes(id, start, false));
  for (let lens = 0; lens < lenses; lens++) {
    for (const layer of [false, true]) {
      for (let value = 0; value <= max; value++) {
        const label = [id, lens, layer, value].join("/");
        const attrs = changes(id, value, layer, lens);
        assert.deepEqual(shape(attrs), expected, label);
        for (const part of Object.values(attrs)) {
          for (const [key, v] of Object.entries(part)) {
            assert(typeof v === "string" || Number.isFinite(v), label);
            assert.doesNotMatch(String(v), /NaN|undefined|null|Infinity/, label);
            if (key === "opacity") assert(v >= 0 && v <= 1, label);
            if (key === "stdDeviation") assert(v >= 0, label);
            if (key === "tableValues") {
              const values = v.split(" ").map(Number);
              assert(
                values.every((x) => x >= 0 && x <= 1),
                label,
              );
            }
          }
        }
        count++;
      }
    }
  }
  assert.equal(poster(id), first, id);
}
console.log(order.length, "works,", count, "effect settings and repeatable initial SVGs passed");
