import { svg, icon, repeat } from "../art.mjs";
// A blank proof is distinguishable from a user's image even without colour.
const cover = svg(
  "0 0 180 236",
  `
  <path d="M0 0H180V236H0Z" fill="#fe653d"/>
  <text x="19" y="48" fill="#16173a" font-size="50" letter-spacing="-3.3" font-weight="800" font-family="FArchi,sans-serif">Folio</text>
  <text x="144" y="26" font-size="13" fill="#16173a" font-family="FMono,monospace">07</text>
  <g transform="translate(98 129)" fill="#16173a">
    ${repeat(16, (i) => `<path transform="rotate(${i * 22.5})" d="M-7-70H7L5-16H-5Z"/>`)}
    <circle r="35"/>
    <path stroke="#fff7cc" stroke-width="7" d="M-17 0H17M0-17V17"/>
  </g>
  <path stroke="#16173a" stroke-width="2" d="M20 207H161"/>
  <text x="20" y="224" font-size="12" fill="#16173a" font-family="FMono,monospace">INSERT COVER</text>
`,
);
export default {
  fonts: ["FInter", "FMono", "FArchi"],
  lead: "maxMb",
  access:
    "PNGとJPEGを1枚だけ端末内で確認します。形式・容量・画像の復号を検査します。差し替えの失敗時には前の選択を残し、破棄時にはオブジェクトURLを解放します。サーバー側の検査や送信は含みません。",
  html: `<div class="desk">
     <div class="mast spread"><b>Folio Press</b><span>表紙の準備</span></div>
     <div class="zone">
      <div class="slot" data-box>
        <label class="proof" for="cover-file"><span class="book">
          <span class="art">${cover}</span>
          <img hidden alt="選んだ表紙の端末内プレビュー">
        </span></label>
        <div class="prompt">
        <h2>表紙の画像を選ぶ</h2><p class="drop">ここにドロップもできます</p>
        <p class="limit" id="limit">PNG・JPEG　1枚 ／ 10 MBまで</p>
        <span class="picker">${icon("M4 6h6l2 2h8v12H4zM5 15l4-4 5 4 4-3 2 2")}<span>画像を選択</span><input type="file" id="cover-file" accept="image/png,image/jpeg" aria-label="表紙画像を選択" aria-describedby="limit"></span>
        </div>
      </div>
      <div class="report">
        <div class="spread saved" hidden><b></b><button class="remove">選択を解除</button></div>
        <p class="message" role="status">画像はまだ選ばれていません</p>
        <p class="error" role="alert"></p>
      </div>
      <div class="tests"><button class="sample">見本を使う</button><button class="large">上限超過を試す</button></div>
     </div>
     <p class="private">${icon("M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3", 18)}画像は端末内だけで扱います。</p>
   </div>`,
  css: `
    .desk {
      --paper: #d3d8fe;
      --sheet: #f9f8ef;
      --ink: #182448;
      --blue: #233ca8;
      --hint: #455177;
      --button: #263db4;
      --pad: clamp(12px, 4.3cqi, 38px);
      background: var(--paper);
      color: var(--ink);
      padding: 0 var(--pad);
    }
    [data-theme="dark"] .desk {
      --paper: #191f39;
      --sheet: #212941;
      --ink: #edf0ff;
      --blue: #b8cfff;
      --hint: #b0bee0;
      --button: #485cc8;
    }
    .mast {
      padding: clamp(14px, 3cqi, 26px) 0;
      font-size: 0.92rem;
      font-weight: 600;
    }
    .mast b {
      font:
        870 clamp(1.5rem, 5.1cqi, 2.7rem) FArchi,
        var(--sans);
      letter-spacing: -0.065em;
    }
    .zone {
      background: var(--sheet);
      border-radius: var(--radius);
      padding: clamp(10px, 2.8cqi, 22px);
      box-shadow: 0 3px 0 var(--ink);
    }
    .slot {
      position: relative;
      display: grid;
      grid-template-columns: 48% minmax(0, 1fr);
      align-items: center;
      text-align: center;
      border: 2px dashed var(--blue);
      border-radius: var(--radius);
      transition: background 0.2s;
      overflow: hidden;
    }
    .proof {
      align-self: stretch;
      cursor: pointer;
      display: grid;
      place-items: center;
      background: radial-gradient(circle, #8b8ebc80 1px, transparent 1.2px) center/12px 12px;
      padding: 30px 0;
    }
    .book {
      display: block;
      width: clamp(104px, 24cqi, 196px);
      aspect-ratio: 180/236;
      position: relative;
      isolation: isolate;
      box-shadow:
        1px 1px #282841,
        2px 3px #f7f6eb,
        4px 5px #8a705f,
        6px 7px #fff9e5,
        8px 9px #1c2140,
        14px 15px 14px #25194240;
      transform: rotate(-8deg);
      transition: transform 0.25s;
      background: #f3efd4;
    }
    .book::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        #21172583,
        transparent 3%,
        #fff8e640 5%,
        #13101f30 6%,
        transparent 8%,
        #fff8e610 80%
      );
      pointer-events: none;
    }
    .art,
    .book img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .prompt {
      padding: 22px 12px 22px 0;
    }
    .drop {
      font-size: 0.9rem;
      color: var(--hint);
      margin: 6px auto 0;
    }
    .slot:has(img:not([hidden])) .book {
      transform: rotate(-2deg);
    }
    .slot.drag .book {
      transform: translateY(-4px) rotate(0deg);
    }
    .slot.drag .drop {
      display: none;
    }
    .slot.drag {
      background: var(--paper);
      border-style: solid;
      box-shadow: inset 0 0 0 4px var(--blue);
    }
    .art svg {
      width: 100%;
      height: 100%;
    }
    .slot h2 {
      font-size: clamp(1.14rem, 3.2cqi, 1.6rem);
      line-height: 1.5;
    }
    .limit {
      font-size: 0.9rem;
      color: var(--hint);
      margin: 6px 0 18px;
    }
    .picker {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      gap: 10px;
      background: var(--button);
      color: white;
      min-height: 50px;
      padding: 9px 22px;
      cursor: pointer;
      border-radius: var(--radius);
      font-weight: 660;
    }
    .picker input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
      padding: 0;
    }
    .picker:has(input:focus-visible) {
      outline: 3px solid #0764ff;
      outline-offset: 3px;
    }
    .report {
      padding: 14px 0 6px;
      font-size: 0.92rem;
      text-align: center;
    }
    .message {
      font-weight: 610;
      color: var(--blue);
    }
    .error {
      font-weight: 680;
      color: var(--accent);
      margin-top: 6px;
    }
    .error:empty {
      display: none;
    }
    .saved {
      gap: 0 10px;
      text-align: left;
    }
    .saved b {
      flex: 1;
      min-width: 10em;
      overflow-wrap: anywhere;
    }
    .tests {
      display: flex;
      justify-content: center;
      gap: 0 22px;
      flex-wrap: wrap;
    }
    button {
      font-size: 0.91rem;
      font-weight: 610;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .private {
      display: flex;
      gap: 7px;
      align-items: center;
      justify-content: center;
      color: var(--hint);
      font-size: 0.87rem;
      padding: 15px 0;
    }
    .private svg {
      flex: none;
    }
    [data-bad] .proof {
      pointer-events: none;
      cursor: default;
    }
    [data-bad] .slot :is(.limit, .picker:not(:focus-within)) {
      visibility: hidden;
    }
    [data-bad] .message {
      font-weight: 450;
      color: var(--hint);
    }
    @container (max-width:578px) {
      .slot {
        grid-template-columns: minmax(0, 1fr);
      }
      .prompt {
        padding: 10px 8px 17px;
      }
      .proof {
        padding: 19px 0 22px;
      }
      .limit,
      .drop {
        margin: 2px 0;
        font-size: 0.85rem;
      }
      .picker {
        margin-top: 11px;
      }
      .book {
        width: clamp(97px, 29cqi, 140px);
      }
    }
    @container (max-width:390px) {
      .tests {
        gap: 0 14px;
      }
      .tests button {
        font-size: 0.84rem;
      }
      .limit {
        font-size: 0.82rem;
      }
      .private {
        font-size: 0.8rem;
      }
    }
    @media (forced-colors: active) {
      .work .picker input {
        opacity: 0 !important;
      }
      .picker {
        border: 2px solid ButtonText;
      }
      .picker:has(input:focus-visible) {
        outline-color: Highlight;
      }
    }
  `,
  setup: function covers(api) {
    const { $, on, state, v } = api;
    const slot = $(".slot"),
      field = $("input"),
      image = $("img");
    let entry = null,
      token = 0,
      depth = 0,
      pending = false,
      problem = "",
      drag = false;
    const urls = new Set();
    const limit = () => v.maxMb * 1e6;
    function revoke(url) {
      if (urls.delete(url)) URL.revokeObjectURL(url);
    }
    function sync() {
      const excess = entry && entry.bytes > limit();
      slot.classList.toggle("drag", drag);
      $("h2").textContent = drag
        ? "ここで離してください"
        : entry
          ? "表紙のプレビュー"
          : api.bad
            ? "ここにドロップ"
            : "表紙の画像を選ぶ";
      $(".limit").textContent = "PNG・JPEG　1枚 ／ " + v.maxMb + " MBまで";
      $(".picker span").textContent = entry ? "画像を差し替え" : "画像を選択";
      field.setAttribute(
        "aria-label",
        entry ? "表紙の画像を差し替え" : "表紙の画像を選択",
      );
      $(".drop").textContent = entry
        ? entry.dimensions
        : api.bad
          ? ""
          : "ここにドロップもできます";
      $(".saved").hidden = image.hidden = !entry;
      $(".art").hidden = !!entry;
      $(".saved b").textContent = entry
        ? entry.name +
          "　" +
          (entry.bytes / 1000).toLocaleString("ja-JP", {
            maximumFractionDigits: 1,
          }) +
          " kB"
        : "";
      $(".message").textContent = pending
        ? "画像を確認しています"
        : entry
          ? api.bad
            ? "完了"
            : "端末内で選択済み・未送信"
          : "画像はまだ選ばれていません";
      $(".error").textContent =
        (excess
          ? "選択中の画像は現在の上限を超えています。設定を戻すか、差し替えてください。"
          : problem) +
        (problem && entry && !excess ? " 前の画像を残しています。" : "");
      state(
        drag
          ? "dragover"
          : pending
            ? "確認中"
            : problem || excess
              ? "error"
              : entry
                ? "selected"
                : "idle",
      );
    }
    function begin() {
      pending = true;
      drag = false;
      depth = 0;
      problem = "";
      sync();
      return ++token;
    }
    function fail(message) {
      pending = false;
      problem = message;
      sync();
    }
    async function choose(files, seq = begin()) {
      if (api.signal.aborted || seq !== token) return;
      if (!files || files.length !== 1) {
        fail("画像を1枚ずつ選んでください。");
        return;
      }
      const file = files[0];
      if (file.size > limit()) {
        fail("容量超過です。" + v.maxMb + " MB以下の画像を選んでください。");
        return;
      }
      if (!["image/png", "image/jpeg"].includes(file.type)) {
        fail("対応していない形式です。PNGかJPEGを選んでください。");
        return;
      }
      let url;
      try {
        const b = new Uint8Array(await file.slice(0, 8).arrayBuffer());
        if (seq !== token || api.signal.aborted) return;
        const png = file.type === "image/png";
        if (
          !(png ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255]).every(
            (n, i) => b[i] === n,
          )
        )
          throw Error();
        url = URL.createObjectURL(file);
        urls.add(url);
        const check = new Image();
        check.src = url;
        await check.decode();
        if (seq !== token || api.signal.aborted) {
          revoke(url);
          return;
        }
        if (file.size > limit()) {
          revoke(url);
          fail("上限が変わりました。画像を選び直してください。");
          return;
        }
        if (entry) revoke(entry.url);
        image.src = url;
        entry = {
          url,
          name: file.name,
          bytes: file.size,
          dimensions: check.naturalWidth + " × " + check.naturalHeight + " px",
        };
        pending = false;
        sync();
      } catch {
        if (url) revoke(url);
        if (seq === token && !api.signal.aborted)
          fail("画像を読めませんでした。別のPNGかJPEGを選んでください。");
      }
    }
    function sample() {
      const seq = begin();
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 636;
      const c = canvas.getContext("2d");
      if (!c) {
        fail("見本の生成に失敗しました。画像を選択してください。");
        return;
      }
      c.fillStyle = "#ffc0a6";
      c.fillRect(0, 0, 480, 636);
      c.fillStyle = "#233cab";
      c.font = "bold 142px sans-serif";
      c.fillText("Folio", 32, 150);
      c.save();
      c.translate(244, 365);
      c.fillStyle = "#ee4725";
      for (let i = 0; i < 16; i++) {
        c.rotate(Math.PI / 8);
        c.beginPath();
        c.ellipse(0, 99, 28, 89, 0, 0, 2 * Math.PI);
        c.fill();
      }
      c.restore();
      c.fillStyle = "#213ba4";
      c.font = "bold 28px sans-serif";
      c.fillText("PORTFOLIO                        07", 35, 603);
      canvas.toBlob((blob) => {
        if (blob)
          choose(
            [new File([blob], "Folio-07.png", { type: "image/png" })],
            seq,
          );
        else if (seq === token && !api.signal.aborted)
          fail("見本を作れませんでした。");
      });
    }
    function clear() {
      token++;
      if (entry) revoke(entry.url);
      entry = null;
      field.value = "";
      image.removeAttribute("src");
      pending = drag = false;
      depth = 0;
      problem = "";
      sync();
    }
    on(field, "change", () => {
      if (field.files.length) choose(Array.from(field.files));
      field.value = "";
    });
    on(".remove", "click", () => {
      clear();
      field.focus({ preventScroll: true });
    });
    on(".sample", "click", sample);
    on(".large", "click", () => choose([{ size: limit() + 1 }]));
    on(slot, "dragenter", (e) => {
      e.preventDefault();
      depth++;
      drag = true;
      sync();
    });
    on(slot, "dragover", (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      if (!drag) {
        drag = true;
        sync();
      }
    });
    on(slot, "dragleave", () => {
      depth = Math.max(0, depth - 1);
      if (!depth) {
        drag = false;
        sync();
      }
    });
    on(slot, "drop", (e) => {
      e.preventDefault();
      choose(Array.from(e.dataTransfer.files));
    });
    on(slot, "keydown", (e) => {
      if (e.key === "Escape") {
        drag = false;
        depth = 0;
        sync();
      }
    });
    return {
      update: sync,
      pick(id) {
        if (id === "idle") clear();
        if (id === "dragover") {
          drag = true;
          sync();
        }
        if (id === "selected") sample();
        if (id === "error")
          choose([new File(["example"], "memo.txt", { type: "text/plain" })]);
      },
      dispose() {
        token++;
        for (const url of urls) revoke(url);
      },
      measure: () => ({
        選択: entry ? "1枚" : "なし",
        検査: pending
          ? "確認中"
          : problem || (entry && entry.bytes > limit())
            ? "エラー"
            : entry
              ? "確認済み"
              : "未実施",
        上限: v.maxMb + " MB",
        送信: "なし",
      }),
    };
  },
};
