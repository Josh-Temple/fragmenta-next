import {
  many,
  dice,
  rect,
  sheet,
  circle,
  path,
  line,
  group,
  at,
  bind,
  ink,
  pic,
  url,
  def,
  clip,
  grad,
  transparent,
  grain,
  soften,
  blur,
} from "./drawing.mjs";

// A magazine opener. The two cuts of the title share one baseline across
// the fold. A reflected-light study fills the right hand page.
export function editorial() {
  const cream = "#fffdf5",
    noir = "#151415",
    red = "#bf3126";
  const title = (c) =>
    ink(47, 243, "Crossing", 197, c, {
      weight: 530,
      face: "FBodoni",
      italic: true,
      width: 827,
      tracking: -9,
    });
  const gull = path(
    "M-90 -37Q-54 -38 -32 -23Q-11 -14 0 -4Q10 -13 25 -13Q44 -14 57 -8L91 -13Q69 -3 58 1L36 -2Q20 -1 7 9Q2 15 -9 13L-16 8L-28 6L-30 5L-18 4L-49 -21Q-57 -29 -90 -37Z",
    noir,
  );
  const photo =
    pic("ocean.webp", 369, 0, 631, 800) +
    at(597, 312, gull, -11, 0.68) +
    at(697, 302, gull, -24, 0.34) +
    at(532, 265, gull, 4, 0.29);
  const rule = line("M48 360H330M48 628H330M48 736H330", noir, 1.8);
  const col = ["桟橋の灯がひとつ、", "水面を離れてゆく。", "最後の船が着くころに", "対岸は夜になる。"];
  return (
    sheet(cream) +
    bind("image", photo) +
    ink(47, 62, "THE STRAIT", 22, noir, { tracking: 4, weight: 760 }) +
    ink(330, 62, "Nº 07", 22, noir, { anchor: "end", face: "FBodoni", weight: 550 }) +
    bind(
      "folio",
      ink(950, 62, "FERRY JOURNAL    /    19", 19, cream, { anchor: "end", weight: 500, tracking: 2 }),
    ) +
    rect(48, 78, 282, 5, noir) +
    ink(239, 133, "The Last", 39, red, {
      face: "FBodoni",
      italic: true,
      weight: 650,
      tracking: -1,
      width: 111,
    }) +
    bind("heading", title(noir)) +
    bind("reverse", clip("column", rect(369, 0, 631, 800, noir), bind("over", title(cream)))) +
    rule +
    ink(48, 416, "海を渡る夜", 42, noir, { face: "serif", tracking: 4, weight: 650 }) +
    col.map((s, i) => ink(50, 477 + i * 37, s, 21, noir, { face: "serif", tracking: 1 })).join("") +
    ink(43, 710, "19:40", 78, noir, { face: "FBodoni", width: 176, tracking: -3, weight: 570 }) +
    ink(326, 706, "PIER B", 23, red, { tracking: 2, weight: 670, anchor: "end" }) +
    at(53, 316, circle(0, 0, 15, red) + line("M28 0H277", red, 1.7)) +
    grain(0.1)
  );
}

// A laminated table clock: the two hands meet at 19:40. The patterns
// belong to different faces of the object, never to the clock numerals.
export function memphis() {
  const k = "#171432",
    melon = "#ff7898",
    teal = "#35d7c9",
    milk = "#fff2cc",
    violet = "#785bea",
    yellow = "#ffdf24",
    pink = "#ffb6c8";
  const zig = (x, y, n, c) =>
    at(x, y, line("M0 0" + many(n, () => "l17 -23 17 23"), c, 9, 'stroke-linejoin="miter"'));
  const pattern =
    def(`<pattern id="fizz" data-part="spots" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="5.2" fill="${k}"/></pattern>
    <pattern id="stripes" data-part="bands" patternTransform="rotate(29)" patternUnits="userSpaceOnUse"><rect width="12" height="300" fill="${k}"/></pattern>
    <pattern id="squiggle" data-part="squiggle" patternUnits="userSpaceOnUse">
    <path d="M7 7l11 12 13 -12M54 24q-18 6 -11 25M14 32l-4 19 15 -1" fill="none" stroke="${k}" stroke-width="6"/></pattern>`);
  const stripes = url("stripes"),
    polka = url("fizz"),
    ripples = url("squiggle");
  const numbers = many(12, (i) =>
    group(`rotate(${i * 30} 512 354)`, rect(506, 174, i % 3 ? 10 : 16, i % 3 ? 22 : 32, k)),
  );
  const hand = [240, 230]
    .map((a, i) =>
      group(
        `rotate(${a} 512 354)`,
        rect(i ? 497 : 503, i ? 253 : 197, i ? 30 : 18, i ? 120 : 183, i ? melon : k, 5),
      ),
    )
    .join("");
  const ornaments = bind(
    "prints",
    circle(99, 204, 158, polka) +
      path("M730 566L975 337V619Z", stripes) +
      at(110, 476, zig(0, 0, 5, k), -39) +
      at(760, 153, zig(0, 0, 5, k), 22) +
      at(778, 545, rect(0, 0, 155, 125, ripples), -13) +
      rect(0, 720, 1000, 88, polka),
  );
  const dial =
    circle(538, 375, 218, k) +
    circle(512, 354, 222, teal) +
    bind("rim", circle(512, 354, 222, polka)) +
    circle(512, 354, 192, milk) +
    numbers +
    hand +
    group("rotate(42 512 354)", rect(508, 216, 8, 177, violet)) +
    circle(512, 354, 27, k) +
    circle(512, 354, 12, yellow);
  return (
    pattern +
    sheet(pink) +
    path("M0 503L334 0H667L0 728Z", melon) +
    path("M650 0H1000V420Z", milk) +
    circle(788, 197, 68, yellow) +
    path("M0 661L1000 540V800H0Z", violet) +
    ornaments +
    at(
      721,
      366,
      rect(-35, -182, 82, 364, k) +
        rect(-48, -193, 82, 364, melon) +
        bind("post", rect(-48, -193, 82, 364, ripples)),
      23,
    ) +
    at(
      265,
      506,
      path("M-151 0L-45 -202L91 0Z", yellow) + bind("wedge", path("M-151 0L-45 -202L91 0Z", stripes)),
      -9,
    ) +
    rect(319, 467, 112, 185, k) +
    rect(565, 480, 97, 177, k) +
    rect(300, 464, 110, 170, milk) +
    rect(544, 480, 96, 166, teal) +
    at(352, 143, rect(-67, -58, 134, 116, violet), -20) +
    at(655, 109, circle(0, 0, 61, k) + circle(-9, -8, 57, melon) + circle(-9, -8, 25, pink)) +
    dial +
    path("M124 609H873L902 636V746H147L124 717Z", k) +
    rect(124, 602, 750, 114, yellow) +
    ink(149, 677, "LAST", 49, k, { face: "FArchi", weight: 930, tracking: -3 }) +
    ink(294, 677, "FERRY", 49, k, { face: "FArchi", weight: 930, tracking: -3 }) +
    line("M493 621V698", k, 5) +
    ink(519, 691, "19:40", 88, k, { weight: 876, tracking: -5, width: 237 }) +
    circle(811, 658, 44, k) +
    ink(810, 683, "B", 69, milk, { weight: 850, anchor: "middle" }) +
    at(105, 556, circle(0, 0, 38, teal) + circle(0, 0, 19, k)) +
    at(902, 315, rect(-27, -27, 54, 54, violet), 25) +
    at(246, 106, line("M-42 0H42M0 -42V42", k, 15), -14) +
    grain(0.13)
  );
}

// The port's data is on two different planes: a destination sign high over
// the water, and the passenger's time display close to the picture plane.
export function cyber() {
  const d = dice(2120),
    k = "#040e1c",
    blue = "#06314a",
    pale = "#7ffff1",
    neon = "#0dffe3",
    acid = "#daff55",
    mag = "#ff2368",
    paleRed = "#ffc6d4";
  const int = (n) => Math.floor(d() * n);
  const filter = def(
    grad("haze", ["#031632", "#0d647d", "#50c8bf", "#0c4260", "#081223"]) +
      grad("dock", ["#032235", "#030918"]) +
      grad("glint", ["#32ffe8", "#1e6879", "#08132b"]) +
      soften("halo", 8) +
      soften("bloom", 23) +
      soften("defocus", 2),
  );
  function tower(x, w, y, c, lights, n) {
    const sill = y - 10 - int(50);
    return (
      rect(x, y, w, 610 - y, c) +
      rect(x + w / 3, y - 18, w * 0.5, 18, c) +
      line(`M${x + w / 2} ${y}V${sill}`, c, 2) +
      circle(x + w / 2, sill, 2, mag) +
      many(n, () => {
        const h = y + int(585 - y),
          dx = int(w * 0.54);
        return rect(x + dx, h, 1 + int(w * 0.45), int(3) + 1, lights[int(lights.length)]);
      })
    );
  }
  const city =
    many(16, (i) => tower(i * 65 - 19, 40 + int(73), 80 + int(320), "#0b5265", ["#228e98", "#316f7d"], 18)) +
    many(10, (i) => tower(i * 111 - 46, 114, 240 + int(204), blue, ["#116581", "#228694", paleRed], 17));
  const facades =
    path("M-10 0H308V217H380V412H412V545L0 714Z", url("dock")) +
    path("M1020 0H821V76H778V167H720V452H678V584L1020 650Z", k) +
    many(6, (i) => tower(-38 + i * 57, 72, int(156) - 75, k, ["#11364f", mag, "#095373"], 15)) +
    many(4, (i) => tower(744 + i * 73, 78, int(150) - 55, k, [blue, "#155777", mag], 19));
  const glass =
    many(38, () => {
      let x = 742 + int(235),
        y = 100 + int(348);
      return rect(x, y, int(5) + 1, 23 + int(100), ["#1d5761", blue, "#1b2842"][int(3)]);
    }) + many(30, (i) => rect(20, 191 + 8 * i, 216, 3, i % 8 ? blue : mag));
  const lightbars =
    rect(300, 75, 6, 300, neon) +
    rect(314, 131, 3, 241, pale) +
    rect(753, 225, 5, 210, mag) +
    rect(765, 225, 9, 110, mag) +
    rect(943, 58, 6, 324, neon) +
    rect(28, 0, 6, 400, mag) +
    many(4, (i) => path(`M614 ${370 + i * 24}l27 -14 25 14v11l-25 -14 -27 14Z`, acid)) +
    many(5, (i) => rect(420 + i * 24, 370 - i * 24, 9, 15, mag));
  const cables =
    many(7, (i) => line(`M-60 ${i * 36 - 94} Q638 ${307 + i * 20} 1090 ${i * 42 - 106}`, k, i % 2 ? 2 : 5)) +
    many(4, (i) => line(`M-40 ${220 + i * 17} Q619 ${450 + i * 11} 1040 ${26 + i * 54}`, k, 2.6));
  const sign = group(
    "translate(83 89) skewY(8)",
    rect(-18, -18, 193, 456, k) +
      rect(-5, -5, 164, 432, "#260e2b", 3, `stroke="${mag}" stroke-width="7"`) +
      [..."最終便"]
        .map((c, i) =>
          ink(76, 121 + 133 * i, c, 119, paleRed, {
            face: "sans-serif",
            weight: 900,
            anchor: "middle",
            more: `stroke="${mag}" stroke-width="4" paint-order="stroke"`,
          }),
        )
        .join(""),
  );
  const gate = group(
    "translate(801 213) skewY(-9)",
    rect(-12, -20, 131, 176, "#093e49", 0, `stroke="${neon}" stroke-width="4"`) +
      ink(54, 16, "GATE", 25, pale, { face: "FOrbit", weight: 850, anchor: "middle", tracking: 2 }) +
      // The vertical spine and unequal bowls must still read as B under bloom.
      path(
        "M12 39H72L90 53V72L79 81L96 94V116L80 130H12ZM34 56V74H64L69 69V61L63 56ZM34 91V112H68L74 106V98L67 91Z",
        neon,
        'fill-rule="evenodd"',
      ),
  );
  const bridge =
    path("M0 449L372 495H737L1000 391V443L718 522H374L0 503Z", k) +
    rect(378, 485, 334, 9, blue) +
    line("M348 490H704L1024 372M342 476H704L1024 358", k, 5) +
    many(22, (i) => rect(360 + i * 16, 475, 4, 12, k)) +
    line("M14 500L363 516H712L1010 433", mag, 4);
  const ferry = at(
    369,
    523,
    path("M0 65L28 98H221L264 58Z", k) +
      rect(33, 17, 170, 46, k) +
      rect(41, 0, 101, 35, k) +
      rect(170, -12, 20, 42, k) +
      many(10, (i) => rect(41 + 15 * i, 27, 11, 17, i % 2 ? neon : acid)) +
      rect(51, 8, 84, 7, pale) +
      line("M47 53H232", pale, 3) +
      line("M14 71L254 65", mag, 8) +
      line("M105 0V-61M81 -34H134M108 -43L202 20", k, 3) +
      circle(105, -61, 4, mag),
  );
  const water =
    rect(0, 586, 1000, 260, url("dock")) +
    many(228, () => {
      const x = int(1000);
      return rect(
        x,
        590 + int(213),
        5 + int(102),
        1 + int(4),
        [blue, "#0d5772", x < 370 ? mag : neon][int(3)],
      );
    });
  const rain = many(200, () => {
    const x = int(1100),
      y = int(810),
      len = int(50) + 12;
    return `M${x} ${y}l${-len * 0.25} ${len}`;
  });
  const departure = group(
    "translate(361 642) skewX(-10)",
    path("M0 0H611V136H19L0 117Z", k) +
      path("M2 0H590L601 11H2Z", neon) +
      ink(17, 112, "19:40", 121, pale, { face: "FOrbit", weight: 900, width: 437 }) +
      many(3, (i) => path(`M${473 + i * 34} 36l36 38 -36 38h19l36 -38 -36 -38Z`, acid)),
  );
  return (
    filter +
    sheet(url("haze")) +
    transparent(0.84, blur("defocus", city)) +
    facades +
    bind("static", glass) +
    bridge +
    water +
    ferry +
    bind("banners", lightbars) +
    cables +
    sign +
    gate +
    bind(
      "neon",
      group(
        "",
        blur("bloom", sign + gate + bind("stray", lightbars)) +
          blur("halo", sign + gate + bind("stray", lightbars) + ferry),
        'style="mix-blend-mode:screen"',
      ),
    ) +
    bind("rain", transparent(0.32, line(rain, pale, 1.5))) +
    path("M0 558L277 613L339 800H0Z", k) +
    group(
      "translate(30 646) skewY(9)",
      ink(0, 0, "NIGHT LINE", 30, mag, { face: "FOrbit", weight: 930 }) +
        ink(0, 41, "ROUTE / 02", 26, pale, { face: "FMono" }) +
        many(28, (i) => rect(i * 8, 62, 1 + int(6), 32, pale)),
    ) +
    departure +
    bind("shine", group("", blur("halo", departure), 'style="mix-blend-mode:screen"')) +
    transparent(
      0.075,
      many(158, (i) => rect(0, i * 5, 1000, 2, k)),
    ) +
    grain(0.225)
  );
}

// A printed tea towel. The leafy islands, birds and houses are a repeat;
// the hand-cut shapes have deliberately different shoulders.
export function scandinavian() {
  const linen = "#f6edd5",
    blue = "#345867",
    sage = "#88a890",
    peach = "#ed9159",
    red = "#c95036",
    honey = "#e6be4c";
  const fir = (x, y, s, c) =>
    at(
      x,
      y,
      path("M0 0Q-61 12 0 -102Q55 0 0 0Z", c) +
        line("M0 -70V17M0 -41L14 -57M0 -21L-14 -37M0 -10L15 -25", linen, 2.8),
      0,
      s,
    );
  const hill = (c) => path("M0 0Q19 -66 69 -69C123 -71 118 -36 185 -43Q235 -51 253 0Z", c);
  const hut = (x, y, s, c, roof) =>
    at(
      x,
      y,
      rect(-21, -45, 42, 46, c) +
        path("M-28 -39L2 -67L29 -39Z", roof) +
        rect(4, -28, 11, 28, roof) +
        rect(-15, -28, 9, 9, linen),
      0,
      s,
    );
  const bird = (x, y, a, s) =>
    at(x, y, path("M-40 -19C-23 -21 -5 -16 0 -3Q18 -30 45 -19Q20 -14 0 11Q-20 -13 -40 -19Z", blue), a, s);
  const wave = (x, y) =>
    at(x, y, line("M0 0q16 15 32 0q16 15 32 0q16 15 32 0", blue, 5, 'stroke-linecap="round"'));
  const motif =
    hill(sage) +
    hut(57, -46, 1, red, blue) +
    fir(119, -36, 0.64, blue) +
    fir(153, -41, 0.9, sage) +
    hut(200, -23, 0.8, honey, red) +
    wave(14, 17) +
    wave(122, 17);
  const archipelago =
    many(5, (i) => at(-256 + i * 315, 149, motif, 0, 0.83)) +
    many(5, (i) => at(-103 + i * 320, 783, group("scale(-1 1)", motif), 0, 0.79));
  const islands =
    at(0, 492, hill(blue)) +
    at(790, 492, hill(sage)) +
    fir(56, 444, 1.5, sage) +
    fir(124, 458, 1.11, red) +
    hut(175, 464, 1.34, honey, red) +
    fir(965, 444, 1.68, blue) +
    fir(828, 466, 0.89, sage) +
    hut(893, 457, 1.4, red, blue);
  const hull =
    path("M250 430H735Q701 517 634 517H350Q307 517 250 430Z", blue) +
    rect(332, 331, 305, 98, red) +
    rect(379, 297, 199, 34, blue) +
    many(5, (i) => rect(359 + i * 55, 354, 36, 48, linen, 18)) +
    many(8, (i) => circle(338 + i * 43, 466, 9, linen)) +
    rect(401, 253, 43, 47, peach) +
    line("M518 298V210", blue, 7) +
    path("M521 210L605 230L521 252Z", red);
  const textile = def(
    `<pattern id="linen" width="6" height="6" patternUnits="userSpaceOnUse"><path stroke="${blue}" stroke-width="1" d="M0 1H6M2 0V6"/><path stroke="white" stroke-width="1.7" d="M0 3H6M4 0V6"/></pattern>`,
  );
  const marks = many(8, (i) => wave(21 + 121 * i, 544)) + many(7, (i) => wave(77 + 121 * i, 567));
  const motifPrint =
    circle(669, 305, 94, honey) +
    bird(224, 241, 12, 0.91) +
    bird(302, 222, -6, 0.78) +
    bird(271, 280, -8, 0.62) +
    bird(101, 215, -4, 0.78) +
    bird(855, 270, -10, 0.84) +
    bird(923, 222, 10, 0.85) +
    islands +
    hull;
  const caption = ink(500, 649, "Sista färjan   ·   19:40   ·   B", 50, blue, {
    weight: 650,
    anchor: "middle",
    face: "FNuni",
    tracking: 1,
    width: 630,
  });
  return (
    textile +
    sheet(linen) +
    def(
      '<filter id="warmth" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.16"/></filter><g id="woven">' +
        bind("shore", archipelago) +
        bind("waves", marks) +
        motifPrint +
        caption +
        "</g>",
    ) +
    bind("dyes", '<use href="#woven"/>') +
    bind("undyed", '<use href="#woven" filter="url(#warmth)"/>') +
    transparent(0.13, sheet(url("linen"))) +
    grain(0.25, "multiply")
  );
}
