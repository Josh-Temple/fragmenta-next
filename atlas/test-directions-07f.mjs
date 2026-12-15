// Independent guard for the actual studio composer, not only the legacy formatter.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const here = process.env.ATLAS_SRC || fileURLToPath(new URL(".", import.meta.url));
const directory = process.env.ATLAS_BUILD || resolve(here, "..");
const load = leaf => JSON.parse(readFileSync(resolve(directory, leaf), "utf8"));
const moduleAt = leaf => import(pathToFileURL(resolve(here, "studio", leaf)));
const {buildRecipes} = await moduleAt("pages.mjs");
const {composeStudio, coverage, studioWarnings, studioScopes} = await moduleAt("prompt.mjs");
const {STUDIO_OPTIONS:options, clean} = await moduleAt("schema.mjs");
const catalog = load("docs/requirements/CONTENT_CATALOG.json");
const discovery = load("docs/requirements/DISCOVERY.json");
const specs = {...Object.fromEntries(catalog.filter(x=>["composition","angles","poses"].includes(x.section)).map(x=>[x.id,x.promptSpec])),...load("dist/recipes.json").specs};
const recipes = buildRecipes(specs, catalog, discovery);
const ids = new Set(Object.keys(recipes.names));
assert.equal(ids.size, 108);
assert.equal(Object.keys(specs).length, 84);
assert.deepEqual(new Set(Object.keys(recipes.finishes)), new Set(options.finish));
const fallback = options.finish.filter(id => !Object.hasOwn(discovery.finishes, id));
for (const id of fallback) {
  const source = catalog.find(item => item.id === id);
  assert.equal(recipes.finishes[id][0], source.titleJa);
  assert.equal(recipes.finishes[id][1], source.titleEn);
}
for (const bad of [{c:["C-001"]}, {finish:"C-001"}, {p:"P-025"}, {a:"A-999"}, {mode:"bogus"}]) {
  assert.throws(() => clean({public:bad}));
}
const axes = ["c","a","p","finish"];
const modes = ["ja","tokens","stillEn","videoEn"];
const broken = /\b(?:undefined|null|NaN)\b|\[object Object\]|\{(?:subject|setting)\}/i;
const get = input => {
  const result = composeStudio(recipes,input);
  assert.equal(typeof result.text,"string");
  assert.ok(result.text.length>8 && !broken.test(result.text),JSON.stringify({input,result}));
  assert.ok(!broken.test(result.advice));
  return result;
};
const four = input => {
  for (const mode of modes) {
    const {text,omitted} = get({...input,mode,subject:"a paper crane",setting:"a port"});
    if (mode === "ja" || mode === "tokens") {
      for (const axis of axes) if (input[axis]) assert.ok(!/[CAP]-[0-9]{3}/.test(text) && omitted.some(line=>line.includes(input[axis])), JSON.stringify({input,mode,text}));
    }
  }
};
let cases = 0;
for (const axis of ["c","a","p"]) for (const id of options[axis]) {
  four({[axis]:id}); cases += modes.length;
}
for (const c of options.c) for (const a of options.a) for (const p of options.p) {
  four({c,a,p}); cases += modes.length;
}
assert.equal(cases,83280);
const byScene = {};
let matrix = 0;
for (const scene of ["harbor","city","camera","cape"]) {
  const count = {};
  for (const axis of axes) for (const id of options[axis]) {
    const entry = {scene,[axis]:id};
    const [scope, reason] = coverage(id,entry);
    assert.ok(Object.hasOwn(studioScopes,scope) && reason.trim().length>0,id);
    count[scope] = (count[scope] || 0) + 1;
    if (axis==="p" && ["cape","camera"].includes(scene)) assert.equal(scope,"X");
    for (const mode of [...modes,"json"]) {
      const result = get({...entry,mode,purpose:"study"});
      if (scope === "X") {
        assert.ok(result.omitted.some(line => line.includes(id)));
        if (mode!=="json") assert.ok(!result.text.includes(id));
      } else if (mode==="ja" || mode==="tokens") {
        assert.ok(!/[CAP]-[0-9]{3}/.test(result.text) && result.omitted.some(line=>line.includes(id)),JSON.stringify({entry,mode,result}));
      }
      if (mode==="json") assert.deepEqual(JSON.parse(result.text).source, scope==="X"?[]:[id]);
      matrix++;
    }
  }
  byScene[scene] = count;
}
assert.equal(matrix,2160);
const examples = [
  [{a:"A-005",p:"P-001"},"a","A-002"],
  [{a:"A-011",gaze:"正面"},"a","A-007"],
  [{a:"A-021",lens:22},"lens",24],
  [{a:"A-005",subject:"全身"},"a","A-002"],
  [{p:"P-014",action:"完全に静止"},"p","P-017"],
  [{light:"flat",c:"C-068"},"c","C-025"],
];
for (const [input, key, value] of examples) {
  const before = JSON.stringify(input);
  const warnings = studioWarnings(input);
  assert.ok(warnings.some(x=>x.key===key && x.value===value),JSON.stringify({input,warnings}));
  assert.equal(before,JSON.stringify(input));
}
assert.match(composeStudio(recipes,{a:"A-005",p:"P-001"}).advice,/足元/);
assert.equal(composeStudio(recipes,{}).text,"");
console.log(JSON.stringify({cases, matrix, byScene, fallback, warnings: examples.length},null,2));
