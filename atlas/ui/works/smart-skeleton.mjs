import { plate, icon, svg } from "../art.mjs";
export default {
  fonts: ["FInter", "FMono", "FArchi"],
  lead: "speed",
  extra: [
    {
      key: "delay",
      label: "模擬の読込時間",
      min: 500,
      max: 10000,
      step: 250,
      default: 4000,
      unit: "ms",
    },
  ],
  access:
    "role=status は進捗の節目だけを伝えます。装飾は読み上げず、動き低減では光を止めます。後続行の上下移動を作品の内側で測ります。ページ全体の CLS とは異なります。",
  html: `<div class="lab loading">
    <div class="roll">
      <div class="head"><div>${icon("M2 5h20v14H2zM6 5v14M18 5v14M2 10h4m-4 4h4m12-4h4m-4 4h4", 29)}写真便</div>
      <span>SHIOMI FILM　▸　24</span></div>
      <div class="stage" data-box>
        <figure aria-hidden="true">
          <div class="photo">
            <img src="${plate("wake")}" alt="青い海に広がる白い航跡と遠くに見える島々のイラスト" width="1278" height="710">
            <i aria-hidden="true">${svg(
              "0 0 148 88",
              `
                <rect x="2" y="2" width="144" height="84" rx="8" stroke="currentColor" fill="none" stroke-width="4"/>
                <circle cx="103" cy="29" r="13" fill="currentColor"/>
                <path d="M13 63 46 28 83 65 102 50 135 75H13Z" fill="currentColor"/>
              `,
            )}</i>
          </div>
          <figcaption><span>朝の航跡</span><small>07:31　灯島行き</small></figcaption>
        </figure>
        <div class="spinner" aria-hidden="true"></div>
        <div class="problem" hidden></div>
      </div>
      <div class="timer" aria-hidden="true"><i></i></div>
      <div class="after"><span>連絡船の記録　／　第24便り</span><span class="watch">0.00 s　／　移動 —</span></div>
    </div>
    <div class="experiment">
      <div class="spread">
        <div class="state" role="status">読み込み中</div>
        <div class="row">
          <button class="pause minor">停止</button>
          <button class="again action">再読込</button>
        </div>
      </div>
      <div class="controls">
        <label>待ち時間<input type="range" min="500" max="10000" value="4000" step="250" class="delay"><b>4 秒</b></label>
        <label>表示<select class="style"><option value="bone">輪郭</option><option value="spin">回転</option></select></label>
        <label>結果<select class="result"><option value="ok">成功</option><option value="fail">失敗</option><option value="none">0件</option></select></label>
      </div>
      <div class="records">
        <dl><div><dt>輪郭</dt><dd class="boneTime">未計測</dd></div><div><dt>回転</dt><dd class="spinTime">未計測</dd></div></dl>
        <p class="muted">同じ秒数でも、どちらが短く感じますか？　表は模擬読込が成功するまでの実測と、写真下の行の移動量です。停止時間と手動完了は除きます。</p>
      </div>
    </div>
  </div>`,
  css: `
    .roll {
      --film: #1b1916;
      background: var(--film);
      padding: 0 clamp(14px, 4cqi, 30px);
      color: #f6d2a5;
    }
    .head,
    .head > div,
    .after,
    .controls,
    .controls label {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .head,
    .after {
      padding: 12px 0;
      flex-wrap: wrap;
      justify-content: space-between;
      line-height: 1.4;
    }
    .head > div {
      font-weight: 680;
      letter-spacing: 0.14em;
      font-size: clamp(1rem, 3cqi, 1.3rem);
    }
    .head > span,
    .watch {
      font: 400 clamp(0.75rem, 1.85cqi, 0.95rem) var(--mono);
      color: #ffb45c;
    }
    .stage {
      position: relative;
      background: #302e2c;
      overflow: hidden;
      isolation: isolate;
    }
    .photo {
      height: clamp(156px, 36cqi, 310px);
      position: relative;
      overflow: hidden;
    }
    .photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 41%;
    }
    figcaption {
      display: flex;
      align-items: center;
      gap: 8px 18px;
      flex-wrap: wrap;
      padding: 14px clamp(12px, 3cqi, 24px);
      background: #fbefdb;
      color: #201f1a;
    }
    figcaption span {
      font: 690 clamp(1.08rem, 3.2cqi, 1.54rem) var(--book);
      letter-spacing: 0.09em;
    }
    figcaption small {
      font-size: 0.86rem;
    }
    .after {
      font-size: 0.845rem;
      gap: 5px;
    }
    .stage::before,
    .stage::after {
      content: "";
      position: absolute;
      z-index: 1;
      top: 0;
      bottom: 0;
      width: clamp(11px, 2.75cqi, 21px);
      background:
        radial-gradient(ellipse 44% 24% at 50% 50%, #ddccb1 83%, transparent 95%) 0 0/100%
          clamp(14px, 3.5cqi, 25px),
        var(--film);
    }
    .stage::after {
      right: 0;
    }
    .stage::before {
      left: 0;
    }
    .stage {
      padding-inline: clamp(11px, 2.75cqi, 21px);
    }
    .timer {
      height: 4px;
      margin-top: 6px;
      background: #4b4238;
    }
    .timer i {
      display: block;
      height: 100%;
      background: #ffa23c;
      transform: scaleX(0);
      transform-origin: left;
    }
    .lab.loading .photo {
      background: linear-gradient(160deg, #143757, #4b827f 65%, #d69862 138%);
    }
    .photo i {
      display: none;
      position: absolute;
      inset: 8%;
      color: #b1ddd2;
      border: 1.5px solid;
      opacity: 0.67;
      mask: linear-gradient(#000, #000) center/100% 100% no-repeat;
    }
    .lab.loading:not(.spin) .photo i {
      display: grid;
      place-items: center;
    }
    .photo i svg {
      width: clamp(84px, 18cqi, 144px);
      max-height: 90%;
    }
    .photo i::before,
    .photo i::after {
      content: "";
      position: absolute;
      inset: -4px;
      background: linear-gradient(
          90deg,
          #d8fff0 22px,
          transparent 22px,
          transparent calc(100% - 22px),
          #d8fff0 0
        )
        top / 100% 6px no-repeat;
    }
    .photo i::after {
      transform: rotate(180deg);
    }
    .records {
      border-top: 1px solid var(--edge);
      margin-top: 9px;
      padding-top: 12px;
    }
    .records dl {
      display: flex;
      gap: 8px clamp(12px, 3cqi, 24px);
      flex-wrap: wrap;
      margin-bottom: 6px;
    }
    .records dl > div {
      flex: 1;
      display: flex;
      gap: 6px 12px;
      flex-wrap: wrap;
      align-items: baseline;
    }
    dt {
      font-size: 0.89rem;
      font-weight: 650;
    }
    dd {
      font: 400 0.875rem/1.6 var(--mono);
      color: var(--soft);
    }
    .records p {
      line-height: 1.7;
    }
    @container (max-width:565px) {
      .records dl {
        display: grid;
        gap: 4px;
      }
      dd {
        font-size: 0.84rem;
      }
    }
    .lab.loading .photo img,
    .lab.loading.spin figure,
    .lab.problematic figure {
      visibility: hidden;
    }
    .lab.loading figcaption {
      background: #34322e;
      color: transparent;
    }
    .lab.loading figcaption > * {
      border-radius: 3px;
      background: #857d6b;
      position: relative;
      overflow: hidden;
    }
    .lab.loading :is(.photo, figcaption > *)::after {
      content: "";
      position: absolute;
      inset: 0;
      animation: sweep var(--speed) linear infinite;
      background: linear-gradient(108deg, transparent 20%, #fffbea 47%, transparent 77%);
      opacity: var(--opacity);
    }
    @keyframes sweep {
      from {
        transform: translateX(-95%);
      }
      to {
        transform: translateX(95%);
      }
    }
    .spinner {
      display: none;
    }
    .lab.loading.spin .spinner {
      display: block;
      position: absolute;
      left: calc(50% - 23px);
      top: calc(50% - 23px);
      width: 46px;
      height: 46px;
      border: 5px solid #70695f;
      border-top-color: #ffb45c;
      border-radius: 50%;
      animation: turn var(--speed) linear infinite;
    }
    @keyframes turn {
      to {
        transform: rotate(1turn);
      }
    }
    .work .lab.paused :is(.photo, figcaption > *)::after,
    .work .lab.paused .spinner {
      animation-play-state: paused;
    }
    .problem {
      position: absolute;
      inset: 0;
      padding: 24px 34px;
      display: grid;
      place-content: center;
      text-align: center;
      line-height: 2;
    }
    [data-bad] .lab.loading .stage {
      height: 94px;
    }
    [data-bad] .lab.loading .photo {
      height: 56px;
    }
    [data-bad] .lab.loading figcaption {
      padding: 6px 16px;
    }
    .experiment {
      padding: 12px clamp(13px, 4cqi, 30px) 18px;
      background: var(--panel);
      border-top: 1px solid var(--edge);
    }
    .state {
      font-weight: 660;
      font-size: 0.95rem;
    }
    .action,
    .minor {
      padding-inline: 14px;
    }
    .controls {
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 3px 16px;
      margin: 9px 0 10px;
    }
    .controls label {
      font-size: 0.89rem;
      min-height: 44px;
    }
    .controls select {
      font-weight: 610;
      padding-inline: 10px;
    }
    .controls label:first-child {
      flex: 1;
      min-width: min(230px, 100%);
    }
    .delay {
      width: 0 !important;
      flex: 1;
    }
    .controls b {
      min-width: 4.65em;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
    @container (max-width:390px) {
      .head > div {
        gap: 6px;
      }
      .head > span {
        letter-spacing: 0;
      }
      .head {
        gap: 6px;
      }
      .after {
        font-size: 0.78rem;
      }
      .action,
      .minor {
        padding-inline: 10px;
        font-size: 0.89rem;
      }
      .state {
        font-size: 0.865rem;
      }
      .watch {
        width: 100%;
      }
    }
    @media (forced-colors: active) {
      .lab.loading figure {
        visibility: hidden;
      }
      .stage {
        border: 1px solid CanvasText;
      }
    }
  `,
  setup: function film(api) {
    const { $, on, state, frame, v } = api;
    const lab = $(".lab"),
      pause = $(".pause"),
      wait = $(".delay"),
      style = $(".style"),
      result = $(".result");
    const row = $(".after"),
      watch = $(".watch");
    const labels = {
      loading: "読み込み中",
      paused: "一時停止中",
      reduced: "読込中・光は静止",
      loaded: "読み込み完了",
      fail: "取得失敗",
      none: "0 件",
    };
    let lastDraw = -100,
      running = true,
      paused = false,
      elapsed = 0,
      since = null,
      stopped = 0,
      status = "",
      shift = null,
      jump = false;
    function position() {
      return row.getBoundingClientRect().top - lab.getBoundingClientRect().top;
    }
    function measureTime() {
      if (since === null) return;
      const now = performance.now();
      if (api.visible && running && !paused) elapsed += now - since;
      else if (running && paused) stopped += now - since;
      since = now;
    }
    function read() {
      const label =
        (elapsed / 1000).toFixed(2) +
        " s　／　移動 " +
        (shift == null ? "—" : shift + " px");
      if (watch.textContent !== label) watch.textContent = label;
      lastDraw = elapsed;
      $(".timer i").style.transform =
        "scaleX(" +
        (api.reduced && running
          ? 0
          : running
            ? Math.min(elapsed / v.delay, 1)
            : 1) +
        ")";
    }
    function sync() {
      const next = running
        ? paused
          ? "paused"
          : api.reduced
            ? "reduced"
            : "loading"
        : status;
      const changed = labels[next] + (jump ? "（手動）" : "");
      if ($(".state").textContent !== changed)
        $(".state").textContent = changed;
      lab.classList.toggle("loading", running);
      lab.classList.toggle("paused", paused);
      lab.classList.toggle("spin", style.value === "spin");
      $("figure").setAttribute("aria-hidden", String(next !== "loaded"));
      const problem = next === "fail" || next === "none";
      lab.classList.toggle("problematic", problem);
      $(".problem").hidden = !problem;
      $(".problem").textContent =
        next === "fail"
          ? "写真が届きませんでした。「再読込」で試せます。"
          : next === "none"
            ? "この便の写真はありません。結果を「成功」に変えて再読込できます。"
            : "";
      pause.textContent = paused ? "再開" : "停止";
      pause.disabled = !running;
      wait.value = v.delay;
      wait.setAttribute("aria-valuetext", v.delay / 1000 + "秒");
      $(".controls b").textContent = v.delay / 1000 + " 秒";
      state(problem ? labels[next] : next);
      read();
      if (running && !paused) frame(tick);
    }
    function complete(manual = false) {
      measureTime();
      const before = position();
      jump = manual;
      running = paused = false;
      since = null;
      status = result.value === "ok" ? "loaded" : result.value;
      sync();
      shift = Math.round(Math.abs(position() - before));
      if (!manual && status === "loaded") {
        const saved = style.value === "bone" ? $(".boneTime") : $(".spinTime");
        saved.textContent =
          (elapsed / 1000).toFixed(2) +
          " s ／ " +
          shift +
          " px" +
          (api.bad ? "（問題例）" : "");
      }
      read();
    }
    function tick() {
      if (!running || paused) return false;
      measureTime();
      if (elapsed >= v.delay) {
        complete();
        return false;
      }
      if (elapsed - lastDraw >= (api.reduced ? 240 : 72)) read();
      return true;
    }
    function start(hold = false) {
      running = true;
      paused = hold;
      jump = false;
      elapsed = stopped = 0;
      shift = null;
      since = api.visible ? performance.now() : null;
      sync();
    }
    on(pause, "click", () => {
      measureTime();
      paused = !paused;
      sync();
    });
    on(".again", "click", () => {
      if (!running) result.value = "ok";
      start();
    });
    on(style, "change", () => start());
    on(result, "change", () => start());
    on(wait, "input", () => api.change("delay", Number(wait.value)));
    return {
      update(key) {
        if (key === "start" || key === "delay") {
          $(".spinTime").textContent = $(".boneTime").textContent = "未計測";
          start();
        } else sync();
      },
      pick(id) {
        if (id === "loaded") {
          result.value = "ok";
          if (!running) start();
          complete(true);
        } else if (id === "paused" && running) {
          measureTime();
          paused = true;
          sync();
        } else start(id === "paused");
      },
      visibility(live) {
        since = live && running ? performance.now() : null;
      },
      measure: () => ({
        実行時間: Math.round(elapsed) + " ms",
        停止時間:
          Math.round(
            stopped +
              (paused && since !== null ? performance.now() - since : 0),
          ) + " ms",
        後続行の移動: shift === null ? "読込中" : shift + " px",
        模擬の待ち時間: v.delay + " ms",
        方式: style.value === "spin" ? "回転" : "輪郭",
        後続行の上端: Math.round(position()) + " px",
      }),
    };
  },
};
