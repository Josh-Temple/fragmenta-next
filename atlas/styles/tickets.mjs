// Same sailing as the existing timetable. All passes are illustrations, with
// their own 360 × 540 typesetting, independent of the 1000 × 800 posters.
import assert from "node:assert/strict";
import {
  ink,
  rect,
  circle,
  path,
  line,
  group,
  at,
  clip,
  pic,
  many,
  esc,
  sym,
  star,
  ellipse,
  grad,
  def,
  url,
} from "./drawing.mjs";

export const lastDeparture = ["19:40", "NORTH QUAY", "B"];
const [time, quay, pier] = lastDeparture;
const paper = (c) => rect(0, 0, 360, 540, c);
const white = "#fffdf5",
  black = "#161616";
const book = { face: "FBodoni" };
const mid = { anchor: "middle" };

function swiss() {
  const red = "#de3219";
  const h = (x, y, str, size, width) =>
    ink(x, y, str, size, black, { weight: 740, tracking: -size * 0.05, width });
  const waves = (c) =>
    many(5, (i) =>
      line(`M-2 310H85q24 0 43 -21l16 -17q17 -19 43 -19H365`, c, 7, `transform="translate(0 ${i * 13})"`),
    );
  return (
    paper("#f4f0e3") +
    h(20, 40, "Boarding pass", 20, 140) +
    h(238, 40, "Last Ferry", 20, 101) +
    line("M20 55H340", black, 3) +
    h(13, 156, time, 118, 326) +
    line("M20 177H340", black, 1.5) +
    h(20, 218, quay, 37, 248) +
    waves(black) +
    circle(248, 306, 74, red) +
    clip("ticket-art-sun", circle(248, 306, 74, black), waves("#f4f0e3")) +
    line("M20 398H340", black, 3) +
    h(20, 485, "Pier", 38, 70) +
    path("M105 467H175L155 447H171L197 473L171 499H155L175 479H105Z", black) +
    h(228, 507, pier, 131, 105)
  );
}
function editorial() {
  const red = "#a02d21";
  return (
    paper("#fffdf8") +
    ink(180, 37, "BOARDING PASS", 17, black, { ...mid, tracking: 4, weight: 670 }) +
    line("M21 53H339", black, 1.5) +
    ink(17, 140, time, 92, black, { ...book, width: 237, weight: 630 }) +
    ink(311, 83, "PIER", 18, red, { ...mid, tracking: 2, weight: 700 }) +
    ink(311, 140, pier, 65, black, { ...mid, ...book, weight: 700 }) +
    line("M21 161H339", black, 1.5) +
    clip("ticket-art-ocean", rect(21, 186, 318, 185, black), pic("ocean.webp", 21, 111, 318, 402)) +
    path(
      "M65 240q16 -6 27 2q8 -11 27 -10q-17 3 -26 16q-14 -9 -28 -8 M121 224q9 -4 16 1q7 -7 16 -6q-9 1 -16 10q-8 -6 -16 -5",
      black,
    ) +
    circle(26, 410, 5, red) +
    line("M43 410H194", red, 1.1) +
    ink(339, 419, "Last Ferry", 30, red, { ...book, italic: true, anchor: "end" }) +
    ink(16, 493, "North Quay", 56, black, { ...book, width: 320, weight: 600 }) +
    line("M21 518H339", black, 1.5)
  );
}

const condensed = { face: "FAnton", weight: 400 };
const mono = { face: "FMono" };
const solid = { face: "FArchi", weight: 900 };
const orbit = { face: "FOrbit", weight: 820 };

function brutalism() {
  const c = "#fafaf3";
  return (
    paper("#090909") +
    ink(13, 32, "[BOARDING PASS]", 22, c, { ...mono, width: 208 }) +
    line("M230 10h108l-23 23m23 -23v24", c, 3) +
    line("M0 45H360M0 126H360M0 310H360M0 387H360M0 526H360", c, 3) +
    ink(12, 109, "LAST FERRY", 62, c, { ...condensed, width: 336 }) +
    ink(9, 285, time, 159, c, { ...condensed, width: 338 }) +
    ink(13, 365, quay, 45, c, { ...mono, width: 332 }) +
    ink(17, 437, "PIER", 41, c, { ...mono }) +
    many(12, (i) => rect(18 + i * 11, 458, i % 3 === 1 ? 8 : 3, 43, c)) +
    rect(167, 387, 193, 139, c) +
    ink(261, 510, pier, 121, black, { ...mid, ...solid, width: 149 })
  );
}

function neo() {
  const c = "#14111c",
    lemon = "#ffdc27",
    ice = "#b7a7fe",
    pink = "#ff71b9";
  function sticker(x, y, w, h, color, body, angle) {
    return at(
      x,
      y,
      rect(8, 10, w, h, c) + rect(0, 0, w, h, color, 0, `stroke="${c}" stroke-width="6"`) + body,
      angle,
    );
  }
  return (
    paper(lemon) +
    path("M0 382L360 201V540H0Z", ice) +
    ink(16, 33, "BOARDING PASS", 19, c, { ...solid, tracking: 1, width: 190 }) +
    sticker(20, 76, 247, 61, white, ink(11, 45, "LAST FERRY", 37, c, { ...solid, width: 203 }), -5) +
    at(
      298,
      89,
      star(0, 0, 54, c, 12, 0.7) +
        star(0, 0, 46, pink, 12, 0.7) +
        circle(-10, -8, 4, c) +
        circle(10, -8, 4, c) +
        line("M-17 5Q0 29 17 5", c, 5),
      10,
    ) +
    sticker(
      17,
      164,
      317,
      158,
      white,
      ink(157, 96, time, 106, c, { ...mid, ...solid, width: 294 }) +
        line("M0 111H317", c, 3, 'stroke-dasharray="8 4"') +
        ink(157, 146, quay, 30, c, { ...mid, ...solid, width: 221 }),
      0,
    ) +
    sticker(
      15,
      384,
      173,
      68,
      "#c9ff35",
      ink(13, 48, "PIER", 35, c, solid) + path("M106 28H130V16L156 34L130 52V40H106Z", c),
      -5,
    ) +
    at(
      265,
      424,
      circle(8, 10, 74, c) +
        circle(0, 0, 74, c) +
        circle(0, 0, 68, lemon) +
        ink(0, 40, pier, 111, c, { ...mid, ...solid }),
      8,
    ) +
    line("M15 513l20 -24 20 24 20 -24 20 24 20 -24 20 24 20 -24 20 24", c, 8)
  );
}

function bauhaus() {
  const blue = "#123b85",
    red = "#c52c19",
    coal = "#151713",
    yellow = "#f1ba1c";
  const type = { ...solid, weight: 780 };
  return (
    paper("#e9dcbc") +
    rect(22, 24, 28, 28, coal) +
    ink(65, 47, "BOARDING PASS", 21, coal, { ...type, tracking: 2 }) +
    line("M22 75H338", coal, 4) +
    path("M21 259L184 99V259Z", yellow) +
    rect(22, 259, 162, 47, blue) +
    ink(30, 296, "PIER", 33, white, { ...solid, tracking: 5 }) +
    circle(247, 201, 101, red) +
    ink(247, 250, pier, 140, white, { ...mid, ...type }) +
    ink(15, 423, time, 126, coal, { ...type, width: 326 }) +
    line("M22 451H338", coal, 4) +
    ink(19, 505, "Last Ferry", 30, coal, { ...type, width: 137 }) +
    ink(338, 505, quay, 24, coal, { ...type, anchor: "end", width: 157 })
  );
}

function constructivism() {
  const c = "#1a1915",
    red = "#ba321e",
    parchment = "#e6cda1";
  return (
    paper(parchment) +
    path("M0 74L360 16V50L0 114ZM0 156L360 60V112L0 215ZM0 206L360 138V320H0Z", red) +
    ink(14, 37, "BOARDING PASS", 22, c, { ...solid, tracking: 1 }) +
    at(
      22,
      181,
      rect(0, -82, 47, 96, c) +
        rect(0, -64, 47, 11, parchment) +
        rect(76, -55, 49, 80, c) +
        rect(76, -42, 49, 10, parchment) +
        line("M-19 0H205M101 -116V-4M101 -116L-32 -27M101 -102L244 23M101 -88L190 -88", c, 4),
      -8,
    ) +
    path("M0 192L360 84V186L0 300Z", c) +
    at(
      28,
      264,
      ink(0, 0, "LAST FERRY", 61, parchment, { ...condensed, width: 218 }) +
        path("M233 -33H265V-49L307 -23L265 3V-13H233Z", parchment),
      -17,
    ) +
    path("M0 301L360 190V540H0Z", red) +
    ink(338, 303, quay, 36, white, { ...condensed, anchor: "end", width: 234 }) +
    rect(0, 325, 360, 119, parchment) +
    ink(10, 426, time, 100, c, { ...condensed, width: 288 }) +
    rect(307, 325, 8, 119, c) +
    rect(323, 325, 19, 119, c) +
    rect(0, 444, 360, 96, c) +
    ink(13, 507, "PIER", 36, parchment, { ...solid, tracking: 1.5 }) +
    path("M116 481H192V465L226 491L192 517V501H116Z", red) +
    ink(294, 514, pier, 70, parchment, { ...mid, ...condensed, width: 64 })
  );
}

function deco() {
  const dark = "#072328",
    light = "#124140",
    gold = "#eaca8b",
    cream = "#fff5ce";
  const display = { ...mid, weight: 420 };
  return (
    paper(dark) +
    path("M20 130L180 209L340 130V330L180 397L20 330Z", light) +
    many(2, (i) =>
      rect(
        9 + i * 7,
        9 + i * 7,
        342 - i * 14,
        522 - i * 14,
        "none",
        0,
        `stroke="${gold}" stroke-width="${i ? 1 : 2.5}"`,
      ),
    ) +
    sym(line("M9 73H25V50H42V32H69V9M9 469H25V490H42V508H69V531", gold, 2), 180) +
    ink(180, 54, "BOARDING PASS", 17, gold, { ...display, tracking: 2.5 }) +
    many(15, (i) => at(180, 187, line("M0 -24V-109", gold, i % 2 ? 1 : 2.8), -70 + i * 10)) +
    path("M138 169V143H155V128H169V103H191V128H205V143H222V169Z", dark, `stroke="${gold}" stroke-width="2"`) +
    path("M102 165L180 149L258 165L180 214Z", dark, `stroke="${gold}" stroke-width="2"`) +
    sym(line("M34 183H120L179 218M34 190H119L174 222M34 197H116L154 222", gold, 1.5), 180) +
    line("M180 150V213", gold, 2) +
    star(180, 99, 13, cream) +
    ink(180, 264, "LAST FERRY", 32, gold, { ...display, tracking: 4, width: 249 }) +
    ink(180, 339, time, 80, cream, { ...mid, ...book, weight: 600, width: 228 }) +
    ink(180, 379, quay, 23, cream, { ...display, width: 204, tracking: 4 }) +
    line("M48 395H168M192 395H312", gold, 1.4) +
    star(180, 395, 9, gold) +
    ink(180, 432, "PIER", 17, gold, { ...display, tracking: 3 }) +
    sym(
      many(4, (i) => line(`M${65 + i * 16} ${442 + i * 13}H141`, gold, 3)),
      180,
    ) +
    ink(180, 496, pier, 66, cream, { ...mid, ...book, weight: 550 })
  );
}
function retro() {
  const sky = "#0f6468",
    sea = "#072a3a",
    orange = "#eb5b32",
    cream = "#f7e9c1";
  const slant = { ...solid, italic: true };
  return (
    paper(sea) +
    def(grad("ticket-art-sky", [sky, "#49a898", "#fbdd9e"])) +
    rect(0, 0, 360, 354, url("ticket-art-sky")) +
    circle(262, 213, 83, orange) +
    path("M0 264H360V351H0Z", sky) +
    star(38, 141, 15, cream) +
    star(139, 171, 7, cream) +
    star(303, 45, 12, cream) +
    ink(21, 37, "BOARDING PASS", 17, cream, { ...slant, tracking: 2 }) +
    at(
      10,
      112,
      ink(0, 0, "Last Ferry", 56, cream, { ...slant, face: "FFraunces", width: 309, weight: 860 }),
      -5,
    ) +
    at(
      163,
      248,
      path("M-241 22L-45 0L-66 -15L-250 -21ZM-233 69L4 24H53L-209 94Z", cream) +
        path("M-101 4L-127 -72L-58 -16L-8 -16Q64 -78 106 -21L162 -7L106 17H-59Z", sea) +
        path("M-152 -3Q44 -51 169 -8L110 6H-66Z", cream) +
        path("M-165 9L169 -8L98 10Z", orange) +
        many(9, (i) => circle(-50 + i * 17, -13, 4, sea)) +
        path("M-108 -47L-82 -25L-102 -25Z", orange) +
        line("M36 -49L56 -69", sea, 2) +
        circle(56, -69, 4, orange),
      -10,
    ) +
    path("M0 370L360 286V540H0Z", sea) +
    line("M-7 358L365 271", cream, 4) +
    ink(17, 418, time, 83, cream, { ...slant, width: 215 }) +
    ink(297, 342, "PIER", 19, cream, { ...slant, ...mid, tracking: 1.4 }) +
    circle(292, 394, 42, orange) +
    ink(292, 416, pier, 65, sea, { ...mid, ...slant }) +
    line("M19 454H341", cream, 2) +
    ink(20, 507, quay, 39, cream, { ...slant, width: 233 }) +
    path(
      "M271 478L292 492L265 506L272 493ZM293 478L314 492L287 506L294 493ZM315 478L336 492L309 506L316 493Z",
      orange,
    )
  );
}

function vapor() {
  const navy = "#261847",
    ice = "#83fcf6",
    pink = "#f891d8";
  const label = { ...mono, ...mid };
  const glitch = (dx, dy, c) =>
    ink(180 + dx, 119 + dy, "LAST FERRY", 48, c, { ...label, width: 290, weight: 700 });
  return (
    paper(navy) +
    def(
      grad("ticket-art-sunset", ["#6336aa", "#ee82d9", "#96edfb"]) +
        grad("ticket-art-disc", ["#fff6ba", "#ff98c6"]),
    ) +
    rect(0, 0, 360, 367, url("ticket-art-sunset")) +
    many(52, (i) => rect(0, i * 7, 360, 1, "#ffffff38")) +
    rect(14, 16, 332, 36, navy) +
    path("M30 25L48 34L30 43Z", ice) +
    ink(187, 42, "BOARDING PASS", 23, ice, { ...label, tracking: 2 }) +
    glitch(-4, 0, ice) +
    glitch(4, 3, pink) +
    glitch(0, 0, navy) +
    clip(
      "ticket-art-shades",
      circle(180, 259, 116, black),
      rect(0, 141, 360, 96, url("ticket-art-disc")) +
        many(9, (i) => rect(0, 240 + i * 15, 360, 14 - i, "#ffe2bf")),
    ) +
    sym(
      rect(16, 172, 22, 199, ice) +
        rect(19, 172, 9, 199, pink) +
        rect(8, 159, 38, 12, navy) +
        rect(10, 172, 34, 7, ice) +
        rect(8, 361, 38, 10, navy),
      180,
    ) +
    rect(0, 225, 360, 94, navy) +
    ink(180, 300, time, 90, white, { ...label, width: 298, weight: 700 }) +
    many(13, (i) => line(`M${108 + i * 12} 372L${-480 + i * 110} 558`, pink, 1.6)) +
    many(7, (i) => line(`M0 ${369 + i * i * 5}H360`, ice, 1.4)) +
    rect(61, 401, 238, 46, navy, 0, `stroke="${ice}" stroke-width="2"`) +
    ink(180, 434, quay, 29, ice, { ...label, tracking: 2 }) +
    rect(98, 458, 164, 65, pink) +
    ink(151, 501, "PIER", 27, navy, label) +
    ink(227, 512, pier, 59, navy, { ...label, weight: 700 })
  );
}

function y2k() {
  const night = "#33116a",
    chrome = url("ticket-art-chrome");
  const text = (x, y, color) =>
    ink(x, y, pier, 215, color, {
      ...mid,
      weight: 900,
      italic: true,
      width: 165,
      more: 'stroke="#341261" stroke-width="2"',
    });
  return (
    paper("#e7d8ff") +
    def(
      grad("ticket-art-mist", ["#8b6efb", "#f2eaff", "#a9eeff", "#ffd8fb"], 52) +
        grad(
          "ticket-art-chrome",
          ["#6b54cb", "#fff", "#a496fb", "#fff", "#3d208b", "#c2dafa", "#fff", "#6e52dc"],
          70,
        ),
    ) +
    rect(0, 0, 360, 540, url("ticket-art-mist")) +
    many(10, (i) =>
      ellipse(
        322,
        138,
        104 + i * 16,
        192 + i * 23,
        "none",
        'stroke="#ffffff88" stroke-width="1" transform="rotate(-37 322 138)"',
      ),
    ) +
    at(26, 39, ink(0, 0, "BOARDING PASS", 17, night, { ...orbit, tracking: 2 }), 0) +
    at(21, 96, ink(0, 0, "Last Ferry", 48, night, { ...orbit, italic: true, width: 270 }), -2) +
    ellipse(171, 221, 159, 44, "none", 'stroke="#fff" stroke-width="5" transform="rotate(-22 171 221)"') +
    text(176, 298, night) +
    text(181, 295, night) +
    text(180, 289, chrome) +
    line("M24 275Q40 340 283 214Q335 178 317 164", chrome, 10) +
    rect(19, 163, 79, 38, night, 19) +
    ink(59, 189, "PIER", 19, white, { ...mid, ...orbit }) +
    star(284, 145, 36, "#fff") +
    star(308, 194, 12, "#fff") +
    star(103, 270, 21, "#fff") +
    rect(15, 339, 330, 112, chrome, 56) +
    rect(21, 345, 318, 100, night, 50) +
    ink(180, 422, time, 70, white, { ...mid, ...orbit, width: 254 }) +
    path("M24 480L42 494L24 508ZM42 480L60 494L42 508ZM60 480L78 494L60 508Z", night) +
    ink(333, 506, quay, 28, night, { ...orbit, width: 233, anchor: "end" })
  );
}

function minimal() {
  const c = "#0e1f20",
    blue = "#1c53d6";
  return (
    paper("#fdfcf7") +
    circle(33, 40, 6, blue) +
    ink(57, 47, "Boarding pass", 21, c, { weight: 440 }) +
    ink(331, 47, "Last ferry", 19, c, { weight: 440, anchor: "end" }) +
    group(
      "translate(151 178)",
      path("M-26 0H20V-62Q8 -21 -26 0Z", blue) +
        path("M23 -38Q31 -15 46 0H23Z", c) +
        path("M-26 5H46L37 11H-18Z", c),
    ) +
    ink(180, 312, time, 101, c, { ...mid, weight: 430, width: 282, tracking: -5 }) +
    line("M26 364H334", c, 1.3) +
    ink(25, 417, "North Quay", 31, c, { weight: 510, tracking: -1 }) +
    ink(231, 414, "Pier", 20, c, { weight: 440 }) +
    ink(333, 418, pier, 50, c, { weight: 520, anchor: "end" }) +
    circle(180, 498, 4, blue)
  );
}
function wabi() {
  const c = "#2f281e",
    rust = "#8c3521";
  return (
    paper("#f7eed9") +
    pic("estuary-dry.webp", -87, -60, 760, 608) +
    ink(20, 31, "Boarding pass", 19, c, { ...book, italic: true, weight: 600 }) +
    at(310, 72, ink(0, 0, "Last Ferry", 27, c, { ...book, weight: 670 }), 90) +
    at(
      202,
      304,
      path("M-48 0Q-6 5 47 -3L35 4H-38Z", c) +
        path("M-13 1Q-6 -18 9 0H5Q-4 -13 -10 1Z", c) +
        path("M14 -26L22 -29L26 -11L17 1H11L17 -13Z", c) +
        circle(18, -31, 4, c) +
        line("M8 -33L18 -39L27 -34Z", c, 2) +
        line("M26 -20L49 10", c, 1.5),
      -4,
    ) +
    path(
      "M-10 344Q93 318 268 327L215 331L328 325L295 331L362 329V494Q275 508 126 497L173 502L-10 501Z",
      "#fcf4e5df",
    ) +
    ink(35, 419, time, 82, c, { ...book, width: 193, weight: 560 }) +
    ink(279, 364, "PIER", 16, rust, { ...mid, tracking: 1.4, weight: 650 }) +
    ink(279, 419, pier, 61, c, { ...mid, ...book, weight: 630 }) +
    line("M37 438L318 435", rust, 1.3) +
    ink(39, 479, "North Quay", 32, c, { ...book, italic: true, weight: 620 }) +
    at(293, 464, rect(-14, -13, 28, 28, rust) + line("M-9 -7H8V7H-9ZM0 -7V7M-9 0H8", "#f5deb7", 1.8), -5)
  );
}

export const studies = [
  {
    ids: ["swiss", "editorial"],
    question: "時刻を先に読ませるために、どこを揃えた？",
    sides: [
      [swiss, "太字と赤い円を残し、時刻を行き先の上に移して左端を揃えた。"],
      [editorial, "細い罫と写真で区切る誌面を残し、時刻と乗り場を写真より上の一段にまとめた。"],
    ],
  },
  {
    ids: ["brutalism", "neo-brutalism"],
    question: "乗り場の B を、どんな枠で目立たせた？",
    sides: [
      [brutalism, "黒地の表と白い大文字を残し、最下段で B だけを白地に反転した。"],
      [neo, "太枠と影のある札を残し、時刻の札は水平に、B は独立した丸い札にした。"],
    ],
  },
  {
    ids: ["bauhaus", "constructivism"],
    question: "図形は乗り場の目印？　それとも方向の合図？",
    sides: [
      [bauhaus, "赤、青、黄の図形を残し、太陽だった円を B の目印に変えた。"],
      [constructivism, "斜めの帯と矢印を残し、時刻と B は水平に置いて読み取りやすくした。"],
    ],
  },
  {
    ids: ["art-deco", "retro-futurism"],
    question: "船の向きに合わせて、案内をどう並べた？",
    sides: [
      [deco, "正面の船と左右対称の金線を残し、小さかった時刻と B を中央に縦に並べた。"],
      [retro, "船の流線形と右上がりの航跡を残し、時刻と B は船の下の暗い面に並べた。"],
    ],
  },
  {
    ids: ["vaporwave", "y2k"],
    question: "数字を読みやすくするために、どの効果を外した？",
    sides: [
      [vapor, "夕日と格子を残し、色ずれを題字だけに絞った。時刻は濃い帯に白抜きにした。"],
      [y2k, "金属光沢と軌道を残し、光沢を B に集めた。時刻の背景は濃い一色にした。"],
    ],
  },
  {
    ids: ["minimalism", "wabi-sabi"],
    question: "文字の周りの余白に、どんな手触りを残した？",
    sides: [
      [minimal, "無地の余白と細い水平線を残し、時刻だけを大きく独立させた。"],
      [wabi, "かすれた風景と紙のむらを残し、時刻と B の周りだけに薄く紙色を重ねた。"],
    ],
  },
];
export function ticketLinks(items) {
  const name = (id) => esc(items.find((item) => item.id === id).titleJa);
  return `<details class="ticket-links"><summary>ポスターを乗船券にしたら？　${studies.length}組を選ぶ</summary>
    <div>${studies.map(({ ids: [a, b], question }) => `<a href="/styles/compare/?a=${a}&amp;b=${b}" data-first="${a}" data-second="${b}" data-question="${question}">${name(a)}と${name(b)} ↗</a>`).join("")}</div></details>`;
}
export function printTickets(save) {
  const ids = studies.flatMap((s) => s.ids);
  assert.equal(studies.length, 6);
  assert.equal(new Set(ids).size, 12);
  for (const { ids, sides } of studies) {
    const edition = {};
    for (const [i, id] of ids.entries()) {
      const [draw, note] = sides[i];
      const artwork = draw().replaceAll("ticket-art-", `ticket-art-${id}-`);
      for (const word of [time, quay, pier])
        assert(artwork.toUpperCase().includes(`>${word}<`), id + " " + word);
      edition[id] = {
        note,
        svg: `<svg viewBox="0 0 360 540" class="ticket" role="img" aria-label="最終便の乗船券　${quay}行き　${time}　${pier}乗り場">${artwork}</svg>`,
      };
    }
    // Only the two selected passes are requested, even on a direct link.
    save(`styles/tickets/${ids[0]}.mjs`, `export default ${JSON.stringify(edition)};\n`);
  }
}
