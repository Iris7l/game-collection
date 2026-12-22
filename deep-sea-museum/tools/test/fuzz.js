const G=require('../../core.js');let bad={};const err=(k,x)=>{bad[k]=(bad[k]||0)+1;if(bad[k]==1)console.log('问题',k,JSON.stringify(x)||'')};
const fin=(o,p)=>{for(const k in o){const v=o[k];if(typeof v==='number'){if(!isFinite(v))err('NaN '+p+k,v);if(v<0&&!/pity/.test(k))err('负数 '+p+k,v)}else if(v&&typeof v==='object'&&p.length<20)fin(v,p+k+'.')}};
let dives=0,wins=0;
for(let seed=1;seed<=60;seed++){let sd=seed*7919;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},ri=n=>Math.floor(rnd()*n);
 const S=G.fresh();
 // 随机把进度放到任意阶段
 S.deep=S.best=ri(7);S.zone=ri(S.deep+1);if(S.deep==6)S.abyss=S.abBest=ri(120);S.tides=ri(9);S.st.dives=ri(50);S.pearls=ri(1e4);for(const r of G.RELICS)if(rnd()<.6&&(r.z<=S.best))S.rel[r.id]=1+ri(200);
 for(const u of G.UPS)if(rnd()<.7&&u.z<=S.deep)S.up[u.id]=1+ri(Math.min(u.max,60));for(const u of G.PUPS)if(rnd()<.5)S.pu[u.id]=1+ri(Math.min(u.max,20));for(let i=1;i<6;i++)S.fk['f'+i]=1+ri(2);S.got=ri(40);if(rnd()<.5)G.ACH.forEach((a,i)=>{if(rnd()<.7)S.ach[i]=1});
 for(let k=0;k<25;k++){
  if(rnd()<.3)G.arrange(S,['','bio','tool','mech','myst'][ri(5)]);if(rnd()<.2){const i=ri(16),j=ri(16);[S.hall[i],S.hall[j]]=[S.hall[j]??null,S.hall[i]??null]}
  if(rnd()<.4)G.autobuy(S);if(rnd()<.2)G.buyP(S,G.PUPS[ri(G.PUPS.length)]);
  const st=G.calc(S);fin(st,'st.');S.zone=Math.min(S.deep,ri(S.deep+1));if(rnd()<.6)S.zone=S.deep;const z=S.zone;
  let boss=rnd()<.5&&z===S.deep&&G.bossHere(S,z);const deep0=S.deep,ab0=S.abyss;if(boss&&rnd()<.6){st.dmg=G.bhp(S,z)/50}
  const d=new G.Dive(S,st,z,{rnd,boss,W:554+ri(700),H:330+ri(600)});d.man=rnd()<.5;const auto=rnd()<.5;let n=0,c0=S.coins;
  while(!d.over){if(auto)d.pilot(.034,500);else{if(rnd()<.05){d.lx=rnd()*d.W;d.ly=rnd()*d.H}if(rnd()<.02)d.nova(1);if(rnd()<.002)d.surface()}d.step(rnd()<.02?.1:.034);d.ev.length=0;if(++n>12000){err('下潜结束不了',{z,o2:d.o2,boss});break}
   if(d.e.length>400)err('东西太多',d.e.length);if(!isFinite(d.lx+d.ly))err('灯坐标',0);if(d.o2>d.max+1e-6)err('氧气超上限',[d.o2,d.max])}
  dives++;if(d.win)wins++;if(S.coins<c0)err('下潜后钱变少',0);if(S.deep<deep0)err('海域倒退',0);if(S.abyss<ab0||S.abyss>ab0+1)err('深渊跳层',[ab0,S.abyss]);
  G.checkAch(S);fin(S,'S.');const h=S.hall.filter(x=>x!=null);if(new Set(h).size!==h.length)err('展品重复',h);if(h.some(x=>!S.rel[x]))err('展出没有的文物',h);if(S.q.length&&S.q.some(q=>q&&!(q.n>0)))err('委托目标异常',S.q);
  for(const u of G.UPS)if((S.up[u.id]||0)>u.max)err('改装超级',u.id);const o=G.offline(S,rnd()*1e7,G.calc(S));if(!isFinite(o.c)||o.c<0)err('离线',o);
  if(rnd()<.1&&G.canTide(S)){const r=Object.values(S.rel).join();const g=G.doTide(S,G.rollTides(S,rnd)[ri(3)].id);if(!(g>=0))err('珍珠',g);if(r!==Object.values(S.rel).join())err('涨潮丢文物',0)}
 }}
console.log('随机下潜',dives,'胜',wins,'问题种类',Object.keys(bad).length,bad);
let m={};for(let i=0;i<120;i++){const c=G.challenge(G.today()+i);if(!(c.med[0]>0&&c.med[0]<c.med[1]&&c.med[1]<c.med[2]))err('奖牌线',[i,c.med]);if(!c.S.hall.some(x=>x!=null))err('挑战空展馆',i);const a=c.make({W:900,H:560}),b=c.make({W:900,H:560});if(JSON.stringify(a.e)!==JSON.stringify(b.e))err('同题不同局',i);m[c.z]=(m[c.z]||0)+1}
console.log('未来120天挑战 分布',m,'问题',bad);
