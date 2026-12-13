import { crossing, icon } from "../art.mjs";

export default {
  fonts: ["FInter", "FArchi", "FMono"],
  access:
    "入力中に判定を急がず、離脱か明示的な確認で修正方法を伝えます。宛先の存在や受信可否は判定しません。",
  html: `<div class="sea">
    <div class="ticket" data-box>
     <div class="voyage">
       <div class="art">${crossing()}</div>
       <div class="stub">
         <div class="line"><b>海峡連絡船</b><span>最終便</span></div>
         <div class="time">19:40</div>
         <div class="route">汐見港 ${icon("M2 12h19l-6-6M21 12l-6 6")} 灯島</div>
         <div class="gate">B 乗り場　<span>07</span></div>
       </div>
     </div>
     <div class="tear"></div>
     <div class="details">
      <h2>乗船券の受け取り</h2>
      <div class="field">
       <label for="email">メールアドレス<span>必須</span></label>
       <input id="email" type="email" required autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="hint response" placeholder="umi@example.com">
       <span id="hint">半角 @ を使います。例　umi@example.com</span>
       <div id="response" role="status" aria-atomic="true"></div>
      </div>
      <div class="bottom"><span>形式の確認のみ。送信しません。</span>
      <button class="check">形式を確認 ${icon("M5 12h14m-6-6 6 6-6 6")}</button></div>
     </div>
    </div>
   </div>`,
  css: `
    .sea {
      --dock: #0a4573;
      --sheet: #fffdf4;
      --print: #092e4b;
      --line: #9aaba8;
      --muted: #405563;
      --error: #ac2b11;
      --correct: #006544;
      padding: clamp(14px, 5cqi, 40px);
      background: linear-gradient(148deg, #0e6290, #063058 92%);
    }
    .sea:before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        repeating-radial-gradient(
          ellipse at -35% 65%,
          transparent 0 19px,
          #cae7eb28 20px,
          transparent 21px 26px
        ),
        repeating-radial-gradient(
          ellipse at 95% 7%,
          transparent 0 26px,
          #cae7eb14 27px,
          transparent 29px 35px
        );
    }
    [data-theme="dark"] .sea {
      --sheet: #112a43;
      --print: #fff6d9;
      --muted: #d2dae3;
      --error: #ffab92;
      --correct: #7ae1ba;
      background: linear-gradient(141deg, #113452, #071b2d);
    }
    .ticket {
      position: relative;
      max-width: 660px;
      margin: auto;
      filter: drop-shadow(0 1.5cqi 1.8cqi #03132c59);
      color: var(--print);
    }
    .voyage {
      display: grid;
      grid-template-columns: 1.9fr 1fr;
      border-radius: var(--radius) var(--radius) 0 0;
      overflow: hidden;
      background: var(--sheet);
      align-items: stretch;
    }
    .art {
      position: relative;
      min-height: 22cqi;
    }
    .art svg {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .line,
    .route,
    .gate,
    .bottom,
    .check,
    .field label {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .line,
    .gate,
    .bottom {
      justify-content: space-between;
    }
    .stub {
      padding: 2.4cqi 3cqi 1cqi;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .line {
      font-size: clamp(0.84rem, 2cqi, 1rem);
    }
    .line span {
      color: var(--error);
      font-weight: 700;
      font-size: 0.8rem;
    }
    .time {
      font:
        800 clamp(2rem, 6.45cqi, 3.35rem)/1 FArchi,
        var(--sans);
      letter-spacing: -0.03em;
      font-stretch: 95%;
    }
    .route {
      font-size: clamp(0.89rem, 2.45cqi, 1.1rem);
      font-weight: 700;
    }
    .gate {
      font-size: 0.86rem;
      border-top: 1px solid var(--line);
      padding-top: 5px;
    }
    .gate span {
      font: 400 0.88rem var(--mono);
    }
    .tear {
      position: relative;
      background:
        radial-gradient(circle at left center, transparent 0 9px, var(--sheet) 10px) left/51% 100%
          no-repeat,
        radial-gradient(circle at right center, transparent 0 9px, var(--sheet) 10px) right/51%
          100% no-repeat;
      height: 24px;
    }
    .tear:after {
      content: "";
      position: absolute;
      inset: 50% 14px auto;
      border-top: 2px dashed var(--line);
    }
    .details {
      display: grid;
      gap: var(--spacing);
      background: var(--sheet);
      padding: clamp(10px, 2cqi, 24px) clamp(16px, 4.4cqi, 42px) clamp(17px, 4cqi, 32px);
      border-radius: 0 0 var(--radius) var(--radius);
    }
    .details h2 {
      font: 700 clamp(1.12rem, 3.35cqi, 1.5rem)/1.5 var(--book);
    }
    .field {
      display: grid;
      gap: 6px;
      align-content: start;
    }
    .field label {
      font-size: 0.95rem;
      font-weight: 700;
    }
    .field label span {
      color: var(--error);
      font-weight: 600;
      font-size: 0.8rem;
    }
    .field input {
      width: 100%;
      border-radius: calc(0.48 * var(--radius));
      border: 1.5px solid #657986;
      background: var(--panel);
      padding: 12px 15px;
      min-height: 50px;
    }
    .field input[aria-invalid="true"] {
      border: 2px solid var(--error);
      padding: 11px 14px;
    }
    .field input::placeholder {
      color: var(--muted);
      opacity: 0.94;
    }
    #hint,
    .bottom span {
      font-size: 0.84rem;
      line-height: 1.65;
      color: var(--muted);
    }
    #response {
      font-weight: 660;
      line-height: 1.6;
      font-size: 0.93rem;
      color: var(--error);
    }
    /* Keep the next touch target in place when blur triggers validation. */
    #hint,
    #response {
      grid-column: 1;
      grid-row: 3;
    }
    .field:has(#response:not(:empty)) #hint {
      visibility: hidden;
    }
    #response {
      min-height: 1.6em;
    }
    [data-result="valid"] #response {
      color: var(--correct);
    }
    .check {
      background: var(--print);
      color: var(--sheet);
      padding: 10px 17px;
      min-height: 48px;
      justify-content: center;
      font-weight: 700;
      border-radius: calc(0.48 * var(--radius));
    }
    .field input:disabled,
    .check:disabled {
      opacity: 0.63;
    }
    [data-bad] #hint,
    [data-bad] .field label {
      visibility: hidden;
    }
    [data-bad] .field input[aria-invalid="true"] {
      border: 1px solid #bc685c;
      padding: 12px 15px;
    }
    [data-bad] #response {
      font-weight: 400;
      color: var(--muted);
      font-size: 0.86rem;
    }
    @container (max-width:575px) {
      .sea {
        padding: clamp(10px, 3.8cqi, 20px);
      }
      .voyage {
        display: block;
      }
      .art {
        height: clamp(96px, 34cqi, 148px);
        overflow: hidden;
        display: flex;
        align-items: center;
      }
      .art svg {
        height: auto;
        flex-shrink: 0;
      }
      .stub {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 2px 8px;
        align-items: center;
        padding: 12px 16px 2px;
      }
      .line {
        justify-content: start;
        font-size: 0.81rem;
      }
      .time {
        grid-column: 2;
        grid-row: 1 / 3;
        font-size: clamp(1.7rem, 8cqi, 2.55rem);
      }
      .gate {
        display: none;
      }
      .route {
        font-size: 0.91rem;
        gap: 5px;
      }
      .route:after {
        content: "B 乗り場";
        font-size: 0.76rem;
        font-weight: 500;
      }
      .check {
        width: 100%;
      }
      .bottom {
        justify-content: center;
        flex-direction: column-reverse;
      }
      .details {
        padding-top: 4px;
      }
      #hint {
        font-size: 0.88rem;
      }
      #response {
        min-height: 3.2em;
      }
    }
    @container (max-width:330px) {
      .route:after {
        display: none;
      }
      .gate {
        display: block;
        grid-column: 1/-1;
        font-size: 0.79rem;
      }
      .gate span {
        display: none;
      }
      .stub {
        padding-inline: 12px;
      }
    }
    @media (forced-colors: active) {
      .ticket {
        filter: none;
        border: 1px solid CanvasText;
      }
      .field input[aria-invalid="true"] {
        border-style: dashed;
      }
    }
  `,
  setup: function validation(api) {
    const { $, on, state } = api;
    const input = $("#email"),
      button = $(".check"),
      note = $("#response");
    let inspected = false,
      composing = false;
    function reason() {
      if (!input.value) return "メールアドレスを入力してください。";
      if (/[＠．]/.test(input.value))
        return "＠ と ． を半角の @ と . に直してください。";
      if (!input.value.includes("@"))
        return "末尾に @ とドメインを足してください。例　umi@example.com";
      if (input.value.startsWith("@")) return "@ の前に名前を入れてください。";
      if (input.value.indexOf("@") !== input.value.lastIndexOf("@"))
        return "@ は一つにしてください。";
      if (!input.value.split("@")[1].includes("."))
        return "@ の後は example.com のように、点を含むドメインにしてください。";
      if (
        !input.validity.valid ||
        input.value.includes("..") ||
        /^\.|\.@/.test(input.value)
      )
        return "空白や連続した点を除き、半角で入力してください。例　umi@example.com";
      return "";
    }
    function render() {
      const error = reason();
      const checked = inspected && !input.disabled;
      let result = checked ? (error ? "error" : "valid") : "default";
      if (input.disabled) result = "disabled";
      if (input.matches(":focus") && !inspected) result = "focus";
      $(".field").dataset.result = result;
      input.setAttribute(
        "aria-label",
        api.bad ? "メールアドレス" : "メールアドレス 必須",
      );
      input.setAttribute(
        "aria-describedby",
        api.bad || checked ? "response" : "hint response",
      );
      input.setAttribute("aria-invalid", String(checked && !!error));
      input.placeholder = api.bad ? "メールアドレス" : "umi@example.com";
      note.textContent = input.disabled
        ? "この便の受付は終了しました。"
        : !checked
          ? ""
          : error
            ? api.bad
              ? "無効な値"
              : "！ " + error
            : api.bad
              ? "OK"
              : "✓ 形式を確認しました。送信はしていません。";
      state(result);
    }
    function verify() {
      if (!composing) {
        inspected = true;
        render();
      }
    }
    on(input, "compositionstart", () => (composing = true));
    on(input, "compositionend", () => {
      composing = false;
      render();
    });
    on(input, "focus", render);
    on(input, "blur", verify);
    on(input, "input", () => {
      if (!composing) render();
    });
    on(input, "keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) verify();
    });
    on(button, "click", verify);
    return {
      update: render,
      pick(id) {
        button.disabled = input.disabled = id === "disabled";
        if (id === "default") input.value = "";
        if (id === "focus") input.focus();
        if (id === "error") input.value = "umi";
        if (id === "valid") input.value = "umi@example.com";
        inspected = ["error", "valid"].includes(id);
        render();
      },
      measure: () => ({
        形式確認: inspected ? "確認後" : "まだ",
        入力欄: input.value ? "記入あり" : "空欄",
        フォーカス: input.matches(":focus") ? "欄の中" : "欄の外",
        送信: "なし",
      }),
    };
  },
};
