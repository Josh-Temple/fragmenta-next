import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { guide, routes } from "./guide.mjs";
import { practice, practiceList, practiceIds } from "./practice/pages.mjs";
import { comparisons } from "./comparison.mjs";

const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
const base = read("base.css");
const license = read("NOTICE-MIT.txt").trim();
const definitions = new Map();
for (const id of Object.keys(guide)) {
  const module = file("works/" + id + ".mjs");
  definitions.set(id, (await import(module)).default);
}

const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const num = (n) => String(n).padStart(2, "0");
const path = (id) => "/entry/" + id + "/";
const icon = (d, n = 20) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const arrow = icon("M4 12h16m-7-7 7 7-7 7");
const clear = icon("M3 11a9 9 0 1 1 1 6M3 5v6h6");
const left = icon("M15 5l-7 7 7 7");
const right = icon("M9 5l7 7-7 7");
const grid = icon("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z");
const code = icon("M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16");
const download = icon("M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5");
const sliders = icon("M3 7h4m5 0h9M3 17h9m5 0h4M7 4h5v6H7zM12 14h5v6h-5z", 18);
const ruler = icon("M3 6h18v12H3zM7 6v5m5-5v3m5-3v5");
const search = icon("M20 20l-4.5-4.5M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0");
const excerpt = (x) => {
  const work = definitions.get(x.id);
  const params = [...x.parameters, ...(work.extra || [])];
  return `<ui-work aria-label="${esc(guide[x.id].subject)}" role="group"><template shadowrootmode="open"><style>${base}
${work.css}</style><div class="work" data-theme="light" style="${params.map((p) => "--" + p.key + ":" + p.default + (p.unit || "")).join(";")}">${work.html}</div></template></ui-work>`;
};
const pic = (id, eager = false) =>
  `<img src="/ui/thumbs/${id}.webp" width="720" height="504" alt="" loading="${eager ? "eager" : "lazy"}">`;
const ranges = (parameters, extra = false) =>
  parameters
    .map(
      (p) => `
<label class="ui-range">
 <span>${esc(p.label)}${extra ? "<small>実験</small>" : ""}</span><b data-number="${p.key}">${p.default}${esc(p.unit)}</b>
 <input type="range" aria-label="${esc(p.label)}" data-param="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.default}">
</label>`,
    )
    .join("");
const rightsText =
  "旧版のMIT許諾は、対象の出力実装コードと例文に限られます。再配布時には元の著作権表示と許諾全文を残してください。本図鑑の新作・図版・解説・指示文・ブランドへの一括許諾ではありません。書体は各OFLに従います。";
function exportsPanel(x, work) {
  return `<details class="ui-output">
  <summary>${code} コード・設定・AI指示文</summary>
  <div class="ui-package">
    <div><h2>この条件で持ち帰る</h2>
    ${practiceIds.includes(x.id) ? `<p><b>基本見本が出力されます。</b>課題は下の「応用例の再現条件」からコピーできます。</p>` : ""}
    <p data-diff></p>
    <p>単体HTMLは保存してブラウザで開けます。分けて使う場合は同じフォルダーにHTML、CSS、JavaScriptの順に保存してください。外部ライブラリは不要です。最新のブラウザで実行してください。</p>
    <p>${esc(work.access || x.checks)}</p>
    <p>作例内の入力、ファイル、途中の操作は含めません。設定を反映した初期画面で始まります。</p>
    <details class="ui-license"><summary>利用条件と必要な表示</summary><p>${rightsText}</p><p>新しい作例のコードは内容の確認用です。利用・再配布の前に権利者へ適用範囲を確認してください。</p><pre>${esc(license)}</pre></details>
    </div>
    <div class="ui-copy"><label>形式<select data-format>
      <option value="full">単体HTML（そのまま実行）</option>
      <option value="ai">AIへの実装指示文</option><option value="notes">制作メモ・手順・利用条件</option>
      <option value="json">設定と差分（JSON）</option>
      <option value="html">部品 1　HTML</option><option value="css">部品 2　CSS</option><option value="js">部品 3　JavaScript</option>
    </select></label>
    <p data-filename></p><p data-font-warning role="status"></p>
    <textarea data-code autocapitalize="off" autocomplete="off" aria-label="取得する内容の全文" rows="8" readonly spellcheck="false" wrap="off"></textarea>
    <div class="ui-copy-tools"><button data-copy>コピー</button><button data-select>全文選択</button><button data-download>${download} 保存</button></div>
    <div role="status" data-result></div></div>
  </div>
  </details>`;
}

function buildIndex(items, discovery) {
  const hero = items.find((x) => x.id === "elastic-button");
  const feature = ["inline-validation", "glass-tilt", "command-palette"];
  const shelf = (x, i) => {
    const g = guide[x.id];
    const keywords = [
      x.id,
      x.titleJa,
      x.aliases,
      ...x.tags,
      x.categoryLabel,
      x.description,
      x.use,
      g.name,
      g.subject,
      g.question,
      g.action,
      routes[g.route],
      "コード 実装 HTML CSS JavaScript AI指示文 プロンプト",
    ].join(" ");
    return `<a href="${path(x.id)}" class="ui-tile" data-key="${x.id}" data-group="${g.route}" data-terms="${esc(keywords)}">
      <div>${pic(x.id, i < 4)}</div><span>${num(i + 1)}</span><section><h3>${esc(x.titleJa)}</h3><p>${esc(g.question)}</p></section>
    </a>`;
  };
  return `<article class="ui ui-index" data-ui="elastic-button" data-synonyms="${esc(JSON.stringify(discovery.synonyms))}">
  <div class="ui-front">
    <div class="ui-front-title">
      <div class="ui-front-links"><a href="#practice-list" class="ui-eyebrow">実務の${practiceIds.length}課題 ↓</a>
        <button data-shelf>30作から探す ${icon("M12 3v18m-7-7 7 7 7-7", 17)}</button>
      </div>
      <h1>UIパターン図鑑</h1>
      <p>使いやすさは、どこで変わる？<br>触って比べて、コードやAI指示文を持ち帰れます。</p>
    </div>
    <div class="ui-hero">${excerpt(hero)}</div>
    <div class="ui-invite"><h2>赤いキーを押して、離す。</h2><p data-invite role="status">長く押すと、沈んでいる時間が線に残ります。</p>
    <a class="ui-go" href="${path(hero.id)}">ばねの強さを変えてみる ${arrow}</a></div>
  </div>
  <p class="ui-error" role="alert"></p>
  ${practiceList()}
  <div class="ui-shortcuts"><b>次に試すなら</b>${feature.map((id, i) => `<a href="${path(id)}">${["入力ミスを直す", "ガラスを傾ける", "キーで作品を探す"][i]} ${right}</a>`).join("")}</div>
  <div class="ui-shelf">
    <div class="ui-shelf-head"><h2 tabindex="-1">目的から探す</h2><span data-count role="status">30作</span>
    <label class="ui-search">${search}<input aria-label="UI作品を検索" type="search" placeholder="例　押す、読み込み、エラー"></label></div>
    <div class="ui-filters" role="group" aria-label="目的を選択">
      ${Object.entries({ all: "すべて", ...routes })
        .map(
          ([key, t]) =>
            `<button data-route="${key}" aria-pressed="${key === "all"}">${t}</button>`,
        )
        .join("")}
    </div>
    <div class="ui-wall">${items.map(shelf).join("")}</div>
    <div data-none hidden><p>条件に合う作品がありません。短い言葉に変えるか、条件を外して探せます。</p><button data-undo>すべて表示</button></div>
  </div>
  </article>`;
}

export function uiPages(ids, discovery) {
  const items = [...ids.values()].filter((x) => x.section === "browse");
  assert.deepEqual(
    items.map((x) => x.id),
    Object.keys(guide),
  );
  for (const id of practiceIds) assert(definitions.has(id));
  assert.deepEqual(Object.keys(comparisons), Object.keys(guide));
  assert.equal(items.flatMap((x) => x.states).length, 120);
  assert.equal(items.flatMap((x) => x.parameters).length, 63);
  for (const x of items) {
    assert.deepEqual(
      x.states.map((s) => s.id),
      Object.keys(guide[x.id].steps),
    );
    assert.equal(x.publication, "live");
    assert.deepEqual(x.rights, { status: "CONFIRMED", grantActive: true });
  }
  const title = (id) => esc(ids.get(id).titleJa);
  function detail(x, rel, refs) {
    const { id, states, parameters, comparison: c } = x;
    const g = guide[id],
      work = definitions.get(id),
      i = items.indexOf(x);
    const prev = items[(i + items.length - 1) % items.length],
      next = items[(i + 1) % items.length];
    const lead = parameters.find((p) => p.key === work.lead);
    const extra = work.extra || [];
    return `<article class="ui ui-detail" data-ui="${id}">
    <div class="ui-folio">
      <a href="/ui/">${grid} UI一覧</a>
      <div><a href="${path(prev.id)}" aria-label="前の作品　${title(prev.id)}">${left}</a><span>${num(i + 1)} / 30</span><a href="${path(next.id)}" aria-label="次の作品　${title(next.id)}">${right}</a></div>
      <button id="pin" data-id="${id}">項目保存 ＋</button>
    </div><p role="status" id="notice"></p>
    <div class="ui-exhibit">
      <div class="ui-title"><div class="ui-title-line"><div class="ui-eyebrow" lang="en">${g.name}</div>
      ${practiceIds.includes(id) ? `<button type="button" data-practice-jump>課題を試す ↓</button>` : ""}</div><h1>${title(id)}</h1></div>
      <div class="ui-ask"><h2>${esc(g.question)}</h2><p>${esc(g.action)}</p></div>
      <div class="ui-preview">
        <div class="ui-bar"><div role="group" aria-label="同じ条件で比較">
        <button data-bad="false" aria-pressed="true">改善例</button><button data-bad="true" aria-pressed="false">問題例</button></div>
        <button data-reset>${clear} 初期化</button>
        <button data-tune-access aria-expanded="false" aria-controls="tuner">${sliders} 調整</button></div>
        <div class="ui-viewport">${excerpt(x)}</div>
        <div class="ui-summary"><span data-state-name></span><span data-dim></span>
          <button data-inspect aria-expanded="false" aria-controls="inspect">${ruler} 仕組み</button>
          <button data-tune aria-expanded="false" aria-controls="tuner">${sliders} 調整</button></div>
        <div id="tuner" hidden>
          <select aria-label="作品のそばで調整する値" data-tune-key>${[...parameters, ...extra].map((p, i) => `<option value="${p.key}"${p === lead ? " selected" : ""}>${esc(p.label)}${i >= parameters.length ? "（実験）" : ""}</option>`).join("")}</select>
          <b data-tune-value></b>
          <input type="range" aria-label="値を調整" data-tune-range>
        </div>
        <p class="ui-error" role="alert"></p>
        <div data-meter hidden aria-hidden="true"></div>
        <div class="ui-compare" role="status"><b data-why-title>改善例</b><span data-why>${esc(g.lesson)}</span></div>
      </div>
      <div class="ui-panel">
        <div class="ui-states"><h3>状態を試す</h3><div role="group" aria-label="状態を試す">${states.map((s) => `<button data-pick="${s.id}" title="${esc(g.steps[s.id])}" aria-pressed="false">${esc(s.label)}</button>`).join("")}</div></div>
        ${lead ? ranges([lead]) : ""}
        <details class="ui-settings"><summary>数値・幅・明暗・動きを変える</summary><div>
          <div class="ui-environment"><label>表示幅<select data-width><option value="0">自動</option><option value="360">360px</option><option value="600">600px</option><option value="840">840px</option></select></label>
          <label><input type="checkbox" data-dark>暗くする</label>
          <label><input type="checkbox" data-reduce>動きを減らす</label></div>
          <p data-motion></p>
          ${ranges(parameters.filter((p) => p !== lead))}
          ${ranges(extra, true)}
          ${extra.length ? "<p>「実験」はこの作品で加えた調整値です。</p>" : ""}
        </div></details>
        <div class="ui-transfer">
          <button data-send-ui>この設定を制作室へ ${arrow}</button>
          <p>数値・表示条件は制作室で名前を付けて保存できます。上の「項目保存」は図鑑の目印だけです。</p>
          <p data-send-result role="status"></p>
        </div>
        <button class="ui-take" data-take>${code} コード・AI指示文を取得 ${arrow}</button>
        <p role="status" data-stale hidden></p>
      </div>
    </div>
    <details id="inspect" class="ui-inspector"><summary>${ruler} 仕組みを観察</summary>
      <div><section><h3>現在の状態</h3><p data-read></p><p class="ui-minor" data-next></p>
      <label><input type="checkbox" data-bounds> 操作範囲と区切りを表示</label>
      <p data-focus></p><p class="ui-minor">破線は要素の境界です。指の接触面は測っていません。</p></section>
      <section><h3>この画面の値</h3><dl data-measure></dl></section>
      <section><h3>直近の変化</h3><ol data-log></ol><p class="ui-minor">入力の内容は記録しません。</p></section></div>
    </details>
    ${exportsPanel(x, work)}
    ${practice(id)}
    <section class="ui-notes">
      <div><div class="ui-eyebrow">${esc(g.subject)}</div><h2>${esc(c.changedElement)}</h2><p>${esc(x.description)}</p></div>
      <div><h3>改善例で試すこと</h3><p>${esc(c.goodReason)}</p><h3>実際の製品で起こりうる問題</h3><p>${esc(c.badReason)}</p><p class="ui-minor">比較画面で再現するのはこのうち一部です。図鑑の操作経路、フォーカスの印、端末の動き低減は保ちます。</p></div>
      <div><h3>使いどころ</h3><p>${esc(x.use)}</p><h3>注意点</h3><p>${esc(x.avoid)}</p><h3>確かめ方</h3><p>${esc(x.checks)}</p></div>
    </section>
    <div class="ui-follow"><div><h2>あわせて試す</h2><ul class="related">${rel}</ul></div>
    <a href="${path(next.id)}">${pic(next.id)}<div><span>次の作品　${num(((i + 1) % items.length) + 1)}</span><h3>${title(next.id)}</h3></div>${right}</a></div>
    <details class="ui-refs"><summary>出典と利用条件</summary>
    ${refs || ""}
    <p>${rightsText}</p>
    </details>
    </article>`;
  }
  return {
    index: buildIndex(items, discovery),
    home: `<section class="start ui-home"><div class="kicker">UIパターン図鑑　／　30作</div><h2>押した先に、何が起きる？</h2><div class="studies">${["elastic-button", "glass-tilt", "inline-validation"].map((id) => `<a href="${path(id)}">${pic(id)}<small>${title(id)}</small>${guide[id].question}</a>`).join("")}</div><a href="/ui/">UIを操作して、コードを持ち帰る →</a></section>`,
    has: (id) => definitions.has(id),
    detail,
  };
}

export function uiAssets(save, ids, offline) {
  const modules = [],
    media = {},
    fonts = {};
  const css = read("gallery.css");
  const fontCSS = read("../styles/fonts.css").split(".ferry-print")[0];
  save("ui/gallery.css", fontCSS + css);
  save("ui/NOTICE-MIT.txt", license);
  save("ui/practice.mjs", read("practice/client.mjs"));
  save("ui/practice.css", read("practice/practice.css"));
  const runtime = read("runtime.mjs");
  const client = read("client.mjs");
  const reuse = read("reuse.mjs");
  for (const [name, value] of Object.entries({ runtime, client, reuse }))
    save("ui/" + name + ".mjs", value);
  for (const [id, work] of definitions) {
    const x = ids.get(id);
    const controls = [...x.parameters, ...(work.extra || [])];
    assert.equal(new Set(controls.map((p) => p.key)).size, controls.length);
    for (const p of controls) {
      assert.match(p.key, /^[a-z][a-zA-Z0-9]+$/);
      assert.ok(p.min < p.default && p.default < p.max && p.step > 0, p.key);
    }
    if (work.lead) assert.ok(x.parameters.some((p) => p.key === work.lead));
    const faces = [...fontCSS.matchAll(/@font-face\s*\{[^}]*\}/g)]
      .map((m) => m[0])
      .filter((f) =>
        (work.fonts || []).some((name) =>
          f.includes("font-family: " + name + ";"),
        ),
      );
    const meta = {
      id,
      title: x.titleJa,
      states: x.states,
      controls,
      count: x.parameters.length,
      ...guide[id],
      good: x.comparison.goodReason,
      bad: x.comparison.badReason,
      example: comparisons[id],
      use: x.use,
      avoid: x.avoid,
      checks: x.checks,
      access: work.access,
      fonts: faces,
      license,
      rights: x.rights,
      rightsText,
      description: x.description,
    };
    const spec = `{ meta:${JSON.stringify(meta)}, setup:${work.setup.toString()} }`;
    save(`ui/works/${id}.mjs`, "export default " + spec + ";\n");
    const thumb = "ui/thumbs/" + id + ".webp";
    const buf = readFileSync(file("thumbs/" + id + ".webp"));
    assert.equal(buf.toString("ascii", 8, 12), "WEBP", thumb);
    save(thumb, buf);
    if (offline)
      media["/" + thumb] = "data:image/webp;base64," + buf.toString("base64");
    if (!offline) continue;
    modules.push(JSON.stringify(id) + ":" + spec);
    for (const face of faces) {
      const name = face.match(/fonts\/([\w-]+)\.woff2/)[1];
      fonts[name] = {
        url:
          "data:font/woff2;base64," +
          readFileSync(file("../styles/fonts/" + name + ".woff2")).toString(
            "base64",
          ),
        notice: read(
          "../styles/fonts/" + name.replace("-italic", "") + "-LICENSE.txt",
        ),
      };
    }
  }
  const plain = (s) =>
    s
      .replace(/^import .+;\n/gm, "")
      .replaceAll("export function ", "function ")
      .replaceAll("export async function ", "async function ");
  const codeText = offline
    ? `const uiDemo=(()=> {
    ${plain(runtime)}
    ${plain(reuse)}
    ${plain(client)}
    const works={${modules.join(",\n")}};
    return {mount:(page,url)=>mount(page,url,works[page.dataset.ui])};
  })();`
    : "";
  return { media, css, code: codeText, fonts };
}
