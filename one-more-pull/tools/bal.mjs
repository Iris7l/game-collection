import {playRun} from '../sim.mjs';import {CK,PATHS,PARTS} from '../src/data.js';const N=60,T={};
const run=o=>{let s=0,w=0;for(let i=0;i<N;i++){const r=playRun('old',2,i*17+3,o);w+=r.won;s+=r.won?16+r.hearts:r.wave}return (s/N).toFixed(1)+'/'+(w/N*100|0)};
console.log('base',run({mid:1}),run({}));
for(const c of CK)console.log(c,'主打',run({want:c}),PATHS[c].map(p=>p.n+run({want:c,path:{[c]:p.k}})).join(' '));
console.log(Object.keys(PARTS).map(p=>PARTS[p].n+run({part:p})).join('  '));
