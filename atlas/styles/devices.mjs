import {
  many,
  dice,
  rect,
  sheet,
  circle,
  ellipse,
  path,
  line,
  group,
  at,
  sym,
  bind,
  ink,
  pic,
  url,
  def,
  clip,
  grad,
  glow,
  star,
  transparent,
  grain,
  soften,
  blur,
} from "./drawing.mjs";

// Brass, walnut, leather and four rotating flaps. The joints and catches
// belong to the mechanism. Light and surface texture belong to the finish.
export function skeuo() {
  const black = "#17130f",
    coffee = "#532a1c",
    gold = "#e2bd70",
    ivory = "#fff2cc",
    rust = "#572e1b";
  const defs = def(
    grad("hide", ["#894326", "#633520", "#311813"], 80) +
      grad("walnut", ["#170e0e", "#623627", "#2d1b16", "#50271c", "#1b110e"]) +
      grad("case", ["#491f10", "#b07b3d", "#ffeea4", "#e4ab53", "#69341a", "#edae5f", "#5b3419"], 57) +
      grad("edge", ["#fff2ae", "#b06e30", "#43291a", "#f7d58d", "#ad703b"], 88) +
      grad("face", ["#514e47", "#2d2e31", "#151617", "#282a2b", "#131311"]) +
      grad("bottom", ["#0e100e", "#343635", "#292a29", "#211e1d"]) +
      grad("plate", ["#7f4c26", "#e09847", "#ffe196", "#b67d44", "#ebbe71", "#dca14f", "#764325"], 19) +
      grad("ink", ["#c99f6c", ivory, "#fffbe0", "#e8cf9e", "#fdf3d0"]) +
      glow("dot", ["#ffff9e", "#fd8e2e", "#ec4215", "#5c2414"], 'cx=".43" cy=".31" r=".72"') +
      glow(
        "shine",
        [
          [0, "white", 0.5],
          [0.24, ivory, 0.13],
          [1, black, 0.02],
        ],
        'cx=".33" cy=".18" r=".72"',
      ) +
      soften("throw", 17) +
      '<pattern id="toole" patternUnits="userSpaceOnUse" width="186" height="186">' +
      pic("paper.png", 0, 0, 186, 186) +
      "</pattern>",
  );
  const effect = (body) => bind("polish", body);
  const paint = (shape, color, material) => shape(color) + effect(shape(url(material)));
  const bolt = (x, y, a) =>
    at(
      x,
      y,
      circle(0, 2, 14, "#291709") +
        circle(0, 0, 13, gold) +
        effect(circle(0, 0, 12, url("edge")) + circle(0, 0, 10, url("case"))) +
        rect(-8, -1, 16, 4, "#ffe190", 2) +
        rect(-8, -2, 16, 4, "#41251a", 2),
      a,
    );
  const wood =
    sheet("#351c15") +
    effect(
      sheet(url("walnut")) +
        transparent(
          0.29,
          many(48, (i) =>
            line(`M-10 ${i * 18}q158 -13 508 1t512 0`, i % 2 ? rust : black, i % 7 === 0 ? 4 : 2),
          ),
        ) +
        blur("throw", rect(42, 93, 916, 723, "#070503", 105)),
    );
  const leather =
    rect(34, 38, 932, 726, coffee, 95) +
    effect(
      rect(34, 42, 932, 717, url("hide"), 96, 'stroke="#2c170e" stroke-width="8"') +
        rect(38, 44, 924, 699, url("toole"), 93, 'style="mix-blend-mode:overlay" opacity=".68"') +
        rect(44, 49, 912, 700, "none", 88, 'stroke="#db9763" stroke-width="3" opacity=".58"'),
    );
  const thread =
    rect(60, 66, 880, 666, "none", 73, 'stroke="#260f0a" stroke-width="8"') +
    rect(
      60,
      69,
      880,
      666,
      "none",
      73,
      'stroke="#dfad67" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="11 9"',
    );
  const rim =
    paint((c) => rect(83, 192, 834, 361, c, 49), gold, "case") +
    paint((c) => rect(89, 199, 822, 347, c, 45), rust, "edge") +
    rect(101, 211, 798, 323, black, 34) +
    effect(rect(105, 220, 790, 312, "#040606", 26));
  const digit = (x, n) =>
    at(
      x,
      228,
      paint((c) => rect(0, 0, 171, 288, c, 18), "#2a2c2d", "face") +
        effect(
          rect(0, 145, 171, 143, url("bottom"), 14) +
            line("M10 2H161M6 149H159", "#6c6d66", 2) +
            line("M5 280H165M9 285H162", "#43443c", 3),
        ) +
        paint(
          (c) => ink(84, 234, n, 237, c, { face: "FAnton", weight: 400, width: 126, anchor: "middle" }),
          ivory,
          "ink",
        ) +
        bind(
          "hinges",
          rect(-2, 141, 175, 7, "#080807") +
            rect(0, 148, 171, 2, "#898783") +
            sym(
              rect(-3, 125, 13, 40, black, 5) + paint((c) => rect(0, 130, 8, 27, c, 3), gold, "edge"),
              85.5,
            ),
        ),
    );
  const dots = [324, 425]
    .map(
      (y) =>
        circle(500, y, 18, "#60402a") +
        paint((c) => circle(500, y, 14, c), "#ffb638", "dot") +
        circle(495, y - 5, 4, ivory),
    )
    .join("");
  const badge = at(
    500,
    132,
    line("M-9 -6C-15 -23 15 -23 9 -6Q0 1 -9 -6M0 -2V27M-15 2H15M-26 6Q-25 30 0 30T26 6", gold, 5) +
      sym(
        many(3, (i) => rect(-93 + 9 * i, -8 + i * 9, 53 - 9 * i, 3, gold)),
        0,
      ),
  );
  const plaque =
    paint((c) => rect(281, 585, 438, 104, c, 22), gold, "plate") +
    rect(292, 596, 416, 83, "none", 14, `stroke="${rust}" stroke-width="3"`) +
    ink(496, 655, "PIER   B", 56, coffee, {
      weight: 845,
      face: "FFraunces",
      tracking: 8,
      anchor: "middle",
      width: 220,
    }) +
    bind("hinges", bolt(329, 638, 14) + bolt(671, 638, 62));
  return (
    defs +
    wood +
    leather +
    bind("hinges", thread + sym(bolt(123, 131, -23) + bolt(124, 669, 13))) +
    ink(372, 148, "LAST", 44, gold, { face: "FFraunces", tracking: 7, anchor: "end", weight: 635 }) +
    badge +
    ink(623, 148, "FERRY", 44, gold, { face: "FFraunces", tracking: 7, weight: 635 }) +
    rim +
    digit(122, 1) +
    digit(301, 9) +
    digit(528, 4) +
    digit(707, 0) +
    dots +
    plaque +
    effect(transparent(0.24, rect(44, 48, 912, 698, url("shine"), 90)) + grain(0.18))
  );
}

// A small wayfinding exercise. The route, symbols and status colors are
// three separate channels of information. The clock remains a fixed key.
export function flat() {
  const sea = "#3681c5",
    wave = "#70c7ef",
    land = "#8ad5af",
    dark = "#112f52",
    green = "#269369",
    cream = "#fff2ca",
    white = "#fffefa",
    red = "#ed5435",
    sun = "#ffcf40";
  const main =
    path("M0 0H403V91Q403 157 325 157H269Q205 157 205 223V348Q205 415 140 415H0Z", cream) +
    path("M0 0H370V73Q370 124 300 124H243Q171 124 171 204V319Q171 381 101 381H0Z", land);
  const far =
    path("M1000 412H763Q716 412 716 457V576Q716 657 643 657H515Q450 657 450 727V800H1000Z", cream) +
    path("M1000 449H794Q750 449 750 492V583Q750 696 654 696H540Q488 696 488 752V800H1000Z", land);
  const trees = (x, y, a) =>
    at(
      x,
      y,
      path("M-46 27L-26 -35L-6 27Z", green) +
        path("M-24 33L8 -71L40 33Z", green) +
        rect(2, 31, 11, 17, dark) +
        rect(-31, 26, 9, 16, dark),
      0,
      a,
    );
  const blocks = (x, y, a) =>
    at(
      x,
      y,
      rect(-27, -25, 58, 82, white) +
        path("M-39 -11L1 -50L41 -11Z", red) +
        rect(-10, 24, 20, 33, dark) +
        rect(-10, -1, 20, 14, sea),
      0,
      a,
    );
  const tracks = line(
    "M0 174H65Q108 174 108 236V348M222 0V56Q222 82 270 82H352M983 718H844Q807 718 807 658V588",
    white,
    20,
  );
  const marker = (x, y, name, kind, shape) =>
    at(
      x,
      y,
      circle(0, 0, 61, white) +
        `<circle data-part="${kind}" r="49"/>` +
        bind("symbols", shape + ink(0, 21, name, 58, white, { anchor: "middle", weight: 740 })),
    );
  const crossing = "M342 147H522Q623 147 623 247V414Q623 505 727 505H841";
  const route =
    line(crossing, dark, 20, 'stroke-linecap="round"') + line(crossing, white, 8, 'stroke-dasharray="24 15"');
  const beacon = at(
    359,
    402,
    rect(-83, -16, 166, 52, cream, 26) +
      rect(-70, -29, 140, 48, land, 24) +
      path("M-29 -5L-19 -106H19L29 -5Z", white) +
      path("M-21 -81H21L24 -54H-24ZM-27 -30H27L29 -5H-29Z", red) +
      rect(-27, -145, 54, 43, dark, 6) +
      rect(-15, -134, 30, 23, sun, 6) +
      rect(-43, -109, 86, 12, dark, 5) +
      path("M-40 -144L0 -170L40 -144Z", red) +
      line("M-44 -123L-91 -108M44 -123L91 -108", sun, 8),
  );
  const marks =
    marker(352, 147, "A", "available", line("M-26 32H26", white, 5)) +
    marker(833, 505, "B", "boarding", path("M-22 -109H22L0 -69Z", dark)) +
    marker(108, 369, "C", "closed", line("M-62 63L62 -62", white, 10));
  const boat = at(
    624,
    343,
    path("M-77 8H74L47 45H-55Z", dark) +
      rect(-47, -39, 92, 47, white) +
      rect(-31, -66, 25, 27, red) +
      rect(-58, -43, 115, 13, dark) +
      many(3, (i) => rect(-36 + i * 26, -19, 19, 17, sea)) +
      line("M-69 56L-31 49L0 56L32 49L65 56", white, 9),
    0,
    1.15,
  );
  const cut = "M0 535H365Q404 535 404 582V800H0Z";
  const key =
    path(cut, white) +
    path("M39 584H79V574L109 599L79 624V613H39Z", red) +
    ink(127, 612, "LAST FERRY", 30, dark, { tracking: 1, weight: 800 }) +
    ink(30, 740, "19:40", 132, dark, { weight: 835, tracking: -6, width: 331 });
  const compass = at(896, 94, circle(0, 0, 46, white) + path("M0 -34L19 28L0 14L-19 28Z", dark), 20);
  return (
    sheet(sea) +
    many(7, (j) =>
      many(6, (i) =>
        line(
          `M${i * 186 + (j % 2) * 66 - 102} ${j * 123 + 65}q11 13 25 0q12 13 25 0`,
          wave,
          6,
          'stroke-linecap="round"',
        ),
      ),
    ) +
    main +
    far +
    tracks +
    trees(61, 76, 0.9) +
    trees(62, 244, 0.8) +
    trees(273, 43, 0.64) +
    blocks(157, 76, 0.85) +
    trees(945, 633, 1.24) +
    trees(728, 749, 0.83) +
    blocks(882, 643, 0.85) +
    blocks(601, 741, 0.73) +
    beacon +
    route +
    marks +
    boat +
    key +
    compass
  );
}

// A column from an imaginary architectural engraving, a cut-out gull,
// newsprint water and mismatched letters. No external collage fragments.
export function postmodern() {
  const paper = "#ede6d9",
    k = "#141316",
    pale = "#fffded",
    ultra = "#3435bb",
    acid = "#d9fc49",
    red = "#ff402f",
    pink = "#fc94d0";
  const d = dice(6802);
  function torn(x, y, w, h, c) {
    const side = (n, dx, dy) =>
      many(
        n,
        () =>
          `l${(dx / n + (dy ? d() * 5 - 2.5 : 0)).toFixed(2)} ${(dy / n + (dx ? d() * 5 - 2.5 : 0)).toFixed(2)}`,
      );
    return at(
      x,
      y,
      path("M0 0" + side(43, w, 0) + side(14, 0, h) + side(43, -w, 0) + side(14, 0, -h) + "Z", c),
    );
  }
  const dots = def(
    `<pattern id="news" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(-25)"><circle cx="2" cy="2" r="1.95" fill="${k}"/></pattern>`,
  );
  const sea = at(
    331,
    234,
    torn(-15, -16, 767, 507, pale) +
      pic("ocean.webp", 0, 0, 748, 482) +
      group("", rect(0, 0, 748, 482, ultra), 'style="mix-blend-mode:screen"') +
      transparent(0.43, rect(0, 0, 745, 483, url("news"))),
    -5,
  );
  const column = at(
    140,
    285,
    rect(29, 63, 191, 600, pale) +
      many(7, (i) =>
        at(
          34 + i * 26,
          0,
          many(6, (j) => rect(1.9 * j, 120, 1.1 + j / 6, 700, k)) + line("M3 751V127Q4 94 21 122V737", k, 2),
        ),
      ) +
      rect(-31, -33, 321, 59, k) +
      rect(-26, -30, 313, 24, pale) +
      rect(-33, 19, 308, 41, pale) +
      many(16, (i) => ellipse(-16 + i * 19, 46, 8, 20, k)) +
      sym(
        at(
          16,
          37,
          circle(0, 0, 73, k) +
            circle(0, 0, 66, paper) +
            circle(0, 0, 61, k) +
            circle(0, 0, 58, paper) +
            path(
              "M-56 -3A55 55 0 1 1 0 55A48 48 0 1 1 46 1A39 39 0 1 1 8 -39A31 31 0 1 1 -22 -9A24 24 0 1 1 0 15A16 16 0 1 1 13 0A12 12 0 1 1 -1 -12L4 -5A7 7 0 1 0 10 1A10 10 0 1 0 0 12A19 19 0 1 0 -16 -10A26 26 0 1 0 9 -33A33 33 0 1 0 40 2A42 42 0 1 0 0 49A51 51 0 0 0 -56 -3Z",
              k,
            ),
        ),
        126,
      ) +
      rect(29, 109, 194, 571, url("news"), 0, 'opacity=".34"'),
    16,
    1.07,
  );
  const gull = at(
    316,
    391,
    path(
      "M-136 14Q-33 -8 0 -2C-36 -28 -46 -60 -148 -130L-215 -196C-62 -175 -6 -109 37 -90Q107 -152 232 -175L176 -126Q118 -107 81 -46Q99 -26 121 -53Q145 -70 163 -52L208 -42L175 -34Q84 35 -31 38L-89 66Z",
      pale,
      `stroke="${pale}" stroke-width="14"`,
    ) +
      path("M-131 10Q28 2 60 -20L125 -42L110 -17Q26 32 -44 29L-87 55Z", k) +
      path("M-211 -191Q-64 -166 5 -106L-97 -148L-45 -108L-126 -150L-74 -96Z", k) +
      path("M15 -76Q118 -152 215 -167L191 -142Q83 -91 71 -45Z", k) +
      path("M-53 -4L13 -26L-91 -135L41 -89L99 -35Q98 17 8 25Z", url("news")) +
      path("M158 -48L204 -42L153 -33", red) +
      circle(142, -54, 6, k),
    -8,
  );
  const letters = [..."LastFerry"]
    .map((str, i) => {
      const w = [115, 112, 84, 86, 119, 105, 75, 77, 97][i];
      const x = [32, 147, 263, 343, 426, 542, 645, 723, 795][i];
      const c = [k, pink, acid, ultra, pale, red, paper, k, acid][i];
      const f = [
        "FAnton",
        "FBodoni",
        "FInter",
        "FFraunces",
        "FBodoni",
        "FArchi",
        "FFraunces",
        "FAnton",
        "FBodoni",
      ][i];
      return at(
        x,
        i < 4 ? 91 : 110,
        bind(
          "letter" + i,
          torn(-6, -69, w, 149, c) +
            ink(
              w / 2 - 6,
              44,
              str,
              [125, 146, 123, 138, 145, 138, 132, 129, 139][i],
              i === 0 || i === 3 || i === 7 ? pale : k,
              {
                width: w * 0.74,
                weight: i % 2 ? 700 : 890,
                italic: i === 1 || i === 8,
                anchor: "middle",
                face: f,
              },
            ),
        ),
      );
    })
    .join("");
  const stamp = at(
    731,
    298,
    circle(0, 0, 90, acid) +
      circle(0, 0, 80, "none", `stroke="${k}" stroke-width="2.9"`) +
      ink(0, 43, "B", 118, k, { anchor: "middle", weight: 865, face: "FFraunces" }) +
      many(12, (i) => at(0, 0, circle(0, 70, 3.5, k), i * 30)),
    16,
  );
  const receipt = at(
    397,
    589,
    torn(-19, -20, 504, 185, pale) +
      ink(19, 105, "19:40", 144, k, { face: "FMono", tracking: -8, width: 401 }) +
      line(
        "M178 159C-128 149 -69 -18 216 -33S548 76 413 123C246 181 -33 144 -27 60Q-20 -21 263 -27",
        red,
        11,
      ),
  );
  const note = at(
    93,
    688,
    torn(-21, -43, 215, 78, acid) + ink(0, 6, "乗船券", 42, k, { weight: 860, tracking: 11, face: "serif" }),
    -13,
  );
  return (
    dots +
    sheet(paper) +
    bind(
      "scraps",
      torn(-5, 444, 1060, 429, pink) +
        transparent(0.49, rect(0, 432, 1000, 380, url("news"))) +
        at(791, 145, torn(-20, -18, 257, 697, acid), 16) +
        path("M-5 0H405L172 390H0Z", ultra),
    ) +
    sea +
    bind("pillar", column) +
    bind("wing", gull) +
    bind("typecase", letters) +
    bind("mark", stamp) +
    bind(
      "scraps",
      at(332, 348, transparent(0.76, torn(-34, -21, 192, 58, pink)), 42) +
        at(785, 430, line("M0 0L163 50L-32 84L173 138L-96 165", red, 11)),
    ) +
    bind("fare", receipt) +
    note +
    grain(0.28, "multiply")
  );
}

// The grayscale plate stores an environment coordinate. Three lookup
// tables remap it in sRGB. The orbital lines are not part of the material.
export function millennium() {
  const inked = "#251474",
    indigo = "#7548e3",
    sky = "#81f9ff",
    pearl = "#fcffff",
    pink = "#ff9dff";
  const defs = def(
    grad("mist", ["#7857f6", "#c6bcff", "#aadbff", "#b4fffa", "#fbd8ff"], 49) +
      grad("tin", ["#231852", "#8b7cff", pearl, "#9c6de3", "#42268c", pearl], 113) +
      grad("handle", ["#a248de", "#371796", "#554fc1"], 62) +
      glow("pool", [
        [0, "#feedff", 0.93],
        [1, pink, 0],
      ]) +
      soften("chalk", 9) +
      '<filter id="mercury" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feComponentTransfer>' +
      ["R", "G", "B"].map((c) => `<feFunc${c} type="table" data-part="lut${c}"/>`).join("") +
      "</feComponentTransfer></filter>" +
      '<filter id="plum" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .13  0 0 0 0 .05  0 0 0 0 .36  0 0 0 1 0"/></filter>',
  );
  const shine = (x, y, s) =>
    at(
      x,
      y,
      path("M0 -99Q7 -6 85 0Q6 7 0 99Q-4 6 -84 0Q-7 -7 0 -99", pearl) +
        circle(0, 0, 36, url("pool")) +
        star(0, 0, 47, pearl, 8, 0.16),
      7,
      s,
    );
  const globe = (x, y, s) =>
    at(
      x,
      y,
      clip(
        "net",
        circle(0, 0, 203, pearl),
        many(12, (i) => ellipse(0, 0, 202, 17 * (i + 1), "none", `stroke="${pearl}" stroke-width="1.6"`)) +
          many(14, (i) => ellipse(0, 0, 15 * (i + 1), 202, "none", `stroke="${pearl}" stroke-width="1.6"`)),
      ),
      -26,
      s,
    );
  const ring = at(
    502,
    361,
    ellipse(0, 0, 492, 171, "none", `stroke="${pearl}" stroke-width="7"`) +
      ellipse(0, 0, 510, 193, "none", `stroke="${indigo}" stroke-width="2"`) +
      circle(-431, 84, 19, url("tin")) +
      circle(291, -147, 19, url("tin")),
    -18,
  );
  const orbit = path("M-57 539Q142 677 728 461Q1047 342 965 245Q1081 348 744 480Q136 706 -57 539", pearl);
  const player = group(
    "translate(614 712) skewX(-15)",
    rect(-194, -63, 507, 110, url("handle"), 55, `stroke="${pearl}" stroke-width="3"`) +
      many(3, (i) => path(`M${-147 + i * 23} -32l35 25 -35 25Z`, [pink, sky, pearl][i])) +
      ink(-46, 18, "19:40", 69, pearl, { face: "FOrbit", weight: 760, width: 231 }) +
      circle(246, -8, 41, sky) +
      ink(246, 14, "B", 58, inked, { anchor: "middle", weight: 935, face: "FOrbit" }),
  );
  const type = pic("reflect.webp");
  return (
    defs +
    sheet(url("mist")) +
    ellipse(689, 227, 570, 449, url("pool")) +
    transparent(0.52, globe(877, 152, 1.19)) +
    transparent(
      0.55,
      many(18, (i) => line(`M-16 ${512 + i * 19}Q445 ${774 + i * 27} 1037 ${340 + i * 18}`, pearl, 2)),
    ) +
    ring +
    group(
      "translate(95 85) skewX(-18)",
      many(4, (i) => rect(i * 15, 0, 6 + i * 2, 24, pearl, 3)) +
        ink(75, 24, "NIGHT PASS", 31, pearl, { face: "FOrbit", weight: 770, tracking: 3 }),
    ) +
    at(798, 182, star(0, 0, 91, url("tin"), 4, 0.29), 22) +
    transparent(0.56, at(7, 19, blur("chalk", blur("plum", type)))) +
    at(-3, 7, blur("plum", type)) +
    blur("mercury", type) +
    orbit +
    shine(252, 188, 0.76) +
    shine(671, 269, 0.47) +
    shine(837, 499, 0.96) +
    shine(104, 566, 0.32) +
    shine(696, 93, 0.37) +
    group(
      "translate(98 698) skewX(-14)",
      ink(0, 0, "LINE  07", 33, inked, { face: "FOrbit", weight: 850, tracking: 6 }) +
        many(21, (i) => rect(i * 11, 17, 1 + (i % 5), 19, inked)),
    ) +
    player
  );
}
