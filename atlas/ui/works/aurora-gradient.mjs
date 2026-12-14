import { repeat, svg } from "../art.mjs";
const star = svg(
  "0 0 60 60",
  repeat(
    8,
    (i) =>
      `<path transform="rotate(${i * 22.5},30,30)" d="M30 ${i % 2 ? 11 : 1}V${i % 2 ? 49 : 59}" stroke="currentColor" stroke-width="1.4"/>`,
  ),
);
export default {
  fonts: ["FInter", "FMono", "FBodoni"],
  lead: "intensity",
  extra: [
    { key: "colors", label: "光の色数", min: 1, max: 5, step: 1, default: 3 },
    {
      key: "noise",
      label: "光の筋のゆらぎ",
      min: 0,
      max: 100,
      step: 5,
      default: 40,
      unit: "%",
    },
    {
      key: "flow",
      label: "流れの振幅",
      min: 0,
      max: 100,
      step: 5,
      default: 60,
      unit: "%",
    },
    {
      key: "frequency",
      label: "波の密度",
      min: 1,
      max: 9,
      step: 1,
      default: 3,
    },
    {
      key: "depth",
      label: "明暗差",
      min: 0,
      max: 100,
      step: 5,
      default: 65,
      unit: "%",
    },
  ],
  access:
    "画面内だけで再生します。白い見出しを含む領域の背景から、最も明るい画素との比を計算します。文字の縁や端末の色補正は含みません。停止と動き低減の両方に対応します。",
  html: `<div class="sky">
    <canvas aria-hidden="true"></canvas>
    <div class="concert" data-box>
      <div class="crest">${star}<span>極夜の音楽会</span></div>
      <h2 lang="en">Polar<br><i>Echo</i></h2>
      <p>12.21　19:00 開演</p>
    </div>
  </div>
  <div class="strip">
    <label><input class="pause" type="checkbox">一時停止</label>
    <label><input class="contrast" type="checkbox">文字をくっきり</label>
    <div class="ratio">白文字との最小比　<b>—</b></div>
  </div>`,
  css: `
    .sky {
      position: relative;
      isolation: isolate;
      display: flex;
      align-items: center;
      min-height: clamp(334px, 66cqi, 568px);
      overflow: hidden;
      background: radial-gradient(ellipse at 70% 10%, #348d8e, #09234a 60%);
      color: white;
    }
    .sky canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
    }
    .concert {
      margin: clamp(22px, 6.4cqi, 58px);
      max-width: 85%;
      padding: 3px 0;
    }
    .sky.fallback .concert {
      background: #041831e3;
      padding: 12px;
    }
    .crest {
      display: flex;
      align-items: center;
      gap: 0.84em;
      letter-spacing: 0.16em;
      font: 600 clamp(0.91rem, 2.5cqi, 1.4rem)/1.7 var(--book);
    }
    .crest svg {
      width: clamp(25px, 4.8cqi, 48px);
    }
    h2 {
      font:
        500 clamp(4.5rem, 17cqi, 9rem)/0.85 FBodoni,
        Georgia,
        serif;
      letter-spacing: -0.064em;
      margin: 0.25em 0.07em 0.28em -0.045em;
      overflow-wrap: normal;
    }
    h2 i {
      font-weight: 450;
      letter-spacing: -0.06em;
      padding-left: 0.22em;
    }
    .sky p {
      font-size: clamp(0.87rem, 2.45cqi, 1.22rem);
      letter-spacing: 0.09em;
      font-weight: 600;
    }
    .strip {
      gap: 2px 20px;
    }
    .ratio {
      margin-left: auto;
      font-size: 0.84rem;
    }
    .ratio b {
      display: inline-block;
      min-width: 5.6em;
      color: var(--ui);
      font: 500 0.9rem var(--mono);
      text-align: right;
    }
    .ratio.low b {
      font-weight: 700;
      text-decoration: underline var(--accent) 2px;
    }
    @container (max-width:540px) {
      .ratio {
        margin: 0 0 6px;
      }
      .strip {
        justify-content: space-between;
      }
      .sky h2 {
        font-size: clamp(60px, 19cqi, 100px);
      }
    }
    @media (forced-colors: active) {
      .concert {
        background: Canvas;
        color: CanvasText;
        padding: 5px;
      }
    }
  `,
  setup: function aurora(api) {
    const { $, v, on, frame, resize, clamp, state } = api;
    const sky = $(".sky"),
      canvas = $("canvas"),
      copy = $(".concert");
    const ctx = canvas.getContext("2d", { alpha: false });
    const pause = $(".pause"),
      guard = $(".contrast");
    const { sin, cos, PI, abs, min, max, round } = Math;
    const tau = 2 * PI;
    const lut = Float64Array.from({ length: 256 }, (_, i) =>
      i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
    );
    // The phase is periodic. The contours and the noise field follow it
    // continuously rather than reshuffling the speckles on every frame.
    const curves = Float32Array.from({ length: 1601 }, (_, i) =>
      Math.exp(-0.5 * (i / 200) ** 2),
    );
    function falloff(d) {
      return curves[min(1600, round(abs(d) * 200))];
    }
    let w,
      h,
      pixels,
      mask,
      snow,
      patch,
      geometry = "",
      phase = 0.07,
      paused = false,
      wait = 0,
      lowest = null,
      light = 0,
      draws = 0;
    function size() {
      if (!ctx) return;
      const r = sky.getBoundingClientRect(),
        a = copy.getBoundingClientRect();
      if (!r.width || !r.height) return;
      // ResizeObserver sends an initial notification for both targets.
      // Avoid allocating and painting identical buffers for the same geometry.
      const next = [
        r.width,
        r.height,
        a.left - r.left,
        a.top - r.top,
        a.width,
        a.height,
      ].join(",");
      if (next === geometry) return;
      geometry = next;
      const scale = min(1, 480 / r.width, 386 / r.height);
      w = canvas.width = round(r.width * scale);
      h = canvas.height = round(r.height * scale);
      pixels = ctx.createImageData(w, h);
      const x1 = Math.floor((a.left - r.left) * scale) - 2,
        x2 = Math.ceil((a.right - r.left) * scale) + 2;
      const y1 = Math.floor((a.top - r.top) * scale) - 2,
        y2 = Math.ceil((a.bottom - r.top) * scale) + 2;
      patch = { x1, x2, y1, y2 };
      mask = new Float32Array(w * h);
      snow = new Float32Array(w * h);
      let seed = 1553;
      const random = () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      // Squared distance to the label can be factored by axis.
      const xs = Float64Array.from(
        { length: w },
        (_, x) => max(0, x1 - x, x - x2) ** 2,
      );
      for (let y = 0; y < h; y++) {
        const dy = max(0, y1 - y, y - y2);
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const d = Math.sqrt(xs[x] + dy * dy);
          mask[i] = falloff(d / (0.097 * w));
          snow[i] = random() * 8 - 4;
          if (y < h * 0.74 && random() < 0.0018) snow[i] += random() * 126;
        }
      }
      draw();
    }
    function draw() {
      if (!pixels) return;
      const data = pixels.data,
        t = phase * tau;
      const fog = (v.blur * w) / sky.clientWidth / h,
        amplitude = v.flow * 0.00195;
      const gain = v.intensity * 0.018,
        grain = v.noise * 0.01,
        freq = v.frequency;
      const span = 0.4 + v.depth * 0.009;
      const shield = api.bad ? 0 : guard.checked ? 0.77 : 0.585;
      const count = v.colors;
      light = 0;
      for (let x = 0; x < w; x++) {
        const u = x / w,
          m = u * freq;
        const drift = 0.08 * cos(t + u * 4.1);
        const folds =
          0.35 * sin(m * 3.3 + t) +
          0.23 * cos(m * 5 - t) +
          0.09 * sin(m * 14 + t * 2) +
          0.024 * sin(m * 24 - t);
        const detail =
          sin(125 * u + sin(u * 29 + t) * 3) +
          0.7 * sin(221 * u - t) +
          0.4 * cos(543 * u + t);
        const high =
          0.44 +
          amplitude * (sin(m * 1.57 + t) + folds) +
          grain * 0.013 * detail;
        const low = 0.28 + amplitude * cos(1 + m * 1.3 - t) + drift;
        const width = 0.66 + folds * 0.34;
        const glow = max(
          0.03,
          1 + grain * (0.37 * detail + 0.24 * cos(m * 29 + t)),
        );
        const peak =
          0.78 +
          0.052 * sin(19 * u) +
          0.021 * cos(53 * u) +
          0.009 * sin(145 * u) +
          0.006 * cos(313 * u);
        const near =
          0.81 +
          0.051 * cos(12 * u) +
          0.018 * sin(34 * u) +
          0.012 * cos(113 * u) +
          0.004 * cos(511 * u);
        const beam = 1 + 0.23 * cos(m * 5 - t) + 0.09 * sin(212 * u + t);
        for (let y = 0; y < h; y++) {
          const i = y * w + x,
            p = i * 4,
            f = y / h,
            sea = f > 0.838;
          const texture = snow[i];
          const z = sea
            ? 0.838 -
              1.4 * (f - 0.838) +
              0.008 * texture +
              0.016 * sin(y * 5 + x * 0.016)
            : f;
          const delta = high - z,
            tail = low - z;
          const filament =
            falloff((delta - 0.08) / (width * (0.16 + fog * 0.6))) * 0.23;
          const ray =
            falloff(delta / (delta > 0 ? 0.1 + fog : 0.012 + 0.23 * fog)) *
            glow;
          const band = falloff((delta - 0.014) / (0.004 + fog * 0.15)) * beam;
          const cyan = span * gain * (0.78 * ray + 0.46 * band + filament);
          const violet =
            count > 1
              ? gain *
                falloff(tail / (tail > 0 ? 0.15 : 0.055 + fog * 0.3)) *
                (0.68 + 0.24 * detail * grain)
              : 0;
          const rose =
            count > 2
              ? gain *
                falloff((tail + 0.07) / (0.04 + fog * 0.36)) *
                (0.42 + 0.16 * folds)
              : 0;
          const amber =
            count > 3
              ? gain * falloff((delta + 0.042) / (0.017 + fog * 0.26)) * 0.58
              : 0;
          const lime =
            count > 4
              ? gain * falloff((delta - 0.068) / (0.044 + fog * 0.2)) * 0.52
              : 0;
          const mist = (1 - span * 0.65) * gain * falloff((z - 0.43) / 0.41);
          let r =
            7 +
            28 * mist +
            21 * cyan +
            92 * violet +
            204 * rose +
            232 * amber +
            114 * lime;
          let g =
            14 +
            54 * mist +
            208 * cyan +
            40 * violet +
            59 * rose +
            135 * amber +
            170 * lime;
          let b =
            46 +
            79 * mist +
            161 * cyan +
            193 * violet +
            127 * rose +
            34 * amber;
          if (z > peak) {
            r = 22;
            g = 42;
            b = 76;
          }
          if (z > near) {
            r = 4;
            g = 13;
            b = 29;
          }
          const reflection = sea ? 0.34 + texture * 0.027 : 1;
          const amount = reflection * (1 - mask[i] * shield);
          data[p] = min(255, r + texture) * amount;
          data[p + 1] = min(255, g + texture) * amount;
          data[p + 2] = min(255, b + texture) * amount;
          data[p + 3] = 255;
          if (x >= patch.x1 && x <= patch.x2 && y >= patch.y1 && y <= patch.y2)
            light = max(
              light,
              0.2126 * lut[data[p]] +
                0.7152 * lut[data[p + 1]] +
                0.0722 * lut[data[p + 2]],
            );
        }
      }
      ctx.putImageData(pixels, 0, 0);
      draws++;
      const next = 1.05 / (light + 0.05);
      if (lowest?.toFixed(2) !== next.toFixed(2)) {
        $(".ratio b").textContent = next.toFixed(2) + " : 1";
      }
      $(".ratio").classList.toggle("low", next < 4.5);
      lowest = next;
    }
    function advance(ms) {
      if (!ctx || pause.checked || api.reduced) return false;
      wait += ms;
      if (wait >= 50) {
        phase = (phase + min(wait, 200) / (1000 * v.speed)) % 1;
        wait = 0;
        draw();
      }
      return true;
    }
    function sync(key) {
      sky.classList.toggle("fallback", !ctx);
      guard.disabled = api.bad || !ctx;
      pause.disabled = api.reduced || !ctx;
      if (!ctx) {
        state("静止画・描画機能なし");
        return;
      }
      pause.checked = api.reduced || paused;
      state(
        api.reduced
          ? "reduced"
          : guard.checked && !api.bad
            ? "contrast"
            : pause.checked
              ? "paused"
              : "active",
      );
      if (key === "start") size();
      else if (key !== "pause") draw();
      if (!api.reduced && !pause.checked) frame(advance);
    }
    on(pause, "change", () => {
      paused = pause.checked;
      sync("pause");
    });
    on(guard, "change", sync);
    resize(copy, size);
    resize(sky, size);
    return {
      update: sync,
      pick(id) {
        if (id === "contrast" && api.bad) api.conditions({ bad: false });
        guard.checked = id === "contrast";
        if (id !== "contrast") paused = id === "paused";
        sync();
      },
      measure: () => ({
        最小比: lowest ? lowest.toFixed(2) + " : 1" : "未測定",
        背景の最大輝度: lowest ? light.toFixed(3) : "—",
        位相: Math.round(100 * phase) + "%",
        描画: ctx ? w + " × " + h + " px" : "代替背景",
        更新回数: draws,
        再生:
          !ctx || pause.checked || api.reduced || !api.visible
            ? "停止"
            : "再生中",
      }),
    };
  },
};
