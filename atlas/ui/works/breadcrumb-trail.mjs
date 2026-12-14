import { plate, icon } from "../art.mjs";

export default {
  access:
    "順序のあるリストで階層を示し、現在地に aria-current を付けます。省略した親階層もボタンとキーボードでたどれるようにします。",
  fonts: ["FInter", "FMono", "FBodoni"],
  lead: "spacing",
  html: `<div class="cabinet">
    <div class="mast spread"><span>潮の標本室</span><span lang="en">Index marinus</span></div>
    <nav aria-label="標本の分類" data-box><ol><li><a href="#level-0" data-index="0">標本室</a></li><li><a href="#level-1" data-index="1">海岸の採集物</a></li><li><span aria-current="page">二枚貝</span></li></ol></nav>
    <div class="entry">
      <figure>
        <img src="${plate("shell")}" width="990" height="837" alt="赤い放射状のひだを持つ、扇形の貝殻の図">
        <figcaption>Fig. 08</figcaption>
      </figure>
      <div class="card">
        <small>海岸採集録　／　08</small><h2 tabindex="-1">二枚貝</h2>
        <p>二つの殻を合わせた貝の仲間。ひだの形を手掛かりに、図の標本を探します。</p>
        <button class="descend"><span>次の分類へ</span>${icon("M3 12h17m-7-7 7 7-7 7", 20)}</button>
      </div>
    </div>
    <div class="foot spread"><span>島の自然誌　標本案内</span><button class="deep">いちばん深い階層へ ↓</button></div>
   </div>`,
  css: `
    .cabinet {
      --bg: #efe8d4;
      --fg: #34281c;
      --rim: #97886c;
      --mark: #91351d;
      --highlight: #fdfbf0;
      color: var(--fg);
      background: var(--bg);
      padding: 0 clamp(14px, 4.8cqi, 40px);
    }
    [data-theme="dark"] .cabinet {
      --bg: #2a2923;
      --fg: #f2ebd4;
      --rim: #b4a58b;
      --mark: #ffad89;
      --highlight: #443c2d;
    }
    .mast {
      padding: clamp(15px, 3cqi, 28px) 0;
      border-bottom: 2px solid var(--fg);
      line-height: 1.2;
    }
    .mast span:first-child {
      font: 660 clamp(1.15rem, 3cqi, 1.53rem) var(--book);
      letter-spacing: 0.12em;
    }
    .mast span:last-child {
      font:
        italic 480 clamp(0.95rem, 2.9cqi, 1.5rem) FBodoni,
        var(--book);
    }
    nav {
      padding: 8px 0;
      border-bottom: 1px solid var(--rim);
      overflow: hidden;
    }
    ol {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px calc(var(--spacing) * 0.45);
      padding: 0;
      list-style: none;
      font-size: 0.94rem;
      line-height: 1.55;
    }
    li {
      display: flex;
      gap: calc(var(--spacing) * 0.45);
      align-items: center;
      min-width: 0;
    }
    li + li:before {
      content: "›";
      font: 400 1.5em Georgia;
      opacity: 0.7;
    }
    li :is(a, span, button) {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0 0.36em;
      min-width: 0;
    }
    ol a {
      color: var(--mark);
      font-weight: 570;
    }
    [aria-current] {
      font-weight: 750;
    }
    ol .ellipsis {
      min-width: 44px;
      justify-content: center;
      background: var(--highlight);
      border-radius: var(--radius);
      border: 1px solid var(--rim);
    }
    .entry {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      gap: var(--spacing);
      align-items: center;
    }
    figure {
      position: relative;
      padding: 4cqi 0;
    }
    figure img {
      width: 100%;
      height: auto;
      filter: drop-shadow(2px 9px 7px #471a0736);
    }
    figcaption {
      position: absolute;
      bottom: 8%;
      left: 0;
      font:
        italic 530 1rem FBodoni,
        serif;
    }
    .card {
      padding: var(--spacing) 0;
    }
    .card small {
      display: block;
      font-size: 0.845rem;
      letter-spacing: 0.12em;
      color: var(--mark);
      font-weight: 650;
    }
    h2 {
      font: 680 clamp(1.53rem, 4.75cqi, 2.6rem)/1.48 var(--book);
      margin: 6px 0;
    }
    .card p {
      font: 430 1rem/1.86 var(--book);
    }
    .descend {
      display: flex;
      width: 100%;
      align-items: center;
      gap: 10px;
      justify-content: space-between;
      background: var(--fg);
      color: var(--bg);
      border-radius: var(--radius);
      padding: 10px 16px;
      font-size: 0.94rem;
      font-weight: 620;
      margin-top: var(--spacing);
    }
    .foot {
      padding: 8px 0;
      font-size: 0.86rem;
      border-top: 1px solid var(--rim);
    }
    .foot button {
      color: var(--mark);
      text-decoration: underline;
      text-underline-offset: 4px;
      font-weight: 650;
    }
    [data-bad] ol {
      flex-wrap: nowrap;
      gap: 2px;
    }
    [data-bad] li {
      flex-shrink: 0;
      gap: 2px;
    }
    [data-bad] li :is(a, span) {
      min-height: 26px;
      padding: 0 2px;
      color: var(--fg);
      font-weight: 450;
      text-decoration: none;
    }
    @media (hover: hover) {
      a:hover {
        background: var(--highlight);
      }
    }
    @container (max-width:555px) {
      .entry {
        grid-template-columns: 1fr;
        gap: 2px;
      }
      figure {
        padding: var(--spacing) 0 0;
      }
      figure img {
        max-width: 235px;
        margin: auto;
      }
      .card {
        padding-top: 8px;
      }
      .card p {
        font-size: 0.94rem;
      }
      .card h2 {
        font-size: 1.44rem;
      }
      ol {
        font-size: 0.88rem;
      }
      .foot {
        font-size: 0.81rem;
      }
    }
  `,
  setup: function specimen(api) {
    const { $, all, on, resize, state } = api;
    const names = [
      ...all("ol li").map((li) => li.textContent),
      "北の砂浜で見つけた扇形の殻",
      "赤いひだの標本",
    ];
    const notes = [
      "標本室の入口です。採集した場所から、海岸に流れ着いたものをたどります。",
      "浜辺で集めた標本の分類です。今日は両側に殻のある貝を開きます。",
      $(".card p").textContent,
      "北の浜を歩き、扇を広げたような輪郭のものを集めました。赤い標本を見てみましょう。",
      "標本 08。ふくらんだ面を上に置くと、放射状のひだを成長の線が横切ります。",
    ];
    const list = $("ol");
    let index = 2,
      expanded = false,
      slim = null;
    const collapsed = () => slim && index > 2 && !expanded && !api.bad;
    function sync() {
      state(
        list.contains(api.root.activeElement)
          ? "focus"
          : collapsed()
            ? "compact"
            : index > 2
              ? "deep"
              : index === 2
                ? "default"
                : names[index],
      );
    }
    function paint() {
      slim = api.stage.clientWidth <= 500;
      const crumbs = [];
      for (let i = 0; i <= index; i++) {
        if (collapsed() && i > 0 && i < index - 1) {
          if (i === 1)
            crumbs.push(
              '<li><button class="ellipsis" aria-label="省略した分類を表示">…</button></li>',
            );
          continue;
        }
        crumbs.push(
          "<li>" +
            (i === index
              ? '<span aria-current="page">' + names[i] + "</span>"
              : '<a href="#level-' +
                i +
                '" data-index="' +
                i +
                '">' +
                names[i] +
                "</a>") +
            "</li>",
        );
      }
      list.innerHTML = crumbs.join("");
      $("h2").textContent = names[index];
      $(".card p").textContent = notes[index];
      $(".descend span").textContent =
        index === names.length - 1 ? "二枚貝に戻る" : "次の分類へ";
      $(".deep").textContent =
        index === names.length - 1 ? "3階層に戻る ↑" : "いちばん深い階層へ ↓";
      sync();
    }
    function go(i, focus = true) {
      index = i;
      expanded = false;
      paint();
      if (focus) {
        const title = $("h2");
        title.focus({ preventScroll: true });
        const nav = $("nav");
        if (
          nav.getBoundingClientRect().top < 0 &&
          title.getBoundingClientRect().bottom -
            nav.getBoundingClientRect().top <
            innerHeight
        )
          nav.scrollIntoView({ block: "nearest" });
        else if (title.getBoundingClientRect().bottom > innerHeight)
          title.scrollIntoView({ block: "nearest" });
      }
    }
    on(list, "click", (e) => {
      const link = e.target.closest("a");
      if (link) {
        e.preventDefault();
        go(+link.dataset.index);
      }
      if (e.target.closest(".ellipsis")) {
        expanded = true;
        paint();
        all("ol a")[1].focus({ preventScroll: true });
      }
    });
    on(list, "focusin", sync);
    on(list, "focusout", sync);
    on(".descend", "click", () => go(index === 4 ? 2 : index + 1));
    on(".deep", "click", () => go(index === 4 ? 2 : 4));
    resize(api.stage, () => {
      const narrow = api.stage.clientWidth <= 500;
      if (slim !== narrow) paint();
    });
    return {
      update(key) {
        if (key === "environment" || key === "start") paint();
      },
      pick(id) {
        if (id !== "focus") api.layout(id === "compact", 500);
        go(id === "compact" || id === "deep" ? 4 : 2, false);
        if (id === "focus") $("ol a").focus();
      },
      measure: () => ({
        階層: index + 1 + "段",
        現在地: names[index],
        途中の省略: collapsed() ? "あり" : "なし",
        ナビの行数: new Set(all("li").map((el) => el.offsetTop)).size + " 行",
      }),
    };
  },
};
