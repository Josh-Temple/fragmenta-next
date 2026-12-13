// Static vectors are drawn once during the build. All random detail uses
// a local seed, so the reader can compare two treatments at the same point.
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function repeat(n, draw) {
  return Array.from({ length: n }, (_, i) => draw(i)).join("");
}
export const svg = (box, body, attrs = "") =>
  `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${attrs}>${body}</svg>`;
export const icon = (d, n = 22) =>
  svg(
    "0 0 24 24",
    `<path d="${d}"/>`,
    `width="${n}" height="${n}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"`,
  );
export const bird = `<path d="M0 0Q7-2 12 3Q15-5 27-5Q17-2 12 7Q9 2 0 0Z"/>`;

export function crossing() {
  const rand = random(74);
  return svg(
    "0 0 620 285",
    `
  <defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#71bfd2"/><stop offset="1" stop-color="#ffe1ae"/></linearGradient>
  <linearGradient id="sound" x2="0" y2="1"><stop stop-color="#0879aa"/><stop offset="1" stop-color="#053568"/></linearGradient>
  <clipPath id="sun"><circle cx="424" cy="117" r="92"/></clipPath>
  </defs>
  <path fill="url(#sky)" d="M0 0h620v211H0z"/>
  <circle cx="424" cy="117" r="92" fill="#ff653d"/>
  <g fill="#ff9162" clip-path="url(#sun)">${repeat(13, (i) => `<path d="M300 ${108 + i * 6}h230v${i * 0.34}H300z"/>`)}</g>
  <g fill="#fff4d7">
  <path d="M0 60h79q4-6 11-7 6-12 24-9 23-37 51-4 11-1 16 11 10 1 12 5h66l-24 3h-77l-20 4H0zM47 70h158l-26 3H62zM255 92h84l17 4H236zM492 67h28q8-11 30-9 18-22 39-8l17-3 14-5v26zM449 81h144l-18 3H427z"/>
  </g>
  <g fill="#112f46"><g transform="translate(258 39) scale(.8)">${bird}</g><g transform="translate(281 59) scale(.54)">${bird}</g><g transform="translate(225 64) scale(.44)">${bird}</g></g>
  <path fill="#5a92a3" d="M0 94l35 8 29-8 41 18 51-4 60 25 41-4 50 9 50 20 65-1 87-41 22 2 44-26 45 4v87H0z"/>
  <path fill="#266987" d="M0 133l31-11 48 6 34 17 53 8 22 24h243l28-13 42-19 46-9 26-18 47-10v83H0z"/>
  <path fill="#124568" d="M487 179l41-11 30-14 25-3 37-21v58H459zM0 146l45 8 54 21H0z"/>
  <g transform="translate(547 123)">
   <path d="M-7 40l4-35h7l5 35z" fill="#fff1cd"/><path d="M-5 18H6l1 8H-6zM-5 3h10v6H-5z" fill="#fa5638"/>
   <path d="M0-4l-6 6H6zM-8 10H8v3H-8z" fill="#123247"/>
  </g>
  <path fill="url(#sound)" d="M0 177h620v108H0z"/>
  ${repeat(205, () => {
    const t = rand();
    return `<path stroke="${rand() < 0.24 ? "#d0f0e0" : "#42b4d7"}" opacity="${(0.3 + rand() * 0.65).toFixed(2)}" stroke-width="${(0.6 + 2.7 * t).toFixed(2)}" d="M${Math.round(rand() * 675 - 45)} ${Math.round(178 + t * 109)}l${Math.round(6 + rand() * 45)} -1"/>`;
  })}
  ${repeat(60, () => `<path stroke="${rand() < 0.54 ? "#ff824e" : "#ffe5ae"}" stroke-width="${1 + Math.round(rand() * 3)}" d="M${Math.round(402 + rand() * 86 - 32)} ${Math.round(180 + rand() * 105)}h${Math.round(12 + rand() * 49)}"/>`)}
  <g transform="translate(56 38) rotate(-2 233 162)">
   <path d="M100 169L-71 179l84 3-74 4 160-2 95-10z" fill="#caeddf"/>
   <path d="M30 134l47-2v-23h22V90h39V69h90v13h65l4 19 38 10 16 19 63-2-31 34-328 5z" fill="#fff6d8"/>
   <path fill="#d8361d" d="M142 76l-14-43h32l27 43zM76 125h260l7 5H76z"/>
   <path fill="#062944" d="M127 34h34l7 10h-38zM95 88h209v5H94zM132 68h156v5H132z"/>
   <path d="M200 69V14m-19 29h40m-34-12h27m41 45V45m-10 13h24M201 29l80 47M200 19L99 88M31 130v-11m5 11v-11m9 11v-11m9 11v-11m9 11v-11M29 119h57M340 129v-12h72V93" fill="none" stroke="#0a2f46" stroke-width="2"/>
   <path d="M202 14l27 3-27 8zM413 93l-22 5 22 4z" fill="#eb4222"/>
   <path d="M215 63v-9h48v7h22l16 25h-84z" fill="#fff5da"/>
   <path d="M211 52h57v4h-57zM222 59h42l5 6h-47z" fill="#102d44"/>
   <g fill="#10314e">${repeat(12, (i) => `<rect x="${107 + 16 * i}" y="97" width="11" height="7" rx="1"/>`)}${repeat(8, (i) => `<rect x="${151 + 17 * i}" y="76" width="13" height="6" rx="1"/>`)}${repeat(16, (i) => `<rect x="${86 + 15 * i}" y="113" width="11" height="8" rx="1"/>`)}</g>
   <path d="M21 130Q233 148 425 119l-44 50H60z" fill="#09263b"/>
   <path d="M53 160l338-4-12 17H64z" fill="#f1512d"/>
   <g fill="#f9e6bb">${repeat(15, (i) => `<circle cx="${112 + i * 16}" cy="146" r="2.25"/>`)}</g>
   <path d="M-8 171l47-9 26 6 239 2 58-6 32-11 30 15-23-1 8 6-79-1-199 7-73-6z" fill="#fff8dc"/>
  </g>
  `,
  );
}

import { readFileSync } from "node:fs";
export function plate(name) {
  return (
    "data:image/webp;base64," +
    readFileSync(new URL("images/" + name + ".webp", import.meta.url)).toString(
      "base64",
    )
  );
}

// Imaginary chart. Polar contours stay registered around the same coast.
export function chart() {
  function island(cx, cy, rx, ry, start) {
    const ring = (level) =>
      repeat(92, (i) => {
        const a = (2 * Math.PI * i) / 92,
          s = a + start;
        const r =
          1 +
          0.13 * Math.sin(s * 3) +
          0.11 * Math.cos(s * 6) +
          0.08 * Math.sin(s * 8) +
          0.076 * Math.sin(s * 13) +
          0.036 * Math.cos(s * 24);
        const x = Math.round(Math.cos(a) * (rx * r + level) + cx);
        const y = Math.round(Math.sin(a) * (ry * r + level) + cy);
        return (i ? " " : "M") + x + " " + y;
      }) + "Z";
    return (
      '<path d="' +
      ring(19) +
      '" fill="#62b9cd"/>' +
      '<g fill="none" stroke="#107088" stroke-width=".85">' +
      [76, 56, 38, 19, 9].map((n) => '<path d="' + ring(n) + '"/>').join("") +
      "</g>" +
      '<path d="' +
      ring(0) +
      '" fill="#fff1d0" stroke="#244c58" stroke-width="2"/>' +
      '<path d="' +
      ring(-9) +
      '" fill="#cad6a4"/>' +
      '<path d="' +
      ring(-17) +
      '" stroke="#71936a" fill="none"/>'
    );
  }
  return svg(
    "0 0 760 460",
    `
    <path fill="#90d6dd" d="M0 0h760v460H0z"/>
    ${island(-22, 75, 154, 144, 2.2)}
    ${island(186, 486, 138, 100, 0.3)}
    ${island(687, 14, 169, 125, 0.7)}
    ${island(407, 210, 62, 62, 1.1)}
    ${island(515, 173, 31, 34, 2.3)}
    ${island(800, 440, 155, 92, 0.4)}
    <path d="${repeat(11, (i) => "M" + i * 76 + " 0v460")}${repeat(7, (i) => "M0 " + i * 76 + "h760")}" stroke="#103850" opacity=".23"/>
    <g fill="none" stroke="#20436a" stroke-width="1.4" transform="translate(561,367)">
      <circle r="52"/><circle r="46"/><circle r="27"/>
      ${repeat(32, (i) => '<path transform="rotate(' + i * 11.25 + ')" d="M0 52v-' + (i % 4 ? 6 : 11) + '"/>')}
      <path d="M0-65V65M-65 0H65M0-44 11 0 0 44-11 0Z"/>
      <path fill="#20436a" d="M0-44 11 0H0L0 44-11 0H0Z"/>
    </g>
    <path d="M69 122C140 192 195 351 324 315S599 223 682 70" stroke="#9c2c18" fill="none" stroke-width="4" stroke-dasharray="9 9"/>
    <g stroke="#9c2c18" fill="#fff2d5" stroke-width="5"><circle cx="69" cy="122" r="8"/><circle cx="682" cy="70" r="8"/></g>
    <g transform="translate(324,315) rotate(73)">
      <circle r="31" fill="#ffffff97" stroke="#122e42" stroke-width="2"/>
      <path d="M0-25-12 17 0 11 12 17Z" fill="#ff4920" stroke="#762913" stroke-width="2"/>
    </g>`,
    'preserveAspectRatio="xMidYMid slice"',
  );
}

// A small travel print for the contents exercise. Three inks and unprinted
// paper, with one plate for the broken reflections in the sound.
export function beacon() {
  const rnd = random(189);
  return svg(
    "0 0 720 310",
    `
    <path fill="#e8ddba" d="M0 0h720v310H0z"/>
    <circle cx="239" cy="119" r="84" fill="#dc5530"/>
    <path d="m0 66 117-6 52 7 151 7-185 4L0 77m232 17 129-9 43 3 11 7 91 3-143 2zM39 44l110-8 46 4-12 3z" fill="#fff4d5"/>
    <path d="M0 141l59-14 38 3 21 7 70 15 26 13 68-1 56-12 43-1 60-17 99 16 180-9v80H0" fill="#879996"/>
    <path d="m0 160 85-10 28 3 44 14 108 10 41-9 54-3 57 7 70-3 102-5 131 12v134H0z" fill="#154f61"/>
    ${repeat(115, (i) => `<path d="M${Math.round(520 * rnd())} ${Math.round(183 + 123 * rnd())}h${Math.round(rnd() * 64 + 3)}" stroke="${i % 3 ? "#368092" : "#fff0d3"}" stroke-width="${i % 3 ? 2 : 1}"/>`)}
    ${repeat(32, (i) => `<path d="M${Math.round(156 + rnd() * 99)} ${182 + i * 4}h${Math.round(23 + rnd() * 69)}" stroke="${i % 3 ? "#efa84d" : "#f8e9c6"}" stroke-width="2.7"/>`)}
    <path fill="#1a3837" d="M230 310l32-39 54-10 7-18 16-6 44-6 33-46 58-15 25-11 51 3 19 20 33-10 91 9 27-14v143z"/>
    <path fill="#8d8e4f" d="M307 263l83-39 33-54 70-24 60 10 28 17 59-27 80 9v55l-82 14-62-3-21 11-46-1-58 27-86-6Z"/>
    <path fill="#163c36" d="M377 246l50-64-9 41 32 14 57-49-32 46 80-10-75 35-10 25 63-12 149-42 38-29v109H389z"/>
    <path d="M503 169q6 16 71 19t110 12q15 7-66 13T470 244q-88 22-57 25l307 40" stroke="#f7d18e" stroke-width="8" fill="none"/>
    <g transform="translate(483 15)">
      <path fill="#fdf8e4" d="M-18 57h36l11 98h-58z"/>
      <path fill="#b4c1b9" d="M4 57h14l11 98H9L4 114Z"/>
      <path fill="#1c3836" d="M-5 137h10v18H-5zm-4-38h7v11h-7zm0-26h7v12h-7zM-26 53H26v8h-52z"/>
      <path fill="#d24a23" d="M-18 53V29h36v24zm-4-24L0 11l22 18zm19-16V2h6v11Z"/>
      <path fill="#122f37" d="M-16 31h32v14h-32Z"/>
      <path fill="#f2af3b" d="M-13 32h6v10h-6Zm10 0h6v10h-6ZM7 32h6v10H7Z"/>
      <path d="M-26 54V42h52v12m-46 0V42m40 12V42" fill="none" stroke="#1c3836" stroke-width="2"/>
    </g>
    <path d="M516 147h51v28h-51" fill="#fff6d8"/><path d="M510 147l8-14h45l10 14Z" fill="#cb451d"/>
    <path fill="#202a22" d="M526 152h8v12h-8zm16 0h8v12h-8z"/>
    <g fill="#19343d"><g transform="translate(111 102)">${bird}</g><g transform="translate(79 95) scale(.7)">${bird}</g><g transform="translate(388 41) scale(1.3)">${bird}</g></g>`,
  );
}

// A set of invented two- and three-colour event posters. The text of each
// event is also set in live HTML beside its print.
export function poster(index) {
  const ring = (n, draw) =>
    repeat(
      n,
      (i) => `<g transform="rotate(${(i * 360) / n} 120 159)">${draw(i)}</g>`,
    );
  const titles = [
    `<path fill="#ff573b" d="M0 0H240V320H0Z"/>
     <text x="10" y="68" font-family="FArchi,sans-serif" font-size="77" font-weight="890" letter-spacing="-6" fill="#171c2e">TIDE!</text>
     <g stroke="#171c2e" stroke-width="6" fill="none">${repeat(10, (i) => `<path d="M-15 ${115 + 16 * i}q33 -56 67 0t67 0 67 0 67 0" />`)}</g>
     <circle cx="184" cy="206" r="27" fill="#fff2b3"/><text x="14" y="305" font-size="16" font-weight="750" fill="#171c2e">LIVE　AT　PIER 02</text>`,
    `<path fill="#19285c" d="M0 0H240V320H0Z"/>
     <g fill="#c6c5ff">${ring(17, () => '<ellipse cx="120" cy="92" rx="19" ry="54"/>')}</g>
     <circle cx="120" cy="159" r="40" fill="#ffbf26"/>
     <text x="120" y="177" text-anchor="middle" fill="#19285c" font-size="70" font-family="FBodoni,serif" font-style="italic">n</text>
     <text x="120" y="308" text-anchor="middle" fill="#fffaf0" font-family="FBodoni,serif" font-size="34">Nocturne</text>
     <text x="120" y="22" text-anchor="middle" fill="#fffaf0" font-size="11" letter-spacing="2">PIANO　RECITAL</text>`,
    `<path fill="#e2f258" d="M0 0H240V320H0Z"/>
     <g transform="rotate(-25 120 140)" stroke="#112f27" fill="none" stroke-width="3">
       ${repeat(18, (i) => `<ellipse cx="${22 + 12 * i}" cy="${114 + Math.sin(0.35 * i) * 45}" rx="40" ry="86"/>`)}
     </g>
     <rect y="203" width="240" height="117" fill="#e2f258"/><text x="10" y="268" fill="#112f27" font-size="60" font-weight="840" font-family="FArchi,sans-serif" letter-spacing="-4">ECHO</text>
     <text x="12" y="302" fill="#112f27" font-weight="720" font-size="24">埠 頭 の 音 響 夜</text>`,
    `<path fill="#f8e8bf" d="M0 0H240V320H0Z"/>
     ${repeat(4, (i) => `<circle cx="${i % 2 ? 175 : 65}" cy="${i < 2 ? 67 : 176}" r="54" fill="${["#ff6337", "#fead11", "#27748d", "#ff6337"][i]}"/>`)}
     <path d="M0 122h240M120 8v224" stroke="#f8e8bf" stroke-width="4"/>
     <text x="12" y="278" fill="#164035" font-size="37" font-weight="790" letter-spacing="5">朝の市</text>
     <path stroke="#164035" d="M15 297h210" stroke-width="3"/>`,
    `<path fill="#131623" d="M0 0H240V320H0Z"/>
     <path fill="#f6f2ec" d="M9 11h222v120H9z"/>
     <path fill="#ed783e" d="M9 11h111l64 120H9z"/>
     <circle r="53" cx="120" cy="73" fill="#131623"/>
     <text x="14" y="189" font-size="48" fill="#f6f2ec" font-family="FBodoni,serif">Cinéma</text>
     <text x="12" y="242" font-size="48" font-style="italic" fill="#f6f2ec" font-family="FBodoni,serif">en plein</text>
     <text x="16" y="293" font-size="48" fill="#ed783e" font-family="FBodoni,serif">air</text>`,
    `<path fill="#00a29e" d="M0 0H240V320H0Z"/>
     <g transform="translate(12 0)">${repeat(7, (i) => `<path fill="${i % 2 ? "#0b3955" : "#ffeed3"}" d="M${i * 31} 24v186l30 30V54Z"/>`)}</g>
     <text x="10" y="296" fill="#0b2843" font-size="48" font-weight="720" font-family="FArchi,sans-serif">BRASS</text>`,
  ];
  return svg("0 0 240 320", titles[index]);
}
