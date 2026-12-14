import { repeat, svg } from "../art.mjs";
// Mark the coastline and the bearing on the same chart as the log.
const cover = svg(
  "0 0 382 146",
  `
   <g stroke="#48b4ec" stroke-width=".95" fill="none" opacity=".74">
    ${repeat(25, (i) => `<path d="M${i * 10 - 30} -6q5 36 53 29c49-6 51 39 10 61s-55 58 19 100"/>`)}
   </g>
   <path d="M280 -2 269 16 275 35 296 40 307 60 320 56 344 82 352 120 378 130 396 130V-3" fill="#4683d7"/>
   <path d="M305 -2 291 18 296 28 322 32 340 56 357 48 369 82 385 95V-2Z" fill="#72dcdb"/>
   <path d="M10 151 104 88 197 98 244 34 226 -14" fill="none" stroke="#eefcef" stroke-width="3" stroke-dasharray="7 6"/>
   <circle cx="104" cy="88" r="6" stroke="#fff" fill="#fe753c" stroke-width="2"/>
   <circle cx="244" cy="34" r="6" stroke="#fff" fill="#fe753c" stroke-width="2"/>
   <g transform="translate(196 97) rotate(34)">
     <circle r="41" fill="#fff6df" stroke="#112b67" stroke-width="2"/>
     ${repeat(24, (i) => `<path transform="rotate(${i * 15})" d="M0 -38v${i % 6 ? 2 : 5}" stroke="#162b69" stroke-width="1.5"/>`)}
     <path d="M0-30 21 21 0 10-21 21Z" fill="#ff5319"/><path d="M0-30V10L21 21Z" fill="#192f71"/>
   </g>
 `,
);
const changes = [
  [
    "2026-12-08",
    "3.1",
    "追加",
    "地図に潮位メモを重ねる",
    "日誌で記録した潮位を、観測時刻と一緒に地図上から読み返せます。地図の表示設定で「潮位」をオンにします。",
  ],
  [
    "2026-11-25",
    "3.0",
    "破壊的変更",
    "航路ファイルの形式を変更",
    "旧形式の航路を直接開けなくなりました。更新前に2.8で航路をすべて書き出し、3.0の「旧版から移行」で読み込んでください。",
  ],
  [
    "2026-11-04",
    "2.8",
    "改善",
    "航路の一括書き出しに対応",
    "航路ごとのメモもまとめて書き出せます。次の大きな更新前に、保存先の空き容量を確かめてください。",
  ],
  [
    "2026-10-28",
    "2.7",
    "修正",
    "縮尺を戻すときのずれを解消",
    "拡大した後に縮尺を戻すと中心が東へ数ピクセルずれる問題を修正しました。設定の変更は不要です。",
  ],
  [
    "2026-09-02",
    "2.0",
    "破壊的変更",
    "旧版の色設定を廃止",
    "保存した配色は引き継がれません。更新前に色の値を記録し、地図のテーマ設定であらためて指定してください。",
  ],
];
export default {
  access:
    "日付、版、影響の種類を文字で示します。開閉できる変更内容には見出しを付け、絞り込みの後も該当件数と次の操作を確かめてください。",
  fonts: ["FMono", "FInter", "FArchi"],
  lead: "spacing",
  html: `<div class="log">
    <div class="head"><div><b lang="en">Marea</b><h2>海図アプリの更新記録</h2></div>${cover}</div>
    <div class="impact">
      <label>お使いの版<select><option value="all">指定なし</option>${changes.map((x) => `<option value="${x[1]}">v${x[1]}</option>`).join("")}</select></label>
      <span class="advice"></span>
    </div>
    <div class="spread filter"><label><input type="checkbox">破壊的変更のみ</label><span role="status"></span></div>
    <div class="items" data-box>
      <ol>${changes
        .map(
          (
            [date, version, type, heading, detail],
            i,
          ) => `<li data-break="${type === "破壊的変更"}">
        <details>
          <summary>
            <span class="when"><time datetime="${date}">${date}</time><b>v${version}</b></span>
            <span class="change"><em>${type}</em><small>${["最近", "先月", "先月", "少し前", "夏の終わり"][i]}</small><strong>${heading}</strong></span>
            <span class="more" aria-hidden="true"></span>
          </summary>
          <p>${detail}</p>
        </details>
      </li>`,
        )
        .join("")}</ol>
    </div>
    <p class="none" hidden></p>
  </div>`,
  css: `
    .log {
      --blue: #123ea4;
      --line: #bbc7db;
      --sub: #445876;
      --flag: #deecff;
      --alert: #8a3310;
      --orange: #ffe3cf;
      background: var(--panel);
      --in: clamp(15px, 4cqi, 32px);
    }
    [data-theme="dark"] .log {
      --blue: #a1d8ff;
      --line: #52657a;
      --sub: #d2dfee;
      --flag: #263f6a;
      --alert: #ffcea0;
      --orange: #552718;
    }
    .head {
      display: flex;
      position: relative;
      isolation: isolate;
      overflow: hidden;
      align-items: center;
      background: linear-gradient(108deg, #0b2455, #1644b6 60%);
      color: #fff;
      padding: clamp(16px, 3cqi, 31px) var(--in);
    }
    .head b {
      font:
        780 clamp(2.2rem, 6.9cqi, 3.6rem)/1 FArchi,
        var(--sans);
      letter-spacing: -0.05em;
    }
    h2 {
      font-size: clamp(0.96rem, 2.9cqi, 1.25rem);
      letter-spacing: 0.035em;
      margin-top: 8px;
      font-weight: 550;
    }
    .head svg {
      position: absolute;
      right: 0;
      top: 0;
      height: 100%;
      width: auto;
      mask-image: linear-gradient(to right, transparent, #000 21%);
      color: #a0e9f1;
      z-index: -1;
    }
    .impact {
      display: flex;
      align-items: center;
      gap: 10px 18px;
      flex-wrap: wrap;
      padding: 10px var(--in);
      font-size: 0.92rem;
      background: var(--flag);
      color: var(--blue);
    }
    .impact label {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-weight: 650;
    }
    .impact select {
      padding: 6px 12px;
      background: var(--panel);
      color: var(--ink);
      font-weight: 580;
    }
    .advice {
      font-weight: 620;
    }
    .none {
      padding: 0 var(--in) 24px;
    }
    .filter {
      font-size: 0.94rem;
      color: var(--sub);
      padding: 6px var(--in);
      border-bottom: 1px solid var(--line);
      gap: 3px;
    }
    .filter label {
      display: flex;
      align-items: center;
      gap: 9px;
      font-weight: 620;
      color: var(--ink);
      min-height: 44px;
    }
    .filter input {
      accent-color: var(--blue);
    }
    .items {
      padding: 0 var(--in) var(--spacing);
    }
    ol {
      list-style: none;
      padding-left: 18px;
    }
    li {
      position: relative;
      padding-left: 8px;
    }
    li:before {
      content: "";
      position: absolute;
      left: -11px;
      top: 0;
      bottom: 0;
      border-left: 2px solid var(--line);
    }
    li:after {
      content: "";
      position: absolute;
      left: -17px;
      top: calc(var(--spacing) + 6px);
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--panel);
      border: 3px solid var(--blue);
    }
    li[data-break="true"]:after {
      border-color: var(--alert);
      background: var(--orange);
      border-radius: 2px;
    }
    li + li details {
      border-top: 1px solid var(--line);
    }
    summary {
      list-style: none;
      display: grid;
      grid-template-columns: 23% 1fr 22px;
      gap: 10px;
      align-items: start;
      min-height: 46px;
      padding: var(--spacing) 0;
      font-size: 0.92rem;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    .when {
      display: grid;
      gap: 4px;
      font: 400 0.89rem/1.65 var(--mono);
      color: var(--sub);
    }
    .when b {
      color: var(--ink);
      font-size: 1.03rem;
      letter-spacing: -0.025em;
    }
    .when {
      font-size: 0.94rem;
    }
    li:after {
      box-shadow: 0 0 0 4px var(--panel);
    }
    li[data-break="true"]:after {
      background: var(--alert);
      transform: rotate(45deg);
      height: 12px;
      width: 12px;
      left: -16px;
    }
    details[open] .change strong {
      text-decoration: underline;
      text-underline-offset: 0.25em;
      text-decoration-color: var(--blue);
    }
    .change {
      display: grid;
      grid-template-columns: 6.3rem 1fr;
      gap: 6px 14px;
      align-items: start;
    }
    .change em {
      text-align: center;
      justify-self: start;
    }
    [data-bad] .change {
      display: flex;
      flex-wrap: wrap;
    }
    .change em {
      font: 660 0.84rem/1.55 var(--sans);
      padding: 0.13em 0.68em;
      border-radius: var(--radius);
      background: var(--flag);
      color: var(--blue);
    }
    .change strong {
      font-weight: 660;
      line-height: 1.6;
      font-size: clamp(1rem, 2.25cqi, 1.13rem);
    }
    [data-break="true"] em {
      color: var(--alert);
      background: var(--orange);
    }
    .more:before {
      display: block;
      content: "＋";
      font-size: 1.05rem;
      font-weight: 730;
    }
    details[open] .more:before {
      content: "−";
      text-align: center;
    }
    details p {
      padding-bottom: var(--spacing);
      font-size: 0.95rem;
      color: var(--sub);
      line-height: 1.8;
      margin-left: calc(23% + 10px);
    }
    .change small {
      display: none;
    }
    [data-bad] :is(.when, .change em),
    [data-bad] li:before {
      display: none;
    }
    [data-bad] li:after {
      background: var(--sub);
      border: none;
      border-radius: 50%;
      width: 6px;
      height: 6px;
      top: calc(var(--spacing) + 10px);
    }
    [data-bad] summary {
      grid-template-columns: 1fr 22px;
    }
    [data-bad] .change small {
      display: inline;
      color: var(--sub);
      font-size: 0.87rem;
    }
    [data-bad] details p {
      margin-left: 0;
    }
    @media (hover: hover) {
      summary:hover strong {
        text-decoration: underline;
        text-underline-offset: 4px;
      }
    }
    @container (max-width:590px) {
      .head svg {
        right: -39px;
        max-width: 68%;
        mask-image: linear-gradient(to right, transparent, #000 42%);
      }
      .filter {
        font-size: 0.84rem;
      }
      .when {
        display: flex;
        gap: 14px;
        font-size: 0.87rem;
        align-items: baseline;
      }
      .change {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 10px;
      }
      .impact {
        font-size: 0.87rem;
        gap: 4px 10px;
        justify-content: space-between;
      }
      .impact label {
        gap: 6px;
      }
      .change strong {
        font-size: 0.955rem;
      }
      summary {
        grid-template-columns: 1fr 24px;
        gap: 6px;
      }
      .change {
        grid-column: 1;
      }
      .more {
        grid-column: 2;
        grid-row: 1 / span 2;
        align-self: center;
      }
      details p {
        margin-left: 0;
        font-size: 0.94rem;
      }
    }
    @container (max-width:347px) {
      .head svg {
        right: -30px;
        top: -13%;
      }
      .head h2 {
        font-size: 0.9rem;
      }
      .filter {
        font-size: 0.79rem;
      }
    }
  `,
  setup: function historyList(api) {
    const { $, all, on, state } = api;
    const check = $("input"),
      rows = all("li"),
      cards = all("details"),
      version = $("select");
    const shown = () => rows.filter((r) => !r.hidden);
    const opened = () => cards.filter((d) => d.open && !d.closest("li").hidden);
    function sync() {
      const count = version.selectedIndex
        ? version.selectedIndex - 1
        : rows.length;
      const breaking = rows
        .slice(0, count)
        .filter((row) => row.dataset.break === "true").length;
      for (const [i, r] of rows.entries())
        r.hidden = i >= count || (check.checked && r.dataset.break !== "true");
      $(".advice").textContent = api.bad
        ? "更新の履歴"
        : !count
          ? "最新の版です"
          : breaking
            ? "事前確認 " + breaking + " 件"
            : "事前の作業なし";
      $(".filter span").textContent = shown().length + " 件・新しい順";
      $(".none").hidden = !!shown().length;
      $(".none").textContent = count
        ? "破壊的変更はありません。チェックを外すと他の更新が読めます。"
        : "これより新しい更新はありません。「指定なし」で全件を読めます。";
      state(
        opened().length
          ? "expanded"
          : check.checked
            ? "filtered"
            : version.selectedIndex
              ? "v" + version.value + " からの更新"
              : "default",
      );
    }
    on(check, "change", sync);
    on(version, "change", sync);
    for (const card of cards) {
      on(card, "toggle", sync);
      on(card.querySelector("summary"), "focus", () => state("focus"));
      on(card.querySelector("summary"), "blur", sync);
    }
    return {
      update: sync,
      pick(id) {
        version.selectedIndex = 0;
        check.checked = id === "filtered";
        cards.forEach((d, i) => (d.open = id === "expanded" && i === 1));
        sync();
        if (id === "focus") $("summary").focus();
      },
      measure: () => ({
        お使いの版: version.selectedOptions[0].textContent,
        表示: shown().length + " 件",
        詳細を開いた版:
          opened()
            .map((c) => c.querySelector("b").textContent)
            .join("、") || "なし",
        直近の日付: shown()[0].querySelector("time").dateTime,
      }),
    };
  },
};
