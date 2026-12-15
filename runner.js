import {transform} from 'sucrase'
export function program(code,ts,cases){
const body=ts?transform(code,{transforms:['typescript']}).code:code
const checks=cases.flatMap(([sig,rows])=>rows.map(row=>{
const name=sig.split('(')[0],args=row.slice(0,-1)
return 'await __test('+JSON.stringify(name+'('+JSON.stringify(args).slice(1,-1)+')')+',()=>'+name+'(...'+JSON.stringify(args)+'),'+JSON.stringify(row.at(-1))+');'
}))
return '"use strict";(async()=>{const __out=[],__logs=[];const __fmt=v=>{try{return String(JSON.stringify(v,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort()):x)).slice(0,1600)}catch{return String(v).slice(0,1600)}};const console={log:(...a)=>{if(__logs.length<60)__logs.push(a.map(x=>typeof x==="string"?x.slice(0,1600):__fmt(x)).join(" ").slice(0,1600))}};console.warn=console.error=console.info=console.log;async function __test(label,fn,v){let expected=__fmt(v);try{let result=await fn();if((label.startsWith("twoSum(")||label.startsWith("findPair("))&&Array.isArray(result))result=[...result].sort((a,b)=>a-b);let actual=__fmt(result);__out.push({label,actual,expected,ok:actual===expected})}catch(e){__out.push({label,expected,actual:String(e),ok:false})}}\n'+body+'\n;'+checks.join('\n')+'\npostMessage({rows:__out,logs:__logs})})().catch(e=>postMessage({error:String(e)}))'
}
const frameHTML=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; connect-src 'none'"><script>
onmessage=e=>{if(e.source!==parent)return;const send=v=>parent.postMessage(v,'*');try{const w=new Worker(URL.createObjectURL(new Blob([e.data],{type:'text/javascript'})));w.onmessage=m=>{w.terminate();send(m.data)};w.onerror=x=>{w.terminate();send({error:x.message||'Syntax error'})};setTimeout(()=>{w.terminate();send({timeout:true})},2500)}catch(err){send({error:String(err)})}}
</script>`
export function run(src,finish){
const f=document.createElement('iframe');f.hidden=true;f.sandbox='allow-scripts'
const stop=()=>{clearTimeout(timer);window.removeEventListener('message',receive);f.remove()}
function receive(e){if(e.source!==f.contentWindow)return;stop();const r=e.data
finish(r?.timeout||typeof r?.error==='string'||(Array.isArray(r?.rows)&&Array.isArray(r?.logs)&&r.logs.every(x=>typeof x==='string')&&r.rows.every(x=>['label','actual','expected'].every(k=>typeof x?.[k]==='string')))?r:{error:'Invalid output'})}
const timer=setTimeout(()=>{stop();finish({timeout:true})},4500)
window.addEventListener('message',receive);f.onload=()=>f.contentWindow.postMessage(src,'*');f.srcdoc=frameHTML;document.body.append(f);return stop
}
