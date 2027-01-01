// 机器人测平衡：node bot.mjs 局数 水平(0新手 1普通 2高手) 合同等级 [队伍]
import {EVENTS} from '../js/events.js';
import * as M from '../js/moves.js';import * as S from '../js/sim.js';import * as R from '../js/run.js';import {FOES,HEROES,GIMS} from '../js/data.js';
const [,,N='10',SK='1',LV='0',TM='',SD='1']=process.argv;const sk=+SK,lv=+LV;
let rs=+SD*7919;const rr=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
function score(C,F){ // F: 预演后的状态
  const X=F;let v=0;
  if(C.over2==='win'||X.over2==='win')v+=60;
  v+=X.signal*7;for(const h of S.heroes(X))v+=4.5+h.hp*2.2;for(const o of X.out)v+=3+o.u.hp*2;
  for(const f of S.foes(X))v-=(FOES[f.t].boss?6:3)+f.hp*1.6+(f.it?0:0);
  if(X.bossDead)v+=50;
  v+=X.hype*.45;const g=X.goal;
  if(g==='royal')v+=Math.min(X.cnt.ring,X.g.n)*7;if(g==='tables')v+=Math.min(X.cnt.tables,X.g.n)*7;
  if(g==='belt')v+=(X.cnt.belt+S.heroes(X).filter(h=>h.x===X.belt.x&&h.y===X.belt.y).length)*7;
  if(g==='vip'){const q=X.units.find(u=>u.t==='vip');v+=q?q.hp*4:-25}
  for(const b of X.bonus)if(R.bonusDone(X,b))v+=3;
  for(const h of S.heroes(X)){let n=9;for(const f of S.foes(X))n=Math.min(n,Math.abs(f.x-h.x)+Math.abs(f.y-h.y));v-=n*.12;for(let d=0;d<4;d++)if(!S.inb(h.x+S.DX[d],h.y+S.DY[d])&&S.edge(X,h.x,h.y,d)==='o')v-=.5}
  return v}
export function options(C,id,cap){const u=S.byId(C,id);if(!u)return[];const out=[{mv:null,a:null}];const pos=[[null,C],...S.heroReach(C,u).map(t=>[t,null])];
  for(const[t,c0]of pos){let c=c0;if(t){c=S.clone(C);S.doMove(c,id,t.x,t.y);out.push({mv:t,a:null,c})}
    const w=S.byId(c,id);if(!w||w.acted)continue;
    for(const k of [...w.moves,HEROES[w.t].fin]){for(const q of M.targets(c,w,k)){const two=M.MOVES[k].two?M.MOVES[k].t2(c,w,q).map(z=>({...q,d2:z.d})):[q];for(const z of two){const n=S.clone(c);if(M.doAct(n,id,k,z))out.push({mv:t,a:k,T:z,c:n})}}}}
  return out}
function turn(C){
  const order=S.heroes(C).map(h=>h.id);let g=0;
  const blind=rr()<.55;while(g++<8&&!C.over2){let best=null,bs=-1e9;
    const base=score(C,S.forecast(C).S);
    for(const id of order){const u=S.byId(C,id);if(!u||(u.acted&&u.moved))continue;
      let L=options(C,id);if(sk===0){L=L.filter(()=>rr()<.1)}else if(sk===1)L=L.filter(()=>rr()<.3);
      for(const o of L){if(!o.c)continue;const f=sk===0&&blind?o.c:S.forecast(o.c).S;let v=score(o.c,f)+(sk===0?(rr()-.5)*12:sk===1?(rr()-.5)*5:0)-(o.a===null?.6:0)-(o.a&&M.MOVES[o.a].fin?3:0);if(v>bs){bs=v;best={id,...o}}}}
    if(!best||bs<=base+.01)break;
    for(const k in best.c)C[k]=best.c[k];
  }}
const pickR=(run,L)=>{const val=o=>o.k==='gim'?(GIMS[o.g].r*1.1+1.5):o.k==='learn'?2.4:o.key==='dmg'?3:2.4;return L.slice().sort((a,b)=>val(b)+rr()-val(a)-rr())[0]};
export function play(team,seed,log){
  const run=R.newRun(team,seed,lv);let guard=0;const info=[];
  while(run.phase!=='over'&&guard++<200){
    if(run.phase==='venue')R.chooseVenue(run,run.offer[Math.floor(rr()*2)]);
    else if(run.phase==='map'){const L=R.nextNodes(run);R.goNode(run,L.slice().sort((a,b)=>{const w=i=>({elite:run.signal>4?2:0,match:2,shop:run.cash>=6?3:1,gym:2.4,event:1.5,boss:1})[run.map[run.row+1][i].k]+rr();return w(b)-w(a)})[0])}
    else if(run.phase==='event'){const O=EVENTS.find(e=>e.id===run.ev).o.filter(o=>!o.need||run.cash>=o.need);R.applyFx(run,O[Math.floor(rr()*O.length)].fx);run.phase='map'}
    else if(run.phase==='gym'){R.gym(run,run.team.reduce((a,h)=>a+h.lost,0)>=5?null:run.team[Math.floor(rr()*3)].t,['hp','pow','mv'][Math.floor(rr()*3)]);run.phase='map'}
    else if(run.phase==='shop'){while(run.signal<5&&R.fixSignal(run));if(run.team.reduce((a,h)=>a+h.lost,0)>=3)R.healAll(run);const L=run.shop.items.map((it,i)=>[it,i]).filter(q=>q[0].c<=run.cash);L.sort((a,b)=>b[0].c-a[0].c);for(const[it,i]of L)R.buy(run,i);run.phase='map'}
    else if(run.phase==='reward'){const o=pickR(run,run.rew);if(o)R.take(run,o);R.afterReward(run)}
    else if(run.phase==='match'){const m=R.makeMatch(run,run.node),s0=run.signal;R.startMatch(m);let t=0;while(!m.over2&&t++<16){turn(m);if(!m.over2)S.endTurn(m)}
      if(!m.over2)m.over2='lose';const r=R.settle(run,m);info.push({act:run.act,k:run.node.k,g:m.goal,v:m.venue,b:run.bossT,main:r.main,lost:s0-m.signal,ko:m.ko.length,turns:m.turn,bon:r.bpay,ring:m.cnt.ring,fr:m.cnt.friendly,over:m.over2})}
  }
  return{run,info}}
if(process.argv[1].endsWith('bot.mjs')){const T=TM?TM.split(','):null,all=Object.keys(HEROES);let w=0;const A={},t0=Date.now();const deaths={},goals={},gims={},hw={};
  for(let i=0;i<+N;i++){const team=T||all.slice().sort(()=>rr()-.5).slice(0,3);const{run,info}=play(team,(+SD*1000+i)*7717);w+=run.won?1:0;for(const h of team){hw[h]=hw[h]||[0,0];hw[h][1]++;hw[h][0]+=run.won?1:info.length/12}
    for(const m of info){const k='act'+(m.k==='boss'?m.act-(m.main&&m.v!=='dome'?1:0):m.act)+' '+m.k;const a=A[k]=A[k]||{n:0,main:0,lost:0,ko:0,turns:0,bon:0,ring:0,fr:0};a.n++;for(const q of['main','lost','ko','turns','bon','ring','fr'])a[q]+=+m[q];const g=goals[m.k==='boss'?m.b:m.g]=goals[m.k==='boss'?m.b:m.g]||[0,0,0];g[0]++;g[1]+=+m.main;g[2]+=m.lost}
    if(!run.won){const L=info.at(-1);const k=`act${run.act} ${L.k} ${L.over}`;deaths[k]=(deaths[k]||0)+1}}
  console.log(`skill ${sk} lv ${lv} 通关 ${w}/${N}  ${((Date.now()-t0)/1000).toFixed(0)}s`);
  for(const k of Object.keys(A).sort()){const a=A[k];console.log(k.padEnd(12),'n',a.n,'主目标',(a.main/a.n).toFixed(2),'信号-',(a.lost/a.n).toFixed(2),'倒',(a.ko/a.n).toFixed(2),'回合',(a.turns/a.n).toFixed(1),'点单',(a.bon/a.n).toFixed(1),'出场',(a.ring/a.n).toFixed(1),'误伤',(a.fr/a.n).toFixed(1))}
  console.log('目标',Object.entries(goals).map(([k,g])=>`${k}:${(g[1]/g[0]).toFixed(2)}/-${(g[2]/g[0]).toFixed(1)}`).join(' '));console.log('结束于',JSON.stringify(deaths));console.log('选手',Object.entries(hw).map(([k,v])=>k+':'+(v[0]/v[1]).toFixed(2)).join(' '))}
