import { chart, icon } from "../art.mjs";
const records = [
  [
    "航海日誌",
    "M5 3h14v18H5zM8 8h7M8 12h6",
    "時刻と海況を文章で残す操作です。",
  ],
  [
    "寄港地",
    "M12 22C6 15 4 12 4 9a8 8 0 1 1 16 0c0 3-2 6-8 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    "地図に寄港地点を記す操作です。",
  ],
  [
    "甲板の写真",
    "M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    "写真と撮影時刻を添える操作です。",
  ],
];
export default {
  fonts: ["FInter", "FMono", "FArchi"],
  lead: "radius",
  extra: [
    {
      key: "duration",
      label: "開閉時間",
      min: 120,
      max: 800,
      step: 20,
      default: 340,
      unit: "ms",
    },
  ],
  access:
    "開くと最初の選択肢に移動し、Escape で起点に戻ります。候補は操作名と説明の見本です。保存やアップロードは実行しません。",
  html: `<div class="logbook">
    <div class="mast"><div>${icon("M12 2v14M4 12l8-10v10zM14 6l5 6h-5M2 16h20l-4 5H6z", 36)}<b>航海ノート</b></div><span>LOG　/　028</span></div>
    <div class="map">
      <div class="drawing">${chart()}</div>
      <div class="day"><span>灯島沖</span><b>14:26</b></div>
      <div class="place">灯島</div>
      <div class="dock" data-box>
        <div class="tray" inert id="items" role="group" aria-label="記録の種類">
          ${records.map(([label, d, text]) => `<button data-tip="${text}">${icon(d)}<span>${label}</span></button>`).join("")}
        </div>
        <button class="add" aria-controls="items" aria-expanded="false" aria-label="記録の種類を開く">${icon("M12 4v16M4 12h16", 31)}</button>
      </div>
    </div>
    <div class="explain" role="status">＋ で記録の種類を表示します。</div>
    <p>操作名の見本です。保存・送信は行いません。</p>
  </div>`,
  css: `
    .logbook {
      background: #122e40;
      color: #fff6de;
    }
    .mast,
    .mast > div,
    .tray button,
    .add {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .mast {
      padding: 15px 5%;
      justify-content: space-between;
      flex-wrap: wrap;
    }
    .mast b {
      font-size: clamp(1.16rem, 3.35cqi, 1.65rem);
      letter-spacing: 0.08em;
    }
    .mast span {
      font: 400 clamp(0.75rem, 2.22cqi, 1rem) var(--mono);
    }
    .map {
      height: clamp(326px, 53cqi, 486px);
      isolation: isolate;
      position: relative;
      overflow: hidden;
      color: #112432;
      background: #90d6dd;
    }
    .drawing,
    .drawing svg {
      position: absolute;
      width: 100%;
      height: 100%;
      inset: 0;
    }
    .drawing {
      transition: transform var(--duration);
    }
    .day {
      position: absolute;
      top: 7%;
      left: 5%;
      padding: 0.4rem 1rem;
      background: #fff8e6;
      border: 2px solid #102e40;
      border-radius: 5px;
      box-shadow: 0 3px #112e40;
      display: flex;
      gap: 10px;
      align-items: center;
      font-size: 0.92rem;
      font-weight: 670;
    }
    .day b {
      font:
        670 1.24rem FArchi,
        var(--sans);
    }
    .place {
      position: absolute;
      left: 53%;
      top: 45%;
      transform: translate(-50%, -50%);
      font-size: clamp(0.83rem, 2.3cqi, 1.25rem);
      letter-spacing: 0.12em;
      font-weight: 750;
    }
    .place::before {
      content:"";
      position:absolute;
      inset:-2px -5px;
      z-index:-1;
      background:#d6e3b3ed;
      filter:blur(2px);
    }
    .dock {
      position: absolute;
      right: max(20px, 5cqi);
      bottom: max(18px, 4cqi);
      display: grid;
      justify-items: end;
      gap: 12px;
      pointer-events: none;
      transition: transform var(--duration);
    }
    .tray,
    .add {
      border: 2px solid #122d41;
      box-shadow: 0 5px 0 #122d41;
      overflow: hidden;
    }
    .add {
      pointer-events: auto;
      position: relative;
      width: 62px;
      height: 62px;
      min-height: 56px;
      justify-content: center;
      background: #ff7439;
      border-radius: 50%;
      transition:
        background var(--duration),
        border-radius var(--duration);
    }
    .add svg {
      stroke-width: 2.4;
      transition: transform var(--duration) cubic-bezier(0.23, 0.9, 0.29, 1.26);
    }
    .add[aria-expanded="true"] {
      border-radius: var(--radius);
      background: #ffda65;
    }
    .add[aria-expanded="true"] svg {
      transform: rotate(135deg);
    }
    .add:disabled {
      background: #c2ced0;
      color: #374859;
      box-shadow: none;
    }
    .tray {
      display: grid;
      min-width: 185px;
      background: #fffcf0;
      border-radius: var(--radius);
      transform-origin: calc(100% - 31px) calc(100% + 43px);
      transform: scale(0.2) translateY(30px);
      opacity: 0;
      transition:
        transform var(--duration) cubic-bezier(0.24, 0.76, 0.24, 1),
        opacity calc(0.75 * var(--duration)),
        border-radius var(--duration);
    }
    .tray:not([inert]) {
      opacity: 1;
      pointer-events: auto;
      transform: none;
    }
    .tray[inert] {
      border-radius: 60%;
    }
    .tray button {
      padding: 12px 20px;
      min-height: 50px;
      font-weight: 650;
      line-height: 1.4;
    }
    .tray button + button {
      border-top: 1px solid #a8b5ae;
    }
    .tray button:focus-visible {
      outline-offset: -5px !important;
      box-shadow: none !important;
    }
    .tray button:hover,
    .tray button:focus {
      background: #ffdf80;
    }
    .explain {
      padding: 16px 5% 2px;
      font-size: 1rem;
      font-weight: 600;
      line-height: 1.6;
    }
    .logbook p {
      padding: 0 5% 16px;
      color: #c8d9e4;
      font-size: 0.85rem;
    }
    [data-theme="dark"] .drawing {
      filter: invert(0.89) hue-rotate(175deg);
    }
    [data-theme="dark"] .place {
      color: white;
    }
    [data-theme="dark"] .place::before {
      background:#0e2331e8;
    }
    [data-bad] .add[aria-expanded="true"] svg {
      transform: none;
    }
    [data-bad] .dock:has(.tray:not([inert])) {
      transform: translateX(-52px);
    }
    [data-bad] .map:has(.tray:not([inert])) .drawing {
      transform: translateX(-42px);
    }
    [data-bad] .explain {
      visibility: hidden;
    }
    @container (max-width:420px) {
      .mast svg {
        width: 27px;
      }
      .mast {
        gap: 4px;
      }
      .mast > div {
        gap: 8px;
      }
      .explain {
        font-size: 0.95rem;
      }
    }
    @media (forced-colors: active) {
      .place,
      .day {
        background: Canvas;
        color: CanvasText;
      }
    }
  `,
  setup: function recordTypes(api) {
    const { $, all, on, state } = api;
    const toggle = $(".add"),
      tray = $(".tray"),
      message = $(".explain"),
      options = all(".tray button");
    const off = "＋ で記録の種類を表示します。";
    let opened = false,
      choice = "";
    function sync() {
      tray.inert = !opened;
      toggle.setAttribute("aria-expanded", String(opened));
      toggle.setAttribute(
        "aria-label",
        "記録の種類を" + (opened ? "閉じる" : "開く"),
      );
      message.textContent = toggle.disabled
        ? "このノートは閲覧専用です。"
        : opened
          ? "種類を選ぶと説明が出ます。"
          : choice || off;
      state(
        toggle.disabled
          ? "disabled"
          : opened
            ? "open"
            : api.focusVisible(toggle)
              ? "focus"
              : "closed",
      );
    }
    function set(value, focus = true) {
      if (value && toggle.disabled) return;
      opened = value;
      sync();
      if (focus) (value ? options[0] : toggle).focus({ preventScroll: true });
    }
    on(toggle, "click", () => set(!opened));
    on(toggle, "focus", sync);
    on(toggle, "blur", sync);
    on(".dock", "keydown", (e) => {
      if (!opened) return;
      if (e.key === "Escape") {
        e.preventDefault();
        set(false);
        return;
      }
      if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const i = options.indexOf(e.target);
      const next =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? options.length - 1
            : (options.length + i + (e.key === "ArrowDown" ? 1 : -1)) %
              options.length;
      options[next].focus({ preventScroll: true });
    });
    // During focusout the next element may not yet be active. Only leave
    // on a Tab across an outer edge. Pointer comparison keeps the tray open.
    on(".dock", "keydown", (e) => {
      if (!opened || e.key !== "Tab") return;
      if (e.target === toggle && !e.shiftKey) set(false, false);
      if (e.target === options[0] && e.shiftKey) {
        e.preventDefault();
        set(false);
      }
    });
    on(".map", "pointerdown", (e) => {
      if (opened && !e.target.closest(".dock")) set(false, false);
    });
    for (const b of options)
      on(b, "click", () => {
        if (!opened || toggle.disabled) return;
        choice = b.textContent.trim() + "　" + b.dataset.tip;
        set(false);
      });
    return {
      update: sync,
      pick(id) {
        choice = "";
        toggle.disabled = id === "disabled";
        set(id === "open", id === "open" || id === "focus");
      },
      measure() {
        const area = toggle.getBoundingClientRect(),
          map = $(".map").getBoundingClientRect();
        return {
          展開: opened ? "開" : "閉",
          候補: options.includes(api.root.activeElement)
            ? api.root.activeElement.textContent
            : "—",
          "中心 X": Math.round(area.left - map.left + area.width / 2) + " px",
          "中心 Y": Math.round(area.top - map.top + area.height / 2) + " px",
          操作の実行: "なし",
        };
      },
    };
  },
};
