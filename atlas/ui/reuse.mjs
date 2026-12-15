// Only the unmounted template is captured. A filled input, a filename or an
// in-flight exchange can never be serialized, even after using the example.
const printJSON = (value) => JSON.stringify(value, null, 2);
const encodeText = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const formats = {
  full: [".standalone.html", "text/html"],
  html: [".html", "text/html"],
  css: [".css", "text/css"],
  js: [".js", "text/javascript"],
  ai: ["-instructions.txt", "text/plain"],
  notes: ["-notes.txt", "text/plain"],
  json: [".json", "application/json"],
};

const fontName = (rule) => rule.match(/fonts\/([\w-]+)\.woff2/)[1];
async function localFaces(rules, signal) {
  const notices = new Map();
  async function resource(url) {
    const response = await fetch("/styles/fonts/" + url, {
      signal,
      mode: "same-origin",
    });
    if (!response.ok) throw new Error("Font asset unavailable");
    return response;
  }
  function uri(buffer) {
    let binary = "";
    for (const byte of new Uint8Array(buffer))
      binary += String.fromCharCode(byte);
    return "data:font/woff2;base64," + btoa(binary);
  }
  const data = await Promise.all(
    rules.map(async (rule) => {
      const name = fontName(rule);
      const family = name.replace("-italic", "");
      // The reader edition already contains each file once.
      const embedded = window.bundle?.uiFonts?.[name];
      if (!notices.has(family)) {
        notices.set(
          family,
          embedded?.notice ||
            resource(family + "-LICENSE.txt").then((r) => r.text()),
        );
      }
      const [notice, url] = await Promise.all([
        notices.get(family),
        embedded?.url ||
          resource(name + ".woff2")
            .then((r) => r.arrayBuffer())
            .then(uri),
      ]);
      if (!notice.includes("OPEN FONT LICENSE"))
        throw new Error("Font license unavailable");
      return {
        rule: rule.replace(/url\([^)]+\)/, () => `url(${url})`),
        notice,
      };
    }),
  );
  return {
    css: data.map((d) => d.rule).join("\n"),
    notices: [...new Set(data.map((d) => d.notice))].join("\n"),
  };
}

function describe(meta, config, original) {
  const { values, bad, width, dark, reduce } = config;
  const changes = {},
    lines = [];
  function compare(key, label, from, to, format = String) {
    if (from === to) return;
    changes[key] = { from, to };
    lines.push(`${label}　${format(from)} → ${format(to)}`);
  }
  const controls = meta.controls.map((p, i) => {
    const unit = p.unit || "";
    compare(p.key, p.label, p.default, values[p.key], (n) => n + unit);
    return {
      ...p,
      value: values[p.key],
      unit,
      source: i < meta.count ? "standard" : "additional",
    };
  });
  const variant = (v) => (v ? "問題例" : "改善例");
  const size = (n) => (n === 0 ? "自動" : n === 360 ? "最大360px" : n + "px");
  const theme = (v) => (v ? "暗" : "明");
  const motion = (v) => (v ? "低減" : "標準");
  compare("bad", "比較", original.bad, bad, variant);
  compare("width", "表示幅", original.width, width, size);
  compare("dark", "明暗", original.dark, dark, theme);
  compare("reduce", "動き", original.reduce, reduce, motion);
  const diff = lines.length
    ? "初期値からの変更　" + lines.join("、")
    : "初期値のままです。";
  const conditions = `${variant(bad)}　／　幅 ${size(width)}　／　${theme(dark)}　／　動き ${motion(reduce)}`;
  const settings = controls
    .map(
      (p) =>
        `・${p.label}（${p.key}） ${p.value}${p.unit}　初期 ${p.default}${p.unit}　範囲 ${p.min}〜${p.max}　刻み ${p.step}${p.source === "additional" ? "　追加設定" : ""}`,
    )
    .join("\n");
  const transitions = meta.states
    .map((s) => `・${s.label}（${s.id}）　${meta.steps[s.id]}`)
    .join("\n");
  const scope =
    "欄の入力、選択したファイル、操作履歴、再生位置は持ち出しません。画面幅に応じた配置と端末の動き低減が優先されます。";
  const dependencies =
    "現在のChromium、Firefox、Safari相当のブラウザを想定します。標準のHTML、CSS、JavaScriptを使い、Shadow DOMの中に表示します。外部ライブラリ、APIキー、サーバーは不要です。";
  const rights =
    meta.rightsText +
    "\n新作のコードと図版は内容の確認用です。利用・再配布前に権利者へ範囲を確認してください。";
  const checks = Array.from(
    new Set([meta.access, meta.check, meta.checks].filter(Boolean)),
  )
    .map((s) => "・" + s)
    .join("\n");
  const fontList = meta.fonts.map(fontName);
  const description = `${meta.title}　／　${meta.subject}（${meta.id}）
${meta.description}

${conditions}
${settings}
${diff}
${scope}`;
  const steps = `1. 単体版なら ${meta.id}.standalone.html をブラウザで開きます。
2. 分割版なら ${meta.id}.html と同名の .css と .js を同じフォルダーに置き、HTMLを開きます。CSSは作品の中にだけ適用し、最後にスクリプトで起動します。
3. 数値を移すときはスクリプトの settings.values を編集します。単位は settings.units に分け、範囲と刻みを守ります。JSONは設定の記録です。読み込み処理は不要です。
4. ${meta.action}
5. 360pxと広い画面、キーボード、動き低減で動作を確認してください。`;
  const ai = `日本語のウェブ画面に「${meta.title}」を実装してください。題材は「${meta.subject}」です。
${meta.description}
用途　${meta.use}
注意　${meta.avoid}

【操作と判断の基準】
${meta.action}
${meta.lesson}
${bad ? "今回選んだのは比較用の問題例です。次の問題を教材内だけで再現し、読み上げや終了手段は常に保ってください。実用版では下の改善条件を満たしてください。\n" + meta.example : "次の改善条件を満たしてください。"}
${meta.good}

【設定】
${conditions}
${settings}
${diff}

【状態と実装】
${transitions}
${meta.technique}を使ってください。構造と読み順をHTMLで決め、CSSで配置と表示を整え、最後に必要なイベントをJavaScriptで結んでください。非表示時の描画を止め、破棄時に監視とイベントを解除してください。
${dependencies}
入力やファイルを送信せず、例のデータはローカルの架空の値にしてください。フォーカスを見失わず、状態の変化が色だけに頼らず分かるようにしてください。

【動作確認】
${checks}
幅360pxと1440px、明暗、強制色、動き低減でテストし、操作方法と未確認の環境を明示してください。

【権利】
独自の図版・文案か、用途に応じた許諾済みの素材を使ってください。
${rights}`;
  const notes = `${description}

【使いどころ】
${meta.use}
${meta.avoid}

【比べて考える】
${meta.lesson}
改善例　${meta.good}
比較で試すこと　${meta.example}
実際の製品で起こりうる問題　${meta.bad}

【動作環境】
${dependencies}
使用技術　${meta.technique}
埋め込み書体　${fontList.join("、")}（SIL OFL 1.1）。日本語は端末の書体を使います。

【適用手順】
${steps}

【操作】
${transitions}

【確認】
${checks}

【利用条件】
${rights}
フォントの著作権表示と許諾全文は同梱の各HTML末尾にあります。

旧版の対象コードと例文に対する表示
${meta.license}`;
  const json = printJSON({
    id: meta.id,
    title: meta.title,
    settings: config,
    changes,
    controls,
    states: meta.states,
    checks: [meta.check, meta.checks],
    scope,
    dependencies,
    fonts: fontList,
    rights: { catalog: meta.rights, scope: rights, legacyNotice: meta.license },
  });
  return { conditions, diff, notes, ai, json, rights };
}

// All formats use the same settings. No eval and no executable user input.
function implementation(
  format,
  meta,
  config,
  description,
  markup,
  sourceCSS,
  runStudy,
  setup,
  fonts,
) {
  const { id, subject, title } = meta;
  const notice =
    description.rights +
    "\n\n旧版の対象コードと例文に対する表示\n" +
    meta.license;
  const header = "/*\n" + notice + "\n*/\n";
  if (format === "css") return header + sourceCSS.trim() + "\n";
  const script = `(() => {
"use strict";
// ${description.conditions}　${description.diff}
const settings = ${printJSON(config)};
${runStudy.toString()}
const setup = ${setup.toString()};
const study = runStudy(document.querySelector("ui-work"), setup, settings);
window.addEventListener("pagehide", event => {
  if (!event.persisted) study.dispose();
});
})();
`;
  if (format === "js") return header + script;
  const full = format === "full";
  const stylesheet = full
    ? `<style>\n${sourceCSS.trim()}\n</style>`
    : `<link rel="stylesheet" href="./${id}.css">`;
  const launch = full
    ? `<script>\n${script}<\/script>`
    : `<script src="./${id}.js"><\/script>`;
  const { values, units, width, reduce, dark, bad } = config;
  const properties = Object.keys(values)
    .map((k) => "--" + k + ":" + values[k] + units[k])
    .join(";");
  const attributes = `data-theme="${dark ? "dark" : "light"}"${bad ? " data-bad" : ""}${reduce ? " data-reduced" : ""} style="${encodeText(properties)}"`;
  const hostWidth =
    width === 360 ? "min(100%,360px)" : width ? width + "px" : "auto";
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${encodeText(subject)} ｜ ${encodeText(title)}</title>
<style>
body {margin:0; background:${dark ? "#0b1015" : "#f7f6f0"};}
main {width:min(92%,807px);margin:4vmin auto;overflow:auto;}
ui-work {display:block;width:${hostWidth};margin:auto}
h1 {position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;}
${fonts.css}
</style>
</head>
<body>
<main aria-label="${encodeText(title)}">
<h1>${encodeText(title)}</h1>
<ui-work role="group" aria-label="${encodeText(subject)}"><template shadowrootmode="open">
${stylesheet}
<div class="work" ${attributes}>${markup}</div>
</template></ui-work>
</main>
${launch}
<template id="usage-notices"><pre>${encodeText(notice + "\n\n" + fonts.notices)}</pre></template>
</body>
</html>
`;
}

export function bindReuse({
  $,
  on,
  meta,
  setup,
  source,
  getConfig,
  initial,
  runStudy,
  signal,
}) {
  const panel = $(".ui-output"),
    format = $("[data-format]");
  const area = $("[data-code]"),
    result = $("[data-result]"),
    file = $("[data-filename]");
  const select = $("[data-select]"),
    copy = $("[data-copy]"),
    save = $("[data-download]");
  const stale = $("[data-stale]");
  const card = document.createElement("template");
  card.innerHTML = source;
  const markup = card.content.querySelector(".work").innerHTML;
  const css = card.content.querySelector("style").textContent;
  const configOf = (c) => ({
    ...c,
    values: { ...c.values },
    reduce: c.reduce || matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
  const current = () => configOf(getConfig());
  const baseline = configOf(initial());
  let faces,
    revision = 0,
    pending,
    last,
    fingerprint,
    printed;
  function invalidate() {
    const changed = last && last.key !== fingerprint;
    stale.hidden = !changed;
    if (changed)
      stale.textContent = `${last.filename} の取得後に設定が変わりました。もう一度取得してください。`;
    return changed ? stale.textContent : "";
  }
  function ready(ok) {
    select.disabled = copy.disabled = save.disabled = !ok;
    area.setAttribute("aria-busy", String(!ok));
  }
  async function generate(config, key, serial) {
    const type = format.value;
    const description = describe(meta, config, baseline);
    $("[data-diff]").textContent =
      description.conditions + "。" + description.diff;
    let fonts,
      warning = "";
    if (type === "full" || type === "html") {
      file.textContent = "使用する書体をまとめています…";
      try {
        faces ??= localFaces(meta.fonts, signal);
        fonts = await faces;
      } catch {
        if (signal.aborted) return;
        faces = undefined;
        warning = "書体を取得できないため、端末の書体で表示するHTMLです。";
        fonts = { css: "", notices: warning };
      }
    }
    if (signal.aborted || serial !== revision) return;
    const value =
      description[type] ??
      implementation(
        type,
        meta,
        config,
        description,
        markup,
        css,
        runStudy,
        setup,
        fonts,
      );
    const [extension, mime] = formats[type];
    const filename = meta.id + extension;
    printed = { value, mime, filename, key };
    area.wrap = type === "ai" || type === "notes" ? "soft" : "off";
    area.value = value;
    area.scrollTop = area.scrollLeft = 0;
    file.textContent =
      filename + "　" + Math.ceil(new Blob([value]).size / 1024) + " KiB";
    $("[data-font-warning]").textContent = warning;
    ready(true);
  }
  function update(immediate = false) {
    const config = current();
    const key = JSON.stringify(config);
    if (key === fingerprint && !immediate) return;
    fingerprint = key;
    result.textContent = invalidate();
    const serial = ++revision;
    clearTimeout(pending);
    ready(false);
    if (!panel.open) return;
    if (immediate) generate(config, key, serial);
    // A dragged range can change every frame. Rebuild the large source only
    // once the user's value settles. Disable old output in the meantime.
    else pending = setTimeout(() => generate(config, key, serial), 95);
  }
  function remember(item, text) {
    last = item;
    result.textContent = invalidate() || text;
  }
  function selectAll() {
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
  }
  on(select, "click", () => {
    selectAll();
    result.textContent = "全文を選択しました。端末のコピー操作を使えます。";
  });
  on(copy, "click", async () => {
    const item = printed;
    try {
      await navigator.clipboard.writeText(item.value);
      if (!signal.aborted)
        remember(item, item.filename + " をコピーしました。");
    } catch {
      if (signal.aborted || printed !== item) return;
      selectAll();
      result.textContent =
        "コピーが許可されませんでした。全文を選択しました。端末のコピー操作か「保存」を使ってください。";
    }
  });
  on(area, "copy", () => {
    if (area.selectionStart === 0 && area.selectionEnd === area.value.length)
      remember(printed, printed.filename + " の全文をコピーしました。");
  });
  on(save, "click", () => {
    const url = URL.createObjectURL(
      new Blob([printed.value], { type: printed.mime + ";charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = printed.filename;
    link.click();
    remember(printed, printed.filename + " の保存を開始しました。");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  on(panel, "toggle", () => update(true));
  on(format, "change", () => update(true));
  signal.addEventListener("abort", () => clearTimeout(pending));
  update();
  return { update };
}
