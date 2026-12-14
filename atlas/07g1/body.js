import * as T from "./three.js";

const vertexShader = `
#include <common>
#include <skinning_pars_vertex>
varying vec3 N;
void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  N=normalMatrix*objectNormal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
}`;
const fragmentShader = `
varying vec3 N;
uniform float style, tone;
void main(){
  vec3 n=normalize(N);
  float key=dot(n,normalize(vec3(-.75,.95,.56)));
  float rim=pow(1.-abs(n.z),3.);
  vec3 ink=vec3(.043,.093,.148),cream=vec3(.989,.929,.804),red=vec3(.92,.255,.117);
  vec3 paper=mix(vec3(.205,.265,.32),cream,clamp(.37+.64*key+.09*n.y+.17*rim,0.,1.));
  vec3 c=paper;
  if(style==1.){
    vec3 base=tone<.5?vec3(.16,.25,.35):tone<1.5?vec3(.875,.59,.413):tone<2.5?red:tone<3.5?cream:vec3(.14,.585,.54);
    c=key<-.13?mix(base,ink,.64):key<.56?base:mix(base,cream,.28);
    if(abs(n.z)<.19)c=ink;
  }
  if(style==2.){
    c=key<.32 || tone<.5?ink:tone>1.5 && tone<2.5?red:cream;
    if(key>.83)c=cream;
    if(key>.19 && key<.32 && length(mod(gl_FragCoord.xy,4.)-2.)<.96)c=cream;
    c+=.06*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
  }
  if(style==3.)c=mix(vec3(.89,.875,.82),paper,.36);
  if(style==4.)c=ink;
  gl_FragColor=vec4(c,1.);
}`;

const clips =
  "Stand Contrapposto Stride Sprint LookBack Squat Leap Land Lean Sit Reach LookUp Start Walk Run Jump Turn".split(
    " ",
  );
const views = [
  [0, 0],
  [90, 0],
  [42, -7],
  [38, -53],
  [38, 29],
  [180, 0],
];
const $ = (id) => document.getElementById(id);
const canvas = $("stage"),
  baseContext = canvas.getContext("2d");
let ctx = baseContext,
  annotation;
const capture = new URLSearchParams(location.search).has("capture");
document.body.classList.toggle("capture", capture);
function options(id, names) {
  names.split(" ").forEach((name, i) => $(id).add(new Option(name, i)));
}
options(
  "pose",
  "立位 コントラポスト 歩行 疾走 振り返り しゃがみ 跳躍 着地 前傾 椅子に座る 手を伸ばす 見上げる 立位から歩行 歩行サイクル 疾走サイクル 跳躍と着地 振り返る",
);
options("view", "正面 側面 斜め 俯瞰 あおり 背面");
options("style", "立体 トゥーン 版画 構造 黒影");
const V = T.Vector3;
const rad = Math.PI / 180;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(31, 1, 0.05, 30);
let renderer,
  mixer,
  actions,
  action,
  pose = 3,
  mode = 1,
  t = 0,
  running = false,
  visible = true,
  raf = 0,
  last = 0;
let W, H;
const style = { value: 1 };
const bones = {};
const point = (name) => bones[name].getWorldPosition(new V());
const toe = (s) => bones["foot" + s].localToWorld(new V(0, 0.18, 0));
const project = (v) => {
  const p = v.clone().project(camera);
  return [(1 + p.x) * W * 0.5, (1 - p.y) * H * 0.5];
};
function line(points, color, width, dash = []) {
  ctx.beginPath();
  for (const p of points) ctx.lineTo(...project(p));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}
function floor(unit) {
  const poster = mode === 2;
  ctx.fillStyle = ["#e6e2d8", "#efb267", "#ec5730", "#f5f2e8", "#f5f2e8"][mode];
  ctx.fillRect(0, 0, W, H);
  if (poster) {
    ctx.fillStyle = "#ffce7b";
    ctx.beginPath();
    ctx.arc(0.48 * W, 0.39 * H, 0.37 * unit, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#db4829";
    for (let i = 0; i < 6; i++)
      ctx.fillRect(0, H * (0.75 + i * 0.025), W, 0.012 * H);
  }
  if ($("guide").checked || mode === 3 || pose === 13 || pose === 14) {
    const speed = [1.2, 3.6][pose - 13] || 0;
    for (let i = -8; i <= 8; i++) {
      const z = i * 0.4 - ((t * speed) % 0.4);
      line([new V(-2, 0, z), new V(2, 0, z)], "#34445138", unit * 0.0017);
    }
    for (const x of [-0.5, 0.5])
      line([new V(x, 0, -3), new V(x, 0, 3)], "#34445138", unit * 0.002);
  }
  if (mode === 4) return;
  // A single diffuse mass under the pelvis anchors an airborne figure.
  const lift = Math.min(point("footL").y, point("footR").y);
  const airborne = Math.min(1, Math.max(0, (lift - 0.10) / 0.10));
  if (airborne > 0) {
    const hip = point("pelvis");
    const [x, y] = project(new V(hip.x, 0, hip.z));
    ctx.fillStyle = "rgba(18,30,45," + 0.18 * airborne + ")";
    ctx.beginPath();
    ctx.ellipse(x, y, unit * .16, unit * (.014 + .06 * Math.abs(Math.sin(+$("pitch").value * rad))), 0, 0, 7);
    ctx.fill();
  }
  for (const s of ["L", "R"]) {
    const p = point("foot" + s);
    const [x, y] = project(new V(p.x, 0, p.z + 0.07));
    ctx.fillStyle = "rgba(18,30,45," + 0.2 * (1 - airborne) / (1 + 5 * Math.abs(p.y)) + ")";
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      unit * 0.105,
      unit * (0.012 + 0.058 * Math.abs(Math.sin(+$("pitch").value * rad))),
      0,
      0,
      7,
    );
    ctx.fill();
  }
  if (pose === 9) {
    const hip = point("pelvis"),
      z = hip.z;
    const y = 0.4;
    for (const x of [-0.22, 0.22]) {
      line(
        [
          new V(x, 0, z - 0.17),
          new V(x, y, z - 0.17),
          new V(x, y, z + 0.21),
          new V(x, 0, z + 0.21),
        ],
        "#344450",
        unit * 0.01,
      );
    }
    line(
      [new V(-0.22, y, z + 0.21), new V(0.22, y, z + 0.21)],
      "#344450",
      unit * 0.015,
    );
  }
}
function overlay(u) {
  const p = point("pelvis"),
    base = new V(p.x, 0, p.z);
  if ($("guide").checked || mode === 3) {
    line([p, base], "#ce4023", u * 0.003, [u * 0.009, u * 0.007]);
    for (const s of ["L", "R"]) {
      const a = point("foot" + s),
        b = toe(s);
      if (a.y < 0.125 || b.y < 0.068) {
        a.y = b.y = 0;
        line([a, b], "#eca31c", u * 0.018);
      }
    }
  }
  if (!$("bones").checked && mode !== 3) return;
  const ink = "#162d3b",
    red = "#cf3821";
  const joints = new Set();
  function chain(names, color = ink) {
    const nodes = names.split(" ");
    nodes.forEach((n) => joints.add(n));
    line(nodes.map(point), color, u * 0.005);
  }
  chain("pelvis spine chest neck head");
  for (const s of ["L", "R"]) {
    chain("arm@ fore@ hand@".replaceAll("@", s));
    chain("thigh@ shin@ foot@".replaceAll("@", s));
    line([point("foot" + s), toe(s)], ink, u * 0.004);
  }
  chain("armL armR", red);
  chain("thighL thighR", red);
  const left = point("footL"),
    right = point("footR");
  const support = left.y < right.y ? left : right;
  ctx.beginPath();
  ctx.moveTo(...project(point("head")));
  ctx.quadraticCurveTo(
    ...project(
      p
        .clone()
        .multiplyScalar(2)
        .addScaledVector(point("head"), -0.5)
        .addScaledVector(support, -0.5),
    ),
    ...project(support),
  );
  ctx.strokeStyle = "#148096";
  ctx.lineWidth = u * 0.004;
  ctx.stroke();
  for (const n of joints) {
    ctx.beginPath();
    ctx.arc(...project(point(n)), u * 0.006, 0, 7);
    ctx.fillStyle = "#fff8e6";
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = u * 0.0025;
    ctx.stroke();
  }
}
function draw() {
  const az = +$("yaw").value * rad,
    el = -$("pitch").value * rad;
  const target = new V(
    0,
    [5, 7, 9].includes(pose)
      ? 0.67
      : pose === 6
        ? 1.35
        : pose === 15
          ? 1.29
          : 0.92,
    0,
  );
  const radius =
    ((pose === 15 ? 5.35 : pose === 6 ? 4.8 : 4.28) *
      Math.max(1, (1.03 * H) / W)) /
    $("zoom").value;
  camera.position
    .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    .multiplyScalar(radius)
    .add(target);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  style.value = mode;
  if (action) {
    action.time = Math.min(t, window.durations[pose]);
    mixer.update(0);
  }
  scene.updateMatrixWorld(true);
  const u = Math.min(H, W);
  ctx = baseContext;
  floor(u);
  renderer.render(scene, camera);
  if (capture) ctx.drawImage(renderer.domElement, 0, 0);
  else {
    ctx = annotation;
    ctx.clearRect(0, 0, W, H);
  }
  overlay(u);
  $("time").value = t;
}
let dragging = false, settle;
function orbit() {
  if (!dragging) {
    dragging = true;
    resolution();
  }
  draw();
  clearTimeout(settle);
  settle = setTimeout(() => {
    dragging = false;
    resolution();
    draw();
  }, 180);
}
function resolution() {
  const scale = !capture && (dragging || running) ? Math.min(1, (dragging ? 288 : 640) / Math.max(W, H)) : 1;
  renderer.setSize(Math.round(W * scale), Math.round(H * scale), false);
}
function resize() {
  const dpr = capture
    ? 1
    : Math.min(
        devicePixelRatio,
        1.6,
        1200 / Math.max(canvas.clientWidth, canvas.clientHeight),
      );
  W = canvas.width = Math.round(canvas.clientWidth * dpr);
  H = canvas.height = Math.round(canvas.clientHeight * dpr);
  if (!capture) {
    annotation.canvas.width = W;
    annotation.canvas.height = H;
  }
  resolution();
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  draw();
}
function select(i) {
  pose = i;
  $("pose").value = i;
  t = 0;
  mixer.stopAllAction();
  action = actions[i];
  if (action) {
    action.reset().setLoop(T.LoopOnce, 1).play();
    action.clampWhenFinished = true;
    action.paused = true;
  }
  $("time").max = window.durations[i];
  $("time").disabled = i < 12;
  $("note").textContent =
    i < 12
      ? "静止姿勢です。再生すると関連する動作に移ります。"
      : "24 コマ／秒　" + window.durations[i].toFixed(2) + " 秒";
}
function view(i) {
  $("view").value = i;
  [$("yaw").value, $("pitch").value] = views[i];
  // A shallower three-quarter view leaves a gap behind the trailing elbow.
  if (pose === 3 && i === 2) $("yaw").value = 68;
  $("zoom").value = 1;
}
function frame(now) {
  raf = 0;
  if (!running || !visible || document.hidden) return;
  t += Math.min(0.1, (now - last) / 1000) * $("speed").value;
  if (t >= window.durations[pose]) {
    const excess = t - window.durations[pose];
    if (pose === 12) select(13);
    t = excess % window.durations[pose];
  }
  last = now;
  draw();
  raf = requestAnimationFrame(frame);
}
function play(active) {
  const changed = running !== active;
  running = active;
  if (changed && !capture) {
    resolution();
    draw();
  }
  $("play").textContent = active ? "停止" : "再生";
  cancelAnimationFrame(raf);
  if (active) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}
function motion() {
  if (pose < 12) select([12, 12, 13, 14, 16, 15, 15, 15, 14, 12, 16, 16][pose]);
}
function bind() {
  $("pose").onchange = (e) => {
    play(false);
    select(+e.target.value);
    draw();
  };
  $("view").onchange = (e) => {
    view(+e.target.value);
    draw();
  };
  $("style").onchange = (e) => {
    mode = +e.target.value;
    draw();
  };
  $("reset").onclick = () => {
    view(2);
    draw();
  };
  for (const id of ["bones", "guide", "yaw", "pitch", "zoom"])
    $(id).oninput = ["bones", "guide"].includes(id) ? draw : orbit;
  $("play").onclick = () => {
    motion();
    play(!running);
  };
  $("time").oninput = (e) => {
    play(false);
    t = +e.target.value;
    draw();
  };
  for (const [id, k] of [
    ["next", 1],
    ["prev", -1],
  ])
    $(id).onclick = () => {
      play(false);
      motion();
      const duration = window.durations[pose];
      t = ((Math.round(t * 24) + k) / 24 + duration) % duration;
      draw();
    };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    let x = e.clientX,
      y = e.clientY;
    canvas.onpointermove = (e) => {
      $("yaw").value =
        ((+$("yaw").value + (x - e.clientX) * 0.7 + 540) % 360) - 180;
      $("pitch").value = +$("pitch").value + (y - e.clientY) * 0.5;
      x = e.clientX;
      y = e.clientY;
      orbit();
    };
  };
  canvas.onlostpointercapture = () => (canvas.onpointermove = null);
  document.onvisibilitychange = () => play(running);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play(running);
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
}
async function init() {
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  // Keep GPU output on its own layer in the browser. Only offline capture
  // reads back the color buffer, so we can export one composite image.
  if (!capture) {
    annotation = document.createElement("canvas").getContext("2d");
    for (const layer of [renderer.domElement, annotation.canvas]) {
      layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
      canvas.parentElement.append(layer);
    }
  }
  const gltf = await new T.GLTFLoader().loadAsync("./body.glb");
  scene.add(gltf.scene);
  mixer = new T.AnimationMixer(gltf.scene);
  actions = clips.map((name) => {
    const clip = gltf.animations.find((a) => a.name === name);
    if (clip) {
      const first = Math.min(...clip.tracks.map((track) => track.times[0]));
      clip.tracks.forEach((track) => track.shift(-first));
      clip.duration = Math.round((clip.duration - first) * 24) / 24;
    }
    return clip && mixer.clipAction(clip);
  });
  window.durations = actions.map((a) => a?.getClip().duration || 1);
  const materials = new Map();
  gltf.scene.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const name = o.material.name;
    if (!materials.has(name)) {
      const tone = {
        value: ["Ink", "Clay", "Ember", "Chalk", "Moss"].indexOf(name),
      };
      materials.set(
        name,
        new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: { style, tone },
          side: T.DoubleSide,
        }),
      );
    }
    o.material = materials.get(name);
  });
  $("status").hidden = true;
  select(pose);
  view(2);
  $("style").value = mode;
  resize();
  if (!capture) bind();
  window.show = (i, v, m, seconds = 0) => {
    play(false);
    if (i !== pose) select(i);
    view(v);
    mode = m;
    $("style").value = m;
    t = seconds;
    draw();
  };
  window.addEventListener("pagehide", (e) => {
    if (e.persisted) return;
    play(false);
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.skeleton?.dispose();
    });
    materials.forEach((m) => m.dispose());
    renderer.dispose();
  });
}
init().catch((error) => {
  $("status").hidden = false;
  $("status").textContent = "3Dを表示できません。下の静止画をご利用ください。";
  console.error(error);
});
