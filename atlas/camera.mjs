// Coordinates in metres. The traveller stands at the origin facing +Z.
export const lessons = [
  [
    "A-008",
    "見上げる",
    "旅人の後ろに、どれだけ空が見える？",
    "高さと仰角",
    "目の高さ",
    "地面近く",
    "撮影距離4 mと画角を固定。カメラを下げながら上に向けます。",
  ],
  [
    "A-014",
    "回り込む",
    "鞄の厚みが見えるのは、どの位置？",
    "正面からの角度",
    "正面",
    "斜め45°",
    "高さと画角を固定。旅人を中心に半径4 mの円を描いて移動します。",
  ],
  [
    "A-021",
    "引き寄せる",
    "旅人の背丈を保って、灯台を大きくできる？",
    "焦点距離（35mm判換算）",
    "24 mm",
    "135 mm",
    "レンズを望遠にするほど後ろへ下がります。旅人から灯台までは奥行き方向に14 mです。",
  ],
];
const sizes =
  "焦点距離は48 mm。旅人に近づくときは、見たい部分に合わせてカメラの高さも変えます。";
const around =
  "カメラの高さと旅人までの距離は固定。足元を中心に円を描いて移動します。";
const aperture =
  "旅人の顔にピントを合わせたまま、絞りだけを変えます。ぼけは奥行きから計算した近似です。";
lessons.push(
  [
    "A-001",
    "遠くまで引く",
    "旅人よりも港の広さを伝えるには？",
    "旅人までの距離",
    "全身",
    "遠景",
    "レンズは30 mm。カメラを引いて、旅人が画面の高さの1割以下になる位置を探します。",
  ],
  [
    "A-002",
    "足元まで入れる",
    "影が見えると立ち方はどう変わる？",
    "撮影距離",
    "膝上",
    "全身",
    sizes,
  ],
  [
    "A-003",
    "手元まで入れる",
    "鞄を握る手が見えるのはいつ？",
    "撮影距離",
    "腰上",
    "膝上",
    sizes,
  ],
  [
    "A-004",
    "腰まで入れる",
    "肘が見えると、姿勢をどう読める？",
    "撮影距離",
    "胸上",
    "腰上",
    sizes,
  ],
  [
    "A-005",
    "表情に寄る",
    "港の風景はどこまで残す？",
    "撮影距離",
    "腰上",
    "顔と肩",
    sizes,
  ],
  [
    "A-006",
    "目元を切り取る",
    "視線だけで旅人の気配を残せる？",
    "撮影距離",
    "顔全体",
    "目元",
    "焦点距離は70 mm。目の高さで近づき、帽子の下の表情を切り取ります。",
  ],
  [
    "A-007",
    "目線をそろえる",
    "水平線が目の高さを通るのはいつ？",
    "仰角",
    "見上げ",
    "水平",
    "奥行き方向の距離は4 m。カメラを上げながら水平に戻します。",
  ],
  [
    "A-009",
    "足元から仰ぐ",
    "足元から見ると、顔はどこまで隠れる？",
    "仰角",
    "低い位置",
    "急な見上げ",
    "足元の左側へ近づきながら上を向きます。帽子のつばとコートの裾に注目。",
  ],
  [
    "A-010",
    "見下ろす",
    "肩越しに地面が見えるのはいつ？",
    "俯角",
    "目の高さ",
    "見下ろし",
    "カメラを持ち上げながら下を向けます。背後の海と足元の面積を比べましょう。",
  ],
  [
    "A-011",
    "真上まで上がる",
    "影だけでも立ち姿を想像できる？",
    "俯角",
    "斜め上",
    "真上",
    "旅人の腰を中心に同じ距離を保って回り込みます。真上では縦の柱が点に近づきます。",
  ],
  [
    "A-012",
    "地面すれすれで撮る",
    "靴と遠くの岸が並ぶのはいつ？",
    "仰角",
    "上向き",
    "水平",
    "カメラは地上8 cmに固定。向きだけを水平に戻します。",
  ],
  [
    "A-013",
    "正面へ戻る",
    "鞄の金具が正面に見えるのはいつ？",
    "正面からの角度",
    "斜め45°",
    "正面",
    around,
  ],
  [
    "A-015",
    "真横へ回る",
    "帽子のつばと鼻先はどう重なる？",
    "正面からの角度",
    "斜め45°",
    "真横",
    around,
  ],
  [
    "A-016",
    "背中を追う",
    "表情を隠すと、どこへ目が向く？",
    "正面からの角度",
    "正面",
    "背面",
    around,
  ],
  [
    "A-017",
    "肩越しに見る",
    "画面にもう一人の存在を感じさせるには？",
    "聞き手の位置",
    "旅人だけ",
    "肩越し",
    "撮影位置を固定し、手前の聞き手を左から画面に入れます。",
  ],
  [
    "A-018",
    "聞き手の目で見る",
    "誰の手で切符を差し出している？",
    "視点",
    "肩越し",
    "自分の目",
    "聞き手の肩の後ろから目の位置に近づきます。最後は手にした切符が視点の目印です。",
  ],
  [
    "A-019",
    "広角で近づく",
    "背景を広く見せるにはどこまで近づく？",
    "焦点距離",
    "50 mm",
    "24 mm",
    "焦点距離に合わせて前進し、旅人の中心面の倍率をそろえます。",
  ],
  [
    "A-020",
    "標準に戻す",
    "立ち姿を残しつつ、背景を整理するには？",
    "焦点距離",
    "24 mm",
    "50 mm",
    "焦点距離に合わせて後退し、旅人の中心面の倍率をそろえます。",
  ],
  [
    "A-022",
    "背景をぼかす",
    "旅人の輪郭を背景から浮かせるには？",
    "絞り",
    "F11",
    "F1.4",
    aperture,
  ],
  [
    "A-023",
    "奥まで見せる",
    "灯台の縞まで見せたいときは？",
    "絞り",
    "F1.4",
    "F11",
    aperture,
  ],
  [
    "A-024",
    "水平を崩す",
    "港が不安定に感じられるのは何度から？",
    "カメラの傾き",
    "水平",
    "18°",
    "距離と画角を固定。レンズの中心軸まわりにカメラを回します。",
  ],
);
const rad = Math.PI / 180;
export function settings(id, t, fixed = false) {
  const n = Number(id.slice(2)),
    mix = (a, b) => a + (b - a) * t;
  const c = { h: 0.93, p: 0, d: 4, a: 0, f: 34 };
  if (n === 1) return { ...c, d: 2.7 * (24 / 2.7) ** t, f: 30 };
  if (n >= 2 && n <= 5) {
    const [start, end] = [
      [2.78, 4.36],
      [2.13, 2.78],
      [1.37, 2.13],
      [2.13, 1.18],
    ][n - 2];
    const d = mix(start, end);
    return { ...c, d, h: 1.88 - d / 4, f: 48 };
  }
  if (n === 6) return { ...c, d: mix(1.53, 0.54), f: 70, h: 1.586 };
  if (n === 7) return settings("A-008", 1 - t);
  if (n === 9)
    return {
      ...c,
      h: 0.08,
      d: mix(2.24, 0.58),
      shift: -0.49 * t,
      f: 16,
      p: Math.atan(1.31 / mix(2.24, 0.58)),
    };
  if (n === 10)
    return { ...c, h: mix(1.62, 4.66), d: 4, p: -Math.atan(0.92 * t), f: 24 };
  if (n === 11) {
    const theta = mix(40, 90) * rad;
    return {
      ...c,
      h: 0.92 + 5.28 * Math.sin(theta),
      d: 5.28 * Math.cos(theta),
      p: -theta,
      f: 24,
    };
  }
  if (n === 12) return { ...c, h: 0.08, d: 1.24, p: mix(54, 0) * rad, f: 13 };
  if (n === 13) return settings("A-014", 1 - t);
  if (n === 15 || n === 16)
    return { ...c, a: (n === 15 ? mix(45, 90) : 180 * t) * rad, h: 1.05 };
  if (n === 17 || n === 18) {
    const u = n === 18 ? t : 0;
    return {
      ...c,
      d: 3.6 - 0.94 * u,
      h: 1.61,
      p: -0.11 - 0.055 * u,
      f: 38 - 10 * u,
      shift: -0.39 * u ** 7,
      listener: n === 17 ? mix(-0.847, -0.39) : -0.39,
      pov: u,
    };
  }
  if (n === 19 || n === 20) {
    const f = n === 19 ? mix(50, 24) : mix(24, 50);
    return { ...c, d: f / 8, f };
  }
  if (n === 22 || n === 23)
    return {
      ...c,
      d: 3.6,
      h: 1.25,
      f: 67,
      stop: 1.4 * (11 / 1.4) ** (n === 22 ? 1 - t : t),
    };
  if (n === 24) return { ...c, roll: t * 18 * rad };
  if (id === "A-008")
    return { h: 1.62 - 1.36 * t, p: Math.atan(0.3 * t), d: 4, a: 0, f: 24 };
  if (id === "A-014") return { h: 1.05, p: 0, d: 4, a: 45 * t * rad, f: 34 };
  const f = 24 + 111 * t;
  return { h: 0.93, p: 0, d: fixed ? 3 : f / 8, a: 0, f };
}
function mesh(cam = {}) {
  const triangles = [];
  const ink = 0x12202b,
    deep = 0x203739,
    blue = 0x425764,
    white = 0xffefc8,
    red = 0xfa431e,
    dark = 0x872719,
    wood = 0xb88457;
  const tri = (a, b, c, col) => triangles.push([a, b, c, col]);
  const quad = (a, b, c, d, col) => {
    tri(a, b, c, col);
    tri(c, d, a, col);
  };
  const shade = (c, v) =>
    (((c >> 16) * v) << 16) |
    ((((c >> 8) & 255) * v) << 8) |
    (((c & 255) * v) | 0);
  function ring(x, y, z, w, l, n = 4) {
    return Array.from({ length: n }, (_, i) => {
      const a = ((2 * i + 1) * Math.PI) / n;
      return [
        x + (w * 0.5 * Math.cos(a)) / Math.cos(Math.PI / n),
        y,
        z + (l * 0.5 * Math.sin(a)) / Math.cos(Math.PI / n),
      ];
    });
  }
  function loft(a, b, c, n = 4) {
    const u = ring(...a, n),
      v = ring(...b, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const light = Math.sin((2 * (i + 1) * Math.PI) / n - 0.76);
      quad(
        u[i],
        u[j],
        v[j],
        v[i],
        shade(c, light > 0.15 ? 1 : light > -0.4 ? 0.77 : 0.52),
      );
      if (i > 0 && j) {
        tri(v[0], v[i], v[j], c);
        tri(u[0], u[j], u[i], shade(c, 0.55));
      }
    }
  }
  function box(x, y, z, w, h, l, c, n = 4) {
    loft([x, y, z, w, l], [x, y + h, z, w, l], c, n);
  }
  if (cam.listener !== undefined) {
    const x = cam.listener,
      z = 2.66;
    if (cam.pov < 0.87) {
      box(x, 0.5, z, 0.63, 0.87, 0.33, blue, 8);
      loft([x, 1.3, z, 0.63, 0.36], [x, 1.49, z, 0.213, 0.187], blue, 8);
      box(x, 1.41, z, 0.226, 0.33, 0.261, ink, 8);
      box(x, 1.666, z, 0.34, 0.085, 0.34, deep, 10);
    }
    if (cam.pov > 0) {
      const u = cam.pov;
      const y = 0.59 + 0.78 * u;
      loft(
        [x + 0.28, 1.01, 2.56, 0.143, 0.18],
        [x + 0.27, y - 0.052, 2.2, 0.09, 0.102],
        deep,
        7,
      );
      box(x + 0.24, y - 0.088, 2.17, 0.097, 0.123, 0.09, wood, 7);
      box(x + 0.16, y, 2.149, 0.194, 0.096, 0.006, white);
      box(x + 0.107, y + 0.047, 2.154, 0.066, 0.02, 0.006, red);
      for (let j = 0; j < 4; j++)
        box(x + 0.177, y + 0.011 + j * 0.015, 2.154, 0.049, 0.004, 0.009, ink);
      box(x + 0.224, y - 0.019, 2.178, 0.031, 0.069, 0.026, wood, 7);
    }
    return triangles;
  }
  let seed = 13;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  // Distant terrain, a single low sun, water and reflected light.
  for (let j = 0; j < 3; j++) {
    const r = 80 - 17 * j;
    let prev;
    for (let i = -72; i <= 128; i++) {
      const a = i * 0.032,
        y = 3 + 3 * (2 - j) + Math.sin(a * 11 + j) * 3 + random() * 2.3;
      const pt = [Math.sin(a) * r, y, -Math.cos(a) * r];
      if (prev)
        quad(
          prev,
          pt,
          [pt[0], -2, pt[2]],
          [prev[0], -2, prev[2]],
          [0xe8a677, 0xb68877, 0x64747c][j],
        );
      prev = pt;
    }
  }
  const sun = [18, 24, -89];
  const edge = (i) => [
    sun[0] + 8 * Math.cos((i * Math.PI) / 24),
    sun[1] + 8 * Math.sin((i * Math.PI) / 24),
    sun[2],
  ];
  for (let i = 0; i < 48; i++) tri(sun, edge(i), edge(i + 1), 0xffedb7);
  for (let i = 0; i < 24; i++) {
    const x = random() * 115 - 65,
      y = 12 + random() * 20,
      z = -58;
    tri(
      [x, y, z],
      [x + random() * 17 + 1, y, z],
      [x + 6, y + random() * 0.65, z],
      0xf9e9c3,
    );
  }
  const plane = (y, x, z, w, l, col) =>
    quad([x, y, z], [x + w, y, z], [x + w, y, z + l], [x, y, z + l], col);
  plane(-0.62, -90, -90, 170, 150, 0x275468);
  for (let i = 0; i < 200; i++)
    plane(
      -0.61,
      random() * 44 - 28,
      -2 - random() * 18,
      0.1 + random() * 1.2,
      0.04,
      i % 3 ? 0x517883 : 0xe5d4a5,
    );
  // Lit windows, sawtooth sheds and masts on the opposite bank.
  for (let i = 0; i < 20; i++) {
    const x = -28 + i * 2.75,
      z = -20 - random() * 1.8,
      y = 0.42 + random() * 1.51;
    const c = [0x324754, 0x3c5460, 0x495963][i % 3];
    box(x, -0.65, z, 2.72, y + 0.65, 2, c);
    tri(
      [x - 1.36, y, z + 1],
      [x - 0.54, y + 0.51, z + 1],
      [x + 1.36, y, z + 1],
      c,
    );
    quad(
      [x - 1.4, y, z + 1.05],
      [x - 0.54, y + 0.55, z + 1.05],
      [x - 0.54, y + 0.55, z - 1],
      [x - 1.4, y, z - 1],
      deep,
    );
    quad(
      [x + 1.38, y, z + 1.05],
      [x - 0.54, y + 0.55, z + 1.05],
      [x - 0.54, y + 0.55, z - 1],
      [x + 1.38, y, z - 1],
      ink,
    );
    if (i % 4 === 0) box(x + 0.65, y, z, 0.17, 1.34, 0.18, c);
    for (let j = 0; j < 8; j++) {
      const u = x - 1.11 + 0.296 * j,
        v = z + 1.008;
      quad(
        [u, y - 0.39, v],
        [u + 0.17, y - 0.39, v],
        [u + 0.17, y - 0.16, v],
        [u, y - 0.16, v],
        random() > 0.69 ? 0xffcd79 : deep,
      );
    }
  }
  for (const x of [-12, -7.3, 5.7, 11.4]) {
    box(x, 0.39, -24, 0.17, 3.82, 0.23, blue);
    box(x, 3.85, -24, 5.6, 0.135, 0.19, blue);
    quad(
      [x - 2.8, 3.94, -24],
      [x, 5.4, -24],
      [x, 5.34, -24],
      [x - 2.67, 3.94, -24],
      blue,
    );
    quad(
      [x, 5.4, -24],
      [x + 2.8, 3.94, -24],
      [x + 2.63, 3.94, -24],
      [x, 5.34, -24],
      blue,
    );
    box(x, 3.9, -24, 0.079, 1.5, 0.1, blue);
    box(x - 2.38, 2.47, -24, 0.022, 1.42, 0.022, deep);
  }
  for (let i = 0; i < 35; i++) {
    const x = 1.67 + random() * 3,
      z = -3 - random() * 14;
    plane(
      -0.603,
      x,
      z,
      0.03 + random() * 0.62,
      0.024 + random() * 0.061,
      0xffcc85,
    );
  }
  for (let j = 0; j < 8; j++) {
    const x = -10 + j * 1.04,
      y = 5.3 + Math.sin(j * 1.8) * 0.52,
      z = -32 + j * 0.59;
    for (const sign of [-1, 1])
      tri(
        [x, y, z],
        [x + sign * 0.36, y + 0.152, z],
        [x + sign * 0.108, y + 0.119, z],
        deep,
      );
  }
  // Beacon and its gallery.
  const bx = -3.04,
    bz = -14;
  const start = triangles.length;
  box(bx, -0.64, bz, 3, 0.74, 2, deep);
  loft([bx, 0.1, bz, 1.15, 1.15], [bx, 3.68, bz, 0.68, 0.68], white, 10);
  for (const y of [1.45, 2.88]) {
    const w = 1.19 - y * 0.13;
    loft([bx, y, bz, w, w], [bx, y + 0.38, bz, w - 0.05, w - 0.05], red, 10);
  }
  box(bx, 3.67, bz, 1.1, 0.13, 1.1, ink, 12);
  box(bx, 3.8, bz, 0.65, 0.5, 0.65, red, 8);
  box(bx, 3.92, bz, 0.68, 0.24, 0.68, white, 8);
  loft([bx, 4.3, bz, 0.99, 0.99], [bx, 4.66, bz, 0.06, 0.06], ink, 10);
  box(bx, 4.6, bz, 0.04, 0.5, 0.04, ink);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    box(
      bx + 0.517 * Math.sin(a),
      3.79,
      bz + 0.517 * Math.cos(a),
      0.022,
      0.25,
      0.022,
      ink,
    );
  }
  box(bx, 4.029, bz, 1.091, 0.026, 1.091, ink, 12);
  for (let j = 0; j < 3; j++)
    box(bx, 0.54 + j * 0.94, bz + 0.55 - j * 0.062, 0.112, 0.228, 0.04, ink);
  const vertices = new Set(
    triangles.slice(start).flatMap((t) => t.slice(0, 3)),
  );
  for (const point of vertices) if (point[1] > 0) point[1] *= 0.7;
  // Quay, expansion joints, paint and bollards.
  box(0, -0.65, 4, 18, 0.65, 11, 0x8e7963);
  for (let i = -13; i < 14; i++) plane(0.002, i * 0.66, -1.5, 0.012, 10, wood);
  plane(0.003, -9, -1.34, 18, 0.09, white);
  plane(0.003, -9, 0.73, 18, 0.055, white);
  for (let i = -4; i < 5; i++) {
    const x = i * 2.1 + 1.24;
    box(x, 0, -1.18, 0.24, 0.31, 0.24, deep, 8);
    box(x, 0.25, -1.18, 0.36, 0.09, 0.36, ink, 8);
  }
  for (let i = 0; i < 4; i++) {
    const x = 2.2 + i * 2.5;
    box(x, 0, -0.92, 0.105, 3.22, 0.105, ink);
    box(x, 3.12, -0.92, 0.86, 0.08, 0.08, ink);
    box(x - 0.38, 2.91, -0.92, 0.27, 0.22, 0.26, white);
    box(x - 0.38, 3.07, -0.92, 0.32, 0.09, 0.31, ink);
  }
  // Wires traced between lamp standards.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 30; i++) {
      const pt = (k, dy) => [
        2.2 - 0.4 * k,
        3.16 + j * 0.17 - 0.68 * Math.sin((k * Math.PI) / 30) + dy,
        -0.92 - k * 0.14,
      ];
      quad(pt(i, 0), pt(i + 1, 0), pt(i + 1, 0.011), pt(i, 0.011), deep);
    }
  box(-9.8, -0.62, -5.12, 0.18, 4, 0.18, deep);
  // Tailored silhouette. Each section describes a horizontal contour.
  const cloth = 0x182738,
    lit = 0x374b56,
    black = 0x0c1620,
    brass = 0xffc77b;
  function form(c, n, ...rows) {
    for (let i = 1; i < rows.length; i++) loft(rows[i - 1], rows[i], c, n);
  }
  for (const j of [-1, 1]) {
    const x = j === 1 ? 0.095 : -0.166,
      z = j * 0.094;
    form(
      black,
      8,
      [x, 0, z + 0.055, 0.118, 0.278],
      [x, 0.054, z + 0.055, 0.118, 0.278],
      [x, 0.126, z, 0.099, 0.165],
      [x, 0.229, z, 0.108, 0.138],
    );
    form(
      cloth,
      6,
      [x, 0.16, z, 0.128, 0.145],
      [x + 0.012, 0.22, z, 0.117, 0.16],
      [x, 0.24, z, 0.13, 0.15],
      [j * 0.111, 0.485, z, 0.135, 0.17],
      [j * 0.105, 0.54, z, 0.146, 0.156],
      [j * 0.09, 0.97, 0, 0.188, 0.22],
    );
  }
  // Wind pulls the hem away from the leading foot.
  form(
    ink,
    10,
    [-0.09, 0.535, -0.076, 0.687, 0.51],
    [-0.054, 0.695, -0.037, 0.583, 0.445],
    [0, 1.083, 0, 0.37, 0.285],
    [0, 1.287, 0.01, 0.413, 0.286],
    [0, 1.37, 0, 0.455, 0.25],
    [0, 1.421, 0, 0.252, 0.183],
  );
  quad(
    [-0.16, 1.01, 0.09],
    [-0.22, 0.756, 0.11],
    [-0.516, 0.601, -0.11],
    [-0.345, 0.72, -0.19],
    black,
  );
  tri(
    [-0.211, 0.752, 0.092],
    [-0.383, 0.56, 0.082],
    [-0.212, 0.548, 0.174],
    lit,
  );
  tri([0.033, 1.07, 0.156], [0.231, 0.538, 0.126], [0.096, 0.56, 0.217], cloth);
  for (const j of [-1, 1]) {
    const x = j * 0.29;
    const arm = j < 0 ? [-0.138, 1.038, 0.19] : [0.294, 0.84, 0.116];
    const elbow = j < 0 ? [-0.294, 1.088, 0.056] : [0.273, 1.105, 0.016];
    form(
      cloth,
      7,
      [...arm, 0.104, 0.122],
      [...elbow, 0.141, 0.161],
      [j * 0.208, 1.337, 0, 0.154, 0.215],
      [j * 0.181, 1.381, 0, 0.102, 0.151],
    );
    const [u, v, w] = arm;
    box(u, v, w, 0.119, 0.06, 0.134, black, 6);
    box(u, v + 0.048, w, 0.12, 0.009, 0.135, lit, 6);
    form(
      black,
      7,
      [u, v - 0.084, w, 0.069, 0.087],
      [u, v - 0.024, w, 0.092, 0.108],
      [u, v + 0.015, w, 0.065, 0.084],
    );
    tri(
      [j * 0.192, 1.36, 0.098],
      [j * 0.081, 1.406, 0.163],
      [0.003, 1.053, 0.166],
      lit,
    );
    tri(
      [j * 0.166, 1.26, 0.128],
      [j * 0.061, 1.311, 0.178],
      [0.003, 1.053, 0.17],
      cloth,
    );
  }
  for (let i = 0; i < 4; i++)
    box(
      0.032,
      1.122 - i * 0.095,
      0.158 + i * 0.016,
      0.013,
      0.013,
      0.008,
      brass,
    );
  box(0.116, 0.906, 0.156, 0.111, 0.019, 0.022, lit);
  // Face under the brim, asymmetric planes of reflected light.
  box(0, 1.35, 0.026, 0.133, 0.21, 0.138, wood, 8);
  const headStart = triangles.length;
  form(
    0xd08758,
    10,
    [0, 1.471, 0.073, 0.092, 0.096],
    [0, 1.514, 0.03, 0.161, 0.191],
    [0, 1.589, 0.021, 0.188, 0.216],
    [0, 1.689, 0.012, 0.19, 0.214],
    [0, 1.72, 0, 0.124, 0.17],
  );
  form(
    black,
    10,
    [0, 1.467, -0.049, 0.139, 0.089],
    [0, 1.552, -0.041, 0.212, 0.163],
    [0, 1.698, -0.016, 0.215, 0.215],
  );
  for (const j of [-1, 1]) {
    box(j * 0.092, 1.534, 0.019, 0.027, 0.061, 0.037, 0xaf6441, 6);
    tri(
      [j * 0.081, 1.655, 0.097],
      [j * 0.092, 1.53, 0.058],
      [j * 0.126, 1.485, -0.013],
      black,
    );
    tri(
      [j * 0.094, 1.65, 0.08],
      [j * 0.119, 1.452, -0.085],
      [j * 0.082, 1.496, 0.034],
      cloth,
    );
    tri(
      [j * 0.012, 1.593, 0.133],
      [j * 0.085, 1.611, 0.085],
      [j * 0.059, 1.583, 0.117],
      0x663825,
    );
    quad(
      [j * 0.019, 1.59, 0.136],
      [j * 0.034, 1.595, 0.136],
      [j * 0.068, 1.593, 0.117],
      [j * 0.037, 1.585, 0.136],
      white,
    );
    box(j * 0.037, 1.585, 0.137, 0.008, 0.01, 0.003, black);
    tri(
      [j * 0.012, 1.603, 0.137],
      [j * 0.076, 1.616, 0.105],
      [j * 0.022, 1.598, 0.138],
      black,
    );
    tri(
      [0, 1.607, 0.13],
      [0, 1.548, 0.159],
      [j * 0.019, 1.544, 0.127],
      j < 0 ? 0x8d482f : 0xffbc79,
    );
  }
  tri(
    [-0.082, 1.578, 0.089],
    [-0.031, 1.549, 0.125],
    [-0.054, 1.494, 0.102],
    0xa45f43,
  );
  tri(
    [0.018, 1.581, 0.135],
    [0.074, 1.578, 0.113],
    [0.021, 1.541, 0.131],
    0xf5b677,
  );
  tri(
    [-0.027, 1.521, 0.128],
    [0.025, 1.524, 0.128],
    [0, 1.517, 0.132],
    0x6c3424,
  );
  form(
    black,
    16,
    [0, 1.623, 0.015, 0.419, 0.397],
    [0, 1.639, 0.015, 0.431, 0.4],
    [0, 1.65, 0, 0.257, 0.25],
  );
  form(
    cloth,
    10,
    [0, 1.639, 0, 0.264, 0.255],
    [0, 1.731, -0.013, 0.23, 0.227],
    [0, 1.757, -0.024, 0.204, 0.211],
  );
  box(0, 1.651, 0, 0.265, 0.035, 0.259, black, 10);
  box(0.102, 1.66, 0.079, 0.029, 0.017, 0.017, brass);
  for (const point of new Set(
    triangles.slice(headStart).flatMap((t) => t.slice(0, 3)),
  )) {
    const [x, y, z] = point;
    point[0] = x * 0.99 - z * 0.124;
    point[1] = y - 0.058 * x;
    point[2] = z * 0.99 + x * 0.124;
  }
  form(
    red,
    9,
    [0, 1.35, 0.023, 0.279, 0.343],
    [0, 1.413, 0.023, 0.355, 0.336],
    [0, 1.493, 0.02, 0.281, 0.277],
  );
  tri([-0.136, 1.46, 0.132], [0.118, 1.42, 0.194], [-0.058, 1.344, 0.19], dark);
  quad(
    [-0.061, 1.423, 0.19],
    [0.061, 1.42, 0.201],
    [0.112, 1.14, 0.191],
    [0.022, 1.188, 0.198],
    red,
  );
  quad(
    [-0.129, 1.491, 0.013],
    [-0.131, 1.412, 0.008],
    [-0.345, 1.498, -0.036],
    [-0.324, 1.545, -0.045],
    red,
  );
  tri(
    [-0.345, 1.498, -0.036],
    [-0.324, 1.545, -0.045],
    [-0.553, 1.491, -0.164],
    red,
  );
  tri(
    [-0.16, 1.426, 0.027],
    [-0.444, 1.383, -0.118],
    [-0.311, 1.463, -0.058],
    dark,
  );
  // Enamel case, brass catches and leather handle.
  const cx = 0.308;
  form(
    red,
    8,
    [cx, 0.309, 0.106, 0.186, 0.393],
    [cx, 0.334, 0.106, 0.214, 0.424],
    [cx, 0.656, 0.106, 0.214, 0.424],
    [cx, 0.686, 0.106, 0.174, 0.392],
  );
  for (const j of [-1, 1]) {
    const z = 0.106 + j * 0.119;
    box(cx, 0.313, z, 0.217, 0.37, 0.024, dark);
    box(cx + 0.11, 0.585, z, 0.009, 0.042, 0.033, brass);
    box(cx, 0.682, 0.106 + j * 0.083, 0.021, 0.091, 0.026, black);
    box(cx, 0.587, 0.106 + j * 0.214, 0.052, 0.048, 0.008, brass);
  }
  box(cx, 0.768, 0.106, 0.033, 0.026, 0.192, black);
  box(cx, 0.599, 0.106, 0.219, 0.009, 0.425, wood, 8);
  // Project solid silhouettes from the same directional light onto the pier.
  for (const [a, b, c] of triangles.slice()) {
    if (
      [a, b, c].every(([x, y, z]) => y >= 0 && z >= -1.5 && Math.abs(x) < 8)
    ) {
      const shadow = ([x, y, z]) => [x - y * 0.75, 0.007, z + y * 2.9];
      tri(shadow(a), shadow(b), shadow(c), 0x1c2931);
    }
  }
  return triangles;
}
function defocus(pixels, depth, w, h, cam) {
  const focus = cam.d - 0.13;
  const radius = (cam.f ** 2 * h) / (48 * cam.stop * (1000 * focus - cam.f));
  const tmp = pixels.slice();
  for (const vertical of [false, true]) {
    const from = vertical ? tmp : pixels,
      to = vertical ? pixels : tmp,
      step = vertical ? w : 1;
    for (let i = 0; i < depth.length; i++) {
      const extent = Math.min(24, radius * Math.abs(1 - focus * depth[i]));
      const r = Math.ceil(extent);
      if (!r) continue;
      const x = vertical ? Math.floor(i / w) : i % w;
      let count = 0,
        red = 0,
        green = 0,
        blue = 0;
      for (
        let j = Math.max(-x, -r);
        j <= Math.min(r, (vertical ? h : w) - 1 - x);
        j++
      ) {
        const k = i + j * step;
        if (Math.abs(1 - focus * depth[k]) < 0.12) continue;
        const weight = Math.abs(j) === r ? extent - r + 1 : 1;
        count += weight;
        red += weight * from[k * 4];
        green += weight * from[k * 4 + 1];
        blue += weight * from[k * 4 + 2];
      }
      if (count) {
        to[i * 4] = red / count;
        to[i * 4 + 1] = green / count;
        to[i * 4 + 2] = blue / count;
      }
    }
  }
}
let scene;
// Near-plane clipping and reciprocal-depth scan conversion. Works in Node and Canvas.
export function render(cam, w, h) {
  scene ??= mesh();
  const depth = new Float32Array(w * h),
    rgba = new Uint8ClampedArray(w * h * 4);
  const { d, a, p, f, h: eye } = cam,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cp = Math.cos(p),
    sp = Math.sin(p),
    scale = (f * h) / 24;
  function view([x, y, z]) {
    const zc = d - (sa * x + ca * z),
      v = y - eye;
    const u = ca * x - sa * z - (cam.shift || 0),
      b = v * cp - zc * sp,
      roll = cam.roll || 0;
    return [
      u * Math.cos(roll) - b * Math.sin(roll),
      u * Math.sin(roll) + b * Math.cos(roll),
      zc * cp + v * sp,
    ];
  }
  const project = ([x, y, z]) => [
    w * 0.5 + (scale * x) / z,
    h * 0.5 - (scale * y) / z,
    1 / z,
  ];
  const sun = view([18, 24, -89]),
    [sx, sy] = project(sun);
  const glow = sun[2] > 0 ? 1 / (scale * 0.26) ** 2 : 0;
  for (let y = 0; y < h; y++) {
    const t = Math.max(
      0,
      Math.min(1, (0.51 + (f / 24) * Math.sin(p) - y / h) * 1.8),
    );
    for (let k = y * w * 4; k < (y + 1) * w * 4; k += 4) {
      const light = glow
        ? Math.max(0, 1 - ((k / 4 - y * w - sx) ** 2 + (y - sy) ** 2) * glow) **
          3
        : 0;
      rgba[k] = 255 - 191 * t + 74 * light;
      rgba[k + 1] = 184 - 90 * t + 36 * light;
      rgba[k + 2] = 125 - 13 * t + 6 * light;
      rgba[k + 3] = 255;
    }
  }
  function fill(a, b, c, color) {
    if (a[1] > b[1]) [a, b] = [b, a];
    if (b[1] > c[1]) [b, c] = [c, b];
    if (a[1] > b[1]) [a, b] = [b, a];
    if (a[1] >= h || c[1] < 0 || c[1] === a[1]) return;
    const red = color >> 16,
      green = (color >> 8) & 255,
      blue = color & 255;
    for (
      let y = Math.max(0, Math.ceil(a[1] - 0.5));
      y < Math.min(h, c[1] - 0.5);
      y++
    ) {
      const v = y + 0.5,
        r = (v - a[1]) / (c[1] - a[1]),
        l = v < b[1] ? a : b,
        m = v < b[1] ? b : c,
        q = (v - l[1]) / (m[1] - l[1]);
      let x0 = a[0] + r * (c[0] - a[0]),
        z0 = a[2] + r * (c[2] - a[2]),
        x1 = l[0] + q * (m[0] - l[0]),
        z1 = l[2] + q * (m[2] - l[2]);
      if (x1 < x0) {
        const x = x0,
          z = z0;
        x0 = x1;
        x1 = x;
        z0 = z1;
        z1 = z;
      }
      const dz = (z1 - z0) / (x1 - x0);
      for (
        let x = Math.max(0, Math.ceil(x0 - 0.5));
        x < Math.min(w, x1 - 0.5);
        x++
      ) {
        const i = y * w + x,
          z = z0 + dz * (x + 0.5 - x0);
        if (depth[i] >= z) continue;
        depth[i] = z;
        rgba[i * 4] = red;
        rgba[i * 4 + 1] = green;
        rgba[i * 4 + 2] = blue;
      }
    }
  }
  const near = 0.04;
  for (const [a, b, c, col] of cam.listener === undefined
    ? scene
    : scene.concat(mesh(cam))) {
    const points = [view(a), view(b), view(c)],
      polygon = [];
    let prev = points[2];
    for (const pt of points) {
      if (pt[2] < near !== prev[2] < near) {
        const r = (near - prev[2]) / (pt[2] - prev[2]);
        polygon.push(
          project([
            prev[0] + r * (pt[0] - prev[0]),
            prev[1] + r * (pt[1] - prev[1]),
            near,
          ]),
        );
      }
      if (pt[2] >= near) polygon.push(project(pt));
      prev = pt;
    }
    for (let i = 2; i < polygon.length; i++)
      fill(polygon[0], polygon[i - 1], polygon[i], col);
  }
  if (cam.stop) defocus(rgba, depth, w, h, cam);
  return rgba;
}

export function mount(root) {
  const id = root.dataset.camera,
    low = id === "A-008",
    orbit = id === "A-014";
  const canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d", { alpha: false });
  const slider = root.querySelector("input[type=range]"),
    mode = root.querySelector("input[type=checkbox]:not(#horizon)"),
    guide = root.querySelector("#horizon");
  const buttons = root.querySelectorAll(".switch button");
  let t = 0,
    pair = false,
    frame = 0,
    timeout = 0;
  if (history.state?.camera?.id === id) {
    const state = history.state.camera;
    t = state.t;
    pair = state.pair;
    if (mode) mode.checked = state.fixed;
    if (guide) guide.checked = state.guide;
  }
  const value = () => ({
    id,
    t,
    pair,
    fixed: !!mode?.checked,
    guide: !!guide?.checked,
  });
  const label = root.querySelector("output");
  function paint(fast) {
    if (!root.isConnected) return;
    const height =
      Math.round(
        Math.min(
          fast ? 270 : 820,
          (canvas.clientWidth * (fast ? 1 : 1.85)) / 1.5,
        ) / 4,
      ) * 4;
    if (!height) return;
    const width = height * 1.5;
    const w = pair ? width / 2 : width,
      h = pair ? height / 2 : height;
    if (canvas.width !== width || canvas.height !== h) {
      canvas.width = width;
      canvas.height = h;
    }
    function show(v, x) {
      const data = render(settings(id, v, mode?.checked), w, h);
      ctx.putImageData(new ImageData(data, w, h), x, 0);
      if (guide?.checked) {
        const y = h * (0.5 + 0.3 * v);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.strokeStyle = "#fffae5";
        ctx.lineWidth = Math.max(2, h / 160);
        ctx.stroke();
        ctx.strokeStyle = "#aa321e";
        ctx.setLineDash([9, 6]);
        ctx.lineWidth = Math.max(1, h / 310);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (pair) {
      show(0, 0);
      show(1, w);
      ctx.fillStyle = "#fff6df";
      ctx.fillRect(w - 1, 0, 2, h);
    } else show(t, 0);
  }
  function update(fast = false) {
    const c = settings(id, t, mode?.checked);
    let a = low
      ? c.h.toFixed(2) + " m　仰角 " + (c.p / rad).toFixed(1) + "°"
      : orbit
        ? (c.a / rad).toFixed(1) + "°"
        : Math.round(c.f) + " mm　距離 " + c.d.toFixed(2) + " m";
    let note = low
      ? "水平線は画面の上から" +
        Math.round(50 + ((100 * c.f) / 24) * Math.tan(c.p)) +
        "%。"
      : orbit
        ? "正面から" +
          (c.a / rad).toFixed(1) +
          "°。鞄の側面と、灯台が見える位置に注目。"
        : mode?.checked
          ? "撮影位置は同じ。旅人と灯台の拡大率はともに" +
            (c.f / 24).toFixed(2) +
            "倍。"
          : "旅人の背丈はほぼ同じ。灯台の中心を通る面での倍率は元の" +
            (((c.f / 24) * 17) / (c.d + 14)).toFixed(2) +
            "倍。";
    const n = Number(id.slice(2));
    const lesson = lessons.find((l) => l[0] === id);
    if (!low && !orbit && n !== 21) {
      const angle = (v) => (v / rad).toFixed(1) + "°";
      a =
        n <= 6
          ? c.d.toFixed(2) + " m"
          : n <= 12
            ? angle(Math.abs(c.p))
            : n <= 16
              ? angle(c.a)
              : n <= 18
                ? Math.round(100 * t) + "%"
                : n <= 20
                  ? a
                  : n <= 23
                    ? "F" + Number(c.stop.toFixed(1))
                    : angle(c.roll);
      note =
        n === 1
          ? "港の中に旅人を探してみましょう。"
          : n === 6
            ? "帽子のつばと目の間の影に注目。"
            : n <= 6
              ? "画面の下端が旅人のどこを通るかに注目。"
              : n <= 12
                ? "撮影位置の高さ " + c.h.toFixed(2) + " m。"
                : n <= 16
                  ? "旅人は静止したまま、カメラだけが動きます。"
                  : n <= 18
                    ? "画面の手前に入るものを見比べてください。"
                    : n <= 20
                      ? "旅人と灯台の間隔は変わりません。"
                      : n <= 23
                        ? "67 mm相当、ピントは約3.5 m先。灯台と窓の縁に注目。"
                        : "柱の傾きと水平線の関係を見てみましょう。";
    }
    label.textContent = pair ? "左 A ／ 右 B" : a;
    root.querySelector(".observation").textContent = pair
      ? !low && !orbit && n !== 21
        ? "左は" + lesson[4] + "、右は" + lesson[5] + "。"
        : low
          ? "水平線の位置を左右で比べましょう。"
          : orbit
            ? "鞄の側面と灯台の位置を比べましょう。"
            : mode?.checked
              ? "右はその場で拡大。旅人の全身は入りません。"
              : "右は離れて撮影。旅人の背丈と灯台の幅を比べましょう。"
      : note;
    canvas.setAttribute(
      "aria-label",
      "港に立つ旅人と赤い鞄、対岸の灯台。" +
        label.textContent +
        "。" +
        root.querySelector(".observation").textContent,
    );
    root.classList.toggle("beside", pair);
    slider.value = Math.round(t * +slider.max);
    slider.setAttribute("aria-valuetext", a);
    buttons.forEach((b, i) =>
      b.setAttribute(
        "aria-pressed",
        String([!pair && t === 0, !pair && t === 1, pair][i]),
      ),
    );
    if (mode)
      root.querySelector(".conditions").textContent = mode.checked
        ? "撮影位置を固定。画角だけを狭めます。"
        : lessons[2][6];
    root.snapshot = value;
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    frame = requestAnimationFrame(() => paint(fast));
    if (fast) timeout = setTimeout(() => paint(false), 130);
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        pair = i === 2;
        t = i === 1 ? 1 : 0;
        update();
      }),
  );
  slider.oninput = () => {
    pair = false;
    t = +slider.value / +slider.max;
    update(true);
  };
  if (guide) guide.onchange = () => update();
  if (mode)
    mode.onchange = () => {
      if (!pair && t === 0) t = 1;
      update();
    };
  let origin;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    origin = [e.clientX, t];
  };
  canvas.onpointermove = (e) => {
    if (!origin || !canvas.hasPointerCapture(e.pointerId)) return;
    const change = (e.clientX - origin[0]) / (canvas.clientWidth * 0.68);
    t =
      Math.round(Math.max(0, Math.min(1, origin[1] + change)) * slider.max) /
      slider.max;
    pair = false;
    update(true);
  };
  canvas.onlostpointercapture = () => {
    origin = null;
    update();
  };
  update();
}
