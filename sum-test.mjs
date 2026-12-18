import assert from 'node:assert/strict'
import vm from 'node:vm'
import {program} from './runner.js'
import {trace,award,publicTests,hiddenTests,blanks} from './sumEngine.js'
const solve=blanks.replace('___','target - nums[i]').replace('___','seen.get(need)!').replace('___','nums[i]')
for(const code of [solve,'function twoSum(){return []}']){
 let result
 await vm.runInNewContext(program(code,true,[['twoSum(nums,target)',[...publicTests,...hiddenTests]]]),{postMessage:r=>result=r})
 assert.equal(result.rows.length,12)
 assert.equal(result.rows.every(x=>x.ok),code===solve)
}
for(const fast of [false,true]){
 const ts=trace(fast,false,a=>a),java=trace(fast,true,a=>a)
 assert.deepEqual(ts.frames.map(x=>x.words),java.frames.map(x=>x.words))
 for(const t of [ts,java])for(const line of t.lines)assert(t.code.split('\n')[line]?.trim())
 let result
 await vm.runInNewContext(program(ts.code,true,[['twoSum(nums,target)',[...publicTests,...hiddenTests]]]),{postMessage:r=>result=r})
 assert(result.rows.every(x=>x.ok))
}
let data=award({},1,'2026-12-18')
for(const due of ['2026-12-19','2026-12-22','2026-12-29','2027-01-12','2027-02-11']){
 assert.equal(data.due,due)
 data=award(data,3,due)
}
assert.equal(data.due,null)
assert.equal(award(data,1,'2027-03-01').stars,3)
console.log('Two Sum traces, tests and review dates passed')
