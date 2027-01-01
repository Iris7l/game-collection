// MISLABELED 规则引擎：纯逻辑、确定性，浏览器 / Worker / Node 共用。
// 唯一规则：每个物体（包括主角）最多带一张标签；动作键 = 与面前物体交换标签。
export const L = { NONE:0, HEAVY:1, FLOATS:2, GHOST:3, ALIVE:4, HOT:5, SLIPPERY:6, STICKY:7, EXIT:8, DITTO:9, CHARGE:10 };
export const LCHAR = { h:1, f:2, g:3, v:4, t:5, s:6, k:7, e:8, d:9, c:10 };
export const LCODE = ' hfgvtskedc';
export const T = { VOID:0, FLOOR:1, WALL:2, WATER:3, TRAP:4, DRY:5, ICE:6, PLATE_A:7, PLATE_B:8, GATE_A:9, GATE_B:10 };
const TCHAR = { ' ':0, '.':1, '#':2, '~':3, '_':4, '%':5, '*':6, 'a':7, 'b':8, 'A':9, 'B':10 };
export const TCODE = ' .#~_%*abAB';
export const DX=[0,1,0,-1], DY=[-1,0,1,0]; // 上 右 下 左

/* 关卡文本：map 为地形；objs 为 "x,y,label" 列表（o=空白箱, 大写 X=铆死的出口）；hero "x,y,label,dir" */
export function parse(def){
  const rows=def.map, h=rows.length, w=Math.max(...rows.map(r=>r.length));
  const cell=new Uint8Array(w*h), ice=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const t=TCHAR[rows[y][x]??' ']; cell[y*w+x]=t; if(t===T.ICE) ice.push(y*w+x); }
  const objs=def.objs.map(s=>{ const [x,y,l,kind]=s.split(','); return {p:+y*w+ +x, l:l==='o'?0:l==='X'?8:LCHAR[l], fixed:l==='X', kind:kind||(l==='X'||l==='e'?'door':'crate')}; });
  const [hx,hy,hl,hd]=def.hero.split(',');
  const lv={w,h,cell,ice,iceIdx:new Map(ice.map((p,i)=>[p,i])),fixed:objs.map(o=>o.fixed),kinds:objs.map(o=>o.kind),all:!!def.all,n:objs.length,
    pa:[],pb:[]};
  cell.forEach((t,i)=>{ if(t===T.PLATE_A)lv.pa.push(i); if(t===T.PLATE_B)lv.pb.push(i); });
  const st={hp:+hy*w+ +hx, hd:+(hd||2), hl:hl&&hl!=='o'?LCHAR[hl]:0, op:objs.map(o=>o.p), ol:objs.map(o=>o.l), melt:0, won:false};
  return {lv,st};
}
export const clone=s=>({hp:s.hp,hd:s.hd,hl:s.hl,op:s.op.slice(),ol:s.ol.slice(),melt:s.melt,won:s.won});
export function key(lv,s){
  const a=[]; for(let i=0;i<lv.n;i++) if(s.op[i]>=0) a.push((lv.fixed[i]?4096:0)+s.op[i]*16+s.ol[i]); a.sort((x,y)=>x-y);
  let k=String.fromCharCode(s.hp*4+s.hd,s.hl,s.melt&65535,s.melt>>>16); for(const v of a)k+=String.fromCharCode(v); return k;
}
const nb=(lv,p,d)=>{ const x=p%lv.w+DX[d], y=(p/lv.w|0)+DY[d]; return x<0||y<0||x>=lv.w||y>=lv.h?-1:y*lv.w+x; };
export const next=nb;
export const eff=(s,l)=>l===L.DITTO?(s.hl===L.DITTO?0:s.hl):l;
export const heroEff=s=>s.hl===L.DITTO?0:s.hl;
export function terr(lv,s,p){ const t=lv.cell[p]; return t===T.ICE&&(s.melt>>lv.iceIdx.get(p)&1)?T.FLOOR:t; }
const isWater=(lv,p)=>lv.cell[p]===T.WATER;
/* 踏板只认沉重 */
export function pressed(lv,s,p){ if(s.hp===p&&heroEff(s)===L.HEAVY)return true; for(let i=0;i<lv.n;i++)if(s.op[i]===p&&eff(s,s.ol[i])===L.HEAVY)return true; return false; }
export function gateOpen(lv,s,which){ const ps=which===T.GATE_A?lv.pa:lv.pb; return ps.length>0&&ps.every(p=>pressed(lv,s,p)); }
/* 地形对实体是否可进入（不管物体） */
function terrOK(lv,s,p,ghost,gA,gB){ if(p<0)return false; const t=terr(lv,s,p);
  if(t===T.VOID||t===T.WALL||t===T.ICE)return false; if(t===T.DRY)return ghost; if(t===T.GATE_A)return gA; if(t===T.GATE_B)return gB; return true; }
/* p 上的实心物体（幽灵不算；浮在水上的是桥，另算） */
function solidAt(lv,s,p,ex){ for(let i=0;i<lv.n;i++)if(s.op[i]===p&&i!==ex&&eff(s,s.ol[i])!==L.GHOST)return i; return -1; }
export function objAt(lv,s,p){ let g=-1; for(let i=0;i<lv.n;i++)if(s.op[i]===p){ if(eff(s,s.ol[i])!==L.GHOST)return i; g=i; } return g; }
const raft=(lv,s,i)=>isWater(lv,s.op[i])&&eff(s,s.ol[i])===L.FLOATS;
const aliveObj=(lv,s,i)=>s.op[i]>=0&&!lv.fixed[i]&&(eff(s,s.ol[i])===L.ALIVE||(s.hl===L.CHARGE&&s.ol[i]===0));

/* 行动：0-3 方向, 4 交换。返回 {s, ev, why}；s=null 表示被拒绝，why 给反馈用 */
export function act(lv,s0,a){
  const s=clone(s0), ev=[];
  if(a===4) return doSwap(lv,s,ev);
  const d=a, t=nb(lv,s.hp,d), he=heroEff(s);
  if(t>=0&&he!==L.GHOST&&s.hd!==d){ const i=solidAt(lv,s,t,-1); if(i>=0&&!raft(lv,s,i)){
    /* 铆死的出口没有标签可撕，用不着先转身：空着手就直接走进去 */
    const exit=eff(s,s.ol[i])===L.EXIT, wait=lv.all&&s.ol.some((l,j)=>s.op[j]>=0&&l===0);
    if(!(exit&&lv.fixed[i]&&s.hl===0&&!wait)){ s.hd=d; ev.push({k:'turn'}); return {s,ev,why:!exit?null:lv.fixed[i]?(s.hl?'hands':'all'):s.hl===0?'door':null}; } } }
  const turned=s.hd!==d; s.hd=d;
  const gA=gateOpen(lv,s,T.GATE_A), gB=gateOpen(lv,s,T.GATE_B);
  const ctx={lv,s,ev,d,gA,gB,why:null,moved:false};
  // 主角与所有“活着”的物体按前进方向排序，前面的先走
  const proj=p=>(p%lv.w)*DX[d]+(p/lv.w|0)*DY[d];
  const movers=[-1]; for(let i=0;i<lv.n;i++) if(aliveObj(lv,s,i)) movers.push(i);
  if(movers.length>1) movers.sort((x,y)=>proj(y<0?s.hp:s.op[y])-proj(x<0?s.hp:s.op[x]));
  for(const m of movers){ if(m<0){ heroMove(ctx); if(s.won) return {s,ev}; } else if(s.op[m]>=0) aliveMove(ctx,m); }
  if(!ctx.moved){ if(turned){ ev.push({k:'turn'}); ev.push({k:'bump',why:ctx.why}); return {s,ev,why:ctx.why}; } return {s:null,ev,why:ctx.why||'wall'}; }
  const bad=settle(lv,s,ev); if(bad) return {s:null,ev:[],why:bad};
  if(ctx.why) ev.push({k:'bump',why:ctx.why});
  return {s,ev,why:ctx.why};
}
function mv(ctx,i,to){ ctx.ev.push({k:'move',i,from:i<0?ctx.s.hp:ctx.s.op[i],to}); if(i<0)ctx.s.hp=to; else ctx.s.op[i]=to; ctx.moved=true; }

function heroCan(ctx,p,he){ // 地形是否允许主角踏入
  const {lv,s,gA,gB}=ctx; if(!terrOK(lv,s,p,he===L.GHOST,gA,gB)){ const tt=p<0?0:terr(lv,s,p); ctx.why=tt===T.ICE?'ice':tt===T.DRY?'dry':tt>=T.GATE_A?'gate':'wall'; return false; }
  if(isWater(lv,p)&&he!==L.FLOATS){ const i=solidAt(lv,s,p,-1); if(i<0||!raft(lv,s,i)){ ctx.why='water'; return false; } }
  if(terr(lv,s,p)===T.TRAP&&he===L.HEAVY){ ctx.why='trap'; return false; }
  return true; }
function heroMove(ctx){
  const {lv,s,d,ev}=ctx, he=heroEff(s); 
  if(he===L.STICKY){ stickyHero(ctx); return; }
  let steps=0;
  for(;;){
    const t=nb(lv,s.hp,d); if(!heroCan(ctx,t,he)){ break; }
    if(he!==L.GHOST){ const i=solidAt(lv,s,t,-1);
      if(i>=0&&!raft(lv,s,i)){
        if(steps>0) break;
        if(eff(s,s.ol[i])===L.EXIT){
          if(s.hl!==0){ ctx.why='hands'; break; }
          if(lv.all&&s.ol.some((l,j)=>s.op[j]>=0&&l===0)){ ctx.why='all'; break; }
          s.won=true; ctx.moved=true; ev.push({k:'win',i,to:t}); return; }
        if(he===L.SLIPPERY){ ctx.why='slippery'; break; }
        if(!push(ctx,i,he===L.HEAVY)) break;
      } }
    else { const i=solidAt(lv,s,t,-1); if(i>=0&&eff(s,s.ol[i])===L.EXIT){ ctx.why='hands'; } }
    mv(ctx,-1,t); steps++;
    if(he!==L.SLIPPERY||steps>30) break;
  }
  if(steps>0) ctx.why=null;
}
/* 推物体 i 一格；strong=沉重者，可推沉重物与成排物体 */
function push(ctx,i,strong){
  const {lv,s,d,gA,gB}=ctx, chain=[]; let c=i;
  if(eff(s,s.ol[i])===L.STICKY) return pushCluster(ctx,cluster(lv,s,[i]),strong);
  while(true){
    if(lv.fixed[c]||eff(s,s.ol[c])===L.EXIT){ ctx.why='fixed'; return false; }
    if(eff(s,s.ol[c])===L.HEAVY&&!strong){ ctx.why='heavy'; return false; }
    if(eff(s,s.ol[c])===L.STICKY&&c!==i){ ctx.why='blocked'; return false; }
    chain.push(c); const t=nb(lv,s.op[c],d);
    if(!terrOK(lv,s,t,false,gA,gB)){ ctx.why='blocked'; return false; }
    const j=solidAt(lv,s,t,c); if(j<0) break; if(!strong){ ctx.why='blocked'; return false; } c=j;
  }
  for(let k=chain.length-1;k>=0;k--){ const o=chain[k]; const slip=eff(s,s.ol[o])===L.SLIPPERY; let n=0;
    for(;;){ const t=nb(lv,s.op[o],d); if(n>0&&(!terrOK(lv,s,t,false,gA,gB)||solidAt(lv,s,t,o)>=0||t===s.hp)) break;
      mv(ctx,o,t); n++; if(!slip||isWater(lv,t)||terr(lv,s,t)===T.VOID||n>30) break; } }
  return true;
}
/* 黏着：粘性物体与上下左右相邻物体连成刚体 */
function cluster(lv,s,seed){ const set=new Set(seed), q=[...seed];
  while(q.length){ const c=q.pop(); if(eff(s,s.ol[c])!==L.STICKY) continue; for(let d=0;d<4;d++){ const n=nb(lv,s.op[c],d); if(n<0)continue; const j=solidAt(lv,s,n,c); if(j>=0&&!set.has(j)){ set.add(j); q.push(j);} } } return set; }
function clusterOK(ctx,set,strong){ const {lv,s,d,gA,gB}=ctx;
  for(const c of set){ if(lv.fixed[c]){ctx.why='fixed';return false;} if(eff(s,s.ol[c])===L.HEAVY&&!strong){ctx.why='heavy';return false;}
    const t=nb(lv,s.op[c],d); if(!terrOK(lv,s,t,false,gA,gB)){ctx.why='blocked';return false;} const j=solidAt(lv,s,t,c); if(j>=0&&!set.has(j)){ctx.why='blocked';return false;} } return true; }
function pushCluster(ctx,set,strong){ const {lv,s,d}=ctx; if(!clusterOK(ctx,set,strong))return false; for(const c of set) if(nb(lv,s.op[c],d)===s.hp){ctx.why='blocked';return false;} const l=[...set]; for(const c of l) mv(ctx,c,nb(lv,s.op[c],d)); return true; }
function stickyHero(ctx){ const {lv,s,d}=ctx, seed=[];
  for(let k=0;k<4;k++){ const n=nb(lv,s.hp,k); if(n<0)continue; const j=solidAt(lv,s,n,-1); if(j>=0)seed.push(j); }
  const set=cluster(lv,s,seed), t=nb(lv,s.hp,d);
  const under=solidAt(lv,s,s.hp,-1); if(under>=0) set.delete(under);
  // 铆死的东西粘不动：不参与
  for(const c of [...set]) if(lv.fixed[c]) set.delete(c);
  if(t<0||!terrOK(lv,s,t,false,ctx.gA,ctx.gB)){ heroCan(ctx,t,L.STICKY); return; }
  const j=solidAt(lv,s,t,-1);
  if(j>=0&&!set.has(j)&&!raft(lv,s,j)){ ctx.why=lv.fixed[j]?'hands':'blocked'; return; }
  if(isWater(lv,t)){ if(!(j>=0&&raft(lv,s,j))){ ctx.why='water'; return; } set.delete(j); }
  if(!clusterOK(ctx,set,false)) return;
  for(const c of set) mv(ctx,c,nb(lv,s.op[c],d)); mv(ctx,-1,t); }
function aliveMove(ctx,i){ const {lv,s,d,ev,gA,gB}=ctx, t=nb(lv,s.op[i],d); if(!terrOK(lv,s,t,false,gA,gB))return;
  if(t===s.hp){ if(heroEff(s)===L.EXIT){ ev.push({k:'left',i,to:t}); s.op[i]=-1; ctx.moved=true; } return; }
  const j=solidAt(lv,s,t,i);
  if(j>=0){ if(eff(s,s.ol[j])===L.EXIT){ ev.push({k:'left',i,to:t}); s.op[i]=-1; ctx.moved=true; return; }
    const w=ctx.why; if(raft(lv,s,j)||aliveObj(lv,s,j)||nb(lv,t,d)===s.hp||!push(ctx,j,false)){ ctx.why=w; return; } }
  else if(isWater(lv,t)) return;
  mv(ctx,i,t); }

function doSwap(lv,s,ev){
  const t=nb(lv,s.hp,s.hd); const i=t<0?-1:objAt(lv,s,t);
  if(i<0) return {s:null,ev,why:'nothing'};
  if(lv.fixed[i]) return {s:null,ev,why:'rivet'};
  if(s.hl===0&&s.ol[i]===0) return {s:null,ev,why:'blank'};
  const a=s.hl; s.hl=s.ol[i]; s.ol[i]=a; ev.push({k:'swap',i,got:s.hl,gave:a});
  const bad=settle(lv,s,ev); if(bad) return {s:null,ev:[],why:bad};
  return {s,ev};
}
/* 结算：下沉、坠落、燃烧、融冰；返回非空字符串表示这一步对主角不安全 */
function settle(lv,s,ev){
  const he=heroEff(s), ht=terr(lv,s,s.hp);
  for(let i=0;i<lv.n;i++){ const p=s.op[i]; if(p<0)continue; const e=eff(s,s.ol[i]);
    if(isWater(lv,p)&&e!==L.FLOATS&&e!==L.GHOST){ if(p===s.hp&&he!==L.FLOATS) return 'unsafe'; ev.push({k:'sink',i,at:p}); s.op[i]=-1; }
    else if(terr(lv,s,p)===T.TRAP&&e===L.HEAVY){ ev.push({k:'fall',i,at:p}); s.op[i]=-1; }
    else if(terr(lv,s,p)===T.DRY&&e!==L.GHOST) return 'unsafe'; }
  if(ht===T.DRY&&he!==L.GHOST) return 'unsafe';
  if(ht===T.TRAP&&he===L.HEAVY) return 'unsafe';
  if(isWater(lv,s.hp)&&he!==L.FLOATS){ const r=solidAt(lv,s,s.hp,-1); if(r<0||!raft(lv,s,r)) return 'unsafe'; }
  if(he!==L.GHOST){ const r=solidAt(lv,s,s.hp,-1); if(r>=0&&!raft(lv,s,r)) return 'unsafe'; }
  for(let i=0;i<lv.n;i++) if(s.op[i]>=0) for(let j=i+1;j<lv.n;j++) if(s.op[j]===s.op[i]&&eff(s,s.ol[i])!==L.GHOST&&eff(s,s.ol[j])!==L.GHOST) return 'unsafe';
  // 发烫：先收集再结算
  const hot=[]; if(he===L.HOT)hot.push(s.hp); for(let i=0;i<lv.n;i++)if(s.op[i]>=0&&eff(s,s.ol[i])===L.HOT)hot.push(s.op[i]);
  if(hot.length){ const burn=[]; for(const p of hot)for(let d=0;d<4;d++){ const n=nb(lv,p,d); if(n<0)continue;
      if(lv.cell[n]===T.ICE){ const b=1<<lv.iceIdx.get(n); if(!(s.melt&b)){ s.melt|=b; ev.push({k:'melt',at:n}); } }
      for(let i=0;i<lv.n;i++) if(s.op[i]===n&&s.ol[i]===0&&!burn.includes(i)) burn.push(i); }
    for(const i of burn){ ev.push({k:'burn',i,at:s.op[i]}); s.op[i]=-1; } }
  return null;
}
/* 广度优先求解：返回最短操作序列。maxN 限状态数 */
export function solve(lv,st,maxN=200000,opt={}){
  const seen=new Map(), q=[st], par=[-1], how=[-1]; seen.set(key(lv,st),0);
  for(let h=0;h<q.length;h++){
    if(q.length>maxN) return {sol:null,n:q.length,over:true};
    const s=q[h];
    for(let a=0;a<5;a++){ if(opt.noSwap&&a===4)continue; const r=act(lv,s,a); if(!r.s)continue;
      if(opt.ban&&opt.ban(s,r,a)) continue;
      if(r.s.won){ const sol=[a]; let c=h; while(par[c]>=0){ sol.push(how[c]); c=par[c]; } return {sol:sol.reverse(),n:q.length}; }
      const k=key(lv,r.s); if(seen.has(k))continue; seen.set(k,q.length); q.push(r.s); par.push(h); how.push(a); }
  }
  return {sol:null,n:q.length};
}
export function toDef(lv,s){ // 供编辑器与测试
  const map=[]; for(let y=0;y<lv.h;y++){ let r=''; for(let x=0;x<lv.w;x++) r+=TCODE[lv.cell[y*lv.w+x]]; map.push(r); }
  return {map,objs:s.op.map((p,i)=>`${p%lv.w},${p/lv.w|0},${lv.fixed[i]?'X':s.ol[i]?LCODE[s.ol[i]]:'o'}`),hero:`${s.hp%lv.w},${s.hp/lv.w|0},${s.hl?LCODE[s.hl]:'o'},${s.hd}`};
}
