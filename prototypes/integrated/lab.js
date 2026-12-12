import {base,lock,art} from "./art.js";
const $ = id => document.getElementById(id);
const fmt = x => +x.toFixed(2);
const theta = .94;
const pos = (x,z) => [300+600/38*(Math.cos(theta)*x-Math.sin(theta)*(z+1.5)),
  200+600/38*((39*Math.cos(theta)*(z+1.5)+39*Math.sin(theta)*x-50*.9)/Math.hypot(39,50))];
export function installLab({read,apply}){
  const link=document.createElement("link");
  link.rel="stylesheet"; link.href="./lab.css"; document.head.append(link);
  $("steps").insertAdjacentHTML("afterend",'<button id="launch">撮影位置を動かす <span>模型と版画 ↗</span></button>');
  document.body.insertAdjacentHTML("beforeend",`
  <dialog id="lab" aria-labelledby="labtitle">
    <div class="labtop"><strong id="labtitle">渡し場　／　撮影実験</strong><button id="quit">閉じる ×</button></div>
    <div id="pair">
      <div id="proof" class="print"></div>
      <div id="model"><canvas hidden aria-hidden="true"></canvas><svg viewBox="0 0 600 400" role="img" aria-label="撮影位置と視野の俯瞰図"></svg>
      <button id="gpu">立体模型を開く</button></div>
    </div>
    <div id="labbody">
      <div id="meter"></div>
      <div class="labrow"><button id="start">原版</button><button id="away">距離だけ倍に</button><button id="solve">人物高を戻す</button></div>
      <label for="rail">撮影距離　<output id="metres"></output></label>
      <input id="rail" type="range" min="3" max="15" step="0.1">
      <label><input id="hold" type="checkbox"> 人物の高さを保つ</label>
      <p id="reason"></p>
      <details id="transfer"><summary>別の場面で試す　／　花瓶と窓</summary>
        花瓶の後ろに窓があります。画角を変えず、花瓶までの距離を倍にすると、写真の中の花瓶の高さは？
        <div class="labrow"><button>半分</button><button>そのまま</button><button>倍</button></div>
        <p role="status" id="answer"></p></details>
      <p id="labmsg" role="status"></p>
      <button class="dark" id="use">この条件を変更版 B に反映</button>
    </div>
  </dialog>`);
  let d,v,paint,job=0,lost=false,drag=false;
  const modal=$("lab"),canvas=modal.querySelector("canvas"),map=modal.querySelector("svg");
  const update=()=>{
    const size=Math.tan(Math.PI/9)/Math.tan(v*Math.PI/360);
    const height=6*size/d, bg=18*size/(d+12);
    $("rail").value=d;
    $("metres").textContent=fmt(d)+" m　／　画角 "+fmt(v)+"°";
    $("meter").textContent="原版比　人物高 "+fmt(height)+" 倍　・　倉庫幅 "+fmt(bg)+" 倍";
    $("reason").textContent=$("hold").checked
      ? "人物の高さをそろえると、"+(d===6?"原版と一致します。":d>6?"離れるほど背景が大きく写ります。":"近づくほど背景が小さく写ります。")
      : "画角を固定すると、人物と倉庫は距離に応じて別々の割合で変わります。";
    cancelAnimationFrame(job);
    job=requestAnimationFrame(()=>{
      if(!modal.open)return;
      const c={...base,d,v};
      const proof=$("proof");
      if(proof.querySelector("[data-plane]")) art(c,"labprint",false,false,0,false,proof);
      else proof.innerHTML=art(c,"labprint",false,false,0,false);
      const half=(d+12)*1.5*Math.tan(v*Math.PI/360), at=pos(0,d);
      map.innerHTML=`<path fill="#f9d59233" stroke="#ffd393" stroke-width="2" d="M${at} L${pos(-half,-12)} ${pos(half,-12)}Z"/>
      <path d="M${pos(0,15)} L${pos(0,-12)} M${pos(-6,-12)} L${pos(6,-12)}" stroke="white" stroke-width="2" stroke-dasharray="6 5"/>
      <g transform="translate(${pos(0,0)})"><circle r="7" fill="white"/><text y="34">人物</text></g>
      <g transform="translate(${at})"><circle r="17" fill="#fc612f" stroke="white" stroke-width="3"/><text y="43">${fmt(d)} m</text></g>
      <text x="456" y="38">対岸</text>`;
      if(paint&&!lost){
        try{paint(600,400,[["map",0,0,600,400]],[d,v,.9,0,0],theta);}
        catch{fallback();}
      }
    });
  };
  function fallback(){
    lost=true;canvas.hidden=true;
    $("labmsg").textContent="立体表示を利用できません。平面図で続けられます。";
    $("gpu").hidden=true;
  }
  $("gpu").onclick=async()=>{
    $("gpu").disabled=true;
    $("gpu").textContent="準備中…";
    try {
      const {stage}=await import("./stage.js");
      paint=stage(canvas,fallback);canvas.hidden=false;$("gpu").hidden=true;update();
    }catch{fallback();}
  };
  function move(x){
    d=Math.max(3,Math.min(15,Math.round(x*10)/10));
    if($("hold").checked)v=lock(d);
    update();
  }
  function slide(e){
    const b=map.getBoundingClientRect(),p=pos(0,0),q=pos(0,1);
    const dx=q[0]-p[0],dy=q[1]-p[1];
    move(((600*(e.clientX-b.left)/b.width-p[0])*dx+(400*(e.clientY-b.top)/b.height-p[1])*dy)/(dx*dx+dy*dy));
  }
  map.onpointerdown=e=>{if(e.isPrimary){drag=true;map.setPointerCapture(e.pointerId);slide(e)}};
  map.onpointermove=e=>{if(drag&&e.isPrimary)slide(e)};
  map.onlostpointercapture=()=>drag=false;
  $("rail").oninput=e=>move(+e.target.value);
  $("hold").onchange=()=>move(d);
  $("start").onclick=()=>{v=40;$("hold").checked=false;move(6)};
  $("away").onclick=()=>{v=40;$("hold").checked=false;move(12)};
  $("solve").onclick=()=>{$("hold").checked=true;move(d)};
  $("launch").onclick=()=>{
    const c=read();
    $("answer").textContent="";$("transfer").open=false;
    const ok=!c.x&&!c.p&&c.h===.9&&c.d>=3&&c.d<=15;
    ({d,v}=ok?c:base);
    $("hold").checked=Math.abs(v-lock(d))<1e-6&&d!==6;
    if(!lost)$("labmsg").textContent=ok?"朱色の点をドラッグして移動。模型と版画は同じ撮影条件を使う別作例です。":"正面・水平、3〜15 mの実験です。原版から開始します。反映するまで編集値は残ります。";
    modal.showModal();modal.scrollTop=0;update();
  };
  $("quit").onclick=()=>modal.close();
  $("use").onclick=()=>{modal.close();apply({...base,d,v})};
  $("transfer").querySelectorAll("button").forEach((el,i)=>el.onclick=()=>{
    $("answer").textContent=(i?"もう一度、距離だけを変えてみましょう。":"そのとおり。")+"距離が倍なら高さは半分。画角を狭めて花瓶を元の高さに戻すと、窓は大きく写ります。";
  });
}
