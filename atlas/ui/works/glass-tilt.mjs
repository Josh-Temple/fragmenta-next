import { plate, repeat, svg } from "../art.mjs";
const jelly = svg(
  "0 0 64 58",
  `<g stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 29a26 25 0 0 1 52 0Q32 36 6 29ZM20 30Q20 7 32 4Q44 8 44 30M32 5v26"/>
${repeat(4, (i) => `<path d="M${14 + i * 12} 37q-6 4 0 9t-2 9"/>`)}</g>`,
);
export default {
  access:
    "横に動かすほか、つまみと矢印キーでも傾きを調整できます。縦のスクロールを妨げず、一時停止と端末の動き低減を優先します。センサーの許可は不要です。",
  fonts: ["FInter", "FMono", "FBodoni"],
  lead: "intensity",
  extra: [
    {
      key: "tint",
      label: "ガラスの濃さ",
      min: 12,
      max: 84,
      step: 2,
      default: 42,
      unit: "%",
    },
    {
      key: "shine",
      label: "表面の反射",
      min: 10,
      max: 90,
      step: 5,
      default: 45,
      unit: "%",
    },
    {
      key: "parallax",
      label: "背景の移動幅",
      min: 0,
      max: 24,
      step: 1,
      default: 12,
      unit: "px",
    },
  ],
  html: `<div class="tank">
    <img src="${plate("drift")}" alt="暗い水の中で青く発光するクラゲ" class="water" draggable="false" width="1440" height="1088">
    <div class="pass" data-box>
      <div class="lens"></div>
      <div class="light"></div>
      <div class="iridescence">${svg(
        "0 0 180 180",
        repeat(
          22,
          (i) =>
            `<ellipse cx="90" cy="90" rx="${84 - i * 0.95}" ry="${31 + i * 1.1}" transform="rotate(${i * 5.75},90,90)" fill="none" stroke="currentColor" stroke-width=".9"/>`,
        ),
      )}</div>
      <div class="print">
        <div class="mast">${jelly}<span>TIDAL<br>MUSEUM</span><span class="serial">No. 025</span></div>
        <div class="name"><strong lang="en">Drift</strong><h2>漂う光、海の夜</h2></div>
        <div class="date"><b>10.24 — 11.22</b><span>18:00 – 21:00</span></div>
      </div>
    </div>
   </div>
   <div class="strip">
    <label>傾き <input type="range" class="angle" min="-100" max="100" value="0"><span class="deg">0°</span></label>
    <label class="pause"><input class="freeze" type="checkbox">一時停止</label>
    <button class="home">正面へ</button>
   </div>`,
  css: `
    .tank {
      height: clamp(290px, 72cqi, 624px);
      min-height: 18rem;
      background: #021532;
      display: grid;
      align-items: center;
      overflow: hidden;
      perspective: 1000px;
      position: relative;
      touch-action: pan-y pinch-zoom;
      user-select: none;
      cursor: ew-resize;
    }
    .water {
      position: absolute;
      inset: -25px;
      width: calc(100% + 50px);
      max-width: none;
      height: calc(100% + 50px);
      object-fit: cover;
      pointer-events: none;
    }
    [data-theme="dark"] .water {
      filter: brightness(0.71) saturate(1.28);
    }
    .pass {
      --edge-glow: #fffc;
      margin-left: 12%;
      position: relative;
      width: 63%;
      border-radius: clamp(16px, 3.6cqi, 30px);
      box-shadow:
        0 2cqi 5cqi #0115385c,
        0 0.6cqi 0.9cqi #010e2d40,
        0 1px 1px #8df3ff75;
      color: white;
      line-height: 1.3;
    }
    .pass:before,
    .lens,
    .light {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
    }
    .pass:before {
      border: 1px solid #c6fbffaa;
      box-shadow:
        inset 1px 1px 2px #fff8,
        inset -2px -3px 2px #62beed91,
        inset 0 0 1.6cqi #4fbdfd52;
      z-index: 3;
    }
    .lens {
      background:
        linear-gradient(128deg, #e8fdff50, #68c6fa0c 42%, #41d3ff35), rgb(1 26 65 / var(--tint));
    }
    .pass {
      backdrop-filter: blur(var(--blur)) saturate(1.23);
      -webkit-backdrop-filter: blur(var(--blur)) saturate(1.23);
    }
    @supports not (backdrop-filter: blur(1px)) {
      .lens {
        background: #143b5ac7;
      }
    }
    .iridescence {
      position: absolute;
      width: 36%;
      right: 5%;
      top: 50%;
      color: #c0fcff;
      opacity: 0.63;
      transform: translate(calc(var(--offset, 0px) * 0.65), -50%);
      mix-blend-mode: screen;
    }
    .light {
      background:
        radial-gradient(ellipse at var(--lx, 20%) var(--ly, 5%), #f8ffff, transparent 55%),
        linear-gradient(
          113deg,
          transparent 23%,
          #d4ffff51 39%,
          #92e5ff18 39.3%,
          #ffe0ffb3 42%,
          transparent 43%,
          #e8fbff50 46%,
          transparent 51%
        );
      opacity: var(--shine);
    }
    .print {
      position: relative;
      padding: clamp(18px, 3.5cqi, 32px);
      border-radius: inherit;
      background:
        radial-gradient(ellipse 47% 40% at 92% 12%, #001334a3 5%, #00133477 42%, transparent 86%),
        linear-gradient(90deg, #001334a6, #0013348c 43%, #00133400 70%),
        linear-gradient(0deg, #001334ab, #00133400 30%, #00133400 75%, #001334aa);
      text-shadow: 0 1px 3px #00132e80;
    }
    .mast,
    .date {
      display: flex;
      gap: 1.4cqi;
      align-items: center;
      flex-wrap: wrap;
    }
    .mast {
      font-size: clamp(0.75rem, 1.6cqi, 0.88rem);
      letter-spacing: 0.14em;
      font-weight: 650;
    }
    .mast svg {
      width: clamp(26px, 5.5cqi, 46px);
    }
    .serial {
      margin-left: auto;
      font: 400 clamp(0.81rem, 1.65cqi, 0.89rem)/1.4 var(--mono);
      letter-spacing: 0;
    }
    .name {
      margin: 2cqi 0 4cqi;
    }
    strong {
      display: block;
      font:
        560 clamp(4rem, 13.5cqi, 7.5rem)/1.2 FBodoni,
        Georgia,
        serif;
      letter-spacing: -0.042em;
    }
    .name h2 {
      font: 550 clamp(1rem, 2.57cqi, 1.35rem)/1.5 var(--book);
      letter-spacing: 0.28em;
    }
    .date {
      border-top: 1px solid #fff9;
      justify-content: space-between;
      padding-top: 2cqi;
      letter-spacing: 0.04em;
      font-size: clamp(0.91rem, 2.5cqi, 1.35rem);
    }
    .date span {
      font-size: clamp(0.79rem, 1.85cqi, 1rem);
      font-weight: 600;
    }
    .strip {
      --ui: #0953a0;
      font-variant-numeric: tabular-nums;
    }
    [data-theme="dark"] .strip {
      --ui: #9cdcff;
    }
    .deg {
      min-width: 3.6em;
      text-align: right;
    }
    [data-bad] .print {
      background: none;
      color: #ffffffa6;
      text-shadow: none;
    }
    [data-bad] .lens {
      background: #a8daea15;
    }
    [data-bad] .pass {
      backdrop-filter: blur(1px);
    }
    [data-reduced] .tank {
      cursor: default;
    }
    @container (max-width:520px) {
      .pass {
        margin-left: 8%;
        width: 73%;
      }
      .date {
        gap: 4px 1em;
      }
      .mast {
        gap: 8px;
      }
      .strip {
        gap: 0 14px;
        padding-block: 4px;
      }
      .name {
        margin: 10px 0 20px;
      }
      .strip label:has(input.angle) {
        flex: 1 1 100%;
      }
      .home {
        margin-left: auto;
      }
    }
    @container (max-width:340px) {
      .serial {
        display: none;
      }
      .pass {
        width: 77%;
      }
      .name h2 {
        letter-spacing: 0.14em;
      }
    }
    @media (forced-colors: active) {
      .pass {
        color: CanvasText;
        border: 2px solid Canvas;
      }
      .print {
        background: Canvas !important;
        text-shadow: none;
      }
    }
  `,
  setup: function tilt(api) {
    const { $, v, on, state, frame, clamp } = api;
    const tank = $(".tank"),
      card = $(".pass"),
      angle = $(".angle"),
      freeze = $(".freeze");
    let x = 0,
      y = 0,
      phase = 0,
      elapsed = 0,
      pointer = null,
      manual = false,
      paused = false;
    const degrees = () => [x * v.intensity, -y * v.intensity];
    function paint() {
      const [a, b] = degrees();
      card.style.transform = "rotateX(" + b + "deg) rotateY(" + a + "deg)";
      card.style.setProperty("--offset", x * v.parallax + "px");
      card.style.setProperty("--lx", 52 - 48 * x + "%");
      card.style.setProperty("--ly", 34 - 41 * y + "%");
      $(".water").style.transform =
        "translate(" + -x * v.parallax + "px," + -y * v.parallax + "px)";
      angle.value = Math.round(x * 100);
      const value = a.toFixed(1) + "°";
      angle.setAttribute("aria-valuetext", "水平 " + value);
      $(".deg").textContent = value;
    }
    function drift(ms) {
      if (api.reduced || paused || manual) return false;
      elapsed += Math.min(66, ms);
      if (elapsed >= 1000 / 25) {
        phase += elapsed * 0.00082;
        elapsed = 0;
        x += (Math.sin(phase) * 0.18 - x) * 0.1;
        y += (Math.cos(0.77 * phase) * 0.13 - y) * 0.1;
        paint();
      }
      return true;
    }
    function sync() {
      angle.disabled = freeze.disabled = $(".home").disabled = api.reduced;
      freeze.checked = api.reduced || paused;
      if (api.reduced) {
        x = y = 0;
        manual = false;
      }
      state(
        api.reduced
          ? "reduced"
          : paused
            ? "paused"
            : manual
              ? "tilted"
              : "idle",
      );
      paint();
      if (!api.reduced && !manual && !paused) frame(drift);
    }
    function set(a, b) {
      if (api.reduced) return;
      manual = true;
      paused = false;
      x = clamp(a, -1, 1);
      y = clamp(b, -1, 1);
      sync();
    }
    on(tank, "pointerdown", (e) => {
      if (e.pointerType === "mouse" || !e.isPrimary || api.reduced || paused)
        return;
      pointer = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        startX: x,
        startY: y,
        manual,
        drag: false,
      };
    });
    on(tank, "pointermove", (e) => {
      if (api.reduced || paused || !e.isPrimary) return;
      const bounds = tank.getBoundingClientRect();
      if (e.pointerType === "mouse") {
        set(
          ((e.clientX - bounds.left) * 2) / bounds.width - 1,
          ((e.clientY - bounds.top) * 2) / bounds.height - 1,
        );
      } else if (pointer && e.pointerId === pointer.id) {
        const dx = e.clientX - pointer.x,
          dy = e.clientY - pointer.y;
        if (!pointer.drag) {
          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
            pointer = null;
            return;
          }
          if (Math.abs(dx) < 10) return;
          pointer.drag = true;
          tank.setPointerCapture(e.pointerId);
        }
        set(
          pointer.startX + (dx * 3) / bounds.width,
          pointer.startY + (dy * 2) / bounds.height,
        );
      }
    });
    on(tank, "pointerleave", (e) => {
      if (e.pointerType === "mouse" && !paused) {
        manual = false;
        sync();
      }
    });
    on(tank, "pointerup", (e) => {
      if (e.pointerId === pointer?.id) pointer = null;
    });
    on(tank, "pointercancel", (e) => {
      if (e.pointerId !== pointer?.id) return;
      if (pointer.drag) {
        x = pointer.startX;
        y = pointer.startY;
        manual = pointer.manual;
        sync();
      }
      pointer = null;
    });
    on(angle, "input", () => set(+angle.value / 100, 0));
    on(freeze, "change", () => {
      paused = freeze.checked;
      manual = false;
      sync();
    });
    on(".home", "click", () => {
      x = y = 0;
      paused = true;
      manual = false;
      sync();
    });
    return {
      update: sync,
      pick(id) {
        if (id === "tilted") set(0.8, -0.45);
        else {
          manual = false;
          paused = id === "paused";
          sync();
        }
      },
      measure() {
        const [a, b] = degrees();
        return {
          水平角: a.toFixed(1) + "°",
          垂直角: b.toFixed(1) + "°",
          反射の中心:
            Math.round(52 - 48 * x) + "%, " + Math.round(34 - 41 * y) + "%",
          背景のぼけ: getComputedStyle(card).backdropFilter || "代替色",
        };
      },
    };
  },
};
