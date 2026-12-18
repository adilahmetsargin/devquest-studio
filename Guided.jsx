import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight,Play,Pause,RotateCcw} from 'lucide-react'
import CodePanel from './CodePanel'
import raw from './guided.txt'
import steps from './guideSteps.json'
import styles from './guided.css'

const headings=[
 'Problemi anla|Understand the problem','Örnekleri incele|Explore examples','İlk çözümü düşün|Try the straightforward approach','Daha iyisini keşfet|Find a better way','Tekniği öğren|Learn the technique','Adım adım izle|Walk through it','Tahmin et|Make a prediction','Kodu incele|Read the code','Complexity öğren|Time and space','Mülakat provası|Interview practice','Mini test|Mini quiz'
]
const lessons=raw.trim().split('\n').filter(Boolean)
const color={i:'#69ecd0',j:'#ffbe7c',k:'#c7adff',w:'#c7adff',r:'#ffbe7c',l:'#69ecd0',start:'#c7adff',end:'#c7adff',far:'#ffbe7c',h:'#69ecd0'}
function Board({id,state,old,t}){
 const pointers=id===0?{a:['i','k'],b:['j']}:id===5?{a:['l','r']}:id===13?{gas:['i','start'],cost:['i']}:{a:['i','w','end','far','h'],c:['i'],out:['i']}
 const entries=Object.entries(state)
 return <>
 {entries.filter(([,v])=>Array.isArray(v)).map(([name,arr])=><div className="gStrip" key={name}><b>{name}</b>{!arr.length?'∅':arr.map((v,i)=>{
  const marks=pointers[name]?.filter(x=>state[x]===i)||[]
  const changed=old[name]&&old[name][i]!==v
  const blank=id===0&&name==='a'&&i>=state.m&&v===0
  return <div key={i} className={changed?'gChange':''}><small>{i}</small><strong style={{borderColor:color[marks[0]]}}>{blank?'_':v}</strong><div>{marks.map(x=><span style={{color:color[x]}} key={x}>{x} </span>)}</div></div>
 })}</div>)}
 <div className="gVars">{entries.filter(([,v])=>!Array.isArray(v)).map(([key,v])=><span key={key} style={{color:color[key]}}>{key} {old[key]!=null&&old[key]!==v&&<del>{old[key]} → </del>}<b>{v}</b></span>)}</div>
 </>
}
export default function Guided({id,t,notes,write,today,onNext}){
 const key='guide:'+id, trace='trace:'+id, data=notes[key]||{}
 const {page=0,pred,answers=[],stars=0,finished=false}=data
 const [play,auto]=useState(false),[practice,setPractice]=useState(false)
 const root=useRef(null)
 const text=s=>{const [a,b]=s.split('|');return t(a,b??a)}
 const d=lessons.slice(id*13,id*13+13)
 const pos=(page===7?data.codePos:data.pos)??0
 const {frames,code,result}=steps[id],f=frames[pos],last=frames.length-1
 const review=page===7,walking=page===5||review
 const quiz=page===10,testing=quiz&&!finished
 const qIndex=quiz?Math.min(answers.length,2)+1:0
 const [prompt,...options]=d[9+qIndex].split(';')
 const why=options.pop()
 const [choice,choose]=useState(null)
 const picked=quiz?choice:pred
 const points=answers.filter(x=>x===0).length
 function save(patch,done=false){
  write({...notes,traceLast:id,[key]:{...data,...patch},...(done?{[trace]:{...notes[trace],done:true},['study:'+today]:true}:{})})
 }
 function go(n){
  auto(false);choose(null);setPractice(false)
  save({page:n})
 }
 function move(n,playing=false){if(!playing||n===last)auto(false);save(review?{codePos:n}:{pos:n})}
 useEffect(()=>{if(play&&pos<last){const h=setTimeout(()=>move(pos+1,true),3300);return()=>clearTimeout(h)}},[play,pos,notes])
 useLayoutEffect(()=>{const box=root.current?.closest?.('[role=dialog]');if(box)box.scrollTop=0},[page,answers.length,finished])
 function submit(){
  const next=answers.concat(choice),end=next.length===3
  choose(null)
  save({answers:next,finished:end,...(end?{stars:Math.max(stars,next.filter(x=>x===0).length)}:{})},end)
 }
 const note=text(steps[id].notes[f.line].join('|')).replace(/\{(\w+)(?:\.(\w+))?\}/g,(_,a,b)=>b?f.state[a][f.state[b]]:f.state[a])
 const ask=page===6||testing
 const sequence=[0,1,2].map(i=>(i+id*2+qIndex*2+1)%3)
 const example=<div className="gExample">{d[1].split(' / ').map((v,i)=><div key={i}>{v}</div>)}</div>
 const codeView=<CodePanel id={id} pos={pos} t={t} custom={{code,lines:frames.map(x=>x.line)}} onLine={(_,n)=>move(n)}/>
 return <div className="guide" ref={root}>
 <style>{styles}</style>
 <div className="gTop"><span>{page+1} / 11</span><select aria-label={t('Aşama','Stage')} value={page} onChange={e=>go(+e.target.value)}>{headings.map((x,i)=><option key={x} value={i}>{text(x)}</option>)}</select></div>
 <div className="gProgress">{headings.map((x,i)=><i key={x} className={i<=page?'lit':''}/>)}</div>
 {page===0&&<><em>{t('Kısa soru','The question')}</em><p>{text(d[0])}</p>{example}</>}
 {page===1&&<>{example}<p>{text(d[2])}</p></>}
 {page>=2&&page<=4&&<><p>{text(d[page+1])}</p>{example}</>}
 {walking&&<>
 {review&&<small>{t('Bir işlem satırına dokun. Örnekte ilk çalıştığı anı ve etkisini gör.','Tap an operation to see its first execution and effect.')}</small>}
 {review&&codeView}
 <div className="gControls">
 <button aria-label={t('Yeniden','Restart')} onClick={()=>move(0)}><RotateCcw/></button>
 <button disabled={!pos} aria-label={t('Önceki adım','Previous step')} onClick={()=>move(pos-1)}><ChevronLeft/></button>
 <button aria-label={play?t('Duraklat','Pause'):t('Oynat','Play')} onClick={()=>{if(pos===last)move(0);auto(!play)}}>{play?<Pause/>:<Play/>}</button>
 <b>{pos+1}/{frames.length}</b>
 <button disabled={pos===last} aria-label={t('Sonraki adım','Next step')} onClick={()=>move(pos+1)}><ChevronRight/></button>
 </div>
 <input aria-label={t('Adım','Step')} type="range" min="0" max={last} value={pos} onChange={e=>move(+e.target.value)}/>
 <Board id={id} state={f.state} old={frames[pos-1]?.state||{}} t={t}/>
 <p className="gExplain" aria-live="polite">{note} {f.ok!=null&&<b>{f.ok?t('Evet','Yes'):t('Hayır','No')}</b>}</p>
 {!review&&codeView}
 {pos===last&&<div className="gExample">{t('Sonuç','Result')} → {JSON.stringify(result)}</div>}
 </>}
 {ask&&<>
 <small>{quiz?t('Soru ','Question ')+(qIndex)+'/3 · ★ '+points:t('Puan yok. Önce kendin düşün.','Unscored. Try to reason it out first.')}</small>
 {page===6&&<div className="gExample">{d[1].split(' / ').slice(0,[0,13].includes(id)?2:1).join('  ·  ')}</div>}
 <p>{text(prompt)}</p>
 {sequence.map(i=><button className={'option '+(picked==null?'':!i?'right':picked===i?'wrong':'')} key={i} disabled={picked!=null} onClick={()=>quiz?choose(i):save({pred:i})}>{picked!=null&&!i?'✓ ':picked===i?'× ':''}{text(options[i])}</button>)}
 {picked!=null&&<p className="gExplain" role="status"><b>{picked===0?t('Doğru. ','Correct. '):t('Doğru cevap ','Correct answer ')+text(options[0])+'. '}</b>{text(why)}</p>}
 </>}
 {page===8&&<><div className="gExample">{t('Zaman','Time')} · {d[6].split(' · ')[0]}<br/>{t('Ek alan','Extra space')} · {d[6].split(' · ')[1]}</div><p>{text(d[7])}</p><small>{t('n giriş uzunluğu. O(1) girdi büyüdükçe sabit kalır. O(n) girdiyle birlikte doğrusal büyür.','n is input length. O(1) stays constant. O(n) grows linearly with the input.')}</small></>}
 {page===9&&<><p>{t('Çözümünü İngilizce sesli anlat. İlk fikrin neydi? Neyi iyileştirdin? Süre ve bellek maliyeti ne?','Explain your solution aloud. What did you try first? What improved? What are the time and space costs?')}</p><button className="option" onClick={()=>setPractice(!practice)}>{practice?t('Örneği gizle','Hide sample'):t('Örnek cevabı göster','Show sample answer')}</button>{practice&&<p lang="en" className="gExplain">{d[8]} {id===11?'Average time per operation':'Time'} is {d[6].split(' · ')[0]} and extra space is {d[6].split(' · ')[1].replace('*','')}{id===12?', excluding the output':id===10?', assuming a linear sorting buffer':''}.</p>}</>}
 {quiz&&finished&&<><div className="gScore">{'★'.repeat(points)}{'☆'.repeat(3-points)}</div><p>{points}/3 · {t('En iyi','Best')} {stars}/3</p>
 {answers.map((a,j)=>{const parts=d[j+10].split(';');return a===0?null:<details key={j}><summary>{text(parts[0])}</summary><p>{text(parts[1])} · {text(parts[4])}</p></details>})}
 <button className="option" onClick={()=>save({answers:[],finished:false})}>{t('Testi tekrar çöz','Retry quiz')}</button></>}
 <div className="gNav"><button disabled={!page} onClick={()=>go(page-1)}>{t('Geri','Back')}</button>
 {testing?<button className="primary" disabled={choice==null} onClick={submit}>{qIndex===3?t('Sonucu gör','See score'):t('Sonraki soru','Next question')}</button>:quiz?<button className="primary" onClick={onNext}>{id===14?t('Listeye dön','Back to list'):t('Sonraki ders','Next lesson')}</button>:<button className="primary" disabled={page===6&&pred==null} onClick={()=>page===5&&pos<last?move(pos+1):go(page+1)}>{page===5&&pos<last?t('Sonraki adım','Next step'):page===9?t('Mini teste geç','Take quiz'):t('Devam','Continue')}</button>}
 </div>
 </div>
}
