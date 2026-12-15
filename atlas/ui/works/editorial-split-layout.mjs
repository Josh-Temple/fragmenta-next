import { svg, repeat } from "../art.mjs";

const point = (i) => [
  114 + 123 * i,
  Math.round(158 - 25 * i + 34 * Math.sin((i * Math.PI) / 2)),
];
// Diagram of the five positions given in the field notes. Other lines
// follow the same curve, and serve only to bring out its shape in print.
const track = (row) =>
  repeat(row === 0 ? 21 : 41, (i) => {
    const t = i / 5 - (row === 0 ? 0 : 2);
    const [x, y] = point(t);
    return (
      (i ? "L" : "M") +
      x +
      " " +
      (y + row * (7 + 1.8 * Math.cos(t * 1.65 + row * 0.062)))
    );
  });
const map = svg(
  "0 0 720 233",
  `
  <rect width="720" height="233" fill="#114c46"/>
  <g fill="none" stroke="#86dad3" stroke-width=".9">${repeat(61, (i) => (i === 30 ? "" : `<path d="${track(i - 30)}" opacity="${(0.35 + 0.26 * Math.sin(i * 0.35)).toFixed(2)}"/>`))}</g>
  <path d="${track(0)}" fill="none" stroke="#fe9968" stroke-width="4"/>
  ${repeat(5, (i) => `<circle cx="${point(i)[0]}" cy="${point(i)[1]}" r="${i % 4 ? 5.5 : 9}" fill="#ffddad" stroke="#0e4038" stroke-width="2"/>`)}
  <g fill="#fff9e7" font-size="26" font-weight="600" font-family="FMono,monospace" stroke="#114c46" stroke-width="7" paint-order="stroke">
   <text x="75" y="133">06:00</text><text x="559" y="102">07:00</text>
  </g>
  <g fill="#fff9e7">
   <path d="M67 31 59 66 67 60 75 66Z"/>
   <path d="M67 33V71" stroke="#fff9e7" stroke-width="1.5"/>
   <text x="59" y="25" font-size="21" font-family="FMono,monospace">N</text>
  </g>
`,
);
export default {
  access:
    "補足、本文の順をHTMLに書き、狭い幅では上から同じ順で読めるようにします。長い資料名と文字拡大でも読み順が変わらないか確認してください。",
  fonts: ["FBodoni", "FInter", "FMono"],
  lead: "rail",
  html: `<div class="journal">
     <header class="spread"><b lang="en">Drift</b><span>沿岸観測誌　／　12</span></header>
     <figure>
       ${map}
       <figcaption>図 1　漂流ブイの位置を15分ごとに結んだ模式図</figcaption>
     </figure>
     <article class="spreadsheet">
       <div class="rail" data-box>
         <div><p class="kicker">FIELD NOTE</p><time datetime="2026-06-18">2026.06.18</time></div>
         <p class="citation">汐見海洋室<br>観測手帳 第3巻</p>
       </div>
       <div class="body" data-box>
         <h2>岬をまわる潮</h2>
         <p>午前六時、岬の西で小さなブイを放した。最初の十五分は少し南に流れ、岬の先で北へ向きを変えた。</p>
         <p>一時間後、ブイは出発点の北東にいた。始点と終点だけでは、途中の小さな蛇行を見落とす。</p>
         <details><summary>記録の読み方</summary><p>点は観測位置、橙の線はその間を補った経路です。細い線は経路に沿った装飾です。一つのブイの移動から、海域全体の流れは決められません。</p></details>
       </div>
     </article>
     <footer class="spread"><span>架空の観測記録</span><span class="columns"></span></footer>
   </div>
   <div class="strip"><label><input type="checkbox">資料名と見出しを長くする</label></div>`,
  css: `
    .journal {
      --ink: #153b36;
      --sea: #126155;
      --coast: #964025;
      background: #f6f2e2;
      color: var(--ink);
      padding: clamp(17px, 4.35cqi, 36px);
    }
    [data-theme="dark"] .journal {
      --ink: #f6f4e9;
      --sea: #91f0cd;
      --coast: #ffb694;
      background: #162d2a;
    }
    header {
      padding-bottom: 12px;
    }
    header b {
      font:
        560 clamp(2.42rem, 9cqi, 5rem)/1 FBodoni,
        var(--book);
      letter-spacing: -0.06em;
    }
    header span {
      font-size: clamp(0.85rem, 2.32cqi, 1.15rem);
      letter-spacing: 0.09em;
    }
    figure svg {
      width: 100%;
    }
    figcaption {
      font-size: clamp(0.825rem, 1.98cqi, 1rem);
      color: var(--sea);
      margin-top: 7px;
    }
    .spreadsheet {
      display: grid;
      grid-template-columns: var(--rail) minmax(0, 1fr);
      gap: var(--gap);
      margin-block: clamp(22px, 4cqi, 40px);
    }
    .rail {
      border-right: var(--rule) solid var(--sea);
      padding-right: var(--gap);
      display: flex;
      flex-direction: column;
      gap: 0.95em;
      flex-wrap: wrap;
    }
    .kicker {
      font: 400 0.91rem/1.55 var(--mono);
      color: var(--coast);
      letter-spacing: 0.08em;
    }
    time {
      font: 400 clamp(0.97rem, 2.7cqi, 1.32rem)/1.35 var(--mono);
    }
    .citation {
      font-size: 0.94rem;
      min-width: 0;
      line-height: 1.8;
    }
    .body {
      min-width: 0;
    }
    h2 {
      font: 700 clamp(1.56rem, 5.55cqi, 2.8rem)/1.3 var(--book);
      letter-spacing: 0.045em;
      text-wrap: balance;
    }
    .body p {
      font: 400 clamp(1rem, 2.35cqi, 1.25rem)/1.95 var(--book);
      letter-spacing: 0.025em;
      margin-block: 0.85em;
    }
    summary {
      font-size: 0.98rem;
      font-weight: 640;
      line-height: 44px;
      color: var(--sea);
      text-underline-offset: 0.28em;
    }
    summary:hover {
      text-decoration: underline;
    }
    footer {
      color: var(--sea);
      font-size: 0.875rem;
      border-top: 1px solid;
      padding-top: 10px;
    }
    @container (max-width:640px) {
      .work:not([data-bad]) .spreadsheet {
        grid-template-columns: minmax(0, 1fr);
      }
      .work:not([data-bad]) .rail {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        border-right: none;
        border-bottom: var(--rule) solid var(--sea);
        padding-right: 0;
        padding-bottom: var(--gap);
        gap: 8px 10px;
      }
      .kicker {
        font-size: 0.84rem;
      }
      .citation {
        font-size: 0.87rem;
      }
    }
    [data-bad] .spreadsheet {
      grid-template-columns: minmax(0, 1fr) var(--rail);
    }
    [data-bad] .rail {
      order: 1;
      border-right: 0;
      padding-right: 0;
      border-left: var(--rule) solid var(--sea);
      padding-left: var(--gap);
    }
    @container (max-width:380px) {
      .spreadsheet {
        margin-block: 18px;
      }
      header span {
        letter-spacing: 0;
      }
    }
  `,
  setup: function current(api) {
    const { $, on, state, resize } = api;
    const check = $("input"),
      title = $("h2"),
      citation = $(".citation");
    const heading = title.textContent,
      source = citation.innerHTML;
    const stacking = () =>
      getComputedStyle($(".spreadsheet")).gridTemplateColumns.split(" ")
        .length === 1;
    function sync() {
      if (title.textContent === heading && check.checked) {
        citation.textContent =
          "汐見海洋室・沿岸漂流観測手帳 第3巻 増補資料「岬西側の折り返しと表層漂流ブイの位置記録」　資料ID　https://example.invalid/coast/DrifterPositionObservationsJune18Sheet3";
        title.textContent = "岬をまわる潮の一時間、漂流ブイの軌跡を読む";
      } else if (!check.checked && title.textContent !== heading) {
        citation.innerHTML = source;
        title.textContent = heading;
      }
      const stack = stacking();
      $(".columns").textContent = stack
        ? "1段　補足から本文へ"
        : api.bad
          ? "2段　表示と文書の順が逆"
          : "2段　補足から本文へ";
      state(check.checked ? "long-text" : stack ? "stacked" : "desktop");
    }
    on(check, "change", sync);
    resize(api.stage, sync);
    return {
      update: sync,
      pick(id) {
        check.checked = id === "long-text";
        if (!check.checked) api.layout(id === "stacked", 640);
        sync();
      },
      measure: () => ({
        段数: stacking() ? 1 : 2,
        補足の幅: $(".rail").clientWidth + " px",
        本文の幅: $(".body").clientWidth + " px",
        文書順: "補足 → 本文",
        紙面の順: api.bad ? "本文 → 補足" : "補足 → 本文",
      }),
    };
  },
};
