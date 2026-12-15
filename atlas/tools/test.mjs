// node atlas/tools/test.mjs — no DOM, fetch, packages or writable storage.
import assert from "node:assert/strict";
import "./tools.js";

const tools = globalThis.FragmentaTools;
const {contrast, grades, composite, lch, mapped, readColor, formats, corrections} = tools.colorMath;
const initial = tools.getSettings();
const white = "#ffffff", black = "#000000";

assert.equal(contrast(black, white),21);
assert.equal(contrast(white, black),21);
assert.equal(contrast(white, white),1);
assert.equal(contrast(black, white,0),1);
assert.deepEqual(composite(black, white,50),[127.5,127.5,127.5]);
assert.ok(Math.abs(contrast(black, white,50) - 3.976653024912438) < 1e-12);
for (const v of [null,0,"","#fff","fff000","#123456ff","#FFFFFG","rgba(1,2,3,4)"]) {
  assert.equal(contrast(white,v),null);
  assert.equal(contrast(v,black),null);
  assert.equal(readColor("HEX",v),null);
}
for (const v of [-1,Infinity,101,null,NaN,"85"])
  assert.equal(contrast(black,white,v),null);
assert.equal(grades(null),null);
const thresholds = [4.5,7,3,4.5,3]; // normal AA/AAA, large AA/AAA, non-text
for (const [fg,floor] of [["#919695",3],["#77767c",4.5],["#5e575e",7]]) {
  const r = contrast(fg,white);
  assert.equal(+r.toFixed(2),floor);
  assert.ok(r < floor);
  assert.deepEqual(grades(r), thresholds.map(v=>floor>v));
  assert.deepEqual(grades(floor),thresholds.map(v=>floor>=v));
}

// A six-digit colour must survive selection, display and re-entry. In
// particular #0000ff used to return a visibly different blue after rounding.
let cases = 0;
for (let r=0; r<=255; r+=5) for (let g=0; g<=255; g+=5) for (let b=0; b<=255; b+=5) {
  const s = "#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("");
  for (const [format,output] of Object.entries(formats)) {
    assert.equal(readColor(format,output(s)).hex,s);
    cases++;
  }
}
assert.ok(Math.abs(lch("#ff0000")[0]-0.62795536)<1e-7);
assert.equal(mapped([0.71,0.5,120]).reduced,true);
assert.ok(lch(mapped([0.71,0.5,120]).hex)[1] < 0.5);
assert.equal(readColor("HSL","hsl(120, 100%, 50%)").hex,"#00ff00");
assert.equal(readColor("RGB","rgb(0 0 255)").hex,"#0000ff");
for (const [space,bad] of [
  ["OKLCH","40% 0.8 60"],["OKLCH","110% 0.12 89"],["RGB","0 0 256"],
  ["RGB","1,,2"],["RGB","1 2 NaN"],["HSL","120 0 36%"],["HSL","120 110% 36%"],
  ["HEX","url(https://example.invalid)"],["__proto__","1 2 3"]])
  assert.equal(readColor(space,bad),null);

for (const ink of ["#aaaaaa","#ccc6bb","#978f97","#d78665","#0082fc"]) {
  for (const aim of [3,4.5,7]) {
    const paper = white;
    const c = {...initial.color, ink, paper};
    const fixes=corrections(c,aim);
    if (contrast(ink,paper)>=aim) assert.deepEqual(fixes,[]);
    else assert.ok(fixes.some(f=>f.role==="ink"));
    for (const f of fixes) {
      const next={...c,[f.role]:f.hex};
      assert.ok(f.ratio>=aim);
      assert.equal(contrast(next.ink,next.paper),f.ratio);
    }
    const locked = [true,true,false,false,false];
    assert.deepEqual(corrections({...c,locked},aim),[]);
    assert.deepEqual(corrections({...c,opacity:0},aim),[]);
  }
}

assert.deepEqual(tools.cleanSettings(initial),initial);
for(const mutate of [
  s=>s.image="private", s=>s.type.body="free text", s=>s.color.palette[0]=white,
  s=>s.type.size=0, s=>s.type.line=1.999, s=>s.type.width=Infinity,
  s=>s.type.font="constructor", s=>s.type.latin="__proto__", s=>s.color.opacity=101,
  s=>s.color.locked[2]=2, s=>s.color.palette.push("#abcdef"),
  s=>delete s.color.palette[4], s=>s.type.writing="url(x)", s=>s.color.sample="toString",
  s=>s.color.palette[3]="#f00; background:url(x)", s=>s.type=[],
  s=>Object.defineProperty(s.color,"__proto__",{value:{},enumerable:true})
]) {
  const broken=structuredClone(initial);
  mutate(broken);
  assert.throws(()=>tools.applySettings(broken),TypeError);
  assert.deepEqual(tools.getSettings(),initial,"malformed restore changed the current proof");
}
const source=structuredClone(initial);
source.color.locked[1]=true;
tools.applySettings(source);
assert.equal(tools.importPalette(["#ABCDEF","#123456"]),2);
const state=tools.getSettings();
assert.deepEqual(state.color.palette.slice(0,3), ["#abcdef",initial.color.paper,"#123456"]);
assert.deepEqual(tools.cleanSettings(state),state);
assert.throws(()=>tools.importPalette([white,"data:image/png,a"]),TypeError);
assert.deepEqual(tools.getSettings(),state);
state.color.palette.fill(black);
assert.notDeepEqual(tools.getSettings(),state);
tools.applySettings(initial);

const copy={title:"私製見本",body:"</article><script>alert(1)</script>\n波音",caption:"ABC & 海"};
const {type,color}=initial;
assert.equal(JSON.parse(tools.colorExport(color,"json")).contrast,contrast(color.ink,color.paper));
assert.ok(tools.colorExport(color,"css").includes("--fp-ink: "+color.ink));
assert.equal(tools.colorExport(color,"hex").split("\n").length,5);
for (const format of ["html","json","css","vars","steps","ai"]) {
  const text=tools.typeExport(type,color,format);
  assert.ok(text.length>30 && !text.includes(copy.title));
}
const html=tools.typeExport(type,color,"html",copy);
assert.ok(!html.includes("<script>") && html.includes("&lt;script&gt;") && html.includes("ABC &amp; 海"));
assert.deepEqual(JSON.parse(tools.typeExport(type,color,"json",copy)).text,copy);
assert.ok(!("text" in JSON.parse(tools.typeExport(type,color,"json"))));
assert.ok(!tools.typeExport(type,color,"css",copy).includes(copy.title));

console.log("PASS D/E: WCAG thresholds, alpha, "+cases+" colour round trips, locks, restores, CSS/JSON and opt-in text.");

