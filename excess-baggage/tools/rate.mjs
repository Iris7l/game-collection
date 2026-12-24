// 实测每份对手行李对普通测试员的让胜率，写入 w=[硬座~硬卧,软卧,包厢]。 rate.mjs 起站 止站 输出 样本...
import fs from'fs';import*as S from'../src/sim.js';import*as F from'../src/run.js';
const[s0,s1,out]=[+process.argv[2],+process.argv[3],process.argv[4]],G=JSON.parse(fs.readFileSync('../docs/excess-baggage/a/ghosts.json')),D=process.argv.slice(5).flatMap(f=>JSON.parse(fs.readFileSync(f)));const BO=['badger','owl','walrus'];const O={};
for(let s=s0;s<=s1;s++){const me=D.filter(r=>r.stage==s&&r.lv=='regular'),b=s%4==0,hp=F.hpOf({stage:s});O[s]=G[s-1].map((g,n)=>[1,1.05,1.1].map(h=>{let a=0,N=0;for(let i=n%2;i<me.length;i+=2){const f={...F.ghost(g,s),hpMul:h*(b?1.12:1),boss:b};if(b)f.hero=BO[(s/4-1)%3];a+=new S.Battle(S.mkSide(F.ghost(me[i].g,s),{hp}),S.mkSide(f,{hp}),i*31+n).fast()==0;N++}return Math.round(a/N*100)}))}
fs.writeFileSync(out,JSON.stringify(O));
