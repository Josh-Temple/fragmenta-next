import { art, base, angle, rad } from "./art.mjs";
const $ = (id) => document.getElementById(id),
  on = (id, fn, event = "click") => $(id)?.addEventListener(event, fn);
const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  tune: "M3 7h6m4 0h8M3 17h11m4 0h3M9 4h4v6H9zM14 14h4v6h-4z",
  compare: "M10 4H3v16h7zM14 4h7v16h-7z",
  export: "M5 10v10h14V10M12 15V2M7 7l5-5 5 5",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
  grid: "M4 4H20V20H4ZM9 4v16M15 4v16M4 9h16M4 15h16",
  arrow: "M3 12H21M14 5l7 7-7 7",
  eye: "M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
};
const icon = (name) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.i)));
const list = [
  ["harbor", "渡し場", "遠近感と画角"],
  ["C-001", "堤防の一本松", "三分割法"],
  ["inline-validation", "便名の訂正", "入力欄のエラー表示"],
  ["tool-japanese-typography", "最終便", "日本語組版"],
  ["idea-color-01", "モノクローム配色", "草稿"],
  ["tool-markdown-editor", "Markdownエディター", "企画"],
];
const fields = {
  d: ["撮影距離", 2, 36, 0.1, "m"],
  v: ["垂直画角", 12, 90, 0.5, "°"],
  x: ["左右", -4, 4, 0.1, "m"],
  y: ["高さ", 0.2, 4, 0.1, "m"],
  p: ["仰角", -30, 30, 1, "°"],
  cut: ["境界", 0, 100, 1, "%"],
  guide: ["三分割線", 0, 100, 1, "%"],
  lh: ["行高", 1.2, 2.4, 0.1, "倍"],
  size: ["文字サイズ", 12, 32, 1, "px"],
  space: ["字間", -0.05, 0.2, 0.01, "em"],
  width: ["本文幅", 12, 48, 1, "em"],
  spacing: ["要素の間隔", 8, 28, 1, "px"],
  radius: ["角の丸み", 0, 24, 1, "px"],
};
let cam = { ...base },
  idx = 0,
  tab = 0,
  mode = 1,
  cut = 50,
  guide = 0,
  center = true,
  lock = false,
  mono = false,
  zoom = 100,
  version = 0,
  saved,
  searchData,
  query = "",
  generation = 0,
  compareSaved = false;
let type = { lh: 1.8, size: 17, space: 0, width: 32 },
  form = { spacing: 16, radius: 12 };
const fmt = (n) => +n.toFixed(2),
  announce = (s) => ($("live").textContent = s),
  dialog = document.querySelector("dialog");
function modal(title, html) {
  $("heading").textContent = title;
  $("body").innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
on("close", () => dialog.close());
function seg(id, labels, value) {
  return (
    '<div class="seg" id="' +
    id +
    '">' +
    labels
      .map(
        (t, i) =>
          '<button aria-pressed="' + (value === i) + '">' + t + "</button>",
      )
      .join("") +
    "</div>"
  );
}
function bindSeg(id, fn) {
  Array.from($(id).children).forEach(
    (b, i) =>
      (b.onclick = () => {
        mark(id, i);
        fn(i);
      }),
  );
}
function mark(id, i) {
  Array.from($(id).children).forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
}
function slider(key) {
  let [name, min, max, step, u] = fields[key],
    attr = ' min="' + min + '" max="' + max + '" step="' + step + '"';
  return (
    '<div class="measure row"><label for="' +
    key +
    '">' +
    name +
    '</label><span><input id="' +
    key +
    'N" aria-label="' +
    name +
    "の数値 " +
    u +
    '" type="number" required' +
    attr +
    "> " +
    u +
    '</span></div><input type="range" id="' +
    key +
    '"' +
    attr +
    '><div class="row extents"><span>' +
    min +
    u +
    "</span><span>" +
    max +
    u +
    "</span></div>"
  );
}
function set(key, val) {
  if (!$(key)) return;
  $(key).value = val;
  let n = $(key + "N");
  if (key === "v") n.step = Number.isInteger(val * 2) ? 0.5 : "any";
  n.value = fmt(val);
  $(key).setAttribute("aria-valuetext", fmt(val) + fields[key][4]);
}
function wire(keys, state, fn) {
  for (let key of keys) {
    set(key, state[key]);
    for (let id of [key, key + "N"]) {
      on(
        id,
        (e) => {
          let el = e.target;
          if (!el.validity.valid) {
            announce(
              fields[key][0] +
                "は" +
                fields[key][1] +
                "から" +
                fields[key][2] +
                "の範囲です。元の値に戻しました",
            );
            el.reportValidity();
            set(key, state[key]);
            return;
          }
          state[key] = el.valueAsNumber;
          set(key, state[key]);
          fn(key);
        },
        id === key ? "input" : "change",
      );
      on(
        id,
        () =>
          announce(
            $("result")?.textContent ||
              fields[key][0] + state[key] + fields[key][4],
          ),
        "change",
      );
    }
  }
}
function diagram(c) {
  let w = Math.tan((c.v * rad) / 2),
    s = Math.min(285 / (c.d + 12), 54 / (1.5 * w * (c.d + 12) + Math.abs(c.x))),
    x = 42 + c.d * s,
    end = x + 12 * s,
    y = 72 + c.x * s,
    h = (c.d + 12) * s * 1.5 * w;
  let offset = (348 - end) / 2;
  return `<svg viewBox="0 0 400 145" role="img" aria-label="俯瞰図。カメラから人物まで${c.d}m、対岸まで${c.d + 12}m。水平画角${fmt((2 * Math.atan(1.5 * w)) / rad)}度"><defs><pattern id="dots" patternUnits="userSpaceOnUse" width="10" height="10"><circle cx="1" cy="1" r=".75" fill="#90acc7"/></pattern></defs><rect width="400" height="145" fill="url(#dots)"/><g transform="translate(${offset} 0)"><path d="M42 ${y}L${end} ${y - h}v${2 * h}Z" fill="#c4dcfe" stroke="#235fce"/><path d="M42 ${y}H${end}" stroke="#194fbe" stroke-dasharray="4 4"/><g fill="#163f93"><rect x="23" y="${y - 8}" width="17" height="16" rx="2"/><path d="M39 ${y - 3}l8 -5v16l-8 -5Z"/><circle cx="${x}" cy="72" r="6"/><rect x="${end - 4}" y="22" width="8" height="100"/><g font-size="12" text-anchor="middle"><text x="${29 - offset}" y="21">俯瞰</text><text x="${x}" y="56">人物</text><text x="${end + 24}" y="76">対岸</text><text x="${(42 + x) / 2}" y="134">${c.d} m</text><text x="${(x + end) / 2}" y="134">12 m</text></g></g></g></svg>`;
}
function side(c) {
  let s = 270 / (c.d + 12),
    y = 90 - c.y * s;
  return `<svg viewBox="0 0 380 120" role="img" aria-label="側面 高さ${c.y}m 仰角${c.p}度"><path stroke="currentColor" d="M20 90H340M${30 + c.d * s} 90v${-1.8 * s}M30 ${y}L300 ${y - 270 * Math.tan(rad * c.p)}"/><circle cx="30" cy="${y}" r="5"/><text x="20" y="111">側面　高さ ${c.y} m　仰角 ${c.p}°</text></svg>`;
}
const metrics = (c) => [
  c.d,
  c.v,
  c.x,
  c.y,
  c.p,
  (100 * 0.9) / (c.d * Math.tan((c.v * rad) / 2)),
  (18 * Math.tan(20 * rad)) / ((c.d + 12) * Math.tan((c.v * rad) / 2)),
];
const aligned = (c) => c.x === 0 && c.y === 0.9 && !c.p;
function summary(c) {
  return (
    "距離 " +
    c.d +
    " m、垂直画角 " +
    fmt(c.v) +
    "°、左右 " +
    c.x +
    " m、高さ " +
    c.y +
    " m、仰角 " +
    c.p +
    "°"
  );
}
function result(c) {
  let m = metrics(c);
  return aligned(c)
    ? "人物高 " + fmt(m[5]) + "%　倉庫幅 " + fmt(m[6]) + "倍（A比）"
    : "基準軸外のため倍率判定を保留";
}
function stage() {
  return `<section class="stage"><div class="frame" role="group" aria-label="${idx ? "平原の一本松" : "黒い岸壁に赤い鞄の人物。海の向こうに白い船室と倉庫"}"><div id="a">${art(base, idx, 0, false)}</div><div id="b"></div><span id="seam" hidden><span id="grip" aria-hidden="true">↔</span></span>${idx ? "" : '<button id="target" aria-label="対岸の倉庫を選び、幅を逆算"></button>'}</div>
<div class="row tools">${seg("mode", ["A 基準", "B 編集", "並置", "境界"], mode)}<div class="actions"><button id="guides" aria-label="補助線" aria-pressed="${!!guide}">${icon("grid")}補助線</button><button id="reset" aria-label="初期化">${icon("reset")}初期化</button></div></div>
<div id="boundary">${slider("cut")}<div class="row"><button id="left">0% にする</button><button id="right">100% にする</button></div></div></section>`;
}
function lesson() {
  $("lesson").innerHTML =
    stage() +
    `<aside><div class="tabs" id="tabs">${["条件", "比較", "持ち出す"].map((t, i) => '<button aria-pressed="' + (tab === i) + '">' + icon(["tune", "compare", "export"][i]) + t + "</button>").join("")}</div><div id="panel"></div></aside>
<section id="under"><div id="desc"></div><details id="display"><summary>表示設定と補助線</summary>${slider("guide")}<label><input id="mono" type="checkbox">無彩色で見る</label>${seg("zoom", ["25%", "50%", "100%"], [25, 50, 100].indexOf(zoom))}</details>
<details><summary>作品の読み方と限界</summary>${idx ? "交点は配置の目安です。中央に置くことで左右の安定を狙う選択もあります。Nikon USA「5 Easy Composition Guidelines」は三分割法の導入です。印象の優劣は未検証。" : "人物の足 (0,0,0)、頭 (0,1.8,0)、対岸 z = −12 m。水平・正面では人物の高さの割合は 1.8 ÷ (2 × 距離 × tan(垂直画角 ÷ 2))。水平画角は 2 atan(1.5 × tan(垂直画角 ÷ 2))。切り絵の面を奥行きごとに投影。傾けたとき面内は近似です。画面外にはみ出す場合もあります。"}</details></section>`;
  $("lesson").firstElementChild.append($("under"));
  bindSeg("mode", (i) => {
    mode = i;
    layout();
    announce(["A 固定", "B 編集", "左 A、右 B", "左 A、右 B"][i]);
  });
  wire(["cut"], { cut }, () => {
    cut = +$("cut").value;
    layout();
  });
  for (let id of ["left", "right"])
    on(id, () => {
      cut = id === "left" ? 0 : 100;
      set("cut", cut);
      layout();
    });
  bindSeg("tabs", (i) => {
    tab = i;
    if (i !== 1) compareSaved = false;
    panel();
  });
  on("target", inverse);
  let grip = $("grip");
  grip.onpointerdown = (e) => grip.setPointerCapture(e.pointerId);
  grip.onpointermove = (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return;
    let rect = $("b").getBoundingClientRect();
    cut = Math.max(
      0,
      Math.min(100, Math.round(((e.clientX - rect.left) * 100) / rect.width)),
    );
    set("cut", cut);
    layout();
  };
  grip.onpointerup = () => announce("左 A、右 B。境界 " + cut + "%");
  on("reset", () => {
    if (!idx) {
      cam = { ...base };
      lock = false;
    }
    center = true;
    guide = idx ? 65 : 0;
    mode = 1;
    cut = 50;
    zoom = 100;
    mono = false;
    tab = 0;
    lesson();
    $("reset").focus();
    announce("初期化しました");
  });
  on("guides", () => {
    guide = guide ? 0 : 80;
    set("guide", guide);
    renderGuide();
  });
  wire(["guide"], { guide }, () => {
    guide = +$("guide").value;
    renderGuide();
  });
  $("mono").checked = mono;
  on("mono", () => {
    mono = $("mono").checked;
    layout();
  });
  bindSeg("zoom", (i) => {
    zoom = [25, 50, 100][i];
    layout();
  });
  panel();
  renderGuide();
}
function renderGuide() {
  for (let id of ["a", "b"])
    $(id).firstElementChild.lastElementChild.setAttribute(
      "opacity",
      guide / 100,
    );
  $("guides").setAttribute("aria-pressed", !!guide);
}
function layout() {
  mark("mode", mode);
  $("boundary").hidden = mode !== 3;
  $("seam").hidden = mode !== 3;
  $("seam").style.left = 50 + ((cut - 50) * zoom) / 100 + "%";
  $("seam").style.height = zoom + "%";
  $("seam").style.top = (100 - zoom) / 2 + "%";
  $("grip").style.left = (cut < 5 ? 17 : cut > 95 ? -17 : 0) + "px";
  if ($("target")) $("target").hidden = mode === 3;
  for (let id of ["a", "b"]) {
    let a = id === "a",
      el = $(id);
    el.hidden = mode === (a ? 1 : 0);
    el.style.transform =
      "translateX(" +
      (mode === 2 ? (a ? -25 : 25) : 0) +
      "%) scale(" +
      zoom / (mode === 2 ? 200 : 100) +
      ")";
    el.style.filter = mono ? "grayscale(1)" : "";
    el.style.clipPath = mode === 3 && !a ? "inset(0 0 0 " + cut + "%)" : "";
  }
  $("a").style.borderRight = mode === 2 ? "3px solid white" : "";
  $("b").style.borderLeft = mode === 2 ? "3px solid white" : "";
  document.querySelector(".frame").style.background =
    mode === 2 ? "#f8f7f2" : "#dae4eb";
}
function paint() {
  version++;
  $("lesson").dataset.version = version;
  let root = $("b").firstElementChild;
  if (root && !idx) art(cam, false, guide, center, root);
  else $("b").innerHTML = art(cam, idx, guide, center);
  layout();
  if (tab === 2 && !idx && $("export")) refreshExport();
  let r = idx
    ? "交点からの差　横 " + (center ? "−16.67%・縦 +16.67%" : "0%・縦 0%")
    : result(cam);
  $("desc").innerHTML = idx
    ? "<p>草稿・未検証　C-001<br>A 固定　右上の交点（⅔, ⅓）<br>B 編集　" +
      (center ? "中央" : "右上の交点") +
      "</p>"
    : "<p><b>A 固定</b>　6 m ・ 40°　 <b>B 編集</b>　" +
      cam.d +
      " m ・ " +
      fmt(cam.v) +
      "°</p><small>A・B の左右／高さ／仰角　<br>A　0 m ／ 0.9 m ／ 0°　　B　" +
      cam.x +
      " m ／ " +
      cam.y +
      " m ／ " +
      cam.p +
      "°<br>更新 " +
      version +
      "</small>";
  $("result").textContent = r;
  if (idx) return;
  if ($("plan")) {
    $("plan").innerHTML = diagram(cam);
    $("side").innerHTML = side(cam);
    for (let k in cam) set(k, cam[k]);
    $("lock").checked = lock;
    $("lock").disabled = !aligned(cam);
    for (let k of ["v", "x", "p", "y"])
      for (let id of [k, k + "N"]) $(id).disabled = lock;
    $("limit").textContent = lock
      ? "連動範囲 2.2〜20.7 m。範囲外では限界位置に止まります。"
      : aligned(cam)
        ? ""
        : "左右 0 m・高さ 0.9 m・仰角 0° に戻すと固定できます。";
  }
}
function edit(key) {
  if (key === "v") {
    cam.v = Math.round(cam.v * 2) / 2;
  }
  if (lock) {
    cam.d = Math.min(20.7, Math.max(2.2, cam.d));
    cam.v = angle(cam.d);
  }
  if (mode === 0) mode = 1;
  paint();
}
function inverse() {
  modal(
    "対岸の倉庫を1.5倍に",
    `<p>A を出発点に、どちらを残す？</p><button class="primary wide" id="person">人物高を保つ　12 m ／ 20.63°</button><button class="outline wide" id="position">位置を保つ　6 m ／ ${fmt(angle(9))}°</button><p>位置を保つと人物も1.5倍。正面の面だけを扱い、斜面や隠れた物は対象外です。選ぶと B を置き換えます。</p>`,
  );
  on("person", () => preset(3));
  on("position", () => preset(4));
}
function preset(i) {
  dialog.close();
  Object.assign(cam, base, {
    d: [6, 12, 6, 12, 6][i],
    v: [40, 40, angle(12), angle(12), angle(9)][i],
  });
  lock = i === 3;
  mode = 1;
  paint();
  if (tab === 1) differences();
  if ($("message"))
    $("message").textContent =
      "条件を変更しました。取得前に現在値を確認してください。";
  announce(summary(cam) + result(cam));
}
function refreshExport() {
  output(
    "export",
    "固定　3:2、人物高 1.8 m、対岸 z = −12 m。\nA　" +
      summary(base) +
      "\nB　" +
      summary(cam) +
      "（垂直画角の計算値 " +
      cam.v +
      "°）\n差分　" +
      delta(base) +
      "\n" +
      result(cam) +
      "\n回避　人物の拡縮による補正。",
    "水平な岸壁で位置→画角の順に設定し、人物高と倉庫幅を確認。",
  );
}
function panel() {
  if (idx) {
    $("panel").innerHTML =
      "<h2>木を中央に移すと、余白はどう変わる？</h2><p>背景・木の寸法・色を固定し、樹冠の中心だけを移します。</p>" +
      seg("tree", ["右上の交点", "中央"], +center) +
      '<p id="result"></p><p>草稿・未検証。幅と高さに対する交点からの差を表示。</p><div id="extra"></div>';
    bindSeg("tree", (i) => {
      center = !!i;
      mode = 1;
      paint();
      treeExtra();
      announce($("result").textContent);
    });
    paint();
    treeExtra();
    return;
  }
  if (tab === 0) {
    $("panel").innerHTML =
      `<h2>人物の大きさを変えずに、<br>対岸の倉庫を大きくするには？</h2><div class="controls"><div class="diagram" id="plan"></div><div>${slider("d")}${slider("v")}<label><input id="lock" type="checkbox">人物の大きさを固定する</label><small id="limit"></small></div></div>
<button class="primary wide" id="solve">倉庫を1.5倍にする ${icon("arrow")}</button><p id="result"></p><details><summary>左右・高さ・仰角</summary><div id="side" class="diagram"></div>${["x", "y", "p"].map(slider).join("")}</details>`;
    wire(Object.keys(cam), cam, edit);
    on("lock", () => {
      lock = $("lock").checked;
      edit();
      announce(
        lock
          ? "A の人物高に固定。" + summary(cam)
          : "固定を解除。" + summary(cam),
      );
    });
    on("solve", inverse);
  } else if (tab === 1) {
    $("panel").innerHTML =
      '<h2>何を動かすと、どう写る？</h2><div class="actions">' +
      ["初期", "距離だけ", "画角だけ", "両方"]
        .map(
          (t, i) =>
            '<button class="outline" id="pre' + i + '">' + t + "</button>",
        )
        .join("") +
      '</div><p id="result"></p><div id="diff"></div><p>距離を倍にすると人物高は半分。画角だけを狭めると両方が拡大します。離れてから画角を狭めると、遠い倉庫のほうが相対的に大きく写ります。</p><details><summary>応用問題を試す</summary>手前に小さな標識、奥に駅舎。距離だけを倍にすると標識はどうなる？ 元の高さに戻すには？<details><summary>予測してから答えを見る</summary>標識の高さは半分。画角を狭めると元の高さに戻せます。</details></details>';
    for (let i = 0; i < 4; i++) on("pre" + i, () => preset(i));
    differences();
  } else {
    $("panel").innerHTML =
      '<h2>B の撮影条件</h2><p id="result"></p><button class="primary wide" id="save">' +
      icon("bookmark") +
      'この端末に保存</button><button class="outline wide" id="share">共有内容を確認</button><p role="status" id="message"></p><div id="export"></div>';
    on("save", save);
    on("share", () =>
      modal(
        "共有前の確認",
        '<p>試験用文字列のみ。検索語・入力文・画像を含みません。送信しません。</p><textarea readonly aria-label="共有内容">' +
          JSON.stringify({ schema: 1, scene: "harbor-1", camera: cam, lock }) +
          "</textarea>",
      ),
    );
  }
  paint();
}
function treeExtra() {
  $("extra").innerHTML = "";
  if (tab === 1) {
    mode = 2;
    layout();
    $("extra").textContent = "中央では左右の余白が等しくなります。";
  }
  if (tab === 2)
    output(
      "extra",
      "A (2/3, 1/3) → B " +
        (center ? "(1/2, 1/2)" : "(2/3, 1/3)") +
        "。樹冠中心を指定。",
      "左上を原点に、寸法と背景の一致を確認。",
    );
}
function delta(ref) {
  return (
    Object.keys(base)
      .filter((k) => ref[k] !== cam[k])
      .map(
        (k) =>
          fields[k][0] +
          (cam[k] > ref[k] ? "+" : "") +
          fmt(cam[k] - ref[k]) +
          fields[k][4],
      )
      .join("、") || "変更なし"
  );
}
function differences() {
  let ref = compareSaved && saved ? saved.camera : base;
  $("diff").innerHTML =
    "<table><tr><th>条件</th><th>" +
    (ref === base ? "A 固定" : "保存案") +
    "</th><th>B 編集</th></tr>" +
    Object.keys(base)
      .map(
        (k) =>
          "<tr><td>" +
          fields[k][0] +
          "</td><td>" +
          fmt(ref[k]) +
          fields[k][4] +
          "</td><td>" +
          fmt(cam[k]) +
          fields[k][4] +
          "</td></tr>",
      )
      .join("") +
    "</table><p>差分　" +
    delta(ref) +
    "</p>";
}
function output(id, value, note) {
  let expanded = $(id).querySelector("details")?.open;
  $(id).innerHTML =
    "<details><summary>制作指示を手動で取得</summary><p>試作 D・版 1 ／ 外部依存なし。" +
    note +
    ' 取得対象は生成設定と自作説明のみ。図版・原資料・ブランドは対象外。再配布許諾は未確認。</p><textarea readonly aria-label="取得用の全文"></textarea><button class="outline" id="select">全文を選択</button></details>';
  if (expanded) $(id).querySelector("details").open = true;
  let t = $(id).querySelector("textarea");
  t.value = value;
  on("select", () => {
    t.focus();
    t.select();
  });
}
function transaction(action, value) {
  return new Promise((resolve, reject) => {
    let req = indexedDB.open("fragmenta-04d", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("conditions");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      let db = req.result,
        t = db.transaction(
          "conditions",
          action === "get" ? "readonly" : "readwrite",
        ),
        s = t.objectStore("conditions");
      let r = action === "put" ? s.put(value, "B") : s[action]("B");
      t.oncomplete = () => {
        db.close();
        resolve(r.result);
      };
      t.onabort = () => {
        db.close();
        reject(t.error);
      };
    };
  });
}
function count() {
  $("count").textContent = saved ? "1" : "";
}
async function save() {
  let next = { schema: 1, name: "渡し場", camera: { ...cam }, lock };
  if (storageError) {
    $("message").textContent =
      "既存の保存を確認できないため書き込めません。制作指示を手動で取得してください。";
    return;
  }
  if (
    saved &&
    !confirm(
      "保存中の1件を置き換えますか？\n" +
        delta(saved.camera) +
        (saved.lock !== lock ? " ／ 固定の変更" : ""),
    )
  )
    return;
  let m = $("message");
  try {
    await transaction("put", next);
    saved = next;
    count();
    m.textContent = "保存しました。保存箱から比較・再開できます。";
  } catch {
    m.textContent = "保存できません。制作指示を手動で取得してください。";
  }
}
function valid(s) {
  return (
    s?.schema === 1 &&
    typeof s.lock === "boolean" &&
    s.camera &&
    Object.keys(base).every(
      (k) =>
        Number.isFinite(s.camera[k]) &&
        s.camera[k] >= fields[k][1] &&
        s.camera[k] <= fields[k][2],
    ) &&
    Object.keys(s.camera).length === 5 &&
    (!s.lock || (aligned(s.camera) && s.camera.v === angle(s.camera.d)))
  );
}
let storageError = false;
async function read() {
  try {
    let s = await transaction("get");
    if (s && !valid(s)) throw Error();
    saved = s;
    storageError = false;
    count();
  } catch {
    storageError = true;
  }
}
on("shelf", async () => {
  await read();
  modal(
    "保存箱",
    storageError
      ? "保存を読み出せません。端末の設定を確認してください。"
      : !saved
        ? "まだ保存されていません。渡し場の「持ち出す」から B を保存できます。"
        : "<h3>渡し場 ／ B</h3><p>" +
          summary(saved.camera) +
          (saved.lock ? " ／ 人物固定" : "") +
          "</p><p>現在の B との差　" +
          delta(saved.camera) +
          '</p><button id="resume" class="primary">再開</button><button id="versus">現在の B と比較</button><button id="delete">削除</button>',
  );
  function open(compare) {
    dialog.close();
    compareSaved = compare;
    tab = compare ? 1 : 0;
    mode = 1;
    if (!compare) {
      cam = { ...saved.camera };
      lock = saved.lock;
    }
    if (idx) {
      idx = 0;
      location.hash = "harbor";
    } else {
      lesson();
      $("title").focus();
    }
  }
  on("resume", () => open(false));
  on("versus", () => open(true));
  on("delete", async () => {
    try {
      await transaction("delete");
      saved = null;
      compareSaved = false;
      count();
      $("body").textContent = "削除しました。";
      if (!idx && tab === 1) differences();
    } catch {
      $("body").textContent = "削除できません。保存内容はそのままです。";
    }
  });
});
read();
function validation() {
  let bad = location.hash.endsWith("/error"),
    state = bad ? 2 : 0;
  $("lesson").innerHTML =
    `<section class="paper"><div class="micro">BOARDING PASS　 /　 01</div><h2>乗船する便を選ぶ</h2><div id="demo"><label for="flight">便名</label><input id="flight" autocomplete="off" spellcheck="false" aria-describedby="hint help"><div id="hint" role="status"></div><button class="primary" id="check">確認</button></div><p id="help">教材の補足　便名は英字2字と数字3桁です。例 AB123</p><p>架空の入力です。送信・保存しません。</p></section>
<aside><h2>どこを直せばよいか、伝わる？</h2>${seg("quality", ["修正例", "問題例"], +bad)}<p>赤枠だけでは誤りの場所や直し方が伝わりません。欄を離れたときの案内と、再入力後の変化を見比べてください。</p><div class="actions" id="states">${["初期", "フォーカス", "エラー", "正常", "無効"].map((t) => '<button class="outline">' + t + "</button>").join("")}</div>
<label><input id="narrow" type="checkbox">狭い幅</label><label><input id="dark" type="checkbox">暗い背景</label><label><input id="still" type="checkbox">動きを抑える</label>${slider("spacing")}${slider("radius")}<p>入力例の比較は試作で、訂正率は未検証です。</p><div id="take"></div><a href="#tool-japanese-typography">次へ　日本語の行間を試す →</a></aside>`;
  let input = $("flight"),
    demo = $("demo");
  $("still").checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show() {
    mark("states", state);
    demo.className =
      ["", "focus", "error", "valid", ""][state] +
      ($("dark").checked ? " dark" : "") +
      ($("still").checked ? " still" : "");
    demo.style.maxWidth = $("narrow").checked ? "264px" : "100%";
    input.disabled = $("check").disabled = state === 4;
    input.setAttribute("aria-invalid", state === 2);
    $("hint").textContent =
      state === 2
        ? bad
          ? "正しくありません"
          : "！ 便名は英字2字と数字3桁です。例 AB123"
        : state === 3
          ? "✓ 形式が合っています"
          : bad
            ? ""
            : "英字2字と数字3桁";
    input.style.borderRadius = form.radius + "px";
    $("hint").style.marginBlock = form.spacing + "px";
    output(
      "take",
      "間隔 " +
        form.spacing +
        "px ／ 角丸 " +
        form.radius +
        "px。欄を離れたら、誤りを記号と修正例で示す。",
      "ラベルと案内を関連付け、入力が残るか確認。",
    );
  }
  function play(i) {
    state = i;
    input.value = ["", "AB", "AB12", "AB123", "AB12"][i];
    show();
    if (i === 1) input.focus();
  }
  function check() {
    state = /^[a-z]{2}[0-9]{3}$/i.test(input.value) ? 3 : 2;
    show();
  }
  on("flight", check, "blur");
  on("check", check);
  bindSeg("quality", (i) => {
    bad = !!i;
    show();
  });
  bindSeg("states", play);
  for (let k of ["dark", "narrow", "still"]) on(k, show);
  wire(Object.keys(form), form, show);
  play(state);
}
function typography() {
  $("lesson").innerHTML =
    `<section class="paper"><div class="micro">FERRY JOURNAL　 /　 19:40</div><h2 id="headline">対岸の灯り</h2><p id="copy"></p><a href="#inline-validation/error">乗船前に便名を確認する →</a></section><aside><h2>次の行の頭に、目が戻れる？</h2><p>行間を詰めたり広げたりして、数字の途中の折返しや句読点を観察します。</p>${Object.keys(type).map(slider).join("")}<label for="face">和文書体</label><select id="face"><option>明朝</option><option>ゴシック</option></select><label for="latin">欧文書体</label><select id="latin"><option>Georgia</option><option>Arial</option></select><label for="head">見出し</label><input id="head" value="対岸の灯り"><label for="text">本文（取得対象外）</label><textarea id="text">最終便は19:40。Gate Bには、まだ灯りがある。対岸を行く船がゆっくりと向きを変えた。手元の乗船券には、FERRY20261212PORTSIDE1940B と細い文字で印刷されている。波が鈍く光るたびに、遠くの倉庫の輪郭が少しずつ薄れていく。</textarea><p id="result"></p><p>広すぎる行間は段落のまとまりを弱めることがあります。読み心地は自己評価です。代替書体や端末幅でも改行は変わります。</p><div id="take"></div></aside>`;
  let copy = $("copy");
  function apply() {
    copy.textContent = $("text").value;
    $("headline").textContent = $("head").value;
    let font =
      $("latin").value +
      ", " +
      ($("face").selectedIndex
        ? "sans-serif"
        : '"Yu Mincho", "Noto Serif CJK JP", serif');
    let css =
      "font-family: " +
      font +
      "; font-size: " +
      type.size +
      "px; line-height: " +
      type.lh +
      "; letter-spacing: " +
      type.space +
      "em; width: " +
      type.width +
      "em; max-width: 100%; overflow-wrap: anywhere;";
    copy.style.cssText = css;
    $("result").textContent =
      "初期行高 1.8 → " +
      type.lh +
      " ／ 実効幅 " +
      fmt(copy.offsetWidth / type.size) +
      " em";
    output("take", "p { " + css + " }", "本文に適用し、数字と行末を再確認。");
  }
  wire(Object.keys(type), type, apply);
  for (let id of ["face", "latin", "head", "text"]) on(id, apply, "input");
  apply();
}
function route() {
  dialog.close();
  let id = location.hash.slice(1) || "harbor";
  let previous = idx;
  idx = list.findIndex(
    (x) =>
      x[0] === (id === "inline-validation/error" ? "inline-validation" : id),
  );
  if (previous === 1) {
    tab = 0;
    mode = 1;
  }
  let meta = list[idx] || [id, "試作対象外", "索引"];
  $("title").textContent = meta[1];
  document.title = meta[1] + " ｜ Fragmenta";
  $("category").textContent = meta[2];
  $("kicker").textContent =
    idx < 0 ? "INDEX" : "STUDY　0" + (idx + 1) + "　/　06";
  if (idx === 0 || idx === 1) {
    if (idx === 1) {
      tab = 0;
      guide = 65;
      mode = 1;
    } else guide = 0;
    lesson();
  } else if (idx === 2) validation();
  else if (idx === 3) typography();
  else {
    $("lesson").innerHTML =
      idx === 4
        ? `<article class="paper"><div class="micro">idea-color-01　／　草稿・根拠未確認</div><h2>色数を絞ると、階層は残る？</h2><div style="display:flex;height:110px">${["222", "555", "888", "bbb", "eee"].map((x) => '<div style="flex:1;background:#' + x + '"></div>').join("")}</div><p>管理画面や編集記事で、見出しと本文に明度差をつけてみる。差が小さければ役割が埋もれる可能性もあります。</p></article><aside><h2>資料が扱う範囲</h2><p>Creative Hut Academy<br>Colour Schemes: Complementary, Analogous, Triadic</p><p>色相環を使った配色の組み合わせを扱う資料です。対応は一部で、上記の応用例や読みやすさの効果は独立に確認していません。参考資料の転載許諾は含みません。</p></aside>`
        : idx === 5
          ? '<article class="paper"><div class="micro">tool-markdown-editor　／　企画・利用不可</div><h2>編集しながら、仕上がりを確認できるか？</h2><p>記事やメモ、手順書の執筆中に整形結果を確認する構想です。採用は未定です。入力・プレビュー機能はありません。</p><a href="#tool-japanese-typography">利用できる組版教材へ →</a></article>'
          : "<p>この項目は未制作、または無効なIDです。</p>";
    $("lesson").insertAdjacentHTML(
      "beforeend",
      '<button class="outline" id="again">教材一覧に戻る</button>',
    );
    on("again", find);
  }
  window.scrollTo(0, 0);
}
for (let id of ["next", "prev"])
  on(id, () => (location.hash = list[(idx + (id === "next" ? 1 : 5)) % 6][0]));
window.addEventListener("hashchange", () => {
  route();
  $("title").focus();
});
const norm = (s) => s.normalize("NFKC").toLowerCase();
async function find() {
  let seq = ++generation;
  modal(
    "教材を探す",
    '<p><input id="query" type="search" aria-label="教材検索" placeholder="名称・ID・印象語を入力"></p><div class="actions"><button class="outline" id="speed">疾走感</button><button id="clear">条件解除</button></div><div id="hits" role="status"></div><div id="results"></div>',
  );
  $("query").value = query;
  $("query").focus();
  function results() {
    query = $("query").value;
    let words = norm(query).trim().split(/\s+/),
      match = (s) => words.every((w) => norm(s).includes(w));
    let entries = list
      .map(([id, titleJa, sectionJa]) => ({ id, titleJa, sectionJa }))
      .concat(
        searchData?.index.filter((x) => !list.some((t) => t[0] === x.id)) || [],
      );
    let dir = searchData?.directions.find(
      (x) => query.trim() && match(x.join(" ")),
    );
    let ids = dir ? dir[2].split(" ") : [];
    let hits = entries.filter(
      (x, i) =>
        ids.includes(x.id) ||
        (!query.trim()
          ? i < 6
          : match(
              Object.values(x).join(" ") +
                " " +
                (i < 6
                  ? Object.values(
                      searchData?.index.find((t) => x.id === t.id) || {},
                    ).join(" ")
                  : ""),
            )),
    );
    $("hits").textContent = searchData
      ? hits.length + "件" + (query.trim() ? "" : " ／ 試作の6教材")
      : "索引を取得中";
    $("results").replaceChildren();
    if (dir) {
      let p = document.createElement("p");
      p.textContent =
        dir[0] +
        "　" +
        dir[3] +
        (dir[0] === "疾走感"
          ? "　斜線が体の進行方向に視線を導く、という仮説です。"
          : "");
      $("results").append(p);
    }
    for (let x of hits) {
      let a = document.createElement("a"),
        i = list.findIndex((t) => t[0] === x.id);
      a.href = "#" + x.id;
      a.textContent =
        x.titleJa +
        "　" +
        x.id +
        "　" +
        (i === 1 || i === 4
          ? "草稿・未検証"
          : i === 5
            ? "企画・利用不可"
            : i >= 0
              ? x.sectionJa
              : {
                  draft: "草稿",
                  live: "掲載",
                  proposal: "企画",
                  tool: "実用",
                  collection: "組",
                }[x.publication] + "・試作対象外");
      a.onclick = () => dialog.close();
      $("results").append(a);
    }
  }
  on("query", results, "input");
  on("clear", () => {
    $("query").value = "";
    results();
  });
  on("speed", () => {
    $("query").value = "疾走感";
    results();
  });
  results();
  if (!searchData)
    try {
      let r = await fetch("index.json");
      if (!r.ok) throw Error();
      let data = await r.json();
      if (seq !== generation || !$("query")) return;
      searchData = data;
      results();
    } catch {
      if (seq === generation && $("hits")) {
        $("hits").innerHTML =
          '索引の取得に失敗しました。<button id="retry">再試行</button>';
        on("retry", find);
        $("query").disabled = true;
      }
    }
}
on("find", find);
route();
