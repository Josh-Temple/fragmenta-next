import { studioPage, buildRecipes } from "./studio/pages.mjs";
import { planScript } from "./plan-schema.mjs";
import { uiPages, uiAssets } from "./ui/pages.mjs";
import { stylePages } from "./styles/pages.mjs";
import { assets } from "./styles/assets.mjs";
import { posePages } from "./poses.mjs";
import { cameras, studio, cameraIndex } from "./camera-build.mjs";
import { plate } from "./plates.mjs";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  copyFileSync as copy,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { art, base } from "../prototypes/integrated/art.js";
process.chdir(dirname(fileURLToPath(import.meta.url)));
const src = "../prototypes/integrated/",
  out = "../dist/",
  load = (f) => read(f, "utf8"),
  data = (f) => JSON.parse(load("../docs/requirements/" + f + ".json"));
const catalog = data("CONTENT_CATALOG"),
  discovery = data("DISCOVERY"),
  ids = new Map(catalog.map((x) => [x.id, x]));
const topics = new Map(
  load("../docs/phase-03/catalog.md")
    .split("\n")
    .slice(6)
    .filter(Boolean)
    .map((l) => {
      let f = l.split("|");
      return [f[0], f[3]];
    }),
);
const sections = new Map(),
  byTopic = new Set(),
  denied = discovery.excludedPairs.map((x) => x.ids.slice().sort().join("|"));
assert.equal(ids.size, 334);
assert.equal(catalog.length, 334);
assert.equal(catalog.filter((x) => x.publication === "draft").length, 264);
assert.equal(catalog.flatMap((x) => x.related).length, 1148);
for (const x of catalog) {
  assert.match(x.id, /^[\w-]+$/);
  assert(topics.get(x.id));
  sections.set(x.section, x.sectionJa);
  byTopic.add(topics.get(x.id));
  for (const edge of x.related) {
    assert(ids.has(edge.to));
    assert.equal(edge.from, x.id);
    assert(!denied.includes([x.id, edge.to].sort().join("|")));
  }
}
assert.equal(
  new Set(
    catalog.flatMap((x) =>
      x.related.map((e) => [e.from, e.kind, e.to].join("|")),
    ),
  ).size,
  1148,
);
assert.equal(topics.size, 334);
assert.equal(byTopic.size, 10);
assert.equal(catalog.filter((x) => x.publication === "proposal").length, 10);
for (const [, , group] of discovery.directions) {
  const [c, a, p, style] = group.split(" ");
  for (const [id, section] of [
    [c, "composition"],
    [a, "angles"],
    [p, "poses"],
    [style, "styles"],
  ])
    assert.equal(ids.get(id)?.section, section, id);
}
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const pub = {
  draft: "草稿・未検証",
  proposal: "企画・未実装",
  collection: "選集",
  tool: "ツール",
  live: "解説",
};
const entries = {},
  put = (key, title, body) => (entries[key] = { title, body });
const options = (arr) =>
  [...arr]
    .map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`)
    .join("");
const axes = [
  ["c", "構図", "composition"],
  ["a", "視点", "angles"],
  ["p", "姿勢", "poses"],
];
const specs = Object.fromEntries(
  catalog
    .filter((x) => axes.some((a) => a[2] === x.section))
    .map((x) => [x.id, x.promptSpec]),
);
assert.equal(Object.keys(specs).length, 84);
specs["P-001"].templates.jaGuide =
  "片足に重心を移し、肩と腰を反対方向に傾ける。";
specs["P-013"].templates.jaGuide =
  "前足のかかとが地面に触れる瞬間を捉え、反対側の腕を前に振る。";
const exhibitionLink = '<p><a class="cta" href="/exhibition/">光の距離　四つの作品を動かす ↗</a></p>';
put("/make/", "制作室", studioPage(catalog, discovery) + exhibitionLink);
put("/compare/", "画像を比べる", '<section id="imageCompare"><h1>画像を比べる</h1><p>ブラウザで2枚の画像を比較します。画像は外部に送信しません。</p></section>');
put("/tools/", "制作の道具", `<section class="reader"><div class="kicker">FRAGMENTA / WORKBENCH</div>
<h1>制作の道具</h1><p>手元で比べ、調整し、使った条件を持ち帰る。</p>
<div class="sections tools-index">
<a href="/make/"><small>01 制作室</small>画面を組み立てる <em>→</em></a>
<a href="/compare/"><small>02 画像比較</small>違いを見つける <em>→</em></a>
<a href="/entry/tool-color-contrast/"><small>03 配色</small>読み取れる色を探す <em>→</em></a>
<a href="/entry/tool-japanese-typography/"><small>04 組版</small>言葉の見え方を整える <em>→</em></a>
<a href="/saved/"><small>05 保存</small>制作案を続ける <em>→</em></a>
</div></section>`);


const find = (q) => "/find/?q=" + encodeURIComponent(q);
const label = (x) => esc(x.titleJa);
const simple = (id, text) =>
  `<a href="/entry/${id}/">${text || label(ids.get(id))} <i>↗</i></a>`;
const points = discovery.directions
  .map(([t]) => `<a href="${find(t)}">${t}</a>`)
  .join("");
const form = `<form action="/find/" role="search"><input type="search" name="q" aria-label="図鑑を検索" placeholder="印象、技法、IDで探す"><button aria-label="検索する">検索 ↗</button></form>`;
const links = `<div class="keys">${points}</div>`;
const sectionLinks = [...sections]
  .map(
    ([k, v], i) =>
      `<a href="/find/?section=${encodeURIComponent(k)}"><small>0${i + 1}</small>${esc(v)}<em>${catalog.filter((x) => x.section === k).length} →</em></a>`,
  )
  .join("");
const labLink = (key, text) =>
  `<a class="cta" href="/study/#${key}">${text} <span>↗</span></a>`;

const works = catalog.filter((x) => x.section === "composition");
assert.equal(works.length, 36);
const poses = posePages(ids);
const styles = stylePages(ids, discovery.finishes);
const ui = uiPages(ids, discovery);
put("/ui/", "UIパターン図鑑", ui.index);
put("/styles/", "デザインスタイル図鑑", styles.index);
put("/styles/compare/", "様式を比べる", styles.compare);
put("/poses/", "ポーズと所作", poses.index);
put("/angles/", "港の撮影実験", cameraIndex(ids));
const introWorks = [
  ["C-014", "余白", "小舟を目立たせるには？"],
  ["C-025", "輪郭", "くちばしの先はどこ？"],
  ["C-001", "配置", "木を真ん中に置くと？"],
];
const opening = introWorks.map(([id]) => ids.get(id));
const sequence = [...opening, ...works.filter((x) => !opening.includes(x))];
const thumb = (x, title, question) =>
  `<a href="/entry/${x.id}/"><div class="print">${plate(x.id)}</div><div><small>${esc(title)}</small>${esc(question)}</div></a>`;
put(
  "/composition/",
  "構図を見比べる",
  `<section><div class="kicker">構図　／　36作</div><h1>構図を見比べる</h1><p>絵を選んで、A と B を切り替えてみてください。図と解説はすべて検証前の草稿です。</p><div class="gallery">${sequence.map((x) => thumb(x, x.id, x.titleJa)).join("")}</div></section>`,
);
function compare(x) {
  const a = plate(x.id),
    b = plate(x.id, true);
  assert.notEqual(a, b);
  const follow = sequence[(sequence.indexOf(x) + 1) % sequence.length];
  return `<figure data-plate="${x.id}">
 <div class="print pair">${b}${a}<div class="cut" hidden></div></div>
 <div class="switch"><button aria-pressed="true">A　元の例</button><button aria-pressed="false">B　変更後</button><button aria-pressed="false">並べる</button></div>
 <label class="wipe">境界を動かす<input type="range" min="0" max="100" value="100" aria-label="左に作例A、右に比較B"></label>
 <figcaption><div><b>A</b> ${esc(x.example)}</div><div><b>B</b> ${esc(x.contrast)}</div><small>変えた条件　${esc(x.changed)}</small></figcaption>
 ${{ "C-014": "小舟の位置と大きさは同じです。一人旅の静けさを伝えたいときと、港のにぎわいを伝えたいときで、どちらを選びますか？", "C-025": "鳥の形は同じです。鳥の種類を見せたいなら先端までくっきりと。正体を隠したいなら、背景の黒に輪郭を溶かす手もあります。", "C-001": "木と地平線の大きさは同じです。中央に置けば左右の空きが揃い、右に寄せれば左側に見出しを置けます。" }[x.id] || ""}
 <div class="next"><a href="/composition/">構図36作の一覧</a><a href="/entry/${follow.id}/">次は${esc(follow.titleJa)} →</a></div></figure>`;
}
put(
  "/",
  "視覚表現の図鑑",
  `
<section class="cover">
 <div class="print" id="print">${art(base, "cover")}<span>港の連作　01　／　04</span></div>
 <div class="intro"><div class="kicker">見比べて学ぶ、視覚表現の図鑑　全334項目</div><h1>渡し場</h1>
 <p>旅人の背丈はそのままに、<br>向こう岸を近くに見せるには？</p>
 <button id="first" class="cta">向こう岸を近づける</button>
 <div id="hint" role="status">赤い鞄の旅人と、対岸の建物に注目。</div>
 <label for="dist">撮影距離 <output id="metre">6.0 m</output></label><input id="dist" type="range" min="6" max="12" step=".1" value="6">
 ${labLink("harbor", "撮影を試す")}</div>
</section>
<section class="start"><h2>構図36作から、まず３作</h2><div class="studies">${introWorks.map(([id, t, q]) => thumb(ids.get(id), t + "　／　草稿", q)).join("")}</div><a href="/composition/">構図36作を一覧で見る →</a></section>
${exhibitionLink}
${cameras}
${poses.home}
${styles.home}
${ui.home}
<section class="explore"><div><div class="kicker">図鑑　／　334 項目</div><h2>どんな印象にしたい？</h2></div><div>${form}${links}</div></section>
<section><h2>「渡し場」から続く港の連作</h2><div class="studies">
<a href="/study/#C-001"><div class="print">${art(base, "pine", true)}</div><small>02　構図　／　草稿</small>堤防の一本松　↗</a>
<a href="/study/#inline-validation"><div class="stub"><b>FERRY</b><span>B　—　07</span><strong>19:40</strong></div><small>03　入力と訂正</small>夜の乗船券　↗</a>
<a href="/study/#tool-japanese-typography"><div class="type"><b>潮待ちの夜</b><span>海峡通信　　第七号</span></div><small>04　日本語組版</small>最終便　↗</a>
</div></section><section><h2>分野から探す</h2><div class="sections">${sectionLinks}</div></section>`,
);
put(
  "/find/",
  "索引",
  `<section class="reader"><h1>図鑑を探す</h1>${form}${links}
<div class="filters"><select id="section" aria-label="分野"><option value="">全分野</option>${options(sections)}</select>
<select id="topic" aria-label="主題"><option value="">全主題</option>${options([...byTopic].map((t) => [t, t]))}</select>
<select id="state" aria-label="状態"><option value="">全状態</option>${options(Object.entries(pub))}</select><a href="/find/">条件解除</a></div>
<div id="suggest"></div><p id="total" role="status">索引を読み込んでいます</p><div id="list"></div><button class="cta" hidden id="more">続きを見る ↓</button></section>`,
);
put(
  "/saved/",
  "保存した項目",
  '<section class="reader"><h1>保存した項目</h1><p>このブラウザに保存されます。撮影条件は「渡し場」の「保存版」から確認できます。</p><section id="planLibrary"></section><h2>図鑑のお気に入り</h2><div id="list"></div></section>',
);
const specimen = `<section id="tone"><div id="sample">海の向こうに、灯りがともる。</div><div class="filters"><label>文字 <input type="color" id="fg" value="#172623"></label><label>背景 <input type="color" id="bg" value="#f6f4eb"></label><button id="swap">色を交換 ⇄</button></div><output id="ratio"></output><p>通常の文字は AA 4.5、AAA 7 以上。大きな文字は AA 3、AAA 4.5 以上。判定には丸める前の比率を使います。</p><input id="css" aria-label="配色CSS" readonly></section>`;
const typeTool = `<section id="typeTool"><h2>自分の文章で試す</h2><label>本文<textarea id="copyText" rows="4" maxlength="10000">最終便は19:40。Gate Bにはまだ灯りがある。岸壁にひとり残った切符売りが、風にめくれる時刻表を手で押さえた。</textarea></label>
<div class="typeControls">${[
  ["size", "文字サイズ", 12, 36, 1, 17],
  ["line", "行高", 1, 2.5, 0.05, 1.8],
  ["space", "字間", 0, 0.25, 0.01, 0.04],
  ["width", "本文幅", 12, 48, 1, 32],
]
  .map(
    ([id, t, min, max, step, v]) =>
      `<label>${t} <output id="${id}Val"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`,
  )
  .join("")}</div>
<label>書体 <select id="font"><option value="serif">明朝</option><option value="sans-serif">ゴシック</option></select></label>
<div id="galley"><h3>潮待ちの夜</h3><p></p><a href="/study/#tool-japanese-typography">最終便の行間を比べる ↗</a></div><label>組版のCSS<textarea id="typeCSS" rows="7" readonly></textarea></label><small>入力した文章はこの画面だけで使います。</small></section>`;
const bullets = (t, v) =>
  !v || !v.length
    ? ""
    : `<section><h2>${t}</h2>${Array.isArray(v) ? "<ul>" + v.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ul>" : "<p>" + esc(v) + "</p>"}</section>`;
const demos = {
  "C-001": "一本松を動かす",
  "inline-validation": "便名の訂正を試す",
  "tool-japanese-typography": "行間を調整する",
};
const cards = [];
for (const x of catalog) {
  const {
    id,
    section,
    sectionJa,
    publication,
    description,
    related,
    sources,
    rights,
  } = x;
  const topic = topics.get(id),
    s = pub[publication];
  const detail = sources
    .map(
      (r) =>
        `<p>${/^https?:\/\//.test(r.url) ? `<a href="${esc(r.url)}" rel="noreferrer">${esc(r.title || r.label || r.url)} ↗</a>` : esc(r.label || r.title)}<br>${esc(r.scope || r.note)} <small>${esc(r.rights)}</small></p>`,
    )
    .join("");
  const rel = related
    .map(
      (e) =>
        `<li>${simple(e.to)}${e.reason ? "<div>" + esc(e.reason) + "</div>" : ""}</li>`,
    )
    .join("");
  put(
    "/entry/" + id + "/",
    x.titleJa,
    section === "browse" && ui.has(id)
      ? ui.detail(x,rel,detail)
      : section === "styles"
      ? styles.detail(x, rel)
      : `<article class="reader"><a href="/find/?section=${encodeURIComponent(section)}">← ${esc(sectionJa)}</a>
 <div class="kicker">${esc(topic)}　／　${id}</div><h1>${label(x)}</h1><small>${esc(x.titleEn)}</small>
 <div class="row"><strong>${s}</strong><button id="pin" data-id="${id}">保存する ＋</button></div><p role="status" id="notice"></p>
 ${section === "composition" ? compare(x) : section === "poses" ? poses.detail(x) : studio(id)}
 <p class="lead">${esc(description)}</p>
 ${id === "tool-japanese-typography" ? typeTool : ""}${demos[id] ? labLink(id, demos[id]) : id === "tool-color-contrast" ? specimen : ""}
 ${specs[id] ? `<p><a href="/make/?${axes.find((a) => a[2] === section)[0]}=${id}">この条件で制作指示を作る ↗</a></p>` : ""}
 ${bullets("使いどころ", x.use)}${bullets("見え方の理由", x.why)}${["composition", "poses"].includes(section) ? "" : `${bullets("作例", x.example)}${bullets("比べてみる", x.contrast)}${bullets("変えた条件", x.changed)}`}${bullets("注意点", x.avoid)}${bullets("確認すること", x.checks)}${bullets("企画段階の要件", x.acceptance)}
 ${rel ? "<section><h2>" + (section === "collections" ? "収録項目" : "関連する項目") + '</h2><ul class="related">' + rel + "</ul></section>" : ""}
 <section class="refs"><h2>出典と利用条件</h2>${detail || "<p>個別の参照資料は未登録です。</p>"}<p>${typeof rights === "string" ? esc(rights) : "旧版の許諾は対象の出力例に限られます。このページや図版への一括許諾はありません。"}</p></section></article>`,
  );
  cards.push({
    id,
    t: x.titleJa,
    en: x.titleEn,
    s: section,
    label: sectionJa,
    p: publication,
    status: s,
    topic,
    aliases: x.aliases,
    hints: [
      x.categoryLabel,
      ...x.tags,
      ...(x.purposes || []).map((p) => p.titleJa),
      ...(Array.isArray(x.use) ? x.use : [x.use]),
    ].join(" "),
    desc: description,
  });
}
put(
  "/404/",
  "見つかりません",
  '<section><h1>項目が見つかりません</h1><a href="/find/">索引で探す →</a></section>',
);
const shell = `<a class="skip" href="#main">本文へ</a><header><a href="/" class="logo"><svg width="29" height="29" viewBox="0 0 32 32"><path fill="currentColor" d="M0 1H31L19 12H0ZM0 15H17L0 31Z"/><circle cx="25" cy="23" r="6" fill="var(--red)"/></svg>Fragmenta</a><nav><a href="/find/">索引</a><a href="/styles/">様式</a><a href="/ui/">UI</a><a href="/make/">制作</a><a href="/entry/tool-color-contrast/">配色</a><a href="/saved/">保存</a></nav></header><main id="main" tabindex="-1">BODY</main><footer><a href="/">Fragmenta　／　視覚表現の図鑑</a><a href="/tools/">制作の道具 ↗</a><a href="/find/">全項目 ↗</a></footer>`;
const galleryCSS = '<link rel="stylesheet" href="/styles/gallery.css">';
const uiCSS = '<link rel="stylesheet" href="/ui/gallery.css">';
const html = (title, body, gallery = false, studies = false) =>
  `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} ｜ Fragmenta</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/atlas.css">${gallery ? galleryCSS : ""}${studies ? uiCSS : ""}<body>${shell.replace("BODY", () => body)}<script type="module" src="/atlas.js"></script></body></html>`;
const save = (path, body) => {
  mkdirSync(dirname(out + path), { recursive: true });
  write(out + path, body);
};
const subjects = ["city", "sea", "camera", "pose"];
const exhibition = load("plates/index.html").replace("/* ART */", () =>
  subjects.map(id => load("plates/" + id + ".js")).join("\n;\n")
);
const gallery = exhibition.replace("START_INDEX", "0");
save("exhibition/index.html", gallery);
subjects.forEach((id, i) => save("exhibition/" + id + "/index.html",
  exhibition.replace("START_INDEX", String(i))));
const styleAssets = assets(save, process.argv.includes("--offline"));
const uiFiles = uiAssets(save, ids, process.argv.includes("--offline"));
const studioJS = (() => {
  const files = ["schema", "render", "prompt", "client"];
  return "(()=>{\n" + files.map((name) => load("studio/"+name+".mjs")
    .replace(/^import [^;]+;[ \t]*$/gm, "")
    .replace(/^export (?=(?:async )?(?:function|const|let|class)\b)/gm, ""))
    .join("\n;\n") + "\nwindow.FragmentaStudio={clean,thumb,mount,options:STUDIO_OPTIONS};\n})();";
})();
const extraJS = [studioJS, load("image/compare.js"), load("tools/tools.js"), planScript(catalog)].join("\n;\n");
const extraCSS = ["studio/studio.css", "image/compare.css", "tools/tools.css", "plans.css"].map(load).join("\n");
save("atlas-07f.js", extraJS);

for (const [path, { title, body }] of Object.entries(entries))
  save(
    path === "/404/" ? "404.html" : path + "index.html",
    html(title, body, path === "/" || body.includes("data-ferry=") || path === "/entry/tool-color-contrast/" || path === "/entry/tool-japanese-typography/", body.includes("data-ui=")),
  );
const previews = Object.fromEntries(
  works.map((x) => [
    x.id,
    plate(x.id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '),
  ]),
);
for (const [id, svg] of Object.entries(previews))
  save("plates/" + id + ".svg", svg);
const recipes = buildRecipes(specs, catalog, discovery);
save("recipes.json", JSON.stringify(recipes));
copy("camera.mjs", out + "camera.mjs");
copy("compose.mjs", out + "compose.mjs");
const pack = { cards, ...discovery };
save("catalog.json", JSON.stringify(pack));
copy("atlas.js", out + "atlas.js");
save("atlas.css", load("atlas.css") + "\n" + extraCSS);
mkdirSync(out + "study", { recursive: true });
for (const f of [
  "app.js",
  "art.js",
  "lab.css",
  "lab.js",
  "stage.js",
  "grain.png",
  "style.css",
  "index.json",
  "tilt.json",
  "THREE-LICENSE.txt",
])
  copy(src + f, out + "study/" + f);
const study = (s) =>
  s
    .replace('href="#harbor"', 'href="/"')
    .replace('href="#index"', 'href="/find/"')
    .replace("試作 v1", "撮影実験 v1");
save(
  "study/app.js",
  load(src + "app.js")
    .replace(
      'if (key === "index") {',
      'if (key === "index") { location.replace("/find/"); return;',
    )
    .replace(
      "const id = library.retired[key.toUpperCase()] || key;",
      'const id = library.retired[key.toUpperCase()] || key; if (extras.includes(id)) { location.replace("/entry/"+id+"/"); return; }',
    ),
);
save("study/index.html", study(load(src + "index.html")));
const redirects = [];
assert.equal(Object.keys(discovery.retired).length, 84);
for (const [old, id] of Object.entries(discovery.retired)) {
  assert(ids.has(id));
  for (const v of [old, old.toLowerCase()])
    for (const from of ["/composition/" + v, "/entry/" + v + "/"])
      redirects.push(from + " /entry/" + id + "/ 301");
}
save("_redirects", redirects.join("\n") + "\n");
console.log("334 entries • 1148 references • 84 retired IDs");
if (process.argv.includes("--offline")) {
  const dest = resolve(process.env.OUTPUT || "../preview");
  mkdirSync(dest, { recursive: true });
  execFileSync("python3", [resolve(src + "offline.py")], { cwd: dest });
  const lab = study(load(dest + "/Fragmenta-05.html"))
    .replace('href="/"', 'href="#/" target="_top"')
    .replace('href="/find/"', 'href="#/find/" target="_top"');
  const css = (load("atlas.css") + "\n" + extraCSS).replace(
    "/study/grain.png",
    "data:image/png;base64," + read(src + "grain.png").toString("base64"),
  );
  const code =
    load(src + "art.js")
      .replace("export { layers };", "")
      .replaceAll("export ", "") +
    "\n{\n" +
    load("compose.mjs").replace("export function", "function") +
    "\n" +
    "const cameraDemo=(()=>{" +
    load("camera.mjs").replaceAll("export ", "") +
    ";return {mount}})();\n" +
    "const styleDemo=(()=>{" +
    load("styles/effects.mjs").replaceAll("export ", "") +
    "\n" +
    load("styles/controls.mjs")
      .replace(/^import .+;\n/, "")
      .replaceAll("export ", "") +
    ";return {mount}})();\n" +
    uiFiles.code + "\n" + extraJS + "\n" +
    load("atlas.js").split("\n").slice(3).join("\n") +
    "\n}";
  // A single embedded image per work serves both the wall and comparisons.
  const embedded = Object.fromEntries(
    Object.entries(entries).map(([path, entry]) => [
      path,
      {
        ...entry,
        body: entry.body.replace(
          / srcset="\/styles\/thumbs\/[^"]+" sizes="[^"]+"/g,
          "",
        ),
      },
    ]),
  );
  const bundle = JSON.stringify({
    entries: embedded,
    pack,
    recipes,
    study: lab,
    gallery,
    previews,
    media: { ...styleAssets.media, ...uiFiles.media },
    uiFonts: uiFiles.fonts,
  }).replaceAll("<", "\\u003c");
  const file = html("視覚表現の図鑑", "", true, true)
    .replace(uiCSS, () => "<style>" + uiFiles.css + "</style>")
    .replace(
      '<link rel="stylesheet" href="/atlas.css">',
      () => "<style>" + css + "</style>",
    )
    .replace(galleryCSS, () => "<style>" + styleAssets.css + "</style>")
    .replace(
      '<script type="module" src="/atlas.js"></script>',
      () =>
        '<script type="module">window.bundle=' +
        bundle +
        ";\n" +
        code +
        "</script>",
    );
  const preview = file + "\n<!-- " + styleAssets.notices.join("\n") + " -->";
  write(dest + "/Fragmenta-07G.html", preview.replace("<body>", '<body data-landing="/exhibition/">'));
  write(dest + "/Fragmenta-07F-Studio.html", preview.replace("<body>", '<body data-landing="/make/">'));
  write(dest + "/Fragmenta-07F-Tools.html", preview.replace("<body>", '<body data-landing="/tools/">'));
  write(dest + "/Fragmenta-07E.html", preview);
  write(dest + "/Fragmenta-07E-UI.html", preview.replace("<body>", '<body data-landing="/ui/">'));
  write(dest + "/Fragmenta-07D.html", preview);
  write(
    dest + "/Fragmenta-07D-Styles.html",
    preview.replace("<body>", '<body data-landing="/styles/">'),
  );
}
