// Shared by the two builds. Pure validation: caller-controlled strings never
// become HTML, storage keys, CSS selectors, or navigation targets.
export function createPlanData({ titles, ui, retired }, adapters) {
  const limit = 100, maxBytes = 8_000_000, maxURL = 4096;
  const bytes = (s) => new TextEncoder().encode(s);
  const fail = (message = "設定の形式が違います。元のデータは変わりません。") => {
    throw new TypeError(message);
  };
  const fields = (o, keys) => {
    if (!o || typeof o !== "object" || Array.isArray(o) ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(o)) ||
        Object.keys(o).some((k) => !keys.includes(k))) fail();
  };
  const list = (arr, n = limit) => {
    if (!Array.isArray(arr) || arr.length > n || Object.keys(arr).length !== arr.length) fail("一覧の形式か件数を確認してください。");
    return arr;
  };
  const known = (id) => {
    if (typeof id !== "string" || !Object.hasOwn(titles, id))
      fail("図鑑にないIDが含まれています。");
    return id;
  };
  const flag = (b) => {
    if (typeof b !== "boolean") fail();
    return b;
  };
  function validName(s) {
    if (typeof s !== "string" || s.length > 60 || !s.trim() ||
        /[\u0000-\u001f\u007f]/.test(s)) fail("制作案の名前は1〜60文字で入力してください。");
    return s.trim();
  }
  // The bounds, steps and extra controls come from the same source as the UI.
  function checkUI(o) {
    fields(o, ["id","values","bad","width","dark","reduce","bounds"]);
    const id = known(o.id);
    if (!Object.hasOwn(ui, id) || ![0,360,600,840].includes(o.width)) fail();
    const spec = ui[id], values = {};
    fields(o.values, spec.map(p => p[0]));
    for (const [key, min, max, step] of spec) {
      const v = o.values[key];
      if (!Number.isFinite(v)) fail("UIの調整値は数値で指定してください。");
      const ticks = (v - min) / step;
      if (v < min || v > max ||
          Math.abs(ticks - Math.round(ticks)) > 1e-6)
        fail("UIの調整範囲を外れた値があります。");
      values[key] = v;
    }
    return { id, values, width:o.width, dark:flag(o.dark), reduce:flag(o.reduce),
      bad:flag(o.bad), bounds:flag(o.bounds) };
  }
  function settings(o, allowText = true) {
    fields(o, ["studio","tools","ui"]);
    const out = {};
    if (Object.hasOwn(o, "studio")) {
      const s = adapters.cleanStudio(o.studio);
      if (!allowText && Object.keys(s.personal).length)
        fail("作業中の自動記録に入力文を含めることはできません。");
      out.studio = { public:s.public };
      if (Object.keys(s.personal).length) out.studio.personal = s.personal;
    }
    if (Object.hasOwn(o, "tools")) {
      if (!o.tools || Array.isArray(o.tools) || typeof o.tools !== "object") fail();
      out.tools = adapters.cleanTools(o.tools);
    }
    if (Object.hasOwn(o, "ui")) out.ui = checkUI(o.ui);
    if (!Object.keys(out).length) fail();
    return out;
  }
  function filtered(o, consent = {}) {
    const out = settings(o);
    if (out.studio?.personal) {
      const values = out.studio.personal;
      for (const key of Object.keys(values))
        if ((key === "subject" ? consent.subject : consent.text) !== true)
          delete values[key];
      if (!Object.keys(values).length) delete out.studio.personal;
    }
    return out;
  }
  function plan(o) {
    fields(o, ["id","name","settings"]);
    if (typeof o.id !== "string" || !/^[0-9a-f]{24}$/.test(o.id)) fail();
    const data = settings(o.settings);
    if (!data.studio) fail();
    return { id:o.id, name:validName(o.name), settings:data };
  }
  const empty = () => ({ type:"fragmenta.library", version:1, pins:[], plans:[] });
  // Legacy v1 was a flat array of atlas IDs. Only accept this shape in
  // legacy storage or as an explicitly imported file, not for v2 storage.
  function legacy(pins) {
    const ids = list(pins).map(id => {
      if (typeof id !== "string") fail();
      const old = id.toUpperCase();
      if (Object.hasOwn(retired, old)) return known(retired[old]);
      return known(id);
    });
    return library({ ...empty(), pins:ids });
  }
  function library(o) {
    fields(o, ["type","version","pins","plans"]);
    if (o.type !== "fragmenta.library" || o.version !== 1)
      fail("この保存形式の版には対応していません。");
    const pins = [...new Set(list(o.pins).map(known))];
    const plans = list(o.plans).map(plan);
    if (new Set(plans.map(p => p.id)).size !== plans.length)
      fail("同じ制作案IDが複数あります。内容を確認してください。");
    if (pins.length + plans.length > limit)
      fail("お気に入りと制作案を合わせて100件までです。");
    return { ...empty(), pins, plans };
  }
  // Read-only rescue of the known rows of an already damaged local store.
  // An older storage key is retained verbatim when migrating readable rows.
  function salvage(value, legacyOnly = false) {
    const out = empty();
    if (legacyOnly ? !Array.isArray(value) :
        value?.type !== "fragmenta.library" || value?.version !== 1) return out;
    const rows = legacyOnly ? value : value.pins;
    if (Array.isArray(rows)) {
      for (const raw of rows.slice(0, limit)) {
        try {
          const id = legacyOnly ? legacy([raw]).pins[0] : known(raw);
          if (!out.pins.includes(id)) out.pins.push(id);
        } catch { /* Skip this damaged reference, not the entire library. */ }
      }
    }
    if (!legacyOnly && Array.isArray(value.plans)) {
      for (const row of value.plans.slice(0, limit)) {
        if (out.pins.length + out.plans.length >= limit) break;
        try {
          const valid = plan(row);
          if (!out.plans.some(p => p.id === valid.id)) out.plans.push(valid);
        } catch { /* Never synthesize missing fields from an invalid plan. */ }
      }
    }
    return out;
  }
  function archive(saved, consent = {}) {
    const out = library(saved);
    out.plans = out.plans.map((p, i) => ({
      id:p.id,
      name:consent.names === true ? p.name : "制作案 " + (i + 1),
      settings:filtered(p.settings, consent),
    }));
    return out;
  }
  // Only use canonical comparisons on already-validated values.
  function same(a,b) {
    const key = (value) => JSON.stringify(value, (_, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([x],[y]) => x.localeCompare(y)))
        : v);
    return key(a) === key(b);
  }
  function parse(text) {
    if (typeof text !== "string" || text.length > maxBytes || bytes(text).length > maxBytes)
      fail("設定は8,000,000バイト以下のJSONを選んでください。");
    try { return JSON.parse(text); }
    catch { fail("JSONを読めません。ファイルが途中で切れていないか確認してください。"); }
  }
  const packet = (data) => ({ type:"fragmenta.plan", version:1, settings:settings(data) });
  function unpack(raw) {
    fields(raw, ["type","version","settings"]);
    if (raw.type !== "fragmenta.plan" || raw.version !== 1) fail("未対応の共有形式です。");
    const out = settings(raw.settings);
    if (!out.studio) fail();
    return out;
  }
  function encode(data) {
    const raw = bytes(JSON.stringify(packet(data)));
    if (raw.length > maxURL) fail("共有URLが長いため、JSONで持ち出してください。");
    return btoa(String.fromCharCode(...raw))
      .replaceAll("+","-").replaceAll("/","_").replace(/=+$/, "");
  }
  function decode(token) {
    if (typeof token !== "string" || token.length > maxURL ||
        !/^[a-zA-Z0-9_-]+$/.test(token)) fail("共有URLが無効です。");
    let text;
    try {
      const binary = atob(token.replaceAll("-","+").replaceAll("_","/"));
      text = new TextDecoder("utf-8", { fatal:true }).decode(
        Uint8Array.from(binary, c => c.charCodeAt(0)));
    } catch { fail("共有URLを復元できません。リンク全体を確認してください。"); }
    return unpack(parse(text));
  }
  function preview(existing, text) {
    const raw = parse(text);
    // A detached, single plan works even if localStorage is unavailable.
    if (raw?.type === "fragmenta.plan") return { single:unpack(raw) };
    const input = Array.isArray(raw) ? legacy(raw) : library(raw);
    const current = library(existing);
    const addPins = input.pins.filter(id => !current.pins.includes(id));
    const addPlans = [];
    let duplicates = (Array.isArray(raw) ? raw : raw.pins).length - addPins.length;
    let conflicts = 0;
    for (const p of input.plans) {
      const byId = current.plans.find(row => row.id === p.id);
      if (byId) {
        const text = p.settings.studio.personal || {};
        const prior = filtered(byId.settings, {
          subject: Object.hasOwn(text,"subject"),
          text: Object.keys(text).some(key => key !== "subject"),
        });
        // A name replaced with a sequential label or an omitted subject is a
        // redaction, not a new plan or authorization to erase the original.
        if ((p.name === byId.name || /^制作案 [1-9][0-9]?$|^制作案 100$/.test(p.name))
            && same(prior, p.settings)) ++duplicates;
        else ++conflicts;
      } else if ([...current.plans, ...addPlans].some(row =>
        row.name === p.name && same(row.settings, p.settings))) {
        ++duplicates;
      } else addPlans.push(p);
    }
    // Entire candidate validated before showing a confirmation control.
    const next = library({ ...current, pins:[...current.pins, ...addPins],
      plans:[...current.plans, ...addPlans] });
    return { current, next, addPins, addPlans, duplicates, conflicts };
  }
  return { maxBytes, maxURL, empty, checkUI, known, validName, settings, filtered,
    library, legacy, salvage, archive, same, parse, packet, encode, decode, preview };
}
