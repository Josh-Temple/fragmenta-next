import { svg, icon, repeat } from "../art.mjs";
const tape = svg(
  "0 0 270 167",
  `
 <g stroke="#26232a" stroke-linejoin="round" transform="rotate(-6 135 80)">
  <rect x="23" y="25" width="228" height="132" rx="12" fill="#e07841" stroke-width="4"/>
  <rect x="18" y="19" width="228" height="132" rx="10" fill="#ffb66d" stroke-width="4"/>
  <rect x="29" y="31" width="206" height="89" rx="6" fill="#faf4de" stroke-width="3"/>
  <path d="M30 58h204v11H30Z" fill="#ff713e" stroke="none"/>
  <path d="M30 71h204v9H30Z" fill="#cd392d" stroke="none"/>
  <path d="M31 82h202v29q0 7-7 7H37q-6 0-6-7" fill="#255452" stroke="none"/>
  <rect x="58" y="64" width="147" height="39" rx="19" fill="#f7d195" stroke-width="3"/>
  ${repeat(2, (i) => `<g transform="translate(${80 + i * 103} 83)"><circle r="15" fill="#2e292e"/>${repeat(6, (j) => `<path d="M0 14V9" stroke="#fff4d8" stroke-width="4" transform="rotate(${60 * j})"/>`)}</g>`)}
  <path d="M105 78h53v10h-53Z" fill="#e49044" stroke-width="3"/>
  <path d="M90 43h128M90 50h128M58 150l6-20h134l7 20" fill="none" stroke-width="2"/>
  <path d="M42 36h29v18H42Z" fill="#26232a"/>
  <path d="M51 51l5-12 5 12m-8-4h6" stroke="#fff4db" fill="none" stroke-width="3"/>
  ${repeat(4, (i) => `<circle cx="${[78, 95, 168, 186][i]}" cy="141" r="${i === 1 || i === 2 ? 5 : 3}" fill="#28232a"/>`)}
 </g>`,
);
export default {
  fonts: ["FInter", "FArchi", "FMono"],
  lead: "spacing",
  access:
    "絞り込み結果を文字で案内し、正常な0件と取得失敗を分けます。結果の試聴はボタンを押したときだけ、端末内で短い合成音を作ります。",
  html: `<div class="library">
    <div class="headline spread"><h2>島の録音庫</h2><span lang="en">FIELD TAPES</span></div>
    <div class="search">
      <label>${icon("M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14M15 15l6 6", 18)}<input aria-label="録音を検索" type="search" value="雨" placeholder="音の名前"></label>
      <select aria-label="録音した場所"><option>全域</option><option selected>海上</option><option>港</option><option>岬</option></select>
    </div>
    <div class="outcome" data-box>
     <div class="zero">
      ${tape}
      <h3>条件に合う録音がありません</h3>
      <p>「雨」の録音は港にあります。保存済みの音は消えていません。</p>
      <button class="all">絞り込みを解除</button>
      <details><summary>検索のヒント</summary><p>場所を「全域」にすると、違う場所の音も探せます。「波」「雨」「鐘」など短い一語でも検索できます。</p><button class="any">場所だけ解除</button></details>
     </div>
     <ul hidden></ul>
     <div class="notice" hidden><p></p><button class="retry">再試行</button></div>
    </div>
    <div class="base spread"><span role="status"></span><button class="test">取得失敗を試す</button></div>
   </div>`,
  css: `
    .library {
      --s: #fbefdc;
      --k: #28242b;
      --line: #766c65;
      --btn: #953519;
      --pad: clamp(14px, 5cqi, 44px);
      background: var(--s);
      color: var(--k);
      padding: 0 var(--pad);
    }
    [data-theme="dark"] .library {
      --s: #211d22;
      --k: #f6f4d9;
      --line: #988d7b;
      --btn: #ffb288;
    }
    .headline {
      padding: clamp(14px, 3cqi, 26px) 0 14px;
      border-bottom: 3px solid var(--k);
    }
    h2 {
      font: 780 clamp(1.25rem, 3.86cqi, 1.7rem)/1.2 var(--sans);
      letter-spacing: 0.05em;
    }
    .headline span {
      font:
        830 clamp(0.94rem, 3cqi, 1.4rem)/1 FArchi,
        var(--sans);
      letter-spacing: -0.025em;
    }
    .search {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: calc(var(--spacing) * 0.69);
      padding-top: var(--spacing);
    }
    .search label,
    .search select {
      min-height: 46px;
      display: flex;
      align-items: center;
      padding-inline: 12px;
      border: 1.5px solid var(--k);
      background: var(--panel);
      border-radius: var(--radius);
    }
    .search input {
      width: 0;
      flex: 1;
      padding-block: 5px;
      border: 0;
      color: inherit;
    }
    .outcome {
      display: grid;
      place-items: center;
      min-height: 290px;
      padding: var(--spacing) 0;
    }
    .zero,
    .notice {
      text-align: center;
    }
    .zero > svg {
      width: clamp(140px, 33cqi, 221px);
      margin: 0 auto 9px;
    }
    h3 {
      font-size: clamp(1.03rem, 3.6cqi, 1.46rem);
      letter-spacing: 0.01em;
      line-height: 1.6;
    }
    .outcome p {
      font-size: 0.96rem;
      max-width: 28em;
      margin: 7px auto var(--spacing);
      line-height: 1.7;
      text-wrap: pretty;
    }
    .outcome :is(.all, .retry) {
      background: var(--k);
      color: var(--s);
      font-weight: 680;
      min-height: 48px;
      padding: 10px 32px;
      border-radius: var(--radius);
    }
    details {
      font-size: 0.93rem;
      margin-top: 4px;
    }
    summary {
      padding: 12px 0;
      min-height: 44px;
      text-decoration: underline;
      text-underline-offset: 5px;
      color: var(--btn);
      font-weight: 600;
    }
    details p {
      text-align: left;
    }
    .any,
    .test {
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .base {
      border-top: 1px solid var(--line);
      font-size: 0.87rem;
      line-height: 1.5;
      padding: 5px 0;
    }
    .base span {
      font-weight: 630;
    }
    ul {
      list-style: none;
      width: 100%;
      padding: 0;
    }
    li {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: space-between;
      flex-wrap: wrap;
      padding: var(--spacing) 0;
    }
    li + li {
      border-top: 1px dashed var(--line);
    }
    li b {
      display: block;
    }
    li small {
      display: block;
      font-size: 0.83rem;
      margin-top: 2px;
    }
    .listen {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      gap: 6px;
      min-width: 82px;
      padding-inline: 10px;
      border: 1px solid var(--k);
      border-radius: var(--radius);
      font-weight: 680;
    }
    .listen[aria-pressed="true"] {
      background: var(--k);
      color: var(--s);
    }
    [data-bad] .zero :is(.all, details, p) {
      display: none;
    }
    @container (max-width:360px) {
      .search select {
        padding-inline: 8px;
      }
      .base {
        font-size: 0.8rem;
      }
      .outcome p {
        font-size: 0.92rem;
      }
      .listen {
        font-size: 0.88rem;
        min-width: 67px;
      }
    }
  `,
  setup: function soundShelf(api) {
    const { $, all, on, frame, state } = api;
    const input = $("input"),
      area = $("select"),
      tips = $("details"),
      list = $("ul"),
      result = $(".base span");
    const records = [
      ["雨だれと軒下", "港"],
      ["船尾に寄せる波", "海上"],
      ["岬の鐘", "岬"],
    ];
    const normal = (s) => s.normalize("NFKC").toLowerCase().trim();
    let phase = "ok",
      found = [],
      timer = 0,
      audio = null,
      playing = -1;
    function stop() {
      const session = audio;
      audio = null;
      playing = -1;
      session?.close().catch(() => {});
      for (const b of all(".listen")) {
        b.setAttribute("aria-pressed", "false");
        b.textContent = "試聴";
      }
    }
    // A short synthesised reference. No track, file or network is involved.
    function play(index) {
      const same = playing === index;
      stop();
      if (same) return;
      try {
        const ctx = (audio = new AudioContext());
        const rate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, rate * 3, rate);
        const samples = buffer.getChannelData(0);
        let low = 0;
        const { sin, PI, exp } = Math;
        for (let i = 0; i < samples.length; i++) {
          const t = i / rate,
            a = t % 0.47,
            noise = Math.random() * 2 - 1;
          low = 0.935 * low + 0.065 * noise;
          const v =
            index === 0
              ? 0.057 * noise +
                0.24 * sin(2 * PI * a * (850 - 220 * a)) * exp(-24 * a)
              : index === 1
                ? (low + 0.09 * noise) * (0.52 - 0.35 * sin(t * 3))
                : 0.13 *
                  (sin(2 * PI * t * 424) +
                    0.74 * sin(2 * PI * t * 861) +
                    0.31 * sin(2 * PI * t * 1269)) *
                  exp(-1.27 * t);
          samples[i] = v * Math.min(1, t * 70, (3 - t) * 14);
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => {
          if (ctx === audio) stop();
        };
        source.start();
        playing = index;
        const b = $('.listen[data-i="' + index + '"]');
        b.setAttribute("aria-pressed", "true");
        b.textContent = "停止";
        ctx.resume().catch(() => {
          if (ctx === audio) {
            stop();
            result.textContent = "音声を再生できません";
          }
        });
      } catch {
        stop();
        result.textContent = "音声を再生できません";
      }
    }
    function mark() {
      if (phase !== "ok") {
        state(phase === "load" ? "取得中" : "取得失敗");
        return;
      }
      state(
        input.matches(":focus")
          ? "focus"
          : found.length
            ? found.length === records.length
              ? "すべて表示"
              : "filtered"
            : tips.open && !api.bad
              ? "tips-open"
              : "default",
      );
    }
    function render() {
      stop();
      const query = normal(input.value);
      const any = (i) =>
        area.selectedIndex === 0 || area.value === records[i][1];
      const word = (i) => normal(records[i][0]).includes(query);
      const ids = records.map((_, i) => i);
      found = ids.filter((i) => word(i) && any(i));
      const ready = phase === "ok";
      const empty = ready && !found.length;
      $(".zero").hidden = !empty;
      list.hidden = !ready || empty;
      $(".notice").hidden = ready;
      $(".retry").hidden = phase !== "fail";
      $(".notice p").textContent =
        phase === "load"
          ? "録音を読み込んでいます…"
          : "一覧を取得できませんでした。検索条件は保持しています。";
      result.textContent = ready
        ? found.length + " 件 ／ 全3件"
        : phase === "load"
          ? "取得中"
          : "取得失敗";
      list.innerHTML = found
        .map(
          (i) =>
            "<li><div><b>" +
            records[i][0] +
            "</b><small>" +
            records[i][1] +
            '・合成音 3秒</small></div><button class="listen" aria-label="' +
            records[i][0] +
            'を試聴" aria-pressed="false" data-i="' +
            i +
            '">試聴</button></li>',
        )
        .join("");
      $("h3").textContent = api.bad
        ? "データがありません"
        : "条件に合う録音がありません";
      const other = ids.find((i) => word(i));
      $(".zero>p").textContent =
        (other != null
          ? "場所を「" + records[other][1] + "」にすると見つかります。"
          : "名前を短くしてみてください。") + "保存済みの音は消えていません。";
      $(".any").disabled = !area.selectedIndex;
      mark();
    }
    function apply() {
      phase = "ok";
      tips.open = false;
      render();
    }
    function request(fail) {
      phase = "load";
      timer = 0;
      render();
      frame((dt) => {
        if (phase !== "load") return false;
        timer += dt;
        if (timer < 850) return true;
        phase = fail ? "fail" : "ok";
        render();
        if (fail && api.root.activeElement === $(".test"))
          $(".retry").focus({ preventScroll: true });
        return false;
      });
    }
    on(input, "input", (e) => {
      if (!e.isComposing) apply();
    });
    on(input, "compositionend", apply);
    on(input, "focus", mark);
    on(input, "blur", mark);
    on(area, "change", apply);
    on(".all", "click", () => {
      input.value = "";
      area.selectedIndex = 0;
      apply();
      list.querySelector("button").focus({ preventScroll: true });
    });
    on(".any", "click", () => {
      area.selectedIndex = 0;
      apply();
      area.focus({ preventScroll: true });
    });
    on(tips, "toggle", mark);
    on(".retry", "click", () => {
      request(false);
      input.focus({ preventScroll: true });
    });
    on(".test", "click", () => request(true));
    on(list, "click", (e) => {
      const b = e.target.closest(".listen");
      if (b) play(Number(b.dataset.i));
    });
    return {
      update(key) {
        if (key === "start" || key === "environment") render();
      },
      pick(id) {
        input.value = "雨";
        area.selectedIndex = id === "filtered" ? 0 : 1;
        apply();
        if (id === "tips-open") tips.open = true;
        if (id === "focus") input.focus();
        mark();
      },
      measure: () => ({
        取得: phase === "ok" ? "成功" : phase === "load" ? "取得中" : "失敗",
        表示: phase === "ok" ? found.length + " 件" : "未取得",
        保存件数: "3 件",
        音声: playing < 0 ? "停止" : "合成音",
      }),
      visibility(live) {
        if (!live) stop();
      },
      dispose: stop,
    };
  },
};
