// No untrusted string is interpolated into a template in this module.
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function reveal(el) {
  if (!el) return;
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  el.focus({ preventScroll:true });
  el.scrollIntoView({ block:"start" });
}
function action(label, id, run, about) {
  const btn = node("button", label);
  btn.type = "button";
  btn.setAttribute("data-plan-"+id, "");
  if (about) btn.setAttribute("aria-label", label + "：「" + about + "」");
  btn.onclick = run;
  return btn;
}
const compact = (settings) => {
  const s = settings.studio?.public || {};
  const axes = [s.c,s.a,s.p,s.finish].filter(Boolean).map(title);
  const scene = window.FragmentaStudio.options?.scene?.[s.scene];
  return [scene, s.aspect, ...axes, settings.ui && title(settings.ui.id)]
    .filter(Boolean).join(" ・ ") || "主要条件は未選択";
};
function frame(container, plan) {
  const box = node("div", null, "fp-frame");
  box.setAttribute("aria-hidden", "true");
  container.append(box);
  try { window.FragmentaStudio.thumb(box, plan.settings.studio.public); }
  catch { box.remove(); }
}
function flatten(settings) {
  const words = {
    c:"構図", a:"視点", p:"姿勢", finish:"様式", mode:"出力形式", scene:"題材",
    impression:"印象", moment:"瞬間の姿・しぐさ", purpose:"目的", aspect:"画面比率", palette:"配色", art:"画風", light:"光", space:"余白", haze:"遠景の霞",chroma:"彩度",occupancy:"主役の大きさ",
    lens:"焦点距離", guide:"補助線", movement:"カメラ移動", duration:"秒数", end:"終了構図",
    tempo:"速度", view:"用途", customInk:"主色", customPaper:"地色", customAccent:"差し色",
    subject:"主題", setting:"環境", gaze:"表情・視線", action:"動作", material:"材質",
    mood:"雰囲気", time:"時間帯", avoid:"避ける条件", lock:"固定", change:"変化",
    continuity:"連続性", ink:"文字色", paper:"背景色", accent:"強調色", opacity:"不透明度",
    locked:"色の固定", sample:"作例", preset:"用途", writing:"書字方向", align:"揃え",
    latin:"欧文", font:"和文", size:"文字サイズ", line:"行高", width:"幅", weight:"太さ",
    numeric:"数字", heading:"見出し", headWeight:"見出し太さ", caption:"注釈", capWeight:"注釈太さ",
    gap:"段落間", wdth:"字幅", bad:"問題例", dark:"暗くする", reduce:"動きを減らす",
    bounds:"操作範囲", id:"対象作品",
  };
  const choices = {
    writing:{"horizontal-tb":"横書き","vertical-rl":"縦書き"},
    align:{start:"行頭",center:"中央",end:"行末",justify:"均等"},
    numeric:{"tabular-nums":"等幅","proportional-nums":"プロポーショナル",normal:"標準"},
    latin:{plain:"和文に従う",inter:"Inter",archivo:"Archivo",fraunces:"Fraunces",mono:"Space Mono"},
    font:{serif:"明朝","sans-serif":"ゴシック",system:"システム標準"},
  };
  const pairs = new Map();
  const show = (key, v) => {
    if (typeof v === "boolean") return v ? "あり" : "なし";
    if (Array.isArray(v)) return v.map(item => show(key, item)).join("、");
    if (v === "" || v == null) return "未指定";
    if (["c","a","p","end","finish","id"].includes(key)) return title(v);
    const options = window.FragmentaStudio.options?.[key] || choices[key];
    return (options && !Array.isArray(options) && options[v]) || String(v);
  };
  function add(group, list) {
    for (const [key,v] of Object.entries(list || {})) {
      const name = group === "組版" && key === "space" ? "字間" :
        group === "配色" && key === "palette" ? "5色" : words[key] || key;
      const value = key === "width" && group === "UI" && !v ? "自動" : show(key, v);
      pairs.set(group + "・" + name, value);
    }
  }
  add("制作", settings.studio.public);
  add("入力", settings.studio.personal);
  add("配色", settings.tools?.color);
  add("組版", settings.tools?.type);
  if (settings.ui) {
    const {values, ...rest} = settings.ui;
    add("UI", rest);
    for (const [key, , , , label] of directory.ui[rest.id])
      pairs.set("UI・" + label, String(values[key]));
  }
  return pairs;
}
function pairView(target, pair) {
  target.replaceChildren();
  if (pair.length !== 2) return;
  const pictures = node("div", null, "fp-pair");
  for (const [i,plan] of pair.entries()) {
    const side = node("div");
    side.append(node("strong", (i ? "B　" : "A　") + plan.name));
    frame(side, plan);
    pictures.append(side);
  }
  const table = node("table"), cap = table.createCaption();
  const head = table.createTHead().insertRow(), body = table.createTBody();
  for (const key of ["違う条件", "A", "B"]) {
    const th = node("th", key);
    th.scope = "col";
    head.append(th);
  }
  const [a,b] = pair.map(p => flatten(p.settings));
  for (const key of new Set([...a.keys(), ...b.keys()])) {
    const x=a.get(key) || "未指定", y=b.get(key) || "未指定";
    if (x === y) continue;
    const line = body.insertRow(), th=node("th", key);
    th.scope="row";
    line.append(th, node("td", x), node("td", y));
  }
  cap.textContent = body.rows.length
    ? "異なる条件　" + body.rows.length + "件"
    : "同じ条件です。";
  target.append(pictures, table);
}

function buildShelf(root) {
  const a = active, studio = a.studio;
  const $ = selector => root.querySelector("[data-plan-" + selector + "]");
  const input = name => $(name).checked;
  const label = (name, text) =>
    '<label class="fp-checkbox"><input type="checkbox" autocomplete="off" data-plan-' + name + '>' + text + '</label>';
  const downloads = name => '<div class="fp-tools"><button type="button" data-plan-' +
    name + '>JSONをダウンロード</button></div>';
  root.classList.add("fp-shelf");
  root.innerHTML = `
    <div class="fp-heading"><h2>${studio ? "制作案を残す" : "制作案"}</h2><span data-plan-count></span></div>
    <p class="fp-note">${studio
      ? "このブラウザに自動記録（試用中を除く）。主題と入力文は選んで保存。共有前にURLの内容を確認できます。"
      : "名前を付けた案は制作室で再編集できます。図鑑のお気に入りには項目だけが残ります。UIの数値を残すには、設定を制作室へ送り、案に保存します。"}画像や試作中の入力欄は対象外です。</p>
    <p role="status" data-plan-blocked></p>
    <div data-plan-context></div>
    ${studio ? `
      <div class="fp-form">
        <label class="fp-name">案の名前<input type="text" maxlength="60" data-plan-name autocomplete="off" placeholder="例　逆光の岸壁"></label>
        <fieldset><legend>保存・共有に含める入力</legend>
        ${label("subject","主題")}${label("text","主題以外の指示文の入力")}
        <p data-plan-consent></p></fieldset>
        <div class="fp-actions">
          <button type="button" data-plan-save class="fp-strong">新しい案を保存</button>
          <button type="button" data-plan-update hidden>上書き</button>
          <button type="button" data-plan-share>共有内容を確認</button>
        </div>
      </div>
      <div data-plan-packet hidden class="fp-preview">
        <h3>この条件だけを渡す</h3>
        <p data-plan-includes></p><p>案の名前・お気に入り・画像・履歴は含みません。URLは暗号化されず、受取先やブラウザの履歴に残り得ます。</p>
        <label data-plan-linkbox>共有URL<textarea data-plan-url rows="3" readonly spellcheck="false"></textarea></label>
        <p data-plan-length></p>
        <div class="fp-tools"><button type="button" data-plan-copy>URLをコピー</button><button type="button" data-plan-single>この条件をJSONで取得</button></div>
        <details><summary>送るデータの全文</summary><textarea aria-label="共有する設定の全文" data-plan-raw readonly rows="8" spellcheck="false"></textarea></details>
        <p role="status" data-plan-copy-result></p>
      </div>` : '<a href="/make/" class="fp-jump">' + (a.work.studio?.public ? "作業中の条件で制作室を開く →" : "制作室で案をつくる →") + '</a>'}
    <p role="status" data-plan-status class="fp-status"></p>
    <details data-plan-saved open>
      <summary>名前を付けた案 <span data-plan-number></span></summary>
      <p data-plan-compare-count role="status"></p>
      <div data-plan-pair role="group" aria-label="2案の比較" class="fp-comparison"></div>
      <div data-plan-list></div>
    </details>
    <details data-plan-transfer>
      <summary>別の端末へ移す・読み込む</summary>
      <h3>お気に入りと制作案の書き出し</h3>
      <p>作業中の案は先に保存してください。履歴は含みません。案の名前を除くと連番になります。</p>
      <fieldset><legend>保存した内容から追加で含める情報</legend>
        ${label("names","案の名前")}${label("subjects","主題")}${label("texts","その他の指示文の入力")}
      </fieldset>
      <button type="button" data-plan-export>書き出す内容を確認</button>
      <div data-plan-archive hidden class="fp-preview">
        <p data-plan-summary></p>
        <textarea data-plan-backup rows="6" aria-label="書き出す一覧の全文" readonly spellcheck="false"></textarea>
        ${downloads("download")}
      </div>
      <h3>設定の読み込み</h3>
      <label>JSONファイル（最大8,000,000バイト）<input data-plan-import type="file" accept=".json,application/json"></label>
      <label>または共有URL・JSONを貼り付け
        <textarea data-plan-paste rows="3" spellcheck="false" autocomplete="off"></textarea>
      </label>
      <button type="button" data-plan-preview>読み込む内容を確認</button>
      <div data-plan-stage hidden class="fp-preview">
        <p data-plan-pending></p><pre data-plan-detail tabindex="0" role="region" aria-label="確定前の設定"></pre>
        <div class="fp-tools"><button data-plan-apply type="button" class="fp-strong">追加を確定</button>
          <button type="button" data-plan-cancel>やめる</button></div>
      </div>
      <p role="status" data-plan-feedback></p>
    </details>
    <details data-plan-recent>
      <summary>最近見た項目</summary>
      ${label("history","この端末で履歴を記録する")}
      <p>初期設定はオフ。オンにした後に見た図鑑の項目を12件まで記録します。オフに戻すと履歴だけを削除します。</p>
      <div data-plan-visits></div><p role="status" data-plan-history-result></p>
    </details>
    ${studio ? '<a href="/saved/" class="fp-jump">図鑑のお気に入りを見る →</a>' :
      '<details data-plan-manage><summary>お気に入りを解除する</summary><div data-plan-favorites></div></details>'}
  `;
  const say = message => { $("status").textContent = message; };
  const note = message => { $("feedback").textContent = message; };
  const safe = (fn, tell = say) => async (...args) => {
    try { return await fn(...args); } catch (e) { tell(String(e.message || "操作できません。").slice(0,220)); }
  };
  const notice = document.getElementById("studioNotice");
  const tellStudio = message => {
    if (notice) notice.textContent = message;
    say(message);
  };
  const showWork = () => {
    const box = $("context");
    box.replaceChildren();
    if (!studio) return;
    if (a.detached) {
      box.append(node("p", (a.transfer || "共有された案") + "｜試用中。手元の作業はそのままです。下のボタンで作業中の条件を置き換え、自動記録を再開します。", "fp-alert"));
      box.append(action("この条件で作業を続ける", "adopt", safe(() => {
        a.work.studio = data.filtered({studio:studio.snapshot()}).studio;
        a.detached=false;
        try { storeCurrent(); }
        catch (e) { a.detached=true; throw e; }
        a.transfer = null;
        cleanLocation();
        tellStudio("今の選択条件をこの端末に記録しました。入力文は含めていません。");
        showWork();
      })));
    }
    if (a.work.tools) {
      const p = node("p", "配色と組版の設定も含みます。");
      const link = node("a", "配色・組版を調整 →");
      link.href = "/entry/tool-color-contrast/";
      if (!a.detached) p.append(link);
      box.append(p);
    }
    if (a.work.ui) {
      const ui = a.work.ui;
      const link = node("a", title(ui.id) + "の設定を開く ↗");
      link.href = "/entry/" + ui.id + "/#fui=" + encodeURIComponent(JSON.stringify(ui));
      const row = node("div", null, "fp-tools");
      row.append(link, action("UI設定を外す", "detach-ui", safe(() => {
        delete a.work.ui;
        a.expire();
        showWork();
        storeCurrent();
      })));
      box.append(row);
    }
  };
  let comparing = [];
  function activate(plan) {
    if (!studio) {
      // Opening a local plan is explicit. Carry only its public working
      // settings to the next tool, never a name, subject or free text.
      const {saved, blocked} = readable();
      const latest = saved.plans.find(row => row.id === plan.id);
      if (!latest || !data.same(latest, plan))
        throw Error("別の画面で保存内容が変わりました。一覧を再読み込みしてください。");
      if (!blocked && !a.error) {
        a.work = data.filtered(latest.settings);
        storeCurrent();
      }
      navigate("/make/#draft=" + plan.id);
      return true;
    }
    const personal = studio.snapshot().personal || {};
    if (Object.values(personal).some(Boolean) &&
        !data.same(personal, plan.settings.studio.personal || {}) &&
        !confirm("今の入力文は復元する案の内容に切り替わります。続けますか？")) return false;
    const s = data.settings(plan.settings);
    a.selected = plan.id ? plan : null;
    a.work = data.filtered(s);
    a.restoring=true;
    try { applyTools(s.tools); studio.restore(s.studio); }
    finally { a.restoring=false; }
    a.previous = JSON.stringify(a.work.studio);
    a.detached = !plan.id;
    a.transfer = null;
    $("subject").checked = $("text").checked = false;
    a.expire();
    $("name").value = plan.name || "";
    $("update").hidden = !plan.id;
    if (plan.id) cleanLocation();
    showWork();
    tellStudio(plan.id ? "「" + plan.name + "」を開きました。元の案を変えるときだけ「上書き」を選びます。" :
      "受け取った設定を試しています。手元の作業は変わりません。");
    if (plan.id) {
      try { storeCurrent(); }
      catch (e) { tellStudio("案を開きました。" + e.message); }
    }
    reveal(document.getElementById("maker"));
    return true;
  }
  function forgetStaged() {
    revision++;
    $("archive").hidden=true;
    $("backup").value="";
    $("stage").hidden=true;
    $("detail").textContent="";
    $("apply").onclick=null;
  }
  function render() {
    const {saved, blocked} = readable();
    $("blocked").textContent = blocked || "";
    const plans = saved.plans;
    const counter = saved.pins.length + plans.length;
    $("number").textContent = plans.length + "案";
    $("count").textContent = "お気に入り＋案 " + counter + " / 100";
    $("count").title = "図鑑のお気に入りと制作案の合計";
    const list = $("list");
    list.replaceChildren();
    if (!plans.length) {
      list.append(node("p", "名前を付けて保存した案はありません。", "fp-empty"));
    }
    comparing = comparing.filter(id => plans.some(p => p.id === id));
    function refreshPair() {
      const hint = $("compare-count");
      hint.textContent = !plans.length ? "" : comparing.length === 2 ? "2案の違い" :
        comparing.length ? "比較するもう1案を選んでください。" : "2案を選ぶと、違いだけを並べて見られます。";
      pairView($("pair"), comparing.map(id => plans.find(p => p.id === id)));
      if (comparing.length === 2) {
        $("pair").append(action("比較を終了", "uncompare", () => {
          comparing = [];
          for (const btn of root.querySelectorAll("[data-plan-compare]"))
            btn.setAttribute("aria-pressed","false");
          refreshPair();
          $("compare").focus();
        }));
      }
    }
    for (const p of [...plans].reverse()) {
      const row = node("div", null, "fp-record");
      const lead = node("div", null, "fp-record-info");
      const toggle = action("比較", "compare", () => {
        if (comparing.includes(p.id)) comparing = comparing.filter(x => x !== p.id);
        else if (comparing.length < 2) comparing.push(p.id);
        else {
          $("compare-count").textContent = "比較は2案までです。先に1案を外してください。";
          return;
        }
        toggle.setAttribute("aria-pressed", String(comparing.includes(p.id)));
        refreshPair();
        if (comparing.length === 2) reveal($("pair"));
      }, p.name);
      toggle.setAttribute("aria-pressed", String(comparing.includes(p.id)));
      lead.append(node("h3", p.name), node("p", compact(p.settings)));
      if (p.settings.studio.personal) lead.append(node("span", "入力文あり", "fp-private"));
      const bar = node("div", null, "fp-tools");
      const open = action("開く", "open", safe(() => activate(p)), p.name);
      const clone = action("複製", "clone", safe(async () => {
        const name = p.name.slice(0,55).replace(/[\ud800-\udbff]$/, "") + " の複製";
        const next = { ...p, name, id:uid() };
        await commit(saved, { ...saved, plans:[...plans, next] });
        forgetStaged();
        render();
        say("「" + next.name + "」を作りました。開いて名前や条件を変更できます。");
        $("open").focus();
      }), p.name);
      const remove = action("削除", "delete", safe(async () => {
        if (!confirm("「" + p.name + "」を削除しますか？　作業中の設定とお気に入りは残ります。")) return;
        await commit(saved, { ...saved, plans:plans.filter(x => x.id !== p.id) });
        if (a.selected?.id === p.id) {
          a.selected = null;
          if (studio) $("update").hidden = true;
        }
        forgetStaged();
        render();
        say("「" + p.name + "」を削除しました。");
        root.querySelector("[data-plan-open], [data-plan-saved] summary").focus();
      }), p.name);
      bar.append(open, toggle);
      if (!blocked) bar.append(clone, remove);
      row.append(lead, bar);
      list.append(row);
    }
    refreshPair();
    if (!studio) {
      $("favorites").replaceChildren();
      $("manage").hidden = !!blocked || !saved.pins.length;
      for (const id of blocked ? [] : saved.pins) {
        const row = node("div", null, "fp-record");
        row.append(node("span", title(id)), action("解除", "unpin", safe(async () => {
          await commit(saved, { ...saved, pins:saved.pins.filter(v => v !== id) });
          location.reload();
        }), title(id)));
        $("favorites").append(row);
      }
    }
    return saved;
  }
  const consent = () => ({ subject:input("subject"), text:input("text") });
  const download = (source, name) => {
    const link = node("a");
    const blob = URL.createObjectURL(new Blob([source], {type:"application/json;charset=utf-8"}));
    link.href = blob;
    link.download = name;
    document.body.append(link);
    try { link.click(); }
    finally { link.remove(); setTimeout(() => URL.revokeObjectURL(blob), 4000); }
  };
  function capture() {
    const base = { ...a.work, studio:studio.snapshot() };
    if (window.FragmentaTools?.getSettings)
      base.tools = window.FragmentaTools.getSettings();
    return data.filtered(base, consent());
  }
  async function save(update) {
    const saved = library();
    const name = data.validName($("name").value || "制作案 " + (saved.plans.length + 1));
    const settings = capture();
    if (update) {
      const found = saved.plans.find(p => p.id === a.selected?.id);
      if (!found || !data.same(found, a.selected))
        throw Error("保存した案が別の画面で変わりました。新しい案として保存してください。");
      const lost = Object.keys(found.settings.studio.personal || {}).filter(
        k => !Object.hasOwn(settings.studio.personal || {}, k));
      const warning = lost.length ? "含めていない入力文は保存した案から消えます。" : "";
      if (!confirm("「" + found.name + "」の内容を「" + name + "」で上書きしますか？\n" + warning)) return;
    } else {
      const duplicate = saved.plans.find(p => data.same(p.settings, settings));
      if (duplicate && duplicate.name === name) {
        say("同名・同じ条件の案をすでに保存しています。別案にするには「複製」を使います。");
        return;
      }
      if (duplicate && !confirm("「" + duplicate.name + "」と同じ条件です。別の名前で残しますか？")) return;
    }
    const next = { id:update ? a.selected.id : uid(), name, settings };
    const plans = update ? saved.plans.map(p => p.id === next.id ? next : p) : [...saved.plans, next];
    await commit(saved, { ...saved, plans });
    a.selected = next;
    $("update").hidden=false;
    $("name").value = name;
    $("subject").checked = $("text").checked = false;
    a.expire();
    forgetStaged();
    render();
    say("「" + name + "」を保存しました。" +
        (settings.studio.personal ? "選んだ入力文を含みます。" : "入力文は含みません。"));
    $("status").scrollIntoView({block:"nearest",behavior:"instant"});
  }
  if (studio) {
    if (notice) {
      notice.textContent = "";
      if (a.initialWarning || a.error) notice.textContent = a.initialWarning || a.error;
      else if (a.transfer) notice.textContent = a.transfer + "｜試用中。残すには「保存」へ。";
      else if (a.detached) notice.textContent = "共有案を試しています。手元の作業は変わりません。";
      else if (a.selected) notice.textContent = "「" + a.selected.name + "」を開きました。";
    }
    $("name").value = a.selected?.name || "";
    $("update").hidden = !a.selected;
    const persist = update => safe(async () => {
      if ($("save").disabled) return;
      $("save").disabled = $("update").disabled = true;
      try { await save(update); }
      finally { $("save").disabled = $("update").disabled = false; }
    });
    $("save").onclick = persist(false);
    $("update").onclick = persist(true);
    a.expire = () => {
      if (!$("packet").hidden) say("条件を変えたため、共有内容をもう一度確認してください。");
      $("packet").hidden=true;
      $("url").value = $("raw").value = "";
      $("includes").textContent = $("copy-result").textContent = "";
      $("consent").textContent = input("text") || input("subject")
        ? "選んだ入力文を含みます。共有前に内容を確認してください。"
        : "主題・入力文は含めません。";
    };
    $("subject").onchange = $("text").onchange = a.expire;
    a.expire();
    $("share").onclick = safe(() => {
      const s = capture();
      const inputs = Object.values(s.studio.personal || {});
      $("includes").textContent = compact(s) +
        (s.tools ? "。配色・組版を含みます。" : "。") +
        (inputs.length ? "含まれる入力文：「" + inputs.join("」「") + "」" : "入力文なし。");
      $("raw").value = JSON.stringify(data.packet(s), null, 2);
      $("packet").hidden=false;
      $("copy-result").textContent="";
      let value;
      try {
        const anchor = "/make/#f07=" + data.encode(s);
        value = window.bundle ? "#" + anchor : location.origin + anchor;
      } catch { value = ""; }
      const valid = !!value && value.length <= data.maxURL;
      $("url").value = valid ? value : "";
      $("linkbox").hidden = $("copy").hidden = !valid;
      $("length").textContent = valid ? value.length + " / " + data.maxURL + "文字。" +
        (window.bundle ? "単体版用の末尾です。相手の確認用HTMLで「読み込む」に貼り付けてください。" : "") :
        "共有URLが長すぎます。設定JSONを利用してください。";
      $("copy").textContent = window.bundle ? "共有用の末尾をコピー" : "URLをコピー";
      $("packet").scrollIntoView({ block:"nearest" });
    });
    $("copy").onclick = async () => {
      const url = $("url").value;
      try {
        if (!url) return;
        await navigator.clipboard.writeText(url);
        if (url === $("url").value) $("copy-result").textContent = "コピーしました。";
      } catch {
        if (url !== $("url").value) return;
        $("url").focus();
        $("url").select();
        $("copy-result").textContent="コピーできません。選択した文字を手動でコピーしてください。";
      }
    };
    $("single").onclick=safe(() => download($("raw").value, "fragmenta-plan.json"));
  }
  for (const item of ["names","subjects","texts"]) {
    $(item).onchange = () => { $("archive").hidden = true; $("backup").value = ""; };
  }
  $("export").onclick = safe(() => {
    const {saved,blocked} = readable();
    const out=data.archive(saved, { names:input("names"), subject:input("subjects"), text:input("texts") });
    $("summary").textContent = (blocked ? "救出用です。" : "") + "お気に入り " + out.pins.length + "件、制作案 " + out.plans.length +
      "件。入力文を含む案 " + out.plans.filter(p=>p.settings.studio.personal).length + "件。";
    $("backup").value = JSON.stringify(out, null, 2);
    $("archive").hidden = false;
    $("archive").scrollIntoView({block:"nearest"});
  }, note);
  $("download").onclick = safe(() => download($("backup").value, "fragmenta-library.json"), note);
  let revision=0;
  const discard = () => {
    revision++;
    $("stage").hidden=true;
    $("detail").textContent="";
    $("pending").textContent="";
    $("apply").onclick=null;
    note("");
  };
  function stage(value) {
    const trimmed=value.trim();
    if (trimmed.length <= data.maxURL && !/^[\[{]/.test(trimmed) && trimmed.includes("#f07=")) {
      const s=data.decode(trimmed.slice(trimmed.lastIndexOf("#f07=")+5));
      value=JSON.stringify(data.packet(s));
    }
    let before;
    try { before = library(); }
    catch (error) {
      if (!studio || data.parse(value)?.type !== "fragmenta.plan") throw error;
    }
    const preview=data.preview(before, value);
    if (preview.single && !studio) {
      const same = before.plans.find(p => data.same(preview.single, p.settings));
      if (same) { note("同じ条件を「" + same.name + "」に保存済みです。"); return; }
    }
    // Only a valid candidate changes the revision. The file reader must
    // still be able to report malformed data from its own request.
    const token = ++revision;
    const count = preview.single ? 1 : preview.addPlans.length + preview.addPins.length;
    const details = preview.single ? preview.single :
      { pins:preview.addPins.map(id => title(id) + " (" + id + ")"), plans:preview.addPlans };
    $("detail").textContent=JSON.stringify(details, null, 2);
    $("pending").textContent = preview.single ?
      compact(preview.single) + "。" +
      (preview.single.studio.personal ? "入力文を含んでいます。" : "") +
      (studio ? "保存済みの案を変えずに制作室で開きます。" : "新規の制作案として追加します。") :
      "追加：お気に入り " + preview.addPins.length + "件・制作案 " + preview.addPlans.length +
      "件。重複 " + preview.duplicates + "件、同じIDに違う内容 " + preview.conflicts +
      "件は追加しません。既存の案は上書きしません。";
    $("apply").hidden=!count;
    $("apply").textContent=preview.single && studio ? "制作室で試す" : "追加を確定";
    $("apply").onclick=safe(async () => {
      if (token !== revision) return;
      if (preview.single && studio) {
        if (!activate({settings:preview.single})) {
          note("今の作業を維持しました。");
          return;
        }
      } else {
        const next=preview.single ? { ...before, plans:[...before.plans,
          {id:uid(),name:"読み込んだ制作案 " + (before.plans.length + 1), settings:preview.single}] } : preview.next;
        await commit(before,next);
        render();
        if (!studio && !preview.single && preview.addPins.length)
          document.dispatchEvent(new CustomEvent("fragmenta:pins-change"));
      }
      discard();
      forgetStaged();
      $("paste").value="";
      note(preview.single && studio ? "受け取った条件に切り替えました。" :
        count + "件を追加しました。既存の案はそのままです。");
      if (!(preview.single && studio)) $("preview").focus({preventScroll:true});
    },note);
    $("stage").hidden=false;
    $("stage").scrollIntoView({block:"nearest"});
  }
  $("paste").oninput = discard;
  $("cancel").onclick = () => {
    discard();
    $("paste").value = "";
    $("preview").focus();
    note("取り込みを中止しました。");
  };
  $("preview").onclick=safe(() => {
    discard();
    stage($("paste").value);
  }, note);
  $("import").onchange=async () => {
    discard();
    const file=$("import").files[0];
    $("import").value="";
    $("paste").value="";
    if (!file) return;
    const token=revision;
    if (file.size > data.maxBytes) {
      note("設定は8,000,000バイト以下のJSONを選んでください。");
      return;
    }
    if (!/\.json$/i.test(file.name) && file.type!=="application/json") {
      note("JSONファイルを選んでください。"); return;
    }
    note("読み込んでいます。");
    try {
      const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      if (token!==revision || a.controller.signal.aborted) return;
      note("");
      stage(text);
    } catch (e) {
      if (token===revision && !a.controller.signal.aborted)
        note("読み込みを中止しました。既存の保存内容は変わりません。" + String(e.message || "").slice(0,180));
    }
  };
  function refreshRecent() {
    const rows=recent();
    $("history").checked=rows!==null;
    $("visits").replaceChildren();
    for (const id of rows || []) {
      const link=node("a", title(id) + " ↗");
      link.href="/entry/" + id + "/";
      $("visits").append(link);
    }
    if (rows && !rows.length) $("visits").textContent="履歴はまだありません。";
  }
  $("history").onchange = () => {
    const enabled=input("history");
    const result=$("history-result");
    try {
      if (enabled) {
        if (get(recentKey)===null) put(recentKey, []);
      } else put(recentKey,null);
      refreshRecent();
      result.textContent=enabled ? "次に見る項目から記録します。" : "履歴だけを削除しました。";
    } catch (e) {
      $("history").checked=!enabled;
      result.textContent=e.message;
    }
  };
  // Browser form restoration must not silently opt a visitor into sharing.
  // Restore only the user's persisted history choice, never a disclosure.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    for (const key of ["names","subjects","texts","subject","text"])
      if ($(key)) $(key).checked = false;
    forgetStaged();
    a.expire();
    safe(render)();
    safe(refreshRecent)();
  }, {signal:a.controller.signal});
  window.addEventListener("storage", (event) => {
    if (event.key===recentKey || event.key===null) safe(refreshRecent)();
    if ([oldPins, previousKey, savedKey,null].includes(event.key)) {
      forgetStaged();
      safe(render)();
      say("別の画面で保存内容が変わったため一覧を更新しました。");
    }
  }, {signal:a.controller.signal});
  a.warn = say;
  showWork();
  safe(render)();
  safe(refreshRecent, message => {
    $("history-result").textContent=message;
    try { $("history").checked=get(recentKey)!==null; } catch {}
  })();
  if (a.error || a.initialWarning) say(a.initialWarning || a.error);
}
