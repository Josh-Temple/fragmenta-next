import { repeat, svg } from "../art.mjs";
const bars = svg(
  "0 0 149 46",
  repeat(
    20,
    (i) =>
      `<path d="M${3 + i * 7} ${i % 2 ? 6 : 0}v${i % 2 ? 28 : 43}" stroke="currentColor" stroke-width="${i % 4 ? 2 : 5}"/>`,
  ),
);
export default {
  fonts: ["FAnton", "FInter", "FMono", "FOrbit"],
  lead: "intensity",
  extra: [
    {
      key: "period",
      label: "乱れの周期",
      min: 2,
      max: 12,
      step: 0.5,
      default: 5,
      unit: "s",
    },
    {
      key: "band",
      label: "断片の厚さ",
      min: 3,
      max: 24,
      step: 1,
      default: 11,
      unit: "%",
    },
  ],
  access:
    "題字の原文は一つです。複製は装飾として読み上げから除外し、明滅させません。動き低減では複製を描かず、静止した題字を残します。",
  html: `<div class="radio">
   <div class="tube">
    <div class="spread station"><span>PIRATE RADIO</span>${bars}</div>
    <div class="rail" aria-hidden="true"></div>
    <div class="type" data-box lang="en"><h2>NOISE</h2><span aria-hidden="true">NOISE</span><span aria-hidden="true">NOISE</span></div>
    <div class="details spread"><b>潮騒ノイズ</b><span>FRI　23:00</span></div>
    <div class="show"><span>27</span>港のフィールド録音と深夜の電子音楽</div>
   </div>
   <div class="strip">
    <label><input type="checkbox" class="pause">一時停止</label>
    <label>周期の位置<input type="range" class="phase" min="0" max="100" value="32"></label>
   </div>
   <p class="speech" aria-hidden="true"></p>
  </div>`,
  css: `
    .tube {
      --green: #bcfd4d;
      --black: #101115;
      --bright: #fffde7;
      --red: #ff3359;
      --cool: #19e7ec;
      position: relative;
      isolation: isolate;
      overflow: hidden;
      padding: clamp(16px, 4.3cqi, 35px);
      background: var(--black);
      color: var(--bright);
    }
    [data-theme="dark"] .tube {
      --black: #050d14;
      --bright: #e9f8ff;
      --green: #76ffe5;
    }
    .tube::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: repeating-linear-gradient(#06122622 0 1px, transparent 1px 4px);
    }
    .station {
      font:
        760 clamp(0.97rem, 3.9cqi, 2.2rem) FOrbit,
        var(--sans);
      color: var(--green);
      letter-spacing: 0.02em;
    }
    .station svg {
      width: 22%;
      max-height: 3rem;
    }
    .rail {
      margin: calc(2cqi + 4px) 0;
      width: 100%;
      height: 9px;
      background: repeating-linear-gradient(106deg, var(--green) 0 7px, transparent 7px 13px);
    }
    .type {
      font:
        400 34cqi/1.18 FAnton,
        Impact,
        var(--sans);
      letter-spacing: -0.015em;
      display: grid;
      position: relative;
      justify-content: center;
      transform: skewX(-6deg) scaleX(1.03);
      padding: 1.4cqi 0 1cqi;
    }
    .type > * {
      grid-area: 1/1;
      font: inherit;
      letter-spacing: inherit;
      white-space: nowrap;
    }
    .type span {
      color: var(--red);
      clip-path: inset(28% 0 61%);
    }
    .type span + span {
      color: var(--cool);
      clip-path: inset(55% 0 35%);
    }
    .details {
      border-top: 1px solid var(--green);
      padding-top: clamp(10px, 2cqi, 16px);
      margin-top: 2cqi;
      color: var(--green);
    }
    .details b {
      font-weight: 800;
      letter-spacing: 0.15em;
      font-size: clamp(1.18rem, 4.2cqi, 2rem);
    }
    .details span {
      font: 400 clamp(0.85rem, 3.5cqi, 1.8rem) var(--mono);
    }
    .show {
      display: flex;
      align-items: center;
      gap: 13px;
      font-size: clamp(0.86rem, 2cqi, 1.125rem);
      font-weight: 570;
      margin-top: 12px;
    }
    .show span {
      white-space: nowrap;
      font: 400 1rem var(--mono);
      border: 1px solid currentColor;
      padding: 0.2em 0.6em;
    }
    .speech {
      padding: 10px clamp(12px, 4cqi, 36px);
      font-size: 0.85rem;
      background: var(--pale);
      line-height: 1.6;
    }
    .work:not([data-bad]) .speech {
      display: none;
    }
    [data-bad] .type h2 {
      opacity: 0.65;
    }
    [data-reduced] .type span {
      display: none;
    }
    @media (forced-colors: active) {
      .type span,
      .tube:after {
        display: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .type span {
        display: none;
      }
    }
  `,
  setup: function receiver(api) {
    const { $, all, on, state, frame, v, clamp } = api;
    const pause = $(".pause"),
      range = $(".phase"),
      layers = all(".type span");
    let t = 0.32,
      paused = false,
      wait = 0,
      pos = 0,
      x = 0;
    function paint() {
      const w = t * 2 * Math.PI;
      pos = clamp(35 + 22 * Math.sin(w) + 6 * Math.cos(w * 3), 7, 75);
      x = api.reduced
        ? 0
        : (0.8 + 0.2 * Math.sin(2 * w)) * v.intensity * (api.bad ? 2.3 : 1);
      layers.forEach((el, i) => {
        const y = i === 0 ? pos : 74 - 0.66 * pos;
        const size = i === 0 ? v.band : v.band * 0.74;
        const delta = (i === 0 ? -1 : 1) * x;
        el.style.clipPath = "inset(" + y + "% 0 " + (100 - y - size) + "% 0)";
        el.style.transform = "translateX(" + delta + "px)";
        el.style.textShadow = delta + "px 0 var(--black)";
      });
      range.value = Math.round(t * 100);
      range.setAttribute("aria-valuetext", "周期の " + range.value + "%");
    }
    function tick(dt) {
      if (api.reduced || paused) return false;
      wait += dt;
      if (wait >= 50) {
        t = (t + Math.min(wait, 140) / 1000 / v.period) % 1;
        wait = 0;
        paint();
      }
      return true;
    }
    function sync() {
      $(".speech").textContent =
        "複製を読み上げに含めた場合の例　NOISE、NOISE、NOISE";
      pause.disabled = range.disabled = api.reduced;
      pause.checked = api.reduced || paused;
      state(api.reduced ? "reduced" : paused ? "paused" : "active");
      paint();
      if (!api.reduced && !paused) frame(tick);
    }
    on(pause, "focus", () => state("focus"));
    on(pause, "blur", sync);
    on(pause, "change", () => {
      paused = pause.checked;
      sync();
    });
    on(range, "input", () => {
      paused = true;
      t = +range.value / 100;
      sync();
    });
    return {
      update: sync,
      pick(id) {
        if (id === "focus") {
          if (!api.reduced) {
            pause.focus();
            state("focus");
          }
          return;
        }
        paused = id === "paused";
        sync();
      },
      measure: () => ({
        切断位置: api.reduced ? "なし" : pos.toFixed(1) + "%",
        横ずれ: x.toFixed(1) + " px",
        読み上げる題字: "1件",
        表示する断片: api.reduced ? 0 : layers.length,
      }),
    };
  },
};
