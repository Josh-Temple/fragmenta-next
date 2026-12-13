import {repeat,svg} from "../art.mjs";
const topo=svg("0 0 310 144",repeat(24,i=>`<path d="M${-30+i*10} 196q-3-82 66-86c93-7 58-120 139-87q78 32 77-80" fill="none" stroke="currentColor" stroke-width="1.4" opacity="${i%4?.65:1}"/>`)+`<g transform="translate(194,71) rotate(21)"><circle r="41" fill="#efffee" stroke="#103596" stroke-width="2"/><path d="M0-32 20 22 0 11-20 22Z" fill="#142e90"/><path d="M0-32V11L20 22Z" fill="#97bed9"/></g>`);
const changes=[
  ["2026-12-08","3.1","追加","地図に潮位メモを重ねる","日誌で記録した潮位を、観測時刻と一緒に地図上から読み返せます。地図の表示設定で「潮位」をオンにします。"],
  ["2026-11-25","3.0","破壊的変更","航路ファイルの形式を変更","旧形式の航路を直接開けなくなりました。更新前に2.8で航路をすべて書き出し、3.0の「旧版から移行」で読み込んでください。"],
  ["2026-11-04","2.8","改善","航路の一括書き出しに対応","航路ごとのメモもまとめて書き出せます。次の大きな更新前に、保存先の空き容量を確かめてください。"],
  ["2026-10-28","2.7","修正","縮尺を戻すときのずれを解消","拡大した後に縮尺を戻すと中心が東へ数ピクセルずれる問題を修正しました。設定の変更は不要です。"],
  ["2026-09-02","2.0","破壊的変更","旧版の色設定を廃止","保存した配色は引き継がれません。更新前に色の値を記録し、地図のテーマ設定であらためて指定してください。"],
];
export default {
  fonts:["FMono","FInter","FArchi"],
  lead:"spacing",
  html:`<div class="log">
    <div class="head"><div><b lang="en">Marea</b><h2>海図アプリの更新記録</h2></div>${topo}</div>
    <div class="spread filter"><label><input type="checkbox">破壊的変更のみ</label><span role="status"></span></div>
    <div class="items" data-box>
      <ol>${changes.map(([date,version,type,heading,detail],i)=>`<li data-break="${type==="破壊的変更"}">
        <details>
          <summary>
            <span class="when"><time datetime="${date}">${date}</time><b>v${version}</b></span>
            <span class="change"><em>${type}</em><small>${["最近","先月","先月","少し前","夏の終わり"][i]}</small><strong>${heading}</strong></span>
            <span class="more" aria-hidden="true"></span>
          </summary>
          <p>${detail}</p>
        </details>
      </li>`).join("")}</ol>
    </div>
  </div>`,
  css:`
    .log {--blue:#123ea4;--line:#bbc7db;--sub:#445876;--flag:#deecff;--alert:#8a3310;--orange:#ffe3cf;background:var(--panel);--in:clamp(15px,4cqi,32px)}
    [data-theme=dark] .log {--blue:#a1d8ff;--line:#52657a;--sub:#d2dfee;--flag:#263f6a;--alert:#ffcea0;--orange:#552718}
    .head {display:flex;position:relative;isolation:isolate;overflow:hidden;align-items:center;background:#173eab;color:#fff;padding:clamp(16px,3cqi,31px) var(--in)}
    .head b {font:760 clamp(2.05rem,6cqi,3.2rem)/1 FArchi,var(--sans);letter-spacing:-.05em}
    h2 {font-size:clamp(.96rem,2.9cqi,1.25rem);letter-spacing:.035em;margin-top:8px;font-weight:550}
    .head svg {position:absolute;right:0;top:0;height:100%;width:auto;color:#a0e9f1;z-index:-1}
    .filter {font-size:.9rem;color:var(--sub);padding:6px var(--in);border-bottom:1px solid var(--line);gap:3px}
    .filter label {display:flex;align-items:center;gap:9px;font-weight:620;color:var(--ink);min-height:44px}
    .filter input {accent-color:var(--blue)}
    .items {padding:0 var(--in) var(--spacing)}
    ol {list-style:none;padding-left:18px}
    li {position:relative;padding-left:8px}
    li:before {content:"";position:absolute;left:-11px;top:0;bottom:0;border-left:2px solid var(--line)}
    li:after {content:"";position:absolute;left:-17px;top:calc(var(--spacing) + 6px);width:14px;height:14px;border-radius:50%;background:var(--panel);border:3px solid var(--blue)}
    li[data-break=true]:after {border-color:var(--alert);background:var(--orange);border-radius:2px}
    li+li details {border-top:1px solid var(--line)}
    summary {list-style:none;display:grid;grid-template-columns:23% 1fr 22px;gap:10px;align-items:start;min-height:46px;padding:var(--spacing) 0;font-size:.92rem}
    summary::-webkit-details-marker {display:none}
    .when {display:grid;gap:4px;font:400 .89rem/1.65 var(--mono);color:var(--sub)}
    .when b {color:var(--ink);font-size:.9rem}
    .change {display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}
    .change em {font:660 .84rem/1.55 var(--sans);padding:.13em .68em;border-radius:var(--radius);background:var(--flag);color:var(--blue)}
    .change strong {font-weight:640;line-height:1.6;font-size:1rem}
    [data-break=true] em {color:var(--alert);background:var(--orange)}
    .more:before {display:block;content:"＋";font-size:1.05rem;font-weight:730}
    details[open] .more:before {content:"−";text-align:center}
    details p {padding-bottom:var(--spacing);font-size:.95rem;color:var(--sub);line-height:1.8;margin-left:calc(23% + 10px)}
    .change small {display:none}
    [data-bad] :is(.when,.change em),[data-bad] li:before {display:none}
    [data-bad] li:after {background:var(--sub);border:none;border-radius:50%;width:6px;height:6px;top:calc(var(--spacing) + 10px)}
    [data-bad] summary {grid-template-columns:1fr 22px}
    [data-bad] .change small {display:inline;color:var(--sub);font-size:.87rem}
    [data-bad] details p {margin-left:0}
    @media(hover:hover){summary:hover strong{text-decoration:underline;text-underline-offset:4px}}
    @container(max-width:590px){
      .head svg {right:-40px;max-width:64%;mask-image:linear-gradient(to right,transparent,#000 42%)}
      .filter {font-size:.84rem}
      .when {display:flex;gap:14px;font-size:.83rem}
      .change {gap:6px 10px}
      .change strong {font-size:.955rem}
      summary {grid-template-columns:1fr 24px;gap:6px}
      .change {grid-column:1}
      .more {grid-column:2;grid-row:1 / span 2;align-self:center}
      details p {margin-left:0;font-size:.94rem}
    }
    @container(max-width:347px){.head svg{right:-30px;top:-13%}.head h2{font-size:.9rem}.filter{font-size:.79rem}}
  `,
  setup:function historyList(api){
    const { $,all,on,state }=api;
    const check=$("input"), rows=all("li"), cards=all("details");
    const shown=()=>rows.filter(r=>!r.hidden);
    const opened=()=>cards.filter(d=>d.open&&!d.closest("li").hidden);
    function sync(){
      for(const r of rows)r.hidden=check.checked&&r.dataset.break!=="true";
      $(".filter span").textContent=shown().length+" 件・新しい順";
      state(opened().length?"expanded":check.checked?"filtered":"default");
    }
    on(check,"change",sync);
    for(const card of cards){
      on(card,"toggle",sync);
      on(card.querySelector("summary"),"focus",()=>state("focus"));
      on(card.querySelector("summary"),"blur",sync);
    }
    return {
      update:sync,
      pick(id){
        check.checked=id==="filtered";
        cards.forEach((d,i)=>d.open=id==="expanded"&&i===1);
        sync();
        if(id==="focus")$("summary").focus();
      },
      measure:()=>({"表示":shown().length+" 件","詳細を開いた版":opened().map(c=>c.querySelector("b").textContent).join("、")||"なし","直近の日付":shown()[0].querySelector("time").dateTime}),
    };
  },
};

