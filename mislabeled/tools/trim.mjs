// 修剪：去掉不改变最短解长度的物体与死角，裁边
import {parse,solve,act,key} from '../js/engine.js';import fs from 'node:fs';
const S=(d,m=60000)=>{const{lv,st}=parse(d);return solve(lv,st,m)};
const cp=d=>JSON.parse(JSON.stringify(d));
export function trim(d0){let d=cp(d0),L=S(d).sol?.length;if(!L)return null;let n0=S(d).n;
 for(let i=d.objs.length-1;i>=0;i--){const e=cp(d);e.objs.splice(i,1);const r=S(e);if(r.sol&&r.sol.length===L)d=e;}
 let ch=true;while(ch){ch=false;for(let y=0;y<d.map.length;y++)for(let x=0;x<d.map[0].length;x++){const c=d.map[y][x];if('# '.includes(c))continue;
  if(d.objs.some(o=>o.startsWith(`${x},${y},`))||d.hero.startsWith(`${x},${y},`))continue;
  const at=(a,b)=>d.map[b]?.[a]??'#';const w=[[0,1],[1,0],[0,-1],[-1,0]].filter(([a,b])=>'# '.includes(at(x+a,y+b))).length;if(w<3)continue;
  const e=cp(d);e.map[y]=e.map[y].slice(0,x)+'#'+e.map[y].slice(x+1);const r=S(e);if(r.sol&&r.sol.length===L){d=e;ch=true;}}}
 return crop(d);}
export function crop(d){const M=d.map.map(r=>[...r]),h=M.length,w=M[0].length;const solid=(x,y)=>!M[y]||!M[y][x]||'# '.includes(M[y][x]);
 const has=(x,y)=>!solid(x,y)||d.objs.some(o=>o.startsWith(`${x},${y},`));let x0=99,y0=99,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(has(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const map=[];for(let y=y0;y<=y1;y++){let r='';for(let x=x0;x<=x1;x++)r+=M[y][x];map.push(r);}
 const sh=s=>{const p=s.split(',');p[0]-=x0;p[1]-=y0;return p.join(',');};return {...d,map,objs:d.objs.map(sh),hero:sh(d.hero)};}
export function draw(d){const m=d.map.map(r=>[...r.replace(/#/g,'█')]);d.objs.forEach(o=>{const[x,y,k]=o.split(',');m[y][x]=m[y][x]==='.'?k:'~ab_%AB'.includes(m[y][x])?k.toUpperCase()+'':k;});const[x,y]=d.hero.split(',');m[y][x]='@';return m.map(r=>r.join(''));}
if(process.argv[1].endsWith('trim.mjs')){const f=process.argv[2];const out=[];for(const p of fs.readdirSync('out').filter(p=>p.startsWith(f+'_')))JSON.parse(fs.readFileSync('out/'+p)).forEach((l,i)=>{const t=trim(l.def);if(!t)return;const r=S(t);out.push({id:p.replace('.json','')+'#'+i,L:r.sol.length,n:r.n,sol:r.sol.map(a=>'URDLX'[a]).join(''),sw:l.t.swaps,def:t});});
 fs.mkdirSync('trim',{recursive:true});fs.writeFileSync(`trim/${f}.json`,JSON.stringify(out));}
