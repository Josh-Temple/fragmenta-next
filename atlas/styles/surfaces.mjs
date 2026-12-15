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
  pic,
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

// A low viewpoint on a ship. The red plate holds the sending direction;
// the black plate holds the type. Only the departure block stays level.
export function constructivism() {
  const paper = "#e8d6aa",
    k = "#151815",
    red = "#d33921",
    stipple = url("screen");
  const screen = def(
    `<pattern id="screen" width="8" height="8" patternTransform="rotate(30)" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.8" fill="${k}"/></pattern>`,
  );
  const hard = (x, y, s, size, c, w) => ink(x, y, s, size, c, { face: "FAnton", weight: 400, width: w });
  const stack = (x, y, a, s) =>
    at(
      x,
      y,
      path("M-81 0L-160 526H125L81 0Z", k) +
        path("M-61 17L-105 467H26L40 30Z", paper) +
        path("M7 14L-25 513H74L52 12Z", stipple) +
        ellipse(0, 0, 81, 35, k) +
        ellipse(0, -1, 74, 29, paper) +
        ellipse(0, 6, 70, 23, k) +
        path("M-85 34A91 37 0 0 0 84 34L89 97A95 41 0 0 1 -95 97Z", k) +
        bind("red", path("M-92 108A96 43 0 0 0 89 108L96 183A104 47 0 0 1 -107 183Z", red)) +
        many(6, (i) => line(`M${46 + 4 * i} 27v200`, k, 2)) +
        many(17, (i) => line(`M${-66 - i * 2.4} ${39 + i * 23}h26`, k, 4)) +
        line("M-45 40L-78 411M-68 34L-108 405", k, 4),
      a,
      s,
    );
  const base =
    path("M-81 308L500 280L796 1000H-81Z", k) +
    path("M-20 352L489 318L703 650H-20Z", paper) +
    path("M-100 391L485 350L616 635H-22Z", stipple) +
    many(9, (i) => circle(-25 + 66 * i, 413 - 4 * i, 17, k)) +
    many(11, (i) => line(`M${-13 + i * 51} 310v-64`, k, 6)) +
    line("M0 259L500 222M0 275L500 238", k, 4);
  const rigging =
    line(
      "M-50 32L496 231M-41 48L490 240M233 153L402 320M490 233L25 -10M-13 276L433 -58M-7 292L445 -52",
      k,
      3,
    ) + line("M374 -20L490 310", k, 11);
  const beam =
    bind(
      "red",
      path("M-380 536L1370 383V805H-380Z", red) +
        rect(-400, 277, 1800, 29, red) +
        rect(-250, 317, 1700, 10, red),
    ) +
    rect(-360, 347, 1690, 205, k) +
    hard(88, 509, "LAST FERRY", 169, paper, 688) +
    path("M807 422H873V386L966 451L873 521V477H807Z", paper) +
    many(4, (i) => rect(66 - i * 21, 361, 11, 177, red)) +
    ink(99, 606, "P O R T      /      E X P R E S S     0 7", 34, k, { weight: 940, width: 408 });
  return (
    screen +
    sheet(paper) +
    bind(
      "red",
      circle(305, 241, 249, red) + path("M482 253L894 -63H779Z", red) + path("M488 261L1074 82V-60Z", red),
    ) +
    rigging +
    stack(114, 115, -13, 0.94) +
    stack(325, 198, -17, 0.6) +
    base +
    bind("angle", beam) +
    rect(606, 574, 407, 226, paper) +
    rect(606, 574, 401, 12, k) +
    hard(628, 746, "19:40", 133, k, 240) +
    rect(886, 586, 114, 221, k) +
    hard(903, 747, "B", 135, paper, 82) +
    grain(0.26, "multiply")
  );
}

// A transparent ticket. Only the part of the background inside the die-cut
// is blurred. Highlight, border and foreground type are separate surfaces.
export function glass() {
  const ice = "#faffff",
    night = "#11183c";
  const cut =
    "M211 156H789Q841 156 841 208V459a34 34 0 0 0 0 68V592Q841 644 789 644H211Q159 644 159 592V527a34 34 0 0 0 0 -68V208Q159 156 211 156Z";
  const defs = def(
    grad(
      "light",
      [
        [0, ice, 0.38],
        [0.36, "#d0edff", 0.08],
        [0.78, "#7087d5", 0.18],
        [1, ice, 0.33],
      ],
      45,
    ) +
      grad(
        "rim",
        [
          [0, ice, 0.98],
          [0.45, ice, 0.24],
          [0.8, "#b0caff", 0.43],
          [1, ice, 0.9],
        ],
        59,
      ) +
      soften("shade", 22) +
      '<filter id="frost" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feGaussianBlur edgeMode="duplicate" data-part="frost"/></filter>' +
      '<g id="current">' +
      pic("silk.webp") +
      "</g>",
  );
  const logo = at(
    221,
    215,
    many(3, (i) => at(i * 14, 0, path("M0 39Q10 22 11 -1Q20 14 11 39Z", ice))) +
      line("M1 45Q21 50 45 43", ice, 3),
  );
  const ticket =
    clip(
      "pane",
      path(cut, ice),
      blur("frost", '<use href="#current"/>') +
        transparent(0.34, sheet(night)) +
        bind("veil", sheet(night)) +
        sheet(url("light")),
    ) + line(cut, url("rim"), 3.5);
  const divide = transparent(0.7, line("M219 493H776", ice, 2, 'stroke-dasharray="8 10"'));
  const number = ink(208, 429, "19:40", 156, ice, { weight: 580, tracking: -10, width: 392 });
  const letter =
    rect(666, 316, 119, 119, "none", 28, `stroke="${ice}" stroke-width="3"`) +
    ink(725, 411, "B", 91, ice, { anchor: "middle", weight: 580 });
  const barcode = many(63, (i) => rect(221 + i * 5, 548, i % 2 ? 1 : 2 + ((i * 13) % 3), 43, ice));
  return (
    defs +
    sheet(night) +
    '<use href="#current"/>' +
    transparent(0.42, blur("shade", at(0, 28, path(cut, "#030419")))) +
    ticket +
    logo +
    ink(283, 252, "Mare", 41, ice, { tracking: -2, weight: 630 }) +
    ink(783, 249, "LAST FERRY", 22, ice, { tracking: 5, weight: 610, anchor: "end" }) +
    divide +
    number +
    letter +
    barcode +
    ink(778, 583, "PASS  01", 24, ice, { anchor: "end", tracking: 2, face: "FMono" })
  );
}

// Pressure changes drawn directly into the strokes of 夕 の 舟. The title
// and silhouette are independent of the two registered pigment studies.
export function wabi() {
  const k = "#282520",
    seal = "#af4128",
    paper = "#fff4d7",
    r = dice(19);
  const evening = path(
    "M38 -5Q53 0 47 11Q27 45 3 49Q28 29 38 -5M37 23Q58 19 71 13Q82 17 81 24Q69 31 61 46Q33 82 -1 88Q31 74 49 49Q42 51 29 33Q45 36 51 46L66 23Q44 32 37 23",
    k,
  );
  const hiragana = path(
    "M41 23Q49 32 38 51Q21 80 14 64C-6 33 42 2 66 28C90 56 60 76 37 76Q75 65 61 32Q54 20 41 23M37 24Q7 41 20 58Q23 57 38 31Z",
    k,
    'fill-rule="evenodd"',
  );
  const skiff = path(
    "M46 0Q66 -2 31 18Q30 11 46 0M21 14Q29 17 36 16L65 9Q78 8 80 17Q76 20 77 39L80 75Q82 87 72 94L52 78L70 81L67 19Q66 13 59 17L32 23Q34 44 26 62Q16 84 5 87Q28 59 21 14M37 25Q57 27 52 39Q48 43 37 25M1 49Q35 46 87 38Q105 38 100 47Q38 46 12 56Q7 57 1 49M38 56Q58 59 53 70Q51 74 38 56",
    k,
  );
  const mark = at(
    786,
    313,
    path("M0 1L36 -1L38 39L2 38Z", seal) +
      line("M6 8L31 6M9 14L29 12L30 19L9 21ZM11 24V34M17 22L18 34M23 21L24 33M30 21L31 34", paper, 2.4),
    -2,
    0.87,
  );
  const title =
    at(848, 62, evening, 4, 0.98) + at(860, 155, hiragana, 3, 0.79) + at(837, 233, skiff, 0, 1) + mark;
  const bird = path("M-36 -19Q-14 -18 0 -5Q15 -17 36 -11Q16 -14 -1 2Q-16 -12 -36 -19Z", k);
  const boat = at(
    547,
    591,
    path("M-84 -24Q-15 -3 154 -28Q138 -15 119 -11L98 -1L-43 2Q-62 -1 -84 -24Z", k) +
      path("M-32 -17Q-35 -42 -8 -42Q47 -47 46 -18Z", k) +
      path(
        "M-25 -21Q-25 -36 -12 -36Q-18 -32 -19 -21ZM-7 -39Q5 -33 3 -20H-9ZM17 -39Q34 -39 36 -20H22Z",
        paper,
      ) +
      path(
        "M98 -83Q93 -83 94 -70L85 -67L77 -42L83 -41L78 -17H87L95 -33L101 -16H108L103 -41L106 -57L116 -62L115 -68L102 -67L102 -77Z",
        k,
      ) +
      path("M78 -76L97 -90L119 -79Q97 -73 78 -76", k) +
      line("M120 -96L61 12M78 -51L106 -62", k, 3.4) +
      many(33, (i) => {
        const x = r() * 155 - 47;
        return transparent(0.1 + r() * 0.4, path(`M${x} ${3 + i * 1.7}l${24 + 55 * r()} -1l-23 2Z`, k));
      }),
    -1,
    0.93,
  );
  const reeds = many(51, (i) => {
    const x = Math.round(r() * 372) - 69,
      y = 844 + 60 * r();
    const dx = Math.round(r() * 205 - 137),
      dy = Math.round(-97 - r() * 200 + Math.max(0, x) * 0.5);
    return transparent(
      (0.4 + 0.55 * r()).toFixed(2),
      at(
        x,
        y,
        path(`M-8 0Q3 ${dy * 0.67} ${dx} ${dy}Q11 ${dy * 0.69} 4 0Z`, k) +
          (i % 4 ? "" : ellipse(dx, dy, 5, 23, k, `transform="rotate(${-dx * 0.39} ${dx} ${dy})"`)),
      ),
    );
  });
  return (
    pic("estuary-wet.webp") +
    bind("rough", pic("estuary-dry.webp")) +
    at(517, 292, bird, -7, 0.47) +
    at(570, 266, bird, -18, 0.37) +
    at(553, 312, bird, 18, 0.29) +
    at(619, 234, bird, -9, 0.26) +
    title +
    boat +
    reeds +
    ink(936, 739, "19:40   /   B", 45, k, { face: "FBodoni", anchor: "end", tracking: 2, weight: 580 }) +
    bind("fibre", grain(0.21, "multiply"))
  );
}

// A punched, one-way fare. The foreground stroke and the printed drop
// shadow can each be removed without changing the shapes of the tickets.
export function neo() {
  const black = "#141218",
    violet = "#bcabff",
    pink = "#ff64ae",
    sun = "#ffd22d",
    white = "#fff9e7",
    lime = "#c3fe4a";
  const cut =
    "M100 190H717A24 24 0 0 0 765 190H924V345A48 48 0 0 0 924 441V596H765A24 24 0 0 0 717 596H100V441A48 48 0 0 0 100 345Z";
  const stub = "M741 214A24 24 0 0 0 765 190H924V345A48 48 0 0 0 924 441V596H765A24 24 0 0 0 741 572Z";
  const badge =
    many(10, (i) => {
      const p = i * Math.PI * 0.2,
        x = (a) => (139 * Math.cos(a)).toFixed(1),
        y = (a) => (139 * Math.sin(a)).toFixed(1);
      return (
        (i ? "" : "M139 0") +
        `Q${x(p) * 1.37 - 52 * Math.sin(p)} ${y(p) * 1.37 + 52 * Math.cos(p)} ${x(p + 0.6283)} ${y(p + 0.6283)}`
      );
    }) + "Z";
  const stamp = at(
    818,
    139,
    bind("shadow", path(badge, black)) +
      path(badge, pink, 'data-part="outline"') +
      ellipse(-38, -31, 13, 35, black) +
      ellipse(38, -31, 13, 35, black) +
      line("M-87 10C-64 103 63 103 87 10M-103 17L-75 5M103 17L75 5", black, 12, 'stroke-linecap="round"'),
    13,
    0.708,
  );
  const tape = at(
    261,
    651,
    bind("shadow", rect(-187, -54, 375, 108, black)) +
      rect(-187, -54, 375, 108, lime, 0, 'data-part="outline"') +
      ink(-157, 24, "ONE WAY", 64, black, { weight: 920, tracking: -4, width: 232 }) +
      path("M99 -12H119V-33L158 0L119 33V13H99Z", black),
    12,
  );
  const code = many(56, (i) => rect(200 + i * 6, 510, 1 + ((i * i + 3) % 5), 41, black));
  const ticket = group(
    "rotate(-7 510 398)",
    bind("shadow", path(cut, black)) +
      path(cut, white) +
      path(stub, violet) +
      line("M741 216V569", black, 7, 'stroke-dasharray="10 11"') +
      path(cut, "none", 'data-part="outline"') +
      rect(159, 232, 513, 80, black) +
      ink(180, 291, "LAST\u00a0FERRY", 54, white, { face: "FArchi", weight: 900, tracking: 0, width: 348 }) +
      star(630, 272, 33, sun, 12, 0.49) +
      ink(163, 476, "19:40", 194, black, { face: "FInter", weight: 950, tracking: -12, width: 493 }) +
      code +
      ink(674, 548, "#01", 55, black, { face: "FMono", anchor: "end" }) +
      circle(826, 397, 67, sun, 'data-part="outline"') +
      ink(826, 435, "B", 103, black, { weight: 989, tracking: -6, anchor: "middle" }) +
      many(12, (i) => rect(773 + 9 * i, 493, (i % 4) + 3, 52, black)),
  );
  return (
    sheet(sun) +
    path("M-16 785L1039 426V816H0Z", violet) +
    group(
      "rotate(-7 163 93)",
      line("M20 89H330M555 89H650", black, 11) + path("M320 59L374 89L320 119Z", black),
    ) +
    at(442, 94, star(0, 0, 80, black, 8, 0.24), 7) +
    line("M643 736l49 -62 49 62 49 -62 49 62 49 -62 49 62 49 -62 49 62", black, 15) +
    ticket +
    tape +
    stamp
  );
}
