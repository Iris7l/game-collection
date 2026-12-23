// 自动经营：node tools/sim.mjs 局数 天数 [good|lazy]
import {build as es} from 'esbuild';await es({entryPoints:['src/core.js'],bundle:true,format:'esm',outfile:'/tmp/core2.mjs',logLevel:'error'});
const G=await import('/tmp/core2.mjs');const N=+process.argv[2]||3,DAYS=+process.argv[3]||60,MODE=process.argv[4]||'good',V=process.argv[5],good=MODE==='good';
const agg={},all=[];for(let s=1;s<=N;s++){let R=(q=>()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296})(s*99);
 const S=G.begin(s),lv=[],vt={};const log=[];const seen={};
 const cells=()=>{const o=[],h=G.LV[S.lv].h;for(let y=0;y<h;y++)for(let x=0;x<G.NX;x++)for(let z=0;z<G.NZ;z++)if(!G.rock(x,y,z)&&!S.grid.has(G.key(x,y,z)))o.push([x,y,z]);return o};
 const near=(c,d)=>d.has(G.key(...c))||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>d.has(G.key(c[0]+a,c[1],c[2]+b)));
 const sites=(t,n,f)=>{const d=G.reach(S).d,o=[];for(const c of cells()){if(!near(c,d))continue;const cs=G.span(c,[c[0]+n-1,0],t);if(cs.length<n||R()>(good?.7:.15))continue;const k=G.check(S,t,cs);if(!k.ok)continue;o.push([f?f(cs,G.fx(S,t,cs),k):R(),cs,k])}return o.sort((a,b)=>b[0]-a[0])[0]};
 const up=()=>{const d=G.reach(S).d;let b=null;for(const k of d.keys()){const [x,y,z]=G.un(k);for(const [a,c] of [[0,0],[1,0],[-1,0],[0,1]]){const q=[x+a,y,z+c],u=[x+a,y+1,z+c];if(S.grid.has(G.key(...q))||S.grid.has(G.key(...u))||G.rock(...u)||!G.check(S,'stair',[q]).ok)continue;const v=y*2+R();if(!b||v>b[0])b=[v,q]}}if(b&&G.build(S,'stair',[b[1]]).ok){const [x,y,z]=b[1];for(const dx of [1,-1]){const c=[x+dx,y+1,z];if(G.check(S,'deck',[c]).ok&&!G.rock(...c))G.build(S,'deck',[c])}return 1}return 0};
 const keep=()=>{const d=G.dueDay(S)-S.day;return S.paid<5&&d<5?G.dueNow(S):0};
 let last=0;while(S.day<=DAYS&&!S.lost&&!S.won){const e=[];for(let i=0;i<120;i++)G.tick(S,1,e);for(const q of e)if(q.k==='day'&&S.day%5===1)log.push(`${S.day-1}|${G.LV[S.lv].n} 钱${S.money|0} 进${q.inc} 工${q.w} 货${q.b} 客${q.g} 名${S.rep|0} 人${S.staff.length} 探${S.sites.length} 识${S.vdone.length}`);
  if(S.day===last)continue;if(S.min<6.5*60||R()<.5)continue;last=S.day;if(S.ask)G.answer(S,good?0:R()*2|0);G.giveOffer(S);if(S.offer)G.pick(S,S.offer[0]);
  if(!good&&R()<.35)continue; // 懒散的玩家隔天才管一次
  for(const k in S.auto)S.auto[k]=Math.min(G.capS(S),Math.round(20+S.day*4));
  if(G.nextLv(S)&&!G.upHome(S)){lv.push(S.day)}
  // 菜式和升级
  for(const r of S.rooms){const L=S.rcs.filter(k=>G.RC[k].t===r.t);if(L.length)r.rc=L.sort((a,b)=>G.RC[b].p-G.RC[a].p)[(r.id%2&&L.length>1)?1:0];if(S.vip&&S.vip.k==='herbw'&&r.t==='bath')r.rc='herb'}
  if(S.vip){seen[S.vip.k]=(seen[S.vip.k]||0)+1;const v=G.VIP[S.vip.k];const okr=S.rooms.some(r=>G.vipRoom(S,r).length&&!G.vipRoom(S,r).includes(false));if(!okr&&good){for(const r of S.rooms)if(r.t===v.t&&S.money-keep()>G.upCost(r))G.upRoom(S,r);const w=S.staff.filter(w=>w.k===v.t).sort((a,b)=>b.lv-a.lv)[0],b=sites(v.t,1,(cs,f)=>{const q=v.ok({y:cs[0][1],lv:1,rc:'herb'},f,w?w.lv:0);return q.filter(Boolean).length});if(b&&b[0]>=v.ok({y:0,lv:1},{},0).length-1&&S.money-keep()>b[2].c)G.build(S,v.t,b[1])}}
  const n=G.nextLv(S);let g=0;const hl=S.hist.at(-1),avail=()=>S.money-keep()-(hl?(hl.wage+hl.buy)*(good?1:.5):150);
  while(g++<8){let did=0;const wantH=Math.min(Math.ceil((S.staff.length+1)/2)+1,99);
   if(S.homes<wantH&&S.homes*2<=S.staff.length+1&&R()<.8){const b=sites('home',1,(cs,f)=>f.q);if(b&&avail()>b[2].c)did=G.build(S,'home',b[1]).ok}
   if(S.staff.length<G.beds(S)&&S.pool.length){const p=S.pool.slice().sort((a,b)=>b.lv-a.lv)[0];if(avail()>G.hireFee(p)+100)did|=!G.hire(S,p.id)}
   const idle=S.staff.filter(w=>!w.r&&!(S.out&&S.out.w===w.id));
   if(!S.out&&S.day>2){const k=Object.keys(G.SITES).find(k=>G.siteOpen(S,k)&&avail()>(G.SITES[k].c||0))||(idle[0]&&S.sites[R()*S.sites.length|0]);const w=idle[0]||(good&&S.staff.length>2?S.staff.slice().sort((a,b)=>a.lv-b.lv)[0]:null);if(k&&w&&(good||R()<.4))did|=!G.explore(S,k,w.id)}
   if(idle.length&&avail()>300){let b=null;for(const t of G.ROOMS){if(!G.unlocked(S,t))continue;const w=idle.find(w=>w.k===t);const dem={tea:9,food:9,shop:6,inn:3,bath:5,stage:6,shrine:6}[t],have=S.rooms.filter(r=>r.t===t).reduce((a,r)=>a+r.n*G.B[t].cap,0);const q=sites(t,1+(R()*3|0),(cs,f)=>G.B[t].p*f.q*(good?1:R()));if(q&&q[2].c<avail()){const v=good?dem/(have+4)*q[0]*(w?1.3:1):R();if(!b||v>b[0])b=[v,t,q[1]]}}if(b)did|=G.build(S,b[1],b[2]).ok}
   if(avail()>400&&S.cnt.top<G.LV[S.lv].h-1&&R()<.5)did|=up();
   for(const k in G.FURN)if(!G.FURN[k].gift&&!G.has(S,k)&&G.FURN[k].lv<=S.lv&&avail()>G.FURN[k].c*(good?1.5:3)){G.furnish(S,k);did=1;break}
   if(good&&S.lv>1)for(const r of S.rooms)if(!G.B[r.t].open&&r.t!=='home'&&!G.upCheck(S,r)&&avail()>G.upCost(r)*2.5){G.upRoom(S,r);did=1;break}
   if(!did)break}
 }
 all.push([S.day,S.won?'胜':S.lost?'败':'-',S.lv]);console.log('局',s,S.won?'结局':S.lost?'失去宅院':'未完','第',S.day,'天 升级日',lv.join('/'),'还',S.paid,'期 探',S.sites.length,'识',S.vdone.length,'层',S.cnt.top+1,'未见',Object.keys(G.VIP).filter(k=>!S.vdone.includes(k)).map(k=>k+(seen[k]||0)).join(),'物',S.own.length,'古',S.curio.length);if(s<=2)console.log(log.join('\n'));for(const r of S.rooms)if(!G.B[r.t].open&&r.t!=='home'){const a=agg[r.t]=agg[r.t]||{n:0,q:0,y:0,c:0};a.n+=r.n;a.q+=G.rfx(S,r).q*r.n;a.y+=r.yes||0;a.c+=r.paid}}
for(const t in agg){const a=agg[t];console.log(t.padEnd(7),'间',a.n,'倍数',(a.q/a.n).toFixed(2),'每间日入',(a.y/a.n).toFixed(0),'回本天',(a.c/Math.max(1,a.y)).toFixed(1))}
