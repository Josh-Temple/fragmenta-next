// Shaded ribbons for the boarding pass. Generate once, no per-frame shader.
// A curve is swept through the frame in order. Each cross section reflects
// a banded environment with glowing lines, at a slightly different angle.
import {writeFileSync} from "node:fs";
import {dice} from "../drawing.mjs";
const w=2400,h=1920, im=Buffer.alloc(w*h*3),rand=dice(74);
const {sin,cos,exp,hypot,min,max,floor}=Math;
function paint(x,y,r,g,b){
  const offset=(floor(y)*w+floor(x))*3,dust=(rand()+rand()-1)*5;
  im[offset]=max(0,min(255,r+dust)); im[offset+1]=max(0,min(255,g+dust)); im[offset+2]=max(0,min(255,b+dust));
}
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=j/h;
  const haze=exp(-7*((x-.8)**2+(y-.15)**2)), glow=exp(-5*((x-.22)**2+(y-.81)**2));
  paint(i,j,5+16*haze+64*glow,5+61*haze+9*glow,50+175*haze+97*glow);
}
function ribbon(curve,phase) {
  const g=(x,width)=>exp(-((x/width)**2));
  for(let i=0;i<=26000;i++){
    const t=i/26000,[x,y,r]=curve(t),[nx,ny]=curve(t+.0001);
    const inv=1/hypot(nx-x,ny-y), a=inv*(y-ny), b=inv*(nx-x);
    const span=r*w;
    for(let k=-span;k<span;k+=.58){
      const u=x*w+k*a,v=y*w+k*b;
      if(u<0||v<0||u>=w||v>=h)continue;
      const m=k/span, f=phase+t*10, c=sin(f+m*1.5), z=Math.sqrt(1-m*m);
      const reflection=(z*(b+.9)+m*(a+.35))*.62+.21*c;
      const luminous=.28+.66*g(reflection-.37,.4)+.18*m;
      const rim=g(1-z,.62),line=g(reflection-.62,.009),soft=g(reflection-.58,.083);
      const light=155*soft+100*line+138*g(z,.18)+47*g(reflection-.13,.02);
      const thread=18*g(sin(m*62+1.5*c),.26)*g(reflection-.86,.51);
      const pink=(1+sin(9*t+phase+1.9*m))*.5;
      const cyan=(1+sin(16*t+2*phase+3*m))*.5*(1-pink);
      paint(u,v,(45+222*pink)*luminous+light+thread,
        (64+220*cyan-38*pink)*luminous+light+thread,
        (217+49*rim)*luminous+light+thread+58);
    }
  }
}
ribbon(t=>[.1+t*.58,-.35+t*1.61,.11+.046*cos(t*10)],3.3);
ribbon(t=>[1.21-.99*t,.21+.27*cos(5.2*t+1.3)+.77*t,.153+.073*sin(t*9)],4.1);
ribbon(t=>[-.35+1.65*t,.245+.05*t+.27*sin(t*6.2+.63),.118+.058*cos(t*10)],.7);
ribbon(t=>[-.2+1.56*t,.51+.27*sin(t*6-.3),.112+.046*cos(t*14)],1.1);
writeFileSync(process.argv[2],Buffer.concat([Buffer.from("P6\n"+w+" "+h+"\n255\n"),im]));
