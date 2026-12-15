const rad = Math.PI / 180;
export const base = { d: 6, v: 40, h: 0.9, x: 0, p: 0 };
export const lock = (d) => (2 * Math.atan((6 * Math.tan(20 * rad)) / d)) / rad;
export const match = { ...base, d: 12, v: lock(12) };
export function camera({ d, v, h, x, p }) {
  const f = 400 / Math.tan((v * rad) / 2),
    s = Math.sin(p * rad),
    c = Math.cos(p * rad);
  return (X, Y, z = 0) => {
    const D = d + z,
      H = Y - h,
      Z = Math.max(0.05, D * c + H * s);
    return [600 + ((X - x) * f) / Z, 400 + ((D * s - H * c) * f) / Z];
  };
}
const ink = "#101f21",
  black = "#10191b",
  blue = "#28484c",
  sea = "#608b89",
  cream = "#fff4d6";
function random() {
  let n = 9371;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (color, d) => '<path fill="' + color + '" d="' + d + '"/>';
const rect = (x, y, w, h) =>
  "M" + x + " " + y + "h" + w + "v" + h + "h-" + w + "Z";
function ridge(y, amp, r) {
  let line = "M-3000 650";
  for (let i = -3000; i <= 4500; i += 7)
    line +=
      "L" +
      i +
      " " +
      (y +
        amp *
          (0.61 * Math.sin(i / 133) +
            0.28 * Math.cos(i / 57) +
            0.08 * Math.sin(i / 19) +
            r() * 0.08));
  return line + "V650Z";
}
function warehouse(x, y, w, r) {
  return (
    path(blue, `M${x} ${y}l46 -23h${w - 46}l17 23v100h-${w + 17}Z`) +
    path("#456565", rect(x + 1, y, w, 98)) +
    path(ink, rect(x - 4, y, w + 20, 6) + rect(x, y + 94, w, 7)) +
    path(
      "#304e50",
      repeat(Math.floor(w / 7), (i) => rect(x + 7 * i, y + 6, 1 + r() * 2, 88)),
    ) +
    repeat(
      Math.floor(w / 42),
      (i) =>
        path(ink, rect(x + i * 42 + 5, y + 16, 34, 14)) +
        path(
          "#b2c5b5",
          repeat(4, (j) =>
            r() < 0.25 ? "" : rect(x + i * 42 + 7 + j * 8, y + 18, 6, 9),
          ),
        ),
    ) +
    repeat(
      Math.floor(w / 95),
      (i) =>
        path(ink, rect(x + i * 95 + 14, y + 44, 55, 51)) +
        path("#203739", rect(x + i * 95 + 16, y + 46, 18, 48)),
    ) +
    path("#93a9a0", rect(x + 46, y - 23, w - 48, 2))
  );
}
function harbor() {
  const r = random();
  const mountains =
    path("#9fb6a9", ridge(253, 75, r)) +
    path("#749696", ridge(315, 62, r)) +
    path("#547879", ridge(366, 40, r));
  const town =
    repeat(120, (i) =>
      path(
        r() > 0.4 ? "#476768" : "#648381",
        rect(i * 32 - 1200, 360 - r() * 53, 12 + r() * 68, 110),
      ),
    ) +
    repeat(28, (i) => path(blue, rect(i * 106 - 970, 260 + r() * 100, 3, 180)));
  const sheds =
    repeat(5, (i) => warehouse(-1350 + i * 350, 321, 330, r)) +
    warehouse(720, 316, 250, r) +
    warehouse(987, 319, 405, r) +
    warehouse(1400, 311, 420, r);
  const pier =
    path(
      ink,
      rect(-1500, 410, 3500, 14) +
        repeat(195, (i) => rect(i * 18 - 1500, 422, 8, 16)),
    ) + path("#bac5ad", rect(-1500, 408, 3500, 2));
  const poles =
    path(
      ink,
      "M958 410L961 175H965L968 410ZM939 196H983V201H939ZM936 211H987V215H936ZM946 188H949V198H946ZM978 189H981V198H978ZM794 316V255H797V316ZM1143 331V234H1147V331Z",
    ) +
    '<path fill="none" stroke="' +
    ink +
    '" stroke-width="1.6" d="M-400 -180Q510 243 942 196Q1150 270 1410 150M-400 -170Q510 267 983 196Q1180 284 1410 160M943 211Q1190 339 1470 180M948 212Q845 287 795 255"/>';
  const ferry =
    path(
      ink,
      "M66 395L443 397L417 438L116 438ZM188 350V394H206V350ZM277 319L281 207H284L285 320ZM259 229H305V232H259ZM269 210H294V214H269ZM160 306H190L202 352H171Z",
    ) +
    path(
      cream,
      "M113 393H432L426 401H115ZM149 347H377V396H149ZM226 317H340L346 347H221ZM212 313H348V318H212ZM137 344H387V349H137ZM279 206V194H283V206Z",
    ) +
    path(
      blue,
      repeat(9, (i) => rect(163 + i * 23, 357, 16, 17)) +
        repeat(5, (i) => rect(232 + i * 21, 322, 16, 16)) +
        rect(307, 377, 18, 18) +
        rect(152, 382, 147, 2),
    ) +
    '<path stroke="' +
    ink +
    '" stroke-width="2" fill="none" d="M118 394V378H149M377 380H424V394M281 228L156 344M282 228L415 393M338 312V297H333M290 310V270H311"/>';
  const water = repeat(160, (i) => {
    let x = r() * 1760 - 280,
      y = 439 + r() ** 2 * 177;
    return path(
      i % 3 ? "#aec1ad" : "#426765",
      `M${x} ${y}l${6 + r() * 115} -1l-9 ${1 + r() * 3}Z`,
    );
  });
  const quay =
    path(black, "M-1900 186L1960 720L2000 2500H-1900Z") +
    path(
      "#243737",
      "M-1900 186L1960 720L1960 747L-1900 210ZM-300 850L542 630L-400 893ZM600 561L1510 762L1370 750Z",
    ) +
    path(
      black,
      "M111 509L117 446Q97 437 104 419Q131 405 176 413Q196 429 174 445L181 517ZM115 447Q-83 505 -203 463V486Q-40 526 115 460Z",
    ) +
    path(
      "#4b6160",
      "M106 421Q129 406 174 415L181 420L119 419ZM118 448L123 449L119 486Z",
    );
  const person =
    path(
      black,
      "M588 234Q563 240 566 273L553 276L555 284L569 284L574 304L555 320L537 395L544 411L511 489L553 482L565 545L549 555L549 564.85L584 564.85L587 551L594 473L614 551L612 564.85L652 564.85Q653 556 632 548L630 475L646 472L632 418L641 407L627 327Q624 312 607 302L605 289Q616 289 611 282L609 275L642 272L637 266L618 265Q615 235.15 596 235.15Z",
    ) +
    path(
      blue,
      "M558 275L618 265L622 268L565 280ZM570 305L607 300L618 311L581 317ZM575 326L550 390L558 396ZM621 338L635 400L620 421L626 401ZM568 446L531 478L552 469ZM589 485L581 546L579 493Z",
    ) +
    path(
      "#ebd8af",
      "M591 280L611 276L610 282L615 287L607 289L605 298L594 295Z",
    ) +
    path(
      black,
      "M578 305Q548 302 503 289L459 298L480 303L465 311Q511 293 569 322Z",
    ) +
    path("#995034", "M615 313L620 317L565 406L557 403Z") +
    path("#cc4325", "M537 393L588 402L582 446Q580 452 571 451L529 442Z") +
    path("#fa6534", "M537 394L588 402L583 421L532 412Z") +
    path(ink, rect(555, 414, 6, 9));
  const sky =
    path(cream, "M300 209a80 80 0 1 0 160 0a80 80 0 1 0 -160 0") +
    path(
      "#f4edd1",
      "M-10 181L361 174L436 179L267 182L119 188ZM690 109L927 101L1480 96L1251 111L899 109ZM840 125L1045 118L1126 125Z",
    ) +
    path(
      blue,
      "M655 138Q672 135 681 146Q687 129 714 127Q695 130 683 152ZM749 98Q758 93 771 101Q776 91 789 91L772 106ZM714 161L729 165L746 155L730 169Z",
    );
  return [
    [900, sky],
    [140, mountains],
    [45, town],
    [12, sheds + poles + pier],
    [8, ferry],
    [6, water],
    [0, quay + person],
  ];
}
const layers = harbor();
export let tilt;
export function setTilt(data) {
  tilt = data;
}
export { layers };
export function pine(center) {
  const r = random();
  let needles = "";
  for (let [x, y, w] of [
    [-155, 20, 90],
    [-84, -36, 83],
    [93, -2, 94],
    [31, -69, 105],
    [155, 52, 55],
    [-45, 51, 78],
  ]) {
    needles += repeat(80, (i) => {
      let a = r() * 6.28,
        b = Math.sqrt(r()),
        u = x + w * Math.cos(a) * b,
        v = y + 34 * Math.sin(a) * b;
      return path(
        i % 4 === 0 ? "#49685b" : i % 3 ? ink : blue,
        `M${u} ${v}l-14 -9l8 1l-1 -14l7 9l8 -12l-1 12l13 -4l-10 17Z`,
      );
    });
  }
  return (
    path("#dbd6b5", rect(0, 0, 1200, 800)) +
    path(
      "#a8ad87",
      repeat(400, (i) => {
        let x = r() * 1200,
          y = r() * 800;
        return `M${x} ${y}l-3 -9l6 7l8 -9l-7 11Z`;
      }),
    ) +
    `<g transform="translate(${center ? 600 : 800} ${center ? 400 : 800 / 3})">` +
    path("#8b9576", "M-351 312Q-134 279 121 290L214 304Z") +
    path(
      black,
      "M-86 300Q-36 275 -55 183L-16 115L-67 49L-174 16L-74 32L-91 -46L-54 29L-21 56L21 -69L4 29L104 -14L81 14L171 50L64 23L-7 67L17 110L-27 188Q-9 278 -4 284L55 294Z",
    ) +
    path("#827e60", "M-52 277L-46 183L-9 122L-38 189Z") +
    needles +
    "</g>"
  );
}
export function art(
  c,
  id,
  pineMode = false,
  center = false,
  guides = 0,
  trees = false,
  existing = null,
) {
  const proj = camera(c);
  function layer([z, content], i) {
    let k = ((6 + z) * Math.tan(20 * rad)) / 400;
    const [x, y] = proj(0, 0.9, z),
      scale = (400 * k) / Math.tan((c.v * rad) / 2) / (c.d + z);
    if (c.p && content instanceof Array) {
      let out = "";
      for (let part of content) {
        if (typeof part === "string") out += part;
        else {
          let [u, v] = proj((part[0] - 600) * k, 0.9 + (400 - part[1]) * k, z);
          out += u.toFixed(2) + " " + v.toFixed(2) + " ";
        }
      }
      return out;
    }
    const transform = `translate(${x} ${y}) scale(${scale}) translate(-600 -400)`;
    if (existing) {
      existing
        .querySelector('[data-plane="' + i + '"]')
        .setAttribute("transform", transform);
      return "";
    }
    return `<g data-plane="${i}" transform="${transform}">${content}</g>`;
  }
  const waterLine = rect(0, proj(0, 0, 45)[1], 1200, 9000);
  let scene = pineMode
    ? pine(center)
    : `<defs><linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="#6a989a"/><stop offset=".51" stop-color="#f6e7bf"/></linearGradient></defs><rect width="1200" height="800" fill="url(#sky${id})"/>` +
      (c.p ? tilt : layers)
        .map(
          (l, i) =>
            (i === 3
              ? `<path data-water fill="${sea}" d="${waterLine}"/>`
              : "") + layer(l, i),
        )
        .join("");
  let [x, y] = proj(0, 1.8),
    foot = proj(0, 0)[1];
  let edge = (t) =>
    proj(
      ((t - 600) * 18 * Math.tan(20 * rad)) / 400,
      0.9 + (84 * 18 * Math.tan(20 * rad)) / 400,
      12,
    );
  let marks = pineMode
    ? "M400 0V800M800 0V800M0 266.67H1200M0 533.33H1200"
    : `M${x - 119} ${y}h32m-16 0V${foot}m-16 0h32` +
      (trees
        ? [720, 970].map((t) => "M" + edge(t).join(" ") + "v-76h13").join("")
        : "");
  if (existing) {
    existing.querySelector("[data-water]").setAttribute("d", waterLine);
    const guide = existing.querySelector("[data-guide]");
    guide.setAttribute("opacity", guides / 100);
    for (const line of guide.children) line.setAttribute("d", marks);
    return;
  }
  return `<svg viewBox="0 0 1200 800" role="img" aria-label="${pineMode ? "平原に立つ松" : "渡し場。鞄を下げた旅人と、船の向こうに並ぶ倉庫"}"><g style="forced-color-adjust:none">${scene}<g data-guide opacity="${guides / 100}" fill="none" stroke="#fffbe6" stroke-width="10"><path d="${marks}"/><path stroke="#b63216" stroke-width="5" d="${marks}"/></g></g></svg>`;
}
