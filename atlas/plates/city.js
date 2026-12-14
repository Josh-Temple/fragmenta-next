// Last crossing. Perspective is measured in multiples of the near plane.
window.city = function (c, x, y, z, guide, fast) {
  c.save();
  let seed = 9813;
  const roll = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const ink = "#0b1820",
    soot = "#142831",
    red = "#ef331d",
    sun = "#ffefbe";
  const vx = 420 + 4 * x,
    h = 476,
    lens = 0.52 + z * 0.012;
  function path(color, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function rect(color, ...a) {
    c.fillStyle = color;
    c.fillRect(...a);
  }
  function line(color, width, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function wash(a, b, ...colors) {
    const g = c.createLinearGradient(0, a, 0, b);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  rect(wash(0, h, "#ee984d", "#ffd58c", sun), 0, 0, 1200, 800);
  for (let i = 0; i < 52; i++) {
    const a = roll() * 1400 - 100,
      b = h - 30 - roll() ** 2 * 480,
      w = 20 + roll() * 95;
    const color = i < 25 ? "#f6c887" : "#ecad69";
    rect(color, a, b, w, h - b);
    rect(color, a + 5, b - 9, w * 0.52, 12);
    rect(color, a + 8, b - roll() * 54, 1, 55);
  }
  rect(wash(140, h, "#ffe89b00", sun), 0, 140, 1200, h - 140);
  rect(wash(h, 785, sun, "#dfa35e", "#744638"), 0, h, 1200, 340);
  // A dolly keeps the foreground paving at the same scale when focal length changes.
  const scale = (d) => lens / (lens + d);
  const point = (u, v, s) => [vx + u * s, h + v * s];
  const floor = (color, u, w, d, e, v = 310) =>
    path(
      color,
      ...point(u, v, d),
      ...point(u + w, v, d),
      ...point(u + w, v, e),
      ...point(u, v, e),
    );
  for (const side of [-1, 1]) {
    floor(ink, side * 405, side * 600, 0, 1.2);
    floor(ink, side * 355, side * 15, 0, 1.2);
    floor("#743522", side * 170, side * 4, 0, 1.2);
    floor(sun, side * 192, side * 7, 0, 1.2);
    for (let i = 0; i < 18; i++)
      floor(
        ink,
        side * 355,
        side * 51,
        scale(i * 0.32),
        scale(i * 0.32 + 0.041),
      );
  }
  for (let i = 0; i < 23; i++) {
    let s = scale(i * 0.2);
    floor("#482b25aa", -355, 710, s, s + 0.005 * s * s);
  }
  const stone = [
    "#0b1820",
    "#142630",
    "#304449",
    "#68534a",
    "#a46a43",
    "#cb854b",
    "#e9ac69",
  ];
  const face = [
    "#20343a",
    "#344749",
    "#705546",
    "#a46644",
    "#d48b4e",
    "#e49c53",
    "#f2c075",
  ];
  for (let i = 6; i >= 0; i--) {
    for (const side of [-1, 1]) {
      const d =
        [-0.32, 0.12, 0.62, 1.48, 2.45, 4.2, 7.5][i] + (side > 0 ? 0.17 : 0);
      const a = scale(d),
        b = scale(d + [0.4, 0.48, 0.72, 0.91, 1.52, 2.9, 5][i]);
      const u = (578 + roll() * 230) * side,
        top = -(700 + roll() * 2000);
      const P = (v, s, t = 0) => point(u + t * side, v, s);
      const wall = (color, v, w, l, r, t = 0) =>
        path(color, ...P(v, l, t), ...P(v, r, t), ...P(w, r, t), ...P(w, l, t));
      path(
        stone[i],
        ...P(top, a),
        ...P(top, a, 1700),
        ...P(310, a, 1700),
        ...P(310, a),
      );
      wall(face[i], top, 310, a, b);
      for (let k = 0; k < 10; k += fast ? 2 : 1) {
        const s = scale(d + k * 0.04);
        wall(stone[i], top, 310, s, scale(d + k * 0.04 + 0.014));
      }
      for (let v = top + 12; v < 300; v += 54) {
        if (!fast || i < 3) wall(stone[i], v, v + 15, a, b);
        if (roll() < 0.29) wall(roll() < 0.82 ? sun : red, v, v + 4, a, b);
        for (let n = 0; n < 8; n++)
          if (roll() < 0.18 && (!fast || i < 2))
            rect(
              sun,
              ...P(v, a, side === 1 ? 40 + n * 21 : 52 + n * 21),
              a * 10,
              a * 5,
            );
      }
      for (const v of [-390, -81, 172]) {
        wall(stone[i], v, v + 37, a, b, -50);
        wall(red, v, v + 3, a, b, -50);
        path(
          ink,
          ...P(v, a, -50),
          ...P(v + 37, a, -50),
          ...P(v + 37, a, 100),
          ...P(v, a, 100),
        );
      }
      wall(stone[i], 185, 310, a, b, -33);
      line(stone[i], 4 * a, ...P(top, a), ...P(310, a));
    }
    if (i === 3 || i === 1) {
      const s = scale(i === 3 ? 1.86 : 0.44),
        v = h - s * (i === 3 ? 390 : 485);
      rect(stone[i], 0, v, 1200, s * 65);
      rect(ink, 0, v + 53 * s, 1200, s * 12);
      line(stone[i], 2, 0, v - 21 * s, 1200, v - 21 * s);
      for (let j = 0; j < 1200; j += 42 * s) {
        rect(stone[i], j, v - 21 * s, s * 3, 23 * s);
        if (roll() < 0.48) rect(sun, j, v + 12 * s, s * 30, s * 8);
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(vx - 560 * s, v + 55 * s);
        c.quadraticCurveTo(
          vx + 65 * s,
          v + (255 + j * 31) * s,
          vx + 620 * s,
          v + 40 * s,
        );
        c.lineWidth = s * (j === 0 ? 6 : 2);
        c.strokeStyle = stone[i];
        c.stroke();
      }
    }
  }
  const foot = 655,
    cx = 575,
    height = 70 + y * 1.16;
  const shadow = cx + (cx - vx) * 1.6 - 130;
  path(
    ink,
    cx - height * 0.12,
    foot,
    cx + height * 0.1,
    foot,
    shadow + height * 0.49,
    800,
    shadow - height * 0.44,
    800,
  );
  c.save();
  c.translate(cx, foot);
  c.scale(height / 100, height / 100);
  path(
    ink,
    -13,
    -54,
    13,
    -54,
    8,
    -31,
    6,
    -4,
    10,
    0,
    0,
    0,
    -3,
    -35,
    -8,
    -14,
    -8,
    -5,
    -15,
    -6,
  );
  path(
    ink,
    -7,
    -82,
    -6,
    -95,
    -1,
    -100,
    6,
    -98,
    8,
    -91,
    5,
    -81,
    14,
    -77,
    20,
    -49,
    16,
    -39,
    13,
    -49,
    16,
    -27,
    -21,
    -33,
    -12,
    -57,
    -18,
    -43,
    -21,
    -48,
    -15,
    -75,
  );
  path(
    red,
    -10,
    -83,
    9,
    -81,
    15,
    -76,
    18,
    -53,
    14,
    -54,
    10,
    -66,
    12,
    -48,
    15,
    -32,
    -5,
    -27,
    -24,
    -36,
    -12,
    -57,
    -18,
    -50,
    -16,
    -72,
  );
  path("#991a19", 4, -78, 12, -76, 10, -50, 15, -32, 1, -30, -5, -36, 5, -61);
  path(red, -3, -79, -27, -73, -43, -78, -74, -73, -47, -84, -26, -79, -6, -85);
  c.restore();
  if (guide) {
    for (const t of [-405, 405, -355, 355])
      line("#00d5da", 2, vx, h, ...point(t, 310, 1.1));
    line("#00aeb5", 2, 0, h, 1200, h);
    c.beginPath();
    c.arc(vx, h, 11, 0, Math.PI * 2);
    c.strokeStyle = red;
    c.lineWidth = 4;
    c.stroke();
  }
  c.restore();
};
