// Track study. Right handed coordinates (cm), +Y up, +Z the running direction.
window.pose = (() => {
  const rad = Math.PI / 180,
    { cos, sin } = Math;
  const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]),
    mul = (a, k) => a.map((v) => v * k),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = ([x, y, z], [u, v, w]) => [
      y * w - z * v,
      z * u - x * w,
      x * v - y * u,
    ],
    unit = (a) => mul(a, 1 / Math.hypot(...a)),
    Y = [0, 1, 0],
    X = [1, 0, 0];
  const axes = (yaw, pitch = 0, roll = 0) => {
    let a = yaw * rad,
      b = pitch * rad,
      c = roll * rad,
      R = [cos(a), 0, -sin(a)],
      F = [sin(a), 0, cos(a)];
    let U = add(mul(Y, cos(b)), F, sin(b));
    return [
      add(mul(R, cos(c)), U, sin(c)),
      add(mul(U, cos(c)), R, -sin(c)),
      add(mul(F, cos(b)), Y, -sin(b)),
    ];
  };
  const local =
    (p, [r, u, f]) =>
    (x, y, z) =>
      add(add(add(p, r, x), u, y), f, z);
  const colors = [
    "161830 462247 a33e42 fc9b5b ffce87",
    "4c1741 bc1d38 f63b21 ff6128 ffa446",
    "0b1630 122147 1e3975 2d59ad 6889db",
    "44355e 947488 dcb699 fff2c7 fffff2",
    "070f26 0b1530 11214c 1a2c60 275597",
  ].map((row) => row.split(" ").map((c) => parseInt(c, 16)));
  function model(i) {
    const faces = [],
      anchors = [],
      pelvis = [
        [0, 94, 0],
        [-7, 93, 0],
        [0, 86, 0],
        [0, 86, 0],
        [0, 93, 0],
        [0, 45, -23],
      ][i];
    const lean = [1, 0, 7, 30, 4, 39][i],
      hip = axes([0, -6, -10, 12, 17, 0][i], 0, [0, -8, 2, 5, -3, 0][i]),
      body = axes([0, 8, 12, -17, 53, 0][i], lean, [0, 6, -4, -7, 5, 0][i]);
    const root = local(pelvis, hip),
      trunk = local(pelvis, body);
    // Contour profiles [height, half breadth, depth radius, forward offset, material].
    function loft(origin, basis, rings, m, n = 14) {
      let prev;
      const p = local(origin, basis);
      for (const [h, w, d, o = 0, material = m] of rings) {
        const cur = Array.from({ length: n }, (_, j) =>
          p(
            w * cos((j * 2 * Math.PI) / n),
            h,
            o + d * sin((j * 2 * Math.PI) / n),
          ),
        );
        if (prev)
          for (let j = 0; j < n; j++) {
            const k = (j + 1) % n,
              A = prev[j],
              B = cur[j],
              C = cur[k],
              D = prev[k];
            const normal = unit(cross(add(C, A, -1), add(D, B, -1)));
            const light = dot(normal, [-0.77, 0.53, 0.35]);
            faces.push([
              A,
              B,
              C,
              D,
              colors[material][
                light < -0.4
                  ? 0
                  : light < 0.02
                    ? 1
                    : light < 0.46
                      ? 2
                      : light < 0.82
                        ? 3
                        : 4
              ],
            ]);
          }
        prev = cur;
      }
    }
    function limb(a, b, rings, m) {
      const dir = add(b, a, -1),
        u = unit(dir),
        f = unit(cross(X, u));
      loft(
        a,
        [cross(u, f), u, f],
        rings.map(([t, ...args]) => [Math.hypot(...dir) * t, ...args]),
        m,
        12,
      );
    }
    loft(
      pelvis,
      hip,
      [
        [-12, 0.1, 0.1],
        [-9, 13, 10, -3],
        [-2, 17, 13, -2],
        [7, 16, 11],
        [11, 14, 10],
        [12, 1, 1],
      ],
      2,
    );
    loft(
      pelvis,
      body,
      [
        [4, 13, 9],
        [10, 16, 12],
        [13, 16, 12, 0, 3],
        [17, 15, 11],
        [22, 14, 10, 1],
        [34, 18, 12, 1],
        [40, 19, 13, 1],
        [47, 21, 10],
        [50, 17, 8],
        [54, 7, 6, 0, 3],
        [55, 0.1, 0.1],
      ],
      1,
      20,
    );
    const neck = trunk(0, 51, 1),
      head = axes([4, 12, 2, 2, 112, 0][i], [0, 4, 2, 11, 0, 11][i]),
      chin = local(neck, head)(0, 6, 3),
      face = local(chin, head);
    limb(
      neck,
      chin,
      [
        [-0.5, 7, 7],
        [1.7, 5, 6],
      ],
      0,
    );
    loft(
      chin,
      head,
      [
        [0, 1, 1, 6],
        [1, 5, 5, 4],
        [6, 7, 9],
        [11, 8, 10, -1],
        [16, 8, 10, -1],
        [20, 5, 7, -1],
        [21, 0.1, 0.1],
      ],
      0,
    );
    loft(
      face(0, 0, 0),
      head,
      [
        [7, 0.2, 0.3, 9],
        [8, 1.7, 2, 9.6],
        [13, 0.3, 0.5, 8.8],
      ],
      0,
      8,
    );
    loft(
      chin,
      head,
      [
        [5, 1, 1, -7],
        [9, 8, 7, -4],
        [14, 8.6, 10, -2],
        [16, 9, 12, -1, 1],
        [20, 9, 11, -1],
        [23, 6, 7, -2],
        [24, 0.2, 0.2, -2],
      ],
      4,
    );
    for (const s of [-1, 1]) {
      loft(
        face(7.8 * s, 0, -1),
        head,
        [
          [7, 0.1, 0.1],
          [10, 1.4, 2],
          [12, 0.3, 0.3],
        ],
        0,
        8,
      );
      const a = root(9 * s, 0, 0),
        shoulder = trunk(19 * s, 46, 0);
      const [x, z, tilt, lift = 0] = [
        [13 * s, s * 2, 0],
        s < 0 ? [-7, 0, 0] : [21, 10, 0],
        s < 0 ? [-7, 30, -10] : [9, -31, 19],
        s < 0 ? [-10, -69, 52, 31] : [10, 40, 9, 19],
        [14 * s, -7 * s, 0],
        [18 * s, 0, 0],
      ][i];
      const foot = axes(s * [9, 10, 3, 2, 17, 23][i], tilt);
      const shoe = [
        [-9, 4.5, 13, 6],
        [-7, 5, 14, 6],
        [-5, 5, 14, 6, 1],
        [0, 4, 7, 0, 1],
        [3, 4, 5],
        [4, 0.1, 0.1],
      ];
      const floor = Math.min(
        ...shoe.map(
          ([h, , d, o = 0]) =>
            h * cos(rad * tilt) -
            o * sin(rad * tilt) -
            Math.abs(d * sin(rad * tilt)),
        ),
      );
      const ankle = [x, lift - floor, z];
      const delta = add(ankle, a, -1),
        dir = unit(delta),
        pole = axes(s * (i === 5 ? 26 : 6))[2],
        bend = unit(add(pole, dir, -dot(pole, dir)));
      const knee = add(
        add(a, delta, 0.5),
        bend,
        Math.sqrt(Math.max(0, 43 ** 2 - dot(delta, delta) / 4)),
      );
      limb(
        a,
        knee,
        [
          [-0.17, 0.3, 0.3],
          [0, 9, 11],
          [0.35, 9, 11, -1],
          [0.42, 9, 11, -1, 3],
          [0.43, 8, 10],
          [0.66, 7, 8, -1, 0],
          [0.9, 5, 6],
          [1, 5, 5],
          [1.11, 0.1, 0.1],
        ],
        2,
      );
      limb(
        knee,
        ankle,
        [
          [-0.11, 0.1, 0.1],
          [0, 5, 5],
          [0.32, 6, 7, 2],
          [0.6, 4, 5, 2],
          [0.78, 3, 4, 1],
          [0.82, 3.5, 4, 1, 3],
          [1, 3.5, 4, 0, 3],
        ],
        0,
      );
      loft(ankle, foot, [[-9, 0.1, 0.1, 6], ...shoe], 3, 16);
      const [upper, lower] = [
        [3, -12],
        [s * 7, -17],
        [-29 * s, -28 * s - 21],
        [-63 * s, -95 * s - 50],
        [10, -17],
        [-61, -103],
      ][i];
      const down = (p, deg, len, side) =>
        add(p, [side, -len * cos(rad * deg), -len * sin(rad * deg)]);
      const elbow = down(shoulder, upper, 31, 5 * s),
        wrist = down(elbow, lower, 25, (i === 3 && s < 0 ? 9 : -2) * s);
      limb(
        shoulder,
        elbow,
        [
          [-0.2, 0.2, 0.2],
          [0, 6, 7],
          [0.23, 6.5, 7],
          [0.45, 5, 5],
          [0.63, 5, 6, -1],
          [0.95, 3.7, 4],
          [1.12, 0.1, 0.1],
        ],
        0,
      );
      limb(
        elbow,
        wrist,
        [
          [-0.14, 0.1, 0.1],
          [0, 3.8, 4.2],
          [0.24, 4.4, 5],
          [0.68, 3, 3.6],
          [1, 2.6, 3],
        ],
        0,
      );
      const tip = down(wrist, lower, i === 3 ? 12 : 16, -s);
      limb(
        wrist,
        tip,
        [
          [-0.09, 0.2, 0.2],
          [0, 2.5, 3],
          [0.42, 3.2, 4.7],
          [0.74, 2.6, 4],
          [1, 0.3, 0.3],
        ],
        0,
      );
      limb(
        add(wrist, [0, 0, 2]),
        add(wrist, add(tip, wrist, -1), 0.61),
        [
          [0, 1, 1],
          [0.45, 2, 3, 2],
          [1, 1, 2, 2],
        ],
        0,
      );
      anchors.push([shoulder, a, knee, ankle]);
    }
    // Allocate projected vertices once, shared by adjacent faces.
    const points = new Map();
    for (const face of faces)
      for (let j = 0; j < 4; j++) {
        const source = face[j];
        if (!points.has(source)) points.set(source, [0, 0, 0]);
        face[j] = points.get(source);
      }
    return { faces, anchors, pelvis, points };
  }
  // Rasterize the lofts with a shared depth buffer. Intersecting sleeves and
  // thighs must occlude per pixel, including at oblique viewing angles.
  const models = new Map(),
    layer = document.createElement("canvas");
  let depth;
  return function (c, x, y, i, guide) {
    if (!models.has(i)) models.set(i, model(i));
    const { faces, anchors, pelvis, points } = models.get(i);
    const [right, up, front] = axes(-x * 0.9, (50 - y) * 0.8);
    const center = [0, i === 5 ? 58 : 85, 0],
      scale = i === 5 ? 5 : 3.9;
    const project = (p) => {
      const d = add(p, center, -1),
        k = (scale * 380) / (380 - dot(d, front));
      return [600 + k * dot(d, right), 400 - k * dot(d, up), k];
    };
    c.save();
    c.fillStyle = "#f7c680";
    c.fillRect(0, 0, 1200, 800);
    const floor = project([0, 0, 0])[1];
    c.fillStyle = "#e95c37";
    c.fillRect(0, floor - 80, 1200, 900);
    function line(a, b, color, width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(...project(a).slice(0, 2));
      c.lineTo(...project(b).slice(0, 2));
      c.stroke();
    }
    for (const d of [-45, 45]) line([d, 0, -210], [d, 0, 210], "#ffd894", 5);
    for (const [, , k, a] of i === 3 ? [[null, null, null, pelvis]] : anchors) {
      const [u, v] = project([a[0], 0, a[2]]);
      c.fillStyle = "#841d35";
      c.beginPath();
      c.ellipse(
        u + 42,
        v,
        i === 3 ? 205 : 108,
        8 + y * 0.17,
        0,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    const w = c.canvas.width,
      h = c.canvas.height,
      s = w / 1200;
    if (w !== layer.width || h !== layer.height || !depth) {
      layer.width = w;
      layer.height = h;
      depth = new Float32Array(w * h);
    }
    depth.fill(0);
    const ctx = layer.getContext("2d"),
      img = ctx.createImageData(w, h),
      pixels = img.data;
    function triangle([a, b, z], [d, e, f], [g, j, k], rgb) {
      const det = (d - a) * (j - b) - (e - b) * (g - a);
      if (!det) return;
      const left = Math.max(0, Math.ceil(Math.min(a, d, g))),
        end = Math.min(w - 1, Math.max(a, d, g));
      const bottom = Math.min(h - 1, Math.max(b, e, j));
      for (
        let v = Math.max(0, Math.ceil(Math.min(b, e, j)));
        v <= bottom;
        v++
      ) {
        for (let u = left; u <= end; u++) {
          const l = ((u - a) * (j - b) - (v - b) * (g - a)) / det,
            m = ((v - b) * (d - a) - (u - a) * (e - b)) / det;
          if (l < 0 || m < 0 || l + m > 1) continue;
          const q = v * w + u,
            t = z + l * (f - z) + m * (k - z);
          if (t > depth[q]) {
            depth[q] = t;
            pixels[q * 4] = rgb >> 16;
            pixels[q * 4 + 1] = (rgb >> 8) & 255;
            pixels[q * 4 + 2] = rgb & 255;
            pixels[q * 4 + 3] = 255;
          }
        }
      }
    }
    for (const [p, out] of points) {
      const dx = p[0],
        dy = p[1] - center[1],
        dz = p[2];
      const k =
        (scale * 380) / (380 - dx * front[0] - dy * front[1] - dz * front[2]);
      out[0] = (600 + k * (dx * right[0] + dy * right[1] + dz * right[2])) * s;
      out[1] = (400 - k * (dx * up[0] + dy * up[1] + dz * up[2])) * s;
      out[2] = k;
    }
    for (const [a, b, d, e, color] of faces) {
      triangle(a, b, d, color);
      triangle(a, d, e, color);
    }
    ctx.putImageData(img, 0, 0);
    c.drawImage(layer, 0, 0, 1200, 800);
    if (w > 1800) {
      layer.width = layer.height = 0;
      depth = null;
    }
    if (guide) {
      for (let k = 0; k < 2; k++)
        line(anchors[0][k], anchors[1][k], "#00f9ee", 6);
      for (const a of anchors) {
        line(a[1], a[2], "#fff", 3);
        line(a[2], a[3], "#fff", 3);
      }
      c.setLineDash([10, 8]);
      line(pelvis, [pelvis[0], 0, pelvis[2]], "#131439", 4);
    }
    c.restore();
  };
})();
