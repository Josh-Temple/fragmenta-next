export const rad = Math.PI / 180,
  corrected = (2 * Math.atan(Math.tan(20 * rad) / 2)) / rad;
export const initial = {
  scene: "渡し場",
  d: 6,
  v: 40,
  x: 0,
  y: 0.9,
  pitch: 0,
  az: -45,
  el: 35,
  power: 1,
  blur: 2,
  bands: 3,
  shadow: 512,
  outline: false,
  view: "SVG",
  hip: 0,
  shoulder: 0,
  turn: 0,
  shift: 0,
  lift: 0,
  single: false,
  bones: false,
  guides: false,
  support: false,
  back: false,
  body: true,
  lineOnly: false,
  quick: false,
};
export const add = (a, b) => a.map((x, i) => x + b[i]),
  mul = (a, k) => a.map((x) => x * k),
  sub = (a, b) => add(a, mul(b, -1)),
  dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
  unit = (a) => mul(a, 1 / Math.hypot(...a));
export function project(s, [x, y, z], aspect = 1.5) {
  const c = Math.cos(s.pitch * rad),
    t = Math.sin(s.pitch * rad),
    depth = (s.d - z) * c + (y - s.y) * t,
    f = 0.5 / Math.tan((s.v * rad) / 2);
  return [
    0.5 + (f * (x - s.x)) / depth / aspect,
    0.5 - (f * ((y - s.y) * c - (s.d - z) * t)) / depth,
    depth,
  ];
}
export const refs = [
  [0, 0, 0],
  [0, 1.8, 0],
  [-5, 0, -12],
  [-1, 0, -12],
];
export const light = (s) => [
  Math.cos(s.el * rad) * Math.sin(s.az * rad),
  Math.sin(s.el * rad),
  Math.cos(s.el * rad) * Math.cos(s.az * rad),
];
// Shortest arc from identity to an axis rotation (unit quaternion).
function rotate([x, y, z], axis, angle, limit) {
  if (angle === 0) return [x, y, z];
  const h = (Math.sign(angle) * limit * rad) / 2,
    t = Math.abs(angle) / limit;
  const a = Math.sin((1 - t) * h) / Math.sin(h),
    bWeight = Math.sin(t * h) / Math.sin(h);
  const q = bWeight * Math.sin(h),
    w = a + bWeight * Math.cos(h);
  const c = 1 - 2 * q * q,
    b = 2 * q * w;
  return axis === "z"
    ? [c * x - b * y, b * x + c * y, z]
    : [c * x + b * z, y, c * z - b * x];
}
export function leg(a, target) {
  const dir = unit(sub(target, a)),
    length = Math.min(0.9, Math.hypot(...sub(target, a)));
  const end = add(a, mul(dir, length)),
    pole = unit(sub([0, 0, 1], mul(dir, dir[2])));
  const knee = add(
    add(a, mul(dir, length / 2)),
    mul(pole, Math.sqrt(Math.max(0, 0.45 ** 2 - (length / 2) ** 2))),
  );
  return { a, target, knee, end, error: Math.hypot(...sub(target, end)) };
}
let seed = 17;
export const samples = Array.from(
  { length: 36 },
  () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32,
);
export function world(s) {
  const port = s.scene === "渡し場",
    pose = s.scene === "P-001",
    parts = [],
    legs = [],
    lines = [],
    guides = [],
    feet = [];
  const ink = "183046",
    blue = "315775",
    white = "ecf4ed",
    sea = "659aa9",
    teal = "438689";
  const box = (p, size, color, tag = "set") =>
    parts.push({ p, size, color, tag });
  const ball = (p, size, color) =>
    parts.push({ p, size, color, tag: "body", round: true });
  const rod = (a, b, r, R, color) =>
    parts.push({ a, b, r, R, color, tag: "body" });
  if (port) {
    for (let i = 0; i < 25; i++) {
      const height = 3.2 + Math.cos(i * 0.51) * 1.1 + Math.sin(i * 2.9) * 0.22;
      box(
        [(i - 12) * 1.6, height / 2, -22],
        [1.61, height, 1],
        "86afb7",
        "skyline",
      );
    }
    box([0, -0.36, -14], [100, 0.12, 44], sea, "water");
    box([0, -0.17, -14], [48, 0.4, 4], ink);
    for (const [x, w, h] of [
      [-3, 4, 2.45],
      [-8.2, 6, 1.8],
      [5, 4, 1.3],
      [10, 5, 2],
    ]) {
      box([x, h / 2, -13], [w, h, 2], blue);
      box([x, h, -13], [w + 0.18, 0.13, 2.2], ink);
      for (let j = 0; j < 6; j++)
        box(
          [x + (w * (j - 2.5)) / 7, h * 0.69, -11.98],
          [w * 0.106, 0.29, 0.04],
          sea,
        );
      box([x, 0.54, -11.96], [1.2, 1.1, 0.05], ink);
    }
    for (let i = 0; i < 3; i++)
      box([-6 + i * 0.32, 1.9, -15], [0.17, 3.8 - i * 0.32, 0.17], blue);
    box([1.55, -0.09, -9], [2.65, 0.35, 1], ink);
    box([1.55, 0.41, -9], [1.45, 0.69, 0.92], white);
    box([1.55, 0.85, -9], [1.82, 0.12, 1], white);
    box([1.72, 1.2, -9], [0.05, 0.89, 0.05], ink);
    for (let i = 0; i < 3; i++)
      box([1.08 + 0.46 * i, 0.5, -8.52], [0.32, 0.22, 0.05], blue);
    for (let i = 0; i < 50; i++)
      box(
        [Math.sin(i * 17) * 5, -0.297, -1.2 - i * 0.19],
        [0.24 + (i % 4) * 0.26, 0.01, 0.04],
        i % 3 ? "a4ced0" : blue,
      );
    samples.forEach((u, i) => {
      let l = 5.42 + i * 0.174 + 0.12 * u;
      box(
        [-5 + l / 2, -0.09, -1.05 + i * 0.16],
        [l, 0.18, 0.159],
        i % 3 ? "152f42" : "1b384b",
        "floor",
      );
    });
  } else {
    if (!pose) box([0, -0.06, 0], [48, 0.12, 48], "91b6ba", "floor");
    if (!pose) box([0, 0.001, 0], [12, 0.002, 0.026], white, "floor");
    if (!pose)
      parts.push({
        p: [-1.16, 0.46, 0],
        size: [0.92, 0.92, 0.92],
        color: "aaaaaa",
        tag: "ball",
        round: true,
      });
  }
  if (!pose) box([1.24, 1, 0], [0.12, 2, 0.12], port ? ink : "b9cbd0", "post");
  const root = [s.shift, 0.91 + s.lift, 0],
    chest = [s.shift * 0.7, root[1] + 0.5, 0];
  const hips = [],
    shoulders = [];
  rod(root, chest, 0.12, 0.17, port ? blue : teal);
  ball(root, [0.34, 0.24, 0.24], ink);
  ball(chest, [0.4, 0.24, 0.26], port ? blue : teal);
  rod(chest, add(chest, [0, 0.22, 0]), 0.069, 0.062, white);
  const head = add(chest, [0, 0.26, 0]);
  ball(head, [0.202, 0.26, 0.223], white);
  ball(add(head, [0, 0.055, -0.021]), [0.221, 0.15, 0.24], ink);
  ball(
    add(head, rotate([0, 0, 0.107], "y", s.turn, 45)),
    [0.05, 0.062, 0.055],
    white,
  );
  lines.push([root, chest], [chest, head]);
  for (const k of [-1, 1]) {
    const a = add(root, rotate([k * 0.106, 0, 0], "z", s.hip, 12)),
      b = add(
        chest,
        rotate(rotate([k * 0.2, 0, 0], "z", s.shoulder, 15), "y", s.turn, 45),
      );
    hips.push(a);
    shoulders.push(b);
    const raised = s.single && k < 0;
    const l = leg(a, [k * 0.155, raised ? 0.23 : 0.08, raised ? -0.18 : 0]);
    legs.push(l);
    const { knee, end } = l;
    lines.push([a, knee], [knee, end]);
    rod(a, knee, 0.093, 0.058, ink);
    rod(knee, end, 0.069, 0.038, blue);
    ball(knee, [0.13, 0.135, 0.13], ink);
    parts.push({
      p: add(end, [0, -0.04, 0.054]),
      size: [0.115, 0.08, 0.24],
      color: "091d31",
      tag: "body",
    });
    if (!raised && l.error < 1e-6) feet.push(end);
    const elbow = add(b, [k * 0.07, -0.282, -0.045]),
      hand = add(elbow, [k * 0.01, -0.264, 0.135]);
    rod(b, elbow, 0.069, 0.048, teal);
    rod(elbow, hand, 0.053, 0.033, blue);
    ball(b, [0.148, 0.148, 0.148], teal);
    ball(hand, [0.085, 0.13, 0.08], white);
    lines.push([b, elbow], [elbow, hand]);
    if (k === 1 && port) {
      rod(b, add(root, [0.21, 0.05, 0.13]), 0.016, 0.016, ink);
      parts.push({
        p: add(root, [0.215, -0.04, 0.16]),
        size: [0.245, 0.215, 0.13],
        color: "ff8038",
        tag: "body",
      });
    }
  }
  guides.push(hips, shoulders);
  return { parts, legs, lines, guides, feet, root };
}
