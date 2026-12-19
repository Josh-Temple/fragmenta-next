import { runStudy } from "./runtime.mjs";
import { bindReuse } from "./reuse.mjs";

function browse(page, url, on) {
  const field = page.querySelector(".ui-search input");
  const groups = Array.from(page.querySelectorAll("[data-route]"));
  const tiles = Array.from(page.querySelectorAll(".ui-tile"));
  const synonyms = JSON.parse(page.dataset.synonyms);
  const count = page.querySelector("[data-count]");
  const normalize = (s) => s.normalize("NFKC").toLowerCase().trim();
  let route =
    groups.find((el) => el.dataset.route === url.searchParams.get("for"))
      ?.dataset.route || "all";
  field.value = history.state?.uiQuery || "";
  function filter() {
    const terms = normalize(field.value)
      .split(/\s+/)
      .map((term) => synonyms.find((group) => group.includes(term)) || [term]);
    for (const b of groups)
      b.setAttribute("aria-pressed", String(b.dataset.route === route));
    let n = 0;
    for (const tile of tiles) {
      const text = normalize(tile.dataset.terms);
      tile.hidden =
        (route !== "all" && tile.dataset.group !== route) ||
        !terms.every((group) => group.some((word) => text.includes(word)));
      if (!tile.hidden) n++;
    }
    page.querySelector("[data-none]").hidden = !!n;
    count.textContent = n + "作";
  }
  function update() {
    filter();
    const next = "/ui/" + (route === "all" ? "" : "?for=" + route);
    history.replaceState(
      { ...history.state, uiQuery: field.value },
      "",
      window.bundle ? "#" + next : next,
    );
  }
  on(page.querySelector("[data-shelf]"), "click", () => {
    const head = page.querySelector(".ui-shelf-head h2");
    head.focus({ preventScroll: true });
    head.scrollIntoView({ block: "start" });
  });
  on(field, "input", (e) => {
    if (!e.isComposing) update();
  });
  on(field, "compositionend", update);
  for (const b of groups)
    on(b, "click", () => {
      route = b.dataset.route;
      update();
    });
  on(page.querySelector("[data-undo]"), "click", () => {
    field.value = "";
    route = "all";
    update();
    field.focus();
  });
  filter();
  on(page, "click", (e) => {
    const link = e.target.closest("a");
    if (link)
      history.replaceState(
        {
          ...history.state,
          top: scrollY,
          uiIndex: Array.from(page.querySelectorAll("a")).indexOf(link),
        },
        "",
      );
  });
  const back = page.querySelectorAll("a")[history.state?.uiIndex];
  if (back && !back.hidden)
    requestAnimationFrame(() => {
      if (page.isConnected) {
        back.focus({ preventScroll: true });
        window.scrollTo(0, history.state.top);
      }
    });
}

export function mount(page, url, { meta, setup }) {
  const $ = (s) => page.querySelector(s);
  const all = (s) => Array.from(page.querySelectorAll(s));
  const host = $("ui-work");
  const scope = new AbortController();
  const on = (target, type, handler, options = {}) =>
    (typeof target === "string" ? $(target) : target).addEventListener(
      type,
      handler,
      { ...options, signal: scope.signal },
    );
  const initial = () => ({
    values: Object.fromEntries(meta.controls.map((p) => [p.key, p.default])),
    units: Object.fromEntries(meta.controls.map((p) => [p.key, p.unit || ""])),
    dark: matchMedia("(prefers-color-scheme:dark)").matches,
    reduce: false,
    bad: false,
    width: 0,
    initial: meta.states[0].id,
  });
  let cfg = initial(),
    api,
    simulatedReduction = false;
  const dispose = () => {
    scope.abort();
    api?.dispose();
  };
  if (page.classList.contains("ui-index")) {
    api = runStudy(host, setup, cfg, (event, id) => {
      if (event === "state" && id === "active")
        $("[data-invite]").textContent =
          "手を離すと線が跳ねます。続けて押すと、前の動きが残ります。";
    });
    browse(page, url, on);
    page.dataset.ready = "";
    return dispose;
  }

  const task = $("#practice");
  if (task) {
    on("[data-practice-jump]", "click", () => {
      task.focus({ preventScroll: true });
      task.scrollIntoView({ block: "start" });
    });
    import("./practice.mjs")
      .then(({ bind }) => {
        if (!scope.signal.aborted && task.isConnected) bind(task, meta.id, on, scope.signal);
      })
      .catch(() => {
        if (!scope.signal.aborted)
          task.querySelector("[role=alert]").textContent =
            "課題を読み込めませんでした。ページを再読み込みしてお試しください。";
      });
  }
  const source =
    host.shadowRoot?.innerHTML ?? host.querySelector("template").innerHTML;
  const states = new Map(meta.states.map((s) => [s.id, s.label]));
  const inspector = $(".ui-inspector");
  const summary = $("[data-state-name]");
  const log = $("[data-log]");
  let reuse,
    previousValue = "";
  const meter = $("[data-meter]");
  const board = $(".ui-viewport");
  const width = $("[data-width]");
  // The short control next to the study and the complete list share values.
  const tune = $("[data-tune]");
  const tuner = $("#tuner");
  const select = $("[data-tune-key]");
  const range = $("[data-tune-range]");
  function tuneValue() {
    if (tuner.hidden) return;
    const key = select.value;
    const value = cfg.values[key];
    const text = value + cfg.units[key];
    if (range.dataset.key !== key) {
      const { min, max, step, label } = meta.controls.find(
        (p) => p.key === key,
      );
      Object.assign(range, { min, max, step });
      range.setAttribute("aria-label", label + "を調整");
      range.dataset.key = key;
    }
    range.value = value;
    range.setAttribute("aria-valuetext", text);
    $("[data-tune-value]").textContent = text;
  }
  // A history entry owns its controls, never the Shadow DOM, trial input
  // or files. A named plan is a deliberate, independent copy of those values.
  const front = $("[data-tune-access]");
  const settings = $(".ui-settings");
  const bounds = $("[data-bounds]");
  const plans = window.FragmentaPlans;
  const locationAtMount = location.href;
  let trigger = tune;
  let timerId;
  function settingsOnly() {
    return plans.checkUI({
      id: meta.id, values: cfg.values, bad: cfg.bad, width: cfg.width,
      dark: cfg.dark, reduce: cfg.reduce, bounds: bounds.checked,
    });
  }
  function checkpoint() {
    clearTimeout(timerId);
    if (!page.isConnected || location.href !== locationAtMount) return;
    try {
      const ui = {
        config: settingsOnly(), selected: select.value,
        settings: settings.open, inspector: inspector.open,
        tuning: !tuner.hidden, front: trigger === front,
        x: board.scrollLeft,
      };
      history.replaceState({ ...history.state, ui }, "");
    } catch {
      // A sandbox or a rate limit may forbid replaceState. Do not lose
      // live work or mistake navigation history for a permanent draft.
      $("[data-send-result]").textContent =
        "この環境では「戻る」で設定を復元できません。取得欄から設定を控えてください。";
    }
  }
  function queueCheckpoint() {
    clearTimeout(timerId);
    timerId = setTimeout(checkpoint, 360);
  }
  function placeTray(button, open) {
    trigger = button;
    const bar = button === front ? $(".ui-bar") : $(".ui-summary");
    if (tuner.previousElementSibling !== bar) bar.after(tuner);
    tuner.hidden = !open;
    for (const handle of [tune, front])
      handle.setAttribute("aria-expanded", String(open));
    if (open) tuneValue();
  }
  for (const button of [tune, front])
    on(button, "click", (event) => {
      placeTray(button, tuner.hidden);
      checkpoint();
      if (tuner.hidden) return;
      if (!event.detail) select.focus({ preventScroll: true });
      tuner.scrollIntoView({ block: "nearest" });
    });
  on(tuner, "keydown", (e) => {
    if (e.key === "Escape" && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      placeTray(trigger, false);
      checkpoint();
      (trigger.clientWidth ? trigger : tune).focus();
    }
  });
  on(select, "change", () => {
    tuneValue();
    checkpoint();
  });
  on("[data-send-ui]", "click", () => {
    try {
      plans.sendUI(settingsOnly());
    } catch (error) {
      $("[data-send-result]").textContent = error.message;
    }
  });
  on(document, "click", (event) => {
    if (event.target.closest("a")) checkpoint();
  }, { capture: true });
  // WebKit can expose the *incoming* entry before the old page's
  // pagehide event. Never replace history from an outgoing lifecycle hook.
  on(window, "pagehide", () => clearTimeout(timerId));
  on(settings, "toggle", checkpoint);
  on(inspector, "toggle", checkpoint);
  on(board, "scroll", queueCheckpoint, { passive: true });
  scope.signal.addEventListener("abort", () => clearTimeout(timerId));
  on(range, "input", () => api.change(select.value, range.valueAsNumber));
  on(range, "change", () => recordParameter(select.value));
  function recordParameter(key) {
    checkpoint();
    const p = meta.controls.find((p) => p.key === key);
    record(p.label + " " + cfg.values[key] + cfg.units[key]);
  }
  function record(action) {
    const row = document.createElement("li");
    row.textContent = action;
    log.prepend(row);
    if (log.children.length > 5) log.lastElementChild.remove();
  }
  function measure() {
    if (!api || !inspector.open) return;
    const read = api.measure();
    const active = api.root.activeElement;
    const focus =
      active &&
      (active.getAttribute("aria-label") ||
        active.labels?.[0]?.innerText ||
        active.localName);
    const fingerprint = JSON.stringify([read, focus]);
    if (previousValue === fingerprint) return;
    previousValue = fingerprint;
    $("[data-focus]").textContent = focus
      ? "フォーカス　" + focus.slice(0, 35)
      : "フォーカスは作品の外です。";
    const rows = [];
    for (const [k, value] of Object.entries(read)) {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = value;
      rows.push(dt, dd);
    }
    $("[data-measure]").replaceChildren(...rows);
    meter.replaceChildren(
      ...Object.entries(read)
        .slice(0, 3)
        .map(([k, value]) => {
          const s = document.createElement("span");
          s.textContent = k + "　" + value;
          return s;
        }),
    );
  }
  // Poll only the open instrument panel. It never runs the example itself.
  let timer = 0,
    inView = false;
  function observe() {
    clearInterval(timer);
    if (inspector.open && inView && !document.hidden) {
      measure();
      timer = setInterval(measure, 120);
    }
  }
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries)
      e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    inView = visible.size > 0;
    observe();
  });
  observer.observe(inspector);
  observer.observe($(".ui-preview"));
  on(inspector, "toggle", () => {
    meter.hidden = !inspector.open;
    $("[data-inspect]").setAttribute("aria-expanded", String(inspector.open));
    if (inspector.open) previousValue = "";
    observe();
    measure();
  });
  on(document, "visibilitychange", observe);
  const dimensions = new ResizeObserver((entries) => {
    const w = Math.round(entries.at(-1).contentRect.width);
    $("[data-dim]").textContent = "幅 " + w + " px";
    if (w > board.clientWidth + 1) {
      board.tabIndex = 0;
      board.setAttribute("role", "region");
      board.setAttribute("aria-label", "作品を横にスクロール");
    } else {
      board.removeAttribute("tabindex");
      board.removeAttribute("role");
      board.removeAttribute("aria-label");
    }
  });
  dimensions.observe(host);
  // When the width experiment overflows, keep horizontal navigation on the
  // focused region. Some browsers otherwise send End to the entire document.
  on(board, "keydown", (event) => {
    if (
      event.target !== board ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const limit = board.scrollWidth - board.clientWidth;
    if (limit <= 1) return;
    const step = Math.max(44, Math.round(board.clientWidth / 6));
    const targets = {
      Home: 0,
      End: limit,
      ArrowLeft: board.scrollLeft - step,
      ArrowRight: board.scrollLeft + step,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    board.scrollLeft = targets[event.key];
  });
  scope.signal.addEventListener("abort", () => {
    clearInterval(timer);
    observer.disconnect();
    dimensions.disconnect();
  });

  function notice(event, key) {
    if (event === "state") {
      const label = states.get(key) || key;
      summary.textContent = label;
      $("[data-read]").textContent = states.has(key)
        ? label + "　／　" + meta.steps[key]
        : label;
      for (const b of all("[data-pick]"))
        b.setAttribute("aria-pressed", String(b.dataset.pick === key));
      const other = [...states.keys()].filter((id) => id !== key);
      $("[data-next]").textContent =
        "ほかに試せる操作　" + other.map((id) => meta.steps[id]).join("、");
      record(label);
    }
    if (event === "change") {
      for (const p of meta.controls) {
        const control = $('[data-param="' + p.key + '"]');
        const value = cfg.values[p.key];
        const text = value + (p.unit || "");
        control.value = value;
        control.setAttribute("aria-valuetext", text);
        $('[data-number="' + p.key + '"]').textContent = text;
      }
      tuneValue();
      width.value = String(cfg.width);
      $("[data-dark]").checked = cfg.dark;
      const forced = matchMedia("(prefers-reduced-motion:reduce)").matches;
      $("[data-reduce]").checked = forced || cfg.reduce;
      $("[data-reduce]").disabled = forced;
      $("[data-motion]").textContent = forced
        ? "端末の設定に合わせて動きを減らしています。"
        : "";
      for (const b of all("[data-bad]"))
        b.setAttribute(
          "aria-pressed",
          String((b.dataset.bad === "true") === cfg.bad),
        );
      $("[data-why-title]").textContent = cfg.bad ? "問題例" : "改善例";
      $("[data-why]").textContent = cfg.bad ? meta.example : meta.lesson;
      reuse?.update();
      if (key !== "start") queueCheckpoint();
    }
    if (inspector.open) measure();
  }
  function start() {
    api = runStudy(host, setup, cfg, notice);
    onWorkFocus();
    previousValue = "";
    measure();
  }
  function onWorkFocus() {
    for (const type of ["focusin", "focusout"])
      api.on(api.root, type, () => queueMicrotask(measure));
  }
  const saved = history.state?.ui;
  let prior;
  try {
    if (saved?.config?.id === meta.id) prior = plans.checkUI(saved.config);
    else prior = plans.restoreUI(meta.id, url);
  } catch {
    $("[data-send-result]").textContent =
      "設定を読み込めませんでした。保存済みの内容は変わりません。";
  }
  if (prior) {
    const { values, dark, reduce, bad, width } = prior;
    Object.assign(cfg, { values, dark, reduce, bad, width });
    bounds.checked = prior.bounds;
    if (saved?.config?.id === meta.id) {
      if (meta.controls.some((p) => p.key === saved.selected)) select.value = saved.selected;
      settings.open = saved.settings === true;
      inspector.open = saved.inspector === true;
      placeTray(saved.front === true && front.clientWidth ? front : tune, saved.tuning === true);
    }
  }
  start();
  api.stage.toggleAttribute("data-bounds", bounds.checked);
  if (prior && saved?.config?.id === meta.id && Number.isFinite(saved.x))
    board.scrollLeft = saved.x;
  // A browser can restore native form values after a traversal. Reflect the
  // validated configuration once more, not a stale browser form snapshot.
  on(window, "pageshow", () => {
    if (prior) notice("change", "start");
  });
  for (const b of all("[data-bad]"))
    on(b, "click", () => {
      api.conditions({ bad: b.dataset.bad === "true" });
      checkpoint();
      record(cfg.bad ? "問題例に切り替え" : "改善例に切り替え");
    });
  function showResult(event) {
    const focused = api.root.activeElement;
    if (focused) {
      const r = focused.getBoundingClientRect();
      if (!focused.closest("dialog") && (r.top < 0 || r.bottom > innerHeight))
        focused.scrollIntoView({ block: "nearest" });
      return;
    }
    if (!event.detail) return;
    const rect = board.getBoundingClientRect();
    if (
      rect.bottom < innerHeight * 0.56 ||
      (rect.top < 0 && rect.height < innerHeight - 78)
    )
      board.scrollIntoView({ block: "nearest" });
  }
  for (const b of all("[data-pick]"))
    on(b, "click", (event) => {
      const id = b.dataset.pick;
      if (id === "reduced" && !cfg.reduce) {
        simulatedReduction = true;
        api.conditions({ reduce: true });
      } else if (id !== "reduced" && simulatedReduction) {
        simulatedReduction = false;
        api.conditions({ reduce: false });
      }
      api.pick(id);
      measure();
      showResult(event);
    });
  on("[data-reset]", "click", () => {
    api.dispose();
    api = null;
    simulatedReduction = false;
    cfg = initial();
    log.replaceChildren();
    host.shadowRoot.innerHTML = source;
    $("[data-bounds]").checked = false;
    board.scrollLeft = 0;
    start();
    checkpoint();
    record("初期化");
  });
  on("[data-bounds]", "change", (e) => {
    api.stage.toggleAttribute("data-bounds", e.target.checked);
    checkpoint();
  });
  on("[data-inspect]", "click", (event) => {
    inspector.open = !inspector.open;
    if (inspector.open && !event.detail)
      inspector.querySelector("summary").focus();
  });
  for (const input of all("[data-param]")) {
    const key = input.dataset.param;
    on(input, "input", () => api.change(key, input.valueAsNumber));
    on(input, "change", () => recordParameter(key));
  }
  on(width, "change", () => {
    board.scrollLeft = 0;
    api.conditions({ width: Number(width.value) });
    checkpoint();
  });
  on("[data-dark]", "change", (e) => {
    api.conditions({ dark: e.target.checked });
    checkpoint();
  });
  on("[data-reduce]", "change", (e) => {
    simulatedReduction = false;
    api.conditions({ reduce: e.target.checked });
    checkpoint();
  });
  on("[data-take]", "click", () => {
    const panel = $(".ui-output");
    panel.open = true;
    panel.querySelector("summary").focus();
    panel.scrollIntoView({ block: "start" });
  });
  reuse = bindReuse({
    $,
    on,
    meta,
    setup,
    source,
    getConfig: () => cfg,
    initial,
    runStudy,
    signal: scope.signal,
  });
  page.dataset.ready = "";
  return dispose;
}
