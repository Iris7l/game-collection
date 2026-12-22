// 随机组合+乱走，检查数值异常、卡死、数组泄漏
const L=require('../balance/lib.js')();const N=+process.argv[2],bad={};const flag=(k,x)=>{bad[k]=bad[k]||[0,x];bad[k][0]++};
const wk=Object.keys(L.WP),pk=Object.keys(L.PS),RL=L.run?L.RL:0;const rk=['yiqi','dian','po','xi','luo','zou','sha','fu','jie','lao','shuangg','kong','jin','hui'];
let maxA={},steps=0,slow=0;
for(let r=0;r<N;r++){L.newGame(r%5,r%3,false);const G=L.G;G.pend.length=0;for(const k of wk.sort(()=>Math.random()-.5).slice(0,3)){if(!G.w[k])L.addW(k);Object.assign(G.w[k],{l:8,b:Math.random()<.5?'A':'B',e:Math.random()<.6})}for(const k of pk.sort(()=>Math.random()-.5).slice(0,6))G.p[k]=1+(Math.random()*5|0);for(const k of rk.sort(()=>Math.random()-.5).slice(0,4))G.rel[k]=1;L.stats();G.t=Math.random()*1100;G.lv=40;while(G.ev<20&&true){G.ev=20}G.el=9;if(G.t>720){G.won=true;G.bi=3}else G.bi=G.t>480?2:G.t>240?1:0;
 let m={x:0,y:0};for(let i=0;i<60*45;i++){if(i%20==0){const a=Math.random()*7;m=Math.random()<.2?{x:0,y:0}:{x:Math.cos(a),y:Math.sin(a)}}G.hp=Math.max(G.hp,30);G.over=false;G.doll=1;const s=performance.now();L.step(1/60,m);const d=performance.now()-s;steps++;if(d>12)slow++;
  G.pend=G.pend.filter(p=>p.k!='win');if(i%30==0)L.botPend();
  for(const k of['x','y','hp','maxhp','xp','len','speed','might','crit'])if(!Number.isFinite(G[k]))flag('NaN '+k,JSON.stringify([Object.keys(G.w),G.rel]));if(G.hp>G.maxhp+.01)flag('体力超上限',G.hp+'/'+G.maxhp);
  if(i%60==0){for(const e of G.en)if(!Number.isFinite(e.x+e.y+e.hp)){flag('怪物数值坏了 '+e.k,JSON.stringify(Object.keys(G.w)));break}const bs=G.en.filter(e=>e.boss);if(bs.length&&!G.boss)flag('有Boss但没血条',bs.map(b=>b.k)+' t'+(G.t|0));if(bs.length>1)flag('两个Boss同时在场',bs.map(b=>b.k)+' t'+(G.t|0));for(const k of['en','gem','sh','eb','pud','crane','fx1','num','drop','shr','tele','later','mine','spl','trail'])maxA[k]=Math.max(maxA[k]||0,G[k].length)}}
 }
console.log('步数',steps,'超12ms',slow,'问题',JSON.stringify(bad,null,1),'数组峰值',JSON.stringify(maxA));
