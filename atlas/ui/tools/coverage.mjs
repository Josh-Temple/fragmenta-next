// Run with --write after deliberate editorial changes. In CI just verify.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { guide, routes } from "../guide.mjs";
import { comparisons } from "../comparison.mjs";

const root = new URL("../../../", import.meta.url);
const catalog = JSON.parse(
  readFileSync(new URL("docs/requirements/CONTENT_CATALOG.json", root)),
);
const items = catalog.filter((x) => x.section === "browse");
const out = new URL("docs/phase-07e/coverage.md", root);
assert.equal(items.length, 30);
assert.deepEqual(
  Object.keys(guide),
  items.map((x) => x.id),
);
const legends = [
  "# 30作品と120状態の照合表",
  "",
  "正本の順に掲載。各表は左から状態ID、原名、その状態を試す操作を示す。操作後は同じ部品を直接操作できる。問題例は状態と独立した軸。表の操作名は編集した説明で、試験結果は[検証記録](verification.md)に分けた。",
  "",
  "全件の取り出し対象は動作する単体HTML、部品のHTML・CSS・JavaScript、単位と初期値との差分を含む設定JSON、制作メモ、AI指示文。入力文・ファイル・一時的な操作履歴は含めない。利用範囲は[出典と権利](licenses.md)を参照。",
  "",
  "手順は `node atlas/ui/tools/coverage.mjs --write` で再生成し、引数なしで正本との全件一致を確認する。",
  "",
];
let count = 0,
  params = 0,
  extra = 0;
const settings = (controls) =>
  controls
    .map(
      (p) =>
        `${p.label} \`${p.key}\` ${p.default}${p.unit || ""}（${p.min}〜${p.max}、刻み${p.step}）`,
    )
    .join("、");
const clean = (s) =>
  s.replaceAll("|", "&#124;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
for (const [index, x] of items.entries()) {
  const g = guide[x.id];
  const work = (await import("../works/" + x.id + ".mjs")).default;
  assert.ok(work.access && comparisons[x.id]);
  assert.equal(x.publication, "live");
  assert.deepEqual(x.rights, { status: "CONFIRMED", grantActive: true });
  assert.deepEqual(
    Object.keys(g.steps),
    x.states.map((s) => s.id),
  );
  assert.ok(routes[g.route]);
  assert.ok(x.comparison.goodReason && x.comparison.badReason && x.operations);
  for (const p of x.parameters) {
    assert.ok(p.min < p.default && p.default < p.max);
    ++params;
  }
  const experiments = work.extra ?? [];
  extra += experiments.length;
  for (const p of experiments)
    assert.ok(p.min < p.default && p.default < p.max);
  legends.push(
    "## " +
      String(index + 1).padStart(2, "0") +
      "　" +
      x.titleJa +
      "　`" +
      x.id +
      "`",
    "",
    "**" + g.question + "**　" + g.subject + "。" + g.action,
    "",
    "- " + x.description + " " + x.use,
    "- 比較する要素　" + clean(x.comparison.changedElement),
    "- 改善例　" + clean(x.comparison.goodReason),
    "- 問題例　" + clean(x.comparison.badReason),
    "- 画面で比べる点　" + clean(comparisons[x.id]),
    "- 操作上の配慮　" + clean(work.access),
    "- 観察　" + g.observation + "。" + g.technique + " を使う。",
    "- 正本の調整値　" + settings(x.parameters),
    ...(experiments.length
      ? ["- 追加した実験値　" + settings(experiments)]
      : []),
    `- [実装](../../atlas/ui/works/${x.id}.mjs) ・ [改善例と問題例を並べた画像](media/compare/${x.id}.webp)`,
    "- 確認　" + g.check + "。" + x.checks,
    "- 適用上の限界　" + x.avoid,
    "- 関連　" + x.related.map((r) => "`" + r.to + "` " + r.reason).join(" "),
    "- " +
      x.operations +
      "　／　" +
      x.publication +
      "　／　" +
      x.rights.status +
      "・grantActive=" +
      x.rights.grantActive,
    "",
    "| ID | 正本の状態 | 操作 |",
    "|---|---|---|",
  );
  for (const state of x.states) {
    legends.push(
      "| `" +
        state.id +
        "` | " +
        state.label +
        " | " +
        g.steps[state.id] +
        " |",
    );
    ++count;
  }
  legends.push("");
}
assert.equal(count, 120);
assert.equal(params, 63);
if (process.argv.includes("--write")) writeFileSync(out, legends.join("\n"));
assert.equal(readFileSync(out, "utf8"), legends.join("\n"));
console.log(
  items.length,
  "works,",
  count,
  "states,",
  params,
  "published controls,",
  extra,
  "additional controls",
);
