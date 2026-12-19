// Applications share the timetable of the working comparison table. They
// are exercises inside existing entries, never separate catalogue records.
import { departures } from "../works/responsive-data-table.mjs";
function list() {
  return `<ul class="trial-sailings">${departures
    .map(
      ([id, time, dest, gate, , , seats]) =>
        `<li data-period="${+time.slice(0, 2) < 12 ? "am" : "pm"}" data-dest="${dest}" data-night="${+time.slice(0, 2) >= 18}" data-pier="${gate === "A"}" data-space="${!!seats}">
      <span>F-${id}　<b>${time}</b>　${dest}</span><span>${gate}乗り場　${seats ? seats + "席" : "満席"}</span>
    </li>`,
    )
    .join("")}</ul>`;
}
const tasks = {
  "inline-validation": {
    name: "入力を保って直す",
    title: "送信に失敗したら、どこへ戻す？",
    try: "見本のまま申し込み、誤りを上から直して再送します。名前は残っていますか。",
    choices: ["最初の誤りへ", "移動しない"],
    inspect: "フォーカスの順",
    lesson: "誤りが複数あるときは入力を残し、直し始める欄にフォーカスを移す。",
    steps:
      "名前は「なぎ」、メールは sora.example.com、人数は0。送信後、各欄に修正方法を表示し、最初の誤りへ移動するかだけを切り替える。sora@example.com、2人に直して再送。名前を含む他の入力は保持する。",
    body: `<form novalidate autocomplete="off">
      <label>ニックネーム<input id="trial-name" value="なぎ" data-label="名前" required aria-describedby="tip-name"></label>
      <p class="correction" id="tip-name"></p>
      <label>メールアドレス<input type="email" id="trial-email" inputmode="email" value="sora.example.com" data-label="メール" required aria-describedby="tip-email"></label>
      <p class="correction" id="tip-email"></p>
      <label>人数（1〜6人）<input type="text" id="trial-count" inputmode="numeric" value="0" data-label="人数" required aria-describedby="tip-count"></label>
      <p class="correction" id="tip-count"></p>
      <button class="voyage-action" data-label="送信" type="submit">申し込む</button>
      <p role="status" class="outcome"></p>
    </form>`,
  },
  "empty-state": {
    name: "条件を一つ外す",
    title: "0件から、条件を一つだけ外せる？",
    try: "「灯島」のまま、A乗り場の指定だけを外して夜の便を探します。",
    choices: ["一つずつ解除", "まとめて解除"],
    inspect: "タップ範囲",
    lesson: "検索語と有効な絞り込みを残せば、条件を入れ直さずに済む。",
    steps:
      "検索語は灯島。18時以降、A乗り場、空席ありの3条件で0件。解除の単位だけを切り替える。A乗り場を外すとF-07だけ、3条件を外すとF-01とF-07の2便。検索語は残す。",
    sign: "出航案内　／　便を探す",
    body: `<label>行き先<input type="search" value="灯島" autocomplete="off"></label>
      <div class="criteria" role="group" aria-label="絞り込み">
        <button data-condition="night" aria-pressed="true">18時以降</button>
        <button data-condition="pier" aria-pressed="true">A乗り場</button>
        <button data-condition="space" aria-pressed="true">空席あり</button>
      </div>
      <div class="all-criteria" hidden><p></p><button type="button">条件をすべて外す</button></div>
      <p class="outcome" role="status"></p>${list()}`,
  },
  "responsive-data-table": {
    name: "便名を追う",
    title: "右端まで送ると、何便の空席？",
    try: "表を横に動かし、F-07の空席を読みます。右端のまま固定を外してみましょう。",
    choices: ["便名を固定", "固定しない"],
    inspect: "便名列の境界",
    lesson: "行を識別する短い便名だけを固定し、横に送った先でも同じ行を追えるようにする。",
    steps:
      "狭い画面に7便の表。列は便名、出航、行き先、乗り場、運賃、所要、空席。横位置を保ったまま先頭列の固定だけを切り替える。空席はF-06が満席、F-07が8席。",
    sign: "出航案内　／　全7便",
    body: `<div class="wide" tabindex="0" role="region" aria-label="出航比較表。左右キーで横に移動">
        <table aria-label="便ごとの空席">
          <thead><tr>${["便名", "出航", "行き先", "乗り場", "運賃", "所要", "空席"].map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
          <tbody>${departures.map(([id, time, dest, gate, fare, duration, seats]) => `<tr><th scope="row">F-${id}</th><td>${time}</td><td>${dest}</td><td>${gate}</td><td>${fare.toLocaleString("ja-JP")}円</td><td>${duration}分</td><td>${seats ? seats + "席" : "満席"}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      <button type="button" class="voyage-action" data-scroll-end>空席まで送る →</button>`,
  },
  "modal-dialog-drawer": {
    name: "座席変更をやめる",
    title: "座席変更をやめたら、どこへ戻る？",
    try: "別の座席を選び、「変更をやめる」か Esc で閉じます。枠が戻る場所を見ましょう。",
    choices: ["呼出元に戻す", "座席表示に戻す"],
    inspect: "フォーカスの戻り先",
    lesson: "閉じたら、開くのに使ったボタンへ戻す。次の Tab で作業を先へ進められる。",
    steps:
      "座席は2A。ダイアログまたはドロワーを開き、2Bを選択。変更をやめるボタンとEscでそれぞれ閉じ、2Aが保たれたか確認。閉じた後のフォーカスの行き先だけを変える。",
    body: `<p tabindex="-1" class="seat-read">現在の座席　<strong>2A</strong></p>
      <button class="voyage-action" data-open="dialog" aria-haspopup="dialog">ダイアログで変更</button>
      <button class="voyage-action" data-open="drawer" aria-haspopup="dialog">ドロワーで変更</button>
      <p role="status" class="outcome"></p>
      <dialog aria-labelledby="seat-title">
        <h3 id="seat-title">座席の変更</h3>
        <fieldset><legend>希望する座席を選択</legend>
          ${["2A", "2B", "2C"].map((s, i) => `<label><input type="radio" name="trial-seat" value="${s}">${s}　${["窓側", "中央", "通路側"][i]}</label>`).join("")}
        </fieldset>
        <button type="button" data-cancel>変更をやめる</button>
        <button type="button" data-accept>この席にする</button>
      </dialog>`,
  },
  "toast-notifications": {
    name: "取消を元に戻す",
    title: "通知が消えたあと、元に戻せる？",
    try: "申込を取り消し、通知を閉じるか5秒待ちます。そこから元の状態に戻します。",
    choices: ["履歴から戻す", "通知を再表示"],
    inspect: "状態の移り変わり",
    lesson: "大事な操作を戻す手段は、数秒で消える通知の外にも残す。",
    steps:
      "F-07の申込を取り消す。5秒の通知内で元に戻せるほか、消えた後は取消履歴から直接復元、または通知をもう一度出して復元する。通知内にフォーカス中は消さない。",
    body: `<p class="booking">申込状況　<strong role="status">受付済み</strong></p>
      <button class="voyage-action" data-revoke>申込を取り消す</button>
      <div class="restore" hidden>
        <b>取消履歴　F-07</b><button data-restore>元に戻す</button>
      </div>
      <p role="status" class="outcome"></p>
      <div class="alert-strip" hidden>
        <p>取り消しました</p><button data-undo-notice>元に戻す</button><button data-hide>閉じる</button>
      </div>`,
  },
  "smart-skeleton": {
    name: "読込をやり直す",
    title: "待つ間も行の高さを保つ？",
    try: "時間帯を選んで「失敗を試す」を押し、再試行します。読み込み中の下端の位置を比べましょう。",
    choices: ["仮の行を置く", "文字だけ"],
    inspect: "読み込みの推移",
    lesson: "結果に近い高さを先に取り、失敗しても選んだ条件を残して再試行できるようにする。",
    steps:
      "時間帯を午前か午後に指定。1.5秒の遅延を入れ、失敗後に同じ時間帯で再試行。読込中は結果と同じ行数の仮表示と文字だけを比較する。再試行は成功し、午前4便、午後3便を表示する。",
    sign: "出航案内　／　時間帯",
    body: `<label>出航時刻<select data-period><option value="am">午前</option><option value="pm" selected>午後</option></select></label>
      <div class="trial-buttons"><button data-slow>遅延を試す</button><button data-fail>失敗を試す</button></div>
      <p class="outcome" role="status"></p>
      <div data-results>${list()}</div>
      <button class="voyage-action" data-retry hidden>同じ条件で再試行</button>
      <p class="footmark">汐見港発　／　時刻は出航時刻です</p>`,
  },
};
export const practiceIds = Object.keys(tasks);
export function practiceList() {
  return `<section id="practice-list" aria-labelledby="list-title">
    <h2 id="list-title">実務で試す　${practiceIds.length}つの課題</h2>
    <div>${practiceIds.map((id, i) => `<a href="/entry/${id}/#practice"><span>0${i + 1}</span> ${tasks[id].name} ↗</a>`).join("")}</div>
  </section>`;
}
export function practice(id) {
  const task = tasks[id];
  if (!task) return "";
  const number = practiceIds.indexOf(id) + 1;
  const [code, time, dest] = departures.at(-1);
  return `<section class="ui-practice" id="practice" tabindex="-1" aria-labelledby="task-title">
    <div class="task-lead">
      <div class="task-line"><span class="ui-eyebrow">課題　0${number}</span><button type="button" data-restart>最初から ↺</button></div>
      <h2 id="task-title">${task.title}</h2>
      <p class="ui-error" role="alert"></p>
      <p>${task.try}</p>
      <div class="task-switch" role="group" aria-label="設計を切り替える">
        ${task.choices.map((label, i) => `<button type="button" data-choice="${i}" aria-pressed="${i === 0}">${label}</button>`).join("")}
      </div>
    </div>
    <div class="voyage" inert>
      <div class="voyage-sign">
        <div><small>汐見港　／　練習用</small>
          <strong>${task.sign || `F-${code}　${time}　${dest}行き`}</strong>
        </div>
        <svg viewBox="0 0 112 68" aria-hidden="true">
          <circle fill="#ff7853" cx="74" cy="37" r="29"/>
          <path fill="#fff7dd" d="M14 37h70l13 -3 -11 13H22zM28 33v-8h39l9 8M39 22v-7h9v7M51 22h7v-7h-7z"/>
          <path fill="none" stroke="#9bd6dc" stroke-width="2" d="M1 51h111M10 55h37m9 0h33m-68 5h13m45 1h24"/>
        </svg>
      </div>
      <div class="trial">${task.body}</div>
    </div>
    <div class="task-check">
      <label><input type="checkbox" data-watch>${task.inspect}を見る</label>
      <p class="measure" hidden></p>
      <p class="takeaway">${task.lesson}</p>
      <details><summary>応用例の再現条件をコピー</summary>
        <p>コードとAI指示文の出力対象は上の基本見本です。応用例はこの条件で再現できます。入力した内容は含みません。</p>
        <textarea readonly rows="6" aria-label="課題の再現条件" data-steps>${task.steps}</textarea>
        <button type="button" data-copy-steps>条件をコピー</button> <span role="status"></span>
      </details>
      <a href="/ui/#practice-list">課題の一覧へ ↗</a>
    </div>
  </section>`;
}
