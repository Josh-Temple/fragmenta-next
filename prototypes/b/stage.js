import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export function stage(canvas, lost) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    lost();
  };
  const scene = new T.Scene(),
    photo = new T.PerspectiveCamera(),
    map = new T.OrthographicCamera();
  const V = (...p) => new T.Vector3(...p);
  let seed = 17;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const night = 0x12263b,
    blue = 0x24516a,
    white = 0xfff9dd,
    slate = 0x588498,
    foam = 0xa5ece6,
    ink = 0x0e1a2b;
  let parts = [];
  function add(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute("uv");
    g.deleteAttribute("normal");
    g.rotateX(rx);
    g.rotateZ(rz);
    g.rotateY(ry);
    g.translate(x, y, z);
    const colors = new Float32Array(g.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  function batch(layer = 0, flat = false) {
    const g = mergeGeometries(parts);
    parts = [];
    g.computeVertexNormals();
    const m = new T.Mesh(
      g,
      new (flat ? T.MeshBasicMaterial : T.MeshLambertMaterial)({
        side: T.DoubleSide,
        vertexColors: true,
      }),
    );
    m.layers.set(layer);
    m.castShadow = m.receiveShadow = !flat;
    scene.add(m);
    return m;
  }
  function box(c, x, y, z, w, h, d, rz = 0, ry = 0) {
    add(new T.BoxGeometry(w, h, d), c, x, y, z, 0, ry, rz);
  }
  function rock(c, x, y, z, w, h, d, n = 0) {
    add(
      new T.DodecahedronGeometry(1, n).scale(w, h, d),
      c,
      x,
      y,
      z,
      0,
      r() * 3,
    );
  }
  function rod(c, a, b, t, u = t, n = 7) {
    let v = V(...b).sub(V(...a)),
      m = V(...a).addScaledVector(v, 0.5);
    add(
      new T.CylinderGeometry(u, t, v.length(), n).applyQuaternion(
        new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()),
      ),
      c,
      ...m.toArray(),
    );
  }
  function wire(a, b, s = 0.3, t = 0.015, c = ink) {
    let p = a;
    for (let i = 1; i <= 12; i++) {
      let f = i / 12,
        q = a.map(
          (x, k) => x + (b[k] - x) * f - (k === 1 ? s * 4 * f * (1 - f) : 0),
        );
      rod(c, p, q, t, t, 4);
      p = q;
    }
  }
  function face(c, ...p) {
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p.flat(), 3));
    add(g, c);
  }
  function wave(c, x, y, z, w, h, d) {
    add(new T.PlaneGeometry(w, d), c, x, y, z, -Math.PI / 2);
  }
  // sea and broken light
  box(0x168399, 0, -0.76, -5, 24, 0.22, 13);
  for (let i = 0; i < 1150; i++) {
    let x = r() * 23.6,
      z = r() * 12.8 - 11.4;
    wave(
      [0x116784, 0x35a8b1, 0x50c3c4, foam, 0x17899f][i % 5],
      x - 11.8,
      -0.644 + r() * 0.009,
      z,
      r() * 0.68 + 0.03,
      0.006,
      0.015 + r() * 0.074,
    );
  }
  for (let i = 0; i < 180; i++)
    wave(
      i % 4 ? 0x125470 : 0x237c8c,
      r() * 23 - 11.5,
      -0.63,
      -11.3 + r() ** 2 * 3,
      r() * 1,
      0.012,
      0.07,
    );
  box(night, 0, -0.59, -13, 24, 1.55, 4);
  for (let i = 0; i < 32; i++) {
    box(
      i % 3 ? blue : slate,
      i * 0.75 - 11.625,
      -0.16,
      -10.98,
      0.732,
      0.67,
      0.14,
    );
    box(white, i * 0.75 - 11.625, 0.21, -10.98, 0.74, 0.09, 0.24);
  }
  function house(x, z, w, h, c) {
    let y = h + 0.25,
      roof = night;
    box(c, x, 0.25 + h / 2, z - 1.35, w, h, 2.7);
    for (let k of [-1, 1]) {
      face(
        c,
        [x - w / 2, y, z - 1.35 + k * 1.35],
        [x + w / 2, y, z - 1.35 + k * 1.35],
        [x, y + w * 0.26, z - 1.35 + k * 1.35],
      );
      box(
        k < 0 ? slate : roof,
        x + k * w * 0.26,
        y + w * 0.124,
        z - 1.35,
        w * 0.61,
        0.105,
        3.12,
        -k * 0.48,
      );
      for (let i = 0; i < 28; i++)
        box(
          k < 0 ? blue : 0x355368,
          x + k * w * 0.26,
          y + w * 0.124 + 0.06,
          z + 0.2 - i * 0.115,
          w * 0.61,
          0.03,
          0.032,
          -k * 0.48,
        );
      box(
        white,
        x + k * w * 0.265,
        y + w * 0.124,
        z + 0.23,
        w * 0.63,
        0.095,
        0.09,
        -k * 0.48,
      );
      box(blue, x + k * (w / 2 - 0.08), y / 2, z + 0.02, 0.1, y, 0.11);
    }
    for (let i = -w / 2 + 0.2; i < w / 2; i += 0.16)
      box(0x88abb0, x + i, y / 2, z + 0.008, 0.018, y - 0.3, 0.023);
    box(blue, x, 0.95, z + 0.042, w * 0.46, 1.45, 0.09);
    for (let i = -2; i <= 2; i++) {
      box(night, x + i * w * 0.15, y - 0.45, z + 0.06, w * 0.135, 0.48, 0.11);
      box(
        0x75bdc8,
        x + i * w * 0.15,
        y - 0.39,
        z + 0.125,
        w * 0.107,
        0.29,
        0.02,
      );
      box(white, x + i * w * 0.15, y - 0.41, z + 0.14, 0.026, 0.35, 0.025);
    }
    box(night, x, y - 0.8, z + 0.18, w * 0.97, 0.08, 0.45);
    box(blue, x, y + 0.21, z + 0.03, 0.53, 0.24, 0.08);
    for (let j = 0; j < 5; j++)
      box(slate, x, y + 0.11 + j * 0.05, z + 0.08, 0.48, 0.018, 0.03);
  }
  house(-3.65, -12, 5.8, 2.65, 0xe3e0ce);
  house(-8.8, -12, 4.4, 2.18, 0xa7cccd);
  house(6, -12, 3.8, 2, white);
  house(9.9, -12, 3.5, 3, 0x92afb4);
  for (let i = 0; i < 23; i++)
    rock(
      i % 2 ? 0x326273 : 0x428483,
      r() * 4 + 1,
      0.54 + r(),
      -14,
      0.84,
      0.94,
      0.8,
    );
  function pole(x, z, h) {
    rod(blue, [x, 0, z], [x, h, z], 0.075, 0.053);
    for (let y of [h - 0.45, h - 0.94]) {
      box(night, x, y, z, 1.15, 0.064, 0.08);
      for (let j of [-0.5, 0, 0.5])
        rod(white, [x + j, y, z], [x + j, y + 0.14, z], 0.04);
    }
  }
  for (let x of [-6.8, 4, 10]) pole(x, -11.4, 5.6);
  for (let i = 0; i < 3; i++) {
    wire(
      [-7.3 + i * 0.5, 5.27, -11.4],
      [3.5 + i * 0.5, 5.27, -11.4],
      0.84 + i * 0.22,
      0.012,
    );
    wire([3.5 + i * 0.5, 5.27, -11.4], [9.5 + i * 0.5, 5.27, -11.4]);
  }
  batch();
  // ferry, flared hull
  for (let i = 0; i < 92; i++) {
    let t = i / 91,
      x = 0.3 + t * 4.8,
      b = Math.min(1, (1 - t) * 7, Math.sqrt(t) * 2.5);
    box(
      i < 8 ? blue : night,
      x,
      -0.394 + (1 - b) * 0.18,
      -8.65,
      0.055,
      0.48,
      1.44 * b + 0.05,
    );
    box(white, x, -0.21 + (1 - b) * 0.18, -8.65, 0.056, 0.18, 1.49 * b + 0.05);
    box(blue, x, -0.1 + (1 - b) * 0.18, -8.65, 0.055, 0.06, 1.55 * b + 0.05);
  }
  box(white, 2.93, 0.32, -8.61, 2.95, 0.8, 1.22);
  box(white, 2.45, 0.88, -8.61, 1.33, 0.65, 1.04);
  for (let k of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      box(blue, 1.64 + i * 0.284, 0.43, -8.61 + k * 0.615, 0.213, 0.32, 0.034);
    for (let i = 0; i < 4; i++)
      box(night, 1.98 + i * 0.31, 0.94, -8.61 + k * 0.53, 0.24, 0.34, 0.04);
    for (let i = 0; i < 18; i++)
      rod(
        white,
        [0.84 + i * 0.23, -0.1, -8.65 + k * 0.68],
        [0.84 + i * 0.23, 0.18, -8.65 + k * 0.68],
        0.017,
      );
    box(white, 2.8, 0.18, -8.65 + k * 0.68, 4, 0.025, 0.026);
    for (let i = 0; i < 5; i++)
      add(
        new T.TorusGeometry(0.14, 0.046, 6, 14),
        ink,
        1.25 + i * 0.73,
        -0.24,
        -8.65 + k * 0.79,
      );
  }
  box(blue, 2.93, 0.72, -8.61, 3.14, 0.065, 1.36);
  box(white, 2.45, 1.24, -8.61, 1.65, 0.09, 1.33);
  rod(night, [3.66, 0.71, -8.61], [3.8, 1.35, -8.61], 0.17);
  rod(white, [2.47, 1, -8.61], [2.47, 2.28, -8.61], 0.046, 0.022);
  box(white, 2.47, 1.94, -8.61, 0.72, 0.044, 0.04);
  wire([0.78, 0.25, -8.6], [2.47, 2.18, -8.6], 0.08, 0.012);
  wire([2.47, 2.18, -8.6], [4.8, 0.24, -8.6], 0.12, 0.012);
  for (let i = 0; i < 76; i++)
    wave(
      i % 4 ? blue : foam,
      0.5 + r() * 4.3,
      -0.606,
      -7.8 + r() * 0.93,
      0.35,
      0.01,
      0.044,
    );
  batch();
  scene.children.at(-1).position.x = 0.94;
  // quay
  box(ink, 0, -0.62, 2.64, 10, 1.14, 5, 0, -0.21);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 6; j++) {
      let x = (i - 5.5) * 0.82,
        z = j * 0.825 + 0.42;
      box(
        [0x152338, 0x1c2b40, 0x1f3042][(i + j * j) % 3],
        x * 0.978 - z * 0.208,
        -0.067,
        0.14 + x * 0.208 + z * 0.978,
        0.813,
        0.115,
        0.818,
        0,
        -0.21,
      );
    }
  box(blue, 0, -0.49, 0, 10, 0.96, 0.55, 0, -0.21);
  for (let i = -6; i <= 6; i++)
    box(0x789196, i * 0.75, -0.044, i * 0.16, 0.74, 0.086, 0.62, 0, -0.21);
  for (let x of [-3.6, -2, 2.45, 3.94]) {
    let z = x * 0.213 + 0.21;
    rod(ink, [x, 0, z], [x, 0.41, z], 0.135, 0.102);
    rod(ink, [x - 0.19, 0.34, z], [x + 0.19, 0.34, z], 0.085);
    for (let i = 0; i < 4; i++)
      add(
        new T.TorusGeometry(0.19 + i * 0.03, 0.031, 5, 22),
        slate,
        x,
        0.05,
        z,
        Math.PI / 2,
      );
  }
  wire([-3.6, 0.34, -0.55], [-2, 0.34, -0.21], 0.24, 0.034, slate);
  for (let i = 0; i < 3; i++) {
    box(blue, -3 + i * 0.58, 0.27, 1, 0.55, 0.55, 0.55);
    for (let a of [-1, 1])
      box(slate, -3 + i * 0.58 + a * 0.2, 0.27, 1, 0.037, 0.56, 0.57);
  }
  // traveller in sea wind
  for (let k of [-1, 1]) {
    rod(ink, [k * 0.139, 0.093, 0], [k * 0.09, 0.84, 0], 0.055, 0.113);
    rock(ink, k * 0.14, 0.055, -0.025, 0.088, 0.064, 0.145);
    rod(night, [k * 0.192, 1.345, 0], [k * 0.264, 1.07, 0.02], 0.089, 0.073);
    rod(night, [k * 0.264, 1.07, 0.02], [k * 0.26, 0.86, 0], 0.073, 0.048);
    rock(0xd5ac83, k * 0.26, 0.843, 0, 0.048, 0.075, 0.05);
  }
  rod(0x19334a, [0, 0.83, 0], [0, 1.39, 0], 0.2, 0.233);
  rod(0x1d364a, [-0.055, 0.56, 0.034], [0, 1.1, 0], 0.318, 0.18);
  rock(ink, 0, 1.591, 0, 0.17, 0.206, 0.169, 1);
  rock(ink, -0.065, 1.468, 0.084, 0.16, 0.126, 0.12);
  rock(white, 0, 1.394, 0, 0.218, 0.06, 0.201);
  face(white, [-0.1, 1.41, 0.16], [-0.47, 1.24, 0.26], [-0.12, 1.33, 0.15]);
  rod(0xb97320, [-0.16, 1.42, 0.156], [0.255, 0.856, 0.19], 0.023);
  box(0xe58b13, 0.22, 0.791, 0.174, 0.364, 0.31, 0.168, 0.071);
  box(0xffb321, 0.22, 0.847, 0.265, 0.36, 0.134, 0.025, 0.071);
  box(0x904014, 0.22, 0.79, 0.281, 0.048, 0.088, 0.02);
  batch();
  box(0x16253a, 0, -0.1, 25, 110, 0.16, 43);
  box(0x15677f, 0, -0.73, -9, 110, 0.1, 19);
  batch(1);
  // distant islands and summer clouds, photo only
  for (let i = 0; i < 50; i++)
    rock(
      i % 2 ? 0x82b4c6 : 0x94c1cd,
      r() * 110 - 55,
      -3,
      -42 - r() * 18,
      11,
      7 + r() * 7,
      9,
      1,
    );
  for (let i = 0; i < 80; i++) {
    let x = r() * 84 - 42;
    rock(
      0xfffdf0,
      x,
      10 + r() * 2,
      -50,
      5,
      1 + r() * 4 * Math.abs(Math.sin(x * 0.108)),
      4,
      1,
    );
  }
  for (let i = 0; i < 7; i++) {
    let x = -5 + i * 1.6,
      y = 5 + r() * 1.7;
    for (let k of [-1, 1])
      face(
        blue,
        [x, y, -17],
        [x + k * 0.27, y + 0.13, -17],
        [x + k * 0.082, y + 0.016, -17],
      );
  }
  batch(1, true);
  const sun = new T.DirectionalLight(0xfff4d9, 2.32);
  sun.position.set(-9, 14, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.015;
  scene.add(sun, new T.HemisphereLight(0xe1f7ff, 0x9dbacf, 1.94));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  photo.layers.enable(1);
  renderer.setScissorTest(true);
  let layout = "",
    lastMap = "",
    lastShot = "";
  return (w, h, views, state, angle) => {
    const key = JSON.stringify([w, h, views]);
    if (layout !== key) {
      layout = key;
      lastMap = lastShot = "";
      renderer.setScissor(0, 0, canvas.width, canvas.height);
      renderer.clear();
    }
    if (canvas.width !== w || canvas.height !== h)
      renderer.setSize(w, h, false);
    for (let [kind, x, y, width, height] of views) {
      const cam = kind === "map" ? map : photo;
      if (cam === map) {
        if (lastMap === angle) continue;
        lastMap = angle;
        Object.assign(map, {
          left: -19,
          right: 19,
          top: 38 / 3,
          bottom: -38 / 3,
          near: 0.1,
          far: 150,
        });
        const center = V(0, 0, -1.5);
        map.position
          .copy(center)
          .add(V(Math.sin(angle) * 50, 39, Math.cos(angle) * 50));
        map.lookAt(center);
        scene.background = null;
      } else {
        if (lastShot === state.join()) continue;
        lastShot = state.join();
        const [d, v, H, X, p] = state;
        photo.position.set(X, H, d);
        photo.rotation.x = (p * Math.PI) / 180;
        photo.fov = v;
        photo.aspect = 1.5;
        scene.background = new T.Color(0x63b9db);
      }
      cam.updateProjectionMatrix();
      renderer.setViewport(x, y, width, height);
      renderer.setScissor(x, y, width, height);
      renderer.render(scene, cam);
    }
  };
}
