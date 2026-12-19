import { studies, ticketLinks } from "./tickets.mjs";
import { comparison } from "./compare.mjs";
import { readFileSync } from "node:fs";
import { poster, order } from "./art.mjs";
import { notes } from "./notes.mjs";
import { esc } from "./drawing.mjs";
import assert from "node:assert/strict";

const refs = JSON.parse(readFileSync(new URL("sources.json", import.meta.url)));
const num = (n) => String(n).padStart(2, "0");
const path = (id) => "/entry/" + id + "/";
const image = (id, load = "lazy", sizes = "(max-width:760px) 45vw, (max-width:1150px) 30vw, 315px") => {
  const full = "/styles/images/" + id + ".webp";
  const sizeset = `/styles/thumbs/${id}.webp ${id === "pixel-art" ? 500 : 600}w, ${full} 1000w`;
  return `<img src="${full}" srcset="${sizeset}" sizes="${sizes}" loading="${load}" width="1000" height="800" alt="">`;
};
const icon = (d) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const grid = icon("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z");
const back = icon("M15 5l-7 7 7 7");
const forward = icon("M9 5l7 7-7 7");
const expand = icon("M3 9V3h6M15 3h6v6M3 15v6h6M21 15v6h-6");
const refresh = icon("M5 9a8 8 0 1 1 0 7M5 3v6h6");
const slide = icon("M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4");
const tick = icon("M4 13l5 5L20 6");
const split = icon("M2 4h8v16H2zM14 4h8v16h-8z");

export function stylePages(ids, finishes) {
  const styles = [...ids.values()].filter((x) => x.section === "styles");
  assert.equal(styles.length, 24);
  for (const keys of [order, Object.keys(notes), Object.keys(refs)]) {
    assert.deepEqual([...keys].sort(), styles.map((x) => x.id).sort());
  }
  const items = order.map((id) => ids.get(id));
  for (const x of items) {
    assert(x.section === "styles" && notes[x.id] && refs[x.id]);
    assert.equal(x.parameters.length, 0);
    assert.equal(x.publication, "live");
    for (const folder of ["images", "thumbs"])
      assert(readFileSync(new URL(folder + "/" + x.id + ".webp", import.meta.url)).length);
  }
  const categories = new Map(items.map((x) => [x.category, x.categoryLabel]));
  const name = (id) => esc(ids.get(id).titleJa);
  const thumb = ({ id, category, titleEn }, i) => `
   <a class="edition" data-family="${esc(category)}" data-key="${id}" href="${path(id)}" data-scene="${esc(notes[id].scene)}" aria-description="${esc(notes[id].q)}">
     <div class="edition-art">${image(id, i < 4 ? "eager" : "lazy")}</div>
     <div class="edition-caption"><span>${num(i + 1)}</span><div><b>${name(id)}</b><small lang="en">${esc(titleEn)}</small></div></div>
   </a>`;
  const home = `<section class="start ferry-home">
   <div class="kicker">デザインスタイル図鑑　／　${items.length} 作</div>
   <h2>最終便を、どう伝える？</h2>
   <div class="exhibition">${items
     .slice(0, 4)
     .map((x, i) => thumb(x, i).replace('loading="eager"', 'loading="lazy"'))
     .join("")}</div>
   <a href="/styles/">${items.length}のスタイルを絵で選ぶ →</a></section>`;
  const index = `<article class="ferry-index" data-ferry="index">
   <div class="title-board">
    <div>
     <div class="ferry-no" lang="en"><span></span> DESIGN STYLES　/　${items.length} WORKS</div>
     <h1>デザインスタイル図鑑</h1>
    </div>
    <div class="liner"><strong lang="en">Last Ferry</strong><p>19時40分、B乗り場発。<br>ひとつの最終便を、${items.length}通りのデザインで。<br>絵を選んで、指で動かしてみてください。</p></div>
   </div>
   <div class="index-tools" hidden>
     <select aria-label="スタイルの分類" id="families"><option value="">すべての作品</option>${[...categories].map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join("")}</select>
     <span role="status" id="edition-total"></span>
     <button aria-pressed="false" id="unlabel">${grid}絵だけで見る</button>
     <a href="/styles/compare/">${split}2作を比べる</a>
   </div>
   ${ticketLinks(items)}
   <div class="exhibition">${items.map(thumb).join("")}</div>
   <p class="book-end">各作品は Fragmenta による様式の解釈です。<a href="/find/?section=styles">用語から探す ↗</a></p>
  </article>`;

  function detail(x, rel) {
    const { id, description, use, avoid, checks, rights } = x;
    const n = notes[id],
      i = order.indexOf(id);
    const next = order[(i + 1) % order.length],
      prev = order.at(i - 1);
    // Pair this particular illustration with the one discussed in the text.
    // These are presentation choices, separate from the catalog's related IDs.
    const pair = n.compare;
    const study = studies.find(s => s.ids.includes(id))?.ids.find(other => other !== id);
    assert(pair !== id && order.includes(pair));
    const max = n.steps ? n.steps.length - 1 : 100;
    const value = n.steps ? n.steps[n.start] : n.start + (n.unit || "%");
    return `<article class="ferry-entry" data-ferry="${id}">
     <div class="paper-only issue"><strong>Fragmenta</strong><span>デザインスタイル図鑑</span><b>${num(i + 1)} — 24</b></div>
     <div class="ferry-bar">
      <a href="/styles/">${grid}スタイル一覧</a>
      <div class="folio"><a href="${path(prev)}" aria-label="前の作品　${name(prev)}">${back}</a><span>${num(i + 1)} / ${order.length}</span><a href="${path(next)}" aria-label="次の作品　${name(next)}">${forward}</a></div>
      <button id="pin" data-id="${id}">保存する ＋</button>
     </div>
     <p role="status" id="notice"></p>
     <div class="workshop">
      <div class="work-title">
        <div class="ferry-no" lang="en"><span></span>${esc(x.titleEn)}</div>
        <h1>${name(id)}</h1>
      </div>
      <div class="press">
        <div class="artboard">${poster(id)}</div>
        <div class="press-tools" hidden><span>${slide} 左右にドラッグ・タップで切替</span><button class="magnify">${expand}拡大する</button></div>
      </div>
      <div class="work-controls">
       <h2>${esc(n.q)}</h2>
       <p class="paper-only state">${esc(n.control)}　${esc(value)}<span>${esc(n.toggle)}　オフ</span></p>
       <div class="work-live" hidden>
        <div class="range-head"><label for="proof-value">${esc(n.control)}</label><output for="proof-value" aria-live="off">${value}</output></div>
        <input type="range" id="proof-value" value="${n.start}" min="0" max="${max}" data-unit="${esc(n.unit || "%")}" data-steps="${esc((n.steps || []).join("|"))}">
        <div class="extremes"><button data-edge="0">${esc(n.ends[0])}</button><button data-edge="${max}">${esc(n.ends[1])}</button></div>
        <div class="work-switches"><button class="layer" aria-pressed="false"><span>${tick}</span>${esc(n.toggle)}</button>
        <button class="rewind">${refresh}戻す</button></div>
        ${id === "pixel-art" ? '<label class="inspect-pixel" hidden>拡大する場所<select id="inspect"><option>猫の目元</option><option>船室の窓</option><option>灯台の光</option></select></label>' : ""}
       </div>
       <p class="ferry-alert" role="status"></p>
       <p class="look-for">${esc(n.focus)}${["memphis", "y2k"].includes(id) ? " つまみを動かすと、外した効果が戻ります。" : ""}</p>
       <a class="another" href="${path(next)}">${image(next, "lazy", "90px")}<span><small>次の作品　${num(((i + 1) % order.length) + 1)}</small>${name(next)}</span>${forward}</a>
      </div>
     </div>
     <section class="annotations">
      <div class="print-data">
        <div class="ferry-no">19:40　/　GATE B</div>
        <h2>${esc(description)}</h2>
        <div class="inks" role="group" aria-label="この作例の主な色">${n.palette.map((c) => `<span><i style="background:${c}"></i>${c.toUpperCase()}</span>`).join("")}</div>
        <a href="/styles/compare/?a=${id}&amp;b=${pair}">${split}<span>${name(pair)}と比べる</span></a>
        ${study ? `<a href="/styles/compare/?a=${id}&amp;b=${study}&amp;view=pass">${name(study)}と乗船券で比べる ↗</a>` : ""}
        <a href="/make/?finish=${id}">制作室でこの様式を試す ↗</a>
        <button class="print-sheet" hidden>${icon("M6 9V2H18V9M5 17H2V9H22V17H19M6 14H18V22H6ZM18 12H19")}この状態を印刷・PDF保存</button>
        <details class="output" hidden><summary>制作メモを取り出す</summary>
         <p>作例から読み取った色と、今の操作条件を記録します。図版や書体の再配布許諾は含みません。</p>
         <label>形式<select id="note-format"><option value="memo">日本語のメモ</option><option value="css">CSS（配色）</option><option value="json">JSON（作例の記録）</option><option value="link">この設定へのリンク</option></select></label>
         <p class="url-hint" hidden></p>
         <textarea id="edition-note" readonly rows="8" aria-label="単独作品の制作メモ"></textarea>
         <button id="select-note">全文を選択</button>
        </details>
      </div>
      <div class="work-notes">
       <h3>この一枚の仕組み</h3><p>${esc(n.try)}</p>
       <h3>見分ける手がかり</h3><p>${esc(n.difference)}</p>
       <h3>背景を知る</h3><p>${esc(n.history)}</p>
       <div class="refs"><a href="${esc(refs[id])}" target="_blank" rel="noreferrer">${esc(n.source)} ↗</a></div>
       <h3 class="usage">使いどころ</h3><p>${esc(use)}。</p>
       <h3>注意点</h3><p>${avoid.map(esc).join("、")}。${esc(checks)}</p>
      </div>
     </section>
     <p class="paper-only origin">最終便　19:40 ／ B乗り場　　Fragmenta の作例　·　${id}</p>
     <section class="footnotes">
      <div><h2>関連する項目</h2><ul class="related">${rel}</ul></div>
      <div class="refs"><h2>出典と利用条件</h2><p>${esc(rights)} 背景資料は上の解説の範囲で参照し、図版は独自に制作しています。作例と操作は独自の解釈です。</p><a href="/find/?section=styles">スタイルの索引へ ↗</a></div>
     </section>
    </article>`;
  }
  return { home, index, detail, compare: comparison(items, back) };
}
