import React,{useEffect,useState,useRef} from 'react'
import {EditorView,basicSetup} from 'codemirror'
import {javascript} from '@codemirror/lang-javascript'
import {oneDark} from '@codemirror/theme-one-dark'
import {tests} from './cases'
import {run,program} from './runner'
import {Play,RotateCcw} from 'lucide-react'
export default function Studio({id,title,t,notes,save}){
 const [ts,T]=useState(localStorage.dqTS==='true'),[out,O]=useState(null),[busy,B]=useState(false)
 const host=useRef(),view=useRef(),latest=useRef(),cancel=useRef(),key='source:'+id+':'+(ts?'ts':'js')
 const cases=tests(id,title),start=cases.length?cases.map(([sig])=>'function '+(ts?sig.replace(/\b(\w+)(?=,|\))/g,'$1: any'):sig)+' {\n  // TODO\n  \n}').join('\n\n'):'console.log("Hello, DevQuest!")\n'
 const code=notes[key]??start
 const launch=()=>{if(busy)return;B(true);O(null);try{cancel.current=run(program(view.current.state.doc.toString(),ts,cases),r=>{B(false);O(r)})}catch(e){B(false);O({error:e.message})}}
 latest.current={launch,save}
 useEffect(()=>{
 let v=new EditorView({parent:host.current,doc:code,extensions:[basicSetup,javascript({typescript:ts}),oneDark,EditorView.lineWrapping,EditorView.updateListener.of(u=>{if(u.docChanged){O(null);latest.current.save(key,u.state.doc.toString())}})]})
 view.current=v;O(null);return()=>{cancel.current?.();v.destroy()}
 },[key])
 useEffect(()=>{let v=view.current;if(v.state.doc.toString()!==code)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:code}})},[code])
 return <div className="studio" onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();launch()}}}>
 <div className="tools"><select aria-label={t('Programlama dili','Language')} disabled={busy} value={ts?'ts':'js'} onChange={e=>{localStorage.dqTS=e.target.value==='ts';T(e.target.value==='ts')}}><option value="js">JavaScript</option><option value="ts">TypeScript</option></select>
 <button disabled={busy} onClick={()=>{if(confirm(t('Bu dildeki kod sıfırlansın mı?','Reset code for this language?')))save(key,start)}}><RotateCcw/>{t('Sıfırla','Reset')}</button>
 <button disabled={busy} className="primary" onClick={launch}><Play/>{busy?'…':cases.length?t('Testleri çalıştır','Run tests'):t('Çalıştır','Run')}</button></div>
 <div ref={host}/><div className="results">
 <small>{ts?t('Tür kontrolü yapılmaz. ','No type checking. '):''}{t('Çalıştır','Run')} · Ctrl / ⌘ + Enter · 2.5 s</small>
 {!cases.length&&<small>{t('Serbest JS/TS alanı. console.log ile çıktını gör. React, SQL ve sunucu çalıştırılmaz.','JS/TS playground. Use console.log for output. No React, SQL or server runtime.')}</small>}
 {out?.error&&<pre className="bad">{out.error}</pre>}{out?.timeout&&<p className="bad">{t('Süre sınırı aşıldı','Time limit exceeded')}</p>}
 {out?.logs?.length>0&&<pre>{out.logs.join('\n')}</pre>}
 {out?.rows&&!out.rows.length&&<p>{t('Çalıştı','Finished')}</p>}
 {cases.length>0&&<><h4>{out?.rows?out.rows.filter(x=>x.ok).length+' / '+out.rows.length+t(' geçti',' passed'):t('Örnek testler','Sample cases')}</h4>
 {out?.rows?out.rows.map((x,k)=><details key={k} open={!x.ok}><summary className={x.ok?'good':'bad'}>{x.ok?'✓':'×'} {x.label}</summary><pre>{t('Beklenen','Expected')}: {x.expected}{'\n'}{t('Sonuç','Received')}: {x.actual}</pre></details>):cases.map(([sig,rows])=><pre key={sig}>{sig.split('(')[0]}({JSON.stringify(rows[0].slice(0,-1)).slice(1,-1)}) → {JSON.stringify(rows[0].at(-1))}</pre>)}</>}
 </div></div>
}
