import {solve} from './engine.js';
onmessage=e=>{ const {id,lv,st,max}=e.data; let r; try{ r=solve(lv,st,max||160000); }catch(x){ r={sol:null,over:true}; } postMessage({id,sol:r.sol,over:!!r.over,n:r.n}); };
