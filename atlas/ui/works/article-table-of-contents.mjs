import { beacon, icon } from "../art.mjs";

const chapters = [
  [
    "桟橋",
    "島に渡る",
    "Across the sound",
    "朝一番の船が桟橋に着く。船尾を離れると、エンジンの低い音が急に遠くなる。灯台へ向かう道は二つある。今日は遠回りをして、古い石段を上ってみよう。",
    "The white tower is visible from the boat, but it disappears the moment you step onto the pier. Follow the blue line past the sheds.",
    "防波堤の角で振り返ると、赤い屋根がようやく頭を出す。潮が満ちたばかりの朝は、敷石の間まで空が青い。",
  ],
  [
    "坂道",
    "潮風の坂",
    "A climb through the pines",
    "松の木の下をくぐるたび、枝のすき間から海がのぞく。道の右に続く低い塀には、灯台を建てたときの石が使われているという。",
    "Halfway up the hill, stop at the bend. The white line left by the ferry is almost gone. You can still hear the gulls near the market.",
    "坂の上には小さな門が一つ。扉の横に開館時刻が手で書いてあった。まだ五分ばかりある。",
  ],
  [
    "灯室",
    "光を運ぶ",
    "Inside the lantern",
    "らせん階段の最上段から、大きなレンズの輪が見えた。丸く見えたガラスは、近づけば細い段の集まりだ。一段ずつ違う角度で、窓の光が緑や橙に分かれる。",
    "Look down through the gallery rail. From here the two paths meet, and the little red shed marks the way back to the boat.",
    "遠く海の上からは光の点に見えた場所に、いま立っている。下りは岬の西を回って、船が戻る前に桟橋へ。",
  ],
];
export default {
  access:
    "現在地の印と aria-current を連動させます。目次のリンクから見出しへ移り、本文だけをスクロールしても読んでいる場所を追えるか確認してください。",
  fonts: ["FInter", "FMono", "FBodoni"],
  lead: "spacing",
  html: `<div class="book">
    <div class="cover"><span>島を歩く</span><span lang="en">ISLAND WALKS　/　02</span></div>
    <div class="spread-page">
      <nav aria-label="記事の目次" data-box>
        <h2>灯台を歩く</h2>
        <div class="toc">${chapters.map(([title], i) => `<a href="#leg-${i}" ${i === 0 ? 'aria-current="location"' : ""}><b>0${i + 1}</b>${title}</a>`).join("")}</div>
        <p>${icon("M12 4v16m-6-6 6 6 6-6", 17)}本文をスクロール</p>
      </nav>
      <div class="reader" role="region" tabindex="0" aria-label="灯台を歩く　本文" data-box>
        <div class="illustration">${beacon()}</div>
        ${chapters
          .map(
            ([, title, en, p, q, r], i) => `<section>
          <h3 tabindex="-1" id="leg-${i}"><span>0${i + 1}</span>${title}</h3>
          <h4 lang="en">${en}</h4>
          <p>${p}</p><p lang="en">${q}</p><p>${r}</p>
        </section>`,
          )
          .join("")}
        <button class="top">冒頭に戻る ↑</button>
      </div>
    </div>
  </div>`,
  css: `
    .book {
      --paper: #fcf4e1;
      --text: #243932;
      --red: #ac3918;
      --line: #b9b49c;
      --tint: #f1e6c9;
      --in: clamp(15px, 4cqi, 33px);
      background: var(--paper);
      color: var(--text);
      padding: 0 var(--in) var(--in);
    }
    [data-theme="dark"] .book {
      --paper: #1d2b26;
      --text: #fff6db;
      --red: #ffb591;
      --line: #657268;
      --tint: #33433f;
    }
    .cover {
      display: flex;
      gap: 6px 14px;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      border-bottom: 2px solid;
      padding: 15px 0 12px;
      margin-bottom: var(--spacing);
    }
    .cover span:first-child {
      font-size: 0.98rem;
      letter-spacing: 0.12em;
      font-weight: 700;
    }
    .cover span:last-child {
      font: 400 clamp(0.71rem, 2.1cqi, 0.91rem) var(--mono);
    }
    .spread-page {
      display: grid;
      grid-template-columns: minmax(150px, 26%) minmax(0, 1fr);
      gap: calc(var(--spacing) * 1.4);
    }
    nav {
      align-self: start;
    }
    h2 {
      font: 700 clamp(1.34rem, 3.35cqi, 1.85rem)/1.45 var(--book);
      letter-spacing: 0.05em;
      margin: 5px 0 calc(var(--spacing) * 1.25);
    }
    .toc {
      display: grid;
      gap: calc(var(--spacing) * 0.5);
    }
    .toc a {
      display: flex;
      align-items: center;
      justify-content: start;
      min-height: 46px;
      gap: 10px;
      padding: 5px 14px;
      font-weight: 680;
      text-decoration: none;
      border-radius: 0 var(--radius) var(--radius) 0;
      border-left: 4px solid transparent;
    }
    .toc b {
      font: 400 0.85rem var(--mono);
    }
    .toc [aria-current] {
      background: var(--tint);
      border-left-color: var(--red);
      color: var(--red);
    }
    .toc a:hover {
      text-decoration: underline;
    }
    nav p {
      display: flex;
      gap: 6px;
      align-items: center;
      font-size: 0.79rem;
      letter-spacing: 0.02em;
      margin-top: 25px;
    }
    .reader {
      height: clamp(345px, 59cqi, 525px);
      overflow-y: auto;
      scrollbar-color: var(--red) var(--tint);
      padding: 5px 12px 5px 4px;
      font: 400 1.025rem/1.95 var(--book);
      overflow-anchor: none;
    }
    .reader p + p {
      margin-top: var(--spacing);
    }
    .reader p[lang] {
      font:
        400 1rem/1.7 Georgia,
        var(--book);
    }
    .illustration {
      border-radius: var(--radius);
      overflow: hidden;
      margin-bottom: var(--spacing);
    }
    h3 {
      display: flex;
      gap: 14px;
      align-items: baseline;
      font: 700 clamp(1.35rem, 3.5cqi, 2rem)/1.5 var(--book);
    }
    h3 span {
      font:
        500 1.3em/1.2 FBodoni,
        var(--book);
      color: var(--red);
    }
    h4 {
      font:
        italic 1.12rem/1.5 Georgia,
        serif;
      margin: 6px 0 14px;
    }
    section + section {
      margin-top: calc(var(--spacing) * 2);
      padding-top: var(--spacing);
      border-top: 1px solid var(--line);
    }
    .top {
      display: block;
      color: var(--red);
      font: 650 0.92rem var(--sans);
      margin-top: var(--spacing);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    [data-bad] .toc a {
      background: none;
      color: inherit;
      border: none;
      min-height: 26px;
      padding: 0;
      font-weight: 450;
    }
    @container (max-width:560px) {
      .work:not([data-bad]) .spread-page {
        grid-template-columns: minmax(0, 1fr);
        gap: calc(var(--spacing) * 0.65);
      }
      .work:not([data-bad]) .toc {
        grid-template-columns: repeat(3, 1fr);
        gap: 3px;
      }
      .toc a {
        padding: 3px;
        gap: 6px;
        font-size: 0.9rem;
        justify-content: center;
      }
      .toc b {
        font-size: 0.75rem;
      }
      .cover {
        padding: 12px 0 8px;
        margin-bottom: 10px;
      }
      .cover span:first-child {
        font-size: 0.91rem;
      }
      .reader {
        height: 346px;
        font-size: 1rem;
        padding-right: 5px;
      }
      h2 {
        margin: 0 0 9px;
      }
      nav p {
        display: none;
      }
      [data-bad] .spread-page {
        grid-template-columns: 106px minmax(0, 1fr);
        gap: 12px;
      }
      [data-bad] .toc a {
        justify-content: start;
      }
    }
    @container (max-width:325px) {
      .toc a {
        gap: 3px;
      }
      .toc b {
        font-size: 0.71rem;
      }
    }
  `,
  setup: function contents(api) {
    const { $, all, on, resize, state } = api;
    const reader = $(".reader"),
      rail = $(".toc"),
      links = all(".toc a"),
      headings = all(".reader h3");
    let current = 0,
      previousWidth = api.stage.clientWidth;
    const stacked = () => reader.offsetTop > rail.offsetTop;
    function mark() {
      const y = reader.getBoundingClientRect().top;
      let index = 0;
      headings.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= y + 26) index = i;
      });
      if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2)
        index = links.length - 1;
      current = index;
      links.forEach((a, i) => {
        if (i === index && !api.bad) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      state(
        links.includes(api.root.activeElement)
          ? "focus"
          : reader.scrollTop > 1
            ? "active"
            : stacked()
              ? "compact"
              : "default",
      );
    }
    function go(i, focus = false) {
      const h = headings[i];
      reader.scrollTop =
        i === 0
          ? 0
          : reader.scrollTop +
            h.getBoundingClientRect().top -
            reader.getBoundingClientRect().top -
            9;
      if (focus) h.focus({ preventScroll: true });
      mark();
    }
    for (const [i, link] of links.entries()) {
      on(link, "click", (e) => {
        e.preventDefault();
        go(i, true);
      });
      on(link, "focus", mark);
      on(link, "blur", mark);
    }
    on(".top", "click", () => go(0, true));
    on(reader, "scroll", mark, { passive: true });
    resize(reader, () => {
      if (previousWidth !== api.stage.clientWidth && current) go(current);
      previousWidth = api.stage.clientWidth;
      mark();
    });
    return {
      update() {
        if (current) go(current);
        else mark();
      },
      pick(id) {
        if (id === "compact" || id === "default")
          api.layout(id === "compact", 560);
        go(id === "active" ? 1 : 0);
        if (id === "focus") links[0].focus();
      },
      measure: () => ({
        現在地: links[current].textContent,
        見出しの位置:
          Math.round(
            headings[current].getBoundingClientRect().top -
              reader.getBoundingClientRect().top,
          ) + " px",
        目次: stacked() ? "上" : "左",
        リンクの高さ: links[current].offsetHeight + " px",
      }),
    };
  },
};
