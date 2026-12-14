import { svg, repeat, random } from "../art.mjs";
const rnd = random(115);
const lantern = svg(
  "0 0 800 410",
  `
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#081a32"/><stop offset=".66" stop-color="#275577"/><stop offset="1" stop-color="#93828e"/></linearGradient>
    <linearGradient id="deep" x2="0" y2="1"><stop stop-color="#183950"/><stop offset="1" stop-color="#071724"/></linearGradient>
    <linearGradient id="iron"><stop stop-color="#061822"/><stop offset=".13" stop-color="#527589"/><stop offset=".2" stop-color="#344b56"/><stop offset=".7" stop-color="#142632"/><stop offset=".9" stop-color="#365467"/><stop offset="1" stop-color="#081b26"/></linearGradient>
    <linearGradient id="shell"><stop stop-color="#b84923"/><stop offset=".14" stop-color="#ffbc6b"/><stop offset=".2" stop-color="#ed6734"/><stop offset=".83" stop-color="#8e2617"/><stop offset=".94" stop-color="#ed743c"/><stop offset="1" stop-color="#672111"/></linearGradient>
    <linearGradient id="fresnel"><stop stop-color="#101c25"/><stop offset=".11" stop-color="#597589"/><stop offset=".26" stop-color="#21333d"/><stop offset=".52" stop-color="#3b5361"/><stop offset=".9" stop-color="#183447"/><stop offset=".97" stop-color="#6787a2"/><stop offset="1" stop-color="#112433"/></linearGradient>
    <radialGradient id="flare"><stop stop-color="#fffcec"/><stop offset=".13" stop-color="#ffe394" stop-opacity=".99"/><stop offset=".36" stop-color="#ff8440" stop-opacity=".62"/><stop offset="1" stop-color="#ff8f29" stop-opacity="0"/></radialGradient>
    <radialGradient id="fire"><stop stop-color="#fffefa"/><stop offset=".6" stop-color="#ffe393"/><stop offset="1" stop-color="#fc8228"/></radialGradient>
  </defs>
  <path fill="url(#sky)" d="M0 0h800v342H0z"/>
  ${repeat(96, () => `<circle cx="${Math.round(rnd() * 800)}" cy="${Math.round(rnd() * 245)}" r="${(0.35 + rnd() * 0.98).toFixed(2)}" fill="#fffce8" opacity="${(0.22 + rnd() * 0.72).toFixed(2)}"/>`)}
  <circle cx="557" cy="72" r="21" fill="#fff4d0"/>
  <path d="M501 76l63-3 41 4-35 3-51-2Zm38 9h49l-11 3h-24Z" fill="#284964" opacity=".82"/>
  <path d="M0 250l154 20 67-20 102 32 153-8 81-39 108 14 70-37 65-21v143H0Z" fill="#4b6072"/>
  <path d="M0 245l127 43 52-18 87 22 177-5 62 13 91-42 68 10 136-48v90H0Z" fill="#284254"/>
  <path d="M0 301l35-21 28 1 22-11 18 16 64 1 40 14 338 4 32-10 63-2 88-20 72 2v32H0Z" fill="#13293a"/>
  ${repeat(62, (i) => `<rect x="${i < 31 ? rnd() * 190 : 610 + rnd() * 190}" y="${299 - rnd() * 10}" width="${1 + rnd() * 3}" height="2.4" fill="${i % 5 ? "#ffc18a" : "#ff915a"}"/>`)}
  <path fill="url(#deep)" d="M0 305h800v105H0z"/>
  ${repeat(176, (_, i) => `<path d="M${Math.round(rnd() * 800)} ${Math.round(305 + rnd() * 105)}h${Math.round(4 + rnd() * 58)}" stroke="${i % 4 ? "#7fb8d5" : "#f6a45a"}" opacity="${(0.05 + rnd() * 0.27).toFixed(2)}" stroke-width="${(0.5 + rnd() * 1.5).toFixed(1)}"/>`)}
  <path d="M344 57v-9a56 37 0 0 1 112 0v9" stroke="#738994" fill="none" stroke-width="6"/>
  <path d="M344 57v-9a56 37 0 0 1 112 0v9" stroke="#122a3b" fill="none" stroke-width="3"/>
  <rect x="345" y="45" width="110" height="31" rx="9" fill="url(#iron)"/>
  <path fill="url(#shell)" stroke="#c65f33" d="M317 92q2-34 83-38 82 4 83 38v11H317Z"/>
  <rect x="301" y="94" width="198" height="22" rx="6" fill="url(#iron)" stroke="#172734" stroke-width="3"/>
  <path d="M302 99h195" stroke="#94a1a6" stroke-width="3"/>
  <path d="M319 117h162v160H319Z" fill="url(#fresnel)"/>
  <path class="lit" d="M319 117h162v160H319Z" fill="url(#fire)"/>
  ${repeat(12, (i) => `<g transform="translate(0 ${118 + i * 13})"><rect x="315" width="170" height="13" rx="6" fill="none" stroke="#050e15" stroke-opacity=".55" stroke-width="2.5"/><path d="M320 3H480" stroke="#c5f1ff" stroke-opacity=".55" stroke-width="1.6"/></g>`)}
  <path d="M337 117h12v156h-12zM360 117h4v156h-4zM465 117h6v156h-6z" fill="#e7fbff" opacity=".18"/>
  ${repeat(4, (i) => `<rect x="${[306, 349, 441, 484][i]}" y="112" width="10" height="168" rx="4" fill="url(#iron)"/>`)}
  <rect x="301" y="275" width="198" height="22" rx="5" fill="url(#iron)" stroke="#102131" stroke-width="3"/>
  <path d="M304 279h192" stroke="#6c8794" stroke-width="3"/>
  <path d="M310 298h180l8 62h-196Z" fill="url(#shell)"/>
  <path d="M310 319h180" stroke="#0a2332" stroke-width="3"/>
  <rect x="274" y="352" width="252" height="26" rx="7" fill="url(#iron)" stroke="#0f2432" stroke-width="3"/>
  <rect x="260" y="375" width="280" height="50" rx="9" fill="url(#iron)"/>
  ${repeat(6, (i) => `<circle cx="${286 + i * 46}" cy="391" r="7" fill="url(#iron)" stroke="#14222a"/>`)}
  <g class="lit">
   <path d="M401 166 0 85v166l400-39 400 39V85Z" fill="#ffbe60" opacity=".23"/>
   <ellipse cx="400" cy="190" rx="340" ry="225" fill="url(#flare)" style="mix-blend-mode:screen"/>
   <ellipse cx="400" cy="192" rx="440" ry="26" fill="url(#flare)" style="mix-blend-mode:screen"/>
  </g>`,
  'preserveAspectRatio="xMidYMid slice"',
);
export default {
  fonts: ["FInter", "FMono", "FArchi"],
  lead: "duration",
  access:
    "スイッチは Space と Enter でも動きます。指を離した時だけ切り替え、縦スクロールや Escape、範囲外での離脱時は直前の値に戻します。",
  html: `<div class="harbour">
    <div class="vista">${lantern}<div class="station"><span>SHIOMI</span><b>07</b></div></div>
    <div class="base" data-box>
      <div><span id="lamp">航路灯</span><span class="readout">消灯　OFF</span></div>
      <button class="switch" role="switch" aria-checked="false" aria-labelledby="lamp">
       <svg viewBox="0 0 142 68" width="142" aria-hidden="true">
        <defs><linearGradient id="gel" x2=".15" y2="1"><stop stop-color="white"/><stop offset=".36" stop-color="#ebf4fb"/><stop offset="1" stop-color="#a2b4c0"/></linearGradient></defs>
        <path class="drop" fill="url(#gel)" d="M8 34a26 26 0 1 0 52 0a26 26 0 1 0-52 0"/>
        <path class="glint" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" d="M-18 -3Q-16-18 0-18"/>
       </svg>
      </button>
    </div>
   </div>`,
  css: `
    .harbour {
      background: #172d3b;
      color: #f8f9f5;
      overflow: hidden;
    }
    .vista {
      position: relative;
      height: clamp(278px, 53cqi, 448px);
    }
    .vista svg {
      width: 100%;
      height: 100%;
    }
    .lit {
      opacity: 0;
      transition: opacity var(--duration);
    }
    .lit-up .lit {
      opacity: 1;
    }
    .station {
      position: absolute;
      left: 5.4%;
      top: 10%;
      font: 400 clamp(0.81rem, 1.95cqi, 1.06rem)/1.2 var(--mono);
      letter-spacing: 0.11em;
    }
    .station {isolation:isolate}
    .station::before {
      content:"";
      position:absolute;
      inset:-10px -11px;
      z-index:-1;
      background:#061a2cc2;
      filter:blur(6px);
    }
    .station b {
      display: block;
      font:
        670 clamp(2.5rem, 7cqi, 4rem)/1.1 FArchi,
        var(--sans);
      letter-spacing: -0.03em;
    }
    .base {
      display: flex;
      align-items: center;
      gap: 18px;
      justify-content: space-between;
      padding: clamp(18px, 5cqi, 42px) clamp(15px, 7cqi, 80px);
      background: linear-gradient(#253e4c, #122634);
      border-top: 2px solid #5d7280;
      box-shadow: 0 -6px 12px #02121f66;
    }
    #lamp {
      display: block;
      font-weight: 670;
      font-size: clamp(1.14rem, 3.6cqi, 2.1rem);
      letter-spacing: 0.075em;
    }
    .readout {
      color: #c5d4db;
      font: 500 clamp(0.86rem, 2cqi, 1.05rem)/1.5 var(--sans);
      letter-spacing: 0.03em;
    }
    .lit-up .readout {
      color: #ffcd77;
    }
    .switch {
      display: block;
      position: relative;
      touch-action: pan-y pinch-zoom;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
      width: min(55%, 150px);
      min-height: 54px;
      flex-shrink: 0;
      border-radius: 100px;
      padding: 3px 4px;
      background: #081b27;
      box-shadow:
        inset 0 3px 5px #02101c,
        0 1px 1px #658091;
      transition: background var(--duration);
    }
    .switch:active {
      cursor: grabbing;
    }
    .switch:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }
    .switch[aria-checked="true"] {
      background: #e8610c;
      box-shadow:
        inset 0 4px 9px #813509,
        0 0 20px #ff771934,
        0 2px 1px #ffbd6088;
    }
    .switch svg {
      pointer-events: none;
      width: 100%;
      filter: drop-shadow(0 3px 3px #06142559);
    }
    [data-bad] .readout {
      visibility: hidden;
    }
    [data-bad] .lit-up .lit {
      opacity: 0;
    }
    [data-theme="dark"] .base {
      background: #061523;
    }
    @media (forced-colors: active) {
      .drop {
        fill: ButtonText;
      }
      .glint {
        stroke: ButtonFace;
      }
    }
  `,
  setup: function light(api) {
    const { $, v, on, frame, state, clamp } = api;
    const button = $(".switch"),
      blob = $(".drop"),
      gloss = $(".glint");
    let onValue = false,
      drag = null,
      moving = false,
      x = 0,
      speed = 0,
      extra = 0,
      skipClick = false;
    let t = 1,
      start = 0,
      velocity = 0;
    function show() {
      const checked = button.getAttribute("aria-checked") === "true";
      $(".harbour").classList.toggle("lit-up", checked);
      $(".readout").textContent = button.disabled
        ? "操作休止"
        : checked
          ? "点灯　ON"
          : "消灯　OFF";
      state(
        button.disabled
          ? "disabled"
          : drag?.moved
            ? "ドラッグ中"
            : api.focusVisible(button)
              ? "focus"
              : checked
                ? "on"
                : "off",
      );
    }
    // Deform two joined cubic halves along the sliding axis, conserving a
    // rounded leading edge. The tail lags as a function of measured velocity.
    function paint() {
      const pos = api.bad ? 0 : x,
        center = 34 + pos * 74;
      const amount =
        api.reduced || api.bad ? 0 : clamp(Math.abs(speed) * 0.16, 0, 1);
      const length = v.stretch * amount;
      const left = Math.max(
        5,
        center - 26 - length * (speed > 0 ? 0.85 : 0.15),
      );
      const right = Math.min(
        137,
        center + 26 + length * (speed < 0 ? 0.85 : 0.15),
      );
      const half = (right - left) / 2,
        mid = left + half,
        radius = 26 / (1 + length / 85);
      const a = (right - mid) * 0.56,
        b = radius * 0.56;
      extra = right - left - 52;
      blob.setAttribute(
        "d",
        [
          "M",
          left,
          34,
          "C",
          left,
          34 - b,
          mid - a,
          34 - radius,
          mid,
          34 - radius,
          "S",
          right,
          34 - b,
          right,
          34,
          "S",
          mid + a,
          34 + radius,
          mid,
          34 + radius,
          "S",
          left,
          34 + b,
          left,
          34,
          "Z",
        ].join(" "),
      );
      gloss.setAttribute(
        "transform",
        "translate(" +
          mid +
          " 34) scale(" +
          half / 26 +
          " " +
          radius / 26 +
          ")",
      );
    }
    function glide(dt) {
      if (!moving || drag) return false;
      t = clamp(t + dt / (1000 * v.duration), 0, 1);
      const goal = Number(onValue);
      // Endpoint-constrained Hermite curve preserves momentum on reversal.
      const slope = clamp(velocity * v.duration, -1, 1);
      const path = (u) =>
        start + (goal - start) * u * u * (3 - 2 * u) + slope * u * (1 - u) ** 2;
      speed =
        ((goal - start) * 6 * t * (1 - t) + slope * (1 - t) * (1 - 3 * t)) /
        v.duration;
      x = clamp(path(t), -0.035, 1.035);
      moving = t < 1;
      paint();
      return moving;
    }
    function settle(value) {
      onValue = value;
      button.setAttribute("aria-checked", String(value));
      if (api.reduced || api.bad || button.disabled) {
        x = Number(value);
        speed = 0;
        moving = false;
      } else {
        start = x;
        t = 0;
        velocity = speed;
        moving = true;
        frame(glide);
      }
      show();
      paint();
    }
    function cancel() {
      if (!drag) return;
      const id = drag.id;
      drag = null;
      skipClick = true;
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
      settle(onValue);
    }
    on(button, "pointerdown", (e) => {
      if (button.disabled || e.button !== 0 || !e.isPrimary || drag) return;
      skipClick = false;
      moving = false;
      const track =
        (button.querySelector("svg").getBoundingClientRect().width * 74) / 142;
      drag = {
        id: e.pointerId,
        origin: e.clientX,
        y: e.clientY,
        last: e.timeStamp,
        pos: x,
        track,
        moved: false,
      };
      button.setPointerCapture(e.pointerId);
    });
    on(button, "pointermove", (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.origin;
      if (!drag.moved) {
        if (Math.abs(e.clientY - drag.y) > Math.max(8, Math.abs(dx))) {
          cancel();
          return;
        }
        if (Math.abs(dx) < 5) return;
        drag.moved = true;
        show();
      }
      const next = clamp(drag.pos + dx / drag.track, 0, 1);
      speed = ((next - x) * 1000) / Math.max(8, e.timeStamp - drag.last);
      drag.last = e.timeStamp;
      x = next;
      paint();
    });
    on(button, "pointerup", (e) => {
      if (drag?.id !== e.pointerId) return;
      const bounds = button.getBoundingClientRect();
      if (
        e.clientX < bounds.left ||
        e.clientX > bounds.right ||
        e.clientY < bounds.top ||
        e.clientY > bounds.bottom
      ) {
        cancel();
        return;
      }
      const value = drag.moved ? x >= 0.5 : !onValue;
      drag = null;
      skipClick = true;
      settle(value);
    });
    on(button, "pointercancel", cancel);
    on(button, "lostpointercapture", cancel);
    on(button, "keydown", (e) => {
      if (e.key === "Escape") cancel();
    });
    on(button, "click", (e) => {
      if (e.detail && skipClick) {
        skipClick = false;
        return;
      }
      if (!drag && !button.disabled) settle(!onValue);
    });
    on(button, "focus", show);
    on(button, "blur", () => {
      cancel();
      show();
    });
    return {
      update() {
        if (api.reduced || api.bad) {
          x = Number(onValue);
          speed = 0;
          moving = false;
        }
        show();
        paint();
      },
      pick(id) {
        cancel();
        button.disabled = id === "disabled";
        if (id === "focus") button.focus();
        settle(id === "focus" ? onValue : id === "on");
      },
      measure: () => ({
        確定した値: onValue ? "点灯" : "消灯",
        位置: Math.round(x * 100) + "%",
        伸び: extra.toFixed(1) + " SVG単位",
        速度: speed.toFixed(2) + " トラック長 / s",
      }),
    };
  },
};
