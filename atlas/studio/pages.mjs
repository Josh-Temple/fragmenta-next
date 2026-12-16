import { STUDIO_OPTIONS, STUDIO_PRIVATE } from "./schema.mjs";
import { coverage, studioScopes } from "./prompt.mjs";

const escapeStudio=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const studioAxes={c:"構図",a:"視点",p:"姿勢",finish:"様式"};
const icon=(path)=>`<svg class="press-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${path}"/></svg>`;
const field=(k,label,options=STUDIO_OPTIONS[k],placeholder="指定しない")=>`<label class="press-field"><span>${label}</span><select id="${k}" data-press-field>${placeholder!==null?`<option value="">${placeholder}</option>`:""}${Object.entries(options).map(([id,t])=>`<option value="${escapeStudio(id)}">${escapeStudio(t)}</option>`).join("")}</select></label>`;
const input=(k,placeholder="")=>`<label class="press-field"><span>${STUDIO_PRIVATE[k]}</span><input id="${k}" maxlength="200" autocomplete="off" placeholder="${escapeStudio(placeholder)}" data-press-field></label>`;
const start=(n,id,title,extra="")=>`<section class="press-section" id="${id}" tabindex="-1"><div class="press-head"><h2><span>${n}</span> ${title}</h2>${extra}</div>`;
const arrows={c:"/composition/",a:"/angles/",p:"/poses/",finish:"/styles/"};
export function buildRecipes(specs,catalog,discovery){
 const layers=catalog.filter(x=>["composition","angles","poses","styles"].includes(x.section));
 const names=Object.fromEntries(layers.map(x=>[x.id,[x.titleJa,x.titleEn]]));
 const finishes=Object.fromEntries(layers.filter(x=>x.section==="styles").map(x=>[x.id,discovery.finishes[x.id]||[x.titleJa,x.titleEn,coverage(x.id)[1]]]));
 for(const layer of layers){
  if (!coverage(layer.id)) throw Error("Missing plate: "+layer.id);
 }
 for(const row of discovery.directions){
  if(row[2].split(" ").some(id=>!names[id]))throw Error("Unavailable impression: "+row[0]);
 }
 specs=Object.fromEntries(Object.entries(specs).filter(([id])=>Object.hasOwn(names,id)));
 return {specs,finishes,names,directions:discovery.directions};
}
export function studioPage(catalog,discovery){
 const byId=Object.fromEntries(catalog.map(x=>[x.id,x]));
 const opts=k=>Object.fromEntries(STUDIO_OPTIONS[k].filter(id=>byId[id]).map(id=>[id,byId[id].titleJa]));
 const axis=k=>`<div class="press-axis">${field(k,studioAxes[k],opts(k))}<a href="${arrows[k]}" data-lookup="${k}" aria-label="${studioAxes[k]}図鑑を開く">${icon("M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3zM12 7v14")}</a></div>`;
 const control=(key,label,svg)=>`<button type="button" id="${key}">${icon(svg)}<span>${label}</span></button>`;
 const step=(name,txt)=>`<button type="button" data-jump="${name}">${txt}</button>`;
 return `<section id="maker" class="press" aria-label="制作室">
 <div id="studioNotice" role="status"></div>
 <div class="press-title"><h1>制作室</h1><button id="openStudy" aria-haspopup="dialog">旅人で比べる</button><button id="resetAll">${icon("M4 10a8 8 0 1 1 1 7M4 3v7h7")}初期に戻す</button></div>
 <div class="press-grid">
  <div class="press-left">
   <div class="press-stage">
    <div class="press-bar">
     <div class="press-subject">${field("scene","題材",STUDIO_OPTIONS.scene,"選択して開始")}</div>
     <div class="press-ratio">${field("aspect","画面比",Object.fromEntries(Object.keys(STUDIO_OPTIONS.aspect).map(k=>[k,k])),"標準 3:2")}</div>
    </div>
    <div id="sketch" class="press-art">
     <canvas id="pressCanvas" width="1080" height="720" role="img" aria-label="制作室の模式プレビュー">制作条件は下の一覧で確認できます。</canvas>
     <div id="pressComparison" hidden><canvas id="pressA" aria-label="固定した案" role="img"></canvas></div>
     <div class="press-labels" hidden><b>固定</b><b>編集中</b></div>
     <button id="pressFull" aria-label="絵を拡大する" title="絵を拡大する">${icon("M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6")}</button>
    </div>
    <div class="press-compare" hidden><label for="pressWipe">比較</label><input type="range" min="0" max="100" id="pressWipe" value="50" aria-label="固定した案が左に占める割合"><button id="pressReturn">元の案に戻す</button></div>
    <p id="pressCompareNote" class="press-hint"></p>
    <div class="press-actions">
     ${control("pressInitial","初期比較","M4 4h16v16H4zM12 4v16")}
     ${control("pressFreeze","今を固定","M4 5h16v14H4zM12 5v14M7 8v8M9 8v8")}
     ${control("pressUndo","戻す","M8 5L3 10l5 5M3 10h12a5 5 0 1 1 0 10h-3")}
     ${control("pressRedo","やり直す","M16 5l5 5-5 5M21 10H9a5 5 0 1 0 0 10h3")}
     ${control("pressGrid","補助線","M8 2v20M16 2v20M2 8h20M2 16h20")}
     ${control("pressPNG","PNG","M12 3v12m-6-6 6 6 6-6M4 16v5h16v-5")}
    </div>
    <div class="press-jump" role="group" aria-label="編集項目と出力">${step("pressCompose","印象")}${step("pressFrame","構図・姿勢")}${step("pressLight","光と色")}${step("pressMotion","動画")}${step("pressOutput","指示文")}${step("studioPlans","保存・共有")}</div>
   </div>
  </div>
  <div class="press-right">
   <p id="pressFeedback" role="status"></p>
   ${start("01","pressCompose","印象から始める")}
    <div class="press-picks">${discovery.directions.map(([name],i)=>`<button data-direction="${i}"><canvas aria-hidden="true" width="168" height="112"></canvas>${escapeStudio(name)}</button>`).join("")}</div>
    <p class="press-hint" id="pressReason">一つ選ぶと、構図・視点・姿勢・様式が一緒に変わります。</p>
   </section>
   ${start("02","pressFrame","構図・視点・姿勢")}
    <div class="press-axes">${["c","a","p"].map(axis).join("")}</div>
    ${field("occupancy","主役の大きさ")}<div class="press-ruler"><label for="space">余白を変える</label><output id="spaceVal" for="space">42</output>
     <input id="space" type="range" min="0" max="100" value="42" data-press-field>
    </div><div class="press-ends"><span>近くに、大きく</span><span>遠くに、小さく</span></div>

    <div class="press-2">${field("guide","補助線",STUDIO_OPTIONS.guide,"なし")}<label class="press-field"><span>焦点距離（mm）</span><input type="number" min="16" max="200" step="1" id="lens" inputmode="numeric" data-press-field placeholder="視点に従う"></label></div>
    <p class="press-hint" id="guideNote"></p><p class="press-hint" id="pressLens"></p>
   </section>
   ${start("03","pressLight","光・配色・仕上げ")}
    <div class="press-2">${field("light","光と影")}${field("art","画風")}${field("haze","遠景の霞")}${field("chroma","彩度")}</div>
    <div class="press-palette">${field("palette","配色",STUDIO_OPTIONS.palette,"様式に合わせる")}<div id="pressChips" role="img" aria-label="主な色"></div></div>
    ${axis("finish")}
    <div class="press-tools"><button id="pressImport">配色ツールから取り込む</button><a href="/entry/tool-color-contrast/">配色を作る ↗</a></div>
    <details class="press-more"><summary>表情・雰囲気・避けたいこと</summary>
     ${input("moment","例　片足を上げた瞬間")}${input("gaze","例　水面に目線を落とす")}${input("material","例　濡れた金属")}${input("mood","例　穏やかで少し寂しい")}${input("time","例　薄明の夏の朝")}${input("avoid","例　顔を横切る看板")}
    </details>
   </section>
   ${start("04","pressMotion","動画と静止画")}
    ${field("view","静止画と動画の切り替え",STUDIO_OPTIONS.view,null)}
    <p class="press-hint" id="pressStart"></p>
    ${field("end","終了時の構図",opts("c"),"開始と同じ")}
    ${input("action","例　右から左へ歩き、足を止める")}
    <div class="press-2">${field("movement","カメラの移動",STUDIO_OPTIONS.movement,"指定なし")}${field("tempo","速度",STUDIO_OPTIONS.tempo,"指定なし")}</div>
    <label class="press-field"><span>長さ（1〜30秒）</span><input type="number" min="1" max="30" step="1" id="duration" data-press-field placeholder="標準 5 秒"></label>
    <p class="press-hint" id="pressMotionHint"></p><button id="pressSample" hidden>例：5秒かけてゆっくり寄る</button>
    <div class="press-transport"><button id="pressPlay">▶ 再生</button><input type="range" id="pressTime" min="0" max="100" value="0" aria-label="ショットの進行位置"><output for="pressTime" id="pressClock">0.0 秒</output></div>
    <p class="press-hint">画面内の位置・大きさ・傾きと移動を試す略図です。自由記述の演技や終了時の装飾は再生しません。再生中は網点・ぼかしなどを簡略化します。</p>
    <details class="press-more"><summary>動画の固定条件とカットのつなぎ</summary>${input("lock")}${input("change")}${input("continuity")}</details>
   </section>
   ${start("05","pressOutput","指示文を持ち帰る")}
    ${field("mode","出力形式",STUDIO_OPTIONS.mode,null)}
    <details class="press-more"><summary>主題・場所・用途を書く</summary>
    <div class="press-2">${field("impression","意図する印象（構図などは維持）")}${field("purpose","用途")}</div>
    ${input("subject","例　連絡船を待つ旅人")}${input("setting","例　雨上がりの港")}
    <p class="press-hint">文章は指示文に使います。絵の題材はプレビュー上部で変更できます。</p>
    </details>
    <p id="advice">資料を読み込んでいます。</p>
    <div id="pressResolve"></div>
    <label class="press-field"><span>制作指示（入力した文章を含みます）</span><textarea id="prompt" rows="10" readonly spellcheck="false"></textarea></label>
    <div class="press-tools"><button id="pressCopy">コピー</button><button id="selectText">全文を選択</button><button id="pressText">ファイルに保存</button></div>
    <p id="pressCopyStatus" role="status"></p>
    <details class="press-more"><summary>図鑑の参照・省いた条件・避けたい表現</summary><p id="pressOmit"></p><p id="pressAvoid"></p></details>
    <p class="press-hint">主題が空欄なら作例を使います。主題を入力すると、場所は入力した場合のみ指定します。自由入力は翻訳せず、そのまま出力します。送信はありません。制作指示は一例です。生成結果や利用許諾を保証しません。</p>
   </section>
 <section id="studioPlans" tabindex="-1"></section>
   <aside class="press-caption" aria-label="図鑑と反映範囲">

    <p id="pressExplanation"></p>
    <div id="pressTrace" aria-label="選んだ項目と反映範囲"></div>
   </aside>
  </div>
 </div>
 <section class="press-library">
  <h2>図鑑と道具</h2>
  <div>${Object.entries(arrows).map(([k,path])=>`<a href="${path}">${studioAxes[k]}図鑑 ↗</a>`).join("")}<a href="/ui/">UI図鑑 ↗</a><a href="/find/">印象検索 ↗</a><a href="/compare/">画像を見比べる ↗</a><a href="/entry/tool-color-contrast/">配色を作る ↗</a><a href="/entry/tool-japanese-typography/">文章を組む ↗</a></div>
  <details class="press-more"><summary>プレビュー対応表　</summary><p>［描画］は指定に応じて図そのものが変わります。［近似］は一部の特徴だけを使う模式図。［補助図］はガイドとして重ね、［指示文のみ］は文章だけ、［適用外］は絵にも文章にも使いません。題材と視点によって切り替わります。</p><div id="pressMatrix"></div></details>
 </section>
 <dialog id="pressDialog" aria-label="大きく見る"><button id="pressClose">閉じる ×</button><canvas id="pressLarge" role="img" aria-label="拡大した制作案"></canvas></dialog>
 </section>`;
}

// Keep the numeric positions used by the renderer while removing text for
// unpublished lessons from the static JavaScript bundle.
export function publicStudioSource(source,catalog){
 const ids=new Set(catalog.map(x=>x.id));
 return source.replace(/const (compositionNotes|viewNotes|poseJa|poseActions)=([\s\S]*?\n[}\]]);/g,
  (_,name,raw)=>{
   const data=JSON.parse(raw.replace(/,(\s*[}\]])$/,"$1"));
   if(name==="compositionNotes"){
    for(const key of Object.keys(data))if(!ids.has("C-"+key))delete data[key];
   }else{
    const prefix=name==="viewNotes"?"A-":"P-";
    data.forEach((_,i)=>{if(!ids.has(prefix+String(i+1).padStart(3,"0")))data[i]=null});
   }
   return "const "+name+"="+JSON.stringify(data)+";";
  });
}
