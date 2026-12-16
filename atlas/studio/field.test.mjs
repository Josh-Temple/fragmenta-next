import assert from "node:assert/strict";
import {composeStudio} from "./prompt.mjs";
import {STUDIO_OPTIONS} from "./schema.mjs";
import {recipes} from "./test-recipes.mjs";

const subjects=["白い九尾の狐","赤いスポーツカー","巨大な昆虫ロボット","雪山の山頂","古い図書館","コーヒーカップ","宇宙飛行士","抽象的な幾何学模様"];
let count=0;
for(const subject of subjects)for(const a of STUDIO_OPTIONS.a)for(const mode of Object.keys(STUDIO_OPTIONS.mode)){
 const input={subject,setting:"雪原",a,c:"C-005",p:"P-014",impression:"speed",mode,space:42,movement:"still",tempo:"in",end:"C-088"};
 const run=scene=>composeStudio(recipes,{...input,scene});
 const result=run("camera");
 assert.match(result.advice,/模式図/);
 for(const scene of Object.keys(STUDIO_OPTIONS.scene))assert.deepEqual(run(scene),result);
 assert.doesNotMatch(result.text,/鏡筒|卓上|二眼|裏蓋|レンズ|旅人|岬|疾走する|barrels|tabletop|runner|Accelerate/);
 if(mode==="json"){
  const data=JSON.parse(result.text);
  assert.equal(data.subject,subject);
  for(const k of ["scene","p","tempo","movement","end"])assert(!(k in data.conditions));
 }
 if(mode==="ja"&&a==="A-015")assert(result.text.includes("真横から輪郭"));
 count++;
}
assert.equal(JSON.parse(composeStudio(recipes,{mode:"json",subject:"山",scene:"camera"}).text).setting,"");
console.log(count+" custom direction cases passed");
