import {T,G,emit,hyp,clamp,rnd} from './core.js';import {I,R,BM,DIFF,SK,M} from './data.js';import * as BL from './build.js';
export const P={};export const cfg={vol:.8,mus:.6,sens:1,q:-1,num:1,shake:1,inv:0};
export const boon=k=>P.boons.includes(k);
export function fresh(diff,seed,x,z){Object.assign(P,{diff,seed,x,z,y:3,vx:0,vy:0,vz:0,yaw:Math.PI,hp:50,st:80,foods:[],inv:Array(40).fill(null),hot:0,eq:{arm:null,cape:null},sk:Object.fromEntries(Object.keys(SK).map(k=>[k,0])),boons:[],cnt:{},bea:[0,0,0,0,0,0],let:[],goal:0,bedAt:null,rest:0,restMax:1,cold:0,wet:0,warm:0,heal:0,seen:{},stele:0,grave:null,raidN:0,ended:0,play:0,pet:null,found:[],dead:0})}
export const D=()=>DIFF[P.diff];
export const bagN=()=>boon('pack')?40:32;
export const lvl=k=>Math.min(50,Math.floor(Math.sqrt((P.sk[k]||0)/3)));export const lvP=k=>{const v=Math.sqrt((P.sk[k]||0)/3);return v-Math.floor(v)};
export function xp(k,n=1){const a=lvl(k);P.sk[k]+=n*(P.rest>0?1.5:1);const b=lvl(k);if(b>a)emit('skill',k,b)}
export const cnt=(k,n=1)=>{P.cnt[k]=(P.cnt[k]||0)+n;emit('cnt',k)};
export const count=id=>{let n=0;for(let i=0;i<bagN();i++)if(P.inv[i]?.id===id)n+=P.inv[i].n;return n};
export const boxes=()=>{const r=[];BL.near(P.x,P.z,12,p=>{if(p.box&&hyp(p.x-P.x,p.z-P.z)<12&&!r.includes(p))r.push(p)});return r};
export const have=id=>{let n=count(id);for(const b of boxes())for(const s of b.box)if(s?.id===id)n+=s.n;return n};
export function room(id,n){let k=0;const s=I[id].s;for(let i=0;i<bagN();i++){const v=P.inv[i];if(!v)k+=s;else if(v.id===id)k+=s-v.n;if(k>=n)return true}return false}
export function putIn(L,id,n,N=L.length){const s=I[id].s;for(let i=0;i<N&&n;i++){const v=L[i];if(v?.id===id&&v.n<s){const k=Math.min(n,s-v.n);v.n+=k;n-=k}}
 const tool=I[id].tool||I[id].ammo;const o=[];for(let i=0;i<N;i++)o.push(i);if(L===P.inv&&!tool)o.sort((a,b)=>(a<8)-(b<8)||a-b);for(const i of o){if(!n)break;if(!L[i]){const k=Math.min(n,s);L[i]={id,n:k};n-=k}}return n}
export function give(id,n=1,quiet){const l=putIn(P.inv,id,n,bagN()),g=n-l;if(g){cnt('g_'+id,g);if(!quiet)emit('got',id,g)}emit('inv');return l}
export function takeFrom(L,id,n){for(let i=L.length-1;i>=0&&n;i--){const v=L[i];if(v?.id===id){const k=Math.min(n,v.n);v.n-=k;n-=k;if(!v.n)L[i]=null}}return n}
export function take(id,n=1){n=takeFrom(P.inv,id,n);for(const b of boxes()){if(!n)break;n=takeFrom(b.box,id,n)}emit('inv');return n===0}
export const can=c=>{for(const k in c)if(have(k)<c[k])return false;return true};
export const pay=c=>{for(const k in c)take(k,c[k])};
export const held=()=>P.inv[P.hot]?I[P.inv[P.hot].id]:null;
export const best=f=>{let b=null;for(let i=0;i<bagN();i++){const v=P.inv[i];if(v){const q=f(I[v.id]);if(q&&(!b||q>b.q))b={q,it:I[v.id],i}}}return b};
export const shield=()=>best(i=>i.shield)?.it;export const armor=()=>(I[P.eq.arm]?.arm||0)+(I[P.eq.cape]?.arm||0);
const fk=f=>clamp(f.t/f.T*3);
export const maxHp=()=>Math.round(50+(boon('heart')?25:0)+P.bea.reduce((a,b)=>a+(b===2?5:0),0)+P.foods.reduce((a,f)=>a+I[f.id].food[0]*(.35+.65*fk(f)),0));
export const maxSt=()=>Math.round(80+(boon('deep')?30:0)+P.stele*8+lvl('run')*.6+P.foods.reduce((a,f)=>a+I[f.id].food[1]*(.35+.65*fk(f)),0));
export function eat(id){const i=I[id];if(i.food){const e=P.foods.find(f=>f.id===id);if(e){if(e.t>e.T*.5)return'这种食物还没有消化完';e.t=e.T}else if(P.foods.length<3)P.foods.push({id,t:foodT(id),T:foodT(id)});else{const o=P.foods.reduce((a,b)=>a.t<b.t?a:b);if(o.t>o.T*.5)return'已经吃得很饱了';P.foods.splice(P.foods.indexOf(o),1,{id,t:foodT(id),T:foodT(id)})}if(i.warm)P.warm=Math.max(P.warm,420);P.hp=Math.min(maxHp(),P.hp+i.food[2])}
 else if(i.heal){if(P.heal>0)return'草药还在起作用';if(P.hp>=maxHp()-1)return'现在没有伤口';P.heal=i.heal}else if(i.warmT)P.warm=Math.max(P.warm,i.warmT);else return'这个不能吃';takeFrom(P.inv,id,1);emit('inv');cnt('eat');return''}
const foodT=id=>480+I[id].food[2]*26;
// ---------- crafting
export const station=k=>{if(!k)return true;let f=null;BL.near(P.x,P.z,6.5,p=>{const s=p.b.st;if(s&&(s===k||k==='fire'&&s==='pot')&&hyp(p.x-P.x,p.z-P.z)<6.5&&(!f||k!=='furnace'||(p.jobs?.length||0)<(f.jobs?.length||0)))f=p});return f};
// a recipe shows up once every ingredient has been seen
export const known=r=>Object.keys(r.c).every(k=>P.seen[k]);
export const outN=r=>r.n;
export function craft(r){const s=station(r.st);if(!s)return'附近没有合适的设施';if(!can(r.c))return'材料不够';if(r.t==='smelt'){s.jobs??=[];if(s.jobs.length>=10)return'炉子已经装满了';pay(r.c);s.jobs.push({o:r.o,n:r.n,t:{coal:7,cu:12,fe:16,ag:22}[r.o]});cnt('mk_'+r.o,r.n);emit('craft',r);return''}
 if(!room(r.o,r.n))return'行囊满了';pay(r.c);give(r.o,r.n);cnt('mk_'+r.o,r.n);emit('craft',r);return''}
