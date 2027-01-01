// node mine.mjs 配方名 秒数 种子 → out/配方.json
import {parse,act,solve,L,T,LCHAR} from '../js/engine.js';
import fs from 'node:fs';
const R={ // labs: 可用标签; terr: 可用地形; must: 必须出现的事件/交换; exit: X铆死 e可撕
  w1:{w:6,h:5,labs:'hh',terr:'##aA',exit:'X',must:t=>t.gate,min:1,blank:2},
  w1b:{w:6,h:6,labs:'hh',terr:'##aAbB_',exit:'X',must:t=>t.gate&&t.push>1,min:2,blank:2},
  w2:{w:6,h:6,labs:'fh',terr:'##~~~~aA',exit:'X',must:t=>t.raft,min:2,blank:2},
  w2b:{w:7,h:6,labs:'ffh',terr:'##~~~~~aA',exit:'X',must:t=>t.raft&&t.swaps>2,min:2,blank:2},
  w3:{w:6,h:6,labs:'gh',terr:'###%%aA',exit:'X',must:t=>t.ghost,min:2,blank:2},
  w3b:{w:7,h:6,labs:'ghf',terr:'###%%~~aA',exit:'X',must:t=>t.ghost,min:3,blank:2},
  w4:{w:6,h:6,labs:'vh',terr:'###aA~',exit:'X',must:t=>t.alive>1,min:2,blank:2},
  w4b:{w:7,h:6,labs:'vhfg',terr:'###aA~~%',exit:'X',must:t=>t.alive>1,min:3,blank:2},
  w5:{w:6,h:6,labs:'th',terr:'###**aA',exit:'X',must:t=>t.melt&&t.gate||t.burn&&t.melt,min:2,blank:3},
  w5s:{w:7,h:6,labs:'sh',terr:'###aA~',exit:'X',must:t=>t.slide,min:2,blank:2},
  w5b:{w:7,h:6,labs:'tshf',terr:'###**aA~~',exit:'X',must:t=>t.slide&&(t.melt||t.burn),min:3,blank:2},
  w6:{w:7,h:6,labs:'kh',terr:'###aA~_',exit:'X',must:t=>t.drag,min:2,blank:3},
  w6b:{w:7,h:6,labs:'khfgv',terr:'###aA~~%',exit:'X',must:t=>t.drag,min:3,blank:2},
  x1:{w:6,h:6,labs:'h',terr:'###aA_',exit:'e',must:t=>t.exitMoved,min:1,blank:2},
  x2:{w:6,h:6,labs:'fh',terr:'###~~~aA',exit:'e',must:t=>t.exitMoved,min:2,blank:2},
  x3:{w:7,h:6,labs:'ghfv',terr:'###~~%%aA',exit:'e',must:t=>t.exitMoved,min:2,blank:2},
  x4:{w:7,h:6,labs:'tskhvf',terr:'###~~**aA',exit:'e',must:t=>t.exitMoved,min:3,blank:2},
  d1:{w:6,h:6,labs:'dh',terr:'###aA_~',exit:'X',must:t=>t.ditto,min:2,blank:2},
  d2:{w:7,h:6,labs:'dfhvg',terr:'###~~aA%',exit:'X',must:t=>t.ditto,min:3,blank:2},
  d3:{w:7,h:6,labs:'dkthsv',terr:'###~*aA',exit:'e',must:t=>t.ditto&&t.exitMoved,min:3,blank:2},
  c1:{w:6,h:6,labs:'c',terr:'###~',exit:'X',all:true,must:t=>t.left>0,min:1,blank:4},
  c2:{w:7,h:6,labs:'chf',terr:'###~~aA',exit:'X',all:true,must:t=>t.left>0,min:2,blank:4},
  c3:{w:7,h:6,labs:'cghtk',terr:'###%*aA',exit:'e',all:true,must:t=>t.left>1,min:2,blank:4},
};
const [,,name,secs='40',seed='1']=process.argv, C=R[name];
let rs=+seed*7919+name.length*31; for(const c of name)rs=rs*33+c.charCodeAt(0)>>>0; const rnd=()=>{rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const ri=n=>rnd()*n|0, pick=a=>a[ri(a.length)];
const G=()=>{ const g={w:C.w,h:C.h,m:[],o:[],hero:null}; for(let i=0;i<C.w*C.h;i++)g.m.push(rnd()<.6?'.':pick(C.terr));
  const used=new Set(), fp=()=>{let p;do p=ri(C.w*C.h);while(used.has(p));used.add(p);g.m[p]='.';return p;};
  g.hero=fp(); g.o.push([fp(),C.exit]); const n=C.min+ri(2); const ls=[...C.labs]; for(let i=0;i<n;i++)g.o.push([fp(),i<1?C.labs[0]:pick(ls)]); const b=ri(C.blank+1)+(C.exit==='e'||C.all?1:0); for(let i=0;i<b;i++)g.o.push([fp(),'o']); return g; };
const def=g=>{const map=[];for(let y=0;y<g.h;y++)map.push(g.m.slice(y*g.w,y*g.w+g.w).join(''));return {map,all:C.all,objs:g.o.map(([p,l])=>`${p%g.w},${p/g.w|0},${l}`),hero:`${g.hero%g.w},${g.hero/g.w|0},o,2`};};
const cp=g=>({w:g.w,h:g.h,m:g.m.slice(),o:g.o.map(o=>o.slice()),hero:g.hero});
function mut(g0){ const g=cp(g0), k=1+ri(3); const occ=p=>p===g.hero||g.o.some(o=>o[0]===p);
  for(let i=0;i<k;i++){ const r=rnd(); if(r<.5){const p=ri(g.m.length); g.m[p]=rnd()<.45?'.':pick(C.terr); if(occ(p))g.m[p]='.';}
    else if(r<.75){const o=pick(g.o),p=ri(g.m.length); if(!occ(p)&&'.~aAb'.includes(g.m[p])){o[0]=p; if(g.m[p]==='~'&&o[1]!=='f')g.m[p]='.';}}
    else if(r<.83){const p=ri(g.m.length); if(!occ(p)){g.hero=p;g.m[p]='.';}}
    else if(r<.9){const o=pick(g.o); if(o[1]!==C.exit)o[1]=rnd()<.3?'o':pick(C.labs);}
    else if(r<.95&&g.o.length<6){const p=ri(g.m.length); if(!occ(p)){g.m[p]='.';g.o.push([p,rnd()<.5?'o':pick(C.labs)]);}}
    else if(g.o.length>2){const j=1+ri(g.o.length-1); g.o.splice(j,1);} } return g; }
export function trace(lv,st,sol){ let s=st; const t={swaps:0,push:0,labs:new Set(),raft:0,ghost:0,alive:0,melt:0,burn:0,slide:0,drag:0,exitMoved:0,ditto:0,left:0,gate:0,sink:0,fall:0,acts:0};
  const dirs=[]; for(const a of sol){ const r=act(lv,s,a); const he=s.hl, before=s; s=r.s; const mvs=r.ev.filter(e=>e.k==='move'); let hm=0;
    for(const e of r.ev){ if(e.k==='swap'){t.swaps++;t.acts++;if(e.got===L.EXIT||e.gave===L.EXIT)t.exitMoved++;if(e.got)t.labs.add(e.got);}
      if(e.k==='melt')t.melt++; if(e.k==='burn')t.burn++; if(e.k==='left')t.left++; if(e.k==='sink')t.sink++; if(e.k==='fall')t.fall++;
      if(e.k==='move'){ if(e.i<0){hm++; const c=lv.cell[e.to]; if(c===T.WATER&&he!==L.FLOATS)t.raft++; if(c>=T.GATE_A)t.gate++; if(c===T.DRY||he===L.GHOST&&before.op.includes(e.to))t.ghost++;}
        else{ if(before.ol[e.i]===L.ALIVE||(he===L.CHARGE&&before.ol[e.i]===0))t.alive++; else {t.push++;t.acts++; if(he===L.STICKY){t.drag++;}} if(before.ol[e.i]===L.STICKY&&mvs.length>2)t.drag++; if(before.ol[e.i]===L.DITTO)t.ditto++; } } }
    if(hm>1)t.slide++; const cnt={}; for(const e of mvs)if(e.i>=0)cnt[e.i]=(cnt[e.i]||0)+1; if(Object.values(cnt).some(v=>v>1)){t.slide++;}
    for(let i=0;i<lv.n;i++) if(s.op[i]>=0&&s.ol[i]===L.DITTO&&s.hl&&s.hl!==L.DITTO&&(lv.cell[s.op[i]]===T.PLATE_A||lv.cell[s.op[i]]===T.PLATE_B||lv.cell[s.op[i]]===T.WATER))t.ditto+=.5;
  } return t; }
const cache=new Map();
function evalG(g,maxN=14000){ const d=def(g); const {lv,st}=parse(d); const r=solve(lv,st,maxN); if(!r.sol)return {f:-50+(r.over?5:0)}; const t=trace(lv,st,r.sol);
  let f=3.2*Math.min(t.swaps,7)+1.1*Math.min(t.push,9)+1.6*Math.min(t.alive,6)+3*t.labs.size+2.5*Math.log2(r.n+1)+2*Math.min(t.exitMoved,3)+1.5*Math.min(t.gate+t.melt+t.burn+t.sink+t.left,5);
  const L0=r.sol.length; f-=0.28*Math.max(0,L0-t.acts*3.5-6); f-=1.1*g.o.length; f-=.12*g.m.filter(c=>c==='~'||c==='#').length*.3;
  if(L0>60)f-=(L0-60)*.6; if(!C.must(t))f-=30; if(t.swaps<1)f-=12; return {f,L:L0,n:r.n,t,sol:r.sol}; }
function necessary(g,e){ // 每个物体都不可少；每张标签都不可少
  let miss=0; for(let j=1;j<g.o.length;j++){ const q=cp(g); q.o.splice(j,1); const {lv,st}=parse(def(q)); const r=solve(lv,st,20000); if(r.sol&&r.sol.length<=e.L+2) miss++; } return miss; }
function simplify(g,e){ let cur=g,ce=e; const sig=e=>`${e.t.swaps}|${e.t.push}|${e.t.exitMoved}|${e.t.alive}|${e.t.sink}`; const s0=sig(e);
  for(let j=cur.o.length-1;j>0;j--){const q=cp(cur);q.o.splice(j,1);const x=evalG(q,30000);if(x.sol&&x.L>=ce.L&&sig(x)===s0&&x.f>0){cur=q;ce=x;}}
  for(let pass=0;pass<2;pass++)for(let p=0;p<cur.m.length;p++){ const c=cur.m[p]; if(c==='#'||p===cur.hero||cur.o.some(o=>o[0]===p))continue; for(const to of (c==='.'?['#']:['.','#'])){ const q=cp(cur); q.m[p]=to; const x=evalG(q,30000); if(x.sol&&x.L===ce.L&&sig(x)===s0&&x.f>0&&C.must(x.t)){cur=q;ce=x;break;} } }
  return [cur,ce]; }
const best=new Map(); const t0=Date.now(), end=t0+secs*1000; let evals=0,runs=0;
while(Date.now()<end){ runs++; let g,e; let tries=0; do{g=G();e=evalG(g);evals++;}while(e.f<-20&&++tries<150&&Date.now()<end);
  let temp=5; const N=900; let b=g,be=e; for(let i=0;i<N&&Date.now()<end;i++){ const q=mut(g); const x=evalG(q); evals++; if(x.f>=e.f||rnd()<Math.exp((x.f-e.f)/temp)){g=q;e=x;} if(e.f>be.f){b=g;be=e;} temp=Math.max(.3,temp*.995); }
  if(!be.sol||!C.must(be.t))continue; [b,be]=simplify(b,be); if(necessary(b,be)>0){ be.f-=6; }
  const bk=`${be.L/6|0}|${be.t.swaps}|${be.t.push/2|0}`; const old=best.get(bk); if(!old||old.f<be.f)best.set(bk,{f:be.f,L:be.L,n:be.n,sol:be.sol.map(a=>'URDLX'[a]).join(''),t:{...be.t,labs:[...be.t.labs]},def:def(b)}); }
fs.mkdirSync(new URL('./out/',import.meta.url),{recursive:true}); const out=[...best.values()].sort((a,b)=>b.f-a.f);
fs.writeFileSync(new URL(`./out/${name}_${seed}.json`,import.meta.url),JSON.stringify(out)); console.log(name,'runs',runs,'evals',evals,'kept',out.length,'top',out.slice(0,3).map(o=>o.f.toFixed(1)+'/L'+o.L+'/s'+o.t.swaps).join(' '));
