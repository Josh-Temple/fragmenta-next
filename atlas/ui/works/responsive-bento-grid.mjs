import { svg, repeat } from "../art.mjs";
const ship = svg(
  "0 0 420 152",
  `
  <path fill="#95d0ff" d="M0 0H420V152H0Z"/><circle cx="317" cy="52" r="40" fill="#ffed9b"/>
  <path d="M0 112 80 89 185 120 261 105 314 113 394 65 420 72V152H0Z" fill="#417fb1"/>
  <path d="M0 122H420V152H0Z" fill="#1b4882"/>
  <path stroke="#0b2143" fill="none" stroke-width="3.6" d="M90 99V62l60 35m-54 3 46-28M234 60V8M219 22h31M228 12h12M267 61l15-30"/>
  <path d="M234 9l-63 82m63-82 61 91" stroke="#1b2946" stroke-width="1.6" fill="none"/>
  <circle cx="205" cy="44" r="11" fill="#eeeeda"/>
  <path d="M124 104V76h52v-9h34V52h50v27h27v33H124Z" fill="#fff"/>
  <path d="M164 73h22V46h-22Z" fill="#d34325"/><path d="M164 51h22V41h-22Z" fill="#14234a"/>
  <path d="M202 52h67v14h-67Z" fill="#26375e"/>
  ${repeat(6, (i) => `<path d="M${205 + i * 11} 54v10" stroke="#90e8fd" stroke-width="6"/>`)}
  ${repeat(10, (i) => `<path d="M${145 + i * 15} 81v7" stroke="#20314b" stroke-width="8"/>`)}
  <path d="M67 94h232l44-11-20 46H86Z" fill="#f55624"/>
  <path d="M76 110h251l-4 12H82Z" fill="#111e37"/>
  <path d="M1 126q90-4 148 1l224-8-57 12-192 5-123-3Z" fill="#fcfbe9"/>
  <path d="M10 140h282m56-2h63m-188 6h139" stroke="#649bd9" stroke-width="3"/>`,
);
const compass = svg(
  "0 0 120 120",
  `
  <circle cx="60" cy="60" r="56" fill="#f6f6db" stroke="#14345b" stroke-width="2"/>
  <g stroke="#14345b">${repeat(36, (i) => `<path d="M60 6v${i % 3 ? 5 : 10}" stroke-width="${i % 3 ? 1.2 : 2.2}" transform="rotate(${i * 10} 60 60)"/>`)}</g>
  <text x="60" y="29" font-size="12" text-anchor="middle" fill="#14345b">N</text>
  <g transform="rotate(45 60 60)"><path d="M60 102 48 60l12-42 12 42Z" fill="#0e2540"/><path d="M60 18 48 60h24Z" fill="#f44e17"/></g>`,
);
const profile = svg(
  "0 0 180 58",
  repeat(
    4,
    (i) =>
      `<path d="M-8 ${15 + i * 10}Q10 ${1 + i * 10} 28 ${15 + i * 10}t36 0 36 0 36 0 36 0 36 0" fill="none" stroke="#265fbf" stroke-width="4"/>`,
  ),
);
const cards = [
  [
    "出港",
    "汐見港を離れる",
    "06:30　観測班4名を乗せ、湾の中央に向けて出港。航走中は採水器を船内に固定しています。",
    ship,
  ],
  [
    "風向・風速",
    "北東　4 m/s",
    "07:10　甲板上で10分間の平均を記録しました。赤い針は風が吹いてくる方角です。",
    compass,
  ],
  [
    "表面水温",
    "18.6 °C",
    "07:25　水面下30cmで採った水の温度です。気温は20.3 °Cでした。",
    profile,
  ],
  [
    "採水記録",
    "第3測点　採水完了",
    "07:40　湾の中央で採水しました。記録番号は B-03。採水量は500 mLです。",
    "",
  ],
];
export default {
  access:
    "幅を変えても見た目の順序とTabでたどる順序を揃えます。各記録は見出しから開き、文字拡大でも末尾まで読める高さにします。",
  fonts: ["FArchi", "FInter", "FMono"],
  lead: "gap",
  html: `<div class="deck">
   <div class="spread top"><h2>甲板日誌</h2><b>06.18 <span>／</span> OBS 04</b></div>
   <div class="spread tools"><label><input type="checkbox">長い見出しで試す</label><span class="columns"></span></div>
   <div class="overflow">
    <div class="grid" data-box>
    ${cards
      .map(
        ([name, title, body, art], i) => `<details data-box>
       <summary><span class="label">0${i + 1}　${name}</span><span class="title">${title}</span>${art}</summary>
       <p>${body}</p>
     </details>`,
      )
      .join("")}
    </div>
   </div>
   <small>各記録を押して開く　／　架空の観測航海</small>
  </div>`,
  css: `
    .deck {
      --sheet: #cbd4d9;
      --fg: #132a44;
      --pad: clamp(14px, 3.9cqi, 36px);
      background: var(--sheet);
      color: var(--fg);
      padding: var(--pad);
    }
    [data-theme="dark"] .deck {
      --sheet: #19222e;
      --fg: #edf5fa;
    }
    .top {
      font-weight: 620;
      line-height: 1.1;
      gap: 6px;
    }
    h2 {
      font-size: clamp(1.38rem, 4.2cqi, 2.25rem);
      letter-spacing: 0.05em;
    }
    .top b {
      font: 450 clamp(0.77rem, 2.4cqi, 1.15rem) var(--mono);
    }
    .tools {
      margin: 8px 0 12px;
      font-size: 0.92rem;
    }
    label {
      display: flex;
      align-items: center;
      min-height: 44px;
      gap: 9px;
      font-weight: 600;
    }
    .overflow {
      overflow: auto;
      padding: 6px;
      margin: -6px;
      overscroll-behavior-x: contain;
    }
    .grid {
      display: grid;
      gap: var(--gap);
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    details {
      background: #f4f6f4;
      color: #132942;
      min-width: 0;
      border-radius: var(--radius);
      overflow: hidden;
    }
    summary {
      position: relative;
      display: grid;
      list-style: none;
      cursor: pointer;
      padding: clamp(15px, 2.7cqi, 24px);
      gap: calc(var(--gap) * 0.73);
      height: 100%;
      align-content: space-between;
      min-height: 138px;
    }
    .work summary:focus-visible {
      outline-offset: -5px !important;
      box-shadow: inset 0 0 0 8px white !important;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    .label {
      font-size: 0.93rem;
      font-weight: 630;
      padding-right: 34px;
    }
    .title {
      display: block;
      font: 700 clamp(1.25rem, 3.7cqi, 2.25rem)/1.34 var(--sans);
      letter-spacing: -0.02em;
      overflow-wrap: anywhere;
    }
    summary svg {
      margin-inline: auto;
    }
    summary:after {
      content: "+";
      position: absolute;
      top: 12px;
      right: 13px;
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      border: 1px solid;
      border-radius: 50%;
      font:
        530 1.2rem FInter,
        sans-serif;
    }
    details[open] summary {
      height: auto;
    }
    details[open] summary:after {
      content: "−";
    }
    details p {
      padding: 14px 18px 20px;
      line-height: 1.7;
      font-size: 0.95rem;
    }
    details:first-child,
    details:last-child {
      grid-column: span 2;
    }
    details:first-child {
      background: #95d0ff;
    }
    details:first-child summary {
      padding: 0;
      gap: 0;
    }
    details:first-child .label {
      padding: 17px 46px 0 18px;
    }
    details:first-child .title {
      margin: 8px 18px 0;
    }
    details:first-child svg {
      width: 100%;
      align-self: end;
    }
    details:nth-child(2) svg {
      width: clamp(92px, 18cqi, 136px);
    }
    details:nth-child(2) .title {
      font-size: clamp(1.25rem, 2.8cqi, 1.64rem);
    }
    details:nth-child(3) svg {
      width: 100%;
      height: 42px;
    }
    details:nth-child(3) {
      background: #fff2a7;
    }
    details:last-child {
      background: #18318a;
      color: #fff;
    }
    details:last-child summary {
      background: radial-gradient(circle at 90% 10%, #6b97ff 1px, transparent 1.6px) right
        bottom / 12px 12px no-repeat;
    }
    details:last-child summary:before {
      content: "";
      position: absolute;
      right: 10%;
      top: 23px;
      width: 22%;
      height: 31px;
      background: radial-gradient(circle, #91caf2 1.4px, transparent 1.8px) 0 0/9px 9px;
    }
    small {
      display: block;
      margin-top: var(--gap);
      font-size: 0.84rem;
    }
    @container (max-width:680px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      details:first-child svg {
        max-height: 155px;
      }
      details:last-child summary:before {
        display: none;
      }
    }
    @container (max-width:480px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
      .grid details {
        grid-column: auto;
      }
      summary {
        min-height: 112px;
      }
      details:nth-child(2) summary {
        grid-template-columns: 1fr auto;
        align-items: center;
      }
      details:nth-child(2) .label {
        grid-column: 1/-1;
      }
      details:nth-child(2) svg {
        width: 75px;
      }
      details:nth-child(3) svg {
        width: 120px;
        height: 27px;
        margin-left: 0;
      }
      details:first-child svg {
        max-height: none;
      }
      .tools {
        font-size: 0.86rem;
        margin-bottom: 5px;
      }
    }
    [data-bad] .grid {
      grid-template-columns: repeat(3, 213px);
      grid-auto-rows: 165px;
    }
    [data-bad] .grid details:is(:first-child, :last-child) {
      grid-column: span 2;
    }
    [data-bad] details[open] {
      overflow: auto;
    }
  `,
  setup: function deck(api) {
    const { $, all, on, resize, state } = api;
    const grid = $(".grid"),
      long = $("input"),
      text = $("details:last-child .title");
    const initial = text.textContent;
    const columns = () =>
      getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    function sync() {
      text.textContent = long.checked
        ? "第3測点　波の静まった湾の中央で、朝の表層水と水温を記録　MorningSurveyStationThreeSurfaceWaterSample　採水完了"
        : initial;
      const count = columns();
      $(".columns").textContent = count + " 列";
      state(
        long.checked
          ? "long-copy"
          : count === 3
            ? "desktop"
            : count === 2
              ? "tablet"
              : "mobile",
      );
    }
    on(long, "change", sync);
    resize(api.stage, sync);
    return {
      update: sync,
      pick(id) {
        long.checked = id === "long-copy";
        if (!long.checked)
          api.conditions({
            width: { desktop: 840, tablet: 600, mobile: 360 }[id],
          });
        sync();
        if (long.checked) text.scrollIntoView({ block: "nearest" });
      },
      measure: () => ({
        列数: columns(),
        間隔: getComputedStyle(grid).columnGap,
        最大高: Math.max(...all("details").map((n) => n.offsetHeight)) + " px",
        開いた記録: all("details[open]").length + " / 4",
      }),
    };
  },
};
