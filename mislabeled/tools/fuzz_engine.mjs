import {FLOORS,ENDING} from '../js/levels.js';import {parse,act,eff,terr,gateOpen,L,T,next,heroEff,solve} from '../js/engine.js';import fs from 'fs';
const bank=JSON.parse(fs.readFileSync('../assets/bank.json'));const all=[...FLOORS.flatMap(f=>f.levels.map(l=>[l.id,l.def])),...bank.flatMap((b,i)=>b.map((d,j)=>['b'+i+'_'+j,d]))];
let R=12345;const rnd=n=>((R=Math.imul(R^R>>>15,2246822519)+0x9E3779B9>>>0)>>>7)%n;const bad={};let acts=0,exits=0;const rep=(k,id,x)=>{(bad[k]??=[]).push(id+' '+x)};
const t0=Date.now();while(Date.now()-t0<40000)for(const [id,def] of all){const {lv,st}=parse(def);let s=st;for(let k=0;k<80;k++){const a=rnd(10)<2?4:rnd(4),snap=JSON.stringify(s);const r=act(lv,s,a);acts++;if(JSON.stringify(s)!==snap)rep('改了旧状态',id,a);if(!r.s)continue;const n=r.s;
 if(n.won){exits++;if(s.hl!==0)rep('带标签出门',id,'');break;}
 // 空手、旁边就是铆死出口：一按就该进
 const t=next(lv,s.hp,a);if(a<4&&t>=0&&s.hl===0){const i=s.op.findIndex((p,i)=>p===t&&lv.fixed[i]);if(i>=0&&!(lv.all&&s.ol.some((l,j)=>s.op[j]>=0&&!l)))rep('空手贴着出口却没进',id,a);}
 const ht=terr(lv,n,n.hp);if([T.VOID,T.WALL,T.ICE].includes(ht))rep('主角在墙里',id,a);if(ht===T.DRY&&heroEff(n)!==L.GHOST)rep('主角在纸墙里',id,a);
 const cnt={};n.op.forEach((p,i)=>{if(p<0)return;const e=eff(n,n.ol[i]);const c=terr(lv,n,p);if([T.VOID,T.WALL,T.ICE].includes(c))rep('箱子在墙里',id,a);if(e!==L.GHOST){if(cnt[p])rep('箱子重叠',id,a);cnt[p]=1;if(p===n.hp&&heroEff(n)!==L.GHOST&&!(lv.cell[p]===T.WATER&&e===L.FLOATS))rep('主角与箱子重叠',id,a);}});
 const m=x=>JSON.stringify([...x.ol,x.hl].filter(Boolean).sort());if(n.op.every((p,i)=>(p<0)===(s.op[i]<0))&&m(n)!==m(s))rep('标签凭空增减',id,a);
 s=n;}}
console.log('规则层动作',acts,'出门',exits,'问题',Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,v.length+'次 例:'+v.slice(0,4)])));
{const d=ENDING.demo,p=parse(d);let s=p.st,k=0;for(const c of d.sol){if(s.won)break;const r=act(p.lv,s,'URDLX'.indexOf(c));if(r.s)s=r.s;k++;}console.log('标题演示 走通',s.won,'用',k,'/',d.sol.length);}
