const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const pages = [
  ["harbor", "視点と遠近　／　渡し場", "人物の大きさ", "背景", "近く見せたい"],
  ["C-001", "構図　／　堤防の一本松", "木の大きさ", "樹冠", "中央に置きたい"],
  [
    "tool-japanese-typography",
    "組版　／　最終便",
    "読みやすさ",
    "行間",
    "広げたい",
  ],
  [
    "inline-validation",
    "入力　／　便名の訂正",
    "訂正できること",
    "エラー",
    "短く伝えたい",
  ],
];
const dialog = $("dialog"),
  chapter = $("#chapter"),
  pics = $("#pictures");
const btn = (label, code, c = "") =>
  '<button class="' + c + '" onclick="' + code + '">' + label + "</button>";
const row = (s) => '<div class="row">' + s + "</div>";
const note = (a, b) =>
  '<div class="text"><div>' + a + "</div><aside>" + b + "</aside></div>";
function modal(title, s) {
  $("article").innerHTML = "<h2>" + title + "</h2>" + s;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
let page = 0,
  mode = 0,
  guide = 0,
  locked = false,
  rev = 0,
  notes = [],
  saved,
  version = 0;
const rad = Math.PI / 180,
  t = Math.tan(20 * rad),
  angle = (d) => (2 * Math.atan((6 * t) / d)) / rad;
const initial = { d: 6, v: 40 },
  goal = { d: 12, v: angle(12) };
let camera = { ...goal },
  position = 100,
  leading = 2.1;
const fixed = (n) => +n.toFixed(3);
function field(key, name, min, max, step, value, unit = "") {
  return (
    '<label class="field"><span>' +
    name +
    '</span><input id="' +
    key +
    '" aria-label="' +
    name +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '"><input aria-label="' +
    name +
    ' 数値" type="number" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '">' +
    unit +
    "</label>"
  );
}
function wire(key, fn) {
  let r = $("#" + key),
    n = r.nextElementSibling;
  r.oninput = () => {
    n.value = r.value;
    fn(+r.value);
  };
  n.onchange = () => {
    if (n.value && n.validity.valid) {
      r.value = n.value;
      fn(+r.value);
    } else n.value = r.value;
    announce();
  };
  r.onchange = announce;
}
function announce() {
  $("#status").textContent = $("#result")?.textContent || "";
}
function compare() {
  pics.innerHTML = ["A", "B"]
    .map(
      (id) =>
        '<div><div class="frame">' +
        plate(id, page === 1) +
        '</div><div class="cap"><b>' +
        id +
        "</b>" +
        (id === "A" ? "基準" : "変更後") +
        '<small id="' +
        id +
        'val"></small></div></div>',
    )
    .join("");
  $("#modes").innerHTML =
    ["並べる", "A のみ", "B のみ", "境界"]
      .map((v, i) => btn(v, "show(" + i + ")"))
      .join("") +
    "<span>" +
    (page ? "固定　木の寸法・色・背景" : "固定　人物の実寸・背景までの間隔") +
    "</span>";
  $("#tools").innerHTML =
    "<details><summary>図の見方を変える</summary>" +
    row(
      [25, 50, 100].map((i) => btn(i + "%", "zoom(" + i + ")")).join("") +
        btn("白黒 ⇄ カラー", "mono()"),
    ) +
    field("guide", "補助線", 0, 100, 1, guide, "%") +
    "</details>";
  wire("guide", (x) => {
    guide = x;
    grid();
  });
  grid();
  show(0);
}
function grid() {
  all(".grid").forEach((x) => (x.style.opacity = guide / 100));
}
function mono() {
  pics.style.setProperty(
    "--filter",
    pics.style.getPropertyValue("--filter") ? "" : "grayscale(1)",
  );
}
function zoom(x) {
  pics.style.setProperty("--zoom", x + "%");
}
function show(i) {
  mode = i;
  pics.className = i === 0 ? "" : i === 3 ? "single split" : "single";
  pics.firstChild.hidden = i === 2;
  pics.lastChild.hidden = i === 1;
  pics.lastChild.className = i === 3 ? "layer" : "";
  all("#modes button").forEach((b, j) =>
    b.setAttribute("aria-pressed", j === i),
  );
  $("#divider").hidden = i !== 3;
  $("#divider span").textContent = "左 A ／ 右 B　";
}
const cut = $("#divider input");
cut.oninput = () => pics.style.setProperty("--cut", cut.value + "%");
$("#zero").onclick = () => {
  cut.value = 0;
  cut.oninput();
};
$("#full").onclick = () => {
  cut.value = 100;
  cut.oninput();
};
function factors(c) {
  let f = t / Math.tan((c.v * rad) / 2);
  return [
    (f * 86) / (c.d + 80),
    (f * 18) / (c.d + 12),
    (f * 18) / (c.d + 12),
    (6 * f) / c.d,
    (6 * f) / c.d,
  ];
}
function project(id, c) {
  factors(c).forEach((s, j) =>
    $("#" + id + j).setAttribute(
      "transform",
      "translate(300 200) scale(" + s + ") translate(-300 -200)",
    ),
  );
  $("#" + id + "val").textContent = c.d + " m　/　" + c.v.toFixed(2) + "°";
}
function diagram(c) {
  let y = 125 + c.d * 3,
    w = (c.d + 12) * 3 * 1.5 * Math.tan((c.v * rad) / 2);
  return (
    '<svg viewBox="0 0 320 255" aria-label="俯瞰図。人物から対岸は12m" role="img"><path d="M160 ' +
    y +
    "L" +
    (160 - w) +
    " 89H" +
    (160 + w) +
    'Z" fill="#185bd51a" stroke="#134dca"/><path d="M40 89H280M160 89V' +
    y +
    '" stroke="currentColor" stroke-dasharray="3 3"/><circle cx="160" cy="125" r="4"/><circle cx="160" cy="' +
    y +
    '" r="5" fill="#134dca"/><g font-size="14" fill="currentColor"><text x="12" y="78">倉庫</text><text x="12" y="126">人物</text><text x="180" y="' +
    (y + 6) +
    '">撮影点</text><text x="12" y="25">俯瞰　水平画角 ' +
    ((2 * Math.atan(1.5 * Math.tan((c.v * rad) / 2))) / rad).toFixed(1) +
    "°</text></g></svg>"
  );
}
function refresh() {
  rev++;
  for (const el of [pics, $("#map"), $("#result"), $("#mini")]) el.dataset.revision = rev;
  let f = factors(camera);
  if (!$("#A0").hasAttribute("transform")) project("A", initial);
  project("B", camera);
  project("M", camera);
  $("#map").innerHTML = diagram(camera);
  $("#result").textContent =
    "B　身長は画面高の " +
    (((100 * 1.8) / (12 * t)) * f[4]).toFixed(1) +
    "%　／　倉庫の幅は A の " +
    fixed(f[2]) +
    " 倍";
  $("#diff").textContent =
    "後　距離 " + camera.d + " m、垂直画角 " + camera.v.toFixed(3) + "°";
  $("#v").nextElementSibling.step = Number.isInteger(camera.v * 2)
    ? "0.5"
    : "any";
  $("#v").disabled = $("#v").nextElementSibling.disabled = locked;
  $("#lock").setAttribute("aria-pressed", locked);
  $("#lock").textContent = locked ? "身長固定を解除" : "身長を固定";
  $("#limit").textContent = locked
    ? "固定中　距離 2.2〜20.7 m（画角の限界まで）"
    : "自由調整　水平・正面、高さ 0.9 m";
  for (let k of ["d", "v"]) {
    let r = $("#" + k);
    r.value = camera[k];
    r.nextElementSibling.value = fixed(camera[k]);
  }
}
function setCam(c, lock = false) {
  camera = { ...c };
  locked = lock;
  refresh();
  announce();
}
function fix(d) {
  d = Math.max(2.2, Math.min(20.7, d));
  setCam({ d, v: angle(d) }, true);
}
function reverse() {
  modal(
    "倉庫の幅を 1.5 倍に",
    "<p>基準 A から、どちらを残す？　正面の背景面だけを扱います。斜面・隠れた対象は除きます。</p>" +
      btn("人物の大きさ　12 m ／ 20.63°", "fix(12);dialog.close()") +
      btn(
        "撮影位置　6 m ／ " + angle(9).toFixed(2) + "°　人物も 1.5 倍",
        "setCam({d:6,v:angle(9)});dialog.close()",
      ),
  );
}
function predict(i) {
  $("#lesson").hidden = false;
  $("#feedback").textContent =
    [
      "予想どおり。",
      "同じ身長でも、画面の中では変わります。",
      "遠ざかると逆に縮みます。",
      "",
    ][i] +
    "6 m から 12 m に下がるだけでは、人物は半分の高さに。倉庫も縮みますが、幅は元の ¾ 残ります。";
  setCam({ d: 12, v: 40 });
  show(0);
  $("#feedback").scrollIntoView({ block: "center" });
  all("#choices button").forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
}
function harborPage() {
  guide = 0;
  compare();
  chapter.innerHTML =
    note(
      '<h2>距離だけ変えると？</h2><p>画角はそのまま、撮影距離を倍に。人物の高さはどうなるでしょう。</p><div class="row" id="choices">' +
        ["半分になる", "変わらない", "倍になる", "予想を飛ばす →"]
          .map((x, i) => btn(x, "predict(" + i + ")"))
          .join("") +
        "</div>",
      "<b>＊ 01　観察の手がかり</b><p>鞄の位置を目印に、倉庫の屋根と人物の頭がどこで並ぶか見てみましょう。</p>",
    ) +
    '<div id="lesson" hidden><p id="feedback"></p></div><section>' +
    note(
      "<h2>人物を元の高さに戻す</h2>" +
        row(
          btn("距離だけ", "predict(3)") +
            btn("画角だけ", "setCam({d:6,v:angle(12)})") +
            btn("両方を変える", "fix(12)", "primary") +
            btn("A に戻す", "setCam(initial)"),
        ) +
        '<p>前　距離 6 m、垂直画角 40°　／　身長 41.2%</p><strong id="diff"></strong><div id="mini">' +
        plate("M", false) +
        '</div><small id="Mval"></small>' +
        field("d", "距離", 2, 36, 0.1, 12, "m") +
        field("v", "画角", 12, 90, 0.5, 40, "°") +
        '<div class="row"><button id="lock"></button><small id="limit"></small></div><p id="result"></p>' +
        btn("対岸を選ぶ　倉庫の幅を 1.5 倍に ↗", "reverse()", "action"),
      '<b>＊ 02　位置と角度</b><div id="map"></div>人物から対岸まで 12 m。画角だけを狭めると、人物も倉庫も同じ倍率で拡大します。',
    ) +
    "</section><details><summary>投影式と、この説明が成り立つ範囲</summary>身長の画面比 = 1.8 ÷ (2d tan(v/2))。距離 d を倍にしたら tan(v/2) を半分にします。倉庫は 18 m 先から 24 m 先になるので、幅は 2 × 18/24 = 1.5 倍。水平・中央での投影寸法で、枠外も含みます。遠近の比を変えるのは撮影位置です。</details>";
  wire("d", (d) => (locked ? fix(d) : setCam({ ...camera, d })));
  wire("v", (v) => setCam({ ...camera, v }));
  chapter.insertAdjacentHTML(
    "beforeend",
    "<details><summary>別の岸で試す　灯台と手前の自転車</summary>自転車から離れるだけなら、自転車はどう写りますか。同じ高さに戻すには画角をどちらへ動かしますか。<details><summary>答えを開く</summary>自転車は小さくなるので画角を狭めます。自転車より遠い灯台は、元より大きく写ります。</details></details>",
  );
  $("#lock").onclick = () => (locked ? setCam(camera) : fix(camera.d));
  all("#A2,#B2").forEach((g) => {
    g.onclick = reverse;
    g.style.cursor = "pointer";
  });
  grid();
  refresh();
}
function treePage() {
  compare();
  chapter.innerHTML = note(
    "<h2>位置だけを変えると？</h2>前　右上の三分割交点（⅔、⅓）。" +
      field("pos", "中央へ", 0, 100, 1, position, "%") +
      '<p id="result"></p>' +
      row(btn("交点", "moveTree(0)") + btn("中央", "moveTree(100)")),
    "<b>C-001　草稿・未検証</b><p>視線を置く目安です。交点が常に優れるとは限りません。中央に戻したとき、左右の余白はどう見えますか。</p>",
  );
  guide = 60;
  grid();
  $("#guide").value = $("#guide").nextElementSibling.value = guide;
  wire("pos", moveTree);
  moveTree(position);
}
function moveTree(v) {
  position = v;
  $("#pos").value = $("#pos").nextElementSibling.value = v;
  for (let id of ["A", "B"]) {
    let a = id === "A" ? 0 : v / 100;
    $("#" + id + "1").setAttribute(
      "transform",
      "translate(" + (400 - 100 * a) + " " + (400 / 3 + (200 * a) / 3) + ")",
    );
    $("#" + id + "val").textContent =
      a === 0 ? "三分割交点" : a === 1 ? "中央" : "中央へ " + v + "%";
  }
  $("#result").textContent =
    "後　交点から左へ幅の " +
    fixed(v / 6) +
    "%、下へ高さの " +
    fixed(v / 6) +
    "%";
}
function typePage() {
  pics.innerHTML = ["A", "B"]
    .map(
      (id) =>
        '<div><div class="cap"><b>' +
        id +
        '</b>最終便　／　行高 <span id="line' +
        id +
        '">1.8</span></div><div class="sample"><small>航路通信　　19 : 40</small><h2>灯りの残る岸で</h2><p></p></div></div>',
    )
    .join("");
  chapter.innerHTML = note(
    "<h2>行と行のあいだを読む</h2>" +
      field("leading", "行高", 1.2, 2.4, 0.1, leading) +
      '<p id="result"></p><label>試し書き（持ち出し対象外）<textarea rows="4">最終便は19:40。Gate Bには、まだ灯りがある。係員が綱をほどくと、白い船は岸壁から音もなく離れた。対岸の倉庫がひとつずつ、小さな窓の中へ入ってくる。</textarea></label>',
    "<b>＊ 改行の後を追う</b><p>行高を広げすぎると、短い段落が別々の文に見えることも。17px の同じ字で次の行を探してみましょう。読み心地は自己評価です。</p>",
  );
  function write() {
    if ($(".proof")) $(".proof").textContent = $("textarea").value;
    all(".sample p").forEach((p) => (p.textContent = $("textarea").value));
  }
  $("textarea").oninput = write;
  write();
  chapter
    .querySelector("textarea")
    .insertAdjacentHTML(
      "beforebegin",
      '<div class="proof" aria-hidden="true"></div>',
    );
  function lead(x) {
    leading = x;
    $(".proof").style.lineHeight = x;
    $(".proof").textContent = $("textarea").value;
    $("#lineB").textContent = x;
    all(".sample p")[1].style.lineHeight = x;
    $("#result").textContent =
      "前 1.8 → 後 " + x + "　／　行送り " + fixed(17 * x) + " px";
  }
  wire("leading", lead);
  lead(leading);
}
let state = 2;
function validation() {
  pics.innerHTML = ["A", "B"]
    .map(
      (id) =>
        '<div><div class="cap"><b>' +
        id +
        "</b>" +
        (id === "A" ? "問題例" : "訂正方法を添える") +
        '</div><div class="sample"><small>乗船手続　／　予約照会</small><label for="flight' +
        id +
        '">便名</label><input id="flight' +
        id +
        '" aria-describedby="msg' +
        id +
        ' help" autocomplete="off"><p id="msg' +
        id +
        '"></p></div></div>',
    )
    .join("");
  chapter.innerHTML = note(
    '<h2>赤い枠だけで直せますか？</h2><p id="help">便名は英字2字と数字3桁です。例 AB123</p>' +
      row(
        ["初期", "フォーカス", "エラー", "正常", "無効"]
          .map((x, i) => btn(x, "demo(" + i + ")"))
          .join(""),
      ) +
      '<p id="result" role="status"></p>' +
      row(
        btn("幅を切替", "pics.classList.toggle('narrow')") +
          btn("明暗", "pics.classList.toggle('night')") +
          btn("動き低減", "reduceMotion(this)"),
      ) +
      '<a href="#inline-validation/error" onclick="demo(2)">失敗例のURL</a>',
    "<b>＊ 同じ入力で比較</b><p>架空の便名を直して、欄を離れてください。色だけでは必要な桁数が伝わりません。書式だけを確認し、便の実在は調べません。</p>",
  );
  for (let el of all(".sample input")) {
    el.oninput = () => {
      all(".sample input").forEach((x) => (x.value = el.value));
      mark(1);
    };
    el.onblur = () => mark(/^[a-z]{2}[0-9]{3}$/i.test(el.value) ? 3 : 2);
  }
  demo(2);
}
function reduceMotion(b) {
  b.setAttribute("aria-pressed", pics.classList.toggle("still"));
}
function demo(i) {
  all(".sample input").forEach((x) => {
    x.disabled = i === 4;
    x.value = ["", "", "AB12", "AB123", "AB12"][i];
  });
  if (i === 1) $("#flightB").focus();
  mark(i);
}
function mark(i) {
  state = i;
  all(".sample input").forEach((x, j) => {
    x.setAttribute("aria-invalid", i === 2);
    x.nextElementSibling.textContent =
      i === 2
        ? j
          ? "! " + $("#help").textContent
          : "入力に誤りがあります"
        : i === 3
          ? "✓ 書式が一致しました"
          : "";
  });
  $("#result").textContent = [
    "未入力",
    "編集中",
    "要訂正　" + $("#help").textContent,
    "書式が一致しました",
    "入力は無効です",
  ][i];
}
function record() {
  return [
    () => [
      "渡し場",
      "距離 6 → " +
        camera.d +
        " m、垂直画角 40 → " +
        camera.v +
        "°。水平・正面、高さ 0.9 m、人物 1.8 m、背景はさらに 12 m 先。" +
        $("#result").textContent,
      "投影比は距離と半画角の正接に反比例。斜面と遮蔽は未検証。",
    ],
    () => [
      "C-001",
      "樹冠を右上交点から中央へ " + position + "%。寸法と背景は固定。",
      "三分割線で余白を比べる。草稿、視線の誘導効果は未検証。",
    ],
    () => [
      "tool-japanese-typography",
      "行高 1.8 → " +
        leading +
        "。font-size: 17px; line-height: " +
        leading +
        ";",
      "行送りは文字サイズ×行高。別書体の読み心地は未検証。",
    ],
    () => [
      "inline-validation",
      "曖昧な警告から、失焦時に便名ラベルと英字2字・数字3桁の例を添える方式へ。入力を保持。",
      "色だけでは桁数が不明。読み上げと実際の訂正率は未検証。",
    ],
  ][page]();
}
function output(items) {
  return (
    "比較読本 C / v1　試作用・設定と自作指示のみ。図版・資料・入力文は対象外。\n記載順に適用し、各節で固定条件と差を再確認。\n" +
    items.map((x) => x.join("\n")).join("\n\n")
  );
}
function exportText(s) {
  modal(
    "手動で取得",
    '<p>全文を選択してコピーしてください。変更後は再取得してください。</p><textarea readonly rows="12"></textarea>' +
      btn("全文を選択", "$('article textarea').select()"),
  );
  $("article textarea").value = s;
}
function add() {
  let r = record();
  if (!notes.some((x) => x.join() === r.join())) notes.push(r);
  memo();
}
function discard(i) {
  notes.splice(i, 1);
  memo();
}
function memo() {
  $("#count").textContent = notes.length;
  let collision = notes.some(
    (r, i) => notes.findIndex((x) => x[0] === r[0]) !== i,
  );
  modal(
    "制作メモ",
    "<p>このページを開いている間だけ保持します。</p>" +
      notes
        .map(
          (r, i) =>
            "<p>" +
            r.join("<br>") +
            "</p>" +
            btn("この指定を外す", "discard(" + i + ")"),
        )
        .join("") +
      (collision
        ? "<b>同じ項目に別の指定があります。残す案を一つ選び、ほかを外してください。</b>"
        : notes.length
          ? btn("まとめて取得", "exportText(output(notes))")
          : "節の末尾から追加できます。") +
      btn("渡し場の保存案を見る", "archive()"),
  );
}
$("#book").onclick = memo;
function database(write) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("fragmenta-c-v1", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("scene");
    req.onerror = reject;
    req.onsuccess = () => {
      const db = req.result,
        tr = db.transaction("scene", write ? "readwrite" : "readonly"),
        s = tr.objectStore("scene");
      const action = write ? write(s) : s.get("B");
      tr.oncomplete = () => {
        db.close();
        resolve(action.result);
      };
      tr.onabort = reject;
    };
  });
}
function valid(c) {
  return (
    c &&
    Number.isFinite(c.d) &&
    c.d >= 2 &&
    c.d <= 36 &&
    Number.isFinite(c.v) &&
    c.v >= 12 &&
    c.v <= 90
  );
}
async function archive(save = false) {
  try {
    saved = await database();
    if (save && !saved) return storeB();
    modal(
      "渡し場　／　保存案",
      saved && valid(saved)
        ? "<p>保存 B　" +
            saved.d +
            " m ／ " +
            saved.v +
            "°<br>現在 B　" +
            camera.d +
            " m ／ " +
            camera.v +
            "°</p>" +
            btn("保存 B を基準 A と比較", "restore()") +
            btn("現在の B で置き換える", "storeB()") +
            btn("保存案を削除", "removeB()")
        : "保存案はありません。" + btn("現在の B を保存", "storeB()"),
    );
  } catch {
    failed();
  }
}
function failed() {
  modal(
    "保存領域を使えません",
    "作業値は維持しています。" + btn("試験用文字列を取得", "share()"),
  );
}
async function storeB() {
  try {
    await database((s) => s.put(camera, "B"));
    modal("この端末に保存しました", btn("保存案を確認", "archive()"));
  } catch {
    failed();
  }
}
async function removeB() {
  try {
    await database((s) => s.delete("B"));
    await archive();
  } catch {
    failed();
  }
}
function restore() {
  dialog.close();
  location.hash = "harbor";
  render(0);
  setCam({ d: saved.d, v: saved.v });
  window.scrollTo(0, 0);
}
function share() {
  exportText("#harbor/1/" + camera.d + "/" + camera.v);
  $("article p").textContent =
    "試験専用。版・距離・画角だけを含み、主題・入力文・検索語は除外。送信しません。URLに使うと履歴に残り得ます。";
}
function jump(i) {
  dialog.close();
  if (location.hash === "#" + pages[i][0]) window.scrollTo(0, 0);
  else location.hash = pages[i][0];
}
function choices(k) {
  return pages
    .map((p, i) => btn(p[k] + "　／　" + p[1], "jump(" + i + ")"))
    .join("");
}
all("h1 button").forEach(
  (b, j) =>
    (b.onclick = () =>
      modal(
        ["何を守るか", "何を変えるか", "どう見せるか"][j],
        "<p>対応する問いに文全体を切り替えます。</p>" + choices(j + 2),
      )),
);
function render(i) {
  page = i;
  let p = pages[i];
  document.title = p[1] + " ｜ Fragmenta";
  $("#num").textContent = "0" + (i + 1);
  $("#subject").textContent = p[1];
  all("h1 button").forEach((x, j) => (x.textContent = p[j + 2]));
  pics.className = "";
  $("#divider").hidden = true;
  $("#tools").innerHTML = $("#modes").innerHTML = "";
  [harborPage, treePage, typePage, validation][i]();
  $("#end").innerHTML =
    "<h2>制作に持ち出す</h2><p>" +
    record()[2] +
    "</p>" +
    row(
      btn("この節をメモに加える", "add()", "primary") +
        btn("制作指示を取得", "exportText(output([record()]))") +
        (i
          ? ""
          : btn("B を保存", "archive(true)") +
            btn("保存案", "archive()") +
            btn("共有内容を確認", "share()")),
    ) +
    "<h3>別の題材で考える</h3><nav>" +
    ["渡し場の遠近", "一本松の位置", "読みやすさと行間", "訂正できるエラー"]
      .map((x, j) => (i === j ? "" : btn(x + " →", "jump(" + j + ")")))
      .join("") +
    "</nav>";
}
function openIndex() {
  let ticket = ++version;
  modal(
    "何を守るか",
    choices(2) +
      btn("位置　／　堤防の一本松", "jump(1)") +
      btn("疾走感　／　4 つの手がかり", "speed()") +
      btn("草稿　／　モノクローム配色", "resource()") +
      btn("企画　／　Markdown エディター", "proposal()") +
      '<h3>全件索引</h3><label>ID・名称・分野で検索　<input type="search"></label><div id="list">取得中…</div>',
  );
  let input = $("article input"),
    list = $("#list");
  fetch("index.json")
    .then((r) => r.json())
    .then((rows) => {
      if (ticket !== version) return;
      const norm = (s) => s.normalize("NFKC").toLowerCase();
      function search() {
        let words = norm(input.value.trim())
          .replace("文字の余白", "タイポグラフィ")
          .split(/\s+/);
        list.replaceChildren();
        if ("疾走感".includes(words[0]) && words[0])
          list.innerHTML = btn("疾走感の組を見る", "speed()");
        rows.forEach(([id, ja, en, status, topic, ...old]) => {
          if (
            !words.every((w) =>
              norm([id, ja, en, topic, ...old].join(" ")).includes(w),
            )
          )
            return;
          let a = document.createElement("a");
          a.href = "#" + id;
          a.textContent = [
            id,
            ja,
            topic,
            { draft: "草稿", proposal: "企画" }[status] || status,
          ].join("　");
          a.onclick = () => dialog.close();
          list.append(a);
        });
        if (!list.children.length)
          list.innerHTML =
            "0 件　" +
            btn(
              "条件を解除",
              "$('article input').value='';$('article input').dispatchEvent(new Event('input'))",
            );
      }
      input.oninput = (e) => {
        if (!e.isComposing) search();
      };
      input.oncompositionend = search;
      search();
    })
    .catch(
      () =>
        (list.innerHTML =
          "索引の取得に失敗しました。" + btn("再試行", "openIndex()")),
    );
}
$("#find").onclick = openIndex;
const back = btn("索引へ戻る", "openIndex()");
function speed() {
  modal(
    "疾走感",
    "<p>C-005　対角線構図<br>A-015　サイドプロファイル（真横）<br>P-014　疾走・急前傾ダッシュ<br>retro-futurism　レトロフューチャー</p>真横から前傾の輪郭を見せ、背景の斜線を体に沿わせると、進む方向を反復できます。仕上げは別の選択です。図解は草稿、効果は未検証。" +
      back,
  );
}
function resource() {
  modal(
    "モノクローム配色",
    "idea-color-01　草稿・根拠未確認<p>例えば時刻表の見出しと本文を同じ色相で明暗だけ変え、区別できるか比べる。</p>Creative Hut Academy「Colour Schemes: Complementary, Analogous, Triadic」は色相環による組み合わせの参考。単色の階層や可読性を直接裏付ける資料ではありません。本文照合・再利用許諾は未確認。" +
      back,
  );
}
function proposal() {
  modal(
    "Markdown エディター",
    "tool-markdown-editor　企画・採用未決定<p>記事の記法を編集して整形結果を確認する構想です。この試作では実行できません。</p>" +
      back,
  );
}
function route() {
  let [id, v, d, a, ...rest] = location.hash.slice(1).split("/");
  if (id === "question") return;
  if (!id) id = "harbor";
  if (id === "idea-color-01") return resource();
  if (id === "tool-markdown-editor") return proposal();
  if (["C-005", "A-015", "P-014", "retro-futurism"].includes(id))
    return speed();
  let i = pages.findIndex((p) => p[0] === id);
  if (i < 0) return modal("試作対象外", "未制作または不明な ID です。" + back);
  if (i === 0 && v !== undefined) {
    if (v !== "1" || !valid({ d: +d, v: +a }) || rest.length)
      return modal(
        "復元を保留",
        "未知の版または範囲外です。現在の条件を維持します。",
      );
    camera = { d: +d, v: +a };
    locked = false;
  }
  dialog.close();
  render(i);
  window.scrollTo(0, 0);
}
window.onhashchange = route;
render(0);
if (location.hash) route();
performance.mark("ready");
