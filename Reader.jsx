import TwoSum from './TwoSum'
import {Language} from './CodePanel'
import Guided from './Guided'
import Frames from './Frames'
import {timelines} from './visual'
import React,{useState,useRef} from 'react'
import {BookOpen,Check,ChevronLeft,ChevronRight,X} from 'lucide-react'
import {list} from './problems'
import traces from './traces.txt'
import translated from './traces.en.txt'
const enSteps=translated.trim().split('\n').map(x=>x.split('|'))
const trSteps=traces.trim().split('\n').map(line=>line.split('|'))
const groups=[...new Set(list.map(r=>r[1]))]
const topics=['Dizi / Metin','İki işaretçi','Kayan pencere','Matris','Hash tablosu','Aralıklar','Yığın','Bağlı liste','İkili ağaç','İkili ağaçta BFS','İkili arama ağacı','Graflar','Graflarda BFS','Ön ek ağacı','Geri izleme','Böl ve yönet','Kadane algoritması','İkili arama','Öncelik yığını','Bit işlemleri','Matematik','Tek boyutlu dinamik programlama','Çok boyutlu dinamik programlama']
export default function Reader({notes,write,t,today}){
 const java=notes.leetcodeLanguage==='java'
 const switcher=<div className="langChoice" role="group" aria-label={t('Çözüm dili','Solution language')}>{['TypeScript','Java'].map((name,k)=><button key={name} aria-pressed={java===!!k} onClick={()=>write({...notes,leetcodeLanguage:k?'java':'ts'})}>{name}</button>)}</div>
 const steps=t(trSteps,enSteps)
 const topic=g=>t(topics[groups.indexOf(g)],g)
 const difficulty=d=>t(({Easy:'Kolay',Medium:'Orta',Hard:'Zor'})[d]??d,d)
 const [q,Q]=useState(''),[group,G]=useState(''),[filter,H]=useState(''),[id,I]=useState(null),[step,S]=useState(0)
 const get=i=>notes['trace:'+i]||{},count=list.filter((_,i)=>get(i).done).length,idx=notes.traceLast??0
 const pick=i=>{I(i);if(i<15||i===43)write({...notes,traceLast:i});S(get(i).done?0:get(i).step||0)}
 const save=(n,frame,done=false)=>{S(n);write({...notes,traceLast:id,['trace:'+id]:{step:n,frame,done:done||get(id).done||false},...done?{['study:'+today]:true}:{}})}
 const visible=list.map((r,i)=>i).filter(i=>(!group||list[i][1]===group)&&(!filter||(filter==='done')===!!get(i).done)&&[...list[i],topic(list[i][1]),difficulty(list[i][2]),String(i+1),steps[i][0]].join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 const row=list[id],s=row?[...steps[id].slice(0,4),trSteps[id][4]]:null,link=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
 return <section className="library"><div className="between"><h3>Top Interview 150</h3><em>{count}/150</em></div>
 <small>{t('İlk 15 soruda 11 aşamalı ders ve mini test var.','The first 15 problems include 11 guided stages and a mini quiz.')}</small>
 <button className="sumEntry" onClick={()=>pick(43)}><span>Two Sum · ★ {notes.twoSum?.stars||0}/3</span><small>{notes.twoSum?.due<=today?t('Bugün tekrar et','Review today'):t('Öğren · Pratik · Mülakat','Learn · Practice · Interview')}</small></button>
 {switcher}<button className="primary" onClick={()=>pick(idx)}><BookOpen/>{notes.traceLast==null?t('İlk örnek','Start here'):t('Son okuduğun','Last viewed')} · {list[idx][0]}</button>
 <input type="search" placeholder={t('Soru veya konu ara','Search problems or topics')} value={q} onChange={e=>Q(e.target.value)}/>
 <div className="between"><select aria-label={t('Konu','Topic')} value={group} onChange={e=>G(e.target.value)}><option value="">{t('Tüm konular','All topics')}</option>{groups.map(g=><option key={g} value={g}>{topic(g)}</option>)}</select><select aria-label={t('Durum','Status')} value={filter} onChange={e=>H(e.target.value)}><option value="">{t('Hepsi','All')}</option><option value="todo">{t('Kalanlar','Remaining')}</option><option value="done">{t('Bitenler','Finished')}</option></select></div>
 {!visible.length&&<p>{t('Eşleşme yok.','No matches.')}</p>}
 {visible.map(i=><button key={i} className="row" onClick={()=>pick(i)}><em>{i+1}</em><span className="grow">{list[i][0]}<small> {i<15&&<b style={{color:'#ffce73'}}>★ {notes['guide:'+i]?.stars||0}/3 · {t('Ders','Lesson')} {(notes['guide:'+i]?.page??0)+1}/11 · </b>}{topic(list[i][1])} · {difficulty(list[i][2])}</small></span>{get(i).done?<Check/>:<ChevronRight/>}</button>)}
 {row&&<div className="overlay"><section className="mini bo" key={id} role="dialog" aria-modal="true"><div className="between"><em>{topic(row[1])}</em><button aria-label={t('Kapat','Close')} onClick={()=>I(null)}><X/></button></div><h2>{row[0]}</h2>{(id!==43||!notes.twoSum?.mode)&&switcher}<Language.Provider value={{java}}> 
  {id===43?<TwoSum {...{notes,write,t,today,java}}/>:id<15?<Guided id={id} t={t} notes={notes} write={write} today={today} onNext={()=>id<14?pick(id+1):I(null)}/>:<Frames id={id} t={t} s={s} start={get(id).done?0:(get(id).frame??timelines[id].findIndex(x=>x.page===step))} save={save} finish={()=>{save(3,timelines[id].length-1,true);I(null)}}/>}
 </Language.Provider>{(id!==43||!notes.twoSum?.mode)&&<a href={'https://leetcode.com/problems/'+link(row[0])+'/'} target="_blank" rel="noreferrer">{t('Orijinal soruyu aç','Open original problem')}</a>}</section></div>}</section>
}
