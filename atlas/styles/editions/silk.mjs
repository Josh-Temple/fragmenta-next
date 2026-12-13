// Shaded ribbons for the boarding pass. Generate once, no per-frame shader.
// A curve is swept through the frame in order. Each cross section reflects
// a banded environment with glowing lines, at a slightly different angle.
import { writeFileSync } from "node:fs";
import { dice } from "../drawing.mjs";
const w = 2400,
  h = 1920,
  im = Buffer.alloc(w * h * 3),
  rand = dice(74);
const { sin, cos, exp, hypot, min, max, floor } = Math;
function paint(x, y, r, g, b) {
  const offset = (floor(y) * w + floor(x)) * 3,
    dust = (rand() + rand() - 1) * 5;
  im[offset] = max(0, min(255, r + dust));
  im[offset + 1] = max(0, min(255, g + dust));
  im[offset + 2] = max(0, min(255, b + dust));
}
for (let j = 0; j < h; j++)
  for (let i = 0; i < w; i++) {
    const x = i / w,
      y = j / h;
    const haze = exp(-7 * ((x - 0.8) ** 2 + (y - 0.15) ** 2)),
      glow = exp(-5 * ((x - 0.22) ** 2 + (y - 0.81) ** 2));
    paint(i, j, 5 + 16 * haze + 64 * glow, 5 + 61 * haze + 9 * glow, 50 + 175 * haze + 97 * glow);
  }
function ribbon(curve, phase) {
  const g = (x, width) => exp(-((x / width) ** 2));
  for (let i = 0; i <= 26000; i++) {
    const t = i / 26000,
      [x, y, r] = curve(t),
      [nx, ny] = curve(t + 0.0001);
    const inv = 1 / hypot(nx - x, ny - y),
      a = inv * (y - ny),
      b = inv * (nx - x);
    const span = r * w;
    for (let k = -span; k < span; k += 0.58) {
      const u = x * w + k * a,
        v = y * w + k * b;
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      const m = k / span,
        f = phase + t * 10,
        c = sin(f + m * 1.5),
        z = Math.sqrt(1 - m * m);
      const reflection = (z * (b + 0.9) + m * (a + 0.35)) * 0.62 + 0.21 * c;
      const luminous = 0.28 + 0.66 * g(reflection - 0.37, 0.4) + 0.18 * m;
      const rim = g(1 - z, 0.62),
        line = g(reflection - 0.62, 0.009),
        soft = g(reflection - 0.58, 0.083);
      const light = 155 * soft + 100 * line + 138 * g(z, 0.18) + 47 * g(reflection - 0.13, 0.02);
      const thread = 18 * g(sin(m * 62 + 1.5 * c), 0.26) * g(reflection - 0.86, 0.51);
      const pink = (1 + sin(9 * t + phase + 1.9 * m)) * 0.5;
      const cyan = (1 + sin(16 * t + 2 * phase + 3 * m)) * 0.5 * (1 - pink);
      paint(
        u,
        v,
        (45 + 222 * pink) * luminous + light + thread,
        (64 + 220 * cyan - 38 * pink) * luminous + light + thread,
        (217 + 49 * rim) * luminous + light + thread + 58,
      );
    }
  }
}
ribbon((t) => [0.1 + t * 0.58, -0.35 + t * 1.61, 0.11 + 0.046 * cos(t * 10)], 3.3);
ribbon(
  (t) => [1.21 - 0.99 * t, 0.21 + 0.27 * cos(5.2 * t + 1.3) + 0.77 * t, 0.153 + 0.073 * sin(t * 9)],
  4.1,
);
ribbon(
  (t) => [-0.35 + 1.65 * t, 0.245 + 0.05 * t + 0.27 * sin(t * 6.2 + 0.63), 0.118 + 0.058 * cos(t * 10)],
  0.7,
);
ribbon((t) => [-0.2 + 1.56 * t, 0.51 + 0.27 * sin(t * 6 - 0.3), 0.112 + 0.046 * cos(t * 14)], 1.1);
writeFileSync(process.argv[2], Buffer.concat([Buffer.from("P6\n" + w + " " + h + "\n255\n"), im]));
