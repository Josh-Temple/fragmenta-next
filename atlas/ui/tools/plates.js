// Draw offline at a fixed resolution. Coordinates are in the design grid
// of each plate. No photographic sources, remote assets or colour LUTs.
const plates = {};
function drawPlate(name) {
  const {w,h,render,scale=2,seed=71,quality=.91}=plates[name];
  const canvas=document.createElement('canvas');
  canvas.width=w*scale;
  canvas.height=h*scale;
  const c=canvas.getContext("2d");
  c.scale(scale,scale);
  let s=seed;
  const rand=()=>((s=(1664525*s+1013904223)>>>0)/4294967296);
  const {sin,cos,sqrt,PI,pow,abs}=Math, tau=PI*2;
  function dot(x,y,r,color) {
    c.fillStyle=color;
    c.beginPath(); c.arc(x,y,r,0,tau);c.fill();
  }
  function trace(n,fn,color,width=1,fill=false){
    c.beginPath();
    for(let i=0;i<=n;i++)c.lineTo(...fn(i/n,i));
    if(fill){c.fillStyle=color;c.fill()}
    else {c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function gradient(g,stops) {
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  const linear=(x,y,X,Y,...stops)=>gradient(c.createLinearGradient(x,y,X,Y),stops);
  const halo=(x,y,r,...stops)=>gradient(c.createRadialGradient(x,y,0,x,y,r),stops);
  function light(x,y,r,rgb,power=1) {
    dot(x,y,r,halo(x,y,r,`rgba(${rgb},${power})`,`rgba(${rgb},${power*.29})`,`rgba(${rgb},0)`));
  }
  function grain(strength) {
    const {width,height}=canvas;
    const data=c.getImageData(0,0,width,height);
    for(let i=0;i<data.data.length;i+=4){
      const delta=(rand()+rand()-1)*strength;
      for(let a=0;a<3;a++)data.data[i+a]+=delta;
    }
    c.putImageData(data,0,0);
  }
  render({c,rand,dot,trace,light,halo,linear,grain,w,h,tau,PI,sin,cos,sqrt,pow,abs});
  return canvas.toDataURL("image/webp",quality);
}

plates.drift={w:900,h:680,quality:.78,scale:1.6,seed:821,render({c,rand,trace,light,linear,dot,grain,tau,PI,sin,cos,sqrt,pow,w,h}){
  c.fillStyle=linear(30,0,200,h,"#004478","#082257","#06133c","#040e28");
  c.fillRect(0,0,w,h);
  c.globalCompositeOperation='lighter';
  light(800,-110,610,"0,155,154",.9);
  light(115,490,380,"13,46,139",.85);
  for(let i=0;i<58;i++){
    let x=rand()*1100;
    c.beginPath();c.moveTo(x,0);c.lineTo(x+rand()*50,0);c.lineTo(x-130-rand()*230,h);c.lineTo(x-310,h);
    c.fillStyle=linear(x,0,x-240,h,"#63fcff05","#2678ff02","#00aaff00");c.fill();
  }
  for(let i=0;i<1800;i++){
    const x=rand()*w,y=rand()*h,r=rand()**7;
    dot(x,y,r*1.2+.18,"#9de8ff77");
    if(r>.82) light(x,y,r*8,"70,205,255",rand()*.45);
  }
  function medusa(x,y,r,angle,opacity=1){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(r/200,r/200);
    c.globalAlpha=opacity;
    light(0,-20,284,"8,113,197",.92);
    light(10,100,190,"145,57,100",.9);
    // Threadlike tentacles follow the same current with different phase.
    for(let i=0;i<112;i++){
      const a=rand()*tau,u=cos(a),v=sin(a),len=240+rand()*410;
      const thick=rand()**2;
      const col=i%4?"#98ccff60":"#ff8a5966";
      const amp=rand()*18;
      trace(200,t=>{
        const s=t*len;
        return [u*(169-44*t)+61*sin(s*.013)*t+amp*sin(s*.04+a)*t-120*t*t,s+v*39+22];
      },linear(0,0,0,len,col,i%2?"#8adcff53":"#ff998054","#639ae500"),.26+thick*.95);
    }
    // Broad frilled oral arms. Fine lines fold across neighbouring ribbons.
    for(let i=0;i<7;i++){
      const a=i*2.3, len=208+rand()*180, start=(rand()-.5)*140;
      const ribbon=(t,j)=>{
        const k=len*t,l=1-t;
        const wave=cos(k*.16+a);
        const e=(.8+.2*sin(k*.06)+.23*sin(k*.41+a))*(1-t*.7);
        return [start+32*sin(k*.031+a)+t*42*sin(k*.015)-t*t*47+e*j*37*wave,k+8+e*j*16*sin(k*.16+a)];
      };
      for(let n=0;n<90;n++){
        const j=(n-45)/45;
        trace(250,t=>ribbon(t,j),linear(0,0,0,len,"#ffd99b09",i%2?"#ffad940d":"#f059780a","#ff7c8a04"),.8);
      }
      for(let n=0;n<290;n++){
        const t=rand(),[x,y]=ribbon(t,rand()>.5?1:-1);
        dot(x+rand()*5,y+rand()*4,rand()*1.4,rand()>.3?"#ffbc8866":"#ff978833");
      }
    }
    function bell(a,t){
      const k=t*1.7;
      const b=1+(.035*sin(16*a)+.014*sin(38*a+1))*t*t;
      return [198*sin(k)*cos(a)*b,23-188*cos(k)+53*sin(k)*sin(a)*b+9*sin(16*a)*t**6];
    }
    // Transmitted colour through a ribbed, nearly transparent bell.
    for(let i=0;i<360;i++){
      const t=i/360;
      trace(170,u=>bell(u*tau,t),"#13285801",.7,true);
    }
    for(let i=0;i<1090;i++){
      const a=i*tau/1090;
      const col=cos(16*a)>.9?"#92e4ff27":"#82dbf609";
      trace(65,t=>bell(a+.013*sin(t*11+a),t),linear(0,-180,0,62,"#caffff20",col,col,"#9cceff19"),.73);
    }
    for(let i=0;i<16;i++) {
      const a=i*tau/16+.08;
      trace(85,t=>bell(a+.03*sin(t*9),t),"#75ecff58",1.3);
      for(let j=0;j<14;j++){
        let from=.2+rand()*.7,dir=j%2?1:-1;
        trace(55,t=>bell(a+.03*sin(from*9)+dir*(t+.09*sin(20*t))* .136,from+t*.16),"#8dffe654",.44);
      }
    }
    for(let i=0;i<4800;i++){
      const a=rand()*tau,t=i<1900?1-rand()*.056:sqrt(rand());
      const [x,y]=bell(a,t);
      const size=rand()**5;
      dot(x,y,.25+size*(i<1900?2:1.35),i<1900?"#ffe5b880":"#aff6f687");
      if(size>.7)light(x,y,3+size*5,"33,129,205",.29);
    }
    trace(490,u=>bell(u*tau,1),"#72ebffcc",2);
    for(let i=0;i<4;i++){
      const a=i*tau/4; 
      trace(100,u=>{
        const t=u*tau,r=48+34*sin(t);
        return [cos(a)*r+25*cos(t)*sin(a),sin(a)*r*.62-53+cos(t)*cos(a)*15];
      },"#ffc0a5ab",2);
    }
    light(-82,-107,88,"13,120,130",.36);
    c.restore();
  }
  medusa(58,26,90,.63,.32);
  medusa(486,604,75,.32,.46);
  medusa(855,561,65,-.38,.8);
  medusa(133,467,125,.38,.94);
  medusa(696,196,183,-.34);
  c.globalCompositeOperation='source-over';
  grain(5);
}};

plates.wake={w:900,h:500,scale:1.42,quality:.8,seed:581,
  render({w,h,c,dot,rand,linear,light,trace,grain,sin,cos,abs,pow,sqrt}){
    // Aft, the headlands recede and foam fans out towards the viewer.
    const horizon=146, center=492;
    c.fillStyle=linear(0,0,0,horizon,"#386cad","#7fb9df","#e8e4cf");
    c.fillRect(0,0,w,horizon);
    light(192,62,240,"255,236,176",.6);
    for(let i=0;i<2800;i++){
      const x=rand()*w, y=42+rand()*102;
      const ridge=105+16*sin(x/52)+14*sin(x/24)+4*sin(.18*x);
      if(y>ridge||y<53&&rand()>.88) {
        c.fillStyle="rgba(255,251,237,"+rand()*.14+")";
        c.fillRect(x,y,rand()*49,rand()*4);
      }
    }
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,horizon);
      for(let x=0;x<w;x++){
        const ridge=22+12*sin(.014*x+2*j)+9*cos(.043*x-j*.4)+7*sin(x*.023+j*2)+2*sin(x*.15)+rand()*1.3;
        const z=1.6*(abs(x-450)/450)**.67;
        c.lineTo(x,Math.min(horizon,horizon-ridge*z+j*7));
      }
      c.lineTo(w,horizon);
      c.fillStyle=["#909da8","#71889a","#436878","#2f525d"][j];c.fill();
    }
    c.fillStyle=linear(0,horizon,0,h,"#538a9c","#146a86","#005973","#065170","#163852");
    c.fillRect(0,horizon,w,h-horizon);
    function foam(x,y){
      return .7*sin(x*.028+y*.07)+.44*cos(x*.15+y*.053)+.33*sin(x*.27-y*.3)+.32*cos(x*.5+y*.47);
    }
    for(let i=0;i<148000;i++){
      const d=pow(rand(),1.52),y=horizon+1+d*(h-horizon),x=rand()*w;
      const scale=.15+d, length=(rand()**2*24+2)*scale;
      const tone=sin(5*sqrt(y-horizon)+sin(x*.016)+sin(x*.1)*.6+sin(.42*y)*.7);
      const curve=center-70*d+37*sin(d*4)+sin(d*17)*14*d;
      const distance=abs((x-curve)/(3+d*310));
      const stripe=sin(x*.026+y*.04)+cos(y*.084-x*.021);
      const kick=.11*foam(x,y)+.07*stripe;
      const edge=distance+kick;
      const sun=Math.exp(-.000072*(x-188+34*stripe)**2);
      let color=tone>.4?"#8cc5ce":"#0b3458",alpha=(rand()*.28+.05)*abs(tone);
      if(sun>.5&&tone>.6&&rand()<.24){color="#fff2c4";alpha=sun*rand()}
      if(edge<1.4&&edge>.99){color="#3ea2a5";alpha=rand()*.77}
      if(edge<.93){
        color=foam(x+11,y*1.2)>.35?"#d9fff7":"#5bc0c2";alpha=rand()*.75;
      }
      if(abs(edge-1)<.09||edge<.66&&stripe+foam(x,y)>.88||abs(edge-.66)<.034){
        color="#fffdf0";alpha=.65+rand()*.35;
      }
      c.globalAlpha=alpha;
      c.fillStyle=color;
      c.fillRect(x,y,length,(rand()*2.8+.65)*scale);
    }
    c.globalAlpha=1;
    for(let i=0;i<7;i++){
      const x=500+rand()*252,y=30+rand()*60,k=.31+rand()*.45;
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(rand()*.9-.45);
      c.beginPath();c.moveTo(-19,-5);c.quadraticCurveTo(-5,-5,0,1);
      c.quadraticCurveTo(6,-5,19,-6);c.quadraticCurveTo(5,-2,0,5);
      c.quadraticCurveTo(-4,-1,-19,-5);c.fillStyle="#1e3646";c.fill();c.restore();
    }
    grain(11);
  },
};

