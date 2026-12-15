import { skeuo, flat, postmodern, millennium } from "./devices.mjs";
import { bauhaus, vapor, maximal, minimal } from "./seasons.mjs";
import { organic, brutal, retro, neumorphism } from "./tides.mjs";
import { constructivism, glass, wabi, neo } from "./surfaces.mjs";
import { editorial, memphis, cyber, scandinavian } from "./press.mjs";
import { swiss, deco, clay, pixel } from "./first.mjs";
import { changes } from "./effects.mjs";
import { esc, attrs } from "./drawing.mjs";
import { notes } from "./notes.mjs";

export const works = {
  swiss: swiss,
  "art-deco": deco,
  claymorphism: clay,
  "pixel-art": pixel,
  editorial: editorial,
  memphis: memphis,
  cyberpunk: cyber,
  scandinavian: scandinavian,
  constructivism: constructivism,
  glass: glass,
  "wabi-sabi": wabi,
  "neo-brutalism": neo,
  organic: organic,
  brutalism: brutal,
  "retro-futurism": retro,
  neumorphism: neumorphism,
  bauhaus: bauhaus,
  vaporwave: vapor,
  maximalism: maximal,
  minimalism: minimal,
  skeuomorphism: skeuo,
  flat: flat,
  postmodern: postmodern,
  y2k: millennium,
};
export const order = Object.keys(works);

export function poster(id, value = notes[id].start, alt = false) {
  const effects = changes(id, value, alt),
    used = new Set();
  const art = works[id]().replace(/data-part="([a-zA-Z0-9-]+)"/g, (tag, key) => {
    if (!effects[key]) throw Error(`Unbound drawing ${id} ${key}`);
    used.add(key);
    return tag + attrs(effects[key]);
  });
  for (const key of Object.keys(effects)) {
    if (!used.has(key)) throw Error(`No layer for ${id} ${key}`);
  }
  return `<svg class="ferry-print" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" width="1000" height="800" role="img" aria-label="${esc(notes[id].scene)}">${art}</svg>`;
}
