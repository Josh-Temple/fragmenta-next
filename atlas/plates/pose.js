// Track study. Right handed coordinates (cm), +Y up, +Z the running direction.
window.pose = (() => {
  const rad = Math.PI / 180,
    { cos, sin } = Math;
  const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]),
    mul = (a, k) => a.map((v) => v * k),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u],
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
  // Dusk, in steps of reflected blue, warm shadow, local colour and rim light.
  const colors = [
    "331d31 582635 944235 df6b3c ffc16b fff1b1", // skin
    "701530 aa1628 e3231b ff4020 ff7e30 ffc766", // singlet
    "0e1b2c 182339 29344a 424b5d 965550 f29b5a", // shorts
    "586078 98828b e3bc9f ffe1a4 fff1cd fff8e0", // piping & sole
    "0b1525 111d30 1a2639 312736 553039 864539", // hair
    "5c1728 911c27 d7231b f1431e ff9440 ffd385", // racing flats
  ].map((row) => row.split(" ").map((c) => parseInt(c, 16)));
  const sunDirection = unit([0.92, 1, 1.08]);
  function model(i) {
    const normals = new Map(),
      outline = new Map();
    const faces = [],
      anchors = [],
      pelvis = [
        [0, 94, 0],
        [-7, 93, 0],
        [0, 86, 0],
        [0, 90, 0],
        [0, 93, 0],
        [0, 45, -23],
      ][i];
    const lean = [1, 0, 7, 28, 4, 39][i],
      hip = axes([0, -6, -10, 16, 17, 0][i], 0, [0, -8, 2, -5, -3, 0][i]),
      body = axes([0, 8, 12, -18, 53, 0][i], lean, [0, 6, -4, 6, 5, 0][i]);
    const root = local(pelvis, hip),
      trunk = local(pelvis, body);
    // Each pair of cross-sections shares an edge. The elbow and knee use
    // the bisecting plane of the two bones, so the inside of a bend closes.
    function strip(previous, ring, material, shade = 0) {
      if (!previous) return;
      for (let j = 0; j < ring.length; j++) {
        const k = (j + 1) % ring.length;
        const A = previous[j],
          B = ring[j],
          C = ring[k],
          D = previous[k];
        const n = unit(cross(add(C, A, -1), add(D, B, -1)));
        for (const p of [A, B, C, D]) normals.set(p, add(normals.get(p) || [0, 0, 0], n));
        const light = dot(n, sunDirection);
        faces.push([A, B, C, D, colors[material], light + shade]);
        if (light > 0) {
          // Sunlit neighbours traverse their common edge in opposite
          // directions. Only the silhouette casts a boundary on the road.
          const quad = [A, B, C, D];
          for (let edge = 0; edge < 4; edge++) {
            const p = quad[edge],
              q = quad[(edge + 1) % 4];
            if (outline.get(q)?.delete(p)) continue;
            if (!outline.has(p)) outline.set(p, new Set());
            outline.get(p).add(q);
          }
        }
      }
    }
    function ring(origin, basis, w, d, offset, n, shape) {
      const p = local(origin, basis);
      return Array.from({ length: n }, (_, j) => {
        const t = (2 * Math.PI * j) / n;
        return shape ? shape(p, cos(t), sin(t), j) : p(w * cos(t), 0, offset + d * sin(t));
      });
    }
    // Profiles are [height, half width, depth radius, forward offset,
    // material, optional contour]. Local Y follows the long axis.
    function loft(origin, basis, rings, m, n = 16) {
      let prev;
      for (const [h, w, d, o = 0, material = m, shape] of rings) {
        const cur = ring(add(origin, basis[1], h), basis, w, d, o, n, shape);
        strip(prev, cur, material);
        prev = cur;
      }
    }
    function frame(u) {
      const f = unit(cross(X, u));
      return [cross(u, f), u, f];
    }
    function limb(a, b, rings, m) {
      const dir = add(b, a, -1);
      loft(
        a,
        frame(unit(dir)),
        rings.map(([t, ...args]) => [Math.hypot(...dir) * t, ...args]),
        m,
        12,
      );
    }
    function joint(a, b, c, profile, shade) {
      const u = unit(add(b, a, -1)),
        v = unit(add(c, b, -1));
      let prev;
      for (const [t, w, d, o, m] of profile) {
        const tangent = t < 0 ? u : v;
        const axis = Math.abs(t) >= 10 ? tangent : unit(add(mul(u, 10 - t), v, 10 + t));
        const lift = Math.max(0, 8 - Math.abs(t)) ** 2 / 32;
        const center = add(add(b, tangent, t), add(v, u, -1), lift);
        const cur = ring(center, frame(axis), w, d, o, 16);
        strip(prev, cur, m, shade);
        prev = cur;
      }
    }
    loft(
      pelvis,
      hip,
      [
        [-10, 0.1, 0.1, -4],
        [-7, 13, 9, -4],
        [0, 17, 12, -2],
        [8, 15, 10],
        [10, 13, 9],
        [11, 0.1, 0.1],
      ],
      2,
    );
    // Loose hem, fitted shoulders. The back of the running vest lifts.
    const run = i === 3;
    const hem = (length, width) => (p, x, z) => {
      const tail = run ? Math.max(0, -z) ** 4 * length : 0;
      return p(x * width, tail * 0.75 + x * 1.5, 12 * z - tail);
    };
    loft(
      pelvis,
      body,
      [
        [1, 0.1, 0.1],
        [1, 18, 12, 0, 1, hem(13, 18)],
        [3, 18, 12, 0, 1, hem(7, 17)],
        [11, 16, 11, -1],
        [14, 17, 12, -1],
        [17, 15, 10, 0.5],
        [23, 15, 10, 1],
        [32, 17, 11, 1],
        [40, 19, 12, 1],
        [46, 20, 10],
        [49, 18, 8],
        [52, 10, 7, 0, 1, (p, x, z) => p(10 * x, -3 * Math.max(0, z), 7 * z)],
        [53, 7, 6, 0, 3, (p, x, z) => p(7 * x, -3 * Math.max(0, z), 6 * z)],
        [54, 0.1, 0.1],
      ],
      1,
      24,
    );
    if (run) {
      // A pair of folds blowing away from the ribs towards the back hem.
      for (const side of [-1, 1]) {
        const edge = (x, y, z) => trunk(side * x, y, z);
        for (const h of [0, 3])
          limb(
            edge(15, 14 + h, 2),
            edge(10, 5 + h, -14),
            [
              [0, 0.2, 0.3],
              [0.45, 1.7, 1],
              [1, 0.3, 0.4],
            ],
            1,
          );
      }
    }
    const neck = trunk(0, 51, 1);
    const head = axes([4, 12, 2, 2, 112, 0][i], [0, 4, 2, 9, 0, 11][i]);
    const chin = local(neck, head)(0, 6, run ? 5 : 3);
    const face = local(chin, head);
    limb(
      neck,
      face(0, 5, -1),
      [
        [-0.45, 7, 7],
        [0.34, 5.3, 5.7],
        [1.15, 5.6, 6],
      ],
      0,
    );
    loft(
      chin,
      head,
      [
        [-0.6, 0.2, 0.2, 7],
        [0.2, 3, 3, 6.7],
        [3, 6, 7, 2.7],
        [7, 7.3, 9, 0.3],
        [10, 7.6, 9.4, -0.3],
        [12, 7.7, 9.9, -0.2],
        [17, 7.9, 9, -0.7],
        [20, 5, 7, -1],
        [21, 0.1, 0.1],
      ],
      0,
      12,
    );
    loft(
      chin,
      head,
      [
        [6.1, 0.1, 0.1, 8.9],
        [7.4, 1.7, 2.1, 9.8],
        [12, 0.6, 1, 9.3],
      ],
      0,
      8,
    );
    // The hairline dips at the temple. A few swept points break the outline.
    loft(
      chin,
      head,
      [
        [4, 0.1, 0.1, -6],
        [6, 7, 6, -5],
        [11, 8.3, 8, -4],
        [15, 9, 12, -1, 4, (p, x, z) => p(9 * x, z > 0 ? 1.8 * z : 2 * z, 12 * z - 1)],
        [19, 9.3, 12, -1],
        [22, 7, 10, -3],
        [24, 3, 4, -4],
        [24.2, 0.1, 0.1, -4],
      ],
      4,
    );
    for (const [x, h, z, k] of [
      [-5, 16, -9, 3],
      [2, 13, -9, 0],
      [0, 20, -7, 4],
      [5, 19, -7, 2],
      [-4, 20, 4, 3],
    ]) {
      limb(
        face(x, h, z),
        face(x, h + k, z - 10),
        [
          [-0.4, 1, 1],
          [0, 4, 3],
          [0.55, 3, 2],
          [1, 0.1, 0.1],
        ],
        4,
      );
    }
    if (run) {
      // Ties of the headband streaming behind the ear.
      loft(
        chin,
        head,
        [
          [13.3, 9.2, 12.3, -1],
          [15.4, 9.25, 12.3, -1],
        ],
        1,
      );
      for (const s of [-1, 1]) {
        const end = face(s * 4, 11 - s * 4, -40 + s * 8);
        limb(
          face(-2, 14, -11),
          end,
          [
            [0, 0.5, 1],
            [0.35, 0.6, 1.7, 1],
            [0.76, 0.4, 1.7, -1.1],
            [1, 0.18, 0.8],
          ],
          1,
        );
      }
    }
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
      // Brow and the short shadow under the cheekbone.
      limb(
        face(1.1 * s, 11, 9.55),
        face(5.4 * s, 11.8, 7.15),
        [
          [0, 0.3, 0.35],
          [0.35, 0.55, 0.5],
          [1, 0.1, 0.1],
        ],
        4,
      );
      const a = root(9 * s, 0, 0),
        shoulder = trunk(19 * s, 46, 0);
      const [x, z, tilt, lift = 0] = [
        [13 * s, s * 2, 0],
        s < 0 ? [-7, 0, 0] : [21, 10, 0],
        s < 0 ? [-7, 30, -10] : [9, -31, 19],
        s < 0 ? [-9, 47, 10, 16] : [10, -66, 65, 51],
        [14 * s, -7 * s, 0],
        [18 * s, 0, 0],
      ][i];
      const foot = axes(s * [9, 10, 3, 2, 17, 23][i], tilt);
      const shoe = [
        [-9, 4.3, 12, 5],
        [-8.2, 4.9, 14, 6.4],
        [-6, 5, 14, 6.6],
        [-5, 5, 13.6, 6.6, 2],
        [-3, 4.7, 12, 5.5, 5],
        [-1, 4.6, 8.8, 2.2, 5],
        [2, 4.4, 5.6, 0.1, 5],
        [3.5, 4, 4, 0, 2],
        [3.6, 0.1, 0.1],
      ];
      const floor = Math.min(
        ...shoe.map(
          ([h, , d, o = 0]) => h * cos(rad * tilt) - o * sin(rad * tilt) - Math.abs(d * sin(rad * tilt)),
        ),
      );
      const ankle = [x, lift - floor, z];
      const delta = add(ankle, a, -1),
        dir = unit(delta),
        pole = axes(s * (i === 5 ? 26 : 6))[2],
        bend = unit(add(pole, dir, -dot(pole, dir)));
      const knee = add(add(a, delta, 0.5), bend, Math.sqrt(Math.max(0, 43 ** 2 - dot(delta, delta) / 4)));
      const shade = s > 0 && run ? -0.17 : 0;
      joint(
        a,
        knee,
        ankle,
        [
          [-45, 0.1, 0.1, 0, 0],
          [-40, 8, 9, 0, 0],
          [-28, 8.5, 9, -0.6, 0],
          [-17, 7.6, 8.2, -0.8, 0],
          [-9, 5.7, 6, -0.2, 0],
          [-4, 5.2, 5.7, 0, 0],
          [0, 4.8, 5.6, -0.1, 0],
          [4, 4.6, 4.8, 0, 0],
          [9, 5.2, 5.6, 1, 0],
          [15, 5.8, 6.1, 1.9, 0],
          [22, 4.8, 5.2, 1.6, 0],
          [30, 3.3, 3.8, 0.7, 0],
          [34, 3.1, 3.5, 0.5, 0],
          [35.4, 3.3, 3.7, 0.5, 3],
          [37, 3.2, 3.7, 0.35, 2],
          [43, 3.2, 3.6, 0.2, 3],
        ],
        shade,
      );
      // The outside split in the fabric exposes the thigh on each stride.
      const legDir = unit(add(knee, a, -1));
      const edge = (p, x, z) => p(10.5 * x, -6 * Math.max(x * s, 0) ** 6, 12 * z);
      loft(
        a,
        frame(legDir),
        [
          [-8, 0.1, 0.1],
          [-2, 9, 11],
          [7, 10, 12, 1],
          [15, 10.5, 12],
          [21, 11, 12, 0, 2, edge],
          [22, 11, 12, 0, 3, edge],
          [22, 8, 9],
        ],
        2,
      );
      loft(ankle, foot, [[-9, 0.1, 0.1, 6], ...shoe], 3, 20);
      const flat = local(ankle, foot);
      for (let j = 0; j < 3; j++) {
        const h = 1 - j * 1.05,
          z = 4 + j * 2.4;
        limb(
          flat(-3.6, h, z),
          flat(3.6, h, z + 0.6),
          [
            [0, 0.1, 0.1],
            [0.5, 0.6, 1.05],
            [1, 0.1, 0.1],
          ],
          3,
        );
      }
      const [upper, lower] = [
        [3, -12],
        [s * 7, -17],
        [-29 * s, -28 * s - 21],
        s < 0 ? [71, 11] : [-48, -143],
        [10, -17],
        [-61, -103],
      ][i];
      const down = (p, deg, len, side) => add(p, [side, -len * cos(rad * deg), -len * sin(rad * deg)]);
      const elbow = down(shoulder, upper, 31, 5 * s),
        wrist = down(elbow, lower, 25, (run && s > 0 ? -4 : -2) * s);
      joint(
        shoulder,
        elbow,
        wrist,
        [
          [-37, 0.1, 0.1, 0, 0],
          [-35, 4.3, 4.8, 0, 0],
          [-31, 6.1, 6.6, 0, 0],
          [-26, 6.3, 6.7, 0, 0],
          [-19, 5, 5.3, 0.1, 0],
          [-13, 4.7, 5.1, 0, 0],
          [-7, 3.9, 4.3, 0, 0],
          [-3, 3.7, 4, 0, 0],
          [0, 3.7, 4, 0, 0],
          [4, 3.7, 4.1, 0.1, 0],
          [8, 4, 4.5, 0.1, 0],
          [15, 3.3, 3.5, 0, 0],
          [23, 2.5, 2.8, 0, 0],
          [26, 2.5, 2.7, 0, 0],
        ],
        shade,
      );
      const hand = frame(unit(add(add(wrist, elbow, -1), [0, 0, s * 1.5])));
      const palm = local(wrist, hand);
      loft(
        wrist,
        hand,
        run
          ? [
              [-1, 2.4, 2.8],
              [2, 2.8, 3.5],
              [5, 3.8, 4.8, -0.8],
              [8, 3.7, 4.8, -0.6],
              [11, 3.2, 3.4, -1.1],
              [11.5, 0.03, 0.03, -1.2],
            ]
          : [
              [-1, 2.5, 2.8],
              [4, 2, 4],
              [8, 1.8, 3.8],
              [15, 1, 2],
              [16, 0.03, 0.03],
            ],
        0,
        10,
      );
      limb(
        palm(-s * 1.7, 1, 3),
        palm(-s * 1.9, 8, 3.4),
        [
          [0, 1, 1],
          [0.3, 1.4, 2.3],
          [0.9, 1.2, 1.4],
          [1, 0.1, 0.1],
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
        if (!points.has(source)) {
          const normal = unit(normals.get(source));
          points.set(source, [0, 0, 0, dot(normal, sunDirection)]);
        }
        face[j] = points.get(source);
      }
    // Project the fixed outlines to the ground once, before camera rotation.
    const shadow = [];
    for (const [start, edges] of outline) {
      while (edges.size) {
        const loop = [];
        let p = start;
        do {
          loop.push(add(p, sunDirection, -p[1] / sunDirection[1]));
          const next = outline.get(p)?.values().next().value;
          outline.get(p)?.delete(next);
          p = next;
        } while (p && p !== start);
        shadow.push(loop);
      }
    }
    return { faces, anchors, pelvis, points, shadow };
  }
  // A shallow panorama. Keep the railway at the edge, leaving the warm
  // sky between arm and vest. The street and shadow below are in model space.
  function evening(c, x, horizon, fast) {
    let seed = 388;
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    function box(col, x, y, w, h) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function poly(col, ...points) {
      c.fillStyle = col;
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      c.fill();
    }
    function stroke(col, w, ...points) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      c.stroke();
    }
    function band(start, end, ...colors) {
      const g = c.createLinearGradient(0, start, 0, end);
      colors.forEach((col, j) => g.addColorStop(j / (colors.length - 1), col));
      return g;
    }
    const sun = 922 + (70 - x) * 2.95;
    const end = 270 + (70 - x) * 2.5;
    const amber = "#ffe49a",
      ink = "#16283a";
    c.save();
    c.translate(0, horizon);
    if (horizon > 0) {
      // Paint opaque sky under the road. At fractional scales the horizon
      // otherwise blends one row of pixels with the preceding frame.
      box(band(-580, 0, "#183650", "#51727c", "#d49275", "#ffb66f", "#ffdc8b"), 0, -800, 1200, 1600);
      const g = c.createRadialGradient(sun, -145, 38, sun, -145, 548);
      g.addColorStop(0, "#fffbc6");
      g.addColorStop(0.22, "#ffeda6be");
      g.addColorStop(1, "#ffe79e00");
      box(g, 0, -800, 1200, 801);
      for (let j = 0; j < 44; j++) {
        const left = rnd() * 1530 - 380 - x,
          t = -500 + rnd() * 420,
          w = 40 + rnd() * 450;
        poly(
          j % 4 ? "#ffe5ae38" : "#35516a33",
          [left, t],
          [left + w * 0.65, t - 14],
          [left + w, t - 15],
          [left + w * 0.68, t - 11],
        );
      }
      c.fillStyle = "#ffffdd";
      c.beginPath();
      c.arc(sun, -145, 49, 0, Math.PI * 2);
      c.fill();
      // Two levels of evening haze, chimneys, roof tanks and window lights.
      for (let k = 0; k < 2; k++) {
        const col = k ? "#5c4950" : "#af6560";
        let left = -100 - (1 + k) * x;
        while (left < 1220) {
          const w = 10 + rnd() * 48,
            h = (k ? 32 : 84) * (0.42 + rnd()) * (0.6 + 0.4 * Math.cos((left + 90) / 210));
          c.globalAlpha = 0.15 + Math.min(0.56, Math.abs(sun - left) / 1020);
          box(col, left, -h, w, h + 1);
          box(col, left + w * 0.12, -h - 5, w * 0.39, 6);
          if (rnd() < 0.28) box(col, left + 5, -h - 25, 1.6, 25);
          if (rnd() < 0.36) for (let j = 4; j < w - 4; j += 6) box(amber, left + j, -h + 5, 3, 2);
          left += w + rnd() * 5;
        }
      }
      c.globalAlpha = 1;
      box(band(-25, 0, "#ffcd7800", "#fa9463ad", "#68364896"), 0, -25, 1200, 25);
      // The rails, girder bays, lights and wires share a vanishing point.
      c.save();
      c.translate(end, 0);
      c.scale(end / 320, 1);
      const edge = "#b26551";
      for (let j = 8; j >= 0; j--) {
        const k = 1 / (1 + j * 0.48),
          a = -300 * k;
        poly(ink, [a, -185 * k], [a + 62 * k, -189 * k], [a + 59 * k, 0], [a, 0]);
        box(edge, a + 45 * k, -183 * k, 15 * k, 184 * k);
        box("#f39960", a + 58 * k, -180 * k, 2 * k, 180 * k);
        box(ink, a - 15 * k, -190 * k, 95 * k, 32 * k);
      }
      poly(ink, [-330, -600], [0, 0], [-330, -196]);
      poly(edge, [-330, -600], [0, 0], [-330, -472]);
      for (let j = 0; j < 18; j++) {
        const k = 1 / (1 + j * 0.29);
        stroke("#324455", 13 * k, [-320 * k, -457 * k], [-378 * k, -250 * k]);
        box(amber, -300 * k, -469 * k, 19 * k, 3 * k);
      }
      stroke(ink, 9, [-330, -595], [0, 0]);
      stroke(amber, 2, [-330, -575], [0, 0]);
      stroke(ink, 2, [-330, -626], [0, 0]);
      for (let j = 0; j < 8; j++) {
        const k = 1 / (1 + j * 0.65),
          next = 1 / (1 + (j + 1) * 0.65);
        stroke(ink, k * 7, [-291 * k, -520 * k], [-291 * k, -793 * k]);
        stroke(ink, k * 6, [-345 * k, -755 * k], [-247 * k, -755 * k]);
        stroke(ink, k * 4, [-291 * k, -691 * k], [-247 * k, -755 * k]);
        for (let t = 0; t < 3; t++) {
          const a = -247 - 28 * t;
          stroke(
            ink,
            k * 2.4,
            [a * k, -755 * k],
            [(a * (k + next)) / 2, -377.5 * (k + next) + 24 * k],
            [a * next, -755 * next],
          );
        }
      }
      c.restore();
      for (let j = 0; j < 16; j++) {
        const u = rnd() * 1300 - 50,
          v = rnd() * 245 - 383;
        poly("#ffe7b955", [u, v], [u + 28, v - 2], [u + 172, v - 5], [u + 44, v + 1]);
      }
      for (const [u, v, w] of [
        [121, -126, 13],
        [146, -111, 8],
        [84, -106, 10],
        [114, -96, 6],
        [150, -136, 5],
      ]) {
        stroke("#41434a", w * 0.22, [sun + u - w, v - 4], [sun + u, v], [sun + u + w, v - 5]);
      }
    }
    // Sun on worn asphalt. Thin horizontal ridges break up the reflection.
    const depth = 800 - horizon;
    box(band(0, depth, "#f49656", "#faaf63", "#db8055", "#995550", "#394256"), 0, 0, 1200, depth);
    const light = c.createLinearGradient(sun - 810, 0, sun + 420, 0);
    ["#16273cb0", "#49345355", "#ffb96d2a", "#ffe990bd", "#963b351a"].forEach((v, j) =>
      light.addColorStop(j / 4, v),
    );
    box(light, 0, 0, 1200, depth);
    // Lose the hard horizon in the light behind the athlete as it rises
    // through the body. Keep both edges legible as a height reference.
    if (horizon < 565 && horizon > -80) {
      c.save();
      c.scale(1, 0.21);
      const haze = c.createRadialGradient(585, 0, 90, 585, 0, 409);
      haze.addColorStop(0, "#ffbd75");
      haze.addColorStop(0.42, "#ffbd75e0");
      haze.addColorStop(1, "#ffbd7500");
      c.globalAlpha = Math.min(1, (565 - horizon) / 45);
      box(haze, 160, -420, 840, 840);
      c.restore();
    }
    for (let j = 0; j < (fast ? 50 : 164); j++) {
      const u = rnd() * 1200,
        v = depth * rnd();
      box(
        Math.abs(sun - u) < 93 ? "#fff1af99" : j % 3 ? "#202a4329" : "#fdcb7c57",
        u,
        v,
        5 + rnd() * 88,
        1 + rnd() * 2,
      );
    }
    for (let j = 0; j < (fast ? 8 : 84); j++) {
      const v = rnd() ** 2 * depth;
      box("#ffedaa85", sun - 15 + (rnd() - 0.5) * (62 + v * 0.94), v, rnd() * 64, 1.1);
    }
    poly("#152c4566", [0, 0], [end, 0], [0, 127]);
    c.restore();
  }
  function view(i, x, y) {
    const center = [0, i === 5 ? 58 : 85, 0],
      distance = 460;
    // Never let a low viewpoint slip under the pavement.
    const pitch = (50 - y) * (y > 50 ? 0.74 : Math.asin((center[1] - 7) / distance) / rad / 50);
    const [right, up, front] = axes(-x * 0.9, pitch);
    const scale = i === 5 ? 5 : i === 3 ? 3.42 : 3.78;
    const aim = i === 3 ? 587 - x * 0.55 : 600;
    const mid = i === 3 ? 396 - Math.max(0, y - 50) * 1.3 : 396;
    function project(p, out = [0, 0, 0], ratio = 1) {
      const dx = p[0],
        dy = p[1] - center[1],
        dz = p[2];
      const k = (scale * distance) / (distance - dx * front[0] - dy * front[1] - dz * front[2]);
      out[0] = (aim + k * (dx * right[0] + dy * right[1] + dz * right[2])) * ratio;
      out[1] = (mid - k * (dx * up[0] + dy * up[1] + dz * up[2])) * ratio;
      out[2] = k;
      return out;
    }
    return { project, horizon: mid + scale * distance * Math.tan(pitch * rad) };
  }
  // Rasterize the lofts with a shared depth buffer. Intersecting sleeves and
  // thighs must occlude per pixel, including at oblique viewing angles.
  const models = new Map(),
    layer = document.createElement("canvas");
  let depth;
  return function (c, x, y, i, guide, fast = false) {
    if (!models.has(i)) models.set(i, model(i));
    const { faces, anchors, pelvis, points, shadow } = models.get(i);
    const { project, horizon } = view(i, x, y);
    c.save();
    evening(c, x, horizon, fast);
    function line(a, b, color, width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(...project(a).slice(0, 2));
      c.lineTo(...project(b).slice(0, 2));
      c.stroke();
    }
    c.save();
    c.globalAlpha = Math.max(0.26, Math.min(1, (horizon - 20) / 490));
    for (const d of [-145, 105, 111]) {
      const start = project([d, 0, -125]),
        end = project([d, 0, 125]);
      // Continue the lane edges through the viewport, stopping at the horizon.
      const far = project([d, 0, -50000]);
      c.beginPath();
      c.moveTo(far[0], far[1]);
      c.lineTo(end[0] + 20 * (end[0] - start[0]), end[1] + 20 * (end[1] - start[1]));
      c.lineWidth = d === 111 ? 1.25 : 3.7;
      c.strokeStyle = d < 0 ? "#f9dc9fa8" : "#fff3cda6";
      c.stroke();
    }
    c.restore();
    // Fill all loops at once so intersecting limbs cast one solid shadow.
    c.beginPath();
    const at = [0, 0, 0];
    for (const loop of shadow) {
      for (let j = 0; j < loop.length; j++) {
        project(loop[j], at);
        if (j === 0) c.moveTo(at[0], at[1]);
        else c.lineTo(at[0], at[1]);
      }
      c.closePath();
    }
    c.fillStyle = "#131c31ee";
    c.fill();

    // Supersample the silhouette at rest. Cap memory for the 3000px print.
    const w = fast ? c.canvas.width : Math.min(3000, c.canvas.width * 2);
    const h = Math.round((w * 2) / 3),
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
    function triangle(p, q, r, palette, faceLight) {
      const a = p[0],
        b = p[1],
        z = p[2],
        l0 = p[3];
      const d = q[0],
        e = q[1],
        f = q[2],
        l1 = q[3];
      const g = r[0],
        j = r[1],
        k = r[2],
        l2 = r[3];
      const det = (d - a) * (j - b) - (e - b) * (g - a);
      if (!det) return;
      const left = Math.max(0, Math.ceil(Math.min(a, d, g))),
        end = Math.min(w - 1, Math.max(a, d, g));
      const bottom = Math.min(h - 1, Math.max(b, e, j));
      for (let v = Math.max(0, Math.ceil(Math.min(b, e, j))); v <= bottom; v++) {
        for (let u = left; u <= end; u++) {
          const l = ((u - a) * (j - b) - (v - b) * (g - a)) / det,
            m = ((v - b) * (d - a) - (u - a) * (e - b)) / det;
          if (l < 0 || m < 0 || l + m > 1) continue;
          const q = v * w + u,
            t = z + l * (f - z) + m * (k - z);
          if (t > depth[q]) {
            depth[q] = t;
            // A little flat shading keeps the planes, without a patchwork
            // of independent highlights around a bent knee or shoulder.
            const light = 0.24 * faceLight + 0.76 * (l0 + (l1 - l0) * l + (l2 - l0) * m);
            const rgb =
              palette[
                light < -0.84
                  ? 0
                  : light < -0.3
                    ? 1
                    : light < 0.04
                      ? 2
                      : light < 0.37
                        ? 3
                        : light < 0.69
                          ? 4
                          : 5
              ];
            pixels[q * 4] = rgb >> 16;
            pixels[q * 4 + 1] = (rgb >> 8) & 255;
            pixels[q * 4 + 2] = rgb & 255;
            pixels[q * 4 + 3] = 255;
          }
        }
      }
    }
    for (const [p, out] of points) project(p, out, s);
    for (const f of faces) {
      triangle(f[0], f[1], f[2], f[4], f[5]);
      triangle(f[0], f[2], f[3], f[4], f[5]);
    }
    ctx.putImageData(img, 0, 0);
    c.imageSmoothingQuality = "high";
    c.drawImage(layer, 0, 0, 1200, 800);
    if (w > 2800) {
      layer.width = layer.height = 0;
      depth = null;
    }
    if (guide) {
      for (let k = 0; k < 2; k++) line(anchors[0][k], anchors[1][k], "#00f9ee", 6);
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
