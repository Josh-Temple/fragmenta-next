import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {composeStudio} from "./prompt.mjs";
import {STUDIO_OPTIONS as options,clean} from "./schema.mjs";
const recipes=JSON.parse(readFileSync("dist/recipes.json"));
const write=(s,mode)=>composeStudio(recipes,{...s,mode}).text;
const examples=[];
function check(s){
 const ja=write(s,"ja"),en=write(s,"stillEn");
 const data=JSON.parse(write({...s,movement:"push",duration:8,end:"C-002"},"json"));
 for(const k of ["movement","end","duration"])assert(!(k in data.conditions));
 if(["camera","cape"].includes(s.scene)){
  assert(!/肩|顔|背中|太もも|体幹|全身|目元|走る|人物|shoulder|thigh|face and|eyes|runner|ticket|traveller/i.test(ja+en),ja+en);
  assert(!data.conditions.p);
 }
 assert(!/模式|近似|指示文のみ|ではない|省略するため/.test(ja),ja);
 assert.deepEqual(clean(clean({public:s})),clean({public:s}));
 for(const mode of Object.keys(options.mode))assert(!/undefined|\[object Object\]/.test(write(s,mode)));
 examples.push({s,ja,en});
}
for(const scene of ["harbor","city","camera","cape"]){
 for(const [, ,axes] of recipes.directions){
  const [c,a,p,finish]=axes.split(" ");
  check({scene,c,a,p,finish});
 }
 for(const a of options.a)check({scene,a});
 for(const key of ["ja","en"])assert.equal(new Set(examples.slice(-24).map(x=>x[key])).size,24);
 for(const c of options.c)check({scene,c});
}
for(const finish of options.finish)check({scene:"camera",finish});
for(const s of [{scene:"cape",a:"A-015",p:"P-014",movement:"push"},{scene:"city",a:"A-021",lens:24,subject:"夜の配達人",action:"stop at the corner"}])
 examples.push({s,ja:write({...s,view:"video"},"ja"),en:write(s,"videoEn")});
console.log(JSON.stringify(examples,null,2));
for(const [a,ja,en] of [
 ["A-013","正面","frontal"],["A-014","側面","side panels"],
 ["A-015","鏡筒","barrels"],["A-016","裏蓋","film door"]
]){
 const s={scene:"camera",a,p:"P-014"};
 assert(write(s,"ja").includes(ja));
 assert(write(s,"stillEn").includes(en));
 const data=JSON.parse(write(s,"json"));
 assert(data.terms[a][0].includes(ja)&&data.terms[a][1].includes(en));
}
