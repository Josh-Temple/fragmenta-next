import { changes } from "./effects.mjs";

const one = (element, selector) => element.querySelector(selector);
const all = (element, selector) => Array.from(element.querySelectorAll(selector));
const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(v)));
const pressed = (el, flag) => el.setAttribute("aria-pressed", String(flag));

function gallery(root) {
  const menu = one(root, "#families"),
    toggle = one(root, "#unlabel");
  const items = all(root, ".edition");
  let compact = !!history.state?.book?.compact;
  menu.value = history.state?.book?.family || "";
  if (menu.selectedIndex === -1) menu.selectedIndex = 0;
  function update() {
    for (const a of items) {
      a.hidden = !!menu.value && a.dataset.family !== menu.value;
      // Normally derive the accessible name from the visible bilingual caption.
      // Keep a scene description when the visitor hides titles.
      if (compact)
        a.setAttribute(
          "aria-label",
          "作品" + one(a, ".edition-caption span").textContent + "　" + a.dataset.scene,
        );
      else a.removeAttribute("aria-label");
    }
    one(root, "#edition-total").textContent = items.filter((a) => !a.hidden).length + "作";
    root.classList.toggle("unlabelled", compact);
    pressed(toggle, compact);
  }
  menu.onchange = update;
  toggle.onclick = () => {
    compact = !compact;
    update();
  };
  one(root, ".index-tools").hidden = false;
  root.snapshot = () => ({ compact, family: menu.value });
  update();
}

function exportNote(root, id, range, layer, lens) {
  const format = one(root, "#note-format"),
    area = one(root, "#edition-note");
  const name = one(root, "h1").textContent;
  const hint = one(root, ".url-hint");
  hint.textContent = window.bundle
    ? "同じHTMLを開き、アドレスの末尾にこの文字列を付けてください。すでに # があれば、そこから置き換えます。ファイル名は含みません。"
    : "この図鑑と同じアドレスにアクセスできる環境で、作品と設定を開き直せます。";
  const palette = all(root, ".inks span").map((el) => el.textContent);
  const instruction = one(root, ".work-notes p").textContent;
  const axis = one(root, ".range-head label").textContent;
  const option = layer.textContent.trim();
  const update = () => {
    const value = range.getAttribute("aria-valuetext");
    const enabled = layer.getAttribute("aria-pressed") === "true";
    const detail = enabled && lens ? lens.value : "";
    const line = `${axis} ${value}　／　${option} ${enabled ? "オン" : "オフ"}${detail ? "（" + detail + "）" : ""}`;
    const state = one(root, ".state");
    const detailLine = document.createElement("span");
    detailLine.textContent =
      option + "　" + (enabled ? "オン" : "オフ") + (detail ? "（" + detail + "）" : "");
    state.replaceChildren(axis + "　" + value, detailLine);
    one(root, ".artboard > svg").setAttribute("aria-description", "現在の設定　" + line);
    hint.hidden = format.value !== "link";
    if (!hint.hidden) {
      const query = new URLSearchParams({ value: range.value, layer: enabled ? "1" : "0" });
      if (lens) query.set("lens", String(lens.selectedIndex));
      area.value = (window.bundle ? "#" : location.origin) + "/entry/" + id + "/?" + query;
      return;
    }
    area.value =
      format.value === "css"
        ? `/* Fragmenta · ${id} · 作例の配色 */\n.${id} {\n${palette.map((c, i) => `  --ink-${i + 1}: ${c};`).join("\n")}\n}`
        : format.value === "json"
          ? JSON.stringify(
              {
                edition: "Last Ferry",
                example: id,
                palette,
                axis,
                value,
                option,
                enabled,
                ...(detail ? { detail } : {}),
              },
              null,
              2,
            )
          : `${name} （${id}）\n最終便　19:40　B乗り場\n${instruction}\n${line}\n${palette.join(" ")}`;
  };
  format.onchange = update;
  one(root, "#select-note").onclick = () => {
    area.focus();
    area.select();
  };
  return update;
}

// Move the live artwork back into its print grid before a browser-initiated print.
// The single handler also covers offline navigation while a dialog is open.
window.addEventListener("beforeprint", () => {
  one(document, ".ferry-zoom[open]")?.restore();
  one(document, ".pair-focus[open]")?.close();
});

function zoom(root, board, controls) {
  const button = one(root, ".magnify"),
    modal = document.createElement("dialog");
  const name = one(root, "h1").textContent;
  modal.className = "ferry-zoom";
  modal.setAttribute("aria-label", name + "を拡大");
  const rail = document.createElement("div"),
    port = document.createElement("div");
  rail.className = "zoom-tools";
  port.className = "zoom-port";
  port.setAttribute("role", "region");
  port.setAttribute("aria-label", name + "。拡大時は矢印キーかスワイプで移動");
  const close = document.createElement("button");
  close.textContent = "閉じる ×";
  const scales = ["全体", "2倍", "3倍"].map((text, index) => {
    const scaleButton = document.createElement("button");
    scaleButton.textContent = text;
    scaleButton.onclick = () => resize(index + 1);
    return scaleButton;
  });
  const hint = document.createElement("span");
  hint.setAttribute("role", "status");
  rail.append(...scales, hint, close);
  modal.append(rail, port);
  const home = board.parentNode,
    panel = controls.parentNode,
    after = controls.nextSibling;
  root.append(modal);
  function resize(scale) {
    const x = (port.scrollLeft + port.clientWidth / 2) / port.scrollWidth;
    const y = (port.scrollTop + port.clientHeight / 2) / port.scrollHeight;
    port.classList.toggle("zoomed", scale > 1);
    port.tabIndex = scale > 1 ? 0 : -1;
    board.style.width = 100 * scale + "%";
    port.scrollLeft = x * port.scrollWidth - port.clientWidth / 2;
    port.scrollTop = y * port.scrollHeight - port.clientHeight / 2;
    scales.forEach((el, i) => pressed(el, i + 1 === scale));
    hint.textContent = scale > 1 ? "スクロールで移動" : "";
  }
  // Touch and trackpad users can pan in the native scroll container.
  let pan = null;
  port.onpointerdown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !port.classList.contains("zoomed")) return;
    pan = { id: e.pointerId, x: e.clientX + port.scrollLeft, y: e.clientY + port.scrollTop };
    port.setPointerCapture(e.pointerId);
  };
  port.onpointermove = (e) => {
    if (e.pointerId !== pan?.id) return;
    port.scrollTo(pan.x - e.clientX, pan.y - e.clientY);
  };
  port.onpointerup =
    port.onlostpointercapture =
    port.onpointercancel =
      () => {
        pan = null;
      };
  button.onclick = () => {
    port.append(board);
    modal.append(controls);
    document.documentElement.classList.add("ferry-open");
    modal.showModal();
    resize(1);
    close.focus();
  };
  close.onclick = () => modal.close();
  modal.onclose = modal.restore = restore;
  function restore() {
    if (modal.open) modal.close();
    if (board.parentNode === home) return;
    board.style.removeProperty("width");
    home.prepend(board);
    panel.insertBefore(controls, after);
    document.documentElement.classList.remove("ferry-open");
    if (button.isConnected) button.focus({ preventScroll: true });
  }
}

function experiment(root, url) {
  const id = root.dataset.ferry;
  const board = one(root, ".artboard"),
    range = one(root, "#proof-value"),
    out = one(root, "output"),
    layer = one(root, ".layer");
  const steps = range.dataset.steps ? range.dataset.steps.split("|") : null;
  const max = +range.max;
  const params = url.searchParams;
  // Only accept a complete set of in-range integer settings. Never display
  // the raw query. Browser history takes precedence when returning to a work.
  const read = (key, max) => {
    const raw = params.get(key);
    return /^\d{1,3}$/.test(raw) && +raw <= max ? +raw : null;
  };
  const value = read("value", max),
    layerOn = read("layer", 1);
  const inspect = id === "pixel-art" ? read("lens", 2) : 0;
  const data =
    history.state?.book?.id === id
      ? history.state.book
      : [value, layerOn, inspect].includes(null)
        ? null
        : { id, value, alt: !!layerOn, inspect };
  let alt = data?.id === id && !!data.alt;
  range.value = data?.id === id && Number.isFinite(data.value) ? clamp(data.value, max) : range.defaultValue;
  const parts = all(board, "[data-part]");
  const lens = one(root, "#inspect");
  if (lens) {
    lens.selectedIndex = data?.id === id && Number.isInteger(data.inspect) ? clamp(data.inspect, 2) : 0;
    lens.onchange = refresh;
  }
  const note = exportNote(root, id, range, layer, lens);
  let frame = 0;
  function update() {
    frame = 0;
    if (!root.isConnected) return;
    const v = +range.value;
    const attrs = changes(id, v, alt, lens?.selectedIndex);
    if (lens) lens.parentNode.hidden = !alt;
    for (const el of parts) {
      for (const [key, value] of Object.entries(attrs[el.dataset.part])) {
        if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
      }
    }
    const label = steps ? steps[v] : v + range.dataset.unit;
    out.textContent = label;
    range.setAttribute("aria-valuetext", label);
    range.style.setProperty("--length", (v / max) * 100 + "%");
    pressed(layer, alt);
    note();
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function adjust() {
    // These two switches remove the very property changed by the range.
    if (id === "memphis" || id === "y2k") alt = false;
    refresh();
  }
  for (const btn of all(root, "[data-edge]"))
    btn.onclick = () => {
      range.value = btn.dataset.edge;
      adjust();
    };
  layer.onclick = () => {
    alt = !alt;
    refresh();
  };
  one(root, ".rewind").onclick = () => {
    range.value = range.defaultValue;
    if (lens) lens.selectedIndex = 0;
    alt = false;
    refresh();
  };
  range.oninput = adjust;
  let drag = null;
  board.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || board.closest(".zoomed")) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      start: +range.value,
      initialLayer: alt,
      width: board.getBoundingClientRect().width,
    };
    board.setPointerCapture(e.pointerId);
  };
  board.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 7) return;
      // Vertical scrolling often includes a few sideways pixels before
      // the browser takes over. Only commit to an intentional horizontal drag.
      if (Math.abs(dx) <= Math.abs(dy)) {
        drag = null;
        return;
      }
      drag.moved = true;
    }
    range.value = clamp(drag.start + (dx * max) / (drag.width * 0.63), max);
    adjust();
  };
  board.onpointerup = (e) => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.moved) layer.click();
    drag = null;
  };
  board.onlostpointercapture = board.onpointercancel = (e) => {
    if (e.pointerId !== drag?.id) return;
    if (drag.moved) {
      range.value = drag.start;
      alt = drag.initialLayer;
      refresh();
    }
    drag = null;
  };
  root.snapshot = () => ({ id, value: +range.value, alt, inspect: lens?.selectedIndex });
  const controls = one(root, ".work-live");
  zoom(root, board, controls);
  update();
  controls.hidden = one(root, ".press-tools").hidden = one(root, ".output").hidden = false;
  const print = one(root, ".print-sheet");
  if (typeof window.print === "function") {
    print.hidden = false;
    print.onclick = () => window.print();
  }
}

// Offer breaks between words in a long Japanese title before splitting a word.
function pairCaption(element, title) {
  element.replaceChildren();
  for (const [i, word] of title.split("・").entries()) {
    if (i) element.append("・", document.createElement("wbr"));
    element.append(word);
  }
}

// A narrow pair of timetables can make destinations hard to read.
// Keep the larger prints perfectly registered, without changing either role.
function alternate(root, panels) {
  const open = one(root, "#alternate");
  const modal = one(root, ".pair-focus");
  if (!modal.showModal) return;
  const flip = one(modal, ".pair-flip");
  const prints = one(modal, ".pair-prints");
  const label = one(modal, ".pair-title");
  const choices = all(modal, ".pair-choices button");
  let visible = 0;
  function choose(index) {
    visible = index;
    for (const [i, button] of choices.entries()) {
      prints.children[i].hidden = i !== visible;
      pressed(button, i === visible);
      if (i === visible)
        label.textContent = (i ? "副の様式は" : "主の様式は") + one(button, "b").textContent + "。";
    }
  }
  open.onclick = () => {
    for (const [i, panel] of panels.entries()) {
      const title = one(panel, "select").selectedOptions[0].text;
      pairCaption(one(choices[i], "b"), title);
    }
    const copies = panels.map((panel) => {
      const copy = one(panel, ".pair-image").cloneNode(true);
      // A second copy in the dialog needs its own clip and gradient IDs.
      if (one(copy, ".ticket")) copy.innerHTML = copy.innerHTML.replaceAll("ticket-art-", "proof-art-");
      return copy;
    });
    prints.replaceChildren(...copies);
    choose(0);
    document.documentElement.classList.add("ferry-open");
    modal.showModal();
    flip.focus({ preventScroll: true });
  };
  flip.onclick = () => choose(1 - visible);
  choices.forEach((button, i) => (button.onclick = () => choose(i)));
  modal.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === "ArrowLeft" ? 0 : 1;
    choose(index);
    if (choices.includes(event.target)) choices[index].focus();
  };
  one(modal, ".pair-close").onclick = () => modal.close();
  modal.onclose = () => {
    if (!modal.isConnected || modal.open) return;
    prints.replaceChildren();
    label.textContent = "";
    document.documentElement.classList.remove("ferry-open");
    open.focus({ preventScroll: true });
  };
  open.hidden = false;
}

function compare(root, url) {
  const panels = all(root, ".pair-side");
  const [a, b] = panels.map((panel) => one(panel, "select"));
  const mode = one(root, "#example"),
    toggle = one(root, ".study-mode");
  const swap = one(root, "#swap"),
    blend = one(root, ".blend");
  const buttons = all(root, 'input[name="blend"]');
  const direction = one(root, "#direction");
  const selection = one(root, "#choose-direction");
  const study = one(root, "#study-note");
  const media = one(root, ".ticket-switch");
  const editions = all(root, ".ticket-links a");
  const monochrome = one(media, "input");
  const alert = one(root, ".ferry-alert");
  const open = one(root, "#alternate");
  const base = "swiss",
    other = "neo-brutalism";
  const ids = new Set(Array.from(a.options, (opt) => opt.value));
  const params = url.searchParams;
  const left = params.get("a"),
    right = params.get("b");
  a.value = ids.has(left) ? left : base;
  b.value = ids.has(right) && right !== a.value ? right : a.value === other ? base : other;
  const requested = params.get("view");
  mode.value = ["1", "2"].includes(requested) ? requested : "0";
  let pass = requested === "pass";
  let revision = 0;
  monochrome.checked = params.get("gray") === "1";
  const amount = params.get("mix") || "50";
  (buttons.find((button) => button.value === amount) || buttons[1]).checked = true;

  function write(save) {
    const [main, sub] = [a, b].map((input) => input.selectedOptions[0]);
    const ratio = buttons.find((input) => input.checked).value;
    const single = ratio === "0" ? main : sub;
    const text =
      ratio === "50"
        ? `主の${main.text}で${main.dataset.base}。副の${sub.text}を取り入れ、${sub.dataset.accent}。`
        : `${single.text}だけを使う。${single.dataset.base}。`;
    const subject = pass
      ? "NORTH QUAY行き最終便のスマホ乗船券を組む。出発は19:40、B乗り場。"
      : mode.value === "2"
        ? "最終便が19:40、B乗り場の時刻表を組む。"
        : "19:40、B乗り場発の最終便を知らせる。";
    direction.textContent = subject + text + "縮小して時刻と乗り場が読めるか確かめる。";
    if (save) {
      const params = new URLSearchParams({
        a: a.value,
        b: b.value,
        view: pass ? "pass" : mode.value,
        mix: ratio,
      });
      if (monochrome.checked) params.set("gray", "1");
      const href = "/styles/compare/?" + params;
      history.replaceState(history.state, "", window.bundle ? "#" + href : href);
    }
  }
  function display(save = true) {
    const request = ++revision;
    const edition = editions.find(({ dataset }) =>
      [a.value, b.value].every((value) => value === dataset.first || value === dataset.second),
    );
    alert.textContent = "";
    media.hidden = !edition;
    if (!edition) pass = monochrome.checked = false;
    one(media, "p").textContent = edition?.dataset.question || "";
    for (const btn of all(media, "button")) pressed(btn, pass === (btn.dataset.medium === "pass"));
    root.classList.toggle("has-tickets", pass);
    open.disabled = pass;
    const examples = [a.value, b.value].every((id) => id === base || id === other);
    toggle.hidden = !examples;
    if (!examples) mode.value = "0";
    for (const [i, input] of [a, b].entries()) {
      const target = input.value;
      for (const opt of input.options) opt.disabled = opt.value === (i ? a : b).value;
      const option = input.selectedOptions[0];
      const panel = panels[i],
        frame = one(panel, ".pair-image");
      if (pass) {
        frame.textContent = "乗船券を読み込み中…";
      } else if (mode.value === "0") {
        const path = "/styles/images/" + target + ".webp";
        const img = document.createElement("img");
        img.width = 1000;
        img.height = 800;
        img.src = window.bundle?.media[path] || path;
        img.alt = option.dataset.desc;
        frame.replaceChildren(img);
      } else {
        const template = one(root, "#sample-" + target + "-" + mode.value);
        frame.replaceChildren(template.content.cloneNode(true));
      }
      one(panel, "a").href = "/entry/" + target + "/";
      const caption = one(panel, "b");
      pairCaption(caption, option.text);
      caption.append(document.createElement("wbr"), "を開く\u00a0↗");
      one(panel, "p").textContent = option.dataset.base + "。";
    }
    study.replaceChildren();
    if (pass) {
      study.textContent =
        "19時40分、B乗り場発。図鑑のポスターをもとにした応用例です。様式の背景は各作品で読めます。";
      import("./tickets/" + edition.dataset.first + ".mjs")
        .then(({ default: tickets }) => {
          if (request !== revision || !root.isConnected) return;
          for (const panel of panels) {
            const { svg, note } = tickets[one(panel, "select").value];
            one(panel, ".pair-image").innerHTML = svg;
            one(panel, "p").textContent = note;
          }
          open.disabled = false;
        })
        .catch(() => {
          if (request !== revision || !root.isConnected) return;
          pass = false;
          display();
          alert.textContent = "乗船券を読み込めませんでした。ポスターを表示しています。";
        });
    } else if (examples) {
      study.textContent = [
        "同じ情報で試すには「比べるもの」から告知ポスターか時刻表を選びます。",
        "最終便の告知です。赤い円と太枠の札、どちらから乗り場のBへ目が移るでしょう。",
        "どちらも3便の時刻表です。最終便だけを探した後、3便の出発時刻を上から順にたどってみましょう。",
      ][+mode.value];
    } else {
      for (const [panel, other] of [
        [a, b],
        [b, a],
      ]) {
        const option = panel.selectedOptions[0];
        if (option.dataset.peer !== other.value) continue;
        const remark = document.createElement("p");
        remark.textContent = option.text + "　" + option.dataset.difference;
        study.append(remark);
        break;
      }
      const link = document.createElement("a");
      link.href = "/styles/compare/?a=swiss&b=neo-brutalism&view=2";
      link.textContent = "同じ時刻表でスイス・スタイルとネオ・ブルータリズムを比べる →";
      study.append(link);
    }
    write(save);
  }
  for (const btn of all(media, "button"))
    btn.onclick = () => {
      pass = btn.dataset.medium === "pass";
      display();
    };
  monochrome.onchange = () => write(true);
  for (const input of [a, b, mode]) input.onchange = () => display();
  for (const button of buttons) button.onchange = () => write(true);
  swap.onclick = () => {
    [a.value, b.value] = [b.value, a.value];
    display();
  };
  selection.onclick = () => {
    const range = document.createRange();
    range.selectNodeContents(direction);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  };
  alternate(root, panels);
  swap.hidden = blend.hidden = false;
  display(false);
}

export function mount(root, url) {
  if (!root.isConnected) return;
  if (root.dataset.ferry === "index") gallery(root);
  else if (root.dataset.ferry === "compare") compare(root, url);
  else experiment(root, url);
  const links = one(root, ".ticket-links");
  if (links) {
    links.open = !!history.state?.book?.tickets;
    const snapshot = root.snapshot;
    root.snapshot = () => ({ ...snapshot?.(), tickets: links.open });
  }
  const to = history.state?.bookLink;
  if (to)
    requestAnimationFrame(() => {
      if (!root.isConnected) return;
      const previous = document.links[history.state?.bookIndex];
      const matches = (a) => a?.getAttribute("href") === to && !a.hidden;
      const link = matches(previous) ? previous : all(root, "a").find(matches);
      link?.focus({ preventScroll: true });
      if (typeof history.state?.top === "number") window.scrollTo(0, history.state.top);
    });
}
