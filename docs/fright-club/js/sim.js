// 战斗模拟：固定步长、可重现、不依赖画面。画面只读取单位状态和 S.ev 里的事件。
import {UNITS,NPC,GENRES,ROLES} from './units.js';
import {ITEMS,AUGS,traitsOf} from './data.js';
export const COLS=7,ROWS=8,RH=.866,DT=1/30;
export const hx=(c,r)=>c+((r&1)?.5:0)-3.25,hy=r=>(r-3.5)*RH;
export function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const HPM=[1,1.8,3.24],ADM=[1,1.5,2.25],id=(c,r)=>r*COLS+c;
const NB=(()=>{const o=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const l=[];for(let R=0;R<ROWS;R++)for(let C=0;C<COLS;C++){const d=Math.hypot(hx(C,R)-hx(c,r),hy(R)-hy(r));if(d>.1&&d<1.1)l.push(id(C,R))}o.push(l)}return o})();
export const statsAt=(def,star)=>({hp:Math.round(def.st[0]*HPM[star-1]),ad:Math.round(def.st[1]*ADM[star-1])});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export class Sim{
 constructor(A,B,seed,opt={}){this.R=rng(seed);this.quiet=!!opt.quiet;this.ev=[];this.t=0;this.q=[];this.zones=[];this.units=[];this.occ=new Map();this.uid=1;this.done=null;this.T=[A,B];
  this.tr=[0,1].map(i=>this.T[i].traits||traitsOf(this.T[i].units,this.T[i]));this.ts=[{grave:0,sec:0},{grave:0,sec:0}];
  this.T.forEach((T,team)=>{for(const s of T.units){let c=s.c,r=s.r;if(team===0)r=4+r;else{r=3-r;c=6-c}this.add(s,team,c,r)}});
  this.setup()}
 lv(team,k){return this.tr[team][k]?.lv||0}
 add(s,team,c,r,extra){const def=UNITS[s.key]||NPC[s.key];if(this.occ.has(id(c,r))){const f=this.free(c,r);if(!f)return null;[c,r]=f}
  const st=def.st,star=s.star||1,h=s.hpx||1,pm=s.perm||{};
  const u={id:this.uid++,ref:s,u:def,key:def.k,team,home:team,star,c,r,x:hx(c,r),y:hy(r),boss:!!def.boss,summon:false,dead:false,
   max:st[0]*HPM[star-1]*h+(pm.hp||0),ad:st[1]*ADM[star-1]*(s.adx||1),as0:st[2],rng:st[3],arm:st[4],mr:st[5],mana:st[6],mmax:st[7],crit:.25,critd:1.4,abCrit:false,sh:0,shs:[],
   b:{adP:pm.ad||0,ad:0,ap:(pm.ap||0),asP:0,arm:0,mr:0,amp:0,dr:0,omni:0,thorn:0,onhitP:0,splash:0,miss:0,big:0},bf:[],
   stun:0,untar:0,burn:0,burnP:0,wo:0,taunt:0,tgt:null,cd:.2+this.R()*.3,cast:0,noMana:0,chan:0,mv:null,atkN:0,stack:0,
   hk:{start:[],attack:[],hit:[],hurt:[],cast:[],sec:[],kill:[]},its:new Set(),dealt:[0,0,0],taken:0,healed:0,kills:0,p:{}};
  if(def.p){for(const k in def.p)u.p[k]=Array.isArray(def.p[k])?def.p[k][star-1]:def.p[k];if(def.mut&&s.mut!=null){const L=s.mut===2?[0,1]:[s.mut];for(const i of L)def.mut[i].f(u.p)}}
  Object.assign(u,extra||{});u.hp=u.max;this.occ.set(id(c,r),u);this.units.push(u);this.e('spawn',{u});return u}
 e(type,o){if(!this.quiet)this.ev.push({type,t:this.t,...o})}
 fx(type,o){if(!this.quiet)this.ev.push({type:'fx',fx:type,t:this.t,...o})}
 setup(){for(const u of this.units.slice())this.gear(u);
  for(let team=0;team<2;team++){const L=v=>this.lv(team,v),M=this.team(team);
   const g=L('GRAVE');this.ts[team].grave=[0,1,3,99][g];this.ts[team].gp=[0,.4,.55,.8][g];this.ts[team].gl=g;
   const br=L('BRUTE');if(br)for(const u of M){u.max+=[0,60,120,200][br];if(this.is(u,'BRUTE'))u.max*=1+[0,.18,.38,.7][br]}
   const gu=L('GUARD');if(gu)for(const u of M)if(this.is(u,'GUARD')){u.arm+=[0,25,50,95][gu];u.mr+=[0,25,50,95][gu];u.guard=[0,.12,.22,.38][gu]}
   const md=L('MAD');if(md)for(const u of M)u.b.ap+=this.is(u,'MAD')?[0,25,60,115][md]:[0,0,15,35][md];
   const ju=L('JUMP');for(const u of M)if(this.is(u,'JUMP')){u.jumper=1;if(ju){u.crit+=[0,.15,.35,.6][ju];u.critd+=[0,.15,.4,.8][ju];u.abCrit=true}}
   const pe=L('PET');if(pe>1)for(const u of M)if(this.is(u,'PET'))u.b.amp+=pe===2?.2:.4;
   const he=L('HELL');if(he)for(const u of M)if(this.is(u,'HELL')){u.hell=[0,.015,.022,.032][he];u.b.omni+=[0,0,.12,.2][he];u.hellX=he===3}
   const hy=L('HYPE');if(hy===3)for(const u of M)u.b.asP+=.15;
   const my=L('MYTH');if(my){const ms=M.filter(u=>this.is(u,'MYTH')).sort((a,b)=>b.star-a.star||b.u.c-a.u.c||b.its.size-a.its.size);const k=[0,.25,.5,.9][my],top=ms[0];if(top){for(const o of ms.slice(1)){top.max+=o.max*k*.8;top.ad+=o.ad*k*.5;top.b.ap+=8*k*o.star*o.u.c}top.giant=1+.18*my;if(my>1)top.b.splash+=.4;if(my>2)top.ccim=true;this.e('giant',{u:top})}}
   for(const a of this.T[team].augs||[]){const d=AUGS[a];d&&d.fight&&d.fight(this,team,M,this.T[team])}
   if(this.T[team].fight)this.T[team].fight(this,team,M)}
  for(const u of this.units)u.hp=u.max;
  for(const u of this.units.slice())for(const f of u.hk.start)f(this,u);
  for(const u of this.units)if(u.guard)this.shield(u,u,u.max*u.guard,6);
  for(let team=0;team<2;team++){const sc=this.lv(team,'SCREAM');if(sc)this.after(.5,()=>{for(const u of this.team(team))if(this.is(u,'SCREAM'))this.fx('scream',{u,c:GENRES[u.u.g]?.c});for(const e of this.team(1-team)){e.b.adP-=[0,.1,.18,.3][sc];e.b.mr-=e.mr*[0,.15,.3,.55][sc];if(sc>1)this.stun(null,e,[0,0,.8,1.6][sc])}})}
  for(const u of this.units)if(u.jumper)this.after(.35+this.R()*.25,()=>{if(u.dead)return;const t=this.backline(u);if(t){this.fx('smoke',{u,c:'#3a3f55'});this.blink(u,t);u.tgt=t;u.untar=Math.max(u.untar,.35)}})}
 is(u,k){return u.u.g===k||u.u.r===k||(u.emb&&u.emb.includes(k))}
 gear(u){for(const k of u.ref.items||[]){const d=ITEMS[k];if(!d)continue;u.its.add(k);const s=d.s||{};if(s.hp)u.max+=s.hp;if(s.hpP)u.max*=1+s.hpP;for(const q of['adP','ap','asP','arm','mr','amp','dr','omni'])if(s[q])u.b[q]+=s[q];if(s.crit)u.crit+=s.crit;if(s.critd)u.critd+=s.critd;if(s.mana)u.mana+=s.mana;if(s.rng)u.rng+=u.rng>1?s.rng:0;if(d.emb)(u.emb=u.emb||[]).push(d.emb);if(d.h)for(const h in d.h)u.hk[h].push(d.h[h])}}
 // ── 查询
 team(t){return this.units.filter(u=>!u.dead&&u.team===t)}
 foes(u){return this.units.filter(e=>!e.dead&&e.team!==u.team&&e.untar<=0)}
 around(o,r,team){return this.units.filter(e=>!e.dead&&e.team===team&&(e.untar<=0||team===o.team)&&dist(e,o)<=r+.05)}
 aroundXY(x,y,r,team){return this.around({x,y},r,team)}
 closest(u,n){return this.foes(u).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,n)}
 closestTo(o,team){return this.team(team).filter(e=>e!==o&&e.untar<=0).sort((a,b)=>dist(a,o)-dist(b,o))[0]}
 farthest(u,r){return this.foes(u).filter(e=>dist(e,u)<=r+.1).sort((a,b)=>dist(b,u)-dist(a,u))[0]}
 lowestN(team,n){return this.team(team).filter(e=>e.untar<=0).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,n)}
 lowest(team,not){return this.lowestN(team,2).filter(x=>x!==not)[0]}
 rnd(team){const L=this.team(team).filter(e=>e.untar<=0);return L[this.R()*L.length|0]}
 dense(u,r){let b=null,s=-1;for(const e of this.foes(u)){const k=this.around(e,r,e.team).length+(e===u.tgt?.5:0);if(k>s){s=k;b=e}}return b}
 backline(u){const f=this.foes(u);if(!f.length)return null;const dir=u.team===0?-1:1;return f.sort((a,b)=>(b.y-a.y)*dir+(b.rng-a.rng)*.25)[0]}
 aim(u){let t=u.tgt;if(t&&!t.dead&&t.team!==u.team&&t.untar<=0)return t;return u.tgt=this.closest(u,1)[0]||null}
 cone(u,t,r,w){const a=Math.atan2(t.y-u.y,t.x-u.x);return this.foes(u).filter(e=>{const d=dist(e,u);if(d>r+.1)return false;if(d<.6)return true;let q=Math.abs(Math.atan2(e.y-u.y,e.x-u.x)-a);if(q>Math.PI)q=2*Math.PI-q;return q<w+.25/d})}
 // ── 动作
 after(s,f){this.q.push({at:this.t+s,f})}
 line(u,t,len,w,f,fx){const d=dist(u,t)||1,dx=(t.x-u.x)/d,dy=(t.y-u.y)/d;if(fx)this.fx(fx.fx==='fire'?'firebolt':fx.fx,{x:u.x,y:u.y,tx:u.x+dx*len,ty:u.y+dy*len,c:fx.c,w,u});
  const L=this.foes(u).map(e=>{const ex=e.x-u.x,ey=e.y-u.y;return{e,a:ex*dx+ey*dy,b:Math.abs(ex*dy-ey*dx)}}).filter(o=>o.a>-.2&&o.a<=len+.2&&o.b<=w).sort((a,b)=>a.a-b.a);L.forEach((o,i)=>this.after(Math.max(0,o.a)*.05,()=>{if(!o.e.dead)f(o.e,i)}))}
 proj(u,t,f,o={}){const d=dist(u,t),s=d/(o.spd||9);this.e('proj',{u,to:t,dur:s,fx:o.fx,c:o.c,arc:o.arc||0});this.after(s,()=>{if(!t.dead)f()})}
 zone(x,y,r,dur,ev,f,fx){this.fx(fx.fx,{x,y,r,dur,c:fx.c});for(let i=1;i*ev<=dur+.01;i++)this.after(i*ev,f)}
 chain(u,t,n,r,f,fx){const hit=new Set();let cur=t,from=u;for(let i=0;i<n&&cur;i++){const a=from,b=cur,k=i;this.after(i*.09,()=>{if(b.dead)return;this.fx('bolt',{u:a,t:b,c:fx.c});f(b,k)});hit.add(cur);from=cur;cur=this.foes(u).filter(e=>!hit.has(e)&&dist(e,from)<=r).sort((p,q)=>dist(p,from)-dist(q,from))[0]}}
 free(c,r,avoid){const seen=new Set([id(c,r)]);let L=[id(c,r)];while(L.length){const N=[];for(const h of L){if(!this.occ.has(h))return[h%COLS,h/COLS|0];for(const n of NB[h])if(!seen.has(n)){seen.add(n);N.push(n)}}L=N}return null}
 place(u,c,r){this.occ.delete(id(u.c,u.r));u.mv=null;u.c=c;u.r=r;this.occ.set(id(c,r),u);u.x=hx(c,r);u.y=hy(r)}
 blink(u,t){const n=NB[id(t.c,t.r)].filter(h=>!this.occ.has(h));if(!n.length){const f=this.free(t.c,t.r);if(f)this.place(u,...f)}else{const back=u.team===0?-1:1;n.sort((a,b)=>(hy(b/COLS|0)-hy(a/COLS|0))*back);this.place(u,n[0]%COLS,n[0]/COLS|0)}this.e('blink',{u})}
 pull(t,u){if(t.ccim||t.boss)return;const n=NB[id(u.c,u.r)].filter(h=>!this.occ.has(h));if(n.length){n.sort((a,b)=>Math.hypot(hx(a%COLS,a/COLS|0)-t.x,hy(a/COLS|0)-t.y)-Math.hypot(hx(b%COLS,b/COLS|0)-t.x,hy(b/COLS|0)-t.y));this.place(t,n[0]%COLS,n[0]/COLS|0);this.e('blink',{u:t})}}
 knock(u,t,n){if(t.ccim||t.boss||t.dead)return;const d=dist(u,t)||1,dx=(t.x-u.x)/d,dy=(t.y-u.y)/d;let h=id(t.c,t.r);for(let i=0;i<n;i++){let b=-1,s=.3;for(const k of NB[h])if(!this.occ.has(k)){const q=(hx(k%COLS,k/COLS|0)-hx(h%COLS,h/COLS|0))*dx+(hy(k/COLS|0)-hy(h/COLS|0))*dy;if(q>s){s=q;b=k}}if(b<0)break;h=b}if(h!==id(t.c,t.r)){this.place(t,h%COLS,h/COLS|0);this.e('blink',{u:t})}}
 summon(u,key,o){const f=this.free(u.c,u.r);if(!f)return;const s=this.add({key,star:o.star||1,items:[]},u.team,f[0],f[1],{summon:true,ad:o.ad||50});if(s){s.max=s.hp=o.hp;if(o.rng)s.rng=o.rng;s.b.adP=0}return s}
 charm(u,t,s){if(t.ccim)return;const h=t.home;t.team=u.team;t.tgt=null;this.fx('ring',{u:t,c:'#d06bff',r:1.2});this.e('charm',{u:t});for(const e of this.units)if(e.tgt===t)e.tgt=null;this.after(s,()=>{if(!t.dead){t.team=h;t.tgt=null;this.e('charm',{u:t})}})}
 mana(u,n){if(u.dead||u.noMana>0||u.mmax>=999)return;u.mana=Math.min(u.mmax,u.mana+n)}
 buff(u,m,s){if(u.dead)return;for(const k in m)u.b[k]+=m[k];if(s)u.bf.push({t:s,m})}
 stun(u,t,s,air,kind){if(t.dead||t.ccim||t.boss&&s>1)s=t.boss?Math.min(s,.6):0;if(s<=0)return;if(t.its.has('fm')&&this.t<14)return;t.stun=Math.max(t.stun,s);t.stunK=kind||'';if(air)t.air=Math.max(t.air||0,s)}
 taunt(u,t,s){if(t.dead||t.ccim)return;t.tgt=u;t.taunt=s}
 wound(t,s){t.wo=Math.max(t.wo,s)}
 burn(u,t,p,s){t.burn=Math.max(t.burn,s);t.burnP=Math.max(t.burnP,p);t.burnBy=u;this.wound(t,s)}
 shield(u,t,a,s){if(t.dead)return;t.shs.push({a,t:s});t.sh+=a;u.healed+=a*.5;this.e('shield',{u:t})}
 heal(u,t,a){if(t.dead||a<=0)return;if(t.wo>0)a*=.6;if(this.t>28)a*=.5;a=Math.min(a,t.max-t.hp);t.hp+=a;u.healed+=a;if(a>25)this.e('heal',{u:t,a})}
 hit(u,t,x,ty,o={}){ // ty: p 物理技能（x 为攻击力倍率） m 魔法 t 真实 a 普攻
  if(!t||t.dead||u===t&&!o.self)return 0;let d=x,crit=false;
  if(ty==='p'||ty==='a')d=x*u.ad*Math.max(.1,1+u.b.adP)+(ty==='a'?u.b.ad:0);else if(ty==='m')d=x*(1+u.b.ap/100);
  if(ty==='a'||(u.abCrit&&!o.dot)||o.crit){if(o.crit||this.R()<u.crit){const cd=u.critd+Math.max(0,u.crit-1)*.6;d*=cd;crit=true}}
  let res=ty==='m'?t.mr+t.b.mr:ty==='t'?0:t.arm+t.b.arm;if(o.pen)res*=1-o.pen;if(res>0)d*=100/(100+res);else d*=2-100/(100-Math.max(-60,res));
  d*=Math.max(.2,1+u.b.amp)*Math.max(.25,1-t.b.dr);if(this.t>30)d*=1+(this.t-30)*.15;
  if(this.amp)d=this.amp(u,t,d);
  this.raw(u,t,d,ty==='m'?1:ty==='t'?2:0,crit,o);
  if(!o.dot&&!o.nr){for(const f of t.hk.hurt)f(this,t,u,d);if(u.hell&&!t.dead)this.burn(u,t,u.hell,4)}
  for(const f of u.hk.hit)f(this,u,t,d,ty,o);return d}
 raw(u,t,d,ch,crit,o={}){if(t.dead)return;let left=d;while(left>0&&t.shs.length){const s=t.shs[0];const k=Math.min(s.a,left);s.a-=k;t.sh-=k;left-=k;if(s.a<=0.01)t.shs.shift()}if(!t.shs.length)t.sh=0;
  t.hp-=left;u.dealt[ch]+=d;t.taken+=d;const om=u.b.omni;if(om>0&&u!==t)this.heal(u,u,d*om);if(!o.dot)this.mana(t,Math.min(18,d*.035));
  if(d>=1)this.e('dmg',{u:t,a:d,ch,crit,dot:o.dot,by:u});
  if(t.hp<=0)this.kill(u,t);else this.half(t)}
 half(t){if(t.hp<t.max*.5&&!t.halved){t.halved=true;if(t.guard){this.shield(t,t,t.max*t.guard,6);if(this.lv(t.home,'GUARD')===3)for(const a of this.around(t,1.2,t.team))if(a!==t)this.shield(t,a,t.max*t.guard*.5,6)}
   const m=this.lv(t.home,'MECH');if(m&&this.is(t,'MECH')){this.shield(t,t,t.max*[0,.25,.4,.6][m],8);t.b.asP+=[0,.2,.4,.75][m];this.fx('ring',{u:t,c:'#7fd8ff',r:1.2});if(m===3)for(const e of this.around(t,1.7,1-t.team)){this.hit(t,e,160*t.star,'m',{nr:1});this.stun(t,e,.7);this.fx('bolt',{u:t,t:e,c:'#7fd8ff'})}}}}
 kill(u,t){const T=this.ts[t.home];if(T.grave>0&&this.is(t,'GRAVE')&&!t.summon&&!t.revived){T.grave--;t.revived=true;t.hp=t.max*T.gp;t.untar=1.1;t.stun=1.1;t.burn=0;t.shs=[];t.sh=0;if(T.gl===3)t.b.asP+=.4;this.e('rise',{u:t});for(const e of this.units)if(e.tgt===t)e.tgt=null;return}
  if(t.deathSave){const f=t.deathSave;t.deathSave=null;if(f(this,t))return}
  t.dead=true;t.hp=0;this.occ.delete(id(t.c,t.r));u.kills++;this.e('death',{u:t,by:u});
  if(t.burnBy&&t.burn>0&&t.burnBy.hellX){this.fx('boom',{x:t.x,y:t.y,c:'#ff5a1a',r:1.5});for(const e of this.around(t,1.5,t.team))this.hit(t.burnBy,e,t.max*.12,'m',{dot:1,nr:1})}
  if(t.u.onDeath)t.u.onDeath(this,t,t.p);for(const f of u.hk.kill)f(this,u,t);
  for(const a of this.T[t.home].augs||[])AUGS[a]?.death?.(this,t.home,t);for(const a of this.T[u.home].augs||[])AUGS[a]?.killed?.(this,u.home,u,t)}
 asOf(u){return Math.min(5,u.as0*Math.max(.25,1+u.b.asP+u.stack*(u.stk||0)))}
 swing(u,t){u.atkN++;const sl=this.lv(u.home,'SLASH');if(sl&&this.is(u,'SLASH')){u.stk=[0,.05,.1,.16][sl];if(u.stack<12){u.stack++;if(u.stack===12&&sl>1)u.b.adP+=[0,0,.25,.5][sl]}}
  const land=()=>{if(t.dead)return;if(u.b.miss>0&&this.R()<u.b.miss){this.e('miss',{u:t});return}
   const d=this.hit(u,t,1,'a');this.mana(u,10);if(u.b.onhitP)this.hit(u,t,u.b.onhitP,'p',{nr:1});if(u.b.splash)for(const e of this.around(t,1.2,t.team))if(e!==t)this.hit(u,e,u.b.splash,'p',{nr:1});
   if(t.b.thorn&&!u.dead)this.hit(t,u,t.b.thorn,'m',{nr:1,dot:1});for(const f of u.hk.attack)f(this,u,t,d);
   const sh=this.lv(u.home,'SHOOT');if(sh&&this.is(u,'SHOOT')&&u.atkN%(sh===3?2:4)===0){const n=[0,2,4,5][sh],k=[0,.6,.75,.9][sh];let from=t;const seen=new Set([t]);for(let i=0;i<n;i++){const L=this.foes(u).filter(e=>e!==from&&dist(e,from)<3).sort((a,b)=>(seen.has(a)-seen.has(b))||dist(a,from)-dist(b,from));const e=L[0];if(!e)break;const a=from;this.after(.08*(i+1),()=>{if(e.dead)return;this.fx('tracer',{u:a,t:e,c:'#ffd84a'});this.hit(u,e,k,'p',{nr:1})});seen.add(e);from=e}}};
  this.e('attack',{u,to:t});const wind=Math.min(.22,.35/this.asOf(u));
  if(u.rng>1.5)this.after(wind,()=>{if(u.dead)return;const s=dist(u,t)/11;this.e('proj',{u,to:t,dur:s,fx:'shot',c:GENRES[u.u.g]?.c||'#fff',arc:0});this.after(s,land)});else this.after(wind,()=>{if(!u.dead)land()})}
 step(){if(this.done!==null)return;this.t+=DT;
  if(this.q.length){const now=[];this.q=this.q.filter(e=>e.at<=this.t?(now.push(e),false):true);now.sort((a,b)=>a.at-b.at);for(const e of now)e.f()}
  const sec=Math.floor(this.t)!==Math.floor(this.t-DT);
  if(sec)this.second(Math.floor(this.t));
  for(const u of this.units){if(u.dead)continue;
   if(u.bf.length){let k=0;for(const b of u.bf){b.t-=DT;if(b.t<=0){for(const q in b.m)u.b[q]-=b.m[q];k=1}}if(k)u.bf=u.bf.filter(b=>b.t>0)}
   if(u.shs.length){for(const s of u.shs){s.t-=DT;if(s.t<=0){u.sh-=s.a;s.a=0}}u.shs=u.shs.filter(s=>s.a>0);if(!u.shs.length)u.sh=0}
   for(const k of['untar','wo','burn','taunt','noMana','chan','air'])if(u[k]>0)u[k]-=DT;
   if(u.stun>0){u.stun-=DT;u.mv&&this.advance(u);continue}
   if(u.mv){this.advance(u);continue}
   if(u.cast>0){u.cast-=DT;continue}
   if(u.chan>0)continue;
   u.cd-=DT;
   let t=u.tgt;if(!t||t.dead||t.team===u.team||t.untar>0){t=u.tgt=this.closest(u,1)[0]||null;u.taunt=0}if(!t)continue;
   const reach=u.rng+(u.rng>1.5?.35:.12);let d=dist(u,t);
   if(d>reach&&u.taunt<=0){const n=this.closest(u,1)[0];if(n&&n!==t&&dist(n,u)<d-.3){t=u.tgt=n;d=dist(u,t)}}
   if(u.mana>=u.mmax&&u.u.cast&&(d<=reach+1.2||u.jumper||u.u.r==='HYPE'||u.u.r==='GUARD')){this.doCast(u);continue}
   if(d<=reach){if(u.cd<=0){u.cd=1/this.asOf(u);this.swing(u,t)}}else this.walk(u,t,reach)}
  this.check()}
 doCast(u){u.mana=0;u.noMana=1;u.cast=.45;this.e('cast',{u});this.after(.22,()=>{if(u.dead)return;u.u.cast(this,u,u.p);u.casts=(u.casts||0)+1;for(const f of u.hk.cast)f(this,u);for(const a of this.T[u.home].augs||[])AUGS[a]?.cast?.(this,u.home,u)})}
 second(n){for(const u of this.units.slice()){if(u.dead)continue;if(u.burn>0){const b=u.burnBy||u;this.raw(b,u,Math.min(u.max*u.burnP,u.boss?120:1e9),2,false,{dot:1})}if(!u.dead)for(const f of u.hk.sec)f(this,u,n)}
  for(let k=0;k<2;k++){const M=this.team(k),hy=this.lv(k,'HYPE');if(hy&&n%3===0)for(const u of M)this.mana(u,[0,5,9,18][hy]);
   const dp=this.lv(k,'DEEP');if(dp&&n%4===0){const D=M.filter(u=>this.is(u,'DEEP'));if(D.length){this.fx('tide',{team:k});for(const u of D){this.heal(u,u,u.max*[0,.04,.06,.09][dp]);u.b.adP+=[0,.06,.12,.22][dp];u.b.ap+=[0,6,12,22][dp]}if(dp===3)for(const e of this.team(1-k).sort((a,b)=>(a.y-b.y)*(k===0?-1:1)).slice(0,3))this.stun(null,e,.8,1)}}
   const al=this.lv(k,'ALIEN');if(al){const T=this.ts[k];T.ufo=(T.ufo||1.5)-1;if(T.ufo<=0){T.ufo+=[0,6.5,5.5,4.5][al];const A=M.filter(u=>this.is(u,'ALIEN'));if(A.length){const st=A.reduce((a,u)=>a+u.star,0),dmg=(60+st*21)*[0,1.1,1.6,2.2][al],src=A.sort((a,b)=>b.star-a.star)[0];for(let i=0;i<al;i++)this.after(i*.25,()=>{const t=this.rnd(1-k);if(!t)return;this.fx('ufo',{x:t.x,y:t.y,u:t,team:k});this.after(.25,()=>{if(!t.dead){this.hit(src,t,dmg/(1+src.b.ap/100),'m',{dot:1,nr:1});this.stun(null,t,.8)}})})}}}}}
 walk(u,t,reach){if(u.u.boss&&u.rng>5)return;const s=id(u.c,u.r),prev=new Map([[s,-1]]);let L=[s],goal=-1,best=-1,bd=1e9;while(L.length&&goal<0){const N=[];for(const h of L){for(const n of NB[h]){if(prev.has(n)||this.occ.has(n))continue;prev.set(n,h);const d=Math.hypot(hx(n%COLS,n/COLS|0)-t.x,hy(n/COLS|0)-t.y);if(d<=reach){goal=n;break}if(d<bd){bd=d;best=n}N.push(n)}if(goal>=0)break}L=N}
  if(goal<0){if(best<0||bd>=dist(u,t)-.1){if(u.taunt<=0){const n=this.foes(u).find(e=>dist(e,u)<=reach);if(n)u.tgt=n}return}goal=best}
  let h=goal;while(prev.get(h)!==s)h=prev.get(h);u.mv={fx:u.x,fy:u.y,k:0};this.occ.delete(s);u.c=h%COLS;u.r=h/COLS|0;this.occ.set(h,u)}
 advance(u){const m=u.mv;m.k+=DT*2.9;const k=Math.min(1,m.k),x=hx(u.c,u.r),y=hy(u.r);u.x=m.fx+(x-m.fx)*k;u.y=m.fy+(y-m.fy)*k;if(k>=1)u.mv=null}
 check(){const a=this.units.filter(u=>!u.dead&&u.home===0).length,b=this.units.filter(u=>!u.dead&&u.home===1).length;if(!a||!b)this.done=a?0:b?1:.5;else if(this.t>50){const s=k=>this.units.filter(u=>!u.dead&&u.home===k).reduce((x,u)=>x+u.hp/u.max,0);this.done=s(0)>s(1)?0:1}if(this.done!==null)this.e('end',{})}
 run(){while(this.done===null)this.step();return this.result()}
 left(k){return this.units.filter(u=>!u.dead&&u.home===k&&!u.summon)}
 result(){return{win:this.done,left:this.done===.5?0:this.left(this.done).length,stars:this.done===.5?0:this.left(this.done).reduce((a,u)=>a+u.star,0),t:this.t}}
}
