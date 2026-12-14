// 潮目 · geometry stays in lighthouse coordinates when the horizon moves.
window.sea = function (c, x, y, z, guide, fast) {
  const H = 322 + 2.6 * x,
    wind = y / 100,
    fog = z / 100;
  const ink = "#0c222d",
    paper = "#fff4d3",
    red = "#ec5234";
  let seed = 1761;
  const r = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function poly(fill, ...pts) {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function rect(color, ...p) {
    c.fillStyle = color;
    c.fillRect(...p);
  }
  function gradient(a, b, ...colors) {
    const g = c.createLinearGradient(0, a, 0, b);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  c.save();
  c.translate(0, H);
  rect(gradient(-H, 0, "#143a50", "#5c9ca1", "#ffefc0"), 0, -H, 1200, H);
  // Breaking front
  for (let i = 0; i < 85; i++) {
    const a = r() * 1500 - 200,
      b = -r() * 600 - 80,
      d = 100 + r() * 650;
    poly(
      i % 3 ? "#e1ebca19" : "#0021331f",
      a,
      b,
      a + d * 0.35,
      b - 14,
      a + d,
      b - d * 0.07,
      a + d * 0.4,
      b - 4,
    );
  }
  for (let k = 0; k < 3; k++) {
    let ridge = [-10, 5];
    for (let i = 0; i < 1220; i += 10) {
      let h =
        (68 +
          33 * Math.sin(i / 69 + k) +
          26 * Math.cos(i / 41 + k * 2) +
          r() * 8) *
        (1 - k * 0.24);
      ridge.push(i, -h * Math.max(0, 1 - i / (900 - k * 175)));
    }
    c.globalAlpha = (1 - 0.83 * fog) * (0.55 + 0.18 * k);
    poly(["#658d8e", "#406a76", "#245360"][k], ...ridge, 1210, 5);
  }
  c.globalAlpha = 1;
  rect(gradient(-122, 0, "#ffedbc00", "#ffedbc9e"), 0, -122, 1200, 122);
  rect(gradient(0, 423, "#85b5ab", "#237784", "#073448"), 0, 0, 1200, 500);
  seed = 50;
  for (let i = 0; i < 1200; i++) {
    const t = r() ** 2,
      a = r() * 1300 - 100,
      b = t * 500,
      d = r() * (42 + t * 160) * (1.45 - wind);
    if (b > 810 - H || (fast && i % 2)) continue;
    poly(
      i % 3 ? "#10495a55" : "#ffffd980",
      a,
      b,
      a + d * (0.5 + wind * 0.27),
      b - t * (1 + wind ** 2 * 34) - 1,
      a + d,
      b,
    );
  }
  // Broken streaks below the lantern, widening towards the viewer.
  for (let i = 0; i < 175; i++) {
    const b = 90 + r() * 350,
      a = 873 + (r() - 0.5) * b * (0.22 + wind * 0.65),
      d = 2 + r() * b * 0.13;
    poly(
      i % 4 ? "#fff1ae48" : "#fff8c5b0",
      a - d,
      b,
      a + d,
      b - 2 - wind * 4,
      a + d * 0.66,
      b,
    );
  }
  seed = 623;
  function rocks(a, b, s) {
    c.save();
    c.translate(a, b);
    c.scale(s, s);
    poly(
      ink,
      -291,
      12,
      -209,
      -51,
      -154,
      -65,
      -81,
      -164,
      44,
      -180,
      192,
      -111,
      344,
      -80,
      430,
      18,
    );
    for (let i = 0; i < 38; i++) {
      const u = -264 + i * 18,
        v = 1.6 + Math.sin(i / 6),
        h = (185 - Math.abs(u - 26) * 0.59) * (r() * 0.36 + 0.72),
        w = 18 + 36 * r();
      poly(ink, u - 62, 15, u, -h, u + w, -h - w * 0.27, u + w * 1.3, 18);
      poly(
        i % 3 ? "#254250" : "#36535a",
        u - 62,
        15,
        u,
        -h,
        u + w,
        -h - w * 0.27,
        u - 22,
        -h * 0.49,
      );
      poly(
        "#66817c",
        u - 22,
        -h * 0.49,
        u,
        -h,
        u + w,
        -h - w * 0.27,
        u + 3,
        -h + 4,
      );
    }
    c.restore();
  }
  rocks(917, 89, 1.04);
  // Lantern centre (873,-260)
  c.save();
  c.translate(873, -260);
  const light = c.createLinearGradient(0, 0, -789, 0);
  light.addColorStop(0, "#fff7b7cc");
  light.addColorStop(1, "#fff7b700");
  poly(light, -789, -34, 0, -4, 0, 4, -789, 91);
  poly(paper, -16, 20, 16, 20, 30, 162, -30, 162);
  poly(red, -19, 53, 19, 53, 23, 92, -23, 92);
  poly("#13273999", 5, 20, 16, 20, 30, 162, 7, 162);
  rect(ink, -17, -11, 34, 33);
  rect("#fff991", -16, -9, 29, 18);
  rect(ink, 3, -9, 2, 18);
  rect(ink, -24, 14, 48, 6);
  poly(red, -21, -11, 0, -25, 21, -11);
  rect(ink, -1, -37, 2, 14);
  for (let i = 0; i < 3; i++) rect(ink, -9, 32 + i * 37, 5, 11);
  rect(ink, -33, 150, 66, 15);
  c.restore();
  rocks(125, 35, 0.26);
  rocks(1250, 190, 1.15);
  rocks(-70, 495, 1.15);
  if (guide) rect(red, 0, -1, 1200, 2);
  c.restore();
};
