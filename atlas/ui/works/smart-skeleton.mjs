import {plate,icon} from "../art.mjs";
export default {
  fonts:["FInter","FMono","FArchi"],
  lead:"speed",
  extra:[{key:"delay",label:"模擬の読込時間",min:500,max:10000,step:250,default:4000,unit:"ms"}],
  access:"role=status は進捗の節目だけを伝えます。装飾は読み上げず、動き低減では光を止めます。後続行の上下移動を作品の内側で測ります。ページ全体の CLS とは異なります。",
  html:`<div class="lab">
    <div class="roll">
      <div class="head"><div>${icon("M2 5h20v14H2zM6 5v14M18 5v14M2 10h4m-4 4h4m12-4h4m-4 4h4",29)}写真便</div>
      <span>SHIOMI FILM　▸　24</span></div>
      <div class="stage" data-box>
        <figure>
          <div class="photo">
            <img src="${plate("wake")}" alt="青い海に広がる白い航跡と遠くに見える島々のイラスト" width="1278" height="710">
            <i aria-hidden="true"></i>
          </div>
          <figcaption><span>朝の航跡</span><small>07:31　灯島行き</small></figcaption>
        </figure>
        <div class="spinner" aria-hidden="true"></div>
        <div class="problem" hidden></div>
      </div>
      <div class="after"><span>連絡船の記録　／　第24便り</span><span class="watch"></span></div>
    </div>
    <div class="experiment">
      <div class="spread">
        <div class="state" role="status"></div>
        <div class="row">
          <button class="pause minor">停止</button>
          <button class="again action">再読込</button>
        </div>
      </div>
      <div class="controls">
        <label>待ち時間<input type="range" min="500" max="10000" value="4000" step="250" class="delay"><b>4 秒</b></label>
        <label>表示<select class="style"><option value="bone">輪郭</option><option value="spin">回転</option></select></label>
        <label>結果<select class="result"><option value="ok">成功</option><option value="fail">失敗</option><option value="none">0件</option></select></label>
      </div>
      <p class="muted">読込は模擬です。下の行が動いた距離と、停止を除く経過時間を測ります。</p>
    </div>
  </div>`,
  css:`
    .roll {--film:#1b1916;background:var(--film);padding:0 clamp(14px,4cqi,30px);color:#f6d2a5}
    .head,.head>div,.after,.controls,.controls label {display:flex;align-items:center;gap:10px}
    .head,.after {padding:12px 0;flex-wrap:wrap;justify-content:space-between;line-height:1.4}
    .head>div {font-weight:680;letter-spacing:.14em;font-size:clamp(1rem,3cqi,1.3rem)}
    .head>span,.watch {font:400 clamp(.75rem,1.85cqi,.95rem) var(--mono);color:#ffb45c}
    .stage {position:relative;background:#302e2c;overflow:hidden;isolation:isolate}
    .photo {height:clamp(156px,36cqi,310px);position:relative;overflow:hidden}
    .photo img {width:100%;height:100%;object-fit:cover;object-position:50% 41%}
    figcaption {display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;padding:14px clamp(12px,3cqi,24px);background:#fbefdb;color:#201f1a}
    figcaption span {font:690 clamp(1.08rem,3.2cqi,1.54rem) var(--book);letter-spacing:.09em}
    figcaption small {font-size:.86rem}
    .after {font-size:.845rem;gap:5px}
    .lab.loading .photo {background:#605e59}
    .lab.loading .photo img,.lab.loading.spin figure,.lab.problematic figure {visibility:hidden}
    .lab.loading figcaption {background:#34322e;color:transparent}
    .lab.loading figcaption>* {border-radius:3px;background:#726f65;position:relative;overflow:hidden}
    .lab.loading :is(.photo,figcaption>*)::after {content:"";position:absolute;inset:0;animation:sweep var(--speed) linear infinite;background:linear-gradient(108deg,transparent 20%,#fffbea 47%,transparent 77%);opacity:var(--opacity)}
    @keyframes sweep {from{transform:translateX(-95%)}to{transform:translateX(95%)}}
    .spinner {display:none}
    .lab.loading.spin .spinner {display:block;position:absolute;left:calc(50% - 23px);top:calc(50% - 23px);width:46px;height:46px;border:5px solid #70695f;border-top-color:#ffb45c;border-radius:50%;animation:turn var(--speed) linear infinite}
    @keyframes turn {to{transform:rotate(1turn)}}
    .work .lab.paused :is(.photo,figcaption>*)::after,.work .lab.paused .spinner {animation-play-state:paused}
    .problem {position:absolute;inset:0;padding:18px;display:grid;place-content:center;text-align:center;line-height:2}
    [data-bad] .lab.loading .stage {height:94px}
    [data-bad] .lab.loading .photo {height:56px}
    [data-bad] .lab.loading figcaption {padding:6px 16px}
    .experiment {padding:12px clamp(13px,4cqi,30px) 18px;background:var(--panel);border-top:1px solid var(--edge)}
    .state {font-weight:660;font-size:.95rem}
    .action,.minor {padding-inline:14px}
    .controls {flex-wrap:wrap;justify-content:space-between;gap:3px 16px;margin:9px 0 10px}
    .controls label {font-size:.89rem;min-height:44px}
    .controls select {font-weight:610;padding-inline:10px}
    .controls label:first-child {flex:1;min-width:min(230px,100%)}
    .delay {width:0!important;flex:1}
    .controls b {min-width:4.65em;text-align:right;font-variant-numeric:tabular-nums}
    @container(max-width:390px) {.head>div {gap:6px}.head>span {letter-spacing:0}.head {gap:6px}.after{font-size:.78rem}.action,.minor {padding-inline:10px;font-size:.89rem}.state {font-size:.865rem}.watch{width:100%}}
    @media(forced-colors:active){.lab.loading figure {visibility:hidden}.stage {border:1px solid CanvasText}}
  `,
  setup:function film(api) {
    const { $,on,state,frame,v }=api;
    const lab=$(".lab"),pause=$(".pause"),wait=$(".delay"),style=$(".style"),result=$(".result");
    const row=$(".after"), watch=$(".watch");
    const labels={loading:"読み込み中",paused:"一時停止中",reduced:"読込中・光は静止",loaded:"読み込み完了",fail:"取得失敗",none:"0 件"};
    let running=true, paused=false, elapsed=0, since=null, stopped=0, status="", shift=null, jump=false;
    function position(){
      return row.getBoundingClientRect().top-lab.getBoundingClientRect().top;
    }
    function measureTime(){
      if(since===null)return;
      const now=performance.now();
      if(api.visible&&running&&!paused)elapsed+=now-since;
      else if(running&&paused)stopped+=now-since;
      since=now;
    }
    function read(){
      const label=(elapsed/1000).toFixed(2)+" s　／　移動 "+(shift==null?"—":shift+" px");
      if(watch.textContent!==label)watch.textContent=label;
    }
    function sync(){
      const next=running?paused?"paused":api.reduced?"reduced":"loading":status;
      const changed=labels[next]+(jump?"（手動）":"");
      if($(".state").textContent!==changed)$(".state").textContent=changed;
      lab.classList.toggle("loading",running);
      lab.classList.toggle("paused",paused);
      lab.classList.toggle("spin",style.value==="spin");
      $("figure").setAttribute("aria-hidden",String(next!=="loaded"));
      const problem=next==="fail"||next==="none";
      lab.classList.toggle("problematic",problem);
      $(".problem").hidden=!problem;
      $(".problem").textContent=next==="fail"?"写真が届きませんでした。「再読込」で試せます。":next==="none"?"この便の写真はありません。結果を「成功」に変えて再読込できます。":"";
      pause.textContent=paused?"再開":"停止";
      pause.disabled=!running;
      wait.value=v.delay;
      wait.setAttribute("aria-valuetext",v.delay/1000+"秒");
      $(".controls b").textContent=v.delay/1000+" 秒";
      state(problem?labels[next]:next);
      read();
      if(running&&!paused)frame(tick);
    }
    function complete(manual=false){
      measureTime();
      const before=position();
      jump=manual;
      running=paused=false;
      since=null;
      status=result.value==="ok"?"loaded":result.value;
      sync();
      shift=Math.round(Math.abs(position()-before));
      read();
    }
    function tick(){
      if(!running||paused)return false;
      measureTime();
      if(elapsed>=v.delay){complete();return false}
      if(elapsed%100<28)read();
      return true;
    }
    function start(hold=false){
      running=true;paused=hold;jump=false;
      elapsed=stopped=0;
      shift=null;
      since=api.visible?performance.now():null;
      sync();
    }
    on(pause,"click",()=>{measureTime();paused=!paused;sync()});
    on(".again","click",()=>{if(!running)result.value="ok";start()});
    on(style,"change",()=>start());
    on(result,"change",()=>start());
    on(wait,"input",()=>api.change("delay",Number(wait.value)));
    return {
      update(key){
        if(key==="start"||key==="delay")start();
        else sync();
      },
      pick(id){
        if(id==="loaded"){
          result.value="ok";
          if(!running)start();
          complete(true);
        }else if(id==="paused"&&running){measureTime();paused=true;sync()}
        else start(id==="paused");
      },
      visibility(live){
        since=live&&running?performance.now():null;
      },
      measure:()=>({"実行時間":Math.round(elapsed)+" ms","停止時間":Math.round(stopped+(paused&&since!==null?performance.now()-since:0))+" ms","後続行の移動":shift===null?"読込中":shift+" px","模擬の待ち時間":v.delay+" ms","方式":style.value==="spin"?"回転":"輪郭","後続行の上端":Math.round(position())+" px"}),
    };
  },
};

