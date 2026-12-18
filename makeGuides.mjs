// Compile only the bundled teaching examples, never editor input.
import {readFileSync,writeFileSync} from 'node:fs'
import {transform} from 'sucrase'
import assert from 'node:assert/strict'
const expected=[[1,2,2,3,5,6],2,3,5,2,[4,5,1,2,3],3,7,true,2,3,6,[12,8,6],1,7]
const guides=readFileSync('guideSources.txt','utf8').trim().split('\n---\n').map((block,id)=>{
 const [args,...rows]=block.split('\n'),input=JSON.parse(args),frames=[],notes=[],code=[]
 const names=[...new Set([...block.split('\n').map(l=>l.split(' // ')[0]).join('\n').matchAll(/(?:let |const |\b)(\w+)(?=:number|=)|(?:let |const )(\w+)/g)].map(m=>m[1]||m[2]).filter(n=>!/^\d+$/.test(n)))]
 const compiled=rows.map((row,k)=>{
  let [s,note]=row.split(' // ')
  code.push(s)
  if(!note)return s
  notes[k]=note.split('|')
  let read=names.map(n=>n+':()=>'+(id===11&&['a','pos'].includes(n)?'this.':'')+n).join(',')
  let capture='snap('+k+',{'+read+'})'
  let t=s.trim()
  if(t.startsWith('if(')||t.startsWith('while(')){
   let a=s.indexOf('('),b=s.lastIndexOf(')')
   return s.slice(0,a+1)+'test('+s.slice(a+1,b)+',()=>'+capture+')'+s.slice(b)
  }
  if(t.startsWith('for('))return s+capture+';'
  if(t.startsWith('return ')||t.startsWith('reverse('))return capture+';'+s
  if(t.startsWith('a:number')||t.startsWith('pos='))return s+'; _step'+k+'='+capture
  return s+';'+capture
 }).join('\n')
 function snap(line,read){
  let state={}
  for(const [key,get] of Object.entries(read)){
   try{let v=get();if(typeof v==='number'||Array.isArray(v))state[key]=v;else if(v instanceof Map)state[key]=[...v].map(x=>x.join('→')).join(' ')||'∅'}catch{}
  }
  frames.push({line,state:structuredClone(state)})
 }
 const call=id===11?'const set=new RandomizedSet();for(const x of [8,3,6])set.insert(x);set.remove(3);return set.getRandom()':'return '+rows[0].split('(')[0].split(' ')[1]+'(...input)'
 let value=Function('snap','test','input','Math',transform(compiled,{transforms:['typescript']}).code+'\n'+call)(snap,(ok,record)=>{record();frames.at(-1).ok=ok;return ok},input,Object.assign(Object.create(Math),{random:()=>0.75}))
 const result=value??input[0]
 assert.deepEqual(result,expected[id])
 for(let f of frames)for(let s of notes[f.line])for(let [,key] of s.matchAll(/\{(\w+)/g))assert(key in f.state,id+' '+s)
 return {code:code.join('\n'),notes,frames,result}
})
assert.equal(guides.length,15)
writeFileSync('guideSteps.json',JSON.stringify(guides))
