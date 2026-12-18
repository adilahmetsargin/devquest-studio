import CodePanel from './CodePanel'
import {english} from './frameLanguage'
import React,{useEffect,useState,useRef} from 'react'
import {Play,Pause,RotateCcw,ChevronLeft,ChevronRight} from 'lucide-react'
import {timelines} from './visual'
const colors=['#6df3cd','#ffbb72','#c8adff']
const labels={i:'Okunan konum',j:'İkinci konum',L:'Sol',R:'Sağ',M:'Orta',w:'Yazma',k:'Hedef',S:'Başlangıç',F:'Hızlı',min:'En küçük',max:'En uzak',top:'Tepe'}
export default function Frames({id,start,t,s,save,finish}){
 const local=x=>t(x,english(x))
 const frames=timelines[id],last=frames.length-1
 const [pos,P]=useState(Math.min(start,last)),[play,A]=useState(false),[ms,T]=useState(2600)
 const f=frames[pos],old=frames[pos-1],end=pos===last
 const box=useRef(null)
 function move(n,auto=false){if(!auto||n===last)A(false);P(n);save(frames[n].page,n);if(box.current)box.current.scrollTop=0}
 useEffect(()=>{if(play&&!end){const timer=setTimeout(()=>move(pos+1,true),ms);return()=>clearTimeout(timer)}},[pos,play,ms])
 useEffect(()=>{const el=box.current?.querySelector('.hot');if(el){let area=el.closest('.strip');if(area.scrollWidth>area.clientWidth)area.scrollLeft=el.offsetLeft-area.clientWidth/2+el.offsetWidth/2}},[pos])
 const tree=[68,70,71,77,78,79,80,81,82,83,84,85,87,88].includes(id+1)
 const grid=[34,35,36,37,38,89,90,95,100,105,107,110,115,129,143,144,150].includes(id+1)
 const linked=id>=56&&id<66
 let offset=0
 return <div className="viz">
 <div className="vtop"><button aria-label={t('Başa sar','Replay')} onClick={()=>move(0)}><RotateCcw/></button><button onClick={()=>{if(end)move(0);A(!play)}}>{play?<Pause/>:<Play/>}{play?t('Duraklat','Pause'):t('Oynat','Play')}</button><select aria-label={t('Hız','Speed')} value={ms} onChange={e=>T(+e.target.value)}><option value="5200">0.5×</option><option value="2600">1×</option><option value="1300">2×</option></select><em>{pos+1}/{frames.length}</em></div>
 <input aria-label={t('Adım','Step')} type="range" min={0} max={last} value={pos} onChange={e=>move(+e.target.value)}/>
 <div className="board" ref={box}>
 {f.data.map((row,r)=>{
 const begin=offset;offset+=row.length
 return <div className={'strip '+(tree?'tree ':'')+(grid?'gridline ':'')+(linked?'chain':'')} key={r}>
 {row.map((value,col)=>{
 const index=begin+col,hits=f.p.map((p,j)=>p.index===index?j:-1).filter(x=>x>=0)
 const active=hits.length>0,windowed=f.p[0].name==='L'&&index>f.p[0].index&&index<f.p.at(-1).index
 return <div key={col} className={'slot '+(active?'hot ':'')+(windowed?'windowed ':'')} style={{'--ink':colors[hits[0]]}}>
 {!tree&&!grid&&<small>{col}</small>}<b className={old&&old.data[r]?.[col]!==value?'mutated':''}>{value}</b>
 {(!grid&&!tree||active)&&<div className="arrows">{hits.map(j=><span key={j} style={{color:colors[j]}}>↑{local(f.p[j].name)}</span>)}</div>}
 </div>})}</div>})}
 </div>
 <div className="variables">{f.p.map((p,j)=>{let prev=old?.p[j].index;const coord=(n,board=f.data)=>{if(n<0)return '–';let a=0;while(n>=board[a].length)n-=board[a++].length;return grid?'('+a+','+n+')':tree?'@'+board[a][n]:String(n)};return <span key={j} title={local(labels[p.name])} style={{color:colors[j]}}>{local(p.name)} {prev!=null&&prev!==p.index&&<del>{coord(prev,old.data)} → </del>}{coord(p.index)}</span>})}</div>
 <div className="variables">{f.v.map(({name,value},i)=>{const before=old?.v[i].value,change=before!==undefined&&before!==value;return <span className={change?'delta':''} key={i}>{local(name)} <b>{change&&<del>{local(before)} → </del>}{local(value)}</b></span>})}</div>
 <div className="pager"><button disabled={!pos} onClick={()=>move(pos-1)}><ChevronLeft/>{t('Geri','Back')}</button><button className="primary" onClick={()=>end?finish():move(pos+1)}>{end?t('Okudum','Mark read'):t('İleri','Next')}{!end&&<ChevronRight/>}</button></div>
 <CodePanel id={id} pos={pos} t={t}/>
 <p lang={t('tr','en')}>{s[f.page]}</p>{end&&<em>{t('Zaman','Time')} · {s[4]==='üstel'?t('Üstel','Exponential'):'O('+local(s[4])+')'}</em>}
 </div>
}
