/* 选门安全检查：每种房型、左右翻转、五个主角，清完房后在整间地面和门口来回走，看会不会掉血，门有没有压在尖刺上 */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../js/data.js','utf8')+fs.readFileSync(__dirname+'/../js/core.js','utf8');
new Function(src+`
let rooms=0,hurtN=0,onSp=0,edge=0,close=0,unreach=0,bad={},box=0,doors=0;const ALL=RM.slice();
function walk(){const h0=G.hp;for(const d of[...G.doors,{x:60},{x:G.r.W-60}]){let i=0;while(Math.abs(G.p.x-d.x)>20&&i++<900)step(1/60,{x:Math.sign(d.x-G.p.x),jump:i%50==1||i%50==22,held:1,fire:0})}if(G.hp<h0)hurtN++}
for(let h=0;h<5;h++)for(let q=0;q<ALL.length+6;q++)for(let rep=0;rep<16;rep++){newRun(h,0);RM.length=0;RM.push(...(q<ALL.length?[ALL[q],ALL[q]]:ALL));G.fl=rep%3;G.last=-1;
 if(q>=ALL.length+3){G.rm=6-1;enter({k:'boss'})}else if(q>=ALL.length){G.rm=3;enter({k:'shop'})}else{G.rm=1+rep%4;enter({k:'coin'})}
 const boss=G.r.boss,shop=G.r.shop;rooms++;
 if(!shop){G.late=G.late.filter(l=>!l.spawn);G.waves=G.wave;for(let j=0;j<12;j++)G.eb.push({x:200+j*70,y:700,vx:0,vy:0,r:9,d:10,t:9,src:'x'});G.late.push({t:.5,hz:1,f:()=>harm(20,'x')});G.boss=null;G.en=[];step(1/60,{x:0});for(let i=0;i<70;i++)step(1/60,{x:0});G.pend=[];mkDoors()}
 for(const d of G.doors){doors++;if(d.y<13*T-1)box++;if(G.r.sp.some(s=>d.x>s.x-80&&d.x<s.x+s.w+80)){onSp++;bad[q]=1}if(topAt(d.x-60)!=d.y||topAt(d.x+60)!=d.y){edge++;bad['e'+q]=1}}
 G.doors.forEach((d,i)=>G.doors.forEach((e,j)=>{if(j>i&&Math.abs(d.x-e.x)<160)close++}));walk();RM.length=0;RM.push(...ALL)}
console.log('房间',rooms,'门',doors,'清房后掉血',hurtN,'门压尖刺',onSp,'门骑边',edge,'门太挤',close,'门在箱子上',box,JSON.stringify(bad));
`)();
