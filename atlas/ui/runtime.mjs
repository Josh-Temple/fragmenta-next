// This function is also the complete, dependency-free runtime in a downloaded
// example. Keep its dependencies inside the function, or pass them explicitly.
export function runStudy(host, setup, config, notify = () => {}) {
  const template = host.querySelector("template");
  if (!host.shadowRoot) {
    host.attachShadow({ mode: "open" }).append(template.content);
    template.remove();
  }
  const root = host.shadowRoot;
  const $ = (selector) => root.querySelector(selector);
  const all = (selector) => Array.from(root.querySelectorAll(selector));
  const stage = $(".work");
  const controller = new AbortController();
  const { signal } = controller;
  function on(target, type, handler, options = {}) {
    if (typeof target === "string") target = $(target);
    target.addEventListener(type, handler, { ...options, signal });
  }
  const disposal = [];
  function resize(target, callback) {
    const observer = new ResizeObserver(callback);
    observer.observe(target);
    disposal.push(() => observer.disconnect());
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // A frame may run while a media change is pending. Reading .matches on
  // that same MediaQueryList in a ticking study can consume the transition
  // in Chromium before the "change" event reaches the controls.
  let reduceMotion = motion.matches;
  const v = config.values;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  let current = "",
    study,
    intersecting = false,
    visible = false;
  let request = 0,
    previous,
    animate;
  // At most one pending frame per study. Resume with a fresh timestamp.
  function tick(now) {
    request = 0;
    const dt = previous == null ? 0 : Math.max(0, now - previous);
    previous = now;
    if (animate?.(dt)) schedule();
    else if (!request) {
      previous = null;
      animate = null;
    }
  }
  function schedule() {
    if (!request && visible && animate && !signal.aborted)
      request = requestAnimationFrame(tick);
  }
  function frame(callback) {
    animate = callback;
    schedule();
  }
  function visibility() {
    const live = intersecting && !document.hidden;
    if (live === visible) return;
    visible = live;
    stage.toggleAttribute("data-live", live);
    if (live) schedule();
    else {
      cancelAnimationFrame(request);
      request = 0;
      previous = null;
    }
    study?.visibility?.(live);
  }
  const intersection = new IntersectionObserver((entries) => {
    intersecting = entries.at(-1).isIntersecting;
    visibility();
  });
  intersection.observe(host);
  on(document, "visibilitychange", visibility);

  // Pointer-triggered focus() may not match :focus-visible. A study that
  // explicitly requests a focus demonstration needs a visible target too.
  const clearFocus = () => stage.removeAttribute("data-guide-focus");
  on(root, "pointerdown", clearFocus, { capture: true });
  on(root, "focusout", clearFocus);
  function state(id) {
    if (current === id) return;
    current = id;
    host.dataset.state = id;
    notify("state", id);
  }

  function render(key) {
    stage.toggleAttribute("data-bad", config.bad);
    stage.toggleAttribute("data-reduced", api.reduced);
    stage.dataset.theme = config.dark ? "dark" : "light";
    host.style.width =
      config.width === 360
        ? "min(360px, 100%)"
        : config.width
          ? config.width + "px"
          : "";
    for (const [name, value] of Object.entries(v)) {
      const unit = config.units[name] || "";
      stage.style.setProperty("--" + name, value + unit);
    }
    study?.update?.(key);
    notify("change", key);
  }
  const api = {
    root,
    stage,
    $,
    all,
    on,
    signal,
    clamp,
    resize,
    frame,
    state,
    v,
    get bad() {
      return config.bad;
    },
    get dark() {
      return config.dark;
    },
    get reduced() {
      return config.reduce || reduceMotion;
    },
    get visible() {
      return visible;
    },
    get current() {
      return current;
    },
    change(name, value) {
      if (!(name in v) || !Number.isFinite(value)) return;
      v[name] = value;
      render(name);
    },
    conditions(patch) {
      Object.assign(config, patch);
      render("environment");
    },
    // A wide study on a phone scrolls inside the work. Narrow studies
    // always respect the actual space available on the device.
    layout(narrow, breakpoint = 540) {
      config.width = narrow ? 360 : 0;
      render("environment");
      if (!narrow && stage.clientWidth <= breakpoint) {
        config.width = breakpoint < 600 ? 600 : 840;
        render("environment");
      }
    },
    focusVisible(node) {
      return (
        node.matches(":focus-visible") ||
        (node === root.activeElement && stage.hasAttribute("data-guide-focus"))
      );
    },
    pick(id) {
      stage.toggleAttribute("data-guide-focus", id === "focus");
      study.pick(id);
    },
    measure() {
      return study.measure?.() || {};
    },
    dispose() {
      controller.abort();
      cancelAnimationFrame(request);
      intersection.disconnect();
      disposal.forEach((fn) => fn());
      study.dispose?.();
    },
  };
  on(motion, "change", (event) => {
    reduceMotion = event.matches;
    render("motion");
  });
  render("start");
  study = setup(api);
  study.update?.("start");
  if (!current) state(config.initial);
  return api;
}
