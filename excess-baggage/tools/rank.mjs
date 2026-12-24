// 对手库：同站互殴排序后写入 ../docs/excess-baggage/a/ghosts.json。 rank.mjs 每站上限 样本...
import fs from'fs';import*as S from'../src/sim.js';import*as F from'../src/run.js';
const cap=+process.argv[2],D=process.argv.slice(3).flatMap(f=>JSON.parse(fs.readFileSync(f)));const O=[];
for(let s=1;s<=20;s++){const L=D.filter(r=>r.stage==s),hp=F.hpOf({stage:s}),w=L.map(()=>0),mk=r=>S.mkSide(F.ghost(r.g,s),{hp});const N=24;
 for(let i=0;i<L.length;i++)for(let k=1;k<=N/2;k++){const j=(i+k*(1+(k*7)%11)+k)%L.length;if(i==j)continue;const p=mk(L[i]),q=mk(L[j]);new S.Battle(p,q,i*13+k).fast();const d=Math.max(-1,Math.min(1,p.hp/p.max))-Math.max(-1,Math.min(1,q.hp/q.max));const v=(d>0?1:0)+d*.3;w[i]+=v;w[j]+=1-v}
 const ix=L.map((_,i)=>i).sort((a,b)=>w[a]-w[b]);const n=Math.min(cap,ix.length),pick=[];for(let k=0;k<n;k++)pick.push(L[ix[Math.round(k*(ix.length-1)/(n-1))]].g);O.push(pick)}
fs.writeFileSync('../docs/excess-baggage/a/ghosts.json',JSON.stringify(O));console.log('每站',O.map(x=>x.length).join(' '),(fs.statSync('../docs/excess-baggage/a/ghosts.json').size/1024|0)+'KB');
