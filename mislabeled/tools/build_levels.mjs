import fs from 'node:fs';import {SRC,FINAL_ID,ENDING} from './levels_src.mjs';import {parse,solve} from '../js/engine.js';import {draw} from './trim.mjs';
const db={};for(const f of fs.readdirSync('trim'))for(const l of JSON.parse(fs.readFileSync('trim/'+f)))db[l.id]=l;
const hand=l=>{const objs=[];let hero;const map=l.m.map((r,y)=>[...r.replace(/█/g,'#')].map((c,x)=>{if('hfgvtskedcoX'.includes(c)){objs.push(`${x},${y},${c}`);return l.on?.[`${x},${y}`]||'.';}if(c==='@'){hero=`${x},${y},o,${l.dir??2}`;return '.';}return c;}).join(''));const w=Math.max(...map.map(r=>r.length));return{map:map.map(r=>r.padEnd(w,'#')),objs,hero,...(l.all?{all:true}:{})};};
const S=d=>{const{lv,st}=parse(d);return solve(lv,st,120000)};const used=new Set(),geo=new Map();let bad=0;
const FLOORS=SRC.map((f,fi)=>({...f,levels:f.levels.map((l,i)=>{let def;if(l.id){if(!db[l.id]){console.log('缺',l.id);bad++;return;}if(used.has(l.id)){console.log('重复',l.id);bad++;}used.add(l.id);def=db[l.id].def;}else def=hand(l);
 const r=S(def);if(!r.sol){console.log('无解',fi+1,i+1,l.title);bad++;}const k=JSON.stringify(def);if(geo.has(k)){console.log('同图',l.title);bad++}geo.set(k,1);
 if(process.argv[2])console.log(fi+1,i+1,l.title,'par',r.sol?.length,r.sol?.map(a=>'URDLX'[a]).join(''),'n',r.n);
 return{id:`${fi+1}_${i+1}`,title:l.title,def,par:r.sol?.length,hint:l.hint,...(l.say?{say:l.say}:{}),...(l.extra?{extra:1}:{})};})}));
const d=db[ENDING.demoId];const end={demo:{...d.def,th:ENDING.demoTh,sol:d.sol},lines:ENDING.lines,ask:ENDING.ask,askSub:ENDING.askSub,blank:ENDING.blank};
fs.writeFileSync('../js/levels.js',`// 由 tools/build_levels.mjs 生成\nexport const FINAL_ID=${JSON.stringify(FINAL_ID)};\nexport const ENDING=${JSON.stringify(end)};\nexport const FLOORS=${JSON.stringify(FLOORS,null,1)};\n`);
const bank=[[],[],[]];const seen=new Set();for(const l of Object.values(db)){if(used.has(l.id))continue;const k=JSON.stringify(l.def);if(seen.has(k)||geo.has(k))continue;seen.add(k);if(l.L<11||l.sw<2)continue;bank[l.L<=19?0:l.L<=27?1:2].push(l.def);}
fs.writeFileSync('../assets/bank.json',JSON.stringify(bank));console.log('主线',FLOORS.reduce((a,f)=>a+f.levels.length,0),'夜班',bank.map(b=>b.length),'问题',bad);
