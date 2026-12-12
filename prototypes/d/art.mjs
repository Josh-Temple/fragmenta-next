const ink = "#091833",
  deep = "#112f75",
  blue = "#174897",
  sea = "#2474b3",
  milk = "#fffcec",
  mist = "#b9dfed";
export const rad = Math.PI / 180,
  angle = (d) => (2 * Math.atan((6 * Math.tan(20 * rad)) / d)) / rad;
export const base = { d: 6, v: 40, x: 0, y: 0.9, p: 0 };
const f = (v) => 400 / Math.tan((v * rad) / 2),
  k = f(40) / 6;
function path(a, c = ink) {
  return '<path fill="' + c + '" d="M' + a + '"/>';
}
function line(a, c = ink, w = 2) {
  return (
    '<path fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" d="M' +
    a +
    '"/>'
  );
}
function box(x, y, w, h, c = ink) {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    c +
    '"/>'
  );
}
function dot(x, y, r, c) {
  return (
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
  );
}
function group(t, s) {
  return '<g transform="' + t + '">' + s + "</g>";
}
function repeat(n, fn) {
  return Array.from({ length: n }, (_, i) => fn(i)).join("");
}
let seed = 17;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function ridge(y, c) {
  let s = "-3000 600";
  for (let i = -3000; i <= 3000; i += 9)
    s +=
      " L" +
      i +
      " " +
      (y +
        32 * Math.sin(i / 126) +
        14 * Math.sin(i / 53) +
        5 * Math.sin(i / 14) +
        rand() * 8);
  return path(s + " V700 H-3000Z", c);
}
const sky =
  box(-4000, -4000, 8000, 4800, "#80c2e5") +
  dot(306, 179, 104, milk) +
  repeat(19, (i) => {
    let x = rand() * 1900 - 400,
      y = rand() * 200 + 12;
    return path(
      x + " " + y + "q120 -8 176 -4l-35 2 126 1 -300 4",
      i % 3 ? mist : milk,
    );
  }) +
  ridge(275, "#649bcb") +
  ridge(316, "#4079b3") +
  ridge(359, blue) +
  repeat(9, (i) =>
    group(
      "translate(" +
        (487 + rand() * 245) +
        " " +
        (116 + rand() * 94) +
        ") scale(" +
        (rand() * 0.85 + 0.35) +
        ") rotate(" +
        (rand() * 44 - 22) +
        ")",
      path("-21 -7Q-6 -6 0 0 Q9 -9 22 -6Q8 -4 0 5Q-9 -3 -21 -7", deep),
    ),
  );
function crane(x, y, s) {
  return group(
    "translate(" + x + " " + y + ") scale(" + s + ")",
    path("-20 0L-8 -79H8L20 0H11L0 -57L-11 0Z") +
      box(-21, -86, 39, 16) +
      box(-12, -100, 19, 16) +
      box(-10, -98, 9, 7, mist) +
      line(
        "-7 -85L-19 -139L30 -82M-18 -137L-49 -82M-18 -137L110 -159V-72M-10 -86L108 -159L8 -83M-18 -137L-10 -85",
        ink,
        2,
      ) +
      line("-48 -86H18L111 -160", ink, 6) +
      box(107, -78, 6, 10) +
      repeat(9, (i) =>
        line(13 + i * 10 + " " + (-87 - i * 8) + "l0 -11 10 4", ink, 1.5),
      ),
  );
}
function warehouse(x, y, w) {
  return (
    path(
      x + " 415v-" + (415 - y) + "l42 -22h" + w + "l37 22v" + (415 - y) + "Z",
      deep,
    ) +
    box(x, y, 86, 415 - y, "#7fa5bc") +
    path(x + " " + y + "l42 -22 44 22", mist) +
    line(x - 6 + " " + (y + 1) + "l48 -25 44 25h" + w, ink, 6) +
    box(x + 16, y + 15, 50, 400 - y, ink) +
    repeat(
      ~~(w / 23),
      (i) =>
        box(x + 94 + i * 23, y + 10, 16, 9, i % 4 ? ink : mist) +
        box(x + 94 + i * 23, y + 26, 16, 389 - y, ink),
    )
  );
}
const shore =
  box(-3000, 389, 6000, 28, ink) +
  repeat(6, (i) => warehouse(i * 450 - 2700, 346, 366)) +
  crane(817, 370, 1) +
  crane(1130, 370, 0.76) +
  warehouse(-210, 342, 330) +
  warehouse(704, 315, 264) +
  warehouse(1050, 349, 310) +
  repeat(38, (i) => box(710 + rand() * 790, 407, 3, 8, milk)) +
  line("342 395V301M320 322H365M372 395V333", ink, 3) +
  path("208 385H470L450 420H242Z") +
  box(258, 351, 162, 34, milk) +
  box(276, 330, 93, 25, milk) +
  box(269, 327, 107, 6) +
  repeat(5, (i) => box(282 + i * 17, 336, 13, 11, deep)) +
  repeat(9, (i) => box(265 + i * 17, 359, 12, 10, blue)) +
  box(249, 379, 190, 4, blue) +
  line("215 386V370H257M428 385V365H456V386", ink, 2);
const actor =
  path(
    "0 -165q-26 -1 -19 28l-4 8 6 2 3 10 8 1 -1 10 -11 11 -12 61 -7 33 -20 53 26 4 -6 92 -17 12 1 5h36l4 -13 2 -1 10 -70 24 66 -2 15 33 1 -2 -7 -13 -8 -7 -94 34 -7 -18 -38 -19 -83 -19 -28 -2 -11q21 -36 -10 -36Z",
  ) +
  path("-20 -146l-3 13 9 2 3 8 3 -12 7 -6 -7 1 -2 -9", mist) +
  path("-21 -147q5 -26 34 -13l13 12 -9 -1 5 14 -12 11 -11 -15 -11 -5Z") +
  path(
    "-12 -114q17 7 29 -3l8 9q24 6 57 -10l-15 10 25 1q-47 18 -78 6l-21 5Z",
    deep,
  ) +
  path(
    "-8 -97l-8 21 -8 47 8 -8 -5 28 -26 51 24 -16 14 -51 8 -34 -6 8 7 -31M20 -57L51 41 30 13 24 1M-19 64l-12 68 5 -64M4 55l21 69 -6 -68",
    deep,
  ) +
  line("-8 -95L-27 -29L-46 29M-36 58L-37 115", mist, 2) +
  line("6 -98L-18 0", "#ee552a", 4) +
  group(
    "rotate(-9)",
    path("-32 -6h46l5 38 -54 1Z", "#ff4a18") +
      path("-33 -5h48v14l-48 4Z", "#ff7027") +
      box(-13, 6, 7, 11) +
      box(-12, 8, 5, 4, milk),
  ) +
  path("8 -86q8 -2 11 14l1 39 -27 31 -10 -9 17 -29 -1 -31Z") +
  line("6 -85L0 -49L2 -39L-15 -14", blue, 3);
export function art(c, pine = false, guide = 0, center = false, root = null) {
  let F = f(c.v),
    cos = Math.cos(c.p * rad),
    sin = Math.sin(c.p * rad);
  function project(x, y, z) {
    let Z = (c.d - z) * cos + (y - c.y) * sin;
    return [
      600 + (F * (x - c.x)) / Math.max(0.01, Z),
      400 + (F * ((c.d - z) * sin - (y - c.y) * cos)) / Math.max(0.01, Z),
    ];
  }
  function plane(z) {
    let scale = (6 - z) / f(40),
      o = project(0, 0.9, z),
      m = (F * scale) / ((c.d - z) * cos + (0.9 - c.y) * sin);
    return (
      "translate(" +
      o +
      ") scale(" +
      m +
      " " +
      m / cos +
      ") translate(-600 -400)"
    );
  }
  let a = project(0, 0, 0),
    b = project(0, 1.8, 0);
  seed = 57;
  let waves = ["", "", "", ""],
    marks = ["", ""];
  const pt = (v) => v.map((n) => Math.round(n * 10) / 10).join(" ");
  for (let i = 0; i < 520; i++) {
    let z = -12 + rand() * 17.7,
      x = rand() * 16 - 8,
      l = 0.05 + rand() * 0.96;
    if (z >= c.d - 0.1) continue;
    let xy = project(x, -0.14, z),
      w = (F * l) / (c.d - z);
    if (xy[0] > 1200 || xy[0] + w < 0 || xy[1] > 800) continue;
    waves[i % 4] +=
      "M" + pt(xy) + "l" + pt([w, -1, -w * 0.7, 1 + w * 0.039]) + "Z";
  }
  for (let i = 0; i < 240; i++) {
    let x = rand() * 13 - 7,
      z = -0.5 + x * 0.32 + rand() * 3.8,
      l = rand() * 0.36,
      b = rand() < 0.09;
    if (z >= c.d - 0.14) continue;
    marks[+b] +=
      "M" + pt(project(x, 0, z)) + "L" + pt(project(x + l, 0, z + 0.13));
  }
  // Static and live prints use the same list of projected layers.
  let edge = (x) => project(x, 0, Math.min(c.d - 0.01, -0.56 + 0.32 * x));
  const quay = "M" + edge(-60) + "L" + edge((c.d + 0.54) / 0.32);
  const horizon = 400 + (F * sin) / cos;
  const cloud =
    "translate(600 " +
    horizon +
    ") scale(" +
    F / f(40) +
    ") translate(-600 -400)";
  const traveler =
    "translate(" +
    a[0] +
    " " +
    (a[1] + b[1]) / 2 +
    ") scale(" +
    F / c.d / k +
    " " +
    (a[1] - b[1]) / 330 +
    ")";
  const pier = plane(1.45),
    back = plane(-12);
  const textures = [...waves, quay + "V90000H-90000Z", quay, ...marks].map(
    (d) => d || "M0 0",
  );
  if (root && !pine) {
    let [water, skyGroup, surface, warehouses, details, post, figure] =
      root.children;
    skyGroup.setAttribute("transform", cloud);
    surface.setAttribute("y", horizon);
    warehouses.setAttribute("transform", back);
    textures.forEach((d, i) => details.children[i].setAttribute("d", d));
    post.setAttribute("transform", pier);
    figure.setAttribute("transform", traveler);
    return;
  }
  let out =
    box(0, 0, 1200, 800, sea) +
    group(cloud, sky) +
    box(-100, horizon, 1400, 6000, sea) +
    group(back, shore) +
    "<g>" +
    textures
      .map((d, i) =>
        i < 5
          ? path(d.slice(1), [mist, milk, deep, blue, ink][i])
          : line(d.slice(1), i === 6 ? deep : mist, i === 5 ? 4 : 2),
      )
      .join("") +
    "</g>" +
    group(
      pier,
      group(
        "translate(62 -60)",
        path(
          "44 648h94l-4 -15 -19 -2 -3 -47 23 -5 -1 -15 -97 1 -2 15 22 4 3 44 -17 4Z",
        ) +
          line("41 568h89M58 589l2 37M114 590v32", mist, 3) +
          line("-100 476Q75 677 131 589Q240 730 380 822", ink, 13) +
          line("117 586Q240 725 380 817", mist, 2),
      ),
    ) +
    group(traveler, actor);
  if (pine) {
    let tree =
      path(
        "-29 305Q11 199 -12 85L-126 42 -120 34 -9 66 10 -35 12 84 129 21 130 31 15 105Q38 213 21 304Z",
      ) +
      repeat(260, () => {
        let x = rand() * 340 - 170;
        return dot(
          x,
          Math.abs(x) * 0.38 + rand() * 48 - 56,
          rand() * 24 + 4,
          ink,
        );
      });
    out =
      box(0, 0, 1200, 800, "#a4d7df") +
      dot(244, 209, 110, milk) +
      repeat(1800, () =>
        line(rand() * 1200 + " " + rand() * 800 + "l9 -6", "#75b6bd", 2),
      ) +
      group("translate(" + (center ? "600 400" : "800 266.667") + ")", tree);
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" aria-hidden="true">' +
    out +
    '<g opacity="' +
    guide / 100 +
    '">' +
    line("400 0V800M800 0V800M0 266.667H1200M0 533.333H1200", milk, 4) +
    line("400 0V800M800 0V800M0 266.667H1200M0 533.333H1200", ink, 1.5) +
    "</g></svg>"
  );
}
