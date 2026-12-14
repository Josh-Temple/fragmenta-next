import { icon, svg } from "../art.mjs";
const mark = svg(
  "0 0 64 64",
  `<circle cx="32" cy="32" r="32" fill="#194340"/><path d="M14 34a18 18 0 0 1 36 0" fill="#fda975"/><path d="M13 39h38M18 44h28M25 49h14" stroke="#ffce96" stroke-width="3" stroke-linecap="round"/>`,
);
export default {
  fonts: ["FInter", "FArchi"],
  lead: "spacing",
  extra: [
    {
      key: "rate",
      label: "1秒の表示文字数",
      min: 10,
      max: 120,
      step: 5,
      default: 45,
      unit: "字",
    },
  ],
  access:
    "こちらは定型文で会話を再現する模擬画面です。入力欄での変換確定と送信を区別し、読み上げの通知は生成の開始・終了・停止・失敗に絞ります。送信や記録は行いません。",
  html: `<div class="chat">
    <template class="pass">
      <div class="sailing" aria-hidden="true">
       <div><b></b><small>汐見港</small></div>
       <div class="leg">
          ${svg(
            "0 0 128 49",
            `
          <circle cx="80" cy="21" r="20" fill="#ffb588"/>
          <path d="M0 36 20 28 42 36 52 31 80 38 108 30 128 35V48H0Z" fill="#477c75"/>
          <path d="M17 33H105L94 41H29Z" fill="#0b2c2c"/>
          <path d="M28 33V26H41V20H66V14H82L92 26V30H100V33Z" fill="#fff7d8"/>
          <path d="M43 20V10H52L55 20Z" fill="#ff7644"/>
          <path d="M43 10H52V13H43Z" fill="#142632"/>
          <path d="M66 15H83L85 18H66ZM40 22H85V25H40Z" fill="#142632"/>
          <path d="M59 20V5M57 9H64" stroke="#fff3cb" stroke-width="1.6"/>
          <path d="M59 4 68 6 59 8Z" fill="#ff7754"/>
          <path d="M9 39 30 41 90 42 103 38 110 42 73 45H3L20 43Z" fill="#f3f8df"/>
          <path d="M86 8l5 2 4-4M101 14l4 1 4-4" fill="none" stroke="#eaffec" stroke-width="1.2"/>`,
          )}
          <small></small>
       </div>
       <div><b></b><small></small></div>
      </div>
    </template>
    <div class="head">
      <div class="avatar">${mark}</div>
      <div><b>島めぐりの相談室</b><div>模擬応答・外部送信なし</div></div>
      <button class="clear" aria-label="新しい会話を開く">${icon("M14 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8M11 11l8-8 3 3-8 8-5 1z")}<span>新しい会話</span></button>
    </div>
    <div class="window">
      <div class="messages" tabindex="0" role="log" aria-label="会話履歴" aria-live="off" data-box></div>
      <button class="jump" hidden>${icon("M12 3v17M5 13l7 7 7-7", 18)}最新の返答へ</button>
    </div>
    <div class="composer">
      <div class="status"><span role="status"></span><button class="retry" hidden>もう一度生成</button></div>
      <div class="compose">
       <textarea rows="1" aria-label="旅の質問" placeholder="島への行き方を聞く" autocomplete="off" spellcheck="false" maxlength="3000" aria-describedby="sendkeys"></textarea>
       <button class="send">${icon("M12 20V4M5 11l7-7 7 7", 18)}送信</button>
       <button class="stop" hidden><i aria-hidden="true"></i>停止</button>
      </div>
      <div class="samples">
        <button class="long">長い返答を試す</button>
        <label><input type="checkbox" class="fail">次は失敗</label>
        <span id="sendkeys">改行は Shift + Enter</span>
      </div>
    </div>
  </div>`,
  css: `
    .chat {
      --surface: #f8f5ee;
      --sea: #194340;
      --post: #d9ebe3;
      --deep: #254944;
      --rule: #d4d8ce;
      --sides: clamp(14px, 5cqi, 48px);
      background: var(--surface);
    }
    [data-theme="dark"] .chat {
      --surface: #182726;
      --sea: #b6e0d6;
      --post: #284442;
      --deep: #d4eae4;
      --rule: #4c6260;
    }
    .head,
    .head .clear,
    .jump,
    .samples,
    .samples label,
    .compose button,
    .status,
    .copy {
      display: flex;
      gap: 9px;
      align-items: center;
    }
    .head {
      padding: clamp(10px, 2.2cqi, 20px) var(--sides);
      border-bottom: 1px solid var(--rule);
      gap: 14px;
      color: var(--deep);
      font-size: 0.845rem;
      line-height: 1.55;
    }
    .head b {
      display: block;
      font-size: clamp(1.05rem, 3.15cqi, 1.45rem);
      letter-spacing: 0.035em;
    }
    .avatar {
      width: clamp(42px, 7cqi, 60px);
      flex-shrink: 0;
    }
    .head .clear {
      margin-left: auto;
      font-size: 0.9rem;
      font-weight: 650;
      min-width: 44px;
      justify-content: center;
    }
    .window {
      position: relative;
    }
    .messages {
      height: clamp(377px, 47cqi, 418px);
      overflow: auto;
      overflow-anchor: none;
      scrollbar-color: #788884 transparent;
      padding: var(--spacing) var(--sides);
    }
    .work .messages:focus-visible {
      outline-offset: -4px !important;
    }
    .bubble {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: start;
      gap: 5px;
      font-size: 1rem;
    }
    .bubble + .bubble {
      margin-top: var(--spacing);
    }
    .person {
      justify-items: end;
    }
    .who {
      font-size: 0.84rem;
      font-weight: 650;
      color: var(--deep);
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .who svg {
      width: 23px;
    }
    .words {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      max-width: min(96%, 36em);
      line-height: 1.8;
      letter-spacing: 0.02em;
    }
    .person .words {
      background: var(--post);
      color: var(--deep);
      max-width: 89%;
      border-radius: var(--radius) var(--radius) 2px var(--radius);
      padding: 9px 16px;
    }
    .bubble.failed .words {
      color: var(--accent);
      font-weight: 640;
    }
    .bubble.writing .words:after {
      content: "";
      width: 0.54em;
      height: 0.54em;
      border-radius: 100%;
      background: var(--sea);
      display: inline-block;
      margin-left: 0.3em;
    }
    .sailing {
      display: grid;
      align-items: center;
      grid-template-columns: auto minmax(58px, 1fr) auto;
      gap: 6px;
      color: #f9fff8;
      background: #16433f;
      border-radius: var(--radius);
      padding: 10px clamp(11px, 3cqi, 24px);
      margin-top: 4px;
      width: min(100%, 31rem);
    }
    .sailing div:last-child {
      text-align: right;
    }
    .sailing b {
      font:
        695 clamp(1.24rem, 4.95cqi, 1.94rem)/1.2 FInter,
        sans-serif;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
    }
    .sailing small {
      display: block;
      color: #dbefda;
      font-size: 0.92rem;
      margin-top: 4px;
    }
    .leg {
      position: relative;
      text-align: center;
    }
    .leg:before {
      content: "";
      position: absolute;
      top: 35%;
      left: 1%;
      right: 1%;
      border-top: 2px dotted #b5cbbc;
    }
    .leg svg {
      position: relative;
      width: 102px;
      max-width: 90%;
      margin: auto;
      background: #16433f;
    }
    .leg small {
      font-size: 0.85rem;
      margin-top: 1px;
      font-weight: 620;
    }
    .examples {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 14px;
    }
    .examples button {
      font-size: 0.91rem;
      color: var(--deep);
      padding: 7px 12px;
      border-radius: 22px;
      border: 1px solid var(--sea);
    }
    .examples button:hover {
      background: var(--post);
    }
    .copy {
      font-size: 0.85rem;
      justify-self: start;
      color: var(--deep);
      font-weight: 600;
      min-width: 70px;
    }
    .copy:hover,
    .clear:hover,
    .samples button:hover,
    .retry:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .jump {
      position: absolute;
      bottom: 9px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.875rem;
      font-weight: 660;
      background: var(--panel);
      border: 1px solid var(--sea);
      padding: 0 16px;
      border-radius: 30px;
      color: var(--sea);
      white-space: nowrap;
      box-shadow: 0 3px 12px #001e1e25;
    }
    .composer {
      background: var(--panel);
      border-top: 1px solid var(--rule);
      padding: 0 var(--sides) 7px;
    }
    .status {
      font-size: 0.86rem;
      min-height: 45px;
      justify-content: space-between;
      color: var(--deep);
      line-height: 1.5;
      flex-wrap: wrap;
    }
    .status button {
      font-size: 0.875rem;
      font-weight: 670;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .compose {
      display: flex;
      align-items: end;
      border-radius: calc(10px + var(--radius));
      border: 1px solid var(--soft);
      gap: 8px;
      padding: 8px;
    }
    .compose textarea {
      display: block;
      width: 100%;
      background: transparent;
      padding: 9px;
      border: 0;
      line-height: 1.6;
      resize: none;
      max-height: 8em;
    }
    .compose textarea::placeholder {
      color: var(--soft);
      opacity: 1;
    }
    .compose button {
      justify-content: center;
      flex-shrink: 0;
      gap: 5px;
      font-weight: 660;
      font-size: 0.95rem;
      background: var(--sea);
      color: var(--panel);
      height: 44px;
      padding: 0 15px;
      border-radius: calc(6px + var(--radius));
    }
    .compose .stop {
      background: #a22e15;
      color: white;
    }
    .stop i {
      width: 10px;
      height: 10px;
      background: currentColor;
    }
    .samples {
      color: var(--soft);
      font-size: 0.84rem;
      gap: 2px 20px;
      flex-wrap: wrap;
      padding-top: 4px;
    }
    .samples button,
    .samples label {
      min-height: 44px;
      color: var(--sea);
      font-weight: 650;
    }
    #sendkeys {
      margin-left: auto;
    }
    .welcome {
      height: 100%;
      display: grid;
      place-content: center;
      text-align: center;
      color: var(--deep);
    }
    .welcome svg {
      width: 58px;
      margin: 0 auto 14px;
    }
    .welcome b {
      font-size: 1.25rem;
    }
    .welcome p {
      margin: 8px auto 0;
      max-width: 22em;
    }
    @container (max-width:349px) {
      .messages {
        height: 435px;
      }
      .who {
        font-size: 0.8rem;
      }
    }
    @media (forced-colors: active) {
      .sailing {
        border: 1px solid CanvasText;
      }
    }
    [data-bad] .who {
      position: absolute;
      clip-path: inset(50%);
    }
    [data-bad] .retry,
    [data-bad] .stop {
      display: none;
    }
    @container (max-width:550px) {
      .head {
        gap: 9px;
      }
      .head .clear span {
        display: none;
      }
      .samples {
        justify-content: space-between;
      }
      .words {
        font-size: 0.95rem;
      }
      .compose button {
        padding: 0 10px;
      }
      .compose textarea {
        padding-inline: 5px;
      }
      #sendkeys {
        display: none;
      }
      .status {
        gap: 4px;
      }
      .status span {
        max-width: 58%;
        padding-block: 6px;
      }
    }
  `,
  setup: function conversation(api) {
    const { $, on, state, frame } = api;
    const log = $(".messages"),
      input = $("textarea"),
      badge = $(".status span");
    const send = $(".send"),
      retry = $(".retry"),
      stop = $(".stop"),
      fail = $(".fail"),
      jump = $(".jump");
    const first = "汐見港から灯島へ。朝一番の便は？";
    const sample =
      "07:15発の「あかり」です。汐見港のB乗り場から出て、07:50に灯島へ着きます。大人の片道料金は1,280円です。";
    const day = [
      "灯島で過ごす、朝から昼までの一例です。架空の旅程で、時刻や運賃はこの画面の練習用です。",
      "06:50　汐見港へ\n出航の25分前。切符売り場からB乗り場までは屋根のある通路を進みます。船名「あかり」と便名 F-01 を照らし合わせてください。",
      "07:15　出航\n片道は1,280円。35分の船旅です。朝の光を背にして灯台を見るなら、進行方向の左手を探してください。",
      "07:50　灯島に到着\n桟橋の先に小さな市場があります。焼きたてのパンを買って、海沿いの遊歩道へ。灯台までは歩いて20分ほどです。",
      "08:30　岬の灯台\n白い壁の光に目を慣らしたら、足元の古い石積みに注目してください。潮風で削られた線が見えます。",
      "10:00　旧待合所\n漁具を展示する小さな資料室で、朝に渡った海峡を古い海図から探します。雨のときはここでゆっくり過ごせます。",
      "11:30　港で昼食\n市場の隣で日替わりの魚定食を。帰りの便は別の時刻表が必要です。この見本には復路の運航データはありません。",
    ].join("\n\n");
    let composing = false,
      defer = 0,
      follow = true,
      current = null,
      mode = "",
      lastQuestion = "",
      wait = 0;
    const text = () => current?.words.textContent || "";
    function answer(q) {
      if (/長|散歩|旅程|一日|詳し|コース|観光/.test(q)) return day;
      if (/遠浅/.test(q))
        return "遠浅島へは08:30発の「うしお」です。C乗り場から85分、海洋自然観察センター前には09:55着。片道2,460円です。";
      if (/最終|夕|夜/.test(q))
        return "最終便は19:40発の「あかり」です。B乗り場から出て、灯島には20:15に着きます。";
      if (/復路|帰|戻/.test(q))
        return "この見本で案内できるのは汐見港発の片道です。復路の情報は入っていません。";
      if (/朝|料金|灯島|汐見|時間|いくら|費用|何時/.test(q)) return sample;
      return "ここでは架空の船旅に関する定型文を返します。「灯島の朝の便」「遠浅島」「一日の散歩コース」のどれかを試してください。";
    }
    function bottom() {
      follow = true;
      jump.hidden = true;
      log.scrollTop = log.scrollHeight;
    }
    function sync() {
      const active = mode === "streaming";
      send.hidden = active;
      stop.hidden = !active;
      retry.hidden = active || !current || mode === "empty";
      $(".long").disabled = active;
      const label = {
        empty: "最初の質問をどうぞ",
        streaming: "返答を生成中…",
        idle: "返答が届きました",
        error: "返答が届きません",
        stopped: "途中で停止しました",
      };
      badge.textContent = api.bad && active ? "…" : label[mode];
      state(mode === "stopped" ? "生成を停止" : mode);
    }
    function message(person, value = "") {
      const node = document.createElement("div");
      node.className = "bubble" + (person ? " person" : "");
      const who = document.createElement("div"),
        words = document.createElement("div");
      who.className = "who";
      words.className = "words";
      if (!person) who.append($(".avatar svg").cloneNode(true));
      who.append(person ? "あなた" : "島の案内係");
      words.textContent = value;
      node.append(who, words);
      log.append(node);
      return { node, words };
    }
    function ticket(bubble) {
      const { answer, node } = bubble;
      let trip;
      if (answer === sample) trip = ["07:15", "07:50", "灯島", "35 分"];
      else if (answer.startsWith("遠浅島へ"))
        trip = ["08:30", "09:55", "遠浅島", "85 分"];
      else if (answer.startsWith("最終便は"))
        trip = ["19:40", "20:15", "灯島", "35 分"];
      if (!trip) return;
      const pass = $(".pass").content.firstElementChild.cloneNode(true);
      const [from, to] = pass.querySelectorAll("b");
      from.textContent = trip[0];
      to.textContent = trip[1];
      pass.lastElementChild.querySelector("small").textContent = trip[2];
      pass.querySelector(".leg small").textContent = trip[3];
      node.append(pass);
    }
    function finish(next) {
      if (!current) return;
      const { node, words } = current;
      const refocus = api.root.activeElement === stop;
      mode = next;
      node.classList.remove("writing");
      if (next === "error") {
        words.textContent = "応答を取得できませんでした。質問は残っています。";
        node.classList.add("failed");
      } else if (words.textContent) {
        if (next === "idle") ticket(current);
        const copy = document.createElement("button");
        copy.className = "copy";
        copy.textContent = "返答をコピー";
        node.append(copy);
      } else words.textContent = "生成前に停止しました。";
      sync();
      if (follow) bottom();
      if (refocus) retry.focus({ preventScroll: true });
    }
    function write(dt) {
      if (mode !== "streaming") return false;
      wait += dt;
      if (wait < (api.reduced ? 245 : 52)) return true;
      current.elapsed += wait;
      wait = 0;
      if (current.failed) {
        if (current.elapsed < 870) return true;
        finish("error");
        return false;
      }
      const n = Math.floor(
        (Math.max(0, current.elapsed - 220) * api.v.rate) / 1000,
      );
      current.words.textContent = current.answer.slice(0, n);
      if (follow || api.bad) bottom();
      if (n < current.answer.length) return true;
      finish("idle");
      return false;
    }
    function ask(q, again = false) {
      if (!q || mode === "streaming") return;
      $(".welcome")?.remove();
      if (again) current?.node.remove();
      else message(true, q);
      lastQuestion = q;
      current = message(false);
      current.node.classList.add("writing");
      Object.assign(current, {
        elapsed: 0,
        answer: answer(q),
        failed: fail.checked,
      });
      fail.checked = false;
      mode = "streaming";
      wait = 0;
      sync();
      bottom();
      frame(write);
    }
    function newChat() {
      log.replaceChildren();
      input.value = "";
      input.style.height = "";
      current = null;
      lastQuestion = "";
      follow = true;
      jump.hidden = true;
      fail.checked = false;
      mode = "empty";
      const welcome = document.createElement("div");
      welcome.className = "welcome";
      welcome.innerHTML =
        "<b>どの島へ行きますか？</b><p>質問を選ぶか、下の欄に書いてください。</p><div class=examples><button>灯島の朝の便</button><button>遠浅島の料金</button><button>一日の散歩コース</button></div>";
      welcome.prepend($(".avatar svg").cloneNode(true));
      log.append(welcome);
      sync();
    }
    function pick(id) {
      newChat();
      if (id === "empty") {
        input.focus();
        return;
      }
      if (id === "streaming") {
        ask("灯島の朝の散歩コースを詳しく");
        return;
      }
      ask(first);
      if (id === "idle") current.words.textContent = current.answer;
      finish(id);
      log.scrollTop = 0;
    }
    function grow() {
      input.style.height = "auto";
      input.style.height = input.scrollHeight + 2 + "px";
    }
    function submit() {
      if (composing || mode === "streaming") return;
      const q = input.value.trim();
      if (!q) {
        badge.textContent = "質問を入力してください";
        input.focus();
        return;
      }
      input.value = "";
      grow();
      input.focus({ preventScroll: true });
      ask(q);
    }
    on(input, "compositionstart", () => (composing = true));
    on(input, "compositionend", () => {
      composing = false;
      defer = performance.now() + 50;
    });
    on(input, "keydown", (e) => {
      if (
        e.key !== "Enter" ||
        e.shiftKey ||
        composing ||
        e.isComposing ||
        e.keyCode === 229
      )
        return;
      e.preventDefault();
      if (performance.now() >= defer) submit();
    });
    on(input, "input", grow);
    on(send, "click", submit);
    on(stop, "click", () => {
      if (mode === "streaming") finish("stopped");
    });
    on(retry, "click", () => {
      if (current) {
        input.focus({ preventScroll: true });
        ask(lastQuestion, true);
      }
    });
    on(".long", "click", () => {
      input.focus({ preventScroll: true });
      ask("灯島の一日の旅程を詳しく");
    });
    on(".clear", "click", () => {
      newChat();
      input.focus();
    });
    on(
      log,
      "scroll",
      () => {
        follow = log.scrollTop + log.clientHeight >= log.scrollHeight - 12;
        jump.hidden = follow;
      },
      { passive: true },
    );
    on(jump, "click", () => {
      bottom();
      log.focus({ preventScroll: true });
    });
    on(log, "click", async (e) => {
      const example = e.target.closest(".examples button");
      if (example) {
        input.focus({ preventScroll: true });
        ask(example.textContent);
        return;
      }
      const button = e.target.closest(".copy");
      if (!button) return;
      const words = button.closest(".bubble").querySelector(".words");
      try {
        await navigator.clipboard.writeText(words.textContent);
        if (button.isConnected) badge.textContent = "返答をコピーしました";
      } catch {
        if (!button.isConnected) return;
        const selection = window.getSelection(),
          range = document.createRange();
        range.selectNodeContents(words);
        selection.removeAllRanges();
        selection.addRange(range);
        badge.textContent = "返答を選択しました。手動でコピーできます。";
      }
    });
    pick("idle");
    return {
      pick,
      update: sync,
      measure: () => ({
        返答:
          mode === "streaming"
            ? "生成中"
            : mode === "error"
              ? "失敗"
              : mode === "stopped"
                ? "停止"
                : mode === "empty"
                  ? "なし"
                  : "完了",
        表示文字数: mode === "error" ? 0 : Array.from(text()).length,
        末尾の追従: follow ? "オン" : "解除",
        通信: "なし",
      }),
    };
  },
};
