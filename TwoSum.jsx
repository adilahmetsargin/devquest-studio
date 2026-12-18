import React,{useEffect,useState,useRef} from 'react'
import CodePanel,{Language} from './CodePanel'
import {program,run} from './runner'
import {trace,award,signature,blanks,publicTests,hiddenTests} from './sumEngine.js'
import {EditorView,basicSetup} from 'codemirror'
import {javascript} from '@codemirror/lang-javascript'
import {oneDark} from '@codemirror/theme-one-dark'
import styles from './two.css'

function Demo({fast,t,java,d,save}){
 const slot=fast?'mapFrame':'pairFrame',p=d[slot]||0,set=n=>save({[slot]:n})
 const [play,toggle]=useState(false)
 const demo=trace(fast,java,t),f=demo.frames[p],end=p===demo.frames.length-1
 useEffect(()=>{if(!play||end)return
 const h=setTimeout(()=>set(p+1),3200);return()=>clearTimeout(h)},[p,play,end,java,t])
 return <div className="viz">
 <div className="between"><button disabled={!p} onClick={()=>{toggle(false);set(p-1)}}>←</button><button onClick={()=>{if(end)set(0);toggle(end||!play)}}>{end?'↻':play?'Ⅱ':'▶'} {p+1} / {demo.frames.length}</button><button disabled={end} onClick={()=>{toggle(false);set(p+1)}}>→</button></div>
 <div className="sumArray">{[3,2,4].map((x,k)=><div key={k} className={k===f.i?'a':k===f.j?'b':''}><small>{k}</small><b>{x}</b>{k===f.i?'↑ i':k===f.j?'↑ j':''}</div>)}<strong>🎯 6</strong></div>
 {fast&&<div className="sumMap">{t('Sayı → indeks','Value → index')}　{Object.keys(f.map).length?Object.entries(f.map).map(([x,i])=><b key={x}>{x} → {i} </b>):'∅'}</div>}
 <p aria-live="polite">{f.words}</p>
 <CodePanel id={43} t={t} pos={p} custom={demo} onLine={(_,n)=>{toggle(false);set(n)}}/>
 </div>
}
function Pick({title,options,value,onPick}){
 return <fieldset><legend>{title}</legend>{options.map((x,i)=><button key={i} aria-pressed={i===value} onClick={()=>onPick(i)}>{x}</button>)}</fieldset>
}
function Lesson({t,java,d,save,win}){
 const page=d.page||0
 const titles=t(['Soruyu aç','Tüm çiftleri dene','Maliyeti hesapla','Tekrarlanan işi bul','Üç yolu karşılaştır','Tabloyla çöz','Kendini sına'],['Read the problem','Try every pair','Count the work','Find repeated work','Compare approaches','Use a map','Check understanding'])
 const [n,N]=useState(100)
 return <>
 <small>{page+1}/7 · {titles[page]}</small>
 {page===0&&<><h3>{t('Hangi iki kutu 6 eder?','Which two slots add up to 6?')}</h3>
 <pre>[3, 2, 4] → [1, 2]</pre>
 <p>{t('Dizi sırasız. İki farklı indeksteki sayılar hedefi vermeli. 2+4=6 olduğundan sayıların konumlarını döndür. İlk 3 tek başına iki kez kullanılamaz.','The input is unsorted. Find two distinct indices whose values add to the target. Since 2+4=6, return their positions. The first 3 cannot be reused.')}</p>
 <p>{t('Önce mülakatçıya sor. Negatif sayılar olabilir mi? Eşleşme yoksa ne dönecek? Burada negatiflere izin veriyoruz, en fazla bir çift var ve yoksa [] döndürüyoruz.','Ask about negatives and missing matches. Here negatives are allowed, at most one pair exists and no match returns [].')}</p></>}
 {(page===1||page===5)&&<Demo key={page} fast={page===5} t={t} java={java} d={d} save={save}/>}
 {page===2&&<><p>{t('İlk kutunun sağında n−1, ikincinin sağında n−2 seçenek var. Her çifti bir kez sayıyoruz.','There are n−1 partners for the first item, n−2 for the second. Count each pair once.')}</p>
 <Pick title={t('Eleman sayısı','Input size')} options={[10,100,1000,100000]} value={[10,100,1000,100000].indexOf(n)} onPick={i=>N([10,100,1000,100000][i])}/>
 <pre>{n} × {n-1} / 2{String.fromCharCode(10)}= {(n*(n-1)/2).toLocaleString(t('tr-TR','en-US'))}</pre>
 <p>{t('En kötü durumda tüm çiftler denenir. (n²−n)/2 içinde n² baskın. Süre O(n²). Sadece i ve j tuttuğun için ek alan O(1). İlk çift tutarsa tek kontrol yeter.','Worst case checks all pairs. The square dominates (n²−n)/2, giving O(n²) time. Two indices use O(1) extra space. The first pair might match immediately.')}</p></>}
 {page===3&&<><h3>{t('4’ü gördüğünde ne arıyorsun?','What do you need when you see 4?')}</h3>
 <p>{t('Hedef 6. 4’ün yanına gelebilecek tek değer 6−4=2. Bu sayıya tamamlayıcı diyoruz. Her turda aynı listeyi yeniden aramak yerine gördüklerini hatırla.','Target 6 leaves only 6−4=2. This missing value is the complement. Remember earlier numbers to avoid repeatedly scanning the list.')}</p>
 <p>{t('Set sana 2 var der. Map ise 2’yi 1 numaralı kutuda gördüğünü de söyler. İndeks gerektiği için ikincisini seçiyoruz.','A set tells you 2 exists. A map tells you it was at index 1. We need that index.')}</p></>}
 {page===4&&<><pre>{t('Yöntem   Süre       Ek alan','Method   Time       Extra space')}{'\nPairs    O(n²)      O(1)\nSort     O(n log n) O(n)\nMap      O(n)*      O(n)'}</pre>
 <p>{t('Sıralayıp iki uçtan yürüyebilirsin. Burada eski indeksleri ayrı çiftler içinde sakladık. Girdi zaten sıralıysa iki uç O(n) zaman ve O(1) alanla yeter.','Sort and scan from both ends. Here we keep original positions in extra pairs. Already sorted input allows O(n) time and O(1) space.')}</p>
 <p>{t('* Map araması ve eklemesi ortalamada O(1). n sayı için n kontrol, en fazla n kayıt. Daha çok bellek harcayıp tekrarlanan aramayı kaldırdık.','* Map access and insertion average O(1). Across n numbers we make n checks and store up to n entries. Extra memory removes repeated scans.')}</p></>}
 {page===6&&<><p lang="en">I started with all pairs. The repeated work was searching for the complement. I can store earlier indices in a map to trade extra memory for faster lookups.</p><Pick title={t('[3], hedef 6. Neden önce tabloya bakmalıyız?','[3], target 6. Why look up before inserting?')} options={t(['Sıralamak için','Aynı indeksi iki kez kullanmamak için','Belleği sıfırlamak için'],['To sort','To avoid reusing an index','To clear memory'])} value={d.check} onPick={check=>check===1?win(1,{check}):save({check})}/>
 {d.check!=null&&<p>{d.check===1?t('★ Doğru. [3,3] gelirse ikinci 3 ilkini bulabilir. Şimdi pratikte kendin dene.','★ Correct. In [3,3] the second 3 can find the first. Now try practice.'):t('Önce 3→0 yazarsan 6−3 araması yine 0 verir. [0,0] geçersiz. Tekrar dene.','Storing 3→0 first makes 6−3 find index 0. [0,0] is invalid. Try again.')}</p>}</>}
 <div className="between"><button disabled={!page} onClick={()=>save({page:page-1})}>{t('Geri','Back')}</button>
 <button className="primary" disabled={page===6&&d.check!==1} onClick={()=>save(page===6?{mode:1}:{page:page+1})}>{page===6?t('Pratiğe geç','Practice'):t('Devam','Continue')}</button></div></>
}
function Editor({initial,update}){
 const host=useRef(),cb=useRef(update);cb.current=update
 useEffect(()=>{if(!host.current)return;const view=new EditorView({parent:host.current,doc:initial,extensions:[basicSetup,javascript({typescript:true}),oneDark,EditorView.lineWrapping,EditorView.updateListener.of(u=>{if(u.docChanged)cb.current(u.state.doc.toString())})]});return()=>view.destroy()},[])
 return <div className="studio" ref={host}/>
}
const costs=['O(1)','O(log n)','O(n)','O(n log n)','O(n²)']
function Analysis({t,v,patch}){
 return <><Pick title={t('HashMap çözümünde ortalama süre','Average time of the hash map approach')} options={costs} value={v.time} onPick={time=>patch({time})}/>
 <Pick title={t('En kötü ek alan','Worst extra space')} options={costs} value={v.space} onPick={space=>patch({space})}/>
 <Pick title={t('Bu maliyetleri ne açıklıyor?','What explains the costs?')} options={t(['Tablo her zaman tek kayıt tutar','Her sayı için tüm diziyi tararız','n kez ortalama sabit iş, en çok n kayıt'],['Only one entry ever exists','We rescan for every item','n constant-average steps, up to n entries'])} value={v.reason} onPick={reason=>patch({reason})}/></>
}
function Solve({exam,t,d,save,win}){
 const key=exam?'exam':'practice', v=d[key]||{}
 const [now,setNow]=useState(Date.now),[busy,B]=useState(false),[out,O]=useState(null)
 const latest=useRef(),cancel=useRef()
 const remaining=Math.max(0,Math.ceil(((v.until||0)-now)/1000))
 const patch=x=>save({[key]:{...v,...x}})
 const passed=v.time===2&&v.space===2&&v.reason===2
 const starter=exam?'':signature+' {\n  \n}'
 const source=v.source??(!exam&&v.step===1?blanks:starter)
 const active=exam&&v.until&&!v.report
 function finish(res,expired=false){
  const rows=res?.rows||[],valid=rows.length===publicTests.length+hiddenTests.length
  const hits=valid?rows.filter(x=>x.ok===true).length:0
  const ok=valid&&hits===rows.length&&!expired
  const report={samples:valid?rows.slice(0,2).filter(x=>x.ok).length:0,error:res?.error|| (res?.timeout?"Timeout":null),hits,passed,expired,ok,edge:valid&&[2,3,4,5,6].every(i=>rows[i].ok),seconds:exam?Math.min(v.minutes*60,Math.floor((Date.now()-v.start)/1000)):0}
  const change={[key]:{...v,report}}
  if(ok&&passed)win(exam?3:2,change)
  else save(change)
 }
 latest.current={finish,source}
 useEffect(()=>()=>cancel.current?.(),[])
 useEffect(()=>{if(!active)return
 const tick=()=>{const n=Date.now();setNow(n);if(n>=v.until){clearInterval(timer);cancel.current?.();B(false);latest.current.finish(null,true)}}
 const timer=setInterval(tick,1000);tick();return()=>clearInterval(timer)},[v.until,active])
 function test(final){
  if(busy)return
  if(active&&Date.now()>=v.until)return finish(null,true)
  B(true);O(null)
  try{cancel.current=run(program(source,true,[['twoSum(nums, target)',final?publicTests.concat(hiddenTests):publicTests]]),res=>{
   B(false)
   if(source!==latest.current.source)return
   if(active&&Date.now()>=v.until)return latest.current.finish(null,true)
   if(res.error||res.timeout||!final){O(res);if(final&&exam)latest.current.finish(res)}
   else latest.current.finish(res)
  })}catch(e){B(false);if(final&&exam)finish({error:e.message});else O({error:e.message})}
 }
 if(v.report){
  const r=v.report
  return <><h3>{r.expired?t('Süre doldu','Time expired'):r.ok&&r.passed?t('Başardın','Passed'):t('Tekrar dene','Try again')}</h3>
  {exam&&<small>{r.seconds}s / {v.minutes*60}s</small>}
  {r.error&&<pre>{r.error}</pre>}{!r.expired&&<p>{t('Testler','Tests')} {r.hits}/12 · {t('Sınır durumları','Edge cases')} {r.edge?'✓':'✗'}</p>}
  {!r.expired&&<small>{t('Örnekler','Samples')} {r.samples}/2 · {t('Gizli','Hidden')} {r.hits-r.samples}/10</small>}
 <p>{t('Karmaşıklık soruları','Complexity questions')} {r.passed?'✓':'✗'}</p>
  <p>{!r.ok?t('Tek eleman, aynı değerin iki kopyası, negatifler ve 0. Her birini kâğıtta dene.','Trace a singleton, duplicates, negatives and index zero by hand. '):t('Çiftlerin indekslerini doğru döndürdün.','You returned the correct indices.')}</p>
  <p>{t('Map ile n arama ve en fazla n kayıt var. Ortalama süre ve ek alan O(n). Testler çıktıyı, sorular analizini ölçer. Kodunun Big O değeri otomatik doğrulanmaz.','A map uses n lookups and at most n entries. Average time and extra space are O(n). Tests assess outputs and questions assess analysis. Code complexity is not inferred.')}</p>
  <details><summary>{t('Kodum ve notlarım','My code and notes')}</summary><pre>{source}</pre><p>{v.plan}</p></details>
  <button onClick={()=>{O(null);save({[key]:exam?{}:{...v,report:null}})}}>{t('Tekrar dene','Retry')}</button>
  {!exam&&<button onClick={()=>save({mode:2})}>{t('Mülakata geç','Interview')}</button>}</>
 }
 if(exam&&!active)return <><h3>Interview · TypeScript</h3><p>{t('Boş editör, iki örnek ve 10 gizli test. İpucu yok. Süre pencereyi kapatsan da devam eder. Süre bitmeden gönder.','Blank editor, two samples and ten hidden tests. No hints. Closing the dialog does not stop the clock. Submit before time expires.')}</p>
 {[30,45].map(minutes=><button key={minutes} onClick={()=>{const start=Date.now();setNow(start);patch({minutes,start,until:start+minutes*60000})}}>{minutes} min ▶</button>)}</>
 const step=v.step||0
 return <>
 {exam&&<b className="sumClock">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</b>}
 <p>{exam||t(false,true)?'Given an unsorted array of integers and a target, return two distinct indices whose values sum to the target. At most one pair exists. Return [] if none exists. Either order is accepted. Explain your approach and test edge cases.':'Sırasız tam sayı dizisinde toplamı hedef olan iki farklı indeks bul. En fazla bir çift var. Yoksa [] döndür. İndekslerin sırası serbest.'}</p>
 <pre>[3,2,4], 6 → [1,2]{'\n'}[2,7,11,15], 9 → [0,1]</pre>
 {((exam&&!v.frozen)||(!exam&&step===0))&&<label>{exam?'Explain the baseline, bottleneck and trade-off in English.':t('En basit çözümün ne? Hangi işlemi tekrarlıyorsun?','Describe a baseline. What work repeats?')}<textarea value={v.plan||''} onChange={e=>patch({plan:e.target.value})}/></label>}
 {!exam&&step===0&&<><Pick title={t('Tüm çiftleri denemek en kötü kaç işlem sınıfında?','Worst time checking every pair?')} options={costs} value={v.base} onPick={base=>patch({base})}/>
 <Pick title={t('Eski indeksi ortalama sabit zamanda bulmak için?','Which retrieves a previous index in constant average time?')} options={['Stack','Map','Set']} value={v.structure} onPick={structure=>patch({structure})}/>
 {v.missed&&<p>{t('n(n−1)/2 çifti düşün. Yalnız varlığı değil konumu da hatırlamalısın.','Think about n(n−1)/2 pairs. Remember positions as well as membership.')}</p>}
 <button disabled={!v.plan?.trim()} onClick={()=>patch(v.base===4&&v.structure===1?{step:1}:{missed:true})}>{t('Kontrol et','Check')}</button></>}
 {(exam||step>0)&&<>
 <small>{exam?signature:step===1?t('Üç boşluğu tamamla.','Fill the three gaps.'):t('Şimdi sıfırdan yaz.','Now write it from scratch.')}</small>
 {!v.frozen&&<><Editor key={step} initial={source} update={source=>{O(null);patch({source})}}/>
 {!exam&&<>
 {(t(['Hedeften şu anki sayıyı çıkar.','Önce seen.has ile kontrol et. Eski indeksi get ile oku.','seen.set içine sayı ve i yaz.'],['Subtract the current number from the target.','Check with seen.has and retrieve the index with get.','Store the number and i using seen.set.'])).slice(0,v.hints||0).map(x=><small key={x}>{x}</small>)}
 {(v.hints||0)<3&&<button onClick={()=>patch({hints:(v.hints||0)+1})}>{t('İpucu','Hint')} {(v.hints||0)+1}/3</button>}</>}
 <button disabled={busy} onClick={()=>test(false)}>{t('Örnekleri çalıştır','Run samples')}</button>
 {out&&<pre>{out.error|| (out.timeout?t('Zaman aşımı','Timed out'):out.rows.map(r=>(r.ok?'✓ ':'× ')+r.label+' → '+r.actual).join('\n'))}</pre>}
 </> }
 {exam&&!v.frozen?<button disabled={busy||!source.trim()||!v.plan?.trim()} onClick={()=>{O(null);patch({frozen:true})}}>Lock code and analyze</button>:!exam&&step===1?<button disabled={busy||out?.rows?.length!==2||!out.rows.every(x=>x.ok)} onClick={()=>{O(null);patch({step:2,source:starter})}}>{t('Yardımsız yazmaya geç','Write independently')}</button>:<>
 {exam&&<><p>Code locked. Compare your approach to a one-pass map solution.</p><details><summary>Review submitted code</summary><pre>{source}</pre></details></>}
 <Analysis t={t} v={v} patch={patch}/>
 <button className="primary" disabled={busy||[v.time,v.space,v.reason].includes(undefined)||!source.trim()||!v.plan?.trim()} onClick={()=>test(true)}>{t('12 teste gönder','Submit to 12 tests')}</button></>}
 </>}
 {exam&&<button onClick={()=>{if(confirm('End this attempt without a score?')){cancel.current?.();B(false);O(null);save({exam:{}})}}}>End attempt</button>}
 </>
}
export default function TwoSum({notes,write,t,today,java}){
 const d=notes.twoSum||{},mode=d.mode||0
 const locked=mode===2&&d.exam?.until&&!d.exam.report
 const save=(x,study=false)=>write({...notes,traceLast:43,twoSum:{...d,...x},...(study?{['study:'+today]:true,'trace:43':{...notes['trace:43'],done:true}}:{})})
 const win=(stars,x)=>save(award({...d,...x},stars,today),true)
 const copy=mode===2?(_,en)=>en:t
 return <div className="sumLab"><style>{styles}</style>
 <div className="between"><strong>{'★'.repeat(d.stars||0)}{'☆'.repeat(3-(d.stars||0))}</strong><small>{d.due&&t('Tekrar ','Review ')+d.due}</small></div>
 <div className="langChoice">{t(['Öğren','Pratik','Mülakat'],['Learn','Practice','Interview']).map((x,i)=><button key={i} disabled={!!locked} aria-pressed={mode===i} onClick={()=>save({mode:i,...(i===1&&d.due&&today>=d.due&&d.practice?.report?{practice:{}}:{})})}>{x}</button>)}</div>
 {!locked&&<small>{t('★ Kavrama · ★★ Pratik · ★★★ Yardımsız mülakat','★ Understanding · ★★ Practice · ★★★ Independent interview')}</small>}
 {!locked&&mode===1&&<small>{t('TypeScript · Plan → Boşlukları doldur → Kendin yaz → Analiz','TypeScript · Plan → Fill gaps → Write independently → Analyze')}</small>}
 {mode===0?<Lesson {...{d,t,java,win,save}}/>:<Solve key={mode} exam={mode===2} {...{d,win,save}} t={copy}/>}
 </div>
}
