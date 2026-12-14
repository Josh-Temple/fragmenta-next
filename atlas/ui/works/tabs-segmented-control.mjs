import { random, repeat, svg } from "../art.mjs";
const tides = [
  [58, 33, 71],
  [46, 27, 59],
];
function shore(south) {
  const r = random(south ? 507 : 192);
  const seaweed = `<g fill="none" stroke-width="8" stroke-linecap="round">
    ${repeat(14, (i) => `<path d="M0 0q${i - 10} -24 ${(i - 7) * 4} ${-30 - 48 * r()}t${i * 3 - 17} -32" stroke="${["#29634d", "#b1cc4f", "#508346", "#e0cb60"][i % 4]}"/>`)}
    </g>`;
  const star = `<g fill="#fd6533" stroke="#8b351c" stroke-width="1.8"><path d="M0-44Q5-43 11-14L42-14Q43-10 17 7L27 37Q24 38 0 20L-26 37Q-31 37-17 6L-43-13Q-42-17-11-15Z"/>
    ${repeat(5, (i) => `<path transform="rotate(${i * 72})" d="M0-4v-26" stroke="#ffe4a3" stroke-width="4" stroke-linecap="round" stroke-dasharray=".5 8"/>`)}
    </g>`;
  const urchin = `<g fill="#2c203f">${repeat(74, (i) => `<path d="M-5-6 0-${Math.round(25 + r() * 18)} 3-8Z" transform="rotate(${i * 4.87})"/>`)}<circle r="21"/><circle r="12" fill="none" stroke="#dfa0f4" stroke-dasharray="3 4" stroke-width="3"/></g>`;
  return svg(
    "0 0 620 300",
    `
    <defs><linearGradient id="sea-${south}" x2="0" y2="1"><stop stop-color="#52d5ca"/><stop offset="1" stop-color="#00587d"/></linearGradient></defs>
    <path d="M0 0h620v300H0z" fill="var(--sky)"/>
    <circle fill="#fff7b9" cx="${south ? 423 : 161}" cy="55" r="32"/>
    <path d="M0 70Q150 55 236 87T471 64L620 88V300H0" fill="#4c96a8"/>
    <g class="water" style="transform:translateY(${158 - tides[south][0] * 1.42}px)">
      <path d="M0 0h620v300H0z" fill="url(#sea-${south})"/>
      <path d="M62 0 24 300h103L196 0Zm178 0L84 300h52L304 0Z" fill="#ecfdbc" opacity=".13"/>
      <path d="M0 0H620" stroke="white" stroke-width="4"/>
      ${repeat(41, (i) => `<path d="M${Math.round(r() * 600)} ${Math.round(r() * 142)}h${Math.round(4 + 51 * r())}" stroke="#ddfaff" opacity=".55" stroke-width="${(i % 3) + 1}"/>`)}
    </g>
    <path fill="#16495d" d="M0 38 102 58 172 166 315 218 447 183 582 75 620 54V300H0z"/>
    <g>${repeat(37, (i) => {
      const x = Math.round(620 * r()),
        y = Math.round(275 - 184 * ((x - 313) / 305) ** 2 + r() * 62);
      return `<ellipse cx="${x}" cy="${y}" rx="${Math.round(17 + 52 * r())}" ry="${Math.round(13 + 42 * r())}" transform="rotate(${Math.round(r() * 120 - 60)} ${x} ${y})" fill="${["#243f4a", "#1d5868", "#317283", "#102f44", "#3a5960"][i % 5]}"/>`;
    })}</g>
    <g transform="translate(145 248)">${seaweed}</g>
    <g transform="translate(496 258) scale(.8)">${seaweed}</g>
    <g transform="translate(266 222) rotate(-14)">${south ? urchin : star}</g>
    <g transform="translate(388 248) rotate(25) scale(.6)">${south ? urchin : star}</g>
    <g transform="translate(327 153) scale(${south ? -1 : 1} 1)" fill="#efeaa8"><path d="M-35 0Q0-24 33 0Q0 20-35 0L-49-10V10Z"/><circle cx="19" cy="-2" r="2.8" fill="#102736"/></g>
   `,
    'preserveAspectRatio="xMidYMid slice"',
  );
}
const pools = [
  ["北の磯", "ヒトデ", "岩の斜面に星形のヒトデが見えます。"],
  ["南の浜", "ウニ", "丸いくぼみにウニが集まっています。"],
];
export default {
  access:
    "タブは左右矢印で切り替え、対応するパネルと名前を関連付けます。時間帯は独立したラジオボタンの組で選びます。",
  fonts: ["FInter", "FArchi"],
  lead: "radius",
  html: `<div class="notebook">
   <div class="spread head"><h2>潮だまり観察帖</h2><span lang="en">TIDE POOL</span></div>
   <div class="tabs" role="tablist" aria-label="観察する海岸">
     ${pools.map(([name], i) => `<button role="tab" id="site-${i}" aria-controls="pool-${i}" aria-selected="${i === 0}" tabindex="${-i}">${name}</button>`).join("")}
   </div>
   ${pools
     .map(
       (
         [, name, note],
         i,
       ) => `<div role="tabpanel" id="pool-${i}" aria-labelledby="site-${i}" tabindex="0" ${i ? "hidden" : ""} data-box>
     <div class="art">${shore(i)}</div>
     <div class="caption">
       <div><b>${name}</b><p>${note}</p></div>
       <div class="reading" data-depths="${tides[i].join(",")}"><span>07:00 の水深</span><strong>${tides[i][0]}</strong> cm</div>
     </div>
   </div>`,
     )
     .join("")}
   <div class="spread condition">
     <b id="hours">観察時刻</b>
     <div role="radiogroup" aria-labelledby="hours">${["朝", "昼", "夕"].map((name, i) => `<label><input type="radio" name="hour" value="${i}" ${i === 0 ? "checked" : ""}>${name}</label>`).join("")}</div>
   </div>
   <p class="fine">水深は説明用の設定値です。実際の潮位情報には使えません。</p>
   <span role="status" class="sr"></span>
  </div>`,
  css: `
    .notebook {
      --paper: #e9f4f5;
      --ink: #102f49;
      --mark: #0c5272;
      --line: #87a4ad;
      --in: clamp(14px, 4.2cqi, 33px);
      --sky: #ffca96;
      background: var(--paper);
      padding: var(--spacing) var(--in);
      color: var(--ink);
    }
    [data-theme="dark"] .notebook {
      --paper: #0d2635;
      --ink: #effbff;
      --mark: #90e0fa;
      --line: #578090;
    }
    .head {
      margin: 3px 0 var(--spacing);
    }
    h2 {
      font: 700 clamp(1.22rem, 3.5cqi, 1.85rem) var(--book);
      letter-spacing: 0.025em;
    }
    .head span {
      font:
        700 clamp(0.77rem, 2.5cqi, 1.07rem) FArchi,
        var(--sans);
      letter-spacing: 0.15em;
    }
    .tabs {
      display: flex;
      gap: 4px;
      color: var(--mark);
    }
    .tabs button {
      flex: 1;
      border: 1px solid var(--line);
      border-bottom: 4px solid transparent;
      border-radius: var(--radius) var(--radius) 0 0;
      min-height: 49px;
      padding: 6px 8px;
    }
    .tabs [aria-selected="true"] {
      background: var(--mark);
      color: var(--paper);
      font-weight: 680;
      border-color: var(--mark);
      border-bottom-color: #fdab50;
      text-decoration: underline;
      text-underline-offset: 5px;
    }
    .art {
      height: clamp(218px, 42cqi, 346px);
      overflow: hidden;
    }
    .art svg {
      width: 100%;
      height: 100%;
    }
    .water {
      transition: transform 0.44s cubic-bezier(0.16, 0.82, 0.28, 1);
    }
    [role="tabpanel"] {
      border-radius: 0 0 var(--radius) var(--radius);
      background: var(--panel);
      overflow: hidden;
    }
    .caption {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: start;
      gap: 10px;
      padding: var(--spacing);
    }
    .caption b {
      font-size: 1.08rem;
    }
    .caption p,
    .reading {
      font-size: 0.95rem;
    }
    .reading {
      text-align: right;
      line-height: 1.36;
      font-variant-numeric: tabular-nums;
    }
    .reading span {
      display: block;
      font-size: 0.825rem;
    }
    strong {
      font:
        700 1.75rem FArchi,
        var(--sans);
    }
    .condition {
      padding: var(--spacing) 0 10px;
      font-size: 0.94rem;
    }
    [role="radiogroup"] {
      display: flex;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 3px;
    }
    label {
      display: flex;
      gap: 8px;
      align-items: center;
      min-height: 44px;
      padding: 0 clamp(8px, 3cqi, 26px);
      border-radius: max(0px, var(--radius) - 3px);
    }
    label:has(input:checked) {
      background: var(--mark);
      color: var(--paper);
      font-weight: 700;
    }
    input {
      width: 16px;
      height: 16px;
      accent-color: var(--paper);
    }
    .fine {
      font-size: 0.82rem;
      line-height: 1.65;
    }
    [data-bad] :is(.tabs [aria-selected], label:has(input:checked)) {
      color: inherit;
      background: transparent;
      border: 1px solid var(--line);
      font-weight: 400;
      text-decoration: none;
    }
    [data-bad] .tabs [aria-selected="true"] {
      background: #839cb419;
    }
    [data-bad] input:not(:focus) {
      opacity: 0.2;
    }
    @container (max-width:390px) {
      .head span {
        letter-spacing: 0.06em;
      }
      .caption {
        padding: 12px;
      }
      .caption p {
        font-size: 0.9rem;
      }
      label {
        gap: 4px;
        padding: 0 9px;
      }
      .condition {
        gap: 4px;
      }
    }
  `,
  setup: function pools(api) {
    const { $, all, on, state } = api;
    const tabs = all('[role="tab"]'),
      pages = all('[role="tabpanel"]'),
      hours = all("input");
    const depths = pages.map((page) =>
      page.querySelector(".reading").dataset.depths.split(",").map(Number),
    );
    let site = 0,
      hour = 0,
      valueSet = false;
    function sync() {
      tabs.forEach((button, i) => {
        const selected = i === site;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
        pages[i].hidden = !selected;
        const water = depths[i][hour];
        pages[i].querySelector(".reading span").textContent =
          ["07:00", "12:00", "17:00"][hour] + " の水深";
        pages[i].querySelector("strong").textContent = water;
        pages[i].querySelector(".water").style.transform =
          "translateY(" + (158 - water * 1.42) + "px)";
      });
      $(".notebook").style.setProperty(
        "--sky",
        ["#ffca96", "#91e2ff", "#f98c69"][hour],
      );
      $('[role="status"]').textContent =
        tabs[site].textContent + "、水深" + depths[site][hour] + "センチ";
      state(valueSet ? "segmented" : "tab-" + (site + 1));
    }
    function activate(i, focus = false) {
      site = i;
      valueSet = false;
      if (focus) tabs[site].focus({ preventScroll: true });
      sync();
    }
    for (const [i, b] of tabs.entries()) {
      on(b, "click", () => activate(i));
      on(b, "focus", () => state("focus"));
      on(b, "blur", sync);
      on(b, "keydown", (e) => {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        activate(e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - i, true);
      });
    }
    hours.forEach((el, i) =>
      on(el, "change", () => {
        hour = i;
        valueSet = true;
        sync();
      }),
    );
    sync();
    return {
      pick(id) {
        if (id === "focus") {
          tabs[site].focus();
          state(id);
        } else if (id === "segmented") {
          hour = 1;
          hours[hour].checked = true;
          valueSet = true;
          sync();
        } else activate(Number(id === "tab-2"));
      },
      measure: () => ({
        開いたパネル: tabs[site].textContent,
        選択値: hours[hour].parentElement.textContent,
        水深: depths[site][hour] + " cm",
        次のタブ: tabs[1 - site].textContent,
      }),
    };
  },
};
