import assert from "node:assert/strict";
import { settings,render,lessons } from "./camera.mjs";
import {createHash} from "node:crypto"
const near=(x,y)=>assert(Math.abs(x-y)<1e-9)
for(let step=0;step<=100;step++){
 const t=step/100
 const low=settings("A-008",t)
 near(.5+low.f/24*Math.tan(low.p),.5+.3*t)
 const orbit=settings("A-014",t)
 near(Math.hypot(orbit.d*Math.cos(orbit.a),orbit.d*Math.sin(orbit.a)),4)
 near(orbit.a,Math.PI*t/4)
 const tele=settings("A-021",t),fixed=settings("A-021",t,true)
 near(tele.f/tele.d,8)
 near(fixed.d,3)
 near(fixed.f,tele.f)
 near(fixed.f/(fixed.d+14)/(fixed.f/fixed.d),3/17)
}
for(const [id] of lessons){
 const hash=new Set()
 for(let step=0;step<=10;step++){
  const pixels=render(settings(id,step/10),300,200)
  assert.equal(pixels.length,240000)
  hash.add(createHash("sha256").update(pixels).digest("hex"))
 }
 assert.equal(hash.size,11)
}
console.log("Camera geometry at 101 positions and 33 distinct-view checks passed")
