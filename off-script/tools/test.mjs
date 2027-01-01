import * as S from '../js/sim.js';import * as M from '../js/moves.js';import * as R from '../js/run.js';import {HEROES,FOES,GIMS,VENUES} from '../js/data.js';import {EVENTS} from '../js/events.js';
let ok=0,bad=0;const T=(n,c)=>{if(c)ok++;else{bad++;console.log('✗',n)}};
const mk=(gim=[])=>({rng:1,nid:1,turn:1,tiles:Array(64).fill('.'),edges:{N:Array(8).fill('r'),E:Array(8).fill('r'),S:Array(8).fill('r'),W:Array(8).fill('r')},units:[],haz:[],spawn:[],out:[],ko:[],gim,venue:'junk',cnt:{cam:0,vip:0,friendly:0,tables:0,kills:0,actK:0,actR:0,actT:0,ring:0,rope:0,bump:0,belt:0,fin:0,chain:0,maxK:0},used:{},hype:0,over:0,signal:7,goal:'bell',maxTurn:5,waves:[[],[],[],[],[]],cap:6,cash:0,over2:null,g:{n:0},bonus:[],pay:3});
const H=(s,t,x,y,o={})=>{const D=HEROES[t];return S.addUnit(s,{k:'hero',t,x,y,hp:D.hp,max:D.hp,mv:D.mv,pow:0,up:{},moves:[...D.start,...D.learn],cd:{},moved:0,acted:0,...o})};
const A=(s,h,k,T)=>M.doAct(s,h.id,k,T);
{const s=mk(),m=H(s,'moe',3,3),g=S.mkFoe(s,'bull',4,3);A(s,m,'haymaker',{x:4,y:3});T('开山拳 2 伤推 1',g.hp===1&&g.x===5)}
{const s=mk(),m=H(s,'moe',3,3),g=S.mkFoe(s,'crab',4,3);A(s,m,'haymaker',{x:4,y:3});T('铁甲减 1',g.hp===2)}
{const s=mk();s.edges.E[3]='o';const m=H(s,'moe',6,3),g=S.mkFoe(s,'goon',7,3);g.hp=9;A(s,m,'haymaker',{x:7,y:3});T('推出缺口即出场',!s.units.includes(g)&&s.cnt.ring===1)}
{const s=mk(),m=H(s,'moe',6,3),g=S.mkFoe(s,'heavy',7,3);A(s,m,'charge',{x:7,y:3});T('海象减推力仍撞绳反弹',g.x!==7||g.hp<5)}
{const s=mk(),m=H(s,'moe',5,3),g=S.mkFoe(s,'bull',6,3),p=S.mkFoe(s,'bull',7,3);A(s,m,'haymaker',{x:6,y:3});T('撞击双方各 1',g.hp===0||g.hp===3-2-1);T('被撞者受伤',p.hp===2)}
{const s=mk(),m=H(s,'yetta',3,3),g=S.mkFoe(s,'bull',4,3);A(s,m,'suplex',{x:4,y:3});T('过顶摔到身后',g.x===2&&g.hp===2)}
{const s=mk();s.edges.W[3]='o';const m=H(s,'yetta',0,3),g=S.mkFoe(s,'bull',1,3);A(s,m,'suplex',{x:1,y:3});T('摔出场外',s.cnt.ring===1)}
{const s=mk(),m=H(s,'larry',3,3),g=S.mkFoe(s,'goon',3,2),b=S.mkFoe(s,'bull',3,1);g.it={a:'punch',d:2,dm:1,p:0};A(s,m,'boo',{x:3,y:2});S.enemyPhase(s,[]);T('吹气后误伤同事',b.hp===2&&s.cnt.friendly===1&&m.hp===3)}
{const s=mk(),m=H(s,'larry',3,3);m.hp=1;S.hurt(s,m,3,[],'foe');T('拉里爬起一次',m.hp===1&&s.units.includes(m));S.hurt(s,m,3,[],'foe');T('第二次倒下',s.ko.length===1)}
{const s=mk(),m=H(s,'volta',3,3),a=S.mkFoe(s,'bull',4,3),b=S.mkFoe(s,'bull',5,3),c=S.mkFoe(s,'bull',7,7);A(s,m,'zap',{x:4,y:3});T('连锁传导',a.hp===2&&b.hp===2&&c.hp===3)}
{const s=mk(),m=H(s,'fuse',3,3),a=S.mkFoe(s,'bull',5,3);A(s,m,'bomb',{x:4,y:3});S.enemyPhase(s,[]);T('炸弹先爆、弗斯免疫',a.hp===2&&a.x===6&&m.hp===3)}
{const s=mk(),m=H(s,'gloria',3,3),a=S.mkFoe(s,'bull',5,3);a.it={a:'punch',d:3,dm:1};A(s,m,'goo',{x:5,y:3});T('黏液取消招式',!a.it&&s.tiles[S.idx(5,3)]==='g')}
{const s=mk(),m=H(s,'pete',3,3),a=S.mkFoe(s,'bull',4,3);a.it={a:'punch',d:3,dm:1,p:0};S.enemyPhase(s,[]);T('皮特反伤',a.hp===2)}
{const s=mk(),m=H(s,'sapo',3,3),a=S.mkFoe(s,'bull',5,3);S.mkObj(s,'table',6,3);A(s,m,'splash',{x:4,y:3});T('撞桌 2 伤',a.hp===1&&s.cnt.tables===1&&a.x===6)}
{const s=mk();s.edges.S[3]='o';const m=H(s,'sapo',3,7),a=S.mkFoe(s,'bull',3,6);a.it={a:'punch',d:2,dm:1,p:1};S.endTurn(s);T('主角出场扣血后爬回',s.units.includes(m)&&m.hp===1)}
{const s=mk(['domino']);const m=H(s,'moe',2,3),a=S.mkFoe(s,'bull',3,3),b=S.mkFoe(s,'bull',4,3),c=S.mkFoe(s,'bull',5,3);A(s,m,'haymaker',{x:3,y:3});T('多米诺传导',c.x===6||c.hp<3)}
// 随机跑：不变量 + 预演与实际一致 + 撤销（clone）不串
{let n=0,ts=Date.now();const all=Object.keys(HEROES);for(let g=0;g<70&&Date.now()-ts<40000;g++){let q=g*31+5;const rr=()=>{q=(q*1103515245+12345)&0x7fffffff;return q/0x7fffffff};
 const run=R.newRun(all.slice().sort(()=>rr()-.5).slice(0,3),g*977+3,g%9);run.act=g%3;R.chooseVenue(run,g%7===6?'dome':R.VLIST[g%4]);for(const h of run.team){h.moves.push(...HEROES[h.t].learn);for(const k of h.moves)if(rr()<.5)h.up[k]=Object.fromEntries((M.MOVES[k].ups||[]).filter(()=>rr()<.6).map(u=>[u[0],1]))}
 run.gim=Object.keys(GIMS).filter(()=>rr()<.3);run.row=g%3;const node=run.map.flat().filter(n=>n.goal)[Math.floor(rr()*run.map.flat().filter(n=>n.goal).length)];run.node=node;const s=R.makeMatch(run,node);R.startMatch(s);
 T('有两台机位 '+g,s.units.filter(u=>u.t==='cam').length===2);
 for(let t=0;t<14&&!s.over2;t++){for(const h of S.heroes(s).slice()){if(!s.units.includes(h))continue;const L=S.heroReach(s,h);if(L.length&&rr()<.8){const m=L[Math.floor(rr()*L.length)];S.doMove(s,h.id,m.x,m.y)}
   s.hype=Math.max(s.hype,rr()<.3?9:0);const ks=[...h.moves,HEROES[h.t].fin].sort(()=>rr()-.5);for(const k of ks){const tg=M.targets(s,h,k);if(!tg.length)continue;let z=tg[Math.floor(rr()*tg.length)];if(M.MOVES[k].two){const d=M.MOVES[k].t2(s,h,z);z={...z,d2:d[Math.floor(rr()*d.length)].d}}
     const before=JSON.stringify(s),pv=M.preview(s,h.id,k,z);if(JSON.stringify(s)!==before)T('预览改动了原局 '+k,0);const ev=M.doAct(s,h.id,k,z);if(JSON.stringify(pv.S)!==JSON.stringify(s))T('预览≠实际 '+k,0);n++;break}
   if(s.over2)break}
  if(s.over2)break;
  const b4=JSON.stringify(s),f=S.forecast(s);if(JSON.stringify(s)!==b4)T('预演改动原局',0);const c=S.clone(s);S.enemyPhase(c,[]);if(JSON.stringify(c)!==JSON.stringify(f.S))T('预演≠实际',0);
  S.endTurn(s);const seen=new Set();for(const u of s.units){const k=u.x+','+u.y;if(seen.has(k))T(`重叠 ${k} ${u.t} g${g}`,0);seen.add(k);if(!S.inb(u.x,u.y)||Number.isNaN(u.hp)||u.hp<=0)T('越界或血量异常 '+u.t,0);if(S.tile(s,u.x,u.y)==='h'&&!S.flies(u))T('站在洞里 '+u.t+' g'+g,0)}}
 }T('随机招式 '+n,n>300);console.log('随机出招',n)}
for(const e of EVENTS)for(const o of e.o){const r=R.newRun(['moe','sapo','volta'],5);R.chooseVenue(r,'junk');r.gim=['chair','boots'];const x=R.applyFx(r,o.fx);T('事件有结果 '+e.id+o.t,x.length>=1)}
console.log(`通过 ${ok} 失败 ${bad}`);process.exit(bad?1:0);
