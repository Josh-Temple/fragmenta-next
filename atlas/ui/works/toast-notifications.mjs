import { icon } from "../art.mjs";
export default {
  fonts: ["FArchi", "FInter", "FMono"],
  lead: "spacing",
  extra: [
    {
      key: "seconds",
      label: "通知を残す時間",
      min: 3,
      max: 20,
      step: 1,
      default: 8,
      unit: "s",
    },
  ],
  access:
    "通知へ強制移動せず、成功と注意には status、失敗には alert を使います。手で閉じられ、操作中と画面外では時間を止めます。失敗は改善例で自動消去しません。",
  html: `<div class="studio">
   <div class="headline spread"><b>${icon("M2 6v12M7 2v20M12 8v8M17 4v16M22 9v6", 25)}CUE</b><span>音源の書き出し練習</span></div>
   <div class="editor">
    <div class="spread"><h2>航路チャイム.wav</h2><span>48 kHz　MONO</span></div>
    <div class="timeline">
      <svg viewBox="0 0 640 106" preserveAspectRatio="none" aria-label="3秒の合成音のピーク波形" role="img">
       <path stroke="currentColor" opacity=".4" d="M0 53H640M213 0v106M427 0v106"/>
       <path fill="none" class="wave" stroke="currentColor" stroke-width="2.8"/>
      </svg>
      <div class="head"></div>
    </div>
    <div class="scale"><span>00:00</span><span>01</span><span>02</span><span>03 s</span></div>
    <div class="spread tools">
      <button class="play" aria-pressed="false">${icon("M6 3v18l15-9z", 19)}<span>試聴</span></button>
      <label>結果<select><option value="success">成功</option><option value="warning">注意</option><option value="error">エラー</option></select></label>
      <button class="mix">書き出しを試す</button>
    </div>
    <p>試聴は合成音です。書き出しは模擬で、ファイルを作りません。</p>
   </div>
   <div class="shelf">
    <div class="history spread"><span>直近の結果</span><span class="last">書き出し完了</span></div>
    <div class="toast" data-type="success" data-box>
      <div class="message">
       <div class="symbol" aria-hidden="true">✓</div>
       <div class="copy"><b>書き出し完了</b><p>航路チャイム.wav を書き出しました。</p></div>
       <button class="close" aria-label="通知を閉じる">${icon("M5 5l14 14M19 5 5 19", 20)}</button>
      </div>
      <div class="remaining"><i></i></div>
    </div>
    <div class="manage spread">
     <button class="pause" aria-pressed="false">自動消去を止める</button>
     <button class="resend">もう一度表示</button>
    </div>
    <div role="status" class="sr"></div><div role="alert" class="sr"></div>
   </div>
  </div>`,
  css: `
    .studio {
      --console: #211f27;
      --pad: clamp(13px, 4.6cqi, 46px);
      background: var(--console);
      color: #f5f1ff;
    }
    .headline {
      padding: clamp(12px, 2cqi, 18px) var(--pad);
      border-bottom: 1px solid #56515e;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .headline b,
    .play,
    .tools label {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .headline b {
      font:
        850 clamp(1.44rem, 3.5cqi, 1.92rem) FArchi,
        var(--sans);
      letter-spacing: -0.042em;
    }
    .headline svg {
      color: #ccabff;
    }
    .editor {
      padding: var(--spacing) var(--pad);
    }
    .editor .spread:first-child {
      font: 400 0.82rem var(--mono);
      color: #d2cadf;
    }
    h2 {
      font: 660 clamp(1rem, 2.39cqi, 1.26rem) var(--sans);
      color: #fff;
    }
    .timeline {
      position: relative;
      margin-top: var(--spacing);
      color: #c3a4fc;
      background:
        repeating-linear-gradient(90deg, #ffffff0c 0px 1px, transparent 1px 4.1667%), #0f0e16;
      border-radius: calc(var(--radius) * 0.5);
      overflow: hidden;
    }
    .timeline svg {
      width: 100%;
      height: clamp(84px, 16cqi, 132px);
    }
    .head {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #ff9962;
      left: 0;
    }
    .scale {
      display: flex;
      justify-content: space-between;
      font: 400 0.77rem var(--mono);
      color: #d2cadf;
      padding: 5px 0 10px;
    }
    .tools {
      justify-content: flex-start;
      gap: 8px 15px;
    }
    .play,
    .mix,
    .tools label {
      font-size: 0.92rem;
      font-weight: 630;
    }
    .play {
      min-width: 70px;
    }
    .play[aria-pressed="true"] {
      color: #ffbe94;
    }
    .tools label {
      margin-left: auto;
    }
    select {
      background: #312e39;
      color: #fff;
      border-color: #a39aa9;
      font-weight: 650;
      padding: 8px;
    }
    .mix {
      background: #ceb3ff;
      color: #211729;
      min-height: 46px;
      padding: 8px 20px;
      border-radius: var(--radius);
    }
    .editor p {
      color: #d2cadf;
      font-size: 0.83rem;
      margin-top: 9px;
    }
    .shelf {
      background: #eeebf3;
      color: #221f2c;
      padding: 12px var(--pad) 8px;
    }
    [data-theme="dark"] .shelf {
      background: #33323c;
      color: #f5f2ff;
    }
    .history {
      font-size: 0.9rem;
      font-weight: 620;
      min-height: 34px;
    }
    .last {
      font-size: 0.83rem;
      font-weight: 500;
    }
    .studio .toast[hidden] {
      display: block !important;
      visibility: hidden;
    }
    .toast {
      --tone: #11684b;
      position: relative;
      margin: 8px auto 2px;
      background: #fff;
      color: #181824;
      border: 1px solid var(--tone);
      border-left-width: 7px;
      border-radius: var(--radius);
      overflow: hidden;
    }
    .toast[data-type="error"] {
      --tone: #b02415;
    }
    .toast[data-type="warning"] {
      --tone: #865000;
    }
    .message {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 12px;
      align-items: start;
      padding: var(--spacing) 6px var(--spacing) var(--spacing);
    }
    .symbol {
      display: grid;
      place-items: center;
      color: white;
      background: var(--tone);
      border-radius: 50%;
      width: 29px;
      aspect-ratio: 1;
      font-weight: 790;
    }
    .copy b {
      color: var(--tone);
      font-size: 1.02rem;
    }
    .copy p {
      font-size: 0.94rem;
    }
    .close {
      align-self: center;
      display: grid;
      place-items: center;
      width: 44px;
    }
    .remaining {
      background: #e2e3e7;
      height: 4px;
    }
    .remaining i {
      display: block;
      transform-origin: left;
      width: 100%;
      height: 100%;
      background: var(--tone);
    }
    .manage {
      gap: 3px 8px;
    }
    .manage button {
      font-weight: 650;
      font-size: 0.885rem;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    [data-bad] .toast {
      border-left-width: 1px;
    }
    [data-bad] :is(.close, .symbol, .copy b, .pause, .last) {
      display: none;
    }
    [data-bad] .message {
      display: block;
    }
    @container (max-width:495px) {
      .mix {
        width: 100%;
      }
      .copy p {
        font-size: 0.9rem;
      }
      .message {
        padding: 13px 4px 13px 9px;
        gap: 7px;
      }
      .manage button {
        font-size: 0.82rem;
      }
      .symbol {
        width: 24px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .remaining {
        display: none;
      }
    }
    @media (forced-colors: active) {
      .remaining i {
        background: Highlight;
      }
    }
  `,
  setup: function notification(api) {
    const { $, on, state, frame, v } = api;
    const messages = {
      success: [
        $(".symbol").textContent,
        $(".copy b").textContent,
        $(".copy p").textContent,
      ],
      warning: [
        "!",
        "空き容量に注意",
        "残りは 2 MB です。次の録音の前に空きを確認してください。",
      ],
      error: [
        "×",
        "書き出し失敗",
        "保存先に空きがありません。元の音源は残っています。",
      ],
    };
    const toast = $(".toast"),
      select = $("select"),
      pause = $(".pause"),
      play = $(".play");
    const samples = new Float32Array(48000 * 3);
    const { exp, sin, PI } = Math;
    // The 160 bars are actual peak amplitudes of the same three-second clip.
    let path = "";
    for (let i = 0; i < 160; i++) {
      let peak = 0;
      for (let j = i * 900; j < (i + 1) * 900; j++) {
        const seconds = j / 48000;
        let level = 0;
        for (const [k, hz] of [523.25, 659.25, 783.99, 523.25].entries()) {
          const dt = seconds - 0.56 * k;
          if (dt < 0) continue;
          level +=
            (sin(2 * PI * dt * hz) + sin(4 * PI * dt * hz) * 0.34) *
            exp(-dt * 3.32) *
            Math.min(1, 72 * dt) *
            0.14;
        }
        samples[j] = level * Math.min(1, (3 - seconds) * 11);
        peak = Math.max(peak, Math.abs(samples[j]));
      }
      const h = Math.min(50, peak * 272);
      path += "M" + (i * 4 + 2) + " " + (53 - h) + "v" + 2 * h;
    }
    $(".wave").setAttribute("d", path);
    let audio = null,
      elapsed = 0,
      type = "success",
      held = false,
      over = false,
      focused = false;
    const limit = () => (api.bad ? 2500 : v.seconds * 1000);
    function reason() {
      if (toast.hidden) return "閉じています";
      if (api.bad) return "";
      if (held) return "手動";
      if (focused) return "フォーカス";
      if (over) return "ポインター";
      if (type === "error") return "エラーを保持";
      return "";
    }
    function sync() {
      const timed = type !== "error" || api.bad;
      $(".remaining").hidden = !timed || api.reduced;
      pause.hidden = toast.hidden || !timed;
      pause.textContent = held ? "自動消去を再開" : "自動消去を止める";
      pause.setAttribute("aria-pressed", String(held));
      state(
        toast.hidden
          ? "通知を閉じた"
          : !api.bad && (held || over || focused) && timed
            ? "paused"
            : type,
      );
      if (audio || !reason()) frame(tick);
    }
    function close() {
      const reset =
        api.root.activeElement === $(".close") ||
        api.root.activeElement === pause;
      toast.hidden = true;
      over = focused = held = false;
      sync();
      if (reset) $(".resend").focus({ preventScroll: true });
    }
    function show(id, hold = false) {
      type = select.value = id;
      held = hold;
      const [symbol, title, text] = messages[id];
      $(".symbol").textContent = symbol;
      $(".copy b").textContent = title;
      $(".copy p").textContent = text;
      $(".last").textContent = title;
      toast.hidden = false;
      toast.dataset.type = id;
      elapsed = 0;
      $(".remaining i").style.transform = "scaleX(1)";
      const error = id === "error";
      $('[role="status"]').replaceChildren(error ? "" : title + "。" + text);
      $('[role="alert"]').replaceChildren(error ? title + "。" + text : "");
      sync();
    }
    function stop() {
      const session = audio;
      audio = null;
      session?.close().catch(() => {});
      $(".play span").textContent = "試聴";
      play.setAttribute("aria-pressed", "false");
      $(".head").style.left = "0";
    }
    function tick(dt) {
      if (audio && !api.reduced)
        $(".head").style.left =
          Math.min(100, (audio.currentTime / 3) * 100) + "%";
      if (!reason()) {
        elapsed += dt;
        $(".remaining i").style.transform =
          "scaleX(" + Math.max(0, 1 - elapsed / limit()) + ")";
        if (elapsed >= limit()) close();
      }
      return Boolean((audio && !api.reduced) || !reason());
    }
    on(play, "click", () => {
      if (audio) {
        stop();
        return;
      }
      try {
        const ctx = (audio = new AudioContext());
        const buffer = ctx.createBuffer(1, samples.length, 48000);
        buffer.copyToChannel(samples, 0);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => {
          if (ctx === audio) stop();
        };
        source.start();
        $(".play span").textContent = "停止";
        play.setAttribute("aria-pressed", "true");
        frame(tick);
      } catch {
        stop();
        $(".last").textContent = "試聴を開始できません";
      }
    });
    on(".mix", "click", () => show(select.value));
    on(".resend", "click", () => show(type));
    on(".close", "click", close);
    on(pause, "click", () => {
      held = !held;
      sync();
    });
    on(toast, "pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        over = true;
        sync();
      }
    });
    on(toast, "pointerleave", () => {
      over = false;
      sync();
    });
    on(toast, "focusin", () => {
      focused = true;
      sync();
    });
    on(toast, "focusout", () => {
      focused = false;
      sync();
    });
    show(type);
    return {
      pick(id) {
        show(id === "paused" ? "success" : id, id === "paused");
      },
      update: sync,
      dispose: stop,
      visibility(live) {
        if (!live && audio) stop();
      },
      measure: () => ({
        直近: messages[type][1],
        残り時間: toast.hidden
          ? "—"
          : type === "error" && !api.bad
            ? "手で閉じる"
            : (Math.max(0, limit() - elapsed) / 1000).toFixed(1) + " 秒",
        停止理由: !api.visible ? "画面外" : reason() || "進行中",
        通知先: type === "error" ? "alert" : "status",
      }),
    };
  },
};
