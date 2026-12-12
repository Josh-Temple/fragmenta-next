// An ink landscape in two impressions. Sample the same contours on both
// sheets. Keep the light areas where pigment separates from dry fibres.
import {writeFileSync} from "node:fs";
import {dice} from "../drawing.mjs";
const W=2000,H=1600, wet=Buffer.alloc(W*H*3), dry=Buffer.alloc(wet.length);
const rand=dice(726),field=Float64Array.from({length:256**2},()=>rand()-.5);
const {floor,sin,exp,hypot,abs,min,max}=Math;
const mix=(a,b,t)=>a+t*(b-a);
const unit=t=>min(1,max(0,t));
const smooth=x=>x*x*(3-2*x);
const get=(x,y)=>field[(x&255)+256*(y&255)];
function noise(x,y){
  const a=floor(x), b=floor(y), k=smooth(x-a),l=smooth(y-b);
  return mix(mix(get(a,b),get(a+1,b),k),mix(get(a,b+1),get(a+1,b+1),k),l);
}
function ink(x,y) {
  let h=0,k=1;
  for(let i=0;i<6;i++){
    h+=k*noise(x,y);
    x=x*2.03+14;y=y*2.06+5;
    k*=.58;
  }
  return h;
}
const slopes=[
  [x=>325+x*.155+44*sin(x/68)+37*sin(x/117),.27,490,110],
  [x=>476-x*.087+25*sin(x/56+4)+.00042*(x-860)**2,.39,504,88],
  [x=>340+.42*x+27*sin(x/49),.48,497,109],
  [x=>520-.00073*(x-593)**2 +.001*max(0,750-x)**2,.53,525,104],
  [x=>394+x*.75+30*sin(x/47),.83,540,134],
  [x=>559+x*.31+23*sin(x/76),.74,740,119],
];
for(let i=0;i<W;i++){
  const x=i/2;
  const peaks=slopes.map(([f,str,bottom,fade],idx)=>{
    const h=ink(x*.027,idx*31);
    return [f(x)+h*26+noise(x*.6,idx)*4,str,bottom,fade];
  });
  for(let j=0;j<H;j++){
    const p=(j*W+i)*3,y=j/2, radius=hypot(x-347,y-272);
    const e=ink(i*.013,j*.014),grain=rand()+rand()-1;
    const fiber=noise(x*.025,y*1.3)+noise(x*.061,y*.61)+.48*noise(x*.55,y*.1);
    const cloud=ink(.004*i,.004*j);
    const crack=ink(.051*i,.046*j);
    const absorb=crack*.53+e*.37+cloud*.26+.39*grain+.26*fiber;
    const rim=radius-145;
    const sun=unit(.5-rim*.97);
    let red=unit(.5-rim+1.9*absorb+cloud*2.1)*unit(.78+absorb*.31+.09*cloud+.024*max(0,rim+6));
    red*=unit((.46+absorb-.2*e+.12*noise(x/23,y*2.6)-max(0,rim+61)*.0021)*8+.06);
    let dark=0,stain=0;
    for(const [top,str,bottom,fade] of peaks){
      if(y<top-10||y>bottom+34)continue;
      const chance=unit((bottom-y)/fade);
      dark=mix(dark,str,unit(y-top+.5)*chance);
      const flake=y-top+8*e+crack*6+fiber*4;
      const edge=unit(.3+.16*flake);
      const band=unit((bottom-y+22*e+6*fiber+27*cloud)/fade);
      const wash=str*band*(.96+.45*absorb+.22*cloud+.26*exp(-abs(flake)/2));
      stain=mix(stain,wash+.063*band,edge*unit(4*(.67+absorb)));
    }
    const water=y>495?ink(x*.018,y*.41):0;
    const gleam=unit(1-abs(x-366)/(104+(y-495)*.37));
    const chop=y<506?0:unit((.09+water+.11*e)*.46)*unit((y-508)/159);
    const reflected=gleam*unit((y-523)/88)*chop*.53;
    for(let c=0;c<3;c++){
      const sky=[250,242,222][c], vermilion=[186,73,35][c], charcoal=[37,40,38][c];
      wet[p+c]=mix(mix(sky,vermilion,.88*sun),charcoal,dark);
      dry[p+c]=min(255,max(0,
        mix(mix(sky,vermilion,max(red,reflected)),charcoal,unit(stain+chop*.55))
        +9*grain+6*fiber+4*cloud+3*e+3*crack));
    }
  }
}
for(const [name,data] of [["wet",wet],["dry",dry]]){
  writeFileSync(process.argv[2]+"/"+name+".ppm",Buffer.concat([Buffer.from("P6\n"+W+" "+H+"\n255\n"),data]));
}
