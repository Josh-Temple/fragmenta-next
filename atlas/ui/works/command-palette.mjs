import entries from "../../../docs/requirements/CONTENT_CATALOG.json" with { type: "json" };
import { guide } from "../guide.mjs";
import { icon, repeat, svg } from "../art.mjs";

const rows = entries
  .filter((x) => x.section === "browse")
  .map(({ id, titleJa, aliases }, i) => {
    const g = guide[id];
    const safe = (s) =>
      s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll('"', "&quot;");
    return `<li id="choice-${i}" role="option" aria-selected="false" data-key="${id}" data-alt="${safe(aliases)}" data-summary="${safe(g.action)}">
    <span>${String(i + 1).padStart(2, "0")}</span>
    <div><b>${safe(titleJa)}</b><small lang="en">${g.name}</small></div>
    <em></em><span class="enter" aria-hidden="true">↵</span></li>`;
  })
  .join("");
const fan = svg(
  "0 0 120 120",
  repeat(
    15,
    (i) =>
      `<rect x="32" y="12" width="56" height="96" rx="5" stroke="currentColor" fill="none" stroke-width="2" transform="rotate(${i * 6} 60 60)"/>`,
  ),
);

export default {
  fonts: ["FInter", "FMono", "FArchi"],
  access:
    "入力欄にフォーカスを保ち、選択中の候補IDを aria-activedescendant で渡します。変換中はショートカットを止め、実行と終了で起点に戻します。履歴は画面内だけです。",
  html: `<div class="console">
    <div class="top">
      <div class="brand">${fan}<b>Folio</b><span>UI 索引</span></div>
      <button class="invoke" aria-expanded="true" aria-controls="palette">${icon("M2 6h15M2 12h12M2 18h6M15 17l3 3 5-7", 19)} 早引き <kbd>⌘ K</kbd></button>
    </div>
    <div class="desk">
     <div class="paper" data-box>
       <div class="catalog"><span>UI PATTERNS</span><span class="folio">01 — 30</span></div>
       <div class="symbol">${fan}</div>
       <h2>操作の索引</h2><p class="card-copy">「早引き」で項目を選ぶと、試し方がここに残ります。</p>
       <button class="open">早引きを開く ${icon("M4 12h16m-6-6 6 6-6 6")}</button>
     </div>
     <div id="palette" data-box>
       <div class="query">${icon("M17 10.5A6.5 6.5 0 1 1 4 10.5a6.5 6.5 0 0 1 13 0ZM15 15l6 6", 24)}
       <input type="text" role="combobox" aria-label="項目を検索" aria-autocomplete="list" aria-controls="choices" aria-expanded="true" spellcheck="false" autocomplete="off" placeholder="作品を検索…">
       <button class="close" aria-label="Esc 早引きを閉じる">Esc</button></div>
       <div class="group"><span class="group-title">すべての作品</span><span class="found"></span></div>
       <ul id="choices" role="listbox" aria-label="UI作品">${rows}</ul>
       <div class="empty" hidden><p>一致する作品がありません。</p><button class="again">検索をクリア</button></div>
       <div class="help"><span>↑ ↓　移動</span><span>↵　表示</span><span>Esc　閉じる</span></div>
     </div>
    </div>
    <span class="result sr" role="status"></span>
  </div>`,
  css: `
    .console {
      --screen: #eff2f5;
      --type: #19192a;
      --chip: #272146;
      --violet: #503ad9;
      --quiet: #545272;
      --rule: #bfc1d1;
      color: var(--type);
      background: #292454;
      position: relative;
      letter-spacing: 0.01em;
    }
    .console:before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 2px 2px, #ede5ff33 1px, transparent 1.5px) 0 0/18px
        18px;
      pointer-events: none;
    }
    [data-theme="dark"] .console {
      --screen: #1d1b2e;
      --type: #f2f1ff;
      --chip: #fff;
      --violet: #cabaff;
      --quiet: #c7c3dc;
      --rule: #55536c;
    }
    .top,
    .brand,
    .invoke,
    .open,
    .query,
    .group,
    li,
    .help,
    .catalog {
      display: flex;
      align-items: center;
    }
    .top,
    .group,
    .catalog {
      justify-content: space-between;
    }
    .top {
      padding: clamp(6px, 1.35cqi, 15px) clamp(12px, 4cqi, 32px);
      background: #16152a;
      color: #fff;
      position: relative;
      gap: 6px;
      flex-wrap: wrap;
    }
    .brand {
      gap: 9px;
    }
    .brand b {
      font:
        740 clamp(1.32rem, 4cqi, 2rem)/1 FArchi,
        sans-serif;
      letter-spacing: -0.05em;
    }
    .brand > svg {
      width: clamp(28px, 5cqi, 40px);
      color: #d5ff5c;
    }
    .brand span {
      font-size: 0.85rem;
      font-weight: 550;
      color: #e3e1f3;
      border-left: 1px solid #858295;
      padding-left: 12px;
      margin-left: 4px;
    }
    .invoke {
      padding: 0 6px 0 10px;
      color: #ebe9fd;
      gap: 10px;
      font-size: 0.9rem;
      font-weight: 650;
    }
    kbd {
      font: 500 0.82rem var(--sans);
      border: 1px solid #83809a;
      padding: 2px 5px;
      border-radius: 4px;
    }
    .desk {
      display: grid;
      position: relative;
      place-items: center;
      padding: clamp(13px, 5cqi, 44px);
      min-height: 430px;
    }
    .paper,
    #palette {
      width: min(100%, 530px);
      grid-area: 1/1;
      border-radius: var(--radius);
      overflow: hidden;
      min-width: 0;
    }
    .paper {
      padding: clamp(22px, 4cqi, 52px);
      background: #d8ff66;
      color: #1a162c;
      position: relative;
      box-shadow:
        6px 8px #5d50cf,
        12px 16px #b5abf5;
    }
    .catalog {
      font: 400 0.82rem var(--mono);
      border-bottom: 1px solid;
      padding-bottom: 12px;
    }
    .symbol {
      width: clamp(90px, 19cqi, 145px);
      margin: 20px 0;
      color: #4529ab;
    }
    .paper h2 {
      font-size: clamp(1.4rem, 4.2cqi, 2rem);
      line-height: 1.3;
    }
    .card-copy {
      font-size: 0.96rem;
      margin-block: 12px;
    }
    .open {
      gap: 12px;
      text-decoration: underline;
      text-underline-offset: 5px;
      font-weight: 660;
    }
    .desk:has(#palette:not([hidden])) {
      overflow: clip;
    }
    .desk:has(#palette:not([hidden])) .paper {
      transform: rotate(-8deg) scale(1.035);
      color: transparent;
      max-height: 88%;
    }
    .paper[inert] * {
      visibility: hidden;
    }
    #palette {
      z-index: 1;
      background: var(--screen);
      box-shadow: 0 2cqi 4cqi #100d39a0;
      align-self: center;
    }
    .query {
      gap: 10px;
      padding: 5px var(--spacing);
      border-bottom: 1px solid var(--rule);
    }
    .query svg {
      flex-shrink: 0;
      color: var(--violet);
    }
    .query input {
      background: transparent;
      border: none;
      color: inherit;
      padding: 6px 4px;
      flex: 1;
      min-width: 0;
      font-size: 1rem;
    }
    .query input::placeholder {
      color: var(--quiet);
      opacity: 1;
    }
    .query .close {
      font: 500 0.85rem var(--mono);
      color: var(--quiet);
      min-width: 44px;
    }
    .group {
      color: var(--quiet);
      padding: 11px var(--spacing);
      font-size: 0.82rem;
      font-weight: 600;
    }
    ul {
      list-style: none;
      padding: 2px 8px 8px;
      max-height: clamp(236px, 41cqi, 326px);
      overflow: auto;
      scroll-padding: 6px;
    }
    li {
      gap: 12px;
      padding: 9px max(10px, calc(var(--spacing) - 8px));
      min-height: 60px;
      cursor: pointer;
      position: relative;
      border-radius: calc(var(--radius) * 0.6);
    }
    li > span:first-child {
      font: 400 0.86rem var(--mono);
      color: var(--quiet);
    }
    li > div {
      display: grid;
      line-height: 1.45;
      min-width: 0;
    }
    li b {
      font-size: 0.96rem;
    }
    li small,
    li em {
      font-size: 0.78rem;
      color: var(--quiet);
      font-style: normal;
    }
    li em {
      margin-left: auto;
      flex-shrink: 0;
    }
    li span.enter {
      font-size: 1.5rem;
      line-height: 1;
      visibility: hidden;
    }
    li:hover {
      box-shadow: inset 0 0 0 1px var(--violet);
    }
    li[aria-selected="true"] {
      background: var(--chip);
      color: var(--screen);
      --quiet: #e6e0fa;
    }
    [data-theme="dark"] li[aria-selected="true"] {
      --quiet: #494658;
    }
    li[aria-selected="true"]::before {
      content: "";
      position: absolute;
      left: 0;
      top: 12%;
      height: 76%;
      width: 4px;
      background: #bca3ff;
    }
    li[aria-selected="true"] span.enter {
      visibility: visible;
    }
    .empty {
      padding: 24px var(--spacing);
      min-height: 205px;
    }
    .again {
      color: var(--violet);
      font-weight: 650;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .help {
      border-top: 1px solid var(--rule);
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 5px 18px;
      padding: 12px var(--spacing);
      font-size: 0.825rem;
      color: var(--quiet);
    }
    [data-bad] li[aria-selected="true"] {
      background: #79778223;
      color: inherit;
      --quiet: inherit;
    }
    [data-bad] :is(.close, .help, .empty .again, .enter, .empty p),
    [data-bad] li[aria-selected="true"]::before,
    [data-bad] li[aria-selected="true"] span.enter {
      visibility: hidden;
    }
    @container (max-width:440px) {
      .desk {
        padding: 17px 13px;
        min-height: 0;
      }
      .desk:has(#palette:not([hidden])) .paper {
        transform: rotate(-5deg) scale(0.99);
        box-shadow: 4px 5px #5d50cf;
      }
      .brand span {
        display: none;
      }
      .help {
        justify-content: space-between;
        gap: 4px;
        font-size: 0.76rem;
      }
      li {
        gap: 8px;
      }
      li b {
        font-size: 0.9rem;
      }
      li small {
        font-size: 0.755rem;
      }
      .query {
        gap: 6px;
        padding-inline: 12px 4px;
      }
    }
    @media (forced-colors: active) {
      .paper,
      #palette {
        border: 1px solid CanvasText;
      }
    }
  `,
  setup: function palette(api) {
    const { $, all, on, state } = api;
    const field = $(".query input"),
      list = $("#choices"),
      panel = $("#palette"),
      invoke = $(".invoke");
    const rows = all("li");
    const recent = [];
    let matches = [],
      selected,
      composing = false,
      until = 0,
      executed,
      origin = invoke;
    const normalize = (s) => s.normalize("NFKC").toLowerCase().trim();
    function highlight(row, scroll = true) {
      if (selected) selected.setAttribute("aria-selected", "false");
      selected = row;
      if (!selected) {
        field.removeAttribute("aria-activedescendant");
        return;
      }
      row.setAttribute("aria-selected", "true");
      field.setAttribute("aria-activedescendant", row.id);
      if (!scroll) return;
      const r = row.getBoundingClientRect(),
        rect = list.getBoundingClientRect();
      if (r.top < rect.top) list.scrollTop += r.top - rect.top;
      if (r.bottom > rect.bottom) list.scrollTop += r.bottom - rect.bottom;
    }
    function filter() {
      const q = normalize(field.value);
      const order = [...recent, ...rows.filter((row) => !recent.includes(row))];
      matches = order.filter((row) => {
        const text = normalize(
          [
            row.dataset.alt,
            row.dataset.key,
            row.querySelector("b").textContent,
            row.querySelector("small").textContent,
            row.firstElementChild.textContent,
          ].join(" "),
        );
        return q.split(/\s+/).every((term) => text.includes(term));
      });
      for (const row of order) {
        row.hidden = !matches.includes(row);
        row.querySelector("em").textContent = recent.includes(row)
          ? "最近"
          : "";
      }
      list.replaceChildren(...order);
      list.hidden = !matches.length;
      $(".empty").hidden = !!matches.length;
      list.scrollTop = 0;
      highlight(matches[0]);
      $(".group-title").textContent = q
        ? "候補"
        : recent.length
          ? "最近の項目から"
          : "すべての作品";
      $(".found").textContent = matches.length + "件";
      $(".result").textContent = matches.length + "件の候補";
      state(!matches.length ? "empty" : q ? "filtered" : "open");
    }
    function open(value = "", focus = true) {
      if (panel.hidden && api.root.activeElement === $(".open"))
        origin = $(".open");
      else origin = invoke;
      panel.hidden = false;
      $(".paper").inert = true;
      invoke.setAttribute("aria-expanded", "true");
      field.setAttribute("aria-expanded", "true");
      field.value = value;
      filter();
      if (focus) field.focus();
    }
    function close(ran = false) {
      panel.hidden = true;
      $(".paper").inert = false;
      invoke.setAttribute("aria-expanded", "false");
      field.setAttribute("aria-expanded", "false");
      field.removeAttribute("aria-activedescendant");
      state(ran ? "executed" : "終了");
      origin.focus({ preventScroll: true });
    }
    function execute(row) {
      if (!row || !matches.includes(row)) return;
      executed = row;
      if (recent.includes(row)) recent.splice(recent.indexOf(row), 1);
      recent.unshift(row);
      if (recent.length > 4) recent.pop();
      const name = row.querySelector("b").textContent;
      $(".paper h2").textContent = name;
      $(".folio").textContent = row.firstElementChild.textContent + " / 30";
      $(".card-copy").textContent = row.dataset.summary;
      $(".result").textContent = name + "を開きました";
      close(true);
    }
    on(invoke, "click", () => {
      if (panel.hidden) open();
      else close();
    });
    on(".open", "click", () => open());
    on(".close", "click", () => close());
    on(".again", "click", () => open());
    on(field, "input", (e) => {
      if (!e.isComposing && !composing) filter();
    });
    on(field, "compositionstart", () => (composing = true));
    on(field, "compositionend", () => {
      composing = false;
      until = performance.now() + 45;
      filter();
    });
    const ime = (e) =>
      composing ||
      e.isComposing ||
      e.keyCode === 229 ||
      (e.key === "Enter" && performance.now() < until);
    on(field, "keydown", (e) => {
      if (ime(e)) return;
      const n = matches.length;
      if (["ArrowDown", "ArrowUp"].includes(e.key) && n) {
        e.preventDefault();
        highlight(
          matches[
            (matches.indexOf(selected) + (e.key === "ArrowDown" ? 1 : -1) + n) %
              n
          ],
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        execute(selected);
      }
    });
    on(list, "click", (e) => execute(e.target.closest("li")));
    on(document, "keydown", (e) => {
      if (ime(e) || e.defaultPrevented || !api.visible) return;
      if (e.key === "Escape" && !panel.hidden && api.root.activeElement) {
        e.preventDefault();
        close();
        return;
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === "k"
      ) {
        // At document level an event inside the open ShadowRoot is retargeted
        // to <ui-work>. Do not treat an editor's keystroke as a fresh search.
        const path = e.composedPath();
        if (path.includes(field) || api.root.activeElement === field) {
          e.preventDefault();
          return;
        }
        if (path.some((node) => node.isContentEditable ||
          node.matches?.("input,textarea,select,[role=textbox]"))) return;
        e.preventDefault();
        if (panel.hidden) open();
        else field.focus();
      }
    });
    open("", false);
    return {
      update() {
        if (!panel.hidden) highlight(selected);
      },
      pick(id) {
        open(
          id === "filtered" ? "文字" : id === "empty" ? "砂漠の駅" : "",
          id !== "executed",
        );
        if (id === "executed") execute(selected);
      },
      measure: () => ({
        候補: panel.hidden ? "終了" : matches.length + "件",
        選択行:
          selected && !panel.hidden
            ? selected.firstElementChild.textContent
            : "—",
        最近の項目: recent.length + "件",
        実行した項目: executed?.dataset.key || "—",
      }),
    };
  },
};
