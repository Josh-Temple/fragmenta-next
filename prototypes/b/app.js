import { rad, tan, deg, fixed, base, still } from "./projection.js";
const $ = (id) => document.getElementById(id),
  on = (id, fn) => ($(id).onclick = fn),
  html = (id, t) => ($(id).innerHTML = t),
  write = (id, t) => ($(id).textContent = t),
  btn = (id, t) => '<button id="' + id + '">' + t + "</button>";
const canvas = document.querySelector("canvas"),
  dialog = $("dlg");

const clip = (x, a, b) => Math.min(b, Math.max(a, x)),
  fmt = (x) => +x.toFixed(2);
let s = [...base],
  past = [...base],
  held = false,
  side = false,
  gpu = false,
  draw,
  angle = 0.94,
  rev = 0,
  changed = false,
  drag,
  project,
  raf;
const fields = [
  ["距離", 2, 36, 0.1, "m"],
  ["垂直画角", 12, 90, 0.5, "°"],
  ["高さ", 0.2, 4, 0.1, "m"],
  ["左右", -4, 4, 0.1, "m"],
  ["仰角", -30, 30, 1, "°"],
];
function field(id, label, min, max, step, unit, value, cb) {
  let node = document.createElement("div");
  node.className = "field";
  node.innerHTML =
    "<span>" +
    label +
    '</span><span><input type=number aria-label="' +
    label +
    ' 数値">' +
    unit +
    '</span><input type=range aria-label="' +
    label +
    '">';
  $(id).append(node);
  let [n, r] = node.children[1].parentNode.querySelectorAll("input");
  for (let e of [n, r]) {
    Object.assign(e, { min, max, step, value: fmt(value) });
    e[e === r ? "oninput" : "onchange"] = () => {
      if (e === n) r.value = n.value || value;
      n.value = r.value;
      cb(+r.value);
    };
  }
  return [n, r];
}
const inputs = fields.map((a, i) =>
  field(i < 2 ? "controls" : "more", ...a, s[i], (v) => edit(i, v)),
);
let orbit = field("more", "模型の方位", 25, 70, 1, "°", angle / rad, (v) => {
  angle = v * rad;
  render();
});
function update(next, keep = false) {
  if (s[0] !== next[0] && (s[0] === 6 || next === past || next[0] === 6))
    past = s;
  s = next;
  held = keep;
  changed ||= s[0] !== 6 || s[1] !== 40;
  render();
}
function edit(i, v) {
  if (held && i !== 0) return;
  let n = [...s],
    max = held ? Math.floor((60 * tan(40)) / tan(12)) / 10 : 36,
    min = held ? 2.2 : 2;
  n[i] = +clip(
    Math.round(v / fields[i][3]) * fields[i][3],
    i ? fields[i][1] : min,
    i ? fields[i][2] : max,
  ).toFixed(2);
  if (held) n[1] = fixed(n[0]);
  if (!drag && i === 0 && s[0] === 6) past = s;
  s = n;
  changed ||= s[0] !== 6 || s[1] !== 40;
  render();
}
function point(id, [x, y]) {
  Object.assign($(id).style, { left: x / 6 + "%", top: y / 4 + "%" });
}
function overlay() {
  let [d, v, h, x, p] = s,
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    k = 600 / 38;
  project = side
    ? (X, Y, Z) => [520 - Z * 12, 240 - Y * 30]
    : (X, Y, Z) => [
        300 + k * (cos * X - sin * (Z + 1.5)),
        200 + k * (0.615 * (sin * X + cos * (Z + 1.5)) - 0.789 * Y),
      ];
  let a = project(x, h, d),
    b = project(x, h, 0),
    u = project(x, h, d + 1),
    L = Math.hypot(u[0] - a[0], u[1] - a[1]);
  if (!side && (a[0] < 32 || a[1] > 360)) {
    side = true;
    return overlay();
  }
  let svg = side
    ? '<path stroke="#8fa7b5" d="M0 240H600"/><path fill="#7798a6" d="M544 240v-88l26-26 27 26v88Z"/><path stroke="white" stroke-width="7" d="M520 240v-54"/>'
    : "";
  function line(A, B, color = "#fff", dash = "") {
    svg +=
      '<line x1="' +
      A[0] +
      '" y1="' +
      A[1] +
      '" x2="' +
      B[0] +
      '" y2="' +
      B[1] +
      '" stroke="' +
      color +
      '" stroke-dasharray="' +
      dash +
      '"/>';
  }
  function label(A, t) {
    svg +=
      '<text x="' +
      A[0] +
      '" y="' +
      A[1] +
      '" fill="white" stroke="#102437" stroke-width="4" paint-order="stroke" font-size="16" font-family="monospace">' +
      t +
      "</text>";
  }
  let half = side ? (v * rad) / 2 : Math.atan(1.5 * tan(v));
  function ray(f, l) {
    return side
      ? project(
          0,
          h + l * Math.sin(p * rad + half * f),
          d - l * Math.cos(p * rad + half * f),
        )
      : project(x + l * Math.sin(half * f), h, d - l * Math.cos(half * f));
  }
  let arc = Array.from({ length: 33 }, (_, i) =>
    ray(i / 16 - 1, side ? 5 : 6.8),
  );
  svg +=
    '<polygon points="' +
    [
      a,
      ray(-1, Math.min(34, (d + 12) / Math.cos(half))),
      ray(1, Math.min(34, (d + 12) / Math.cos(half))),
    ].join(" ") +
    '" fill="#ffce6d26" stroke="#f9d798" stroke-dasharray="5 4"/><polyline points="' +
    arc.join(" ") +
    '" fill="none" stroke="#efb958" stroke-width="3"/>';
  line(project(x, h, side ? 36 : 18), b, "white", "6 4");
  for (let j = 2; j <= (side ? 36 : 18); j++) {
    let m = project(x, h, j),
      big = j % 6 === 0;
    line([m[0], m[1] + 4], [m[0], m[1] - (big ? 9 : 4)]);
    if (big) label([m[0] - 10, m[1] + (side ? 61 : 41)], j + "m");
  }
  if (side) label([22, 365], "H " + h + "m   " + p + "°");
  point("cam", a);
  point("lens", arc[32]);
  point("foot", project(past[3], past[2], past[0]));
  $("foot").hidden = Math.abs(d - past[0]) * L < 30;
  $("lens").hidden = held;
  html("overlay", svg);
  write("side", side ? "模型に戻る" : "側面図");
  write("reading", d.toFixed(1) + " m　/　" + fmt(v) + "°");
}
function render() {
  rev++;
  $("floor").classList.toggle("rotatable", gpu && !side);
  orbit.forEach((el) => (el.value = Math.round(angle / rad)));
  const [d, v, h, x, p] = s,
    center = h === 0.9 && !x && !p,
    ratio = 90 / (d * tan(v));
  for (let [i, pair] of inputs.entries())
    for (let e of pair) {
      e.value = fmt(s[i]);
      e.disabled = held && i > 0;
    }
  for (let e of orbit) e.disabled = !gpu || side;
  $("lock").disabled = !changed || !center;
  write("lock", held ? "固定を解除" : "身長を固定");
  write("ratio", center ? "身長 " + ratio.toFixed(1) + "%" : "自由撮影");
  write(
    "note",
    held
      ? "身長固定中　2.2〜20.7 m（0.1 m刻み）"
      : !center
        ? "固定には高さ0.9 m・左右0 m・仰角0°に戻してください。"
        : !changed
          ? "距離か画角を変えると身長固定を選べます。"
          : "",
  );
  write(
    "explain",
    center
      ? "基準に対する人物の高さ " +
          fmt(ratio / (15 / tan(40))) +
          "倍、倉庫面の幅 " +
          fmt((18 * tan(40)) / ((d + 12) * tan(v))) +
          "倍。距離を変えると二者の比が変わります。"
      : "仰角や位置も変わっています。基準で比較してください。",
  );
  overlay();
  $("floor").style.backgroundImage =
    side || gpu
      ? ""
      : "url(./map.webp),linear-gradient(#59778a22 1px,transparent 1px),linear-gradient(90deg,#59778a22 1px,transparent 1px)";
  $("floor").style.backgroundSize =
    side || gpu ? "" : "100% 100%,5% 7.5%,5% 7.5%";
  html("paper", gpu ? "" : still(s));
  canvas.hidden = !gpu;
  if (gpu && !raf) raf = requestAnimationFrame(paint);
  if (!drag)
    write("say", "B " + $("reading").value + " " + $("ratio").textContent);
}
function paint() {
  raf = 0;
  if (!gpu) return;
  const rect = $("views").getBoundingClientRect(),
    q = Math.min(devicePixelRatio, 1.4);
  let views = [];
  for (let id of ["floor", "shot"]) {
    if (side && id === "floor") continue;
    let b = $(id).getBoundingClientRect();
    views.push([
      id === "floor" ? "map" : "photo",
      ...[b.left - rect.left, rect.bottom - b.bottom, b.width, b.height].map(
        (x) => Math.round(x * q),
      ),
    ]);
  }
  draw(
    Math.round(rect.width * q),
    Math.round(rect.height * q),
    views,
    s,
    angle,
  );
  performance.clearMarks("paint");
  performance.mark("paint");
}
new ResizeObserver(() => {
  if (gpu) render();
}).observe($("views"));
function fallback() {
  gpu = false;
  angle = 0.94;
  write("gpu", "◇　立体で試す");
  write(
    "notice",
    "立体表示を利用できません。軽量図で続けるか再試行してください。",
  );
  draw = null;
  render();
}
on("gpu", async () => {
  $("gpu").disabled = true;
  write("notice", "");
  try {
    if (!gpu) {
      write("gpu", "立体を準備中…");
      draw ??= (await import("./stage.js")).stage(canvas, fallback);
    }
    gpu = !gpu;
    angle = 0.94;
    side = false;
    write("gpu", gpu ? "軽量図に戻る" : "◇　立体で試す");
    render();
  } catch {
    fallback();
  }
  $("gpu").disabled = false;
});
on("side", () => {
  side = !side;
  render();
});
on("swap", () => {
  $("result").style.order = $("result").style.order ? "" : "-1";
  render();
});
on("foot", () => update(past));
for (let [id, i] of [
  ["cam", 0],
  ["lens", 1],
]) {
  let e = $(id);
  e.onpointerdown = (ev) => {
    e.setPointerCapture(ev.pointerId);
    if (!i && s[0] === 6) past = s;
    const a = project(0, 0, 0),
      b = project(0, 0, 1);
    drag = {
      x: ev.clientX,
      y: ev.clientY,
      v: s[i],
      side,
      ux: b[0] - a[0],
      uy: b[1] - a[1],
    };
  };
  e.onpointermove = (ev) => {
    if (!drag || !e.hasPointerCapture(ev.pointerId)) return;
    let dx = ev.clientX - drag.x,
      dy = ev.clientY - drag.y,
      q = 600 / $("floor").clientWidth;
    edit(
      i,
      drag.v +
        q *
          (i
            ? (drag.side ? -dy : dy + dx * 0.6) * 0.54
            : (dx * drag.ux + dy * drag.uy) / (drag.ux ** 2 + drag.uy ** 2)),
    );
  };
  e.onlostpointercapture = () => {
    drag = null;
    render();
  };
  e.onkeydown = (ev) => {
    if (ev.key.startsWith("Arrow")) {
      ev.preventDefault();
      edit(
        i,
        s[i] +
          (["ArrowLeft", "ArrowUp"].includes(ev.key) ? 1 : -1) * fields[i][3],
      );
    }
  };
}
on("near", () => edit(0, s[0] - 1));
on("far", () => edit(0, s[0] + 1));
on("lock", () => {
  if (held) {
    held = false;
    render();
  } else {
    let d = clip(s[0], 2.2, 20.7);
    update([d, fixed(d), 0.9, 0, 0], true);
  }
});
on("advanced", () => ($("more").hidden = !$("more").hidden));
const presets = [
  base,
  [12, 40, 0.9, 0, 0],
  [6, fixed(12), 0.9, 0, 0],
  [12, fixed(12), 0.9, 0, 0],
];
html(
  "modes",
  ["基準", "距離だけ", "画角だけ", "両方を変更"]
    .map((t, i) => btn("pre" + i, t))
    .join(""),
);
presets.forEach((a, i) => on("pre" + i, () => update(a)));
on("initial", () => {
  side = false;
  angle = 0.94;
  changed = false;
  update(base);
});
function modal(t, body) {
  html("content", "<h2>" + t + "</h2>" + body);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
on("close", () => dialog.close());
on(
  "bank",
  ($("inverse").onclick = () => {
    modal(
      "どちらを残す？",
      "<p>基準の対岸面を1.5倍に。正面の平面のみ。斜面や隠れた物体は対象外です。</p>" +
        btn("person", "人物の高さ　12 m / 20.63°") +
        btn(
          "place",
          "撮影位置　6 m / " + fmt(deg(tan(40) / 1.5)) + "°（人物も1.5倍）",
        ),
    );
    on("person", () => {
      update(presets[3]);
      dialog.close();
    });
    on("place", () => {
      update([6, deg(tan(40) / 1.5), 0.9, 0, 0]);
      dialog.close();
    });
  }),
);
performance.mark("basic");
render();
const desc = (a) =>
  a.map((v, i) => fields[i][0] + fmt(v) + fields[i][4]).join(" / ");
function diff(a, b) {
  return (
    b
      .map((v, i) =>
        a[i] === v
          ? ""
          : fields[i][0] + " " + fmt(a[i]) + " → " + fmt(v) + fields[i][4],
      )
      .filter(Boolean)
      .join("、") || "変更なし"
  );
}
function pairs(title, A, B, makeA, makeB) {
  modal(
    title,
    "A 固定　" +
      A +
      "<br>B 編集　" +
      B +
      "<div class=tools>" +
      btn("both", "並置") +
      btn("one", "A を見る") +
      btn("two", "B を見る") +
      btn("split", "境界") +
      "</div><div id=pairs><div id=left></div><div id=right></div></div><div id=cut></div><div id=extra></div>",
  );
  html("left", makeA);
  html("right", makeB);
  function mode(m) {
    $("pairs").className = m;
    $("left").hidden = m === "two";
    $("right").hidden = m === "one";
    if (m === "two") $("pairs").className = "one";
    $("cut").hidden = m !== "split";
    for (let id of ["one", "two", "both", "split"])
      $(id).setAttribute("aria-pressed", id === m);
  }
  for (let id of ["one", "two", "both", "split"]) on(id, () => mode(id));
  let move = (v) => $("pairs").style.setProperty("--cut", v + "%");
  let inputs = field("cut", "境界", 0, 100, 1, "%", 50, move);
  for (let v of [0, 50, 100]) {
    let e = document.createElement("button");
    e.textContent = v + "%";
    e.onclick = () => {
      move(v);
      inputs.forEach((i) => (i.value = v));
    };
    $("cut").append(e);
  }
  mode("both");
  move(50);
}
function compare(a = base) {
  pairs("撮影比較・軽量図", desc(a), desc(s), still(a), still(s));
  html(
    "extra",
    "<p>" +
      diff(a, s) +
      "</p>" +
      btn("mono", "無彩色") +
      [25, 50, 100].map((v) => btn("zoom" + v, v + "%")).join(""),
  );
  on("mono", () => {
    let st = $("pairs").style;
    st.filter = st.filter ? "" : "grayscale(1)";
  });
  for (let v of [25, 50, 100])
    on("zoom" + v, () => ($("pairs").style.width = v + "%"));
}
on("compare", () => compare());
function exportText(title, t) {
  modal(
    title,
    '<p>試作 v1　生成した設定・自作指示のみ。台帳の解説・図版・第三者資料を除外。外部送信なし。</p><textarea aria-label="取得する内容" readonly></textarea>' +
      btn("pick", "全文を選択") +
      "　選択後に手動でコピー",
  );
  let e = dialog.querySelector("textarea");
  e.value = t;
  on("pick", () => e.select());
}
on("carry", () =>
  exportText(
    "制作指示を取得",
    "harbor-1 / 更新 " +
      rev +
      "\n固定　横3:2、人物の足 (0,0,0)、頭 (0,1.8,0)、背景 z=-12m。\n変更　" +
      diff(base, s) +
      "\n適用順　Y上、−Z向き透視カメラを配置 → 画角 → 仰角。\n" +
      desc(s) +
      "\n検査　人物と支柱の重なりを避け、鞄を残す。画角だけで遠近の比は変わらない。\n" +
      JSON.stringify(state(s)),
  ),
);
const state = (a) => ({
  schema: 1,
  scene: "harbor-1",
  distanceM: a[0],
  verticalDeg: a[1],
  heightM: a[2],
  offsetM: a[3],
  pitchDeg: a[4],
});
function db(action, val) {
  return new Promise((ok, no) => {
    let req = indexedDB.open("fragmenta-b", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("shot");
    req.onerror = no;
    req.onsuccess = () => {
      let d = req.result,
        t = d.transaction("shot", "readwrite"),
        store = t.objectStore("shot"),
        q = action === "put" ? store.put(val, "B") : store[action]("B");
      t.oncomplete = () => {
        d.close();
        ok(q.result);
      };
      t.onabort = no;
    };
  });
}
async function vault() {
  try {
    let a = await db("get");
    modal(
      "保存案　/　1枠",
      "<p>現在の B　" +
        desc(s) +
        "</p>" +
        (a
          ? "<p>保存済み　" +
            desc(a) +
            "<br>" +
            diff(a, s) +
            "</p>" +
            btn("restore", "再開") +
            btn("versus", "比較") +
            btn("remove", "削除")
          : "<p>保存案はありません。</p>") +
        btn("put", a ? "現在の B で上書き" : "現在の B を保存") +
        btn("share", "共有内容を確認"),
    );
    if (a) {
      on("restore", () => {
        update(a);
        dialog.close();
      });
      on("versus", () => compare(a));
      on("remove", async () => {
        try {
          await db("delete");
          vault();
        } catch {
          rejectSave();
        }
      });
    }
    on("put", async () => {
      try {
        await db("put", s);
        vault();
      } catch {
        rejectSave();
      }
    });
    on("share", () =>
      exportText(
        "共有テスト・送信なし",
        "検索語・主題・入力文なし。履歴に残る可能性があります。\n#shot=" +
          encodeURIComponent(JSON.stringify(state(s))),
      ),
    );
  } catch {
    rejectSave();
  }
}
function rejectSave() {
  modal(
    "保存領域を利用できません",
    "作業中の値は維持しています。" + btn("manual", "制作指示を取得"),
  );
  on("manual", $("carry").onclick);
}
on("stash", vault);
on("save", vault);
function pine() {
  function art(x, y) {
    return (
      '<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#e3d9bf"/><circle cx="66" cy="58" r="32" fill="#ce6140"/><g transform="translate(' +
      x +
      " " +
      y +
      ')"><path fill="#283b36" d="M-8 85Q4 63 -5 32L-27 8 -4 22 2 -6 5 25 31 5 6 35Q11 65 3 85Z"/>' +
      [
        [-24, 5],
        [21, 4],
        [2, -7],
        [-9, 0],
        [34, 11],
        [-37, 13],
      ]
        .map(
          ([a, b]) =>
            '<ellipse fill="#1b4941" cx="' +
            a +
            '" cy="' +
            b +
            '" rx="23" ry="10"/>',
        )
        .join("") +
      '</g><path class="guide" stroke="white" d="M100 0V200M200 0V200M0 66.67H300M0 133.33H300"/></svg>'
    );
  }
  pairs("堤防の一本松", "右上交点", "中央", art(200, 200 / 3), art(150, 100));
  html(
    "extra",
    "<p>C-001　三分割法・未検証の草稿。樹冠中心は右上交点から左に幅の16.7%、下に高さの16.7%。寸法と背景色は同じ。どちらに余白を感じますか？</p>",
  );
  field("extra", "ガイド", 0, 100, 1, "%", 100, (v) =>
    dialog
      .querySelectorAll(".guide")
      .forEach((e) => (e.style.opacity = v / 100)),
  );
}
function type() {
  let sample =
    "<div class=sheet><h3>渡船　乗船案内</h3><p>最終便は19:40。Gate Bには、まだ灯りがある。海風の強い日は、桟橋の手前でお待ちください。乗船券の番号を係員にお見せください。FERRY202612120001</p></div>";
  pairs("行間と折り返し", "行高 1.8", "行高を調整", sample, sample);
  let line = 1.8;
  for (let e of dialog.querySelectorAll(".sheet p"))
    e.style.cssText = "font-size:17px;line-height:1.8";
  field("extra", "B 行高", 1.2, 2.4, 0.1, "", line, (v) => {
    line = v;
    $("right").querySelector("p").style.lineHeight = v;
  });
  $("extra").insertAdjacentHTML(
    "beforeend",
    "<p>行高だけを変えて、次の行の先頭を探しやすいか確認。文字数の多い番号の分断は行間では直りません。</p>" +
      btn("css", "CSS を取得"),
  );
  on("css", () =>
    exportText(
      "本文 CSS",
      "/* tool-japanese-typography v1　行高 1.8 → " +
        line +
        "　折返しを確認 */\np { font-size: 17px; line-height: " +
        line +
        "; overflow-wrap: anywhere; }",
    ),
  );
}
function validation() {
  modal(
    "乗船端末　/　入力例",
    '<p>失敗したら、どこをどう直せますか？</p><div class=sheet id=terminal><label for=code>便名</label><input id=code type=text value=AB12 aria-describedby="feedback rule"><div id=feedback role=status></div></div><p id=rule>便名は英字2字と数字3桁です。例 AB123</p>' +
      btn("bad", "問題例") +
      btn("good", "改善例") +
      btn("reset", "初期") +
      btn("focus", "フォーカス") +
      btn("err", "エラー") +
      btn("ok", "正常") +
      btn("off", "無効") +
      btn("dark", "明暗") +
      btn("narrow", "幅") +
      "<p>赤枠だけでは修正する桁が分かりません。架空例・動きなし。送信も保存もしません。</p>",
  );
  let e = $("code"),
    bad = true;
  function check() {
    let ok = /^[a-zA-Z]{2}[0-9]{3}$/.test(e.value);
    e.setAttribute("aria-invalid", !ok);
    e.style.borderColor = ok ? "#60978c" : "#d54a43";
    write(
      "feedback",
      ok ? "✓ 形式が一致" : bad ? "エラー" : "！ " + $("rule").textContent,
    );
  }
  e.onblur = check;
  on("bad", () => {
    bad = true;
    check();
  });
  on("good", () => {
    bad = false;
    check();
  });
  on("focus", () => {
    e.disabled = false;
    e.focus();
  });
  on("reset", () => {
    e.disabled = false;
    e.value = "";
    e.removeAttribute("aria-invalid");
    write("feedback", "");
    e.style.borderColor = "";
  });
  on("err", () => {
    e.disabled = false;
    e.value = "AB12";
    check();
  });
  on("ok", () => {
    e.disabled = false;
    e.value = "AB123";
    check();
  });
  on("off", () => (e.disabled = !e.disabled));
  on("dark", () => $("terminal").classList.toggle("sheet"));
  on("narrow", () => {
    let st = $("terminal").style;
    st.width = st.width ? "" : "70%";
  });
  check();
}
const pages = {
  "C-001": pine,
  "inline-validation": validation,
  "tool-japanese-typography": type,
  "idea-color-01": () =>
    modal(
      "モノクローム配色",
      "草稿・根拠未確認。乗船案内を同系色で組むときの明度差を考える例。Creative Hut Academy「Colour Schemes: Complementary, Analogous, Triadic」は色相環の組み合わせについての部分資料。単色での可読性の保証には使えません。転載条件は別途確認。",
    ),
  "tool-markdown-editor": () =>
    modal(
      "Markdown エディター",
      "企画・採用未定。編集とプレビューの構想です。この試作では使用できません。",
    ),
  speed: () =>
    modal(
      "疾走感",
      "C-005 ／ A-015 ／ P-014 ／ retro-futurism。横から見た走者の前傾に斜線を沿わせ、移動方向へ目を導く仮説。図解は未検証。",
    ),
};
function route() {
  let key;
  try {
    key = decodeURIComponent(location.hash.slice(1));
  } catch {
    write("notice", "無効な文字列です。");
    return;
  }
  if (Object.hasOwn(pages, key)) pages[key]();
  else if (key === "list") list();
  else if (key.startsWith("shot=")) {
    try {
      let a = JSON.parse(key.slice(5)),
        vals = [a.distanceM, a.verticalDeg, a.heightM, a.offsetM, a.pitchDeg];
      if (
        a.schema !== 1 ||
        a.scene !== "harbor-1" ||
        !vals.every(
          (v, i) =>
            Number.isFinite(v) && v >= fields[i][1] && v <= fields[i][2],
        )
      )
        throw Error();
      update(vals);
      dialog.close();
    } catch {
      write("notice", "未知版または範囲外。条件を維持しました。");
    }
  } else if (key) modal("試作対象外", "未対応の項目です。");
  else dialog.close();
}
window.onhashchange = route;
function list() {
  modal(
    "目次",
    "<div id=links>" +
      [
        "堤防の一本松　/　三分割法",
        "端末　/　入力エラー",
        "紙面　/　日本語組版",
        "資料　/　モノクローム配色",
        "企画　/　Markdown",
        "印象　/　疾走感",
      ]
        .map((n, i) => btn("link" + i, n))
        .join("") +
      '</div><h3>内部索引</h3><input type=text id=q aria-label="IDまたは名称" placeholder="ID・名称">' +
      btn("clear", "解除") +
      "<div id=hits></div>",
  );
  function go(id) {
    if (location.hash === "#" + id) route();
    else location.hash = id;
  }
  Object.keys(pages).forEach((id, i) => on("link" + i, () => go(id)));
  let q = $("q");
  fetch("./index.json")
    .then((r) => r.json())
    .then(({ items, aliases }) => {
      if (q !== $("q")) return;
      const norm = (t) => t.normalize("NFKC").toLowerCase();
      q.oninput = () => {
        let k = norm(q.value),
          alias = aliases[k.toUpperCase()];
        let found = items.filter((a) =>
          alias ? a[0] === alias : norm(a.join(" ")).includes(k),
        );
        write("hits", found.length + " 件");
        for (let a of found) {
          let e = document.createElement("button");
          e.textContent = a.join(" · ");
          e.onclick = () => go(a[0]);
          $("hits").append(e);
        }
      };
      on("clear", () => {
        q.value = "";
        q.oninput();
      });
      q.oninput();
    })
    .catch(() => {
      if (q === $("q")) {
        html("hits", "索引の取得失敗" + btn("retry", "再試行"));
        on("retry", list);
      }
    });
}
on("list", () => {
  if (location.hash === "#list") list();
  else location.hash = "list";
});
dialog.onclose = () => {
  if (location.hash && !location.hash.startsWith("#shot="))
    history.replaceState(null, "", location.pathname + location.search);
};
route();
let spin;
$("floor").onpointerdown = (e) => {
  if (!gpu || side || e.target.closest("button")) return;
  $("floor").setPointerCapture(e.pointerId);
  spin = [e.clientX, angle];
};
$("floor").onpointermove = (e) => {
  if (!spin) return;
  angle = clip(
    spin[1] - (e.clientX - spin[0]) / $("floor").clientWidth,
    25 * rad,
    70 * rad,
  );
  orbit.forEach((el) => (el.value = Math.round(angle / rad)));
  render();
};
$("floor").onlostpointercapture = () => (spin = null);
