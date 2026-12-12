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
const hall = (broken = false) =>
  field(ash) +
  path("M0 0H600L360 150H240Z", mist) +
  path("M0 400L240 250H360L600 400Z", paper) +
  rect(240, 150, 120, 100, ink) +
  many(6, (i) => {
    const r = (i + 1) / 6;
    return (
      rect(240 - 240 * r, 150 - 150 * r, 12 * r, 100 + 300 * r) +
      rect(360 + 228 * r, 150 - 150 * r, 12 * r, 100 + 300 * r)
    );
  }) +
  many(10, (i) =>
    line(
      `M${i * 80 - 60} ${i % 2 ? 0 : 400}L${broken ? 100 + i * 44 : 300} 200`,
      ink,
      3,
    ),
  ) +
  figure(300, 240, 65);
function scene(id, b) {
  const town = (c, w = mist) =>
    many(10, (i) => house(60 * i, 288, 58, 86 + ((i * 71) % 150), c, w));
  switch (id) {
    case 1:
      return (
        field(mist) +
        cloud(44, 75) +
        rect(0, 267, 600, 133, ash) +
        path("M0 344L600 291V400H0Z", sea) +
        pine(b ? 300 : 400, b ? 335 : 268, 1.42) +
        path(b ? "M296 334l-84 14 96 -10Z" : "M396 267l-84 14 96 -10Z")
      );
    case 2:
      return (
        field(mist) +
        group(
          b ? 200 : 300,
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
    case 3:
      return (
        field(mist) +
        rect(0, 281, 600, 119, ash) +
        group(
          b ? 39 : 0,
          0,
          1,
          dot(300, 174, 90, paper) + figure(300, 280, 78),
        ) +
        group(
          b ? 94 : 0,
          0,
          1,
          pine(89, 292, 1.2) +
            pine(511, 292, 1.2) +
            rect(178, 91, 27, 211) +
            rect(395, 91, 27, 211) +
            rect(134, 105, 332, 14) +
            path("M116 51Q300 80 484 51L455 85H145Z") +
            rect(179, 84, 242, 10, red),
        )
      );
    case 4:
      return (
        field(mist) +
        ocean +
        path("M0 49L90 80L163 194L173 222L234 260H0Z") +
        boat(b ? 224 : 480)
      );
    case 5:
      return (
        field(mist) +
        group(
          300,
          249,
          1,
          rect(-530, 0, 1060, 300, sea) +
            group(
              0,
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
            ),
          b ? 0 : -22,
        )
      );
    case 6:
      return (
        field(mist) +
        rect(0, 196, 600, 204, ash) +
        group(
          300,
          b ? 300 : 239,
          1,
          path("M-36 0V-105L-14 -134V-191H14V-134L36 -105V0Z") +
            rect(-14, -192, 28, 9, red) +
            rect(-30, -83, 60, 46, paper),
        ) +
        many(2, (i) =>
          group(
            b ? 180 + i * 240 : 201 + i * 198,
            265,
            1,
            dot(0, 0, 36, i ? red : paper) +
              path("M0 -31Q-4 -56 26 -50Z") +
              line("M0 -30L-4 -44", ink, 4),
          ),
        )
      );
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
      return (
        field(mist) +
        mountain +
        rect(0, 207, 600, 193, "#9aa98b") +
        many(13, (i) => {
          let t = ((i + 1) / 14) ** 2;
          return line(
            `M${x + (10 - x) * t} ${220 + t * 180}h${550 * t}`,
            ink,
            1 + t * 9,
          );
        }) +
        line(`M78 405L${x} 220L514 405`, ink, 7) +
        figure(400, 220, 76)
      );
    }
    case 11:
      return (
        field(mist) +
        coast +
        figure(338, 340, 107) +
        (b ? "" : path("M0 400V0H600V400H490V206A190 175 0 0 0 110 206V400Z"))
      );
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
    case 14:
      return (
        field(mist) +
        ocean +
        boat(452) +
        (b
          ? cloud(33, 56) +
            cloud(372, 116) +
            mountain +
            many(8, (i) =>
              group(
                i * 64 + 18,
                100 + ((i * 37) % 72),
                1,
                line("M0 0l12 6 12 -8", ink, 3),
              ),
            ) +
            ocean +
            group(98, 256, 0.66, group(0, -302, 1, boat(0))) +
            boat(452)
          : "")
      );
    case 17:
      return field(mist) + coast + figure(408, 349, b ? 282 : 44);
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
    case 23:
      return (
        field(mist) +
        group(
          b ? 225 : 28,
          190,
          1,
          path(
            "M-158 216L-64 82L-91 -70L12 -133L72 -91L75 -45L113 6L75 10L66 74L21 72L114 210Z",
          ) +
            path("M-12 -49L48 -88L68 -39L106 4L67 7L61 65L10 61Z", paper) +
            path("M27 -29L66 -34L39 -18Z") +
            path("M-91 97L37 88L55 124L-118 133Z", red),
        )
      );
    case 25:
      return (
        field() +
        dot(390, 167, 119, b ? ink : red) +
        path(
          "M-20 430L64 300L134 246L154 168Q173 83 252 109L306 143L477 164L368 178L294 176L240 225L232 300L333 430Z",
        ) +
        dot(244, 145, 8, paper) +
        dot(245, 145, 5) +
        path("M88 356L189 249L147 329L194 293L175 363Z", "#263733")
      );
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
      return hall(b);
    case 40: {
      let h = b ? 100 : 300;
      return (
        field(mist) +
        cloud(63, 51) +
        cloud(321, 72) +
        cloud(116, 190) +
        rect(0, h, 600, 400, sea) +
        many(12, (i) => rect((i * 157) % 550, h + 9 + i * 18, 68, 1, paper)) +
        figure(452, 361, 63)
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
    case 56:
      return group(300, 200, 1.4, group(-300, -200, 1, hall()), b ? 0 : -16);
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
export function plate(id, b = false) {
  return `<svg viewBox="0 0 600 400" aria-hidden="true" focusable="false">${scene(+id.slice(2), b)}</svg>`;
}
