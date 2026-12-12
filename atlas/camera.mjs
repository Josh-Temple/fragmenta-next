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
const rad = Math.PI / 180;
export function settings(id, t, fixed = false) {
  if (id === "A-008")
    return { h: 1.62 - 1.36 * t, p: Math.atan(0.3 * t), d: 4, a: 0, f: 24 };
  if (id === "A-014") return { h: 1.05, p: 0, d: 4, a: 45 * t * rad, f: 34 };
  const f = 24 + 111 * t;
  return { h: 0.93, p: 0, d: fixed ? 3 : f / 8, a: 0, f };
}
function mesh() {
  const triangles = [];
  const ink = 0x102125,
    deep = 0x203739,
    blue = 0x386264,
    white = 0xffefc8,
    red = 0xda4320,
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
  let seed = 13;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  // Distant terrain, a single low sun, water and reflected light.
  for (let j = 0; j < 3; j++) {
    const r = 80 - 17 * j;
    let prev;
    for (let i = -70; i <= 100; i++) {
      const a = i * 0.032,
        y = 3 + 3 * (2 - j) + Math.sin(a * 11 + j) * 3 + random() * 2.3;
      const pt = [Math.sin(a) * r, y, -Math.cos(a) * r];
      if (prev)
        quad(
          prev,
          pt,
          [pt[0], -2, pt[2]],
          [prev[0], -2, prev[2]],
          [0xc4c1a2, 0x90a79a, 0x65898a][j],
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
  for (let i = 0; i < 48; i++) tri(sun, edge(i), edge(i + 1), 0xfff0bf);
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
  plane(-0.62, -90, -90, 170, 150, 0x40777a);
  for (let i = 0; i < 200; i++)
    plane(
      -0.61,
      random() * 44 - 28,
      -2 - random() * 18,
      0.1 + random() * 1.2,
      0.04,
      i % 3 ? 0x7b9d90 : 0xe5d4a5,
    );
  for (let i = 0; i < 28; i++) {
    const x = i * 1.6 - 23,
      y = 0.8 + random() * 2;
    box(x, -0.64, -19, 1.54, y, 3, blue);
    box(x, y - 0.64, -19, 1.72, 0.15, 3.2, deep);
    for (let j = -1; j < 2; j++)
      box(
        x + j * 0.41,
        y - 1.18,
        -17.48,
        0.24,
        0.26,
        0.02,
        i % 4 ? ink : white,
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
  const vertices = new Set(
    triangles.slice(start).flatMap((t) => t.slice(0, 3)),
  );
  for (const point of vertices) if (point[1] > 0) point[1] *= 0.7;
  // Quay, expansion joints, paint and bollards.
  box(0, -0.65, 4, 18, 0.65, 11, 0xd3ad75);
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
  // Traveller, coat panels, boots, hat, scarf and hard-shell case.
  for (const j of [-1, 1]) {
    const x = j * 0.118,
      z = j * 0.06;
    box(x, 0.01, z + 0.045, 0.145, 0.115, 0.28, ink);
    loft([x, 0.08, z, 0.096, 0.15], [j * 0.095, 0.9, 0, 0.18, 0.22], deep);
  }
  loft([0, 0.55, 0, 0.64, 0.47], [0, 1.34, 0, 0.465, 0.314], ink, 8);
  loft([0, 1.32, 0, 0.48, 0.33], [0, 1.45, 0, 0.24, 0.24], deep, 8);
  for (const j of [-1, 1]) {
    loft(
      [j * 0.344, 0.849, 0.054, 0.13, 0.17],
      [j * 0.225, 1.357, 0, 0.158, 0.215],
      deep,
      6,
    );
    box(j * 0.345, 0.76, 0.051, 0.09, 0.11, 0.103, wood);
  }
  box(0, 1.38, 0, 0.32, 0.113, 0.31, red, 8);
  box(0, 1.475, 0, 0.224, 0.273, 0.24, 0xdd935b, 8);
  box(0, 1.52, -0.062, 0.243, 0.205, 0.174, ink, 8);
  box(0, 1.585, 0.116, 0.046, 0.051, 0.051, wood);
  box(0, 1.638, 0, 0.48, 0.032, 0.46, ink, 12);
  loft([0, 1.66, 0, 0.311, 0.301], [0, 1.792, 0, 0.23, 0.22], deep, 8);
  box(0, 1.67, 0, 0.313, 0.034, 0.302, ink, 8);
  quad(
    [-0.12, 1.48, 0.02],
    [-0.13, 1.4, 0.02],
    [-0.48, 1.36, -0.18],
    [-0.54, 1.46, -0.28],
    red,
  );
  tri([-0.24, 1.415, 0.02], [-0.46, 1.29, -0.18], [-0.36, 1.422, -0.15], dark);
  for (const j of [-1, 1]) {
    box(j * 0.051, 1.603, 0.119, 0.029, 0.009, 0.009, ink);
    box(j * 0.12, 0.849, 0.201, 0.105, 0.019, 0.025, blue);
    tri(
      [j * 0.175, 1.38, 0.16],
      [j * 0.039, 1.39, 0.165],
      [0, 1.08, 0.212],
      blue,
    );
  }
  for (let i = 0; i < 4; i++)
    box(0.033, 1.125 - i * 0.114, 0.203 + i * 0.012, 0.016, 0.016, 0.01, wood);
  quad(
    [-0.11, 1.42, 0.181],
    [0.085, 1.401, 0.181],
    [0.12, 1.13, 0.216],
    [0.036, 1.19, 0.216],
    red,
  );
  box(0.371, 0.294, 0.05, 0.235, 0.408, 0.49, red);
  for (const j of [-1, 1]) {
    box(0.37, 0.29, 0.05 + j * 0.153, 0.246, 0.418, 0.029, dark);
    box(0.37, 0.7, 0.05 + j * 0.066, 0.03, 0.095, 0.026, ink);
  }
  box(0.37, 0.783, 0.05, 0.03, 0.025, 0.157, ink);
  box(0.371, 0.598, 0.05, 0.242, 0.012, 0.499, white);
  // Project solid silhouettes from the same directional light onto the pier.
  for (const [a, b, c] of triangles.slice()) {
    if (
      [a, b, c].every(([x, y, z]) => y >= 0 && z >= -1.5 && Math.abs(x) < 8)
    ) {
      const shadow = ([x, y, z]) => [x + y * 0.92, 0.006, z + y * 0.43];
      tri(shadow(a), shadow(b), shadow(c), 0x48544b);
    }
  }
  return triangles;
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
    return [ca * x - sa * z, v * cp - zc * sp, zc * cp + v * sp];
  }
  const project = ([x, y, z]) => [
    w * 0.5 + (scale * x) / z,
    h * 0.5 - (scale * y) / z,
    1 / z,
  ];
  for (let y = 0; y < h; y++) {
    const t = Math.max(
      0,
      Math.min(1, (0.51 + (f / 24) * Math.tan(p) - y / h) * 1.8),
    );
    for (let k = y * w * 4; k < (y + 1) * w * 4; k += 4) {
      rgba[k] = 249 - 144 * t;
      rgba[k + 1] = 222 - 66 * t;
      rgba[k + 2] = 171 - 11 * t;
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
  const near = 0.08;
  for (const [a, b, c, col] of scene) {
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
    const a = low
      ? c.h.toFixed(2) + " m　仰角 " + (c.p / rad).toFixed(1) + "°"
      : orbit
        ? (c.a / rad).toFixed(1) + "°"
        : Math.round(c.f) + " mm　距離 " + c.d.toFixed(2) + " m";
    const note = low
      ? "水平線は画面の上から" +
        Math.round(50 + ((100 * c.f) / 24) * Math.tan(c.p)) +
        "%。"
      : orbit
        ? "正面から" +
          (c.a / rad).toFixed(1) +
          "°。鞄の側面と、灯台が見える位置に注目。"
        : mode.checked
          ? "撮影位置は同じ。旅人と灯台の拡大率はともに" +
            (c.f / 24).toFixed(2) +
            "倍。"
          : "旅人の背丈はほぼ同じ。灯台の中心を通る面での倍率は元の" +
            (((c.f / 24) * 17) / (c.d + 14)).toFixed(2) +
            "倍。";
    label.textContent = pair ? "左 A ／ 右 B" : a;
    root.querySelector(".observation").textContent = pair
      ? low
        ? "水平線の位置を左右で比べましょう。"
        : orbit
          ? "鞄の側面と灯台の位置を比べましょう。"
          : mode.checked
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
