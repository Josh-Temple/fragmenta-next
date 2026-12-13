import { repeat, svg } from "../art.mjs";
const bike = svg(
  "0 0 272 161",
  `
  <g fill="none" stroke="#142337">
   ${repeat(
     2,
     (i) => `<g transform="translate(${i ? 216 : 58} 104)">
      <g stroke="#48654b" stroke-width="1.5">${repeat(9, (j) => `<path d="M0 -43V43" transform="rotate(${j * 20})"/>`)}</g>
      <circle r="46" stroke-width="10"/><circle r="40" stroke="#fff6cd" stroke-width="3"/>
      <circle r="4" fill="#142337"/>
   </g>`,
   )}
   <g stroke-linejoin="round" stroke-linecap="round">
    <path d="m58 104 64 7L107 46h67l-52 65M58 104l49-58" stroke-width="9" stroke="#07614a"/>
    <path d="M99 18l23 93M216 104 168 18h26q15 0 13 11t-14 9" stroke-width="7"/>
    <path d="M80 16h39" stroke-width="13"/>
    <path d="M58 108l65 12M58 100h64" stroke-width="2"/>
    <circle cx="122" cy="111" r="12" fill="#fff6cd" stroke-width="5"/>
    <path d="m122 111 13 13h12M26 47h58" stroke-width="6"/>
   </g>
   <rect x="27" y="13" width="54" height="31" rx="5" fill="#ed4928" stroke-width="3"/>
   <path d="M38 14v29M69 14v29" stroke-width="4"/>
  </g>`,
);
const faqs = [
  [
    "予約は必要ですか？",
    "自転車は各便6台まで、乗り場で先着順に受け付けます。予約は不要です。満車の場合は次の便をご案内します。",
  ],
  [
    "運賃はいくらですか？",
    "大人の片道運賃1,280円に、自転車1台につき300円を加えます。大人1人と自転車1台で合計1,580円（税込）です。",
  ],
  [
    "折りたたみ式なら袋に入れますか？",
    "専用の袋に完全に収めた自転車は、手荷物として無料で持ち込めます。車輪やハンドルが袋から出る場合は自転車としてお預かりします。",
  ],
  [
    "港ではどこに並びますか？",
    "汐見港ではB乗り場の緑の線へ。係員の案内まで、自転車から降りてお待ちください。",
  ],
];
export default {
  access:
    "質問を summary に、回答を同じ details に入れます。Enter と Space の標準操作を保ち、スクリプトを止めた状態でも回答を開けるか確認します。",
  fonts: ["FArchi", "FInter"],
  lead: "radius",
  html: `<div class="service">
    <div class="sign"><div><div class="en" lang="en">BIKE &amp; BOAT</div><h2>自転車と渡船</h2><span>汐見港 → 灯島</span></div>${bike}</div>
    <div class="qa">
      ${faqs.map(([q, a], i) => `<details ${!i ? "open" : ""}><summary><span aria-hidden="true">Q${i + 1}</span><b>${q}</b><i aria-hidden="true"></i></summary><p>${a}</p></details>`).join("")}
    </div>
    <p class="foot">架空の渡船案内です</p>
  </div>`,
  css: `
    .service {
      --deck: #f3f5e3;
      --forest: #0d483b;
      --mark: #066146;
      --line: #98b6a5;
      --right: #fff;
      --pad: clamp(13px, 4cqi, 40px);
      background: var(--deck);
      color: var(--forest);
    }
    [data-theme="dark"] .service {
      --deck: #112923;
      --forest: #f3ffed;
      --mark: #a2e7b9;
      --line: #627d75;
      --right: #1b342d;
    }
    .sign {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 5px;
      padding: clamp(16px, 3.9cqi, 32px) var(--pad);
      background: #d9f56c;
      color: #142e23;
      border-bottom: 3px solid #163c2b;
    }
    .sign > div {
      min-width: 50%;
    }
    .en {
      font:
        770 clamp(0.8rem, 2.5cqi, 1.18rem)/1.3 FArchi,
        var(--sans);
      letter-spacing: 0.09em;
    }
    h2 {
      font-size: clamp(1.27rem, 5.6cqi, 2.7rem);
      font-weight: 860;
      margin: 0.16em 0 0.19em;
      line-height: 1.48;
    }
    .sign span {
      font-size: clamp(0.84rem, 2cqi, 1rem);
      font-weight: 650;
    }
    .sign svg {
      width: 43%;
      max-width: 237px;
    }
    .qa {
      padding: calc(1.24 * var(--spacing)) var(--pad) 0;
    }
    details {
      border-radius: var(--radius);
      border: 1px solid var(--line);
      background: var(--right);
    }
    details + details {
      margin-top: calc(var(--spacing) * 0.6);
    }
    details[open] {
      border-color: var(--mark);
    }
    summary {
      min-height: 54px;
      display: grid;
      grid-template-columns: 2.3em 1fr 1.4em;
      gap: clamp(6px, 1.8cqi, 20px);
      align-items: center;
      list-style: none;
      padding: calc(var(--spacing) * 0.62) clamp(12px, 2.8cqi, 24px);
      line-height: 1.55;
      border-radius: inherit;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary > span {
      font:
        740 1.16em FArchi,
        var(--sans);
      color: var(--mark);
    }
    summary b {
      font-size: clamp(0.965rem, 2.8cqi, 1.13rem);
    }
    summary i {
      display: grid;
      place-items: center;
    }
    summary i:before,
    summary i:after {
      content: "";
      grid-area: 1/1;
      width: 1.1em;
      height: 3px;
      background: currentColor;
    }
    summary i:after {
      transform: rotate(90deg);
    }
    details[open] i:after {
      display: none;
    }
    details p {
      padding: 4px clamp(12px, 2.8cqi, 24px) var(--spacing);
      padding-left: calc(2.3rem + clamp(6px, 1.8cqi, 20px) + clamp(12px, 2.8cqi, 24px));
      line-height: 1.85;
    }
    .foot {
      font-size: 0.8rem;
      padding: 14px var(--pad);
    }
    [data-bad] .qa {
      padding-block: var(--spacing);
    }
    [data-bad] details {
      border: none;
      background: none;
      border-bottom: 1px solid var(--line);
      border-radius: 0;
    }
    [data-bad] summary {
      min-height: 30px;
      padding: 4px 0;
      grid-template-columns: 2.3em 1fr;
    }
    [data-bad] summary b {
      font-weight: 500;
    }
    [data-bad] summary i {
      display: none;
    }
    @media (hover: hover) {
      summary:hover b {
        text-decoration: underline;
        text-underline-offset: 5px;
      }
    }
    @container (max-width:510px) {
      summary {
        grid-template-columns: 2em 1fr 1.15em;
      }
      details p {
        padding: 0 14px var(--spacing);
        font-size: 0.95rem;
      }
    }
    @media (forced-colors: active) {
      summary i:before,
      summary i:after {
        background: ButtonText;
      }
    }
  `,
  setup: function answers(api) {
    const { $, all, on, state } = api;
    const rows = all("details"),
      count = () => rows.filter((row) => row.open).length;
    function sync() {
      const n = count();
      state(n > 1 ? "all-open" : n ? "default" : "collapsed");
    }
    rows.forEach((row) => {
      const key = row.querySelector("summary");
      on(key, "focus", () => state("focus"));
      on(key, "blur", sync);
      on(row, "toggle", sync);
    });
    return {
      pick(id) {
        if (id === "focus") {
          $("summary").focus();
          return;
        }
        rows.forEach(
          (row, i) =>
            (row.open = id === "all-open" || (id === "default" && !i)),
        );
        sync();
      },
      measure: () => ({
        開いた回答: count() + " / " + rows.length,
        操作行の高さ:
          all("summary")
            .map((el) => el.offsetHeight)
            .join("・") + " px",
        開閉: "ブラウザ標準",
      }),
    };
  },
};
