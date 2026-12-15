import {auth} from './auth'
import html from './dist/index.html'
import css from './dist/style.css'
import js from './dist/app.js.txt'
export default {async fetch(req,env){
const gate=await auth(req,env);if(gate)return gate;const url=new URL(req.url)
const result=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store'}})
if(url.pathname!='/api/state'){
const asset={'/':[html,'text/html'],'/style.css':[css,'text/css'],'/app.js':[js,'application/javascript']}[url.pathname]
return asset?new Response(asset[0],{headers:{'Content-Type':asset[1]+'; charset=utf-8','Cache-Control':'no-store'}}):new Response('',{status:404})
}
const id=(await env.DB.prepare('SELECT owner FROM accounts LIMIT 1').first())?.owner||'developer'
if(req.method==='GET'){
const row=await env.DB.prepare('SELECT rev,data FROM accounts WHERE owner=?').bind(id).first()
return result(row?{rev:row.rev,data:JSON.parse(row.data)}:{rev:0,data:null})
}
if(req.method!=='PUT'||req.headers.get('content-type')!=='application/json'||req.headers.get('origin')!==url.origin)return result({},403)
const {rev,data}=await req.json()
if(!Number.isSafeInteger(rev)||rev<0||!data||!Array.isArray(data.jobs)||!Array.isArray(data.cash)||!data.done||!data.notes)return result({},400)
const value=JSON.stringify(data)
if(new TextEncoder().encode(value).length>1500000)return result({},413)
const op=rev===0?env.DB.prepare('INSERT OR IGNORE INTO accounts(owner,rev,data) VALUES (?,1,?)').bind(id,value):env.DB.prepare('UPDATE accounts SET data=?,rev=rev+1 WHERE owner=? AND rev=?').bind(value,id,rev)
return (await op.run()).meta.changes?result({rev:rev+1}):result({},409)
}}
