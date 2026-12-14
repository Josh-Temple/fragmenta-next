// LocalStorage-independent tests of the exact codec shipped in both builds.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createPlanData } from "./plans-data.mjs";
import { planDirectory } from "./plan-schema.mjs";
import { clean, STUDIO_PRIVATE } from "./studio/schema.mjs";
import "./tools/tools.js";
const catalog = JSON.parse(readFileSync(
  new URL("../docs/requirements/CONTENT_CATALOG.json", import.meta.url), "utf8",
));
const directory = planDirectory(catalog);
const cleanTools = globalThis.FragmentaTools.cleanSettings;
const d = createPlanData(directory, {cleanStudio:clean, cleanTools});
const stringify = JSON.stringify;
let rejected = 0;
function reject(fn) {
  assert.throws(fn);
  rejected++;
}
const key = "b".repeat(24);
const test = {
  studio:{
    public:{c:"C-001",a:"A-008",p:"P-001",finish:"bauhaus",mode:"tokens",space:40},
    personal:{subject:"静かな 海",mood:"持ち出さないテキスト"},
  },
  tools: cleanTools(),
};
const row = {id:key, name:"三分割と埠頭", settings:test};
const library = { ...d.empty(), pins:["swiss","C-001"], plans:[row] };
const original = stringify(library);
assert.equal(Object.keys(directory.titles).length, 334);
assert.equal(Object.keys(directory.retired).length, 84);
assert.equal(Object.keys(directory.ui).length, 30);
for (const {id} of catalog) assert.deepEqual(d.legacy([id,id]).pins,[id]);
for (const [old,id] of Object.entries(directory.retired))
  assert.deepEqual(d.legacy([old,old.toLowerCase(),id]).pins, [id]);
assert.deepEqual(d.legacy(["C-015","c-106"]).pins,["C-004","C-001"]);

const full = {names:true,subject:true,text:true};
assert.deepEqual(d.archive(library,full),library);
const archive = d.archive(library);
for (const token of [row.name, ...Object.values(test.studio.personal)])
  assert(!stringify(archive).includes(token));
assert.deepEqual(archive.plans[0].settings.studio,{public:test.studio.public});
assert.deepEqual(d.decode(d.encode(d.filtered(test,{subject:true}))).studio.personal,
  {subject:"静かな 海"});
assert.deepEqual(d.filtered(test,{text:true}).studio.personal,{mood:"持ち出さないテキスト"});
assert.deepEqual(d.filtered(test,{text:1,subject:"true"}),d.filtered(test));
assert.deepEqual(d.decode(d.encode(test)),test);
assert.deepEqual(d.preview(undefined,stringify(d.packet(test))).single,test);
assert.deepEqual(d.preview(library, original).next,library);
assert.equal(d.preview(library, original).duplicates,3);
assert.equal(d.preview(library, stringify(archive)).duplicates,3);
assert.equal(d.preview(library, '["C-001","C-002","C-002"]').duplicates,2);
const other = structuredClone(library);
other.plans[0].settings.studio.public.c="C-002";
assert.equal(d.preview(library,stringify(other)).conflicts,1);
assert.deepEqual(d.preview(library,stringify(other)).next,library);
const next = d.preview(d.empty(),original);
assert.deepEqual(next.next, library);
assert.equal(next.addPlans.length, 1);
assert.equal(next.addPins.length, 2);
assert.deepEqual(d.settings({studio:{public:{}}}),{studio:{public:{}}});
reject(()=>d.settings(test,false));
reject(()=>d.settings({studio:{public:{},personal:{subject:"入力です"}}},false));
for (const name of ["","  ","\x0b","a".repeat(61),3,null]) reject(()=>d.validName(name));
for (const id of ["C-999","toString","__proto__","constructor","",{},null])
  reject(()=>d.known(id));

let controlKeys=0;
for (const [id,controls] of Object.entries(directory.ui)) {
  const values=Object.fromEntries(controls.map(([k,v])=>[k,v]));
  const ui = {id,values,width:600,bad:true,dark:true,reduce:true,bounds:true};
  assert.deepEqual(d.decode(d.encode({...test,ui})).ui,ui,id);
  for (const [k,min,max,step] of controls) {
    controlKeys++;
    for (const bad of [min-step,max+step,min+step/2,String(min),null,{},Infinity,NaN])
      reject(()=>d.checkUI({...ui, values:{...values,[k]:bad}}));
  }
  for (const bad of [{width:361},{values:[]},{values:{...values,unknown:1}},
                      {dark:0},{bad:null},{bounds:"yes"},{reduce:1},{chat:"秘密"},{id:"C-001"}])
    reject(()=>d.checkUI({...ui,...bad}));
}
for (const patch of [
  {setting:undefined},{image:"data:image/png;base64,aA=="},{history:[]},{files:[]},
  {studio:null},{studio:{personal:{subject:"主題"}}},{studio:{public:[]}},
  {studio:{public:{c:"C-999"}}},{studio:{public:{finish:"not-a-style"}}},
  {studio:{public:{mode:"constructor"}}},{studio:{public:{mode:"unknown","__dummy":1}}},
  {studio:{public:{subject:"秘密"}}},{studio:{public:{space:-1}}},
  {studio:{public:{lens:115.5}}},{studio:{public:{palette:"custom"}}},
  {studio:{public:{},personal:{subject:"\x00"}}},{studio:{public:{},personal:{text:"a"}}},
  {tools:[{}]},{tools:{...test.tools,type:{...test.tools.type,text:"秘密"}}},
  {tools:{...test.tools,color:{...test.tools.color,palette:["#fff"]}}},
  {tools:{...test.tools,color:{...test.tools.color,locked:[0,0,0,0,0]}}},
  {tools:{...test.tools,type:{...test.tools.type,size:999}}},
  {ui:{id:"elastic-button"}},
]) reject(()=>d.settings({...test,...patch}));
const valid = catalog.slice(0,100).map(x=>x.id);
assert.equal(d.legacy(valid).pins.length,100);
reject(()=>d.legacy([...valid,catalog[100].id]));
reject(()=>d.library({...library,pins:valid}));
reject(()=>d.preview(d.legacy(valid),original));
reject(()=>d.library(["C-001"]));
for (const corrupt of [
  true, 0, null, {}, {pins:[]}, {...library,version:2}, {...library, type:"not-fragmenta"},
  {...library,plans:[row,row]}, {...library,plans:[row, {...row,id:1}]},
  {...library,plans:[row,{...row,id:"c".repeat(24),name:""}]},
  {...library,plans:[row,{}]}, {...library,plans:[null]},
  {...library,pins:["C-001","UNKNOWN"]}, {...library,pins:"swiss"},
  {...library,unknown:true}, [1], ["C-001",false], ["C-001",["C-001"]],
  ["C-001",null],["C-001","unknown"], ["constructor"],["__proto__"],
  {...d.packet(test),version:10}, {...d.packet(test),attachment:{}},
  {...d.packet(test),settings:{}}, {type:"fragmenta.plan",version:1,settings:{tools:test.tools}},
]) reject(()=>d.preview(library,stringify(corrupt)));
reject(()=>d.preview(library,'{"__proto__":true}'));
reject(()=>d.preview(library,'{"type":"fragmenta.library",'));
assert.deepEqual(d.salvage({...library,plans:[row,{}],pins:[...library.pins,1]}),library);
assert.deepEqual(d.salvage(["C-015","C-015",3,"bad"],true).pins,["C-004"]);
assert.deepEqual(d.salvage({...library,version:20}),d.empty());
assert.equal(stringify(library),original);
const boundary = '["海"]' + " ".repeat(d.maxBytes - 7);
assert.equal(Buffer.byteLength(boundary),8_000_000);
assert.deepEqual(d.parse(boundary),["海"]);
reject(()=>d.parse(boundary+" "));
for(const token of ["",null,"***","a","A".repeat(d.maxURL+1),"aW52YWxpZA","_w"])
  reject(()=>d.decode(token));
const long = {studio:{public:{},personal:Object.fromEntries(
  Object.keys(STUDIO_PRIVATE).map(k=>[k,"文".repeat(200)]),
)}};
reject(()=>d.encode(long));
assert.deepEqual(d.preview(undefined,stringify(d.packet(long))).single,long);
console.log(JSON.stringify({catalog:334, retired:84, works:30, controlKeys, rejected, utf8Boundary:d.maxBytes}));

const shotPlan={studio:{public:{scene:"camera",impression:"speed",mode:"stillEn"},personal:{moment:"跳躍",action:"5秒後に回転を止める",continuity:"次",lock:"固定",change:"変更"}}};
assert.deepEqual(d.decode(d.encode(d.filtered(shotPlan))),{studio:{public:shotPlan.studio.public}});
assert.deepEqual(d.decode(d.encode(d.filtered(shotPlan,{text:true}))),shotPlan);
assert.deepEqual(d.preview(undefined,stringify(d.packet(shotPlan))).single,shotPlan);
