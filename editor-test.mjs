import vm from 'node:vm'
import {program} from './runner.js'
import {tests} from './cases.js'
import assert from 'node:assert/strict'
for(let ts of [true,false]){
const code='function firstUnique(s'+(ts?': string':'')+'){return [...s].findIndex(x=>s.indexOf(x)===s.lastIndexOf(x))}function twoSum(nums,target){for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[i]+nums[j]===target)return [i,j];return []}'
let res
await vm.runInNewContext(program(code,ts,tests(0,'')),{postMessage:x=>res=x})
assert.equal(res.rows.filter(x=>x.ok).length,11)
await vm.runInNewContext(program('function firstUnique(){return 99}',ts,tests(0,'')),{postMessage:x=>res=x})
assert.equal(res.rows.filter(x=>x.ok).length,0)
}
console.log('JS + TS passed, incorrect results caught')
