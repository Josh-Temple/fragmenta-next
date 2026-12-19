import { icon, svg } from "../art.mjs";
const ferry = svg(
  "0 0 60 60",
  `<path fill="currentColor" d="M24 4h12v7h10v12l-5-2v-5H19v5l-5 2V11h10ZM4 31l26-10 26 10-6 15c-8-1-11-7-11-7-3 4-6 6-9 6s-6-2-9-6c0 0-5 6-11 7zM4 50q9 1 17-5 10 9 18 0 6 5 17 5v5q-10 0-17-4-9 7-18 0-5 4-17 4Z"/>`,
);
// Build from the fixed timetable once. The first paint already contains
// the entire table and can be read while the interactive module loads.
export const departures = [
  ["01", "07:15", "灯島", "B", 1280, 35, 24, "あかり"],
  ["02", "08:30", "遠浅島・海洋自然観察センター前", "C", 2460, 85, 6, "うしお"],
  ["03", "10:05", "青岬", "A", 870, 20, 0, "ひより"],
  ["04", "11:50", "潮待港", "D", 1530, 55, 18, "みなも"],
  ["05", "14:25", "白帆島", "A", 980, 30, 12, "ひより"],
  ["06", "17:10", "青岬", "A", 870, 20, 0, "ひより"],
  ["07", "19:40", "灯島", "B", 1280, 35, 8, "あかり"],
];
const schedule = departures.map(([id, time, dest, gate, fare, minutes, seats, ship]) => {
  const [h, m] = time.split(":").map(Number);
  const end = h * 60 + m + minutes;
  const arrival = [Math.floor(end / 60), end % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const code = "F-" + id;
  const price = "¥" + fare.toLocaleString("ja-JP");
  const departure = `<span class="clock">${time}</span><span class="code">${code}</span>`;
  const boarding = `<span class="gate">${gate}</span>`;
  const vacancy = seats
    ? `<span>${seats} 席</span>`
    : '<span class="empty">満席</span>';
  return {
    row: `<tr data-id="${code}" data-fare="${fare}" data-minutes="${minutes}" data-seats="${seats}">
          <th scope="row">${departure}</th><td class="destination">${dest}</td><td>${boarding}</td>
          <td class="num">${price}</td><td class="num">${minutes} 分</td><td>${arrival}</td>
          <td class="num">${vacancy}</td><td class="ship">${ship}</td>
        </tr>`,
    card: `<li data-id="${code}">
          <div>${departure}<b class="card-title">${dest}</b></div>
          <div><span>${boarding} 乗り場　${ship}</span></div>
          <div>${minutes}分　${arrival} 着</div>
          <div><span class="fee">${price}</span>${vacancy}</div>
        </li>`,
  };
});

export default {
  fonts: ["FArchi", "FInter", "FMono"],
  lead: "spacing",
  access:
    "料金を数値として並べ替え、見出しの aria-sort を更新します。表にフォーカスして左右キーで横移動し、一便ずつの表示でも同じ情報が読めることを確認してください。",
  html: `<div class="board">
    <div class="sign">
      <div class="mark">${ferry}</div>
      <div><strong>汐見港　出航案内</strong><small>SHIOMI PORT　/　DEPARTURES</small></div>
      <time datetime="2026-12-14">12.14 <span>月</span></time>
    </div>
    <div class="tools">
      <label class="search">${icon("M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6", 19)}
       <input type="search" aria-label="行き先か便名で絞り込む" placeholder="行き先・便名">
      </label>
      <label class="vacant"><input type="checkbox">空席あり</label>
      <button class="compact" aria-pressed="false">${icon("M3 4h18M3 20h18M3 10h18M3 14h18", 18)}詰める</button>
      <button class="switch" aria-pressed="false">${icon("M4 3h16v7H4zM4 14h16v7H4z", 18)}一便ずつ</button>
    </div>
    <div class="info">
      <span class="total" role="status">${schedule.length} / ${schedule.length} 便</span>
      <label>並び順<select class="sort">
        <option value="time">出発が早い順</option>
        <option value="-time">出発が遅い順</option>
        <option value="fare">料金が安い順</option>
        <option value="-fare">料金が高い順</option>
        <option value="minutes">所要が短い順</option>
        <option value="-minutes">所要が長い順</option>
        <option value="-seats">空席が多い順</option>
        <option value="seats">空席が少ない順</option>
      </select></label>
    </div>
    <div class="scroll" role="region" aria-label="出航便の比較表" tabindex="0" data-box>
      <table>
        <caption>汐見港発・大人1人の片道料金（税込）</caption>
        <thead><tr>
          <th scope="col" class="first" aria-sort="ascending"><button data-sort="time">出発</button></th>
          <th scope="col">行き先</th><th scope="col">乗り場</th>
          <th scope="col" class="num"><button data-sort="fare">料金</button></th>
          <th scope="col" class="num"><button data-sort="minutes">所要</button></th>
          <th scope="col">到着</th>
          <th scope="col" class="num"><button data-sort="seats">空席</button></th>
          <th scope="col">船名</th>
        </tr></thead>
        <tbody>${schedule.map((r) => r.row).join("")}</tbody>
      </table>
      <ul class="cards" hidden>${schedule.map((r) => r.card).join("")}</ul>
      <div class="none" hidden><p>該当する便がありません。</p><button>条件を解除</button></div>
    </div>
    <div class="end">
      <span>大人片道・税込　／　架空の時刻表</span>
      <button class="slide">右の列へ →</button>
    </div>
   </div>`,
  css: `
    .board {
      --ground: #f2f2eb;
      --cell: #fff;
      --boardtext: #152928;
      --weak: #53605f;
      --rule: #d1d8d4;
      --tag: #095343;
      --sign: #ffda47;
      color: var(--boardtext);
      background: var(--ground);
      font-variant-numeric: tabular-nums;
      --pad: clamp(12px, 2.6cqi, 26px);
      --row: calc(var(--spacing) * 0.64);
      font-size: 0.94rem;
    }
    [data-theme="dark"] .board {
      --ground: #0d1d20;
      --cell: #12282c;
      --boardtext: #f4f6ef;
      --weak: #c2cecc;
      --rule: #405052;
      --tag: #a5f9d9;
    }
    .board.dense {
      --row: calc(var(--spacing) * 0.24);
    }
    .sign,
    .tools,
    .info,
    .end,
    .tools label,
    .tools button,
    .info label,
    .sign time,
    .cards li > div {
      display: flex;
      align-items: center;
    }
    .sign {
      color: #101f22;
      gap: clamp(10px, 2cqi, 20px);
      padding: clamp(12px, 2.4cqi, 26px) var(--pad);
      background: var(--sign);
      line-height: 1.22;
      flex-wrap: wrap;
    }
    .mark {
      width: clamp(40px, 7.5cqi, 63px);
      border-radius: 10%;
      color: var(--sign);
      background: #142322;
      padding: 0.36em;
    }
    .sign strong {
      display: block;
      font-size: clamp(1.06rem, 3.5cqi, 1.95rem);
      letter-spacing: 0.035em;
    }
    .sign small {
      display: block;
      margin-top: 5px;
      font:
        760 clamp(0.65rem, 1.58cqi, 0.845rem) FArchi,
        var(--sans);
      letter-spacing: 0.085em;
    }
    .sign time {
      font:
        800 clamp(1.25rem, 4cqi, 2.15rem) FArchi,
        sans-serif;
      margin-left: auto;
      gap: 5px;
      letter-spacing: -0.035em;
    }
    time span {
      font: 700 0.8rem var(--sans);
      border: 1.5px solid;
      border-radius: 100%;
      padding: 0.08em 0.32em;
    }
    .tools,
    .info,
    .end {
      gap: 6px clamp(8px, 1.7cqi, 16px);
      font-size: 0.875rem;
      font-weight: 600;
      padding-inline: var(--pad);
      flex-wrap: wrap;
    }
    .tools {
      padding-top: var(--spacing);
    }
    .tools label,
    .tools button,
    .info label {
      gap: 7px;
      white-space: nowrap;
      min-height: 44px;
    }
    .tools input {
      accent-color: var(--boardtext);
    }
    .tools .search {
      background: var(--cell);
      padding: 0 12px;
      flex: 1 1 145px;
      border: 1px solid var(--weak);
      border-radius: var(--radius);
    }
    .search svg {
      flex: none;
    }
    .search input {
      width: 0;
      flex: 1;
      font-size: 1rem;
      border: none;
      padding: 4px;
      background: transparent;
      color: inherit;
    }
    .search input::placeholder {
      color: var(--weak);
      opacity: 1;
    }
    .tools button {
      white-space: nowrap;
      flex-shrink: 0;
      padding: 0 12px;
      border-radius: var(--radius);
      border: 1px solid var(--weak);
      justify-content: center;
    }
    .tools button[aria-pressed="true"] {
      background: var(--boardtext);
      color: var(--ground);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .info,
    .end {
      justify-content: space-between;
      padding-block: 4px;
    }
    .sort {
      border: none;
      background: transparent;
      font-size: 0.875rem;
      color: var(--tag);
      font-weight: 700;
      padding-inline: 4px;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .total {
      font-weight: 750;
    }
    .info label {
      color: var(--weak);
      font-size: 0.84rem;
      flex-wrap: wrap;
      max-width: 100%;
    }
    .scroll {
      overflow: auto;
      max-height: clamp(266px, 46cqi, 396px);
      scroll-padding: 54px 0 0 104px;
      background: var(--cell);
      overscroll-behavior-x: contain;
      scrollbar-color: var(--weak) var(--ground);
    }
    .work .scroll:focus-visible {
      outline-offset: -3px !important;
    }
    table {
      border-collapse: separate;
      border-spacing: 0;
      width: 100%;
      text-align: left;
      min-width: 950px;
    }
    table caption {
      position: absolute;
      clip-path: inset(50%);
      width: 1px;
      height: 1px;
      overflow: hidden;
    }
    th,
    td {
      background: var(--cell);
      white-space: nowrap;
      padding: var(--row) calc(10px + var(--spacing) * 0.24);
      border-bottom: 1px solid var(--rule);
    }
    .num {
      text-align: right;
    }
    thead th {
      position: sticky;
      z-index: 2;
      top: 0;
      padding-block: 0;
      background: #1b302f;
      color: white;
      height: 46px;
      font-size: 0.89rem;
    }
    thead button {
      font-weight: 650;
      min-width: 50px;
    }
    thead button:after {
      content: " ↕";
      color: #c2d5d0;
    }
    th[aria-sort="ascending"] button:after {
      content: " ↑";
      color: var(--sign);
    }
    th[aria-sort="descending"] button:after {
      content: " ↓";
      color: var(--sign);
    }
    thead th.first,
    .board tbody th {
      position: sticky;
      left: 0;
      box-shadow: 3px 0 5px #0001;
    }
    thead th.first {
      z-index: 3;
    }
    tbody th {
      z-index: 1;
    }
    .code {
      display: block;
      font: 400 0.8rem var(--mono);
      color: var(--weak);
      letter-spacing: 0.02em;
    }
    .clock {
      display: block;
      font:
        760 1.32rem/1.2 FInter,
        var(--sans);
      letter-spacing: -0.03em;
    }
    td:nth-child(2) {
      font-weight: 660;
    }
    td:nth-child(4),
    td:nth-child(7) {
      font-weight: 700;
    }
    .gate {
      display: inline-block;
      min-width: 29px;
      height: 29px;
      line-height: 29px;
      text-align: center;
      background: var(--sign);
      color: #11272a;
      border-radius: 4px;
      font-weight: 760;
    }
    .empty {
      color: var(--accent);
    }
    .end {
      font-size: 0.83rem;
      color: var(--weak);
      font-weight: 500;
      min-height: 52px;
    }
    .end button,
    .none button {
      font-weight: 690;
      text-decoration: underline;
      text-underline-offset: 4px;
      color: var(--boardtext);
    }
    .cards {
      list-style: none;
      padding: 0;
      margin-inline: var(--pad);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr));
      gap: var(--spacing);
      padding-block: var(--spacing);
    }
    .cards li {
      border: 1px solid var(--rule);
      padding: var(--spacing);
      border-radius: var(--radius);
      align-content: start;
      display: grid;
      gap: var(--row);
    }
    .cards li > div {
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .cards .fee {
      font-size: 1.05rem;
      font-weight: 700;
    }
    .none {
      text-align: center;
      padding: 32px;
    }
    [data-bad] table {
      min-width: 0;
      table-layout: fixed;
    }
    [data-bad] thead {
      position: absolute;
      clip-path: inset(50%);
      width: 1px;
      height: 1px;
      overflow: hidden;
    }
    [data-bad] tbody th {
      width: 82px;
    }
    [data-bad] tbody td:nth-child(2) {
      width: 20%;
    }
    [data-bad] tbody :is(th, td) {
      overflow: hidden;
      text-overflow: ellipsis;
      padding-inline: 6px;
    }
    [data-bad] .card-title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 12em;
    }

    @media (hover: hover) {
      tbody tr:hover > * {
        background: var(--pale);
      }
    }
    @container (max-width:552px) {
      .tools {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 8px;
      }
      .tools .search {
        grid-column: 1/-1;
        grid-row: 1;
        margin-right: 6.7em;
      }
      .tools .vacant {
        grid-column: 2;
        grid-row: 1;
        justify-self: end;
      }
      .tools button {
        min-width: 0;
        justify-content: center;
      }
      .tools button svg {
        flex-shrink: 0;
      }
      .code {
        font-size: 0.75rem;
      }
      .clock {
        font-size: 1.13rem;
      }
      .end {
        font-size: 0.75rem;
      }
      .end span {
        max-width: 68%;
      }
      .info {
        padding-block: 1px;
      }
      .scroll {
        max-height: 306px;
      }
      [data-bad] table {
        min-width: 560px;
      }
    }
    @container (max-width:335px) {
      .end span {
        max-width: 67%;
        letter-spacing: -0.04em;
      }
      .tools .search {
        padding-inline: 7px;
        gap: 3px;
      }
      .sign time {
        font-size: 1.04rem;
      }
      .sign time span {
        display: none;
      }
      .sign small {
        letter-spacing: 0;
      }
      .tools button {
        padding-inline: 6px;
      }
    }
    @container (max-width:18rem) {
      .tools {
        display: flex;
      }
      .tools .search {
        margin: 0;
        flex-basis: 100%;
      }
      .tools button {
        width: 100%;
        white-space: normal;
      }
      .end span {
        max-width: 100%;
      }
      .sign strong {
        text-wrap: balance;
      }
    }
  `,
  setup: function departures(api) {
    const { $, all, on, state, resize, stage } = api;
    const region = $(".scroll"),
      table = $("table"),
      mode = $(".switch"),
      dense = $(".compact");
    const field = $(".search input"),
      available = $(".vacant input"),
      order = $(".sort");
    // Index the two views by departure. Reuse the original nodes even
    // after filtering to zero, without turning user input into markup.
    const cardsById = new Map(
      all(".cards li").map((li) => [li.dataset.id, li]),
    );
    const records = all("tbody tr").map((row) => {
      const { id, fare, minutes, seats } = row.dataset;
      return {
        row,
        card: cardsById.get(id),
        time: row.querySelector(".clock").textContent,
        fare: Number(fare),
        minutes: Number(minutes),
        seats: Number(seats),
        search: [
          id,
          row.querySelector(".destination").textContent,
          row.querySelector(".ship").textContent,
        ].join(" "),
      };
    });
    const normalize = (s) => s.normalize("NFKC").toLowerCase().trim();
    let cards = false,
      small = false,
      rows = [],
      focused = false;
    function status() {
      const moved = region.scrollLeft > 1,
        end = region.scrollLeft + region.clientWidth >= region.scrollWidth - 3;
      $(".slide").textContent = end ? "← 先頭へ" : "右の列へ →";
      $(".slide").hidden =
        cards || !rows.length || region.scrollWidth <= region.clientWidth + 1;
      state(
        cards
          ? "一便ずつ"
          : moved
            ? "scrolled"
            : focused
              ? "focus"
              : small
                ? "compact"
                : "default",
      );
    }
    function render(reset = false) {
      const pos = [region.scrollLeft, region.scrollTop];
      for (const b of all("thead button")) b.tabIndex = api.bad ? -1 : 0;
      const key = order.value.replace("-", "");
      const reverse = order.value.startsWith("-");
      const q = normalize(field.value);
      rows = records
        .filter(
          (r) =>
            (!available.checked || r.seats > 0) &&
            normalize(r.search).includes(q),
        )
        .sort(
          (a, b) =>
            (reverse ? -1 : 1) *
            (key === "time" ? a.time.localeCompare(b.time) : a[key] - b[key]),
        );
      $(".total").textContent = rows.length + " / " + records.length + " 便";
      for (const button of all("thead button")) {
        const th = button.closest("th");
        if (key === button.dataset.sort)
          th.setAttribute("aria-sort", reverse ? "descending" : "ascending");
        else th.removeAttribute("aria-sort");
      }
      $(".none").hidden = !!rows.length;
      table.hidden = cards || !rows.length;
      $(".cards").hidden = !cards || !rows.length;
      $(cards ? ".cards" : "tbody").replaceChildren(
        ...rows.map((r) => (cards ? r.card : r.row)),
      );
      mode.setAttribute("aria-pressed", String(cards));
      region.setAttribute(
        "aria-label",
        cards ? "便ごとの情報" : "出航便の比較表",
      );
      region.scrollTo(reset ? 0 : pos[0], reset ? 0 : pos[1]);
      status();
    }
    function clear() {
      field.value = "";
      available.checked = false;
      render(true);
    }
    on(field, "input", (e) => {
      if (!e.isComposing) render(true);
    });
    on(field, "compositionend", () => render(true));
    on(available, "change", () => render(true));
    on(order, "change", () => render(true));
    on(".none button", "click", () => {
      clear();
      field.focus();
    });
    on(mode, "click", () => {
      cards = !cards;
      render(true);
    });
    on(dense, "click", () => {
      const active = $(".board").classList.toggle("dense");
      dense.setAttribute("aria-pressed", String(active));
    });
    on(region, "focus", () => {
      focused = true;
      status();
    });
    on(region, "blur", () => {
      focused = false;
      status();
    });
    on(region, "scroll", status, { passive: true });
    on(region, "keydown", (e) => {
      if (e.target !== region || !["ArrowRight", "ArrowLeft"].includes(e.key))
        return;
      if (region.scrollWidth <= region.clientWidth) return;
      e.preventDefault();
      region.scrollLeft += e.key === "ArrowRight" ? 108 : -108;
    });
    on(".slide", "click", () => {
      region.scrollLeft =
        region.scrollLeft + region.clientWidth >= region.scrollWidth - 3
          ? 0
          : region.scrollLeft + Math.max(110, region.clientWidth - 106);
      status();
    });
    for (const b of all("thead button"))
      on(b, "click", () => {
        order.value =
          (order.value === b.dataset.sort ? "-" : "") + b.dataset.sort;
        render();
      });
    resize(stage, () => {
      small = stage.clientWidth <= 360;
      status();
    });
    return {
      update: () => render(),
      pick(id) {
        cards = false;
        if (id === "default") {
          api.layout(false, 360);
          order.value = "time";
          clear();
        } else {
          if (id === "compact") api.conditions({ width: 360 });
          if (!rows.length) clear();
          render(true);
          if (id === "scrolled") region.scrollLeft = region.scrollWidth;
          if (id === "focus") region.focus();
        }
        small = stage.clientWidth <= 360;
        status();
      },
      measure: () => ({
        表示件数: rows.length + " 便",
        順序: order.selectedOptions[0].textContent,
        横移動: Math.round(region.scrollLeft) + " px",
        全幅: region.scrollWidth + " px",
        表示幅: region.clientWidth + " px",
      }),
    };
  },
};
