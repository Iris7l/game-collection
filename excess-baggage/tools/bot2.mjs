// 三档测试员：novice 新手 / regular 普通 / expert 高手。逐步改进摆法，而不是推倒重来
import{ITEMS,HEROES,BADGES,PIECES,W,H,RMAP}from'../src/data.js';import*as S from'../src/sim.js';import*as F from'../src/run.js';import{dummy}from'./bot.mjs';
export const SK={novice:{n:10,noise:9,like:0,mix:.45},regular:{n:60,noise:3,like:3,mix:1},expert:{n:130,noise:1,like:4,mix:1}};
export const hpOf=r=>F.hpOf?F.hpOf(r):0;
export function refs(run){const G=globalThis.REFG;if(G){const L=G[Math.min(run.stage,G.length)-1],o=[];for(const q of[.45,.7]){const g=L[Math.min(L.length-1,q*L.length|0)];o.push(F.ghost(g,run.stage))}return o}return[dummy(run.stage)]}
let cnt=0;export const fights=()=>cnt;
export function score(run,ref){const hp=F.hpOf(run);let s=0;for(const f of ref){const a=S.mkSide(run,{hp}),b=S.mkSide(f,{hp});const B=new S.Battle(a,b,11);B.fast();cnt++;s+=Math.max(-1,a.hp/a.max)-Math.max(-1,b.hp/b.max)}return s/ref.length}
const spots=(run,o,oc,free)=>{const l=[];for(let r=0;r<4;r++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c={...o,x,y,r},cs=S.cellsOf(c);if(cs.every(k=>k>=0&&run.box.includes(k)&&(free?!oc.has(k):1)))l.push(c)}return l};
export function tidy(run,n,rn,ref){ // 先塞满空位，再局部搜索
 const val=o=>ITEMS[o.id].price*[1,2,4][o.lv-1];
 const fill=t=>{t.shelf.sort((a,b)=>val(b)-val(a));for(const o of[...t.shelf]){const l=spots(t,o,S.occ(t.items),1);if(l.length){t.items.push(l[rn()*l.length|0]);t.shelf.splice(t.shelf.indexOf(o),1)}}return t};
 let cur=fill({...run,items:[...run.items],shelf:[...run.shelf]}),cs=score(cur,ref);
 for(let i=0;i<n;i++){const t={...cur,items:cur.items.map(x=>x),shelf:[...cur.shelf]};const pool=[...t.items,...t.shelf];if(!pool.length)break;const o=pool[rn()*pool.length|0];let k=t.items.indexOf(o);if(k>=0)t.items.splice(k,1);else t.shelf.splice(t.shelf.indexOf(o),1);
  const l=spots(t,o,null,0);if(!l.length)continue;const c=l[rn()*l.length|0],cc=S.cellsOf(c),oc=S.occ(t.items);for(const q of new Set(cc.map(z=>oc.get(z)).filter(Boolean))){t.items.splice(t.items.indexOf(q),1);t.shelf.push({...q})}t.items.push(c);fill(t);const s=score(t,ref);if(s>=cs-1e-9){cs=s;cur=t}}
 run.items=cur.items;run.shelf=cur.shelf.map(o=>({...o,r:0}));return cs}
function merges(run,log){for(;;){const all=[...run.items,...run.shelf];let done=0;for(let i=0;i<all.length&&!done;i++)for(let j=i+1;j<all.length;j++){const A=all[i],B=all[j],c=S.combine(A,B);if(!c)continue;if(c.id!=A.id&&A.lv!=B.lv)continue;for(const o of[A,B]){let k=run.items.indexOf(o);if(k>=0)run.items.splice(k,1);else run.shelf.splice(run.shelf.indexOf(o),1)}run.shelf.push({...c,r:0});if(HEROES[run.hero].craft)run.gold++;if(log){(log.made[c.id]=(log.made[c.id]||0)+1);if(c.id!=A.id)log.firstCraft||=run.stage}done=1;break}if(!done)return}}
export function shop(run,rn,sk,log){const like=HEROES[run.hero].like;let g=0;const own=()=>[...run.items,...run.shelf];
 const val=s=>{const d=ITEMS[s.id],o=own();let v=d.price*1.25+rn()*sk.noise;if(o.some(q=>q.id==s.id&&q.lv<3))v+=(o.some(q=>q.id==s.id&&q.lv==1)?7:3)*sk.mix;if(o.some(q=>RMAP[q.id+'+'+s.id]))v+=8*sk.mix;if(d.tags.includes(like))v+=sk.like;if(d.rar==4)v+=4;return v/S.priceOf(run,s)};
 while(g++<40){const area=own().reduce((a,i)=>a+ITEMS[i.id].cells.length,0);
  if(run.piece&&area>run.box.length-4&&run.gold>=run.piece.price&&run.box.length<63){let b=null;for(let k=0;k<300&&!b;k++){const c=S.pieceFits(run,run.piece.id,rn()*W|0,rn()*H|0,rn()*4|0);if(c)b=c}if(b){run.gold-=run.piece.price;log&&(log.box+=run.piece.price);run.box.push(...b);run.piece=null;continue}}
  const full=area>run.box.length+6;let b=-1,bv=(full?1.9:1.15)+(sk.n>100?.3:0);run.shop.forEach((s,i)=>{if(!s||S.priceOf(run,s)>run.gold)return;const v=val(s);if(v>bv){bv=v;b=i}});
  if(b>=0){const s=run.shop[b],p=S.priceOf(run,s);run.gold-=p;log&&(log.item+=p);run.shop[b]=null;run.shelf.push({id:s.id,lv:1,g:0,r:0});merges(run,log);while(run.shelf.length>8){run.shelf.sort((a,b)=>S.sellOf(a)-S.sellOf(b));run.gold+=S.sellOf(run.shelf.shift())}continue}
  const c=S.rollCost(run);if(run.gold>=c+3){run.gold-=c;log&&(log.roll+=c);run.rolls++;S.roll(run);continue}break}
 tidy(run,Math.round(sk.n*(.6+run.items.length/14)),rn,refs(run));
 while(run.shelf.length>(run.stage<10?4:3)){run.shelf.sort((a,b)=>S.sellOf(a)-S.sellOf(b));run.gold+=S.sellOf(run.shelf.shift())}}
export function perks(run,rn,sk){for(const[k,l]of run.pend||[]){if(!l.length){run.gold+=10;continue}if(k=='event'){const E=F.EVENTS;const pr=['antique','night','lost','dine','fix','green','purse','store','bench','bet'];const q=sk.n<20?l[rn()*l.length|0]:[...l].sort((a,b)=>pr.indexOf(a)-pr.indexOf(b))[run.lives<=2&&l.includes('bench')?l.indexOf('bench')*0:0];F.EVENTS[q].do(run)}else{let b=l[rn()*l.length|0];if(sk.n>=20){const ref=refs(run);let bs=-9;for(const q of l){const s=score({...run,badges:[...run.badges,q]},ref)+(({bank:.12,vip:.12,coupon:.15})[q]||0);if(s>bs){bs=s;b=q}}}run.badges.push(b)}}run.pend=[]}
