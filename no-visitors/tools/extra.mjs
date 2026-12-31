import {run} from './bot.mjs'; import {MAPS} from '../js/maps.js';
const [,,what]=process.argv; const B=['露']; 
if(what==='endless') for(const m of [0,2]) for(const st of ['good','eco']){ const r=run(MAPS[m],'normal',st,7,{maxW:75}); console.log(MAPS[m].n,'无尽',st,'撑到',r.wave,'命',r.lives,Math.round(r.time/60)+'分','零钱',Math.round(r.s.cash)); }
else if(what==='pine') for(const st of ['good','rand']) for(const d of ['normal','hard']){ let o=[]; for(let i=1;i<4;i++){const r=run(MAPS[0],d,st,i*17,{allowed:['jackalope','nessie','mothman','yeti','den']}); o.push(r.res+r.wave+'/'+r.lives);} console.log('松林初始阵容',d,st,o.join(' ')); }
else for(const md of ['draft','rush','solo']) for(const m of what==='modes'?[1,3]:[5]){ let o=[]; for(let i=1;i<4;i++){ const r=run(MAPS[m],'normal','eco',i*31,{mode:md}); o.push(r.res+r.wave+'/'+r.lives); } console.log(MAPS[m].n,md,o.join(' ')); }
