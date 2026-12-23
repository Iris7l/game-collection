import {CLASSES,CK,PATHS,XP,lvOf,SYMS,PARTS,MACHINES,FOES} from './data.js';
export const W=6,DP=4,BENCH=4;
export function rng(seed){let s=seed>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.get=()=>s;f.set=v=>{s=v};return f}
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];// 索引=行*3+列
export {LINES};
const adj=i=>{const r=i/3|0,c=i%3,o=[];if(r)o.push(i-3);if(r<2)o.push(i+3);if(c)o.push(i-1);if(c<2)o.push(i+1);return o};
let UID=1;
export class Run{
 constructor(m,diff,seed){this.r=rng(seed);const M=MACHINES[m];Object.assign(this,{m,diff,wave:1,hearts:diff>=4?2:3,gold:M.gold,bag:[],units:[],parts:[],stage:'prep',pullN:0,nudges:0,spin:null,first:1,cut:0,retry:0,uid:1,stat:{pulls:0,lines:0,best:0,kills:0,dmg:{}},helpers:0,log:[],endless:0,removeCost:4});
  for(const k in M.bag)for(let i=0;i<M.bag[k];i++)this.bag.push({s:k,g:0,n:0});if(M.part)this.parts.push(M.part);this.startPrep()}
 has(p){return this.parts.includes(p)}
 get cap(){return Math.min(9,4+(this.wave>2)+(this.wave>5)+(this.wave>9)+(this.has('bed')?1:0))}
 get freePulls(){return (this.wave==1?5:4)+(MACHINES[this.m].pull||0)+(this.has('spring')?1:0)+Math.min(2,this.retry)}
 get pullsLeft(){return Math.max(0,this.freePulls-this.pullN)}
 get price(){if(this.pullsLeft>0)return 0;const n=this.pullN-this.freePulls;const p=3+n*2;return this.has('ledger')?Math.ceil(p/2):p}
 field(){return this.units.filter(u=>u.y>=0)}
 bench(){return this.units.filter(u=>u.y<0)}
 count(s){return this.bag.reduce((a,b)=>a+(b.s==s),0)}
 tier(c){const n=this.count(c);return n>=8?2:n>=5?1:0}
 startPrep(){this.stage='prep';this.pullN=0;this.spin=null;this.nudges=Math.min(8,Math.min(3,this.nudges)+2+(this.has('rail')?3:0));for(const u of this.units)u.beer=0;this.helpers=0;this.foes=makeWave(this)}
 // —— 拉杆
 roll(battle){const R=this.r,draw=()=>this.bag[R()*this.bag.length|0];
  const sp={cols:[[],[],[]],off:[1,1,1],battle,used:0,bombs:[]};
  for(let r=1;r<4;r++)for(let c=0;c<3;c++)sp.cols[c][r]=draw();for(let c=0;c<3;c++){sp.cols[c][0]=draw();sp.cols[c][4]=draw()}
  sp.draw=()=>this.bag[R()*this.bag.length|0];
  if(battle&&battle.jam){sp.cols[battle.jam-1]=[0,1,2,3,4].map(()=>({s:'bone',g:0,n:0}));battle.jam=0}
  return sp}
 pull(battle){const p=battle?0:this.price;if(!battle){if(this.gold<p)return null;this.gold-=p;this.pullN++}this.stat.pulls++;
  let sp=this.roll(battle);if(this.first&&!battle){for(let i=0;i<400;i++){if(this.eval(sp).lines.some(l=>SYMS[l.s].cls))break;sp=this.roll()}this.first=0}
  if(!battle&&this.pullN==1&&this.has('magnet'))sp.cols[1][2]={s:'hat',g:0,n:0};
  // 南瓜雷：停下时炸一次
  for(let i=0;i<9;i++){const c=i%3,r=i/3|0,it=sp.cols[c][sp.off[c]+r];if(it.s=='pump'&&!sp.bombs.includes(i))for(const a of adj(i)){const ac=a%3,ar=(a/3|0)+sp.off[ac];if(sp.cols[ac][ar].s=='pump')continue;sp.pre=sp.pre||sp.cols.map(x=>x.slice());sp.cols[ac][ar]=sp.draw();sp.bombs.push(a)}}
  this.spin=sp;return sp}
 view(sp){const v=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const it=sp.cols[c][sp.off[c]+r];v.push({s:it.s,g:it.g,it,o:it.s})}
  for(let i=0;i<9;i++)if(v[i].o=='smoke'){const n=v[i%3?i-1:i+1];v[i].s=n.s=='smoke'?'smoke':n.s}return v}
 canNudge(c,d){return this.spin&&this.nudges>0&&!this.spin.done}
 nudge(c,d){const sp=this.spin;if(!this.canNudge())return false;this.nudges--;sp.used++;
  if(d>0){sp.off[c]--;if(sp.off[c]<1){sp.cols[c].unshift(sp.draw());sp.off[c]++}}else{sp.off[c]++;if(sp.off[c]+3>sp.cols[c].length-1)sp.cols[c].push(sp.draw())}return true}
 peekNudge(sp,c,d){const o=sp.off.slice();o[c]-=d;return this.eval({...sp,off:o})}
 eval(sp){const v=this.view(sp),L=[];const LS=this.has('mirror')?[...LINES,[0,2,6,8]]:LINES;
  for(const cells of LS){let s=null,ok=1,h=0;for(const i of cells){const x=v[i].s;if(x=='hat'){h++;continue}if(s==null)s=x;else if(s!=x){ok=0;break}}
   if(!ok)continue;if(s==null)s=this.topClass();if(!(SYMS[s].cls||s=='coin'||s=='bone'))continue;
   let g=0,f=0;for(const i of cells){if(v[i].g)g++;}for(let i=0;i<9;i++)if(v[i].s=='flag'&&adj(i).some(a=>cells.includes(a)))f++;
   L.push({cells,s,g,f})}
  return{v,lines:L,jackpot:v.every(x=>x.s==v[0].s||x.s=='hat')&&L.length>=8}}
 topClass(){let b=null;for(const u of this.units)if(!b||u.xp>b.xp)b=u;return b?b.c:this.r()<.5?'knight':'bow'}
 // 结算：返回可播放的事件
 settle(){const sp=this.spin;if(!sp||sp.done)return[];sp.done=1;const E=this.eval(sp),ev=[],B=sp.battle;
  let gold=0;const mult=(!B&&this.pullN==1&&this.has('twin'))?2:1;const gl=this.has('paint')?2:1;
  E.v.forEach((x,i)=>{if(x.s=='coin')gold+=1;
   if(x.s=='mug')for(const a of adj(i)){const c=E.v[a].s;if(SYMS[c].cls){for(const u of this.units)if(u.c==c)u.beer=(u.beer||0)+1;if(B)for(const u of B.us)if(u.c==c&&u.side==0)u.dm+=.1;ev.push({t:'mug',i,a,c})}}
   if(x.s=='ham')for(const a of adj(i)){const c=E.v[a].s;if(SYMS[c].cls){for(const u of this.units)if(u.c==c)u.ham=(u.ham||0)+1;ev.push({t:'ham',i,a,c})}}
   if(x.s=='chest'&&x.o=='chest'){x.it.n++;ev.push({t:'chest',i,n:x.it.n});if(x.it.n>=3){gold+=15;const k=this.bag.indexOf(x.it);if(k>=0)this.bag.splice(k,1)}}});
  for(const l of E.lines){this.stat.lines++;
   if(l.s=='coin'){gold+=8;ev.push({t:'line',l,gold:8})}
   else if(l.s=='bone'){if(B)B.addHelper();else this.helpers++;ev.push({t:'line',l,bone:1})}
   else if(B){ev.push({t:'line',l,move:l.s});B.move(l.s,1+l.g*.4*gl+l.f*.4)}
   else for(let k=0;k<mult;k++){const xp=1+l.g*gl+l.f;const r=this.addUnit(l.s,xp);ev.push({t:'line',l,...r})}}
  if(E.jackpot){ev.push({t:'jackpot'});gold+=20;this.stat.jack=(this.stat.jack||0)+1}
  if(!E.lines.length){let n=1;n+=E.v.filter(x=>x.s=='candle').length;if(this.has('clover')&&!B)gold+=3;this.nudges=Math.min(8,this.nudges+n);ev.push({t:'miss',n})}
  else if(E.lines.length>1&&this.has('chain'))this.nudges=Math.min(8,this.nudges+1);
  this.stat.best=Math.max(this.stat.best,E.lines.length);
  if(gold){this.gold+=gold;ev.push({t:'gold',n:gold})}return ev}
 // —— 单位
 freeCell(c){const pr=CLASSES[c].row,rows=[pr,...[3,2,1,0].filter(x=>x!=pr).sort((a,b)=>Math.abs(a-pr)-Math.abs(b-pr))],xs=[2,3,1,4,0,5];
  for(const y of rows)for(const x of xs)if(!this.at(x,y))return[x,y];return null}
 at(x,y){return this.units.find(u=>u.x==x&&u.y==y)}
 addUnit(c,xp){const u={id:this.uid++,c,xp,p:null,im:{},beer:0,ham:0};
  if(this.field().length<this.cap){[u.x,u.y]=this.freeCell(c);this.units.push(u);return{unit:u.id}}
  for(let i=0;i<BENCH;i++)if(!this.at(i,-1)){u.x=i;u.y=-1;this.units.push(u);return{unit:u.id,bench:1}}
  const same=this.units.filter(v=>v.c==c).sort((a,b)=>b.xp-a.xp)[0]||this.units.slice().sort((a,b)=>b.xp-a.xp)[0];
  this.absorb(u,same);return{unit:same.id,auto:1}}
 gain(a,b){return a.c==b.c||this.has('teach')?a.xp:Math.max(1,a.xp>>1)}
 absorb(a,b){const old=lvOf(b.xp);b.xp+=this.gain(a,b);if(a.c!=b.c)b.im[a.c]=Math.min(3,(b.im[a.c]||0)+1);for(const k in a.im)if(k!=b.c)b.im[k]=Math.min(3,Math.max(b.im[k]||0,a.im[k]));
  b.ham=Math.max(b.ham||0,a.ham||0);b.beer=Math.max(b.beer,a.beer);this.units=this.units.filter(x=>x!=a);return lvOf(b.xp)-old}
 // 拖动：空格=移动，有人=吸收，swap=换位
 drop(u,x,y,swap){const o=this.at(x,y);if(o==u)return null;if(o&&!swap){return{t:'absorb',up:this.absorb(u,o),to:o}}
  if(o){[o.x,o.y,u.x,u.y]=[u.x,u.y,o.x,o.y];return{t:'swap'}}
  if(y>=0&&u.y<0&&this.field().length>=this.cap)return{t:'full'};u.x=x;u.y=y;return{t:'move'}}
 needPath(){return this.units.find(u=>!u.p&&lvOf(u.xp)>=3)}
 startBattle(){this.stage='battle';this.bt=new Battle(this);return this.bt}
 endBattle(){const b=this.bt,win=b.win;this.stat.kills+=b.kills;for(const u of b.us)if(u.src){this.stat.dmg[u.c]=(this.stat.dmg[u.c]||0)+u.dealt}
  const boss=this.wave%5==0;let res={win,boss};this.bt=null;
  if(win){const base=7+(this.wave/2|0)+(boss?8:0),inter=Math.min(4+(this.has('bank')?4:0),this.gold/10|0);this.gold+=base+inter;res.base=base;res.inter=inter;this.retry=0;
   if(boss&&this.diff>=3)this.bag.push({s:'bone',g:0,n:0},{s:'bone',g:0,n:0});
   if(this.wave==15&&!this.endless){this.stage='won';res.won=1;return res}
   this.stage='reward';this.offer(boss);if(boss)this.partOffer=this.rollParts(3)}
  else{const ci=this.parts.indexOf('coinrev');if(ci>=0){this.parts.splice(ci,1);res.saved=1}else this.hearts--;this.gold+=4;res.base=4;this.retry++;if(this.hearts<=0){this.stage='lost';return res}this.startPrep()}
  return res}
 goEndless(){this.endless=1;this.stage='reward';this.offer(1);this.partOffer=this.rollParts(3)}
 rollParts(n){const R=this.r,o=Object.keys(PARTS).filter(k=>!this.has(k)),out=[];while(out.length<n&&o.length){const i=R()*o.length|0;if(PARTS[o[i]].r&&R()<.55)continue;out.push(o.splice(i,1)[0])}return out}
 offer(hi){const R=this.r,ks=Object.keys(SYMS).filter(k=>SYMS[k].w),out=[];while(out.length<3){let tot=0;const w=ks.map(k=>{let v=SYMS[k].w;if(out.some(o=>o.s==k))v=0;if(SYMS[k].cls&&this.count(k))v*=1.15;if(SYMS[k].r&&this.wave<3)v*=.5;tot+=v;return v});let x=R()*tot,i=0;while((x-=w[i])>0)i++;out.push({s:ks[i],g:SYMS[ks[i]].cls&&R()<(hi?.5:.08+this.wave*.012)?1:0})}this.symOffer=out}
 takeSym(i){if(i<0)this.gold+=3;else this.bag.push({...this.symOffer[i],n:0});this.symOffer=null;this.toShop()}
 takePart(k){this.parts.push(k);this.partOffer=null;this.toShop()}
 toShop(){if(this.symOffer||this.partOffer)return;this.stage='shop';this.shop=this.rollParts(3).map(k=>({k,c:PARTS[k].c+this.parts.length}));this.reroll=2;this.cut=0;this.gild=0}
 buy(i){const s=this.shop[i];if(!s||s.sold||this.gold<s.c)return false;this.gold-=s.c;s.sold=1;this.parts.push(s.k);return true}
 rerollShop(){if(this.gold<this.reroll)return false;this.gold-=this.reroll;this.reroll+=2;this.shop=this.rollParts(3).map(k=>({k,c:PARTS[k].c+this.parts.length}));return true}
 get cutPrice(){return 4+this.cut*4}get gildPrice(){return 7+this.gild*4}
 remove(it){if(this.gold<this.cutPrice||this.bag.length<=9)return false;this.gold-=this.cutPrice;this.cut++;this.bag.splice(this.bag.indexOf(it),1);return true}
 gildSym(it){if(it.g||!SYMS[it.s].cls||this.gold<this.gildPrice)return false;this.gold-=this.gildPrice;this.gild++;it.g=1;return true}
 next(){this.wave++;this.startPrep()}
 save(){const o={};for(const k of Object.keys(this))if(!['r','bt','spin'].includes(k))o[k]=this[k];o.seed=this.r.get();return JSON.stringify(o)}
 static load(s){const o=JSON.parse(s),r=Object.create(Run.prototype);Object.assign(r,o);r.r=rng(1);r.r.set(o.seed);r.spin=null;r.bt=null;if(r.stage=='battle')r.stage='prep';r.bag=o.bag;return r}
}
export const TUNE={a:.22,b:.05,c:.0035};
const wm=w=>1+TUNE.a*(w-1)+TUNE.b*(w-1)**2+TUNE.c*(w-1)**3;
export function waveMult(w){return w<=15?wm(w):wm(15)*1.2**(w-15)}
export function makeWave(run){const w=run.wave,R=rng(w*7919+run.uid0||w*7919+(run.seed0=run.seed0||(run.r()*1e9|0)));const F=[];const zone=(w-1)/5|0;let bud=1.4+w*.8+(w>8?(w-8)*.25:0);
 const pool=w<2?['minion']:w<3?['minion','minion','archer']:w<5?['minion','archer','rogue','warrior']:w<8?['minion','archer','rogue','warrior','mage']:['minion','archer','rogue','warrior','warrior','mage'];
 if(w%5==0){F.push({k:['boss1','boss2','boss3'][(w/5-1)%3],lv:w});bud*=.5}
 // 每波有个主题，敌阵才有样子
 const theme=pool[R()*pool.length|0];while(bud>.8&&F.length<14){const k=R()<.45?theme:pool[R()*pool.length|0];F.push({k});bud-=FOES[k].c}
 const el=w<4?0:Math.floor((w-1)/4)+(run.diff>=2?1+(w>8):0),tk=['iron','rage','undy','boom'];let n=0;for(const f of F){if(n>=el)break;if(f.k.startsWith('boss'))continue;if(R()<.6){f.tr=tk[R()*4|0];n++}}
 const used={};for(const f of F){const back=f.k=='archer'||f.k=='mage'||f.k=='boss2';let y=back?6+(R()*2|0):4+(R()*2|0),x=f.k.startsWith('boss')?2.5:R()*6|0,t=0;while(used[x+','+y]&&t++<40){x=R()*6|0;y=back?6+(R()*2|0):4+(R()*2.4|0)}used[x+','+y]=1;f.x=x;f.y=y}return F}
// —— 战斗
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function unitStats(run,u){const C=CLASSES[u.c],P=u.p?PATHS[u.c].find(p=>p.k==u.p):{},lv=lvOf(u.xp),g=1.34**(lv-1),t=run.tier(u.c),im=u.im;let q=1;
 if(run.has('motley')&&new Set(run.field().map(x=>x.c)).size>=5)q+=.35;if(run.has('solo'))q+=.22*Math.max(0,run.cap-run.field().length);
 const th=u.c=='knight'&&t==2?1.25:1,ta=t==2?(u.c=='barb'?1.3:u.c=='knife'?1.25:1):1;
 return{lv,hp:C.hp*g*(P.hp||1)*q*th*(1+.04*(u.ham||0)),atk:C.atk*g*(P.atk||1)*q*ta,as:C.as*(P.as||1)*(1+.1*(im.bow||0)+(u.c=='bow'?[0,.25,.65][t]:0)),rng:P.rng||C.rng,def:C.def+15*(im.knight||0)+(u.c=='knight'?[0,30,80][t]:0),spd:C.spd*(run.has('boots')?1.35:1),
  crit:.05+(P.crit||0)+.1*(im.knife||0)+(u.c=='knife'?.12+[0,.2,.4][t]:0)+(run.has('stone')?.15:0),ls:(P.ls||0)+.06*(im.barb||0)+(u.c=='barb'?[0,.1,.2][t]:0)+(run.has('cup')?.1:0),
  cd:C.cd*(1-.1*(im.mage||0))*(u.c=='mage'?[1,.75,.5][t]:1)*(lv>=6?.75:1),reg:.01*(im.sage||0),sp:lv>=6?1.4:1,cleave:P.cleave||0}}
export class Battle{
 constructor(run){this.run=run;this.R=rng(run.r()*1e9|0);this.t=0;this.us=[];this.ev=[];this.q=[];this.meter=run.has('sand')?1:.35;this.kills=0;this.over=0;this.jam=0;
  const dm=run.diff,sh=[0,.12,.35][run.tier('sage')];
  for(const u of run.field()){const s=unitStats(run,u);this.add({side:0,src:u.id,c:u.c,p:u.p,x:u.x,y:u.y,...s,mhp:s.hp,dm:1+.1*(u.beer||0),sh:s.hp*sh,ct:s.cd*.5})}
  const hn=run.helpers+(run.has('flute')?Math.floor(run.count('bone')):0);for(let i=0;i<hn;i++)this.addHelper();
  const m=waveMult(run.wave)*(dm>=1?1.3:1),ma=(1+(waveMult(run.wave)-1)*.72)*(dm>=4?1.25:1);
  for(const f of run.foes){const F=FOES[f.k],b=F.boss?(1+(waveMult(run.wave)-1)*.62):m;this.add({side:1,k:f.k,tr:f.tr,x:f.x,y:f.y,hp:F.hp*b*(f.tr?1.35:1)*(F.boss&&dm>=1?1.3:1),atk:F.atk*ma*(F.boss?.75:1),as:F.as,rng:F.rng,def:F.def+(f.tr=='iron'?60:0),spd:F.spd,crit:0,ls:0,cd:F.boss?6:99,ct:F.boss?4:99,dm:1,sp:1,boss:F.boss,aoe:F.aoe,dive:F.dive,sh:0})}
  this.pow=()=>{const l=run.field().map(u=>unitStats(run,u).atk).sort((a,b)=>b-a);return Math.max(12,(l[0]||0)*.65+(l[1]||0)*.35)}}
 add(u){u.id='b'+(UID++);u.mhp=u.mhp||u.hp;u.wait=.3+this.R()*.3;u.dealt=0;u.haste=0;u.slow=0;u.stun=0;u.poi=0;u.poit=0;u.burn=0;u.burnt=0;u.inv=0;u.blk=0;u.sh=u.sh||0;u.reg=u.reg||0;u.kb=0;u.n=0;this.us.push(u);return u}
 addHelper(){const k=waveMult(this.run.wave);const u=this.add({side:0,helper:1,k:'minion',x:1+this.R()*4,y:3.2,hp:110*k,atk:12*k**.85,as:1,rng:1.2,def:0,spd:2,crit:.05,ls:0,cd:99,ct:99,dm:1,sp:1});this.ev.push({t:'spawn',u});return u}
 foe(u){return this.us.filter(v=>v.side!=u.side&&v.hp>0&&!(v.inv>0))}
 ally(s){return this.us.filter(v=>v.side==s&&v.hp>0)}
 target(u){const F=this.foe(u);if(!F.length)return null;const ta=F.filter(f=>f.blk>0&&D(f,u)<3);if(ta.length&&u.side==1)return ta.sort((a,b)=>D(a,u)-D(b,u))[0];
  if(u.p=='snipe')return F.reduce((a,b)=>b.hp<a.hp?b:a);let best=null,bd=1e9;for(const f of F){let d=D(u,f);if(u.dive&&!u.dv)d=f.y*1.2+Math.abs(f.x-u.x)*.3;if(d<bd){bd=d;best=f}}return best}
 hurt(a,b,amt,o={}){if(b.hp<=0||b.inv>0)return;let cr=0;if(a&&!o.dot&&!o.noc&&this.R()<a.crit+(o.crit||0)){cr=1;amt*=1.6+(a.side==0&&this.run.has('stone')?.5:0)}
  if(!o.pure)amt*=100/(100+b.def);if(b.blk>0)amt*=.5;let left=amt;if(b.sh>0){const s=Math.min(b.sh,left);b.sh-=s;left-=s}b.hp-=left;if(a){a.dealt+=Math.min(amt,b.hp+left+1e-6>0?amt:amt);if(a.ls&&!o.nols)this.heal(a,a,amt*a.ls,1)}
  this.ev.push({t:'dmg',u:b,n:amt,cr,dot:o.dot});
  if(a&&b.c=='knight'&&b.side==0&&this.run.has('anvil')&&!o.ref&&!o.dot)this.hurt(b,a,amt,{ref:1,noc:1,pure:1});
  if(b.tr=='rage'&&b.hp<b.mhp*.5&&!b.rg){b.rg=1;b.as*=2;this.ev.push({t:'rage',u:b})}
  if(b.hp<=0)this.die(b,a)}
 die(b,a){if(b.dead)return;const bishop=b.side==0&&!b.helper&&this.us.find(u=>u.side==0&&u.hp>0&&u.p=='bishop'&&!u.rv);
  if(b.tr=='undy'&&!b.rv){b.rv=1;b.hp=1;b.inv=1.6;b.stun=1.6;b.poi=b.burn=0;this.ev.push({t:'undy',u:b});this.q.push([this.t+1.5,()=>{if(b.hp>0)b.hp=b.mhp*.5}]);return}
  if(bishop){bishop.rv=1;b.hp=b.mhp*.5;b.inv=1;this.ev.push({t:'revive',u:b,by:bishop});return}
  b.dead=1;b.hp=0;this.ev.push({t:'die',u:b});
  if(b.side==1){this.kills++;this.meter+=.05;if(a&&a.p=='bear')a.dm+=.12;if(a&&a.p=='shadow'){const f=this.foe(a).sort((x,y)=>x.hp-y.hp)[0];if(f)this.blink(a,f);a.inv=1}
   if(b.tr=='boom')this.q.push([this.t+.35,()=>{this.ev.push({t:'boom',x:b.x,y:b.y,r:1.7});for(const f of this.us)if(f.side==0&&f.hp>0&&D(f,b)<1.7)this.hurt(b,f,b.atk*2.2,{noc:1})}]);
   if(this.run.has('powder'))this.q.push([this.t+.15,()=>{this.ev.push({t:'boom',x:b.x,y:b.y,r:1.3});const pw=this.pow()*2;for(const f of this.us)if(f.side==1&&f.hp>0&&D(f,b)<1.3)this.hurt(null,f,pw)}])}}
 blink(u,f){this.ev.push({t:'blink',u,x:u.x,y:u.y});const s=u.side?-1:1;u.x=Math.max(0,Math.min(5,f.x+(this.R()-.5)*.4));u.y=Math.max(0,Math.min(7,f.y+s*.95));u.wait=Math.min(u.wait,.1);u.tg=f}
 heal(a,b,n,q){if(b.hp<=0)return;const ov=Math.max(0,b.hp+n-b.mhp);b.hp=Math.min(b.mhp,b.hp+n);if(ov&&b.side==0&&this.run.has('oil'))b.sh=Math.min(b.mhp*.5,b.sh+ov*.5);if(!q)this.ev.push({t:'heal',u:b,n})}
 shield(b,n){b.sh=Math.min(b.mhp,b.sh+n);this.ev.push({t:'shield',u:b})}
 cluster(F,r){let b=null,bn=-1;for(const f of F){const n=F.filter(g=>D(f,g)<r).length;if(n>bn){bn=n;b=f}}return b}
 // 战斗中拉出的招式
 move(c,m){const R=this.run;if(R.has('horn'))m*=2;const P=this.pow()*m,A=this.ally(0),F=this.ally(1);const lead=A.find(u=>u.c==c);this.ev.push({t:'move',c,u:lead});
  if(c=='knight')for(const a of A)this.shield(a,a.mhp*.14*m);
  if(c=='barb')for(const a of A){a.haste=Math.max(a.haste,5*m);a.hv=.35}
  if(c=='bow')for(let i=0;i<10;i++)this.q.push([this.t+.25+i*.06,()=>{const f=this.ally(1);if(!f.length)return;const g=f[this.R()*f.length|0];this.ev.push({t:'rain',u:g});this.hurt(null,g,P*.75)}]);
  if(c=='knife')this.q.push([this.t+.3,()=>{const f=this.ally(1).sort((a,b)=>a.hp-b.hp)[0];if(f){this.ev.push({t:'exec',u:f});this.hurt(null,f,P*5.5,{pure:1})}}]);
  if(c=='mage'){const f=this.cluster(F,1.8);if(f){const x=f.x,y=f.y;this.ev.push({t:'meteor',x,y,r:1.8});this.q.push([this.t+.75,()=>{this.ev.push({t:'boom',x,y,r:1.8,big:1});for(const g of this.ally(1))if(D(g,{x,y})<1.8){this.hurt(null,g,P*2.6);g.stun=Math.max(g.stun,.6)}}])}}
  if(c=='sage')for(const a of A)this.heal(null,a,a.mhp*.16*m)}
 get ready(){return this.meter>=1&&!this.over}
 pull(){if(!this.ready)return null;this.meter=0;return this.run.pull(this)}
 attack(u,f){const run=this.run,E=this.ev,d=D(u,f);const at=u.atk*u.dm;u.n++;const spd=u.as*(1+(u.haste>0?u.hv||.35:0)+(run.has('boots')&&u.side==0&&this.t<6?.6:0)+(u.fz>0?.8:0))*(u.slow>0?.65:1);u.wait=1/spd;const wind=Math.min(.32,.3/spd);
  E.push({t:'atk',u,f,wind,r:u.rng>2,dur:1/spd});
  const hit=(g,k)=>{const fl=u.rng>2?D(u,g)/11:0;const from={x:u.x,y:u.y};if(u.rng>2)this.q.push([this.t+wind,()=>u.hp>0&&E.push({t:'proj',u,f:g,from,dur:fl})]);
   this.q.push([this.t+wind+fl,()=>{if(u.hp<=0&&u.rng<2)return;let m=at*k;if(u.c=='bow'&&run.has('quiver')&&u.n%3==0)m*=3;
    if(u.aoe){for(const h of this.foe(u))if(D(h,g)<1.1)this.hurt(u,h,m*(h==g?1:.5));E.push({t:'puff',x:g.x,y:g.y})}else this.hurt(u,g,m);
    if(u.cleave)for(const h of this.foe(u))if(h!=g&&D(h,g)<1.35)this.hurt(u,h,m*u.cleave);
    if(u.p=='venom'){g.poi=Math.min(g.poi+u.atk*.22,u.atk*2.2);g.poit=4;g.poiby=u}if(u.p=='ice')g.slow=2;if(u.p=='fire'){g.burn=Math.max(g.burn,u.atk*.3);g.burnt=3;g.burnby=u}
    if(u.side==1&&u.boss)E.push({t:'thud',u})}])};
  if(u.p=='multi'){const F=this.foe(u).filter(g=>D(u,g)<u.rng+.5).sort((a,b)=>D(u,a)-D(u,b)).slice(0,3);if(!F.includes(f))F[0]=f;F.forEach(g=>hit(g,1))}else hit(f,1)}
 skill(u){const E=this.ev,F=this.foe(u),A=this.ally(u.side),at=u.atk*u.dm*u.sp,q=(t,f)=>this.q.push([this.t+t,()=>u.hp>0&&f()]);const say=(k,o)=>{E.push({t:'skill',u,k,...o})};const near=(r)=>F.filter(f=>D(f,u)<r);
  if(u.side==1){ if(u.k=='boss1'){const g=F.sort((a,b)=>D(u,a)-D(u,b))[Math.min(F.length-1,this.R()*3|0)];if(!g)return 0;const x=g.x,y=g.y;say('slam',{x,y,r:1.7});u.wait=1.6;E.push({t:'warn',x,y,r:1.7,d:1.1});q(.5,()=>{u.x=x;u.y=Math.min(7,y+.6)});q(1.1,()=>{E.push({t:'boom',x,y,r:1.7,big:1});for(const h of this.foe(u))if(D(h,{x,y})<1.7){this.hurt(u,h,at*1.5);h.stun=1}});return 1}
   if(u.k=='boss2'){u.cn=(u.cn||0)+1;if(u.cn%2){say('summon');q(.7,()=>{for(let i=0;i<2+(this.run.wave>15?1:0);i++){const k=waveMult(this.run.wave);const s=this.add({side:1,k:'minion',x:u.x+(i?1:-1)*1.2,y:5,hp:40*k,atk:5*k**.75,as:.9,rng:1.2,def:0,spd:1.7,crit:0,ls:0,cd:99,ct:99,dm:1,sp:1});E.push({t:'spawn',u:s})}})}else{const c=this.cluster(F,1.5);if(!c)return 0;const x=c.x,y=c.y;say('cast');E.push({t:'warn',x,y,r:1.5,d:1.2});E.push({t:'meteor',x,y,r:1.5,foe:1});q(1.2,()=>{E.push({t:'boom',x,y,r:1.5,big:1});for(const h of this.foe(u))if(D(h,{x,y})<1.5)this.hurt(u,h,at*1.7)})}return 1}
   if(u.k=='boss3'){u.cn=(u.cn||0)+1;const m=u.cn%3;if(m==1){this.jam=1+(this.R()*3|0);say('jam',{reel:this.jam-1})}else if(m==2){say('knives');for(let i=0;i<8;i++)q(.4+i*.1,()=>{const f=this.foe(u);if(!f.length)return;const g=f[this.R()*f.length|0];E.push({t:'proj',u,f:g,from:{x:u.x,y:u.y},dur:D(u,g)/12,knife:1});this.q.push([this.t+D(u,g)/12,()=>this.hurt(u,g,at*.8)])})}else{const g=F.sort((a,b)=>a.y-b.y)[0];if(g){say('dash');this.blink(u,g);q(.3,()=>{for(const h of near(1.6))if(h.hp>0)this.hurt(u,h,at*1.2);E.push({t:'boom',x:u.x,y:u.y,r:1.5})})}}return 1}return 0}
  if(!F.length)return 0;const tg=u.tg&&u.tg.hp>0?u.tg:F[0];
  if(u.c=='knight'){if(u.p=='blade'){if(D(u,tg)>2.6)return 0;say('leap',{f:tg});u.wait=.8;q(.45,()=>{E.push({t:'boom',x:tg.x,y:tg.y,r:1.4});for(const h of this.foe(u))if(D(h,tg)<1.4){this.hurt(u,h,at*2);h.stun=Math.max(h.stun,1.3)}});return 1}
   if(D(u,tg)>2.2)return 0;u.blk=2.5*u.sp;say('block');if(u.p=='guard')for(const a of A)if(D(a,u)<2.6)this.shield(a,u.mhp*.13*u.sp);return 1}
  if(u.c=='barb'){if(D(u,tg)>1.6)return 0;if(u.p=='dual'){u.fz=4*u.sp;say('frenzy');return 1}say('spin');u.wait=1.3;for(let i=0;i<4;i++)q(.25+i*.25,()=>{for(const h of near(1.7))this.hurt(u,h,at*.7)});return 1}
  if(u.c=='bow'){if(u.p=='multi'){say('volley');for(let i=0;i<9;i++)q(.2+i*.07,()=>{const f=this.foe(u);if(!f.length)return;const g=f[this.R()*f.length|0];E.push({t:'proj',u,f:g,from:{x:u.x,y:u.y},dur:D(u,g)/12});this.q.push([this.t+D(u,g)/12,()=>this.hurt(u,g,at*.9)])});return 1}
   if(D(u,tg)>u.rng+.5)return 0;say('pierce',{f:tg});u.wait=.8;const dx=tg.x-u.x,dy=tg.y-u.y,l=Math.hypot(dx,dy)||1;q(.35,()=>{E.push({t:'beam',u,dx:dx/l,dy:dy/l});for(const h of this.foe(u)){const ax=h.x-u.x,ay=h.y-u.y,pr=(ax*dx+ay*dy)/l,pe=Math.abs(ax*dy-ay*dx)/l;if(pr>0&&pe<.6)this.hurt(u,h,at*2.1)}});return 1}
  if(u.c=='knife'){if(u.p=='venom'){const n=near(2);if(!n.length)return 0;say('spin');for(const h of n){h.poi=Math.min(h.poi+at*.5,at*3);h.poit=4;h.poiby=u}return 1}const f=F.slice().sort((a,b)=>a.hp-b.hp)[0];this.blink(u,f);say('stab',{f});q(.2,()=>this.hurt(u,f,at*2.2,{crit:1}));u.wait=.5;return 1}
  if(u.c=='mage'){const r=u.p=='fire'?1.9:1.45,c=this.cluster(F.filter(f=>D(u,f)<8),r);if(!c)return 0;const x=c.x,y=c.y;u.wait=1;if(u.p=='ice'){say('cast',{ice:1});q(.5,()=>{E.push({t:'ice',x,y,r:1.7});for(const h of this.foe(u))if(D(h,{x,y})<1.7){this.hurt(u,h,at*1.5);h.stun=Math.max(h.stun,h.boss?.8:2)}});return 1}
   say('cast');q(.4,()=>{const du=D(u,{x,y})/9;E.push({t:'proj',u,to:{x,y},from:{x:u.x,y:u.y},dur:du,ball:1});this.q.push([this.t+du,()=>{E.push({t:'boom',x,y,r,fire:1});for(const h of this.foe(u))if(D(h,{x,y})<r){this.hurt(u,h,at*2);if(u.p=='fire'){h.burn=Math.max(h.burn,at*.4);h.burnt=3;h.burnby=u}}}])});return 1}
  if(u.c=='sage'){if(u.p=='star'){say('star');for(const a of A){a.haste=Math.max(a.haste,3.5);a.hv=.3*u.sp;if(a!=u&&a.ct<90)a.ct-=1}return 1}
   const hs=A.filter(a=>a.hp<a.mhp*.95);if(!hs.length)return 0;say('heal');if(u.p=='bishop'){for(const a of hs)this.heal(u,a,at*3.4)}else{const a=hs.sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];this.heal(u,a,at*6)}return 1}
  return 0}
 step(dt){if(this.over)return;this.t+=dt;const slowT=this.run.has('gear')?.5:1;this.meter=Math.min(1,this.meter+dt/(7.5*slowT));
  if(this.q.length){const due=this.q.filter(e=>e[0]<=this.t);if(due.length){this.q=this.q.filter(e=>e[0]>this.t);due.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]())}}
  const en=this.t>40?1+(this.t-40)*.06:1;
  for(const u of this.us){if(u.hp<=0)continue;for(const k of['haste','slow','inv','blk','fz'])if(u[k]>0)u[k]-=dt;
   if(u.reg)u.hp=Math.min(u.mhp,u.hp+u.mhp*u.reg*dt);
   if((u.dt=(u.dt||0)+dt)>.5){u.dt-=.5;if(u.poit>0){u.poit-=.5;this.hurt(u.poiby,u,u.poi*.5,{dot:'p',nols:1,pure:1});if(u.poit<=0)u.poi=0}if(u.burnt>0){u.burnt-=.5;this.hurt(u.burnby,u,u.burn*.5,{dot:'f',nols:1});if(u.burnt<=0)u.burn=0}if(u.hp<=0)continue;if(en>1)this.hurt(null,u,u.mhp*.02*(en-1),{pure:1,dot:'x'});if(u.hp<=0)continue}
   if(u.stun>0){u.stun-=dt;u.mv=0;continue}u.wait-=dt;u.ct-=dt;
   if(!u.tg||u.tg.hp<=0||u.tg.inv>0||(u.rt=(u.rt||0)-dt)<0){u.tg=this.target(u);u.rt=.6}const f=u.tg;u.mv=0;if(!f)continue;
   if(u.ct<=0&&u.wait<=.1){if(this.skill(u))u.ct=u.cd;else u.ct=.3;if(u.wait>.2)continue}
   const d=D(u,f);if(d>u.rng){if(u.wait<.45){const s=u.spd*dt*(u.slow>0?.6:1),dx=(f.x-u.x)/d,dy=(f.y-u.y)/d;u.x+=dx*s;u.y+=dy*s;u.mv=1}}else{u.dv=1;if(u.wait<=0)this.attack(u,f)}}
  // 互相推开
  const L=this.us.filter(u=>u.hp>0);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],m=(a.boss||b.boss)?1.05:.72,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;if(d<m){const p=(m-d)*.35,wa=a.boss?.1:.5,wb=b.boss?.1:.5;a.x-=dx/d*p*wa;a.y-=dy/d*p*wa;b.x+=dx/d*p*wb;b.y+=dy/d*p*wb}}
  for(const u of L){u.x=Math.max(-.2,Math.min(5.2,u.x));u.y=Math.max(-.2,Math.min(7.3,u.y))}
  const a=L.some(u=>u.side==0&&u.hp>0),b=L.some(u=>u.side==1&&u.hp>0);if(!a||!b){this.over=1;this.win=a&&!b}}
}
