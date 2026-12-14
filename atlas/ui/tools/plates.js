// Draw offline at a fixed resolution. Coordinates are in the design grid
// of each plate. No photographic sources, remote assets or colour LUTs.
const plates = {};
function drawPlate(name) {
  const { w, h, render, scale = 2, seed = 71, quality = 0.91 } = plates[name];
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);
  let s = seed;
  const rand = () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296;
  const { sin, cos, sqrt, PI, pow, abs } = Math,
    tau = PI * 2;
  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function trace(n, fn, color, width = 1, fill = false) {
    c.beginPath();
    for (let i = 0; i <= n; i++) c.lineTo(...fn(i / n, i));
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function gradient(g, stops) {
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }
  const linear = (x, y, X, Y, ...stops) =>
    gradient(c.createLinearGradient(x, y, X, Y), stops);
  const halo = (x, y, r, ...stops) =>
    gradient(c.createRadialGradient(x, y, 0, x, y, r), stops);
  function light(x, y, r, rgb, power = 1) {
    dot(
      x,
      y,
      r,
      halo(
        x,
        y,
        r,
        `rgba(${rgb},${power})`,
        `rgba(${rgb},${power * 0.29})`,
        `rgba(${rgb},0)`,
      ),
    );
  }
  function grain(strength) {
    const { width, height } = canvas;
    const data = c.getImageData(0, 0, width, height);
    for (let i = 0; i < data.data.length; i += 4) {
      const delta = (rand() + rand() - 1) * strength;
      for (let a = 0; a < 3; a++) data.data[i + a] += delta;
    }
    c.putImageData(data, 0, 0);
  }
  render({
    c,
    rand,
    dot,
    trace,
    light,
    halo,
    linear,
    grain,
    w,
    h,
    tau,
    PI,
    sin,
    cos,
    sqrt,
    pow,
    abs,
  });
  return canvas.toDataURL("image/webp", quality);
}

plates.drift = {
  w: 900,
  h: 680,
  quality: 0.78,
  scale: 1.6,
  seed: 821,
  render({
    c,
    rand,
    trace,
    light,
    linear,
    dot,
    grain,
    tau,
    PI,
    sin,
    cos,
    sqrt,
    pow,
    w,
    h,
  }) {
    c.fillStyle = linear(
      30,
      0,
      200,
      h,
      "#004478",
      "#082257",
      "#06133c",
      "#040e28",
    );
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    light(800, -110, 610, "0,155,154", 0.9);
    light(115, 490, 380, "13,46,139", 0.85);
    for (let i = 0; i < 58; i++) {
      let x = rand() * 1100;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + rand() * 50, 0);
      c.lineTo(x - 130 - rand() * 230, h);
      c.lineTo(x - 310, h);
      c.fillStyle = linear(
        x,
        0,
        x - 240,
        h,
        "#63fcff05",
        "#2678ff02",
        "#00aaff00",
      );
      c.fill();
    }
    for (let i = 0; i < 1800; i++) {
      const x = rand() * w,
        y = rand() * h,
        r = rand() ** 7;
      dot(x, y, r * 1.2 + 0.18, "#9de8ff77");
      if (r > 0.82) light(x, y, r * 8, "70,205,255", rand() * 0.45);
    }
    function medusa(x, y, r, angle, opacity = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(r / 200, r / 200);
      c.globalAlpha = opacity;
      light(0, -20, 284, "8,113,197", 0.92);
      light(10, 100, 190, "145,57,100", 0.9);
      // Threadlike tentacles follow the same current with different phase.
      for (let i = 0; i < 112; i++) {
        const a = rand() * tau,
          u = cos(a),
          v = sin(a),
          len = 240 + rand() * 410;
        const thick = rand() ** 2;
        const col = i % 4 ? "#98ccff60" : "#ff8a5966";
        const amp = rand() * 18;
        trace(
          200,
          (t) => {
            const s = t * len;
            return [
              u * (169 - 44 * t) +
                61 * sin(s * 0.013) * t +
                amp * sin(s * 0.04 + a) * t -
                120 * t * t,
              s + v * 39 + 22,
            ];
          },
          linear(
            0,
            0,
            0,
            len,
            col,
            i % 2 ? "#8adcff53" : "#ff998054",
            "#639ae500",
          ),
          0.26 + thick * 0.95,
        );
      }
      // Broad frilled oral arms. Fine lines fold across neighbouring ribbons.
      for (let i = 0; i < 7; i++) {
        const a = i * 2.3,
          len = 208 + rand() * 180,
          start = (rand() - 0.5) * 140;
        const ribbon = (t, j) => {
          const k = len * t,
            l = 1 - t;
          const wave = cos(k * 0.16 + a);
          const e =
            (0.8 + 0.2 * sin(k * 0.06) + 0.23 * sin(k * 0.41 + a)) *
            (1 - t * 0.7);
          return [
            start +
              32 * sin(k * 0.031 + a) +
              t * 42 * sin(k * 0.015) -
              t * t * 47 +
              e * j * 37 * wave,
            k + 8 + e * j * 16 * sin(k * 0.16 + a),
          ];
        };
        for (let n = 0; n < 90; n++) {
          const j = (n - 45) / 45;
          trace(
            250,
            (t) => ribbon(t, j),
            linear(
              0,
              0,
              0,
              len,
              "#ffd99b09",
              i % 2 ? "#ffad940d" : "#f059780a",
              "#ff7c8a04",
            ),
            0.8,
          );
        }
        for (let n = 0; n < 290; n++) {
          const t = rand(),
            [x, y] = ribbon(t, rand() > 0.5 ? 1 : -1);
          dot(
            x + rand() * 5,
            y + rand() * 4,
            rand() * 1.4,
            rand() > 0.3 ? "#ffbc8866" : "#ff978833",
          );
        }
      }
      function bell(a, t) {
        const k = t * 1.7;
        const b = 1 + (0.035 * sin(16 * a) + 0.014 * sin(38 * a + 1)) * t * t;
        return [
          198 * sin(k) * cos(a) * b,
          23 -
            188 * cos(k) +
            53 * sin(k) * sin(a) * b +
            9 * sin(16 * a) * t ** 6,
        ];
      }
      // Transmitted colour through a ribbed, nearly transparent bell.
      for (let i = 0; i < 360; i++) {
        const t = i / 360;
        trace(170, (u) => bell(u * tau, t), "#13285801", 0.7, true);
      }
      for (let i = 0; i < 1090; i++) {
        const a = (i * tau) / 1090;
        const col = cos(16 * a) > 0.9 ? "#92e4ff27" : "#82dbf609";
        trace(
          65,
          (t) => bell(a + 0.013 * sin(t * 11 + a), t),
          linear(0, -180, 0, 62, "#caffff20", col, col, "#9cceff19"),
          0.73,
        );
      }
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16 + 0.08;
        trace(85, (t) => bell(a + 0.03 * sin(t * 9), t), "#75ecff58", 1.3);
        for (let j = 0; j < 14; j++) {
          let from = 0.2 + rand() * 0.7,
            dir = j % 2 ? 1 : -1;
          trace(
            55,
            (t) =>
              bell(
                a +
                  0.03 * sin(from * 9) +
                  dir * (t + 0.09 * sin(20 * t)) * 0.136,
                from + t * 0.16,
              ),
            "#8dffe654",
            0.44,
          );
        }
      }
      for (let i = 0; i < 4800; i++) {
        const a = rand() * tau,
          t = i < 1900 ? 1 - rand() * 0.056 : sqrt(rand());
        const [x, y] = bell(a, t);
        const size = rand() ** 5;
        dot(
          x,
          y,
          0.25 + size * (i < 1900 ? 2 : 1.35),
          i < 1900 ? "#ffe5b880" : "#aff6f687",
        );
        if (size > 0.7) light(x, y, 3 + size * 5, "33,129,205", 0.29);
      }
      trace(490, (u) => bell(u * tau, 1), "#72ebffcc", 2);
      for (let i = 0; i < 4; i++) {
        const a = (i * tau) / 4;
        trace(
          100,
          (u) => {
            const t = u * tau,
              r = 48 + 34 * sin(t);
            return [
              cos(a) * r + 25 * cos(t) * sin(a),
              sin(a) * r * 0.62 - 53 + cos(t) * cos(a) * 15,
            ];
          },
          "#ffc0a5ab",
          2,
        );
      }
      light(-82, -107, 88, "13,120,130", 0.36);
      c.restore();
    }
    medusa(58, 26, 90, 0.63, 0.32);
    medusa(486, 604, 75, 0.32, 0.46);
    medusa(855, 561, 65, -0.38, 0.8);
    medusa(133, 467, 125, 0.38, 0.94);
    medusa(696, 196, 183, -0.34);
    c.globalCompositeOperation = "source-over";
    grain(5);
  },
};

plates.wake = {
  w: 900,
  h: 500,
  scale: 1.42,
  quality: 0.8,
  seed: 581,
  render({
    w,
    h,
    c,
    dot,
    rand,
    linear,
    light,
    trace,
    grain,
    sin,
    cos,
    abs,
    pow,
    sqrt,
  }) {
    // Aft, the headlands recede and foam fans out towards the viewer.
    const horizon = 146,
      center = 492;
    c.fillStyle = linear(0, 0, 0, horizon, "#386cad", "#7fb9df", "#e8e4cf");
    c.fillRect(0, 0, w, horizon);
    light(192, 62, 240, "255,236,176", 0.6);
    for (let i = 0; i < 2800; i++) {
      const x = rand() * w,
        y = 42 + rand() * 102;
      const ridge =
        105 + 16 * sin(x / 52) + 14 * sin(x / 24) + 4 * sin(0.18 * x);
      if (y > ridge || (y < 53 && rand() > 0.88)) {
        c.fillStyle = "rgba(255,251,237," + rand() * 0.14 + ")";
        c.fillRect(x, y, rand() * 49, rand() * 4);
      }
    }
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.moveTo(0, horizon);
      for (let x = 0; x < w; x++) {
        const ridge =
          22 +
          12 * sin(0.014 * x + 2 * j) +
          9 * cos(0.043 * x - j * 0.4) +
          7 * sin(x * 0.023 + j * 2) +
          2 * sin(x * 0.15) +
          rand() * 1.3;
        const z = 1.6 * (abs(x - 450) / 450) ** 0.67;
        c.lineTo(x, Math.min(horizon, horizon - ridge * z + j * 7));
      }
      c.lineTo(w, horizon);
      c.fillStyle = ["#909da8", "#71889a", "#436878", "#2f525d"][j];
      c.fill();
    }
    c.fillStyle = linear(
      0,
      horizon,
      0,
      h,
      "#538a9c",
      "#146a86",
      "#005973",
      "#065170",
      "#163852",
    );
    c.fillRect(0, horizon, w, h - horizon);
    function foam(x, y) {
      return (
        0.7 * sin(x * 0.028 + y * 0.07) +
        0.44 * cos(x * 0.15 + y * 0.053) +
        0.33 * sin(x * 0.27 - y * 0.3) +
        0.32 * cos(x * 0.5 + y * 0.47)
      );
    }
    for (let i = 0; i < 148000; i++) {
      const d = pow(rand(), 1.52),
        y = horizon + 1 + d * (h - horizon),
        x = rand() * w;
      const scale = 0.15 + d,
        length = (rand() ** 2 * 24 + 2) * scale;
      const tone = sin(
        5 * sqrt(y - horizon) +
          sin(x * 0.016) +
          sin(x * 0.1) * 0.6 +
          sin(0.42 * y) * 0.7,
      );
      const curve = center - 70 * d + 37 * sin(d * 4) + sin(d * 17) * 14 * d;
      const distance = abs((x - curve) / (3 + d * 310));
      const stripe = sin(x * 0.026 + y * 0.04) + cos(y * 0.084 - x * 0.021);
      const kick = 0.11 * foam(x, y) + 0.07 * stripe;
      const edge = distance + kick;
      const sun = Math.exp(-0.000072 * (x - 188 + 34 * stripe) ** 2);
      let color = tone > 0.4 ? "#8cc5ce" : "#0b3458",
        alpha = (rand() * 0.28 + 0.05) * abs(tone);
      if (sun > 0.5 && tone > 0.6 && rand() < 0.24) {
        color = "#fff2c4";
        alpha = sun * rand();
      }
      if (edge < 1.4 && edge > 0.99) {
        color = "#3ea2a5";
        alpha = rand() * 0.77;
      }
      if (edge < 0.93) {
        color = foam(x + 11, y * 1.2) > 0.35 ? "#d9fff7" : "#5bc0c2";
        alpha = rand() * 0.75;
      }
      if (
        abs(edge - 1) < 0.09 ||
        (edge < 0.66 && stripe + foam(x, y) > 0.88) ||
        abs(edge - 0.66) < 0.034
      ) {
        color = "#fffdf0";
        alpha = 0.65 + rand() * 0.35;
      }
      c.globalAlpha = alpha;
      c.fillStyle = color;
      c.fillRect(x, y, length, (rand() * 2.8 + 0.65) * scale);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      const x = 500 + rand() * 252,
        y = 30 + rand() * 60,
        k = 0.31 + rand() * 0.45;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      c.rotate(rand() * 0.9 - 0.45);
      c.beginPath();
      c.moveTo(-19, -5);
      c.quadraticCurveTo(-5, -5, 0, 1);
      c.quadraticCurveTo(6, -5, 19, -6);
      c.quadraticCurveTo(5, -2, 0, 5);
      c.quadraticCurveTo(-4, -1, -19, -5);
      c.fillStyle = "#1e3646";
      c.fill();
      c.restore();
    }
    grain(11);
  },
};

// Shell study. The radius describes successive growth fronts. Radial
// folds, growth bands, pores and lighting are evaluated in shell coordinates.
plates.shell = {
  w: 550,
  h: 465,
  scale: 1.8,
  quality: 0.89,
  seed: 9765,
  render({ c, rand, linear, trace, PI, sin, cos, pow, sqrt, abs }) {
    const W = c.canvas.width,
      H = c.canvas.height;
    const scale = W / 550;
    const data = c.createImageData(W, H),
      pixels = data.data;
    const sat = (x) => Math.max(0, Math.min(x, 1));
    const tone = (a) => 0.5 + 0.5 * sin(a);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const X = i / scale - 252,
          Y = j / scale - 38;
        const x = X * 0.995 - Y * 0.0998,
          y = Y * 0.995 + X * 0.0998;
        const a = Math.atan2(x, y);
        const r = sqrt(x * x + y * y);
        const s = x / 211,
          t = y / 370;
        const rib =
          a * 62 + 0.08 * sin(a * 24) + 0.00094 * r + 0.022 * sin(0.14 * r);
        const perimeter =
          376 *
            (1 - 0.337 * a * a + 0.026 * sin(a * 4)) *
            (1 - 0.21 * pow(abs(a), 6)) +
          4.1 * cos(rib) +
          1.1 * sin(a * 175) +
          0.63 * sin(a * 443);
        const u = r / perimeter;
        const side = abs(a);
        if (
          (side > 1.12 + 0.018 * sin(0.15 * r) - 0.13 * sat((r - 167) / 95) ||
            u > 1 + rand() * 0.004 ||
            r < 6) &&
          !(
            abs(x) < 128 - y * 0.085 &&
            y > 8 + abs(x) * 0.012 + sin(x * 0.19) * 0.45 &&
            y < 86 - abs(x) * 0.096 + sin(x * 0.16) * 2
          )
        )
          continue;
        const fan = side < 1.1;
        const layer = fan ? u * 359 : r + 0.36 * x;
        const q =
          layer +
          0.7 * sin(a * 26 + layer * 0.06) +
          0.22 * sin(192 * a) +
          0.9 * sin(a * 13);
        const growth = sin(q * 3.6) + sin(q * 1.8) + 0.95 * cos(q * 4.8);
        const grooves =
          sin(3 * rib) + 0.78 * cos(5 * rib) + 0.5 * sin(17 * rib);
        const ridge = fan ? pow(0.5 + 0.5 * cos(rib), 0.65) : 0.44;
        const bump = fan
          ? sin(rib) * 0.24 + 0.025 * grooves
          : sin(rib * 2) * 0.046;
        const luster = pow(sat(1 - Math.hypot(s + 0.27, t - 0.36)), 3) * 0.7;
        const crease = fan ? 1 - 0.42 * pow(1 - ridge, 3) : 0.89;
        const shade =
          (0.87 + 0.11 * ridge - 0.25 * s - 0.13 * t * t + bump + luster) *
          crease;
        const ring = tone(
          0.088 * layer + 0.7 * sin(q * 0.19) + 0.6 * sin(22 * a + q * 0.04),
        );
        const color = fan
          ? sat(
              0.38 +
                0.36 * cos(3.5 * rib + 1.55 * q) +
                0.33 * ring +
                0.24 * sin(7 * a) +
                0.12 * sin(53 * a) -
                0.28 * ridge,
            )
          : 0.4;
        const undertone = sat(
          (abs(a) - 0.78) * 2 + (1 - u) * 0.13 + 0.09 * sin(q * 0.12),
        );
        const red = 1 - 0.29 * color + 0.13 * ring;
        const patina =
          rand() * 0.045 +
          growth * 0.026 +
          0.012 * grooves +
          0.033 * sin(q * 1.14);
        const edge = sat((1 - u) * 31);
        const k = (j * W + i) * 4;
        const bleached = fan
          ? sat(0.55 * pow(sat(u), 9) + 0.7 * pow(1 - sat(u), 6) + 0.22 * ridge)
          : 0.4;
        const ink = (1 - bleached) * (0.78 + 0.18 * tone(a * 157 + q * 0.07));
        pixels[k] = 255 * sat(red * (0.83 * shade + 0.19) + patina);
        pixels[k + 1] =
          242 *
          sat(
            (1 - 0.84 * ink * (color + 0.43)) * (0.85 * shade + 0.1) +
              patina +
              0.07 * undertone,
          );
        pixels[k + 2] =
          215 *
          sat(
            (1 - 0.85 * ink * (color + 0.63)) * (0.84 * shade + 0.18) +
              patina +
              0.09 * undertone,
          );
        pixels[k + 3] = 255 * (fan ? 0.88 + 0.12 * edge : 1);
      }
    c.putImageData(data, 0, 0);
  },
};

plates.sound = {
  w: 960,
  h: 620,
  scale: 1.54,
  seed: 361,
  quality: 0.79,
  render({
    c,
    w,
    h,
    rand,
    sin,
    cos,
    abs,
    pow,
    sqrt,
    PI,
    light,
    trace,
    linear,
    grain,
    dot,
  }) {
    function polygon(points, color) {
      c.beginPath();
      points.forEach((p) => c.lineTo(...p));
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function rect(x, y, width, height, color) {
      c.fillStyle = color;
      c.fillRect(x, y, width, height);
    }
    function line(points, color, width = 1) {
      c.beginPath();
      points.forEach((p) => c.lineTo(...p));
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    rect(
      0,
      0,
      w,
      345,
      linear(0, -10, 180, 346, "#0a65ae", "#649ed1", "#f6bbb2", "#ffe2a8"),
    );
    for (let i = 0; i < 5200; i++) {
      const x = rand() * w;
      const y = 100 + rand() * 170;
      const crest =
        141 +
        30 * sin(x / 99) +
        25 * cos(x / 55) +
        19 * cos(x / 21) +
        8 * sin(x / 12);
      if (y < crest) continue;
      c.globalAlpha = (1 - y / 305) * 0.32;
      dot(x, y, rand() * 17, rand() > 0.2 ? "#ffd1b5" : "#ffefbc");
    }
    c.globalAlpha = 1;
    light(574, 166, 301, "255,192,111", 0.88);
    dot(574, 166, 65, "#fff9d5");
    for (let j = 0; j < 5; j++) {
      const ridge = (x) =>
        325 -
        (104 - 13 * j) *
          (1 +
            0.35 * cos(x * 0.024 - j) +
            0.38 * sin(x * 0.007 + j * 7) +
            0.19 * cos(x * 0.069 + 1.7 * j)) *
          (0.42 + (0.67 * abs(x - 440)) / 500);
      c.beginPath();
      c.moveTo(0, 350);
      for (let x = 0; x < w; x++) c.lineTo(x, ridge(x) + rand() * 4);
      c.lineTo(w, 350);
      c.fillStyle = ["#d38f79", "#bf806d", "#9f7d7a", "#71657c", "#284d62"][j];
      c.fill();
    }
    rect(
      0,
      322,
      w,
      h - 322,
      linear(0, 322, 0, h, "#fdc391", "#4bacc1", "#047e9e", "#005479"),
    );
    for (let i = 0; i < 38000; i++) {
      const x = rand() * w,
        y = 322 + (h - 322) * pow(rand(), 1.4);
      const z = (y - 317) / (h - 317);
      const k =
        sin(sqrt(y - 316) * 5 + 0.42 * sin(x / 34) + cos(0.4 * y) * 0.8) +
        cos(x * 0.11 + sin(y * 0.46)) * 0.28;
      const glare = Math.exp(-((x - 552 + z * 66) ** 2) / (50 + 78 * z) ** 2);
      const bright = rand() < glare;
      c.globalAlpha = rand() * (bright ? 0.83 : 0.44) * (0.4 + abs(k) * 0.64);
      rect(
        x,
        y,
        rand() * 54 * (z + 0.17),
        0.16 + rand() * 1.75 * (z + 0.3),
        bright
          ? k > 0.1
            ? "#fff8ae"
            : "#ff914a"
          : k > 0.1
            ? "#71ede2"
            : "#054e74",
      );
    }
    c.globalAlpha = 1;
    // Suspension bridge. Paired parapets, trusses and repeatable verticals.
    c.save();
    c.translate(0, 12);
    c.transform(1, -0.038, 0, 1, 0, 0);
    for (const x of [217, 713]) {
      rect(x - 17, 306, 42, 32, "#243454");
      rect(x - 17, 306, 36, 31, "#bc533b");
      rect(x - 10, 69, 23, 245, "#a73326");
      rect(x - 10, 69, 10, 245, "#ff7950");
      rect(x - 11, 64, 24, 9, "#fc9a61");
      rect(x + 22, 70, 8, 240, "#963a2d");
      for (let j = 0; j < 5; j++) {
        rect(x + 12, 83 + 44 * j, 16, 6, "#892820");
        line(
          [
            [x + 12, 90 + 44 * j],
            [x + 25, 125 + 44 * j],
          ],
          "#a53827",
          2,
        );
      }
    }
    function curve(x) {
      if (x < 217) return 74 + (217 - x) * 0.78;
      if (x > 713) return 74 + (x - 713) * 0.78;
      return 229 - 155 * ((x - 465) / 248) ** 2;
    }
    for (let x = 2; x < w; x += 14) {
      line(
        [
          [x, curve(x)],
          [x, 267],
        ],
        "#b43d27",
        1.2,
      );
      line(
        [
          [x, 270],
          [x + 7, 280],
          [x + 14, 270],
        ],
        "#962c22",
        2.5,
      );
    }
    trace(500, (t) => [t * w, curve(t * w)], "#8d302c", 6);
    trace(500, (t) => [t * w, curve(t * w) - 2], "#ff8154", 3);
    rect(0, 265, w, 5, "#ff824e");
    rect(0, 269, w, 4, "#86231d");
    rect(0, 279, w, 5, "#782c32");
    c.restore();
    for (const side of [-1, 1]) {
      const head = (x) =>
        231 +
        side * 8 +
        pow(x / 300, 1.34) * 167 +
        sin(x * 0.045) * 13 +
        cos(x * 0.12) * 3;
      c.save();
      if (side === 1) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      c.beginPath();
      c.moveTo(0, 365);
      for (let x = 0; x <= 305; x++) c.lineTo(x, Math.min(380, head(x)));
      c.lineTo(0, 390);
      c.fillStyle = "#103c42";
      c.fill();
      for (let i = 0; i < 3600; i++) {
        const x = rand() * 316;
        if (head(x) > 378) continue;
        const y = head(x) + rand() * (379 - head(x));
        const sun = 1 - rand() ** 2;
        dot(
          x,
          y,
          rand() * 11,
          "hsl(" + (128 + rand() * 50) + " 46% " + (14 + sun * 31) + "%)",
        );
      }
      c.restore();
    }
    // Coastal village.
    for (let j = 0; j < 47; j++) {
      const x = rand() * 276,
        y = 332 + rand() * 48;
      rect(x, y, 18, 11, "#ffdfb6");
      rect(x + 2, y + 3, 4, 6, "#243748");
      rect(x + 10, y + 3, 4, 6, "#2c4b5b");
      polygon(
        [
          [x - 3, y],
          [x + 3, y - 6],
          [x + 14, y - 6],
          [x + 21, y],
        ],
        j % 3 ? "#c6472f" : "#384457",
      );
    }
    rect(0, 386, 302, 9, "#1e3440");
    rect(0, 385, 303, 3, "#c29e72");
    for (let i = 0; i < 270; i++) {
      const x = rand() * 303;
      const y = 395 + pow(rand(), 1.75) * 30;
      rect(x, y, rand() * 32, rand() * 2, i % 3 ? "#12314988" : "#feefbc75");
    }
    const sail = (x, y, s) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      polygon(
        [
          [-72, 0],
          [69, 0],
          [57, 13],
          [-52, 13],
        ],
        "#0d2a42",
      );
      polygon(
        [
          [-76, -4],
          [72, -4],
          [66, 2],
          [-69, 2],
        ],
        "#fff2c9",
      );
      line(
        [
          [3, -126],
          [3, 0],
        ],
        "#243041",
        2.5,
      );
      polygon(
        [
          [0, -118],
          [0, -12],
          [-63, -13],
        ],
        "#fffcdd",
      );
      polygon(
        [
          [9, -98],
          [57, -11],
          [9, -14],
        ],
        "#ffdfae",
      );
      polygon(
        [
          [0, -124],
          [-22, -119],
          [0, -114],
        ],
        "#f34819",
      );
      for (let i = 0; i < 40; i++)
        rect(
          rand() * 131 - 69,
          11 + rand() * 11,
          rand() * 26,
          1.8,
          "#eeffebbc",
        );
      c.restore();
    };
    sail(591, 390, 0.33);
    sail(360, 504, 1.08);
    for (let i = 0; i < 9; i++) {
      const x = 182 + rand() * 604,
        y = 56 + rand() * 158,
        k = 0.19 + rand() * 0.46;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      c.rotate(rand() * 0.62 - 0.31);
      polygon(
        [
          [-29, -9],
          [-5, -3],
          [0, 1],
          [5, -3],
          [26, -6],
          [8, 0],
          [0, 7],
          [-8, 0],
        ],
        "#2a3649",
      );
      c.restore();
    }
    grain(13);
  },
};
