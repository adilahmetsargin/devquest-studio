import Reader from './Reader'
import examples from './walkthrough.txt'
import englishExamples from './walkthrough.en.txt'
const englishCases=englishExamples.trim().split('\n').map(x=>x.split('|'))
const turkishCases=examples.trim().split('\n').map(x=>x.split('|'))
function Teaching({id,l,t,tr,start}){
 const sample=backend.examples[id]?.map(tr)??t(turkishCases,englishCases)[id]
 const [page,P]=useState(0)
 return <div className="reading" key={page}>
 <em>{t('Konu anlatımı','Lesson')} · {page+1}/3</em>
 {page===0?<><p>{tr(l[1])}</p><pre>{l[2]}</pre></>:<><h3>{page===1?t('Örnek üzerinden düşün','Worked example'):t('Neden böyle?','Explanation')}</h3>{backend.examples[id]&&<pre>{l[2]}</pre>}{page===2&&<small>{sample[0]}</small>}<p lang={t('tr','en')}>{sample[page-1]}</p></>}
 <div className="pager">{page>0&&<button onClick={()=>P(page-1)}>{t('Geri','Back')}</button>}<button className="primary" onClick={()=>page<2?P(page+1):start()}>{page===2?t('3 soruluk teste geç','Start 3 questions'):t('Devam','Continue')}</button></div></div>
}
import React,{useState} from 'react'
import {Star,Flame,Trophy,Lock,Check,Play,X,Flag,BookOpen,ChevronRight,MapPin,Code2,Layers,Box,Network,Palette,Eye,Cpu,Globe,Database,Blocks,ShieldCheck,Zap} from 'lucide-react'
import Art from './art'
import {lessons as core,units as original,interviewStart} from './curriculum'
import {javaCourse} from './javaCourse'
const backend=javaCourse(core.length)
import algorithm from './algorithm.txt'
const algo=javaCourse(core.length+backend.lessons.length,algorithm)
Object.assign(backend.examples,algo.examples)
const lessons=core.concat(backend.lessons,algo.lessons),units=original.concat(backend.units,algo.units)
const key=i=>'lesson:'+i
export const earned=notes=>lessons.filter((_,i)=>notes[key(i)]?.done).length*30
function streak(notes,today){
 let d=new Date(today+'T12:00:00Z'),n=0
 const active=()=>notes['study:'+d.toISOString().slice(0,10)]
 if(!active())d.setUTCDate(d.getUTCDate()-1)
 while(active()&&n<50000){n++;d.setUTCDate(d.getUTCDate()-1)}
 return n
}
const icons=[Code2,Layers,Box,Network,Palette,Eye,Blocks,Cpu,Globe,Database,Layers,ShieldCheck,Zap]
const stars=d=>d?.done?(d.stars??Math.max(1,3-(d.miss||0))):0
export const score=(correct,total)=>Math.round(100*correct/total)
export const progress=notes=>{
 let current=units.findIndex((u,k)=>!notes['gate:'+k]?.done)
 if(current<0)current=units.length-1
 return {current,total:lessons.reduce((n,_,i)=>n+stars(notes[key(i)]),0),passed:units.filter((_,k)=>notes['gate:'+k]?.done).length}
}
function Stars({n}){return <span className="stars" aria-label={n+'/3'}>{[1,2,3].map(i=><Star key={i} fill={i<=n?'currentColor':'none'} className={i<=n?'gold':''}/>)}</span>}
function order(count,seed){
 const a=Array.from({length:count},(_,i)=>i)
 for(let i=count-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=(seed>>>12)%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const paths=[original.slice(0,interviewStart),original.slice(interviewStart),[],backend.units.slice(0,6),backend.units.slice(6),algo.units]
export default function Learn(props){
 const [choice,select]=useState(null)
 const path=choice??([1,2,3,4,5].includes(props.notes.coursePath)?props.notes.coursePath:0)
 const {t}=props
 return <>{props.notes.twoSum?.due<=props.today&&path!==2&&<button className="primary" onClick={()=>{select(2);props.write({...props.notes,coursePath:2})}}>{t('Two Sum tekrar zamanı','Two Sum review due')}</button>}<div className="tracks studyTabs">{[t('Temeller','Foundations'),t('Mülakat','Interview'),'LeetCode 150','Java','Spring Boot',t('Algoritmalar','Algorithms')].map((v,j)=><button key={j} aria-pressed={path===j} onClick={()=>{select(j);props.write({...props.notes,coursePath:j})}}>{v}</button>)}</div>{path===2?<Reader {...props}/>:<Track key={path} {...props} path={path}/>}</>
}
function Track({notes,t,today,write,path,switchPath}){
 const units=paths[path],offset=paths.slice(0,path).reduce((sum,items)=>sum+items.length,0)
 const gateKey=i=>'gate:'+(i+offset)
 const finished=units.filter((_,i)=>notes[gateKey(i)]?.done).length
 const target=units.findIndex((_,i)=>!notes[gateKey(i)]?.done)
 const current=target<0?units.length-1:target
 const pool=units.flatMap(v=>v.ids)
 const total=pool.reduce((n,i)=>n+stars(notes[key(i)]),0),passed=finished
 const weak=pool.filter(i=>notes[key(i)]?.done&&stars(notes[key(i)])<3).sort((a,b)=>stars(notes[key(a)])-stars(notes[key(b)]))
 const [drill,D]=useState(null)
 const questions=units.flatMap(v=>v.exam)
 const rec=notes['practiceSet:'+path]||{}
 const practice=()=>{let wrong=Object.keys(rec).filter(i=>rec[i]===false).map(Number);let all=order(questions.length,Math.floor(Math.random()*1000000));D({ids:[...new Set([...wrong,...all.filter(i=>rec[i]==null),...all])].slice(0,5),step:0,hits:0})}
 const qi=drill?.ids[drill.step],questionData=questions[qi]

 const tr=s=>{let [a,b]=s.split('|');return t(a,b||a)}
 const [browse,B]=useState(null),[mode,M]=useState(null),[feedback,F]=useState(null)
 const u=browse??current,unit=units[u],Icon=icons[u%icons.length],ids=unit.ids,gate=gateKey(u),locked=u>current
 const idx=ids.findIndex(i=>!notes[key(i)]?.done),at=idx<0?ids.length:idx
 const exam=mode===-1,k=exam?gate:key(mode),data=notes[k]||{},l=lessons[mode],qs=exam?unit.exam:l?.slice(3)||[]
 const count=qs.length,queue=data.queue||[],question=feedback?.q??queue[0],q=qs[question],points=data.points||0
 const nodeName=j=>j===ids.length?t('Ünite sınavı','Unit test'):tr(lessons[ids[j]][0])
 function jump(j){B(j);M(null);F(null);window.scrollTo(0,0)}
 function launch(j){if(locked||j>at)return;B(u);F(null);M(ids[j]??-1)}
 function save(patch,practice=false){write({...notes,[k]:{...data,...patch},...(practice?{['study:'+today]:true}:{})})}
 function start(){F(null);save({active:true,queue:qs.map((_,i)=>i),points:0,answered:0,seed:Math.floor(Math.random()*100000),mistakes:[],miss:0,review:!!data.done})}
 function answer(j){
 if(feedback)return
 const ok=j===q[3],remaining=queue.slice(1),answered=data.answered??Math.min(count,count-queue.length+(data.miss||0)),pts=(data.points??(count-queue.length))+Number(ok&&answered<count)
 if(!ok&&!exam)remaining.push(question)
 const end=!remaining.length,pass=end&&(!exam||score(pts,count)>=75)
 const patch={queue:remaining,active:!end,points:pts,answered:answered+1,miss:(data.miss||0)+Number(!ok),mistakes:ok?(data.mistakes||[]):[...new Set([...(data.mistakes||[]),question])]}
 if(end){patch.last=pts;patch.best=Math.max(data.best||0,pts);patch.done=!!data.done||pass;patch.stars=Math.max(stars(data),exam?0:Math.max(1,pts))}
 save(patch,pass);F({j,q:question,ok,end,pass,pts})
 }
 React.useEffect(()=>{if(mode===null&&typeof document!=='undefined'&&u===current&&at>=3){document.querySelector('.island.now')?.scrollIntoView({block:'center'})}},[mode,u])
 const solved=ids.filter(i=>notes[key(i)]?.done).length
 const colors=['#63efc4','#b9a3ff','#ffb76d','#76cfff']
 return <div className="course" style={{'--accent':colors[u%4]}}>
 {(path===1||path>=3)&&<div className="coach"><button onClick={practice}><Zap/>{t('5 soruluk prova','5-question drill')}</button><small>{Object.values(rec).filter(v=>v===false).length} {t('tekrar','to review')}</small></div>}
 {weak.length>0&&<button className="weak" onClick={()=>{const id=weak[0];B(units.findIndex(v=>v.ids.includes(id)));M(id);F(null)}}><MapPin/>{t('Pekiştir','Review')} · {tr(lessons[weak[0]][0])}</button>}
 {drill&&<div className="overlay"><section role="dialog" className="bo mini" key={drill.step}><div className="between"><em>{t('Mülakat provası','Interview drill')} · {Math.min(5,drill.step+1)}/5</em><button aria-label={t('Kapat','Close')} onClick={()=>D(null)}><X/></button></div>
 {questionData?<><h2>{tr(questionData[0])}</h2>{path>=3&&<pre>{questionData[1]}</pre>}{order(3,qi*7919+25).map(j=><button key={j} disabled={drill.pick!=null} className={'option '+(drill.pick==null?'':j===0?'right':drill.pick===j?'wrong':'')} onClick={()=>{D({...drill,pick:j,hits:drill.hits+Number(j===0)});write({...notes,['practiceSet:'+path]:{...rec,[qi]:j===0},['study:'+today]:true})}}>{tr(questionData[2][j])}</button>)}
 {drill.pick!=null&&<><p>{tr(questionData[4])}</p><button className="primary" onClick={()=>D({...drill,pick:null,step:drill.step+1})}>{t('Devam','Continue')}</button></>}</>:<><h2>{drill.hits} / 5</h2><p>{t('Yanlışların sonraki provada önce gelir.','Missed questions come first in the next drill.')}</p><button className="primary" onClick={()=>D(null)}>{t('Yola dön','Back to path')}</button></>}</section></div>}
 <div className="questStats"><button onClick={()=>document.getElementById("syllabus").scrollIntoView()}><BookOpen/>{t("Üniteler","Units")}</button><span><Star fill="currentColor"/>{total} / {pool.length*3}</span><span><Flame/>{streak(notes,today)} {t('gün','days')}</span><span><Trophy/>{passed} / {units.length}</span></div>
 <div className="atlas"><div className="world">
 <div className="biome"><figure><Art/></figure><div><em>{t('ÜNİTE','UNIT')} {u+1} / {units.length}</em><h2>{tr(unit.name)}</h2>
 <small>{solved} / {ids.length} {t('ders','lessons')} · {ids.reduce((n,i)=>n+stars(notes[key(i)]),0)} / {ids.length*3} ★</small>
 {locked||u!==current?<button className="primary" onClick={()=>jump(current)}><MapPin/>{t('Kaldığım yere dön','Back to my unit')}</button>:<button className="primary" onClick={()=>launch(at)}><Play fill="currentColor"/>{passed===units.length?t('Sınavı tekrarla','Replay exam'):t('Devam et','Continue')}</button>}</div></div>
 <div className="courseTrail">
 {ids.concat(-1).map((i,j)=>{
 const final=i===-1,d=notes[final?gate:key(i)],closed=locked||j>at,now=!closed&&j===at&&!d?.done
 const Glyph=closed?Lock:final?Trophy:d?.done?Check:Icon
 const x=[0,1,1,0,-1,-1,0][j],to=[0,1,1,0,-1,-1,0][j+1]
 return <div className="stop" key={j} style={{'--offset':x}}>
 {!final&&<svg viewBox="0 0 200 112" className="road" preserveAspectRatio="none"><path d={'M'+(100+x*48)+' 0 C'+(100+x*48)+' 56 '+(100+to*48)+' 56 '+(100+to*48)+' 112'} fill="none" stroke={d?.done&&!locked?'var(--accent)':'#43506b'} strokeWidth="6" strokeDasharray="4 12" strokeLinecap="round"/></svg>}
 <button disabled={closed} className={'island '+(x>0?'west ':'')+(now?'now ':'')+(final?'boss ':'')+(d?.done?'cleared':'')} onClick={()=>launch(j)}>
 <span className="coin"><Glyph/></span><span className="nodeLabel">{now&&<em>{t('BURADASIN','YOU ARE HERE')}</em>}{nodeName(j)}{final?<small>{d?.done?'✓ '+score(d.best,unit.exam.length)+'%':t('Geçiş %75','Pass 75%')}</small>:<Stars n={stars(d)}/>}</span></button></div>})}</div>
 <div className="trackFoot">{locked?t('Önce önceki ünite sınavlarını geç.','Pass the earlier unit tests first.'):t('İlk turdaki her doğru bir yıldız. Yanlışları düzelterek bitirince en az bir yıldız alırsın. En iyi skorun korunur.','Each first-round correct answer earns a star. Finish corrections for at least one star. Your best score stays.')}</div>
 </div>
 <aside id="syllabus"><h3>{t('Müfredat','Curriculum')}</h3>{units.map((a,j)=>{let G=icons[j%icons.length];return <button key={j} className={u===j?'selected':''} onClick={()=>jump(j)}><G/><span>{j+1}. {tr(a.name)}<small>{a.ids.filter(i=>notes[key(i)]?.done).length}/{a.ids.length} {t('ders','lessons')}</small></span>{j>current?<Lock/>:notes[gateKey(j)]?.done?<Check/>:<MapPin/>}</button>})}</aside></div>
 {mode!==null&&<div className="overlay"><section className="mini bo" role="dialog" aria-modal="true" key={String(question)+String(feedback?.j)+String(feedback?.summary)}>
 <div className="between"><em>{exam?t('Ünite sınavı','Unit test'):tr(l[0])}</em><button aria-label={t('Kapat','Close')} onClick={()=>{M(null);F(null)}}><X/></button></div>
 {feedback?.summary?<><h2>{feedback.pass?t('Başardın!','Well done!'):t('Bir tur daha','Try again')}</h2>
 {exam?<p>{points}/{count} · {score(points,count)}% · {feedback.pass?(u===units.length-1?t('Tüm üniteleri geçtin!','All units passed!'):t('Sonraki ünite açık.','Next unit unlocked.')):t('Geçmek için en az %75 gerekiyor.','You need at least 75% to pass.')}</p>:<><Stars n={Math.max(1,points)}/><p>{t('İlk tur','First pass')} · {points}/3 {data.review?'':'+30 XP'}</p></>}
 {exam&&data.mistakes.map(j=><p key={j}>{tr(qs[j][0])}<br/><b>{tr(qs[j][2][0])}</b></p>)}
 <button className="primary" onClick={()=>{if(exam&&!feedback.pass)start();else jump(exam&&u+1<units.length?u+1:u)}}>{exam&&!feedback.pass?t('Tekrar dene','Retry'):exam&&u+1<units.length?t('Sonraki ünite','Next unit'):t('Yola dön','Back to path')}</button>
 {!exam&&points<3&&<button className="link" onClick={start}>{t('Yıldızları yükselt','Improve stars')}</button>}</>:!data.active&&!feedback?<><h2>{exam?tr(unit.name):tr(l[0])}</h2>{exam?<p>{count} {t('soru. Her soru için tek cevap. Geçiş için gereken doğru sayısı','questions. One answer per question. Correct answers needed')} {Math.ceil(count*.75)}.</p>:<Teaching id={mode} l={l} tr={tr} t={t} start={start}/>}{exam&&<button className="primary" onClick={start}>{t('Sınava başla','Start test')}</button>}</>:<>
 <div className="steps">{qs.map((_,j)=><i key={j} className={j<count-queue.length?'lit':''}/>)}</div>
 <small>{t('Kalan','Remaining')} · {queue.length}</small><h3>{tr(q[0])}</h3>{q[1]&&<pre>{path>=3?q[1]:Array.isArray(q[2])?tr(q[1]):q[1]}</pre>}
 {(()=>{const opts=Array.isArray(q[2])?q[2]:q[2].split('|');return order(opts.length,(data.seed||0)+question*89).map(j=><button key={j} className={'option '+(!feedback?'':j===q[3]?'right':j===feedback.j?'wrong':'')} disabled={!!feedback} onClick={()=>answer(j)}>{mode===9&&question===2?t(opts[j],['No','Yes'][j]):tr(opts[j])}{feedback&&j===q[3]&&<Check/>}</button>)})()}
 {feedback&&<div aria-live="polite"><h3 className={feedback.ok?'good':'bad'}>{feedback.ok?t('Doğru!','Correct!'):exam?t('Yanlış','Incorrect'):t('Tekrar çalışacağız','Review coming up')}</h3><p>{tr(q[4])}</p><button className="primary" onClick={()=>F(feedback.end?{...feedback,summary:true}:null)}>{feedback.end?t('Sonucu gör','See result'):t('Devam','Continue')}</button></div>}</>}
 </section></div>}</div>
}
