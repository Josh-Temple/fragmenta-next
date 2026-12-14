import { repeat, svg } from "../art.mjs";
const types = svg(
  "0 0 174 123",
  `
  <g transform="rotate(-7 56 65)">
    <path d="M4 18h98v97H4z" fill="#ac311b"/>
    <path d="M10 10h98v97H10z" fill="#f04726"/>
    ${repeat(5, (i) => `<circle cx="${18 + i * 20}" cy="18" r="1.5" fill="#1d1b33"/>`)}
    <text x="58" y="87" text-anchor="middle" font-family="serif" font-weight="800" font-size="69" fill="#fffbe3">あ</text>
  </g><g transform="rotate(9 125 63)">
    <path d="M79 29h86v87H79z" fill="#0b1339"/>
    <path d="M82 22h86v87H82z" fill="#253797"/>
    <text x="125" y="92" text-anchor="middle" font-family="FBodoni,Georgia,serif" font-size="85" fill="#fcdf61">A</text>
  </g>`,
);
export default {
  access:
    "本文をキーボードでスクロールできます。引用に blockquote を使い、文字を大きくしても長い欧文で横にあふれないか確認してください。",
  fonts: ["FInter", "FBodoni", "FMono"],
  lead: "spacing",
  html: `<div class="press">
    <div class="page" role="region" aria-label="組版を比べる記事" tabindex="0">
      <div class="running"><b>余 白</b><span>海辺の活版所　／　対話 03</span></div>
      <div class="head">
        <h2>文字を置く。<br>空きを組む。</h2>${types}
      </div>
      <div class="story" data-box>
        <p>朝の工房で、植字工が活字を一つつまんだ。手の中に収まったのは、字のない金属の棒だった。紙には写らない空白を、ここでは文字と同じように手で組む。</p>
        <blockquote>
          <p>行を読み終えた目が、次の行を探す。その一瞬を短くしたいんです。</p>
          <cite>『海辺の活版所』聞き書きより（架空）</cite>
        </blockquote>
        <p lang="en">The space between two lines is made of metal, too. Lift a line from the press and the pieces can fall away. On a page the same space becomes a path from one thought to the next.</p>
        <p>行間に入れる薄い板は、英語で <span lang="en">leading</span> と呼ばれる。工房の窓に近い作業台で、同じ原稿が三通りの幅に組まれていた。細い段では改行のたびに目を戻す。幅を広げると、遠い行頭へ戻るうちに次の一行を飛ばしてしまった。</p>
        <p>原稿を窓にかざすと、活字の押した跡だけ光の濃さが変わった。「ここを少し空けよう」。紙の上に引かれた鉛筆の線は、次の試し刷りでそっくり余白になる。</p>
        <p class="colophon">聞き手・編集部　／　汐見の工房にて</p>
      </div>
    </div>
    <div class="choices" role="group" aria-label="組版の変更">
      <button data-mode="default" aria-pressed="true">標準</button>
      <button data-mode="quote" aria-pressed="false">引用を強調</button>
      <button data-mode="large-text" aria-pressed="false">大きく</button>
      <button data-mode="focus-reading" aria-pressed="false">集中</button>
    </div>
  </div>`,
  css: `
    .press {
      --sheet: #f5f3ed;
      --blue: #253897;
      --coal: #181923;
      --orange: #b12b0b;
      --pulp: #e9e8f4;
      background: var(--sheet);
      color: var(--coal);
    }
    [data-theme="dark"] .press {
      --sheet: #20232b;
      --coal: #f5f3ed;
      --blue: #b5c1ff;
      --orange: #ffa573;
      --pulp: #32364f;
    }
    .page {
      height: clamp(421px, 69cqi, 565px);
      max-height: max(216px, 100svh - 108px);
      overflow: auto;
      scrollbar-color: var(--blue) var(--sheet);
      padding: clamp(16px, 4.5cqi, 42px);
      overflow-anchor: none;
    }
    .work .page:focus-visible {
      outline-offset: -4px !important;
    }
    .running,
    .head,
    .choices {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .running {
      border-bottom: 2px solid var(--blue);
      padding-bottom: 10px;
      color: var(--blue);
      font-size: clamp(0.77rem, 2.25cqi, 1rem);
      letter-spacing: 0.07em;
      flex-wrap: wrap;
    }
    .running b {
      font: 750 1.25rem var(--book);
    }
    .head {
      margin: calc(1.38 * var(--spacing)) 0;
    }
    h2 {
      font: 720 clamp(1.45rem, 6.1cqi, 3.45rem)/1.29 var(--book);
      letter-spacing: 0.035em;
      flex: 1;
    }
    .head svg {
      width: 34%;
      max-width: 205px;
    }
    .story {
      font: 400 1.1rem/1.8 var(--book);
      max-width: 62ch;
      margin-inline: auto;
      line-break: strict;
      letter-spacing: 0.012em;
    }
    .story p {
      text-wrap: pretty;
    }
    .story p + p {
      margin-top: var(--spacing);
    }
    .story p[lang] {
      font-family: Georgia, var(--book);
      hyphens: auto;
    }
    blockquote {
      padding: calc(var(--spacing) * 0.72) var(--spacing);
      margin: var(--spacing) 0;
      color: var(--blue);
      border-left: 4px solid;
      border-radius: 0 var(--radius) var(--radius) 0;
      background: var(--pulp);
      font-weight: 640;
    }
    cite {
      display: block;
      font: 480 0.86rem/1.6 var(--sans);
      margin-top: 7px;
    }
    .colophon {
      font: 550 0.85rem/1.6 var(--sans);
      color: var(--orange);
    }
    .choices {
      padding: 8px clamp(7px, 4.5cqi, 42px);
      border-top: 1px solid var(--blue);
      gap: 5px;
      justify-content: flex-start;
      flex-wrap: wrap;
    }
    .choices button {
      padding: 0 1em;
      border-radius: var(--radius);
      font-size: 0.94rem;
      font-weight: 610;
      color: var(--blue);
    }
    .choices button[aria-pressed="true"] {
      background: var(--blue);
      color: var(--sheet);
    }
    .choices button:hover {
      text-decoration: underline;
      text-underline-offset: 5px;
    }
    .press[data-mode="quote"] blockquote {
      background: var(--blue);
      color: var(--sheet);
      font-size: 1.24em;
      border-color: var(--orange);
    }
    [data-mode="large-text"] .story {
      font-size: 1.45rem;
    }
    [data-mode="focus-reading"] :is(.running, .head svg, .colophon) {
      display: none;
    }
    [data-mode="focus-reading"] h2 {
      font-size: 1.55rem;
    }
    [data-mode="focus-reading"] br {
      display: none;
    }
    [data-mode="focus-reading"] .head {
      margin-top: 0;
      max-width: 68ch;
      margin-inline: auto;
    }
    [data-bad] .story {
      max-width: none;
      line-height: 1.18;
      letter-spacing: 0;
    }
    [data-bad] .story p + p {
      margin-top: 5px;
    }
    [data-bad] .press blockquote {
      padding: 0;
      margin: 5px 0;
      background: none;
      color: inherit;
      border: 0;
      font: inherit;
    }
    [data-bad] cite {
      font-size: 0.84em;
      margin-top: 0;
    }
    @container (max-width:480px) {
      .choices {
        justify-content: space-evenly;
      }
      .choices button {
        font-size: 0.875rem;
        padding: 0 8px;
      }
      .story {
        font-size: 1.02rem;
      }
      .head svg {
        width: 31%;
      }
      .running {
        gap: 6px;
      }
    }
  `,
  setup: function reading(api) {
    const { $, all, on, state } = api;
    const page = $(".page"),
      story = $(".story"),
      quote = $("blockquote");
    function pick(id) {
      $(".press").dataset.mode = id;
      for (const b of all("button[data-mode]"))
        b.setAttribute("aria-pressed", String(b.dataset.mode === id));
      page.scrollTop = 0;
      if (id === "quote")
        page.scrollTop =
          quote.getBoundingClientRect().top -
          page.getBoundingClientRect().top -
          35;
      state(id);
      // Keep the passage and the mode controls together on a short screen.
      const spread = $(".press");
      if (spread.offsetHeight <= window.innerHeight)
        spread.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    for (const b of all("button[data-mode]"))
      on(b, "click", () => pick(b.dataset.mode));
    return {
      pick,
      measure() {
        const css = getComputedStyle(story);
        return {
          本文の幅: story.clientWidth + " px",
          行の高さ: parseFloat(css.lineHeight).toFixed(1) + " px",
          文字の大きさ: css.fontSize,
          幅の上限: css.maxWidth === "none" ? "なし" : "62 ch",
          引用の上余白: getComputedStyle(quote).marginTop,
        };
      },
    };
  },
};
