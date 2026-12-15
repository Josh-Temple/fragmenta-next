// 検査対象のコピーだけを壊し、正しい入力の成功と各改変の拒否を確認する。
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "phase01-negative-"));
const run = () =>
  spawnSync(process.execPath, [path.join(__dirname, "verify.cjs")], {
    cwd,
    encoding: "utf8",
  });
try {
  fs.cpSync("docs", cwd + "/docs", { recursive: true });
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr);
  for (const [label, file, change] of [
    ["重複", "inventory", (a) => (a[0].id = a[1].id)],
    ["欠落", "inventory", (a) => a.pop()],
    ["公開状態", "inventory", (a) => (a[0].publication = "live")],
    ["根拠の昇格", "inventory", (a) => (a[0].evidence = "confirmed")],
    ["未分類", "inventory", (a) => (a[0].category = null)],
    ["不正な関連", "relations", (a) => (a.edges[0].to = "invalid")],
    ["転送先", "relations", (a) => (a.retired["C-015"] = "C-999")],
    [
      "URL不整合",
      "browser",
      (a) => (a["/poses/P-001"].canonical = "incorrect"),
    ],
  ]) {
    const f = cwd + "/docs/inventory/" + file + ".json",
      src = fs.readFileSync(f),
      data = JSON.parse(src);
    change(data);
    fs.writeFileSync(f, JSON.stringify(data));
    const r = run();
    assert.equal(r.status, 1, label);
    assert.match(r.stderr, /AssertionError/);
    console.log("拒否を確認", label);
    fs.writeFileSync(f, src);
  }
} finally {
  fs.rmSync(cwd, { recursive: true, force: true });
}
