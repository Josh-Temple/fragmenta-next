// Run after node atlas/build.mjs. These gates exercise the UI engine, not just the legacy composer.
import assert from "node:assert/strict";
import { clean, STUDIO_OPTIONS, STUDIO_DEFAULT } from "./schema.mjs";
import { composeStudio, coverage, studioWarnings, studioScopes } from "./prompt.mjs";
import {recipes,published} from "./test-recipes.mjs";
const make = (s, ref) => composeStudio(recipes, s, ref);
const { c, a, p, finish, mode, scene } = STUDIO_OPTIONS;
assert.equal(new Set([...c,...a,...p,...finish]).size,108);
assert.deepEqual(Object.keys(recipes.names).sort(),[...c,...a,...p,...finish].sort());
let cases=0;
function check(axes) {
  for (const mode of ["ja","tokens","stillEn","videoEn"]) {
    const {text,omitted}=make({...axes,mode,subject:"a paper crane",setting:"a port"});
    assert(text.length>8&&!/(undefined|null|\{subject\}|\{setting\})/.test(text),JSON.stringify(axes));
    if(["ja","tokens"].includes(mode)) {
      assert(!/[CAP]-\d{3}/.test(text),text);
      for(const id of Object.values(axes))assert(omitted.some(line=>line.includes(id)),id);
    }
    cases++;
  }
}
for(const id of Object.keys(recipes.specs))check({[id[0].toLowerCase()]:id});
for(const C of c)for(const A of a)for(const P of p)check({c:C,a:A,p:P});
assert.equal(cases,83280);
let coverageCases=0;
for(const subject of Object.keys(scene))for(const id of [...c,...a,...p,...finish]){
  const [status,why]=coverage(id,{scene:subject});
  assert(Object.hasOwn(studioScopes,status)&&why.length>2,id);
  coverageCases++;
}
assert.equal(coverageCases,540);
for(const f of finish)for(const m of Object.keys(mode)){
  const out=make({...STUDIO_DEFAULT,mode:m,finish:f,subject:"静かな 海",avoid:"看板",movement:"push",duration:7});
  assert(out.text.length>3&&!/undefined|\[object Object\]/.test(out.text),m+"/"+f);
  if(m==="json")assert(JSON.parse(out.text).source.includes(f));
  else assert(!/[CAP]-\d{3}/.test(out.text),out.text);
}
const warnings=[
  {a:"A-005",p:"P-001"},
  {a:"A-011",gaze:"カメラ目線"},
  {a:"A-021",lens:21},
  {a:"A-006",lens:180,subject:"人物の全身"},
  {p:"P-014",action:"完全に静止"},
  {light:"back",mood:"影のない空"},
];
for(const choice of warnings){
  const [warning]=studioWarnings(choice);
  assert(warning,JSON.stringify(choice));
  assert.equal(studioWarnings({...choice,...(warning.patch||{[warning.key]:warning.value})}).length,0);
}
assert.equal(make(warnings[0]).warnings[0].value,"A-002");
assert(make({...STUDIO_DEFAULT,mode:"stillEn"}).text.includes("rule of thirds"));
for(const scene of ["camera","cape"]){
  const input={scene,p:"P-014",c:"C-088",end:"C-088",mode:"json",view:"video",a:"A-018"};
  const json=JSON.parse(make(input).text);
  assert.deepEqual(json.source,["A-018"]);
  for(const key of ["c","p","end"])assert(!Object.hasOwn(json.conditions,key));
  assert(!/走る|視線リレー/.test(json.shot.join(" ")));
  assert(!/runner|run |gaze/.test(make({...input,mode:"videoEn"}).text));
}
const original=clean({public:STUDIO_DEFAULT,personal:{subject:"静かな 海"}});
assert.equal(original.personal.subject,"静かな 海");
assert.equal(JSON.stringify(original.public).includes("静かな"),false);
const change=make({...STUDIO_DEFAULT,subject:"C-001",mode:"changes"},original).text;
assert(change.includes("静かな 海 → C-001"));
assert(make({scene:"camera",mode:"stillEn"}).text.includes("twin-lens"));
assert(make({space:0,mode:"ja"}).text.includes("0 / 100"));
assert.equal(make({c:"",a:"",p:"",finish:"",mode:"ja"}).text,"");
for(const invalid of [
  {c:"C-999"},{c:["C-001"]},{a:77},{scene:"unknown"},{finish:"constructor"},
  {p:false},{space:101},{space:-1},{space:2.5},{lens:500},{duration:0},
  {palette:"custom"},{customInk:"red"},{subject:"free text"},{personal:{}},
  {mode:"javascript"},{toString:"bad"},JSON.parse('{"__proto__": {"a": "A-002"}}')
])assert.throws(()=>clean({public:invalid}),TypeError);
for(const personal of [{subject:"x".repeat(201)},{file:"photo.jpg"},{gaze:17},null,[]])
  assert.throws(()=>clean({public:{},personal}),TypeError);
assert.deepEqual(STUDIO_DEFAULT,original.public);
console.log(cases+" prompt checks; "+coverageCases+" subject/plate scopes; "+
  (finish.length*Object.keys(mode).length)+" style/format cases; warnings, data guards, omissions passed");

// A stored shot survives a switch to still output, including comparisons.
const shotFields={action:"5秒後に回転を止める",continuity:"次カット",lock:"動画固定",change:"動画変更"};
const shotState={scene:"camera",moment:"片脚を浮かせる",...shotFields};
for(const mode of Object.keys(STUDIO_OPTIONS.mode)){
 const {text}=make({...shotState,mode,view:"image"},{public:{scene:"camera"},personal:{}});
 for(const literal of Object.values(shotFields))
  assert.equal(text.includes(literal),["videoEn","story"].includes(mode),mode);
 if(["ja","stillEn","json","tokens","brief"].includes(mode))assert(text.includes(shotState.moment));
}
for(const mode of ["ja","json","videoEn","story"]){
 const {text}=make({...shotState,mode,view:"video"});
 for(const literal of Object.values(shotFields))assert(text.includes(literal));
}
for(const [impression,name] of Object.entries(STUDIO_OPTIONS.impression)){
 const [c,a,p,finish]=recipes.directions.find(row=>row[0]===name)[2].split(" ");
 const start={impression,c,a,p,finish,mode:"brief"};
 assert(make(start).text.includes("方向｜"+name+"\n"));
 const adjusted=make({...start,c:"",mood:"透明感",purpose:"poster"}).text;
 assert(adjusted.includes(name+"（個別設定） ／ 透明感 ／ ポスター"));
}

for(const [, ,axes] of published.directions){
 const [c,a,p,finish]=axes.split(" ");
 for(const scene of Object.keys(STUDIO_OPTIONS.scene))
 for(const mode of Object.keys(STUDIO_OPTIONS.mode)){
  const {text,omitted}=composeStudio(published,{...STUDIO_DEFAULT,c,a,p,finish,mode,scene});
  assert(text && !/undefined/.test(text));
  assert(omitted.some(row=>row.includes(c)));
  if(mode!=="json")assert(!/[CAP]-\d{3}/.test(text));
  else assert(JSON.parse(text).source.includes(c));
 }
}

const portraitShot={scene:"portrait",p:"P-014",a:"A-016",mode:"json"};
const bust=JSON.parse(make(portraitShot).text);
for(const key of ["p","a"])assert(!Object.hasOwn(bust.conditions,key));
assert.match(make({...portraitShot,mode:"stillEn"}).text,/left-facing profile/);
assert.equal(clean({public:portraitShot}).public.scene,"portrait");
