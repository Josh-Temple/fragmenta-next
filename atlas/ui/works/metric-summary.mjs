import { icon } from "../art.mjs";
const reports = [
  [
    329, 245, 316, 285, 647, 683, 315, 340, 359, 460, 360, 641, 614, 342, 323,
    368, 348, 407, 634, 587, 693, 510, 425, 272, 318, 625, 696, 349, 371, 317,
  ],
  [
    338, 405, 563, 641, 363, 331, 391, 413, 464, 657, 689, 746, 345, 361, 402,
    409, 685, 718, 245, 356, 405, 392, 428, 643, 691, 252, 367, 407, 397, 461,
    641,
  ],
  [
    710, 497, 690, 384, 467, 517, 647, 699, 457, 451, 369, 462, 520, 698, 755,
    386, 430, 407, 415, 513, 708, 736, 780, 425, 398, 402, 566, 675, 707, 482,
  ],
].map((days, i) => {
  const total = days.reduce((a, b) => a + b, 0);
  return {
    month: 9 + i,
    days,
    values: [total, total / days.length, Math.max(...days)],
  };
});

// Keep the opening totals and bars in the document even while the
// interactive module is in flight. Values and comparisons share one series.
const month = reports.at(-1);
const previous = reports.at(-2);
const initialMetrics = ["乗船者数", "1日平均", "最多日の乗船者"]
  .map((name, k) => {
    const v = month.values[k],
      ref = previous.values[k];
    const pct = ((v / ref - 1) * 100).toFixed(1);
    return `<div><dt>${name}</dt><dd><b>${Math.round(v).toLocaleString("ja-JP")}</b> <span>人</span></dd><dd class="diff${v < ref ? " down" : ""}">前月比 ${v >= ref ? "+" : ""}${pct}%</dd></div>`;
  })
  .join("");
const step = 600 / month.days.length;
const initialBars = month.days
  .map((value, index) => {
    const height = (value * 180) / 800;
    return `<rect x="${index * step + 2}" y="${182 - height}" width="${step - 4}" height="${height}" rx="2"${index === 14 ? ' class="today"' : ""}/>`;
  })
  .join("");

export default {
  fonts: ["FInter", "FMono", "FArchi"],
  lead: "spacing",
  access:
    "総数・平均・ピークには集計月、単位、更新日時を添えます。グラフの値は日付スライダーでも読めます。データは乗船者数を仮定した例です。",
  html: `<div class="dashboard" data-reports='${JSON.stringify(reports)}'>
    <div class="head spread">
      <h2>${icon("M2 16q3 4 6 0t6 0 7 0M2 10q3 4 6 0t6 0 7 0M2 4q3 4 6 0t6 0 7 0", 29)}群島航路　月報</h2>
      <span class="period">2026年${month.month}月1日〜${month.days.length}日（日本時間）</span>
    </div>
    <div class="line spread">
      <p class="freshness" role="status">12/01 09:00 更新</p>
      <button class="load">${icon("M20 3v6h-6M20 9a8 8 0 1 0 0 7", 17)}再集計</button>
    </div>
    <dl data-box>${initialMetrics}</dl>
    <div class="viz" data-box>
      <div class="spread chart-title"><b>日別の乗船者数</b><span>人 ／ 日</span></div>
      <div class="graph">
        <div class="axis"><span>800</span><span>400</span><span>0</span></div>
        <svg class="chart" viewBox="0 0 600 184" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H600M0 92H600M0 182H600" stroke="currentColor" opacity=".35" stroke-dasharray="4 4"/>${initialBars}</svg>
      </div>
      <div class="scale"><span>1日</span><span>10日</span><span>20日</span><span class="end">${month.days.length}日</span></div>
      <label class="daily"><span>${month.month}月15日　${month.days[14]}人</span><input type="range" min="1" max="30" value="15" aria-label="日別の人数を調べる"></label>
    </div>
    <div class="spread settings">
      <button class="compare" aria-expanded="false" aria-controls="formula">前月比の内訳 ＋</button>
      <label><input type="checkbox" class="stale">遅延を再現</label>
    </div>
    <p id="formula" hidden></p>
    <p class="source">架空の全航路計　／　延べ乗船者数</p>
   </div>`,
  css: `
    .dashboard {
      --ocean: #0c3034;
      --foam: #f4f4db;
      --glass: #153e41;
      --quiet: #b9d8d0;
      --line: #537977;
      --peak: #ffc96a;
      --main: #52e0bd;
      --mid: clamp(14px, 4cqi, 36px);
      background: var(--ocean);
      color: var(--foam);
      font-variant-numeric: tabular-nums;
      padding: clamp(17px, 4cqi, 38px) var(--mid) 18px;
    }
    [data-theme="dark"] .dashboard {
      --ocean: #07181e;
      --glass: #0e272f;
      --main: #68c9f2;
    }
    .head {
      padding-bottom: calc(0.8 * var(--spacing));
      border-bottom: 1px solid var(--line);
    }
    h2 {
      display: flex;
      gap: 10px;
      align-items: center;
      font-weight: 680;
      font-size: clamp(1.12rem, 3.3cqi, 1.5rem);
      line-height: 1.4;
    }
    h2 svg {
      color: var(--main);
    }
    .period {
      color: var(--quiet);
      font-size: 0.91rem;
    }
    .line {
      font-size: 0.84rem;
      color: var(--quiet);
      gap: 3px;
    }
    .line button {
      display: flex;
      gap: 5px;
      align-items: center;
      color: var(--foam);
      font-weight: 610;
    }
    .line button:disabled {
      color: var(--quiet);
    }
    .late .freshness {
      color: var(--peak);
      font-weight: 650;
    }
    dl {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr;
      gap: calc(0.6 * var(--spacing));
      margin: calc(0.5 * var(--spacing)) 0 var(--spacing);
    }
    dl div {
      min-width: 0;
    }
    dt {
      font-size: 0.92rem;
      color: var(--quiet);
    }
    dd b {
      font:
        590 clamp(2rem, 6.2cqi, 3.5rem)/1.33 FInter,
        var(--sans);
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.055em;
    }
    dd span {
      font-size: 0.88rem;
    }
    .diff {
      color: var(--main);
      font-size: 0.86rem;
      font-weight: 550;
    }
    .diff.down {
      color: var(--peak);
    }
    .viz {
      padding: calc(0.68 * var(--spacing)) clamp(10px, 2.8cqi, 25px) 4px;
      background: var(--glass);
      border-radius: var(--radius);
      color: var(--quiet);
    }
    .chart-title {
      font-size: 0.85rem;
      margin: 2px 0 var(--spacing);
    }
    .chart-title b {
      color: var(--foam);
    }
    .graph {
      display: grid;
      grid-template-columns: 2.1em 1fr;
      gap: 9px;
      font-size: 0.85rem;
    }
    .axis,
    .scale {
      display: flex;
      justify-content: space-between;
      font-size: 0.81rem;
    }
    .axis {
      flex-direction: column;
      line-height: 1;
      text-align: right;
    }
    .chart {
      width: 100%;
      height: clamp(118px, 20cqi, 184px);
      cursor: crosshair;
    }
    .chart rect {
      fill: var(--main);
    }
    .chart .today {
      fill: var(--peak);
    }
    .scale {
      margin-left: 3.1em;
      line-height: 1.6;
    }
    .daily {
      display: flex;
      align-items: center;
      gap: 12px;
      border-top: 1px solid var(--line);
      margin-top: 8px;
    }
    .daily span {
      font-size: 0.9rem;
      font-weight: 640;
      color: var(--peak);
      font-variant-numeric: tabular-nums;
      min-width: 8.7em;
    }
    .daily input {
      width: 0;
      flex: 1;
      accent-color: var(--peak);
      color-scheme: dark;
      min-height: 44px;
    }
    .settings {
      font-size: 0.9rem;
      font-weight: 670;
      gap: 2px 14px;
      margin-top: 6px;
    }
    .settings label {
      display: flex;
      min-height: 44px;
      align-items: center;
      gap: 8px;
    }
    .settings input {
      accent-color: var(--main);
    }
    .compare {
      color: var(--main);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    #formula {
      font-size: 0.94rem;
      line-height: 1.8;
      padding: var(--spacing);
      background: var(--glass);
      border-radius: var(--radius);
      margin: 6px 0 12px;
    }
    .source {
      font-size: 0.82rem;
      color: var(--quiet);
    }
    [data-bad]
      :is(dt, dd span, .period, .diff, .freshness, .chart-title, .axis, .scale, .source) {
      visibility: hidden;
    }
    [data-bad] .daily span {
      visibility: hidden;
    }
    @container (max-width:535px) {
      .head {
        gap: 5px 10px;
      }
      .period {
        width: 100%;
        font-size: 0.85rem;
      }
      .line {
        font-size: 0.8rem;
      }
      .line button {
        font-size: 0.8rem;
      }
      .line button svg {
        display: none;
      }
      dl {
        grid-template-columns: 1fr 1fr;
        gap: 9px 12px;
      }
      dl div:first-child {
        grid-column: 1/-1;
        display: grid;
        grid-template-columns: auto auto;
        align-items: baseline;
        justify-content: start;
        gap: 0 14px;
      }
      dl div:first-child dt {
        grid-column: 1/-1;
      }
      dl div:first-child dd b {
        font-size: 2.4rem;
      }
      dd b {
        font-size: 1.73rem;
      }
      dt,
      .diff {
        font-size: 0.82rem;
      }
      .settings {
        font-size: 0.85rem;
      }
      .daily {
        gap: 4px;
      }
      .daily span {
        font-size: 0.84rem;
      }
    }
    @media (forced-colors: active) {
      .chart rect {
        fill: CanvasText;
      }
      .chart rect.today {
        fill: Highlight;
        stroke: CanvasText;
      }
    }
  `,
  setup: function metrics(api) {
    const { $, all, on, state, frame } = api;
    const day = $(".daily input"),
      graph = $(".chart"),
      stale = $(".stale"),
      button = $(".compare"),
      load = $(".load");
    const reports = JSON.parse($(".dashboard").dataset.reports);
    const comma = (n) => Math.round(n).toLocaleString("ja-JP");
    const pct = (x, y) => ((x / y - 1) * 100).toFixed(1);
    let current,
      prev,
      open = false,
      loading = false,
      time = 0;
    function cursor() {
      const pos = Number(day.value);
      const label =
        current.month + "月" + pos + "日　" + current.days[pos - 1] + "人";
      $(".daily span").textContent = loading ? "集計中" : label;
      day.setAttribute("aria-valuetext", loading ? "集計中" : label);
      all(".chart rect").forEach((bar, i) =>
        bar.classList.toggle("today", i === pos - 1),
      );
    }
    function sync() {
      const i = stale.checked ? 1 : 2;
      current = reports[i];
      prev = reports[i - 1];
      const d = current.days,
        m = current.month,
        n = d.length;
      $(".dashboard").classList.toggle("late", stale.checked);
      $(".period").textContent =
        "2026年" + m + "月1日〜" + n + "日（日本時間）";
      $(".freshness").textContent = loading
        ? "11月分を集計中"
        : stale.checked
          ? "11月分は遅延　11/01 09:00 更新"
          : "12/01 09:00 更新";
      day.max = n;
      load.disabled = day.disabled = button.disabled = loading;
      day.value = Math.min(+day.value, n);
      all("dd b").forEach((b, k) => {
        const value = current.values[k],
          p = prev.values[k];
        b.textContent = loading ? "—" : comma(value);
        const diff = all(".diff")[k];
        diff.textContent = loading
          ? ""
          : "前月比 " + (value >= p ? "+" : "") + pct(value, p) + "%";
        diff.classList.toggle("down", value < p);
      });
      const step = 600 / n;
      graph.innerHTML =
        '<path d="M0 2H600M0 92H600M0 182H600" stroke="currentColor" opacity=".35" stroke-dasharray="4 4"/>' +
        (loading
          ? ""
          : d
              .map((v, j) => {
                const h = (v * 180) / 800;
                return (
                  '<rect x="' +
                  (step * j + 2) +
                  '" y="' +
                  (182 - h) +
                  '" width="' +
                  (step - 4) +
                  '" height="' +
                  h +
                  '" rx="2"/>'
                );
              })
              .join(""));
      cursor();
      $(".end").textContent = n + "日";
      $("#formula").hidden = !open || loading;
      button.setAttribute("aria-expanded", String(open && !loading));
      button.textContent = "前月比の内訳 " + (open && !loading ? "−" : "＋");
      const [a, b] = [current.values[0], prev.values[0]];
      $("#formula").textContent =
        "乗船者数　（" +
        comma(a) +
        " − " +
        comma(b) +
        "）÷ " +
        comma(b) +
        " × 100 = " +
        pct(a, b) +
        "%。" +
        m +
        "月は" +
        n +
        "日間、分母の" +
        prev.month +
        "月は" +
        prev.days.length +
        "日間です。1日平均の増減は丸める前の値で計算します。";
      state(
        loading
          ? "loading"
          : stale.checked
            ? "stale"
            : open
              ? "positive"
              : "default",
      );
    }
    function change(id) {
      loading = id === "loading";
      stale.checked = id === "stale";
      open = id === "positive";
      sync();
      if (loading) {
        time = 0;
        frame((dt) => {
          if (!loading) return false;
          time += dt;
          if (time < 1800) return true;
          change("default");
          return false;
        });
      }
    }
    on(load, "click", () => change("loading"));
    on(stale, "change", () => change(stale.checked ? "stale" : "default"));
    on(button, "click", () => {
      open = !open;
      sync();
    });
    on(day, "input", cursor);
    on(graph, "click", (e) => {
      if (loading) return;
      const r = graph.getBoundingClientRect();
      day.value =
        1 + Math.floor(((e.clientX - r.left) * current.days.length) / r.width);
      cursor();
    });
    return {
      update: sync,
      pick: change,
      measure: () => ({
        集計月: current.month + "月",
        前月の乗船者数: comma(prev.values[0]) + " 人",
        集計日数: current.days.length + "日",
        鮮度: $(".freshness").textContent,
      }),
    };
  },
};
