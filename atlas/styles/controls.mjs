import { changes } from "./effects.mjs";

const one = (element, selector) => element.querySelector(selector);
const all = (element, selector) => Array.from(element.querySelectorAll(selector));
const clamp = (v, max) => Math.min(max,Math.max(0,Math.round(v)));
const pressed = (el,flag) => el.setAttribute("aria-pressed",String(flag));

function gallery(root) {
  const menu = one(root,"#families"), toggle = one(root,"#unlabel");
  const items = all(root,".edition");
  let compact = !!history.state?.book?.compact;
  menu.value = history.state?.book?.family || "";
  if (menu.selectedIndex === -1) menu.selectedIndex = 0;
  function update() {
    for(const a of items) a.hidden = !!menu.value && a.dataset.family!==menu.value;
    one(root,"#edition-total").textContent = items.filter(a=>!a.hidden).length+"作";
    root.classList.toggle("unlabelled",compact);
    pressed(toggle,compact);
  }
  menu.onchange = update;
  toggle.onclick = () => { compact = !compact; update(); };
  one(root,".index-tools").hidden=false;
  root.snapshot = () => ({compact,family:menu.value});
  update();
}

function exportNote(root,id,range,layer){
  const format=one(root,"#note-format"), area=one(root,"#edition-note");
  const name = one(root,"h1").textContent;
  const palette=all(root,".inks span").map(el=>el.textContent);
  const instruction=one(root,".work-notes p").textContent;
  const axis=one(root,".range-head label").textContent;
  const option=layer.textContent.trim();
  const update = () => {
    const value=range.getAttribute("aria-valuetext");
    const enabled=layer.getAttribute("aria-pressed")==="true";
    const line=`${axis} ${value}　／　${option} ${enabled?"あり":"なし"}`;
    area.value = format.value==="css" ?
      `/* Fragmenta 07D · ${id} · 作例の配色 */\n.${id} {\n${palette.map((c,i)=>`  --ink-${i+1}: ${c};`).join("\n")}\n}` :
      format.value==="json" ? JSON.stringify({edition:"07D",example:id,palette,axis,value,option,enabled},null,2) :
      `${name} （${id}）\n最終便　19:40　B乗り場\n${instruction}\n${line}\n${palette.join(" ")}`;
  };
  format.onchange=update;
  one(root,"#select-note").onclick=()=>{area.focus();area.select();};
  return update;
}

function zoom(root,board,controls){
  const button=one(root,".magnify"), modal=document.createElement("dialog");
  modal.className="ferry-zoom";
  modal.setAttribute("aria-label",one(root,"h1").textContent+"を拡大");
  const close=document.createElement("button");
  close.textContent="閉じる ×";
  const home=board.parentNode, panel=controls.parentNode, after=controls.nextSibling;
  root.append(modal);
  button.onclick=()=>{
    modal.append(close,board,controls);
    document.documentElement.classList.add("ferry-open");
    modal.showModal();
    close.focus();
  };
  close.onclick=()=>modal.close();
  modal.onclose=()=>{
    home.prepend(board);
    panel.insertBefore(controls,after);
    document.documentElement.classList.remove("ferry-open");
    button.focus({preventScroll:true});
  };
}

function experiment(root) {
  const id=root.dataset.ferry;
  const board=one(root,".artboard"),range=one(root,"#proof-value"),
    out=one(root,"output"),layer=one(root,".layer");
  const steps=range.dataset.steps ? range.dataset.steps.split("|") : null;
  const max=+range.max;
  const data=history.state?.book;
  let alt=data?.id===id && !!data.alt;
  range.value=data?.id===id && Number.isFinite(data.value)?clamp(data.value,max):range.defaultValue;
  const parts=all(board,"[data-part]");
  const note=exportNote(root,id,range,layer);
  let frame=0;
  function update(){
    frame=0;
    if(!root.isConnected)return;
    const v=+range.value;
    const attrs=changes(id,v,alt);
    for(const el of parts){
      for(const [key,value] of Object.entries(attrs[el.dataset.part])){
        if(el.getAttribute(key)!==String(value))el.setAttribute(key,value);
      }
    }
    const label=steps ? steps[v] : v+range.dataset.unit;
    out.textContent=label;
    range.setAttribute("aria-valuetext",label);
    range.style.setProperty("--length",v/max*100+"%");
    pressed(layer,alt);
    note();
  }
  function refresh(){
    if(!frame)frame=requestAnimationFrame(update);
  }
  for(const btn of all(root,"[data-edge]"))btn.onclick=()=>{
    range.value=btn.dataset.edge;
    refresh();
  };
  layer.onclick=()=>{alt=!alt;refresh();};
  one(root,".rewind").onclick=()=>{
    range.value=range.defaultValue;
    alt=false;
    refresh();
  };
  range.oninput=refresh;
  let drag=null;
  board.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId, x:e.clientX, start:+range.value, width:board.getBoundingClientRect().width};
    board.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    range.value=clamp(drag.start+(e.clientX-drag.x)*max/(drag.width*.63),max);
    refresh();
  };
  board.onlostpointercapture=board.onpointerup=board.onpointercancel=e=>{
    if(e.pointerId===drag?.id)drag=null;
  };
  root.snapshot=()=>({id,value:+range.value,alt});
  const controls=one(root,".work-live");
  zoom(root,board,controls);
  update();
  controls.hidden=one(root,".press-tools").hidden=false;
}

export function mount(root,url){
  if(!root.isConnected)return;
  if(root.dataset.ferry==="index")gallery(root);
  else experiment(root);
  const to=history.state?.bookLink;
  if(to)requestAnimationFrame(()=>{
    if(!root.isConnected)return;
    const link=all(root,"a").find(a=>a.getAttribute("href")===to && !a.hidden);
    link?.focus({preventScroll:true});
    if(typeof history.state?.top==="number")window.scrollTo(0,history.state.top);
  });
}
