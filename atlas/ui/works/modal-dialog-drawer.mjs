import { svg, icon, repeat } from "../art.mjs";
const cabin = svg(
  "0 0 500 407",
  `
 <defs>
 <linearGradient id="wall" x2=".1" y2="1"><stop stop-color="#fedda0"/><stop offset="1" stop-color="#d88558"/></linearGradient>
 <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#306b95"/><stop offset=".5" stop-color="#fc9061"/><stop offset=".52" stop-color="#326578"/><stop offset="1" stop-color="#142b42"/></linearGradient>
 <clipPath id="port"><circle cx="320" cy="135" r="89"/></clipPath>
 </defs>
 <path fill="url(#wall)" d="M0 0h500v407H0z"/>
 ${repeat(11, (i) => `<path d="M${i * 47} 0v340" stroke="#985733" opacity=".2" stroke-width="2"/>`)}
 <path d="M0 0h147l-12 302L0 340Z" fill="#802e29"/>
 <path d="M0 0h119L109 333H0" fill="#9f4534"/>
 <path d="M122 0l24 0-1 365h-38z" fill="#3c2230"/>
 <circle cx="320" cy="140" r="105" fill="#7e402e"/>
 <circle cx="320" cy="135" r="105" fill="#173043"/>
 <circle cx="320" cy="135" r="89" fill="url(#twilight)"/>
 <g clip-path="url(#port)">
   <circle cx="350" cy="110" r="28" fill="#ffdf95"/>
   <path d="M212 117l99 11 9 12-120-1Zm278-34-82 22-64 27 97 4z" fill="#304760"/>
   ${repeat(13, (i) => `<path d="M${330 + Math.sin(i) * 12} ${139 + i * 6}h${26 + i}" stroke="#ffd077" stroke-width="2"/>`)}
   <g class="closed"><path fill="#985636" d="M214 26h242v221H214z"/>${repeat(13, (i) => `<path d="M203 ${34 + i * 16}h220" stroke="#df9a62" stroke-width="12"/>`)}</g>
 </g>
 ${repeat(10, (i) => `<circle cx="320" cy="39" r="3" fill="#d39162" transform="rotate(${i * 36} 320 135)"/>`)}
 <path d="M0 198h180v122H0Z" fill="#854336"/>
 <path d="M0 203h174v105H0z" fill="#462932"/>
 <path d="M0 294q90-61 192-29l264 24 44 49v69H0Z" fill="#f3d8b0"/>
 <path d="M0 375l181-89 319 50v71H0Z" fill="#fff3d4"/>
 <path d="M41 279q5-65 26-67l115 12q17 2 12 37l-34 22z" fill="#fff3d4"/>
 <path d="M196 272 95 342l39 65h366v-98z" fill="#237576"/>
 <path d="m113 332 387 37v38H130z" fill="#164a5b"/>
 <path d="M336 288l-98 59 12 60h136l-4-50 85-53Z" fill="#dc5028"/>
 <path d="m236 346 147 13 3 48H248Z" fill="#ad3c28"/>
 <path d="M304 407l-10-62M323 407l-11-62" stroke="#fca45e" stroke-width="5"/>
 <path d="M0 0h8v166H0ZM67 0h7v79h-7" fill="#381f27"/>
 <path d="M34 134l15-63h43l15 63Z" fill="#ffebad"/>
 <ellipse cx="70" cy="134" rx="36" ry="7" fill="#fffacb"/>
 `,
  'preserveAspectRatio="xMidYMid slice"',
);
const choices = [
  ["窓側個室", "1名・海側の丸窓", 9200],
  ["内側個室", "1名・窓なし", 7600],
];
export default {
  fonts: ["FArchi", "FInter"],
  lead: "radius",
  access:
    "dialog.showModal() で背後を操作対象から外し、Escape と閉じるボタンで編集前の値を保ちます。確定しても実際の予約や決済は行いません。",
  html: `<div class="trip">
    <div class="mast spread"><b>${icon("M3 17q6-6 18-4C14 13 6 9 9 3c-8 4-2 13 7 15M3 21h18", 30)}NIGHT LINE</b><span>乗船の準備</span></div>
    <div class="booking" data-box>
      <div class="art">${cabin}</div>
      <div class="bill">
       <div class="when">12月18日（金）　22:30 発</div>
       <h2>南埠頭 → 北の浦</h2>
       <p class="room">窓側個室</p>
       <p class="cost">¥9,200</p>
       <p>大人 1名・片道・税込</p>
       <button class="action edit" aria-haspopup="dialog">客室を変更</button>
      </div>
    </div>
    <div class="foot spread"><button class="drawer" aria-haspopup="dialog">${icon("M3 4h18v16H3zM14 4v16", 19)}横から開く</button><span role="status">架空の予約です</span></div>
    <dialog aria-labelledby="cabin-title" aria-describedby="check">
      <div class="bar spread"><h3 id="cabin-title">客室の変更</h3><button class="dismiss" aria-label="閉じる">${icon("M5 5l14 14M19 5 5 19", 19)}<span>閉じる</span></button></div>
      <fieldset><legend>客室を選択</legend>
        ${choices.map(([name, desc, fee], i) => `<label><input type="radio" name="room" value="${i}" data-fee="${fee}"><span><b>${name}</b><small>${desc}</small></span><strong>¥${fee.toLocaleString("ja-JP")}</strong></label>`).join("")}
      </fieldset>
      <p id="check">1名分の片道料金（税込）です。実際の予約には影響しません。</p>
      <div class="row"><button class="minor cancel">戻る</button><button class="action apply">変更を確定</button></div>
    </dialog>
   </div>`,
  css: `
    .trip {
      --bg: #fbf4e3;
      --ink: #3b2732;
      --soft: #71534c;
      --accent: #9b361f;
      --ui: #95361f;
      --on: #fff;
      --panel: #fffcf6;
      --line: #c6ac8b;
      --in: clamp(14px, 4.3cqi, 38px);
      background: var(--bg);
      color: var(--ink);
      padding: 0 var(--in);
    }
    [data-theme="dark"] .trip {
      --bg: #221d26;
      --ink: #fff1de;
      --soft: #f5d6b3;
      --accent: #ffae85;
      --ui: #ffb28a;
      --on: #351606;
      --panel: #30252c;
      --line: #805944;
    }
    .mast,
    .foot {
      padding: calc(var(--spacing) * 1.3) 0;
      font-size: 0.91rem;
      font-weight: 600;
    }
    .mast b,
    .drawer,
    .dismiss {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .mast b {
      font:
        780 clamp(1.14rem, 3.4cqi, 1.65rem) FArchi,
        var(--sans);
      letter-spacing: 0.035em;
    }
    .mast svg {
      color: var(--accent);
    }
    .booking {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      background: var(--panel);
      overflow: hidden;
      border-radius: var(--radius);
      border: 1px solid var(--line);
    }
    .art {
      position: relative;
      min-height: 345px;
      overflow: hidden;
    }
    .art svg {
      position: absolute;
      width: 100%;
      height: 100%;
    }
    .closed {
      display: none;
    }
    .inside .closed {
      display: block;
    }
    .bill {
      align-self: center;
      padding: clamp(16px, 4cqi, 34px);
    }
    .when,
    .bill p {
      font-size: 0.9rem;
      color: var(--soft);
    }
    h2 {
      font: 700 clamp(1.32rem, 3.72cqi, 1.98rem) var(--book);
      padding: 6px 0 var(--spacing);
      border-bottom: 1px solid var(--line);
    }
    .bill .room {
      font-weight: 650;
      color: var(--ink);
      font-size: 1.1rem;
      margin-top: var(--spacing);
    }
    .bill .cost {
      font:
        720 clamp(1.78rem, 4.8cqi, 2.64rem) FArchi,
        var(--sans);
      color: var(--ink);
      margin: 3px 0;
    }
    .edit {
      width: 100%;
      min-height: 50px;
      margin-top: calc(var(--spacing) * 1.4);
    }
    .foot {
      padding-block: calc(var(--spacing) * 0.75);
      font-size: 0.86rem;
      color: var(--soft);
    }
    .drawer {
      text-decoration: underline;
      text-underline-offset: 4px;
      color: var(--accent);
    }
    dialog {
      color: var(--ink);
      background: var(--panel);
      width: min(92vw, 470px);
      max-width: 100%;
      max-height: calc(100dvh - 16px);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: clamp(14px, 4vw, 28px);
      overscroll-behavior: contain;
      position: fixed;
      inset: 0;
      margin: auto;
      box-shadow: 0 16px 72px #20111433;
    }
    dialog::backdrop {
      background: #1b1326a3;
    }
    dialog[open] {
      animation: arrive 0.22s ease-out;
    }
    @keyframes arrive {
      from {
        opacity: 0.75;
        transform: translate(var(--dx, 0px), var(--dy, 10px));
      }
    }
    dialog[data-format="drawer"] {
      --dx: 44px;
      --dy: 0;
      margin-right: 0;
      width: min(92vw, 388px);
      height: 100dvh;
      max-height: 100dvh;
      border-radius: var(--radius) 0 0 var(--radius);
      padding-top: max(1rem, env(safe-area-inset-top));
    }
    dialog[data-format="mobile-sheet"] {
      --dy: 40px;
      margin-bottom: 0;
      width: min(100vw, 510px);
      border-radius: var(--radius) var(--radius) 0 0;
      padding-bottom: max(18px, env(safe-area-inset-bottom));
    }
    dialog .bar {
      border-bottom: 1px solid var(--line);
      padding-bottom: 8px;
      margin-bottom: var(--spacing);
    }
    h3 {
      font-size: 1.2rem;
    }
    .dismiss {
      min-width: 44px;
      justify-content: center;
      font-weight: 620;
      font-size: 0.93rem;
    }
    fieldset {
      border: 0;
      min-width: 0;
      padding: 0;
      display: grid;
      gap: 10px;
    }
    legend {
      font-size: 0.93rem;
      font-weight: 650;
      padding: 0 0 8px;
    }
    dialog label {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 12px;
    }
    dialog label:has(input:checked) {
      box-shadow: inset 0 0 0 2px var(--ui);
    }
    dialog strong {
      margin-left: auto;
      font-size: 1.12rem;
    }
    dialog small {
      display: block;
      color: var(--soft);
      font-size: 0.85rem;
    }
    dialog p {
      margin: var(--spacing) 0;
      color: var(--soft);
      font-size: 0.9rem;
      line-height: 1.68;
    }
    dialog .action {
      flex: 1;
    }
    [data-bad] dialog::backdrop {
      background: #18131517;
    }
    [data-bad] .dismiss span {
      display: none;
    }
    [data-bad] .dismiss svg {
      width: 13px;
    }
    [data-bad] .apply {
      background: var(--panel);
      color: var(--ink);
      border: 1px solid var(--soft);
    }
    @container (max-width:580px) {
      .mast {
        font-size: 0.83rem;
        padding: 14px 0;
      }
      .mast svg {
        width: 22px;
      }
      .booking {
        grid-template-columns: 1fr;
      }
      .art {
        min-height: clamp(188px, 62cqi, 285px);
      }
      .art svg {
        height: 100%;
        inset: 0;
      }
      .bill .room,
      .bill .cost {
        display: inline-block;
        margin-inline-end: 15px;
      }
      .foot {
        font-size: 0.8rem;
        gap: 5px;
      }
    }
    @media (max-width: 355px) {
      dialog strong {
        font-size: 1rem;
      }
      dialog label {
        padding: 9px;
        gap: 7px;
      }
      dialog small {
        font-size: 0.79rem;
      }
    }
  `,
  setup: function cabins(api) {
    const { $, all, on, state } = api;
    const dialog = $("dialog"),
      edit = $(".edit"),
      side = $(".drawer"),
      rooms = all("input");
    const title = (i) =>
      rooms[i].closest("label").querySelector("b").textContent;
    let saved = 0,
      origin = edit,
      auto = false;
    function layout() {
      if (auto)
        dialog.dataset.format =
          Math.min(innerWidth, api.stage.clientWidth) <= 480
            ? "mobile-sheet"
            : "modal";
      state(dialog.open ? dialog.dataset.format : "closed");
    }
    function open(format, opener = edit) {
      if (dialog.open) return;
      auto = format === "auto";
      origin = opener;
      rooms[saved].checked = true;
      dialog.dataset.format = format;
      layout();
      dialog.showModal();
      rooms[saved].focus({ preventScroll: true });
      layout();
    }
    function close(confirm = false) {
      if (!dialog.open) return;
      if (confirm) {
        saved = rooms.findIndex((el) => el.checked);
        $(".room").textContent = title(saved);
        $(".cost").textContent = rooms[saved]
          .closest("label")
          .querySelector("strong").textContent;
        $(".art").classList.toggle("inside", saved === 1);
        $(".foot span").textContent = title(saved) + "を選択（見本）";
      } else {
        rooms[saved].checked = true;
        $(".foot span").textContent = "変更を取り消しました";
      }
      dialog.close();
      state("closed");
      origin.focus({ preventScroll: true });
    }
    on(edit, "click", () => open("auto"));
    on(side, "click", () => open("drawer", side));
    on(".apply", "click", () => close(true));
    on(".cancel", "click", () => close());
    on(".dismiss", "click", () => close());
    on(dialog, "cancel", (e) => {
      e.preventDefault();
      close();
    });
    on(dialog, "keydown", (e) => {
      if (e.key !== "Tab") return;
      const first = $(".dismiss"),
        last = $(".apply");
      const el = api.root.activeElement;
      if (e.shiftKey && el === first) {
        e.preventDefault();
        last.focus();
      }
      if (!e.shiftKey && el === last) {
        e.preventDefault();
        first.focus();
      }
    });
    on(window, "resize", layout);
    api.resize(api.stage, layout);
    return {
      update: layout,
      dispose() {
        if (dialog.open) dialog.close();
      },
      pick(id) {
        if (id === "closed") {
          close();
          return;
        }
        open(id, id === "drawer" ? side : edit);
      },
      measure() {
        const room = rooms.findIndex((r) => r.checked);
        return {
          位置: dialog.open ? dialog.dataset.format : "閉じています",
          変更候補: dialog.open ? title(room) : "—",
          確定済み: title(saved),
          戻り先: origin.textContent.trim(),
        };
      },
    };
  },
};
