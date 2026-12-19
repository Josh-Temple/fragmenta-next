import { readFileSync, readdirSync } from "node:fs";
import { printTickets } from "./tickets.mjs";
import { dusk, paper } from "./editions/pixels.mjs";

const read = (name) => readFileSync(new URL(name, import.meta.url));
const files = (folder) => readdirSync(new URL(folder, import.meta.url)).map((name) => folder + "/" + name);
const uri = (name, buf) => {
  const ext = name.split(".").pop();
  return `data:${ext === "woff2" ? "font" : "image"}/${ext};base64,${buf.toString("base64")}`;
};
export function assets(save, offline = false) {
  const media = {},
    fonts = {},
    notices = [];
  function asset(name, buf) {
    const path = "styles/" + name;
    save(path, buf);
    if (offline) {
      if (name.endsWith(".woff2")) fonts["/" + path] = uri(name, buf);
      else if (name.endsWith(".txt")) notices.push(buf.toString());
      else media["/" + path] = uri(name, buf);
    }
  }
  for (const name of [...files("fonts"), ...files("images")]) asset(name, read(name));
  // The single-file edition reuses its large comparison images throughout.
  for (const name of files("thumbs")) save("styles/" + name, read(name));
  for (const [name, buf] of [...dusk(), ["paper.png", paper()]]) asset("images/" + name, buf);
  for (const name of ["effects.mjs", "controls.mjs"]) save("styles/" + name, read(name));
  printTickets(save);
  const css = ["fonts.css", "gallery.css"].map((name) => read(name).toString()).join("\n");
  save("styles/gallery.css", css);
  return {
    media,
    notices,
    css: css.replace(/\/styles\/fonts\/[\w-]+\.woff2/g, (path) => fonts[path] ?? path),
  };
}
