import "./atlas-07f.js";
const $ = (id) => document.getElementById(id);
const normalize = (s) =>
  String(s || "")
    .normalize("NFKC")
    .trim()
    .toLowerCase();
function pins() {
  return window.FragmentaPlans.pins();
}
function saved() {
  window.FragmentaPlans.pin();
}
const create = (tag, t) => {
  const el = document.createElement(tag);
  el.textContent = t;
  return el;
};
function preview(id) {
  const img = document.createElement("img");
  img.alt = "";
  img.width = 108;
  img.height = 72;
  img.loading = "lazy";
  img.src = "/plates/" + id + ".svg";
  return img;
}
function link(x) {
  const el = create("a", x.t);
  el.href = "/entry/" + x.id + "/";
  el.prepend(create("small", x.label));
  if (x.s === "composition") el.prepend(preview(x.id));
  if (x.s === "styles" || x.s === "browse") {
    const image = document.createElement("img");
    const ui = x.s === "browse";
    image.width = 125;
    image.height = ui ? 88 : 100;
    image.alt = "";
    image.loading = "lazy";
    image.src = (ui ? "/ui/thumbs/" : "/styles/thumbs/") + x.id + ".webp";
    el.prepend(image);
  }

  return el;
}
let packed;
async function index(url) {
  const list = $("list"),
    total = $("total");
  try {
    if (!packed) {
      const json = await fetch("/catalog.json").then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      });
      if (!Array.isArray(json.cards) || !json.cards.length) throw Error();
      packed = json;
    }
  } catch {
    list.textContent = "索引を取得できませんでした。";
    let retry = create("button", "再試行");
    retry.onclick = () => location.reload();
    list.append(retry);
    if (total) total.textContent = "通信エラー";
    return;
  }
  if (!list.isConnected) return;
  const { cards, synonyms, directions, retired } = packed;
  const byId = new Map(cards.map((x) => [x.id, x]));
  if (!total) {
    try {
      const ids = pins();
      const items = ids.map((id) => byId.get(id)).filter(Boolean);
      list.replaceChildren();
      const chosen = new Set();
      const view = create("div", "");
      view.className = "compare";
      view.setAttribute("aria-live", "polite");
      const help = create("p", "2件を選ぶと、概要を並べて比較できます。");
      const openPair = create("a", "2つの様式を大きく比べる →");
      openPair.hidden = true;
      list.append(help, view, openPair);
      for (const item of items) {
        const row = create("div", ""),
          toggle = create("button", "比較に追加");
        row.className = "savedRow";
        toggle.setAttribute("aria-pressed", "false");
        toggle.setAttribute("aria-label", item.t + "を比較");
        toggle.onclick = () => {
          if (chosen.has(item)) chosen.delete(item);
          else if (chosen.size === 2) {
            help.textContent = "比較は2件までです。先に1件外してください。";
            return;
          } else chosen.add(item);
          help.textContent = "比較中　" + chosen.size + " / 2";
          toggle.textContent = chosen.has(item) ? "外す" : "比較に追加";
          toggle.setAttribute("aria-pressed", String(chosen.has(item)));
          const [a, b] = [...chosen];
          openPair.hidden = a?.s !== "styles" || b?.s !== "styles";
          if (!openPair.hidden) {
            openPair.href =
              "/styles/compare/?" + new URLSearchParams({ a: a.id, b: b.id });
          } else openPair.removeAttribute("href");
          view.replaceChildren(
            ...[...chosen].map((x) => {
              const block = create("div", "");
              block.append(link(x), create("p", x.desc));
              return block;
            }),
          );
        };
        row.append(link(item), toggle);
        list.append(row);
      }
      if (!items.length)
        list.replaceChildren(
          create(
            "p",
            ids.length
              ? "現在表示できる項目はありません。"
              : "まだ保存していません。",
          ),
          Object.assign(create("a", "図鑑を探す →"), { href: "/find/" }),
        );
      if (ids.length > items.length)
        list.append(
          create(
            "p",
            "公開を見合わせている項目も、このブラウザに保存されています。",
          ),
        );
    } catch {
      list.textContent = "保存した一覧を読み込めません。";
    }
    return;
  }
  const fields = {
    q: document.querySelector("input[name=q]"),
    section: $("section"),
    topic: $("topic"),
  };
  for (const [k, el] of Object.entries(fields))
    el.value = url.searchParams.get(k) || "";
  let limit = Number(url.searchParams.get("n")) || 20;
  limit = Math.max(20, Math.min(limit, cards.length));
  const grouped = synonyms.map((g) => g.map(normalize));
  const sorted = grouped
    .flat()
    .filter((v) => v.includes(" "))
    .sort((a, b) => b.length - a.length);
  const indexed = cards.map((x) => [
    x,
    [
      x.id,
      // Some aliases are a single space-separated string, others are arrays.
      [x.t, x.en].concat(x.aliases).join(" "),
      [x.label, x.topic, x.hints].join(" "),
      x.desc,
    ].map(normalize),
  ]);
  function render() {
    const q = normalize(fields.q.value);
    const tokens = q.split(/\s+/),
      terms = [];
    while (tokens.length) {
      const phrase = sorted.find(
        (v) => tokens.join(" ") === v || tokens.join(" ").startsWith(v + " "),
      );
      const t = phrase || tokens[0];
      tokens.splice(0, t.split(" ").length);
      if (t) terms.push(grouped.find((g) => g.includes(t)) || [t]);
    }
    const theme = directions.find(([t, n]) =>
      [t, ...n.split(" ")].map(normalize).includes(q),
    );
    const matches = theme
      ? theme[2].split(" ").filter((id) => byId.has(id))
      : [];
    const hint = $("suggest");
    hint.replaceChildren();
    if (matches.length) {
      hint.append(
        create("strong", theme[0] + "を表すヒント"),
        create("p", theme[3]),
      );
      if (matches[0]?.startsWith("C-")) hint.append(preview(matches[0]));
      for (const id of matches) {
        const a = create("a", byId.get(id).t);
        a.href = "/entry/" + id + "/";
        hint.append(a);
      }
    }
    if (matches.length === 4) {
      const jump = create("a", "この組み合わせを制作室で開く →");
      const [c, a, p, finish] = matches;
      jump.href = "/make/?" + new URLSearchParams({ c, a, p, finish });
      hint.append(jump);
    }
    if (q === "文字の余白" && byId.has("tool-japanese-typography")) {
      const jump = link(byId.get("tool-japanese-typography"));
      hint.append(jump);
    }
    const hits = [];
    for (const [x, parts] of indexed) {
      if (
        (fields.section.value && fields.section.value !== x.s) ||
        (fields.topic.value && fields.topic.value !== x.topic)
      )
        continue;
      if (retired[q.toUpperCase()] === x.id || q === parts[0])
        hits.push([x, -10]);
      else if (matches.includes(x.id))
        hits.push([x, -5 + matches.indexOf(x.id)]);
      else {
        const scores = terms.map((g) =>
          parts.findIndex((s) => g.some((t) => s.includes(t))),
        );
        if (!scores.includes(-1))
          hits.push([x, scores.reduce((a, b) => a + b, 0)]);
      }
    }
    hits.sort((a, b) => a[1] - b[1]);
    list.replaceChildren(...hits.slice(0, limit).map(([x]) => link(x)));
    total.textContent = hits.length
      ? hits.length + " 件中 " + list.children.length + " 件"
      : "0 件。条件を解除するか別の語をお試しください。";
    $("more").hidden = limit >= hits.length;
  }
  function update() {
    const params = new URLSearchParams();
    for (const [k, el] of Object.entries(fields))
      if (el.value) params.set(k, el.value);
    if (limit > 20) params.set("n", limit);
    const path = "/find/?" + params;
    history.replaceState(null, "", path);
    render();
  }
  for (const el of Object.values(fields))
    el.oninput = (e) => {
      if (!e.isComposing) {
        limit = 20;
        update();
      }
    };
  fields.q.oncompositionend = () => {
    limit = 20;
    update();
  };
  fields.q.form.onsubmit = (e) => {
    e.preventDefault();
    update();
  };
  $("more").onclick = () => {
    const start = list.children.length;
    limit += 20;
    update();
    list.children[start]?.focus();
  };
  render();
  list.addEventListener("click", (e) => {
    const row = e.target.closest("a");
    if (row)
      history.replaceState(
        {
          row: row.getAttribute("href"),
          offset: row.getBoundingClientRect().top,
        },
        "",
      );
  });
  const prev = history.state;
  if (prev?.row)
    requestAnimationFrame(() => {
      const row = [...list.children].find(
        (a) => a.getAttribute("href") === prev.row,
      );
      if (row) {
        row.focus({ preventScroll: true });
        window.scrollBy(0, row.getBoundingClientRect().top - prev.offset);
      }
    });
}
async function make(url) {
  const container = $("maker");
  const marker = Symbol("studio render");
  container.renderMarker = marker;
  let recipes;
  try {
    recipes = await fetch("/recipes.json").then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    });
  } catch {
    if (container.isConnected)
      $("advice").textContent =
        "資料を読み込めません。再読み込みしてください。";
    return;
  }
  if (!container.isConnected || container.renderMarker !== marker) return;
  container.studio?.dispose();
  window.FragmentaStudio.mount(container, { url, recipes });
}

function bindPair(root) {
  const frame = root.querySelector(".pair"),
    range = root.querySelector(".wipe input"),
    buttons = root.querySelectorAll("button");
  function render(v) {
    const side = v === null;
    frame.classList.toggle("side", side);
    frame.style.setProperty("--split", (side ? 100 : v) + "%");
    frame.querySelector(".cut").hidden = side || v === 0 || v === 100;
    buttons.forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(v === [100, 0, null][i])),
    );
    if (!side) range.value = v;
    range.setAttribute(
      "aria-valuetext",
      side ? "左右に並べて表示" : "左のA " + v + "%、右のB " + (100 - v) + "%",
    );
  }
  buttons.forEach((btn, i) => (btn.onclick = () => render([100, 0, null][i])));
  range.oninput = () => render(+range.value);
  for (const box of root.querySelectorAll(".layers input"))
    box.checked = !!history.state?.[box.name];
  render(history.state?.side ? null : (history.state?.split ?? 100));
}
function init(url) {
  window.FragmentaPlans.openPage(url);
  const imageCompare = $("imageCompare");
  if (imageCompare) {
    window.FragmentaImage.mount(imageCompare, {
      onPalette: (colors) => {
        if (
          !Array.isArray(colors) ||
          colors.length < 1 ||
          colors.length > 5 ||
          !colors.every(
            (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v),
          )
        )
          return;
        const target = "/entry/tool-color-contrast/";
        const transfer = new URLSearchParams({ palette: colors.join(",") });
        location.assign(target + "#" + transfer);
      },
    });
  }
  const example = document.querySelector("[data-ui]");
  if (example) {
    function failed() {
      example.querySelector(".ui-error").textContent =
        "操作の読み込みに失敗しました。接続を確認し、ページを再読み込みしてください。";
    }
    Promise.all([
      import("./ui/client.mjs"),
      import("./ui/works/" + example.dataset.ui + ".mjs"),
    ])
      .then(([ui, work]) => {
        if (example.isConnected) ui.mount(example, url, work.default);
      })
      .catch(failed);
  }
  const workshop = document.querySelector("[data-ferry]");
  if (workshop) {
    import("./styles/controls.mjs").then(
      (m) => m.mount(workshop, url),
      () => {
        const alert = workshop.querySelector(".ferry-alert");
        if (alert)
          alert.textContent =
            "操作を読み込めません。再読み込みしてお試しください。";
      },
    );
  }
  const demo = document.querySelector("[data-camera]");
  if (demo) {
    import("./camera.mjs").then((m) => m.mount(demo));
  }
  const pair = document.querySelector("[data-plate]");
  if (pair) bindPair(pair);
  if ($("maker")) make(url);
  if ($("list")) index(url);
  if ($("pin")) saved();
  if ($("tone")) {
    const encoded = new URLSearchParams(url.hash.slice(1)).get("palette") || "";
    window.FragmentaTools.mount($("tone"), { tab: "color" });
    if (/^#[0-9a-f]{6}(,#[0-9a-f]{6}){0,4}$/i.test(encoded)) {
      const imported = encoded.split(",");
      const offer = document.createElement("aside");
      offer.className = "reader palette-offer";
      offer.setAttribute("aria-label", "画像比較からの配色");
      const label = document.createElement("p");
      label.textContent = "画像比較から届いた色：" + imported.join(" / ");
      const apply = document.createElement("button");
      apply.type = "button";
      apply.className = "cta";
      apply.textContent = "この配色を適用";
      apply.onclick = () => {
        const count = window.FragmentaTools.importPalette(imported);
        label.textContent = count
          ? count + "色を適用しました。固定色はそのままです。"
          : "全色が固定されているため、配色は変更していません。";
        label.tabIndex = -1;
        label.focus();
        apply.remove();
      };
      offer.append(label, apply);
      $("tone").before(offer);
    }
  }
  if ($("typeTool"))
    window.FragmentaTools.mount($("typeTool"), { tab: "type" });
}
document.addEventListener("fragmenta:pins-change", () => {
  if ($("list") && !$("total")) index(new URL(location.href));
});
document.addEventListener(
  "click",
  (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    const pair = document.querySelector(".pair");
    const demo = document.querySelector("[data-camera]");
    const book = document.querySelector("[data-ferry]");
    if (!book && !demo && !pair && !document.querySelector(".gallery")) return;
    history.replaceState(
      {
        ...history.state,
        top: scrollY,
        book: book?.snapshot?.(),
        // A folio arrow and the next-work card can lead to the same address.
        bookLink: book && link.getAttribute("href"),
        bookIndex: book && Array.from(document.links).indexOf(link),
        camera: demo?.snapshot?.(),
        guide: document.querySelector(".layers [name=guide]")?.checked,
        silhouette: document.querySelector(".layers [name=silhouette]")
          ?.checked,
        side: pair?.classList.contains("side"),
        split: pair ? +document.querySelector(".wipe input").value : undefined,
      },
      "",
    );
  },
  true,
);
init(new URL(location.href));
window.addEventListener("hashchange", (e) => {
  const url = new URL(e.newURL),
    old = new URL(e.oldURL);
  const studioHash = (h) => /^#(?:f07|fui|draft)=/.test(h);
  if (
    url.pathname === "/make/" &&
    $("maker") &&
    (studioHash(url.hash) || studioHash(old.hash))
  ) {
    init(url);
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    if ($("pin")) saved();
    if ($("list") && !$("total")) index(new URL(location.href));
  }
});
