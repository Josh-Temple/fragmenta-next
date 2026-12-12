// Projected landmarks in the print's own coordinates. Each drawing has a
// separately authored silhouette. The two variants share the same crop.
const ink = "#101b28",
  navy = "#20384a",
  blue = "#396079",
  skin = "#efaa70",
  shade = "#b7603b",
  red = "#ed3922",
  gold = "#ffcf80";
const path = (d, c = ink) => `<path fill="${c}" d="${d}"/>`;
const group = (tr, s) => `<g transform="${tr}">${s}</g>`;
const plus = ([x, y], a, b) => [x + a, y + b];
function along(a, b, draw) {
  const x = b[0] - a[0],
    y = b[1] - a[1];
  return group(
    `translate(${a}) rotate(${(Math.atan2(-x, y) * 180) / Math.PI})`,
    draw(Math.hypot(x, y)),
  );
}
function segment(a, b, w, v, lit = true) {
  return along(
    a,
    b,
    (l) =>
      path(
        `M-${w} 0 Q0 -${w * 1.6} ${w} 0 L${w * 0.9} ${l * 0.35} ${v * 0.7} ${l * 0.8} ${v} ${l} Q0 ${l + v} -${v} ${l} L-${w * 1.08} ${l * 0.4}Z`,
        lit ? navy : ink,
      ) +
      path(
        `M-${w} 0L-${w * 1.08} ${l * 0.4} -${v} ${l} ${v} ${l} 0 ${l * 0.8} ${w * 0.55} ${l * 0.67} -2 ${l * 0.7}Z`,
        lit ? ink : "#0a141f",
      ) +
      path(
        `M${w} 0L${w * 0.9} ${l * 0.35} ${v * 0.7} ${l * 0.8} ${w * 0.45} ${l * 0.27}Z`,
        lit ? blue : navy,
      ),
  );
}
function face(p, view, tilt, gaze) {
  const hair =
    path(
      "M-20 9L-24 -8 -18 -22 -4 -28 9 -27 21 -18 24 -7 14 -10 7 -16 10 -9 -4 -12 -11 0 -16 -2 -13 8 -18 15 -23 19Z",
    ) +
    path("M-21 -12L-12 -23 3 -26 -6 -20 10 -23 17 -17 -5 -19 -15 -13Z", blue);
  const eye =
    path("M1 -4L14 -5 7 0Z", "#fff2c9") +
    path("M1 -6L15 -8 12 -5 1 -4Z M6 -5h4v4h-4Z");
  const profile =
    path("M-17 -10L13 -18 18 -5 23 4 18 5 15 16 8 18 -12 11Z", skin) +
    path("M-14 7L0 -2 6 6 16 6 8 9 15 11 12 17 -9 14Z", shade) +
    hair +
    path("M-5 -5L17 -7 14 -4 5 -3Z M10 -3h4l-2 3Z M13 9l5 -1 -3 2Z") +
    path("M-12 -2l7 1 -2 8 -5 -3Z", skin);
  const front =
    path("M-18 -12H18L15 8 6 18H-5L-15 9Z", skin) +
    path("M-16 -6L0 -10 -3 3 2 5 -6 6 -12 3 -6 15 -16 8Z", shade) +
    hair +
    eye +
    group("scale(-1 1)", eye) +
    path("M-5 10L6 9 1 11Z");
  return group(
    `translate(${p}) rotate(${tilt}) scale(${gaze ? -1 : 1} 1)`,
    view === "back"
      ? hair + path("M-20 -7H20L16 14 5 16 -9 12 -14 17Z")
      : view === "side"
        ? profile
        : front,
  );
}
function hand(p, angle, open = false) {
  return group(
    `translate(${p}) rotate(${angle}) scale(${open ? 2.8 : 1})`,
    open
      ? path(
          "M-8 1L-16 -9 -15 -12 -8 -8 -9 -23 -6 -24 -4 -11 -2 -28 1 -28 1 -11 5 -24 8 -23 6 -9 11 -17 13 -15 9 0 5 6 -5 6Z",
          skin,
        ) + path("M-7 -7L4 -2 8 -7 4 6 -5 6Z", shade)
      : path("M-6 -2L6 -2 7 10 3 16 0 11 -2 21 -5 20 -7 10Z", skin) +
          path("M-6 0L-2 10 -3 18 -7 10Z", shade),
  );
}
function shoe(p, r, left) {
  return group(
    `translate(${p}) rotate(${r}) scale(${left ? -1 : 1} 1)`,
    path("M-9 -6H7L10 1 25 7 26 12H-10Z", "#09121d") +
      path("M8 1L20 6 6 4Z", blue) +
      path("M-9 9H25V10H-9Z", shade),
  );
}
export function drawing(n, a = true) {
  let hip = [240, 220],
    s = [240, 118],
    h = [240, 79],
    sl = 0,
    hl = 0,
    sw = 34,
    hw = 17,
    k = [218, 289],
    j = [262, 289],
    f = [216, 358],
    g = [264, 358],
    fr = 0,
    gr = 0,
    e,
    w,
    u,
    v,
    tilt = 0,
    view = "front",
    back = false,
    wind = 0,
    prop = "",
    guide = "",
    crop = "0 0 480 400",
    side = false;
  const line = (...points) => "M" + points.join("L");
  if ([5, 6, 11, 12, 13, 14, 15, 17].includes(n)) {
    side = true;
    view = "side";
    sw = 10;
    hw = 6;
    h = [249, 79];
    f = [228, 358];
    g = [250, 358];
    k = [232, 290];
    j = [254, 290];
  }
  if ([7, 8, 10, 11, 18, 20, 21, 22, 23].includes(n)) crop = "90 25 300 250";
  if (n === 19) crop = "156 28 168 140";
  if (n === 16) crop = "60 23 360 300";
  if (n === 4)
    prop = path("M0 0H166V370H0Z") + path("M151 0H166V370H151Z", blue);
  if (n === 5 || n === 6) {
    hip = [205, 273];
    s = [205, 171];
    h = [214, 132];
    k = [270, 285];
    j = [278, 288];
    f = [275, 358];
    g = [299, 358];
    e = [236, 230];
    w = [268, 273];
    u = [221, 235];
    v = [268, 280];
    prop =
      n === 5
        ? path("M0 290H244V370H0Z") + path("M0 290L244 290 216 308H0Z", navy)
        : path("M118 140H129L177 290H250V370H242V301H174V370H164V291Z");
  }
  if (n === 7 || n === 21) {
    back = true;
    view = "back";
  }
  if (n === 14) {
    k = [269, 282];
    f = [247, 350];
    j = [209, 286];
    g = [165, 331];
    gr = 44;
    e = [272, 172];
    w = [312, 147];
    u = [204, 169];
    v = [218, 227];
  }
  if (n === 10 || n === 9) {
    e = [180, 176];
    w = [144, 228];
    u = [300, 176];
    v = [336, 228];
  }
  if (n === 9 && !a) {
    e = w = u = v = undefined;
  }
  if (n === 16) {
    u = [337, 118];
    v = [397, 118];
  }
  if (n === 24 || n === 15) crop = "-48 -70 576 480";
  if (a)
    switch (n) {
      case 1:
        hip = [218, 220];
        s = [230, 118];
        h = [222, 78];
        sl = -9;
        hl = 7;
        k = [207, 286];
        f = [212, 358];
        j = [267, 284];
        g = [279, 358];
        break;
      case 2:
        hip = [260, 220];
        s = [218, 126];
        h = [195, 92];
        tilt = -22;
        e = [143, 116];
        w = [84, 102];
        u = [264, 168];
        v = [277, 228];
        j = [294, 286];
        g = [317, 358];
        break;
      case 3:
        k = [198, 285];
        j = [282, 285];
        f = [158, 358];
        g = [322, 358];
        break;
      case 4:
        hip = [229, 222];
        s = [202, 126];
        h = [197, 84];
        tilt = -9;
        k = [270, 289];
        f = [299, 358];
        j = [305, 253];
        g = [270, 328];
        gr = 32;
        e = [180, 188];
        w = [202, 246];
        break;
      case 5:
        k = [279, 285];
        f = [298, 358];
        j = [276, 218];
        g = [244, 282];
        s = [223, 175];
        h = [245, 139];
        tilt = 13;
        u = [273, 202];
        v = [328, 214];
        break;
      case 6:
        s = [156, 185];
        h = [150, 143];
        tilt = -12;
        j = [275, 283];
        g = [338, 326];
        gr = -15;
        u = [178, 244];
        v = [235, 262];
        break;
      case 7:
        view = "side";
        h = [261, 82];
        sl = 7;
        sw = 27;
        break;
      case 8:
        s = [229, 119];
        sw = 23;
        sl = -6;
        break;
      case 9:
        f = [184, 358];
        g = [296, 358];
        break;
      case 10:
        e = [188, 177];
        w = [274, 152];
        u = [293, 177];
        v = [211, 148];
        break;
      case 11:
        s = [212, 124];
        h = [204, 78];
        tilt = -38;
        u = [185, 183];
        v = [187, 244];
        break;
      case 12:
        hip = [212, 224];
        s = [263, 135];
        h = [295, 102];
        tilt = 14;
        k = [249, 288];
        j = [258, 285];
        f = [198, 358];
        g = [260, 358];
        u = [313, 179];
        v = [361, 141];
        break;
      case 13:
        k = [205, 284];
        j = [286, 280];
        f = [146, 346];
        g = [332, 356];
        fr = 33;
        gr = -17;
        e = [293, 159];
        w = [348, 125];
        u = [185, 160];
        v = [162, 216];
        wind = 1;
        break;
      case 14:
        hip = [225, 231];
        s = [284, 148];
        h = [319, 120];
        tilt = 18;
        k = [178, 292];
        f = [98, 289];
        fr = 65;
        j = [308, 240];
        g = [279, 318];
        gr = 29;
        e = [215, 162];
        w = [177, 211];
        u = [318, 209];
        v = [364, 156];
        wind = 1;
        break;
      case 15:
        hip = [241, 157];
        s = [253, 58];
        h = [272, 18];
        tilt = -12;
        k = [197, 222];
        f = [120, 208];
        fr = 76;
        j = [309, 203];
        g = [278, 278];
        gr = 35;
        e = [176, 51];
        w = [125, 5];
        u = [315, 24];
        v = [359, -28];
        wind = 1;
        break;
      case 16:
        u = [299, 154];
        v = [330, 156];
        break;
      case 17:
        hip = [200, 283];
        s = [274, 219];
        h = [314, 195];
        tilt = 22;
        k = [258, 252];
        j = [284, 282];
        f = [187, 358];
        g = [252, 358];
        e = [194, 196];
        w = [136, 169];
        u = [226, 178];
        v = [164, 144];
        break;
      case 18:
        s = [232, 121];
        sl = 12;
        view = "side";
        h = [251, 79];
        wind = 2;
        u = [313, 173];
        v = [346, 221];
        break;
      case 19:
        view = "side";
        break;
      case 20:
        u = [296, 168];
        v = [256, 109];
        break;
      case 21:
        e = [177, 178];
        w = [264, 207];
        u = [304, 184];
        v = [215, 203];
        break;
      case 22:
        e = [161, 166];
        w = [209, 207];
        u = [319, 166];
        v = [271, 207];
        break;
      case 23:
        u = [307, 136];
        v = [272, 87];
        break;
      case 24:
        e = [189, 52];
        w = [202, -12];
        u = [291, 52];
        v = [278, -12];
        break;
    }
  const l = plus(s, -sw, -sl),
    r = plus(s, sw, sl),
    b = plus(hip, -hw, -hl),
    c = plus(hip, hw, hl);
  e ??= plus(l, -6, 62);
  w ??= plus(e, 4, 59);
  u ??= plus(r, 6, 62);
  v ??= plus(u, -4, 59);
  const arm = (o, t, z, lit, near = false) =>
    segment(o, t, 16, 12, lit) +
    segment(t, z, 13, 8, lit) +
    hand(
      z,
      near ? 14 : (Math.atan2(t[0] - z[0], z[1] - t[1]) * 180) / Math.PI,
      near,
    );
  const leg = (o, t, z, angle, lit) =>
    segment(o, t, 20, 13, lit) +
    segment(t, z, 14, 9, lit) +
    shoe(z, angle, !side && !lit);
  const tail = group(
    `translate(${s})`,
    wind === 2
      ? path("M0 -10Q-97 78 -196 -31L-142 -10 -171 -38 Q-99 19 0 -18Z", red)
      : wind
        ? path("M0 -7L-63 -6 -170 -27 -108 -25 -152 -45 -80 -33Z", red)
        : path("M-8 -9L-30 -13 -81 13 -57 10 -66 23 -22 2Z", "#bb271c"),
  );
  const torso = along(s, hip, (d) => {
    const m = side ? 23 : sw + 4;
    return (
      path(
        `M-${m} 0L-9 -13H10L${m} 0 22 77 34 ${d + 13} -8 ${d + 6} -${wind ? 76 : 35} ${d + 17} -24 75Z`,
      ) +
      path(`M-${m} 1L-10 -9 10 -11 ${m} 0 22 73 -4 83 -18 62Z`, navy) +
      path(`M-${m} 0L-6 -12 6 -9 -16 5 -12 57Z`, blue) +
      (back
        ? path("M-24 22L28 10 18 23 -3 34Z")
        : group(
            `translate(${side ? 14 : n === 8 && a ? -12 : 0} 0)`,
            path("M-10 0H13L4 44Z", "#f4d79f") +
              path("M-21 -5L-10 -6 5 50 -13 30 -8 24 -19 22Z", ink) +
              path("M9 51h3v3H9Z M9 65h3v3H9Z", gold),
          )) +
      path("M-22 74L20 72 23 78 -23 81Z M-16 52L-4 62 -16 59Z") +
      path("M3 74h10v5H3Z", gold) +
      path("M5 75h6v3H5Z", ink)
    );
  });
  const far = arm(l, e, w, false),
    near = arm(r, u, v, true, n === 16 && a);
  const head =
    segment(s, h, 12, 13, false) +
    face(h, view, tilt, n === 19 && a) +
    group(
      `translate(${s})`,
      path("M-23 -15L8 -10 23 -16 20 -3 2 8 -23 -4Z", red) +
        path("M-18 -8L16 0 4 10Z M-21 -12L-6 -10 7 -6Z", "#b02218"),
    );
  const person =
    tail +
    (n === 14 && a
      ? leg(c, j, g, gr, false) + leg(b, k, f, fr, true)
      : leg(b, k, f, fr, false) + leg(c, j, g, gr, true)) +
    (side ? far : "") +
    torso +
    head +
    (side ? "" : far) +
    near;
  const axis = line(h, s, hip),
    feet = line(f, hip, g);
  guide = [
    null,
    line(plus(l, -15, sl * -0.45), plus(r, 15, sl * 0.45)) +
      line(plus(b, -25, -hl * 1.47), plus(c, 25, hl * 1.47)),
    `M${h}Q${s} ${hip}L${g}`,
    feet,
    axis + line(hip, f),
    line(k, j) + line(u, v),
    axis + line(j, g),
    line(l, r) + line(s, h),
    line(l, r) + line(h, hip),
    line(w, e, l) + line(r, u, v) + feet,
    line(e, w) + line(u, v),
    axis + line(h, plus(h, 53, tilt)),
    axis + line(hip, [hip[0], 92]),
    feet + line(l, e, w) + line(r, u, v),
    axis + line(f, k, hip, j, g),
    line(f, [f[0], 370]) + line(g, [g[0], 370]),
    line(r, u, v),
    line(s, hip, j, g),
    line(l, r) + line(s, plus(s, -157, -12)),
    a
      ? "M224 77H171L181 71M171 77L181 83"
      : "M234 77a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M240 77h.1",
    line(u, v, plus(h, 6, 17)),
    line(e, w) + line(u, v),
    line(l, e, w, l) + line(r, u, v, r),
    line(u, v, plus(h, 17, -3)),
    line(w, e, l) + line(r, u, v),
  ][n];
  const sky =
    path("M-60 -80H540V430H-60Z", "#ffdfab") +
    '<circle cx="325" cy="113" r="102" fill="#fc6538"/>' +
    path(
      "M-60 223L58 185 116 205 196 160 337 211 452 173 540 207V284H-60Z",
      "#c88d71",
    ) +
    path(
      "M-60 218L102 239 134 229 157 231 282 262 423 206 540 171V291H-60Z",
      "#827078",
    ) +
    path("M-60 264H540V357H-60Z", "#447681") +
    path(
      "M235 274H399L346 276H318L353 280H262L319 277Z M294 289H370L332 292Z M41 304H163L60 306Z M4 84L161 77 121 83Z M361 169L474 160 397 169Z",
      "#fff1bc",
    ) +
    path("M-60 324L540 310V430H-60Z", "#d89563") +
    path(
      "M-60 325L540 310V321L-60 330Z M-60 401L146 330 159 330Z M299 328L478 394 468 394Z M395 190L413 194 422 181 415 198Z M422 206L438 201 445 191 441 203Z",
      navy,
    ) +
    path(
      "M23 277H117L47 281Z M380 279H473L451 281Z M148 298H232L178 300Z M362 311H433L377 313Z",
      "#79a29a",
    );
  const shadow =
    n === 15 && a
      ? path("M119 385L237 366 353 370 261 383Z", navy)
      : path(`M${f[0] - 12} 370L${g[0] + 19} 370 65 392 -35 387Z`, navy);
  return `<svg viewBox="${crop}" aria-hidden="true"><g class="scene">${sky}</g><g class="support">${prop}${shadow}</g><g class="person">${person}</g><path class="trace" d="${guide}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}

const questions = [
  "どちらの脚に体重を預けている？",
  "頭から腰へ、どんな線が通る？",
  "足幅を広げると、どこが安定して見える？",
  "壁に預けた肩の真下に、足はある？",
  "肘を支えているのはどちらの膝？",
  "背もたれと背中の間に何が見える？",
  "振り返った顔は肩からどれだけ見える？",
  "顔と胸は同じ方を向いている？",
  "黒一色でも腕の位置が分かる？",
  "腕を組むと胸元はどう見える？",
  "顎を上げると首の線はどう変わる？",
  "肩は腰よりどれだけ前に出た？",
  "前の脚と同じ側の腕はどこにある？",
  "急いでいるのはどちら？",
  "宙に浮いていると分かるのはなぜ？",
  "手が近づくと腕はどう見える？",
  "飛び出す直前、腰はどこまで下がる？",
  "赤い布はどちらに流れた？",
  "視線の先に何がありそう？",
  "指先は視線をどこへ導く？",
  "背中で両手はどこに重なる？",
  "肘を張るとどこに三角形ができる？",
  "指先が髪に触れると何をして見える？",
  "輪郭の一番高いところはどこ？",
];
const number = (x) => Number(x.id.slice(2));
export function posePages(ids) {
  const items = questions.map((_, i) =>
    ids.get("P-" + String(i + 1).padStart(3, "0")),
  );
  const card = (x) =>
    `<a href="/entry/${x.id}/"><div class="print">${drawing(number(x))}</div><div><small>${x.id}　${x.titleJa}　／　草稿</small>${questions[number(x) - 1]}</div></a>`;
  return {
    home: `<section class="start poses"><div class="kicker">日暮れの埠頭　／　ポーズと所作</div><h2>体の動きを、一枚の絵で伝える</h2><div class="studies">${[14, 1, 19].map((i) => card(items[i - 1])).join("")}</div><a href="/poses/">24のポーズを絵で選ぶ →</a></section>`,
    index: `<section class="cinema poses"><div class="kicker">日暮れの埠頭　／　全24作</div><h1>ポーズと所作</h1><p>気になる絵を選び、二つの姿勢を見比べてください。輪郭だけにすると、腕と胴の隙間や足の位置が見えてきます。図と解説は検証前の草稿です。</p>${[
      "立つ、座る",
      "向きと輪郭",
      "動きの一瞬",
      "視線と手のしぐさ",
    ]
      .map(
        (name, i) =>
          `<h2>${name}</h2><div class="gallery">${items
            .slice(i * 6, i * 6 + 6)
            .map(card)
            .join("")}</div>`,
      )
      .join("")}<a href="/find/?section=poses">用語から探す →</a></section>`,
    detail(x) {
      const n = number(x),
        next = items[n % 24];
      return `<figure data-plate="${x.id}" class="poses"><h2>${questions[n - 1]}</h2>
 <div class="print pair">${drawing(n, false)}${drawing(n)}<div class="cut" hidden></div></div>
 <div class="switch"><button aria-pressed="true">A　作例</button><button aria-pressed="false">B　比較</button><button aria-pressed="false">並べる</button></div>
 <div class="layers"><label><input type="checkbox" name="silhouette">輪郭だけ</label><label><input type="checkbox" name="guide">補助線${n === 19 ? "（視線）" : ""}</label></div>
 <label class="wipe">境界を動かす<input type="range" min="0" max="100" value="100" aria-label="左に作例A、右に比較B"></label>
 <figcaption><div><b>A</b> ${x.example}</div><div><b>B</b> ${x.contrast}</div><small>見比べるところ　${x.changed}</small></figcaption>
 <div class="next"><a href="/poses/">24作の一覧</a><a href="/entry/${next.id}/">次は「${next.titleJa}」→</a></div></figure>`;
    },
  };
}
