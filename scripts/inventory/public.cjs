const fs = require("node:fs"),
  crypto = require("node:crypto"),
  file = process.env.OLD + "/dist/catalog/index/search.json";
const digest = (b) => crypto.createHash("sha256").update(b).digest("hex");
const local = fs.readFileSync(file),
  live = fs.readFileSync(process.argv[2]);
const a = JSON.parse(local),
  b = JSON.parse(live),
  changes = [];
for (const x of a) {
  const y = b.find((r) => r.id === x.id);
  if (!y) continue;
  const fields = Array.from(
    new Set([...Object.keys(x), ...Object.keys(y)]),
  ).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
  if (fields.length) changes.push({ id: x.id, fields });
}
const diff = (a, b) =>
  a.filter((x) => !b.find((r) => r.id === x.id)).map((x) => x.id);
const report = {
  local: digest(local),
  live: digest(live),
  localOnly: diff(a, b),
  liveOnly: diff(b, a),
  changes,
};
fs.writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + "\n");
console.log([...new Set(changes.flatMap((c) => c.fields))]);
