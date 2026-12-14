import { repeat, svg } from "../art.mjs";
const oscillogram = (mode) =>
  svg(
    "0 0 280 84",
    repeat(25, (i) => {
      const d = repeat(84, (j) => {
        const x = 3.5 * j,
          a = (x - 140) / 140;
        const y = mode
          ? 41 +
            30 * Math.sin(4.7 * a + i * 0.21) * Math.cos(3.7 * a) +
            9 * Math.cos(17 * a - i * 0.14)
          : 42 +
            38 *
              Math.sin(7 * a + i * 0.12) *
              (1 - 0.89 * a * a) *
              Math.sin(i * 0.085 + 0.72);
        return (j ? " " : "M") + x + " " + y.toFixed(1);
      });
      return `<path d="${d}" stroke="currentColor" fill="none" opacity=".88" stroke-width="1.15"/>`;
    }),
    'preserveAspectRatio="none"',
  );
const plans = [
  {
    name: "Solo",
    use: "個人制作",
    fee: 980,
    limits: ["毎月 30 音まで", "1人で利用", "WAV・48 kHz"],
  },
  {
    name: "Studio",
    use: "共同制作",
    fee: 2480,
    limits: ["毎月 150 音まで", "最大 5 人で共有", "WAV・48 / 96 kHz"],
  },
];
export default {
  access:
    "月払いと年払いは同じラジオボタンの組です。切り替えた後も金額の単位と支払い総額を確認でき、選んだプランは色以外でも識別できるようにします。",
  fonts: ["FInter", "FArchi"],
  lead: "radius",
  html: `<div class="plans">
    <div class="spread head">
      <h2 lang="en">${svg(
        "0 0 46 46",
        repeat(
          6,
          (i) =>
            `<path d="M${3 + i * 8} ${[17, 8, 1, 14, 6, 17][i]}V${46 - [17, 8, 1, 14, 6, 17][i]}" stroke-width="5" stroke="currentColor"/>`,
        ),
      )}Soundbank</h2>
      <div role="radiogroup" aria-label="支払いの周期">
       <label><input name="bill" value="month" type="radio" checked>月払い</label>
       <label><input name="bill" value="year" type="radio">年払い</label>
      </div>
    </div>
    <div class="pair">
      ${plans
        .map(
          (
            { name, fee, use, limits },
            i,
          ) => `<div class="card" data-box data-month="${fee}">
       <div class="plot"><div><h3 lang="en">${name}</h3><span class="type">${use}</span></div>${oscillogram(i)}</div>
       <div class="inner">
        <p class="sum"><b>¥${fee.toLocaleString("ja-JP")}</b><span>／月・税込</span></p>
        <p class="save">12か月分で ¥${(12 * fee).toLocaleString("ja-JP")}</p>
        <ul>${limits.map((l) => `<li>${l}</li>`).join("")}</ul>
        <button aria-pressed="false" data-index="${i}"><span>${name} を</span>選ぶ</button>
       </div></div>`,
        )
        .join("")}
    </div>
    <p class="terms">税込・自動更新。次回更新日の前日までに解約すると、次の請求はありません。日割り返金はありません。</p>
    <p class="chosen" role="status"></p>
    <p class="demo">選択の練習です。契約も決済もありません。</p>
  </div>`,
  css: `
    .plans {
      --back: #e9e8df;
      --front: #fffdf6;
      --type: #18151d;
      --off: #524f57;
      background: var(--back);
      color: var(--type);
      padding: clamp(12px, 3.9cqi, 34px);
    }
    [data-theme="dark"] .plans {
      --back: #16151c;
      --front: #23222d;
      --type: #f8f7f3;
      --off: #dedbe7;
    }
    .head {
      margin-bottom: calc(1.3 * var(--spacing));
      gap: 10px 16px;
    }
    h2 svg {
      width: 1em;
    }
    h2 {
      display: flex;
      align-items: center;
      gap: 0.28em;
      font:
        880 clamp(1.7rem, 5cqi, 2.5rem)/1.15 FArchi,
        var(--sans);
      letter-spacing: -0.066em;
    }
    [role="radiogroup"] {
      background: var(--front);
      border: 1px solid var(--off);
      border-radius: var(--radius);
      padding: 3px;
      display: flex;
      align-items: center;
    }
    [role="radiogroup"] label {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 44px;
      padding: 4px 11px;
      border-radius: max(0px, var(--radius) - 3px);
      font-size: 0.9rem;
      font-weight: 620;
    }
    [role="radiogroup"] label:has(:checked) {
      background: var(--type);
      color: var(--front);
    }
    input {
      accent-color: var(--front);
      width: 16px;
      height: 16px;
    }
    .pair {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--spacing);
      margin-bottom: var(--spacing);
    }
    .card {
      background: var(--front);
      border-radius: var(--radius);
      display: flex;
      flex-direction: column;
      border: 1px solid var(--off);
      overflow: hidden;
      --tone: #fe694c;
    }
    .card + .card {
      --tone: #9aabfe;
    }
    .plot {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      padding: clamp(12px, 3.2cqi, 27px) 0 clamp(12px, 3.2cqi, 27px) clamp(12px, 3.2cqi, 27px);
      border-bottom: 1px solid var(--off);
      color: #160c1c;
      background: var(--tone);
      gap: 9px;
    }
    .plot svg {
      width: 100%;
      height: clamp(56px, 10cqi, 80px);
    }
    .inner {
      padding: clamp(12px, 3.2cqi, 27px);
      display: flex;
      flex-direction: column;
      align-items: stretch;
      flex: 1;
    }
    h3 {
      font:
        805 clamp(1.45rem, 5cqi, 2.5rem)/1.12 FArchi,
        var(--sans);
      letter-spacing: -0.04em;
    }
    .type {
      font-weight: 600;
      font-size: 0.87rem;
    }
    .sum {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0 9px;
      font-size: 0.88rem;
      margin-top: 0;
      font-weight: 600;
    }
    .sum b {
      font:
        740 clamp(2.2rem, 6.15cqi, 3.1rem) FInter,
        var(--sans);
      letter-spacing: -0.048em;
      font-variant-numeric: tabular-nums;
    }
    .save {
      font-size: 0.85rem;
      color: var(--off);
      min-height: 1.65em;
    }
    ul {
      padding-left: 1.3em;
      margin: var(--spacing) 0;
      font-size: 0.94rem;
      line-height: 1.75;
    }
    button {
      width: 100%;
      margin-top: auto;
      color: var(--front);
      background: var(--type);
      border-radius: max(0px, var(--radius) - 3px);
      font-size: 0.94rem;
      font-weight: 650;
      min-height: 48px;
    }
    button[aria-pressed="true"] {
      background: var(--tone);
      color: #1a1824;
    }
    .terms,
    .demo {
      font-size: 0.86rem;
      color: var(--off);
      line-height: 1.7;
    }
    .chosen:not(:empty) {
      margin: 9px 0;
      font-weight: 650;
    }
    [data-bad] :is(.sum span, .save, .type, .terms) {
      display: none;
    }
    [data-bad] .card button {
      min-height: 26px;
      background: none;
      color: inherit;
      width: fit-content;
      text-decoration: underline;
      font-size: 0.81rem;
    }
    @media (hover: hover) {
      button:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
      }
    }
    @container (max-width:565px) {
      .pair {
        grid-template-columns: 1fr;
      }
      .plot svg {
        height: 40px;
      }
      .plot {
        padding: 7px 0 7px 14px;
      }
      .plot > div {
        display: flex;
        align-items: baseline;
        gap: 7px;
      }
      .type {
        font-size: 0.81rem;
      }
      .pair {
        gap: calc(0.7 * var(--spacing));
        grid-auto-rows: 1fr;
      }
      .inner {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-content: start;
        padding: 10px 13px 13px;
        column-gap: 10px;
      }
      .sum {
        gap: 0 4px;
        grid-column: 1;
      }
      .sum span {
        font-size: 0.81rem;
      }
      .sum b {
        font-size: clamp(1.38rem, 6.65cqi, 1.84rem);
      }
      button {
        grid-row: 1/3;
        grid-column: 2;
        align-self: center;
        width: auto;
        padding: 6px 12px;
        font-size: 0.85rem;
        margin: 0;
        line-height: 1.5;
        max-width: 8.6em;
      }
      ul {
        grid-column: 1/-1;
        grid-row: 3;
      }
      .save {
        min-height: 0;
        font-size: 0.82rem;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0 9px;
        padding: 0;
        list-style: none;
        font-size: 0.84rem;
        margin: calc(var(--spacing) * 0.48) 0 0;
      }
      li:not(:first-child)::before {
        content: "· ";
        font-weight: 800;
      }
      [role="radiogroup"] {
        width: 100%;
      }
      [role="radiogroup"] label {
        flex: 1;
      }
      .head {
        margin-bottom: 12px;
      }
    }
    @container (max-width:337px) {
      .inner {
        padding-inline: 10px;
      }
      .plot > div {
        display: block;
      }
      .plot {
        padding-left: 10px;
      }
      .plot svg {
        height: 48px;
      }
      button {
        max-width: 6.3em;
        padding: 5px 8px;
        min-width: 66px;
      }
      button span {
        display: none;
      }
    }
  `,
  setup: function pricing(api) {
    const { $, all, on, state } = api;
    const annual = $('[value="year"]');
    const cards = all(".card"),
      buttons = all("button");
    const yen = (n) => "¥" + n.toLocaleString("ja-JP");
    const amount = (i) =>
      Number(cards[i].dataset.month) * (annual.checked ? 10 : 1);
    let selected = -1;
    function sync() {
      const unit = annual.checked ? "年" : "月";
      cards.forEach((card, i) => {
        const fee = Number(card.dataset.month);
        const name = card.querySelector("h3").textContent;
        card.querySelector(".sum b").textContent = yen(amount(i));
        card.querySelector(".sum span").textContent = "／" + unit + "・税込";
        card.querySelector(".save").textContent = annual.checked
          ? "月払いより年 " + yen(fee * 2) + " お得"
          : "12か月分で " + yen(fee * 12);
        const prefix = document.createElement("span");
        prefix.textContent = name + (selected === i ? " " : " を");
        const action = selected === i ? "✓ 選択中" : "選ぶ";
        buttons[i].replaceChildren(prefix, action);
        buttons[i].setAttribute("aria-label", prefix.textContent + action);
        buttons[i].setAttribute("aria-pressed", String(i === selected));
      });
      $(".chosen").textContent =
        selected < 0
          ? ""
          : cards[selected].querySelector("h3").textContent +
            "　" +
            unit +
            "払い　" +
            yen(amount(selected)) +
            "（税込）";
      state(selected >= 0 ? "selected" : annual.checked ? "annual" : "default");
    }
    all("input").forEach((el) => on(el, "change", sync));
    buttons.forEach((b, i) => {
      on(b, "click", () => {
        selected = selected === i ? -1 : i;
        sync();
      });
      on(b, "focus", () => state("focus"));
      on(b, "blur", sync);
    });
    return {
      update: sync,
      pick(id) {
        if (id === "default" || id === "annual")
          $(id === "annual" ? '[value="year"]' : '[value="month"]').checked =
            true;
        selected = id === "selected" ? 1 : -1;
        sync();
        if (id === "focus") buttons[0].focus();
      },
      measure: () => ({
        支払周期: annual.checked ? "年払い" : "月払い",
        選択:
          selected === -1
            ? "なし"
            : cards[selected].querySelector("h3").textContent,
        請求額の例: selected === -1 ? "—" : yen(amount(selected)),
        含む月額分: annual.checked ? "10か月" : "1か月",
      }),
    };
  },
};
