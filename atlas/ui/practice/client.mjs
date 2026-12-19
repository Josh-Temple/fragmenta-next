// No persistent state. Describe targets and transitions, never the user's input.
function validation({ $, on, improved, record }) {
  const form = $("form");
  const name = $("#trial-name"),
    mail = $("#trial-email"),
    count = $("#trial-count");
  const fields = [
    [name, () => (name.value.trim() ? "" : "呼び名を入力してください。")],
    [
      mail,
      () =>
        mail.validity.valid
          ? ""
          : mail.value.includes("@")
            ? "メールの形式を確認。例　sora@example.com"
            : "@ を入れてください。例　sora@example.com",
    ],
    [
      count,
      () => (/^[1-6]$/.test(count.value.trim().normalize("NFKC")) ? "" : "1〜6の整数で入力してください。"),
    ],
  ];
  function message(el, text) {
    el.setAttribute("aria-invalid", String(!!text));
    $("#" + el.getAttribute("aria-describedby")).textContent = text;
  }
  on(form, "focusin", (e) => {
    if (e.target.dataset.label) record(e.target.dataset.label);
  });
  on(form, "input", (e) => {
    $(".outcome").textContent = "";
    if (e.isComposing) return;
    const field = fields.find(([el]) => el === e.target);
    if (field && e.target.getAttribute("aria-invalid") === "true" && !field[1]()) message(field[0], "");
  });
  on(form, "submit", (e) => {
    e.preventDefault();
    const errors = [];
    for (const [field, check] of fields) {
      const problem = check();
      message(field, problem);
      if (problem) errors.push(field);
    }
    $(".outcome").textContent = errors.length
      ? `${errors.length}か所を直して、もう一度お試しください。`
      : "入力を確認しました。送信はしません。";
    if (errors.length && improved()) errors[0].focus();
    else if (!errors.length) record("確認完了");
  });
  return {
    reset() {
      form.reset();
      for (const [el] of fields) message(el, "");
      $(".outcome").textContent = "";
    },
  };
}

function search({ $, all, on, improved, refresh, signal }) {
  const query = $(".trial input"),
    buttons = all("[data-condition]");
  const rows = all(".trial-sailings li"),
    clear = $(".all-criteria button");
  const active = (button) => button.getAttribute("aria-pressed") === "true";
  const normalize = (s) => s.trim().normalize("NFKC");
  function filter() {
    const applied = buttons.filter(active);
    for (const row of rows) {
      row.hidden =
        !row.dataset.dest.includes(normalize(query.value)) ||
        applied.some((b) => row.dataset[b.dataset.condition] !== "true");
    }
    const count = rows.filter((row) => !row.hidden).length;
    $(".outcome").textContent = count
      ? `検索結果　${count}便`
      : applied.length
        ? "0便。条件を外すか行き先を変えてください。"
        : "0便。行き先を短くしてみてください。";
    $(".all-criteria p").textContent = applied.map((b) => b.textContent).join("　") || "指定なし";
    clear.textContent = applied.length ? "条件をすべて外す" : "3条件を付け直す";
    refresh();
  }
  const apply = (b, value) => b.setAttribute("aria-pressed", String(value));
  for (const b of buttons)
    on(b, "click", () => {
      apply(b, !active(b));
      filter();
    });
  on(query, "input", (e) => {
    if (!e.isComposing) filter();
  });
  on(query, "compositionend", filter);
  on(clear, "click", () => {
    const next = !buttons.some(active);
    buttons.forEach((b) => apply(b, next));
    filter();
  });
  const observer = new ResizeObserver(refresh);
  observer.observe($(".trial"));
  signal.addEventListener("abort", () => observer.disconnect());
  return {
    reset() {
      query.value = query.defaultValue;
      buttons.forEach((b) => apply(b, true));
    },
    change() {
      $(".criteria").hidden = !improved();
      $(".all-criteria").hidden = improved();
      filter();
    },
    measure() {
      return (improved() ? buttons : [clear])
        .map((b) => {
          const { width, height } = b.getBoundingClientRect();
          return `${b.textContent}　${Math.round(width)}×${Math.round(height)}px`;
        })
        .join(" ／ ");
    },
  };
}

function table({ $, on, improved, refresh, signal }) {
  const box = $(".wide"),
    button = $("[data-scroll-end]"),
    cell = $(".wide th");
  const distance = () => box.scrollWidth - box.clientWidth;
  function scroll() {
    button.textContent = box.scrollLeft >= distance() - 1 ? "← 最初の列に戻る" : "空席まで送る →";
    refresh();
  }
  on(button, "click", () => {
    box.scrollLeft = box.scrollLeft >= distance() - 1 ? 0 : distance();
  });
  on(box, "scroll", scroll, { passive: true });
  const observer = new ResizeObserver(scroll);
  observer.observe(box);
  signal.addEventListener("abort", () => observer.disconnect());
  return {
    reset() {
      box.scrollLeft = 0;
    },
    change() {
      box.classList.toggle("pinned", improved());
      scroll();
    },
    measure() {
      const right = cell.getBoundingClientRect().right - box.getBoundingClientRect().left;
      const edge = right > 0 ? `左端から${Math.round(right)}px` : "表示範囲の外";
      return `横移動 ${Math.round(box.scrollLeft)}px ／ 便名の右端は${edge}`;
    },
  };
}

function seats({ $, all, on, improved, record }) {
  const modal = $("dialog"),
    options = all('[name="trial-seat"]'),
    seat = $(".seat-read strong");
  let trigger;
  for (const open of all("[data-open]"))
    on(open, "click", () => {
      trigger = open;
      modal.classList.toggle("drawer", open.dataset.open === "drawer");
      const current = options.find((input) => input.value === seat.textContent);
      current.checked = true;
      $(".outcome").textContent = "";
      modal.showModal();
      current.focus();
      record(open.dataset.open === "drawer" ? "ドロワーを開く" : "ダイアログを開く");
      record("座席を選択");
    });
  function finish(accept, reason) {
    if (!modal.open) return;
    if (accept) seat.textContent = $('[name="trial-seat"]:checked').value;
    modal.close();
    const to = improved() ? trigger : $(".seat-read");
    to.focus({ preventScroll: true });
    $(".outcome").textContent = accept
      ? `${seat.textContent}にしました。`
      : `変更をやめました。座席は${seat.textContent}のままです。`;
    record(reason);
    record(
      to === document.activeElement
        ? to === trigger
          ? trigger.textContent
          : "現在の座席"
        : "画面内の別の位置",
    );
  }
  on(modal, "cancel", (e) => {
    e.preventDefault();
    finish(false, "Esc");
  });
  on($("[data-cancel]"), "click", () => finish(false, "変更をやめる"));
  on($("[data-accept]"), "click", () => finish(true, "確定"));
  return {
    reset() {
      seat.textContent = "2A";
      $(".outcome").textContent = "";
    },
  };
}

function toast({ $, on, improved, record, signal }) {
  const revoke = $("[data-revoke]"),
    history = $(".restore"),
    undo = $("[data-restore]");
  const strip = $(".alert-strip"),
    comment = $(".outcome"),
    state = $(".booking strong");
  let timer;
  const pause = () => clearTimeout(timer);
  function hide() {
    pause();
    const inside = strip.contains(document.activeElement);
    strip.hidden = true;
    if (inside) undo.focus();
    record("通知を閉じる");
  }
  function schedule() {
    pause();
    if (!strip.hidden && !strip.contains(document.activeElement)) timer = setTimeout(hide, 5000);
  }
  function show() {
    strip.hidden = false;
    comment.textContent = "";
    schedule();
    record("通知を表示");
  }
  function reset() {
    pause();
    state.textContent = "受付済み";
    revoke.hidden = false;
    strip.hidden = history.hidden = true;
    comment.textContent = "";
  }
  function restore() {
    reset();
    comment.textContent = "申込を元に戻しました。";
    revoke.focus({ preventScroll: true });
    record("復元");
  }
  on(revoke, "click", () => {
    state.textContent = "取消済み";
    revoke.hidden = true;
    history.hidden = false;
    undo.focus({ preventScroll: true });
    record("取消");
    show();
  });
  on(undo, "click", () => (improved() ? restore() : show()));
  on($("[data-undo-notice]"), "click", restore);
  on($("[data-hide]"), "click", hide);
  on(strip, "focusin", pause);
  on(strip, "focusout", () => queueMicrotask(schedule));
  on(strip, "pointerenter", (e) => {
    if (e.pointerType === "mouse") pause();
  });
  on(strip, "pointerleave", schedule);
  signal.addEventListener("abort", pause);
  return {
    reset,
    change() {
      undo.textContent = improved() ? "元に戻す" : "通知をもう一度表示";
    },
  };
}

function loading({ $, all, on, improved, record, signal }) {
  const select = $("[data-period]"),
    result = $("[data-results]"),
    status = $(".outcome");
  const list = $(".trial-sailings"),
    rows = all(".trial-sailings li");
  const retry = $("[data-retry]");
  let timer, state;
  const stop = () => clearTimeout(timer);
  function render() {
    const pending = state === "loading";
    const skeleton = pending && improved();
    let count = 0;
    for (const row of rows) {
      row.hidden = row.dataset.period !== select.value;
      if (!row.hidden) count++;
    }
    list.classList.toggle("skeleton", skeleton);
    list.hidden = state !== "done" && !skeleton;
    list.setAttribute("aria-hidden", String(skeleton));
    result.setAttribute("aria-busy", String(pending));
    retry.hidden = state !== "error";
    const period = select.selectedOptions[0].textContent;
    status.textContent =
      state === "error"
        ? `${period}の便を読み込めませんでした。`
        : pending
          ? `${period}の便を読み込み中…`
          : `${period}の便　${count}便`;
  }
  function load(fail, again = false) {
    stop();
    state = "loading";
    if (again) $("[data-slow]").focus({ preventScroll: true });
    render();
    record(again ? "再試行" : "読み込み中");
    timer = setTimeout(() => {
      state = fail ? "error" : "done";
      render();
      record(fail ? "失敗" : status.textContent);
    }, 1500);
  }
  on(select, "change", () => {
    stop();
    state = "done";
    render();
    record(status.textContent);
  });
  on($("[data-slow]"), "click", () => load(false));
  on($("[data-fail]"), "click", () => load(true));
  on(retry, "click", () => load(false, true));
  signal.addEventListener("abort", stop);
  return {
    reset() {
      stop();
      select.value = "pm";
      state = "done";
    },
    change: render,
  };
}

const demos = {
  "inline-validation": validation,
  "empty-state": search,
  "responsive-data-table": table,
  "modal-dialog-drawer": seats,
  "toast-notifications": toast,
  "smart-skeleton": loading,
};

export function bind(root, id, on, signal) {
  const $ = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s));
  const buttons = [...root.querySelectorAll("[data-choice]")];
  const watch = $("[data-watch]"),
    steps = $("[data-steps]");
  const original = steps.value;
  const output = $(".measure");
  let selected = 0;
  let events = [];
  function refresh() {
    output.hidden = !watch.checked;
    root.toggleAttribute("data-watching", watch.checked);
    if (watch.checked)
      output.textContent = api.measure?.() || events.join(" → ") || "操作すると、ここに順に表示します。";
  }
  function record(step) {
    events.push(step);
    events = events.slice(-6);
    refresh();
  }
  const api = demos[id]({ $, all, on, improved: () => selected === 0, refresh, record, signal });
  function update() {
    buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", String(selected === i)));
    api.change?.();
    steps.value = [
      $("#task-title").textContent,
      "通信・予約なし。練習用の汐見港の画面で試す。",
      "選択中　" + buttons[selected].textContent + "　／　比較　" + buttons[1 - selected].textContent,
      original,
      "「" + $(".task-check label").textContent + "」をオンにして確かめる。",
      $(".takeaway").textContent,
    ].join("\n");
    $(".task-check [role=status]").textContent = "";
    refresh();
  }
  buttons.forEach((btn, i) =>
    on(btn, "click", () => {
      // Keep the experiment in place. Report only events for this decision.
      if (i !== selected) events = [];
      selected = i;
      update();
    }),
  );
  on(watch, "change", refresh);
  on($("[data-restart]"), "click", () => {
    api.reset();
    events = [];
    update();
  });
  on($("[data-copy-steps]"), "click", async () => {
    const status = $(".task-check [role=status]");
    const text = steps.value;
    try {
      await navigator.clipboard.writeText(text);
      if (!signal.aborted && steps.value === text) status.textContent = "コピーしました。";
    } catch {
      if (signal.aborted || steps.value !== text) return;
      steps.focus();
      steps.select();
      status.textContent = "全文を選択しました。端末のコピーを使ってください。";
    }
  });
  api.reset();
  update();
  $(".voyage").inert = false;
}
