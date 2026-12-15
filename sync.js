const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function merge(base,local,remote){
if(!remote)return local
let out={...remote}
for(let key of Object.keys(local)){
 const v=local[key],old=base[key]
 if(same(old,v))continue
 if(typeof v==='string'){out[key]=v;continue}
 const arr=Array.isArray(v),map=x=>arr?Object.fromEntries(x.map(r=>[r.id,r])):x
 const before=map(old),after=map(v),next={...map(remote[key])}
 for(let k of new Set([...Object.keys(before),...Object.keys(after)])){
 if(!same(before[k],after[k])){if(k in after)next[k]=after[k];else delete next[k]}
 }
 out[key]=arr?Object.values(next).sort((a,b)=>b.id-a.id):next
}
return out
}
export function connect(initial,empty,set,status){
let base=JSON.parse(localStorage.dqBase||'null')||empty,local=initial,busy=false,delay
function save(v){local=v;localStorage.devq90=JSON.stringify(v);set(v)}
async function sync(){
if(busy)return
busy=true
try{
const get=await fetch('/api/state',{cache:'no-store'})
if(!get.ok)throw Error()
let {rev,data}=await get.json(),next=merge(base,local,data)
if(!same(next,data)){
status('Saving…')
const put=await fetch('/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data:next}),keepalive:false})
if(put.status===409){setTimeout(sync,350);return}
if(!put.ok)throw Error()
}
const latest=merge(base,local,next)
base=next;localStorage.dqBase=JSON.stringify(base)
if(!same(latest,local))save(latest)
status(same(base,local)?'Synced':'Saving…')
if(!same(base,local))setTimeout(sync,300)
}catch{status('Local only · retry')}finally{busy=false}
}
sync()
setInterval(()=>{if(!document.hidden)sync()},15000)
window.addEventListener('focus',sync)
window.addEventListener('online',sync)
document.addEventListener('visibilitychange',sync)
return {sync,edit(v){save(v);status('Saving…');clearTimeout(delay);delay=setTimeout(sync,400)}}
}
