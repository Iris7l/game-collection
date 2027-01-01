import { ENEMIES, TOWERS, DIFFS, RUMORS, BADGES, HERO, MODES } from './data.js';

export const DT = 1/30;
const hyp = Math.hypot;

// ---------- 路径 ----------
export function buildPath(pts){
  const P=[]; const n=pts.length;
  const g=i=>pts[Math.max(0,Math.min(n-1,i))];
  for(let i=0;i<n-1;i++){ const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
    for(let k=0;k<16;k++){ const t=k/16,t2=t*t,t3=t2*t;
      const f=j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(-a[j]+3*b[j]-3*c[j]+d[j])*t3);
      P.push([f(0),f(1)]); } }
  P.push(pts[n-1].slice());
  const L=[0]; for(let i=1;i<P.length;i++) L.push(L[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return {P,L,len:L[L.length-1]};
}
export function at(path,d,out={}){
  const {P,L}=path; if(d<=0){ out.x=P[0][0];out.z=P[0][1];out.a=Math.atan2(P[1][0]-P[0][0],P[1][1]-P[0][1]);return out; }
  if(d>=path.len) d=path.len-.001;
  let lo=0,hi=L.length-1; while(hi-lo>1){const m=(lo+hi)>>1; if(L[m]<=d)lo=m; else hi=m;}
  const t=(d-L[lo])/(L[hi]-L[lo]);
  out.x=P[lo][0]+(P[hi][0]-P[lo][0])*t; out.z=P[lo][1]+(P[hi][1]-P[lo][1])*t;
  out.a=Math.atan2(P[hi][0]-P[lo][0],P[hi][1]-P[lo][1]); return out;
}
export function nearest(path,x,z){ let b=1e9,bd=0; const {P,L}=path;
  for(let i=0;i<P.length;i++){const q=(P[i][0]-x)**2+(P[i][1]-z)**2; if(q<b){b=q;bd=L[i];}} return {d:bd,dist:Math.sqrt(b)}; }

// ---------- 波次 ----------
// 先定每波敌人的总胆量，再从本图敌人池里按主题凑满
export const waveBudget = w => 150*Math.pow(1.135,Math.min(w,24)-1)*Math.pow(1.085,Math.max(0,w-24)) + 55*w;
const UNLOCK={hiker:1,jogger:2,influencer:3,kayaker:4,drone:5,cart:7,guide:8,bbq:10,ghillie:7,rv:13,mib:14,balloon:16,bus:24};
const THEMES=[ ['hiker','kayaker','guide'],['jogger','cart','influencer'],['drone','hiker','balloon'],['ghillie','jogger','influencer'],['bbq','guide','kayaker'],['rv','cart','hiker'],['mib','ghillie','drone'],['influencer','guide','bbq'],['bus','mib','jogger'] ];
const unitHP=k=>{const e=ENEMIES[k];let h=(e.hp+(e.shield||0)*1.3)*(1+(e.armor||0)*.6+(e.mres||0)*.5); for(const c of e.kids||[])h+=unitHP(c)*.7; return h;};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export function parseWave(str){ // "hiker*6@1+drone*3" 同时；"," 顺序
  const out=[]; let t0=0;
  for(const seq of str.split(',')){ let end=t0; for(const p of seq.split('+')){ const m=p.match(/(\w+?)(?:\*(\d+))?(?:@([\d.]+))?$/); const n=+(m[2]||1),g=+(m[3]||1.6);
      out.push({k:m[1],n,gap:g,t0}); end=Math.max(end,t0+n*g);} t0=end+2; }
  return out;
}
export function makeWave(map,w){
  if(map.boss[w]) { const b=parseWave(map.boss[w]); const e=composeWave(map,w,.45); return [...b,...e.map(g=>({...g,t0:g.t0+3}))]; }
  if(map.fixed[w-1]) return parseWave(map.fixed[w-1]);
  if(w>map.waves && w%10===0){ const bs=['tvvan','dozer','blimp']; const n=1+Math.floor((w-map.waves)/20); return [{k:bs[(w/10)%3|0],n,gap:9,t0:0},...composeWave(map,w,.6)]; }
  return composeWave(map,w,1);
}
function composeWave(map,w,f){
  const r=rng(w*7919+map.id.charCodeAt(0)*131+map.id.length*17); let B=waveBudget(w)*f;
  const ok=k=>map.pool.includes(k)&&w>=UNLOCK[k];
  let th=THEMES.filter(t=>ok(t[0])); let t=th[Math.floor(r()*th.length)].filter(ok);
  // 新敌人登场的那一波让它当主角
  const debut=Object.keys(UNLOCK).find(k=>ok(k)&&UNLOCK[k]===w&&!map.fixed.join().includes(k)); if(debut) t=[debut,...t.filter(x=>x!==debut)].slice(0,3);
  const share=t.length===3?[.5,.3,.2]:t.length===2?[.65,.35]:[1]; const out=[]; let start=0;
  t.forEach((k,i)=>{ let n=Math.max(1,Math.round(B*share[i]/unitHP(k))); n=Math.min(n,k==='influencer'?46:34);
    const e=ENEMIES[k]; const slow=e.veh?2.6:1; const gap=Math.max(e.veh?1.5:.28,Math.min(1.3*slow,(13+w*.25)/n)); 
    const t0=start+r()*2; out.push({k,n,gap,t0}); start+=(r()<.5?0:n*gap*.45); });
  return out;
}
export const waveTotals=wave=>{const m={};for(const g of wave)m[g.k]=(m[g.k]||0)+g.n;return m;};

// ---------- 主状态 ----------
export class Sim{
  constructor(map,diff='normal',badges=[],seed=1,{mode='',allowed=null}={}){
    this.seed=seed; this.badges=badges; this.mode=mode; this.allowed=allowed?[...allowed]:Object.keys(TOWERS);
    this.map=map; this.diffId=diff; this.diff=DIFFS[diff]; this.rand=rng(seed*2654435761+7);
    this.paths=map.paths.map(buildPath); this.time=0; this.wave=0; this.active=false; this.endless=false; this.over=null;
    this.enemies=[]; this.towers=[]; this.shots=[]; this.units=[]; this.logs=[]; this.spawns=[]; this.ev=[]; this.nid=1;
    this.g={phys:1,mind:1,range:1,rate:1,cost:1,gold:1,espeed:1,veh:1,air:1,hero:1,cd:1,react:1,dot:1,pants:1,early:1,crit:0,sell:.75,rumorN:3,t:{}};
    this.cash=map.cash; this.maxLives=this.lives=this.diff.lives; this.rumors=[]; this.offer=null;
    this.stats={leaks:{},leakWave:{},kills:0,react:{},spent:0}; this.trainT=map.rail?20:0; this.avCd=0;
    const e=at(this.paths[0],this.paths[0].len*.72); 
    this.hero={x:e.x,z:e.z,tx:e.x,tz:e.z,hp:1,max:1,dead:0,cd:{roar:0,log:0,ufo:0},lvl:1,xp:0,atk:0,a:0,blk:[],id:0,hurt:0,moving:false};
    for(const id of badges){const b=BADGES.find(b=>b.id===id); b&&b.f(this.g,this);} 
    if(mode&&MODES[mode]) MODES[mode].f(this.g,this);
    this.heroRefresh(); this.hero.hp=this.hero.max; this.nextT=0; this.waveCache={};
  }
  emit(t,o){ this.ev.push({t,...o}); }
  heroRefresh(){ const h=this.hero,r=h.hp/h.max; h.max=HERO.hp*this.g.hero*(1+.16*(h.lvl-1)); h.dmg=HERO.dmg*this.g.hero*(1+.22*(h.lvl-1)); h.hp=h.max*r; }
  waveAt(w){ return this.waveCache[w]||(this.waveCache[w]=makeWave(this.map,w)); }

  // ---- 建造 ----
  cost(c,x,z,isUp){ let k=this.g.cost; if(isUp&&x!==undefined) k*=1-this.auraMax('disc',x,z); return Math.round(c*k/5)*5; }
  auraMax(key,x,z){ let m=0; for(const t of this.towers) if(t.s[key]&&hyp(t.x-x,t.z-z)<=t.s.range+.01) m=Math.max(m,t.s[key]); return m; }
  inWater(x,z,pad=0){ for(const w of this.map.water||[]) if(((x-w[0])/(w[2]+pad))**2+((z-w[1])/(w[3]+pad))**2<1) return true; return false; }
  canPlace(k,x,z){
    if(x<-14.2||x>14.2||z<-7.3||z>7.1) return false;
    const T=TOWERS[k]; if(!this.allowed.includes(k)) return false;
    if(this.inWater(x,z,.35)&&!(T.water&&this.inWater(x,z,-.5))) return false;
    for(const p of this.paths) if(nearest(p,x,z).dist<1.28) return false;
    if(hyp(x-14.6,z-this.paths[0].P.at(-1)[1])<2) return false;
    for(const r of this.map.rocks||[]) if(hyp(r[0]-x,r[1]-z)<r[2]+.55) return false;
    if(this.map.rail&&Math.abs(x-this.map.rail.x)<1.15) return false;
    for(const p of this.map.pylons||[]) if(hyp(p[0]-x,p[1]-z)<.85) return false;
    for(const t of this.towers) if(hyp(t.x-x,t.z-z)<1.32) return false;
    return !(T.limit&&this.towers.filter(t=>t.k===k).length>=T.limit);
  }
  build(k,x,z){
    const c=this.cost(TOWERS[k].cost); if(this.cash<c||!this.canPlace(k,x,z)) return null;
    this.cash-=c; this.stats.spent+=c;
    const t={id:this.nid++,k,x,z,up:[0,0,0],spent:c,cd:0,a:0,mode:'first',kills:0,dealt:0,n:0,stun:0,s:null,ramp:{},tsu:4,omen:4,fire:0,earned:0}; this.towers.push(t);
    if(TOWERS[k].kind==='den'){ // 集合点：最近的路面
      let b=null; for(const p of this.paths){const q=nearest(p,x,z); if(!b||q.dist<b.dist) b={...q,p};} const w=at(b.p,b.d); t.rx=w.x;t.rz=w.z; }
    this.recalc(t); this.emit('build',{tower:t}); return t;
  }
  recalc(t){ const s={...TOWERS[t.k].base}; TOWERS[t.k].paths.forEach((p,i)=>{for(let j=0;j<t.up[i];j++)p.t[j].f(s);});
    s.range*=this.g.range; t.s=s; if(TOWERS[t.k].kind==='den') this.syncUnits(t); }
  recalcAll(){ this.towers.forEach(t=>this.recalc(t)); }
  // 规则：最多动两条路线，且只有一条能升过二级
  canUp(t,i){ if(t.up[i]>=4) return 'max'; const o=t.up.filter((_,j)=>j!==i);
    if(t.up[i]===0&&o.filter(v=>v>0).length>=2) return 'lock'; if(t.up[i]>=2&&o.some(v=>v>2)) return 'lock'; return 'ok'; }
  upCost(t,i){ return this.cost(TOWERS[t.k].paths[i].t[t.up[i]].c,t.x,t.z,true); }
  upgrade(t,i){ if(this.canUp(t,i)!=='ok') return false; const c=this.upCost(t,i); if(this.cash<c) return false;
    this.cash-=c; this.stats.spent+=c; t.spent+=c; t.up[i]++; this.recalc(t); this.emit('upgrade',{tower:t}); return true; }
  sellValue(t){ return Math.round(t.spent*this.g.sell/5)*5; }
  sell(t){ this.cash+=this.sellValue(t); this.towers.splice(this.towers.indexOf(t),1); for(const u of this.units) if(u.den===t) this.dropUnit(u); this.units=this.units.filter(u=>u.den!==t); this.emit('sell',{tower:t}); }
  setRally(t,x,z){ let b=null; for(const p of this.paths){const q=nearest(p,x,z); if(!b||q.dist<b.dist) b={...q,p};} const w=at(b.p,b.d); if(hyp(w.x-t.x,w.z-t.z)>t.s.range+.4) return false; t.rx=w.x;t.rz=w.z; return true; }
  syncUnits(t){ const mine=this.units.filter(u=>u.den===t); for(let i=mine.length;i<t.s.count;i++) this.units.push({id:this.nid++,den:t,i,x:t.x,z:t.z+.5,hp:1,max:1,dead:0,atk:0,blk:[],a:0,fresh:1});
    for(const u of this.units) if(u.den===t){const m=t.s.uhp*this.g.pants; const r=u.hp/u.max; u.max=m; u.hp=u.fresh?m:m*r; u.fresh=0;} }
  dropUnit(u){ for(const e of u.blk) if(e.by===u) e.by=null; u.blk=[]; }

  // ---- 波次 ----
  earlyBonus(){ return this.wave>0&&!this.over&&!this.offer?Math.round((8+Math.max(0,this.nextT>99?0:this.nextT)*1.1)*this.g.early):0; }
  canCall(){ return !this.over&&!this.offer&&this.spawns.length===0&&(this.endless||this.wave<this.map.waves); }
  callWave(){
    if(!this.canCall()) return false; const b=this.active||this.nextT>0?this.earlyBonus():0; if(b){this.cash+=b; this.emit('early',{v:b});
      for(const k in this.hero.cd) this.hero.cd[k]=Math.max(0,this.hero.cd[k]-Math.min(24,this.nextT)*.5);} 
    this.wave++; const wv=this.waveAt(this.wave); this.active=true; this.nextT=0; this.waveDoneFlag=false; this.pend=this.pend||[];
    const P=this.paths.length; const op=[0]; if(P>1&&this.wave>=(this.map.path2From||1)) op.push(1); if(P>2&&this.wave>=(this.map.path3From||1)) op.push(2);
    let c=0; for(const g of wv) for(let i=0;i<g.n;i++) this.spawns.push({t:this.time+g.t0+i*g.gap,k:g.k,p:op[(c++)%op.length],w:this.wave});
    this.spawns.sort((a,b)=>a.t-b.t); this.emit('wave',{w:this.wave,wave:wv}); return true;
  }
  hpMul(w){ return this.diff.hp*(1+.012*Math.max(0,w-8)+(w>25?.03*(w-25):0)+(w>this.map.waves?Math.pow(1.055,w-this.map.waves)-1:0)); }
  spawn(k,p,w,d=0,off){ const E=ENEMIES[k]; const m=this.hpMul(w); const hp=E.hp*m;
    const e={id:this.nid++,k,E,p,d,w,off:off??(this.rand()-.5)*(E.boss||k==='bus'||k==='rv'?0:.75),hp,max:hp,sh:(E.shield||0)*m,shMax:(E.shield||0)*m,x:0,z:0,a:0,
      slow:0,slowT:0,wet:0,burn:0,burnT:0,burnTk:0,frz:0,stun:0,fear:0,spore:0,sporeT:0,sporeS:0,mark:0,markT:0,soak:0,rust:0,by:null,atk:0,cd:6,lift:0,hitT:0,src:null,seen:false,ph:this.rand()*6.28};
    at(this.paths[p],d,e); this.enemies.push(e); return e; }

  // ---- 伤害 ----
  hurt(e,dmg,type,src,o={}){
    if(e.dead||e.lift>0&&!o.ufo) return 0; const E=e.E,g=this.g; let m=1;
    if(type==='phys'){ m*=g.phys; if(!o.dot){ let ar=(E.armor||0)*(1-(o.ap||0)); if(e.rust>0) ar=0; m*=1-ar; } }
    else { m*=g.mind; if(E.mres) m*=1-E.mres*(1-(o.ap||0)); }
    if(E.veh) m*=g.veh*(o.big||1); if(E.air) m*=g.air*(o.antiair||1);
    if(e.markT>0) m*=1+e.mark; if(e.wet>0&&e.soak) m*=1+e.soak; if(e.frz>0&&o.brittle) m*=1+o.brittle; if(src&&src.k&&g.t[src.k]) m*=g.t[src.k];
    if(src&&src.k){ const b=src.buff||0; m*=1+b; }
    let crit=false; const cr=(o.crit||0); if(cr&&this.rand()<cr){m*=5;crit=true;} else if(g.crit&&!o.dot&&this.rand()<g.crit){m*=2;crit=true;}
    let v=dmg*m; const tot=v;
    if(e.sh>0){ const f=type==='phys'&&!o.dot?.55:1; const s=Math.min(e.sh,v*f); e.sh-=s; v-=s/f; if(e.sh<=0) this.emit('shield',{e}); if(v<=0){ if(src)src.dealt=(src.dealt||0)+tot; e.hitT=.12; return tot; } }
    e.hp-=v; if(!o.dot) e.hitT=.12; if(src) src.dealt=(src.dealt||0)+Math.min(v,v+e.hp);
    if(crit) this.emit('crit',{x:e.x,z:e.z,v:Math.round(tot)});
    if(e.hp<=0) this.kill(e,src); return tot;
  }
  kill(e,src){ if(e.dead) return; e.dead=1; if(e.by){const i=e.by.blk.indexOf(e); if(i>=0)e.by.blk.splice(i,1);} 
    let gold=e.E.gold*this.diff.gold*this.g.gold*(e.w>this.map.waves?.55:e.w>24?.75:1); const l=this.auraMax('loot',e.x,e.z); if(l){gold*=1+l;} gold=Math.max(1,Math.round(gold)); this.cash+=gold; this.stats.kills++; if(src)src.kills=(src.kills||0)+1;
    this.gainXp(e.E.gold);
    this.emit('kill',{e,gold}); if(e.E.kids){ let i=0; const n=e.E.kids.length; for(const k of e.E.kids){ const c=this.spawn(k,e.p,e.w,Math.max(0,e.d-(i-n/2)*.35),(this.rand()-.5)*.9); c.stun=.35; i++; } }
  }
  gainXp(v){ const h=this.hero; h.xp+=v; let need=60*Math.pow(1.5,h.lvl-1); while(h.xp>=need&&h.lvl<12){h.xp-=need;h.lvl++;this.heroRefresh();h.hp=Math.min(h.max,h.hp+h.max*.3);this.emit('lvl',{lvl:h.lvl});need=60*Math.pow(1.5,h.lvl-1);} h.need=need; }
  visible(e,see){ if(e.lift>0||e.d<1.2) return false; const fog=this.map.fog&&!e.E.air&&this.map.fog.some(f=>hyp(f[0]-e.x,f[1]-e.z)<f[2]); return !(e.E.hidden||fog)||see; }
  cc(e){ return e.E.steady||e.E.boss; }
  applySlow(e,f,t,deep){ if(this.cc(e)&&!deep) return; if(this.cc(e)) f*=.55; if(e.E.veh) f*=.7; if(f>=e.slow||e.slowT<=0){e.slow=f;} e.slowT=Math.max(e.slowT,t); }
  react(n){ this.stats.react[n]=(this.stats.react[n]||0)+1; }
  freeze(e,t){ if(e.E.boss) t*=.25; else if(e.E.veh) t*=.5; if(e.E.steady) t*=.4; if(e.frzCd>0) return; e.frz=Math.max(e.frz,t); e.frzCd=t+1.4; this.emit('freeze',{e}); }
  stun(e,t){ if(e.E.boss) t*=.25; if(e.E.steady) t*=.4; if(e.stunCd>0) return; e.stun=Math.max(e.stun,t); e.stunCd=t+.5; }
  fear(e,t){ if(this.cc(e)||e.E.veh||e.fearCd>0) return; e.fear=t; e.fearCd=t+5; if(e.by){const i=e.by.blk.indexOf(e); if(i>=0)e.by.blk.splice(i,1); e.by=null;} this.emit('fear',{e}); }
  knock(e,k){ if(this.cc(e)||e.by) return; if(e.E.veh) k*=.35; if(e.knCd>0) k*=.35; e.knCd=.8; e.kn=(e.kn||0)+k; }
  onHit(e,s,src){ // 附带效果与元素连锁
    if(e.dead) return;
    if(s.wet){ e.wet=Math.max(e.wet,s.wet); if(e.burnT>0){e.burnT=0;} if(s.soak) e.soak=s.soak; }
    if(s.slow) this.applySlow(e,s.slow,s.slowT||1.5,s.deep); if(s.knock) this.knock(e,s.knock); if(s.stun) this.stun(e,s.stun);
    if(s.rust) e.rust=s.rust; if(s.mark){e.mark=Math.max(e.markT>0?e.mark:0,s.mark);e.markT=4;} if(s.noheal) e.noheal=4;
    if(s.fire){ if(e.wet>0) e.wet=Math.max(0,e.wet-.25); else { e.burn=Math.max(e.burnT>0?e.burn:0,s.burn); e.burnT=Math.max(e.burnT,s.burnT); e.src=src; e.spread=s.spread; }
      if(e.sporeT>0) this.explode(e,src); if(s.scare&&this.rand()<s.scare*.2) this.fear(e,1.1); }
  }
  explode(e,src){ const p=e.spore,b=e.boom||1; e.sporeT=0; e.spore=0; this.react('爆燃'); this.emit('boom',{x:e.x,z:e.z,r:2,c:'spore'});
    this.splash(e.x,e.z,2,(28+p*3.2)*b*this.g.react*this.g.dot,'phys',e.sporeSrc||src,{ap:1},1); }
  splash(x,z,r,dmg,type,src,o={},air=0,cb){ for(const e of [...this.enemies]){ if(e.dead||(!air&&e.E.air)) continue; const d=hyp(e.x-x,e.z-z); if(d<r+(e.E.veh?.5:.15)){ this.hurt(e,dmg*(d<r*.55?1:.7),type,src,o); cb&&cb(e); } } }
  targets(t,n,air){ const s=t.s,L=[]; for(const e of this.enemies){ if(e.dead||(e.E.air&&!air)) continue; const d=hyp(e.x-t.x,e.z-t.z); if(d>s.range+(e.E.veh?.4:0)||!this.visible(e,t.see)) continue; L.push([e,d]); }
    if(!L.length) return []; const rem=e=>this.paths[e.p].len-e.d; const M={first:(a,b)=>rem(a[0])-rem(b[0]),last:(a,b)=>rem(b[0])-rem(a[0]),strong:(a,b)=>b[0].hp+b[0].sh-a[0].hp-a[0].sh||rem(a[0])-rem(b[0]),near:(a,b)=>a[1]-b[1]};
    L.sort(M[t.mode]); return L.slice(0,n).map(a=>a[0]); }

  // ---- 塔 ----
  stepTower(t,dt){ const s=t.s,K=TOWERS[t.k].kind; if(K==='bank'||K==='den') return;
    t.see=s.see||t.lent; if(t.stun>0){t.stun-=dt;return;} const rate=s.rate*this.g.rate*(1+(t.haste||0))*(t.pyl?1.3:1); t.cd-=dt;
    if(s.tsunami){ t.tsu-=dt; if(t.tsu<=0){ const L=this.targets(t,99,1); if(L.length){ t.tsu=s.tsunami; this.emit('tsunami',{tw:t}); for(const e of L){ e.wet=6; if(s.soak)e.soak=s.soak; this.hurt(e,s.dmg*1.5,'phys',t); if(!this.cc(e)&&!e.by) e.kn=(e.kn||0)+(e.E.veh?1.6:4); } } } }
    if(s.omen){ t.omen-=dt; if(t.omen<=0){ const L=this.targets(t,99,1); if(L.length>2){ t.omen=s.omen; this.emit('omen',{tw:t}); for(const e of L){ this.hurt(e,s.dmg,'mind',t); this.fear(e,2.2);} } } }
    if(K==='beam'){ const L=this.targets(t,s.multi,1); const keep={}; t.beam=L.map(e=>e.id); 
      for(const e of L){ const r=Math.min(1,(t.ramp[e.id]||0)+dt/s.rampT*rate); keep[e.id]=r; this.hurt(e,s.dmg*rate*(1+(s.ramp-1)*r)*dt,'mind',t,{ap:s.ap,big:s.big,dot:1});
        e.hitT=Math.max(e.hitT,.05); t.a=Math.atan2(e.x-t.x,e.z-t.z); if(s.ap&&s.see) e.rust=Math.max(e.rust,0);
        if(s.spore){ const f=q=>{ q.spore=Math.max(q.sporeT>0?q.spore:0,s.spore); q.sporeT=4; q.sporeS=s.sporeSlow||0; q.sporeSrc=t; q.boom=s.boom; }; f(e); if(s.sporeR) for(const q of this.enemies) if(hyp(q.x-e.x,q.z-e.z)<s.sporeR) f(q); } }
      t.ramp=keep; t.firing=L.length>0; return; }
    if(K==='cone'){ const L=this.targets(t,1,1); t.firing=L.length>0; if(!L.length) return; const want=Math.atan2(L[0].x-t.x,L[0].z-t.z); t.a=want; if(t.cd>0) return; t.cd=1/rate;
      for(const e of [...this.enemies]){ if(e.dead||!this.visible(e,t.see)) continue; const d=hyp(e.x-t.x,e.z-t.z); if(d>s.range+.3) continue; let da=Math.atan2(e.x-t.x,e.z-t.z)-want; da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da))); if(da>s.arc&&d>.6) continue; this.hurt(e,s.dmg,'phys',t,{ap:s.ap}); this.onHit(e,s,t); }
      return; }
    if(t.cd>0) return; const L=this.targets(t,K==='chain'||K==='lob'?1:s.multi,s.air); if(!L.length){t.cd=0;return;}
    t.cd+=1/rate; if(t.cd<0)t.cd=1/rate; t.n++; t.a=Math.atan2(L[0].x-t.x,L[0].z-t.z); this.emit('fire',{tower:t,e:L[0]});
    if(K==='shot'){ for(let i=0;i<s.multi;i++){ const e=L[i%L.length]; this.shots.push({id:this.nid++,k:t.k,t,s,e,x:t.x,z:t.z,y:1.5,sp:s.pspeed,b:s.bounce||0,hit:[],i,delay:i>=L.length?i*.05:0,life:4}); } }
    else if(K==='lob'){ const e=L[0]; const T=Math.max(.45,hyp(e.x-t.x,e.z-t.z)/s.pspeed); const q=at(this.paths[e.p],e.d+(this.eSpeed(e)*(e.by?0:1))*T); this.shots.push({id:this.nid++,k:'yeti',t,s,x0:t.x,z0:t.z,x1:q.x,z1:q.z,x:t.x,z:t.z,y:2,T,u:0,lob:1,n:t.n}); }
    else if(K==='spray'){ for(const e of L){ this.emit('spray',{tw:t,x:e.x,z:e.z,y:e.E.air?1.6:.5,r:s.splash}); this.splash(e.x,e.z,s.splash,s.dmg,'phys',t,{},1,q=>this.onHit(q,s,t)); } }
    else if(K==='chain') this.zap(t,L[0]);
  }
  zap(t,e0){ const s=t.s,hit=[e0],pts=[[t.x,t.z,1.6]]; let e=e0; let m=1;
    while(e){ pts.push([e.x,e.z,e.E.air?1.8:.7]); const wet=e.wet>0; const w=wet?1+.6*this.g.react:1; if(wet){this.react('导电');this.stun(e,.45*this.g.react);this.emit('conduct',{x:e.x,z:e.z});} const x=e.x,z=e.z;
      this.hurt(e,s.dmg*m*w,'mind',t,{big:s.big}); if(s.stun)this.stun(e,s.stun); if(s.blink&&!e.dead&&!this.cc(e)&&!e.E.veh&&this.rand()<s.blink){ e.kn=0; e.d=Math.max(1.5,e.d-7); if(e.by){const i=e.by.blk.indexOf(e);if(i>=0)e.by.blk.splice(i,1);e.by=null;} this.emit('blink',{x,z}); }
      if(hit.length>=s.chain) break; m*=s.grow?1+s.grow:.88; let b=null,bd=s.hop*(wet?1.4:1); for(const q of this.enemies){ if(q.dead||hit.includes(q)||!this.visible(q,t.see)) continue; const d=hyp(q.x-x,q.z-z); if(d<bd){bd=d;b=q;} } if(b)hit.push(b); e=b; }
    this.emit('zap',{pts,tw:t}); 
    if(s.storm&&t.n%s.storm===0){ this.emit('storm',{tw:t}); for(const q of this.targets(t,99,1)){ this.hurt(q,s.dmg*2.2*(q.wet>0?1.6:1),'mind',t); this.stun(q,.5);} }
  }
  stepShots(dt){ for(const p of this.shots){ if(p.delay>0){p.delay-=dt;continue;} const s=p.s;
      if(p.lob){ p.u+=dt/p.T; const u=Math.min(1,p.u); p.x=p.x0+(p.x1-p.x0)*u; p.z=p.z0+(p.z1-p.z0)*u; p.y=2+(p.sub?1.2:3.2)*4*u*(1-u)*.5-2*u;
        if(p.u>=1){ p.dead=1; const fz=s.freeze&&!p.sub&&(s.freezeAll||p.n%3===0); this.emit('boom',{x:p.x1,z:p.z1,r:p.r||s.splash,c:'snow'});
          this.splash(p.x1,p.z1,p.r||s.splash,s.dmg*(p.sub?.4:1),'phys',p.t,{brittle:s.brittle},0,e=>{ if(e.dead)return; if(e.wet>0){ e.wet=0; this.react('结冰'); this.freeze(e,.9*this.g.react*(s.freeze?1.5:1)); } else if(fz) this.freeze(e,s.freeze); this.onHit(e,s,p.t); });
          if(s.cluster&&!p.sub) for(let i=0;i<s.cluster;i++){ const a=i/s.cluster*6.283+this.rand(); this.shots.push({id:this.nid++,k:'coco',t:p.t,s,x0:p.x1,z0:p.z1,x1:p.x1+Math.cos(a)*1.7,z1:p.z1+Math.sin(a)*1.7,x:p.x1,z:p.z1,y:0,T:.4,u:0,lob:1,sub:1,r:.9}); } }
        continue; }
      p.life-=dt; if(p.life<=0){p.dead=1;continue;}
      if(p.e.dead||p.e.lift>0){ let b=null,bd=3.2; for(const q of this.enemies){ if(q.dead||p.hit.includes(q)||!this.visible(q,p.t.see)) continue; const d=hyp(q.x-p.x,q.z-p.z); if(d<bd){bd=d;b=q;} } if(!b){p.dead=1;continue;} p.e=b; }
      const e=p.e,ty=e.E.air?1.8:.7,dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz),st=p.sp*dt; p.y+=(ty-p.y)*Math.min(1,st/Math.max(d,.01)); p.a=Math.atan2(dx,dz);
      if(d<=st+.2){ const o={ap:s.ap,big:s.big,antiair:s.antiair,crit:s.crit}; if(s.splash){ this.emit('boom',{x:e.x,z:e.z,r:s.splash,c:p.k==='mothman'?'moth':'fire'}); this.splash(e.x,e.z,s.splash,s.dmg,s.type,p.t,o,1,q=>this.onHit(q,s,p.t)); } else { this.hurt(e,s.dmg,s.type,p.t,o); this.onHit(e,s,p.t); this.emit('hit',{x:e.x,z:e.z,y:ty,k:p.k}); }
        p.hit.push(e); if(p.b-->0){ let b=null,bd=3; for(const q of this.enemies){ if(q.dead||p.hit.includes(q)||!this.visible(q,p.t.see)) continue; const dd=hyp(q.x-p.x,q.z-p.z); if(dd<bd){bd=dd;b=q;} } if(b){p.e=b;p.life=2;} else p.dead=1; } else p.dead=1; }
      else { p.x+=dx/d*st; p.z+=dz/d*st; } }
    this.shots=this.shots.filter(p=>!p.dead); }

  // ---- 近战拦路（大脚与夜行裤共用） ----
  melee(u,dt,o){ u.blk=u.blk.filter(e=>!e.dead&&e.by===u&&e.fear<=0&&e.lift<=0);
    if(u.blk.length<o.block) for(const e of this.enemies){ if(u.blk.length>=o.block) break; if(e.dead||e.E.air||(e.E.veh)||e.by||e.fear>0||e.lift>0||e.d<1.5) continue; if(hyp(e.x-u.x,e.z-u.z)<o.range){ e.by=u; u.blk.push(e);} }
    u.atk-=dt; let tg=u.blk[0]; if(!tg&&(o.veh)) tg=this.enemies.find(e=>!e.dead&&!e.E.air&&e.lift<=0&&hyp(e.x-u.x,e.z-u.z)<o.range+(e.E.veh?.7:0));
    if(tg){ u.a=Math.atan2(tg.x-u.x,tg.z-u.z); if(u.atk<=0){ u.atk=1/o.rate; o.hit(tg); } } u.fight=!!tg; }
  hitUnit(u,d,e){ u.hp-=d; u.hurt=.15; if(u.thorn&&e) this.hurt(e,u.thorn,'phys',u.den||u); if(u.hp<=0&&!u.dead){ u.dead=u.rs; for(const q of u.blk) q.by=null; u.blk=[]; this.emit('down',{u}); } }
  move(u,x,z,sp,dt){ const dx=x-u.x,dz=z-u.z,d=hyp(dx,dz); if(d<.06){u.moving=false;return true;} const st=Math.min(d,sp*dt); u.x+=dx/d*st; u.z+=dz/d*st; u.a=Math.atan2(dx,dz); u.moving=true; return false; }
  stepHero(dt){ const h=this.hero; for(const k in h.cd) h.cd[k]=Math.max(0,h.cd[k]-dt); h.hurt=Math.max(0,h.hurt-dt); h.rs=HERO.respawn; 
    if(h.dead>0){ h.dead-=dt; if(h.dead<=0){h.dead=0;h.hp=h.max;this.emit('revive',{});} return; }
    if(hyp(h.tx-h.x,h.tz-h.z)>.08){ for(const e of h.blk) e.by=null; h.blk=[]; h.fight=false; this.move(h,h.tx,h.tz,HERO.speed,dt); return; } h.moving=false;
    this.melee(h,dt,{block:HERO.block,range:HERO.range,rate:HERO.rate,veh:1,hit:e=>{ this.emit('punch',{x:e.x,z:e.z}); this.splash(e.x,e.z,.7,h.dmg,'phys',h,{ap:.3}); }});
    if(!h.fight) h.hp=Math.min(h.max,h.hp+h.max*.035*dt); }
  heroMove(x,z){ if(this.hero.dead) return; this.hero.tx=Math.max(-14.5,Math.min(14.5,x)); this.hero.tz=Math.max(-7.4,Math.min(7.4,z)); }
  skill(k,x,z){ const h=this.hero,S=HERO.skills[k]; if(h.cd[k]>0||this.over||(k==='roar'&&h.dead)) return false; const pw=this.g.hero*(1+.24*(h.lvl-1));
    if(k==='roar'){ this.emit('roar',{x:h.x,z:h.z,r:S.r}); for(const e of [...this.enemies]) if(hyp(e.x-h.x,e.z-h.z)<S.r){ this.hurt(e,34*pw,'mind',h); if(!e.dead){this.stun(e,1.9); if(!e.by) this.fear(e,1.6);} } }
    else if(k==='log'){ let b=null; this.paths.forEach((p,i)=>{const q=nearest(p,x,z); if(!b||q.dist<b.dist) b={...q,i};}); if(b.dist>2) return false; this.logs.push({id:this.nid++,p:b.i,d:b.d,left:17,dmg:52*pw,hit:new Set(),x,z,a:0}); this.emit('log',{x,z}); }
    else if(k==='ufo'){ let n=0; for(const e of this.enemies) if(!e.dead&&!e.E.boss&&n<9&&hyp(e.x-x,e.z-z)<S.r){ n++; e.lift=2.6; if(e.by){const i=e.by.blk.indexOf(e);if(i>=0)e.by.blk.splice(i,1);e.by=null;} } if(!n) return false; this.emit('ufo',{x,z,r:S.r}); }
    h.cd[k]=S.cd*this.g.cd; return true; }
  avalanche(){ if(!this.map.avalanche||this.avCd>0) return false; this.avCd=this.map.avalanche.cd; this.emit('avalanche',{}); const w=Math.max(1,this.wave); for(const e of [...this.enemies]) if(!e.E.air&&e.z<1){ this.hurt(e,30+waveBudget(w)*.012,'phys',null,{ap:.5}); if(!e.dead) this.freeze(e,2.2);} return true; }

  eSpeed(e){ const E=e.E; let v=E.sp*this.g.espeed; if(e.slowT>0) v*=1-e.slow; if(e.sporeT>0&&e.sporeS) v*=1-e.sporeS*(this.cc(e)?.4:1); if(e.haste) v*=1.25; if(E.boss&&e.k==='dozer'&&e.hp<e.max*.5) v*=1.5;
    if(this.map.ice&&!E.air) for(const c of this.map.ice) if(hyp(e.x-c[0],e.z-c[1])<c[2]) {v*=1.45;break;} return v; }
  stepEnemies(dt){
    // 导游光环
    for(const e of this.enemies){ e.haste=0; e.heal=0; } for(const g of this.enemies) if(g.E.aura&&!g.dead&&g.stun<=0&&g.frz<=0) for(const e of this.enemies) if(e!==g&&!e.E.boss&&hyp(e.x-g.x,e.z-g.z)<2.4){ e.haste=1; e.heal=.035; }
    for(const e of [...this.enemies]){ if(e.dead) continue; const E=e.E;
      e.hitT=Math.max(0,e.hitT-dt); for(const k of ['slowT','wet','markT','rust','frzCd','stunCd','fearCd','knCd','noheal']) if(e[k]>0) e[k]-=dt; if(e.wet<=0) e.soak=0;
      if(e.lift>0){ e.lift-=dt; if(e.lift<=0){ e.lift=0; e.d=Math.max(1.5,e.d-13); e.stun=.8; at(this.paths[e.p],e.d,e); this.emit('drop',{x:e.x,z:e.z}); } continue; }
      if(e.burnT>0){ e.burnT-=dt; e.burnTk+=dt; if(e.burnTk>.5){ e.burnTk-=.5; this.hurt(e,e.burn*.5*this.g.dot,'phys',e.src,{dot:1}); if(e.dead) continue; if(e.spread) for(const q of this.enemies) if(!q.dead&&q.burnT<=0&&q.wet<=0&&hyp(q.x-e.x,q.z-e.z)<1){ q.burn=e.burn; q.burnT=2.5; q.src=e.src; if(q.sporeT>0) this.explode(q,e.src);} } }
      if(e.dead) continue;
      if(e.sporeT>0){ e.sporeT-=dt; e.spTk=(e.spTk||0)+dt; if(e.spTk>.5){ e.spTk-=.5; this.hurt(e,e.spore*.5*this.g.dot,'mind',e.sporeSrc,{dot:1}); if(e.dead) continue; } }
      if(e.heal&&!(e.noheal>0)) e.hp=Math.min(e.max,e.hp+e.max*e.heal*dt);
      if(e.kn>0){ const k=Math.min(e.kn,7*dt); e.kn-=k; e.d=Math.max(.5,e.d-k); }
      if(e.frz>0){ e.frz-=dt; }
      else if(e.stun>0){ e.stun-=dt; }
      else if(e.fear>0){ e.fear-=dt; e.d=Math.max(.5,e.d-E.sp*1.25*dt); }
      else if(e.by){ e.atk-=dt; if(e.atk<=0){ e.atk=1.15; this.hitUnit(e.by,(4+Math.sqrt(e.max)*.62)*(e.w>20?1+(e.w-20)*.03:1),e); } }
      else { e.d+=this.eSpeed(e)*dt; }
      if(E.boss) this.bossAct(e,dt);
      const P=this.paths[e.p]; at(P,e.d,e); if(e.fear>0) e.a+=Math.PI; const pa=e.a; e.x+=Math.cos(pa)*e.off; e.z-=Math.sin(pa)*e.off;
      if(e.d>=P.len-.05){ e.dead=1; const l=E.leak; this.lives-=l; this.stats.leaks[e.k]=(this.stats.leaks[e.k]||0)+1; (this.stats.leakWave[e.w]=this.stats.leakWave[e.w]||{})[e.k]=(this.stats.leakWave[e.w][e.k]||0)+1; this.emit('leak',{e,l}); if(e.by){const i=e.by.blk.indexOf(e);if(i>=0)e.by.blk.splice(i,1);} if(this.lives<=0&&!this.over){ this.lives=0; this.over='lose'; this.killer=e.k; this.emit('lose',{}); } } }
    this.enemies=this.enemies.filter(e=>!e.dead); }
  bossAct(e,dt){ e.cd-=dt; if(e.cd>0||e.d<2) return;
    if(e.k==='tvvan'){ e.cd=9; const L=this.towers.filter(t=>hyp(t.x-e.x,t.z-e.z)<4.5).sort((a,b)=>b.spent-a.spent).slice(0,3); L.forEach(t=>{t.stun=3.2;}); this.emit('spot',{e,L}); }
    else if(e.k==='blimp'){ e.cd=7; for(let i=0;i<5;i++) this.spawn('influencer',e.p,e.w,Math.max(1,e.d-i*.4)); this.emit('airdrop',{x:e.x,z:e.z}); }
    else if(e.k==='dozer'){ e.cd=8; this.emit('quake',{x:e.x,z:e.z}); for(const u of this.units) if(!u.dead&&hyp(u.x-e.x,u.z-e.z)<2) this.hitUnit(u,u.max*.6); if(!this.hero.dead&&hyp(this.hero.x-e.x,this.hero.z-e.z)<2) this.hitUnit(this.hero,this.hero.max*.35); } }
  stepUnits(dt){ for(const u of this.units){ const t=u.den,s=t.s; u.rs=s.respawn; u.thorn=s.thorn; u.hurt=Math.max(0,(u.hurt||0)-dt); if(u.dead>0){ u.dead-=dt; if(u.dead<=0){u.dead=0;u.hp=u.max;u.x=t.x;u.z=t.z+.5;} continue; }
      const n=s.count,a=u.i/n*6.283+.6,r=n>1?.5+(n>3?.2:0):0; const hx=t.rx+Math.cos(a)*r,hz=t.rz+Math.sin(a)*r*.8;
      if(!u.blk.length) { if(!this.move(u,hx,hz,3,dt)&&hyp(hx-u.x,hz-u.z)>.8) continue; }
      if(s.regen&&!u.blk.length) u.hp=Math.min(u.max,u.hp+u.max*s.regen*dt); else if(!u.blk.length) u.hp=Math.min(u.max,u.hp+u.max*.03*dt);
      this.melee(u,dt,{block:s.ublock,range:1,rate:s.urate*(1+(t.haste||0)),veh:s.uveh,hit:e=>{ let d=s.udmg*this.g.pants; if(s.uzap){ if(e.wet>0){d*=1.6;this.react('导电');} if(this.rand()<.25)this.stun(e,.4);} this.emit('punch',{x:e.x,z:e.z,s:1}); this.hurt(e,d,'phys',t); }}); } }

  step(){ const dt=DT; if(this.over||this.offer) return; this.time+=dt;
    while(this.spawns.length&&this.spawns[0].t<=this.time){ const q=this.spawns.shift(); this.spawn(q.k,q.p,q.w); }
    this.auraT=(this.auraT||0)-dt; if(this.auraT<=0){ this.auraT=.25; for(const t of this.towers){ t.haste=t.k==='raccoon'?0:this.auraMax('haste',t.x,t.z); t.buff=this.auraMax('buff',t.x,t.z); t.lent=this.auraMax('lend',t.x,t.z)>0; t.pyl=(this.map.pylons||[]).some(p=>hyp(p[0]-t.x,p[1]-t.z)<p[2]); } }
    if(this.avCd>0) this.avCd-=dt;
    if(this.map.rail&&(this.wave>0)){ this.trainT-=dt; if(this.trainT<=0){ this.trainT=this.map.rail.every; this.train={t:0}; this.emit('train',{}); } if(this.train){ const T=this.train; T.t+=dt; T.z=-12+(T.t-1.6)*16; if(T.t>1.6) for(const e of [...this.enemies]) if(!e.E.air&&!e.dead&&Math.abs(e.x-this.map.rail.x)<.75&&Math.abs(e.z-T.z)<2.2&&e.tr!==this.trainT0){ e.tr=this.trainT0; this.hurt(e,this.map.rail.dmg*(1+this.wave*.22),'phys',null,{ap:.6}); this.emit('punch',{x:e.x,z:e.z}); } if(T.z>16){this.train=null;this.trainT0=(this.trainT0||0)+1;} } }
    this.stepEnemies(dt); for(const t of this.towers) this.stepTower(t,dt); this.stepShots(dt); this.stepUnits(dt); this.stepHero(dt);
    for(const l of this.logs){ const v=6.5*dt; l.d-=v; l.left-=v; at(this.paths[l.p],l.d,l); for(const e of [...this.enemies]) if(!e.dead&&!e.E.air&&!l.hit.has(e.id)&&hyp(e.x-l.x,e.z-l.z)<1.05){ l.hit.add(e.id); this.hurt(e,l.dmg,'phys',this.hero,{ap:.4}); if(!e.dead){this.stun(e,.5); if(!this.cc(e)&&!e.by) e.kn=(e.kn||0)+(e.E.veh?.6:2);} this.emit('punch',{x:e.x,z:e.z}); } if(l.left<=0||l.d<1) l.dead=1; }
    this.logs=this.logs.filter(l=>!l.dead);
    this.enemies=this.enemies.filter(e=>!e.dead);
    if(this.active&&!this.spawns.length&&!this.enemies.length) this.endWave();
    if(!this.active&&this.nextT>0&&this.nextT<99&&!this.offer){ this.nextT-=dt; if(this.nextT<=0) this.callWave(); }
  }
  endWave(){ if(this.over) return; this.active=false; let inc=0; for(const t of this.towers) if(t.k==='raccoon'){ const v=Math.round(t.s.income*this.diff.gold*(this.wave>this.map.waves?.6:1)); inc+=v; t.earned+=v; this.emit('income',{tower:t,v}); if(t.s.mend) this.lives=Math.min(this.maxLives,this.lives+t.s.mend); }
    const b=Math.round((55+this.wave*6)*this.diff.gold); this.cash+=inc+b; this.emit('waveEnd',{w:this.wave,bonus:b,inc});
    if(this.wave===this.map.waves&&!this.endless){ this.over='win'; this.emit('win',{}); return; }
    this.nextT=this.mode==='rush'?9:24; if(this.wave%5===0) this.makeOffer(); }
  makeOffer(){ const have=this.rumors.map(r=>r); const pool=RUMORS.filter(r=>!have.includes(r.id)||['cash','mend','phys','mind','rate'].includes(r.id)); const o=[]; while(o.length<this.g.rumorN&&pool.length) o.push(pool.splice(Math.floor(this.rand()*pool.length),1)[0]); this.offer=o; this.emit('offer',{}); }
  pick(i){ const r=this.offer[i]; this.offer=null; this.rumors.push(r.id); r.f(this.g,this); this.recalcAll(); this.emit('rumor',{r}); }
  // 每波结束时存一份，用来续玩和倒回
  snap(){ const h=this.hero; return {v:1,map:this.map.id,diff:this.diffId,mode:this.mode,seed:this.seed,badges:this.badges,allowed:this.allowed,wave:this.wave,cash:this.cash,lives:this.lives,endless:this.endless,time:this.time,g:JSON.parse(JSON.stringify(this.g)),rumors:[...this.rumors],offer:this.offer?this.offer.map(r=>r.id):null,stats:JSON.parse(JSON.stringify(this.stats)),avCd:this.avCd,rewound:this.rewound||0,
    hero:{x:h.tx,z:h.tz,lvl:h.lvl,xp:h.xp,need:h.need},towers:this.towers.map(t=>({k:t.k,x:t.x,z:t.z,up:[...t.up],spent:t.spent,mode:t.mode,kills:t.kills,dealt:t.dealt,earned:t.earned,rx:t.rx,rz:t.rz}))}; }
  static load(map,d){ const s=new Sim(map,d.diff,[],d.seed,{allowed:d.allowed}); s.badges=d.badges; s.mode=d.mode; Object.assign(s,{wave:d.wave,cash:d.cash,lives:d.lives,endless:d.endless,time:d.time,rumors:[...d.rumors],avCd:d.avCd,rewound:d.rewound}); s.g=JSON.parse(JSON.stringify(d.g)); s.stats=JSON.parse(JSON.stringify(d.stats));
    const h=s.hero; Object.assign(h,{x:d.hero.x,z:d.hero.z,tx:d.hero.x,tz:d.hero.z,lvl:d.hero.lvl,xp:d.hero.xp,need:d.hero.need,hp:1,max:1}); s.heroRefresh(); h.hp=h.max; if(d.mode==='solo') h.dead=1e9;
    for(const q of d.towers){ const t={id:s.nid++,cd:0,a:0,n:0,stun:0,s:null,ramp:{},tsu:4,omen:4,fire:0,...q,up:[...q.up]}; s.towers.push(t); s.recalc(t); }
    s.offer=d.offer?d.offer.map(id=>RUMORS.find(r=>r.id===id)):null; s.nextT=s.wave>0?1e9:0; return s; }
  goEndless(){ this.over=null; this.endless=true; this.nextT=24; }
  starsFor(){ const f=this.lives/this.maxLives; return Math.min(this.rewound?2:3,f>=.9?3:f>=.5?2:1); }
}
