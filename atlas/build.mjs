import { recommendations } from "./discovery.mjs";
import { home } from "./home.mjs";
import { lessons } from "./camera.mjs";
import { publicStudioSource, studioPage, buildRecipes } from "./studio/pages.mjs";
import { planScript } from "./plan-schema.mjs";
import { uiPages, uiAssets } from "./ui/pages.mjs";
import { stylePages } from "./styles/pages.mjs";
import { assets } from "./styles/assets.mjs";
import { posePages } from "./poses.mjs";
import { studio, cameraIndex } from "./camera-build.mjs";
import { plate } from "./plates.mjs";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync, rmSync,
  copyFileSync as copy,
} from "node:fs";

import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

process.chdir(dirname(fileURLToPath(import.meta.url)));
const src = "../prototypes/integrated/",
  out = (process.env.RELEASE_OUT || "../dist") + "/",
  load = (f) => read(f, "utf8"),
  data = (f) => JSON.parse(load("../docs/requirements/" + f + ".json"));
let catalog = data("CONTENT_CATALOG"),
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
// Validate the complete archive first. Only selected records reach renderers.
const allowed = new Set(JSON.parse(load("public.json")));
catalog = catalog.filter(x => allowed.has(x.id)).map(x => ({
  ...JSON.parse(JSON.stringify(x).replace(/（([CAP]-\d{3})）/g,
    (ref,id) => allowed.has(id) ? ref : "")),
  related: x.related.filter(e => allowed.has(e.to)),
  ...(x.publication === "draft" ? {
    publication: "live",
    rights: "図はFragmentaが描いた学習用の模式図です。参考資料の権利は各出典の記載を参照してください。"
  } : {})
}));
assert.equal(catalog.length, allowed.size);
ids = new Map(catalog.map(x => [x.id, x]));
sections.clear();
byTopic.clear();
for (const x of catalog) {
  sections.set(x.section, x.sectionJa);
  byTopic.add(topics.get(x.id));
}
assert.equal(Object.keys(discovery.retired).length, 84);
discovery.retired = Object.fromEntries(Object.entries(discovery.retired).filter(([,id]) => allowed.has(id)));
delete discovery.excludedPairs;
discovery.directions = discovery.directions.filter(row => row[2].split(" ").every(id=>allowed.has(id)));
discovery.presets = discovery.presets.filter(row => [row.c,row.a,row.p].every(id=>allowed.has(id)));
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
  .map(([t]) => `<a href="${find(t)}">${t === "逆光" ? "光の条件・逆光" : t}</a>`)
  .join("");
const form = `<form action="/find/" role="search"><input type="search" name="q" aria-label="図鑑を検索" placeholder="例：孤独、上から、配色"><button aria-label="検索する">検索 ↗</button></form>`;
const links = `<div class="keys">${points}</div>`;
const works = catalog.filter((x) => x.section === "composition");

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
  `<section><div class="kicker">構図　／　${works.length}作</div><h1>構図を見比べる</h1><p>絵を選んで、A と B を切り替えてみてください。</p><div class="gallery">${sequence.map((x) => thumb(x, x.id, x.titleJa)).join("")}</div></section>`,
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
 <div class="next"><a href="/composition/">構図${works.length}作の一覧</a><a href="/entry/${follow.id}/">次は${esc(follow.titleJa)} →</a></div></figure>`;
}
put("/", "視覚表現の図鑑", home);
put(
  "/find/",
  "索引",
  `<section class="reader"><h1>図鑑を探す</h1>${form}${links}
<div class="filters"><select id="section" aria-label="分野"><option value="">全分野</option>${options(sections)}</select>
<select id="topic" aria-label="主題"><option value="">全主題</option>${options([...byTopic].map((t) => [t, t]))}</select>
<a href="/find/">条件解除</a></div>
<div id="suggest"></div><p id="total" role="status">索引を読み込んでいます</p><div id="list"></div><button class="cta" hidden id="more">続きを見る ↓</button></section>`,
);
put(
  "/saved/",
  "保存した項目",
  '<section class="reader"><h1>保存した項目</h1><p>このブラウザに保存されます。</p><section id="planLibrary"></section><h2>図鑑のお気に入り</h2><div id="list"></div></section>',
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
<div id="galley"><h3>潮待ちの夜</h3><p></p></div><label>組版のCSS<textarea id="typeCSS" rows="7" readonly></textarea></label><small>入力した文章はこの画面だけで使います。</small></section>`;
const bullets = (t, v) =>
  !v || !v.length
    ? ""
    : `<section><h2>${t}</h2>${Array.isArray(v) ? "<ul>" + v.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ul>" : "<p>" + esc(v) + "</p>"}</section>`;
const cards = [];
for (const x of catalog) {
  const {
    id,
    section,
    sectionJa,
    publication,
    description,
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
  const rel = recommendations(x, ids)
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
      : `<article class="reader"><a href="/find/?section=${encodeURIComponent(section)}">← ${esc(sectionJa)}</a>${rel && section !== "collections" ? '<a class="reader-next" href="#related">関連する項目 ↓</a>' : ""}
 <div class="kicker">${esc(topic)}　／　${id}</div><h1>${label(x)}</h1><small>${esc(x.titleEn)}</small>
 <div class="row"><strong>${s}</strong><button id="pin" data-id="${id}">保存する ＋</button></div><p role="status" id="notice"></p>
 ${section === "composition" ? compare(x) : section === "poses" ? poses.detail(x) : studio(id, ids)}
 <p class="lead">${esc(description)}</p>
 ${id === "tool-japanese-typography" ? typeTool : ""}${id === "tool-color-contrast" ? specimen : ""}
 ${specs[id] ? `<p><a href="/make/?${axes.find((a) => a[2] === section)[0]}=${id}">この条件で制作指示を作る ↗</a></p>` : ""}
 ${bullets("使いどころ", x.use)}${bullets("見え方の理由", x.why)}${["composition", "poses"].includes(section) ? "" : `${bullets("作例", x.example)}${bullets("比べてみる", x.contrast)}${bullets("変えた条件", x.changed)}`}${bullets("注意点", x.avoid)}${bullets("確認すること", x.checks)}${bullets("企画段階の要件", x.acceptance)}
 ${rel ? '<section id="related" tabindex="-1"><h2>' + (section === "collections" ? "収録項目" : "関連する項目") + '</h2><ul class="related">' + rel + "</ul></section>" : ""}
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
const shell = `<a class="skip" href="#main">本文へ</a><header><a href="/" class="logo"><svg width="29" height="29" viewBox="0 0 32 32"><path fill="currentColor" d="M0 1H31L19 12H0ZM0 15H17L0 31Z"/><circle cx="25" cy="23" r="6" fill="var(--red)"/></svg>Fragmenta</a><nav aria-label="サイト内"><a href="/find/">検索</a><a href="/styles/">様式</a><a href="/ui/">UI</a><a href="/make/">制作室</a><a href="/tools/">道具</a><a href="/saved/">保存</a></nav></header><main id="main" tabindex="-1">BODY</main><footer><a href="/">Fragmenta　／　視覚表現の図鑑</a><a href="/tools/">制作の道具 ↗</a><a href="/find/">全項目 ↗</a></footer>`;
const galleryCSS = '<link rel="stylesheet" href="/styles/gallery.css">';
const uiCSS = '<link rel="stylesheet" href="/ui/gallery.css">';
const html = (title, body, gallery = false, studies = false) =>
  `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} ｜ Fragmenta</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/atlas.css">${gallery ? galleryCSS : ""}${studies ? uiCSS : ""}<body>${shell.replace("BODY", () => body)}<script type="module" src="/atlas.js"></script></body></html>`;
if (!process.env.RELEASE_OUT) rmSync(out, {recursive:true, force:true});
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
  const files = ["schema", "render", "prompt", "panels", "studies", "client"];
  return "(()=>{\n" + files.map((name) => publicStudioSource(load("studio/"+name+".mjs"), catalog)
    .replace("/*PUBLIC_IDS*/null", JSON.stringify([...allowed]))
    .replace(/^import [^;]+;[ \t]*$/gm, "")
    .replace(/^export (?=(?:async )?(?:function|const|let|class)\b)/gm, ""))
    .join("\n;\n") + "\nwindow.FragmentaStudio={clean,thumb,mount,options:STUDIO_OPTIONS};\n})();";
})();
const extraJS = [studioJS, load("image/compare.js"), load("tools/tools.js"), planScript(catalog)].join("\n;\n");
const extraCSS = ["studio/studio.css","studio/studies.css", "image/compare.css", "tools/tools.css", "plans.css"].map(load).join("\n");
save("atlas-07f.js", extraJS);

for (const [path, { title, body }] of Object.entries(entries))
  save(
    path === "/404/" ? "404.html" : path + "index.html",
    html(title, body, path === "/" || body.includes("data-ferry=") || path === "/entry/tool-color-contrast/" || path === "/entry/tool-japanese-typography/", body.includes("data-ui=")).replace(
      /<header>.*?<\/header>/, header => header.replace('href="' + path + '"', 'href="' + path + '" aria-current="page"')
    ),
  );
const previews = Object.fromEntries(
  works.map((x) => [
    x.id,
    plate(x.id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '),
  ]),
);
for (const [id, svg] of Object.entries(previews))
  save("plates/" + id + ".svg", svg);
for (const spec of Object.values(specs))
  for (const [key,values] of Object.entries(spec.pairings || {}))
    spec.pairings[key] = values.filter(id => allowed.has(id));
const recipes = buildRecipes(specs, catalog, discovery);
save("recipes.json", JSON.stringify(recipes));
save("camera.mjs", "export const lessons = " + JSON.stringify(lessons.filter(([id])=>allowed.has(id))) +
  ";\n" + load("camera.mjs").slice(load("camera.mjs").indexOf("const rad = Math.PI / 180;")));
const pack = { cards, ...discovery };
save("catalog.json", JSON.stringify(pack));
copy("atlas.js", out + "atlas.js");
copy("resume.js", out + "resume.js");
save("atlas.css", load("atlas.css") + "\n" + extraCSS + "\n" + load("home.css"));
mkdirSync(out + "study", { recursive: true });
copy(src+"grain.png", out+"study/grain.png");
const redirects = [];
for (const [old, id] of Object.entries(discovery.retired)) {
  assert(ids.has(id));
  for (const v of [old, old.toLowerCase()])
    for (const from of ["/composition/" + v, "/entry/" + v + "/"])
      redirects.push(from + " /entry/" + id + "/ 301");
}
save("_redirects", redirects.join("\n") + "\n");
console.log(catalog.length, "entries", redirects.length, "redirects");
