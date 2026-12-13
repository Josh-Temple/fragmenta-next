import {repeat,svg} from "../art.mjs";
const oscillogram=mode=>svg("0 0 280 84",repeat(25,i=>{
  const d=repeat(84,j=>{
    const x=3.5*j, a=(x-140)/140;
    const y=mode?41+30*Math.sin(4.7*a+i*.21)*Math.cos(3.7*a)+9*Math.cos(17*a-i*.14):42+38*Math.sin(7*a+i*.12)*(1-.89*a*a)*Math.sin(i*.085+.72);
    return (j?" ":"M")+x+" "+y.toFixed(1);
  });
  return `<path d="${d}" stroke="currentColor" fill="none" opacity=".88" stroke-width="1.15"/>`;
}), 'preserveAspectRatio="none"');
const plans=[
  {name:"Solo",use:"個人制作",fee:980,limits:["毎月 30 音まで","1人で利用","WAV・48 kHz"]},
  {name:"Studio",use:"共同制作",fee:2480,limits:["毎月 150 音まで","最大 5 人で共有","WAV・48 / 96 kHz"]},
];
export default {
  fonts:["FInter","FArchi"],
  lead:"radius",
  html:`<div class="plans">
    <div class="spread head">
      <h2 lang="en">Soundbank</h2>
      <div role="radiogroup" aria-label="支払いの周期">
       <label><input name="bill" value="month" type="radio" checked>月払い</label>
       <label><input name="bill" value="year" type="radio">年払い</label>
      </div>
    </div>
    <div class="pair">
      ${plans.map(({name,fee,use,limits},i)=>`<div class="card" data-box data-month="${fee}">
       <div class="plot">${oscillogram(i)}</div>
       <div class="inner">
        <div class="spread"><h3 lang="en">${name}</h3><span class="type">${use}</span></div>
        <p class="sum"><b></b><span></span></p>
        <p class="save"></p>
        <ul>${limits.map(l=>`<li>${l}</li>`).join("")}</ul>
        <button aria-pressed="false" data-index="${i}">${name} を選ぶ</button>
       </div></div>`).join("")}
    </div>
    <p class="terms">税込・自動更新。次回更新日の前日までに解約すると、次の請求はありません。日割り返金はありません。</p>
    <p class="chosen" role="status"></p>
    <p class="demo">選択の見本です。契約・決済は発生しません。</p>
  </div>`,
  css:`
    .plans {--back:#eeeae4;--front:#fffcf5;--type:#18151d;--off:#524f57;background:var(--back);color:var(--type);padding:clamp(14px,4.4cqi,34px)}
    [data-theme=dark] .plans {--back:#16151c;--front:#23222d;--type:#f8f7f3;--off:#dedbe7}
    .head {margin-bottom:calc(1.3*var(--spacing));gap:10px 16px}
    h2 {font:880 clamp(1.7rem,5cqi,2.5rem)/1.15 FArchi,var(--sans);letter-spacing:-.066em}
    [role=radiogroup] {background:var(--front);border:1px solid var(--off);border-radius:var(--radius);padding:3px;display:flex;align-items:center}
    [role=radiogroup] label {display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:4px 11px;border-radius:max(0px,var(--radius) - 3px);font-size:.9rem;font-weight:620}
    [role=radiogroup] label:has(:checked) {background:var(--type);color:var(--front)}
    input {accent-color:var(--front);width:16px;height:16px}
    .pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--spacing);margin-bottom:var(--spacing)}
    .card {background:var(--front);border-radius:var(--radius);display:flex;flex-direction:column;border:1px solid var(--off);overflow:hidden;--tone:#fe694c}
    .card+ .card {--tone:#9aabfe}
    .plot {padding:6px 0;border-bottom:1px solid var(--off);color:#160c1c;background:var(--tone)}
    .plot svg {width:100%;height:clamp(54px,10cqi,88px)}
    .inner {padding:clamp(12px,3.2cqi,27px);display:flex;flex-direction:column;align-items:stretch;flex:1}
    h3 {font:690 clamp(1.42rem,3.85cqi,2rem)/1.25 FArchi,var(--sans);letter-spacing:-.04em}
    .type {font-weight:600;color:var(--off);font-size:.85rem}
    .sum {display:flex;align-items:baseline;flex-wrap:wrap;gap:0 9px;font-size:.88rem;margin-top:12px;font-weight:600}
    .sum b {font:740 clamp(1.94rem,5.4cqi,2.72rem) FInter,var(--sans);letter-spacing:-.048em;font-variant-numeric:tabular-nums}
    .save {font-size:.85rem;color:var(--off);min-height:1.65em}
    ul {padding-left:1.3em;margin:var(--spacing) 0;font-size:.94rem;line-height:1.75}
    button {width:100%;margin-top:auto;color:var(--front);background:var(--type);border-radius:max(0px,var(--radius) - 3px);font-size:.94rem;font-weight:650;min-height:48px}
    button[aria-pressed=true] {background:var(--tone);color:#1a1824}
    .terms,.demo {font-size:.86rem;color:var(--off);line-height:1.7}
    .chosen:not(:empty) {margin:9px 0;font-weight:650}
    [data-bad] :is(.sum span,.save,.type,.terms) {display:none}
    [data-bad] .card button {min-height:26px;background:none;color:inherit;width:fit-content;text-decoration:underline;font-size:.81rem}
    @media(hover:hover){button:hover {text-decoration:underline;text-underline-offset:4px}}
    @container(max-width:565px){
      .pair {grid-template-columns:1fr}
      .plot svg {height:40px}
      .plot {padding:1px 0}
      .inner {padding:12px 14px}
      .sum {margin-top:3px}
      .sum b {font-size:1.75rem}
      .save {min-height:0;font-size:.82rem}
      ul {display:flex;flex-wrap:wrap;gap:0 9px;padding:0;list-style:none;font-size:.84rem;margin:calc(var(--spacing)*.48) 0 var(--spacing)}
      li:not(:first-child)::before {content:"· ";font-weight:800}
      [role=radiogroup] {width:100%}
      [role=radiogroup] label {flex:1}
      .head {margin-bottom:12px}
    }`,
  setup:function pricing(api){
    const { $,all,on,state }=api;
    const annual=$('[value="year"]');
    const cards=all(".card"), buttons=all("button");
    const yen=n=>"¥"+n.toLocaleString("ja-JP");
    const amount=i=>Number(cards[i].dataset.month)*(annual.checked?10:1);
    let selected=-1;
    function sync(){
      const unit=annual.checked?"年":"月";
      cards.forEach((card,i)=>{
        const fee=Number(card.dataset.month);
        const name=card.querySelector("h3").textContent;
        card.querySelector(".sum b").textContent=yen(amount(i));
        card.querySelector(".sum span").textContent="／"+unit+"・税込";
        card.querySelector(".save").textContent=annual.checked?"月払い12回より "+yen(fee*2)+" お得":"12か月分で "+yen(fee*12);
        buttons[i].textContent=name+(selected===i?"　✓ 選択中":" を選ぶ");
        buttons[i].setAttribute("aria-pressed",String(i===selected));
      });
      $(".chosen").textContent=selected<0?"":cards[selected].querySelector("h3").textContent+"　"+unit+"払い　"+yen(amount(selected))+"（税込）";
      state(selected>=0?"selected":annual.checked?"annual":"default");
    }
    all("input").forEach(el=>on(el,"change",sync));
    buttons.forEach((b,i)=>{
      on(b,"click",()=>{selected=selected===i?-1:i;sync()});
      on(b,"focus",()=>state("focus"));
      on(b,"blur",sync);
    });
    return {
      update:sync,
      pick(id){
        if(id==="default"||id==="annual")$(id==="annual"?'[value="year"]':'[value="month"]').checked=true;
        selected=id==="selected"?1:-1;
        sync();
        if(id==="focus")buttons[0].focus();
      },
      measure:()=>({"支払周期":annual.checked?"年払い":"月払い","選択":selected===-1?"なし":cards[selected].querySelector("h3").textContent,"請求額の例":selected===-1?"—":yen(amount(selected)),"含む月額分":annual.checked?"10か月":"1か月"}),
    };
  },
};

