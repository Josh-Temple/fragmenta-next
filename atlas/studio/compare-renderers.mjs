// Measurement aid, NOT loaded by the product. Serve dist/ at the site root.
// Run via compare-renderers.py; app assets are fetched exclusively from loopback.
async function testTech(iterations=15) {
 const board=document.createElement("div");
 board.style.cssText="position:absolute;inset:0 auto auto 0;width:1200px;display:grid;grid-template-columns:1fr 1fr;background:#d6d8ce;gap:2px";
 document.body.replaceChildren(board);
 const result={userAgent:navigator.userAgent, width:600, height:400, iterations};
 function tile(){
   const canvas=document.createElement("canvas");
   canvas.width=600; canvas.height=400;
   board.append(canvas);return canvas;
 }
 function time(fn){
   const times=[];
   for(let i=0;i<=iterations;i++){
     const t=performance.now();fn(i);times.push(+(performance.now()-t).toFixed(2));
   }
   return {cold:times[0],warm:times.slice(1)};
 }
 const [{art,base},{render,settings},{stage}]=await Promise.all([import("/study/art.js"),import("/camera.mjs"),import("/study/stage.js")]);
 const frame=document.createElement("div"); board.append(frame);
 frame.style.cssText="width:600px;height:400px;overflow:hidden";
 result.svg=time(i=>{frame.innerHTML=art({...base,d:6+i/10},"test");frame.querySelector("svg").style="width:100%;height:100%";frame.querySelector("svg").getBBox()});
 const reference=tile(), cpu=reference.getContext("2d",{willReadFrequently:true});
 result.cpu3D=time(i=>{const raw=render(settings("A-008",i/iterations),600,400);
   cpu.putImageData(new ImageData(raw,600,400),0,0);cpu.getImageData(0,0,1,1)});
 const gpu=tile(), image=new Uint8Array(4);
 try{
  const t0=performance.now(), show=stage(gpu,()=>{}), gl=gpu.getContext("webgl2");
  result.threeSetup=+(performance.now()-t0).toFixed(2);
  result.three=time(i=>{show(600,400,[["view",0,0,600,400]],[6+i/10,40,.9,0,0],0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,image)});
 }catch(error){result.three=String(error)}
 const effects=tile(), gl=effects.getContext("webgl2");
 if(gl){
  const shader=(type,source)=>{
   let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   return s;
  };
  // A full-screen triangle, a three-ink posterisation and halftone test.
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,`#version 300 es
   out vec2 coord;
   void main(){
     vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
     coord=vec2(p.x,1.0-p.y);gl_Position=vec4(2.0*p-1.0,0,1);
   }`));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;in vec2 coord;out vec4 color;uniform sampler2D art;uniform float exposure;
   void main(){
    float y=dot(texture(art,coord).rgb,vec3(.2126,.7152,.0722))*exposure;
    float dotRadius=length(fract(gl_FragCoord.xy/4.)-.5);
    float edges=length(vec2(dFdx(y),dFdy(y)));
    vec3 a=vec3(.025,.09,.12), b=vec3(.9,.25,.09), c=vec3(.93,.87,.70);
    vec3 band=y<.24?a:y<.47?b:c;
    color=vec4(edges>.2?a:mix(band,a,.32*step(dotRadius,.6-y*.6)),1.);
   }`));
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);const exposure=gl.getUniformLocation(prog,"exposure");
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,reference);
  gl.viewport(0,0,600,400);
  result.webGL=gl.getParameter(gl.VERSION);
  result.glsl=time(i=>{gl.uniform1f(exposure,.9+i/iterations*.25);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,image)});
  gl.deleteTexture(texture);gl.deleteProgram(prog);
 }
 return result;
}
