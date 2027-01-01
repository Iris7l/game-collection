// 把解法讲成人话，便于写提示
import fs from 'node:fs';import {parse,act,LCODE} from '../js/engine.js';import {draw} from './trim.mjs';
for(const id of process.argv.slice(2)){const r=id.split('_')[0];const l=JSON.parse(fs.readFileSync(`trim/${r}.json`)).find(l=>l.id===id);if(!l){console.log(id,'无');continue;}
 let {lv,st:s}=parse(l.def);const w=lv.w,P=p=>`(${p%w},${p/w|0})`;console.log('\n'+id,l.L,l.sol,l.def.all?'ALL':'');console.log(draw(l.def).join('\n'));let o='',path='';
 for(const c of l.sol){const r=act(lv,s,'URDLX'.indexOf(c));const evs=r.ev.filter(e=>e.k!=='turn'&&!(e.k==='move'&&e.i<0));path+=c;for(const e of evs){if(e.k==='bump')continue;const nm=e.i>=0?(LCODE[s.ol[e.i]]===' '?'o':LCODE[s.ol[e.i]]):'';o+=` ${path}`;path='';o+=e.k==='move'?`[推${nm}→${P(e.to)}]`:e.k==='swap'?`[换${P(s.op[e.i])}:得${LCODE[e.got]} 给${LCODE[e.gave]}]`:`[${e.k} ${nm}${e.at!=null?P(e.at):''}]`;}s=r.s;}console.log(o+path);}
