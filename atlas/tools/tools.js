// Fragmenta 07F • Colour proofs and Japanese type.
// No network, document history or persistence here. The plans module owns the
// allow-listed settings. Images and the text being typeset never enter them.
;(function (host) {
  "use strict";
  const num = (n, precision = 2) => Number(n.toFixed(precision));
  const clamp = (x, below = 0, above = 1) => Math.min(above, Math.max(below, x));
  const isHex = (s) => typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s);
  const hex = (v) => "#" + v.map(c => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, "0")).join("");
  const rgb = (s) => isHex(s) ? [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)) : null;
  const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  const srgb = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
  const turn = h => (h % 360 + 360) % 360;

  // Source-over, single foreground on one opaque sRGB surface. Quantize
  // neither the composited channels nor the ratio used at a threshold.
  function composite(ink, paper, opacity = 100) {
    const a = rgb(ink), b = rgb(paper);
    if (!a || !b || !Number.isFinite(opacity) || opacity < 0 || opacity > 100) return null;
    return a.map((v,i) => b[i] + (v - b[i]) * (opacity / 100));
  }
  function luminance([r,g,b]) {
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }
  function contrast(ink, paper, opacity = 100) {
    const over = composite(ink, paper, opacity);
    if (!over) return null;
    const a = luminance(over), b = luminance(rgb(paper));
    return (Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05);
  }
  const limits = [
    ["通常文字 AA", 4.5], ["通常文字 AAA", 7],
    ["大きな文字 AA", 3], ["大きな文字 AAA", 4.5],
    ["意味を伝える図形・境界", 3],
  ];
  const grades = (ratio) => Number.isFinite(ratio) ? limits.map(([,minimum]) => ratio >= minimum) : null;

  // D65 OKLab matrices, direct linear-sRGB form. Achromatic hue is only a
  // convenient starting direction for the controls, not a measured hue.
  function lch(s) {
    const [r,g,b] = rgb(s).map(lin);
    const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b);
    const m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b);
    const t = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
    const L = 0.2104542553*l + 0.793617785*m - 0.0040720468*t;
    const a = 1.9779984951*l - 2.428592205*m + 0.4505937099*t;
    const u = 0.0259040371*l + 0.7827717662*m - 0.808675766*t;
    const C = Math.hypot(a,u);
    return [L, C < 1e-7 ? 0 : C, C < 1e-7 ? 0 : turn(Math.atan2(u,a) * 180 / Math.PI)];
  }
  function fromLch(L,C,H) {
    const a = C * Math.cos(H * Math.PI / 180);
    const b = C * Math.sin(H * Math.PI / 180);
    const l = (L + 0.3963377774*a + 0.2158037573*b) ** 3;
    const m = (L - 0.1055613458*a - 0.0638541728*b) ** 3;
    const s = (L - 0.0894841775*a - 1.291485548*b) ** 3;
    return [4.0767416621*l - 3.3077115913*m + 0.2309699292*s,
           -1.2684380046*l + 2.6097574011*m - 0.3413193965*s,
           -0.0041960863*l - 0.7034186147*m + 1.707614701*s];
  }
  // This is our deliberately simple fixed-L/h chroma reduction, not a
  // claim to implement a particular browser's CSS gamut mapping.
  function mapped([L,C,H]) {
    // Avoid sending a rounded display value (notably pure blue) to a different
    // part of the gamut. 1e-5 linear is under 0.033 of one 8-bit sRGB step.
    const fits = (v) => v.every(x => x >= -1e-5 && x <= 1.00001);
    let channels = fromLch(L,C,H);
    const reduced = !fits(channels);
    if (reduced) {
      let lo = 0, hi = C;
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (fits(fromLch(L,mid,H))) lo = mid;
        else hi = mid;
      }
      channels = fromLch(L,lo,H);
    }
    return {hex: hex(channels.map(srgb)), reduced, requested:[L,C,H]};
  }
  function hsl(s) {
    const [r,g,b] = rgb(s).map(v => v/255);
    const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max-min;
    const l = (max+min)/2;
    const h = d === 0 ? 0 : max === r ? (g-b)/d : max === g ? 2+(b-r)/d : 4+(r-g)/d;
    return [turn(h*60), d === 0 ? 0 : d/(1-Math.abs(2*l-1)), l];
  }
  function fromHsl([h,s,l]) {
    const a = s * Math.min(l,1-l);
    return hex([0,8,4].map(n => {
      const k = (n+h/30)%12;
      return 255 * (l - a * Math.max(-1, Math.min(k-3,9-k,1)));
    }));
  }
  const formats = {
    HEX: s => s.toUpperCase(),
    RGB: s => rgb(s).join(" "),
    HSL: s => {
      const [h,c,l] = hsl(s);
      return `${num(h)} ${num(100*c)}% ${num(100*l)}%`;
    },
    OKLCH: s => {
      const [l,c,h] = lch(s);
      return `${num(l*100,4)}% ${num(c,6)} ${num(h,4)}`;
    }
  };
  const hint = { HEX:"#B2371B", RGB:"178 55 27", HSL:"11 74% 40%", OKLCH:"53% 0.17 33" };
  // Values are parsed before touching the preview: no CSS strings from a file
  // or form can become executable markup or stylesheet fragments.
  function readColor(mode, raw) {
    if (typeof raw!=="string" || raw.length>56) return null;
    let token = raw.trim();
    if (mode === "HEX") return isHex(token) ? {hex:token.toLowerCase()} : null;
    if (!Object.hasOwn(hint,mode)) return null;
    const fn = token.match(/^([a-z]+)\(([^()]*)\)$/i);
    if (fn && fn[1].toUpperCase() !== mode) return null;
    if (fn) token = fn[2].trim();
    const list = token.includes(",") ? token.split(",").map(s => s.trim()) : token.split(/\s+/);
    if (list.length !== 3 || list.some(v => !/^(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(v))) return null;
    const values = list.map(v => Number(v.replace("%","")));
    const percent = list.map(v => v.endsWith("%"));
    const [x,y,z] = values;
    if (mode === "RGB" && !percent.some(Boolean) && values.every(v => v <= 255)) return {hex:hex(values)};
    if (mode === "HSL" && !percent[0] && percent[1] && percent[2] && x <= 360 && y <= 100 && z <= 100)
      return {hex:fromHsl([x,y/100,z/100])};
    if (mode === "OKLCH" && !percent[1] && !percent[2] && x <= (percent[0] ? 100 : 1) && y <= 0.5 && z <= 360)
      return mapped([percent[0] ? x/100 : x,y,z]);
    return null;
  }
  // Find a nearby accessible shade in either direction, then re-test after
  // 8-bit mapping. This is not an unconstrained perceptual optimum.
  function corrections(color, minimum) {
    const {ink,paper,opacity,locked} = color;
    const current = contrast(ink,paper,opacity);
    if (current===null || !Number.isFinite(minimum) || current >= minimum) return [];
    const fixes = [];
    for (const role of ["ink","paper"]) {
      if (locked[role === "ink" ? 0 : 1]) continue;
      const [L,C,H] = lch(color[role]);
      const ratioAt = (s, a = opacity) => role === "ink" ? contrast(s,paper,a) : contrast(ink,s,a);
      const candidates = [];
      for (const end of [0,1]) {
        const at = d => mapped([d,C,H]).hex;
        if (ratioAt(at(end)) < minimum) continue;
        let bad = L, good = end;
        for (let n = 0; n < 15; n++) {
          const mid = (bad + good)/2;
          if (ratioAt(at(mid)) >= minimum) good = mid;
          else bad = mid;
        }
        const shade = at(good);
        candidates.push({role, hex:shade, ratio:ratioAt(shade), delta:lch(shade)[0]-L});
      }
      if (candidates.length) fixes.push(candidates.sort((a,b) => Math.abs(a.delta)-Math.abs(b.delta))[0]);
    }
    return fixes;
  }

  const samples = {
    ticket:"乗船券", poster:"港のポスター", article:"見出し・本文", ui:"入力とリンク",
    dash:"運航ダッシュボード", bauhaus:"07D バウハウス", pulse:"07E 押しボタン", gray:"同じ灰色の見え方"
  };
  const presets = {
    phone:"スマホの記事", book:"読書画面", spread:"雑誌の見開き", web:"Web サイト",
    poster:"ポスター", label:"UI ラベル", sign:"案内標識", poem:"文字の作品"
  };
  const families = {
    serif:'"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif',
    "sans-serif":'"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif',
    system:'system-ui, sans-serif',
  };
  const latin = {
    plain:["和文に従う", "", ""],
    inter:["Inter", "FInter", "inter"],
    archivo:["Archivo", "FArchi", "archivo"],
    fraunces:["Fraunces", "FFraunces", "fraunces"],
    mono:["Space Mono", "FMono", "space-mono"]
  };
  const roles = ["ink","paper","accent","sub","tint"];
  const roleNames = ["文字","背景","差し色","副色","淡色"];
  const initial = {
    color:{
      ink:"#172623",paper:"#f6f4eb",accent:"#bc3c21",opacity:100,
      locked:[false,false,false,false,false],
      palette:["#172623","#f6f4eb","#bc3c21","#496e73","#e6c15d"],sample:"ticket"
    },
    type:{
      preset:"phone",writing:"horizontal-tb",align:"start",latin:"archivo",font:"serif",
      size:17,line:1.8,space:0.04,width:23,weight:400,numeric:"tabular-nums",
      heading:31,headWeight:700,caption:12,capWeight:500,gap:0.9,wdth:100
    }
  };
  const copy = (obj) => JSON.parse(JSON.stringify(obj));
  const rangeCheck = (a,b,step = 1) => v => Number.isFinite(v) && v >= a && v <= b &&
    Math.abs((v-a)/step - Math.round((v-a)/step)) < 1e-6;
  const oneOf = names => v => typeof v === "string" && names.includes(v);
  const five = test => v => Array.isArray(v) && v.length === 5 &&
    Array.from(v).every(test) && Object.keys(v).length === 5;
  const rules = {
    color:{ink:isHex,paper:isHex,accent:isHex,opacity:rangeCheck(0,100),
      locked:five(v => typeof v === "boolean"),palette:five(isHex),sample:oneOf(Object.keys(samples))},
    type:{
      preset:oneOf(Object.keys(presets)),writing:oneOf(["horizontal-tb","vertical-rl"]),
      align:oneOf(["start","center","end","justify"]),latin:oneOf(Object.keys(latin)),
      font:oneOf(Object.keys(families)),size:rangeCheck(12,36),line:rangeCheck(1,2.5,0.05),
      space:rangeCheck(-0.05,0.25,0.01),width:rangeCheck(12,48),weight:rangeCheck(100,900,10),
      numeric:oneOf(["normal","tabular-nums","proportional-nums"]),heading:rangeCheck(14,96),
      headWeight:rangeCheck(100,900,10),caption:rangeCheck(10,24),
      capWeight:rangeCheck(100,900,10),gap:rangeCheck(0,3,0.1),wdth:rangeCheck(63,125)
    }
  };
  function cleanSettings(source) {
    if (source === undefined) return copy(initial);
    const record = v => v !== null && typeof v === "object" && !Array.isArray(v)
      && [Object.prototype, null].includes(Object.getPrototypeOf(v));
    const invalid = () => { throw new TypeError("配色・組版の設定に不正な値があります。"); };
    if (!record(source) || Object.keys(source).length !== 2) invalid();
    const safe = copy(initial);
    for (const [group, schema] of Object.entries(rules)) {
      const data = source[group];
      if (!record(data) || Object.keys(data).length !== Object.keys(schema).length) invalid();
      for (const [k, test] of Object.entries(schema)) {
        if (!Object.hasOwn(data,k) || !test(data[k])) invalid();
        safe[group][k] = Array.isArray(data[k]) ? [...data[k]] : data[k];
      }
    }
    const c = safe.color;
    if (c.palette.slice(0,3).some((s,i) => s.toLowerCase() !== c[roles[i]].toLowerCase())) invalid();
    c.palette = c.palette.map(s => s.toLowerCase());
    for (let i=0; i<3; i++) c[roles[i]] = c.palette[i];
    return safe;
  }

  // Original harbour linocut. The broad sky is a colour sample too.
  const harbor = `<g fill="var(--fp-ink)">
    <circle cx="336" cy="101" r="79" fill="var(--fp-accent)"/>
    <path d="M0 105 44 92 83 98 138 134 159 123 219 156 256 141 339 177 412 139 448 142 506 106 540 114 561 186 0 185Z" fill="var(--fp-sub)"/>
    <path d="M0 154 47 148 83 163 128 161 167 174 255 169 328 181 344 175 445 151 520 159 540 197H0Z"/>
    <path d="M395 79h26l9 89h-48z M389 77h37v7h-37z M393 61l15-11 15 11z M392 68h32v8h-32z M397 61h4v12h-4zm18 0h4v12h-4z M407 40h2v14h-2z"/>
    <path d="M398 84h8l-1 65h-15Z" fill="var(--fp-paper)"/>
    <path d="M177 187H0V0h13v81l27 11v26h71l19 10v13h29v10h18ZM21 71V22h4v49Zm22 42V41h4v72Zm-7-68h23v2H36ZM20 38h39v2H20ZM86 121V46h5v80Zm-6-75h57v4H80ZM92 45l30-15 10 15h-3l-9-12-22 12Zm35 4h2v33h-2Z"/>
    <path d="M9 8Q46 44 85 46M12 20Q43 65 89 56M89 46Q125 91 173 96" fill="none" stroke="var(--fp-ink)" stroke-width="2"/>
    <path d="M102 141h12v6h-12zm-18 0h11v6H84zm-18 0h11v6H66zM310 96l11-6 8 2 16-8-16 13-8-3zm-84-26 13-5 9 5 17-6-16 12-11-7zm43-35 12-4 6 4 10-4-10 8-6-5Z"/>
    <path d="M0 182h540v127H0z" fill="var(--fp-paper)"/>
    <path d="m0 186 540-4v6l-70-2-40 4-51-2-25 5-87-3-32 5-59-2-35 4L0 194zm0 32 127 5-54 4 21 3-94 4zm417-15 123-12v8l-65 4 52 2-3 3-82 1zm-72 24 195-5v35l-96-15 26-4-132-2z"/>
    <path d="M0 266 213 232 270 241 444 241 532 229 540 305H0Z" fill="var(--fp-sub)"/>
    <path d="M289 186h87l-24 5 43 5-89 5 32-6-62-4zM256 208h144l-36 9-107-2zM275 224h78l-28 6h-71z" fill="var(--fp-accent)"/>
    <path d="m116 181 51-3 7-27 58-1 17-15 45 8 6 27 37-5 37-9-25 38-29 16H153l-31-12Z"/>
    <path d="m134 185 114-1 98-12-56 16-121 2zM187 157h13v9h-13zm19 0h14v9h-14zm20 0h12v9h-12zm18 0h12v9h-12zm18 0h12v9h-12zm18 0h11v9h-11z" fill="var(--fp-paper)"/>
    <path d="M171 150h117v5H171zM240 104h3v49h-3zm-13 8h32v3h-32zM240 104l-35 46h-4l39-48zM18 216l120-4 70 9-65 2Zm-12 30 87-7 82 6 122-9-72 18 151-9 47 9-28 2 145-8v57H0Z"/>
    <path d="M207 132h21v16h-21zm35-26 27 5-27 7zM17 259l238-12-125 10L9 272Z" fill="var(--fp-accent)"/>
  </g>`;
  const print = (content,w,h,title) =>
    `<svg role="img" aria-label="${title}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="var(--fp-ink)" font-family="FArchi, sans-serif">${content}</svg>`;
  const proofs = {
    ticket: print(`
      <path d="M0 0H720V405H0z" fill="var(--fp-paper)"/>
      <path d="M0 0H720V6H0zM0 399H720V405H0zM30 77H544V80H30zM30 306H544V309H30z"/>
      <g font-size="25" font-weight="700"><text x="30" y="53" letter-spacing="3">渡　船　券</text><text x="541" y="53" text-anchor="end" letter-spacing="2">HARBOUR LINE</text></g>
      <g transform="translate(31 91) scale(.948 .66)">${harbor}</g>
      <g font-weight="700"><text x="31" y="360" font-size="28">最終便</text><text x="140" y="361" font-size="26">西埠頭 → 北浜</text>
      <text x="544" y="377" text-anchor="end" font-size="74" font-weight="800" letter-spacing="-4">19:40</text></g>
      <path d="M571 14V396" stroke="currentColor" stroke-width="2" stroke-dasharray="8 8"/>
      <text x="642" y="53" font-size="22" font-weight="700" text-anchor="middle">GATE</text>
      <text x="642" y="189" font-size="152" font-weight="850" fill="var(--fp-accent)" text-anchor="middle">B</text>
      <path d="M604 213h70" stroke="currentColor" stroke-width="3"/>
      <text x="642" y="252" font-size="20" font-weight="600" text-anchor="middle">№ 0407</text>
      <g transform="translate(601 280)">${[0,3,7,14,18,23,30,34,40,46,50,54,60,65,68,74,78,82].map((x,i) => `<rect x="${x}" width="${i%3===2 ? 5 : 2}" height="89"/>`).join("")}</g>`,720,405,"西埠頭から北浜へ。最終便19時40分、B乗り場の乗船券"),
    poster: print(`<g transform="translate(35 44) scale(1.27 1.29)">${harbor}</g>
      <path d="M0 0H210V462H0Z"/>
      <g fill="var(--fp-paper)" font-weight="800">
        <text x="29" y="48" font-size="21" letter-spacing="3">LAST FERRY</text>
        <text x="24" y="172" font-size="102">水</text><text x="75" y="281" font-size="102">際</text>
        <text x="29" y="397" font-size="61" letter-spacing="-4">19:40</text>
        <text x="30" y="434" font-size="18" letter-spacing="2">NIGHT LINE / B</text>
      </g><rect x="225" y="0" width="496" height="22" fill="var(--fp-accent)"/>`,720,462,"黒い面と水平線、赤い太陽の最終便ポスター"),
    article:`<div class="ft-article"><b>港の手帖　07</b><strong>潮を待つ、夕暮れ。</strong><p>最終便は19:40。Gate B の先には、まだ灯りがある。駅前の時計が一分進むごとに、海峡の向こうで街の色が変わった。</p><a href="/entry/readable-article/">読みやすい記事の組版を試す ↗</a></div>`,
    ui:`<div class="ft-article ft-ui"><strong>船を探す</strong><label>行き先<input maxlength="48" autocomplete="off" spellcheck="false" placeholder="例：北浜"></label><button type="button" data-demo="ui">便を表示</button><a href="/entry/inline-validation/">入力例を比べる ↗</a><div role="status"></div></div>`,
    dash:`<div class="ft-article ft-dash"><b>運航状況　/　西埠頭</b><strong>19:40　B</strong><div>直近の乗船人数（例）</div><div class="ft-bars">${[38,54,43,79,52,84,63].map(n => `<span style="--bar:${n}%">${n}</span>`).join("")}</div></div>`,
    // 07D seasons.mjs: a three-ink and two-tint proof of the ferry motif.
    bauhaus: print(`<rect width="1000" height="660" fill="var(--fp-paper)"/>
      <g transform="translate(0 -43)">
       <circle cx="706" cy="252" r="156" fill="var(--fp-accent)"/>
       <path d="M534 97h17v237h-17zM551 97 711 149 551 194Z"/>
       <path d="M365 175h75v154h-75zM291 429H910L781 594H427Z" fill="var(--fp-sub)"/>
       <path d="M285 329 533 114V329Z" fill="var(--fp-tint)"/>
       <path d="M359 329h354v100H359z"/>
       ${Array.from({length:5},(_,i) => `<circle cx="${397+i*69}" cy="379" r="21" fill="var(--fp-paper)"/>`).join("")}
       <text transform="translate(205 593) rotate(-90)" font-size="175" font-weight="830">fähre</text>
      </g><rect x="57" y="568" width="140" height="72" fill="var(--fp-accent)"/>
      <text x="126" y="629" font-size="68" fill="var(--fp-paper)" text-anchor="middle" font-weight="800">B</text>
      <path d="M236 575h253m-253 27h253m-253 27h253" stroke="currentColor" stroke-width="13"/>
      <text x="938" y="642" font-size="109" font-weight="800" text-anchor="end">19:40</text>`,
      1000,660,"07D バウハウスの船を5色で刷り直した配色見本"),
    pulse:`<div class="ft-article ft-pulse"><b>PULSE / 01</b><strong>押下　<output>000</output></strong><button type="button" data-demo="pulse">↓　押す</button><div>PUSH &amp; RELEASE</div></div>`,
    gray:`<div class="ft-gray"><div><b>背景</b></div><div><b>文字色</b></div><button type="button" data-demo="gray" aria-pressed="false">周囲を隠す</button></div>`,
  };

  const sampleText = {
    title:"潮待ちの夜",
    body:"最終便は19:40。Gate B には、まだ灯りがある。岸壁にひとり残った切符売りが、風にめくれる時刻表を手で押さえた。\n一艘の船がゆっくりと離れていく。振り返ると、灯台の白い線が波を横切っている。",
    caption:"西埠頭から北浜へ　/　No. 07"
  };
  const faces = {"serif":"明朝", "sans-serif":"ゴシック",system:"システム"};
  const numbers = {normal:"書体に従う","tabular-nums":"等幅数字","proportional-nums":"可変幅数字"};
  const escape = s => String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const colorVars = c => ({
    ink:c.ink, paper:c.paper, accent:c.accent, sub:c.palette[3],tint:c.palette[4],
    text: c.opacity === 100 ? c.ink : `rgb(${rgb(c.ink).join(" ")} / ${c.opacity}%)`
  });
  const cssVars = (values) => Object.entries(values).map(([k,v]) => `  --fp-${k}: ${v};`).join("\n");
  function typeVars(t,c) {
    return {
      ...colorVars(c), family:(latin[t.latin][1] ? latin[t.latin][1]+", " : "") + families[t.font],
      size:t.size+"px", weight:t.weight, leading:t.line, tracking:t.space+"em",
      measure:t.width+"em", gap:t.gap+"em", title:t.heading+"px", "title-weight":t.headWeight,
      caption:t.caption+"px", "caption-weight":t.capWeight, direction:t.writing,
      align:t.align, numerals:t.numeric, stretch:t.latin==="archivo" ? t.wdth+"%" : "normal"
    };
  }
  function fontNote(t) {
    const [name,alias,file] = latin[t.latin];
    const jp = `和文は端末の${faces[t.font]}。字形・太さ・実際の折り返しは端末で確認してください。`;
    if (!file) return jp;
    return `欧文 ${name}（${alias}）を再現する場合は ${file}.woff2 と ${file}-LICENSE.txt を一緒に配置し、@font-face を設定。未設定時は後続書体です。${jp}`;
  }
  // The preview and export use the same stylesheet. The outer frame, rulers
  // and comparison labels stay in the tool; they are not typography rules.
  function typeCSS(t,c,selector=".fp-article") {
    const vertical = t.writing === "vertical-rl";
    const layout = {
      phone:"",
      book:"padding-inline: 0.8em; border-inline-start: 1px solid currentColor;",
      spread:vertical ? "" : "column-count: 2; column-gap: 1.4em; column-rule: 1px solid currentColor;",
      web:"border-block-start: 5px solid var(--fp-accent); padding-block-start: .65em;",
      poster:"border-block: .65em solid var(--fp-accent); padding-block: 1em;",
      label:"padding: .8em; border: 1px solid currentColor; border-radius: .4em;",
      sign:"padding: .7em; border: .22em solid currentColor; border-inline-start: .9em solid var(--fp-accent);",
      poem:"padding-inline: 1em; border-inline-end: .24em solid var(--fp-accent);"
    };
    return `${selector} {
${cssVars(typeVars(t,c))}
  box-sizing: border-box;
  color: var(--fp-text);
  background-color: var(--fp-paper);
  font-family: var(--fp-family);
  font-size: var(--fp-size);
  font-weight: var(--fp-weight);
  font-stretch: var(--fp-stretch);
  line-height: var(--fp-leading);
  font-optical-sizing: auto;
  letter-spacing: var(--fp-tracking);
  max-inline-size: var(--fp-measure);
  writing-mode: var(--fp-direction);
  text-align: var(--fp-align);
  font-variant-numeric: var(--fp-numerals);
  line-break: strict;
  word-break: normal;
  overflow-wrap: anywhere;
  text-orientation: mixed;
  ${layout[t.preset]}
}
${selector} > * {
  margin: 0;
  white-space: pre-wrap;
}
${selector} > * + * { margin-block-start: var(--fp-gap); }
${selector} > h3 {
  font-size: var(--fp-title);
  font-weight: var(--fp-title-weight);
  line-height: 1.32;
  letter-spacing: ${t.preset === "poem" ? ".24em" : ".025em"};
  text-wrap: balance;
  ${t.preset === "spread" ? "column-span: all;" : ""}
}
${selector} > small {
  display: block;
  color: inherit;
  font-size: var(--fp-caption);
  font-weight: var(--fp-caption-weight);
  letter-spacing: .04em;
  line-height: 1.55;
}
${selector} > p { min-block-size: 1em; }`;
  }
  function layoutHTML(text) {
    const parts = text.body.split("\n");
    // Bound node count; preserve the rest verbatim using pre-wrap.
    if (parts.length > 256) parts.splice(255, parts.length, parts.slice(255).join("\n"));
    return `<article lang="ja" class="fp-article"><h3>${escape(text.title)}</h3>${parts.map(s => `<p>${escape(s)}</p>`).join("")}<small>${escape(text.caption)}</small></article>`;
  }
  function typeExport(t,c,format,submitted) {
    const chosen = submitted || sampleText;
    const css = typeCSS(t,c);
    switch (format) {
      case "html":
        return `<!doctype html>\n<html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>組版見本</title>\n<style>\n${css}\n</style>\n<body>${layoutHTML(chosen)}</body></html>`;
      case "vars": return ":root {\n"+cssVars(typeVars(t,c))+"\n}";
      case "json": return JSON.stringify({version:1,type:t,color:c,...(submitted ? {text:submitted} : {})},null,2);
      case "ai": return `${presets[t.preset]}向けに、${t.writing==="vertical-rl"?"縦書き（右から左）":"横書き"}の紙面を設計する。和文は${faces[t.font]}、欧文は${latin[t.latin][0]}、数字は${numbers[t.numeric]}。見出し${t.heading}px（太さ${t.headWeight}）、本文${t.size}px（太さ${t.weight}）、キャプション${t.caption}px（太さ${t.capWeight}）。本文は行高${t.line}倍、字間${t.space}em、行幅上限${t.width}em、段落間${t.gap}em、揃え方${t.align}。背景${c.paper}、文字${c.ink}（不透明度${c.opacity}%）、差し色${c.accent}。長い英数字の折り返しと句読点の位置を実寸で確認する。`;
      case "steps": return `1. HTML使用例の article を貼り、CSSを読み込みます。長文では親要素の幅・高さも指定してください。\n2. ${fontNote(t)}\n3. 縦書きでは高さが行幅に対応します。文中の改行・禁則・折り返し、狭い端末と拡大時を確認してください。\n4. 書体を配る場合はそれぞれの著作権表示とOFL全文を維持してください。配色は不透明な単色背景を想定しています。`;
      default: return css;
    }
  }
  function colorExport(c,format) {
    if (format === "json") return JSON.stringify({version:1,color:c,contrast:contrast(c.ink,c.paper,c.opacity)},null,2);
    if (format === "hex") return c.palette.map((s,i) => `${roleNames[i]} ${s.toUpperCase()}${i===0 ? " / 不透明度"+c.opacity+"%" : ""}`).join("\n");
    return `:root {\n${cssVars(colorVars(c))}\n}\n.fp-surface {\n  color: var(--fp-text);\n  background-color: var(--fp-paper);\n}`;
  }

  const options = labels => Object.entries(labels).map(([k,v]) => `<option value="${k}">${v}</option>`).join("");
  const option = (id,label,values) => `<label>${label}<select id="${id}">${options(values)}</select></label>`;
  const button = (id,text,extra="") => `<button type="button" id="${id}" ${extra}>${text}</button>`;
  function slider(id,label,min,max,step,unit="") {
    return `<label class="ft-slide" for="${id}"><span>${label}</span><output id="${id}Val" for="${id}"></output>
      <input type="range" id="${id}" aria-label="${label}" min="${min}" max="${max}" step="${step}" data-suffix="${unit}"></label>`;
  }
  const disclosures = (id,label,content,open=false) =>
    `<details id="${id}" class="ft-drawer" ${open ? "open" : ""}><summary>${label}</summary><div class="ft-stack">${content}</div></details>`;
  const downloadTypes = {
    color:{css:"CSS変数と適用例",hex:"HEX 一覧",json:"配色 JSON"},
    type:{css:"組版の CSS",html:"HTML 使用例",vars:"CSS 変数",json:"組版と配色 JSON",steps:"適用手順・依存書体",ai:"AI への組版指示"}
  };
  function exportPanel(tab) {
    const type = tab === "type";
    return disclosures("ft-export",type?"CSS・組版設定を持ち帰る":"CSS・色の一覧を持ち帰る",`
      ${option("ft-output-format","出力する形式",downloadTypes[tab])}
      ${type ? `<label class="ft-check" id="ft-share-option" hidden><input id="ft-text-optin" type="checkbox" autocomplete="off">自分の見出し・本文・注記を含める</label>
       <div class="ft-note" id="ft-share-note">自分の文章は初期状態で含めません。</div>` : ""}
      <textarea aria-label="${type?"組版のCSSと設定":"配色CSSと設定"}" id="${type?"typeCSS":"css"}" spellcheck="false" readonly rows="6"></textarea>
      <div class="ft-rail">
        ${button("ft-copy","コピー",'class="ft-primary"')} ${button("ft-select","全文選択")} ${button("ft-download","ファイル保存")}
      </div><div id="ft-result" class="ft-note" role="status"></div>
      <span class="ft-note">新規の出力例です。旧版の許諾範囲は拡張しません。再配布前に各条件をご確認ください。</span>`);
  }
  function colorPanel() {
    return `
    <div class="ft-stage">
      <div class="ft-bar"><label for="ft-sample">配色の作例</label>
        <select id="ft-sample">${options(samples)}</select>
      </div>
      <div id="sample" class="ft-color"></div>
      <div class="ft-gauge"><output id="ratio"></output><div id="ft-grade"></div></div>
      <div id="ft-scene-note" class="ft-note"></div>
    </div>
    <div class="ft-desk">
      <div class="ft-rail ft-quick">
        ${["fg","bg","ft-accent"].map((id,i)=>`<label for="${id}"><input id="${id}" type="color" aria-label="${roleNames[i]}のカラーピッカー"><span>${roleNames[i]}</span></label>`).join("")}
        ${button("swap","⇄ 交換",'aria-label="文字色と背景色を交換"')}
      </div>
      <div class="ft-rail ft-actions">${button("ft-apply-type","組版で試す",'class="ft-primary"')}${button("ft-apply-ui","UI で試す")}${button("ft-import","画像から","aria-controls=ft-from-image")}</div>
      <div id="ft-alert" role="status" class="ft-note"></div>
      <div class="ft-edit">
        <div class="ft-bar"><b id="ft-edit-name">文字を調整</b>${button("ft-lock","固定する",'aria-pressed="false"')}</div>
        <div class="ft-palette" id="ft-palette">${roleNames.map((name,i)=>`<button type="button" data-slot="${i}" aria-pressed="false"><span></span>${name}<small></small></button>`).join("")}</div>
        <div class="ft-value">
          <select id="ft-space" aria-label="カラー形式">${options({HEX:"HEX",RGB:"RGB",HSL:"HSL",OKLCH:"OKLCH"})}</select>
          <input type="text" id="ft-value" maxlength="56" spellcheck="false" autocomplete="off" aria-label="選んだ色の値" aria-describedby="ft-hint ft-error">
        </div>
        <div class="ft-note" id="ft-hint"></div>
        <div id="ft-error" role="status" class="ft-note"></div>
        ${button("ft-revert","最後の有効な色に戻す","hidden")}
        ${slider("ft-L","明度 L",0,100,0.1,"%")}
        ${slider("ft-C","彩度 C",0,0.5,0.001)}
        ${slider("ft-H","色相 h",0,360,1,"°")}
        <div class="ft-note" id="ft-mapping"></div>
        ${slider("ft-opacity","文字の不透明度",0,100,1,"%")}
        <div class="ft-note" id="ft-over"></div>
      </div>
      ${disclosures("ft-metrics","用途別の判定と改善候補",`
        <div id="ft-results"></div>
        ${option("ft-goal","目標比",{3:"3 : 1 以上",4.5:"4.5 : 1 以上",7:"7 : 1 以上"})}
        <div id="ft-fix"></div>
        <div class="ft-note">候補は固定していない片方の OKLCH 明度を調整し、色相と彩度をなるべく保ちます。色域外では彩度を落とし、8ビットの色で再計算。全候補中の最小色差を保証するものではありません。</div>
        <div class="ft-note">WCAG 2.2 の相対輝度比。合否には表示前の値を使います。大きな文字は18pt以上、または太字14pt以上が目安で、和文では相当サイズを確認。図形は意味を伝える部分と隣の色の比。読み心地や画面全体の適合判定ではありません。</div>`,true)}
      ${disclosures("ft-harmony","配色を展開・履歴を戻す",`
        <span class="ft-note">選んだ色を起点に、ほかの未固定色だけをOKLCHで組み直します。履歴はこの画面だけです。</span>
        <div class="ft-rail">${["補色","類似色","トライアド"].map((s,i)=>button("ft-rule-"+i,s)).join("")}</div>
        <div id="ft-history" class="ft-swatches"></div>
        <div class="ft-rail">${button("ft-undo","1つ前の配色")}${button("ft-empty","色履歴を消去")}</div>`)}
      ${disclosures("ft-from-image","画像から色を拾う",`
        <label>画像を選ぶ<input type="file" id="ft-image" accept="image/png,image/jpeg,image/webp"></label>
        <span class="ft-note">PNG・JPEG・WebP、20,000,000バイトまで。ブラウザの中だけで抽出し、画像も名前も保存しません。</span>
        <div id="ft-extract" role="status" class="ft-note"></div><div id="ft-colors" class="ft-swatches"></div>
        ${button("ft-apply-image","未固定の色に適用","disabled")}`)}
      ${exportPanel("color")}
      <div class="ft-rail">${button("ft-reset","配色を初期化")}<a id="ft-send" href="/make/">制作室へ ↗</a></div>
      <div class="ft-note">制作室では配色の取り込みを選択してください。画像は移りません。</div>
    </div>`;
  }
  const controls = {
    size:["本文サイズ",12,36,1,"px"],line:["行高",1,2.5,0.05,"倍"],
    space:["字間",-0.05,0.25,0.01,"em"],width:["行幅上限",12,48,1,"em"],
    gap:["段落間隔",0,3,0.1,"em"],weight:["本文の太さ",100,900,10],
    heading:["見出しサイズ",14,96,1,"px"],headWeight:["見出しの太さ",100,900,10],
    caption:["注記サイズ",10,24,1,"px"],capWeight:["注記の太さ",100,900,10],
    wdth:["欧文の幅 wdth",63,125,1,"%"]
  };
  const ranges = names => names.map(n => slider(n,...controls[n])).join("");
  function typePanel() {
    return `
    <div class="ft-stage">
      <div class="ft-bar"><label for="ft-preset">組版の用途</label>
        <select id="ft-preset">${options(presets)}</select>
      </div>
      <div id="galley" tabindex="0" role="region" aria-label="組版プレビュー。長い文章は中をスクロールできます"></div>
      <div class="ft-rail ft-compare">
        ${button("ft-current","調整中",'aria-pressed="true"')}${button("ft-before","調整前",'aria-pressed="false"')}${button("ft-other","別の書体",'aria-pressed="false"')}
      </div>
      <div id="ft-measure" class="ft-note"></div>
    </div>
    <div class="ft-desk">
      <div id="ft-alert" role="status" class="ft-note"></div>
      <div class="ft-grid">${ranges(["size","line","space","width"])}</div>
      <div class="ft-grid">
        ${option("font","和文書体",faces)}
        ${option("writing","文字の方向",{"horizontal-tb":"横書き","vertical-rl":"縦書き"})}
      </div>
      <div class="ft-rail ft-actions">${button("ft-to-color","配色を調整")}${button("ft-mark","今の組版を比較元に")}</div>
      <label class="ft-field">本文<textarea id="copyText" rows="4" maxlength="10000" autocomplete="off" spellcheck="false"></textarea></label>
      <div class="ft-note">入力はこの画面だけで使用します。本文は10,000文字まで。改行で段落を分けます。</div>
      <label class="ft-field">見出し<input id="ft-title" maxlength="200" autocomplete="off" spellcheck="false"></label>
      <label class="ft-field">キャプション<input id="ft-caption" maxlength="300" autocomplete="off" spellcheck="false"></label>
      ${disclosures("ft-detail","見出し・本文・キャプション",`
        <div class="ft-grid">${ranges(["heading","headWeight","caption","capWeight","gap","weight"])}</div>
        ${option("align","文字揃え",{start:"行頭",center:"中央",end:"行末",justify:"両端"})}
        <span class="ft-note">見出しの行高は1.32、キャプションは1.55。禁則は strict、長い英数字は必要なところで折り返します。禁則処理はブラウザにより異なります。</span>`)}
      ${disclosures("ft-fonts","和欧混植と可変書体",`
        <div class="ft-grid">
          ${option("latin","欧文書体",Object.fromEntries(Object.entries(latin).map(([k,v])=>[k,v[0]])))}
          ${option("numeric","欧文数字",numbers)}
        </div>
        <div id="ft-stretch">${ranges(["wdth"])}</div>
        <div id="ft-font-status" class="ft-note" role="status"></div>
        <div id="ft-font-note" class="ft-note"></div>`)}
      ${disclosures("ft-layout","実測とガイド",`
        <label class="ft-check"><input type="checkbox" id="ft-grid">余白・行送り・ベースラインの目安</label>
        <div id="ft-reading" class="ft-note"></div>
        <div class="ft-note">青は本文範囲、朱線は行高と文字サイズによる推定位置です。実際の字面の基準線とは異なります。本文先頭行の字数は空白・約物を含みます。読みやすさの点数ではありません。</div>`)}
      ${exportPanel("type")}
      <div class="ft-rail">${button("ft-reset","組版を初期化")}<a href="/study/#tool-japanese-typography">最終便の行間を比べる ↗</a></div>
    </div>`;
  }
  const presetDefaults = {
    phone:{}, book:{size:18,line:2,gap:1.3,space:0.07,heading:28,width:35},
    spread:{size:15,line:1.75,gap:0.7,space:0.02,heading:38,width:48,align:"justify",latin:"fraunces"},
    web:{font:"sans-serif",size:16,line:1.8,width:40,heading:29,latin:"inter"},
    poster:{font:"sans-serif",size:17,line:1.55,width:34,heading:58,headWeight:860,weight:520,space:0.08,wdth:75},
    label:{font:"sans-serif",size:14,line:1.5,width:24,heading:18,gap:0.6,latin:"inter"},
    sign:{font:"sans-serif",size:22,line:1.3,width:32,heading:40,weight:600,caption:16,space:0.01,wdth:86},
    poem:{font:"serif",size:18,line:2.25,width:21,heading:36,writing:"vertical-rl",space:0.16,gap:1.5}
  };
  function setPreviewVars(el,c) {
    for (const [n,v] of Object.entries(colorVars(c))) el.style.setProperty("--fp-"+n,v);
  }
  const ratioString = n => n.toFixed(2) + " : 1";
  const thresholdText = r => [3,4.5,7].some(n => r<n && Number(r.toFixed(2))===n) ? "（丸め前は基準未満）" : "";
  const labels = {
    ticket:"", poster:"時刻と題字は背景色を不透明な文字色に載せた反転見本です。", article:"本文と背景を判定。リンクは差し色です。",
    ui:"入力とボタンは端末内の見本です。実際の検索や送信はありません。",
    dash:"人数は架空の値。棒と数字の差を比べられます。",
    bauhaus:"07Dの船の幾何形状を5色で再構成。元作品の全設定は変えません。",
    pulse:"07Eのキーを配色確認用に簡略化。ばねの実験と原作は変更しません。",
    gray:"中央はどちらも #808080。背景の影響を確かめる実験で、比率は選んだ文字と背景の値です。"
  };
  function setRange(root,id,value,unit) {
    const el = root.querySelector("#"+id);
    el.value = value;
    const shown = num(+el.value,4) + (unit ?? el.dataset.suffix);
    root.querySelector("#"+id+"Val").textContent = shown;
    el.setAttribute("aria-valuetext",shown);
  }

  // Text line fragments, not a width ÷ font-size prediction. Count bidi
  // fragments on the same line once, with column offset for a two-page spread.
  function measure(article,vertical) {
    const first = article.querySelector("p");
    const range = document.createRange();
    const style = getComputedStyle(first);
    const area = article.getBoundingClientRect();
    const columns = getComputedStyle(article).columnCount === "2";
    const key = box => vertical ? Math.round(box.right) :
      Math.round(box.top)+":"+(columns && box.x > area.left+area.width/2 ? 1 : 0);
    let lines = 0;
    for (const p of article.querySelectorAll("p")) {
      range.selectNodeContents(p);
      const ids = new Set();
      for (const rect of range.getClientRects()) ids.add(key(rect));
      lines += Math.max(ids.size,1);
    }
    let count = 0;
    const text = first.firstChild;
    if (text?.length) {
      const offsets = [0];
      // A screen line is shorter than 512 graphemes even at minimum size in
      // these presets; bound synchronous work for pathological long input.
      const source = text.data.slice(0,2048);
      const seq = typeof Intl.Segmenter === "function" ?
        new Intl.Segmenter("ja",{granularity:"grapheme"}).segment(source) : source;
      for (const part of seq) {
        offsets.push(offsets.at(-1)+(part.segment || part).length);
        if (offsets.length > 512) break;
      }
      const fragment = i => {
        range.setStart(text,offsets[i]);
        range.setEnd(text,offsets[i+1]);
        return range.getClientRects()[0];
      };
      const start = fragment(0);
      if (start) {
        let lo=0,hi=offsets.length-1;
        while (hi-lo>1) {
          const mid = (lo+hi)>>1;
          const here = fragment(mid);
          if (here && key(here)===key(start)) lo=mid;
          else hi=mid;
        }
        count=lo+1;
      }
    }
    const firstBox = first.getClientRects()[0] || first.getBoundingClientRect();
    return {lines,count,width:num(firstBox.width,1),height:num(firstBox.height,1),
      leading:num(parseFloat(style.lineHeight),2),
      spacing:style.letterSpacing==="normal" ? 0 : num(parseFloat(style.letterSpacing),3)};
  }

  let settings = copy(initial), current = null, transfer = "";
  function activeView() {
    const view = current?.deref();
    if (view?.root.isConnected) return view;
    current = null;
    return null;
  }
  function getSettings() { return copy(settings); }
  function applySettings(data) {
    const next = cleanSettings(data);
    settings = next;
    activeView()?.restore();
    return getSettings();
  }
  function notify() {
    if (typeof document !== "undefined") document.dispatchEvent(new CustomEvent("fragmenta:tools-change"));
    activeView()?.options.onChange?.(getSettings());
  }
  function assign(c,i,value) {
    if (c.locked[i]) return false;
    c.palette[i] = value.toLowerCase();
    if (i<3) c[roles[i]]=c.palette[i];
    return true;
  }
  function importPalette(colors) {
    if (!Array.isArray(colors) || colors.length < 1 || colors.length > 5 ||
        !Array.from(colors).every(isHex)) throw new TypeError("色は6桁のHEXを1〜5個選んでください。");
    const c = settings.color;
    let n=0;
    const view=activeView();
    view?.remember?.();
    for (let i=0; i<5 && n<colors.length; i++) {
      if (assign(c,i,colors[n])) n++;
    }
    transfer = n ? `画像の${n}色を適用しました。固定中の色はそのままです。` : "全色が固定中です。適用する色の固定を解除してください。";
    if (view) {
      view.restore();
      view.status(transfer);
      transfer="";
    }
    if (n) notify();
    return n;
  }
  const showSample = (el, id) => {
    el.classList.remove("ft-mask");
    el.dataset.sample = id;
    el.innerHTML = proofs[id];
    const demo = el.querySelector("[data-demo]");
    if (demo) {
      let n=0;
      demo.onclick = () => {
        if (id==="pulse") el.querySelector("output").textContent=String(++n).padStart(3,"0");
        if (id==="ui") el.querySelector("[role=status]").textContent =
          el.querySelector("input").value.trim() ? "例：19:40　B 乗り場" : "行き先を入力してください。";
        if (id==="gray") {
          const covered = el.classList.toggle("ft-mask");
          demo.setAttribute("aria-pressed",String(covered));
          demo.textContent = covered ? "周囲を戻す" : "周囲を隠す";
        }
      };
    }
  };
  function colorEditor(view) {
    const {root,$,status,render,refreshExport} = view;
    const swatches = [...root.querySelectorAll("[data-slot]")];
    let index = 0, invalid = false, requested = null, prior = null, extracted = [], reading=0;
    const c = () => settings.color;
    const active = () => c().palette[index];
    const mode = () => $("ft-space").value;
    const snap = () => JSON.stringify([c().palette,c().opacity]);
    const previous = () => {
      const value = snap();
      if (view.stack.at(-1)!==value) {
        view.stack.push(value);
        if (view.stack.length>12) view.stack.shift();
      }
    };
    view.remember = previous;
    const historyList = () => {
      const colors = [...new Set(view.stack.slice().reverse().flatMap(s => JSON.parse(s)[0]))].slice(0,10);
      $("ft-history").replaceChildren(...colors.map(s=>chip(s,s.toUpperCase())));
      $("ft-undo").disabled = !view.stack.length;
      $("ft-empty").disabled = !view.stack.length;
    };
    function chip(color,label) {
      const el = document.createElement("button");
      el.type="button";
      el.setAttribute("aria-label",roleNames[index]+"に "+label+" を使う");
      el.style.setProperty("--ft-chip",color);
      el.textContent=label;
      el.disabled=c().locked[index];
      el.onclick=()=>{
        if (!c().locked[index]) { previous(); assign(c(),index,color); accept(); status(roleNames[index]+"に "+color.toUpperCase()+" を使いました。"); }
      };
      return el;
    }
    function updateColors() {
      $("ft-colors").replaceChildren(...extracted.map(({hex,ratio})=>chip(hex,`${hex.toUpperCase()}　${num(ratio*100,1)}%`)));
      $("ft-apply-image").disabled = !extracted.length || c().locked.every(Boolean);
    }
    function updateScores() {
      const {ink,paper,opacity,accent} = c();
      const r = contrast(ink,paper,opacity);
      const score = grades(r);
      $("ratio").textContent = invalid ? "判定なし" : ratioString(r);
      $("ft-grade").textContent = invalid ? "入力値を確認" : `通常文字 ${r>=7?"AAA":r>=4.5?"AA":"AA 未満"}${thresholdText(r)}`;
      $("ft-over").textContent = invalid ? "入力した色は合成できません。" : `文字を不透明な背景にsRGBで合成。合成後は約 ${hex(composite(ink,paper,opacity)).toUpperCase()}。塗りの図形は不透明のままです。`;
      $("ft-results").innerHTML = invalid ? "色を直すと再判定します。" :
        limits.map(([label,min],i) => `<div class="ft-score"><span>${label}</span><span>${min} 以上</span><b>${score[i]?"合格":"未達"}</b></div>`).join("")+
        `<div class="ft-note">文字対背景の比 ${r.toFixed(6)} : 1。別の組：差し色対背景 ${ratioString(contrast(accent,paper))}、不透明な文字色対背景 ${ratioString(contrast(ink,paper))}。</div>`;
      const target = +$("ft-goal").value;
      const fix = $("ft-fix");
      fix.replaceChildren();
      if (invalid) return;
      if (r>=target) {fix.textContent="現在の文字と背景は目標比を満たします。"; return;}
      const fixes = corrections(c(),target);
      if (!fixes.length) {
        fix.textContent = "この条件では片方の色だけで目標比に届きません。固定や不透明度を見直してください。";
      }
      for (const f of fixes) {
        const pos=roles.indexOf(f.role);
        const b=document.createElement("button");
        b.type="button"; b.className="ft-candidate";
        b.style.setProperty("--from",c()[f.role]); b.style.setProperty("--to",f.hex);
        b.textContent=`${roleNames[pos]} ${c()[f.role].toUpperCase()} → ${f.hex.toUpperCase()} へ変更\n${ratioString(r)} → ${ratioString(f.ratio)} （ΔL ${f.delta>0?"+":""}${num(f.delta*100,1)}pt）`;
        b.onclick=()=>{previous(); index=pos; assign(c(),pos,f.hex); accept(); status("改善候補を適用しました。"); $("ft-goal").focus({preventScroll:true});};
        fix.append(b);
      }
    }
    function draw(keepInput=false) {
      const state = c();
      $("ft-sample").value=state.sample;
      const el=$("sample");
      setPreviewVars(el,state);
      if (el.dataset.sample!==state.sample) showSample(el,state.sample);
      $("ft-scene-note").textContent=labels[state.sample];
      const fixed=state.locked[index];
      ["fg","bg","ft-accent"].forEach((id,i)=>{
        $(id).value=state.palette[i]; $(id).disabled=state.locked[i];
      });
      $("swap").disabled=state.locked[0]||state.locked[1];
      $("ft-opacity").disabled=state.locked[0];
      $("ft-edit-name").textContent=roleNames[index]+"を調整";
      $("ft-lock").setAttribute("aria-pressed",String(fixed));
      $("ft-lock").textContent=fixed?"固定を解除":"固定する";
      for (const [i,b] of swatches.entries()) {
        const word = state.locked[i] ? "固定" : "";
        b.setAttribute("aria-pressed",String(i===index));
        b.setAttribute("aria-label",roleNames[i]+" "+state.palette[i]+" "+word);
        b.firstElementChild.style.backgroundColor=state.palette[i];
        b.lastElementChild.textContent=word;
      }
      const v=$("ft-value"); v.disabled=fixed;
      if (!keepInput) v.value=formats[mode()](active());
      v.setAttribute("aria-invalid",String(invalid));
      $("ft-revert").hidden=!invalid;
      $("ft-hint").textContent=`入力例　${hint[mode()]}　／　${active().toUpperCase()}`;
      $("ft-error").textContent=invalid?`${mode()}の形式または範囲を確認してください。例：${hint[mode()]}。作例は最後の有効色です。`:"";
      const [L,C,H] = requested?.requested || lch(active());
      for (const [id,value] of [["ft-L",100*L],["ft-C",C],["ft-H",H]]) {
        $(id).disabled=fixed; setRange(root,id,value);
      }
      $("ft-mapping").textContent=requested?.reduced ?
        `sRGBの範囲外です。明度と色相を保ちながら彩度を ${num(C,4)} → ${num(lch(active())[1],4)} に抑えました。変換後 ${formats.OKLCH(active())}。` :
        "OKLCH　"+formats.OKLCH(active())+(C<1e-6 ? "　無彩色の色相は仮に0°とします。" : "");
      setRange(root,"ft-opacity",state.opacity);
      $("ft-apply-type").disabled=$("ft-apply-ui").disabled=invalid;
      updateScores(); refreshExport(invalid);
      historyList(); updateColors();
    }
    function accept(next=null,keepInput=false) {
      requested=next; invalid=false;
      draw(keepInput); notify();
    }
    function select(i) { index=i; requested=null; invalid=false; prior=null; draw(); }
    function begin() { if(prior===null) { previous(); prior=snap(); } }
    function finish() {prior=null;}
    view.restore = () => select(index);
    $("ft-send").onclick=()=>{
      const color = copy(c());
      document.dispatchEvent(new CustomEvent("fragmenta:palette-apply",{detail:color}));
      view.options.onApplyPalette?.(color);
    };
    $("ft-import").onclick=()=>{
      $("ft-from-image").open=true;
      $("ft-image").focus();
      $("ft-image").scrollIntoView({block:"center"});
    };
    $("ft-goal").value="4.5";
    $("ft-goal").onchange=updateScores;
    $("ft-sample").onchange=e=>{c().sample=e.target.value; draw(true); notify();};
    $("ft-apply-type").onclick=()=>render("type","現在の文字色・背景・差し色を組版に反映しました。");
    $("ft-apply-ui").onclick=()=>{
      c().sample="pulse"; draw(); notify(); status("07Eの押しボタン見本に適用しました。押して見え方を確認できます。");
      $("ft-sample").focus({preventScroll:true});
    };
    swatches.forEach((b,i)=>b.onclick=()=>select(i));
    $("ft-lock").onclick=()=>{c().locked[index]=!c().locked[index];select(index);notify();};
    $("ft-space").onchange=()=>select(index);
    $("ft-revert").onclick=()=>{select(index); $("ft-value").focus();};
    $("ft-value").oninput=e=>{
      if (e.isComposing) return;
      const result=readColor(mode(),e.target.value);
      if (!result) { invalid=true; draw(true); return; }
      if (result.hex!==active()) { begin(); assign(c(),index,result.hex); }
      accept(result,true);
    };
    $("ft-value").onblur=finish;
    $("ft-value").onkeydown=e=>{
      if (e.isComposing) return;
      if (e.key==="Escape") select(index);
      if (e.key==="Enter" && !invalid) { draw(); finish(); }
    };
    ["fg","bg","ft-accent"].forEach((id,i)=>{
      $(id).oninput=e=>{begin(); index=i; assign(c(),index,e.target.value); accept();};
      $(id).onchange=$(id).onblur=finish;
    });
    $("swap").onclick=()=>{previous(); const {ink,paper}=c(); assign(c(),0,paper);assign(c(),1,ink);accept();};
    ["ft-L","ft-C","ft-H","ft-opacity"].forEach((id,i)=>{
      $(id).oninput=e=>{
        begin();
        if (i===3) {c().opacity=+e.target.value; accept(requested); return;}
        const v=(requested?.requested || lch(active())).slice();
        v[i]=+e.target.value/(i===0?100:1);
        const result=mapped(v); assign(c(),index,result.hex); accept(result);
      };
      $(id).onchange=$(id).onblur=finish;
    });
    $("ft-undo").onclick=()=>{
      if (!view.stack.length) return;
      const [palette,opacity]=JSON.parse(view.stack.pop());
      palette.forEach((s,i)=>assign(c(),i,s));
      if (!c().locked[0]) c().opacity=opacity;
      accept();status("直前の配色に戻しました。固定中の色は変更していません。");
    };
    $("ft-empty").onclick=()=>{view.stack=[]; historyList();status("この画面の色履歴を消去しました。");};
    [[180,0,180,0],[30,-30,60,-60],[120,240,120,240]].forEach((offsets,n)=>{
      $("ft-rule-"+n).onclick=()=>{
        previous();
        const [L,C,H]=lch(active());
        let k=0;
        for(let i=0; i<5; i++) {
          if(i===index || c().locked[i]) continue;
          const result=mapped([k===0?L:[0.87,0.44,0.73][k-1],Math.max(0.08,C),H+offsets[k++]]);
          assign(c(),i,result.hex);
        }
        accept();
        status(k?"選択色と固定色を残し、色相・明度を展開しました。":"選択色以外が固定されています。");
      };
    });
    $("ft-image").onchange=async(e)=>{
      const input=e.target, file=input.files[0];
      if(!file) return;
      input.value="";
      const run=++reading;
      extracted=[]; updateColors();
      $("ft-extract").textContent="端末内で色を調べています。";
      try {
        if (typeof host.FragmentaImage?.extract!=="function") throw Error("画像比較から代表色を選んでください。");
        const values=await host.FragmentaImage.extract(file);
        if(run!==reading || !input.isConnected) return;
        extracted=values.filter(x=>isHex(x.hex) && Number.isFinite(x.ratio) && x.ratio>=0 && x.ratio<=1)
          .slice(0,5).map(x=>({hex:x.hex,ratio:x.ratio}));
        if(!extracted.length) throw Error("分析できる不透明な色がありません。");
        $("ft-extract").textContent="代表色と占有率の目安。色を選ぶと調整中の1色だけを置き換えます。";
        updateColors();
      } catch (err) {
        if(run!==reading || !input.isConnected) return;
        $("ft-extract").textContent=err?.message || "この画像は処理できません。別の画像を選んでください。";
      }
    };
    $("ft-apply-image").onclick=()=>importPalette(extracted.map(x=>x.hex));
    $("ft-reset").onclick=()=>{reading++;extracted=[];$("ft-extract").textContent="";previous();settings.color=copy(initial.color); select(0);notify();status("配色を初期化しました。");};
    draw();
  }

  function typeEditor(view) {
    const {root,$,status,render,refreshExport} = view;
    const t = () => settings.type, c = () => settings.color;
    const galley = $("galley");
    const sheet = document.createElement("style");
    root.append(sheet);
    let mode = "current", stamp="", frame=0, lastFace=null;
    function chosen() {
      if(mode==="before") return view.old;
      if(mode==="other") return {...t(),font:t().font==="serif"?"sans-serif":"serif"};
      return t();
    }
    function calculate() {
      if(!galley.isConnected || document.hidden) return;
      const v = chosen(), vertical=v.writing==="vertical-rl";
      const output=measure(galley.querySelector(".fp-article"),vertical);
      const {count,lines,width,height,leading,spacing} = output;
      const label = mode==="before" ? "比較元" : mode==="other" ? "別書体" : "調整中";
      const overflow = vertical ? galley.scrollWidth > galley.clientWidth+1 :
        galley.scrollHeight > galley.clientHeight+1;
      $("ft-measure").textContent=`${label}・${faces[v.font]}　実測：先頭 ${count}字 ／ 本文 ${lines}行 ／ ${vertical?"高さ "+height:"幅 "+width}px` + (overflow ? vertical ? "　← 続き" : "　↓ 続き" : "");
      $("ft-reading").textContent=`実測：先頭の本文幅 ${width}px。行幅上限が枠を超える場合は枠に合わせます。CSSの計算値：行高 ${leading}px、字間 ${spacing}px。設定比：見出しは本文の ${num(v.heading/v.size)}倍。空段落も1行と数えます。${vertical ? "縦書きは1列を1行と数えます。" : ""}${v.preset==="spread" && vertical ? "縦書きでは2段組みを外しています。" : ""}`;
    }
    function schedule() {
      if(!frame && !document.hidden) frame=requestAnimationFrame(()=>{frame=0; calculate();});
    }
    const cancel = new AbortController();
    const resize = typeof ResizeObserver==="function" ? new ResizeObserver(schedule) : null;
    resize?.observe(galley);
    document.addEventListener("visibilitychange",schedule,{signal:cancel.signal});
    view.stop = ()=>{
      cancel.abort(); resize?.disconnect();
      if(frame) cancelAnimationFrame(frame);
    };
    function face(v) {
      const [label,alias] = latin[v.latin];
      const line=$("ft-font-status");
      $("ft-font-note").textContent=fontNote(v);
      const spec=`${v.weight} ${v.size}px ${alias}`;
      if (lastFace===spec) return;
      lastFace=spec;
      if (!alias || !document.fonts?.load) {
        line.textContent="端末の書体を使用。実際の和文フォントは機種によります。";
        return;
      }
      line.textContent=label+" を確認中。";
      document.fonts.load(spec,"Gate B 19:40").then(list=>{
        if (!line.isConnected || lastFace!==spec) return;
        const axes = v.latin==="archivo" ? "wght 100–900、wdth 63–125%" : v.latin==="mono" ? "固定ウェイト 400" : "wght 100–900";
        line.textContent=list.length ? `${label} 読み込み済み。${axes}。数字の対応は書体ごとに異なります。` : `${label} が使えず、後続書体で表示します。`;
        schedule();
      }).catch(()=>{if(line.isConnected && spec===lastFace) {line.textContent=label+" を読み込めず、後続書体で表示します。";schedule();}});
    }
    function draw() {
      const v=chosen();
      for(const id of ["font","latin","align","writing","numeric"]) $(id).value=t()[id];
      for(const id of Object.keys(controls)) setRange(root,id,t()[id]);
      for(const id of ["before","current","other"]) $("ft-"+id).setAttribute("aria-pressed",String(id===mode));
      $("ft-preset").value=t().preset;
      $("ft-stretch").hidden=t().latin!=="archivo";
      const vertical=v.writing==="vertical-rl";
      const resetScroll = galley.dataset.vertical!==String(vertical);
      galley.dataset.vertical=String(vertical);
      setPreviewVars(galley,c());
      sheet.textContent=typeCSS(v,c(),".ft #galley .fp-article");
      const html=layoutHTML(view.text);
      if (stamp!==html) {galley.innerHTML=html; stamp=html;}
      if (resetScroll) {galley.scrollLeft=0;galley.scrollTop=0;}
      face(v); schedule(); refreshExport();
    }
    const change = () => {mode="current"; draw(); notify();};
    view.restore=()=>{mode="current";draw();};
    const textFields={"ft-title":"title",copyText:"body","ft-caption":"caption"};
    for(const [id,field] of Object.entries(textFields)) {
      const el=$(id); el.value=view.text[field];
      el.oninput=()=>{
        view.text[field]=el.value;
        // Editing the text never mutates plans or records it in history.
        $("ft-text-optin").checked=false;
        draw();
      };
    }
    $("ft-preset").onchange=e=>{
      const name=e.target.value;
      settings.type={...initial.type,...presetDefaults[name],preset:name};
      change();
      status("用途に合わせて組版値を切り替えました。文章と色はそのままです。");
    };
    for (const id of Object.keys(controls)) $(id).oninput=e=>{t()[id]=Number(e.target.value);change();};
    for(const id of ["font","latin","align","writing","numeric"]) $(id).onchange=e=>{t()[id]=e.target.value;change();};
    for(const id of ["before","current","other"]) $("ft-"+id).onclick=()=>{
      mode=id; draw();
      status(id==="current"?"調整中の組版です。":"同じ文章・配色で比較しています。出力は「調整中」の設定です。");
    };
    $("ft-grid").onchange=e=>galley.classList.toggle("ft-grid-on",e.target.checked);
    $("ft-mark").onclick=()=>{view.old=copy(t());mode="current";draw();status("今の組版を「調整前」に記録しました。文章は共通です。");};
    $("ft-to-color").onclick=()=>render("color","配色を調整してから「組版で試す」で戻れます。文章はこの画面だけに残ります。");
    $("ft-reset").onclick=()=>{settings.type=copy(initial.type);change();status("組版だけを初期化しました。文章と配色はそのままです。");};
    draw();
  }

  function mount(root,options={}) {
    if (!root || root.nodeType!==1) throw TypeError("表示先が必要です。");
    if(options.settings!==undefined) settings=cleanSettings(options.settings);
    activeView()?.destroy();
    const $ = id => root.querySelector("#"+id);
    const initialTab = options.tab==="type"?"type":"color";
    // A sticky proof is helpful only while the control being edited stays visible.
    // Safari/Chromium can move focus behind a sticky sibling when tabbing backwards.
    const proofResize = typeof ResizeObserver==="function" ? new ResizeObserver(entries=>{
      for (const {target} of entries) {
        if(!target.isConnected) continue;
        const height = target.offsetHeight;
        root.style.setProperty("--ft-head",height+"px");
        root.classList.toggle("ft-unpin",height>innerHeight*0.72);
      }
    }) : null;
    // Never move a target between touchstart and the synthesized click.
    const focusEvents = new AbortController();
    let pointerFocus = false;
    root.addEventListener("pointerdown",()=>{pointerFocus=true;},
      {capture:true,passive:true,signal:focusEvents.signal});
    document.addEventListener("keydown",()=>{pointerFocus=false;},
      {capture:true,signal:focusEvents.signal});
    function uncover(e) {
      if(pointerFocus || !e.target.closest(".ft-desk")) return;
      const proof=root.querySelector(".ft-stage");
      if (!proof || getComputedStyle(proof).position!=="sticky") return;
      const b=e.target.getBoundingClientRect(), p=proof.getBoundingClientRect();
      if (b.left<p.right && b.right>p.left && b.top<p.bottom+8) {
        window.scrollBy({top:Math.floor(b.top-p.height-12),behavior:"instant"});
      }
    }
    root.addEventListener("focusin",uncover);
    const heading=root.parentNode?.querySelector(":scope > h1");
    const originalHeading=heading?.textContent;
    const view={root,options,$,stack:[],text:copy(sampleText),old:copy(settings.type),
      render,refreshExport,status,stop:null,restore:null,remember:null,
      destroy(){
        view.stop?.(); watcher?.disconnect(); proofResize?.disconnect();
        focusEvents.abort(); root.removeEventListener("focusin",uncover);
        if(heading) heading.textContent=originalHeading;
        view.stack=[]; view.text=copy(sampleText);
        if(current?.deref()===view) current=null;
      }
    };
    const watcher=typeof MutationObserver==="function" ? new MutationObserver(()=>{
      if(!root.isConnected) view.destroy();
    }):null;
    watcher?.observe(document.body,{childList:true,subtree:true});
    current=typeof WeakRef==="function"?new WeakRef(view):{deref:()=>view};
    root.oninput=null; // Detach the legacy single-panel handler when upgrading in place.
    root.classList.add("ft");
    let tab=initialTab, invalid=false;
    function status(text) { $("ft-alert").textContent=text; }
    function refreshExport(error=false) {
      invalid=error;
      const out=$(tab==="type"?"typeCSS":"css");
      const format=$("ft-output-format").value;
      $("ft-result").textContent="";
      if (tab==="type") {
        const allow=format==="html" || format==="json";
        const opted=$("ft-text-optin").checked && allow;
        $("ft-share-option").hidden=!allow;
        $("ft-share-note").textContent=opted?"この出力には入力した文章が含まれます。":
          format==="html"?"入力した文章を除き、見本文を使用します。":"入力した文章を含めません。";
        out.value=typeExport(settings.type,settings.color,format,opted?view.text:null);
      } else out.value=error?"不正な色は出力できません。":colorExport(settings.color,format);
      for(const id of ["ft-copy","ft-select","ft-download"]) $(id).disabled=error;
    }
    function bindExport() {
      const out=$(tab==="type"?"typeCSS":"css");
      const msg=$("ft-result");
      $("ft-output-format").onchange=()=>{
        if ($("ft-text-optin")) $("ft-text-optin").checked=false;
        refreshExport(invalid);
      };
      if($("ft-text-optin")) $("ft-text-optin").onchange=()=>refreshExport();
      const select=()=>{out.focus();out.select();out.setSelectionRange(0,out.value.length);};
      $("ft-select").onclick=select;
      $("ft-copy").onclick=async()=>{
        const text=out.value;
        try {
          await navigator.clipboard.writeText(text);
          if (out.isConnected && out.value===text) msg.textContent="コピーしました。";
        } catch {
          if (out.isConnected && out.value===text) {select();msg.textContent="コピーできなかったため全文を選択しました。長押し、または Ctrl / ⌘ + C でコピーできます。";}
        }
      };
      $("ft-download").onclick=()=>{
        const format=$("ft-output-format").value;
        const ext=({css:"css",vars:"css",html:"html",json:"json"})[format]||"txt";
        const mime=({css:"text/css",html:"text/html",json:"application/json"})[ext]||"text/plain";
        let url;
        try {
          const a=document.createElement("a");
          url=URL.createObjectURL(new Blob([out.value],{type:mime+";charset=utf-8"}));
          a.download=`Fragmenta-${tab}-${format}.${ext}`; a.href=url; a.click();
          msg.textContent="ファイルを用意しました。保存されない場合は全文をコピーしてください。";
        } catch {select();msg.textContent="この環境ではファイルを作れません。選択した内容をコピーしてください。";}
        finally {if(url) setTimeout(()=>URL.revokeObjectURL(url),1500);}
      };
    }
    function render(next,message) {
      view.stop?.();view.stop=null;view.remember=null;invalid=false;
      tab=next;
      root.dataset.page=tab;
      if(heading) heading.textContent=initialTab===tab ? originalHeading :
        initialTab==="color" ? "配色を組版で試す" : "組版の配色を調整";
      root.innerHTML=`<div class="ft-work">${tab==="type"?typePanel():colorPanel()}</div>`;
      proofResize?.disconnect();
      proofResize?.observe(root.querySelector(".ft-stage"));
      bindExport();
      if(tab==="type") typeEditor(view);
      else colorEditor(view);
      status(message || "");
      if (message && !transfer) {
        $(tab==="type"?"ft-preset":"ft-sample").focus({preventScroll:true});
        root.scrollIntoView({block:"start"});
      }
    }
    render(initialTab,transfer); transfer="";
    return {destroy:view.destroy,applySettings,getSettings};
  }
  host.FragmentaTools = Object.freeze({mount,cleanSettings,applySettings,getSettings,importPalette,
    colorMath:Object.freeze({contrast,grades,composite,lch,mapped,hsl,readColor,formats,corrections}),
    typeExport,colorExport});
})(typeof window==="undefined" ? globalThis : window);
