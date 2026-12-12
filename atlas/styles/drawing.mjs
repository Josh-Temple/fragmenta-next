// A 1000 × 800 press sheet. SVG helpers are build-only. No runtime templates.
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
export function dice(seed) {
  let n = seed;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export const attrs = (obj) =>
  Object.entries(obj)
    .filter(([, v]) => v != null)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
export const rect = (x, y, w, h, c, r = 0, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" ${more}/>`;
export const sheet = (c) => rect(0, 0, 1000, 800, c);
export const circle = (x, y, r, c, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
export const ellipse = (x, y, rx, ry, c, more = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${more}/>`;
export const path = (d, c, more = "") => `<path d="${d}" fill="${c}" ${more}/>`;
export const line = (d, c, w = 2, more = "") => path(d, "none", `stroke="${c}" stroke-width="${w}" ${more}`);
export const group = (tr, body, more = "") => `<g ${tr ? `transform="${tr}"` : ""} ${more}>${body}</g>`;
export const at = (x, y, body, angle = 0, s = 1) =>
  group(`translate(${x} ${y}) rotate(${angle}) scale(${s})`, body);
export const sym = (body, x = 500) => body + group(`translate(${x * 2} 0) scale(-1 1)`, body);
export const bind = (name, body) => `<g data-part="${name}">${body}</g>`;
export const ink = (x, y, word, size, color, opts = {}) => {
  const {
    face = "FInter",
    weight = 500,
    anchor = "start",
    tracking = 0,
    width,
    more = "",
    italic = false,
  } = opts;
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${face}" font-weight="${weight}" font-size="${size}" letter-spacing="${tracking}" text-anchor="${anchor}" ${italic ? 'font-style="italic"' : ""} ${width ? `textLength="${width}" lengthAdjust="spacingAndGlyphs"` : ""} ${more}>${esc(word)}</text>`;
};
export const pic = (name, x = 0, y = 0, w = 1000, h = 800, more = "") =>
  `<image href="/styles/images/${name}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${more}/>`;
export const url = (id) => `url(#${id})`;
export const def = (body) => `<defs>${body}</defs>`;
export const clip = (id, mask, body) =>
  def(`<clipPath id="${id}">${mask}</clipPath>`) + group("", body, `clip-path="${url(id)}"`);
export const stops = (colors) =>
  colors
    .map((item, i) => {
      const [t, c, a = 1] = Array.isArray(item) ? item : [i / (colors.length - 1), item];
      return `<stop offset="${t}" stop-color="${c}" stop-opacity="${a}"/>`;
    })
    .join("");
export const grad = (id, colors, angle = 90) =>
  `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops(colors)}</linearGradient>`;
export const glow = (id, colors, opt = "") =>
  `<radialGradient id="${id}" ${opt}>${stops(colors)}</radialGradient>`;
export const soften = (id, blur, more = "") =>
  `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}" ${more}/></filter>`;
export const blur = (id, body) => group("", body, `filter="${url(id)}"`);
export const transparent = (opacity, body) => group("", body, `opacity="${opacity}"`);
export const star = (x, y, r, c, n = 4, inner = 0.23) =>
  at(
    x,
    y,
    path(
      many(n * 2, (i) => {
        const t = (Math.PI * i) / n,
          l = i % 2 ? r * inner : r;
        return `${i ? "L" : "M"}${(l * Math.sin(t)).toFixed(2)} ${(-l * Math.cos(t)).toFixed(2)}`;
      }) + "Z",
      c,
    ),
  );
// One small, locally generated noise tile. Kept outside moving illustrations.
export const grain = (opacity = 0.18, mode = "soft-light") =>
  `<svg width="1000" height="800"><defs><pattern id="grit" width="245" height="245" patternUnits="userSpaceOnUse">${pic("paper.png", 0, 0, 245, 245)}</pattern></defs><rect width="1000" height="800" fill="url(#grit)" opacity="${opacity}" style="mix-blend-mode:${mode}"/></svg>`;
