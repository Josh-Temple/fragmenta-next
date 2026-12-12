// The same transforms run at build time and during an interaction.
// Only attributes on named parts may change. Artwork outside them is static.
const fade = (opacity) => ({ opacity });
const show = (on) => ({ display: on ? "inline" : "none" });
const move = (x, y = 0) => ({ transform: `translate(${x} ${y})` });
const rotate = (a, x, y) => ({ transform: `rotate(${a} ${x} ${y})` });
const scale = (s, x, y) => ({ transform: `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})` });

// Integrate a tapering spiral along the midrib. The angle is local to
// each pair of leaves so the veins continue to meet when it curls.
function grow(t, alt) {
  const parts = { foliage: show(!alt) };
  let x = 82 + 98 * t,
    y = 810,
    d = `M${x} 810`;
  for (let i = 0; i <= 114; i++) {
    const u = i / 114,
      angle = t * 0.959 * (-0.41 + 1.28 * u + 4.54 * u ** 5);
    x += 9.5 * Math.sin(angle);
    y -= 9.5 * Math.cos(angle);
    const pos = x.toFixed(2) + " " + y.toFixed(2);
    d += "L" + pos;
    if (!(i % 6) && i < 108)
      parts["leaf" + i / 6] = { transform: `translate(${pos}) rotate(${(angle * 180) / Math.PI})` };
  }
  return { ...parts, stalk: { d }, tip: move(x, y) };
}

function collage(t, alt) {
  const pieces = {
    scraps: show(!alt),
    pillar: move(-61 + 17 * t, 93 * t),
    mark: move(128 - 128 * t, 46 - 71 * t),
    wing: move(165 - 116 * t, 15 + 52 * t),
    typecase: move(21, 1 + 17 * t),
    fare: rotate(-7 * t, 686, 624),
  };
  [-6, 9, -5, -9, 8, -5, 9, -7, 7].forEach((a, i) => {
    pieces["letter" + i] = { transform: `translate(0 ${(i % 2 ? 28 : -18) * t}) rotate(${a * t} 46 0)` };
  });
  return pieces;
}

// The crest, dark horizon and sky are reflected in a rounded surface.
// Moving the horizon changes the light direction without reshaping type.
function metal(t, flat) {
  const stops = [
    0x5a1caa, 0xfceaff, 0xb3bdfb, 0x6948c4, 0x25164e, 0x6944a4, 0xffbaf1, 0xfffffe, 0xb7fafa, 0x442a9e,
    0x180e54, 0x291868, 0x786ee4, 0x9ad9fa, 0xffffff, 0xffffff, 0xc0b7ff, 0x9863ea, 0x716cea, 0xb1efff,
    0xfffcff, 0x8ac4fc, 0x6741aa,
  ];
  const channels = [[], [], []];
  for (let i = 0; i <= 64; i++) {
    const p = (i / 64) * 15 + 7 * t,
      base = Math.floor(p);
    channels.forEach((values, k) => {
      const component = (n) => (n >> (16 - k * 8)) & 255;
      const a = component(stops[base]),
        b = component(stops[base + 1] ?? stops[base]);
      values.push(flat ? [0.72, 0.67, 1][k] : ((a + (b - a) * (p - base)) / 255).toFixed(3));
    });
  }
  return Object.fromEntries(
    channels.map((values, i) => ["lut" + "RGB"[i], { tableValues: values.join(" ") }]),
  );
}

export function changes(id, value, alt, inspect = 0) {
  const t = value / 100;
  switch (id) {
    case "swiss":
      return {
        grid: show(alt),
        title: move(79 * t, 18 * t),
        sail: move(-160 * t, 12 * t),
        berth: move(46 * t, -28 * t),
        destination: move(-20 * t, 21 * t),
        label: move(68 * t),
        time: move(26 * t, 19 * t),
        badge: move(57 * t, -29 * t),
        rules: move(-34 * t),
      };
    case "art-deco":
      return {
        filaments: fade(Math.max(0, 2 * t - 1)),
        thin: fade(Math.min(1, 2 * t)),
        rays: fade(t),
        facets: fade(t),
        reflection: fade(t),
        brass: show(!alt),
        silver: show(alt),
      };
    case "claymorphism":
      return {
        rounded: show(!alt),
        sharp: show(alt),
        model: fade(t),
        block: fade(t),
        tag: fade(t),
        lip: move(0, t * 9),
        card: { rx: alt ? 10 : 57 },
      };
    case "pixel-art": {
      const [x, y, loupe, from] = [
        [324, 584, 0, "M334 402L368 584"],
        [556, 448, 0, "M442 329L556 488"],
        [228, 248, 518, "M557 227L316 288"],
      ][inspect];
      return {
        colors8: show(value === 1),
        colors16: show(value === 2),
        colors32: show(value === 3),
        lens: show(alt),
        offset: move(-x, -y),
        source: move(x, y),
        loupe: move(loupe),
        leader: { d: from },
      };
    }
    case "editorial": {
      const heading = scale(0.22 + 0.78 * t, 47, 243);
      return { image: show(!alt), folio: show(!alt), heading, over: heading, reverse: show(!alt) };
    }
    case "memphis": {
      const space = (n) => ({ width: n * (1.75 - t), height: n * (1.75 - t) });
      return {
        spots: space(28),
        bands: space(36),
        squiggle: space(79),
        prints: show(!alt),
        rim: show(!alt),
        post: show(!alt),
        wedge: show(!alt),
      };
    }
    case "cyberpunk":
      return {
        static: show(!alt),
        rain: show(!alt),
        banners: show(!alt),
        stray: show(!alt),
        neon: fade(t * 0.92),
        shine: fade(t * 0.7),
      };
    case "scandinavian":
      return {
        shore: {
          transform: `translate(500 400) scale(${0.78 + 0.38 * t} ${0.96 + 0.16 * t}) translate(-500 -400)`,
        },
        waves: move(0, -12 + 22 * t),
        dyes: show(!alt),
        undyed: show(alt),
      };
    case "constructivism":
      return { angle: rotate(-27 * t, 500, 445), red: move(alt ? 10 : 0, alt ? -9 : 0) };
    case "glass":
      return { frost: { stdDeviation: t * 37 }, veil: fade(alt ? 0.65 : 0) };
    case "wabi-sabi":
      return { rough: fade(t), fibre: show(!alt) };
    case "neo-brutalism":
      return {
        shadow: move(32 * t, 39 * t),
        outline: { stroke: "#141218", "stroke-width": alt ? 0 : 11 },
      };
    case "organic":
      return grow(t, alt);
    case "brutalism":
      return {
        weight: { style: `font-variation-settings:'wght' ${Math.round(100 + 800 * t)}` },
        lines: show(!alt),
      };
    case "retro-futurism":
      return {
        coral: move(alt ? 9 : 0, alt ? 6 : 0),
        flight: scale(t, 526, 170),
        wake: scale(t, 695, 539),
      };
    case "neumorphism": {
      const s = alt ? -1 : 1;
      return {
        relief: fade(t),
        sunlight: move(-20 * s, -20 * s),
        overcast: move(20 * s, 20 * s),
        tipLight: move(-6 * s, -6 * s),
        tipDark: move(6 * s, 6 * s),
      };
    }
    case "bauhaus":
      return {
        wheel: move(84 * t, -52 * t),
        stem: move(-45 * t, -65 * t),
        flag: move(145 * t, -48 * t),
        wedge: move(-50 * t, -31 * t),
        cabin: move(64 * t, -4 * t),
        keel: move(-29 * t, 44 * t),
        guide: show(alt),
      };
    case "vaporwave":
      return {
        redHead: { dx: 14 * t },
        blueHead: { dx: -5 * t },
        signal: show(!alt),
      };
    case "maximalism":
      return {
        arabesque: fade(Math.min(1, t * 3)),
        floret: fade(Math.max(0, Math.min(1, t * 3 - 1))),
        filigree: fade(Math.max(0, t * 3 - 2)),
        reserve: show(!alt),
      };
    case "minimalism":
      return {
        time: move(58 - 174 * t),
        letter: move(-71 + 197 * t),
        small: show(!alt),
        sea: show(!alt),
      };
    case "skeuomorphism":
      return { polish: fade(t), hinges: show(!alt) };
    case "flat": {
      const fill = (r, g, b) => ({ fill: `rgb(${r},${g},${b})` });
      return {
        available: fill(17, 47, 82),
        boarding: fill(17 + 220 * t, 47 + 37 * t, 82 - 29 * t),
        closed: fill(17 + 105 * t, 47 + 102 * t, 82 + 73 * t),
        symbols: show(!alt),
      };
    }
    case "postmodern":
      return collage(t, alt);
    case "y2k":
      return metal(t, alt);
    default:
      throw Error("Missing artwork controls for " + id);
  }
}
