import { crc32, deflateSync } from "node:zlib";
import { dice } from "../drawing.mjs";

// PNG with indexed color. Palette cycling changes color assignments without
// resampling any part of the drawing (including the hand-lettered sign).
export function indexed(width, height, pixels, colors) {
  const u32 = (n) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  };
  function chunk(type, body) {
    const data = Buffer.concat([Buffer.from(type), body]);
    return Buffer.concat([u32(body.length), data, u32(crc32(data))]);
  }
  const rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) rows.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", Buffer.concat([u32(width), u32(height), Buffer.from([8, 3, 0, 0, 0])])),
    chunk("PLTE", Buffer.from(colors.join(""), "hex")),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
export function paper() {
  const rnd = dice(105);
  return indexed(
    192,
    192,
    Uint8Array.from({ length: 192 * 192 }, () => Math.floor((rnd() + rnd()) * 16)),
    Array.from({ length: 32 }, (_, i) => (i * 8 + 4).toString(16).padStart(2, "0").repeat(3)),
  );
}

const glyphs = {
  1: "00100 01100 10100 00100 00100 00100 11111",
  9: "01110 10001 10001 01111 00001 00010 11100",
  4: "00010 00110 01010 10010 11111 00010 00010",
  0: "01110 10001 10011 10101 11001 10001 01110",
  ":": "00 11 11 00 11 11 00",
  B: "11110 10001 10001 11110 10001 10001 11110",
  L: "10000 10000 10000 10000 10000 10000 11111",
  A: "01110 10001 10001 11111 10001 10001 10001",
  S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100",
  F: "11111 10000 10000 11110 10000 10000 10000",
  E: "11111 10000 10000 11110 10000 10000 11111",
  R: "11110 10001 10001 11110 10100 10010 10001",
  Y: "10001 10001 01010 00100 00100 00100 00100",
  " ": "00",
};

// Foreground, indigo sky, sunset, gold, sea, cyan lights and ship paint.
const colors = [
  "100e28",
  "1c173b",
  "272451",
  "333472",
  "3d4194",
  "4c55b0",
  "6b62c8",
  "896eda",
  "ad76d1",
  "d983c1",
  "fb91ac",
  "ffa18f",
  "ffbd8b",
  "ffdb9c",
  "ffecb1",
  "fff9da",
  "502b65",
  "713972",
  "9a447f",
  "c25086",
  "ed6185",
  "ff775d",
  "ff9948",
  "ffce58",
  "151e49",
  "1f346b",
  "234e8c",
  "2f6ea5",
  "369bb6",
  "79d7d4",
  "c5f1ea",
  "f27462",
];
const ramps = [
  [
    0, 0, 0, 0, 4, 4, 4, 4, 10, 10, 10, 10, 10, 15, 15, 15, 0, 4, 4, 10, 10, 10, 10, 15, 0, 0, 4, 4, 4, 15,
    15, 10,
  ],
  [
    0, 0, 2, 2, 5, 5, 5, 5, 9, 9, 9, 11, 11, 15, 15, 15, 2, 2, 9, 9, 9, 11, 11, 15, 0, 2, 27, 27, 27, 29, 15,
    11,
  ],
  [
    0, 1, 2, 3, 5, 5, 6, 6, 8, 8, 10, 10, 12, 12, 14, 15, 2, 17, 17, 20, 20, 20, 22, 12, 1, 3, 26, 26, 29, 29,
    15, 20,
  ],
  colors.map((_, i) => i),
];

function pier() {
  const rand = dice(1740),
    pick = (n) => Math.floor(rand() * n);
  const layer = new Uint8Array(250 * 200);
  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < 250 && y >= 0 && y < 200) layer[x + y * 250] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x, y, X, Y, c) {
    const steps = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
    for (let k = 0; k <= steps; k++) put(x + ((X - x) * k) / steps, y + ((Y - y) * k) / steps, c);
  }
  function disk(x, y, r, c, ratio = 1) {
    for (let j = -r; j <= r; j++) {
      const a = Math.floor(Math.sqrt(r * r - j * j) * ratio);
      box(x - a, y + j, 2 * a + 1, 1, c);
    }
  }
  function type(x, y, s, c, k = 1, gap = 1) {
    for (const ch of s) {
      const dots = glyphs[ch].split(" ");
      dots.forEach((row, i) =>
        [...row].forEach((d, j) => {
          if (+d) box(x + j * k, y + i * k, k, k, c);
        }),
      );
      x += k * dots[0].length + gap;
    }
  }
  // Dithered bands, moon, and the edge of the cloud bank.
  for (let y = 0; y < 110; y++)
    for (let x = 0; x < 250; x++) {
      const z = y * 0.081 + 3 + 0.22 * Math.cos((x + y) * 0.023);
      put(x, y, Math.floor(z) + ((x + y) % 2 && z % 1 > 0.53 ? 1 : 0));
    }
  for (let i = 0; i < 122; i++) {
    const x = pick(250),
      y = pick(65);
    put(x, y, pick(2) ? 15 : 29);
    if (i % 15 === 0) {
      box(x - 1, y, 3, 1, 15);
      box(x, y - 2, 1, 5, 15);
    }
  }
  disk(174, 56, 30, 10);
  disk(174, 56, 26, 12);
  disk(174, 56, 24, 14);
  disk(174, 55, 22, 15);
  function cloud(x, y, width, tone) {
    const a = pick(8) + 7;
    for (let i = 0; i < 17; i++) {
      const dx = x + pick(width);
      const r = 3 + Math.floor(Math.sin(((dx - x) * Math.PI) / width) * pick(a));
      disk(dx, y - r, r, tone, 1.6);
    }
    box(x - 8, y - 3, width + 25, 5, tone);
    for (let k = 0; k < 26; k++)
      box(x + pick(width + 35) - 24, y + pick(7) - 3, pick(21) + 3, 1, tone + 1 + pick(2));
  }
  cloud(209, 48, 54, 6);
  cloud(157, 78, 78, 9);
  cloud(-11, 79, 89, 8);
  cloud(76, 68, 44, 8);
  for (let i = 0; i < 40; i++) box(pick(277) - 20, 47 + pick(45), 2 + pick(28), 1, pick(2) ? 10 : 11);
  // A pair of birds with one wing lower than the other.
  for (const [x, y] of [
    [131, 49],
    [144, 56],
    [135, 59],
  ]) {
    line(x - 3, y - 1, x, y + 1, 2);
    line(x, y + 1, x + 3, y - 2, 2);
    put(x + 4, y - 2, 2);
  }
  for (let pass = 0; pass < 2; pass++) {
    let dy = 0;
    for (let x = 0; x < 250; x++) {
      dy = Math.min(4, Math.max(-4, dy + pick(3) - 1));
      const top = Math.round(94 + dy + Math.sin(x / 13 + pass) * 6 + pass * 6 - Math.abs(140 - x) * 0.08);
      box(x, top, 1, 119 - top, pass ? 4 : 7);
    }
  }
  for (let i = 0; i < 88; i++) {
    const x = pick(250),
      h = pick(12) + 4 + (x > 196 || x < 90 ? pick(14) : 0),
      y = 114 - h,
      w = 3 + pick(12);
    box(x, y, w, h, 2 + pick(2));
    box(x, y, w, 1, 17);
    if (!(i % 4)) box(x + 1, y - 5, 1, 5, 3);
    for (let row = y + 2; row < 113; row += 3)
      for (let col = x + 1; col < x + w - 1; col += 3) {
        if (pick(3)) box(col, row, 1 + pick(2), 1, [29, 23, 22, 10, 9, 5][pick(6)]);
      }
  }
  // Distant beacon.
  for (let j = 0; j < 23; j++)
    box(65 - Math.floor(j / 9), 78 + j, 6 + 2 * Math.floor(j / 9), 1, j % 10 < 6 ? 14 : 20);
  box(62, 76, 12, 3, 2);
  box(64, 71, 8, 5, 23);
  box(63, 69, 10, 2, 2);
  box(66, 67, 4, 3, 2);
  box(67, 64, 1, 4, 2);
  box(65, 71, 5, 4, 15);
  for (let x = 72; x < 148; x++) if (x % 5) box(x, 72, 1, 1 + Math.floor((x - 72) / 22), 13);
  // Water and reflections.
  for (let j = 114; j < 194; j++) {
    box(0, j, 250, 1, [26, 27, 26, 25, 25, 24, 2, 2, 1][Math.floor((j - 114) / 10)]);
    for (let k = 0; k < 34; k++) {
      let x = pick(250);
      box(x, j, 1 + pick(10), 1, [26, 27, 3, 25, 4][pick(5)]);
    }
    for (let k = 0; k < 15; k++) {
      const x = [68, 163, 177, 9, 103, 211][pick(6)] + pick(15) - 7;
      box(x, j, 1 + pick(7), 1, pick(5) === 0 && j < 153 ? 23 : [28, 6, 8, 17, 19][pick(5)]);
    }
  }
  function ferry(x, y) {
    const r = (a, b, w, h, c) => box(x + a, y + b, w, h, c);
    for (let i = 0; i < 13; i++)
      r(Math.floor(i / 2), i, 89 - Math.floor(i * 1.8), 1, i < 2 ? 15 : i < 6 ? 30 : i < 10 ? 0 : 20);
    r(81, -2, 10, 2, 15);
    r(86, -4, 5, 2, 15);
    r(74, 2, 6, 1, 0);
    r(21, -1, 6, 6, 23);
    r(22, 0, 4, 4, 21);
    r(23, 1, 2, 2, 1);
    for (let j = 0; j < 12; j++) r(10 + j * 5, 3, 2, 2, 25);
    r(9, -9, 65, 9, 14);
    r(7, -10, 69, 2, 0);
    r(15, -16, 48, 6, 30);
    r(13, -17, 52, 2, 0);
    for (let i = 0; i < 11; i++) {
      r(11 + i * 5, -7, 4, 5, 2);
      r(12 + i * 5, -7, 3, 4, i % 4 ? 23 : 21);
      if (i < 8) r(18 + i * 5, -14, 4, 3, 26);
    }
    r(25, -26, 8, 9, 31);
    r(25, -22, 8, 1, 0);
    r(24, -27, 10, 2, 2);
    r(25, -24, 8, 2, 15);
    r(51, -43, 1, 27, 0);
    r(47, -26, 9, 1, 0);
    r(44, -42, 7, 4, 21);
    r(51, -44, 1, 1, 15);
    r(7, -14, 1, 13, 1);
    r(2, -13, 5, 4, 15);
    line(x + 51, y - 28, x + 76, y - 3, 1);
    line(x + 51, y - 27, x + 37, y - 17, 2);
    for (let j = 0; j < 5; j++) r(73 + j * 2, -4, 1, 4, 2);
    r(71, -5, 13, 1, 2);
    for (let j = 0; j < 46; j++) r(pick(97) - 4, 13 + pick(5), 1 + pick(5), 1, [29, 27, 30][pick(3)]);
  }
  ferry(125, 126);
  // Jetty, carved bollards, mooring rope, passenger and lamp.
  for (let x = 0; x < 250; x += 23) {
    box(x, 156, 3, 21, 1);
    box(x, 156, 1, 20, 8);
    box(x - 1, 155, 5, 3, 1);
    line(x, 158, x + 13, 163, 1);
    line(x + 13, 163, x + 23, 158, 1);
  }
  box(0, 173, 250, 27, 0);
  for (let i = 0; i < 5; i++) {
    box(0, 173 + 5 * i, 250, 1, i ? 2 : 8);
    for (let k = 0; k < 24; k++) box(pick(250), 174 + 5 * i + pick(4), 3 + pick(15), 1, pick(2) ? 1 : 2);
    line(91 - 19 * i, 173 + 5 * i, 66 - 19 * i, 178 + 5 * i, 0);
  }
  // A waiting cat in silhouette with a curly tail.
  disk(92, 167, 9, 0, 0.77);
  disk(92, 157, 7, 0, 1.1);
  for (let i = 0; i < 6; i++) {
    line(85, 147 + i, 85 + i, 154, 0);
    line(99, 147 + i, 99 - i, 154, 0);
  }
  line(85, 147, 89, 151, 8);
  line(99, 147, 99, 156, 10);
  line(95, 151, 99, 147, 14);
  line(98, 164, 99, 170, 21);
  box(94, 157, 2, 1, 23);
  box(98, 157, 1, 1, 23);
  box(87, 163, 11, 1, 20);
  box(94, 164, 2, 2, 22);
  line(90, 173, 84, 176, 0);
  box(77, 175, 11, 2, 0);
  box(76, 172, 2, 4, 0);
  box(27, 85, 5, 92, 0);
  box(31, 108, 1, 48, 17);
  box(24, 159, 10, 17, 0);
  box(23, 157, 12, 3, 1);
  box(23, 157, 12, 1, 20);
  line(28, 87, 45, 80, 0);
  line(28, 86, 45, 79, 0);
  box(44, 79, 2, 7, 0);
  disk(45, 92, 10, 20);
  disk(45, 92, 8, 22);
  disk(45, 92, 6, 23);
  disk(45, 92, 4, 15);
  box(40, 84, 11, 3, 0);
  box(40, 98, 11, 2, 0);
  box(39, 87, 2, 11, 0);
  box(50, 87, 2, 11, 0);
  box(43, 100, 5, 2, 0);
  box(9, 115, 26, 25, 0);
  box(10, 116, 24, 23, 30);
  box(11, 117, 22, 21, 2);
  type(15, 120, "B", 15, 2);
  // Power lines are drawn last, silhouette against the illuminated sky.
  for (let x = 18; x < 250; x++) {
    const y = 24 - 0.0059 * (x - 201) ** 2;
    put(x, y, 1);
    put(x, y - 3, 2);
  }
  for (let x = 229; x < 250; x++) {
    line(x, Math.floor(70 - 4 * Math.sqrt(x - 196)), x + 1, Math.floor(70 - 4 * Math.sqrt(x - 195)), 2);
  }
  box(229, 19, 3, 94, 1);
  box(221, 28, 18, 2, 1);
  box(223, 43, 14, 2, 1);
  box(225, 70, 11, 16, 1);
  for (let i = 0; i < 5; i++) box(222 + 4 * i, 25, 1, 3, 0);
  for (let x = 0; x < 250; x++) {
    if (x >= 230) put(x, 28 - 0.34 * (x - 230) - 0.012 * (x - 230) ** 2, 1);
  }
  type(16, 21, "19:40", 2, 4, 4);
  type(15, 19, "19:40", 15, 4, 4);
  box(12, 50, 74, 12, 16);
  box(13, 50, 73, 1, 18);
  type(16, 53, "LAST FERRY", 2, 1, 2);
  type(15, 52, "LAST FERRY", 14, 1, 2);
  return layer;
}
export function dusk() {
  const pixels = pier();
  return ramps.map((ramp, i) => {
    const unique = [...new Set(ramp)];
    return [
      `pier-${4 << i}.png`,
      indexed(
        250,
        200,
        pixels.map((c) => unique.indexOf(ramp[c])),
        unique.map((v) => colors[v]),
      ),
    ];
  });
}
