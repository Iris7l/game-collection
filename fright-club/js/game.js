// 一局游戏的全部状态和规则。状态是纯数据，可以存档；不依赖画面。
import {UNITS,GENRES,ROLES,BY_COST,ITEMS,CK,FULLS,EMB,combine,isComp,traitsOf,AUGS,MGRS,FEATS,DIFFS,PVE,ODDS,POOL,XP,STAGE_DMG,sellVal} from './data.js';
import {Sim} from './sim.js';
export const BENCH=9,SHOP=5,MAXLV=10;
const TANK=new Set(['pp','ps','ss','sf','ff','sr','so','pr','pf','pm','cs','ts']),ADI=new Set(['cc','cm','co','cp','cr','cf','om','oo','rm','sm','fm','cs','pm']),API=new Set(['tt','tp','tr','tm','to','tf','fr','rr','po','ct','ts','rm']);
export const kindOf=k=>{const r=UNITS[k].r;return r==='BRUTE'||r==='GUARD'?'tank':r==='SLASH'||r==='SHOOT'||r==='JUMP'?(['ghost','goleling','dragon','pigeon'].includes(k)?'ap':'ad'):'ap'};
export const itemFits=(it,k)=>{const t=kindOf(k);return(t==='tank'?TANK:t==='ad'?ADI:API).has(it)};
export const PET_TIERS=[{at:10,n:'一只拖鞋',d:'8 金币和 1 个道具'},{at:24,n:'邻居的快递',d:'12 金币和 2 个道具'},{at:45,n:'整辆冰淇淋车',d:'16 金币、2 个道具，再挑一件完整装备'},{at:75,n:'博物馆的恐龙骨头',d:'20 金币、2 个道具、一件完整装备和一只二星 4 费怪兽'},{at:120,n:'不知道哪来的金库',d:'50 金币、3 个道具、两次装备挑选和一只二星 5 费怪兽'}];
export class Game{
 constructor(o={}){if(o.save){this.S=o.save;return}
  const S=this.S={v:1,seed:o.seed||(Math.random()*2**31|0),rs:0,uid:1,stage:1,round:1,feat:0,diff:o.diff??2,players:[],pool:{},phase:'prep',mode:o.mode||'std',log:[],rank:8,over:0,hist:[]};S.rs=S.seed;
  for(const k in UNITS)S.pool[k]=POOL[UNITS[k].c];
  const w=[];FEATS.forEach((f,i)=>{for(let j=0;j<(f.w||1);j++)w.push(i)});S.feat=o.feat??w[this.R()*w.length|0];
  const ms=this.shuf(MGRS.map(m=>m.k).filter(k=>k!==o.mgr)).slice(0,7);const D=DIFFS[S.diff];
  [o.mgr||'kernel',...ms].forEach((k,i)=>{const P={i,ai:i>0||!!o.bot,mgr:k,hp:100,gold:3,lvl:2,xp:0,board:[],bench:[],items:[],augs:[],shop:[],lock:false,streak:0,cap:0,freeRoll:0,rollLeft:0,rollBank:0,intCap:5,xpCost:4,xpPlus:0,streakPlus:0,lossDr:0,lossGold:0,augN:3,augRe:1,traitBonus:{},pet:0,offers:[],alive:true,place:0,w:0,l:0,last:[],dmgDealt:0,iq:i>0?D.iq:(o.botIq??1),taste:{}};
   if(i>0){P.gold+=D.item?1:0;P.edge=D.hp||0;P.plusGold=D.gold}else P.dmgMul=D.dmg;
   S.players.push(P)});
  for(const P of S.players){const M=this.mgr(P);M.init&&M.init(P,this);const F=FEATS[S.feat];F.start&&F.start(this,P);if(P.i>0)for(let i=0;i<(D.item||0);i++)this.giveItem(P,this.rndComp());
   // 开局送一只 1 费怪兽
   this.giveUnit(P,this.rndUnit(1),1)}
  this.begin(true)}
 get me(){return this.S.players[0]}
 mgr(P){return MGRS.find(m=>m.k===P.mgr)}
 R(){let a=this.S.rs=this.S.rs+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 pick(a){return a[this.R()*a.length|0]}
 shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=this.R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
 key(){return this.S.stage+'-'+this.S.round}
 pve(){return PVE[this.key()]||(this.S.round===7?PVE['6-7']:null)}
 isSnack(){return this.S.stage>1&&this.S.round===4}
 // ── 给东西
 rndComp(){return this.pick(['c','t','p','s','f','o','r','m'])}
 rndUnit(c,trait){let L=BY_COST[c].filter(k=>(!trait||UNITS[k].g===trait||UNITS[k].r===trait)&&this.S.pool[k]>0);for(let d=1;!L.length&&d<5;d++)L=[...(BY_COST[c-d]||[]),...(BY_COST[c+d]||[])].filter(k=>(!trait||UNITS[k].g===trait||UNITS[k].r===trait)&&this.S.pool[k]>0);return L.length?this.pick(L):this.pick(BY_COST[c])}
 giveItem(P,k){P.items.push(k);this.note(P,'item',k)}
 note(P,t,x){if(P.i===0)(this.S.notes=this.S.notes||[]).push([t,x])}
 giveUnit(P,key,star=1){const n=3**(star-1);this.S.pool[key]=Math.max(0,this.S.pool[key]-n);const u={id:this.S.uid++,key,star,items:[],mut:null,perm:{hp:0,ad:0,ap:0}};this.put(P,u);this.note(P,'unit',key);this.merge(P);this.refreshMut(P);return u}
 put(P,u){const f=this.benchFree(P);if(f>=0){u.i=f;P.bench.push(u);return true}(P.over=P.over||[]).push(u);return true}
 benchFree(P){for(let i=0;i<BENCH;i++)if(!P.bench.some(u=>u.i===i))return i;return-1}
 settleOver(P){while(P.over&&P.over.length){const f=this.benchFree(P);if(f<0)break;const u=P.over.shift();u.i=f;P.bench.push(u)}}
 cap(P){let n=P.lvl+P.cap;for(const u of P.board)for(const k of u.items)if(ITEMS[k].cap)n++;return n}
 traits(P,board){return traitsOf(board||P.board,P)}
 // ── 合成
 merge(P){let did=null;for(;;){const g={};let hit=null;for(const u of [...P.board,...P.bench,...(P.over||[])]){if(u.star>2)continue;const k=u.key+u.star;(g[k]=g[k]||[]).push(u);if(g[k].length===3){hit=g[k];break}}if(!hit)break;
   const main=hit.find(u=>P.board.includes(u))||hit[0];for(const u of hit)if(u!==main){for(const it of u.items){if(main.items.length<3&&!(main.items.includes('mm')))main.items.push(it);else P.items.push(it)}for(const q in main.perm)main.perm[q]=Math.max(main.perm[q],u.perm[q]);if(main.mut==null)main.mut=u.mut;this.remove(P,u)}
   main.star++;did=main;this.fuse(P,main);if(P.i===0)this.S.lastMerge={id:main.id,star:main.star,key:main.key};
   if(main.star===3&&UNITS[main.key].c<5){const c=UNITS[main.key].c+1,L=[];while(L.length<3){const k=this.rndUnit(c);if(!L.includes(k))L.push(k)}P.offers.push({t:'units',L,why:UNITS[main.key].n})}
   this.settleOver(P)}
  return did}
 fuse(P,u){ // 身上的散件自动合成
  for(let i=0;i<u.items.length;i++)for(let j=i+1;j<u.items.length;j++)if(isComp(u.items[i])&&isComp(u.items[j])){const k=combine(u.items[i],u.items[j]);if(k&&k!=='mm'){u.items.splice(j,1);u.items[i]=k;return this.fuse(P,u)}}}
 remove(P,u){for(const L of[P.board,P.bench,P.over||[]]){const i=L.indexOf(u);if(i>=0){L.splice(i,1);return}}}
 find(P,id){return P.board.find(u=>u.id===id)||P.bench.find(u=>u.id===id)}
 refreshMut(P){for(const u of [...P.board,...P.bench]){const ok=u.star>=2||P.earlyMut;if(!ok)continue;if(P.bothMut||(P.cut3&&u.star===3))u.mut=2}}
 pendingMut(P){return[...P.board,...P.bench].filter(u=>u.mut==null&&(u.star>=2||P.earlyMut))}
 setMut(P,id,m){const u=this.find(P,id);if(u&&u.mut==null)u.mut=m}
 // ── 商店
 rollShop(P,free){for(const k of P.shop)if(k)this.S.pool[k]++;P.shop=[];const o=ODDS[P.lvl].slice();if(P.odds5){o[4]+=P.odds5;const i=o.findIndex(x=>x>=P.odds5);o[i]-=P.odds5}
  for(let i=0;i<SHOP;i++){let k=null;if(i===0&&P.rerun&&free){const gs=new Set(P.board.map(u=>UNITS[u.key].g)),od=ODDS[P.lvl];const L=Object.keys(UNITS).filter(k=>gs.has(UNITS[k].g)&&od[UNITS[k].c-1]>=25&&this.S.pool[k]>0);if(L.length)k=this.pick(L)}
   if(!k){let r=this.R()*100,c=0;while(c<4&&r>=o[c]){r-=o[c];c++}k=this.draw(c+1)}
   if(k)this.S.pool[k]--;P.shop.push(k)}}
 draw(c){for(let d=0;d<5;d++)for(const cc of d?[c-d,c+d]:[c]){const L=BY_COST[cc];if(!L)continue;let n=0;for(const k of L)n+=this.S.pool[k];if(!n)continue;let r=this.R()*n;for(const k of L){r-=this.S.pool[k];if(r<0)return k}}return null}
 canBuy(P,i){const k=P.shop[i];if(!k||P.gold<UNITS[k].c)return false;if(this.benchFree(P)>=0)return true;return[...P.board,...P.bench].filter(u=>u.key===k&&u.star===1).length>=2}
 buy(P,i){if(!this.canBuy(P,i))return null;const k=P.shop[i];P.shop[i]=null;P.gold-=UNITS[k].c;const u={id:this.S.uid++,key:k,star:1,items:[],mut:null,perm:{hp:0,ad:0,ap:0}};this.put(P,u);const m=this.merge(P);this.refreshMut(P);return m||u}
 reroll(P){if(P.rollLeft>0)P.rollLeft--;else if(P.rollBank>0)P.rollBank--;else if(P.gold>=2)P.gold-=2;else return false;P.lock=false;this.rollShop(P);return true}
 rollCost(P){return P.rollLeft>0||P.rollBank>0?0:2}
 buyXp(P){if(P.lvl>=MAXLV||P.gold<P.xpCost)return false;P.gold-=P.xpCost;this.addXp(P,4);return true}
 addXp(P,n){if(P.lvl>=MAXLV)return;P.xp+=n;while(P.lvl<MAXLV&&P.xp>=XP[P.lvl]){P.xp-=XP[P.lvl];P.lvl++;if(P.i===0)this.S.lvUp=P.lvl}if(P.lvl>=MAXLV)P.xp=0}
 levelUp(P){if(P.lvl<MAXLV){P.lvl++;if(P.i===0)this.S.lvUp=P.lvl}}
 sellPrice(P,u){const c=UNITS[u.key].c;return P.fullSell?c*3**(u.star-1):sellVal(u)}
 sell(P,id){const u=this.find(P,id);if(!u)return false;P.gold+=this.sellPrice(P,u);this.S.pool[u.key]+=3**(u.star-1);P.items.push(...u.items);this.remove(P,u);this.settleOver(P);return true}
 move(P,id,to){const u=this.find(P,id);if(!u)return false;const from=P.board.includes(u)?{z:'board',c:u.c,r:u.r}:{z:'bench',i:u.i};
  if(to.z==='board'){const o=P.board.find(x=>x.c===to.c&&x.r===to.r);if(o===u)return false;if(from.z==='bench'&&!o&&P.board.length>=this.cap(P))return false;this.remove(P,u);if(o){this.remove(P,o);this.at(P,o,from)}this.at(P,u,to)}
  else{const o=P.bench.find(x=>x.i===to.i);if(o===u)return false;this.remove(P,u);if(o){this.remove(P,o);this.at(P,o,from)}this.at(P,u,to)}
  this.settleOver(P);return true}
 at(P,u,p){if(p.z==='board'){u.c=p.c;u.r=p.r;delete u.i;P.board.push(u)}else{u.i=p.i;delete u.c;delete u.r;P.bench.push(u)}}
 // 装备：返回 {ok, made}
 equip(P,idx,id){const u=this.find(P,id),k=P.items[idx];if(!u||!k)return{};const it=ITEMS[k];
  if(k==='mm'){if(u.items.length)return{err:'黑猫只能给没有装备的怪兽'};u.items.push(k);P.items.splice(idx,1);return{ok:1,made:k}}
  if(u.items.includes('mm'))return{err:'这只怪兽已经被黑猫占满了'};
  if(it.emb&&(UNITS[u.key].g===it.emb||u.items.some(x=>ITEMS[x].emb===it.emb)))return{err:'它本来就属于这个片种'};
  if(isComp(k)){const j=u.items.findIndex(x=>isComp(x));if(j>=0){const m=combine(u.items[j],k);if(m==='mm'&&u.items.length>1)return{err:'黑猫只能给没有其他装备的怪兽'};if(ITEMS[m].emb&&UNITS[u.key].g===ITEMS[m].emb)return{err:'它本来就属于这个片种'};u.items[j]=m;P.items.splice(idx,1);return{ok:1,made:m}}}
  if(u.items.length>=3)return{err:'一只怪兽最多带三件装备'};u.items.push(k);P.items.splice(idx,1);return{ok:1}}
 unequip(P,id){const u=this.find(P,id);if(!u||!P.unequip)return false;P.items.push(...u.items);u.items=[];return true}
 // ── 选择
 offerItems(P,n){const L=this.shuf(FULLS).slice(0,n);P.offers.push({t:'items',L})}
 augTier(){const S=this.S,F=FEATS[S.feat],i=S.stage-2;if(i===0&&F.first3)return 3;let r=this.R();let t=[r<.4?1:r<.85?2:3,r<.25?1:r<.78?2:3,r<.15?1:r<.68?2:3][Math.min(2,i)];return Math.max(t,F.augMin||1)}
 augList(P,tier,n,ex=[]){const tr=this.traits(P,[...P.board,...P.bench]);const own=k=>(tr[k]?.n||0);
  const base=Object.values(AUGS).filter(a=>a.t===tier&&!P.augs.includes(a.k)&&!ex.includes(a.k)&&(!a.g||own(a.g)>=(tier===1?1:2))&&!(a.k==='crowd2'&&P.lvl>=MAXLV)&&!(a.k==='script'&&(P.bothMut||P.cut3))&&!(a.k==='script3'&&P.earlyMut));
  const g=this.shuf(base.filter(a=>a.g)).sort((a,b)=>own(b.g)-own(a.g)),o=this.shuf(base.filter(a=>!a.g));const L=[];if(g.length&&this.R()<.75)L.push(g[0]);while(L.length<n&&o.length)L.push(o.pop());return this.shuf(L).map(a=>a.k)}
 offerAug(P,tier){P.offers.push({t:'aug',tier,L:this.augList(P,tier,P.augN),re:P.augRe,seen:[]})}
 rerollAug(P,i){const o=P.offers[0];if(!o||o.t!=='aug'||o.re<=0)return;o.seen.push(...o.L);const n=this.augList(P,o.tier,1,o.seen)[0];if(n){o.L[i]=n;o.re--}}
 choose(P,i){const o=P.offers.shift();if(!o)return;const k=o.L[i];if(o.t==='aug'){P.augs.push(k);P.gold+=P.augGold||0;const a=AUGS[k];a.get&&a.get(this,P)}else if(o.t==='items')this.giveItem(P,k);else if(o.t==='units')this.giveUnit(P,k,1);else if(o.t==='snack'){this.giveUnit(P,k.u,1);this.giveItem(P,k.i)}}
 petTier(P){let t=-1;PET_TIERS.forEach((x,i)=>{if(P.pet>=x.at)t=i});return t}
 petOpen(P){const t=this.petTier(P);if(t<0)return;P.pet=0;P.gold+=[8,12,16,20,50][t];for(let i=0;i<[1,2,2,2,3][t];i++)this.giveItem(P,this.rndComp());for(let i=0;i<[0,0,1,1,2][t];i++)this.offerItems(P,4);if(t===3)this.giveUnit(P,this.rndUnit(4),2);if(t===4)this.giveUnit(P,this.rndUnit(5),2);return t}
 // ── 回合
 alive(){return this.S.players.filter(P=>P.alive)}
 income(P){const S=this.S;const base=S.stage===1?[0,2,2,3][S.round]:5;const int=Math.min(P.intCap,Math.floor(P.gold/10));const s=Math.abs(P.streak),st=s>=6?3:s===5?2:s>=2?1:0;return{base,int,st:st?st+P.streakPlus:0}}
 begin(first){const S=this.S;S.phase='prep';const F=FEATS[S.feat],pve=!!this.pve();
  for(const P of this.alive()){
   if(!first){const n=this.income(P);P.inc=n;P.gold+=n.base+n.int+n.st+(P.plusGold||0);if(P.lossPend){P.gold+=P.lossPend;P.lossPend=0}F.round&&F.round(this,P,pve);this.addXp(P,2+P.xpPlus)}
   P.rollLeft=P.freeRoll;if(!P.lock)this.rollShop(P,true);P.lock=false;
   if(S.stage>1&&S.round===1){const M=this.mgr(P);M.stage&&M.stage(P,this)}
   for(const u of P.board)if(u.items.includes('mm')){const L=this.shuf(FULLS);u.cat=[L[0],L[1]]}}
  if((S.stage===2&&S.round===1)||(S.stage===3&&S.round===2)||(S.stage===4&&S.round===2)){const t=this.augTier();for(const P of this.alive())this.offerAug(P,t)}
  if(this.isSnack()){const r=this.alive().sort((a,b)=>a.hp-b.hp);for(const P of this.alive()){const n=r.indexOf(P)<2?5:r.indexOf(P)<5?4:3,c=S.stage;const L=[];for(let i=0;i<n;i++){const cost=Math.min(5,Math.max(1,c-1+(this.R()<.45?1:0)-(this.R()<.3?1:0)));L.push({u:this.rndUnit(cost),i:this.R()<.06?'x':this.rndComp()})}P.offers.push({t:'snack',L})}}
  this.pairUp();for(const P of this.alive())if(P.ai)this.aiTurn(P)}
 pairUp(){const S=this.S;S.pairs=[];if(this.pve())return;let L=this.shuf(this.alive().map(P=>P.i));let best=null,bs=1e9;for(let t=0;t<14;t++){const l=this.shuf(L);let s=0;const p=[];for(let i=0;i+1<l.length;i+=2){p.push([l[i],l[i+1]]);const q=S.players[l[i]].last;const j=q.lastIndexOf(l[i+1]);if(j>=0)s+=10-(q.length-j)}if(l.length%2){const g=l[l.length-1];const o=this.pick(l.slice(0,-1));p.push([g,o,'ghost']);if(g===0)s+=1}if(s<bs){bs=s;best=p}}S.pairs=best;for(const[a,b,g]of best){S.players[a].last.push(b);if(!g)S.players[b].last.push(a);for(const x of[a,b]){const q=S.players[x].last;if(q.length>5)q.shift()}}}
 myPair(){const p=(this.S.pairs||[]).find(p=>p[0]===0||(p[1]===0&&!p[2]));if(!p)return null;return{opp:p[0]===0?p[1]:p[0],ghost:!!p[2],flip:p[0]!==0}}
 autofill(P){while(P.board.length<this.cap(P)&&P.bench.length){const u=P.bench.slice().sort((a,b)=>UNITS[b.key].c*b.star-UNITS[a.key].c*a.star).find(u=>!P.board.some(x=>x.key===u.key))||P.bench[0];const spot=this.spot(P,u);if(!spot)break;this.move(P,u.id,{z:'board',...spot})}}
 spot(P,u){const front=UNITS[u.key].st[3]<2;for(const r of front?[0,1,2,3]:[3,2,1,0])for(const c of[3,2,4,1,5,0,6])if(!P.board.some(x=>x.c===c&&x.r===r))return{c,r}}
 pack(P){const F=FEATS[this.S.feat];return{units:P.board.map(u=>({id:u.id,key:u.key,star:u.star,mut:u.mut,perm:u.perm,c:u.c,r:u.r,items:u.items.includes('mm')?(u.cat||['cc','pp']):u.items,hpx:1+(P.edge||0),adx:1+(P.edge||0)})),augs:P.augs,stage:this.S.stage,traitBonus:P.traitBonus,mgr:P.mgr,fight:F.fight}}
 packPve(){const e=this.pve(),k=this.S.stage;const over=Math.max(0,k-6);return{units:e.u.map(([key,c,r,s])=>({key,c,r,star:s||1,items:[],hpx:1+over*.6,adx:1+over*.4})),augs:[],stage:k,pve:true}}
 // 开战：返回玩家那场的模拟（由画面逐步推进），其余当场算完
 fight(){const S=this.S;S.phase='fight';for(const P of this.alive())this.autofill(P);const seed=this.R()*2**31|0;S.fightSeed=seed;const me=this.me;S.res=[];
  if(this.pve()){return me.alive?new Sim(this.pack(me),this.packPve(),seed):null}
  let mine=null;S.pairs.forEach((p,i)=>{const[a,b,g]=p,A=S.players[a],B=S.players[b];if(a===0||(b===0&&!g)){const o=S.players[a===0?b:a];mine=new Sim(this.pack(me),this.pack(o),seed,{quiet:me.ai})}else{const s=new Sim(this.pack(A),this.pack(B),seed+i,{quiet:true});const r=s.run();S.res.push([a,b,!!g,r.win,r.left]);this.keep(A,s,0);if(!g)this.keep(B,s,1)}});return mine}
 keep(P,sim,side){for(const s of sim.units)if(s.gain&&s.home===side&&s.ref.id){const u=P.board.find(u=>u.id===s.ref.id);if(u)u.perm.hp+=s.gain}}
 // 结算。sim 为玩家的那场
 settle(sim){const S=this.S,me=this.me;const out={dmg:0,win:null,falls:[]};
  if(this.pve()){const e=this.pve();for(const P of this.alive()){let win=1;if(P.i===0&&sim){win=sim.done===0;out.win=win;if(!win){const d=Math.round((STAGE_DMG[S.stage]||2)+2);this.hurt(P,d);out.dmg=d}this.keep(P,sim,0)}
    const n=e.drop;if(win||P.i>0){for(let i=0;i<n;i++)this.giveItem(P,this.rndComp());P.gold+=S.stage===1?1:3;out.drop=n;if(e.boss&&S.stage>2&&P.i===0)this.offerItems(P,3);else if(e.boss&&S.stage>2)this.giveItem(P,this.pick(FULLS))}this.grow(P)}}
  else{if(sim&&me.alive){const p=this.myPair();S.res.push([0,p.opp,p.ghost,sim.done,sim.done===.5?0:sim.left(sim.done).length]);this.keep(me,sim,0);if(!p.ghost)this.keep(S.players[p.opp],sim,1)}
   for(const[a,b,g,w,left]of S.res){const A=S.players[a],B=S.players[b];const d=(STAGE_DMG[Math.min(7,S.stage)]||20)+left;const lose=(P,q)=>{P.l++;P.streak=P.streak<0?P.streak-1:-1;let x=Math.round(d*(P.dmgMul||1)*(1-P.lossDr));this.hurt(P,x);if(P.lossGold)P.lossPend=P.lossGold;if(P.i===0){out.dmg=x;out.win=false}this.petGain(P,false);if(q&&q.i===0)out.dealt=x};const win=P=>{P.w++;P.streak=P.streak>0?P.streak+1:1;P.gold+=1;if(P.winHeal)P.hp=Math.min(100,P.hp+P.winHeal);if(P.i===0)out.win=true;this.petGain(P,true)};
    if(w===0){win(A);if(!g)lose(B,A)}else if(w===1){lose(A,B);if(!g)win(B)}else{lose(A);if(!g)lose(B)}this.grow(A);if(!g)this.grow(B)}}
  // 出局
  const dead=S.players.filter(P=>P.alive&&P.hp<=0).sort((a,b)=>a.hp-b.hp);const n=this.alive().length;dead.forEach((P,i)=>{P.alive=false;P.place=n-i;P.hp=0;out.falls.push(P.i);for(const u of[...P.board,...P.bench,...(P.over||[])])S.pool[u.key]+=3**(u.star-1);for(const k of P.shop)if(k)S.pool[k]++;P.shop=[];P.bench=[]});
  const L=this.alive();if(!me.alive){S.rank=me.place;S.over=1}else if(L.length===1){me.place=1;S.rank=1;S.over=1}
  S.hist.push([this.key(),out.win?1:0,me.hp]);S.phase='done';return out}
 petGain(P,win){const l=this.traits(P).PET?.lv||0;if(l)P.pet+=win?[0,2,3,5][l]:[0,3,5,8][l]}
 grow(P){const l=this.traits(P).MUTANT?.lv||0;if(!l)return;for(const u of P.board){if(UNITS[u.key].g==='MUTANT'||u.items.some(k=>ITEMS[k].emb==='MUTANT')){u.perm.hp+=[0,20,40,66][l];u.perm.ad+=[0,.015,.03,.05][l];u.perm.ap+=[0,1.5,3,5][l]}}}
 hurt(P,d){P.hp-=d}
 next(){const S=this.S;S.round++;const max=S.stage===1?3:7;if(S.round>max){S.stage++;S.round=1}this.begin()}
 // ── 对手决策（也用来自动测试）
 val(u,tr){const c=UNITS[u.key].c;return(1+c*.9)*[0,1,2.15,4.8][u.star]+u.items.length*1.1+(u.perm.hp>0?u.perm.hp/150:0)}
 scoreBoard(P,B){let s=0;const seen=new Set();for(const u of B){s+=this.val(u)*(seen.has(u.key)?.75:1);seen.add(u.key)}const t=this.traits(P,B);let f=0;for(const k in t){const x=t[k];if(x.lv)s+=[0,2.2,6.5,14][x.lv]*(GENRES[k]?1.1:1)*(.4+.6*P.iq)}for(const u of B)if(UNITS[u.key].st[3]<2)f++;if(f<B.length*.4)s-=3;return s}
 bestBoard(P){const all=[...P.board,...P.bench],n=Math.min(this.cap(P),all.length);let B=all.slice().sort((a,b)=>this.val(b)-this.val(a)).slice(0,n),s=this.scoreBoard(P,B);for(let it=0;it<6;it++){let imp=false;for(let i=0;i<B.length;i++)for(const u of all){if(B.includes(u))continue;const C=B.slice();C[i]=u;const q=this.scoreBoard(P,C);if(q>s+.01){B=C;s=q;imp=true}}if(!imp)break}return B}
 aiWant(P,k){const own=[...P.board,...P.bench];const n=own.filter(u=>u.key===k).reduce((a,u)=>a+3**(u.star-1),0);if(n>=9)return 0;let s=n?3+Math.min(4,n)*.8:0;const d=UNITS[k],t=this.traits(P,P.board);const c=x=>t[x]?.n||0;s+=(c(d.g)*1.1+c(d.r)*.8)*(.3+.7*P.iq);s+=d.c*.55;if(own.length<this.cap(P)+1)s+=2.5;if(d.c<this.S.stage-2&&!n)s-=2.5;return s}
 aiTurn(P){const S=this.S,st=S.stage+S.round/8;
  while(P.offers.length){const o=P.offers[0];let b=0,bs=-1;o.L.forEach((k,i)=>{let s=this.R()*1.5;if(o.t==='aug'){const a=AUGS[k];if(a.g)s+=(this.traits(P)[a.g]?.n||0)*.7;if(a.fight||a.cast)s+=S.stage>2?1.2:.3}else if(o.t==='units')s+=this.aiWant(P,k);else if(o.t==='snack')s+=this.aiWant(P,k.u);if(s>bs){bs=s;b=i}});this.choose(P,b)}
  if(this.petTier(P)>=(P.hp<35?0:3))this.petOpen(P);
  const slow=(1-P.iq)*.7;const want=[[2.1,4],[2.55,5],[3.2,6],[3.8,7],[4.45,8],[5.4,9],[6.4,10]];let tl=3;for(const[a,l]of want)if(st>=a+slow)tl=l;if(S.stage===1)tl=2;
  const floor=()=>{if(P.iq<.5)return 0;if(P.hp<30)return 0;if(S.stage<2)return 0;if(st>4.5)return P.hp<55?10:20;if(st>=4.1)return 20;return Math.min(50,Math.floor(P.gold/10)*10,S.stage*10+10)};
  let fl=floor();while(P.lvl<tl&&P.gold>=P.xpCost+(st>3?Math.min(fl,20):0)&&P.lvl<MAXLV)if(!this.buyXp(P))break;
  let guard=40;for(;;){let any=true;while(any){any=false;const o=P.shop.map((k,i)=>[k?this.aiWant(P,k):-1,i]).sort((a,b)=>b[0]-a[0]);for(const[s,i]of o){if(s<(P.gold>30?3.2:3.8))break;if(this.benchFree(P)<0)this.aiTrim(P);if(this.canBuy(P,i)&&(P.gold-UNITS[P.shop[i]].c>=Math.min(fl,s>6?0:fl)||s>5.4)){this.buy(P,i);any=true;break}}}
   const rich=P.gold-2>=fl+(st>4?0:6)&&S.stage>1&&P.gold>=8;if(guard-->0&&rich&&(P.lvl>=tl)&&(P.iq>.5||this.R()<.3)&&(st>3.9||P.gold>52||P.hp<45)){this.reroll(P)}else break}
  if(P.gold>54&&P.lvl<MAXLV)while(P.gold>=50+P.xpCost&&this.buyXp(P));
  this.aiField(P)}
 aiTrim(P){const L=P.bench.filter(u=>u.star===1||u.star===2).sort((a,b)=>(this.aiWant(P,a.key)+a.star*2)-(this.aiWant(P,b.key)+b.star*2));if(L[0])this.sell(P,L[0].id)}
 aiField(P){const B=this.bestBoard(P);for(const u of P.board.slice())if(!B.includes(u)){this.remove(P,u);const f=this.benchFree(P);if(f<0){P.gold+=this.sellPrice(P,u);this.S.pool[u.key]+=3**(u.star-1);P.items.push(...u.items)}else this.at(P,u,{z:'bench',i:f})}
  for(const u of B)if(!P.board.includes(u)){this.remove(P,u);P.board.push(u);delete u.i}
  // 站位
  const used=new Set(),side=this.R()<.5?1:-1,set=(u,rs,cs)=>{for(const r of rs)for(const c of cs)if(!used.has(c+','+r)){used.add(c+','+r);u.c=c;u.r=r;return}};
  const mid=[3,2,4,1,5,0,6],cor=side>0?[6,5,4,3,2,1,0]:[0,1,2,3,4,5,6];
  for(const u of P.board.slice().sort((a,b)=>this.val(b)-this.val(a))){const d=UNITS[u.key];if(d.r==='GUARD'||d.r==='BRUTE')set(u,[0,1,2],mid);else if(d.st[3]<2)set(u,d.r==='JUMP'?[1,2,0]:[1,0,2],mid);else set(u,[3,2],P.iq>.7?cor:mid)}
  // 装备
  let g=30;while(g--&&P.items.length){const own=P.board.slice().sort((a,b)=>this.val(b)-this.val(a));let done=false;const cs=P.items.map((k,i)=>[k,i]).filter(x=>isComp(x[0]));
   const fi=P.items.findIndex(k=>!isComp(k));if(fi>=0){const k=P.items[fi];for(const u of own.filter(u=>u.items.length<3&&(ITEMS[k].emb||k==='xx'||itemFits(k,u.key)||P.iq<.5)))if(this.equip(P,fi,u.id).ok){done=true;break}if(!done)for(const u of own)if(this.equip(P,fi,u.id).ok){done=true;break}if(done)continue}
   for(const u of own){if(u.items.length>=3)continue;let best=null;for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++){const m=combine(cs[a][0],cs[b][0]);if(!m)continue;const s=(itemFits(m,u.key)?2:ITEMS[m].emb&&ITEMS[m].emb!==UNITS[u.key].g?1:0)+(P.iq<.5?this.R()*2:0);if(s>=1&&(!best||s>best.s))best={s,a:cs[a][1],b:cs[b][1],m}}
    if(best){const[i,j]=[best.a,best.b].sort((x,y)=>y-x);P.items.splice(i,1);P.items.splice(j,1);u.items.push(best.m);done=true;break}}
   if(!done)break}
  for(const u of this.pendingMut(P))u.mut=this.R()<.5?0:1}
}
