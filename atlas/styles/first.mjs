import {
  many,
  rect,
  sheet,
  circle,
  path,
  line,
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
  grain,
} from "./drawing.mjs";

// A cutout sun and two ferry wakes, printed in vermilion and black.
export function swiss() {
  const black = "#121210",
    red = "#f23818",
    ivory = "#f1ede1";
  const left = (x, y, str, sz, w = 670, width, track = -0.038) =>
    ink(x, y, str, sz, black, { width, weight: w, tracking: sz * track });
  const gap = 152,
    axis = [50, 202, 354, 506, 658, 810];
  const grid =
    many(
      6,
      (i) =>
        rect(axis[i], 0, 140, 800, "#009cc9", 0, 'opacity=".15"') +
        line(`M${axis[i]} 0V800m140 0V0`, "#00789c", 1.8),
    ) +
    many(15, (i) => line(`M0 ${50 + 50 * i}H1000`, "#006993", 1.25, 'stroke-dasharray="7 5"')) +
    many(6, (i) => ink(50 + i * gap, 27, String(i + 1).padStart(2, "0"), 20, "#00678b", { weight: 750 }));
  // The line bundle is one shape, repeated in parallel. The disk reverses the ink.
  const current = (c) =>
    many(7, (i) =>
      line(
        `M-180 ${561 - i * 33}H227 C357 ${561 - i * 33} 368 ${391 - i * 29} 502 ${391 - i * 29}H694 C840 ${391 - i * 29} 847 ${559 - i * 33} 995 ${559 - i * 33}H1240`,
        c,
        19.5,
      ),
    );
  return (
    sheet(ivory) +
    bind("title", left(37, 183, "Fähre", 193, 757, 432, -0.054)) +
    bind(
      "badge",
      left(507, 75, "Westhafen", 33, 661) +
        left(507, 110, "Nordkai", 33, 661) +
        left(507, 179, "Letzte Fahrt", 25, 550),
    ) +
    bind("berth", left(813, 75, "Steg", 33) + left(804, 183, "B", 125, 780)) +
    bind(
      "sail",
      circle(596, 397, 199, red) + current(black) + clip("sun", circle(596, 397, 199, black), current(ivory)),
    ) +
    bind("rules", rect(50, 615, 900, 5, black)) +
    bind("label", left(50, 660, "Abfahrt", 29, 725) + left(50, 693, "Departure", 25, 480)) +
    bind(
      "destination",
      ink(50, 750, "最終便", 25, black, { face: "sans-serif", weight: 700, tracking: 3 }) +
        line("M202 721H289m-33 -33 34 33-34 33", black, 13),
    ) +
    bind("time", left(346, 757, "19:40", 173, 743, 507, -0.049) + left(870, 755, "Uhr", 39, 725)) +
    grain(0.26) +
    bind("grid", grid)
  );
}

// Geometric sign lettering. Widths are individually set. Stroke junctions
// and small parallel strokes echo the fluting on either side of the bow.
const decoAlphabet = {
  N: [53, "M2 80V1L51 79V0M9 14V80"],
  O: [55, "M28 1C-6 1-6 79 28 79C61 79 61 1 28 1ZM27 7C7 7 7 73 27 73"],
  C: [50, "M47 17C31-14 2 0 2 40S32 94 47 63M30 6C5 6 5 74 30 74"],
  T: [49, "M0 2H49M21 2V80M28 2V80"],
  U: [49, "M2 0V56Q2 79 25 79Q47 79 47 56V0M9 0V56Q9 74 24 74"],
  R: [50, "M2 80V2H23C55 2 55 41 23 41H10M9 2V80M21 41L49 80M14 41L41 80"],
  E: [43, "M42 2H2V78H43M9 4V76M9 44H34"],
};
function nightLetters(c) {
  const word = [..."NOCTURNE"],
    gap = 21;
  let x = 500 - (word.reduce((t, ch) => t + decoAlphabet[ch][0], 0) + gap * (word.length - 1)) / 2;
  return word
    .map((ch) => {
      const [w, d] = decoAlphabet[ch],
        out = at(x, 554, line(d, c, 3.6, 'stroke-linejoin="bevel"'));
      x += w + gap;
      return out;
    })
    .join("");
}
export function deco() {
  const deep = "#071f22",
    green = "#0d4140",
    mint = "#287063",
    black = "#05161d",
    gold = url("foil"),
    bron = "#b68a46",
    cream = "#ffecbb";
  const flare = def(
    grad(
      "foil",
      ["#b48445", "#ffe0a0", "#bd8740", "#ffd98a", "#fff4c6", "#bc883b", "#ffd990", "#90662d"],
      24,
    ) +
      grad("sea", ["#155752", deep, black]) +
      grad("panel", ["#2e7770", "#17514d", "#0d3638"], 20) +
      grad("hull", ["#266962", "#123939", black], -20) +
      glow("sky", ["#37847b", "#0c403e", "#061b22"], 'cx=".5" cy=".47" r=".65"'),
  );
  const crown = sym(
    many(17, (i) => {
      const t = (i + 1) * 0.094,
        r = 605,
        x = 500 - Math.sin(t) * r,
        y = 415 - Math.cos(t) * r;
      return path(
        `M500 415L${x} ${y} ${500 - Math.sin(t - 0.049) * r} ${415 - Math.cos(t - 0.049) * r}Z`,
        i % 2 === 0 ? mint : "#194e49",
      );
    }),
  );
  const arcs = many(5, (i) =>
    line(
      `M${208 + i * 11} 408A${292 - i * 11} ${292 - i * 11} 0 0 1 ${792 - i * 11} 408`,
      i === 0 ? cream : bron,
      i === 0 ? 3 : 1.6,
    ),
  );
  const stairs = sym(
    path("M66 499V298H126V261H161V229H183V314H240V357H319V392H350V499Z", deep) +
      path("M73 499V351H151V284L181 244V499Z", url("panel")) +
      line("M66 499V298H126V261H161V229H183V314H240V357H319V392H350", gold, 3) +
      many(7, (i) => line(`M${93 + i * 11} 455V${365 - i * 12}`, bron, 2.2)) +
      many(3, (i) => line(`M${198 + i * 13} 445V332`, gold, 3)),
  );
  const tower =
    rect(474, 170, 52, 155, deep) +
    rect(480, 181, 40, 114, gold) +
    line("M500 105V180M473 167H527", gold, 5) +
    star(500, 100, 25, cream) +
    many(
      3,
      (i) =>
        rect(434 - i * 43, 237 + i * 36, 132 + i * 86, 53, black, 4, `stroke="${gold}" stroke-width="3"`) +
        many(7 + i * 4, (k) =>
          rect(448 - i * 43 + (k * (104 + 86 * i)) / (6 + 4 * i) - 3, 250 + i * 36, 7, 14, gold),
        ),
    );
  const hull =
    sym(
      path("M500 503L416 475L292 330Q406 323 500 284Z", url("hull")) +
        path("M500 303Q415 340 304 344L292 330Q398 326 500 283Z", gold) +
        path("M500 481L442 453L358 361Q437 384 500 481Z", green) +
        many(7, (i) => circle(338 + 21 * i, 363 - i * 4.65, 4.2 + i * 0.63, cream)) +
        line("M500 503L416 475L292 330M499 493L500 298", gold, 3),
    ) + path("M496 282L500 264L504 282L500 502Z", cream);
  const sea = sym(
    many(8, (i) =>
      line(
        `M${61 + 12 * i} ${415 + 13 * i}H${225 + i * 24}L${243 + i * 24} ${403 + 13 * i}H${365 + 16 * i}L${383 + 16 * i} ${415 + 13 * i}H${422 + 10 * i}`,
        gold,
        1.6 + i * 0.17,
      ),
    ),
  );
  const ornament = sym(
    line("M500 32H95V54H54V95H32V705H54V746H95V768H500", gold, 3) +
      line("M500 46H110V69H69V110H46V690H69V731H110V754H500", gold, 1.8) +
      line(
        "M23 123L124 22M23 148L149 22M23 173L174 22M22 678L124 778M22 653L149 778M22 628L174 778",
        bron,
        2,
      ) +
      path("M122 78L101 101L78 122L92 92Z", gold) +
      many(5, (i) =>
        line(`M${75 + i * 11} ${594 - i * 12}v${53 - 4 * i}L${156 + 18 * i} ${728 - 9 * i}`, gold, 2),
      ) +
      line("M150 543H367L378 532H445M158 650H432L450 663H486", gold, 2) +
      star(181, 596, 20, gold) +
      line("M183 570V622", bron, 2) +
      many(5, (i) => star([220, 278, 353, 415, 255][i], [172, 224, 98, 186, 119][i], i % 2 ? 6 : 9, cream)),
  );
  const centered = (y, s, size, tracking = 5, w = 500) =>
    ink(500, y, s, size, cream, { anchor: "middle", tracking, weight: w });
  const type =
    nightLetters(cream) +
    centered(716, "19:40", 59, 5, 330) +
    ink(370, 709, "LAST FERRY", 20, cream, { anchor: "end", tracking: 4 }) +
    ink(630, 709, "PIER  B", 20, cream, { tracking: 5 });
  const scene =
    sheet(url("sky")) +
    bind("rays", clip("horizon", rect(47, 47, 906, 390, deep), crown)) +
    bind("thin", arcs) +
    circle(500, 372, 174, gold) +
    circle(500, 372, 165, "#edbe71") +
    bind("facets", many(10, (i) => rect(370, 240 + 13 * i, 260, 2, cream, 0, 'opacity=".37"')) + stairs) +
    rect(0, 394, 1000, 406, url("sea")) +
    bind("reflection", sea) +
    tower +
    hull +
    path("M0 534H350L380 524H620L650 534H1000V800H0Z", black) +
    rect(20, 20, 960, 760, "none", 0, `stroke="${gold}" stroke-width="4"`) +
    bind("filaments", ornament) +
    type +
    grain(0.28);
  return (
    flare +
    def(
      `<filter id="metal" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter><g id="nocturne">${scene}</g>`,
    ) +
    bind("brass", '<use href="#nocturne"/>') +
    bind("silver", '<use href="#nocturne" filter="url(#metal)"/>')
  );
}

export function clay() {
  const deep = "#302467",
    magenta = "#c4393f",
    white = "#fff8ef";
  const lettering =
    ink(215, 746, "19:40", 91, deep, { face: "FNuni", weight: 923, tracking: -1, width: 216 }) +
    line("M471 688V746", "#cfbedc", 5, 'stroke-linecap="round"') +
    ink(512, 711, "Last ferry", 39, deep, { face: "FNuni", weight: 1000, tracking: -1 }) +
    ink(514, 745, "GATE  B", 28, magenta, { face: "FNuni", weight: 1000, tracking: 4 }) +
    circle(759, 719, 32, deep) +
    star(759, 719, 26, white, 4, 0.32) +
    circle(759, 719, 6, magenta);
  return (
    def(
      grad("lip", ["#ffd8ca", "#c299ca"]) +
        grad("pillow", ["#fffdf9", "#fff4ed", "#efd3dd"]) +
        '<rect x="167" y="660" width="666" height="114" data-part="card" id="token"/>',
    ) +
    bind("rounded", pic("clay-flat.webp") + bind("model", pic("clay.webp"))) +
    bind("sharp", pic("clay-block-flat.webp") + bind("block", pic("clay-block.webp"))) +
    bind("lip", '<use href="#token" fill="url(#lip)"/>') +
    '<use href="#token" fill="#fff8ef"/>' +
    bind("tag", '<use href="#token" fill="url(#pillow)" stroke="#fffaf4" stroke-width="4"/>') +
    lettering
  );
}

// The inset samples the same integer pixel coordinates as the large scene.
// Its grid stays at the origin while the print moves behind the lens.
export function pixel() {
  const paint = (power) =>
    pic("pier-" + (4 << power) + ".png", 0, 0, 1000, 800, 'style="image-rendering:pixelated"');
  const box = (x, y, w, h, c) => rect(x, y, w, h, c, 4, 'stroke="#ffecb1" stroke-width="4"');
  const lens =
    box(39, 31, 403, 370, "#100e28") +
    '<svg x="53" y="45" width="375" height="340" viewBox="0 0 88 80" preserveAspectRatio="none">' +
    bind("offset", '<use href="#quay"/>') +
    many(23, (i) => line(`M${i * 4} 0v80`, "#ffffff52", 0.23)) +
    many(21, (i) => line(`M0 ${i * 4}h88`, "#ffffff52", 0.23)) +
    "</svg>";
  return (
    '<g id="quay">' +
    paint(0) +
    [1, 2, 3].map((i) => bind("colors" + (4 << i), paint(i))).join("") +
    "</g>" +
    bind(
      "lens",
      bind("loupe", lens) +
        bind("source", box(0, 0, 88, 80, "none")) +
        '<path data-part="leader" fill="none" stroke="#ffecb1" stroke-width="3" stroke-dasharray="5 6"/>',
    )
  );
}
