import { installLab } from "./lab.js";
import { art, base, match, camera, lock, tilt, setTilt } from "./art.js";
const $ = (id) => document.getElementById(id);
const works = [
  [
    "harbor",
    "渡し場",
    "遠近法　／　距離と画角",
    "向こう岸を、もう少し<br>近くに感じさせるには？",
  ],
  [
    "C-001",
    "堤防の一本松",
    "構図　／　三分割法・草稿",
    "木を動かすと、<br>どこに余白が生まれる？",
  ],
  [
    "inline-validation",
    "夜の乗船券",
    "入力欄　／　エラー表示",
    "この便名の、<br>どこを直せばいい？",
  ],
  [
    "tool-japanese-typography",
    "最終便",
    "日本語組版　／　行間",
    "次の行のはじまりへ、<br>目はすんなり移る？",
  ],
];
const controls = {
  d: ["距離 m", 2, 36, 0.1],
  v: ["縦画角 °", 12, 90, 0.5],
  h: ["高さ m", 0.2, 4, 0.1],
  x: ["左右 m", -4, 4, 0.1],
  p: ["仰角 °", -30, 30, 1],
};
const initial = () => ({
  b: { ...match },
  show: false,
  mode: "single",
  guide: 0,
  edge: false,
  split: 50,
  zoom: 100,
  mono: false,
  locked: false,
  center: true,
  line: 1.8,
  tab: "",
  night: false,
  narrow: false,
  still: false,
  flight: "AB12",
  phase: "エラー",
});
const states = works.map(initial);
let s = states[0],
  n = 0,
  version = 0,
  loadNo = 0,
  noticeTimer,
  stored,
  db,
  library,
  query = "",
  snapshot = "";
const round = (x, d = 2) => +x.toFixed(d);
const btn = (id, text, on) =>
  `<button id="${id}" ${on === undefined ? "" : 'aria-pressed="' + on + '"'}>${text}</button>`;
const bar = (...items) => '<div class="bar">' + items.join("") + "</div>";
const act = (id, f) => ($(id).onclick = f);
function say(msg) {
  clearTimeout(noticeTimer);
  $("notice").textContent = msg;
  noticeTimer = setTimeout(() => ($("notice").textContent = ""), 3500);
}
function range(k, [label, min, max, step], value) {
  let attrs = `min="${min}" max="${max}" step="${step}" value="${value}"`;
  return `<div class="ctrl"><label for="${k}">${label}</label><input type="range" id="${k}" ${attrs}><input type="number" id="${k}Num" aria-label="${label} 数値" ${attrs}></div>`;
}
function bind(k, change) {
  const a = $(k),
    b = $(k + "Num");
  a.oninput = () => {
    b.value = a.value;
    change(+a.value);
  };
  a.onchange = announce;
  b.onchange = () => {
    if (
      !b.value ||
      !b.validity.valid ||
      (k === "v" && (Number(b.value) * 2) % 1)
    ) {
      b.value = k === "v" ? round(s.b.v, 5) : a.value;
      say(
        a.min +
          "〜" +
          a.max +
          " の範囲で " +
          a.step +
          " 刻みで入力してください",
      );
      return;
    }
    a.value = b.value;
    change(+a.value);
    announce();
  };
}
function announce() {
  const c = s.show ? s.b : base;
  const height = round((camera(c)(0, 0)[1] - camera(c)(0, 1.8)[1]) / 8);
  $("spoken").textContent =
    $("edition").textContent +
    "　" +
    $("measures").textContent +
    (n === 0 ? " 身長は画面の" + height + "%。倉庫まで人物から12 m。" : "");
}
function print(isB, id, thumb = false) {
  return (
    '<div class="print">' +
    art(
      isB ? s.b : base,
      id,
      n === 1 || thumb,
      isB && s.center,
      thumb ? 0 : s.guide,
      s.edge,
    ) +
    "</div>"
  );
}
function draw() {
  version++;
  const f = $("frame");
  f.onclick = null;
  f.className = "";
  f.style.filter = s.mono ? "grayscale(1)" : "";
  f.style.width = s.zoom + "%";
  if (n < 2) {
    const both = s.mode !== "single";
    f.className = s.mode === "pair" ? "pair" : "";
    const c = s.show || both ? s.b : base;
    // Reuse the seven engraved planes for the common horizontal camera.
    if (
      !n &&
      !both &&
      !c.p &&
      f.querySelectorAll("svg").length === 1 &&
      f.querySelector("[data-plane]")
    ) {
      art(c, "one", false, false, s.guide, s.edge, f);
    } else
      f.innerHTML = both
        ? s.mode === "pair"
          ? print(false, "A") + print(true, "B")
          : `<div style="position:relative">${print(false, "A")}<div class="overlay" style="clip-path:inset(0 0 0 ${s.split}%)">${print(true, "B")}</div><div style="position:absolute;inset:0 auto 0 ${s.split}%;border-left:2px solid white"></div></div>`
        : print(s.show, "one");
    $("edition").textContent = both
      ? "左 A 原版　／　右 B 変更版"
      : s.show
        ? "B　変更版"
        : "A　原版";
    $("measures").textContent =
      !s.tab && !s.guide && !s.show && !both
        ? ""
        : n
          ? (s.show || both) && s.center
            ? "中央"
            : "右上の交点"
          : round(c.d) + " m　" + round(c.v) + "°";
    if ($("data")) data();
    if (!n && s.tab === "条件" && !both) {
      const k = (18 * Math.tan(Math.PI / 9)) / 400;
      const project = camera(c);
      const [x, y] = project(120 * k, 0.9 + 84 * k, 12);
      const [right, bottom] = project(370 * k, 0.9 - 10 * k, 12);
      f.onclick = (e) => {
        const box = f.getBoundingClientRect();
        const u = (1200 * (e.clientX - box.left)) / box.width,
          v = (800 * (e.clientY - box.top)) / box.height;
        if (u >= x && u <= right && v >= y && v <= bottom) {
          $("reverse").click();
          $("keep").focus();
        }
      };
    }
  } else if (n === 2) ticket();
  else typeset();
  if ($("out")) output();
  f.dataset.version = version;
}
$("flip").insertAdjacentHTML(
  "beforebegin",
  '<div id="versions"></div><p id="lesson"></p>',
);
$("flip").remove();
function buttons() {
  $("launch").hidden = n !== 0;

  $("versions").innerHTML =
    btn("orig", "A　元の例", !s.show && s.mode === "single") +
    btn("editB", "B　変更後", s.show && s.mode === "single") +
    btn("together", "並べる", n < 2 ? s.mode === "pair" : s.tab === "比較");
  for (const key of ["orig", "editB", "together"])
    act(key, () => {
      const pair = key === "together";
      s.mode = pair && n < 2 ? "pair" : "single";
      s.show = key !== "orig";
      if (n >= 2) s.tab = pair ? "比較" : "";
      refresh(key);
      if (pair && n >= 2) $("sheet").scrollIntoView({ block: "start" });
      announce();
    });
  $("lesson").textContent = [
    s.mode !== "single"
      ? "左は元の撮影位置。右の旅人と倉庫を見比べましょう。"
      : !s.show
        ? "旅人まで6 m。対岸の倉庫まで18 m。"
        : s.b.d === 12 && s.b.v === 40 && !s.b.p && !s.b.x && s.b.h === base.h
          ? "距離を倍にすると、旅人の高さは半分。次は画角を狭めます。"
          : s.b.d === 12 &&
              Math.abs(s.b.v - match.v) < 0.01 &&
              !s.b.p &&
              !s.b.x &&
              s.b.h === base.h
            ? "画角を狭めて旅人の高さを元に戻すと、倉庫の幅は元の1.5倍。"
            : "同じ旅人と倉庫を、距離と画角を変えて比べます。",
    "木の大きさは固定。中央で左右を揃えるか、片側に余白を残すかを比べます。",
    "便名はそのまま。エラー文だけを変えます。どちらなら直せますか？",
    "本文と文字サイズは同じ。「条件」で行間をさらに広げられます。",
  ][n];
  $("steps").innerHTML =
    n < 2 && s.mode === "single"
      ? n
        ? btn("marks", "三分割線", !!s.guide)
        : btn("marks", "身長を測る", !!s.guide) +
          btn("edges", "倉庫の両端", s.edge) +
          btn("only", "① 12 mまで下がる（40°）")
      : "";
  if ($("marks"))
    act("marks", () => {
      s.guide = s.guide ? 0 : 85;
      if (!s.guide) s.edge = false;
      refresh("marks");
    });
  if ($("edges"))
    act("edges", () => {
      s.edge = !s.edge;
      s.guide = 90;
      refresh("edges");
    });
  if ($("only")) {
    const far =
      s.show &&
      s.b.d === 12 &&
      s.b.v === 40 &&
      !s.b.x &&
      !s.b.p &&
      s.b.h === base.h;
    if (far) $("only").textContent = "② 画角を狭めて旅人の高さを戻す";
    act("only", () => preset(far ? match : { ...base, d: 12 }, "only"));
  }
}
function refresh(focus) {
  panel();
  buttons();
  draw();
  if (focus) $(focus)?.focus({ preventScroll: true });
  if (
    n < 2 &&
    ["marks", "edges", "only", "orig", "editB", "together"].includes(focus)
  ) {
    const frame = $("frame").getBoundingClientRect();
    if (frame.top < 0 || frame.bottom > innerHeight)
      $("frame").scrollIntoView({ block: "start" });
  }
}
function preset(c, id) {
  s.b = { ...c };
  s.show = true;
  s.locked = false;
  refresh(id);
  announce();
}
const tabs = ["比較", "条件", "持ち出す"];
function panel() {
  if (s.tab !== "比較" && s.mode === "wipe") s.mode = "single";
  $("tabs").innerHTML = tabs
    .map((name, i) => btn("tab" + i, name, s.tab === name))
    .join("");
  tabs.forEach((name, i) =>
    act("tab" + i, () => {
      s.tab = s.tab === name ? "" : name;
      if (s.tab === "条件") {
        s.show = true;
        s.mode = "single";
      }
      refresh("tab" + i);
      if (s.tab) $("tabs").scrollIntoView({ block: "start" });
      else $("frame").scrollIntoView({ block: "nearest" });
    }),
  );
  const sheet = $("sheet");
  sheet.hidden = !s.tab;
  sheet.innerHTML = "";
  $("boundary").innerHTML = "";
  if (!s.tab) return;
  if (s.tab === tabs[2]) {
    exportPanel();
    return;
  }
  if (n >= 2) {
    practical();
    return;
  }
  const compare = s.tab === tabs[0];
  sheet.innerHTML =
    '<div class="cols"><div><h2>' +
    (compare ? "二つの版を比べる" : "変更版 B をつくる") +
    '</h2><div id="tools"></div></div><div id="data"></div></div>';
  if (compare) {
    $("tools").innerHTML =
      bar(
        btn("single", "同位置", s.mode === "single"),
        btn("pair", "並べる", s.mode === "pair"),
        btn("wipe", "境界", s.mode === "wipe"),
      ) +
      range("guide", ["補助線 %", 0, 100, 1], s.guide) +
      bar(
        ...[25, 50, 100].map((v) => btn("z" + v, v + "%", s.zoom === v)),
        btn("mono", "無彩色", s.mono),
      ) +
      "<p>補助線・縮小・色の変更は鑑賞用です。制作条件には含めません。</p>";
    for (let key of ["single", "pair", "wipe"])
      act(key, () => {
        s.mode = key;
        s.show = true;
        refresh(key);
      });
    for (let z of [25, 50, 100])
      act("z" + z, () => {
        s.zoom = z;
        refresh("z" + z);
      });
    act("mono", () => {
      s.mono = !s.mono;
      refresh("mono");
    });
    bind("guide", (v) => {
      s.guide = v;
      draw();
    });
  } else if (n === 1) {
    $("tools").innerHTML = bar(
      btn("cross", "右上の交点", !s.center),
      btn("middle", "中央", s.center),
    );
    for (let k of ["cross", "middle"])
      act(k, () => {
        s.center = k === "middle";
        s.show = true;
        refresh(k);
      });
  } else settings();
  if (s.mode === "wipe") {
    $("boundary").innerHTML =
      range("split", ["境界 %", 0, 100, 1], s.split) +
      bar(btn("start", "0% ・ B"), btn("end", "100% ・ A"));
    bind("split", (v) => {
      s.split = v;
      const el = document.querySelector("#frame .overlay");
      el.style.clipPath = "inset(0 0 0 " + v + "%)";
      el.nextElementSibling.style.left = v + "%";
    });
    for (let k of ["start", "end"])
      act(k, () => {
        s.split = k === "start" ? 0 : 100;
        $("split").value = $("splitNum").value = s.split;
        draw();
      });
  }
}
function settings() {
  const b = s.b;
  $("tools").innerHTML =
    bar(
      btn("reset", "原版の条件"),
      btn("far", "距離だけ"),
      btn("lens", "画角だけ"),
      btn("correct", "両方を補正"),
    ) +
    btn("lock", "身長を固定", s.locked) +
    '<p class="note" id="lim"></p>' +
    Object.entries(controls)
      .map(([k, rule]) => range(k, rule, round(b[k], 5)))
      .join("") +
    '<div id="advanced"></div>' +
    '<p class="note">画像内の右の倉庫を選ぶか、下のボタンで幅から逆算します。</p>' +
    bar(btn("reverse", "対岸の倉庫を原版の1.5倍に")) +
    '<div id="choices"></div>';
  for (let [k, c] of Object.entries({
    reset: base,
    far: { ...base, d: 12 },
    lens: { ...base, v: match.v },
    correct: match,
  }))
    act(k, () => preset(c, k));
  const limit =
    Math.floor((60 * Math.tan(Math.PI / 9)) / Math.tan(Math.PI / 30)) / 10;
  $("lock").disabled =
    b.x !== 0 || b.p !== 0 || b.h !== 0.9 || b.d < 2.2 || b.d > limit;
  $("lim").textContent =
    "固定できるのは正面・水平・高さ 0.9 m、距離 2.2〜" +
    limit +
    " m。固定中は距離から画角を算出します。";
  act("lock", () => {
    s.locked = !s.locked;
    if (s.locked) b.v = lock(b.d);
    s.show = true;
    refresh("lock");
  });
  $("vNum").step = "any";
  if (s.locked)
    for (let el of [$("d"), $("dNum")]) {
      el.min = 2.2;
      el.max = limit;
    }
  for (let k in controls) {
    for (let el of [$(k), $(k + "Num")])
      el.disabled = (s.locked && k !== "d") || (k === "p" && !tilt);
    bind(k, (v) => {
      b[k] = v;
      s.show = true;
      if (s.locked) {
        b.v = lock(b.d);
        $("vNum").value = round(b.v, 5);
        $("v").value = b.v;
      }
      $("lock").disabled =
        b.x !== 0 || b.p !== 0 || b.h !== 0.9 || b.d < 2.2 || b.d > limit;
      draw();
      buttons();
    });
  }
  if (!tilt) {
    $("advanced").innerHTML = bar(btn("tilt", "仰角の描画を読み込む"));
    act("tilt", async () => {
      const el = $("tilt");
      el.disabled = true;
      try {
        await loadTilt();
        if (el.isConnected) {
          refresh("p");
          requestAnimationFrame(() => performance.mark("tilt-ready"));
        }
      } catch {
        el.disabled = false;
        el.textContent = "取得失敗・再試行";
      }
    });
  }
  act("reverse", () => {
    $("choices").innerHTML =
      "<p>正面で見える平面の幅が対象です。斜面や隠れた物は除きます。どちらを残す？</p>" +
      bar(btn("keep", "身長 ・ 12 m"), btn("stay", "位置 ・ 6 m")) +
      "<p>位置を残すと人物も1.5倍になります。</p>";
    act("keep", () => preset(match, "reverse"));
    act("stay", () => preset({ ...base, v: lock(9) }, "reverse"));
  });
}
async function loadTilt() {
  if (tilt) return;
  performance.mark("tilt-start");
  const res = await fetch("tilt.json");
  if (!res.ok) throw Error();
  setTilt(await res.json());
}
function data() {
  if (n) {
    $("data").innerHTML =
      "<h2>樹冠の中心を追う</h2><p>原版 A は右上の交点。B は" +
      (s.center
        ? "そこから左へ画面幅の16.67%、下へ高さの16.67%。"
        : "同じ交点。差は縦横とも 0%。") +
      "</p><p>背景・寸法・色は固定。中央に寄せると左右の空きが揃います。交点がいつも優れているとは限りません。輪郭の偏りも見比べてください。</p><small>C-001　三分割法 ｜ 草稿・効果は未検証</small>";
    return;
  }
  const b = s.b,
    proj = camera(b),
    height = (proj(0, 0)[1] - proj(0, 1.8)[1]) / 8;
  const deg = Math.PI / 180,
    hf = (2 * Math.atan(1.5 * Math.tan((b.v * deg) / 2))) / deg;
  const diagram = (side) => {
    // Positions measured from the warehouse along the optical axis, in metres.
    const k = 326 / (12 + Math.max(16, b.d)),
      pos = (m) => 26 + m * k;
    const x = pos(12 + b.d),
      y = 85 - (side ? b.h : b.x) * k;
    const angle = side ? b.v : hf,
      pitch = side ? b.p : 0;
    const end = (a) => y - (x - 26) * Math.tan((pitch + a) * deg);
    const mark = (m, label, ty) =>
      `<path d="M${pos(m)} 36V140" stroke="currentColor" stroke-dasharray="2 4"/><text x="${pos(m)}" y="${ty}">${label}</text>`;
    return `<svg class="distance" viewBox="0 0 400 176" role="img" aria-label="${side ? "側面" : "俯瞰"}。倉庫から人物まで12 m。撮影位置は人物から奥行き方向に${b.d} m"><svg y="34" width="400" height="106" viewBox="0 34 400 106" overflow="hidden"><path fill="#c7d7c8" d="M${x} ${y}L26 ${end(angle / 2)}V${end(-angle / 2)}Z"/></svg>
    <g fill="currentColor" text-anchor="middle" font-size="16">
    <text x="200" y="20">${side ? "側面" : "俯瞰"}　● 撮影位置　${b.d} m</text>
    <path stroke="currentColor" d="M26 85H380"/>
    ${mark(0, "倉庫", 161)}${mark(12, "人物", 161)}${mark(18, "6 m", 161)}${mark(24, "12 m", 161)}
    <path stroke="var(--red)" stroke-width="6" d="M26 85v-34 M${pos(12)} ${side ? 85 : 89}v${side ? -1.8 * k : -8}"/>
    <circle cx="${x}" cy="${y}" r="6" stroke="white" stroke-width="2"/></g></svg>`;
  };
  $("data").innerHTML =
    `<h2>距離で変わる、大きさの比</h2><p>A 固定　6 m ／ 40° ／ 身長 41.21%<br>B　${b.d} m ／ ${round(b.v)}° ／ 投影高 ${round(height)}%<br>左右 ${b.x} m ・ 高さ ${b.h} m ・ 仰角 ${b.p}°<br>水平画角 ${round(hf)}° ・ 背景幅 ${round((18 * Math.tan(20 * deg)) / ((b.d + 12) * Math.cos(b.p * deg) * Math.tan((b.v * deg) / 2)), 3)} 倍（カメラ高で測定）</p>${diagram(false)}${diagram(true)}<p>人物から倉庫まで12 m。6 m 後ろへ下がると、人物までの距離は2倍、倉庫までは18 m から24 m へ。人物の高さを画角で戻すと、倉庫は元の1.5倍に映ります。</p><p>画角だけを狭めると両者が同じ倍率で拡大します。位置を変えることが比率の変化の鍵です。</p><small>水平・中央での画面高比 = 1.8 ÷ (2 × 距離 × tan(縦画角 ÷ 2))。画面外も含む投影値。俯瞰は水平に戻した場合の視野。</small>`;
  $("data").dataset.version = version;
}
const valid = () => /^[a-zA-Z]{2}[0-9]{3}$/.test(s.flight);
const hint = "便名は英字2字と数字3桁です。例 AB123";
function ticket() {
  $("frame").innerHTML =
    `<div class="ticket ${s.night ? "night" : ""} ${s.narrow ? "narrow" : ""} ${s.still ? "still" : ""}"><div><b>FERRY　/　Nº 0194</b><h2>西埠頭　→　灯島</h2>19:40 発　　　片道 ・ 大人 1 名<hr><label for="flight">便名</label><input id="flight" autocomplete="off" spellcheck="false" aria-describedby="feedback help" ${s.phase === "無効" ? "disabled" : ""}><div role="status" id="feedback"></div></div></div><p id="help" class="note">練習用の架空の便です。購入や送信は行いません。</p>`;
  const field = $("flight");
  field.value = s.flight;
  function feedback() {
    const bad = s.phase === "エラー";
    field.setAttribute("aria-invalid", String(bad));
    $("feedback").textContent = bad
      ? s.show
        ? "！ " + hint
        : "入力に問題があります"
      : s.phase === "正常"
        ? "✓ 便名の形式が合っています"
        : "";
    $("edition").textContent = s.show ? "B　具体的な案内" : "A　問題例";
    $("measures").textContent = s.phase;
  }
  field.oninput = () => {
    s.flight = field.value;
    s.phase = "編集中";
    feedback();
  };
  field.onfocus = () => {
    if (s.phase === "初期") s.phase = "フォーカス";
    feedback();
  };
  field.onblur = () => {
    s.phase = valid() ? "正常" : "エラー";
    feedback();
  };
  feedback();
}
function typeset() {
  let v = s.show ? s.line : 1.2;
  $("frame").innerHTML =
    `<div class="folio ${s.narrow ? "narrow" : ""}"><div><b>海峡通信　　VOL. 07　　　19 DEC.</b><h2>潮待ちの夜</h2><p style="line-height:${v}">最終便は19:40。Gate Bには、まだ灯りがある。岸壁にひとり残った切符売りが、風にめくれる時刻表を手で押さえた。海を渡るほんの十五分のあいだにも、島では季節がひとつ先に進んでいる。白い船室の窓が、ひとつ、またひとつと明るくなった。</p></div></div>`;
  $("edition").textContent = s.show ? "B　変更版" : "A　原版";
  $("measures").textContent = "17 px　行高 " + v + " 倍";
}
function practical() {
  if (s.tab === "比較") {
    $("sheet").innerHTML =
      n === 2
        ? "<h2>同じ入力、異なる手がかり</h2><p>A　入力に問題があります</p><p>B　！ " +
          hint +
          "</p><p>エラー時の文例です。入力内容を保ったまま、上の乗船券で A と B を切り替えてください。訂正できたら Tab で欄を離れます。</p>"
        : "<h2>隣の行との距離</h2>" +
          [1.2, s.line]
            .map(
              (v, i) =>
                "<p>" +
                (i ? "B" : "A") +
                "　" +
                v +
                " 倍 ・ " +
                round(17 * v) +
                ' px</p><div style="font:17px/' +
                v +
                ' var(--serif);letter-spacing:0">最終便は19:40。<br>Gate Bには、まだ灯りがある。</div>',
            )
            .join("");
    return;
  }
  if (n === 2) {
    $("sheet").innerHTML =
      "<h2>失焦したとき、直し方が分かるか</h2>" +
      bar(
        ...["初期", "フォーカス", "エラー", "正常", "無効"].map((t) =>
          btn(t, t),
        ),
      ) +
      bar(
        btn("night", "暗い券面", s.night),
        btn("narrow", "狭い券面", s.narrow),
        btn("still", "動きを抑える", s.still),
      ) +
      "<p>状態を選ぶと練習値に戻ります。A の赤枠と曖昧な文では不足した桁が分かりません。B は記号と形式、例を入力欄の横に残します。形式が正しくても便の存在までは確かめられません。</p><small>inline-validation の原則を券売用に再構成。外側の訂正案内は両版に共通です。</small>";
    for (let t of ["初期", "フォーカス", "エラー", "正常", "無効"])
      act(t, () => {
        s.phase = t;
        s.flight = t === "正常" ? "AB123" : t === "初期" ? "" : "AB12";
        draw();
        if (t === "フォーカス") $("flight").focus();
      });
    for (let k of ["night", "narrow", "still"])
      act(k, () => {
        s[k] = !s[k];
        refresh(k);
      });
  } else {
    $("sheet").innerHTML =
      "<h2>一行分の高さを変える</h2>" +
      range("line", ["行高 倍", 1.2, 2.4, 0.1], s.line) +
      bar(btn("narrow", "短い行で試す", s.narrow)) +
      "<p>原版 A は 1.2 倍。文字と本文を固定して、行を見失う箇所を探してください。短い行では広すぎる行間が文のつながりを弱めるかもしれません。</p><small>CSS の単位なし行高は文字サイズに掛かります。読み心地は書体や読む人で変わり、規格への適合を示しません。</small>";
    $("lineNum").parentElement.insertAdjacentHTML(
      "afterend",
      '<div id="sample">最終便は19:40。<br>Gate Bには、まだ灯りがある。</div>',
    );
    $("sample").style.lineHeight = s.line;
    bind("line", (v) => {
      s.line = v;
      s.show = true;
      $("sample").style.lineHeight = v;
      buttons();
      draw();
    });
    act("narrow", () => {
      s.narrow = !s.narrow;
      refresh("narrow");
    });
  }
}
function transaction(mode, value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("fragmenta-phase05", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("prints");
    open.onerror = reject;
    open.onsuccess = () => {
      db = open.result;
      const tx = db.transaction(
          "prints",
          mode === "get" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("prints");
      const req = mode === "put" ? store.put(value, "B") : store[mode]("B");
      tx.oncomplete = () => {
        open.result.close();
        resolve(req.result);
      };
      tx.onabort = reject;
    };
  });
}
const record = () => ({
  schema: 1,
  scene: "harbor-1",
  distanceM: s.b.d,
  verticalDeg: s.b.v,
  heightM: s.b.h,
  offsetM: s.b.x,
  pitchDeg: s.b.p,
});
function decode(v) {
  if (
    !v ||
    v.schema !== 1 ||
    v.scene !== "harbor-1" ||
    Object.keys(v).length !== 7
  )
    throw Error();
  const b = {
    d: v.distanceM,
    v: v.verticalDeg,
    h: v.heightM,
    x: v.offsetM,
    p: v.pitchDeg,
  };
  for (let [k, num] of Object.entries(b)) {
    const [, lo, hi, step] = controls[k];
    if (
      !Number.isFinite(num) ||
      num < lo ||
      num > hi ||
      (k !== "v" && Math.abs(num / step - Math.round(num / step)) > 1e-6)
    )
      throw Error();
  }
  return b;
}
function diff(a, b) {
  return (
    Object.keys(controls)
      .filter((k) => a[k] !== b[k])
      .map(
        (k) => controls[k][0] + "　" + round(a[k], 5) + " → " + round(b[k], 5),
      )
      .join("、") || "差なし"
  );
}
function instruction() {
  if (n === 3)
    return (
      "/* tool-japanese-typography / 1 */\np { font-size: 17px; line-height: " +
      s.line +
      "; letter-spacing: 0; }"
    );
  if (n === 2)
    return "便名の値を保つ。失焦時に英字2字と数字3桁を検査し、形式と例をラベル付近に出す。色だけに頼らず、焦点を移さない。";
  if (n === 1)
    return (
      "樹冠中心を" +
      (s.center ? "中央" : "右上の三分割交点") +
      "に置く。木の大きさ・背景・色を保ち、地平線を加えない。"
    );
  return (
    "渡し場　B ／ " +
    JSON.stringify(record(), null, 2) +
    "\n固定　横3:2、人物の足 (0,0,0) m、身長1.8 m、背景 z = −12 m。Y上、−Z向き。\n変更　" +
    diff(base, s.b) +
    "\n左右・高さ・距離の順にカメラを配置し、仰角と垂直画角を適用。背景と人物の投影を確認。画像の一括拡大は避ける。"
  );
}
function output() {
  $("out").value = instruction();
  $("stale").textContent =
    snapshot && snapshot !== instruction() ? "取得時と現在値が異なります" : "";
  $("difference").textContent =
    n === 0
      ? diff(base, s.b)
      : n === 3
        ? "行高 1.2 → " + s.line
        : n === 1
          ? s.center
            ? "右上 → 中央"
            : "差なし"
          : "曖昧な文 → 形式と例";
}
function exportPanel() {
  $("sheet").innerHTML =
    `<h2>B の${n === 3 ? "CSS" : "制作指示"}</h2><p id="difference"></p><p>試作 v1 ・ ${["透視投影で再構成し、人物と倉庫の比を確認", "平面上で位置を変え、余白を確認", "入力欄に適用し、Tab で訂正を確認", "本文へ適用し、折り返しを確認"][n]}。取得対象は生成設定と自作説明のみ。図・本文・ブランド・原資料の転載許諾は含みません。</p><textarea id="out" aria-label="取得する全文" readonly></textarea>${bar(btn("select", "全文を選択"), btn("copy", "コピー"), ...(n ? [] : [btn("save", "B を保存"), btn("share", "共有内容を確認")]))}<p id="stale"></p><div id="preview"></div>`;
  act("select", () => {
    $("out").focus();
    $("out").select();
    snapshot = instruction();
  });
  act("copy", async () => {
    const text = instruction();
    try {
      await navigator.clipboard.writeText(text);
      snapshot = text;
      say("コピーしました");
    } catch {
      $("select").click();
      say("選択した全文を手動でコピーしてください");
    }
  });
  if (n) return;
  act("share", () => {
    $("preview").innerHTML =
      '<p>試験用文字列 ・ 送信なし。版と撮影値だけを含みます。主題、便名、検索語、画像は除外。履歴に残る場合があります。</p><textarea readonly aria-label="共有文字列"></textarea>';
    $("preview").lastChild.value =
      "#harbor/" + encodeURIComponent(JSON.stringify(record()));
  });
  act("save", async () => {
    const value = record();
    try {
      const old = await transaction("get");
      if (old) {
        const delta = diff(decode(old), decode(value));
        if (delta === "差なし") return say("同じ条件を保存済みです");
        if (!confirm("1枠の保存版を置き換えますか？\n" + delta)) return;
      }
      await transaction("put", value);
      say("渡し場 B をこの端末に保存しました");
    } catch {
      say("保存できません。全文を選択して控えてください");
    }
  });
}
const dialog = document.querySelector("dialog");
act("close", () => dialog.close());
act("expand", () => {
  const clone = $("frame").cloneNode(true);
  clone.removeAttribute("id");
  clone.style.width = "100%";
  clone.innerHTML = clone.innerHTML.replaceAll("sky", "fullsky");
  $("modal").replaceChildren(clone);
  dialog.showModal();
});
act("saved", async () => {
  $("modal").innerHTML = "<h2>保存版　／　渡し場 B</h2>";
  dialog.showModal();
  try {
    stored = await transaction("get");
    if (!stored) {
      $("modal").innerHTML +=
        "<p>保存はまだありません。渡し場の「持ち出す」から B を残せます。</p>";
      return;
    }
    const b = decode(stored);
    $("modal").innerHTML +=
      "<p>作業中の B → 保存版　" +
      diff(states[0].b, b) +
      "</p>" +
      bar(
        btn("restore", "B に復元して原版と比較"),
        btn("remove", "保存版を削除"),
      );
    act("remove", async () => {
      try {
        await transaction("delete");
        dialog.close();
        say("削除しました");
      } catch {
        say("削除できません");
      }
    });
    act("restore", async () => {
      try {
        if (b.p) await loadTilt();
        states[0] = { ...initial(), b, show: true, mode: "pair", tab: "比較" };
        dialog.close();
        if (location.hash === "#harbor") route();
        else location.hash = "harbor";
      } catch {
        $("restore").textContent = "取得失敗・再試行";
      }
    });
  } catch {
    $("modal").innerHTML += "<p>保存版を読めません。現在の版を維持します。</p>";
  }
});
const status = {
  live: "掲載項目",
  draft: "草稿・未検証",
  tool: "実用",
  collection: "組",
  proposal: "企画・利用不可",
};
const normalize = (t) => t.normalize("NFKC").toLowerCase().trim();
const row = (key, title, note) =>
  `<a class="row" href="#${key}"><span>${title}<br><small>${key}</small></span><small>${note}　↗</small></a>`;
function results() {
  const { catalog, speed, retired } = library;
  const words = normalize(query).split(/\s+/);
  const rows = catalog.filter((item) =>
    words.every(
      (w) =>
        normalize(
          item.join(" ") +
            " " +
            (speed[2].split(" ").includes(item[0]) ? speed.join(" ") : "") +
            (item[0] === "tool-japanese-typography" ? " 文字の余白" : ""),
        ).includes(w) || retired[w.toUpperCase()] === item[0],
    ),
  );
  $("results").innerHTML =
    '<p role="status">' +
    rows.length +
    " 件" +
    (rows.length ? "" : " ・ 条件を解除してお試しください") +
    "</p>" +
    (words.some((w) => w && speed.join(" ").includes(w))
      ? "<p>疾走感 ｜ " +
        speed[2] +
        "<br>走者の傾きに背景の斜線を重ね、進行方向に視線を導く案です。効果は未検証です。</p>"
      : "") +
    rows.map(([id, t, , pub]) => row(id, t, status[pub])).join("");
}
let indexPosition = 0;
$("page").addEventListener("click", (e) => {
  if (location.hash === "#index" && e.target.closest("a"))
    indexPosition = scrollY;
});
const extras = ["idea-color-01", "tool-markdown-editor"];
async function route() {
  const generation = ++loadNo;
  snapshot = "";
  clearTimeout(noticeTimer);
  $("notice").textContent = "";
  const [key, fragment, extra] = location.hash.slice(1).split("/");
  n = works.findIndex((w) => normalize(w[0]) === normalize(key || "harbor"));
  if (n === 0 && fragment) {
    try {
      if (extra !== undefined || fragment.length > 1500) throw Error();
      const b = decode(JSON.parse(decodeURIComponent(fragment)));
      if (b.p) await loadTilt();
      if (generation !== loadNo) return;
      states[0] = Object.keys(base).every(
        (k) => Math.abs(base[k] - b[k]) < 1e-6,
      )
        ? initial()
        : { ...initial(), b, show: true };
    } catch {
      if (generation !== loadNo) return;
      say("復元できません。作業値を維持しました");
    }
  }
  const page = $("page");
  $("work").hidden = n < 0;
  page.hidden = n >= 0;
  window.scrollTo(0, 0);
  if (n >= 0) {
    s = states[n];
    const [, title, genre, q] = works[n];
    document.title = title + " ｜ Fragmenta";
    $("title").textContent = title;
    $("question").innerHTML = q;
    $("genre").textContent = genre;
    $("plate").textContent = "PLATE　0" + (n + 1) + " / 04";
    const next = works[(n + 1) % 4];
    $("next").href = "#" + next[0];
    $("next").innerHTML =
      (n === 0 ? print(false, "thumb", true) : "") +
      "<div><small>次の作品　／　0" +
      (((n + 1) % 4) + 1) +
      '</small><div class="name">' +
      next[1] +
      "</div></div>";
    $("expand").hidden = n >= 2;
    refresh();
    performance.mark("basic-ready");
    return;
  }
  document.title = "作品案内 ｜ Fragmenta";
  if (key === "series") {
    page.innerHTML =
      "<h1>比較の展覧会</h1>" +
      works
        .map(([id, t, g], i) => row(id, "0" + (i + 1) + "　" + t, g))
        .join("") +
      "<h2>資料室</h2>" +
      row(extras[0], "モノクローム配色", "草稿・未検証") +
      row(extras[1], "Markdownエディター・プレビュー", "企画・利用不可");
    return;
  }
  page.innerHTML = "<h1>索引</h1><p>全334件の名称・状態を読み込み中</p>";
  try {
    if (!library) {
      const response = await fetch("index.json");
      if (!response.ok) throw Error();
      const data = await response.json();
      if (generation !== loadNo) return;
      library = data;
    }
    if (key === "index") {
      page.innerHTML =
        '<h1>索引</h1><label>名称・ID・主題<input id="search" type="search" placeholder="例　疾走感"></label>' +
        bar(btn("speed", "疾走感"), btn("clear", "条件解除")) +
        '<div id="results"></div>';
      $("search").value = query;
      $("search").oninput = (e) => {
        query = e.target.value;
        results();
      };
      for (let k of ["speed", "clear"])
        act(k, () => {
          query = k === "clear" ? "" : "疾走感";
          $("search").value = query;
          results();
        });
      results();
      window.scrollTo(0, indexPosition);
      return;
    }
    const id = library.retired[key.toUpperCase()] || key;
    const item = library.catalog.find((i) => normalize(i[0]) === normalize(id));
    if (item && works.some((w) => w[0] === item[0])) {
      location.replace("#" + item[0]);
      return;
    }
    page.innerHTML =
      (item
        ? "<small>" +
          item[0] +
          " ｜ " +
          status[item[3]] +
          "</small><h1>" +
          item[1] +
          "</h1>"
        : "<h2>無効な ID</h2>") +
      (key === extras[0]
        ? '<p>一色に絞ったとき、明暗だけで見出しと本文を読み分けられるか。たとえば時刻表の発車時刻だけを濃くする案を試す。これは応用仮説で、可読性は未確認です。</p><p>台帳の参照先　<a href="https://creativehut.org/library/colour-schemes-and-harmonies/" rel="noreferrer">Creative Hut Academy ｜ Colour Schemes ↗</a><br>対象は色相環上の組み合わせ。対応は一部で、明暗の効果まで裏付ける資料としては未照合です。転載条件は別途確認が必要です。</p>'
        : key === extras[1]
          ? "<p>記事や手順を Markdown で書き、整形後の見え方を確認する構想です。採用は未決定で、編集機能は利用できません。</p>"
          : item
            ? "<p>試作対象外</p>"
            : "") +
      '<a href="#index">← 索引に戻る</a>';
  } catch {
    if (generation === loadNo) {
      page.innerHTML =
        "<p>取得失敗。開いていた作品の条件は保持しています。</p>" +
        bar(btn("retry", "再試行")) +
        '<a href="#harbor">渡し場に戻る</a>';
      act("retry", route);
    }
  }
}
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !dialog.open &&
    !$("lab").open &&
    n >= 0 &&
    s.tab &&
    !event.isComposing
  ) {
    const k = tabs.indexOf(s.tab);
    s.tab = "";
    refresh("tab" + k);
    $("tab" + k).scrollIntoView({ block: "nearest" });
  }
});
document.querySelector(".skip").onclick = (e) => {
  e.preventDefault();
  const target = n >= 0 ? $("title") : $("page");
  target.tabIndex = -1;
  target.focus();
};
installLab({
  read: () => (s.show || s.mode !== "single" ? s.b : base),
  apply: (c) => {
    s.mode = "single";
    s.tab = "";
    preset(c, "launch");
    $("frame").scrollIntoView({ block: "nearest" });
  },
});
// Local files cannot navigate a blob:null link in Chromium. Route via the outer document.
if (location.protocol === "blob:" && parent !== window)
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link?.target === "_top" && ["#/", "#/find/"].includes(link.hash)) {
      e.preventDefault();
      parent.postMessage(link.hash, "*");
      return;
    }
    const href = link?.getAttribute("href");
    if (/^#[a-zA-Z0-9-]+$/.test(href) && href !== "#title") {
      e.preventDefault();
      parent.postMessage(href, "*");
    }
  });
window.onhashchange = () => {
  $("lab").close();
  route();
};
route();
