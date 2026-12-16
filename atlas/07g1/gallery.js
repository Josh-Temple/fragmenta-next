'use strict';
const $ = s => document.querySelector(s);
const canvas=$('canvas'), poster=$('#poster'), statusLine=$('#status');
const defaults=[0,1,0,1];
const lastAxis={};
const settings={city:[...defaults],landscape:[...defaults]};
const labels=['カメラ移動','画角倍率','太陽の位置','霞の濃さ'];
const inputs=labels.map((text,i)=>{
  const label=document.createElement('div');
  label.innerHTML=`<output for="axis-${i}" aria-hidden="true"></output><label for="axis-${i}">${text}</label><input id="axis-${i}" type="range" step=".01">`;
  const range=label.lastElementChild;
  range.min=i%2?.7:-1;
  range.max=i%2?1.3:1;
  range.oninput=()=>{
    lastAxis[name]=i;
    settings[name][i]=+range.value;
    compare=false;
    sync();
    request(true);
  };
  $('#fields').append(label);
  return range;
});
let name,worker,timer,busy=false,pending,serial=0,compare=false;
function sync(){
  const current=compare?defaults:settings[name];
  inputs.forEach((input,i)=>{
    input.value=current[i];
    input.parentElement.firstElementChild.value=current[i].toFixed(2);
  });
  const button=$('#compare');
  button.setAttribute('aria-pressed',compare);
  button.textContent=compare?'編集案へ':'初期と比較';
  const light=current[2]<-.25?'side':current[2]>.25?'reverse':'back';
  const city=name==='city';
  const title=city?'高架の街・片足重心':'岬の灯台';
  const direction={side:'左光',reverse:'右光',back:'逆光'}[light];
  $('#studio').href='/make/?transfer=new&scene='+(city?'city&p=P-001':'cape')+'&aspect=16:9&c=C-001&light='+light;
  $('#merge').href='/make/?transfer=merge&light='+light;
  $('#transfer').textContent='制作室では「'+title+'」の模式図で'+direction+'を試します。三分割・横長で開始。画角や霞は引き継ぎません。';
  $('#learn').href=city?'/entry/C-025/':'/entry/C-017/';
  $('#learn').textContent=city?'図と地の分離を学ぶ ↗':'スケール差を学ぶ ↗';
  const link=$('#compare-work');
  link.href=city?'/exhibition/camera/':'/exhibition/sea/';
  link.textContent=city?'二つの瞳で、光が描く質感を見る →':'風待ちの岬で、水平線と霧を比べる →';
  link.dataset.workState='/prints/#'+[name,...settings[name]].join(',');
  const mode=compare?'初期を表示中。操作するとその項目を編集案に反映します。':'編集案を表示中';
  if($('#mode').textContent!==mode)$('#mode').textContent=mode;
  history.replaceState(null,'','#'+[name,...settings[name]].join(','));
}
// Explain only a frame that actually reached the canvas.
function observe(values){
  const city=name==='city';
  const question=city?'カメラを右へ動かすと、旅人と遠い塔のどちらが大きく動きますか。':'帆の赤を残したまま霞を濃くしてみましょう。どの稜線から空に溶けますか。';
  let i=lastAxis[name];
  if(values[i]===defaults[i])i=values.findIndex((n,k)=>n!==defaults[k]);
  const high=values[i]>defaults[i];
  const side=high?'右':'左';
  const notes=[
    city
      ? '旅人は遠い塔より大きく'+(high?'左':'右')+'へずれます。近いほど大きく動いて見えるのが運動視差です。'
      : '舟と山の重なりに注目。視点が'+side+'へ移ると、距離に応じたずれが奥行きの手掛かりになります。',
    high?'画角が広がり、同じ枠に広い範囲が入ります。主役の画面占有率は下がります。':'画角が狭まり、主役の占める割合が増えます。周りの余白はどこに残りましたか。',
    '太陽が'+side+'へ。暗い輪郭は明るい空に重なるほど、背景との明度差で読み取りやすくなります。',
    (city?'遠い塔':'奥の稜線')+(high?'に霞の色が強く混ざります。遠景の明暗差を弱めて距離を示すのが空気遠近法です。':'の色がはっきりします。霞が弱まり、遠景本来の色が見えやすくなるためです。'),
  ];
  const lesson=$('#lesson');
  const text=notes[i]||question;
  if(lesson.textContent!==text)lesson.textContent=text;
  lesson.toggleAttribute('data-observed',!!notes[i]);
}
function fail(error){
  observe(defaults);
  console.warn(error);
  worker?.terminate();
  worker=null;
  busy=false;
  canvas.hidden=true;
  statusLine.textContent='静止画のみ。操作には対応ブラウザと HTTP 配信が必要です。';
}
function dispatch(){
  if (busy||!pending||document.hidden)return;
  const job=pending;
  pending=null;
  try{
    if(!worker){
      worker=new Worker(window.workerURL || 'print.js');
      worker.onerror=fail;
    }
    busy=true;
    worker.onmessage=({data})=>{
      busy=false;
      if(typeof data==='string')return fail(data);
      if(job.id===serial || (job.fast && pending?.fast && job.name===name)){
        canvas.width=data.width;
        canvas.height=data.height;
        canvas.getContext('2d').putImageData(data,0,0);
        canvas.hidden=false;
        observe(job.values);
        statusLine.textContent=(compare?'初期構図　':'')+data.width+' × '+data.height;
        $('#save').hidden=job.fast;
        canvas.dataset.frame=job.id;
      }
      dispatch();
    };
    worker.postMessage({...job, binaryURL: window.files?.[job.name+'.wasm']});
  }catch(e){fail(e)}
}
function request(fast=false){
  clearTimeout(timer);
  const width=fast?(name==="city"?224:192):innerWidth<700?640:1024;
  pending={name,width,height:width*9/16,values:[...(compare?defaults:settings[name])],id:++serial,fast};
  $('#save').hidden=true;
  statusLine.textContent='描画中…';
  dispatch();
  if(fast)timer=setTimeout(()=>request(),250);
}
function select(key){
  name=key;
  const city=name==='city';
  compare=false;
  document.querySelectorAll('[data-work]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.work===name));
  $('#number').textContent=city?'01　／　PARALLAX':'02　／　ATMOSPHERE';
  $('h1').textContent=city?'空の渡し場':'朝凪の峡谷';
  observe(defaults);
  canvas.hidden=true;
  poster.src=window.files?.[name+'.webp'] || name+'.webp';
  poster.alt=city?'架線の下、階段の手前に立つ赤い服の旅人':'朝日に照らされた峡谷を小さな赤い帆が進む';
  const base='../../docs/phase-07g1/'+name;
  for(const [id,ext] of Object.entries({high:'.webp',phone:'-phone.webp',movie:'.mp4',studies:'-studies.webp'}))
    $('#'+id).href=base+ext;
  sync();
  if(settings[name].every((n,i)=>n===defaults[i])){
    clearTimeout(timer);
    pending=null;
    serial++;
    $('#save').hidden=false;
    statusLine.textContent='初期構図　／　静止画';
  }else request();
}
document.querySelectorAll('[data-work]').forEach(b=>b.onclick=()=>select(b.dataset.work));
$('#compare').onclick=()=>{compare=!compare;sync();request()};
$('#grid').onclick=e=>{
  const grid=$('figure').classList.toggle('grid');
  e.target.setAttribute('aria-pressed',grid);
  e.target.textContent=grid?'線を隠す':'三分割線';
};
$('#reset').onclick=()=>{settings[name]=[...defaults];select(name)};
$('#save').onclick=e=>{
  if(!canvas.hidden){e.target.href=canvas.toDataURL();return}
  if(!poster.complete||!poster.naturalWidth){e.preventDefault();return}
  const image=document.createElement('canvas');
  image.width=poster.naturalWidth;
  image.height=poster.naturalHeight;
  image.getContext('2d').drawImage(poster,0,0);
  e.target.href=image.toDataURL();
};
document.addEventListener('visibilitychange',dispatch);
addEventListener('pagehide',()=>{worker?.terminate();worker=null;busy=false});
addEventListener('pageshow',e=>{if(e.persisted)request()});
function restoreWork(){
  const [key,...args]=location.hash.slice(1).split(',');
  const initial=key==='landscape'?key:'city';
  if(args.length===4 && args.every((n,i)=>+n>=+inputs[i].min&&+n<=+inputs[i].max))
    settings[initial]=args.map(Number);
  select(initial);
}
addEventListener("hashchange",restoreWork);
restoreWork();
