import React from 'react'
export default function Art(){return <canvas width="360" height="96" ref={c=>{
if(!c)return
let g=c.getContext('2d'),seed=312,r=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
let grad=g.createLinearGradient(0,0,0,82)
;['#181d50','#423583','#8956b5','#f08099','#ffbc83'].forEach((v,i)=>grad.addColorStop(i/4,v))
box(0,0,360,96,grad)
for(let i=0;i<135;i++){let x=r()*360,y=r()*48;box(x,y,1,1,'#ffefde');if(i%17==0){box(x-1,y,3,1,'white');box(x,y-1,1,3,'white')}}
for(let y=-16;y<=16;y++){let w=Math.round(Math.sqrt(256-y*y));box(257-w,42+y,w*2,1,y<5?'#ffefb0':'#ffd68b')}
for(let i=0;i<45;i++)box(160+r()*200,35+r()*30,Math.floor(r()*24),1,'#ffacb280')
for(let k=0;k<4;k++){
let b=0
for(let x=0;x<360;x++){b=b*.88+r()*2-1
let y= Math.floor(52+k*11+Math.sin(x*.063+k*4)*9+Math.sin(x*.135+k)*4+b)
if(k===3)y=Math.floor(92-Math.max(0,37-Math.abs(x-301)*.68)+b)
let col=['#895598','#553e85','#302b62','#10172f'][k]
box(x,y,1,100,col)
if(k===3&&Math.abs(x-301)<48)box(x,y,1,2,'#86519b')
if(k>1&&r()<.25&&Math.abs(x-301)>18){let h=Math.floor(r()*16)+5;for(let j=0;j<h;j++){let w=Math.floor(j*.18*(1+j%4/5));box(x-w,y-h+j,2*w+1,1,col)}}
}}
box(301,29,1,28,'#ffe6bb');for(let i=0;i<16;i++)box(302+i,30+Math.sin(i*.4),1,9-Math.floor(i/7),'#55f2c5')
}}/>}
