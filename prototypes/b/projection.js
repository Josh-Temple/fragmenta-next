export const rad = Math.PI / 180,
  tan = (v) => Math.tan((v * rad) / 2),
  deg = (t) => (2 * Math.atan(t)) / rad,
  base = [6, 40, 0.9, 0, 0],
  fixed = (d) => deg((6 * tan(40)) / d);
export function still(s) {
  let [d, v, h, x, p] = s;
  if (h === 0.9 && !x && !p) {
    let name =
      d === 6 && v === 40
        ? "photo"
        : d === 12
          ? v === 40
            ? "far"
            : v === fixed(12)
              ? "lock"
              : ""
          : "";
    if (name) return '<img alt="渡し場の撮影像" src="./' + name + '.webp">';
  }
  const c = Math.cos(p * rad),
    a = Math.sin(p * rad),
    f = 200 / tan(v);
  let svg =
    '<svg viewBox="0 0 600 400" role="img" aria-label="撮影の投影図"><rect width="600" height="400" fill="#87c7de"/>';
  function poly(color, z, ...pts) {
    svg +=
      '<polygon fill="#' +
      color +
      '" points="' +
      pts
        .map(([X, Y]) => {
          let l = Math.max(0.01, (d - z) * c + (Y - h) * a);
          return [
            300 + (f * (X - x)) / l,
            200 - (f * ((Y - h) * c - (d - z) * a)) / l,
          ];
        })
        .join(" ") +
      '"/>';
  }
  function rect(C, z, X, Y, w, H) {
    poly(C, z, [X, Y], [X + w, Y], [X + w, Y + H], [X, Y + H]);
  }
  const dark = "172a40",
    blue = "315874",
    cream = "fffbe5";
  for (let i = -6; i < 7; i++)
    poly(
      "70aabc",
      -42,
      [i * 12 - 15, -3],
      [i * 12, 7 + (i % 3)],
      [i * 12 + 17, -3],
    );
  rect("2693a6", -11, -90, -100, 180, 100);
  for (let i = 0; i < 65; i++)
    rect(
      "92d9d6",
      -1 - (i % 10),
      (((i * 23) % 43) - 21) * 0.48,
      -0.67,
      0.38,
      0.014,
    );
  rect(blue, -11, -12, -0.65, 24, 0.9);
  for (let [l, w, H] of [
    [-11, 4.4, 2.43],
    [-6.55, 5.8, 2.9],
    [4.1, 3.8, 2.25],
    [8.15, 3.5, 3.25],
  ]) {
    rect("dedfd4", -12, l, 0.25, w, H - 0.25);
    poly(
      blue,
      -12,
      [l - 0.18, H],
      [l + w / 2, H + w * 0.26],
      [l + w + 0.18, H],
    );
    rect(blue, -12, l + w * 0.27, 0.25, w * 0.46, 1.35);
    for (let i = 0; i < 5; i++)
      rect(dark, -12, l + w * (0.13 + i * 0.15), H - 0.72, 0.13 * w, 0.45);
  }
  rect(dark, -8, 1.24, -0.66, 4.8, 0.55);
  rect(cream, -8, 2.39, -0.1, 2.95, 0.82);
  rect(cream, -8, 2.72, 0.72, 1.33, 0.55);
  rect(cream, -8, 3.37, 1.2, 0.045, 1.08);
  for (let i = 0; i < 10; i++) rect(blue, -8, 2.48 + i * 0.28, 0.23, 0.2, 0.32);
  rect(dark, -8, 2.8, 0.83, 1.17, 0.3);
  poly("213346", 0, [-30, -50], [30, -50], [30, -1.3], [-30, 1.3]);
  for (let k of [-1, 1]) rect(dark, 0, k * 0.127 - 0.064, 0, 0.128, 0.85);
  poly(dark, 0, [-0.35, 0.56], [-0.22, 1.38], [0.2, 1.38], [0.275, 0.56]);
  poly(
    "122033",
    0,
    ...Array.from({ length: 20 }, (_, i) => [
      0.17 * Math.cos((i * Math.PI) / 10),
      1.6 + 0.2 * Math.sin((i * Math.PI) / 10),
    ]),
  );
  poly("ce8926", 0, [-0.18, 1.4], [-0.13, 1.4], [0.23, 0.89], [0.17, 0.89]);
  rect("ffac21", 0, 0.04, 0.64, 0.36, 0.31);
  return svg + "</svg>";
}
