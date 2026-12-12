import { initial, world, corrected, project, refs, rad } from "./model.js";
import { svg } from "./svg.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const groups = [
  [
    "視点",
    ["d", "距離 m", 2, 36, 0.1],
    ["v", "縦画角 °", 12, 90, 0.5],
    ["x", "左右 m", -4, 4, 0.1],
    ["y", "高さ m", 0.2, 4, 0.1],
    ["pitch", "仰角 °", -30, 30, 1],
  ],
  [
    "描画",
    ["view", "副画面", ["SVG", "GL", "なし"]],
    ["bands", "陰影 段数（0 連続）", [3, 2, 0]],
    ["shadow", "影 px", [512, 1024, 0]],
    ["outline", "輪郭線"],
    ["quick", "簡略 SVG（ドラッグ中は立体を休止）"],
  ],
  [
    "光",
    ["az", "方位 °", -180, 180, 1],
    ["el", "仰角 °", 5, 85, 1],
    ["power", "強度", 0, 2, 0.1],
    ["blur", "ぼかし texel", 0, 8, 1],
  ],
  [
    "P-001 ｜ 作画模型",
    ["shift", "腰 m", -0.3, 0.3, 0.01],
    ["hip", "骨盤 °", -12, 12, 1],
    ["shoulder", "肩 °", -15, 15, 1],
    ["turn", "回旋 °", -45, 45, 1],
    ["lift", "腰の上下 m", -0.16, 0.24, 0.01],
    ["single", "片脚支持"],
    ["bones", "骨格"],
    ["guides", "肩と腰の線"],
    ["support", "足裏と骨盤投影"],
    ["back", "背面（P-001）"],
    ["body", "模型の面"],
    ["lineOnly", "白地の輪郭（P-001）"],
  ],
];
let preview = false;
let s = { ...initial },
  version = 0,
  gpu = null,
  generation = 0,
  frames = 0,
  want = false,
  geometry,
  dirty = true;
const inputs = {},
  scenes = ["渡し場", "灯り", "P-001"];
function valid(a) {
  return (
    scenes.includes(a.scene) &&
    groups.every(([, ...items]) =>
      items.every(([k, , min, max]) =>
        Array.isArray(min)
          ? min.includes(a[k])
          : min === undefined
            ? typeof a[k] === "boolean"
            : Number.isFinite(a[k]) && a[k] >= min && a[k] <= max,
      ),
    )
  );
}
try {
  const saved = JSON.parse(sessionStorage.getItem("render1"));
  if (
    saved?.seed === 17 &&
    saved.schema === 1 &&
    valid(saved.s) &&
    Number.isSafeInteger(saved.version)
  ) {
    s = saved.s;
    version = saved.version;
  }
} catch {}
function update(p) {
  const next = { ...s, ...p };
  if (!valid(next)) return;
  s = next;
  version++;
  try {
    sessionStorage.setItem(
      "render1",
      JSON.stringify({ s, version, seed: 17, schema: 1 }),
    );
  } catch {}
  dirty = true;
  draw();
}
function button(id, name, fn) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = fn;
  $(id).append(b);
  return b;
}
const tabs = scenes.map((scene) =>
  button("scenes", scene, () => update({ scene })),
);
for (const [title, ...items] of groups) {
  const section = document.createElement("details");
  section.open = true;
  section.innerHTML = "<summary>" + title + "</summary>";
  $("controls").append(section);
  for (const [k, name, min, max, step] of items) {
    const row = document.createElement("label");
    row.textContent = name;
    section.append(row);
    inputs[k] = [];
    for (const type of Array.isArray(min)
      ? ["select"]
      : min === undefined
        ? ["checkbox"]
        : ["range", "number"]) {
      const el = document.createElement(type === "select" ? "select" : "input");
      if (type === "select") for (const v of min) el.add(new Option(v, v));
      else if (type === "checkbox") el.type = type;
      else
        Object.assign(el, {
          type,
          min,
          max,
          step: type === "number" ? "any" : step,
        });
      el.setAttribute("aria-label", name + (type === "number" ? " 数値" : ""));
      el.id = k + (type === "number" ? "Num" : "");
      el.addEventListener(type === "number" ? "change" : "input", () => {
        const value =
          type === "checkbox"
            ? el.checked
            : typeof initial[k] === "string"
              ? el.value
              : el.value === ""
                ? NaN
                : Number(el.value);
        if (valid({ ...s, [k]: value })) {
          preview = type === "range" && s.quick;
          update({ [k]: value });
        } else {
          el.value = s[k];
          $("notice").textContent =
            name + " は " + min + " 〜 " + max + " の範囲で入力してください";
        }
      });
      row.append(el);
      inputs[k].push(el);
      el.addEventListener("change", () => {
        if (preview) {
          preview = false;
          draw();
        }
        $("announce").textContent =
          name +
          " " +
          (type === "checkbox" ? el.checked : el.value) +
          "　" +
          $("info").textContent;
      });
    }
  }
}
const poses = [
  ["両足", { shift: 0, hip: 0, shoulder: 0, lift: 0, single: false }],
  ["片脚", { shift: 0.14, hip: 8, shoulder: -6, single: true, lift: 0 }],
  ["届かない例", { lift: 0.21 }],
];
let lastScene;
function draw() {
  if (document.hidden) {
    dirty = true;
    return;
  }
  const active = gpu && !preview;
  const pose = s.scene === "P-001",
    port = s.scene === "渡し場",
    dual = s.view !== "なし",
    both = active && s.view === "GL";
  if (lastScene !== s.scene) {
    lastScene = s.scene;
    $("presets").replaceChildren();
    for (const [name, p] of pose
      ? poses
      : port
        ? [
            ["A　6 m", { d: 6, v: 40 }],
            ["B　12 m", { d: 12, v: 40 }],
            ["C　身長固定", { d: 12, v: corrected }],
            ["画角だけ", { d: 6, v: corrected }],
          ]
        : [
            ["45°", { az: 0, el: 45, blur: 0 }],
            ["反転", { az: 180, el: 45, blur: 0 }],
            ["真上近く", { el: 85 }],
          ]) {
      button("presets", name, () =>
        update(port ? { x: 0, y: 0.9, pitch: 0, ...p } : p),
      );
    }
    tabs.forEach((t, i) =>
      t.setAttribute("aria-pressed", scenes[i] === s.scene),
    );
    $("d").closest("details").hidden = pose;
  }
  for (const [k, list] of Object.entries(inputs))
    for (const e of list)
      if (e.type === "checkbox") e.checked = s[k];
      else
        e.value = k === "v" && s.v === corrected ? corrected.toFixed(5) : s[k];
  $("stage").className = dual ? (both ? "" : "stack") : "single";
  canvas.hidden = !active;
  canvas.className = both || !dual ? "full" : "";
  geometry = world(s);
  if (active) {
    try {
      gpu.draw(s, geometry, $("shot").getBoundingClientRect().width);
    } catch (e) {
      fallback("描画失敗 " + e.message);
      return;
    }
  }
  $("shot").innerHTML = svg(s, geometry, false, !!active);
  $("aux").innerHTML = dual ? svg(s, geometry, true, !!both) : "";
  const pts = refs.map((p) => project(s, p));
  const fig = (pts[0][1] - pts[1][1]) * 100,
    store = (pts[3][0] - pts[2][0]) * 100;
  const err = Math.max(...geometry.legs.map((l) => l.error));
  $("warning").textContent =
    err > 1e-6
      ? "届きません。赤＝要求点、白＝到達点。最大差 " +
        (err * 100).toFixed(2) +
        " cm"
      : s.single
        ? "片脚を離しています。静止姿勢の参考のみ。"
        : "";
  $("captions").textContent =
    (pose ? (s.back ? "背面" : "正面") : "撮影像") +
    (dual ? "　/　" + (pose ? "側面" : "俯瞰・水平断面") : "") +
    "　・　" +
    (active ? "WebGL2" : "SVG") +
    "　#" +
    version +
    (port && s.quick && (!active || (dual && !both)) ? "（簡略図）" : "");
  $("info").textContent = pose
    ? "腰 " +
      s.shift +
      " m　骨盤 " +
      s.hip +
      "°　肩 " +
      s.shoulder +
      "°　接地 " +
      geometry.feet.length +
      " 足"
    : port
      ? "基準人物 " +
        fig.toFixed(2) +
        "% 高　倉庫 " +
        store.toFixed(2) +
        "% 幅　" +
        s.v.toFixed(3) +
        "°"
      : "柱中心線の影 " +
        (2 / Math.tan(s.el * rad)).toFixed(3) +
        " m　光仰角 " +
        s.el +
        "°";
  $("why").textContent = pose
    ? "肩だけ水平に戻して、印象を比べてください。床への投影は骨盤中心です。重心・動作の安全性は判定しません。"
    : port
      ? "B で距離を倍にし、C で人物の高さを戻すと倉庫は A の 1.5 倍。画角だけでは比率は変わりません。各ボタンで正面・水平に戻ります。"
      : "球面の境界は面の向きによる陰影。床の境界は光が遮られる落ち影。ぼかし幅はフィルターの近似です。";
  const a = port ? s.pitch : s.el,
    len = port ? s.d : 2 / Math.tan(s.el * rad),
    h = port ? s.y : 2,
    scale = Math.min(
      275 / len,
      42,
      165 / (h + (port ? len * Math.abs(Math.tan(a * rad)) : 0)),
    );
  $("side").innerHTML = pose
    ? ""
    : '<svg viewBox="0 0 360 210"><path stroke="#316874" fill="none" stroke-width="2" d="M10 180H350 M30 180v-' +
      h * scale +
      "l" +
      len * scale +
      " " +
      (port ? -len * scale * Math.tan(a * rad) : h * scale) +
      '"/><text x="10" y="205" fill="#17374a">側面　' +
      h +
      " m　/　" +
      a +
      "°　" +
      (port ? "光軸" : "影の断面") +
      "</text></svg>";
  $("dump").textContent = JSON.stringify(
    {
      schema: 1,
      seed: 17,
      version,
      s,
      referenceUV: pose ? null : pts,
      legs: geometry.legs,
    },
    null,
    2,
  );
  for (const id of ["shot", "aux", "info"]) $(id).dataset.version = version;
  frames++;
  dirty = false;
}
function fallback(reason) {
  generation++;
  gpu?.dispose();
  gpu = null;
  $("notice").textContent = reason;
  draw();
}
async function enable() {
  want = true;
  if (gpu) return;
  const token = ++generation;
  $("notice").textContent = "立体を準備中";
  try {
    const { setup } = await import("./gl.js");
    if (token !== generation) return;
    gpu = setup(canvas);
    $("notice").textContent = "立体表示中。GL は同じ描画面を分割します。";
    draw();
  } catch (e) {
    if (token !== generation) return;
    fallback(
      "立体を開始できません。SVG を継続。再試行は再読み込み後に。 " + e.message,
    );
  }
}
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  fallback("描画を中断。SVG で継続します。");
});
canvas.addEventListener("webglcontextrestored", () => {
  if (want) enable();
});
$("enable").onclick = enable;
$("stop").onclick = () => {
  want = false;
  fallback("SVG 表示中");
};
$("reset").onclick = () => update(initial);
new ResizeObserver(() => draw()).observe($("stage"));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && dirty) draw();
});
window.lab = {
  update,
  enable,
  state: () => ({ s, version, frames }),
  gpu: () => gpu,
};
$("notice").textContent = "SVG 表示中";
draw();
