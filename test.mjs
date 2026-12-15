import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from './dist/server/index.js'
import {merge} from './sync.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_accounts.sql','utf8'))
db.exec(readFileSync('drizzle/0001_sessions.sql','utf8').replace('--> statement-breakpoint',''))
const DB={prepare(sql){let s=db.prepare(sql);return {first:()=>s.get(),bind(...args){return {first:()=>s.get(...args),run:()=>({meta:s.run(...args)})}}}}}
const post=(path,password,cookie='')=>worker.fetch(new Request('https://example.org/'+path,{method:'POST',headers:{origin:'https://example.org',cookie},body:new URLSearchParams({username:'developer',password})}),{DB,DQ_PASS:'testonly'})
assert.equal((await post('login','wrong')).headers.get('location'),'/?error')
const session=async()=> (await post('login','testonly')).headers.get('set-cookie').split(';')[0]
const cookies={one:await session(),two:await session()}
let api=(user,data,rev=0)=>worker.fetch(new Request('https://example.org/api/state',{method:data?'PUT':'GET',headers:{cookie:cookies[user]||'',origin:'https://example.org','content-type':'application/json'},body:data?JSON.stringify({data,rev}):undefined}),{DB})
let a={done:{},notes:{},cash:[],jobs:[]},b={...a,cash:[{id:3}]},c={...a,notes:{1:'ok'}}
assert.equal((await api('')).status,401)
assert.equal((await api('one',b)).status,200)
assert.equal((await api('one',c)).status,409)
let row=await (await api('one')).json()
let merged=merge(a,c,row.data)
assert.deepEqual(merged,{...b,notes:c.notes})
assert.equal((await api('one',merged,row.rev)).status,200)
assert.deepEqual((await (await api('one')).json()).data,merged)
assert.deepEqual((await (await api('two')).json()).data,merged)
await post('logout','',cookies.one)
assert.equal((await api('one')).status,401)
assert.equal((await api('two')).status,200)
for(let i=0;i<6;i++)await post('login','bad')
assert.equal((await post('login','testonly')).headers.get('location'),'/?wait')
console.log('SQLite roundtrip, isolation, conflict, merge OK')
for(const [origin,site,expected] of [['null','same-origin',303],['null','cross-site',403],['https://other.example','cross-site',403],['null','same-site',403]]){
const req=new Request('https://example.org/login',{method:'POST',headers:{origin,'Sec-Fetch-Site':site},body:new URLSearchParams({username:'dummy',password:'dummy'})})
assert.equal((await worker.fetch(req,{DB,DQ_PASS:'testonly'})).status,expected)
}
console.log('Same-origin form and cross-site blocks OK')
