import {timelines} from './visual.js'
import assert from 'node:assert/strict'
assert.equal(timelines.length,150)
let n=0
timelines.forEach((a,i)=>{
assert.equal(new Set(a.map(f=>f.page)).size,4)
for(const f of a){
 n++
 for(const p of f.p)assert(Number.isInteger(p.index)&&p.index>=-1&&p.index<f.data.flat().length,'pointer '+(i+1)+' '+JSON.stringify(p))
 for(const v of f.v)assert(v.value,'value '+(i+1)+' '+JSON.stringify(v))
}})
console.log(n,'frames')
