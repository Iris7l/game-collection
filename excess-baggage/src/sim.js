// 战斗与背包规则：纯逻辑，网页和机器人共用
import{ITEMS,HEROES,BADGES,W,H,RMAP,PIECES,BASE,CRAFT,ODDS,GOLD,at,hpAt,RECIPES}from'./data.js';
export const rng=s=>{s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.get=()=>s;return f};
const cache={};
export function geo(def,r){const k=(def.id)+r+(def.stars?'i':'p');if(cache[k])return cache[k];
 const R=([x,y])=>{for(let i=0;i<(r&3);i++)[x,y]=[-y,x];return[x,y]};let c=def.cells.map(R),s=(def.stars||[]).map(R);
 const mx=Math.min(...c.map(a=>a[0])),my=Math.min(...c.map(a=>a[1]));const f=a=>a.map(([x,y])=>[x-mx,y-my]);c=f(c);s=f(s);
 return cache[k]={cells:c,stars:s,w:Math.max(...c.map(a=>a[0]))+1,h:Math.max(...c.map(a=>a[1]))+1}}
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
export const idx=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
export const cellsOf=it=>geo(ITEMS[it.id],it.r).cells.map(([a,b])=>idx(it.x+a,it.y+b));
export const starsOf=it=>geo(ITEMS[it.id],it.r).stars.map(([a,b])=>idx(it.x+a,it.y+b));
export function occ(items,skip){const m=new Map;for(const it of items)if(it!=skip)for(const c of cellsOf(it))m.set(c,it);return m}
export function fits(run,it,skip){const o=occ(run.items,skip||it);return cellsOf(it).every(c=>c>=0&&run.box.includes(c)&&!o.has(c))}
export function pieceFits(run,p,x,y,r){const cs=geo(PIECES[p],r).cells.map(([a,b])=>idx(x+a,y+b));if(!cs.every(c=>c>=0&&!run.box.includes(c)))return null;
 return cs.some(c=>{const cx=c%W,cy=c/W|0;return N4.some(([a,b])=>run.box.includes(idx(cx+a,cy+b)))})?cs:null}
export const combine=(a,b)=>{if(a.id==b.id&&a.lv==b.lv&&a.lv<3)return{id:a.id,lv:a.lv+1,g:Math.max(a.g||0,b.g||0)};const c=RMAP[a.id+'+'+b.id];return c?{id:c,lv:Math.min(a.lv,b.lv),g:Math.max(a.g||0,b.g||0)}:null};
export const kgOf=run=>run.items.reduce((s,i)=>s+ITEMS[i.id].kg,0);
export const capOf=run=>run.box.length+3+(run.badges||[]).reduce((s,b)=>s+(BADGES[b].cap||0),0);
export const sellOf=it=>{const d=ITEMS[it.id];let p=d.price*[1,2,4][it.lv-1];return Math.max(1,(p>>1)+(it.id=='gold'?[2,4,7][it.lv-1]*(it.g||0):0))};

// ── 建立一方
class It{constructor(o,S){const d=this.def=ITEMS[o.id];this.o=o;this.id=o.id;this.lv=o.lv;this.S=S;this.cd=d.cd;this.t=0;this.g=o.g||0;this.uses=d.once?1:0;
 for(const k in d.v)this[k]=d.v[k][o.lv-1];
 this.cells=cellsOf(o);this.starC=starsOf(o);this.spd=1;this.mul=1;this.plus=0;this.crit=0;this.sure=0;this.n=0;this.last=-9;this.extra=new Set;this.dealt=0;this.tot={d:0,h:0,s:0,n:0}}
 has(t){return this.def.tags.includes(t)||this.extra.has(t)}}
export function mkSide(run,opt={}){const S={hero:run.hero,name:run.name,stage:run.stage||1,gold:run.gold||0,badges:run.badges||[],strong:HEROES[run.hero]?.strong||run.strong,shield:0,regen:0,burn:0,mold:0,slow:0,haste:0,luck:0,thorn:0,armor:0,critMul:2,voltN:0,halfed:0,aid:0};
 S.max=S.hp=Math.round((opt.hp||hpAt(S.stage))*(run.hpMul||1))+(run.hpAdd||0);
 S.items=run.items.map(o=>new It(o,S));S.box=run.box;const m=new Map;for(const i of S.items)for(const c of i.cells)m.set(c,i);
 S.free=run.box.length-m.size;S.kg=kgOf(run);S.cap=capOf(run);S.over=Math.max(0,S.kg-S.cap);
 for(const i of S.items){const a=new Set,rows=new Set(i.cells.map(c=>c/W|0));let e=new Set;for(const c of i.cells){const x=c%W,y=c/W|0;for(const[dx,dy]of N4){const n=idx(x+dx,y+dy),j=m.get(n);if(j&&j!=i)a.add(j);else if(!j&&run.box.includes(n))e.add(n)}}
  i.adj=[...a];i.empty=e.size;i.star=[...new Set(i.starC.map(c=>m.get(c)).filter(j=>j&&j!=i))];i.row=S.items.filter(j=>j!=i&&j.cells.some(c=>rows.has(c/W|0)))}
 S.items.forEach(i=>i.def.pre?.(i));S.kinds=new Set(S.items.flatMap(i=>[...i.def.tags,...i.extra])).size;
 S.items.forEach(i=>i.def.aura?.(i));HEROES[run.hero]?.mod?.(S);S.badges.forEach(b=>BADGES[b].mod?.(S));
 if(run.dmgMul)S.items.forEach(i=>i.mul*=run.dmgMul);S.weight=S.strong?1:Math.max(.4,1-.04*S.over);return S}
export const FATIGUE=22;
export class Battle{
 constructor(a,b,seed=1){this.A=a;this.B=b;a.foe=b;b.foe=a;for(const S of[a,b])for(const i of S.items)i.E=S.foe;this.rnd=rng(seed);this.t=0;this.ev=[];this.depth=0;this.chain=0;this.over=null;this.sec=0;this.fat=0;
  for(const S of[a,b]){for(const i of S.items)i.def.start?.(i,this);HEROES[S.hero]?.st?.(S,this);S.badges.forEach(k=>BADGES[k].st?.(S,this))}}
 e(o){if(this.mute)return;o.at=this.t;this.ev.push(o)}
 speed(I){const S=I.S;return Math.min(4,Math.max(.25,I.spd*(1+.03*(Math.min(15,S.haste)-Math.min(15,S.slow)))*S.weight))}
 step(dt=1/60){if(this.over!==null)return;this.t+=dt;
  for(const S of[this.A,this.B])for(const I of S.items){if(!I.cd||!I.def.act)continue;if(I.def.once&&I.uses<=0)continue;I.t+=dt*this.speed(I)}
  // 先后手交替，避免一方永远先出手
  const o=(this.t*60|0)&1?[this.A,this.B]:[this.B,this.A];
  for(const S of o)for(const I of S.items)if(I.cd&&I.def.act&&I.t>=I.cd&&!(I.def.once&&I.uses<=0)){I.t-=I.cd;if(I.t>I.cd)I.t=I.cd*.99;this.fire(I,null);if(this.dead())return}
  while(this.t>=this.sec+1){this.sec++;this.tick(this.sec);if(this.dead())return}}
 tick(s){for(const S of[this.A,this.B]){if(S.burn){this.raw(S,S.burn,'burn');S.burn--}
   if(s%2==0){if(S.mold)this.raw(S,S.mold+(S.foe.badges.includes('compost')?2:0),'mold',1);if(S.regen)this.healS(S,S.regen,null,'regen');if(S.slow)S.slow--}}
  for(const S of[this.A,this.B])HEROES[S.hero]?.tick?.(S,this,s);
  if(s>=FATIGUE){const n=s-FATIGUE+1;if(s==FATIGUE)this.e({k:'fat'});for(const S of[this.A,this.B])this.raw(S,Math.ceil(Math.max(n*(1+this.A.stage*.12),S.max*n*.0016)),'fat',1)}}
 dead(){if(this.over!==null)return true;const a=this.A.hp<=0,b=this.B.hp<=0;if(a||b){this.over=a&&b?(this.A.hp>=this.B.hp?0:1):a?1:0;this.e({k:'end',win:this.over});return true}return this.t>90?(this.over=this.A.hp/this.A.max>=this.B.hp/this.B.max?0:1,this.e({k:'end',win:this.over}),true):false}
 fire(I,by){if(I.def.once){if(I.uses<=0)return;I.uses--}
  this.depth++;I.last=this.t;I.tot.n++;I.dealt=0;const ch=by?(by.ch||1)+1:1;I.ch=ch;this.e({k:'act',I,by,ch});I.def.act(I,this);
  if(this.depth<9){for(const J of I.S.items)J!=I&&J.def.ally?.(J,I,this);I.S.badges.forEach(b=>BADGES[b].ally?.(I.S,I,this))}
  this.depth--}
 trig(J,by){if(!J.def.act||this.depth>7||J.last==this.t)return;if(J.def.once&&J.uses<=0)return;this.fire(J,by)}
 adv(J,s,by){if(!J.cd||!J.def.act)return;J.t+=s;this.e({k:'adv',I:J,by,s})}
 back(I,s){for(const j of I.E.items)if(j.cd)j.t=Math.max(0,j.t-s);this.e({k:'back',S:I.E,I})}
 // 返回是否暴击
 hit(I,n,o={}){const S=I.S,E=S.foe;let v=(n+I.plus)*I.mul;if(o.melee&&S.strong)v*=1+.02*S.over;const cr=I.sure||this.rnd()<I.crit+.05*S.luck;if(cr){v*=S.critMul;I.sure=0}
  v=Math.max(1,Math.round(v)-E.armor);let b=0;if(!o.pierce){b=Math.min(E.shield,v);E.shield-=b}const h=Math.min(Math.max(0,E.hp),v-b);E.hp-=v-b;I.dealt+=h;I.tot.d+=v;this.e({k:'hit',I,S:E,v,b,cr,mel:o.melee});
  if(o.melee&&E.thorn)this.raw(S,Math.min(E.thorn,Math.ceil(v/2)),'thorn');if(cr&&this.depth<9)for(const J of S.items)J.def.crit?.(J,I,this);this.chk(E);return cr}
 hitS(S,n){const E=S.foe,b=Math.min(E.shield,n);E.shield-=b;E.hp-=n-b;this.e({k:'hit',S:E,v:n,b});this.chk(E)}
 raw(S,n,why,pierce){const b=pierce?0:Math.min(S.shield,n);S.shield-=b;S.hp-=n-b;(S.st||={})[why]=(S.st[why]||0)+n;this.e({k:'dot',S,v:n,b,why});this.chk(S)}
 chk(S){if(S.hp<=0)return;if(!S.halfed&&S.hp<S.max/2){S.halfed=1;for(const i of S.items)if(i.def.half){this.e({k:'act',I:i,ch:1});i.def.half(i,this)}}
  if(!S.aid&&S.badges.includes('first')&&S.hp<S.max*.3){S.aid=1;this.healS(S,Math.round(S.max*.18),null,'aid')}}
 heal(I,n){const v=Math.round((n+I.plus)*1);I.tot.h+=this.healS(I.S,v,I)}
 healS(S,n,I,why){if(S.hp<=0)return 0;const v=Math.min(n,S.max-S.hp);if(v>0){S.hp+=v;this.e({k:'heal',S,v,I,why})}return Math.max(0,v)}
 shield(I,n){if(n<=0)return;if(I.S.badges.includes('sewing'))n+=Math.max(2,Math.round(n*.3));I.tot.s+=n;I.S.shield+=n;this.e({k:'shield',S:I.S,v:n,I})}
 shieldS(S,n){if(n<=0)return;S.shield+=n;this.e({k:'shield',S,v:n})}
 maxhp(I,n){this.maxhpS(I.S,n)} maxhpS(S,n){S.max+=n;S.hp+=n}
 give(I,S,k,n){if(n<=0)return;if(k=='burn'&&I&&I.S.badges.includes('spice'))n++;S[k]+=n;this.e({k:'st',S,s:k,v:n,I})}
 cut(S,k,n){S[k]=Math.max(0,S[k]-n)}
 // 直接结算与正常观看使用同一步长，保证同一场对战结果一致
 run(){while(this.over===null)this.step();return this.over}
 // 供测试使用：跳过没有事件的时间
 fast(){this.mute=1;const D=1/60;while(this.over===null){let k=Math.ceil((this.sec+1-this.t)*60)-1;for(const S of[this.A,this.B])for(const I of S.items){if(!I.cd||!I.def.act||(I.def.once&&I.uses<=0))continue;const q=Math.ceil((I.cd-I.t)/(D*this.speed(I)))-1;if(q<k)k=q}
   if(k>1){k--;for(const S of[this.A,this.B])for(const I of S.items)if(I.cd&&I.def.act&&!(I.def.once&&I.uses<=0))I.t+=k*D*this.speed(I);this.t+=k*D}this.step()}return this.over}
}
// ── 一局行程
export const newRun=(hero,seed,diff=0)=>{const h=HEROES[hero],r={v:1,hero,seed,diff,stage:1,gold:0,lives:5-(diff>=4?1:0),wins:0,box:[...h.box],items:[],shelf:[],badges:[],shop:[],rolls:0,rs:seed,found:[],log:[]};
 for(const id of h.start)autoPlace(r,{id,lv:1,g:0,r:0})||r.shelf.push({id,lv:1,g:0,r:0});return r};
export const R=run=>{const f=rng(run.rs);const o=f();run.rs=run.rs*1664525+1013904223>>>0;return o};
export function autoPlace(run,it){for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let r=0;r<4;r++){const t={...it,x,y,r};if(fits(run,t)){run.items.push(t);return t}}return null}
export const priceOf=(run,s)=>Math.max(1,s.price>>1,(s.sale?Math.ceil(s.price/2):s.price)-(run.badges.includes('coupon')?1:0));
export function roll(run){const n=5+(run.badges.includes('vip')?1:0),keep=run.shop.filter(s=>s&&s.lock);const out=[...keep];
 while(out.length<n){const od=at(ODDS,run.stage);let k=R(run)*100,rar=0;while(rar<4&&(k-=od[rar])>=0)rar++;
  const pool=rar==4?CRAFT:BASE.filter(i=>ITEMS[i].rar==rar);
  // 三成概率优先给出能与现有物品合成或升星的货，减少空转
  let id;if(R(run)<.22){const own=[...run.items,...run.shelf],w=pool.filter(p=>own.some(o=>(o.id==p&&o.lv==1)||RMAP[o.id+'+'+p]));if(w.length)id=w[R(run)*w.length|0]}
  id||=pool[R(run)*pool.length|0];out.push({id,price:ITEMS[id].price,sale:R(run)<.1})}
 run.shop=out;const ks=Object.keys(PIECES),w=run.stage<3?[2,4,3,3,1]:[1,3,3,3,3];let q=R(run)*w.reduce((a,b)=>a+b),i=0;while((q-=w[i])>0)i++;run.piece={id:ks[i],price:PIECES[ks[i]].price}}
export const rollCost=run=>HEROES[run.hero].free&&run.rolls==0?0:run.rolls<4+(HEROES[run.hero].free?1:0)?1:2;
export function arrive(run){let inc=at(GOLD,run.stage);const own=run.items;for(const i of own){const d=ITEMS[i.id];if(d.coin)inc+=d.v.a[i.lv-1]}
 if(run.badges.includes('bank'))inc+=Math.min(5,run.gold/5|0);run.gold+=inc;run.rolls=0;roll(run);return inc}
export function grow(run){const S=mkSide(run);const h=HEROES[run.hero]?.grow?1:0;S.items.forEach(I=>{const g=I.def.grow;if(!g)return;const pl=I.has('plant');const n=1+(pl?h+I.adj.filter(j=>j.id=='sunflower'||j.id=='sunlamp').length:0);I.o.g=Math.min(g,(I.o.g||0)+n)})}
