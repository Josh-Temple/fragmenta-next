import { icon, plate } from "../art.mjs";
export default {
  fonts: ["FInter", "FMono"],
  lead: "position",
  access:
    "境界は左右にドラッグできます。下の標準の範囲入力でも5%ずつ動かせます。縦の操作はページに譲り、ドラッグのキャンセル時には開始位置を戻します。",
  html: `<div class="lab">
     <div class="image" role="img" aria-label="海峡に架かる橋と帆船。左は退色した図、右は青と朱を鮮明にした同じ図。" data-box>
       <div class="after"></div><div class="before"></div>
       <span class="tag">補正前</span><span class="tag right">補正後</span>
       <div class="bar"><span>${icon("M9 6l-6 6 6 6m6-12 6 6-6 6", 27)}</span></div>
     </div>
     <div class="controls">
       <button class="widen" title="補正前を80%に">補正前 <b>50%</b></button>
       <input class="slider" type="range" aria-label="補正前の面積" aria-describedby="help" min="15" max="85" step="5" value="50">
       <button class="narrow" title="補正後を80%に">補正後 <b>50%</b></button>
     </div>
     <div id="help">左右に動かして、同じ場所の色を比較</div>
   </div>`,
  css: `
    .lab {
      --picture: url("${plate("sound")}");
      --bg: #262629;
      --front: #faf8f5;
      background: var(--bg);
      color: var(--front);
      padding: clamp(10px, 2.2cqi, 20px);
    }
    [data-theme="dark"] .lab {
      --bg: #101313;
    }
    .image {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      border-radius: var(--radius);
      aspect-ratio: 1.58;
      min-height: 265px;
      cursor: ew-resize;
      touch-action: pan-y pinch-zoom;
      -webkit-user-select: none;
      user-select: none;
    }
    .image > * {
      pointer-events: none;
    }
    .image .after,
    .image .before {
      position: absolute;
      inset: 0;
      background: var(--picture) 50% 50% / cover no-repeat;
    }
    .before {
      filter: grayscale(0.89) sepia(0.36) contrast(0.72) brightness(1.06);
      clip-path: inset(0 calc(100% - var(--position)) 0 0);
    }
    .tag {
      position: absolute;
      left: 12px;
      bottom: 12px;
      font-size: 0.88rem;
      font-weight: 650;
      background: #0d1b24e8;
      color: white;
      padding: 4px 11px;
      border-radius: 3px;
    }
    .right {
      left: auto;
      right: 12px;
    }
    .bar {
      position: absolute;
      inset: 0 auto 0 var(--position);
      transform: translateX(-50%);
      width: 48px;
      display: grid;
      place-items: center;
    }
    .bar:before {
      content: "";
      position: absolute;
      height: 100%;
      width: 3px;
      background: #fff;
      box-shadow: 0 1px 5px #0009;
    }
    .bar span {
      position: relative;
      display: grid;
      place-items: center;
      width: 48px;
      aspect-ratio: 1;
      border-radius: 100%;
      background: #fff;
      color: #182126;
      box-shadow: 0 2px 18px #13212866;
    }
    .lab:has(input:focus-visible) .bar span,
    [data-guide-focus] .lab:has(input:focus) .bar span {
      outline: 3px solid #075cff;
      outline-offset: 2px;
    }
    .controls {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: clamp(12px, 3cqi, 28px);
      align-items: center;
      padding: 14px 6px 0;
    }
    .controls button {
      display: flex;
      gap: 8px;
      align-items: baseline;
      justify-content: center;
      min-height: 44px;
      padding: 8px 2px;
      font-size: 0.94rem;
      font-weight: 650;
      text-decoration: underline;
      text-underline-offset: 6px;
    }
    .controls b {
      font: 500 1rem var(--mono);
      min-width: 3.4ch;
    }
    .controls input {
      accent-color: #ff9b61;
      color-scheme: dark;
    }
    #help {
      font-size: 0.84rem;
      text-align: center;
      padding-bottom: 4px;
      color: #dededc;
    }
    [data-bad] .bar {
      width: 22px;
    }
    [data-bad] .bar span {
      width: 20px;
    }
    [data-bad] .bar span svg {
      width: 16px;
    }
    [data-bad] .image {
      cursor: default;
    }
    [data-bad] .bar {
      pointer-events: auto;
      cursor: ew-resize;
    }
    [data-bad] .controls:not(:focus-within),
    [data-bad] #help {
      opacity: 0;
      pointer-events: none;
    }
    @container (max-width:470px) {
      .image {
        aspect-ratio: 1.13;
        min-height: 246px;
      }
      .controls {
        padding: 5px 0 8px;
        gap: 6px;
      }
      .controls button {
        font-size: 0.83rem;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        text-decoration: none;
      }
      .controls b {
        font-size: 0.94rem;
        text-decoration: underline;
        text-underline-offset: 4px;
      }
      .tag {
        font-size: 0.77rem;
        padding: 4px 7px;
      }
      #help {
        font-size: 0.8rem;
      }
    }
    @media (forced-colors: active) {
      .bar:before {
        background: CanvasText;
      }
      .bar span {
        border: 2px solid CanvasText;
      }
    }
  `,
  setup: function proof(api) {
    const { $, on, v, state, clamp } = api;
    const picture = $(".image"),
      slider = $(".slider");
    let drag = null;
    const move = (x) =>
      api.change("position", clamp(Math.round(x / 5) * 5, 15, 85));
    function sync() {
      const pos = v.position;
      slider.value = pos;
      slider.setAttribute(
        "aria-valuetext",
        "補正前 " + pos + "%、補正後 " + (100 - pos) + "%",
      );
      $(".widen b").textContent = pos + "%";
      $(".narrow b").textContent = 100 - pos + "%";
      $(".widen").setAttribute("aria-label", "補正前 " + pos + "%、80%にする");
      $(".narrow").setAttribute(
        "aria-label",
        "補正後 " + (100 - pos) + "%、80%にする",
      );
      $(".tag").hidden = pos < 30;
      $(".right").hidden = pos > 70;
      state(
        pos === 50
          ? "split"
          : pos === 80
            ? "before"
            : pos === 20
              ? "after"
              : "補正前 " + pos + "%",
      );
    }
    on(slider, "input", () => move(+slider.value));
    on(slider, "focus", () => state("focus"));
    on(slider, "blur", sync);
    on(".widen", "click", () => move(80));
    on(".narrow", "click", () => move(20));
    on(picture, "pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      if (api.bad && !e.target.closest(".bar")) return;
      const r = picture.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        start: v.position,
        left: r.left,
        width: r.width,
        moved: false,
      };
      picture.setPointerCapture(e.pointerId);
    });
    function cancel() {
      if (drag) move(drag.start);
      drag = null;
    }
    on(picture, "pointermove", (e) => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) > Math.max(6, Math.abs(dx))) {
        cancel();
        return;
      }
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      move(
        Math.abs(drag.left + (drag.width * drag.start) / 100 - drag.x) < 25
          ? drag.start + (100 * dx) / drag.width
          : (100 * (e.clientX - drag.left)) / drag.width,
      );
    });
    on(picture, "pointerup", (e) => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.moved) move((100 * (e.clientX - drag.left)) / drag.width);
      drag = null;
    });
    on(picture, "pointercancel", cancel);
    on(picture, "lostpointercapture", cancel);
    return {
      update: sync,
      pick(id) {
        if (id === "focus") {
          slider.focus();
          state("focus");
          return;
        }
        move({ split: 50, before: 80, after: 20 }[id]);
      },
      measure: () => ({
        左: v.position + "%",
        右: 100 - v.position + "%",
        境界位置: Math.round((v.position / 100) * picture.clientWidth) + " px",
        操作: drag ? "ドラッグ中" : "待機",
      }),
    };
  },
};
