import raw from './frames.txt'
export const timelines=raw.trim().split('\n').map((line,id)=>{
 const [input,pnames,positions,vnames,values,changes]=line.split('|')
 let board=input
 return positions.split(' ').flatMap((stage,page)=>{
 const next=changes?.split(' ')[page]
 if(next&&next!=='=')board=next
 const data=board.split('/').map(row=>row.split(','))
 const series=values.split(' ')[page].split('~')
 return stage.split('~').map((point,j)=>{
 const nums=point.split(','),vars=series[j].split(',')
 return {page,data,p:pnames.split(',').map((name,i)=>({name,index:point==='-'||nums[i]==='-'?-1:Number(nums[i])})),v:vnames.split(',').map((name,i)=>({name,value:vars[i]}))}
 })
 })
})
