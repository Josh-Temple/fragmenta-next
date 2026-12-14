const N=600*174,now=()=>performance.now(),bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
function noise(x,y){
 const h=Math.imul(x,374761393)+Math.imul(y,668265263)+1761
 return Math.imul(h^(h>>>13),1274126177)>>>24
}
function js(out,wind){
 for(let y=0;y<174;y++)for(let x=0;x<600;x++){
 let sum=0
 for(let k=0;k<4;k++){
 const u=((x*480+12000)<<k)/(y+90)|0,v=((y*6200)<<k)/(y+120)|0
 const a=u>>5,b=v>>5,f=u&31,g=v&31
 const m=noise(a,b)*(32-f)+noise(a+1,b)*f,n=noise(a,b+1)*(32-f)+noise(a+1,b+1)*f
 sum+=(m*(32-g)+n*g)>>(10+k)
 }
 out[600*y+x]=Math.min(255,Math.max(0,(sum-297)*wind/18|0))
 }
 return out
}
function gpu(canvas){
 const gl=canvas.getContext("webgl2",{preserveDrawingBuffer:true})
 if(!gl)throw Error('WebGL2')
 const program=gl.createProgram()
 function shader(type,source){
 const s=gl.createShader(type)
 gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`void main(){
 gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 precision highp int;
 out vec4 color;
 uniform int wind;
 int hashAt(int x,int y){
 uint h=uint(x)*374761393u+uint(y)*668265263u+1761u;
 return int(((h^(h>>13))*1274126177u)>>24);
 }
 void main(){
 int x=int(gl_FragCoord.x),y=173-int(gl_FragCoord.y),sum=0;
 for(int k=0;k<4;k++){
 int u=((x*480+12000)<<k)/(y+90),v=((y*6200)<<k)/(y+120);
 int a=u>>5,b=v>>5,f=u&31,g=v&31;
 int m=hashAt(a,b)*(32-f)+hashAt(a+1,b)*f,n=hashAt(a,b+1)*(32-f)+hashAt(a+1,b+1)*f;
 sum+=(m*(32-g)+n*g)>>(10+k);
 }
 color=vec4(float(clamp((sum-297)*wind/18,0,255))/255.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=gl.getUniformLocation(program,'wind')
 return {gl,run(w){gl.uniform1i(loc,w);gl.drawArrays(gl.TRIANGLES,0,3)}}
}
function surface(h){
 const c=document.createElement('canvas')
 c.width=600;c.height=h;return c
}
async function main(){
 const stats={webgpu:!!(await navigator.gpu?.requestAdapter()),timing:{}}
 const a=new Uint8Array(N),mask=surface(174),ctx=mask.getContext('2d'),rgba=ctx.createImageData(600,174)
 rgba.data.fill(255)
 const upload=data=>{
 for(let j=0;j<N;j++)rgba.data[4*j+3]=data[j]
 ctx.putImageData(rgba,0,0)
 return mask
 }
 const generate=w=>upload(js(a,w))
 let wasm,gl,offline
 const cases={
 Canvas:()=>()=>null,
 JS:()=>generate,
 Wasm:async()=>{
 const start=now()
 const mod=await WebAssembly.instantiate(embedded?bytes(embedded.wasm):await (await fetch('wave.wasm')).arrayBuffer())
 stats.wasmReady=now()-start
 wasm=mod.instance.exports;stats.memory=wasm.memory.buffer.byteLength
 return w=>upload(new Uint8Array(wasm.memory.buffer,wasm.wave(w),N))
 },
 Native:async()=>{
 offline=new Image()
 offline.src=embedded?'data:image/png;base64,'+embedded.png:'wave.png'
 await offline.decode()
 return ()=>offline
 },
 WebGL2:()=>{
 const canvas=surface(174),g=gpu(canvas)
 gl=g.gl
 return w=>{
 if(gl.isContextLost())return generate(w)
 g.run(w);return canvas
 }
 }}
 const draws=[]
 for(const [name,init] of Object.entries(cases)){
 const c=surface(400),p=c.getContext('2d')
 let t=now(),run
 try{run=await init()}catch(e){stats[name+'Error']=String(e);run=generate}
 const setup=now()-t
 function draw(w=50){
 p.save();p.scale(.5,.5);sea(p,50,w,50,false);p.restore()
 const field=run(w)
 if(field){
 p.save();p.beginPath()
 p.moveTo(0,226);p.lineTo(20,226);p.lineTo(0,250);p.lineTo(120,250);p.lineTo(105,226)
 p.lineTo(265,226);p.lineTo(220,285);p.lineTo(470,285);p.lineTo(365,373);p.lineTo(600,373)
 p.lineTo(600,400);p.lineTo(140,400);p.lineTo(0,355);p.closePath();p.clip()
 p.globalAlpha=name==='Native'?w/100:.5;p.drawImage(field,0,226);p.restore()
 }
 p.getImageData(310,350,1,1)
 }
 t=now();draw()
 const first=now()-t
 const sample=fn=>{
 const times=[]
 for(let i=0;i<26;i++){const t=now();fn(i);if(i>=2)times.push(now()-t)}
 times.sort((a,b)=>a-b);return [times[12],times[22]]
 }
 const full=sample(i=>draw(30+i))
 const effect=sample(i=>{
 const f=run(30+i)
 if(f){p.drawImage(f,0,226);p.getImageData(300,300,1,1)}
 })
 draw();stats.timing[name]={setup,first,full,effect}
 const fig=document.createElement('figure')
 fig.append(name+(stats[name+'Error']?' → JS':''),c);document.querySelector('main').append(fig)
 draws.push(draw)
 }
 if(wasm){
 js(a,50)
 const view=new Uint8Array(wasm.memory.buffer,wasm.wave(50),N)
 stats.different=a.reduce((n,v,j)=>n+(v!==view[j]),0)
 const t=now()
 for(let i=0;i<1000;i++)upload(new Uint8Array(wasm.memory.buffer,view.byteOffset,N))
 stats.viewAndUpload=(now()-t)/1000
 }
 document.querySelector('input').oninput=e=>draws.forEach(draw=>draw(+e.target.value))
 if(gl)window.lose=()=>gl.getExtension('WEBGL_lose_context').loseContext()
 window.stats=stats
}
main()
