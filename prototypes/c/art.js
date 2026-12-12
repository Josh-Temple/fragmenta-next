// Coordinates in the reference photograph. Each paper layer has its own depth.
const colors = [
  "#101f29",
  "#224557",
  "#426c7a",
  "#719899",
  "#a6c2bb",
  "#f8f3dc",
];
const path = (d, i = 0) => '<path fill="' + colors[i] + '" d="' + d + '"/>';
const rect = (x, y, w, h, i) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" fill="' +
  colors[i] +
  '"/>';
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function landscape(tree = false) {
  let seed = 193;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ridge = (y, i) =>
    path(
      "M-4000 250 " +
        repeat(
          500,
          (j) =>
            "L" +
            (j * 16 - 4000) +
            " " +
            (y +
              Math.sin(j * 0.24) * 15 +
              Math.sin(j * 0.09) * 18 +
              rand() * 8),
        ) +
        "V300H-4000Z",
      i,
    );
  const cloud = (x, y, w) =>
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    w +
    ')">' +
    path(
      "M-65 0l63 -5q15 -14 33 -8q8 -10 23 -8q21 -37 58 -16q9 -2 14 8q15 -3 26 12l70 6 -81 3 40 4Z",
      5,
    ) +
    "</g>";
  const sky =
    '<rect x="-4000" y="-6000" width="8000" height="6400" fill="url(#sky)"/>' +
    cloud(-39, 95, 1.27) +
    cloud(93, 110, 0.6) +
    cloud(436, 65, 1.42) +
    cloud(326, 94, 0.55) +
    ridge(146, 4) +
    ridge(170, 3) +
    path(
      "M199 55q7 -2 12 3q5 -7 13 -7q-8 2 -12 10ZM176 69q6 0 9 3q4 -5 10 -4l-10 6ZM232 73l7 2 7 -4 -7 6Z",
      1,
    );
  if (tree) {
    let leaves = repeat(380, (j) => {
      let a = j * 2.4,
        r = Math.sqrt(rand()),
        x = Math.cos(a) * 117 * r,
        y = Math.sin(a) * 24 * r + Math.sin(x * 0.065) * 15 + x * 0.12;
      return (
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        (4 + rand() * 8) +
        '" fill="' +
        colors[y < -17 ? 2 : rand() < 0.85 ? 0 : 1] +
        '"/>'
      );
    });
    return [
      sky +
        path("M0 166 Q110 109 246 121T600 88V400H0Z", 4) +
        repeat(850, () =>
          rect(rand() * 600, 166 + rand() * 240, rand() * 10, 1, 3),
        ),
      path(
        "M-42 165Q-2 124 -20 78L-76 41 -82 14 -64 39 -21 58 -5 38 -2 9 10 45 57 24 76 0 63 33 0 69Q12 111 -17 159L39 168 -82 168Z",
      ) + leaves,
    ];
  }
  const crane = (x, y, s) =>
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    s +
    ')" fill="none" stroke="#365d69"><path stroke-width="3" d="M-14 0L0 -69 12 0M-24 -53L74 -105"/><path d="M-22 -53L-1 -90 74 -105V-65M0 -90V-53L-21 -50M-7 -24H6L-5 -41H4"/>' +
    rect(-15, -59, 25, 11, 2) +
    "</g>";
  const sheds = repeat(35, (j) => {
    let x = 384 + (j - 17) * 260;
    if (x == 124) return "";
    return (
      '<g transform="translate(' +
      x +
      ' 0)">' +
      path("M0 208V143L52 117H220L260 145V208Z", 1) +
      path("M0 143L52 118 104 143V208H0Z", 2) +
      path("M-6 144L52 114H219L269 144H103L52 120Z") +
      rect(27, 163, 50, 45, 0) +
      rect(30, 166, 42, 42, 1) +
      repeat(
        8,
        (k) =>
          rect(111 + k * 19, 154, 14, 10, 4) +
          rect(111 + k * 19, 158, 14, 1, 1) +
          rect(117 + k * 19, 154, 1, 10, 1) +
          rect(111 + k * 19, 175, 14, 33, 0),
      ) +
      rect(46, 131, 12, 6, 1) +
      "</g>"
    );
  });
  const boat =
    path("M117 205H234L218 219H126Z") +
    path("M129 205V187H151V175H193L207 199H227V205Z", 5) +
    rect(148, 173, 47, 3, 0) +
    rect(167, 147, 2, 27, 0) +
    rect(159, 155, 18, 2, 0) +
    repeat(4, (j) => rect(155 + j * 10, 179, 7, 6, 1)) +
    rect(134, 192, 64, 5, 2);
  const port =
    crane(76, 201, 1.22) +
    crane(10, 201, 0.78) +
    crane(522, 192, 1.39) +
    sheds +
    rect(-4000, 205, 8000, 10, 0) +
    boat;
  const water =
    '<rect x="-4000" y="214" width="8000" height="6000" fill="url(#water)"/>' +
    repeat(175, (j) =>
      rect(
        rand() * 1020 - 200,
        215 + rand() ** 2 * 150,
        rand() * 55,
        rand() * 2,
        [1, 3, 4, 5][j % 4],
      ),
    );
  const dock =
    path("M-4000 170L435 304 720 840H-4000Z") +
    path("M-10 285L435 304 485 400H-10Z") +
    path("M-10 285L435 304 444 324 -10 306Z", 1) +
    path("M-10 285L435 304 436 307 -10 289Z", 3) +
    path("M35 254h42v7l-7 3v17l12 4v6H30v-6l12-4v-17l-7-3Z") +
    path("M97 299l203 -19 24 4 -120 18Z");
  const person =
    path(
      "M292 118q-13 2 -9 22l4 7 -2 10 -12 8 -8 47 6 5 -6 24 14 3 2 35 -2 4h16l1-6 -1-36h5l7 36 1 6h22q0-5-11-8l-3-41 12-5 -9-47 -8-22 -10-6 2-7 7-1 1-10 10-2 -11-4q-3-13-18-12Z",
    ) +
    path("M286 155l11 4 -12 37 2 31 -16 9 7-35 -3-28Z", 1) +
    '<path fill="#ee4b20" d="M290 155l3 1 -15 50 -3-1ZM258 202l24 -4 6 29 -26 4Z"/><path fill="#ff7835" d="M258 202l23-4 2 9 -23 4Z"/>';
  return [sky, water, port, dock, person];
}
const harbor = landscape(),
  pine = landscape(true);
function plate(id, tree) {
  return (
    '<svg viewBox="0 0 600 400" role="img" aria-label="' +
    id +
    (tree ? " 堤防の一本松" : " 渡し場。鞄を持つ旅人と対岸の倉庫") +
    '">' +
    (tree ? pine : harbor)
      .map((v, j) => '<g id="' + id + j + '">' + v + "</g>")
      .join("") +
    '<path class="grid" d="M200 0V400M400 0V400M0 133.333H600M0 266.667H600" stroke="white" stroke-dasharray="6 4" stroke-width="2"/></svg>'
  );
}
