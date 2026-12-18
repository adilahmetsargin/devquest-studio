export const publicTests=[[[3,2,4],6,[1,2]],[[2,7,11,15],9,[0,1]]]
export const hiddenTests=[[[3,3],6,[0,1]],[[0,4],4,[0,1]],[[-4,7,1,-8],-7,[2,3]],[[5],10,[]],[[],0,[]],[[1,2,3],9,[]],[[0,0],0,[0,1]],[[4,1,4,8],9,[1,3]],[[12,-7,2,3],-5,[1,2]],[Array.from({length:300},(_,i)=>i),597,[298,299]]]
export const intervals=[1,3,7,14,30]
export function reviewDate(day,offset){
 const date=new Date(day+'T12:00:00Z')
 date.setUTCDate(date.getUTCDate()+offset)
 return date.toISOString().slice(0,10)
}
export function award(data,stars,day){
 const old=data.stars||0
 const first=!old
 const advance=!first&&data.due&&day>=data.due&&stars>=2
 const stage=(data.stage||0)+Number(!!advance)
 return {...data,stars:Math.max(old,stars),stage,due:first||advance?(stage<5?reviewDate(day,intervals[stage]):null):data.due}
}
export const signature='function twoSum(nums: number[], target: number): number[]'
export const blanks=signature+' {\n  const seen = new Map<number, number>()\n  for (let i = 0; i < nums.length; i++) {\n    const need = ___\n    if (seen.has(need)) return [___, i]\n    seen.set(___, i)\n  }\n  return []\n}'
export function trace(fast,java,t){
 const nums=[3,2,4],target=6
 const start=java?'import java.util.*;\nclass Solution {\n  public int[] twoSum(int[] nums, int target) {':signature+' {'
 const lines=[start],frames=[]
 let map={}
 const add=(ts,j=ts)=>{lines.push(j===ts?ts:java?j:ts);return lines.length-1}
 const snap=(line,i,j,words)=>frames.push({line:line+(java?2:0),i,j,words,map:{...map}})
 if(fast)add('  const seen = new Map<number, number>()','  Map<Integer,Integer> seen = new HashMap<>();')
 const loop=add('  for (let i=0; i<nums.length; i++) {','  for (int i=0; i<nums.length; i++) {')
 if(fast){
 const need=add('    const need = target - nums[i]','    int need = target - nums[i];')
 const test=add('    if (seen.has(need)) {','    if (seen.containsKey(need)) {')
 const done=add('      return [seen.get(need)!, i]','      return new int[]{seen.get(need), i};')
 add('    }')
 const store=add('    seen.set(nums[i], i)','    seen.put(nums[i], i);')
 snap(1,null,null,t('Boş bir tablo aç. Solda sayı, sağda o sayının indeksi olacak.','Start an empty map from value to index.'))
 for(const [i,x] of nums.entries()){
 const y=target-x
 snap(loop,i,null,t('Şimdi '+x+' sayısındayız.','Read '+x+'.'))
 snap(need,i,null,'6 − '+x+' = '+y+'. '+t('Aradığımız sayı bu.','This is the missing value.'))
 snap(test,i,null,y in map?t(y+' daha önce görüldü. İndeksi '+map[y]+'.',y+' was seen at index '+map[y]+'.'):t(y+' tabloda yok. Henüz eşleşme yok.',y+' is absent. No match yet.'))
 if(y in map){snap(done,i,map[y],t('2 ve 4 farklı kutularda. İndeksleri [1,2] döndür.','2 and 4 occupy distinct slots. Return indices [1,2].'));break}
 map[x]=i
 snap(store,i,null,t(x+' sayısını şimdi kaydet. Önce ekleseydik ilk 3 kendisiyle eşleşirdi.','Store '+x+' now. Inserting first would let the first 3 match itself.'))
 }
 }else{
 const inner=add('    for (let j=i+1; j<nums.length; j++) {','    for (int j=i+1; j<nums.length; j++) {')
 const check=add('      if (nums[i]+nums[j] === target) {','      if (nums[i]+nums[j] == target) {')
 const done=add('        return [i,j]','        return new int[]{i,j};')
 add('      }');add('    }')
 for(let i=0;i<2;i++){
 snap(loop,i,null,t('İlk sayı olarak '+nums[i]+' seç.','Fix '+nums[i]+' as the first number.'))
 for(let j=i+1;j<3;j++){
 snap(inner,i,j,t('Sadece sağdaki kutuları dene. Böylece aynı kutuyu iki defa kullanmazsın.','Try only slots on the right so you never reuse a slot.'))
 const sum=nums[i]+nums[j]
 snap(check,i,j,nums[i]+' + '+nums[j]+' = '+sum+(sum===6?t('. Hedefi bulduk.','. Target reached.'):t('. 6 değil, devam et.','. Not 6. Keep going.')))
 if(sum===6)snap(done,i,j,t('Değerler 2 ve 4. İstenen konumlar [1,2].','Values 2 and 4 give indices [1,2].'))
 }
 }
 }
 add('  }');add('  return []','  return new int[0];');add(java?'  }\n}':'}')
 return {code:lines.join('\n'),frames,lines:frames.map(x=>x.line)}
}
