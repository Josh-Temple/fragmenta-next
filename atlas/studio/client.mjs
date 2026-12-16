const sceneLessons={
 portrait:["視線の先に空を残し、静かな間を作ります。","海に対して肖像を小さくし、隔たりを見せます。","低い水平線に顎の輪郭が浮かびます。","水平線の傾きと襟の角度を見比べてください。","斜線が視線を画面の外へ運びます。","鼻筋の輪郭と空の明度差に注目してください。"],
 camera:["片側に余白を残し、背面の静かな面を見せます。","卓上を広く取ると、小さな機体が孤立して見えます。","低い視点で底辺を強調。重量感を伝える商品写真に。","水平を崩すと不安定に。形の記録には水平が向きます。","鏡筒の突出と背景の斜線が視線を横に運びます。","明暗差で外形が際立つ一方、革の細部は読みづらくなります。"],
 cape:["空を広く残し、岬の静けさを強めます。背面は指示文のみ。","海と空に対して塔を小さくすると、距離が孤独を伝えます。","見上げる空を広げて塔の高さを強調します。","水平線を傾けると足場が揺らぐ印象に。穏やかな海には逆効果です。","斜線に波頭を重ね、海から岬へ視線を走らせます。側面は指示文のみ。","空との明度差で塔の輪郭を読ませます。"]
};
import { STUDIO_OPTIONS,STUDIO_PRIVATE,STUDIO_DEFAULT,STUDIO_RANGE,clean,studioIsPerson } from "./schema.mjs";
import { composeStudio,coverage,studioScopes } from "./prompt.mjs";
import { paintStudio,studioAspect,studioInks,focal,mixInk } from "./render.mjs";

function studioNode(tag,text) {
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 return n;
}
function pressSave(blob,filename) {
 const link=document.createElement("a"),url=URL.createObjectURL(blob);
 link.href=url;link.download=filename;
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2500);
}
export function mount(root,{url,recipes}) {
 const $=id=>root.querySelector("#"+id), plans=window.FragmentaPlans;
 const ctx=$("pressCanvas"),art=$("sketch"), a=$("pressA");
 const controls=[...root.querySelectorAll("[data-press-field]")];
 const press=root.querySelector(".press-stage"), job=new AbortController(), signal=job.signal;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const note="";
 const feedback=text=>{$("pressFeedback").textContent=text||note};
 const pasteFrom=()=>{
  const init={};
  for(const k of ["c","a","p","finish","mode","scene"])if(url.searchParams.has(k))init[k]=url.searchParams.get(k);
  try{return Object.keys(init).length?clean({public:init}):null}catch{return null}
 };
 const current=(plans?plans.start(url,STUDIO_DEFAULT):pasteFrom())??{public:STUDIO_DEFAULT};
 let state=clean(current),fixed=null,frame=0,play=0,playing=false,drag=null,changed=null;
 // Search suggestions carry the four axes in a legacy deep link.
 const impressionFor=name=>Object.keys(STUDIO_OPTIONS.impression).find(key=>STUDIO_OPTIONS.impression[key]===name);
 const linked=["c","a","p","finish"].map(k=>url.searchParams.get(k));
 if(!url.hash&&!url.searchParams.has("transfer")&&linked.every(Boolean)&&linked.join(" ")===[state.public.c,state.public.a,state.public.p,state.public.finish].join(" ")){
  const idea=recipes.directions.find(row=>row[2]===linked.join(" "));
  if(idea)state.public.impression=impressionFor(idea[0]);
 }
 let alive=true,lastPaint="",failed=false,resizeJob=0;
 const undo=[],redo=[];
 const snapshot=()=>({public:{...state.public},personal:{...state.personal}});
 const flattened=()=>({...state.public,...state.personal});
 let initial=snapshot(),pinned=null;
 const previous=plans?.beforeTransfer();
 if(previous&&!sameConditions(previous,state))undo.push(clean(previous));
 function sameConditions(x,y){
  return ["public","personal"].every(group=>{
   const left=x[group]||{},right=y[group]||{};
   return new Set([...Object.keys(left),...Object.keys(right)]).size===Object.keys(left).length
    &&Object.keys(left).every(key=>left[key]===right[key]);
  });
 }
 function setControls(){
  const media={stillEn:"image",videoEn:"video",story:"video"}[state.public.mode];
  if(media)state.public.view=media;
  const vals=flattened();
  for(const field of controls)field.value=vals[field.id]??({scene:hasImage(vals)?"harbor":"",space:42,mode:"ja",view:"image"})[field.id]??"";
  $("pressUndo").disabled=!undo.length;
  $("pressRedo").disabled=!redo.length;
 }
 function signalSave(){
  // At full baseline the edited side would otherwise be invisible.
  if(fixed && $("pressWipe").value==="100"){
   $("pressWipe").value="50";
   $("pressWipe").oninput();
  }
  if(plans)plans.change(snapshot());
  else if(url.searchParams.size)try{
   history.replaceState(history.state,"",window.bundle?"#/make/":"/make/");
  }catch{}
 }
 function stop(){
  if(play)cancelAnimationFrame(play);
  play=0;playing=false;
  $("pressPlay").textContent="▶ 再生";$("pressPlay").setAttribute("aria-pressed","false");
 }
 function resetClock(){
  stop();frame=0;clock();
 }
 function capture(){
  const before=snapshot();
  redo.length=0;$("pressRedo").disabled=true;
  if(undo.length&&sameConditions(undo.at(-1),before))return;
  undo.push(before);if(undo.length>20)undo.shift();
  $("pressUndo").disabled=false;
 }
 function change(fields,personal={},reset=true) {
  capture();
  state=clean({public:{...state.public,...fields},personal:{...state.personal,...personal}});
  if(reset)resetClock();
  setControls();refresh();signalSave();
 }
 function restore(value){
  const next=clean(value);
  state=next;initial=snapshot();undo.length=redo.length=0;fixed=pinned=null;lastPaint="";drag=null;changed=null;resetClock();
  setControls();refresh();feedback("制作条件を復元しました。"+note);
 }
 function paint(canvas,s,wide,{fast=false,t=0}={}){
  const ratio=studioAspect(s),width=Math.max(1,Math.round(wide*Math.min(1,ratio))),height=Math.round(width/ratio);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  paintStudio(canvas,s,{fast,t});
 }
 function clock(){
  const n=state.public.duration||5,val=(n*frame).toFixed(1);
  $("pressTime").value=String(Math.round(frame*100));$("pressClock").textContent=val+" 秒";
  $("pressTime").setAttribute("aria-valuetext",val+" 秒 / "+n+" 秒");
 }
 function draw(fast=false){
  if(!alive || document.hidden || !root.isConnected)return;
  const s=state.public,ratio=studioAspect(s);
  art.style.setProperty("--press-ratio",ratio);
  const width=Math.max(280,Math.ceil(art.getBoundingClientRect().width));
  const pixels=Math.min(fast?824:1600,Math.round(width*(fast?1:Math.min(devicePixelRatio||1,1.75)))/Math.min(1,ratio));
  const stamp=JSON.stringify([s,frame,pixels,fast]);
  const same=lastPaint===stamp;
  try{
   if(!same){
    if(hasImage(s))paint(ctx,s,pixels,{fast,t:frame});
    else {
     ctx.width=720;ctx.height=480;
     const pen=ctx.getContext("2d");
     pen.fillStyle="#e2e3d9";pen.fillRect(0,0,720,480);
     pen.fillStyle="#142823";pen.font="28px serif";pen.textAlign="center";pen.fillText("印象か構図を選んでください",360,251);
    }
    lastPaint=stamp;
   }
   if(fixed&&!same&&!fast){
    paint(a,fixed.public,pixels,{t:fixed.frame});
    a.setAttribute("aria-label",comparisonLabel()+" "+describe(fixed.public));
   }
   failed=false;
  }catch{
   failed=true;
   feedback("この環境で絵を描けません。条件を選び、下の指示文で続けられます。");
  }
  $("pressPNG").disabled=failed||!hasImage(s);
  $("pressFull").disabled=failed||!hasImage(s);
  $("pressFreeze").disabled=failed||!hasImage(s);
  $("pressPlay").disabled=failed||!hasImage(s);
  art.style.setProperty("--press-wipe",$("pressWipe").value+"%");
 }
 function hasImage(s){return ["scene","c","a","p","finish","palette","art","light","chroma","haze","occupancy","lens","guide","aspect"].some(k=>s[k])||s.space!==undefined}
 function describe(s){
  if(!hasImage(s))return "条件は未選択です。";
  const parts=[STUDIO_OPTIONS.scene[s.scene||"harbor"]];
  for(const k of ["c","a","p","finish"]){
   const id=s[k];
   if(id)parts.push(recipes.names[id][0]+"（"+studioScopes[coverage(id,s)[0]]+"）");
  }
  return parts.join("、");
 }
 function conditions(s){
  const trace=$("pressTrace");trace.replaceChildren();
  const axes=["c","a","p","finish"], selection=axes.map(k=>s[k]||"");
  const idea=recipes.directions.find(row=>row[2]===selection.join(" "));
  $("pressReason").textContent=idea?(studioIsPerson(s)?idea[3]:sceneLessons[s.scene][recipes.directions.indexOf(idea)])+" 固定して構図だけ調整してみましょう。":"印象を選ぶと構図・視点・様式が変わります。旅人は姿勢も変わります。";
  if(s.impression&&STUDIO_OPTIONS.impression[s.impression]!==idea?.[0])$("pressReason").textContent="印象は「"+STUDIO_OPTIONS.impression[s.impression]+"」。構図・視点などは個別の設定を使います。";
  for(const button of root.querySelectorAll("[data-direction]"))button.setAttribute("aria-pressed",String(recipes.directions[+button.dataset.direction]===idea));
  let explain="";
  for(const k of axes){
   const id=s[k], link=root.querySelector('[data-lookup="'+k+'"]');
   link.href=id?"/entry/"+id+"/":({c:"/composition/",a:"/angles/",p:"/poses/",finish:"/styles/"})[k];
   if(!id)continue;
   const [type,why]=coverage(id,s);
   const a=studioNode("a",recipes.names[id][0]+"・"+studioScopes[type]);a.href=link.getAttribute("href");a.title=why;
   trace.append(a);
   if(!explain||changed===k)explain=why;
  }
  $("pressExplanation").textContent=explain;
  const text=describe(s);
  ctx.setAttribute("aria-label",text);
  $("pressLarge").setAttribute("aria-label",text+"　拡大");
  $("pressStart").textContent="開始："+(s.c?recipes.names[s.c][0]:"現在の構図")+"。終了までの変化を指定します。";
  const label=(studioIsPerson(s)?"旅人の背丈":"主役の大きさ")+"を基準に背景を調整。";
  $("pressLens").textContent=(s.lens?"指定 ":"作例 ")+focal(s)+" mm 相当。"+label+"画角・高さは模式的な近似です。";
  $("pressGrid").setAttribute("aria-pressed",String(!!s.guide));
  $("pressGrid").title=s.guide?"補助線を消す":"三分割の補助線を表示";
  $("pressFreeze").setAttribute("aria-pressed",String(!!fixed&&fixed===pinned));
  $("pressInitial").setAttribute("aria-pressed",String(!!fixed&&fixed!==pinned));
  const noBones=s.guide==="bones"&&(!studioIsPerson(s)||["A-011","A-018"].includes(s.a));
  $("guideNote").textContent=noBones?"この題材・視点では骨格を表示できません。旅人の全身なら、関節の位置を確かめられます。":s.guide==="horizon"&&s.a==="A-011"?"真上の視点では水平線は画面の外です。":"";
  $("pressCompareNote").textContent=fixed&&studioAspect(s)!==studioAspect(fixed.public)?"比率が違うため、左の案を枠内に収めています。":"";
  $("pressSample").hidden=!!s.end||!!s.movement||!hasImage(s);
  $("pressMotionHint").textContent=s.end&&coverage(s.end,s)[0]==="X"?"選んだ終了構図はこの題材の対象外です。開始時の構図を保ちます。":
    s.end&&coverage(s.end,s)[0]==="T"?"この終了構図は指示文のみ。絵では開始時の構図を保ちます。":
    (!s.end||s.end===s.c)&&(!s.movement||s.movement==="still")?"カメラは固定です。移動を選ぶか、終了時の構図を変えてみてください。":"";
  $("pressFreeze").querySelector("span").textContent=pinned?(fixed===pinned?"比較終了":"固定比較"):"今を固定";
  $("pressInitial").querySelector("span").textContent=fixed&&fixed!==pinned?"比較終了":"初期比較";
  if(fixed){
   root.querySelector(".press-labels b").textContent=fixed===pinned?"固定":"初期";
   $("pressReturn").textContent=fixed===pinned?"固定に戻す":"初期に戻す";
  }
  for(const n of root.querySelectorAll("#pressComparison,.press-compare,.press-labels"))n.hidden=!fixed;
  $("spaceVal").textContent=String(s.space??42);
  const swatches=studioInks(s),chips=$("pressChips");
  chips.replaceChildren();
  for(const hex of [swatches[0],swatches[2],swatches[4],swatches[6]]){
   const b=studioNode("i");b.style.backgroundColor=hex;chips.append(b);
  }
  chips.setAttribute("aria-label","配色　"+swatches.join("、"));
  if($("pressMatrix").parentElement.open)matrix();
 }
 function matrix(){
  const holder=$("pressMatrix");holder.replaceChildren();
  for(const k of ["c","a","p","finish"]){
   const details=studioNode("details"), heading=studioNode("summary",({c:"構図",a:"視点",p:"姿勢",finish:"様式"})[k]+" "+STUDIO_OPTIONS[k].length);
   details.append(heading);
   for(const id of STUDIO_OPTIONS[k]){
    const [type,note]=coverage(id,state.public), row=studioNode("p");
    const a=studioNode("a",id+" "+recipes.names[id][0]+" ↗");a.href="/entry/"+id+"/";
    row.append(a,studioNode("strong",studioScopes[type]),studioNode("span",note));details.append(row);
   }holder.append(details);
  }
 }
 $("pressMatrix").parentElement.addEventListener("toggle",e=>{if(e.target.open)matrix()},{signal});
 function writePrompt(){
  const out=composeStudio(recipes,flattened(),fixed);
  $("prompt").value=out.text;
  $("advice").textContent=out.advice;$("advice").classList.toggle("warn",!!out.warnings.length);
  $("pressAvoid").textContent=out.avoid;$("pressOmit").textContent=out.omitted.join("\n");
  $("pressResolve").replaceChildren();
  if(out.warnings.length){
   const fixes=new Set();
   for(const {key,value,patch} of out.warnings){
    const instruction=patch||{[key]:value},code=JSON.stringify(instruction);
    if(fixes.has(code))continue;
    fixes.add(code);
    const name=recipes.names[value]?.[0]||STUDIO_OPTIONS[key]?.[value]||(key==="lens"?value+" mm":"指定を外す");
    const fixName=patch?Object.entries(patch).map(([k,v])=>recipes.names[v]?.[0]||STUDIO_OPTIONS[k]?.[v]||(k==="lens"?v+" mm":String(v))).join("・"):name;
    const bt=studioNode("button",fixName+"を試す");
    bt.onclick=()=>{change(instruction);$("mode").focus({preventScroll:true})};
    $("pressResolve").append(bt);
   }
   $("pressResolve").append(studioNode("p","注意点だけ確認して、このまま出力もできます。"));
  }
  for(const id of ["pressCopy","selectText","pressText"])$(id).disabled=!out.text;
  $("pressCopyStatus").textContent="";
 }
 let refreshSamples;
 function refresh(fast=false){refreshSamples?.();conditions(state.public);draw(fast);writePrompt()}
 function update(e){
  const el=e.currentTarget,k=el.id,privateKey=Object.hasOwn(STUDIO_PRIVATE,k),numeric=Object.hasOwn(STUDIO_RANGE,k);
  if(e.isComposing)return;
  if(numeric&&!el.validity.valid){el.setAttribute("aria-invalid","true");feedback("入力範囲は "+el.min+" 〜 "+el.max+" の整数です。直前の設定を保ちます。");return}
  el.removeAttribute("aria-invalid");
  if(drag!==el){capture();drag=el}
  changed=k;
  if(k==="palette"&&el.value==="custom"&&!state.public.customInk){importColors();return}
  const val=numeric&&el.value!==""?Number(el.value):el.value;
  const next=snapshot(),area=privateKey?next.personal:next.public;
  if(val==="")delete area[k];else area[k]=val;
  if(k==="palette"&&val!=="custom")for(const id of ["customInk","customPaper","customAccent"])delete area[id];
  if(k==="view"&&val==="video"&&["ja","stillEn"].includes(next.public.mode??"ja")){next.public.mode="videoEn";$("mode").value="videoEn"}
  if(k==="view"&&val==="image"&&["videoEn","story"].includes(next.public.mode)){next.public.mode="stillEn";$("mode").value="stillEn"}
  if(k==="mode"&&["videoEn","story","stillEn"].includes(val)){next.public.view=val==="stillEn"?"image":"video";$("view").value=next.public.view}
  try{state=clean(next)}catch{feedback("設定を読み取れません。直前の条件を保ちます。");return}
  if(privateKey){writePrompt();signalSave();return}
  if(!state.public.scene)$("scene").value=hasImage(state.public)?"harbor":"";
  if(k!=="guide"&&(k!=="mode"||state.public.view!=="video"))resetClock();
  feedback();refresh(el.type==="range");signalSave();
 }
 for(const el of controls){
  el.addEventListener("input",update,{signal});el.addEventListener("compositionend",update,{signal});
  el.addEventListener("change",()=>{drag=null;if(el.type==="range")draw()},{signal});
  el.addEventListener("blur",()=>{drag=null},{signal});
 }
 for(const button of root.querySelectorAll("[data-direction]"))button.onclick=()=>{
  const [c,a,p,finish]=recipes.directions[Number(button.dataset.direction)][2].split(" ");
  const impression=impressionFor(recipes.directions[Number(button.dataset.direction)][0]);
  changed="c";change({c,a,p,finish,impression,...(!state.public.scene?{scene:"harbor"}:{})});feedback();
 };
 function importColors(){
  try{
   const c=window.FragmentaTools.getSettings().color;
   const dark=typeof c.opacity==="number"?mixInk(c.paper,c.ink,c.opacity/100):c.ink;
   change({palette:"custom",customInk:dark,customPaper:c.paper,customAccent:c.accent});
   feedback("文字・背景・差し色を適用。半透明は背景上で合成しています。");
  }catch{$("palette").value=state.public.palette||"";feedback("色を取り込めません。配色ツールで3色を確かめてください。")}
 }
 $("pressImport").onclick=importColors;
 $("pressGrid").onclick=()=>change({guide:state.public.guide?"":"thirds"},{},false);
 function travel(from,to,message){
  if(!from.length)return;
  to.push(snapshot());state=from.pop();drag=null;changed=null;
  resetClock();setControls();refresh();signalSave();feedback(message);
 }
 $("pressUndo").onclick=()=>travel(undo,redo,"一つ前の条件に戻しました。");
 $("pressRedo").onclick=()=>travel(redo,undo,"変更をやり直しました。");
 function useBaseline(base,message){
  if(!sameConditions(state,base))capture();
  state=clean({public:base.public,personal:base.personal});drag=null;changed=null;
  stop();frame=base.frame||0;fixed=pinned=null;
  clock();setControls();refresh();signalSave();feedback(message);
 }
 $("resetAll").onclick=()=>useBaseline(initial,"この案を開いた時の条件に戻しました。");
 function comparisonLabel(){return fixed===pinned?"固定した案":"初期の案"}
 function compareTo(base){
  stop();fixed=base;lastPaint="";$("pressWipe").value="50";$("pressWipe").oninput();clock();refresh();
  feedback(fixed?"左が"+comparisonLabel()+"、右が編集中です。":"比較を終了しました。");
 }
 $("pressFreeze").onclick=()=>{
  if(pinned&&fixed===pinned)pinned=null;
  else if(!pinned)pinned={...snapshot(),frame};
  compareTo(pinned);
 };
 $("pressInitial").onclick=()=>{
  compareTo(fixed&&fixed!==pinned?null:{...initial,frame:0});
 };
 $("pressReturn").onclick=()=>{
  if(fixed)useBaseline(fixed,comparisonLabel()+"に戻しました。");
 };
 $("pressWipe").oninput=()=>{
  art.style.setProperty("--press-wipe",$("pressWipe").value+"%");
  const labels=root.querySelector(".press-labels");
  labels.firstElementChild.hidden=$("pressWipe").value==="0";
  labels.lastElementChild.hidden=$("pressWipe").value==="100";
  $("pressWipe").setAttribute("aria-label",comparisonLabel()+"が左に占める割合");
  $("pressWipe").setAttribute("aria-valuetext",comparisonLabel()+"が左 "+$("pressWipe").value+"%");
 };
 $("pressPNG").onclick=()=>{
  const out=document.createElement("canvas");
  try{
   const s={...state.public,guide:""};
   paint(out,s,2880,{t:frame});
   out.toBlob(blob=>{
    out.width=out.height=0;
    if(blob)pressSave(blob,"fragmenta-plate.png");else feedback("PNGに変換できません。拡大表示で確認してください。");
   },"image/png");
   feedback("編集中の絵を、補助線なし・長辺2880pxで書き出します。");
  }catch{feedback("書き出せません。メモリーを確保して再度お試しください。")}
 };
 $("pressFull").onclick=()=>{
  const d=$("pressDialog");
  paint($("pressLarge"),state.public,1800,{t:frame});
  if(typeof d.showModal==="function")d.showModal();else d.open=true;
  $("pressClose").focus();
 };
 $("pressClose").onclick=()=>{
  if(typeof $("pressDialog").close==="function")$("pressDialog").close();
  else $("pressDialog").open=false;
 };
 $("pressDialog").onclose=()=>{$("pressLarge").width=$("pressLarge").height=1;$("pressFull").focus({preventScroll:true})};
 function ensureVideo(){
  if(state.public.view!=="video")change({view:"video",mode:"videoEn"});
 }
 $("pressTime").oninput=()=>{const value=Number($("pressTime").value);ensureVideo();stop();frame=value/100;clock();draw(true)};
 $("pressTime").onchange=()=>draw();
 $("pressSample").onclick=()=>{
  change({movement:"push",tempo:"ease",duration:5,view:"video",mode:"videoEn"});
  $("pressPlay").focus({preventScroll:true});
  if(!reduced.matches)$("pressPlay").click();
 };
 $("pressPlay").onclick=()=>{
  ensureVideo();
  if(playing){stop();draw();return}
  if(frame>=1)frame=0;
  const duration=(state.public.duration||5)*1000;
  const started=performance.now()-duration*frame;
  playing=true;
  $("pressPlay").textContent="Ⅱ 停止";$("pressPlay").setAttribute("aria-pressed","true");
  function next(time){
   if(!alive||!root.isConnected||document.hidden||!playing){stop();return}
   frame=Math.max(0,Math.min(1,(time-started)/duration));clock();draw(frame<1);
   if(frame<1)play=requestAnimationFrame(next);else stop();
  }
  play=requestAnimationFrame(next);
 };
 if(reduced.matches) $("pressTime").title="動きが苦手な場合はつまみで一コマずつ確認できます。";
 $("selectText").onclick=()=>{$("prompt").focus();$("prompt").select()};
 $("pressCopy").onclick=async()=>{
  try{await navigator.clipboard.writeText($("prompt").value);$("pressCopyStatus").textContent="指示文をコピーしました。"}
  catch{$("selectText").click();$("pressCopyStatus").textContent="クリップボードを使えません。選択した文章を手動でコピーしてください。"}
 };
 $("pressText").onclick=()=>{
  const json=state.public.mode==="json";
  pressSave(new Blob([$("prompt").value],{type:json?"application/json":"text/plain;charset=utf-8"}),"fragmenta-direction."+(json?"json":"txt"));
 };
 // Android Chrome can shrink just the visual viewport when typing.
 function keyboardSpace(){
  const viewport=window.visualViewport;
  const available=viewport&&viewport.scale===1?viewport.height:innerHeight;
  root.toggleAttribute("data-unpin",press.offsetHeight>available*.68&&innerWidth<761);
 }
 window.visualViewport?.addEventListener("resize",keyboardSpace,{signal});
 function resize(){
  if(!alive)return;
  if(!root.isConnected){dispose();return}
  const height=Math.ceil(press.getBoundingClientRect().height);
  root.style.setProperty("--press-stage",height+"px");
  root.toggleAttribute("data-overheight",height>innerHeight);
  keyboardSpace();
  cancelAnimationFrame(resizeJob);resizeJob=requestAnimationFrame(()=>draw());
 }
 // Reverse tabbing can place keyboard focus directly underneath the proof.
 // Do not scroll between a touch down and its synthetic click.
 let pointerFocus=false;
 root.addEventListener("pointerdown",()=>{pointerFocus=true},{capture:true,passive:true,signal});
 document.addEventListener("keydown",()=>{pointerFocus=false},{capture:true,signal});
 root.addEventListener("focusin",event=>{
  if(pointerFocus||!event.target.closest(".press-right,.press-caption"))return;
  if(getComputedStyle(press).position!=="sticky")return;
  const field=event.target.getBoundingClientRect(), plate=press.getBoundingClientRect();
  if(field.left<plate.right&&field.right>plate.left&&field.top<plate.bottom+8)
   window.scrollBy({top:Math.floor(field.top-plate.height-12),behavior:"instant"});
 },{signal});
 const observer=typeof ResizeObserver==="function"?new ResizeObserver(resize):null;
 observer?.observe(press);window.addEventListener("resize",resize,{signal});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else draw()},{signal});
 window.addEventListener("pagehide",stop,{signal});
 const detached=new MutationObserver(()=>{if(!root.isConnected)dispose()});
 if(root.parentElement)detached.observe(root.parentElement,{childList:true});
 function dispose(){
  if(!alive)return;
  alive=false;job.abort();observer?.disconnect();detached.disconnect();
  cancelAnimationFrame(resizeJob);cancelAnimationFrame(play);
  for(const node of [ctx,a,$("pressLarge")])node.width=node.height=1;
 }
 setupStudies(root,()=>state.public,change,stop,signal);
 root.studio={snapshot,restore,dispose};
 $("scene").options[0].disabled=true;
 resetClock();setControls();refresh();resize();
 plans?.mount(root.studio,url);
 refreshSamples=setupPanels(root,recipes,()=>state.public.scene);
 root.setAttribute("data-ready","true");
 return root.studio;
}
