import raw from './javaLessons.txt'

// Append to the original lesson IDs so existing saved progress keeps its meaning.
export function javaCourse(base,content=raw){
 const lessons=[],units=[],examples={}
 const rows=content.trim().split('\n').filter(Boolean)
 let unit
 while(rows.length){
  if(rows[0].startsWith('#')){
   unit={name:rows.shift().slice(1),ids:[],exam:[]}
   units.push(unit)
   continue
  }
  const [title,intro,sample,others,example,why,a,b,exam]=rows.splice(0,9)
  const id=base+lessons.length
  const [left,answer,right]=sample.replaceAll('^','\n').split('~')
  const code=left+answer+right
  examples[id]=[example,why]
  const question=(row,hint,context='')=>{
   const [label,...choices]=row.split(';')
   return [label,context,choices,0,hint]
  }
  const gap=['Boşluğa ne gelir?|Fill in the blank',left+'___'+right,[answer,...others.split(',')],0,intro]
  lessons.push([title,intro,code,question(a,example,code),gap,question(b,why,code)])
  unit.ids.push(id)
  unit.exam.push(question(exam,why,code))
 }
 return {lessons,units,examples}
}
