import {poster} from "../art.mjs";

const terms=["音楽","夜","屋外","入場無料"];
const events=[
  ["波止場ライブ","第2埠頭　19:00","音楽 夜 屋外"],
  ["夜のピアノ","旧税関　20:00","音楽 夜"],
  ["埠頭の音響夜","3号倉庫　18:30","音楽 夜 入場無料"],
  ["朝の市","東広場　08:00","屋外 入場無料"],
  ["野外上映会","港公園　19:30","夜 屋外 入場無料"],
  ["金管の昼","東広場　12:30","音楽 屋外 入場無料"],
];
export default {
  fonts:["FInter","FArchi","FBodoni"],
  lead:"spacing",
  html:`<div class="posters">
    <div class="heading spread"><h2>港のポスター市</h2><b lang="en">Poster Port</b></div>
    <div class="tools" role="group" aria-label="すべてに当てはまるもの">
       ${terms.map((t,i)=>`<button data-term="${t}" aria-pressed="${i<2}"><span aria-hidden="true">✓</span>${t}</button>`).join("")}
    </div>
    <div class="info spread"><span role="status"></span><button class="clear">すべて解除</button></div>
    <div class="list" data-box>
      ${events.map(([name,place,tags],i)=>`<button data-tags="${tags}" aria-expanded="false">
        <span class="print">${poster(i)}</span><strong>${name}</strong><span class="date">${place}</span>
        <span class="tags">${tags.split(" ").join("・")}</span>
      </button>`).join("")}
    </div>
    <div class="none" hidden>
       <h3>条件が重なる催しはありません</h3>
       <p>最後に足した条件を外すと、候補を増やせます。</p>
       <button class="back">一つ戻す</button>
    </div>
    <p class="instruction">条件はすべて一致。ポスターを押すと拡大します。</p>
  </div>`,
  css:`
    .posters {--paper:#f0e7d8;--color:#201e1b;--less:#594f48;--accent:#9d3a1e;--pad:clamp(12px,4.2cqi,42px);background:var(--paper);color:var(--color);padding:var(--pad)}
    [data-theme=dark] .posters {--paper:#262421;--color:#f6ecdd;--less:#cbc7bd;--accent:#ffae8d}
    .heading {padding-bottom:14px;border-bottom:3px solid}
    h2 {font:750 clamp(1.25rem,4.1cqi,2rem)/1.3 var(--sans);letter-spacing:.015em}
    .heading b {font:820 clamp(1.18rem,4.2cqi,2.35rem)/1 FArchi,var(--sans);letter-spacing:-.055em;transform:rotate(-4deg);color:var(--accent)}
    .tools {display:flex;gap:8px;flex-wrap:wrap;margin:var(--spacing) 0 4px}
    .tools button {padding:5px 16px;border:1px solid var(--less);border-radius:var(--radius);font-weight:630;font-size:.94rem;display:flex;align-items:center;gap:6px;justify-content:center}
    .tools button span {visibility:hidden}
    .tools [aria-pressed=true] {background:var(--color);color:var(--paper)}
    .tools [aria-pressed=true] span {visibility:visible}
    .info {margin-bottom:8px;font-weight:630;font-size:.92rem}
    .clear,.back {text-decoration:underline;text-underline-offset:5px;color:var(--accent);font-weight:680}
    .clear:disabled {text-decoration:none;color:var(--less);font-weight:440}
    .list {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--spacing);align-items:start}
    .list button {display:grid;text-align:left;align-content:start;gap:4px}
    .print {display:block;box-shadow:0 3px 5px #271a0930;position:relative}
    .print svg {width:100%;font-family:var(--sans)}
    strong {line-height:1.5;font-size:1rem;margin-top:7px}
    .date,.tags {font-size:.88rem;color:var(--less);font-weight:500}
    .tags {display:none}
    .list:has([aria-expanded=true]) {grid-template-columns:1fr;justify-items:center}
    .list button[aria-expanded=true] {width:min(100%,345px)}
    button[aria-expanded=true] .tags {display:block}
    button[aria-expanded=true]:after {content:"縮小する";font-weight:630;text-decoration:underline;text-underline-offset:4px}
    .none {padding:48px 8px;text-align:center}
    .none p {font-size:.93rem;margin-top:.6em}
    .instruction {font-size:.85rem;margin-top:var(--spacing);color:var(--less)}
    [data-bad] .tools button {color:var(--color)}
    [data-bad] .tools [aria-pressed=true] {background:#7a615e1c}
    [data-bad] .tools span,[data-bad] .info,[data-bad] .none {visibility:hidden}
    @media(hover:hover){button:hover {text-decoration:underline;text-underline-offset:4px}.list button:hover .print {outline:2px solid var(--color);outline-offset:3px}}
    @container(max-width:520px) {
      .list {grid-template-columns:repeat(2,minmax(0,1fr))}
      .tools {display:grid;grid-template-columns:repeat(2,1fr)}
      .heading b {font-size:1.08rem}
      strong {font-size:.92rem}.date {font-size:.8rem}
      .posters .info {font-size:.86rem}
    }
    @container(max-width:343px){.heading b {font-size:.9rem}.tools button{font-size:.86rem;padding-inline:7px}}
  `,
  setup:function filters(api){
    const { $,all,on,state }=api;
    const buttons=all("[data-term]"), cards=all("[data-tags]"), cancel=$(".clear");
    const selected=new Set(buttons.slice(0,2));
    let found=[], zoom=null;
    function mark(){
      state(buttons.includes(api.root.activeElement)&&api.root.activeElement.matches(":focus-visible")?"focus":!found.length?"empty":selected.size>1?"multi":selected.size?"1条件":"all");
    }
    function sync(){
      for(const b of buttons)b.setAttribute("aria-pressed",String(selected.has(b)));
      found=cards.filter(c=>[...selected].every(b=>c.dataset.tags.split(" ").includes(b.dataset.term)));
      for(const c of cards){
        c.hidden=!found.includes(c)||!!zoom&&c!==zoom;
        c.setAttribute("aria-expanded",String(c===zoom));
      }
      $(".info span").textContent=found.length+" / "+cards.length+" 件　"+(selected.size?selected.size+" 条件":"全件")+(found.length?"":"・条件を外せます");
      cancel.disabled=!selected.size;
      $(".none").hidden=!!found.length;
      $(".instruction").textContent=zoom?"もう一度押すか Escape で戻ります。":"条件はすべて一致。ポスターを押すと拡大します。";
      $(".back").textContent=selected.size?"「"+[...selected].at(-1).dataset.term+"」を外す":"一つ戻す";
      mark();
    }
    for(const b of buttons){
      on(b,"click",()=>{
        if(selected.has(b))selected.delete(b);else selected.add(b);
        zoom=null;sync();
      });
      on(b,"focus",mark);on(b,"blur",mark);
    }
    for(const card of cards){
      on(card,"click",()=>{
        zoom=zoom?null:card;
        sync();card.scrollIntoView({block:"nearest"});
      });
      on(card,"keydown",e=>{
        if(e.key==="Escape"&&zoom){zoom=null;sync();card.scrollIntoView({block:"nearest"})}
      });
    }
    on(cancel,"click",()=>{
      selected.clear();zoom=null;sync();buttons[0].focus({preventScroll:true});
    });
    on(".back","click",()=>{
      const last=[...selected].at(-1);selected.delete(last);sync();last.focus();
    });
    sync();
    return {
      pick(id){
        zoom=null;selected.clear();
        if(id==="empty")buttons.forEach(b=>selected.add(b));
        if(id==="multi")buttons.slice(0,2).forEach(b=>selected.add(b));
        sync();
        if(id==="focus"){buttons[0].focus();state("focus")}
      },
      measure:()=>({"有効な条件":selected.size+" 個","該当数":found.length+" 件","拡大":zoom?zoom.querySelector("strong").textContent:"なし"}),
    };
  },
};

