const fs = require("node:fs"),
  assert = require("node:assert/strict");
const base = "docs/inventory/",
  old = process.env.OLD + "/",
  dist = old + "dist/",
  read = (f) => JSON.parse(fs.readFileSync(f, "utf8")),
  get = (f) => read(base + f + ".json");
const { load } = require(old + "scripts/load-data.cjs");
const rows = get("inventory"),
  cat = read("docs/requirements/CONTENT_CATALOG.json"),
  { routes, redirects } = get("routes"),
  screens = get("browser"),
  rel = get("relations"),
  { assets, visuals } = get("visuals");
const expected = {
  composition: 36,
  angles: 24,
  poses: 24,
  styles: 24,
  browse: 30,
  tools: 2,
  collections: 4,
  knowledge: 180,
  "tools/upcoming": 10,
  upcoming: 0,
};
const defs = {
  composition: read(old + "data/composition-guides.json").guides,
  angles: read(old + "data/camera-angles.json").guides,
  poses: read(old + "data/pose-guides.json").guides,
  styles: load("data/design-styles").designStyles,
  browse: Object.values(load("data/definitions").definitions),
  tools: load("data/live-tools").liveTools,
  collections: load("data/collections").collections,
  knowledge: read(old + "data/content-ideas.json").ideas,
  "tools/upcoming": load("data/planned-tools").plannedTools,
  upcoming: load("data/planned-patterns").plannedPatterns,
};
const ids = (a) => a.map((i) => i.id).sort();
function same(a, b, label) {
  assert.equal(new Set(a).size, a.length, "重複 " + label);
  assert.deepEqual(a, b, label);
}
const index = read(dist + "catalog/index/search.json"),
  all = ids(rows);
// 索引から辿れない余分なファイルも検出する。
const shipped = fs
  .readdirSync(dist, { recursive: true })
  .filter((f) => !f.startsWith("pattern-fixtures/"));
const itemFiles = shipped.filter(
  (f) => f.startsWith("catalog/items/") && f.endsWith(".json"),
);
same(ids(itemFiles.map((f) => read(dist + f))), all, "個別ファイル");
same(
  itemFiles.sort(),
  rows.map((r) => "catalog/items" + r.index.path + ".json").sort(),
  "配布パス",
);
same(
  shipped.filter((f) => f.endsWith(".html")).sort(),
  Object.keys(screens)
    .map((path) => (path === "/" ? "index" : path.slice(1)) + ".html")
    .sort(),
  "HTML実体",
);
same(all, ids(index), "索引");
same(all, ids(cat), "要件");
same(
  routes.map((x) => x.path).sort(),
  Object.keys(screens)
    .filter((x) => !["/404", "/search"].includes(x))
    .sort(),
  "ブラウザ",
);
const report = {
  counts: {},
  withoutSources: [],
  withoutRights: [],
  sourceRightsMissing: [],
  isolated: [],
  differentHeading: [],
  redirectMismatch: [],
  mergedMismatch: [],
};
for (const [section, data] of Object.entries(defs)) {
  const sectionRows = rows.filter((r) => r.section === section),
    keys = ids(sectionRows);
  report.counts[section] = keys.length;
  same(keys, ids(data), section);
  if (!keys.length) continue;
  same(keys, ids(read(dist + "catalog/index/" + section + ".json")), section);
  const listings = routes.filter(
    (r) =>
      r.path === "/" + section || r.path.startsWith("/" + section + "/page/"),
  );
  for (const links of [
    listings.flatMap((r) => r.links),
    listings.flatMap((r) => screens[r.path].links),
  ]) {
    const paths = sectionRows.map((x) => x.index.path);
    same(
      [...new Set(links.filter((x) => paths.includes(x)))].sort(),
      paths.sort(),
      section + " 一覧",
    );
  }
}
assert.deepEqual(report.counts, expected);
for (const [s, name] of Object.entries({
  composition: "composition-guides",
  knowledge: "ideas",
  browse: "pattern-guides",
  styles: "style-guides",
})) {
  const other = read(dist + "knowledge/" + name + ".json");
  same(ids(defs[s]), ids(other.ideas || other.guides), name);
}
const status = {
  knowledge: "draft",
  composition: "draft",
  angles: "draft",
  poses: "draft",
  browse: "live",
  styles: "live",
  collections: "collection",
  tools: "tool",
  "tools/upcoming": "proposal",
};
for (const x of rows) {
  const { id, section: s, canonical, index: i } = x;
  const route = routes.find((r) => r.path === i.path),
    screen = screens[i.path];
  const alt = "/catalog/items" + i.path + ".json";
  assert.equal(route.alternate, alt);
  const detail = read(dist + alt),
    req = cat.find((c) => c.id === id);
  assert.deepEqual(
    i,
    index.find((a) => a.id === id),
  );
  assert.equal(detail.id, id);
  assert.equal(detail.section, s);
  assert.deepEqual(
    x.sources,
    detail.sources || (detail.source ? [detail.source] : []),
  );
  assert.deepEqual(x.rights, detail.rights);
  assert.equal(
    x.review,
    detail.editorial?.reviewStatus ?? detail.reviewStatus ?? null,
  );
  assert.equal(
    x.evidence,
    detail.editorial?.evidenceStatus ?? detail.evidenceStatus ?? null,
  );
  if (s === "knowledge") {
    const raw = defs.knowledge.find((z) => z.id === id);
    assert.deepEqual(raw.editorial, detail.editorial);
    same(
      x.sources.map((z) => z.id).sort(),
      raw.editorial.sourceIds.slice().sort(),
      id + " 出典",
    );
  }
  assert.equal(detail.title, x.titleJa);
  assert.equal(req.titleJa, x.titleJa);
  assert.equal(screen.heading, route.h1);
  if (screen.heading !== x.titleJa) report.differentHeading.push(id);
  for (const url of [
    route.url,
    route.canonical,
    screen.canonical,
    detail.canonical,
  ])
    assert.equal(url, canonical, id);
  assert.ok(
    s in expected &&
      x.sectionJa &&
      x.ref.line &&
      (["tools", "collections"].includes(s) || x.category),
    id,
  );
  for (const v of [
    x.publication,
    i.status,
    req.publication,
    detail.publicationStatus,
  ])
    assert.equal(v, status[s], id);
  assert.ok(screen.statusVisible, id);
  if (status[s] === "draft") {
    for (const r of [req, x]) {
      assert.equal(r.evidence, "not_checked");
      assert.equal(r.review, "draft_unreviewed");
    }
    assert.ok(x.sources.length && x.sources.every((r) => r.url && r.scope), id);
  }
  if (s === "knowledge") {
    assert.equal(detail.status, "proposal");
    assert.equal(detail.editorial.sourceStatus, "partial");
    same(
      detail.relatedIdeaIds.slice().sort(),
      detail.relations.map((a) => a.targetId).sort(),
      id,
    );
  }
  if (!x.sources.length) report.withoutSources.push(id);
  if (!x.rights) report.withoutRights.push(id);
  if (x.sources.some((z) => !z.rights)) report.sourceRightsMissing.push(id);
  if (!rel.edges.some((e) => [e.from, e.to].includes(id)))
    report.isolated.push(id);
  for (const pre of x.detail.mergedIds || [])
    if (rel.retired[pre] !== id) report.mergedMismatch.push({ id, pre });
}
for (const e of rel.edges)
  assert.ok(all.includes(e.from) && all.includes(e.to), JSON.stringify(e));
for (const p of rel.presets)
  for (const key of ["c", "a", "p"]) assert.ok(all.includes(p[key]));
for (const d of rel.directions)
  for (const id of d[2].split(" ")) assert.ok(all.includes(id));
for (const id of Object.keys(rel.finishes)) assert.ok(all.includes(id));
for (const p of rel.purposes)
  for (const c of p.choices) assert.ok(all.includes(c.guideId));
for (const { ids: pair } of rel.retiredRelations)
  assert.ok(
    !rel.edges.some((e) => pair.includes(e.from) && pair.includes(e.to)),
  );
same(ids(rel.retiredCatalog), Object.keys(rel.retired).sort(), "廃止");
assert.equal(rel.retiredCatalog.length, 84);
for (const [from, to] of Object.entries(rel.retired)) {
  assert.ok(!all.includes(from) && all.includes(to));
  for (const key of [from, from.toLowerCase()])
    assert.ok(
      redirects.includes(
        "/composition/" + key + " /composition/" + to + " 301",
      ),
    );
}
for (const [url, code, to, actual, location] of get("http").targets) {
  if (code !== actual || to !== location) {
    report.redirectMismatch.push(url);
    assert.ok(rel.retired[url.split("/").pop().toUpperCase()], url);
  }
}
for (const v of visuals)
  for (const path of [v.asset, v.guide, v.woodblock].filter(Boolean))
    assert.ok(assets.find((a) => "/" + a.path === path));
for (const [path, x] of Object.entries(screens)) {
  assert.equal(x.status, 200, path);
  assert.deepEqual([...x.errors, ...x.overflow, ...x.broken], [], path);
}
for (const f of fs.readdirSync(base).filter((f) => f.endsWith(".json")))
  read(base + f);
const checks = get("actions");
assert.ok(checks.length === 70 && checks.every((c) => c.pass));
assert.equal(report.mergedMismatch.length, 0);
const discovery = read("docs/requirements/DISCOVERY.json");
assert.deepEqual(discovery.retired, rel.retired);
for (const x of cat)
  assert.deepEqual(
    x.related,
    rel.edges.filter((e) => e.from === x.id),
  );
for (const path of ["/search", "/404"]) assert.ok(screens[path]);
for (const width of [360, 390, 430, 768, 1440])
  assert.equal(
    new Set(checks.filter((c) => c.width === width).map((c) => c.name)).size,
    14,
  );
for (const a of assets)
  assert.equal(
    a.sha256,
    require("node:crypto")
      .createHash("sha256")
      .update(fs.readFileSync(dist + a.path))
      .digest("hex"),
  );
for (const x of rows.filter((x) => x.pattern)) {
  assert.ok(x.rights.grantActive && x.rights.status === "CONFIRMED");
  assert.deepEqual(x.pattern.params, x.detail.previewParameters);
}
{
  const f = get("features");
  same(
    ids(f),
    Array.from({ length: 54 }, (_, i) => "F" + String(i + 1).padStart(2, "0")),
    "機能",
  );
  assert.ok(f.every((x) => Object.values(x).every(Boolean)));
}
console.log(
  Object.fromEntries(
    Object.entries(report).map(([k, v]) => [k, v.length ?? v]),
  ),
);
fs.writeFileSync(base + "checks.json", JSON.stringify(report, null, 2) + "\n");
