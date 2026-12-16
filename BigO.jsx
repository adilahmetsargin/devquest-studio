import React,{useState} from 'react'
import {Brain,ChevronRight} from 'lucide-react'
const orders=['O(1)','O(log n)','O(n)','O(n log n)','O(n²)']
const examples=[
['findLargest',`let max = nums[0]
for (let i = 1; i < nums.length; i++) {
  if (nums[i] > max) max = nums[i]
}
return max`,2,0,'n − 1 karşılaştırma yapıyorsun. İlk eleman zaten aday.','You compare n − 1 values with the current maximum.','Yalnızca max ve i var. Dizi büyüyünce değişken sayısı artmıyor.','Only max and i are needed, regardless of input size.'],
['getFirst','return nums[0]',0,0,'Dizinin boyu ne olursa olsun tek bir indekse bakıyorsun.','One indexed read regardless of length.','Yeni bir dizi oluşturmuyorsun.','No new collection is allocated.'],
['sum','let sum = 0\nfor (const x of nums) sum += x\nreturn sum',2,0,'Her eleman için bir toplama var.','One addition per element.','Toplam ve geçerli sayı için sabit yer yeterli.','The running total and current number take constant space.'],
['countPairs','let count = 0\nfor (const x of nums) {\n  for (const y of nums) {\n    if (x < y) count++\n  }\n}\nreturn count',4,0,'Dış döngü n kez, iç döngü her seferinde n kez çalışır.','Each of n outer steps runs n comparisons.','Çiftleri saklamadan sayıyorsun.','You count pairs without storing them.'],
['twoPasses','let total = 0, hits = 0\nfor (const x of nums) total += x\nfor (const x of nums) {\n  if (x > total / nums.length) hits++\n}\nreturn hits',2,0,'Ardışık iki tarama 2n eder. Sabit çarpan büyüme sınıfını değiştirmez.','Two consecutive passes take 2n steps. Drop the constant factor.','İki sayaç için gereken yer sabit.','The counters use constant space.'],
['copyAndRead','const copy = nums.slice()\nreturn copy[0]',2,2,'slice tüm elemanları kopyalar. Tek eleman okumak bu maliyeti silmez.','slice copies all n elements before the indexed read.','Geçici kopyada n eleman var.','The temporary copy holds n elements.'],
['halve','let steps = 0\nfor (let k = nums.length; k > 1;\n     k = Math.floor(k / 2)) {\n  steps++\n}\nreturn steps',1,0,'16 → 8 → 4 → 2 → 1. Her adımda kalan uzunluk yarıya iner.','16 → 8 → 4 → 2 → 1. Each step halves the remaining length.','Önceki değerleri saklamıyorsun.','Previous values are discarded.'],
['double','let k = 1\nwhile (k < nums.length) k *= 2\nreturn k',1,0,'1, 2, 4, 8… n iki katına çıkınca yalnızca bir adım eklenir.','Doubling n adds only one step.','Tek bir sayaç var.','Only one counter is needed.'],
['scanAndHalve','let count = 0\nfor (const x of nums) {\n  for (let k = 1; k < nums.length; k *= 2)\n    count++\n}\nreturn count',3,0,'Her eleman için log₂ n kadar adım atıyorsun.','Each of n elements takes about log₂ n steps.','Döngü değişkenleri tekrar kullanılır.','Loop variables are reused.'],
['countDistinct','const seen = new Set()\nfor (const x of nums) seen.add(x)\nreturn seen.size',2,2,'Set.add ortalama sabit maliyetliyse n ekleme doğrusal sürer.','Assuming constant average Set.add cost, n insertions take linear time.','Tüm sayılar farklıysa n değer saklanır.','All n values may be distinct.'],
['triangle','let pairs = 0\nfor (let i = 0; i < nums.length; i++)\n  for (let j = i + 1; j < nums.length; j++)\n    pairs++\nreturn pairs',4,0,'n(n−1)/2 çift var. En hızlı büyüyen terim n².','There are n(n−1)/2 pairs. The quadratic term dominates.','Çiftlerin yalnızca sayısını tutuyorsun.','You only keep the count.'],
['buildGrid','const grid = nums.map(x =>\n  nums.map(y => x + y)\n)\nreturn grid[0][0]',4,4,'n satırın her birinde n toplama yapılıyor.','Each of n rows needs n additions.','Geçici tabloda n × n hücre var.','The temporary grid stores n × n cells.'],
['twoPointers','let l = 0, r = nums.length - 1\nwhile (l < r) {\n  if (nums[l] !== nums[r]) return false\n  l++; r--\n}\nreturn true',2,0,'En kötü durumda n/2 karşılaştırma gerekir.','At worst about n/2 comparisons are needed.','İki indeks yeterli.','Two indices are enough.'],
['reverseWords',"const words = s.trim().split(/ +/)\nwords.reverse()\nreturn words.join(' ')",2,2,'Basit boşluk ayracıyla her geçiş metnin uzunluğuyla orantılıdır.','With a simple space delimiter each pass scales with string length.','Geçici kelime dizisi en fazla doğrusal yer kaplar.','The temporary words can occupy linear space.'],
['twoSum','const seen = new Map()\nfor (let i=0; i<nums.length; i++) {\n  const k = target - nums[i]\n  if (seen.has(k)) return [seen.get(k), i]\n  seen.set(nums[i], i)\n}\nreturn []',2,2,'Sabit ortalama Map işlemleriyle en fazla bir tam tarama yapılır.','Assuming constant average Map operations, at most one full pass is needed.','Eşleşme yoksa n farklı sayı saklanabilir.','Without a match, n distinct numbers may be stored.']
]
const keys=i=>'bigO:'+i
const complete=(notes,i)=>notes[keys(i)]?.pass
const pending=notes=>examples.map((_,i)=>i).filter(i=>!complete(notes,i))
export function Daily({notes,t,start,today}){
 const left=pending(notes),count=examples.length-left.length
 const todayCount=examples.filter((_,i)=>notes[keys(i)]?.day===today).length
 return <button className="boDaily" onClick={start}><Brain/><span className="grow">Big O · {t('Telefonda pratik','Mobile practice')}<small>{t('Bugün','Today')} {Math.min(3,todayCount)}/3 · {t('Toplam','Total')} {count}/{examples.length} · {t('Kod yazmadan','No typing')}</small></span><ChevronRight/></button>
}
export function Exercise({idx,t,notes,save,today}){
 const [pick,P]=useState([-1,-1]),[show,S]=useState(false)
 const q=examples[idx],valid=pick.every((x,k)=>x===q[k+2]),old=notes[keys(idx)]
 function check(){
  S(true)
  save(keys(idx),{tries:(old?.tries||0)+1,pass:valid,day:valid?today:old?.day,last:pick})
 }
 return <div className="bo"><h3>{q[0]}</h3><small>{t('n = girdi uzunluğu. En sıkı büyüme sınıfını seç. Set ve Map işlemlerini ortalama O(1) kabul et.','n = input length. Choose the tightest bound. Assume average O(1) Set and Map operations.')}</small>
 <pre>{q[1]}</pre>
 {[t('Zaman','Time'),t('Ek bellek','Extra space')].map((v,k)=><div key={k}><strong>{v}</strong><div className="opts">{orders.map((o,j)=><button key={j} disabled={show} aria-pressed={pick[k]===j} className={show&&j===q[k+2]?'right':pick[k]===j?show?'wrong':'chosen':''} onClick={()=>P(pick.map((x,l)=>k===l?j:x))}>{o}</button>)}</div>
 {show&&<p className={pick[k]===q[k+2]?'good':'bad'}>{pick[k]===q[k+2]?'✓ ':t('Doğru cevap ','Correct answer ')}{orders[q[k+2]]} · {t(q[4+2*k],q[5+2*k])}</p>}</div>)}
 {!show?<button className="primary" disabled={pick.includes(-1)} onClick={check}>{t('Kontrol et','Check answers')}</button>:<><p>{valid?t('İkisi de doğru!','Both correct!'):t('Bu örnek tekrar listende.','Saved for review.')}</p><button className="link" onClick={()=>{P([-1,-1]);S(false)}}>{t('Tekrar dene','Retry')}</button></>}
 </div>
}
export function Lesson(props){
 const {t,notes}=props,[pos,set]=useState(null),[size,N]=useState(8)
 let left=pending(notes),idx=pos??left[0]??Math.max(0,examples.findIndex((_,i)=>notes[keys(i)]?.day!==props.today))
 const review=left.filter(i=>notes[keys(i)]),score=examples.length-left.length
 function jump(i){set(i);document.getElementById('quiz')?.scrollIntoView({block:'start'})}
 return <><section className="bo"><h3>{t('Big O nasıl okunur?','How to read Big O')}</h3>
 <p>{t('Girdi büyüyünce kaç işlem yapıyorsun? Bu zaman maliyeti. Girdi dışında ne kadar fazladan yer kullanıyorsun? Bu da ek bellek maliyeti.','How does the work grow with input size? That is time complexity. How much additional storage do you need? That is auxiliary space.')}</p>
 <p>{t('findLargest örneğinde ilk sayıyı aday seçiyorsun. Kalan n − 1 sayıya bakıyorsun. Zaman O(n). Yalnızca aday ve indeks tuttuğun için ek bellek O(1).','In findLargest, start with the first number and check the other n − 1 values. Time is O(n). The candidate and index take O(1) extra space.')}</p>
 <details><summary>{t('Girdi büyüyünce ne değişir?','Explore input growth')}</summary><p>{t('Örnek işlem sayıları','Illustrative operation counts')} · n = {size}</p><div className="opts">{[4,8,16,32,64].map(n=><button key={n} className={n===size?'chosen':''} onClick={()=>N(n)}>{n}</button>)}</div>
 {orders.map((v,k)=><div className="between growth" key={k}><code>{v}</code><small>{t(['İndeksle erişim','Yarıya bölme','Tek tarama','n kez ikili arama','Tüm çiftler'][k],['Index access','Halving','One scan','n binary searches','All pairs'][k])}</small><b>{[1,Math.log2(size),size,size*Math.log2(size),size*size][k]}</b></div>)}
 <p>{t('Sabit çarpanları at. Ardışık iki tam tarama 2n → O(n). İç içe iki tam tarama n × n → O(n²).','Drop constant factors. Two consecutive scans take 2n → O(n). Two nested full scans take n × n → O(n²).')}</p></details></section>
 <section id="quiz"><div className="between"><em>{score}/{examples.length} {t('öğrenildi','mastered')}</em><small>{t('Tekrar','Review')} · {review.length}</small></div>
 <Exercise key={idx} idx={idx} {...props} save={(k,v)=>{set(idx);props.save(k,v)}}/>
 <div className="opts"><button onClick={()=>jump((idx+examples.length-1)%examples.length)}>{t('Önceki','Previous')}</button><button onClick={()=>jump((idx+1)%examples.length)}>{t('Sonraki','Next')}</button></div></section>
 <section><h3>{t('Örnekler ve tekrar','Examples & review')}</h3>{examples.map((q,i)=><button className="row" key={i} onClick={()=>jump(i)}>{q[0]}<small>{complete(notes,i)?'✓':review.includes(i)?t('Tekrar','Review'):'—'}</small></button>)}</section></>
}
