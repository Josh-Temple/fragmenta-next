// This closure is built inline for the local edition and as a static script
// for the site. It is the only owner of atlas / studio localStorage records.
const directory = /* PLAN_DATA */null;
const data = createPlanData(directory, {
  cleanStudio: value => window.FragmentaStudio.clean(value),
  cleanTools: value => window.FragmentaTools.cleanSettings(value),
});
// Migrate only readable public entries, leaving the original records intact.
// A missing public key falls back to older data until the first explicit save.
const oldPins = "fragmenta.atlas.v1";
const previousKey = "fragmenta.atlas.v2";
const savedKey = "fragmenta.atlas.public.v1";
const workKey = "fragmenta.studio.public.v1";
const recentKey = "fragmenta.atlas.recent.v1";
const title = id => directory.titles[data.known(id)];
const get = key => {
  try { return localStorage.getItem(key); }
  catch {
    throw Error("このブラウザでは端末に保存できません。制作中の設定はJSONで持ち出せます。");
  }
};
function put(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw Error("保存できません。空き容量やブラウザの保存設定を確認してください。");
  }
}
function library() {
  const current = get(savedKey);
  const previous = current ?? get(previousKey);
  const raw = previous ?? get(oldPins);
  if (raw === null) return data.empty();
  try {
    const value = data.parse(raw);
    if (current !== null) return data.library(value);
    if (previous === null ? Array.isArray(value) :
        value?.type === "fragmenta.library" && value?.version === 1 &&
        Array.isArray(value.pins) && Array.isArray(value.plans))
      return data.salvage(value, previous === null);
    throw Error();
  }
  catch {
    throw Error("保存済みの一覧を読めないため、上書きせずに保持しています。");
  }
}
function readable() {
  try { return { saved:library() }; }
  catch (error) {
    // Never feed a partial rescue back to commit(). In particular, an old
    // pin retained as a recovery copy is not a new favorite in v2.
    for (const key of [savedKey, previousKey, oldPins]) {
      try {
        const raw = get(key);
        if (raw === null) continue;
        const saved = data.salvage(data.parse(raw), key === oldPins);
        if (!saved.plans.length && !saved.pins.length) continue;
        const label = key === oldPins ? "旧形式の控え" : "現在の一覧";
        return { saved, blocked:label + "から読めた分だけ表示しています。上書きは停止中です。" +
          "「別の端末へ移す・読み込む」で救出用のJSONを書き出せます。" };
      } catch { /* A parse error must not turn a backup into live storage. */ }
    }
    throw error;
  }
}
const pins = () => readable().saved.pins;
function writeChecked(before, next) {
  if (!data.same(before, library()))
    throw Error("別の画面で保存内容が変わりました。再読み込みして確認してください。");
  put(savedKey, next);
}
async function commit(before, value) {
  const next = data.library(value);
  const write = () => writeChecked(before, next);
  // Serialize explicit edits when supported. A local-file origin can refuse
  // even an exposed locks API, in which case retain the read-before-write test.
  let entered = false;
  try {
    if (navigator.locks?.request) {
      await navigator.locks.request(savedKey, () => { entered=true; write(); });
      return;
    }
  } catch (error) {
    if (entered || !["SecurityError","NotSupportedError","InvalidStateError"].includes(error.name))
      throw error;
  }
  write();
}
function uid() {
  const b = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(b, v => v.toString(16).padStart(2, "0")).join("");
}
function recent() {
  const raw = get(recentKey);
  if (raw === null) return null;
  const rows = data.parse(raw);
  if (!Array.isArray(rows) || rows.length > 12)
    throw Error("履歴の内容を読めません。解除すると履歴だけが消えます。");
  return rows.filter(id => typeof id === "string" && Object.hasOwn(directory.titles,id));
}
function pin() {
  const button = document.getElementById("pin");
  const notice = document.getElementById("notice");
  const id = data.known(button.dataset.id);
  const render = () => {
    const { saved, blocked } = readable();
    const on = saved.pins.includes(id);
    if (blocked) notice.textContent = blocked;
    button.textContent = on ? "項目解除 −" : "項目保存 ＋";
    button.setAttribute("aria-pressed", String(on));
    button.title = "図鑑の項目だけをお気に入りに登録・解除します。調整値は含みません。";
  };
  try { render(); } catch (e) { notice.textContent = e.message; }
  button.onclick = async () => {
    try {
      const old = library(), on = old.pins.includes(id);
      const ids = on ? old.pins.filter(x => x !== id) : [...old.pins, id];
      const next = { ...old, pins:ids };
      // Preserve 07E's synchronous pin feedback in the legacy pins-only
      // store. A successful write must be observable in the same event.
      if (get(savedKey) === null && !old.plans.length)
        writeChecked(old, data.library(next));
      else await commit(old, next);
      if (!data.same(library(), next))
        throw Error("保存内容が変わりました。再読み込みして確認してください。");
      render();
      notice.textContent = on ? "項目の保存を解除しました。" :
        "この端末に図鑑の項目だけを保存しました。" +
        (button.closest(".ui-detail") ? "数値は「この設定を制作室へ」で別に残せます。" :
         button.closest(".ferry-entry") ? "操作した値は「制作メモ」に残せます。" : "");
    } catch (e) { notice.textContent = e.message; }
  };
}

function readCurrent() {
  const current = get(workKey);
  const raw = current ?? get("fragmenta.studio.current.v1");
  if (raw === null) return {};
  try {
    const r = data.parse(raw);
    if (r?.version !== 1 || Object.keys(r).length !== 2) throw Error();
    return data.settings(r.settings, false);
  } catch {
    if (current === null) return {};
    throw Error("前回の作業を読めません。自動記録を止め、残ったデータを保護しています。");
  }
}
// A URL preview is isolated until the reader deliberately takes it into use.
let active = null;
function storeCurrent() {
  const a = active;
  if (!a || a.detached) return;
  const safe = data.settings(a.work, false);
  if (a.error) throw Error(a.error);
  if (data.same(safe, a.saved)) return;
  if (!data.same(readCurrent(), a.saved))
    throw Error("別の画面が作業中の設定を更新しました。ここでは上書きしません。名前を付けて別に保存できます。");
  put(workKey, { version:1, settings:safe });
  a.saved = safe;
}
function navigate(path) {
  if (window.bundle) location.hash = path;
  else location.assign(path);
}
function cleanLocation() {
  try {
    const dest = window.bundle ? "#/make/" : "/make/";
    if ((window.bundle ? location.hash : location.pathname + location.search + location.hash) !== dest)
      history.replaceState(history.state, "", dest);
  } catch { active.warn("アドレスに以前の条件が残っています。再訪時は「制作」から開いてください。"); }
}
function change(values) {
  if (!active?.studio || active.restoring) return;
  const a = active;
  a.expire();
  try {
    const studio = data.filtered({ studio:values }).studio;
    if (JSON.stringify(studio) === a.previous) return;
    a.work = { ...a.work, studio };
    if (!a.detached) {
      storeCurrent();
      cleanLocation();
    }
    a.previous = JSON.stringify(studio);
  } catch (e) { a.warn(e.message); }
}
function toolsChanged() {
  if (!active || active.restoring) return;
  try {
    active.expire();
    active.work.tools = window.FragmentaTools.cleanSettings(window.FragmentaTools.getSettings());
    storeCurrent();
  } catch (e) { active.warn(e.message); }
}
function applyTools(value) {
  if (window.FragmentaTools?.applySettings) {
    const before = active.restoring;
    active.restoring = true;
    try { window.FragmentaTools.applySettings(value || window.FragmentaTools.cleanSettings()); }
    finally { active.restoring = before; }
  }
}
function sendUI(value) {
  const ui = data.checkUI(value);
  active.work.ui = ui;
  try {
    storeCurrent();
    navigate("/make/");
  } catch {
    // These numbers can travel without cookies or storage. A subject or a
    // previous draft never travels via this path.
    navigate("/make/#fui=" + encodeURIComponent(JSON.stringify(ui)));
  }
}
function restoreUI(id, url) {
  if (!url.hash.startsWith("#fui=")) return null;
  if (url.hash.length > data.maxURL) throw Error("長すぎる設定です。");
  const ui = data.checkUI(data.parse(decodeURIComponent(url.hash.slice(5))));
  if (ui.id !== id) throw Error("別の作品の設定です。");
  return ui;
}
// Old galleries used scene=... without an explicit transfer flag.
function isExhibition(url) {
  return url.searchParams.has("transfer") || url.searchParams.has("scene");
}
function exhibition(url, a, defaults) {
  const params = url.searchParams;
  const type = params.get("transfer") ?? "new";
  const fields = {scene:"題材", light:"光", c:"構図", a:"視点", p:"姿勢",
    finish:"様式", space:"余白", lens:"焦点距離", palette:"配色", aspect:"画面比", art:"画風"};
  const fail = () => { throw Error("展示の条件を確認してください。"); };
  if (!["new","merge"].includes(type) || params.getAll("transfer").length > 1) fail();
  const patch = {};
  for (const [key, value] of params) {
    if (key === "transfer") continue;
    if (!Object.hasOwn(fields,key) || Object.hasOwn(patch,key)) fail();
    if (key === "space" || key === "lens") {
      if (!/^\d{1,3}$/.test(value)) fail();
      patch[key] = Number(value);
    } else patch[key] = value;
  }
  if (!Object.keys(patch).length || (type === "new" && !patch.scene)) fail();
  const previous = a.work.studio ?? {public:defaults};
  const base = type === "new" ? defaults : previous.public;
  // Never pre-save a gallery link. Validate the entire candidate first.
  const view = data.settings({...a.work,studio:{public:{...base,...patch}}});
  a.detached = true;
  a.transfer = type === "new" ? "展示からの新作" :
    Object.keys(patch).map(key => fields[key]).join("・") + "だけを取り込み";
  a.beforeTransfer = previous;
  return view;
}
function fromAtlas(url, work) {
  // 07E deep links provide one or several axes. Never clear unmentioned
  // axes. The legacy studio never wrote a private input to these links.
  const names = ["c", "a", "p", "finish", "mode", "scene", "light"];
  const patch = {};
  for (const name of names) {
    const v = url.searchParams.getAll(name);
    if (v.length > 1) throw Error("同じ条件が重複しています。");
    if (v.length) patch[name] = v[0];
  }
  if (!Object.keys(patch).length) return null;
  return data.settings({ ...work, studio:{public:{...work.studio?.public, ...patch}} });
}
function openPage(url) {
  active?.controller.abort();
  // Dropping the whole page context also releases DOM references and any
  // in-memory, explicit preview of text when navigating the single file.
  const a = active = {
    controller:new AbortController(), work:{}, saved:{}, expire:() => {},
    warn(message) {
      const node = document.querySelector("[data-plan-status], #notice");
      if (node) node.textContent = message;
      else a.initialWarning = message;
    },
  };
  try { a.work = readCurrent(); a.saved = structuredClone(a.work); }
  catch (e) { a.error = e.message; }
  const match = /^\/entry\/([\w-]+)\/$/.exec(url.pathname);
  if (match && Object.hasOwn(directory.titles, match[1])) {
    try {
      const list = recent(), id = match[1];
      if (list && list[0] !== id) put(recentKey, [id, ...list.filter(x => x !== id)].slice(0, 12));
    } catch (e) { a.warn(e.message); }
  }
  const signal = a.controller.signal;
  document.addEventListener("fragmenta:tools-change", toolsChanged, {signal});
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = e.target.closest("a")?.getAttribute("href");
    if (!href?.startsWith("/make/?")) return;
    try {
      const target = new URL(href, "https://example.org");
      if (isExhibition(target)) return;
      const patch = fromAtlas(target, a.work);
      if (patch) { a.work = patch; storeCurrent(); }
    } catch (error) {
      // A validated one-axis URL can still be opened without localStorage.
      a.warn(error.message);
    }
  }, { capture:true, signal });
  if (url.pathname !== "/make/") {
    try { applyTools(a.work.tools); } catch (e) { a.warn(e.message); }
  }
  const shelf = document.getElementById("planLibrary");
  if (shelf) buildShelf(shelf);
}
function start(url, defaults) {
  const a = active;
  let view;
  try {
    if (url.hash.startsWith("#f07=")) {
      a.detached = true;
      const shareLength = window.bundle ? location.hash.length : location.href.length;
      if (shareLength > data.maxURL) throw Error("長すぎる共有URLです。");
      view = data.decode(url.hash.slice(5));
    } else if (url.hash.startsWith("#fui=")) {
      if (url.hash.length > data.maxURL) throw Error("長すぎるUI設定です。");
      const ui = data.checkUI(data.parse(decodeURIComponent(url.hash.slice(5))));
      view = { ...a.work, ui };
    } else if (url.hash.startsWith("#draft=")) {
      a.selected = readable().saved.plans.find(p => p.id === url.hash.slice(7));
      if (!a.selected) throw Error("この端末に指定された制作案がありません。");
      view = a.selected.settings;
    } else {
      view = isExhibition(url) ? exhibition(url, a, defaults) : fromAtlas(url, a.work);
    }
    if (view) a.work = data.filtered(view);
  } catch (e) {
    view = null;
    a.detached = false;
    a.initialWarning = "指定された設定を開けません。今の作業を維持します。" + String(e.message).slice(0,160);
  }
  // #draft points only to an existing local record. A URL alone must not
  // alter working settings; explicit selection in the editor can do that.
  try { applyTools(a.work.tools); } catch (e) { a.initialWarning = e.message; }
  return (view || a.work).studio || null;
}
function mount(studio) {
  const root = document.getElementById("studioPlans");
  active.studio = studio;
  active.previous = JSON.stringify(data.filtered({ studio:studio.snapshot() }).studio);
  buildShelf(root);
}

window.FragmentaPlans = { checkUI:data.checkUI, pins, pin, openPage, start, mount,
  change, restoreUI, sendUI, beforeTransfer:() => active.beforeTransfer };
