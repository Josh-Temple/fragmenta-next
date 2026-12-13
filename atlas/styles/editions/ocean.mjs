// Generate a black and white seascape for the magazine. Perspective plane,
// overlapping swells and a narrow band of glancing sunlight. No source image.
import { writeFileSync } from "node:fs";
import { indexed } from "./pixels.mjs";
import { dice } from "../drawing.mjs";
const W = 1140,
  H = 1440;
const random = dice(1940);
const water = new Uint8Array(W * H);
const table = Float64Array.from({ length: 512 ** 2 }, () => random() - 0.5);
const mix = (a, b, f) => a + (b - a) * f;
const hash = (x, y) => table[(x & 511) + 512 * (y & 511)];
const smooth = (t) => t * t * (3 - 2 * t);
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  const a = smooth(x - i),
    b = smooth(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
function sea(x, z) {
  let s = 0,
    f = 1,
    a = 0.7;
  for (let k = 0; k < 7; k++) {
    s += a * noise(f * (x * 0.52 + 0.095 * z + 0.32 * s), f * (z - 0.16 * x) + s * 0.55);
    a *= 0.38;
    f *= 2.05;
  }
  return s;
}
function mountains(x) {
  return (
    Math.abs(x - 0.44) ** 1.5 * (112 + noise(x * 28, 8) * 48 + noise(x * 145, 16) * 9) + noise(x * 5, 2) * 5
  );
}
function film(n) {
  const grain = (random() + random() + random() - 1.5) * 11;
  return Math.max(0, Math.min(255, n + grain));
}
for (let i = 0; i < W; i++) {
  const x = i / W;
  const v = (x - 0.5) * 0.78;
  const sun = 0.285;
  const horizon = 0.42 * H;
  const slope = mountains(x);
  for (let j = 0; j < H; j++) {
    const row = j * W + i,
      y = j / H;
    const haze = Math.exp(-((v - sun) ** 2) * 22);
    if (j < horizon + 1) {
      const streak = noise(v * 8, y * 190) * 14 + noise(v * 4, y * 23) * 18;
      const disk = Math.hypot(((v - sun) * W) / 0.78, (y - 0.334) * H);
      let sky = 50 + 145 * y + 40 * haze + streak + 85 * Math.exp(-disk / 115);
      if (disk < 48) sky = 259;
      if (j > horizon - 19 - slope * 1.8) sky = 130 + 27 * haze;
      if (j > horizon - 5 - slope) sky = 88 + 42 * haze;
      water[row] = film(sky);
      continue;
    }
    const k = (j - horizon) / H + 0.014;
    const z = 5.4 / k;
    const x0 = v * z;
    const eps = 0.017 + z * 0.0003;
    const h = sea(x0, z);
    const a = (sea(x0 + eps, z) - h) / eps,
      b = (sea(x0, z + eps) - h) / eps;
    const shininess = Math.exp(-((a * 0.51 + v - sun) ** 2 * 74 + (b * 0.64 - 0.26 * k) ** 2 * 153));
    const glint = Math.exp(-((v - sun) ** 2) * 105);
    const ridge = 44 + 48 * Math.tanh(4.7 * b);
    const depth = 1 - Math.exp(-k * 21);
    const reflect = ridge + shininess * (59 + 690 * glint) + glint * (18 + 83 * (1 - depth));
    water[row] = film(mix(140, reflect, depth));
  }
}
writeFileSync(
  process.argv[2],
  indexed(
    W,
    H,
    water,
    Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0").repeat(3)),
  ),
);
