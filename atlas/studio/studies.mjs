import {STUDIO_DEFAULT,studioIsPerson} from "./schema.mjs";
import {paintStudio} from "./render.mjs";

const studies=[
 ["構図","c","C-002","C-001","中央","三分割","中央では左右の空きが釣り合います。右に寄せると、左の海へ視線を誘う余地が生まれます。"],
 ["視点","a","A-008","A-010","ローアングル","ハイアングル","水平線が下がると空が広がり、上がると足元から続く水面が見渡せます。"],
 ["光","light","front","back","順光","逆光","光を背後へ回すと、服の面よりも空に浮かぶ輪郭に目が向きます。"],
 ["色彩","chroma","rich","muted","高彩度","低彩度","朱の鮮やかさを抑えると、色の差よりも明暗のまとまりが読みやすくなります。"],
 ["余白","space",5,98,"狭い","広い","旅人の周囲を広く空けると、人物のしぐさから港の広がりへ注意が移ります。"],
 ["姿勢","p","P-003","P-012","直立","前傾","肩と足の位置を見比べてください。上体が足元からずれると、次の一歩を予感させます。"],
 ["奥行き","haze","thin","dense","薄い霞","濃い霞","遠景の明暗差だけを弱めると、輪郭のはっきりした旅人が手前に浮かびます。"],
 ["画面占有率","occupancy","small","large","小さい","大きい","背景の尺度は同じです。人物が小さいと建物の高さが、大きいと人物の姿勢が際立ちます。"]
];
export function setupStudies(root,current,change,stop,signal){
 const dialog=document.createElement("dialog");
 dialog.className="field-study";
 dialog.setAttribute("aria-label","埠頭の旅人で一条件を比べる");
 dialog.innerHTML=`<section class="study-title"><strong>埠頭の旅人</strong><select aria-label="比較する条件">${studies.map(([name],i)=>`<option value="${i}">0${i+1}　${name}</option>`).join("")}</select><button>閉じる</button></section>
 <canvas width="1440" height="960" role="img"></canvas>
 <div><button></button><button></button></div><p></p><button></button>`;
 root.append(dialog);
 const select=dialog.querySelector("select"),canvas=dialog.querySelector("canvas");
 const [close,a,b,apply]=dialog.querySelectorAll("button");
 let patch;
 function show(side){
  const [name,key,left,right,labelA,labelB,note]=studies[select.selectedIndex];
  patch={[key]:side?right:left};
  const s={...STUDIO_DEFAULT,...patch};
  paintStudio(canvas,s,{study:true});
  canvas.setAttribute("aria-label","埠頭の旅人・"+(side?labelB:labelA));
  [a,b].forEach((button,i)=>{
   button.textContent=(i?"B　":"A　")+(i?labelB:labelA);
   button.setAttribute("aria-pressed",String(i===side));
  });
  dialog.querySelector("p").textContent=note;
  apply.disabled=key==="p"&&!studioIsPerson(current());
  apply.textContent=apply.disabled?"人物の題材で反映できます":"今の案に"+name+"だけ反映　↗";
 }
 root.querySelector("#openStudy").onclick=()=>{stop();show(0);dialog.showModal()};
 select.onchange=()=>show(0);
 a.onclick=()=>show(0);
 b.onclick=()=>show(1);
 close.onclick=()=>dialog.close();
 apply.onclick=()=>{change(patch);dialog.close()};
 signal.addEventListener("abort",()=>dialog.remove(),{once:true});
}
