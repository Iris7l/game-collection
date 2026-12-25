import * as G from '../dist/js/sim.js';import {EVENTS,SITES} from '../dist/js/events.js';import {ROOMS,CAST} from '../dist/js/data.js';
const bug={};const add=(k)=>{bug[k]=(bug[k]||0)+1};let n=0,sk={};
for(const id of Object.keys(EVENTS))for(let c=0;c<6;c++)for(let v=0;v<8;v++){G.newGame({seed:v*31+c,mode:'steady'});const S=G.S;for(let r=3;r<8;r++){S.cells[r][6].k='shaft'}S.t=24*(8+v)+10;
 const rich=v%4!==3;for(const k in S.res)S.res[k]=rich?200:0;if(v%2){for(const j of Object.keys(CAST).slice(8,14))G.join(j);S.pages=11}
 for(const[k,r,cc]of[['hall',3,0],['clinic',3,7],['relic',4,2],['radio',4,7],['mush',5,2],['study',5,7]]){const R=G.mkRoom(k,r,cc);R.done=1;R.prog=1;if(k==='relic')R.rel='bell'}
 if(v===5)S.people.forEach((p,i)=>{if(i>1){p.dead={d:1,why:'x'};p.bur=1}});if(v===6)S.people.forEach((p,i)=>{if(i>0)p.away=1});
 const H=G.home(),p=H[0].id,q=(H[1]||S.people[1]).id;const ctxs={arrive:{id:Object.keys(CAST).find(i=>!S.people.some(p=>p.id===i))},relic:{k:'bell',p},relicbad:{rid:G.rooms('relic')[0].id,p},forecast:{lv:2,h:30},forefinal:{lv:5,h:90},after:{i:v},raidend:{n:3,loot:v,k:2},wormend:{n:1},buried:{p,rid:1},oldroom:{r:2,c:2,p,y:1},sandfall:{r:2,c:2,p},nest:{r:4,c:1,p},birth:{p},love:{p,q},brawl:{p,q}};let ctx=ctxs[id]||{};
 if(id==='site'){const st=Object.keys(SITES)[(c*8+v)%Object.keys(SITES).length];const who=H.slice(0,2).map(p=>p.id);const pp=S.people.find(p=>p.id===who[0]);if(G.depart(st,who)!=='ok')continue;ctx={e:S.exp[0].id};S.exp[0].ph='at'}
 try{G.fire(id,ctx)}catch(e){add(`FIRE ${id} v${v} ${e.message} ${(e.stack.split('\n')[1]||'').slice(-30)}`);continue}const e=S.ev;if(!e||e.id!==id){sk[id]=(sk[id]||0)+1;continue}
 const T=e.title+e.text+e.ch.map(h=>h.n+h.d+h.why).join();if(/undefined|NaN|\[object/.test(T))add(`TXT ${id} v${v} `+T.match(/.{8}(undefined|NaN|\[object).{5}/)?.[0]);if(!e.ch.some(h=>h.ok&&(!h.cost||G.can(h.cost))))add(`NOCHOICE ${id} rich${rich}`);
 const h=e.ch[c];if(!h||!h.ok||h.cost&&!G.can(h.cost))continue;try{const r=G.choose(h.i);n++;if(/undefined|NaN|\[object/.test(r))add(`RES ${id}${c} ${r.slice(0,60)}`);if(S.ev===e)add('NOOP '+id+c)}catch(x){add(`CHOOSE ${id}${c} v${v} ${x.message} ${(x.stack.split('\n')[1]||'').slice(-30)}`)}
 let g=0;for(let i=0;i<200&&!S.over;i++){try{G.step(.05)}catch(x){add('STEP after '+id+c+' '+x.message);break}if(G.errs.n){add('PERS after '+id+c+' '+G.errs.last.message+(G.errs.last.stack.split('\n').slice(1,4).join('').replace(/file:.*?js\/js/g,'')));G.errs.n=0}if(S.ev&&g++<30){const h=S.ev.ch.find(h=>h.ok&&(!h.cost||G.can(h.cost)));if(h)G.choose(h.i);else S.ev=null}}
}
console.log('执行选项',n,'跳过',JSON.stringify(sk));for(const k in bug)console.log(bug[k],k)
