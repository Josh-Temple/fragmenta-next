// Compare RGB output through the actual worker bridge with the native CLI.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import vm from "node:vm";
const context=vm.createContext({
  TextEncoder,atob,
  ImageData:class {constructor(data){this.data=data}}
});
vm.runInContext(readFileSync("atlas/07g1/print.js","utf8"),context);
for(const name of ["city","landscape"]){
  const binaryURL="data:application/wasm;base64,"+readFileSync("atlas/07g1/"+name+".wasm").toString("base64");
  for(const values of [[0,1,0,1],[-1,.7,-1,.7],[1,1.3,1,1.3]]){
    const width=640,height=360;
    const {data}=await context.printFrame({name,width,height,values,binaryURL});
    const rgb=execFileSync("tools/07g1/"+name,[width,height,...values,0,0].map(String));
    let error=0, peak=0;
    for(let i=0;i<rgb.length;i++){
      const delta=Math.abs(rgb[i]-data[i+Math.floor(i/3)]);
      peak=Math.max(peak,delta);
      error+=delta;
    }
    console.log(name,values,(error/rgb.length).toFixed(5),peak);
    if(!(error/rgb.length<2)) process.exitCode=1;
  }
}
