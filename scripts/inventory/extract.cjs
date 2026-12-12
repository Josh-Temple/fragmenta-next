const fs = require("node:fs"),
  crypto = require("node:crypto"),
  cheerio = require("cheerio"),
  exec = (...args) =>
    require("node:child_process")
      .execFileSync("git", args, { cwd: process.env.OLD, encoding: "utf8" })
      .trim();
const rev = "c4b4df3c376ae38802e681c641acd5de38215d7b";
if (exec("rev-parse", "HEAD") !== rev || exec("diff", "HEAD", "--name-only"))
  throw Error("旧版SHAまたは追跡ファイル不一致");
const src = process.env.OLD + "/",
  dist = src + "dist/",
  out = "docs/inventory/";
const read = (f) => fs.readFileSync(f, "utf8"),
  json = (f) => JSON.parse(read(f)),
  write = (f, v) =>
    fs.writeFileSync(out + f, JSON.stringify(v, null, 2) + "\n");
const hash = (f) =>
  crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const { load } = require(src + "scripts/load-data.cjs");
const { items, sections, indexRow, compositionPurposes } = require(
  src + "atlas/catalog.cjs",
);
const { patternChoices } = load("data/pattern-choices"),
  { patternGuides } = load("data/pattern-guides"),
  aliases = load("data/discovery");
const { directions, finishes } = require(src + "atlas/directions.mjs");
const { retiredCompositionRedirects: retired } = require(
  src + "atlas/composition-redirects.mjs",
);
const files = {
  composition: "composition-guides.json",
  angles: "camera-angles.json",
  poses: "pose-guides.json",
  styles: "design-styles.ts",
  browse: "definitions.tsx",
  knowledge: "content-ideas.json",
  collections: "collections.ts",
  tools: "live-tools.ts",
  "tools/upcoming": "planned-tools.ts",
};
const renderer = {
  composition: "art",
  angles: "angle-art",
  poses: "pose-art",
  browse: "pattern-art",
  styles: "style-art",
};
const operations = {
  composition: "比較・検査・用途選択・指示作成",
  angles: "視点比較・指示作成",
  poses: "姿勢比較・指示作成",
  styles: "比較・配合・値と指示の出力",
  browse: "動作確認・コードと指示の取得",
  collections: "収録例へ移動",
  knowledge: "草稿・資料と関連例の参照",
  "tools/upcoming": "企画と受入条件の閲覧",
};
const extra = {
  styles: load("data/design-style-motion").styleMotion,
  prompts: load("data/design-style-ai-prompts").designStyleAiPrompts,
};
const edges = [],
  visuals = [],
  catalog = [],
  inventory = [];
for (const item of items) {
  const { id, section: s, path, record: r, title, summary } = item,
    ix = indexRow(item);
  const { diagram, defaultCode, aiBrief, ...detail } = json(
    dist + "catalog/items" + path + ".json",
  );
  const { rights, sources, source, canonical, licenses, ...body } = detail;
  const editorial = r.editorial || r,
    choice = patternChoices[id],
    guide = patternGuides[id];
  const origin = "data/" + files[s],
    position = rights?.sourcePath || origin;
  const loc =
    read(src + position)
      .split("\n")
      .findIndex(
        (l) => l.includes('"' + id + '"') || l.includes("'" + id + "'"),
      ) + 1;
  const declaration =
    read(src + position)
      .split("\n")
      .findIndex((line) =>
        new RegExp("^[ \\t{]*[\"']?id[\"']?\\s*:\\s*[\"']" + id + "[\"']").test(
          line,
        ),
      ) + 1;
  const ref = {
    file: position,
    line: declaration || loc || null,
    match: declaration ? "id" : "literal",
    registry: origin,
    key: id,
  };
  const review = editorial.reviewStatus || detail.reviewStatus || null,
    evidence = editorial.evidenceStatus || detail.evidenceStatus || null;
  const row = {
    id,
    section: s,
    sectionJa: sections[s][0],
    category: ix.category || null,
    categoryLabel: ix.categoryLabel || null,
    titleJa: title,
    titleEn: r.titleEn || r.name || (s.startsWith("tools") ? r.title : null),
    description: summary,
    publication: item.status,
    sourceStatus: r.status ?? null,
    review,
    evidence,
    rights,
    sources: sources || (source ? [source] : []),
    aliases:
      r.aliases ||
      aliases.patternSearchAliases[id] ||
      aliases.styleSearchAliases[id] ||
      [],
    tags: r.tags || [],
    operations: operations[s] || summary,
  };
  const edge = (kind, to, reason) => edges.push({ from: id, kind, to, reason });
  for (const k of [
    "patternIds",
    "relatedCompositionIds",
    "relatedAngleIds",
    "relatedLegacyIds",
  ])
    for (const to of r[k] || []) edge(k, to);
  for (const [kind, ids] of Object.entries(r.aiPromptSpec?.pairings || {}))
    for (const to of ids) edge("pairing." + kind, to);
  for (const a of r.relatedExisting || []) edge(a.kind, a.id, a.label);
  for (const a of r.relations || []) edge(a.type, a.targetId, a.reasonJa);
  for (const a of choice?.related || detail.selection?.alternatives || [])
    edge("alternative", a.id, a.reasonJa || a.reason);
  const d = detail.discovery;
  if (d?.review?.alternativeId)
    edge("review", d.review.alternativeId, d.review.alternativeReasonJa);
  const params = (detail.previewParameters || []).map(({ cssVar, ...p }) => p);
  const lesson = require(src + "atlas/lessons.cjs").lesson(id);
  const sample = lesson ? cheerio.load(lesson)("section").text() : undefined;
  if (sample)
    edge(
      "lesson",
      id.includes("-color-")
        ? "tool-color-contrast"
        : "tool-japanese-typography",
    );
  for (const a of d?.relatedComposition || [])
    if (a.sourceId === id) edge(a.relationType, a.targetId, a.reasonJa);
  const related = edges.filter((x) => x.from === id);
  const learning = {
    ...row,
    sourceCoverage: editorial.sourceCoverage,
    sourceCheck: editorial.sourceStatus,
    selectionReview: detail.selection?.status,
    states: r.states,
    comparison: r.comparison,
    use:
      r.use ||
      r.useCases ||
      editorial.appropriateUses ||
      r.purpose ||
      choice?.useJa,
    avoid: r.avoid || editorial.pitfalls || choice?.avoidJa,
    why: r.whyItWorks || detail.selection?.reason,
    example: r.example || editorial.practicalExample,
    contrast: r.contrast,
    changed: r.changed,
    checks:
      editorial.reviewChecks || choice?.checkJa || detail.selection?.check,
    features: r.features,
    parameters: params,
    acceptance: r.acceptance,
    aiInstruction: r.aiInstruction || editorial.aiInstruction,
    promptSpec: r.aiPromptSpec || extra.prompts[id],
    purposes: d?.choices.map(({ href, ...a }) => a),
    related,
  };
  catalog.push({
    ...learning,
    rights:
      typeof rights === "object"
        ? { status: rights.status, grantActive: rights.grantActive }
        : rights.replace(
            "利用条件は /licenses を参照。",
            "個別の利用条件を要確認。",
          ),
  });
  inventory.push({
    ...row,
    ref,
    canonical,
    index: ix,
    detail: body,
    pattern:
      s === "browse"
        ? {
            ...r,
            formats: r.generateCodes
              ? Object.keys(
                  r.generateCodes(
                    Object.fromEntries(r.params.map((p) => [p.key, p.default])),
                  ),
                )
              : undefined,
          }
        : undefined,
    layout: load("data/design-style-composition").styleCompositions[id],
    choice,
    guide,
    motion: extra.styles[id],
    stylePrompt: extra.prompts[id],
    sample,
  });
  if (item.artwork || sample) {
    const wood = "/art/composition/woodblock/" + id + ".jpg";
    visuals.push({
      id,
      title,
      aim: r.comparisonPoint || r.changed || choice?.useJa || r.use || summary,
      description: sample || r.example || r.features || summary,
      asset: item.artwork,
      guide: ix.xray ? "/art/guides/" + s + "/" + id + ".svg" : null,
      woodblock: fs.existsSync(dist + wood) ? wood : null,
      source: sample ? "atlas/lessons.cjs" : "atlas/" + renderer[s] + ".cjs",
      format: sample
        ? "文字・配色の対照"
        : s === "poses"
          ? "WebP × 2 / SVG投影線"
          : "SVG",
      previewSource: s === "browse" ? position : undefined,
      detailSource:
        s === "composition"
          ? "components/CompositionDiagram.tsx"
          : s === "poses"
            ? "atlas/pose-plates/" + id + ".json"
            : undefined,
      quality:
        r.pitfalls || guide?.limitations || r.avoid || editorial.reviewChecks,
      rights,
    });
  }
}
const pb = cheerio.load(read(dist + "prompt-builder.html"));
const presets = pb("[data-pb-preset]")
  .toArray()
  .map((x) => ({ title: pb(x).text(), ...pb(x).data() }));
const kb = json(src + "data/content-ideas.json");
const before = JSON.parse(
  exec("show", "bded818^:data/composition-guides.json"),
).guides;
const retiredCatalog = before
  .filter((g) => retired[g.id])
  .map(({ id, titleJa, titleEn, categoryId }) => ({
    id,
    titleJa,
    titleEn,
    categoryId,
    to: retired[id],
  }));
const relations = {
  edges,
  retiredCatalog,
  retired,
  retiredRelations: kb.retiredRelations,
  semantics: kb.relationSemantics,
  directions,
  finishes,
  presets,
  purposes: compositionPurposes,
  synonyms: Function(
    "return " +
      read(src + "atlas/list.mjs")
        .split("const synonyms = ")[1]
        .split(";")[0],
  )(),
};
write("../requirements/DISCOVERY.json", {
  directions,
  finishes,
  presets,
  synonyms: relations.synonyms,
  retired,
  excludedPairs: kb.retiredRelations,
  purposes: compositionPurposes.map(({ id, titleJa, description }) => ({
    id,
    titleJa,
    description,
  })),
});
const routes = [
  ...read(dist + "sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
].map((m) => {
  const path = new URL(m[1]).pathname,
    $ = cheerio.load(
      read(dist + (path === "/" ? "index" : path.slice(1)) + ".html"),
    );
  return {
    path,
    url: m[1],
    h1: $("main h1").first().text(),
    alternate: $('link[rel=alternate][type="application/json"]').attr("href"),
    canonical: $("link[rel=canonical]").attr("href"),
    widget: $("[data-widget]").attr("data-widget"),
    links: [
      ...new Set(
        $("main a[href]")
          .toArray()
          .map((a) => $(a).attr("href"))
          .filter((x) => x.startsWith("/")),
      ),
    ],
  };
});
const assets = fs
  .readdirSync(dist, { recursive: true })
  .filter(
    (x) =>
      /\.(svg|jpg|webp|png|woff2?)$/.test(x) &&
      !x.startsWith("pattern-fixtures/"),
  )
  .sort()
  .map((path) => ({
    path,
    bytes: fs.statSync(dist + path).size,
    sha256: hash(dist + path),
  }));
write("inventory.json", inventory);
write("../requirements/CONTENT_CATALOG.json", catalog);
write("relations.json", relations);
write("routes.json", {
  routes,
  noindex: ["/search", "/404"],
  redirects: read(dist + "_redirects")
    .trim()
    .split("\n"),
});
write("visuals.json", { visuals, assets });
write(
  "tree.json",
  exec("ls-tree", "-rl", "HEAD")
    .split("\n")
    .map((line) => {
      const [meta, file] = line.split("\t");
      const [, , blob, size] = meta.split(/\s+/);
      return { file, blob, size: +size };
    }),
);
let list =
  "# 項目索引\n\n各IDで inventory.json の ref と detail、relations.json の edges を参照。下位分類の未設定は「—」。\n";
for (const [s, [label]] of Object.entries(sections)) {
  const rows = inventory.filter((x) => x.section === s);
  list += "\n## " + label + "（" + rows.length + "）\n\n";
  for (const x of rows)
    list +=
      "- [" +
      x.id +
      "](" +
      x.canonical +
      ") " +
      x.titleJa +
      " ／ " +
      (x.categoryLabel || "—") +
      " ／ " +
      x.publication +
      "\n";
}
fs.writeFileSync(out + "CONTENTS.md", list);
console.log(
  inventory.length,
  edges.length,
  visuals.length,
  assets.length,
  routes.length,
);
const keys = [
  "id",
  "purpose",
  "precondition",
  "steps",
  "input",
  "output",
  "state",
  "exception",
  "evidence",
  "observed",
];
const features = read(out + "FEATURES.md")
  .split("\n")
  .filter((l) => l.startsWith("|F"))
  .map((l) => {
    const cols = l.split("|").slice(1, -1);
    if (cols.length !== keys.length) throw Error(l);
    return Object.fromEntries(keys.map((k, i) => [k, cols[i]]));
  });
write("features.json", features);
