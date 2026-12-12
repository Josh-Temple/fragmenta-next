import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
// File URL edition embeds Three and its license, but still defers context creation.
const { outputFiles } = await build({
  entryPoints: ["app.js"],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
});
const js = outputFiles[0].text.replaceAll("</script", "<\\/script");
const html = readFileSync("dist/index.html", "utf8").replace(
  '<script type="module" src="./app.js"></script>',
  () =>
    "<script>" +
    js +
    "</script>\n<!--" +
    readFileSync("dist/THREE-LICENSE.txt", "utf8") +
    "-->",
);
mkdirSync("offline", { recursive: true });
writeFileSync("offline/Fragmenta-04.html", html);
