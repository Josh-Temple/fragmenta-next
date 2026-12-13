import { svg, repeat } from "../art.mjs";

// The two inks deliberately overlap, as they might on a hand-cranked press.
const press = svg(
  "0 0 315 256",
  `
  <defs>
    <pattern id="halftone" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
      <circle cx="2" cy="2" r="1.5" fill="#4c2623"/>
    </pattern>
  </defs>
  <g transform="rotate(-11 159 116)">
   <path fill="#ff6137" d="M26 20H260V223L253 220 251 224 228 222 226 226 200 224 198 222 194 225 64 222 58 225 30 222Z"/>
   <path fill="url(#halftone)" d="M32 153H260V226H32Z"/>
  </g>
  <path d="M190 158C239 161 265 175 288 148S300 80 269 90C242 99 275 132 242 129" stroke="#251812" stroke-width="18" fill="none" stroke-linecap="round"/>
  <path d="M65 217Q70 164 117 134L171 125Q196 112 237 188Z" fill="#251812"/>
  <path fill="#251812" d="M62 101 76 15Q77 8 84 13L142 47Q151 43 170 43L231 9Q238 4 238 16L232 86Q241 165 145 169Q54 170 62 101Z"/>
  <g fill="#fff5da">
   <path d="M82 99Q87 58 134 81 141 120 97 116Z"/>
   <path d="M156 79Q196 49 215 88L201 106Q172 118 156 79Z"/>
   <path d="M138 112 156 109 148 120Z"/>
  </g>
  <path d="M121 77Q106 95 121 116Q134 97 121 77M189 69Q176 90 191 109Q204 89 189 69" fill="#251812"/>
  <g fill="none" stroke-linecap="round" stroke-width="4">
   <path d="M124 128Q139 138 148 119Q158 133 172 121" stroke="#fff5da"/>
   <path d="M74 117 14 107M76 124 21 131M217 103 270 81M217 112 278 107" stroke="#251812"/>
  </g>
  <path d="M26 199 231 155 275 221 66 252Z" fill="#fff5da" stroke="#251812" stroke-width="5"/>
  <path d="M55 205 192 175 225 218 93 237Z" fill="#ff6137"/>
  <g transform="translate(136 174) rotate(-12)">
   <rect x="-45" width="133" height="39" rx="16" fill="#251812"/>
   <ellipse cx="81" cy="19" rx="13" ry="19" fill="#ffce3d" stroke="#251812" stroke-width="4"/>
   <path d="M84 19H103V-9H27" stroke="#251812" fill="none" stroke-width="5"/>
   <path d="M39 -8H73" stroke="#251812" stroke-width="19" stroke-linecap="round"/>
   <path d="M-32 7H63" stroke="#fff5da" stroke-width="3"/>
  </g>
  <path d="M67 182Q44 195 66 209Q71 217 84 206Q96 206 99 187L101 182M165 157Q159 177 181 173Q208 168 204 150" fill="#251812" stroke="#fff5da" stroke-width="3"/>
  <path d="M263 18Q265 50 295 46Q267 52 265 79Q259 53 236 54Q262 47 263 18Z" fill="#ff6137"/>
  <g transform="translate(31 69)" fill="#251812">${repeat(6, (i) => `<path d="M-2 -21H3L2 2H-2Z" transform="rotate(${i * 60})"/>`)}</g>
`,
);

export default {
  access:
    "日時や場所は文字で残し、飾りの欧文は重ねて読み上げません。強制色で影が消えても、開閉できる箇所とフォーカスの位置を見分けられるか確認します。",
  fonts: ["FArchi", "FInter", "FMono", "FAnton"],
  lead: "shadow",
  html: `<div class="extra">
    <div class="spread mast"><b lang="en">PAPER PORT</b><span>印刷文化通信　号外</span></div>
    <article class="sheet" data-box>
      <div class="print">
        <div class="copy"><div aria-hidden="true" class="ink">INK<span>!</span></div><h2>港の印刷市</h2></div>
        ${press}
      </div>
      <div class="slot spread"><b>11.07 <span>SAT</span></b><span>10:00 — 17:00</span></div>
      <p>活版、孔版、木版。港の倉庫に、紙とインクを愛する12の工房が集まります。</p>
      <details><summary>刷ってみるには</summary><p>会場奥の長机で、二色刷りのカードを作れます。各回6席。当日、受付で参加する時間を選んでください。</p><ul><li>午前の部　11:00 から</li><li>午後の部　14:00 から</li></ul></details>
    </article>
    <div class="spread location"><span>会場　汐見港　西倉庫</span><span>入場無料</span></div>
   </div>
   <div class="strip"><label><input type="checkbox">長い見出しで試す</label></div>`,
  css: `
    .extra {
      --paper: #ffce55;
      --shade: #251812;
      --red: #ff6137;
      --offset: var(--shadow);
      --inset: var(--spacing);
      background: var(--paper);
      color: var(--shade);
      padding: clamp(19px, 5cqi, 44px);
      overflow: hidden;
    }
    [data-theme="dark"] .extra {
      --paper: #372525;
      --shade: #ffdfae;
    }
    .mast {
      margin-bottom: 18px;
      border-bottom: 2px solid;
      padding-bottom: 10px;
    }
    .mast b {
      font:
        880 clamp(1.16rem, 4.5cqi, 2.25rem)/1 FArchi,
        sans-serif;
      letter-spacing: -0.055em;
    }
    .mast span,
    .location {
      font-size: clamp(0.86rem, 2.1cqi, 1rem);
      font-weight: 700;
    }
    .sheet {
      color: #251812;
      background: #fff3d8;
      border-radius: var(--radius);
      border: var(--border) solid;
      box-shadow: var(--offset) var(--offset) var(--shade);
      padding: var(--inset);
    }
    .print {
      display: grid;
      grid-template-columns: 1fr 49%;
      align-items: center;
      padding-bottom: var(--inset);
    }
    .ink {
      font:
        400 20cqi/1 FAnton,
        Impact,
        sans-serif;
      letter-spacing: -0.02em;
      transform: rotate(-4deg);
      transform-origin: left bottom;
    }
    .ink span {
      color: var(--red);
    }
    h2 {
      font-size: clamp(1.45rem, 6.4cqi, 3.5rem);
      line-height: 1.24;
      letter-spacing: -0.04em;
      font-weight: 900;
      margin-top: 7px;
    }
    .copy {
      padding-inline-start: 1.4cqi;
    }
    .print svg {
      width: 100%;
    }
    .slot {
      border-top: var(--border) solid;
      border-bottom: 1px solid;
      gap: 4px 10px;
      font: 400 clamp(0.94rem, 3.5cqi, 1.6rem) var(--mono);
      padding: 6px 0;
    }
    .slot b {
      font:
        900 clamp(1.4rem, 4.9cqi, 2.6rem) FArchi,
        sans-serif;
      letter-spacing: -0.04em;
    }
    .slot b span {
      font-size: 0.52em;
      letter-spacing: 0;
    }
    p {
      font-size: clamp(1rem, 2.5cqi, 1.22rem);
      font-weight: 520;
      line-height: 1.8;
      margin-block: var(--inset);
    }
    summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #fff3d8;
      background: #251812;
      list-style: none;
      font-weight: 740;
      gap: 10px;
      padding: 8px 17px;
      border-radius: calc(0.5 * var(--radius));
    }
    summary:after {
      content: "+";
      font: 400 1.34rem var(--mono);
    }
    details[open] summary:after {
      content: "−";
    }
    summary:hover {
      text-decoration: underline;
      text-underline-offset: 5px;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    ul {
      padding-left: 1.2em;
    }
    .location {
      margin-top: calc(15px + var(--offset));
      gap: 4px 10px;
    }
    @container (max-width:480px) {
      .work:not([data-bad]) .extra {
        --offset: calc(var(--shadow) * 0.55);
        --inset: calc(var(--spacing) * 0.7);
      }
      .mast span {
        font-size: 0.8rem;
      }
      .slot {
        font-size: 0.89rem;
      }
      .slot b {
        font-size: 1.28rem;
      }
    }
    @container (max-width:365px) {
      .ink {
        font-size: 18cqi;
      }
      h2 {
        font-size: 6.2cqi;
      }
    }
    [data-bad] .extra {
      padding-inline: 9px;
    }
    [data-bad] :is(.mast, .location, .print, .slot, p, summary) {
      padding: 9px;
      color: #251812;
      border: var(--border) solid;
      border-radius: var(--radius);
      box-shadow: var(--offset) var(--offset);
      background: #c3ff5c;
    }
    [data-bad] .print {
      background: #fff093;
      margin-bottom: var(--spacing);
    }
    [data-bad] .slot,
    [data-bad] summary {
      background: #ff8172;
    }
    [data-bad] p {
      background: #8ce5ff;
      line-height: 1.33;
    }
    [data-bad] .sheet {
      background: #ffacc8;
    }
  `,
  setup: function ink(api) {
    const { $, on, state, resize } = api;
    const long = $("input"),
      title = $("h2"),
      action = $("summary"),
      sheet = $(".sheet");
    const short = title.textContent;
    function sync() {
      title.textContent = long.checked
        ? "港の印刷市と、手で刷る小さな本の展覧会"
        : short;
      state(
        api.root.activeElement === action
          ? "focus"
          : api.stage.clientWidth <= 360
            ? "compact"
            : "default",
      );
    }
    on(long, "change", sync);
    on(action, "focus", sync);
    on(action, "blur", sync);
    resize(api.stage, sync);
    return {
      update: sync,
      pick(id) {
        if (id === "focus") {
          action.focus();
          return;
        }
        action.blur();
        api.layout(id === "compact", 360);
        sync();
      },
      measure() {
        const css = getComputedStyle(sheet);
        return {
          影のずれ: css.boxShadow.match(/[-\d.]+px/)?.[0] || "なし",
          内側の余白: css.paddingLeft,
          枠幅: css.borderLeftWidth,
          見出し: long.checked ? "長い" : "通常",
          記事: $("details").open ? "展開" : "閉じる",
        };
      },
    };
  },
};
