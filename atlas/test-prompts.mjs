import { composeText } from './compose.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync(new URL('../dist/recipes.json',import.meta.url)))
const keys=Object.keys(data.specs)
const group=k=>keys.filter(id=>id.startsWith(k+'-'))
let tests=0
function test(axes){
  for (const mode of ['ja','tokens','stillEn','videoEn']){
    const {text}=composeText(data,{...axes,mode,finish:'',subject:'a paper crane',setting:'a port'})
    assert(text.length>8&&!/(undefined|null|\{subject\}|\{setting\})/.test(text),JSON.stringify(axes))
    if(['ja','tokens'].includes(mode)) for(const id of Object.values(axes)) assert(text.includes(id))
    tests++
  }
}
for (const id of keys) test({[id[0].toLowerCase()]:id})
for (const c of group('C')) for(const a of group('A')) for(const p of group('P')) test({c,a,p})
assert.equal(tests,83280)
console.log(tests,'single and three-axis format checks passed')
