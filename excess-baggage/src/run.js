// 旅程流程：站点、途中事件、对手、存档、成就
import{ITEMS,HEROES,BADGES,PIECES,BASE,CRAFT,PLAYABLE,FOES,STATIONS,TAG}from'./data.js';import*as S from'./sim.js';import{HP}from'./data.js';
export const DIFF=[{name:'硬座',t:'对手的行李整理得较为随意，适合初次乘车。',hp:1},{name:'软座',t:'对手开始讲究搭配。',hp:1},{name:'硬卧',t:'对手经验丰富，行李中常有合成品。',hp:1},{name:'软卧',t:'对手实力强劲，生命提高 5%，车票减少 1 张。',hp:1.05},{name:'包厢',t:'对手均为行家，生命提高 10%，车票减少 1 张。',hp:1.1}];
// 目标胜率（普通水平旅客，百分比）：每四站为一段，段末首领略难，过首领后稍有喘息
export const GOAL=[[95,93,91,84,91,89,87,79,87,85,83,75],[88,86,84,75,84,82,80,70,80,78,76,66],[76,72,69,59,69,67,64,53,64,62,60,49],[66,63,60,51,61,59,57,47,57,55,53,43],[53,50,47,38,48,46,44,34,44,42,40,31]];
// 远方每站约降低 3 个百分点，首领站再低 9；降到对手库下限后由 power 继续加强
export const goalOf=(d,s,far)=>s<=12?GOAL[d][s-1]:Math.max(5,GOAL[d][10]+2-3*far-(s%4?0:9));
export const isBoss=s=>s%4==0;const BO=['badger','owl','walrus'];
export const stName=s=>s<=12?STATIONS[s-1]:'远方·'+(s-12);
// 远方：第 12 站之后的里程。旧存档从当前位置起逐步变难，不会突然跳升
export const farOf=r=>Math.max(0,r.stage-12-(r.off||0));
export const hpOf=r=>{const k=farOf(r);return r.stage<=12?HP[r.stage-1]:Math.round(HP[11]*Math.pow(1.11,Math.min(k,8))+110*Math.max(0,k-8))};
export const power=r=>{const t=Math.max(0,farOf(r)-12);return{hp:1+.06*t,dmg:1+.1*t+.012*t*t}};
let GH=null;export const setGhosts=g=>{GH=g};export const loadGhosts=async()=>{GH=await fetch('a/ghosts.json').then(r=>r.json())};
export const ghost=(g,stage)=>({hero:g.h,stage,gold:g.g||0,box:g.b,badges:g.m,items:g.i.map(a=>({id:a[0],lv:a[1],x:a[2],y:a[3],r:a[4],g:a[5]||0}))});
// 对手按实测胜率 w 挑选：取最接近目标的 7 份行李之一
export function foeOf(run){const s=Math.min(run.stage,GH.length),L=GH[s-1],d=DIFF[run.diff],boss=isBoss(run.stage),f=S.rng(run.seed*31+run.stage*977+(run.tries||0)*101),t=goalOf(run.diff,run.stage,farOf(run)),q=run.diff<3?0:run.diff-2;let l=L.filter(g=>boss||g.h!=run.hero);l=l.map(g=>[Math.abs(g.w[q]-t),g]).sort((a,b)=>a[0]-b[0]).slice(0,7);const g=l[f()*l.length|0][1],pw=power(run);
 const hero=boss?BO[(run.stage/4-1)%3]:g.h;return{hero,stage:run.stage,gold:g.g||0,box:g.b,badges:g.m,items:g.i.map(a=>({id:a[0],lv:a[1],x:a[2],y:a[3],r:a[4],g:a[5]||0})),hpMul:d.hp*(boss?1.12:1)*pw.hp,dmgMul:pw.dmg,boss}}
export const EVENTS={
 dine:{ic:'food',name:'餐车',t:'厨师送上一件精良以上的食物。',ok:()=>1,do:r=>give(r,k=>ITEMS[k].tags.includes('food')&&ITEMS[k].rar>=1)},
 lost:{ic:'lost',name:'失物招领处',t:'认领一件稀有物品。',ok:()=>1,do:r=>give(r,k=>ITEMS[k].rar==2)},
 fix:{ic:'wrench',name:'随车修理师',t:'随机一件一星物品升为二星。',ok:r=>all(r).some(i=>i.lv==1),do:r=>{const l=all(r).filter(i=>i.lv==1),i=l[S.R(r)*l.length|0];i.lv=2;return{msg:`${ITEMS[i.id].name}升为二星`,id:i.id}}},
 store:{ic:'bag',name:'行李寄存处',t:'免费获得一块方形夹层，可在货架领取，另得 3 枚金币。',ok:()=>1,do:r=>{r.piece={id:'p4',price:0};r.gold+=3;return{msg:'方形夹层已放在货架上'}}},
 purse:{ic:'sell',name:'好心的旅客',t:'获得 8 枚金币。',ok:()=>1,do:r=>{r.gold+=8;return{msg:'获得 8 枚金币'}}},
 bench:{ic:'train',name:'站长办公室',t:'补领 1 张车票。',ok:r=>r.lives<5,do:r=>{r.lives++;return{msg:'车票 +1'}}},
 night:{ic:'crown',name:'贵宾专柜',t:'本站货架全部换为稀有以上的物品。',ok:()=>1,do:r=>{r.shop=r.shop.map((s,i)=>{const q=S.R(r)*100,rar=q<58?2:q<86?3:4,l=rar==4?CRAFT:BASE.filter(k=>ITEMS[k].rar==rar),id=l[S.R(r)*l.length|0];return{id,price:ITEMS[id].price}});return{msg:'货架已更换'}}},
 green:{ic:'plant',name:'站台花房',t:'行李箱内全部可成长的物品立即成长 3 次。',ok:r=>r.items.some(i=>ITEMS[i.id].grow),do:r=>{for(const i of all(r)){const g=ITEMS[i.id].grow;if(g)i.g=Math.min(g,(i.g||0)+3)}return{msg:'物品已成长'}}},
 antique:{ic:'medal',name:'古董摊',t:'支付 8 枚金币，获得一枚随机纪念章。',ok:r=>r.gold>=8&&r.badges.length<Object.keys(BADGES).length,do:r=>{const l=Object.keys(BADGES).filter(b=>!r.badges.includes(b));if(!l.length)return{msg:'纪念章已经集齐，摊主没有收您的钱'};r.gold-=8;const b=l[S.R(r)*l.length|0];r.badges.push(b);return{msg:`获得纪念章「${BADGES[b].name}」`}}},
 bet:{ic:'dice',name:'车厢牌局',t:'支付 5 枚金币，有一半机会赢回 24 枚。',ok:r=>r.gold>=5,do:r=>{r.gold-=5;if(S.R(r)<.5){r.gold+=24;return{msg:'手气不错，赢得 24 枚金币'}}return{msg:'这一局输了 5 枚金币'}}},
};
export const isCraft=id=>CRAFT.includes(id);
export const all=r=>[...r.items,...r.shelf];
function give(r,f){const l=BASE.filter(f),id=l[S.R(r)*l.length|0],it={id,lv:1,g:0,r:0};if(r.shelf.length<8)r.shelf.push(it);else if(!S.autoPlace(r,it)){r.gold+=S.sellOf(it);return{msg:`${ITEMS[id].name}放不下，已折算为金币`,id}}return{msg:`获得${ITEMS[id].name}`,id}}
export const pick3=(r,l)=>{l=[...l];const o=[];while(o.length<3&&l.length)o.push(l.splice(S.R(r)*l.length|0,1)[0]);return o};
export function enter(r){ // 进站
 const inc=S.arrive(r);r.phase='shop';r.pend=[];if(r.stage>1&&(r.stage-1)%3==0)r.pend.push(['badge',pick3(r,Object.keys(BADGES).filter(b=>!r.badges.includes(b)))]);if(r.stage%3==2)r.pend.push(['event',pick3(r,Object.keys(EVENTS).filter(e=>EVENTS[e].ok(r)))]);return inc}
export function start(hero,diff,seed){const r=S.newRun(hero,seed>>>0,diff);r.lives=diff>=3?4:5;r.max=r.lives;r.ev=1;r.t0=Date.now();r.best=0;r.dmg=0;enter(r);return r}
export function settle(r,win,B){const boss=isBoss(r.stage);r.dmg+=B.A.items.reduce((s,i)=>s+i.tot.d,0);r.log.push(win?1:0);const o={win,boss,lost:0,gold:0};if(win){r.wins++;r.tries=0;if(r.stage==12&&!r.done){r.done=1;o.clear=1}}else{o.lost=boss?2:1;r.lives=Math.max(0,r.lives-o.lost);o.gold=3;r.gold+=3;r.tries=(r.tries||0)+1;if(r.lives<=0){o.dead=1;return o}if(r.stage==12&&!r.done){o.retry=1;return o}}
 return o}
export function next(r){r.stage++;r.tries=0;S.grow(r);return enter(r)}
export function again(r){const i=S.arrive(r);r.gold-=Math.round(i/2);return i}
// 元进度
const K='excess-baggage';const def=()=>({un:['bear','fox'],seen:{},made:{},runs:0,wins:0,far:0,merges:0,crafts:0,diff:{},ach:{},set:{sfx:.8,mus:.5,spd:1,low:0},tut:{},hist:[]});
export let M=def();export const loadM=()=>{try{const j=JSON.parse(localStorage.getItem(K));if(j)M={...def(),...j,set:{...def().set,...j.set}}}catch{}return M};export const saveM=()=>{try{localStorage.setItem(K,JSON.stringify(M))}catch{}};
export const saveR=r=>{try{r?localStorage.setItem(K+'-run',JSON.stringify(r)):localStorage.removeItem(K+'-run')}catch{}};export const loadR=()=>{try{const r=JSON.parse(localStorage.getItem(K+'-run'));if(!r||r.v!=1)return null;if(!r.ev){r.ev=1;r.off=Math.max(0,r.stage-20)}return r}catch{return null}};
export const UNLOCK={raccoon:['累计合成 5 次',m=>m.crafts>=5],panda:['抵达第 5 站',m=>m.far>=5],hen:['击败检票员格里高利',m=>m.far>=5&&m.boss1],croc:['击败缪尔教授',m=>m.boss2]};
export const ACH={
 a1:['初次发车','完成第一次对战',m=>m.fights>=1],a2:['搭配有方','首次合成物品',m=>m.crafts>=1],a3:['三星行李','拥有一件三星物品',m=>m.star3],a4:['查票通过','击败检票员格里高利',m=>m.boss1],a5:['满腹经纶','击败缪尔教授',m=>m.boss2],a6:['抵达海角','完成一次旅程',m=>m.wins>=1],
 a7:['一路畅通','不丢失车票完成旅程',m=>m.perfect],a8:['严重超重','以超重 15 千克以上的行李获胜',m=>m.over15],a9:['轻装上阵','行李箱内不超过 6 件物品时，在第 6 站以后获胜',m=>m.lite],a10:['连锁反应','单场达成 6 次连锁',m=>m.chain>=6],
 a11:['重拳出击','单次造成 200 点伤害',m=>m.big>=200],a12:['速战速决','5 秒内获胜',m=>m.fast],a13:['发明家','合成过 15 种不同物品',m=>Object.keys(m.made).length>=15],a14:['收藏家','发现全部基础物品',m=>BASE.every(k=>m.seen[k])],a15:['头等旅客','在包厢难度完成旅程',m=>m.top>=4],a16:['再往前一站','抵达第 20 站',m=>m.far>=20]};
export function check(){const o=[];for(const h in UNLOCK)if(!M.un.includes(h)&&UNLOCK[h][1](M)){M.un.push(h);o.push({hero:h})}for(const a in ACH)if(!M.ach[a]&&ACH[a][2](M)){M.ach[a]=Date.now();o.push({ach:a})}saveM();return o}
