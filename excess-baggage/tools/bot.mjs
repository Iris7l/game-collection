import{ITEMS,HEROES,BADGES,PIECES,W,H,RMAP,BASE,CRAFT,hpAt}from'../src/data.js';
import*as S from'../src/sim.js';
// 会买、会合、会摆的机器人；skill 越高摆得越仔细
export function score(run,foes,rn){ // 对几位参照对手的平均血量差
 let s=0;for(const f of foes){const a=S.mkSide(run),b=S.mkSide(f,{hp:hpAt(run.stage)});const B=new S.Battle(a,b,7);B.run();s+=(a.hp/a.max)-(b.hp/b.max)-B.t*.002*(B.over?-1:1)}return s/foes.length}
export const dummy=(stage)=>{ // 标准沙包：同站次的平均伤害
 const n=1+stage*1.15;const items=[];const l=['hammer','boot','scarf','torch','glove','cactus','banana','wrench','sling','book','boot','hammer'];const box=[...Array(63).keys()];const r={hero:null,stage,box,items};for(let i=0;i<Math.min(12,n);i++)S.autoPlace(r,{id:l[i],lv:stage>8?3:stage>4?2:1,g:0,r:0});return r};
export function shuffle(run,rn){const it=[...run.items,...run.shelf];for(let i=it.length;i--;){const j=rn()*(i+1)|0;[it[i],it[j]]=[it[j],it[i]]}it.sort((a,b)=>ITEMS[b.id].cells.length*b.lv-ITEMS[a.id].cells.length*a.lv+rn()*3-1.5);
 const t={...run,items:[],shelf:[]};for(const o of it){const spots=[];const oc=S.occ(t.items);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let r=0;r<4;r++){const c={...o,x,y,r};const cs=S.cellsOf(c);if(cs.every(k=>k>=0&&t.box.includes(k)&&!oc.has(k)))spots.push(c)}if(spots.length)t.items.push(spots[rn()*spots.length|0]);else t.shelf.push({...o})}return t}
export function tidy(run,n,rn,ref){let best=run,bs=score(run,ref)-run.shelf.length*.02;for(let i=0;i<n;i++){const t=shuffle(run,rn);const s=score(t,ref)-t.shelf.length*.02;if(s>bs){bs=s;best=t}}run.items=best.items;run.shelf=best.shelf;return bs}
function merges(run,use){for(;;){const all=[...run.items,...run.shelf];let done=0;for(let i=0;i<all.length&&!done;i++)for(let j=i+1;j<all.length;j++){const c=S.combine(all[i],all[j]);if(c){for(const o of[all[i],all[j]]){let k=run.items.indexOf(o);if(k>=0)run.items.splice(k,1);else run.shelf.splice(run.shelf.indexOf(o),1)}run.shelf.push({...c,r:0});if(HEROES[run.hero].craft)run.gold++;use&&(use[c.id]=(use[c.id]||0)+1);done=1;break}}if(!done)return}}
export function shopTurn(run,rn,skill,use){const like=HEROES[run.hero].like;let guard=0;
 const val=s=>{const d=ITEMS[s.id],own=[...run.items,...run.shelf];let v=d.price+rn()*3;if(own.some(o=>o.id==s.id&&o.lv==1))v+=7;if(own.some(o=>RMAP[o.id+'+'+s.id]))v+=8;if(d.tags.includes(like))v+=3;if(d.rar==4)v+=4;return v/S.priceOf(run,s)};
 while(guard++<14){const area=[...run.items,...run.shelf].reduce((a,i)=>a+ITEMS[i.id].cells.length,0);
  if(run.piece&&area>run.box.length-5&&run.gold>=run.piece.price&&run.box.length<56){let best=null;for(let k=0;k<200&&!best;k++){const c=S.pieceFits(run,run.piece.id,rn()*W|0,rn()*H|0,rn()*4|0);if(c)best=c}if(best){run.gold-=run.piece.price;run.box.push(...best);run.piece=null;continue}}
  let b=-1,bv=1.05;run.shop.forEach((s,i)=>{if(!s||S.priceOf(run,s)>run.gold)return;const v=val(s);if(v>bv){bv=v;b=i}});
  if(b>=0){const s=run.shop[b];run.gold-=S.priceOf(run,s);run.shop[b]=null;run.shelf.push({id:s.id,lv:1,g:0,r:0});merges(run,use);continue}
  const c=S.rollCost(run);if(run.gold>=c+4){run.gold-=c;run.rolls++;S.roll(run);continue}break}
 const ref=run.ref||[dummy(run.stage)];tidy(run,skill,rn,ref);
 // 放不下的最便宜的卖掉
 while(run.shelf.length>4){run.shelf.sort((a,b)=>S.sellOf(a)-S.sellOf(b));run.gold+=S.sellOf(run.shelf.shift())}}
export function badge(run,rn){const l=Object.keys(BADGES).filter(b=>!run.badges.includes(b));const c=[0,0,0].map(()=>l[rn()*l.length|0]);let b=c[0],bs=-9;const ref=[dummy(run.stage)];for(const k of c){const s=score({...run,badges:[...run.badges,k]},ref);if(s>bs){bs=s;b=k}}run.badges.push(b)}
