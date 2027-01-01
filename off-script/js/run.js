// 一个赛季的流程：地图、赛事生成、奖励、商店、事件。全部可序列化，方便随时存档。
import {W,H,DX,DY,rnd,pick,inb,idx,at,mkObj,mkFoe,addUnit,script,heroes,foes,check,FREE} from './sim.js';
import {FOES,HEROES,GIMS,VENUES,GOALS,BONUS,TRAIN,UNLOCKS} from './data.js';
import {MOVES} from './moves.js';
import {EVENTS} from './events.js';
const shuffle=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(R)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const newHero=t=>({t,moves:HEROES[t].start.slice(),up:{},hp:0,mv:0,pow:0,lost:0});
export const VLIST=['junk','swamp','ice','hell'];
export function newRun(team,seed,lvl=0,daily=0){
  const R={v:1,rng:seed|0,seed,lvl,daily,act:0,pos:-1,row:-1,signal:lvl<0?9:7-(lvl>=5?1:0),maxSignal:lvl<0?10:8,cash:4-(lvl>=4?3:0),gim:[],team:team.map(newHero),venues:[],map:null,seen:[],evs:[],
    st:{ring:0,kills:0,friendly:0,tables:0,fin:0,matches:0,ko:0,maxK:0,dmg:0},fans:0,phase:'venue',node:null};
  offerVenues(R);return R;
}
export function offerVenues(R){R.offer=shuffle(R,VLIST.filter(v=>!R.venues.includes(v))).slice(0,2);R.phase='venue'}
export function chooseVenue(R,v){R.venues.push(v);R.offer=null;R.bossT=v==='dome'?'shark':pick(R,VENUES[v].boss);makeMap(R);R.phase='map'}
export const venue=R=>R.venues[R.venues.length-1];
// 全季的难度深度：每打一场 +1
export const depth=R=>R.act*3+Math.max(0,R.row)*.75;
function makeMap(R){
  const v=venue(R),dome=v==='dome';const L=[];
  const plan=dome?[['match','match'],['shop','gym']]:R.act===0?[['match','match'],['event','match','gym'],['shop','event','elite'],['match','match']]:[['match','match'],['event','gym','elite'],['shop','match','event'],['match','elite']];
  const goals=shuffle(R,['bell','clear','royal','tables','belt','vip','cage']);let gi=0;
  for(const row of plan)L.push(shuffle(R,row).map(k=>{const n={k,links:[]};if(k==='match'||k==='elite'){n.goal=goals[gi++%goals.length];if(R.act===0&&L.length===0&&n.goal==='cage')n.goal='royal';n.seed=(rnd(R)*1e9)|0;n.bonus=shuffle(R,Object.keys(BONUS).filter(b=>!(n.goal==='tables'&&b==='table')&&!((n.goal==='royal'||n.goal==='cage')&&b==='ring'))).slice(0,2);n.hard=R.act>0||k==='elite'?1:0;n.pay=k==='elite'?5:3}return n}));
  L.push([{k:'boss',goal:'boss',seed:(rnd(R)*1e9)|0,bonus:shuffle(R,['ring','bump','fin','noko','friend','double']).slice(0,2),hard:1,pay:6,links:[]}]);
  for(let r=0;r<L.length-1;r++){const a=L[r],b=L[r+1];a.forEach((n,i)=>{const c=a.length===1?0:i/(a.length-1)*(b.length-1);const s=new Set([Math.floor(c),Math.ceil(c)]);if(rnd(R)<.45)s.add(Math.max(0,Math.min(b.length-1,Math.round(c)+(rnd(R)<.5?1:-1))));n.links=[...s].sort()});
    b.forEach((_,j)=>{if(!a.some(n=>n.links.includes(j)))a[Math.min(a.length-1,Math.round(j/(Math.max(1,b.length-1))*(a.length-1)))].links.push(j)})}
  R.map=L;R.row=-1;R.pos=-1;
}
export const nextNodes=R=>R.row<0?R.map[0].map((_,i)=>i):R.row+1<R.map.length?R.map[R.row].at(R.pos).links:[];
export function goNode(R,i){R.row++;R.pos=i;const n=R.node=R.map[R.row][i];n.done=1;
  if(n.k==='event'){const pool=EVENTS.filter(e=>!R.evs.includes(e.id)&&(!e.when||e.when(R)));const e=pool.length?pick(R,pool):pick(R,EVENTS);R.evs.push(e.id);R.ev=e.id;R.phase='event'}
  else if(n.k==='shop'){R.shop=makeShop(R);R.phase='shop'}
  else if(n.k==='gym'){R.phase='gym';R.gymLeft=1}
  else R.phase='match';
  return n}
// ---------- 赛事生成 ----------
export const HEAL=1;
export const heroMax=(R,h)=>Math.max(1,HEROES[h.t].hp+h.hp+(R.lvl<0?1:0)-(R.gim.includes('glass')?1:0));
export function heroUnit(S,R,h,x,y){const D=HEROES[h.t],max=heroMax(R,h);const hp=Math.max(1,max-(h.lost||0));
  return addUnit(S,{k:'hero',t:h.t,x,y,hp,max,mv:D.mv+h.mv,pow:h.pow,up:h.up,moves:h.moves.slice(),cd:{},moved:0,acted:0,fouled:0})}
export function bonusN(b,hard){return BONUS[b].n[hard?1:0]}
export function makeMatch(R,n){
  const v=venue(R),V=VENUES[v],dp=depth(R),G=R.gim,lvl=R.lvl,elite=n.k==='elite',boss=n.k==='boss';
  const S={rng:n.seed,nid:1,turn:1,tiles:Array(64).fill('.'),edges:null,units:[],haz:[],spawn:[],out:[],ko:[],gim:G.slice(),venue:v,
    cnt:{cam:0,vip:0,friendly:0,tables:0,kills:0,actK:0,actR:0,actT:0,ring:0,rope:0,bump:0,belt:0,fin:0,chain:0,maxK:0},used:{},hype:0,over:0,signal:R.signal,goal:n.goal,maxTurn:5,waves:[],cap:6,
    hazK:null,hazN:1,belt:null,foeHp:lvl>=6?1:0,foeDmg:lvl>=8?1:0,bossHp:(lvl<0?-3:0)+(lvl>=1?2:0)-(R.act===0?2:0)+(lvl>=7?2:0)+R.act*3,cash:0,over2:null,k:n.k,replays:1+(G.includes('replay')&&lvl<7?1:0)};
  S.hype=Math.max(0,2+(G.includes('bell')?2:0)-(G.includes('cursed')?2:0)+(R.nextHype||0));
  const put=(t,k)=>{S.tiles[idx(...k)]=t};
  // 场边
  const side=()=>Array(8).fill('r');const E=S.edges={N:side(),E:side(),S:side(),W:side()};
  const cage=n.goal==='cage';
  if(cage){for(const k of'NESW')for(let i=0;i<8;i++)E[k][i]=rnd(S)<.4?'e':'r'}
  else{
    const segs={junk:5,swamp:5,ice:5,hell:5,dome:5}[v]+(n.goal==='royal'?2:0);const ks=shuffle(S,['N','E','W','N','E','W','S']);
    for(let i=0;i<segs;i++){const k=ks[i%ks.length],l=2+Math.floor(rnd(S)*2),a=Math.floor(rnd(S)*(9-l));for(let j=0;j<l;j++)E[k][a+j]='o'}
    if(v==='junk'){const k=pick(S,['N','E','W']);for(let j=2;j<5;j++)if(E[k][j]==='r')E[k][j]='w'}
    if(v==='hell'||v==='dome')for(const k of'NEW')for(let i=0;i<8;i++)if(E[k][i]==='r'&&rnd(S)<.3)E[k][i]='e';
  }
  // 三台摄像机中取两台，打头牌时也是两台
  const cams=shuffle(S,[[0,3],[7,3],[0,5],[7,5],[2,4],[5,4]]);S.camN=2;let c=0;const used=[];for(const p of cams){if(used.some(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])<4))continue;mkObj(S,'cam',...p);used.push(p);if(++c>=2)break}
  if(n.goal==='vip'){const p=pick(S,[[3,5],[4,5],[3,4],[4,4]].filter(p=>!at(S,...p)));mkObj(S,'vip',...p)}
  if(n.goal==='belt'){S.belt={x:3+Math.floor(rnd(S)*2),y:3+Math.floor(rnd(S)*1)};}
  const mid=()=>{const L=[];for(let y=1;y<6;y++)for(let x=1;x<7;x++)if(!at(S,x,y)&&S.tiles[idx(x,y)]==='.'&&!(S.belt&&S.belt.x===x&&S.belt.y===y))L.push([x,y]);return pick(S,L)};
  const blob=(t,n0,k)=>{for(let q=0;q<k;q++){let p=mid();for(let i=0;i<n0;i++){put(t,p);const L=[0,1,2,3].map(d=>[p[0]+DX[d],p[1]+DY[d]]).filter(z=>inb(...z)&&z[1]<6&&S.tiles[idx(...z)]==='.'&&!at(S,...z)&&!(S.belt&&S.belt.x===z[0]&&S.belt.y===z[1]));if(!L.length)break;p=pick(S,L)}}};
  if(v==='swamp'){blob('g',3,2);blob('h',2,cage?2:1)}
  if(v==='ice'){blob('i',7,2);if(rnd(S)<.5)blob('h',1,1)}
  if(v==='hell'){blob('f',2,2);blob('h',2,1)}
  let tb=(v==='junk'?2:v==='dome'?2:1)+(n.goal==='tables'?4:0)+(G.includes('tables')?2:0)+(n.bonus.includes('table')?1:0);while(tb--)mkObj(S,'table',...mid());
  let br=(v==='junk'?2:v==='hell'?1:0)+(G.includes('barrels')?2:0);while(br--)mkObj(S,'barrel',...mid());
  // 主角
  const spots=[[2,7],[4,7],[6,7]].map(p=>[p[0]-(rnd(S)<.5?1:0),6+Math.floor(rnd(S)*2)]);
  R.team.forEach((h,i)=>{const u=heroUnit(S,R,h,...spots[i]);if(G.includes('mouthguard'))u.st.guard=1});
  // 对手
  const pool=V.foes.slice();if(R.act>=1&&!pool.includes('crab'))pool.push('crab');if(R.act>=1)pool.push('manager');if(R.act>=2)pool.push('heavy','snipe');
  const early=dp<1.5;const usable=early?pool.filter(t=>FOES[t].c<=3):pool;
  let budget=boss?5.5+R.act*3:7+dp*1.8+(elite?2.5:0)+(n.goal==='royal'?2:0)+(lvl>=3?2:0)+(elite&&lvl>=2?2:0);
  const place=(t,ch)=>{const L=[];for(let y=0;y<4;y++)for(let x=0;x<8;x++)if(!at(S,x,y)&&'.gi'.includes(S.tiles[idx(x,y)])&&!(S.belt&&S.belt.x===x&&S.belt.y===y))L.push([x,y]);return mkFoe(S,t,...pick(S,L),ch)};
  const cnt={};const draw=(b)=>{const L=usable.filter(t=>FOES[t].c<=b+.5&&(cnt[t]||0)<(['manager','ref','octo','puff'].includes(t)?1:2));if(!L.length)return null;const t=pick(S,L);cnt[t]=(cnt[t]||0)+1;return t};
  if(boss){const b=place(R.bossT);S.bossId=b.id}
  let k=0;while(budget>=2&&k<(boss?4:6)){const t=draw(budget);if(!t)break;place(t);budget-=FOES[t].c;k++}
  if(!elite&&dp>=4&&n.k==='match')for(const f of shuffle(S,foes(S)).slice(0,dp>=7?2:1))if(!FOES[f.t].aura){f.champ=1;f.hp+=2;f.max+=2}
  if(elite){const f=pick(S,foes(S).filter(f=>!FOES[f.t].aura))||foes(S)[0];f.champ=1;f.hp+=2;f.max+=2}
  // 增援
  const wb=3+dp*.65+(elite?.8:0)+(n.goal==='royal'?1:0),nw=n.goal==='clear'||cage?2:n.goal==='boss'?8:S.maxTurn-1;
  for(let i=0;i<nw;i++){let b=wb,w=[];if((n.goal==='boss'||n.goal==='clear'||cage)&&i%2)  {S.waves.push([]);continue}
    if(boss)b*=.75;
    while(b>=1.6&&w.length<2){for(const q in cnt)cnt[q]=0;const t=draw(b);if(!t)break;w.push(t);b-=FOES[t].c}S.waves.push(w.map(t=>dp>=6&&FOES[t].atk.length&&rnd(S)<.2?t+'*':t))}
  S.cap=boss?5+(R.act>1?1:0):6+(R.act>0?1:0);
  if(R.act>0||elite||boss){S.hazK=V.haz;S.hazN=R.act>=2?2:1}
  // 主目标数值
  S.g={n:0,max:S.maxTurn};
  if(n.goal==='royal')S.g.n=R.act?3:2;if(n.goal==='tables')S.g.n=3+(R.act>0?1:0);if(n.goal==='belt')S.g.n=3;
  S.bonus=n.bonus.map(b=>({b,n:bonusN(b,n.hard)}));S.pay=n.pay;
  R.nextHype=0;
  return S;
}
export function startMatch(S){const ev=[];script(S,ev);return ev}
export const goalDone=S=>{const g=S.goal;if(g==='bell')return true;if(g==='vip')return !S.failed&&S.units.some(u=>u.t==='vip');if(g==='royal')return S.cnt.ring>=S.g.n;if(g==='tables')return S.cnt.tables>=S.g.n;if(g==='belt')return S.cnt.belt>=S.g.n;if(g==='boss')return !!S.bossDead;return !foes(S).length};
export const goalNow=S=>({royal:S.cnt.ring,tables:S.cnt.tables,belt:S.cnt.belt}[S.goal]);
export const bonusDone=(S,b)=>{const B=BONUS[b.b],v=b.b==='ko'||B.k==='ko'?S.ko.length:S.cnt[B.k];return B.max?v<=b.n:v>=b.n};
export const bonusNow=(S,b)=>{const B=BONUS[b.b];return B.k==='ko'?S.ko.length:S.cnt[B.k]};
// 比赛结算
export function settle(R,S){
  const n=R.node,win=S.over2==='win',main=win&&goalDone(S);const bon=S.bonus.map(b=>win&&bonusDone(S,b));
  const pay=main?S.pay:win?1:0,bpay=bon.filter(Boolean).length,merch=win&&R.gim.includes('merch')?2:0,extra=S.cash||0;
  R.signal=Math.max(0,S.signal);if(S.over2==='lose')R.signal=Math.max(0,R.signal-1);
  R.cash+=pay+bpay+merch+extra;
  for(const h of R.team){const u=S.units.find(u=>u.t===h.t&&u.k==='hero')||(S.out.find(o=>o.u.t===h.t)||{}).u;const mx=heroMax(R,h);h.lost=n.k==='boss'?0:Math.max(0,mx-(S.ko.includes(h.t)||!u?0:u.hp)-HEAL)}
  const st=R.st;st.ring+=S.cnt.ring;st.kills+=S.cnt.kills;st.friendly+=S.cnt.friendly;st.tables+=S.cnt.tables;st.fin+=S.cnt.fin;st.matches++;st.ko+=S.ko.length;st.maxK=Math.max(st.maxK,S.cnt.maxK);
  const stars=(main?1:0)+bpay;const fans=main?4+bpay*3+(n.k==='elite'?4:0)+(n.k==='boss'?10:0)+Math.min(5,S.cnt.ring):win?2:0;R.fans+=fans;
  const res={win,main,bon,pay,bpay,merch,extra,fans,stars,signal:R.signal,over:S.over2,ko:S.ko.slice()};
  if(R.signal<=0||(n.k==='boss'&&!main)){R.phase='over';R.won=0;res.end=1;return res}
  if(n.k==='boss'){
    if(venue(R)==='dome'){R.phase='over';R.won=1;res.end=1;res.champion=1;return res}
    R.signal=Math.min(R.maxSignal,R.signal+2);res.signal=R.signal;
    R.rew=rollRewards(R,'boss');R.phase='reward';
  }else if(main){if(R.lvl<0){R.signal=Math.min(R.maxSignal,R.signal+1);res.signal=R.signal;res.fixed=1}R.rew=rollRewards(R,n.k,stars);R.phase='reward'}
  else R.phase='map';
  return res;
}
export function nextAct(R){R.act++;if(R.act>=3){chooseVenue(R,'dome')}else offerVenues(R)}
export function afterReward(R){R.rew=null;if(R.node.k==='boss')nextAct(R);else R.phase='map'}
// ---------- 奖励 ----------
export const upgradesFor=(R,h)=>{const o=[];for(const k of h.moves)for(const[key,n,d]of MOVES[k].ups||[])if(!(h.up[k]&&h.up[k][key]))o.push({k:'up',h:h.t,m:k,key,n,d});return o};
export const learnFor=h=>HEROES[h.t].learn.filter(k=>!h.moves.includes(k)).map(k=>({k:'learn',h:h.t,m:k}));
export const gimPool=(R,r)=>Object.keys(GIMS).filter(g=>!R.gim.includes(g)&&r.includes(GIMS[g].r)&&!(g==='kneepads'&&R.team.every(h=>h.t==='moe')));
export function rollRewards(R,kind,stars=1){
  const g=(r)=>{const L=gimPool(R,r);return L.length?{k:'gim',g:pick(R,L)}:null};const out=[];
  if(kind==='boss'||kind==='elite'){const rs=kind==='boss'?[[3],[2,3],[3]]:[[1,2],[2],[2,3]];for(const r of rs){for(let i=0;i<8;i++){const q=g(r)||g([1,2,3]);if(q&&!out.some(o=>o.g===q.g)){out.push(q);break}}}return out}
  const H=shuffle(R,R.team);const ups=shuffle(R,H.flatMap(h=>upgradesFor(R,h)));const learn=shuffle(R,H.flatMap(learnFor));
  if(learn.length&&rnd(R)<.75)out.push(learn[0]);
  const uh=new Set();for(const u of ups){if(out.length>=(rnd(R)<.7?2:3))break;if(uh.has(u.h))continue;uh.add(u.h);out.push(u)}
  while(out.length<3){const q=g(rnd(R)<.7?[1]:[2]);if(!q)break;if(!out.some(o=>o.g===q.g))out.push(q)}
  if(stars>=3){const q=g([2,3]);if(q&&!out.some(o=>o.g===q.g))out.push(q)}
  return out;
}
export const heroOf=(R,t)=>R.team.find(h=>h.t===t);
export function take(R,o){
  if(o.k==='gim')R.gim.push(o.g);
  else if(o.k==='up'){const h=heroOf(R,o.h);h.up={...h.up,[o.m]:{...h.up[o.m],[o.key]:1}}}
  else if(o.k==='learn')heroOf(R,o.h).moves.push(o.m);
  else if(o.k==='train')heroOf(R,o.h)[o.s]++;
}
// ---------- 商店与训练馆 ----------
const px=R=>(R.lvl>=4?1:0);
export function makeShop(R){const g=[...shuffle(R,gimPool(R,[1])).slice(0,2),...shuffle(R,gimPool(R,[2])).slice(0,2),...shuffle(R,gimPool(R,[3])).slice(0,1)];
  const l=shuffle(R,R.team.flatMap(h=>[...learnFor(h),...upgradesFor(R,h)])).slice(0,2);
  return{items:[...g.map(q=>({k:'gim',g:q,c:GIMS[q].c+px(R)})),...l.map(q=>({...q,c:(q.k==='learn'?6:5)+px(R)}))],fix:3+px(R),heal:3,re:1}}
export function buy(R,i){const it=R.shop.items[i];if(!it||it.sold||R.cash<it.c)return false;R.cash-=it.c;it.sold=1;take(R,it);return true}
export function fixSignal(R){if(R.cash<R.shop.fix||R.signal>=R.maxSignal)return false;R.cash-=R.shop.fix;R.signal++;R.shop.fix++;return true}
export function reroll(R){if(R.cash<R.shop.re)return false;R.cash-=R.shop.re;const f=R.shop.fix,re=R.shop.re+1;R.shop=makeShop(R);R.shop.fix=f;R.shop.re=re;return true}
export function rest(R){for(const h of R.team)h.lost=0}
export function healAll(R){if(R.cash<R.shop.heal||!R.team.some(h=>h.lost>0))return false;R.cash-=R.shop.heal;rest(R);return true}
export function gym(R,h,s){if(!R.gymLeft)return false;R.gymLeft--;if(!h){rest(R);return true}take(R,{k:'train',h,s});return true}
// ---------- 事件效果 ----------
export function applyFx(R,fx){const out=[];for(const[k,a,b]of fx){
  if(k==='cash'){R.cash=Math.max(0,R.cash+a);out.push({k,n:a})}
  if(k==='signal'){R.signal=Math.max(1,Math.min(R.maxSignal,R.signal+a));out.push({k,n:a})}
  if(k==='fans'){R.fans+=a;out.push({k,n:a})}
  if(k==='hype'){R.nextHype=(R.nextHype||0)+a;out.push({k,n:a})}
  if(k==='gim'){const L=gimPool(R,a);if(L.length){const g=pick(R,L);R.gim.push(g);out.push({k,g})}}
  if(k==='give'){if(!R.gim.includes(a)){R.gim.push(a);out.push({k:'gim',g:a})}else{R.cash+=5;out.push({k:'cash',n:5})}}
  if(k==='lose'){if(R.gim.length){const g=pick(R,R.gim);R.gim.splice(R.gim.indexOf(g),1);out.push({k,g})}}
  if(k==='heal'){for(const q of R.team)q.lost=Math.max(0,(q.lost||0)-a);out.push({k,n:a})}
  if(k==='hurt'){const h=a==='all'?R.team:[pick(R,R.team)];for(const q of h){q.lost=Math.min(heroMax(R,q)-1,(q.lost||0)+(b||1));out.push({k,h:q.t})}}
  if(k==='train'){const h=pick(R,R.team);h[a]++;out.push({k,h:h.t,s:a})}
  if(k==='up'){const L=shuffle(R,R.team.flatMap(h=>upgradesFor(R,h)));for(let i=0;i<a&&L[i];i++){take(R,L[i]);out.push(L[i])}}
  if(k==='learn'){const L=shuffle(R,R.team.flatMap(learnFor));if(L[0]){take(R,L[0]);out.push(L[0])}}
}return out}
export {shuffle};
