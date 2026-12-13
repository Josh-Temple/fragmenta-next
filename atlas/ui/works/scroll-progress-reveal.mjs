import { svg, repeat } from "../art.mjs";
const waves = svg(
  "0 0 720 290",
  `<path d="M0 0h720v290H0z" fill="#16348c"/>
  <circle cx="556" cy="114" r="82" fill="#ffce42"/>
  ${repeat(16, (i) => {
    const y = 101 + i * 14;
    return `<path d="M-20 ${y}C144 ${y + 146} 253 ${y + 45} 356 ${y + 57}S534 ${y - 97} 762 ${y + 24}V396H-20Z" fill="#16348c" stroke="${i % 4 ? "#f0f5eb" : "#9de0e2"}" stroke-width="${i % 4 ? 2 : 5}"/>`;
  })}`,
  'preserveAspectRatio="xMidYMid slice"',
);
export default {
  fonts: ["FArchi", "FMono", "FInter"],
  lead: "barHeight",
  access:
    "本文領域の scrollTop を移動可能な高さで割ります。JavaScript が動かなくても本文は表示されます。動き低減では段落の移動と透過を省きます。",
  html: `<div class="journal">
    <div class="spread mast"><span>洋上日誌　／　18</span><b>0%</b></div>
    <div role="progressbar" aria-label="記事の進み具合" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    <div class="viewport" role="region" aria-label="波を数える　本文" tabindex="0" data-box>
      <div class="paper">
        <div class="opener">${waves}<h2>波を数える</h2><span lang="en">COUNTING<br>WAVES</span></div>
        <div class="body">
          <h3>07:24　手すりの青い線</h3>
          <p>海峡を渡る朝の船で、ひとつ実験をした。左舷の手すりに引かれた青い線を目印にする。そこを白い波頭がひとつ通るたび、ノートに短い縦線を引いた。</p>
          <p>最初の一分に六本。次の一分には九本。数えている間にも、舳先は灯台の向こうへ少しずつ向きを変えていた。</p>
          <h3>07:28　四つの枠</h3>
          <p>時計が一周するごとに、新しい枠へ移る。結果をそのまま並べると、波の音が少しずつ遠のく気配まで思い出せる。</p>
          <figure>
            ${[6, 9, 8, 7].map((n, i) => `<div role="img" aria-label="7時${24 + i}分　${n}回"><span>07:${24 + i}</span><span class="marks" aria-hidden="true">${repeat(n, () => "<i></i>")}</span><b>${n} 回</b></div>`).join("")}
            <figcaption>1分ごとの波頭の数　／　架空の航海記録</figcaption>
          </figure>
          <h3>07:32　動いていたもの</h3>
          <p>四分間で三十回。けれども、これは海が一定の場所で何回うねったかを示す数ではない。こちらが波に向かって進めば多くなり、波を追いかけると少なくなる。</p>
          <p>船がゆっくり港へ回り込むころには、手すりの線の下を波頭が通らなくなった。海はまだ動いていた。</p>
          <blockquote>次に数えるときは、どこで、どちらを向いていたのかも残そう。</blockquote>
          <h3>07:50　着岸</h3>
          <p>島に渡ってから、同じ海を桟橋の先で眺める。時計を一分だけ進めた。船の上で見たものとは違う速さで、水面の光が通り過ぎた。</p>
          <p>新しいページに、まず桟橋の形を描いた。</p>
          <p class="end">灯島から　／　おわり</p>
        </div>
      </div>
    </div>
    <div class="spread actions"><button class="up">↑ 冒頭へ</button><button class="advance">次の時刻へ ↓</button></div>
  </div>`,
  css: `
    .journal {
      --blue: #153791;
      --ink: #102549;
      --paper: #f4f6ed;
      --line: #bcc7da;
      background: var(--paper);
      color: var(--ink);
    }
    [data-theme="dark"] .journal {
      --blue: #a1ceff;
      --ink: #ecf7f2;
      --paper: #101929;
      --line: #457392;
    }
    .mast,
    .actions {
      padding: 8px clamp(14px, 5cqi, 42px);
      font-size: 0.92rem;
      font-weight: 680;
      color: var(--blue);
    }
    .mast b {
      font:
        660 1.37rem FArchi,
        var(--sans);
      font-variant-numeric: tabular-nums;
    }
    [role="progressbar"] {
      height: var(--barHeight);
      background: var(--line);
    }
    [role="progressbar"] i {
      display: block;
      height: 100%;
      background: var(--blue);
      transform-origin: left;
      transform: scaleX(0);
    }
    .viewport {
      height: clamp(386px, 62cqi, 520px);
      overflow-y: auto;
      scrollbar-color: var(--blue) var(--line);
      overflow-anchor: none;
    }
    .work .viewport:focus-visible {
      outline-offset: -4px !important;
    }
    .opener {
      position: relative;
      height: clamp(188px, 40cqi, 310px);
      background: #16348c;
      color: #fff;
      overflow: hidden;
    }
    .opener svg {
      position: absolute;
      width: 100%;
      height: 100%;
    }
    h2,
    .opener span {
      position: absolute;
      left: 6%;
      top: 9%;
      font: 720 clamp(1.7rem, 6.5cqi, 3.5rem)/1.4 var(--book);
      letter-spacing: 0.07em;
    }
    .opener span {
      top: 35%;
      font:
        750 clamp(0.81rem, 2.35cqi, 1.3rem)/1 FArchi,
        var(--sans);
      letter-spacing: 0.05em;
    }
    .body {
      padding: 0 clamp(16px, 6cqi, 54px) 44px;
      max-width: 44rem;
      margin: auto;
      font: 400 1.05rem/1.94 var(--book);
    }
    .body > * {
      margin-top: 1em;
    }
    h3 {
      font: 680 clamp(1.07rem, 3.4cqi, 1.35rem)/1.5 var(--sans);
      color: var(--blue);
      margin: 1.58em 0 0.5em;
    }
    .body h3 + p {
      margin-top: 0.54em;
    }
    figure {
      border-block: 1px solid var(--line);
      padding: 16px 0;
    }
    figure div {
      display: grid;
      grid-template-columns: 4em 1fr auto;
      gap: 8px;
      align-items: center;
      color: var(--blue);
      font: 400 0.94rem/2.2 var(--mono);
    }
    .marks {
      display: flex;
      gap: clamp(5px, 1.43cqi, 12px);
    }
    .marks i {
      height: 1.37em;
      width: 3px;
      transform: rotate(14deg);
      background: currentColor;
    }
    figcaption,
    .end {
      font: 550 0.87rem/1.7 var(--sans);
      margin-top: 12px;
    }
    blockquote {
      padding: 1.2em 0;
      border-block: 2px solid;
      font-size: 1.2em;
      font-weight: 680;
      color: var(--blue);
    }
    .actions {
      border-top: 1px solid var(--line);
    }
    .actions button {
      min-height: 44px;
      text-decoration: underline;
      text-underline-offset: 5px;
    }
    [data-bad] .body .end {
      color: var(--ink);
    }
    @container (max-width:478px) {
      .body {
        font-size: 1rem;
      }
      .opener svg {
        width: 112%;
        max-width: none;
        left: -6%;
      }
      .mast {
        padding-block: 13px;
      }
    }
    @media (forced-colors: active) {
      h2,
      .opener span {
        background: Canvas;
      }
      .marks i,
      [role="progressbar"] i {
        background: Highlight;
      }
    }
  `,
  setup: function progress(api) {
    const { $, all, clamp, on, state, resize } = api;
    const panel = $(".viewport"),
      bar = $('[role="progressbar"]'),
      advance = $(".advance");
    const sections = all("h3"),
      blocks = all(".body > *");
    const room = () => Math.max(0, panel.scrollHeight - panel.clientHeight);
    const top = (el) =>
      el.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    let actual = 0,
      shown = 0,
      next;
    function read() {
      actual = room() ? clamp(panel.scrollTop / room(), 0, 1) : 1;
      shown = api.bad ? panel.scrollTop / panel.scrollHeight : actual;
      const label = String(Math.round(shown * 100));
      bar.querySelector("i").style.transform = "scaleX(" + shown + ")";
      bar.setAttribute("aria-valuenow", label);
      $(".mast b").textContent = label + "%";
      next = sections.find((s) => top(s) > 28);
      advance.textContent =
        actual >= 0.999 ? "冒頭から読む ↑" : next ? "次の時刻へ ↓" : "末尾へ ↓";
      const edge = panel.getBoundingClientRect().bottom;
      const offsets = blocks.map(
        (b) => b.getBoundingClientRect().top - (+b.dataset.lift || 0),
      );
      for (const [i, b] of blocks.entries()) {
        const y = offsets[i];
        const f = api.reduced ? 0 : clamp(1 - (edge - y) / 98, 0, 1);
        const lift = f * api.v.revealOffset;
        b.dataset.lift = lift;
        b.style.opacity = 1 - f * 0.27;
        b.style.transform = lift ? "translateY(" + lift + "px)" : "none";
      }
      state(
        api.reduced
          ? "reduced"
          : actual < 0.001
            ? "start"
            : actual >= 0.999
              ? "end"
              : Math.round(actual * 100) === 55
                ? "mid"
                : "記事の " + Math.round(actual * 100) + "%",
      );
    }
    function seek(r) {
      panel.scrollTop = room() * r;
      read();
    }
    on(panel, "scroll", read, { passive: true });
    on(".up", "click", () => seek(0));
    on(advance, "click", () => {
      if (actual >= 0.999) seek(0);
      else if (!next) seek(1);
      else {
        panel.scrollTop += top(next) - Number(next.dataset.lift || 0) - 14;
        read();
      }
    });
    resize(panel, read);
    resize($(".body"), read);
    return {
      update: read,
      pick(id) {
        if (id !== "reduced")
          seek(id === "start" ? 0 : id === "mid" ? 0.55 : 1);
      },
      measure: () => ({
        移動距離: Math.round(panel.scrollTop) + " px",
        残り: Math.round(room() - panel.scrollTop) + " px",
        表示: Math.round(shown * 100) + "%",
        実際の割合: Math.round(actual * 100) + "%",
        分母: (api.bad ? panel.scrollHeight : room()) + " px",
      }),
    };
  },
};
