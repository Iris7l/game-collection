// 逐站校准。 calib.mjs 对手库.json 样本...
import fs from'fs';import*as S from'../src/sim.js';import*as F from'../src/run.js';
const[S0,S1]=(process.env.ST||'1,20').split(',').map(Number);const G=JSON.parse(fs.readFileSync(process.argv[2])),D=process.argv.slice(3).flatMap(f=>JSON.parse(fs.readFileSync(f)));
export const TG=[[95,93,91,86,92,90,88,80,88,86,84,76],[88,86,84,76,84,82,80,70,80,78,76,66],[78,75,72,63,72,70,68,57,68,66,64,52],[68,65,62,52,62,60,57,46,57,55,52,40],[58,55,52,42,52,50,47,36,47,44,42,30]];
TG.forEach(t=>{const b=t[11],n=(t[8]+t[9]+t[10])/3;for(let k=1;k<=8;k++)t.push(Math.round((k%4?n:b)-(k%4?3.2:2.4)*k))});const HPM=[.92,1,1,1.05,1.1],BO=['badger','owl','walrus'],BH=1.12;const Q=[0,.05,.1,.15,.2,.28,.36,.44,.52,.6,.68,.76,.84,.9,.95,.99];
const P=[],EST=[];for(let d=0;d<5;d++){P.push([]);EST.push([])}
for(let s=S0;s<=S1;s++){const L=G[s-1],me=D.filter(r=>r.stage==s&&r.lv=='regular'),boss=s%4==0;
 for(const hm of[...new Set(HPM)]){const w=Q.map(q=>{let a=0,n=0;me.forEach((r,i)=>{for(let k=0;k<4;k++){const j=Math.max(0,Math.min(L.length-1,Math.round(q*(L.length-1))+k-2));const g=L[j];const f={...F.ghost(g,s),hpMul:hm*(boss?BH:1)};if(boss)f.hero=BO[(s/4-1)%3];const hp=F.hpOf({stage:s});const B=new S.Battle(S.mkSide(F.ghost(r.g,s),{hp}),S.mkSide(f,{hp}),i*31+k);a+=B.fast()==0;n++}});return a/n*100});
  for(let i=Q.length-2;i>=0;i--)w[i]=Math.max(w[i],w[i+1]);
  HPM.forEach((h,d)=>{if(h!=hm)return;const t=TG[d][s-1];let i=0;while(i<Q.length-1&&w[i+1]>t)i++;let q;if(w[0]<=t)q=0;else if(i==Q.length-1)q=.99;else q=Q[i]+(Q[i+1]-Q[i])*(w[i]-t)/Math.max(.01,w[i]-w[i+1]);P[d][s-1]=+q.toFixed(2);EST[d][s-1]=`${t}:${q.toFixed(2)}`});
  if(hm==1)console.log('站',s,'普通测试员胜率 对手强度0→99%',w.map(x=>x|0).join(' '))}}
P.forEach((p,d)=>console.log(d,JSON.stringify(p)));
