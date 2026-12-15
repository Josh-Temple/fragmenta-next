import { svg, repeat } from "../art.mjs";
const wave = svg(
  "0 0 86 42",
  repeat(
    4,
    (i) =>
      `<path d="M0 ${10 + i * 7}q10-14 21 0t21 0t21 0t21 0" stroke="currentColor" stroke-width="4" fill="none"/>`,
  ),
);
export default {
  access:
    "見出し全体に読み上げ名を一つ付け、分割した文字は読み上げ対象から外します。動きを止めても本文の意味と順序を変えないでください。",
  fonts: ["FArchi", "FInter", "FMono"],
  lead: "stagger",
  extra: [
    {
      key: "weight",
      label: "欧文の太さ",
      min: 300,
      max: 900,
      step: 10,
      default: 810,
    },
    {
      key: "stretch",
      label: "欧文の幅",
      min: 62,
      max: 125,
      step: 1,
      default: 96,
      unit: "%",
    },
    {
      key: "tracking",
      label: "字間",
      min: -0.08,
      max: 0.12,
      step: 0.01,
      default: -0.03,
      unit: "em",
    },
    {
      key: "leading",
      label: "行間（行高）",
      min: 1.2,
      max: 2,
      step: 0.05,
      default: 1.45,
    },
    {
      key: "ease",
      label: "緩急の強さ",
      min: 0,
      max: 100,
      step: 5,
      default: 65,
      unit: "%",
    },
  ],
  html: `<div class="print" data-box>
    <div class="edition">${wave}<span>ON THE SOUND</span><span>VOL. 20</span></div>
    <h2 aria-label="Swell 波の速度"><span class="letters" aria-hidden="true">SWELL</span>
    <span class="japanese" aria-hidden="true">波の速度</span></h2>
    <div class="notation"><span>一文字の遅れ</span><div class="beat" aria-hidden="true">${repeat(5, () => "<i></i>")}</div><b>100 ms</b></div>
   </div>
   <div class="strip">
    <button class="play">一時停止</button>
    <label><input type="checkbox" class="long">長い見出し</label>
    <label>位相<input class="phase" type="range" min="0" max="100" value="0"></label>
   </div>`,
  css: `
    .print {
      --paper: #ff512d;
      --ink: #141727;
      --echo: #ffeed0;
      position: relative;
      min-height: clamp(296px, 70cqi, 610px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4cqi 5cqi 3cqi;
      overflow: hidden;
      background: var(--paper);
      color: var(--ink);
      font-size: clamp(0.8rem, 2.1cqi, 1.12rem);
      line-height: 1.3;
    }
    [data-theme="dark"] .print {
      --paper: #101f46;
      --ink: #f9edc6;
      --echo: #ff6241;
    }
    .edition,
    .notation {
      display: flex;
      align-items: center;
      gap: 2.4cqi;
    }
    .edition {
      border-bottom: max(2px, 0.45cqi) solid;
      padding-bottom: 2.4cqi;
      font:
        790 clamp(0.8rem, 2.9cqi, 1.48rem)/1 FArchi,
        sans-serif;
      letter-spacing: 0.03em;
      font-stretch: 116%;
    }
    .edition svg {
      width: 10cqi;
    }
    .edition span:last-child {
      margin-left: auto;
      font: 400 clamp(0.78rem, 2.15cqi, 1.19rem) var(--mono);
      letter-spacing: 0;
    }
    h2 {
      text-align: center;
      font-weight: 800;
      line-height: var(--leading);
      margin: 2cqi 0;
    }
    .letters,
    .japanese {
      display: block;
    }
    .letters {
      font-family: FArchi, var(--sans);
      font-size: 25.7cqi;
      letter-spacing: var(--tracking);
      line-height: 1.05;
      white-space: nowrap;
      margin: 6cqi auto;
      font-weight: var(--weight);
      font-stretch: var(--stretch);
      width: fit-content;
      transform-origin: left center;
    }
    .japanese {
      font-size: clamp(1.38rem, 6cqi, 3.15rem);
      letter-spacing: calc(0.34em + var(--tracking));
      padding-left: 0.34em;
      line-height: var(--leading);
    }
    .letters .word {
      display: inline-block;
      font: inherit;
    }
    .letters span,
    .japanese span {
      position: relative;
      display: inline-block;
      transform-origin: center;
      z-index: 1;
    }
    .letters span:before,
    .letters span:after {
      content: attr(data-char);
      position: absolute;
      inset: 0;
      color: transparent;
      -webkit-text-stroke: 0.28cqi var(--ink);
      transform: translateY(2.2cqi);
      z-index: -1;
    }
    .letters span:after {
      -webkit-text-stroke: 0.3cqi var(--echo);
      transform: translateY(4.4cqi);
      z-index: -2;
    }
    .print.longer h2 {
      max-width: 100%;
      text-align: left;
      padding: 3cqi 0;
    }
    .longer .letters {
      font-size: clamp(1.6rem, 7.7cqi, 3.8rem);
      white-space: normal;
      width: 100%;
      line-height: var(--leading);
      margin: 0;
      word-break: normal;
      text-wrap: balance;
    }
    .longer .letters span:before,
    .longer .letters span:after {
      display: none;
    }
    .longer .japanese {
      font-size: clamp(1.18rem, 4.7cqi, 2.55rem);
      letter-spacing: calc(0.08em + var(--tracking));
      padding-left: 0;
      text-wrap: balance;
    }
    [data-bad] .letters,
    [data-bad] .japanese {
      white-space: nowrap;
    }
    [data-bad] .notation:before {
      content: "分断の例　S・W・E・L・L";
      font-weight: 600;
    }
    [data-bad] .notation > span {
      display: none;
    }
    .notation {
      border-top: max(2px, 0.36cqi) solid;
      padding-block: 2.4cqi 0;
      justify-content: space-between;
      font-weight: 700;
    }
    .notation b {
      font: 400 1em var(--mono);
      font-variant-numeric: tabular-nums;
    }
    .beat {
      display: flex;
      gap: 1cqi;
      align-items: center;
      height: 5.5cqi;
    }
    .beat i {
      height: 3cqi;
      width: 2cqi;
      background: currentColor;
    }
    .strip .play {
      min-width: 5em;
      justify-content: center;
    }
    .phase {
      max-width: 13rem;
    }
    @container (max-width:410px) {
      .strip {
        gap: 2px 14px;
        padding-block: 4px;
      }
      .strip label:has(input.phase) {
        flex-basis: 100%;
      }
      .phase {
        max-width: none;
      }
    }
    @media (forced-colors: active) {
      .letters span::after,
      .letters span::before {
        display: none;
      }
      .beat i {
        background: CanvasText;
      }
    }
  `,
  setup: function typeset(api) {
    const { $, all, v, on, resize, frame, state } = api;
    const print = $(".print"),
      heading = $("h2"),
      letters = $(".letters"),
      ja = $(".japanese");
    const beat = all(".beat i"),
      play = $(".play"),
      phase = $(".phase"),
      long = $(".long");
    const segment =
      typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter("ja", { granularity: "grapheme" })
        : null;
    const samples = [
      ["SWELL", "波の速度"],
      [
        "SWELL AND THE SPEED OF SOUND",
        "波の速度と音の速さを追いかけて、海峡を渡る",
      ],
    ];
    let t = 0.11,
      paused = false,
      glyphs = [],
      lastSize = 0,
      last = 0;
    function fit() {
      const ratio = Math.min(
        1,
        heading.clientWidth / Math.max(letters.offsetWidth, 1),
      );
      lastSize = long.checked || api.bad ? 1 : ratio;
      letters.style.transform = "scaleX(" + lastSize + ")";
    }
    function compose() {
      const [en, jp] = samples[Number(long.checked)];
      heading.setAttribute("aria-label", en + " " + jp);
      print.classList.toggle("longer", long.checked);
      glyphs = [];
      for (const [el, text] of [
        [letters, en],
        [ja, jp],
      ]) {
        el.replaceChildren();
        const chars = segment
          ? Array.from(segment.segment(text), (x) => x.segment)
          : Array.from(text);
        let parent = el;
        for (const char of chars) {
          if (char === " ") {
            el.append(" ");
            parent = el;
            continue;
          }
          if (el === letters && long.checked && parent === el) {
            parent = document.createElement("b");
            parent.className = "word";
            el.append(parent);
          }
          const span = document.createElement("span");
          span.textContent = span.dataset.char = char;
          parent.append(span);
          glyphs.push(span);
        }
      }
      sync();
    }
    function wave(i) {
      const delay = t - (i * v.stagger) / (v.duration * 2);
      const a = delay - Math.floor(delay);
      const linear = 1 - Math.abs(a * 4 - 2);
      return (
        linear + ((Math.cos((a - 0.5) * 2 * Math.PI) - linear) * v.ease) / 100
      );
    }
    function draw() {
      glyphs.forEach((el, i) => {
        const d = api.reduced ? 0 : wave(i);
        const a = long.checked ? 0.055 : i < 5 ? 0.235 : 0.14;
        el.style.transform =
          "translateY(" +
          (-a * d).toFixed(3) +
          "em) scaleY(" +
          (1 + d * a * 0.67).toFixed(3) +
          ")";
        if (i < 5) beat[i].style.transform = "scaleY(" + (1 + d * 0.75) + ")";
      });
      phase.value = Math.round(t * 100);
    }
    function animate(ms) {
      if (paused || api.reduced) return false;
      last += ms;
      if (last >= 1000 / 45) {
        t = (t + Math.min(last, 100) / v.duration / 2) % 1;
        last = 0;
        draw();
      }
      return true;
    }
    function sync() {
      $(".notation b").textContent = v.stagger + " ms";
      play.textContent = api.reduced ? "静止中" : paused ? "再生" : "一時停止";
      phase.disabled = play.disabled = api.reduced;
      state(
        long.checked
          ? "long-text"
          : api.reduced
            ? "reduced"
            : paused
              ? "paused"
              : "playing",
      );
      fit();
      draw();
      if (!paused && !api.reduced) frame(animate);
    }
    on(long, "change", compose);
    on(play, "click", () => {
      paused = !paused;
      sync();
    });
    on(phase, "input", () => {
      paused = true;
      t = +phase.value / 100;
      sync();
    });
    resize(heading, fit);
    document.fonts.ready.then(() => {
      if (!api.signal.aborted) fit();
    });
    compose();
    return {
      update: sync,
      pick(id) {
        long.checked = id === "long-text";
        paused = id === "paused";
        compose();
      },
      measure: () => ({
        見出し: glyphs.length + "文字",
        周期: 2 * v.duration + " ms",
        位相: api.reduced ? "静止" : Math.round(t * 100) + "%",
        実効横倍率: Math.round(lastSize * 100) + "%",
        字間: getComputedStyle(letters).letterSpacing,
        読み上げ: api.bad ? "分断の危険（実演では保護）" : "見出し1件",
      }),
    };
  },
};
