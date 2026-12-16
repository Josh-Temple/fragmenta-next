import { studioIsPerson, studioException } from "./schema.mjs";

// The press: all plates are drawn locally. Logical units: height 800; x follows the film gate.
// The distant planes use a pinhole projection. The actor, prop and lighting are cut-paper studies.
const inks = {
 ferry: ["#0a171c","#24414a","#57797b","#adc0ad","#e8d4a6","#fff4ce","#db381f"],
 moss: ["#0b2421","#184d42","#376e59","#7d9a75","#d2d8ae","#fff8d3","#f8ae24"],
 night: ["#0c1224","#1a2847","#40557e","#858cbb","#dfa3a9","#ffddae","#fa544c"],
 sand: ["#171c31","#253a59","#375d83","#8da5b3","#dfbe93","#f8eac9","#bf3926"],
 mono: ["#101517","#243033","#565e61","#979ea1","#ced2ce","#faf9f2","#555d61"],
};
const finishPaper = {
 minimalism:["#111c22","#eee8d3","#cf351a"],swiss:["#191810","#f2ead9","#cf2b19"],
 bauhaus:["#141b21","#e7d3ad","#d5391e"],editorial:["#171835","#f0dfa9","#cb4b32"],
 scandinavian:["#10353e","#f7ebd5","#c8673b"],constructivism:["#100f12","#dfceab","#d3331d"],
 brutalism:["#151819","#c6c5b9","#df4721"],"neo-brutalism":["#121629","#f8e77b","#e34459"],
 memphis:["#1d2543","#f9dfad","#fa6f81"],maximalism:["#180e2d","#edc38e","#e12c52"],
 postmodern:["#251629","#d6a4b6","#fe5c23"],flat:["#08213a","#f7e4bb","#d93622"],
 glass:["#163044","#aad6dc","#fd7646"],neumorphism:["#31434b","#c6dbdb","#d86842"],
 skeuomorphism:["#291e1d","#ceb994","#b43524"],claymorphism:["#1a2951","#f7c0ac","#ee4b52"],
 "art-deco":["#0c2226","#dbc995","#a5552d"],y2k:["#1e164c","#e5b9eb","#fa4d98"],
 vaporwave:["#1e1944","#ffbbab","#eb4c93"],"retro-futurism":["#0c152a","#eab57d","#f13c28"],
 "pixel-art":["#161929","#dfc174","#df3b23"],cyberpunk:["#0c1223","#6297a5","#fe4666"],
 organic:["#102c28","#d0d49b","#bb6b32"],"wabi-sabi":["#1d231d","#d0c6a5","#964128"],
};
export function mixInk(a,b,f){
 const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16);
 return "#"+[16,8,0].map(s=>Math.round(((n>>s)&255)*(1-f)+((m>>s)&255)*f).toString(16).padStart(2,"0")).join("");
}
export function studioInks(s) {
 const base=baseInks(s);
 if(!s.chroma)return base;
 const factor=s.chroma==="rich"?1.48:.18;
 return base.map(hex=>{
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const gray=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  return "#"+rgb.map(c=>Math.max(0,Math.min(255,Math.round(gray+(c-gray)*factor))).toString(16).padStart(2,"0")).join("");
 });
}
function baseInks(s) {
 const arr=s.palette==="custom" ? [s.customInk,s.customPaper,s.customAccent] : !s.palette&&finishPaper[s.finish];
 if(!arr || !arr.every(Boolean))return inks[s.palette] || inks.ferry;
 const [a,b,c]=arr;
 return [a,mixInk(a,b,.18),mixInk(a,b,.39),mixInk(a,b,.68),b,mixInk(b,"#fffdec",.65),c];
}
export function studioAspect(s) {
 const [a,b]=(s.aspect||"3:2").split(":").map(Number);return a/b;
}
function randomPress(seed=13){
 let n=seed;
 return ()=>((n=(n*16807)%2147483647)/2147483647);
}
const cameraNumbers={ "A-019":21, "A-020":45, "A-021":135 };
export function focal(s){return s.lens || cameraNumbers[s.a] || 42}
function frameParams(s,w) {
 const {c,a}=s;
 const map={
  "C-001":[2/3,1], "C-002":[.5,1.06], "C-003":[.5,1], "C-004":[.735,.90],
  "C-005":[.44,.93], "C-006":[.5,.97], "C-007":[.5,.87], "C-008":[.635,.85],
  "C-009":[.35,.87], "C-010":[.46,.84], "C-011":[.56,.91], "C-012":[.618,.90],
  "C-013":[.67,1.12], "C-014":[.765,.49], "C-017":[.37,.45], "C-020":[.32,.84],
  "C-021":[.5,.88], "C-022":[.72,.79], "C-023":[.862,1.06], "C-025":[.56,1.05],
  "C-027":[.59,.9], "C-028":[.52,.92], "C-029":[.635,1.02], "C-037":[.465,.82],
  "C-040":[.355,.79], "C-041":[.6,.74], "C-049":[.48,1.36], "C-054":[.54,1.07],
  "C-056":[.58,1.12], "C-061":[.675,1], "C-065":[.51,1], "C-067":[.648,.84],
  "C-068":[.5,.93], "C-070":[.7,.9], "C-072":[.578,.97], "C-088":[.71,.81],
 };
 const [tx,z]=map[c] || [.575,.96];
 let y=430,roll=c==="C-056"?-.195:c==="C-005"?-.065:0;
 if (c==="C-040")y=260;
 if (c==="C-054")y=590;
 y=({"A-007":342,"A-008":575,"A-009":690,"A-010":217,"A-011":-65,"A-012":648,"A-017":383,"A-018":366})[a] ?? y;
 if(c==="C-040"&&a)y-=126;
 if(c==="C-054"&&a)y=Math.min(670,y+94);
 if(a==="A-024")roll=-.214;
 const zoom=({"A-001":.156,"A-002":1.02,"A-003":1.89,"A-004":2.84,"A-005":5.41,"A-006":11.3,"A-009":1.21,"A-010":.85,"A-011":.72,"A-012":.97,"A-017":.79})[a] || 1;
 const dim=1.28-(s.space??42)*.0067;
 const widthLimit=studioIsPerson(s)?(s.p==="P-014"||s.p==="P-015"?w*.84:w*1.12):w*.66;
 let size=Math.min(widthLimit,461*z*dim)*zoom;
 if(a==="A-001")size=Math.max(size,Math.min(w*.23,studioIsPerson(s)?94:145));
 size*=s.occupancy==="small"?.48:s.occupancy==="large"?1.24:1;
 let x=w*(tx+(w<800&&c!=="C-001"?(.5-tx)*.28:0));
 const direction=c==="C-023"?1:x>w*.555?-1:1;
 const bottom=studioIsPerson(s) ? (c==="C-001"?Math.min(744,800/3+size*.88):670) : 621;
 // In a 9:16 full-body shot, an extended stride can put the back foot outside
 // the gate even though the torso is on the correct third. Keep that anchor
 // and restrict the scale using projected joints, including the camera roll.
 if(a==="A-002"&&s.aspect==="9:16"&&studioIsPerson(s)){
  const rig=travelerRig(s), unit=rig.id===14?310:340;
  const co=Math.cos(roll),si=Math.sin(roll);
  const ox=w/2+(x-w/2)*co-(bottom-400)*si;
  const oy=400+(x-w/2)*si+(bottom-400)*co;
  const guard=(offset,radius,room)=>{
   if(offset+radius>0)size=Math.min(size,(room-9)*unit/(offset+radius));
  };
  for(const [key,radius] of Object.entries({head:42,sa:20,sb:20,ea:16,eb:16,wa:22,wb:rig.id===16?112:22,ka:18,kb:18,footA:32,footB:32})){
   const u=rig[key][0]*direction,v=rig[key][1]-340;
   const dx=u*co-v*si,dy=u*si+v*co;
   guard(dx,radius,w-ox);guard(-dx,radius,ox);
   guard(dy,radius,800-oy);guard(-dy,radius,oy);
  }
 }
 let anchor=bottom;
 if(zoom>1.25){
  if(studioIsPerson(s)){
   const [cx,cy]=travelerRig(s).head;
   const u=size/(s.p==="P-014"?310:340);
   const faceY=a==="A-006"?382:a==="A-005"?304:175;
   x-=cx*u*direction;
   anchor=faceY+(340-cy)*u;
  }else {
   anchor=400+size*(a==="A-006"?(s.scene==="cape"?.647:.85):a==="A-005"?.61:.43)+(s.scene==="cape"?44:0);
  }
 }
 if(a==="A-011")anchor=470;
 if(a==="A-001")anchor=644;
 return {x,y,size,bottom:anchor,roll,direction};
}
function staged(s,w,t) {
 const ini=frameParams(s,w);
 const {movement,end,tempo}=s;
 if(t===0) return ini;
 const v=tempo==="in"?t*t:tempo==="out"?1-(1-t)**2:tempo==="ease"?t*t*(3-2*t):t;
 const fin=end?frameParams({...s,c:end},w):ini;
 const view={direction:ini.direction};
 // Keep the actor’s orientation throughout; a camera crossing is not a turn.
 for(const k of ["x","y","size","bottom","roll"])view[k]=ini[k]+(fin[k]-ini[k])*v;
 view.x+=({"left":.18,"right":-.18}[movement]||0)*w*v;
 view.size*=1+({"push":.36,"pull":-.29}[movement]||0)*v;
 view.y-=movement==="rise"?206*v:0;
 return view;
}
function pressPen(ctx) {
 const fill=(color,...points)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
  ctx.closePath();ctx.fill();
 };
 const line=(color,width,...points)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
  ctx.stroke();
 };
 const box=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const oval=(color,x,y,r,ry=r)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,Math.PI*2);ctx.fill();
 };
 const tint=(a,b,y0,y1)=>{
  const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;
 };
 const svg=(color,d)=>{ctx.fillStyle=color;ctx.fill(new Path2D(d))};
 return {fill,line,box,oval,tint,svg};
}
function mountain(p,r,base,height,x0,width,color,shift=0){
 const points=[x0,base+20];
 for(let i=0;i<=60;i++){
  const x=x0+i*width/60;
  const y=base-height*(.41+.2*Math.sin(i*.48+shift)+.13*Math.cos(i*.79+1.7*shift)+r()*.17);
  points.push(x,y);
 }
 p.fill(color,...points,x0+width,base+20);
}
function birds(ctx,p,x,y,size,color){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 for(const [u,v,k] of [[0,0,1],[56,-18,.62],[-37,-29,.51],[-79,3,.32]]){
  ctx.save();ctx.translate(u,v);ctx.scale(k,k);
  p.svg(color,"M-28 -4Q-13 -7 -1 2Q6 -10 27 -11Q8 -6 1 7L-7 4Q-13 -1 -28 -4Z");
  ctx.restore();
 }
 ctx.restore();
}
function portCrane(ctx,p,x,y,scale,color,mirror){
 ctx.save();ctx.translate(x,y);ctx.scale(scale*mirror,scale);
 p.fill(color,-25,0,-5,-125,11,-125,12,-85,-10,0);
 p.fill(color,31,0,3,-124,11,-125,44,0);
 p.line(color,4,-15,-46,33,-46);
 p.fill(color,-63,-121,40,-130,175,-187,177,-183,40,-119,-63,-111);
 p.fill(color,-53,-118,-51,-99,-19,-99,-18,-118);
 p.line(color,4,-18,-124,-2,-182,15,-127);
 p.line(color,1.4,-59,-121,-2,-182,169,-184);
 p.line(color,1,143,-172,143,-96,149,-91,149,-175);
 p.box(color,139,-95,13,7);
 ctx.restore();
}
function ferry(ctx,p,x,y,q,col,reflect=true){
 const [K,N,M,L,P,H,R]=col;
 ctx.save();ctx.translate(x,y);ctx.scale(q,q);
 p.fill(K,-173,-30,187,-38,161,1,-140,1);
 p.fill(R,-154,-12,172,-12,165,-4,-147,-4);
 p.fill(H,-146,-26,-132,-66,121,-71,155,-34);
 p.fill(N,-138,-34,-136,-48,138,-52,148,-34);
 p.fill(H,-64,-68,-62,-89,75,-91,106,-70);
 p.fill(K,-72,-89,80,-92,86,-88,-72,-85);
 for(let j=0;j<14;j++)p.box(N,-122+j*18,-61-j*.3,11,6);
 for(let j=0;j<5;j++)p.box(N,84-j*17,-84,10,8);
 p.fill(K,-55,-88,-67,-120,-33,-120,-22,-89);
 p.fill(R,-61,-109,-59,-102,-26,-102,-28,-109);
 p.line(K,2,33,-92,33,-142);
 p.line(K,2,22,-129,49,-129);
 p.line(K,1,-110,-68,33,-130,138,-59);
 p.fill(R,33,-143,59,-139,34,-135);
 p.line(K,1.2,-126,-65,-126,-80,-50,-80);
 for(let j=0;j<12;j++)p.oval(P,-115+j*19,-20,2);
 if(reflect){
  p.fill(N,-128,5,166,5,27,11,142,13,52,19,-104,16,-61,11);
  p.box(K,-85,23,143,2);p.box(N,-121,26,67,1);
 }
 ctx.restore();
}
function lightHouse(ctx,p,x,y,q,col){
 const [K,N,M,L,P,H,R]=col;
 ctx.save();ctx.translate(x,y);ctx.scale(q,q);
 p.fill(K,-70,0,-51,-49,-31,-56,-22,-198,29,-198,35,-58,61,-52,70,0);
 p.fill(H,-55,-8,-37,-50,-23,-50,-17,-198,11,-198,14,-55,32,-43,35,-8);
 p.fill(R,-19,-159,12,-159,13,-121,-23,-121);
 p.fill(R,-25,-85,14,-85,14,-58,-28,-58);
 p.box(K,-38,-210,78,11);p.box(K,-31,-199,63,8);
 p.box(K,-20,-242,43,34);p.box(H,-17,-237,24,25);p.box(R,-2,-236,7,24);
 p.fill(K,-28,-241,1,-263,30,-241);
 p.line(K,3,0,-260,0,-277);
 p.line(K,1.5,-41,-211,-41,-226,41,-226,41,-206);
 for(let i=-39;i<43;i+=10)p.box(K,i,-226,1.6,18);
 for(let j=0;j<3;j++)p.box(K,-9,-175+j*44,5,10);
 p.box(K,-19,-45,18,37);
 ctx.restore();
}
function skyline(ctx,p,v,r) {
 const {w,s,y,x,scale,col,sunX,vanish}=v, [K,N,M,L,P,H,R]=col;
 const city=s.scene==="city", sparse=["minimalism","swiss","flat"].includes(s.finish)||s.c==="C-014";
 const dense=city||s.c==="C-020"||s.c==="C-017";
 const contrast=s.c==="C-025"||s.light==="back";
 // Pinhole projection at a fixed actor magnification. Larger f narrows the angular field;
 // as the camera retreats, planes behind the actor grow relative to the subject.
 const z=scale;
 const xx=(u)=>vanish+(u-vanish)*z;
 if(y<0)return;
 if(!sparse){
  mountain(p,r,y+10,155*z,-w,3*w,mixInk(L,P,.31),.4);
  mountain(p,r,y+10,95*z,-w,3*w,L,1.4);
 }
 const shades=s.a==="A-023"?[M,K]:contrast?[mixInk(M,P,.63),mixInk(M,P,.32)]:[M,N];
 for(let layer=0;layer<(sparse?1:2);layer++){
  const q=layer===0?.65:1;
  const color=shades[layer];
  const start=vanish+(Math.min(-110,xx(-110))-vanish)/z;
  let i=0;
  for(let u=start;xx(u)<w+130;){
   const bw=(city?31:22)+r()*(city?94:47), bx=xx(u);
   const dist=Math.abs((bx-x)/w);
   let height=(26+r()*54)*(dense?4.7:1)*z*q;
   if(dense)height*= Math.min(1,dist*3.7+.13);
   if(contrast && dist<.18)height*=.26;
   if(s.c==="C-020"&&bx<w*.52)height*=.15;
   if(s.c==="C-021")height=120*z;
   if(s.c==="C-022")height=(Math.abs(bx-x)<90?48:138)*z;
   const by=y-height,ww=bw*z+1;
   p.box(color,bx,by,ww,height+3);
   if(!sparse && height>18){
    const inset=ww*.18;
    p.box(color,bx+inset,by-9,ww*.34,9);
    if(i%4===0){
     p.box(color,bx+inset,by-36,1.5,36);
     p.box(R,bx+inset-1,by-36,4,3);
    }
    p.fill(mixInk(color,P,.22),bx,by,bx+inset,by+inset*.48,bx+inset,y,bx,y);
    if(city || s.c==="C-017"){
     for(let yy=by+12;yy<y-6;yy+=15*z){
      if(r()>.6)p.box(r()>.75?R:L,bx+inset+4,yy,ww*.56,2.5*z);
      else for(let j=1;j<4;j++)if(r()>.58)p.box(P,bx+inset+j*ww*.14,yy,ww*.085,3*z);
     }
    }else for(let j=1;j<4;j++)if(r()>.54)p.box(P,bx+j*ww*.2,by+9,ww*.12,4);
   }
   u+=bw-.6;i++;
  }
 }
 if(!sparse&&!city){
  portCrane(ctx,p,xx(w*.095),y,.99*z,shades[1],1);
  portCrane(ctx,p,xx(w*.25),y,.64*z,shades[1],1);
  portCrane(ctx,p,xx(w*.864),y,.56*z,shades[1],-1);
 }
 p.box(K,-w,y-2,3*w,7);
 p.box(L,-w,y+5,3*w,3);
 if(!city && !sparse && y<620){
  const sx=xx(x>w*.53?w*.305:w*.715);
  ferry(ctx,p,sx,y+Math.max(23,(654-y)*.28),Math.min(w/1400,.69)*(.72+z*.28),col);
 }else if(city){
  // Street canyon. Project the lane edges back to the common horizon.
  for(const sign of [-1,1]){
   const edge=sign<0?0:w, span=w*(Math.abs(edge-x)<w*.25?.045:sparse?.12:.19);
   ctx.save();ctx.translate(edge,y);ctx.scale(-sign,1);
   p.box(K,-w,-930,w+span*.65,1040);
   p.fill(N,span*.65,-800,span,-y*.76,span,52,span*.65,110);
   for(let j=1;j<(sparse?4:16);j++){
    const h=-j*39;
    p.fill(j%5?M:H,span*.65,h,span,h*.62,span,h*.62+4,span*.65,h+7);
   }
   if(!sparse){
    if(span<w*.1){ctx.restore();continue}
    p.box(R,span*.42,-263,25,146);
    for(let j=0;j<4;j++)p.box(H,span*.42+6,-249+j*32,13,17);
   }
   ctx.restore();
   p.fill(N,vanish,y,edge,y+125,edge,y+350);
   p.line(sign<0?R:H,3,vanish,y,edge,y+180);
  }
  p.line(K,9,-120,y+57,w+150,y-7);
  p.line(R,4,-120,y+64,w+150,y);
  for(let i=0;i<12;i++){const u=i*w/11;p.box(K,u,y+58-u/w*66,8,478)}
 }
 if(!sparse&&!city)birds(ctx,p,sunX+77,Math.max(32,y-290),.69,N);
}
function sunAndWater(ctx,p,v,r){
 const {w,s,col,y,x,sunX,sunY,sunR}=v;
 const [K,N,M,L,P,H,R]=col;
 const dark=s.light==="low"||s.c==="C-065"||s.finish==="cyberpunk";
 const flat=s.art==="flat"||s.light==="flat"||s.finish==="flat";
 const night=s.palette==="night"||s.finish==="vaporwave"||s.finish==="cyberpunk"||s.scene==="city";
 const sky=dark?N:night?N:mixInk(M,L,.42);
 const glow=dark?M:night?mixInk(P,R,.12):P;
 p.box(flat?glow:p.tint(sky,glow,15,Math.max(170,y-48)),-w,-680,3*w,2040);
 if(s.a==="A-011")return;
 if(!flat && s.finish!=="minimalism")for(let i=0;i<12;i++){
  const u=r()*w, h=r()*Math.max(150,y*.63)+50;
  p.fill(mixInk(sky,glow,.2+.55*(h/Math.max(y,200))),u-110,h+1,u+100*r(),h-6,u+171,h);
 }
 const sunColor=(s.c==="C-070"||s.finish==="constructivism"||s.finish==="bauhaus"||s.finish==="postmodern")?R:H;
 if(s.c==="C-025"||s.c==="C-067"||s.c==="C-068"||s.light==="back"){
  const flare=ctx.createRadialGradient(x,sunY,sunR*.44,x,sunY,sunR*1.88);
  flare.addColorStop(0,H);flare.addColorStop(1,H+"00");p.oval(flare,x,sunY,2*sunR);
 }
 if(s.light!=="front"&&(s.scene!=="city"&&s.scene!=="cape"||s.c==="C-068"||s.finish==="retro-futurism"||s.finish==="vaporwave")&&!["swiss","bauhaus","memphis","maximalism","flat","neumorphism","skeuomorphism","organic","wabi-sabi","y2k","postmodern","claymorphism","neo-brutalism","art-deco","scandinavian"].includes(s.finish)||s.light==="back"||s.c==="C-025")p.oval(sunColor,sunX,sunY,sunR);
 if(s.finish==="retro-futurism"||s.finish==="vaporwave"){
  for(let j=0;j<9;j++){
   const d=sunR*j*.108,b=Math.sqrt(sunR**2-d*d);
   p.box(mixInk(R,sky,j*.11),sunX-b,sunY+d,2*b,j+1.2);
  }
 }
 if(s.c==="C-007")for(let j=0;j<24;j++){
  const theta=Math.PI*j/12;
  p.line(H,4,x+Math.cos(theta)*100,y-70+Math.sin(theta)*100,x+Math.cos(theta)*1800,y-70+Math.sin(theta)*1800);
 }
 if(!flat&&s.finish!=="minimalism")for(let i=0;i<17;i++){
  const u=r()*w,hh=40+r()*Math.max(100,y-155),ww=50+r()*240;
  p.fill(i%3===1?L:P,u-ww*.8,hh+1,u+ww*.5,hh-1,u+ww,hh+2,u-ww/4,hh+3);
 }
 p.box(flat?M:p.tint(L,N,y,842),-w,y,3*w,1150);
 if(s.scene==="city")return;
 if(s.scene==="harbor"&&!flat){
  const ripple=randomPress(23);
  for(let j=0;j<44;j++){
   const a=ripple(),u=sunX+(ripple()-.5)*(48+180*a);
   p.box(j%4?P:H,u,y+8+a*168,6+ripple()*57,1+a*2);
  }
 }
 const small=s.finish==="minimalism"?32:170;
 for(let i=0;i<small;i++){
  const a=8+r()*Math.max(80,810-y), b=r()*w*1.4-w*.2;
  const brite=Math.abs(b-sunX)<(sunR*.55+a*.24);
  const j=2+r()*72;
  p.fill(brite?(i%9===0?R:H):i%2?M:L,b,y+a,b+j*.35,y+a-1.7,b+j,y+a,b+j*.42,y+a+1+a*.004);
 }
}

// The same two-bone solver sets the bend direction for knees and elbows.
// The moving end stays fixed in the picture; lengths are projected (not biomechanical data).
function bendAt(a,b,upper,lower,sign) {
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(.01,Math.hypot(dx,dy));
 const u=Math.min(upper,Math.max(0,(upper*upper-lower*lower+d*d)/(2*d)));
 const h=Math.sqrt(Math.max(0,upper*upper-u*u))*sign;
 return [a[0]+(dx*u+dy*h)/d,a[1]+(dy*u-dx*h)/d];
}
function forwardJoint([x,y],a,len){return [x+Math.sin(a)*len,y-Math.cos(a)*len]}
function travelerRig(s,phase=0) {
 const id=Number((s.p||"P-000").slice(2)), side=[5,6,11,12,13,14,15,17].includes(id) || s.a==="A-015";
 let hx=0,hy=168,angle=0,neck=0,slant=0,hipTilt=0,sw=side?12:32,hw=side?8:16;
 let footA=[-24,329],footB=[25,329],knees=null,step=[0,0],sleeveA,sleeveB,hands,frontArm=1,lean=0;
 let face=s.a==="A-016"?"back":s.a==="A-013"?"front":side?"side":"quarter",turn=1;
 switch(id){
  case 1: hx=-11; angle=.105; slant=6; hipTilt=-6;footA=[-18,329];footB=[39,329];neck=-.02;break;
  case 2: hx=-18;angle=.26;neck=-.34;slant=13;footB=[12,329];break;
  case 3: sw=37; footA=[-63,329];footB=[64,329];hands=[[-45,156],[45,155]];slant=-3;break;
  case 4: hx=-22;angle=-.21;lean=1;footA=[-19,329];footB=[49,329];hands=[[-30,147],[11,158]];break;
  case 5: hx=-22;hy=231;angle=.16;footA=[82,329];footB=[94,179];knees=[[52,245],[46,159]];hands=[[-54,206],[72,195]];break;
  case 6: hx=-24;hy=240;angle=-.34;footA=[58,329];footB=[133,262];knees=[[45,250],[42,224]];hands=[[-51,237],[10,222]];break;
  case 7: sw=27;angle=.1;face="side";turn=-1;slant=-8;neck=.11;footA=[-38,329];break;
  case 8: sw=20;angle=-.08;face="quarter";turn=-1;slant=-4;hipTilt=6;hands=[[-42,158],[44,148]];break;
  case 9: sw=33; hands=[[-84,148],[90,142]];sleeveA=[-61,103];sleeveB=[65,104];footA=[-55,329];footB=[42,329];break;
  case 10: angle=.1;neck=.27;sw=28;hands=[[31,92],[-9,98]];footA=[-13,329];footB=[11,329];break;
  case 11: angle=-.25;neck=-.43;hands=[[-55,169],[8,167]];footA=[-39,329];break;
  case 12: angle=.43;neck=-.21;hands=[[8,163],[48,180]];footB=[69,329];knees=[[-10,245],[58,247]];break;
  case 13: angle=.12;hy=181;footA=[-85,323];footB=[79,327];knees=[[-28,251],[59,244]];step=[.39,-.12];hands=[[68,164],[-51,161]];break;
  case 14: {
   angle=.62;hy=192;neck=-.35;slant=-5;footA=[-141,296];footB=[74,322];
   knees=[[-69,255],[84,216]];step=[1.17,.38];
   hands=[[-45,174],[134,76]];sleeveA=[-8,107];sleeveB=[103,129];frontArm=0;
   break;
  }
  case 15: hy=125;angle=.35;neck=-.28;footA=[-144,214];footB=[107,257];knees=[[-61,203],[82,157]];step=[.9,.93];hands=[[-60,105],[126,62]];break;
  case 16: angle=.18;neck=-.18;sw=31;hands=[[-67,136],[72,58]];sleeveB=[78,90];footA=[-45,329];footB=[48,329];break;
  case 17: hy=222;angle=.69;neck=-.48;footA=[-95,329];footB=[77,329];knees=[[-3,291],[91,249]];hands=[[105,183],[51,223]];break;
  case 18: angle=-.16;slant=-12;turn=-1;hipTilt=7;sw=24;hands=[[-96,93],[75,94]];footA=[-58,329];footB=[35,319];step=[0,.61];break;
  case 19: face="front";sw=35;neck=-.09;hands=[[-46,169],[44,166]];break;
  case 20: angle=.08;neck=.09;hands=[[16,126],[29,53]];sleeveB=[44,112];break;
  case 21: face="back";hands=[[-4,179],[6,175]];slant=-3;footA=[-36,329];footB=[11,329];break;
  case 22: sw=34;hands=[[-27,157],[26,156]];sleeveA=[-56,110];sleeveB=[55,104];slant=-7;break;
  case 23: sw=31;neck=.11;hands=[[-41,161],[28,33]];sleeveB=[67,95];break;
  case 24: hy=170;hands=[[-48,-22],[58,-24]];sleeveA=[-49,19];sleeveB=[44,22];neck=-.28;break;
 }
 if(s.a==="A-015")sw=Math.min(14,sw);
 if(s.a==="A-014")sw=Math.min(26,sw);
 if(s.a==="A-016")face="back";
 if(s.a==="A-013")face="front";
 if(phase>0 && [13,14].includes(id)){
  // A short preparatory motion at the spine, not a locomotion simulation.
  angle+=Math.sin(phase*Math.PI*2)*.04;
 }
 const hip=[hx,hy],shoulder=forwardJoint(hip,angle,101);
 const head=forwardJoint(shoulder,angle+neck,39);
 const [sx,sy]=shoulder,ha=[hx-hw,hy-hipTilt],hb=[hx+hw,hy+hipTilt];
 const sa=[sx-sw,sy-slant],sb=[sx+sw,sy+slant];
 const [wa,wb]=hands || [[sx-sw-10,sy+93],[sx+sw+13,sy+90]];
 const bend=(j,f,sign)=>bendAt(j,f,82,82,sign);
 const [ka,kb]=knees || [bend(ha,footA,side?1:-1),bend(hb,footB,1)];
 const ea=sleeveA||bendAt(sa,wa,50,48,-1),eb=sleeveB||bendAt(sb,wb,50,48,1);
 return {id,hip,shoulder,head,ha,hb,sa,sb,ka,kb,ea,eb,wa,wb,footA,footB,angle,neck,step,turn,face,frontArm,lean,side};
}
function traveler(ctx,p,v,t) {
 const {s,col,x,size,bottom,w}=v;
 const [K,N,M,L,P,H,R]=col;
 const rig=travelerRig(s,t);
 const {id,hip,shoulder,head,sa,sb,ha,hb,ka,kb,ea,eb,wa,wb,footA,footB,step,angle,neck,turn,face,frontArm,lean,side}=rig;
 const [sx,sy]=shoulder,[hx,hy]=hip,sw=(sb[0]-sa[0])/2;
 const reverse=s.light==="reverse",rim=s.light==="back"||s.c==="C-068",shadow=s.c==="C-025"||s.c==="C-061",facing=v.direction;
 const mid=shadow?K:s.light==="front"?M:rim?mixInk(N,K,.38):N, shine=shadow?K:rim?H:s.light==="flat"?N:M;
 const shade=shadow?K:mixInk(K,R,.32),skin=shadow?K:rim?M:mixInk(P,R,.32);
 const scale=size/(id===14?310:340);
 ctx.save();ctx.translate(x,bottom);ctx.scale(scale*facing,scale);
 if (s.a==="A-011"){
  p.fill(K,-39,0,66,-3,312,226,51,84,-122,45);
  ctx.save();ctx.scale(1,.44);p.oval(K,0,-48,67,104);
  p.box(N,-55,-122,88,112);p.fill(R,-6,-44,-142,-77,-113,-84,-182,-105,-49,-78,19,-91);
  p.oval(K,0,-95,68,57);p.oval(M,0,-99,41,35);p.oval(K,-6,-93,39,35);
  p.line(L,2,-38,-97,-35,-114,-6,-132);ctx.restore();ctx.restore();return;
 }
 if(s.light!=="flat"){
  const d=s.light==="front"?0:reverse?-1:1;
  p.fill(K,-35,-5,44,-3,170*d,18,367*d,53,264*d,56,119*d,28,-45,8);
  for(const [fx,fy] of [footA,footB]) if(fy>313)p.fill(K,fx-11,-2,fx+12,-2,139*d,27,109*d,25);
  p.oval(K,3,0,Math.max(61,Math.abs(footA[0])),5);
 }
 ctx.translate(0,-340);
 if(lean) {
  p.fill(K,-150,68,-78,80,-74,340,-150,340);
  p.box(M,-83,80,7,258);p.box(R,-92,121,16,8);
 }
 if(id===5||id===6){
  p.fill(N,-103,248,27,248,37,340,-111,340);
  p.fill(M,-103,247,31,247,18,238,-95,238);
  p.fill(N,-106,255,-90,264,-91,338,-110,338);
  if(id===5){p.fill(N,83,190,131,191,151,340,75,340);p.box(L,73,189,67,5)}
  else p.fill(K,-102,240,-121,132,-105,129,-87,238);
 }
 // Lofts following each projected bone keep widths under control and avoid wireframe joints.
 const cloth=(a,b,top,toe,lit,trim=0)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(-dx,dy));
  p.fill(K,-top,-5,top,-5,top*.92,len*.41,toe,len+3,0,len+toe*.7,-toe,len+3,-top*1.08,len*.47);
  if(lit){
   p.fill(mid,-top,-5,top*.62,-5,top*.1,len*.46,toe*.34,len-10,-toe*.93,len+1,-top*1.08,len*.47);
   p.fill(shine,-top,-5,-top*.36,9,-top*.78,len*.45,-toe*.94,len*.78,-top*1.08,len*.47);
   p.fill(K,-top*.91,len*.73,toe*.26,len*.6,-toe*.48,len*.76);
   if(trim&&!shadow)p.box(R,-toe,len-14,toe*1.6,4);
  }
  ctx.restore();
 };
 const boot=(a,tilt,flip)=>{
  ctx.save();ctx.translate(...a);ctx.rotate(tilt);if(flip)ctx.scale(-1,1);
  p.fill(K,-10,-10,8,-10,13,-1,26,4,28,11,-10,11);
  p.fill(mid,-8,-9,-3,-9,2,-3,19,3,-7,3);
  p.box(shine,-8,8,31,1.4);ctx.restore();
 };
 const leg=(a,k,f,l,j)=>{
  cloth(a,k,18,13,l);cloth(k,f,13,9,l);boot(f,step[j],j===0&&!side);
 };
 leg(ha,ka,footA,false,0);leg(hb,kb,footB,true,1);
 const arm=(a,e,h,lit,large=false)=>{
  cloth(a,e,14,10,lit);cloth(e,h,11,8,lit,lit);
  const dx=h[0]-e[0],dy=h[1]-e[1];
  ctx.save();ctx.translate(...h);ctx.rotate(Math.atan2(-dx,dy));if(large)ctx.scale(2.75,2.75);
  if(large)p.svg(skin,"M-9 -1L-11 12 -16 21 -14 24 -7 19 -6 34 -3 35 -1 22 1 38 4 37 5 22 8 35 11 34 9 17 14 26 16 24 10 6 6 -3Z");
  else p.fill(skin,-8,-2,6,-2,7,11,2,18,-4,16,-8,11);
  p.fill(shade,-8,-1,2,1,5,10,-5,16,-8,11);
  ctx.restore();
 };
 if(frontArm)arm(sa,ea,wa,false);else arm(sb,eb,wb,false);
 const wind=[13,14,15,18].includes(id),tail=wind?87:48;
 const neckBase=forwardJoint(shoulder,angle,19);
 p.fill(K,sa[0]-11,sa[1]-8,...neckBase,sb[0]+7,sb[1]-9,hx+25,hy-15,hx+34,hy+42,hx+4,hy+34,hx-3,hy+45,hx-tail,hy+(wind?-28:30),hx-28,hy-15);
 p.fill(mid,sa[0]-9,sa[1]-8,...neckBase,sx+6,sy-3,hx-4,hy-28,hx+6,hy+18,hx-29,hy+9,hx-tail,hy+(wind?-28:30),hx-28,hy-15);
 p.fill(K,hx-27,hy-2,hx-12,hy-46,hx-5,hy-29,hx-6,hy+12,hx-tail,hy+(wind?-28:30));
 p.fill(shine,sa[0]-11,sa[1]-8,sx-4,sy-16,sx-10,sy-2,sa[0]+7,sa[1]+5,hx-23,hy-20);
 p.fill(mid,...sb,sx+5,sy+5,hx+15,hy-46,hx+23,hy-22,hx+14,hy-25);
 if(face!=="back" && !shadow && !wind && ![9,10,20,21,24].includes(id)){
  p.line(mixInk(R,K,.44),5,sa[0],sa[1]-5,hx+21,hy-17);
  p.fill(K,hx+1,hy-5,hx+42,hy-19,hx+48,hy+14,hx+9,hy+23);
  p.fill(R,hx+2,hy-8,hx+39,hy-14,hx+41,hy-2,hx+4,hy+5);
  p.box(P,hx+23,hy-5,4,6);
 }
 if(!frontArm)arm(sa,ea,wa,true);else arm(sb,eb,wb,true,id===16);
 if(id===10||id===21||id===20)arm(sa,ea,wa,true);
 if(id===20)arm(sb,eb,wb,true);
 // Bent crown, lower brim and the line of the scarf are separate shapes at every scale.
 p.fill(K,...head,...neckBase,sx+14,sy,sx-17,sy,sx-7,sy-30);
 ctx.save();ctx.translate(...head);ctx.rotate(angle+neck);ctx.scale(turn,1);
 if(face==="front"){
  p.svg(skin,"M-19 -9L18 -9 15 12 7 22 -6 22 -16 12Z");
  p.svg(shade,"M-20 -9L5 -8 0 0 -1 6 3 7 -6 13 0 21 -9 20 -19 10Z");
  p.svg(K,"M-19 -10L18 -11 18 -2 3 -5 1 1 -2 1 -4 -5 -18 0Z M-14 -2L-3 0 -8 3Z M5 0L14 -2 9 3Z M-5 13L6 13 0 15Z");
  p.svg(shadow?K:H,"M-12 0L-5 1 -8 2Z M7 1L13 0 10 2Z");
 }else if(face==="back"){
  p.svg(K,"M-22 -12L17 -13 19 4 13 22 -6 27 -20 15Z");
  p.svg(mid,"M-20 -6L-8 4 -15 13 -5 25 -18 17Z");
 }else{
  p.svg(skin,"M-17 -14L14 -17 18 -3 23 5 18 7 15 19 5 23 -17 11Z");
  p.svg(shade,face==="front"?"M-18 -5L-4 -8 -2 5 2 7 8 17 5 21 -14 13Z":"M-21 -9L-1 -12 7 -1 0 2 8 10 16 12 6 22 -17 13Z");
  p.svg(K,"M-20 -9L16 -11 19 -3 8 -4 2 1 -5 -1 -6 7 -8 17 -21 21 -16 13 -23 9Z");
  p.svg(K,"M5 0L17 -3 12 1 9 2Z M10 10L18 10 12 12Z");
  p.svg(shadow?K:H,"M9 0L15 -2 11 0Z");
  if(face==="front")p.svg(shadow?K:P,"M-11 -2L-5 0 -7 1Z");
 }
 p.svg(K,"M-40 -5L-21 -12 -16 -27 -5 -31 15 -28 21 -10 40 -3 19 -4 -18 -7Z");
 p.svg(mid,"M-20 -12L-16 -27 -5 -30 12 -26 -10 -24 -4 -14Z");
 p.svg(shine,"M-16 -27L-5 -31 13 -28 -9 -27 -18 -18Z M-39 -6L-21 -12 -30 -6Z");
 p.svg(shadow?K:mixInk(R,K,.47),"M-21 -14L20 -13 21 -10 -21 -11Z");
 ctx.restore();
 const scarf=shadow?K:R;
 p.fill(scarf,sx-17,sy-21,sx+13,sy-19,sx+23,sy-8,sx+8,sy-6,sx+11,sy+28,sx-6,sy+2,sx-23,sy-9);
 const windLen=wind?163:106;
 p.fill(scarf,sx-4,sy-13,sx-50,sy-20,sx-windLen*.62,sy-15,sx-windLen,sy-(wind?34:2),sx-windLen*.78,sy-9,sx-windLen*.94,sy+2,sx-49,sy-11,sx-23,sy);
 p.fill(shade,sx-49,sy-11,sx-18,sy-17,sx-23,sy);
 if(rim)p.line(H,2.8,sx-18,sy-21,sa[0]-9,sa[1]-8,hx-32,hy-27,hx-tail,hy+(wind?-28:30));
 if(s.guide==="bones"){
  for(const chain of [[footA,ka,ha,hb,kb,footB],[wa,ea,sa,sb,eb,wb],[hip,shoulder,head]]){
   p.line(H,2.6,...chain.flat());for(const j of chain)p.oval(R,...j,4);
  }
 }
 ctx.restore();
}

function pier(ctx,p,v) {
 const {x,y,w,col,s,vanish,bottom}=v,[K,N,M,L,P,H,R]=col;
 const step= Math.min(655,Math.min(bottom-15*Math.min(1,bottom/680),s.a==="A-011"?-5:y+(.66*(650-y))));
 const jetty=s.c==="C-005"?-.13:s.c==="C-010"?.06:.018;
 const at=(u)=>step+(u-x)*jetty;
 p.fill(s.light==="back"?N:M,-w,at(-w),w*2,at(2*w),w*2,1600,-w,1600);
 p.fill(K,-w,at(-w),w*2,at(2*w),w*2,at(2*w)+6,-w,at(-w)+6);
 p.fill(P,-w,at(-w)+8,w*2,at(2*w)+8,w*2,at(2*w)+10,-w,at(-w)+10);
 for(let j=-10;j<12;j++){
  const u=vanish+(j+.2)*154, d=(s.c==="C-037"||s.c==="C-010")?4.7:2.9;
  p.fill(N,u,at(u)+11,vanish+(u-vanish)*d,965,vanish+(u-vanish)*d+10,965,u+1,at(u)+11);
  if((j%3)===1)p.fill(L,u,at(u)+14,u+35,at(u+35)+14,vanish+(u+3-vanish)*d+68,956,vanish+(u-vanish)*d,956);
 }
 if(s.a==="A-011"){
  p.box(N,-w,0,w*3,800); p.box(M,w*.15,-80,w*.74,1020); p.box(P,w*.19,-80,w*.012,1020);
  for(let i=0;i<9;i++)p.line(K,2,-100,88*i,w+100,88*i);
 }
 p.fill(K,-w,790,w+40,739,w*2,1200,-w,1100);
 p.fill(N,-60,773,w*.3,780,w*.5,800,-60,820);
 const left=x>w*.5, pole=left?w*.045:w*.955;
 if(w>510 && s.finish!=="minimalism" && s.c!=="C-014"){
  for(let i=0;i<2;i++){
   const u=pole+ (left?1:-1)*(i*63);
   if(Math.abs(u-x)<v.size*.5)continue;
   p.box(K,u-11,at(u)-36,22,43); p.box(N,u-17,at(u)-41,34,11);
   p.box(P,u-15,at(u)-41,27,1.8);
  }
 }
}
function cape(ctx,p,v,r){
 const {s,x,w,col,scale,y,bottom,size}=v,[K,N,M,L,P,H,R]=col;
 if(y>=0) {
  mountain(p,r,y,178*scale,-w,3*w,mixInk(P,M,.36),.55);
  mountain(p,r,y,107*scale,-w,3*w,mixInk(P,M,.59),2.11);
 }
 // Lantern beam dissolves into the sea mist.
 const lamp=bottom-44-size*1.28*224/443;
 const dir=x<w*.47?1:-1;
 const beam=ctx.createLinearGradient(x,lamp,x+dir*w*.6,lamp);
 beam.addColorStop(0,H+"dc");beam.addColorStop(1,H+"00");
 if(s.light!=="flat")p.fill(beam,x,lamp-8,x+dir*w*.66,lamp-112,x+dir*w*.66,lamp+61,x,lamp+8);
 const mirror=x<w*.47?-1:1;
 ctx.save();ctx.translate(x,bottom);ctx.scale(mirror,1);
 // Corroded strata run down to the shore. The light always seats on the same ledge.
 const q=size/443,shore=780-bottom;
 for(let i=0;i<2;i++){
  const offset=i===0?-300*q:-88*q;
  p.fill(i===0?N:K,offset-33,33,offset+12,-7,140,-35,198,-63,w*1.5,-91,w*1.5,shore+300,offset-95,shore+10);
 }
 p.fill(M,-318*q,50,-251*q,12,-175*q,-3,-84*q,-33,-112*q,4,-195*q,23,-263*q,21);
 p.fill(L,-184*q,-5,-79*q,-42,150*q,-55,13*q,-27,-95*q,-25);
 for(let i=0;i<32;i++){
  const u=-236*q+r()*w*1.35, h=-9+r()*127;
  p.fill(i%3?N:M,u,h,u+15+r()*57,h-19,u+3,h+4,u-32,h+31);
 }
 if(s.c==="C-005"||s.c==="C-023"){
  for(let i=0;i<9;i++){
   const u=-q*(290+i*55),a=28+Math.sin(i*4)*22;
   ctx.save();ctx.translate(u,a);ctx.scale(.6+i%4*.21,.18+i%3*.22);ctx.translate(-u,-a);
   p.fill(H,u-115,a+26,u-12,a-8,u,a-24,u-23,a-17,u+9,a-45,u+18,a-8,u+52,a+4);ctx.restore();
  }
 }
 const h=-44;
 lightHouse(ctx,p,0,h,q*1.28,col);
 p.fill(K,41*q,-45,43*q,-79,92*q,-106,174*q,-106,201*q,-79,201*q,-47);
 p.fill(P,46*q,-49,46*q,-76,86*q,-99,120*q,-72,118*q,-52);
 p.box(K,63*q,-73,20*q,23);p.box(R,137*q,-70,16*q,9);
 // Windswept pines are built from nested wedge cuts, not a bitmap.
 const tree=(u,h,q,shade)=>{
  ctx.save();ctx.translate(u,h);ctx.scale(q,q);
  p.fill(shade,-8,0,11,0,-5,-78,3,-126,-11,-172,-17,-139,-16,-82);
  for(let j=0;j<6;j++){
   const a=-184+j*20,b=-11-j*3;
   p.fill(shade,b,a,b-22-j*5,a+16,b-13-j*3,a+13,b-34-j*4,a+28,7+j*5,a+21,21+j*7,a+14,3+j*2,a+6);
  }ctx.restore();
 };
 for(let i=0;i<14;i++)tree((218+i*21)*q,-47-i*2,(.45+r()*.67)*q,K);
 for(let i=0;i<8;i++)tree((-92-i*13)*q,-23+i*3,(.18+r()*.39)*q,N);
 for(let i=0;i<6;i++){
  const u=-420*q-r()*w*.5,h=35+r()*95;
  p.fill(i%2?K:N,u-72,h,u-16,h-31,u+5,h-29,u+70,h,u+35,h+8);
  p.fill(P,u-83,h,u+47,h+1,u+91,h-4,u+65,h+6,u-65,h+4);
 }
 p.fill(K,-w*1.7,shore-28,-w*.68,shore-24,-w*.5,shore-10,-w*.39,shore+35,w*1.6,shore+42,w*1.6,shore+470,-w*1.5,shore+470);
 p.fill(N,-w*1.7,shore-34,-w*.62,shore-38,-w*.43,shore+7,-w*.65,shore-14);
 birds(ctx,p,-144*q,-size*.84,.83,N);
 ctx.restore();
}
// Seaside portrait. Keep the visible eye in frame as the shot closes in.
// Pitch is suggested by the horizon and the ear's height relative to the eye.
function portrait(ctx,p,v){
 const {s,x,size,col,bottom}=v,[K,N,M,L,P,H,R]=col;
 const rim=s.light==="back"||s.c==="C-025",right=s.light==="reverse";
 const flat=s.light==="flat"||s.light==="front",skin=rim?N:s.light==="low"?M:right?L:P;
 const shade=flat?skin:rim?K:right?M:mixInk(L,R,.18);
 const q=size/384, close=["A-003","A-004","A-005","A-006"].includes(s.a);
 const pitch=({"A-008":-9,"A-009":-17,"A-010":13,"A-012":-12})[s.a]||0;
 ctx.save();
 ctx.translate(x,close?384:bottom-size*.57);
 ctx.scale(q,q);
 ctx.translate(close?-74:-139,-154);
 // Chignon and nape
 p.oval(K,256,114,56,57);
 p.svg(N,"M253 60Q303 72 309 122Q289 79 253 60M280 148Q302 127 291 101Q295 132 280 148");
 p.svg(R,"M230 92L260 162L250 168L215 98Z");
 p.svg(K,"M55 133C26 42 123 2 192 31C298 61 253 196 192 233L148 248Z");
 p.svg(shade,"M109 220L202 177Q170 288 235 319L126 378Q150 283 109 220");
 p.svg(rim?K:N,"M109 247L181 210L130 298Z");
 // Brow, bridge, lips and chin are cut in one continuous outline.
 const contour="M69 79Q43 116 51 135Q56 145 49 156L27 187Q25 193 45 194L46 204L42 211L47 215L44 220L51 225Q54 230 53 241Q53 257 73 255Q132 249 165 208L189 136L124 63Z";
 p.svg(skin,contour);
 ctx.save();ctx.clip(new Path2D(contour));
 p.svg(shade,"M41 127L126 84L154 150L94 196L118 231L57 258L182 244L209 63L123 40Z");
 p.svg(shade,"M49 137L101 144L56 164L67 148Z M22 187L62 188L41 200Z M46 221L71 216L48 230Z");
 if(!rim){
  p.svg(K,"M56 138L65 130Q87 127 109 143L85 135Z M54 150L94 155L71 153Z M47 190Q56 186 61 190Z");
  p.fill(H,65,152,88,155,68,159);
  p.oval(K,68,155,3.5,4.8);
  p.svg(K,"M59 149Q71 147 93 156L70 153Z");
  p.svg(R,"M40 212L50 207L73 213L46 215L68 215L50 222L42 219Z");
  p.line(K,1.4,41,214,71,213);
  p.svg(right?P:H,"M66 171L107 159L85 176Z");
 }else{
  ctx.strokeStyle=H;ctx.lineWidth=5;ctx.stroke(new Path2D(contour));
 }
 ctx.restore();
 // Swept hair, stray strands and brass pin
 p.svg(K,"M51 115Q91 89 113 84Q121 139 160 168L207 161L206 53L118 38L57 77Z");
 p.svg(N,"M58 86Q132 -10 235 78Q143 29 58 86 M130 81Q161 135 224 141Q164 147 130 81");
 p.svg(K,"M91 81Q85 119 116 151Q81 121 84 82 M65 87Q52 126 12 137Q49 123 58 87");
 p.line(P,2,193,124,302,63);p.oval(R,302,63,7);
 ctx.save();ctx.translate(156,166+pitch);
 p.svg(skin,"M-8 8C4 -36 41 -17 21 15Q-11 56 -8 8");
 p.svg(shade,"M0 5Q12 -18 21 -5Q22 4 10 15L12 5Z");
 p.oval(R,2,28,5);p.line(P,2,2,33,2,67);p.fill(R,2,57,7,69,2,82,-3,69);
 ctx.restore();
 // Continue the coat past the lower edge, including wide shots and camera roll.
 const hem=Math.max(540,(1600-bottom)/q+500);
 p.fill(K,-67,412,363,412,395,545,427,hem,-131,hem,-102,544);
 p.fill(N,-67,412,178,453,68,hem,-123,hem,-88,555);
 p.fill(M,-67,412,-44,429,-73,571,-100,hem,-131,hem,-102,544);
 p.line(N,5,280,402,324,524,352,hem);
 // High collar and layered coat.
 p.svg(K,"M77 325L195 257L240 250L231 304Q351 351 363 412Q173 519 -67 412L71 353Z");
 p.svg(N,"M-67 412L71 353L91 372L184 468Q33 461 -67 412 M141 393L229 308L290 350L248 341Z");
 p.svg(R,"M77 325L195 257L240 250L194 269L76 340Z M81 348L193 277L93 352Z");
 p.line(L,2,109,419,216,318);
 p.oval(P,196,364,9);p.oval(K,196,364,6);
 if(right||rim)p.svg(H,"M239 250L232 304Q346 346 363 412Q342 350 227 307Z");
 ctx.restore();
}
function cameraBackdrop(ctx,p,v){
 const {s,x,y,w,col,size,sunX}=v,[K,N,M,L,P,H,R]=col;
 p.box(s.light==="low"?N:s.art==="flat"?P:p.tint(L,P,0,540),-w,-600,w*3,1850);
 const panel=s.light==="reverse"?w*.77:w*.23;
 p.fill(s.light==="back"?H:M,panel-650,-450,panel+200,-350,panel-192,690,panel-1290,690);
 // Broad studio strip light
 const u=s.light==="reverse"?w*.2:w*.8;
 p.fill(s.light==="low"?M:H,u-72,-500,u+104,-500,u-46,540,u-222,540);
 p.fill(s.light==="low"?M:L,-w,y+36,w*2,y-56,w*2,968,-w,980);
 p.fill(s.light==="low"?K:N,-w,900,w*2,620,w*2,1230,-w,1200);
 if(s.c==="C-007")for(let i=0;i<20;i++){
  let a=i*Math.PI/10;
  p.line(H,3,x,413,x+Math.sin(a)*1900,413+Math.cos(a)*1900);
 }
 if(s.c==="C-021"||s.c==="C-022"||s.c==="C-020"){
  for(let i=0;i<12;i++)if(i!==8||s.c!=="C-022")p.box(N,i*w/12,0,6,s.c==="C-020"?i*34:300);
 }
}
function cameraProp(ctx,p,v) {
 const {s,x,w,bottom,size,col,scale}=v,[K,N,M,L,P,H,R]=col;
 const side=s.a==="A-015",rear=s.a==="A-016",front=s.a==="A-013";
 const q=size/470,ax=front?1:.9;
 const pitch=({"A-008":-.7,"A-009":-1.18,"A-010":.95,"A-011":1.65,"A-012":-.44})[s.a]??.5;
 const depth=(front?0:s.a==="A-014"?119:79)/scale;
 const tilt=34*pitch;
 ctx.save();ctx.translate(x,bottom);ctx.scale(q,q);
 ctx.rotate(s.c==="C-005"?-.08:-.012);
 const near=s.light==="reverse"?-1:1;
 if(s.light!=="flat"){
  const left=side?-105:-168*ax,right=side?128:168*ax;
  p.fill(K,left,-6,right,-6,right+(side?0:depth),Math.max(5,-tilt+3),left,4);
  p.fill(K,left,-4,right,-4,near*600,86,near*277,125,near*31,78);
  p.fill(N,near*373,59,near*923,113,near*330,101);
 }
 // The cloth strap is behind the body and re-emerges along the foreground.
 p.svg(R,"M113 -276C307 -335 292 -95 316 -50S415 0 500 28L462 66C235 42 315 11 270 -113S230 -292 153 -230Z");
 p.svg(K,"M145 -267C289 -298 272 -124 293 -74S335 15 427 38L434 30C318 6 323 -48 300 -108S277 -307 145 -283Z");
 if(side){
  // Orthographic side elevation with two different barrel depths.
  p.box(K,-105,-385,233,385);p.box(N,-92,-337,207,316);
  p.box(L,-105,-383,233,35);p.box(H,-105,-383,233,6);
  p.fill(K,-88,-385,-61,-445,94,-445,111,-385);
  for(const [y,r,d] of [[-258,67,66],[-111,81,92]]){
   p.box(K,-105-d,y-r,d,2*r);
   p.box(M,-105-d,y-r+12,d,16);
   for(let j=6;j<d;j+=7)p.box(N,-105-j,y-r,3,2*r);
   p.box(L,-105-d,y-r,4,2*r);
  }
  p.oval(K,12,-224,61);p.oval(L,12,-224,50);p.oval(K,12,-224,47);
  p.oval(N,12,-224,36);p.oval(R,12,-224,9);
  p.line(M,12,12,-224,65,-118);p.oval(K,65,-118,18);
  ctx.restore();return;
 }
 ctx.scale(ax,1);
 const b=168,t=-384,shift=depth/ax;
 p.fill(K,-b,t,b,t,b,0,-b,0);
 p.fill(N,b,t,b+shift,t-tilt,b+shift,-tilt,b,0);
 p.fill(s.light==="back"?H:M,-b,t,-b+shift,t-tilt,b+shift,t-tilt,b,t);
 p.fill(K,-117,t,-111,-447,76,-447,123,t);
 p.fill(M,-111,-447,76,-447,76+shift*.65,-447-tilt*.5,-111+shift*.65,-447-tilt*.5);
 p.fill(N,76,-447,76+shift*.65,-447-tilt*.5,128+shift*.65,t-tilt*.6,120,t);
 p.box(L,-74,-424,103,19);
 p.box(K,-64,-420,77,11);p.box(P,-70,-421,31,5);
 p.box(P,-b,t+2,b*2,35);p.box(M,-b,t+31,b*2,10);
 p.box(H,-b,t+1,b*2,5);p.box(L,-b,-19,b*2,16);
 p.fill(P,b,t+1,b+shift,t-tilt+1,b+shift,t-tilt+35,b,t+35);
 p.fill(K,b,t+46,b+shift,t-tilt+46,b+shift,-22-tilt,b,-22);
 for(let i=0;i<9;i++)p.line(N,2,b+i*shift/9,t+52-tilt*i/9,b+i*shift/9,-39-tilt*i/9);
 for(let j=0;j<3;j++){
  const u=j===0?-125:j===1?122:-63;
  p.oval(K,u,t-7,19,7);p.box(N,u-19,t-21,38,14);p.oval(P,u,t-21,19,5.5);
  for(let i=-16;i<19;i+=5)p.box(M,u+i,t-15,2,10);
 }
 p.box(N,-b+10,-330,74,302);p.box(N,96,-330,60,302);
 for(let i=0;i<34;i++){
  p.line(M,1,-155,-324+i*8.4,-109,-315+i*8.4);
  p.line(M,1,106,-317+i*8.4,151,-325+i*8.4);
 }
 if(rear){
  p.box(K,-138,-302,272,238);p.box(M,-106,-274,210,180);
  p.box(N,-92,-261,182,154);p.box(P,-45,-235,91,95);p.oval(R,0,-188,28);
 }else {
  const lens=(y,r,big)=>{
   const offset=(big?-.68:-.42)*shift;
   const height=(big?37:25)*pitch;
   for(let i=0;i<=14;i++){
    const a=i/14;
    p.oval(i%3===1?N:K,offset*a,y+height*a,r,r);
   }
   ctx.save();ctx.translate(offset,y+height);
   for(const [ratio,color] of [[1,K],[.972,L],[.941,K],[.77,big?R:M],[.74,K],[.655,N],[.612,K],[.477,M],[.416,K]])p.oval(color,0,0,r*ratio);
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12;
    p.line(j%6===0?R:P,j%6===0?3:1.7,r*.82*Math.cos(a),r*.82*Math.sin(a),r*.89*Math.cos(a),r*.89*Math.sin(a));
   }
   p.fill(N,-r*.55,0,-r*.18,-r*.56,r*.32,-r*.48,r*.52,-r*.16,-r*.31,-r*.18);
   const glass=ctx.createRadialGradient(0,0,0,0,0,r*.4);
   glass.addColorStop(0,K);glass.addColorStop(.64,N);glass.addColorStop(.88,M);glass.addColorStop(1,K);
   p.oval(glass,0,0,r*.4);
   p.oval(K,0,0,r*.22);
   if(s.light==="reverse")ctx.scale(-1,1);
   p.oval(H,-r*.27,-r*.27,r*.129);p.oval(R,r*.27,r*.18,r*.068);
   p.oval(P,-r*.07,-r*.38,r*.045);ctx.restore();
  };
  lens(-259,72,false);lens(-112,91,true);
  p.oval(P,121,-256,20);p.oval(K,121,-256,16);p.oval(R,121,-256,11);
  p.fill(R,-107,-371,-34,-371,-34,-359,-107,-359);
 }
 if(s.light==="back")p.line(H,5,-b,0,-b,t,-116,t,-111,-447,76,-447);
 ctx.restore();
}

function accentPlates(ctx,p,v) {
 const {s,w,x,y,col,sunX,sunY,sunR}=v,[K,N,M,L,P,H,R]=col;
 const ornament=x>w/2?w*.26:w*.74;
 ctx.save();
 if(["memphis","maximalism","flat","neumorphism","skeuomorphism","organic","y2k","postmodern","claymorphism","neo-brutalism","art-deco","scandinavian","wabi-sabi","bauhaus"].includes(s.finish)){
  ctx.translate(ornament,Math.max(173,Math.min(289,sunY)));
  const sz=Math.min(1.44,w/810);
  ctx.scale(sz,sz);ctx.translate(-ornament,-150);
 }
 switch(s.finish) {
  case "swiss":
   p.box(R,ornament-90,-210,192,427);p.box(K,ornament-99,-210,7,515);
   p.box(H,ornament-68,112,110,13);p.box(H,ornament-68,136,68,13);p.box(H,ornament-68,160,116,13);
   for(let j=0;j<4;j++)p.box(K,ornament-58,251+j*9,110-(j===3?43:0),4);
   break;
  case "bauhaus":
   p.box("#15477c",ornament-96,68,78,201);p.fill("#efad20",ornament+67,84,ornament+67,245,ornament-97,245);
   p.oval(R,ornament+57,86,64);p.box(K,ornament+89,182,6,195);break;
  case "editorial":
   p.box(R,ornament-46,46,9,128);p.line(K,2,ornament-28,54,ornament+131,54);
   for(let j=0;j<10;j++)p.box(K,ornament-27,74+j*9,70+j%3*20,3);
   break;
  case "scandinavian":
   p.oval(M,ornament,198,85);p.oval(H,ornament-41,140,63);p.line(K,4,ornament-4,329,ornament,103);
   p.fill(K,ornament,226,ornament+58,172,ornament+21,225);break;
  case "constructivism":
   p.fill(R,-150,340,w+250,-240,w+250,-90,-150,431);
   p.fill(K,ornament-217,316,ornament+135,109,ornament+72,205);
   break;
  case "brutalism":
   p.fill(K,-150,-10,w*.16,-10,w*.24,393,w*.15,381);
   p.fill(M,w*.16,-10,w*.25,-10,w*.28,368,w*.24,393);
   p.box(R,w*.07,88,w*.1,14);break;
  case "neo-brutalism":
   p.box(K,ornament-77,80,174,159);p.box(R,ornament-94,62,174,159);
   p.line(K,7,ornament-94,62,ornament+80,62,ornament+80,221,ornament-94,221,ornament-94,62);
   p.oval(H,ornament,132,46);break;
  case "memphis":
   p.oval("#2d8189",ornament,134,89);
   for(let i=0;i<8;i++)p.line(i%2?K:R,12,ornament-119+i*28,243,ornament-106+i*28,212,ornament-91+i*28,243);
   p.fill(H,ornament-102,30,ornament+74,79,ornament-96,143);break;
  case "maximalism":
   for(let i=0;i<29;i++){
    ctx.save();ctx.translate(ornament,157);ctx.rotate(i*Math.PI*2/29);
    p.fill(i%2?R:K,0,-24,18,-98,0,-178,-11,-101);ctx.restore();
   }p.oval(H,ornament,157,33);break;
  case "postmodern":
   p.fill(N,ornament-110,110,ornament+64,24,ornament+128,224,ornament-84,237);
   p.oval(R,ornament+21,142,81);p.box(L,ornament+19,88,71,119);break;
  case "flat":
   p.oval(R,ornament,129,93);p.box(P,ornament-134,137,268,44);break;
  case "glass":
   ctx.globalAlpha=.32;p.box(H,ornament-110,64,209,237);ctx.globalAlpha=.85;
   p.line(H,2,ornament-110,301,ornament-110,64,ornament+99,64);break;
  case "neumorphism":
   p.oval(N,ornament+8,164,96);p.oval(H,ornament-4,152,96);
   p.oval(p.tint(P,L,66,255),ornament,156,96);break;
  case "skeuomorphism":
   p.oval(K,ornament,148,105);p.oval(p.tint(H,N,64,198),ornament,148,100);p.oval(K,ornament,148,82);
   for(let j=0;j<30;j++){ctx.save();ctx.translate(ornament,148);ctx.rotate(j*Math.PI/15);p.box(P,0,-76,2,j%3?9:17);ctx.restore()}
   p.fill(R,ornament-7,149,ornament+63,107,ornament+5,155);break;
  case "claymorphism":
   for(const [ox,oy,r,c] of [[-54,167,56,M],[20,103,66,R],[72,191,41,L]]){
    const g=ctx.createRadialGradient(ornament+ox-r*.48,oy-r*.48,1,ornament+ox,oy,r);
    g.addColorStop(0,H);g.addColorStop(.66,c);g.addColorStop(1,N);p.oval(g,ornament+ox,oy,r);
   }break;
  case "art-deco":
   for(let j=-6;j<7;j++)p.line(K,3,ornament,266,ornament+j*19,55+Math.abs(j)*13);
   p.oval(R,ornament,215,39);break;
  case "y2k":
   p.oval(p.tint(H,N,65,245),ornament,159,88);
   ctx.save();ctx.translate(ornament,159);ctx.rotate(-.35);ctx.lineWidth=8;ctx.strokeStyle=R;
   ctx.beginPath();ctx.ellipse(0,0,158,33,0,0,Math.PI*2);ctx.stroke();ctx.restore();break;
  case "vaporwave":
   p.fill("#b0468f",0,y+23,0,y-7,w,y-7,w,y+23);
   for(let i=-5;i<=6;i++)p.line("#e96db2",1.6,w*.5,y,w*(.5+i*.56),982);break;
  case "retro-futurism":
   for(let j=0;j<3;j++)p.fill(j===0?R:j===1?H:K,-90,309+j*19,w+40,79+j*17,w+40,83+j*17,-90,323+j*19);
   break;
  case "cyberpunk":
   for(let j=0;j<9;j++)p.box(j%2?R:"#5ddce1",ornament-88+j*19,57+j*10,6,133-j*7);
   break;
  case "organic":
   for(let i=0;i<5;i++){ctx.save();ctx.translate(ornament,258);ctx.rotate(i*.41-.91);
    p.oval(i%2?N:M,0,-87,28,84);p.line(L,2,0,0,0,-122);ctx.restore()}
   break;
  case "wabi-sabi":
   for(let i=0;i<19;i++){ctx.beginPath();ctx.strokeStyle=M;ctx.lineWidth=1.2;ctx.arc(ornament,159,82+i*.72,i*.09,5.07+i*.036);ctx.stroke()}
   break;
 }
 ctx.restore();
}
function compositionInk(ctx,p,v,foreground) {
 const {s,w,x,y,col,size,bottom}=v,[K,N,M,L,P,H,R]=col;
 const other=x>w/2?w*.219:w*.81;
 const n=Number(s.c?.slice(2));
 if(!foreground){
  if(s.finish==="cyberpunk"||s.finish==="vaporwave"){
   for(let i=0;i<7;i++){
    const u=w*(.07+.145*i);
    p.fill(i%2?R:"#8cdfec",u,y+20,u+7,y+20,u+93,800,u+16,800);
   }
  }
  if(s.finish==="glass"){
   ctx.save();ctx.globalAlpha=.26;
   p.fill(H,w*.05,87,w*.86,45,w*.65,368,w*.19,435);
   ctx.globalAlpha=.84;
   p.line(H,1.8,w*.05,87,w*.86,45,w*.65,368);ctx.restore();
  }
  if(s.finish==="editorial"||s.finish==="swiss")p.line(K,2,0,697,w,697);
  if(s.finish==="bauhaus"){
   const left=x>w*.5;
   p.fill("#15477c",left?-170:w+170,733,w*.5,800,left?-170:w+170,1090);
   p.box("#efad20",left?0:w*.79,679,w*.21,21);
  }
  if(s.finish==="constructivism"){
   p.fill(R,-40,735,w*1.12,662,w*1.12,692,-40,760);
   p.fill(K,-40,768,w*1.12,700,w*1.12,709,-40,787);
  }
  if(s.finish==="brutalism")p.fill(K,w*.87,-130,w*1.14,-130,w*1.14,558,w*.95,514);
  if(s.finish==="postmodern"||s.finish==="memphis"){
   const h=218;
   for(let j=1;j<8;j++)p.box(j%2?K:H,w*.911,j*35,25,10);
  }
  if(s.finish==="maximalism"||s.finish==="art-deco")for(let j=0;j<5;j++){
   p.line(s.finish==="maximalism"?R:H,2,w-35-j*12,53,w-35-j*12,800-56);
  }
  if(s.finish==="y2k"||s.finish==="claymorphism"){
   p.oval(p.tint(H,N,552,638),x>w*.5?w*.09:w*.91,595,57);
  }
  if(n===3){
   for (let j=0;j<2;j++){
    const u=j?w*.84:w*.16;
    p.box(K,u-14,104,28,601);p.box(R,u-26,101,52,14);p.line(K,3,u,175,w*.5,252);
   }
  }
  if(n===4)p.oval(R,other,288,73);
  if(n===5||n===56){
   for(let j=0;j<5;j++)p.fill(j===0?H:N,-200,595+j*43,w+200,164+j*11,w+200,167+j*11,-200,600+j*44);
  }
  if(n===6)p.fill(mixInk(M,P,.58),x-w*.47,bottom,x,112,x+w*.47,bottom);
  if(n===8){
   ctx.save();ctx.translate(0,bottom-260);ctx.scale(w/1200,1);p.svg(H,"M-200 520C1200 330 -160 170 729 74S550 10 530 -9C1000 12 900 68 746 93S100 171 660 330L-10 524Z");ctx.restore();
  }
  if(n===10||n===37)for(let j=-3;j<4;j++)p.line(j===0?R:H,3,x,y-45,x+j*w*.43,963);
  if(n===12){
   ctx.save();ctx.translate(x,305);ctx.rotate(-1);
   ctx.beginPath();
   for(let i=0;i<=128;i++){
    const u=i*Math.PI/32,d=7*Math.pow(1.618,u/(Math.PI/2));
    ctx.lineTo(Math.cos(u)*d,Math.sin(u)*d);
   }
   ctx.strokeStyle=H;ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  if(n===13||n===88){
   p.oval(H,other,306,86);birds(ctx,p,other,308,1.12,K);
  }
  if(n===27||n===28){
   if(n===27)p.box(M,x-224,90,448,526);
   for(let i=0;i<4;i++)p.oval(i===2?R:H,x+(i-1.5)*87,n===28?183:143+(i%2)*30,28);
  }
  if(n===41){
   p.fill(N,0,0,85,0,133,689,0,717);
   p.fill(K,w,0,w-54,0,w-81,684,w,720);
  }
  if(n===70)p.fill(R,-w,598,w*2,491,w*2,575,-w,783);
  return;
 }
 if(n===9||n===11){
  p.box(K,-160,-220,214,1280);p.box(K,-200,735,2*w,821);
  if(n===11){p.box(K,w-51,-240,w,1420);p.box(K,-w,-450,3*w,499)}
 }
 if(n===29) {
  p.fill(K,x-size*.51,bottom-102,x+size*.5,bottom-152,x+size*.7,bottom-101,x-size*.6,bottom-48);
  p.line(R,6,x-size*.51,bottom-100,x+size*.5,bottom-150);
 }
 if(n===41)p.fill(K,-300,590,w*.26,681,w*.55,894,-180,1150);
 if(s.a==="A-017"){
  ctx.save();ctx.translate(x>w*.5?0:w,0);ctx.scale(x>w*.5?1:-1,1);
  p.oval(K,0,280,w*.164,172);p.fill(K,-300,292,w*.14,426,w*.317,533,w*.374,1000,-300,1100);ctx.restore();
 }
}
function skyGuide(ctx,p,v) {
 const {s,w,col,y}=v,[K,N,M,L,P,H,R]=col;
 if(!s.guide||s.guide==="bones")return;
 const path=(...points)=>{p.line(K,3.4,...points);p.line(H,1.8,...points)};
 if(s.guide==="diagonal"){path(0,0,w,800);path(w,0,0,800)}
 else if(s.guide==="horizon"){
  ctx.save();ctx.translate(w/2,400);ctx.rotate(v.roll);ctx.translate(-w/2,-400);
  path(-w,y,w*2,y);ctx.restore();
 }
 else for(const q of s.guide==="thirds"?[1/3,2/3]:s.guide==="golden"?[.382,.618]:[.5]){
  path(w*q,0,w*q,800);path(0,q*800,w,q*800);
 }
}
let plateGrain;
function inkSurface(ctx,v,fast) {
 const {w,s}=v;
 const style=s.art||"print";
 if(style==="flat"||fast||s.c==="C-061")return;
 ctx.save();
 if(style==="print"){
  if(!plateGrain){
   const paper=document.createElement("canvas");paper.width=paper.height=173;
   const c=paper.getContext("2d"),r=randomPress(78),d=c.createImageData(173,173);
   for(let i=0;i<d.data.length;i+=4){
    const b=r()<.5?0:255;
    d.data[i]=d.data[i+1]=d.data[i+2]=b;d.data[i+3]=Math.round(r()*35);
   }
   c.putImageData(d,0,0);plateGrain=paper;
  }
  ctx.globalCompositeOperation="soft-light";ctx.scale(1.15,1.15);ctx.fillStyle=ctx.createPattern(plateGrain,"repeat");
  ctx.fillRect(0,0,w,800);
 }else if(style==="dots"||style==="etch"){
  ctx.globalAlpha=.29;
  const stamp=document.createElement("canvas");
  stamp.width=stamp.height=8;
  const brush=pressPen(stamp.getContext("2d"));
  if(style==="dots")brush.oval(v.col[0],4,4,2.3);
  else {brush.line(v.col[0],2,0,8,8,0);brush.line(v.col[0],1,-1,1,1,-1)}
  ctx.fillStyle=ctx.createPattern(stamp,"repeat");
  ctx.fillRect(0,0,w,800);
 }
 ctx.restore();
}
function screenInk(canvas,s,v,fast) {
 const edge=s.art==="outline",dither=s.art==="dither",notan=s.c==="C-061";
 if(fast||(!edge&&!dither&&!notan))return;
 const {width:w,height:h}=canvas, ctx=canvas.getContext("2d");
 const img=ctx.getImageData(0,0,w,h),d=img.data;
 const lum=new Uint8Array(w*h);
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 const chips=v.col.map(c=>[1,3,5].map(j=>parseInt(c.slice(j,j+2),16)));
 for(let i=0;i<lum.length;i++)lum[i]=(54*d[i*4]+183*d[i*4+1]+19*d[i*4+2])>>8;
 for(let i=0;i<lum.length;i++){
  const x=i%w,y=Math.floor(i/w);
  let code;
  if(edge&&!notan){
   if(!x||!y||x===w-1||y===h-1)continue;
   const grad=Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+w]-lum[i-w]);
   if(grad<57)continue;
   code=0;
  }else if(notan)code=lum[i]>116?5:0;
  else code=[0,1,3,4,5][Math.max(0,Math.min(4,Math.floor((lum[i]+(bayer[(x%4)+(y%4)*4]-8)*4)/55)))];
  d[i*4]=chips[code][0];d[i*4+1]=chips[code][1];d[i*4+2]=chips[code][2];
 }
 ctx.putImageData(img,0,0);
}
export function paintStudio(canvas,s,{t=0,fast=false,study=false,coarse=false}={}) {
 s={...s};
 for(const k of ["p","c","end","a"])if(studioException(s[k],s))s[k]="";
 const ctx=canvas.getContext("2d");
 if(!ctx)throw Error("Canvas 2D を利用できません");
 const pixel=s.finish==="pixel-art"&&!coarse;
 if(pixel){
  const low=document.createElement("canvas");low.width=Math.round(studioAspect(s)*156);low.height=156;
  paintStudio(low,{...s,art:"flat"},{t,fast,coarse:true});
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,canvas.width,canvas.height);ctx.restore();low.width=low.height=0;
  return;
 }
 const w=800*studioAspect(s), col=studioInks(s);
 const frame=staged(s,w,t);
 // Keep the pier, gaze direction and sun registered across the two composition proofs.
 if(study){
  frame.direction=-1;frame.bottom=670;
  frame.size=frameParams({...s,c:"C-001",a:"A-008"},w).size;
 }
 const {x,y,size,roll}=frame;
 const f=focal(s),distance=f/8,scale=(distance/(distance+14))/(5.25/(5.25+14));
 const offset=s.a==="A-013"?0:s.a==="A-014"?-.135:s.a==="A-015"?.158:s.a==="A-016"?-.185:0;
 const vanish=w*(.47+offset), sunX=s.light==="back"||s.c==="C-068"||s.c==="C-025"?x:s.light==="reverse"?w*.80:(study||x>w*.5)?w*.305:w*.72;
 const sunR=Math.min(172,w*.172)*(s.light==="back"?1.34:s.c==="C-014"?.57:.87);
 const sunY=s.light==="back"||s.c==="C-068"||s.c==="C-025"?frame.bottom-size*.77:Math.max(136,y*.5);
 const v={...frame,w,s,col,scale,vanish,sunX,sunY,sunR};
 const p=pressPen(ctx),r=randomPress(8267);
 ctx.save();ctx.setTransform(canvas.width/w,0,0,canvas.height/800,0,0);
 p.box(col[3],0,0,w,800);
 ctx.translate(w/2,400);ctx.rotate(roll);ctx.translate(-w/2,-400);
 const scenery=study?{...v,x:w*2/3}:v;
 function background(target){
  const pen=target===ctx?p:pressPen(target);
  if(s.scene==="camera")cameraBackdrop(target,pen,v);
  else {
   sunAndWater(target,pen,scenery,r);
   if(studioIsPerson(s))skyline(target,pen,scenery,r);
  }
 }
 if(!fast && (s.a==="A-022"||s.c==="C-072")){
  // Blur the flattened distance plate once, not each of hundreds of individual marks.
  // A low-resolution plate is also the fallback for 2D implementations without filter.
  const tmp=document.createElement("canvas");
  tmp.width=Math.round((w+400)*.5);tmp.height=600;
  const back=tmp.getContext("2d");
  back.setTransform(.5,0,0,.5,100,100);background(back);
  ctx.save();
  if("filter" in ctx)ctx.filter="blur("+Math.max(1.3,canvas.height*(s.a==="A-022"?.009:.004))+"px)";
  ctx.drawImage(tmp,-200,-200,w+400,1200);ctx.restore();
  tmp.width=tmp.height=0;
 }else background(ctx);
 if(s.haze){
  ctx.save();ctx.globalAlpha=s.haze==="dense"?.57:.06;
  p.box(col[5],-w,-800,w*3,2400);ctx.restore();
 }
 accentPlates(ctx,p,v);
 if(studioIsPerson(s))pier(ctx,p,scenery);
 compositionInk(ctx,p,v,false);
 if(s.scene==="cape")cape(ctx,p,v,r);
 else if(s.scene==="portrait")portrait(ctx,p,v);
 else if(s.scene==="camera")cameraProp(ctx,p,v);
 else if(s.a!=="A-018")traveler(ctx,p,v,t);
 if(s.a==="A-018"&&studioIsPerson(s)){
  p.fill(col[0],-100,920,0,589,w*.179,599,w*.32,708,w*.39,966);
  p.fill(col[6],w*.083,631,w*.252,510,w*.382,582,w*.206,713);
  p.line(col[5],4,w*.185,594,w*.258,548,w*.29,571);
 }
 compositionInk(ctx,p,v,true);
 
 if(s.finish==="art-deco"||s.finish==="editorial"){
  ctx.strokeStyle=col[5];ctx.lineWidth=2;ctx.strokeRect(31,31,w-62,738);
  if(s.finish==="art-deco")ctx.strokeRect(37,37,w-74,726);
 }
 ctx.restore();
 ctx.save();ctx.setTransform(canvas.width/w,0,0,canvas.height/800,0,0);inkSurface(ctx,v,fast);ctx.restore();
 screenInk(canvas,s,v,fast);
 ctx.save();ctx.setTransform(canvas.width/w,0,0,canvas.height/800,0,0);skyGuide(ctx,p,v);ctx.restore();
}
export function thumb(container,state) {
 const el=container.tagName==="CANVAS"?container:document.createElement("canvas");
 el.width=356;el.height=Math.round(el.width/studioAspect(state));el.style.maxWidth="100%";
 if(el!==container)container.append(el);
 paintStudio(el,state);
}
