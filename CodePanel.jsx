import React,{useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Copy,Check,Expand,Shrink} from 'lucide-react'
import raw from './solutions.txt'

const solutions=JSON.parse(raw)
function tokens(line){
 return line.split(/("[^"]*"|'[^']*'|\b(?:function|const|let|class|private|public|constructor|if|else|for|of|while|return|break|new|continue|throw|type|number|string|boolean|null|true|false|undefined|Infinity|\d+)\b)/g).map((s,i)=>i%2?<span key={i} className={/^['"]/.test(s)?'literal':/^(number|string|boolean|\d+)$/.test(s)?'type':'keyword'}>{s}</span>:s)
}
export default function CodePanel({id,pos,t}){
 const {code,lines}=solutions[id],line=lines[pos]
 const rows=useMemo(()=>code.split('\n').map(tokens),[code])
 const box=useRef(null),active=useRef(null)
 const [large,setLarge]=useState(false),[copied,setCopied]=useState(null)
 useLayoutEffect(()=>{
  const el=box.current,row=active.current
  if(!el||!row)return
  const center=()=>{el.scrollTop=row.offsetTop-(el.clientHeight-row.offsetHeight)/2}
  center()
  if(typeof ResizeObserver==='undefined')return
  const observer=new ResizeObserver(center)
  observer.observe(el)
  return ()=>observer.disconnect()
 },[id,pos,large])
 async function copy(){
  try{await navigator.clipboard.writeText(code);setCopied(true)}
  catch{setCopied(false)}
 }
 return <div className="tsPanel">
  <div className="tsBar"><strong>TypeScript</strong><span aria-live="polite">{t('Satır','Line')} {line+1}</span>
  <button aria-label={t('Kodu kopyala','Copy code')} onClick={copy}>{copied?<Check/>:<Copy/>}</button>
  <button aria-expanded={large} aria-label={large?t('Küçült','Collapse'):t('Genişlet','Expand')} onClick={()=>setLarge(!large)}>{large?<Shrink/>:<Expand/>}</button></div>
  {copied===false&&<small role="alert">{t('Kopyalanamadı. Kodu seçerek kopyalayabilirsin.','Select the code to copy it manually.')}</small>}
  <div ref={box} className={'tsScroll'+(large?' tall':'')} tabIndex={0}>
   {rows.map((row,i)=><div className="tsLine" aria-current={i===line?'step':undefined} ref={i===line?active:null} key={i}><span aria-hidden="true">{i+1}</span><code>{row}</code></div>)}
  </div>
 </div>
}
