// A and B share a 600 × 400 print area. Only the parameter named in the caption changes.
const ink = "#132725",
  red = "#c33b21",
  paper = "#faf1da",
  mist = "#b9c7b7",
  sea = "#527b79",
  ash = "#869c94";
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const rect = (x, y, w, h, c = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const dot = (x, y, r, c = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path = (d, c = ink) => `<path d="${d}" fill="${c}"/>`;
const line = (d, c = ink, w = 2) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const group = (x, y, s, z, deg = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">${z}</g>`;
const field = (c = paper) => rect(0, 0, 600, 400, c);
const mountain =
  path(
    "M-5 196L45 155L64 161L117 130L166 159L210 143L247 171L318 127L350 140L435 96L475 123L501 112L610 147V300H-5Z",
    mist,
  ) +
  path("M0 191L104 168L221 193L302 173L385 196L510 152L600 183V250H0Z", ash);
const waves = many(29, (i) =>
  rect(
    (i * 137) % 590,
    233 + ((i * 67) % 147),
    7 + ((i * 17) % 65),
    i % 4 ? 1 : 3,
    i % 3 ? mist : ink,
  ),
);
const ocean = rect(0, 220, 600, 180, sea) + waves;
const coast =
  dot(145, 124, 63, "#fff9e5") +
  mountain +
  ocean +
  path("M0 282L405 353L600 329V400H0Z");
const figure = (x, y, h, c = red) =>
  group(
    x,
    y,
    h / 100,
    path("M-10 -42L-12 0H-4L0 -37L8 0H16L8 -46Z") +
      path("M-6 -84L-12 -78L-20 -32L12 -34L16 -66L8 -82Z", c) +
      path("M3 -81L14 -69L16 -39L5 -33Z") +
      path("M-9 -98L3 -100L9 -92L6 -84L-4 -82L-9 -90Z") +
      rect(-15, -94, 30, 3) +
      line("M-10 -73L11 -53", paper, 1.2) +
      rect(5, -56, 12, 10, ink),
  );
const lowFigure =
  path("M243 355L276 219H316L355 355H322L296 250L277 355Z") +
  path("M281 118L318 116L341 244H239Z", red) +
  path("M301 119L322 130L344 230L316 237Z") +
  path("M278 86L310 81L318 101L308 117H284Z") +
  rect(266, 92, 66, 6) +
  line("M280 138L321 198", paper, 4) +
  rect(309, 184, 31, 29);
const pine = (x, y, s = 1, c = ink) =>
  group(
    x,
    y,
    s,
    path(
      "M-4 0L0 -52L-27 -82L0 -62L3 -108L10 -88L37 -101L9 -78L6 -42L28 -61L8 -32L6 0Z",
      c,
    ) +
      many(37, (i) => {
        let t = i * 2.4,
          r = 12 + 45 * Math.sqrt(i / 36);
        return dot(
          r * Math.cos(t),
          -95 + r * Math.sin(t) * 0.48,
          8 + ((i * 11) % 17),
          c,
        );
      }),
  );
const cloud = (x, y) =>
  group(x, y, 1, path("M0 0L19 -7H40L61 -17L87 -14L100 -6L155 0Z", paper));
const boat = (x) =>
  group(
    x,
    302,
    1,
    path("M-40 -8L35 -8L23 2H-27Z", red) +
      rect(-4, -53, 2, 45) +
      path("M-7 -51L-8 -11H-34Z", paper) +
      rect(-30, 6, 66, 2),
  );
const tower = (x, y, s, c) =>
  group(
    x,
    y,
    s,
    rect(-22, -80, 44, 80, c) +
      path("M-27 -80L0 -120L27 -80Z", c) +
      dot(0, -55, 13, paper) +
      line("M0 -65V-55L8 -52", c, 3),
  );
const house = (x, y, w, h, c, windows = paper) =>
  group(
    x,
    y,
    1,
    rect(0, -h, w, h, c) +
      path(`M0 ${-h}l${w * 0.4} -14h${w * 0.6}v14Z`, c) +
      many(3, (i) => rect(w * (0.1 + i * 0.28), -h + 10, w * 0.14, 7, windows)),
  );
// The same edges draw the corridor and its construction lines. Extend
// only the four visible corners to their model-space vanishing points.
function hall(broken = false, mark) {
  const corners = [
    [0, 0],
    [600, 0],
    [600, 400],
    [0, 400],
  ];
  const ends = (broken ? [225, 375, 320, 280] : [300, 300, 300, 300]).map(
    (x) => [x, 200],
  );
  const at = (i, t) => corners[i].map((v, k) => v + t * (ends[i][k] - v));
  const back = corners.map((_, i) => at(i, 0.8));
  if (mark)
    mark(
      corners.map((p, i) => `M${p}L${back[i]}`).join("") +
        (broken ? ends : [ends[0]]).map(([x, y]) => ring(x, y, 9)).join(""),
      ends.map((v, i) => `M${back[i]}L${v}`).join(""),
    );
  const panel = (i, j, c) =>
    path(`M${corners[i]}L${back[i]}L${back[j]}L${corners[j]}Z`, c);
  return (
    field(ash) +
    panel(0, 1, mist) +
    panel(2, 3, paper) +
    path("M" + back.join("L") + "Z") +
    many(6, (i) => {
      const t = (i * 0.8) / 6;
      return [0, 1]
        .map((j) => line(`M${at(j, t)}L${at(3 - j, t)}`, ink, 22 * (1 - t)))
        .join("");
    }) +
    many(4, (i) => {
      const x = 90 + i * 140;
      const end = ends[x < 300 ? 0 : 1][0];
      return line(`M${x} 0L${x * 0.2 + end * 0.8} 160`, ink, 3);
    }) +
    figure(300, 240, 65)
  );
}
const ring = (x, y, r) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`;
const span = (x1, x2, y) => `M${x1} ${y - 9}v18m0 -9H${x2}m0 -9v18`;
const corners = (x, y, w, h, l = 12) =>
  `M${x} ${y + l}v-${l}h${l} M${x + w - l} ${y}h${l}v${l} M${x + w} ${y + h - l}v${l}h-${l} M${x + l} ${y + h}h-${l}v-${l}`;
const cycle = group(
  -46,
  0,
  1,
  line("M-28 -30a28 28 0 1 0 56 0a28 28 0 1 0 -56 0", ink, 5) +
    line("M64 -30a28 28 0 1 0 56 0a28 28 0 1 0 -56 0", ink, 5) +
    line(
      "M0 -30L36 -33L67 -65L28 -64L0 -30M28 -64L36 -33M66 -76L92 -30M69 -75H82",
      ink,
      5,
    ) +
    path("M15 -86L50 -114L67 -103L31 -70Z", red) +
    line("M24 -77L50 -61L37 -33M58 -104L79 -76", ink, 9) +
    dot(71, -114, 11),
);
const profile = (x) =>
  group(
    x,
    190,
    1,
    path(
      "M-158 216L-64 82L-91 -70L12 -133L72 -91L75 -45L113 6L75 10L66 74L21 72L114 210Z",
    ) +
      path("M-12 -49L48 -88L68 -39L106 4L67 7L61 65L10 61Z", paper) +
      path("M27 -29L66 -34L39 -18Z") +
      path("M-91 97L37 88L55 124L-118 133Z", red),
  );
function scene(id, b, mark) {
  const town = (c, w = mist) =>
    many(10, (i) => house(60 * i, 288, 58, 86 + ((i * 71) % 150), c, w));
  switch (id) {
    case 1: {
      const x = b ? 300 : 400,
        y = b ? 335 : 268,
        size = 1.42;
      const horizon = (400 * 2) / 3;
      mark(
        ring(x, y - 95 * size, 17),
        `M200 0V400M400 0V400M0 ${400 / 3}H600M0 ${horizon}H600`,
      );
      return (
        field(mist) +
        cloud(44, 75) +
        rect(0, horizon, 600, 400 - horizon, ash) +
        path("M0 344L600 291V400H0Z", sea) +
        pine(x, y, size) +
        path(`M${x - 4} ${y - 1}l-84 14 96 -10Z`)
      );
    }
    case 2: {
      const x = b ? 200 : 300;
      mark(`M${x} 44V378`, "M300 0V400");
      return (
        field(mist) +
        group(
          x,
          200,
          1,
          path("M-138 200L-112 99L-42 72L-37 28H37L42 72L112 99L138 200Z") +
            path(
              "M-59 -77L-41 -118L17 -132L57 -91L52 1L18 57H-21L-54 9Z",
              paper,
            ) +
            path("M0 -118L57 -91L52 1L18 57L-1 57L10 -7L-6 -7Z", ash) +
            path(
              "M-59 -12L-69 -91L-43 -137L29 -142L69 -98L57 -30L36 -86L-44 -72Z",
            ) +
            line("M-40 -36h22M18 -36h22M-10 19h20", ink, 5) +
            path("M-42 72L0 121L42 72L12 157H-10Z", red),
        )
      );
    }
    case 3: {
      const gate = b ? 94 : 0,
        traveler = b ? 39 : 0;
      mark(
        `M${300 + gate} 34V361` + span(89 + gate, 511 + gate, 316),
        `M${300 + traveler} 80V362`,
      );
      return (
        field(mist) +
        rect(0, 281, 600, 119, ash) +
        group(traveler, 0, 1, dot(300, 174, 90, paper) + figure(300, 280, 78)) +
        group(
          gate,
          0,
          1,
          pine(89, 292, 1.2) +
            `<g transform="translate(600 0) scale(-1 1)">${pine(89, 292, 1.2)}</g>` +
            rect(178, 91, 27, 211) +
            rect(395, 91, 27, 211) +
            rect(134, 105, 332, 14) +
            path("M116 51Q300 80 484 51L455 85H145Z") +
            rect(179, 84, 242, 10, red),
        )
      );
    }
    case 4: {
      const x = b ? 286 : 480,
        edge = 234;
      mark(span(edge, x - 40, 326), `M${edge} 260V326M${x - 40} 294V326`);
      return (
        field(mist) +
        ocean +
        path(`M0 49L90 80L163 194L173 222L${edge} 260H0Z`) +
        boat(x)
      );
    }
    case 5: {
      const tilt = b ? 0 : -22;
      const rise = 300 * Math.tan((tilt * Math.PI) / 180);
      mark(`M0 ${249 - rise}L600 ${249 + rise}`, "M0 249H600");
      return (
        field(mist) +
        group(300, 249, 1, rect(-530, 0, 1060, 300, sea) + cycle, tilt)
      );
    }
    case 6: {
      const base = b ? 301 : 226;
      const fruit = [190, 410];
      mark(
        `M${fruit[0]} 301L300 ${base}L${fruit[1]} 301` + ring(300, base, 8),
        span(fruit[0], fruit[1], 301),
      );
      return (
        field(mist) +
        rect(0, 196, 600, 204, ash) +
        group(
          300,
          base,
          1,
          path("M-36 0V-105L-14 -134V-191H14V-134L36 -105V0Z") +
            rect(-14, -192, 28, 9, red) +
            rect(-30, -83, 60, 46, paper),
        ) +
        many(2, (i) =>
          group(
            fruit[i],
            265,
            1,
            dot(0, 0, 36, i ? red : paper) +
              path("M0 -31Q-4 -56 26 -50Z") +
              line("M0 -30L-4 -44", ink, 4),
          ),
        )
      );
    }
    case 7:
      return (
        field() +
        many(18, (i) =>
          b
            ? rect(i * 33.333, 0, 14, 400)
            : group(300, 200, 1, path("M0 0L-30 -440H35Z"), 20 * i),
        ) +
        dot(300, 200, 54, red)
      );
    case 8:
      return (
        field(mist) +
        mountain +
        rect(0, 199, 600, 201, ash) +
        path(
          b
            ? "M337 199L104 400H332L343 199Z"
            : "M337 199C-34 245 548 257 104 400H332C697 241 4 253 343 199Z",
          paper,
        ) +
        house(324, 199, 32, 21, red)
      );
    case 9:
      return (
        field(mist) +
        cloud(228, 92) +
        rect(0, 296, 600, 104) +
        figure(422, 296, 92) +
        (b ? "" : house(0, 300, 160, 350, ink))
      );
    case 10: {
      const x = b ? 165 : 400;
      const rails = `M78 405L${x} 220L514 405`;
      mark(rails + ring(x, 220, 14), b ? "M400 143V249" : "");
      return (
        field(mist) +
        mountain +
        rect(0, 207, 600, 193, "#9aa98b") +
        many(13, (i) => {
          const t = ((i + 1) / 14) ** 2;
          return line(
            `M${x + (40 - x) * t} ${220 + t * 185}h${512 * t}`,
            ink,
            1 + t * 9,
          );
        }) +
        line(rails, ink, 7) +
        figure(400, 220, 76)
      );
    }
    case 11: {
      const inside = "V206A190 175 0 0 0 110 206V400",
        arch = "M490 400" + inside;
      mark(b ? "" : arch, b ? arch : "");
      return (
        field(mist) +
        coast +
        figure(338, 340, 107) +
        (b ? "" : path("M0 400V0H600V400H490" + inside + "Z"))
      );
    }
    case 12:
      return (
        field(mist) +
        ocean +
        group(
          b ? 400 : 371,
          b ? 133 : 153,
          1,
          path("M-22 114L-10 0H10L22 114Z", paper) +
            rect(-13, 0, 26, 12, red) +
            path("M-19 -6L0 -21L19 -6Z") +
            rect(-15, 17, 30, 10) +
            path("M-100 118L-16 97L94 118Z"),
        )
      );
    case 13:
      return (
        field(mist) +
        rect(0, 304, 600, 100, ash) +
        tower(401, 303, b ? 2 : 0.86, b ? red : ash) +
        figure(180, 343, 248)
      );
    case 14: {
      const hull = 452,
        clouds = [33, 372];
      const left = b ? clouds[0] + 155 : 0,
        right = b ? clouds[1] : 600;
      mark(
        corners(hull - 48, 239, 96, 80),
        `M${left + 10} 12H${right - 10}V${b ? 88 : 210}H${left + 10}Z`,
      );
      return (
        field(mist) +
        (b
          ? cloud(clouds[0], 56) +
            cloud(clouds[1], 78) +
            mountain +
            many(8, (i) =>
              group(
                i * 64 + 18,
                100 + ((i * 37) % 72),
                1,
                line("M0 0l12 6 12 -8", ink, 3),
              ),
            )
          : "") +
        ocean +
        (b ? group(98, 256, 0.66, group(0, -302, 1, boat(0))) : "") +
        boat(hull)
      );
    }
    case 17: {
      const height = b ? 282 : 44;
      mark(
        `M481 349h18m-9 0V${349 - height}m-9 0h18`,
        `M408 349H490M408 ${349 - height}H490`,
      );
      return field(mist) + coast + figure(408, 349, height);
    }
    case 20:
      return (
        field(mist) +
        rect(0, 292, 600, 108, ash) +
        many(b ? 16 : 8, (i) =>
          house(37 * i, 292, 35, 79 + ((i * 71) % 140), i % 2 ? ink : sea),
        ) +
        figure(453, 338, 96)
      );
    case 21:
      return (
        field(mist) +
        rect(0, 260, 600, 140, ash) +
        figure(300, 265, 76) +
        many(6, (i) =>
          rect(
            b ? [30, 76, 194, 350, 417, 521][i] : 33 + i * 100,
            0,
            b ? [12, 80, 40, 56, 75, 12][i] : 34,
            400,
          ),
        )
      );
    case 22:
      return (
        field(mist) +
        many(7, (i) =>
          group(
            60 + 80 * i,
            210,
            1,
            path("M-39 0Q0 -75 39 0Z", !b && i === 4 ? red : ink) +
              line("M0 -42V53q0 16 13 7", ink, 3),
            !b && i === 4 ? 22 : 0,
          ),
        )
      );
    case 23: {
      const x = b ? 225 : 28;
      mark(span(x + 113, 594, 196), `M${x + 113} 196V245`);
      return field(mist) + profile(x);
    }
    case 25: {
      const cx = 390,
        cy = 167,
        radius = 119;
      // Intersections of the two sloping contours with the background disc.
      function contact([x, y], [u, v]) {
        const dx = u - x,
          dy = v - y;
        const a = dx * dx + dy * dy,
          h = (x - cx) * dx + (y - cy) * dy;
        const c = (x - cx) ** 2 + (y - cy) ** 2 - radius ** 2;
        const t = (-h + Math.sqrt(h * h - a * c)) / a;
        return [x + dx * t, y + dy * t];
      }
      const tip = [477, 164],
        upper = [306, 143],
        lower = [294, 176];
      const beak = [upper, tip, [368, 178], lower].join("L");
      mark(
        ring(...tip, 16),
        `M${contact(upper, [252, 109])}L${beak}L${contact(lower, [240, 225])}`,
      );
      return (
        field() +
        dot(cx, cy, radius, b ? ink : red) +
        path(
          "M-20 430L64 300L134 246L154 168Q173 83 252 109L" +
            beak +
            "L240 225L232 300L333 430Z",
        ) +
        dot(244, 145, 8, paper) +
        dot(245, 145, 5) +
        path("M88 356L189 249L147 329L194 293L175 363Z", "#263733")
      );
    }
    case 27:
      return (
        field() +
        many(12, (i) =>
          dot(
            125 + (i % 6) * 70 + (b ? 0 : i % 6 < 3 ? -45 : 45),
            165 + Math.floor(i / 6) * 70,
            23,
          ),
        )
      );
    case 28:
      return (
        field() +
        many(15, (i) => {
          let x = 110 + (i % 5) * 95,
            y = 100 + Math.floor(i / 5) * 100;
          return !b && [1, 6, 8, 13].includes(i)
            ? rect(x - 28, y - 28, 56, 56, red)
            : dot(x, y, 29);
        })
      );
    case 29:
      return (
        field() +
        many(4, (i) =>
          group(
            i % 2 ? 393 : 207,
            i < 2 ? 107 : 293,
            1,
            path("M0 0H72A72 72 0 1 0 0 72Z"),
            [0, 90, 270, 180][i] + (b ? 180 : 0),
          ),
        )
      );
    case 37:
      return hall(b, mark);
    case 40: {
      const h = b ? 100 : 300;
      mark(`M0 ${h}H600`);
      return (
        field(mist) +
        cloud(63, 51) +
        cloud(321, 72) +
        rect(0, h, 600, 400 - h, sea) +
        many(15, (i) => {
          const x = (i * 157) % 550;
          const y = 113 + i * 19;
          return y > h + 6 ? path(`M${x} ${y}l2 -6 2 6 7 -5 -4 5Z`, ash) : "";
        }) +
        path("M0 372L600 336V400H0Z", ash) +
        path("M454 362l-44 5 53 -4Z") +
        figure(452, 361, 78)
      );
    }
    case 41:
      return (
        field() +
        mountain +
        rect(0, 240, 600, 160, sea) +
        figure(362, 272, 83) +
        (b
          ? ""
          : pine(90, 355, 2) +
            rect(0, 331, 600, 15) +
            many(6, (i) => rect(i * 112, 310, 14, 90)))
      );
    case 49:
      return (
        field(mist) +
        group(
          300,
          201,
          b ? 6 : 1,
          group(
            -300,
            -201,
            1,
            town(ash) +
              rect(0, 288, 600, 112, paper) +
              tower(168, 288, 1.32, sea) +
              figure(300, 291, 101),
          ),
        )
      );
    case 54:
      return (
        field(mist) +
        cloud(42, 67) +
        rect(0, b ? 106 : 331, 600, 345, ash) +
        (b ? figure(300, 355, 274) : lowFigure)
      );
    case 56: {
      const tilt = b ? 0 : -16;
      const angle = (tilt * Math.PI) / 180;
      const rotate = (x, y) => [
        300 + x * Math.cos(angle) - y * Math.sin(angle),
        200 + x * Math.sin(angle) + y * Math.cos(angle),
      ];
      const [left, top] = rotate(-84, -56);
      mark(
        `M${rotate(84, -56)}L${left} ${top}L${rotate(-84, 56)}`,
        `M0 ${top}H600M${left} 0V400`,
      );
      return group(300, 200, 1.4, group(-300, -200, 1, hall()), tilt);
    }
    case 61: {
      let c = b ? "#777e78" : "#101010";
      return (
        field(b ? "#a6aaa5" : "#fff") +
        house(0, 302, 231, 204, c, c) +
        pine(448, 288, 1.9, c) +
        path("M0 280H236L138 400H0ZM351 280H600V400H515Z", c) +
        figure(294, 321, 119)
      );
    }
    case 65:
      return (
        field(b ? mist : "#0b181a") +
        town(b ? ash : "#142827", b ? paper : "#263532") +
        rect(0, 288, 600, 112, b ? sea : ink) +
        rect(350, 77, 6, 231) +
        rect(259, 77, 98, 6) +
        path("M255 87L157 322H396L288 87Z", "#ffe3a848") +
        rect(251, 81, 40, 9, paper) +
        figure(265, 321, 111)
      );
    case 67:
      return (
        field(mist) +
        town(b ? ink : ash, b ? paper : mist) +
        rect(250, 117, 100, 171, paper) +
        figure(299, 292, 126)
      );
    case 68:
      return (
        field(mist) +
        dot(94, 80, 43, paper) +
        rect(0, 212, 600, 188, paper) +
        path(
          b ? "M342 290H375L187 358H154Z" : "M342 290H375L563 358H530Z",
          ash,
        ) +
        path("M98 285L237 335H254L112 285Z", ash) +
        rect(342, 132, 33, 158) +
        figure(106, 285, 121)
      );
    case 70: {
      const r = b ? 200 : 420;
      return (
        field() +
        rect(r, 0, b ? 200 : 150, 400) +
        rect(b ? 400 : 570, 0, b ? 200 : 30, 400, red)
      );
    }
    case 72:
      return (
        field() +
        (b ? "<g>" : '<g style="filter:blur(5px)">') +
        many(3, (i) =>
          group(
            0,
            0,
            1,
            many(5, (j) =>
              house(
                -65 + 139 * j + i * 34,
                337,
                133,
                120 + (2 - i) * 55 + ((j * 41) % 49),
                b ? ink : [mist, ash, sea][i],
                b ? paper : mist,
              ),
            ),
          ),
        ) +
        "</g>" +
        rect(326, 104, 58, 266, red)
      );
    case 88:
      return (
        field(mist) +
        rect(0, 310, 600, 90, sea) +
        many(4, (i) =>
          group(
            62 + i * 94,
            292 + (i % 2) * 36,
            1,
            `<g transform="scale(${b && i % 2 ? -1 : 1} 1)">` +
              path("M-33 0L-25 -104L10 -93L19 0Z") +
              dot(0, -121, 22) +
              path("M16 -128L33 -115H15Z") +
              dot(12, -125, 3, paper) +
              "</g>",
          ),
        ) +
        figure(498, 301, 167)
      );
    default:
      throw Error("Missing plate " + id);
  }
}
export function plate(id, b = false, annotated = false) {
  let overlay = "";
  function mark(solid, dashed = "") {
    if (!annotated) return;
    const paths = [solid, dashed]
      .map((d, i) =>
        d
          ? `<path d="${d}" vector-effect="non-scaling-stroke" ${i ? 'stroke-dasharray="6 5"' : ""}/>`
          : "",
      )
      .join("");
    overlay = `<g class="marks" fill="none" stroke-linejoin="round">
      <g stroke="#102622" stroke-width="3.5" opacity=".8">${paths}</g>
      <g stroke="#fff6ba" stroke-width="1.6">${paths}</g>
    </g>`;
  }
  const image = scene(+id.slice(2), b, mark);
  if (annotated && !overlay) throw Error("Missing guide " + id);
  return `<svg viewBox="0 0 600 400" aria-hidden="true" focusable="false">${image}${overlay}</svg>`;
}

// Companion prints for the choices at the foot of the index. These have no
// catalogue ID. Each pair keeps one subject and tests a different decision.
export function choicePrint(key, second) {
  let art;
  switch (key) {
    case "center": {
      const trees =
        pine(72, 290, 0.84) +
        `<g transform="translate(${second ? 600 : 282} 0) scale(-1 1)">${pine(72, 290, 0.84)}</g>`;
      art =
        field(mist) +
        rect(0, 271, 600, 129, ash) +
        dot(300, 163, 100, paper) +
        trees +
        figure(300, 344, 160);
      break;
    }
    case "space":
      art = field(mist) + profile(second ? 204 : 440);
      break;
    case "lines":
      art =
        field(mist) +
        cloud(40, 65) +
        (second
          ? path("M0 400L355 238H447L591 400Z", ash) +
            line("M0 400L355 238M591 400L447 238", ink, 7)
          : path("M0 375L600 170V400H0Z", ash) +
            line("M0 375L600 170", ink, 7)) +
        group(
          401,
          238,
          0.86,
          cycle,
          second ? 0 : (Math.atan2(-205, 600) * 180) / Math.PI,
        );
      break;
    default:
      throw Error("Unknown comparison " + key);
  }
  return `<svg viewBox="0 0 600 400" aria-hidden="true" focusable="false">${art}</svg>`;
}
