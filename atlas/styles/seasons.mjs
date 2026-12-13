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
  url,
  def,
  clip,
  grad,
  star,
  transparent,
  grain,
  soften,
  blur,
} from "./drawing.mjs";

// A basic course exercise. The circles in the word and the little row
// of portholes are built from the same stroke and diameter.
export function bauhaus() {
  const paper = "#efe2bc",
    k = "#151918",
    yellow = "#f3be0e",
    red = "#de3e24",
    blue = "#12479f";
  const stroke = (d) => line(d, k, 21);
  const ring = (x, y) => circle(x, y, 42, "none", `stroke="${k}" stroke-width="21"`);
  const word =
    stroke("M22 0V-106Q22 -146 74 -146M-5 -84H68") +
    ring(133, -42) +
    stroke("M175 -92V10M221 -149V10M221 -40A41 41 0 0 1 303 -40V10M351 -92V10M351 -35Q351 -90 404 -85") +
    circle(109, -126, 13, k) +
    circle(158, -126, 13, k) +
    stroke("M489 -14A42 42 0 1 1 499 -42H416");
  const window = rect(359, 329, 354, 100, k) + many(5, (i) => circle(397 + i * 69, 379, 21, paper));
  const deck = path("M291 429H910L781 594H427Z", blue);
  const plant =
    bind("wheel", circle(706, 252, 156, red)) +
    bind("stem", rect(534, 97, 17, 237, k) + rect(365, 175, 75, 154, blue)) +
    bind("flag", path("M551 97L711 149L551 194Z", k)) +
    bind("wedge", path("M285 329L533 114V329Z", yellow)) +
    bind("cabin", window) +
    bind("keel", deck);
  const axis =
    line(
      "M245 97H975M245 329H975M245 429H975M245 594H975M291 55V624M534 55V625M711 55V628M910 55V627",
      k,
      1.4,
    ) +
    circle(706, 252, 156, "none", `stroke="${k}" stroke-width="1.6" stroke-dasharray="7 5"`) +
    many(5, (i) => line(`M${396 + i * 69} 297V411`, k, 1.6)) +
    line("M248 379H958M248 252H962", k, 1.4);
  return (
    sheet(paper) +
    at(208, 597, word, -90, 1.018) +
    plant +
    rect(47, 649, 170, 108, red) +
    ink(130, 736, "B", 92, paper, { weight: 720, anchor: "middle" }) +
    line("M253 661H464M253 704H464M253 747H464", k, 15) +
    ink(972, 752, "19:40", 147, k, { face: "FArchi", weight: 790, width: 459, anchor: "end", tracking: -5 }) +
    bind("guide", transparent(0.73, axis)) +
    grain(0.17, "multiply")
  );
}

export function vapor() {
  const violet = "#392463",
    w = "#fff9da",
    pink = "#ffc2ed",
    lilac = "#b28bfd",
    mint = "#8cffff",
    blue = "#6657bb";
  const defs = def(
    grad("sky", ["#7b54d5", "#d98ae7", "#ffa7d7", "#ffcfbf", "#ffd6c2"]) +
      grad("horizon", [mint, "#9fcfff", "#7c6ade", "#563584"]) +
      grad("marble", [mint, "#d8faff", "#ffcaef", "#bc88e6", blue], 0) +
      grad("steps", ["#ffe7fc", "#de96db", "#a668b1", blue]) +
      grad("dawn", [w, "#ffc480", "#ff70af"]) +
      soften("pinklight", 14) +
      '<filter id="tape" color-interpolation-filters="sRGB" x="-4%" width="108%" y="-1%" height="102%">' +
      '<feColorMatrix in="SourceGraphic" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>' +
      '<feOffset data-part="redHead" result="signalR"/>' +
      '<feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/>' +
      '<feOffset data-part="blueHead"/><feBlend in2="signalR" mode="screen"/></filter>',
  );
  const disc = clip(
    "sun",
    many(14, (i) => rect(264, 75 + 27 * i, 489, 28 - i * 1.5, w)),
    circle(500, 279, 192, url("dawn")),
  );
  const d = dice(38);
  const clouds = transparent(
    0.6,
    many(28, () => ellipse(1000 * d(), 245 + d() * 166, 20 + 131 * d(), 1 + 5 * d(), pink)),
  );
  const sea =
    rect(0, 432, 1000, 383, url("horizon")) +
    transparent(
      0.6,
      many(108, () => {
        const x = d() * 1000;
        return rect(x, 433 + 189 * d(), 4 + 93 * d(), d() * 4, Math.abs(x - 475) < 78 ? w : mint);
      }),
    );
  const bank = path(
    "M0 321H88L158 383L257 365L302 381L325 374L391 406L444 421L487 432H0ZM1000 331L792 352L722 394L672 387L552 432H1000Z",
    lilac,
  );
  function column(x, y, s) {
    return at(
      x,
      y,
      rect(-74, -663, 148, 642, url("marble")) +
        many(7, (i) => rect(-62 + i * 18, -658, 14, 587, url("marble"), 8)) +
        rect(-84, -666, 168, 32, url("steps"), 8) +
        rect(-99, -693, 198, 35, url("steps"), 11) +
        rect(-132, -755, 264, 41, url("steps")) +
        rect(-123, -714, 246, 31, url("marble")) +
        sym(
          group(
            "",
            circle(-83, -678, 44, url("steps")) +
              circle(-83, -678, 34, blue) +
              circle(-83, -678, 29, pink) +
              line("M-57 -676a26 24 0 1 1-26 -24a18 18 0 1 1-18 18a10 10 0 1 1 13 9", blue, 6),
          ),
          0,
        ) +
        rect(-83, -74, 166, 17, url("steps"), 7) +
        rect(-97, -57, 194, 26, url("marble"), 14) +
        rect(-112, -31, 224, 34, url("steps")),
      0,
      s,
    );
  }
  const palm = at(
    806,
    469,
    path("M-18 0Q3 -171 -55 -275Q16 -164 4 0Z", violet) +
      at(
        -51,
        -271,
        many(10, (i) =>
          group(
            `rotate(${i * 26 - 112}) scale(${0.84 + d() * 0.47})`,
            path(
              "M0 0Q35 -114 184 -51Q154 -52 134 -44L142 -53L122 -42L126 -55L104 -43L109 -59L88 -43L76 -42L90 -56L68 -40L76 -53L53 -33L57 -47L41 -28L45 -40Z",
              violet,
            ),
          ),
        ),
      ),
    4,
    0.83,
  );
  const promenade = many(10, (i) => {
    const z = (n) => 468 + 20 * (1.354 ** n - 1);
    const x = (j, i) => 500 + j * 16 * 1.354 ** i;
    return many(17, (j) => {
      j -= 8;
      return path(
        `M${x(j, i)} ${z(i)}L${x(j + 1, i)} ${z(i)}L${x(j + 1, i + 1)} ${z(i + 1)}L${x(j, i + 1)} ${z(i + 1)}Z`,
        (i + j) % 2 ? pink : blue,
        `stroke="${lilac}" stroke-width="1"`,
      );
    });
  });
  const tile = clip(
    "terrace",
    path("M0 468H288L-87 900H-300ZM717 468H1000V900H1100ZM-50 601H1050V830H-50Z", w),
    sheet(blue) + promenade,
  );
  const arches = column(250, 512, 0.53) + column(30, 667, 1.12);
  const label = ink(501, 569, "最 終 フ ェ リ ー", 33, violet, {
    face: "sans-serif",
    weight: 660,
    tracking: 7,
    anchor: "middle",
    width: 392,
  });
  const time = ink(500, 358, "19:40", 127, violet, {
    face: "FMono",
    tracking: -9,
    width: 372,
    anchor: "middle",
  });
  const osd =
    rect(57, 50, 187, 58, violet) +
    ink(74, 92, "PLAY", 39, mint, { face: "FMono", tracking: 2 }) +
    path("M202 64L228 80L202 96Z", mint) +
    rect(694, 50, 248, 58, violet) +
    ink(719, 92, "GATE B", 39, w, { face: "FMono", tracking: 7 });
  const scene =
    sheet(url("sky")) +
    transparent(0.62, blur("pinklight", circle(500, 279, 201, pink))) +
    many(29, () => star(80 + 850 * d(), 238 * d(), 3 + 8 * d(), w)) +
    clouds +
    disc +
    bank +
    sea +
    tile +
    column(763, 503, 0.27) +
    palm +
    arches +
    column(963, 677, 1.2) +
    time;
  return (
    defs +
    sheet(violet) +
    blur("tape", scene) +
    label +
    osd +
    bind(
      "signal",
      transparent(
        0.17,
        many(158, (i) => rect(0, i * 5, 1000, 1.85, violet)),
      ) + transparent(0.31, line("M0 680H690M750 682H1000M0 691H118M521 690H858M557 694H990", mint, 2)),
    ) +
    grain(0.13)
  );
}

// A marine broadside. Carve the scales, fans, leaves and rosettes once as
// printing blocks. Each additional pass fills a smaller area of the sheet.
export function maximal() {
  const plum = "#2a123d",
    deep = "#160e37",
    pink = "#fa699b",
    red = "#db353c",
    gold = "#f8ba43",
    vanilla = "#ffebad",
    peach = "#fb8052",
    blue = "#4840b9",
    aqua = "#63deb0",
    teal = "#008a89";
  const use = (id, x, y, angle = 0, s = 1) => at(x, y, `<use href="#${id}"/>`, angle, s);
  const fin =
    path("M0 0Q-32 -68 -108 -71Q-76 -45 -89 0Q-76 45 -108 71Q-32 68 0 0", red) +
    many(9, (i) => line(`M0 0Q-47 ${-34 + 8.5 * i} -93 ${-59 + 14.75 * i}`, gold, 3));
  const scale =
    path("M-12 -13A13 13 0 0 1 -12 13Q-35 8 -12 -13", pink, `stroke="${plum}" stroke-width="2.5"`) +
    circle(-10, 0, 5, gold);
  const fish =
    at(-82, 0, fin) +
    path("M-76 -23Q-33 -129 60 -95Q11 -78 31 -50M-73 24Q-51 94 51 89Q27 83 12 39", aqua) +
    many(9, (i) => line(`M${-67 + 10 * i} -39l${i * 3} ${-18 - 4 * i}`, teal, 2.8)) +
    path("M-109 0Q13 -150 154 -7L131 8L148 18Q14 139 -109 0", gold, `stroke="${deep}" stroke-width="6"`) +
    many(7, (i) =>
      many([1, 2, 3, 4, 5, 4, 3][i], (j) =>
        at(-73 + i * 21, -[0, 13, 26, 39, 52, 39, 26][i] + j * 26, scale),
      ),
    ) +
    path("M80 -55Q37 -9 76 55Q112 52 151 18L131 8L154 -7Q118 -40 80 -55", peach) +
    line("M73 -50Q40 -9 67 48", plum, 5) +
    circle(103, -13, 22, vanilla) +
    circle(104, -13, 14, plum) +
    circle(108, -19, 4, vanilla) +
    line("M147 4L122 12M100 23l11 6M87 29l9 7", red, 3.5) +
    path("M31 11Q-6 -4 -52 42Q-4 89 31 11Z", aqua, `stroke="${plum}" stroke-width="3"`) +
    line("M-42 42L18 15L-30 55M-12 54L22 19", teal, 3);
  const petal =
    path(
      "M0 0C-15 -6 -36 -43 -16 -67Q0 -90 16 -67C36 -43 15 -6 0 0Z",
      pink,
      `stroke="${plum}" stroke-width="4"`,
    ) + path("M0 0L-9 -53L-1 -42L6 -62L10 -40Z", red);
  const flower =
    many(9, (i) => at(0, 0, petal, 40 * i)) +
    circle(0, 0, 33, gold) +
    circle(0, 0, 18, plum) +
    many(8, (i) => at(0, 0, circle(0, -24, 3.6, red), i * 45)) +
    star(0, 0, 16, vanilla, 7, 0.42);
  const leaf =
    path("M-8 -5C-70 -58 31 -117 0 -154C82 -86 20 -42 0 0Z", teal, `stroke="${deep}" stroke-width="4"`) +
    path("M0 -2Q-11 -42 22 -88Q36 -96 0 -154C76 -83 15 -53 0 -2Z", aqua) +
    line("M-2 -6Q24 -114 9 -127M11 -78L30 -104M5 -64L-5 -95M1 -43L16 -67M11 -105L0 -127", deep, 3);
  const shell =
    many(9, (i) =>
      at(
        0,
        0,
        path(
          "M0 0L-19 -89Q-16 -128 0 -117Q18 -122 19 -89L4 0",
          i % 2 ? peach : gold,
          `stroke="${plum}" stroke-width="3.5"`,
        ) + line("M0 -16L0 -107", vanilla, 3),
        i * 15 - 60,
        1 - Math.abs(i - 4) * 0.049,
      ),
    ) +
    path("M-53 2L0 -21L49 4Z", gold) +
    circle(0, 0, 12, vanilla);
  const defs = def(
    `<g id="koi">${fish}</g><g id="anemone">${flower}</g><g id="fans">${shell}</g><g id="kelp">${leaf}</g>`,
  );
  const ornaments = sym(
    path(
      "M-42 224C180 1 216 253 367 7C418 179 546 124 410 246C341 310 204 301 300 583C151 404 65 521 4 409",
      blue,
    ) +
      path("M0 704Q61 488 220 671Q355 809 465 598L535 826H-27Z", red) +
      line(
        "M-32 565Q139 409 181 605Q258 701 328 625Q394 538 264 457M25 134Q308 238 276 -20M103 523C-31 566 6 728 128 713",
        gold,
        7,
      ) +
      many(9, (i) => use("kelp", 28 + i * 50, 190 + 22 * Math.sin(i), 31 - i * 8, 0.83)) +
      many(9, (i) => use("kelp", 47 + i * 57, 804, -28 + i * 8, 1.4)) +
      use("fans", 78, 399, -30, 0.93) +
      use("fans", 355, 613, 39, 0.83),
  );
  const flowers = sym(
    use("anemone", 74, 65, -12, 1.18) +
      use("anemone", 347, 169, 16, 0.94) +
      use("anemone", 69, 733, 0, 1.42) +
      use("anemone", 304, 692, 3, 0.75) +
      use("anemone", 86, 517, 14, 0.52) +
      use("anemone", 404, 645, 19, 0.68),
  );
  const shoal = sym(
    use("koi", 162, 325, -67, 1.19) + use("koi", 192, 594, -8, 0.73) + use("koi", 341, 66, 173, 0.67),
  );
  const jewel = path(
    "M500 186C582 287 785 197 751 327Q704 398 804 455Q674 479 706 549Q552 527 500 618Q438 528 294 549Q325 462 196 455Q296 398 249 327C213 197 418 287 500 186Z",
    plum,
    `stroke="${gold}" stroke-width="7"`,
  );
  const dots = sym(
    many(41, (i) => at(500, 416, circle(0, -331, 4 + (i % 3), gold), -180 + i * 4.5)) +
      many(8, (i) => use("kelp", 411, 455, 45 * i, 0.64)) +
      many(6, (i) => star(30 + i * 71, 407 + 49 * Math.sin(i * 4.3), 12 + (i % 2) * 13, vanilla, 6, 0.27)),
  );
  const name = (dy, c) =>
    ink(500, 403 + dy, "Siren", 141, c, {
      face: "FFraunces",
      weight: 790,
      width: 420,
      tracking: -9,
      anchor: "middle",
    });
  return (
    defs +
    sheet(deep) +
    bind("arabesque", ornaments) +
    bind("floret", flowers) +
    bind("filigree", dots) +
    shoal +
    bind("reserve", jewel) +
    use("fans", 500, 212, 0, 1.35) +
    use("anemone", 500, 694, 4, 1) +
    sym(star(428, 247, 18, gold, 4, 0.25) + circle(463, 248, 5, pink)) +
    name(7, red) +
    name(0, vanilla) +
    ink(500, 508, "19:40   ·   B", 66, gold, {
      face: "FFraunces",
      anchor: "middle",
      weight: 730,
      width: 303,
    }) +
    sym(line("M316 433H443", pink, 3) + circle(455, 433, 4, pink)) +
    star(500, 434, 17, pink, 4, 0.4) +
    grain(0.23)
  );
}

// A quiet horizon. The sail and its reflection stay immobile while both
// margins move. The negative space itself is the instrument.
export function minimal() {
  const black = "#15211d",
    blue = "#1556d6",
    paper = "#fcfbf6",
    grey = "#56645f";
  const horizon = line("M0 422H401M591 422H1000", grey, 1.9);
  const sail =
    path("M506 218V403H430Q479 351 506 218", blue) +
    path("M514 310Q537 370 565 403H514Z", black) +
    path("M418 412H571Q557 427 530 427H457Q438 427 418 412Z", black) +
    at(
      500,
      439,
      transparent(
        0.73,
        many(13, (i) => {
          const dx = 6 * Math.sin(i * 2),
            h = 5 + 2 * Math.sin(i * 4);
          return transparent((13 - i) / 15, path(`M${dx - 65 + 5 * i} ${11 * i}h${72 - i * 5}v${h}Z`, blue));
        }),
      ),
    ) +
    path("M518 440H562L522 495Z", black, 'opacity=".18"');
  const caption = ink(497, 94, "Last ferry", 29, black, { anchor: "middle", tracking: 2, weight: 410 });
  return (
    sheet(paper) +
    bind("sea", horizon) +
    sail +
    bind("small", caption) +
    bind(
      "time",
      ink(331, 405, "19:40", 55, black, { anchor: "end", weight: 420, tracking: -2, width: 136 }),
    ) +
    bind("letter", ink(669, 405, "B", 55, black, { weight: 420 })) +
    bind("small", circle(499, 713, 7, blue))
  );
}
