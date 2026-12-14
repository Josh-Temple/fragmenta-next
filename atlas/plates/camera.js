// Twin reflex. Dimensions in model units. +Z faces the photographer, +Y points down.
window.camera = (() => {
  let hide, previousView;
  const rings = new Map();
  function leather(c) {
    if (!hide) {
      hide = document.createElement("canvas");
      hide.width = hide.height = 144;
      const pen = hide.getContext("2d");
      let seed = 71;
      const rand = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 4600; i++) {
        const x = rand() * 144,
          y = rand() * 144,
          r = 0.3 + rand() * 1.9;
        for (const dy of [0, -0.6]) {
          pen.fillStyle = dy ? "#c4f2ff13" : "#0006";
          pen.beginPath();
          pen.ellipse(x, y + dy, r, r * 0.65, x * y, 0, Math.PI * 2);
          pen.fill();
        }
      }
    }
    return c.createPattern(hide, "repeat");
  }
  return (c, light, angle, focal, guide, fast) => {
    c.save();
    const view = [angle, focal, fast].join("/");
    if (previousView !== view) {
      rings.clear();
      previousView = view;
    }
    const L = light / 50 - 1,
      a = angle * 0.0103,
      pitch = 0.19;
    const cos = Math.cos,
      sin = Math.sin,
      tau = Math.PI * 2;
    const d = 950 + focal * 25;
    function p(x, y, z) {
      const h = z * cos(a) - x * sin(a),
        k = d / (d - h * cos(pitch) + y * sin(pitch));
      return [
        600 + (x * cos(a) + z * sin(a)) * k,
        375 + (y * cos(pitch) + h * sin(pitch)) * k,
      ];
    }
    function path(q, fill, stroke, width = 1, close = true) {
      c.beginPath();
      q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (close) c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    }
    const line = (q, color, w = 1) => path(q, null, color, w, false);
    function ramp(g, colors) {
      colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
      return g;
    }
    const grad = (u, v, ...colors) =>
      ramp(c.createLinearGradient(...u, ...v), colors);
    const glow = (u, r, ...colors) =>
      ramp(c.createRadialGradient(...u, 0, ...u, r), colors);
    const black = "#080e15",
      edge = "#a1afb1",
      ivory = "#fff4de";
    function chrome(u, v) {
      const k = L * 0.32,
        off = u.map((n, i) => (v[i] - n) * k);
      return grad(
        u.map((n, i) => n + off[i]),
        v.map((n, i) => n + off[i]),
        "#273139",
        "#737f87",
        "#3a4c56",
        ivory,
        "#97aab0",
        "#35444e",
        "#17212b",
        "#677680",
        "#eef4ed",
        "#344551",
        "#0c141d",
      );
    }
    const grain = leather(c);
    // Cyclorama and cast shadow from the footprint and top corners.
    c.fillStyle = glow(
      [480 + L * 510, 510],
      925,
      "#ffd891",
      "#ee6832",
      "#8d2122",
      "#300c20",
    );
    c.fillRect(0, 0, 1200, 800);
    const shadow = (x, z) => p(x - L * 830 + 70, 264, z - 530);
    path(
      [
        p(-180, 264, 145),
        p(180, 264, 145),
        p(180, 264, -145),
        shadow(180, -145),
        shadow(-180, -145),
        p(-180, 264, -145),
      ],
      grad(p(0, 264, 0), shadow(0, 0), "#360c19bb", "#42072200"),
    );
    c.save();
    c.translate(...p(0, 264, 0));
    c.scale(1, 0.23);
    c.fillStyle = glow([0, 0], 300, "#030108", "#1d0510dd", "#24001100");
    c.fillRect(-330, -330, 660, 660);
    c.restore();
    // Rounded face in a local surface coordinate system.
    const front = (x, y, z) => p(x, y, z),
      side = (z, y, x) => p(x, y, z),
      top = (x, z, y) => p(x, y, z);
    function panel(f, z, x, y, w, h, r, fill, stroke, width) {
      const q = [];
      for (let i = 0; i < 4; i++)
        for (let j = 0; j <= 6; j += fast ? 3 : 1) {
          const t = (tau * (i + j / 6)) / 4;
          q.push(
            f(
              x + (i === 0 || i === 3 ? w - r : r) + r * cos(t),
              y + (i < 2 ? h - r : r) + r * sin(t),
              z,
            ),
          );
        }
      path(q, fill, stroke, width);
    }
    const left = grad(
      p(-180, -264, -145),
      p(-180, 264, 145),
      L < 0 ? "#566574" : "#273340",
      black,
      "#13171d",
    );
    const face = grad(
      p(-180, -264, 145),
      p(180, 264, 145),
      L > 0 ? "#465460" : "#293844",
      "#101922",
      black,
    );
    function box(w, y, h, b, f, paint = face) {
      panel(side, -w, b, y, f - b, h, 0, left, "#080f14");
      panel(
        top,
        y,
        -w,
        b,
        2 * w,
        f - b,
        0,
        chrome(p(-w, y, b), p(w, y, f)),
        black,
      );
      panel(front, f, -w, y, 2 * w, h, 0, paint, black);
    }
    box(180, -216, 480, -145, 145);
    for (const f of [side, front]) {
      const s = f === side,
        w = s ? 145 : 180,
        z = s ? -180 : 145;
      const metal = chrome(f(-w, 0, z), f(w, 0, z));
      for (const [y, h] of [
        [-215, 15],
        [246, 17],
        [-141, 5],
      ])
        panel(f, z, -w, y, 2 * w, h, 0, metal, black);
      panel(f, z, -w + 7, -129, 2 * w - 14, 365, 13, grain, "#7a8996", 1.4);
      panel(f, z, -w + 8, -195, 2 * w - 16, 49, 4, grain, black);
    }
    box(170, -254, 38, -137, 130);
    box(173, -264, 12, -139, 133, chrome(p(-173, 0, 130), p(173, 0, 130)));
    panel(top, -264, -168, -134, 336, 262, 4, face, edge);
    panel(top, -264, -140, -117, 280, 225, 7, grain, "#8b989f");
    panel(top, -264, -113, -92, 226, 172, 3, black, "#59666c", 2);
    line([p(-113, -264, 80), p(113, -264, -92)], "#1f2e3a", 3);
    // Turned cylinders. Connect corresponding samples of the two rims.
    function dial(f, x, y, z, r) {
      // Only complete rings are invariant when the softbox moves.
      const part = [f === side ? "s" : "f", x, y].join("/");
      const pt = (t, R = r, Z = z) => f(x + R * cos(t), y + R * sin(t), Z);
      const arc = (R, Z, start = 0, end = tau, n = fast ? 20 : 80) => {
        const key =
          start === 0 && end === tau
            ? part + "/" + R + "/" + Z + "/" + n
            : null;
        if (key && rings.has(key)) return rings.get(key);
        const pts = Array.from({ length: n + 1 }, (_, i) =>
          pt(start + ((end - start) * i) / n, R, Z),
        );
        if (key) rings.set(key, pts);
        return pts;
      };
      const disk = (R, color, stroke, w) => path(arc(R, z), color, stroke, w);
      const metal = chrome(pt(Math.PI), pt(0));
      function barrel(depth, color, teeth = 0) {
        const near = arc(r, z),
          far = arc(r, z + depth);
        path(far, color);
        path([...near, ...far.slice().reverse()], color);
        if (teeth && !fast)
          for (let i = 0; i < teeth; i++) {
            const t = (tau * i) / teeth;
            line(
              [pt(t), pt(t, r, z + depth)],
              i % 2 ? "#020608bb" : "#edffff4a",
              1.2,
            );
          }
        disk(r, color, black);
      }
      return { pt, arc, disk, metal, barrel };
    }
    if (angle > 1) {
      for (const [x, y, r, h] of [
        [20, 18, 72, 42],
        [-87, -168, 24, 22],
        [96, -164, 16, 15],
      ]) {
        const { disk, metal, barrel, pt } = dial(side, x, y, -180 - h, r);
        barrel(h, metal, Math.round(r * 2));
        disk(r - 4, black, edge, 2);
        disk(r * 0.77, grain, edge);
        disk(r * 0.45, metal);
        disk(r * 0.33, black);
        for (let i = 0; i < 24; i += fast ? 4 : 1)
          line(
            [pt((tau * i) / 24, r * 0.82), pt((tau * i) / 24, r * 0.94)],
            i ? "#dde6e1" : "#ff603d",
            2,
          );
      }
    }
    function lettering(str, x, y, z, size, color) {
      c.save();
      const o = p(x, y, z),
        u = p(x + 1, y, z),
        v = p(x, y + 1, z);
      c.transform(u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o);
      c.fillStyle = color;
      c.font = "bold " + size + "px sans-serif";
      c.textAlign = "center";
      c.fillText(str, 0, 0);
      c.restore();
    }
    lettering("F R A G M E N T A", 0, -161, 146, 24, ivory);
    for (const x of [-145, 145])
      for (const y of [-171, -102, 209]) {
        const { disk, metal, pt } = dial(front, x, y, 146, 7);
        disk(7, metal, black);
        line([pt(0.8, 5), pt(3.94, 5)], black, 2);
      }
    panel(front, 145, -122, -136, 244, 374, 35, black, edge, 3);
    panel(front, 145, -117, -131, 234, 364, 31, grain, "#4c5861", 2);
    for (const x of [-145, 145]) {
      const { disk, metal, barrel } = dial(front, x, 62, 179, 22);
      barrel(-34, metal, 32);
      disk(17, black, edge);
      disk(10, x < 0 ? "#fe481e" : metal);
    }
    for (const [y, z, r] of [
      [140, 229, 92],
      [-45, 215, 88],
    ]) {
      const { disk, barrel, arc, pt, metal } = dial(front, 0, y, z, r);
      barrel(
        145 - z,
        grad(pt(4.7), pt(1.57), "#a7b4bc", "#384757", black, "#283843"),
      );
      dial(front, 0, y, z - 19, r + 2).barrel(-21, metal, 160);
      barrel(-20, metal);
      disk(r - 4, black, edge, 1);
      disk(r - 8, "#17232f", "#000", 3);
      for (let i = 0; i < 60; i += fast ? 5 : 1) {
        const t = (i * tau) / 60;
        line(
          [pt(t, r - 10), pt(t, r - (i % 5 ? 14 : 20))],
          i === 45 ? "#ff4e22" : "#bdc1b5",
          i % 5 ? 1.2 : 2.4,
        );
      }
      disk(r - 23, metal);
      disk(r - 27, black);
      const R = r - 32;
      disk(
        R,
        grad(
          pt(4.7, R),
          pt(1.57, R),
          "#163e57",
          "#020513",
          "#105974",
          "#8ee1c5",
        ),
        "#080911",
        2,
      );
      disk(
        R * 0.84,
        glow(
          pt(4.71 + L, 0.4 * R),
          R,
          "#285272",
          "#050916",
          "#040611",
          "#188f92",
        ),
      );
      disk(R * 0.47, "#040412", "#2c5065");
      disk(R * 0.29, "#03030a", "#111433");
      const t = 4.45 + L * 1.1;
      path(
        [
          ...arc(0.96 * R, z, t - 0.64, t + 0.64),
          ...arc(0.56 * R, z, t + 0.33, t - 0.33),
        ],
        grad(pt(t, R), pt(t, R * 0.56), "#edfffeee", "#8bd5ee20"),
      );
      line(arc(0.79 * R, z, t + 2.5, t + 3.45), "#a3f6ed", 2);
      line(arc(0.55 * R, z, t + 2.8, t + 3.7), "#cb772f", 1.7);
      line(arc(0.34 * R, z, t - 0.4, t + 0.35), "#fffbf5", 5);
    }
    if (guide) {
      const src = [600 + L * 540, 45];
      line([src, p(0, -45, 215), p(0, 264, 145), shadow(0, 145)], "#fff6dc", 2);
      c.fillStyle = ivory;
      c.beginPath();
      c.arc(...src, 14, 0, tau);
      c.fill();
    }
    c.restore();
  };
})();
