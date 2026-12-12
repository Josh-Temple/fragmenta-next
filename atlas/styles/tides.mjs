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

// Develop the stem once per input in effects.mjs. Each pair of leaves sits
// on a local tangent. Reuse the whole sprig across the other side of the bay.
export function organic() {
  const night = "#0b3831",
    darkest = "#082e2a",
    ivory = "#f6f4ca",
    melon = "#ff985c",
    gold = "#ffc467";
  const leafColor = ["#48af85", "#93d277", "#68c482", "#b6db70", "#dfde74"];
  const leaf =
    path(
      "M0 0C24 -32 2 -92 68 -119C124 -141 168 -152 183 -194C194 -100 160 -67 103 -54C47 -42 34 -5 0 0Z",
      "currentColor",
    ) +
    path(
      "M0 0C63 -31 18 -84 96 -103Q163 -125 183 -194C194 -100 160 -67 103 -54Q47 -42 0 0Z",
      darkest,
      'opacity=".13"',
    ) +
    path("M2 -2C59 -45 21 -83 99 -103Q152 -121 172 -164Q146 -115 101 -100C29 -82 61 -42 2 -2", night) +
    line(
      "M56 -84q9 -16 24 -23M78 -95q18 -22 35 -29M104 -103l21 -20M45 -59q20 -17 55 -17M56 -81q33 -8 67 -9",
      night,
      1.35,
    );
  const pod =
    path("M0 0Q28 -103 126 -131Q178 -140 194 -209C243 -34 39 -69 0 0", melon) +
    line("M0 0Q54 -84 156 -122M73 -84L116 -91M93 -95L131 -103M122 -107L155 -114", night, 2) +
    many(9, (i) => circle(144 + 25 * Math.cos(i * 1.21), -119 - 4 * i, 3 + (i % 3), gold));
  const sprig =
    '<path fill="none" stroke="#bbd775" stroke-width="7" stroke-linecap="round" data-part="stalk"/>' +
    bind(
      "foliage",
      many(18, (i) => {
        const s = (0.75 - (0.48 * i) / 17 + 0.15 * Math.sin(i * 0.31)).toFixed(3);
        return bind(
          "leaf" + i,
          group(
            `rotate(${15 + (i % 3) * 6}) scale(${s})`,
            i % 6 === 3 ? pod : leaf,
            `color="${leafColor[(i + 1) % 5]}"`,
          ) +
            group(
              `scale(-1 1) translate(0 -22) rotate(${(i % 4) * 8 + 4}) scale(${s * 0.93})`,
              i % 7 === 6 ? pod : leaf,
              `color="${leafColor[i % 4]}"`,
            ),
        );
      }),
    ) +
    bind("tip", circle(0, 0, 15, melon) + circle(-4, -6, 4, gold));
  const buds = (x, y, s) =>
    at(
      x,
      y,
      line(
        "M0 0Q-4 -153 69 -205M18 -126L85 -148M5 -82Q-54 -111 -54 -184M38 -169Q15 -209 22 -219",
        leafColor[3],
        4,
      ) +
        ellipse(72, -211, 10, 17, melon, 'transform="rotate(54 72 -211)"') +
        ellipse(-54, -181, 9, 23, gold) +
        circle(22, -218, 12, melon) +
        circle(85, -148, 16, gold),
      0,
      s,
    );
  const pools =
    path("M540 0C411 234 696 228 632 147C610 115 684 105 671 0", "#105443") +
    path("M579 0C529 123 626 133 620 89Q607 37 639 0Z", "#2b8064") +
    path("M754 -10C589 135 806 152 803 257C817 93 956 61 1014 187V-20Z", "#22624e") +
    path("M96 -20C148 119 -40 182 0 432H-30V-30Z", "#346e56") +
    buds(714, 240, 0.84) +
    buds(955, 292, 1.18);
  const seed = many(22, (i) =>
    at(490, 756, ellipse(58 + 3 * i, 0, 8, 3, i % 2 ? gold : leafColor[2]), i * 139.1, 0.67),
  );
  return (
    sheet(night) +
    def('<g id="green">' + sprig + "</g>") +
    pools +
    group("rotate(180 500 400)", pools) +
    seed +
    group("rotate(180 500 400)", seed) +
    '<use href="#green"/><use href="#green" transform="rotate(180 500 400)"/>' +
    ink(500, 414, "Tide", 173, ivory, {
      anchor: "middle",
      face: "FFraunces",
      weight: 590,
      tracking: -10,
      width: 355,
    }) +
    ink(500, 491, "19:40  ·  B", 54, ivory, {
      anchor: "middle",
      face: "FFraunces",
      weight: 450,
      width: 229,
    }) +
    grain(0.19)
  );
}

export function brutal() {
  const w = "#fcfaf3",
    k = "#09090a";
  const txt = (x, y, s, a = {}) => ink(x, y, s, 30, w, { face: "FMono", ...a });
  const headline = (x, y, s, size, width) =>
    ink(x, y, s, size, w, { face: "FArchi", width, more: 'data-part="weight"', tracking: -7 });
  const linework = path(
    "M0 62H1000V69H0ZM0 366H1000V379H0ZM0 430H1000V437H0ZM0 729H1000V737H0ZM0 750H1000V753H0ZM752 431H762V737H752ZM619 365H624V432H619ZM796 365H802V437H796Z",
    w,
  );
  const bars = many(27, (i) => rect(784 + i * 7.6, 766, 4 + (i % 3), 22, w));
  return (
    sheet(k) +
    bind("lines", linework) +
    txt(18, 42, "[00] SERVICE_INDEX") +
    txt(514, 42, "F / 07") +
    txt(980, 42, "[ OUTBOUND ]", { anchor: "end" }) +
    headline(9, 331, "LAST FERRY", 337, 958) +
    txt(16, 416, "DEPARTURE__HH:MM") +
    txt(644, 416, "PIER ->") +
    txt(825, 416, "#0001_B") +
    headline(7, 695, "19:40", 317, 709) +
    headline(776, 695, "B", 317, 190) +
    txt(16, 790, "DIRECTION / NORTH   +   END OF SERVICE", { size: 24, width: 700 }) +
    bars
  );
}

// A future imagined through the ink of a mid-century travel advertisement.
export function retro() {
  const blue = "#103049",
    navy = "#092536",
    cream = "#ffeeca",
    gold = "#ffb952",
    red = "#f34f29",
    lime = "#9de4c1",
    teal = "#1c918c";
  const rand = dice(122);
  const sky = def(
    grad("distance", ["#0e555e", "#27a197", "#b6e9c1", cream]) +
      grad("sea", [teal, "#217876", blue]) +
      grad("aluminium", [cream, cream, "#90c2af", "#669c99"]) +
      grad("planet", ["#ff8855", red, "#e33d27"]),
  );
  const saturn = at(
    781,
    221,
    ellipse(0, 1, 296, 39, "none", `stroke="${cream}" stroke-width="7"`) +
      circle(0, 0, 156, url("planet")) +
      path("M-295 0C-295 48 295 36 295 0C295 54 -295 67 -295 0", cream) +
      line("M-296 8C-277 88 274 52 296 8", gold, 2),
    -21,
  );
  const orbital = bind("coral", saturn + circle(573, 122, 20, gold) + circle(949, 51, 9, cream));
  const marks = at(
    61,
    55,
    group(
      "skewX(-15)",
      ink(31, 123, "Aero", 169, cream, { face: "FFraunces", weight: 830, tracking: -8, width: 373 }) +
        ink(55, 187, "FERRY", 59, cream, { weight: 840, tracking: 24, width: 339 }),
    ) +
      line("M371 13L489 3M378 21L470 14", gold, 4) +
      star(430, 8, 22, gold, 4, 0.21),
    -6,
  );
  const city = many(69, (i) => {
    const x = i * 15,
      h = rand() * 56,
      w = 7 + rand() * 23;
    return (
      rect(x, 521 - h, w, h + 3, rand() < 0.48 ? "#348984" : "#54ada1") + rect(x, 521 - h, w * 0.25, h, cream)
    );
  });
  function spire(x, y, s) {
    return at(
      x,
      y,
      path("M-54 29L-9 -111L-1 -276L8 -123L37 29Z", cream) +
        path("M1 -258L4 -113L23 25H1Z", teal) +
        ellipse(0, -136, 62, 14, blue) +
        ellipse(0, -140, 62, 8, cream) +
        ellipse(0, -140, 39, 5, red) +
        path("M-33 -137Q-22 -180 21 -164L32 -141Z", cream) +
        path("M1 -167Q21 -167 32 -141L2 -142Z", teal) +
        line("M-48 -133L-5 -76L52 -133M-29 -129L27 -128L-5 -76Z", blue, 1.7) +
        circle(0, -264, 3.7, red),
      0,
      s,
    );
  }
  const skyline =
    city + spire(823, 515, 0.62) + spire(921, 499, 1.18) + spire(77, 504, 0.87) + spire(14, 499, 0.63);
  const sea =
    rect(0, 518, 1000, 305, url("sea")) +
    transparent(
      0.67,
      many(103, (i) => {
        const x = rand() * 1000,
          y = 518 + rand() * 157;
        return path(`M${x} ${y}l${rand() * 154} -3l-78 5Z`, i % 4 === 0 ? cream : lime);
      }),
    );
  const arc = (d) => `M-40 ${d}Q${200 + d * 0.14} ${d - 15} 529 ${d - 263}`;
  const trails = bind(
    "flight",
    line("M-100 413Q132 384 522 171", cream, 5) +
      line("M-85 400Q167 353 515 169", cream, 2) +
      line(arc(434), cream, 2),
  );
  const spark = at(
    526,
    170,
    path("M-53 17L21 -16L-1 -10L-11 7Z", cream) + path("M-13 1l-14 -7 26 -1Z", blue),
    -5,
  );
  const portholes = many(14, (i) => rect(229 + i * 22, -25 + (i > 10 ? (i - 10) * 1.4 : 0), 14, 17, blue, 5));
  const fins =
    path("M230 66L338 157H416L326 62ZM554 63L625 157H694L641 62Z", blue) +
    path("M303 76L345 134H356L319 62ZM572 73L631 136H646L603 56Z", teal) +
    path("M266 149L474 144Q423 174 355 171ZM524 149L775 134Q706 177 639 164Z", cream) +
    path("M266 149L402 158L474 144Q415 180 355 167ZM524 149L680 150L775 134Q686 186 631 163Z", red);
  const hull =
    path("M24 -9Q191 -7 319 -56C508 -121 700 -84 808 -27Q702 59 533 82Q238 110 24 -9Z", blue) +
    path("M24 -9Q191 -7 319 -56C508 -121 700 -84 808 -27Q547 99 24 -9Z", url("aluminium")) +
    path("M75 -1L-4 -142Q61 -132 179 -24Z", cream) +
    bind(
      "coral",
      path("M31 -99L-4 -142Q50 -135 105 -90Z", red) +
        path("M24 -9Q446 64 808 -27Q550 84 165 32Z", red) +
        ellipse(82, -73, 12, 12, gold),
    ) +
    path("M218 -29Q332 -69 477 -74L452 -52L230 -37Z", teal) +
    path("M521 -76Q640 -88 754 -38L550 -40Z", blue) +
    path("M573 -77L596 -77L631 -40L609 -40ZM661 -65L670 -64L703 -39L690 -39Z", lime) +
    line("M638 -65L660 -40M622 -65L643 -40", cream, 5) +
    path("M336 -55C370 -125 452 -146 522 -83L501 -72L460 -73L369 -66Z", blue) +
    path("M344 -66C372 -117 438 -137 506 -90L450 -85L439 -102Q385 -101 341 -70", cream) +
    line("M427 -115V-166M527 -60L570 -115", blue, 3) +
    circle(427, -166, 6, red) +
    portholes +
    line("M609 39Q704 14 774 -4", cream, 3);
  const wake =
    path("M-144 665Q105 637 332 528L264 566L390 537Q203 637 421 581L386 604L774 535Q411 653 99 716Z", cream) +
    path("M-141 692Q184 641 436 583Q282 626 344 623L577 590L126 715Z", teal);
  return (
    sky +
    sheet(url("distance")) +
    orbital +
    trails +
    spark +
    many(14, () => star(470 + rand() * 504, 26 + rand() * 244, rand() * 9 + 3, cream)) +
    marks +
    skyline +
    sea +
    bind(
      "wake",
      wake + many(51, () => ellipse(rand() * 346, 491 + rand() * 117, rand() * 6, rand() * 3, cream)),
    ) +
    at(97, 461, fins + hull, -5, 0.93) +
    path("M-20 669Q678 705 1023 558V830H-20Z", navy) +
    line("M0 660Q678 696 1023 550", gold, 4) +
    ink(41, 738, "EXPRESS   /   FINAL RUN", 29, cream, { tracking: 4, weight: 790, width: 412 }) +
    group(
      "translate(523 752) skewX(-11)",
      ink(0, 0, "19:40", 102, cream, { weight: 805, width: 292 }) +
        bind("coral", circle(387, -40, 57, red)) +
        ink(387, -14, "B", 75, cream, { anchor: "middle", weight: 800 }),
    ) +
    grain(0.24, "multiply")
  );
}

// Paired white and blue-grey shadows, repeated on opposite sides of
// cutouts. The actual controls are always outside this simulated device.
export function neumorphism() {
  const base = "#e0e8f1",
    bright = "#ffffff",
    shade = "#93a2b9",
    dark = "#475770",
    dim = "#6d8098",
    accent = "#4278db";
  const defs = def(
    soften("wide", 18) +
      soften("narrow", 6) +
      grad("lip", ["#f9ffff", "#bacadc"], 45) +
      grad("inset", ["#c0d0e2", "#fdffff"], 45) +
      grad("hand", ["#5f8ff3", "#3561ce"], 50),
  );
  const pair = (shape, small = false) => {
    const f = small ? "narrow" : "wide";
    return bind(
      "relief",
      bind(small ? "tipLight" : "sunlight", blur(f, shape(bright))) +
        bind(small ? "tipDark" : "overcast", transparent(0.85, blur(f, shape(shade)))),
    );
  };
  const disc = (cx, cy, r) => (c) => circle(cx, cy, r, c);
  const bar = (x, y, w, h, r) => (c) => rect(x, y, w, h, c, r);
  const solid = (shape, small = false) => pair(shape, small) + shape(base);
  const recess = (name, shape, small = false) =>
    clip(
      name,
      shape(base),
      shape(base) +
        bind(
          "relief",
          bind(
            small ? "tipLight" : "sunlight",
            blur(small ? "narrow" : "wide", group("", sheet(bright), 'mask="url(#' + name + '-ring)"')),
          ) +
            bind(
              small ? "tipDark" : "overcast",
              blur(small ? "narrow" : "wide", group("", sheet(shade), 'mask="url(#' + name + '-ring)"')),
            ),
        ),
    ) + def(`<mask id="${name}-ring">${sheet(bright) + shape("#000")}</mask>`);
  const ring =
    circle(342, 401, 258, base) +
    bind("relief", line("M342 146a255 255 0 1 0 .1 0", url("lip"), 5)) +
    recess("bezel", disc(342, 401, 232)) +
    solid(disc(342, 401, 197), true) +
    many(60, (i) =>
      group(
        `rotate(${i * 6} 342 401)`,
        i % 5 ? circle(342, 229, 2.6, "#a2b2c3") : rect(338, 224, 8, 18, i === 0 ? accent : dim, 4),
      ),
    ) +
    many(4, (i) =>
      ink(
        342 + Math.sin((i * Math.PI) / 2) * 137,
        411 - Math.cos((i * Math.PI) / 2) * 137,
        ["12", "3", "6", "9"][i],
        30,
        dark,
        { weight: 740, anchor: "middle", face: "FNuni" },
      ),
    );
  const hands =
    group("rotate(230 342 401)", rect(330, 301, 24, 113, dark, 12)) +
    group("rotate(240 342 401)", rect(334, 249, 16, 169, url("hand"), 8)) +
    group("rotate(32 342 401)", rect(340, 250, 4, 190, dim, 2)) +
    solid(disc(342, 401, 23), true) +
    circle(342, 401, 10, accent);
  const indicator = bar(658, 180, 247, 99, 48);
  return (
    defs +
    sheet(base) +
    pair(disc(342, 401, 259)) +
    ring +
    hands +
    at(
      342,
      337,
      path("M-34 0L-30 -17H30L34 0L0 12Z", dim) + path("M-24 -19V-29H24V-19ZM-8 -35V-42H8V-35Z", dim),
      0,
      0.66,
    ) +
    solid(indicator, true) +
    circle(704, 229, 11, accent) +
    ink(740, 240, "Last ferry", 32, dark, { face: "FNuni", weight: 775 }) +
    ink(780, 398, "19:40", 78, dark, {
      anchor: "middle",
      face: "FNuni",
      weight: 755,
      tracking: -3,
      width: 225,
    }) +
    ink(780, 467, "P I E R", 24, dim, { weight: 710, anchor: "middle" }) +
    recess("slot", bar(699, 500, 162, 120, 59), true) +
    ink(780, 584, "B", 68, accent, { anchor: "middle", face: "FNuni", weight: 875 })
  );
}
