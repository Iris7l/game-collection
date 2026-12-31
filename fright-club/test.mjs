// 自动对局：node test.mjs [局数] [难度] —— 机器人替玩家下棋，统计平衡。
import {Game} from './js/game.js';import {UNITS,GENRES,ROLES,AUGS,ITEMS} from './js/data.js';
const N=+process.argv[2]||60,D=+process.argv[3]||2,off=+process.argv[4]||0;const st={},tr={},au={},it={},ml={},mg={};let place=[],rounds=[],len=[],ends={},lens={};const add=(o,k,p)=>{(o[k]=o[k]||[]).push(p)};
for(let g=0;g<N;g++){const G=new Game({seed:1000+g+off,diff:D,bot:1,mgr:['kernel','vivian','gil','telly','ankh','cortex','wrench','stitches','grey'][g%9]});let n=0;
 while(!G.S.over||G.alive().length>1){const s=G.fight();if(s){s.run();len.push(s.t);(lens[G.S.stage]=lens[G.S.stage]||[]).push(s.t)}G.settle(s);n++;if(G.alive().length<=1||n>70)break;G.next()}
 rounds.push(n);ends[G.key()]=(ends[G.key()]||0)+1;const w=G.alive()[0];if(w&&!w.place)w.place=1;
 for(const P of G.S.players){const p=P.place||1;if(P.i===0)place.push(p);add(mg,P.mgr,p);for(const u of P.board){add(st,u.key+(u.star===3?'★':''),p);if(u.mut!=null&&u.mut<2)add(ml,u.key+u.mut,p);for(const k of u.items)add(it,k,p)}const t=G.traits(P);for(const k in t)if(t[k].lv)add(tr,k+t[k].lv,p);for(const a of P.augs)add(au,a,p)}}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,show=(o,min,cut)=>Object.entries(o).filter(e=>e[1].length>=min).sort((a,b)=>avg(a[1])-avg(b[1])).map(([k,v])=>`${k}:${avg(v).toFixed(2)}(${v.length})`).join(' ');
console.log('玩家机器人平均名次',avg(place).toFixed(2),'回合',avg(rounds).toFixed(1),'战斗秒',avg(len).toFixed(1),'结束于',JSON.stringify(ends));console.log('各关战斗时长',Object.entries(lens).map(([k,v])=>k+':'+avg(v).toFixed(1)).join(' '));
console.log('经理人',show(mg,1));console.log('羁绊',show(tr,8));console.log('怪兽',show(st,10));if(process.argv[5]){console.log('合同',show(au,8));console.log('装备',show(it,8));const q=[];for(const k in UNITS){const a=ml[k+0],b=ml[k+1];if(a&&b&&a.length>14&&b.length>14&&Math.abs(avg(a)-avg(b))>.6)q.push(`${k}: ${avg(a).toFixed(2)} / ${avg(b).toFixed(2)}`)}console.log('改戏差距大的',q.join(' | '))}
if(process.env.OUT)(await import('fs')).writeFileSync(process.env.OUT,JSON.stringify({mg,tr,st,au,it,ml,place,rounds,len}));
