// "Ferry" drawn as a continuous series of changing-radius tubes. Bake a
// single reflection coordinate, not a lighting decision. The visitor can
// move the light bands over that coordinate, even without a GPU context.
import { writeFileSync } from "node:fs";
const scale = 2,
  W = 1000 * scale,
  H = 800 * scale;
const { min, max, ceil, floor, sqrt, sin, cos, pow } = Math;
const field = new Float32Array(W * H).fill(-100);
const smooth = 21;
const combine = (a, b) => {
  const delta = max(smooth - Math.abs(a - b), 0);
  return max(a, b) + (delta * delta) / (4 * smooth);
};
// All dimensions in press-sheet units. Each quadratic segment has three
// channels per control point: x, y and the radius of the pen.
function stroke(a, ...points) {
  const layer = new Float32Array(W * H).fill(-100);
  function ball(x, y, r) {
    const span = r + 22;
    for (let j = max(0, floor((y - span) * scale)); j < min(H, ceil((y + span) * scale)); j++) {
      const v = j / scale - y;
      for (let i = max(0, floor((x - span) * scale)); i < min(W, ceil((x + span) * scale)); i++) {
        const z = j * W + i;
        layer[z] = max(layer[z], r - sqrt((i / scale - x) ** 2 + v * v));
      }
    }
  }
  for (let i = 0; i < points.length; i += 2) {
    const b = points[i],
      c = points[i + 1];
    const count = ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * 1.4);
    for (let j = 0; j <= count; j++) {
      const t = j / count;
      const evalAt = (k) => a[k] * (1 - t) ** 2 + 2 * b[k] * t * (1 - t) + c[k] * t * t;
      ball(evalAt(0), evalAt(1), evalAt(2));
    }
    a = c;
  }
  for (let i = 0; i < field.length; i++) field[i] = combine(field[i], layer[i]);
}
stroke([105, 462, 37], [117, 382, 48], [190, 238, 42], [223, 181, 52], [364, 195, 30]);
stroke([111, 344, 29], [155, 328, 39], [237, 317, 25]);
stroke(
  [385, 426, 19],
  [276, 484, 47],
  [266, 402, 33],
  [262, 317, 40],
  [364, 297, 27],
  [419, 291, 24],
  [400, 350, 21],
  [358, 372, 19],
  [278, 368, 18],
);
for (const x of [455, 596]) {
  stroke([x - 7, 440, 36], [x + 9, 369, 37], [x + 50, 294, 32]);
  stroke([x + 11, 366, 21], [x + 90, 253, 39], [x + 126, 307, 26]);
}
stroke([780, 295, 34], [703, 457, 41], [795, 423, 28], [858, 398, 28], [904, 289, 32]);
stroke([912, 291, 31], [872, 458, 43], [795, 510, 36], [665, 600, 46], [492, 544, 18]);
const alpha = field.map((v) => min(1, max(0, v * scale + 0.5)));
// Turn edge distance into a rounded relief. Diffuse the medial ridge to
// join strokes smoothly where more than one sphere touches the surface.
let z = field.map((v) => sqrt(max(0, 1 - pow(1 - max(0, min(1, v / 43)), 2))) * 43),
  temp = new Float32Array(z.length);
for (let pass = 0; pass < 4; pass++) {
  const r = 4 * scale;
  for (const stride of [1, W]) {
    for (let i = (r + 1) * stride; i < z.length - r * stride; i++) {
      let sum = 0;
      for (let j = -r; j <= r; j++) sum += z[i + j * stride];
      temp[i] = sum / (2 * r + 1);
    }
    [z, temp] = [temp, z];
  }
}
const data = Buffer.alloc(W * H * 4);
for (let i = 0; i < z.length; i++) {
  if (!alpha[i]) continue;
  const x = (i % W) / scale,
    y = floor(i / W) / scale;
  const u = (z[i + 1] - z[i - 1]) * scale * 0.38,
    v = (z[i + W] - z[i - W]) * scale * 0.38;
  const normal = 2 / (1 + u * u + v * v);
  const plane = normal * (0.84 * v - 0.36 * u);
  const curve = sin(x * 0.021 + y * 0.015) * 0.06 + cos(x * 0.008 - y * 0.021) * 0.045;
  const lum = round(0.52 + 0.45 * plane + curve + 0.025 * normal);
  const p = 4 * i;
  data[p] = data[p + 1] = data[p + 2] = lum;
  data[p + 3] = round(alpha[i]);
}
function round(v) {
  return Math.round(max(0, min(1, v)) * 255);
}
writeFileSync(
  process.argv[2],
  Buffer.concat([
    Buffer.from(`P7\nWIDTH ${W}\nHEIGHT ${H}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`),
    data,
  ]),
);
