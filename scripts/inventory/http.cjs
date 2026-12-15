const fs = require("node:fs"),
  dist = process.env.OLD + "/dist/",
  base = "http://127.0.0.1:4173";
const files = fs
  .readdirSync(dist, { recursive: true })
  .filter(
    (f) =>
      fs.statSync(dist + f).isFile() &&
      !f.startsWith("pattern-fixtures/") &&
      !f.startsWith("_"),
  )
  .sort();
const targets = files.map((f) => [
  "/" + f.replace(/^index.html$/, "").replace(/\.html$/, ""),
  200,
]);
for (const rule of fs
  .readFileSync(dist + "_redirects", "utf8")
  .trim()
  .split("\n")) {
  const [from, to] = rule.split(" ");
  for (const id of from.includes(":id")
    ? require(dist + "catalog/index/browse.json").map((x) => x.id)
    : [""])
    targets.push([from.replace(":id", id), 301, to.replace(":id", id)]);
}
const queue = targets.slice();
Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const t = queue.shift(),
        r = await fetch(base + t[0], { redirect: "manual" });
      t[3] = r.status;
      t[4] = r.headers.get("location");
      await r.arrayBuffer();
    }
  }),
).then(() => {
  const bad = targets.filter(
    ([url, status, to, actual, location]) =>
      status !== actual || (to && to !== location),
  );
  console.log(files.length, targets.length, bad.length, bad.slice(0, 3));
  fs.writeFileSync(
    "docs/inventory/http.json",
    JSON.stringify(
      {
        columns: ["path", "expected", "target", "status", "location"],
        targets,
      },
      null,
      1,
    ) + "\n",
  );
});
