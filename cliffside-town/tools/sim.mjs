// 自动经营：node tools/sim.mjs 局数 天数 [good|dumb]
import {build as es} from 'esbuild';await es({entryPoints:['src/core.js'],bundle:true,format:'esm',outfile:'/tmp/core2.mjs',logLevel:'error'});
const G=await import('/tmp/core2.mjs');const N=+process.argv[2]||3,DAYS=+process.argv[3]||24,MODE=process.argv[4]||'good';
const agg={};for(let s=1;s<=N;s++){let R=(q=>()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296})(s*99);
 const S=G.fresh(s);S.money=9e5;G.build(S,'tea',G.span([3,0,2],[4,0,2],'tea'));G.build(S,'food',[[6,0,2]]);S.money=1400;
 const cells=()=>{const o=[];for(let y=0;y<G.NY;y++)for(let x=0;x<G.NX;x++)for(let z=0;z<G.NZ;z++)if(!G.rock(x,y,z)&&!S.grid.has(G.key(x,y,z)))o.push([x,y,z]);return o};
 const act=()=>{ // 1) 有好房子能盖就盖；2) 盖不下就往上开路
  let best=null;const reach=G.reach(S).d;const near=(c)=>G.nbr(S,...c).some(n=>reach.has(G.key(n[0],n[1],n[2])))||reach.has(G.key(...c));
  const cnt={};for(const r of S.rooms)cnt[r.t]=(cnt[r.t]||0)+r.n;
  for(const c of cells()){if(c[1]>0&&!near(c))continue;if(c[1]===0&&!near(c))continue;
   for(const t of G.ROOMS){const w=1+(R()*3|0);const cs=G.span(c,[c[0]+w-1,0],t);if(cs.length<1)continue;if(R()>.35)continue;const k=G.check(S,t,cs);if(!k.ok||k.c>S.money-40)continue;
    if(MODE==='dumb'){if(!best||R()<.1)best={t,cs,v:1};continue}
    const q=G.fx(S,t,cs),need=G.B[t].need,dem={thirst:10,hunger:10,fun:6.4,opera:4,sleep:4.4,bath:2.8,pray:4}[need]*(1+S.rep/30),same=S.rooms.filter(r=>G.B[r.t].need===need).reduce((a,r)=>a+G.B[r.t].cap*r.n*(need==='sleep'?1:5),0),add=G.B[t].cap*cs.length*(need==='sleep'?1:5);const use=Math.min(add,dem*add/(same+add));const v=use*Math.min(G.B[t].p*q.q,260)/k.c;if(!best||v>best.v)best={t,cs,v}}}
  const inc=S.hist.length?S.hist.at(-1).inc:300;
  if(best&&(best.v>(S.cnt.top<S.day/3?.16:.06)||MODE==='dumb')){G.build(S,best.t,best.cs);return 1}
  // 开路：从最高的能到的格子搭楼梯再搭木台
  let top=null;const cand=new Set();for(const k of reach.keys()){const c=G.un(k);cand.add(k);for(const[a,b]of[[1,0],[-1,0],[0,1]])cand.add(G.key(c[0]+a,c[1],c[2]+b))}for(const k of cand){const c=G.un(k);if(!S.grid.has(k)&&G.check(S,'stair',[c]).ok&&(c[1]<G.NY-1)){const u=[c[0],c[1]+1,c[2]];if(G.rock(...u)||S.grid.has(G.key(...u)))continue;const v=c[1]*1.6+R()*1.5+(c[2]>1?.5:0);if(!top||v>top.v)top={c,u,v}}}
  if(top&&S.money>200+S.day*20){const a=G.build(S,'stair',[top.c]);if(a.ok){G.build(S,'deck',[top.u]);const l=G.span(top.u,[top.u[0]+(R()<.5?1:-1),0],'deck').filter(q=>!S.grid.has(G.key(...q)));if(l.length)G.build(S,'deck',l);return 1}}
  // 横向铺木台
  for(const k of reach.keys()){const c=G.un(k);for(const d of[1,-1]){const q=[c[0]+d,c[1],c[2]];if(R()<.2&&G.check(S,'deck',[q]).ok&&!G.walk(S,...q)){G.build(S,'deck',[q]);return 1}}}return 0};
 const row=[];let ed=1;while(S.day<=DAYS){const e=[];for(let i=0;i<30;i++)G.tick(S,1,e);let n=0;if(R()<.5)while(n++<(MODE==='dumb'?1:3)&&act());if(S.offer)G.pick(S,S.offer[0]);const d=e.find(q=>q.k==='day');if(d&&(S.day%3===1))row.push(`${S.day-1}:钱${S.money|0}/进${d.inc}/工${d.w}/客${d.g}/名${S.rep|0}/层${S.cnt.top+1}`)}
 console.log('局',s,'目标',S.goal,'顶',Math.max(...S.rooms.map(r=>r.y))+1,'间',S.rooms.reduce((a,r)=>a+(G.B[r.t].open?0:r.n),0),row.join('  '));for(const r of S.rooms)if(!G.B[r.t].open){const a=agg[r.t]=agg[r.t]||{n:0,q:0,y:0,c:0};a.n+=r.n;a.q+=G.rfx(S,r).q*r.n;a.y+=r.yes||0;a.c+=r.paid}}
for(const t in agg){const a=agg[t];console.log(t.padEnd(7),'间',a.n,'平均倍数',(a.q/a.n).toFixed(2),'每间日入',(a.y/a.n).toFixed(0),'回本天',(a.c/Math.max(1,a.y)).toFixed(1))}
