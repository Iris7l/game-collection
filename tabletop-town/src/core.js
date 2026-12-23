import {CARDS,DAY,IDEAS0,LV,SPD,PACKS,ROLES,FOES,RAIDS,LAWS,TASKS,NAMES} from './data.js';
export const RM=[1.5,2.1];
export const W=9,H=5,N=W*H;
export function rng(seed){let s=seed>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.get=()=>s;f.set=v=>{s=v};return f}
export const XY=i=>[i%W,i/W|0],dist=(a,b)=>{const[x,y]=XY(a),[u,v]=XY(b);return Math.hypot(x-u,y-v)};
export const near8=i=>{const[x,y]=XY(i),o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&x+a>=0&&x+a<W&&y+b>=0&&y+b<H)o.push((y+b)*W+x+a);return o};
const isR=k=>CARDS[k]&&CARDS[k].t=='r';
export class Town{
 constructor(seed,diff=0){this.r=rng(seed);Object.assign(this,{seed,diff,day:1,t:0,coins:4,slots:Array(N).fill(null),people:[],ideas:IDEAS0.slice(),laws:[],stage:'day',tasks:{},pid:1,cid:1,ev:[],bought:{},stat:{made:0,built:0,kills:0,packs:0,sold:0},manN:0,noIdea:0});
  this.put('tree',21);this.put('bush',23);this.put('rock',22);this.addMan();this.addMan()}
 law(k){return this.laws.includes(k)}
 emit(t,o={}){this.ev.push({t,...o})}
 task(k){const T=TASKS.find(x=>x.k==k);if(!T||this.tasks[k])return;this.tasks[k]=1;this.coins+=T.c;this.emit('task',{T})}
 get curTask(){return TASKS.find(x=>!this.tasks[x.k])}
 addMan(at=-1){const i=this.manN++;const p={id:this.pid++,name:NAMES[i%NAMES.length],look:i%4,job:null,ex:{},lv:0,role:'none',at,hungry:0,hurt:0};this.people.push(p);return p}
 get cap(){return 3+3*this.count('home')+(this.law('cradle')?2:0)}
 count(k){return this.slots.reduce((a,s)=>a+(s&&s.k==k&&!s.site?1:0),0)}
 countAll(k){return this.slots.reduce((a,s)=>a+(s&&s.k==k?1:0),0)}
 total(k){return this.slots.reduce((a,s)=>a+(s&&s.k==k&&!s.site?s.n:0),0)}
 put(k,i,n=1){const C=CARDS[k];this.slots[i]={id:this.cid++,k,n,uses:C.uses||0,buf:{},pr:0,rc:-1,hp:C.t=='b'?this.bhp(k):0};return this.slots[i]}
 bhp(k){return(CARDS[k].hp||35)*(this.law('wall')?2:1)}
 empty(from,pref){let b=-1,bd=1e9;for(let i=0;i<N;i++)if(!this.slots[i]){const d=from>=0?dist(from,i)+((i*7)%5)*.01:Math.abs(i-22);if(d<bd){bd=d;b=i}}return b}
 maxOf(i){return near8(i).some(j=>this.slots[j]&&this.slots[j].k=='depot'&&!this.slots[j].site)?30:10}
 wants(s,k){if(!s||s.site||!CARDS[s.k].rc)return 0;for(const r of CARDS[s.k].rc)if(r.in[k])return r.in[k]*2;return 0}
 // 新东西落到哪
 drop1(k,from,o={}){const S=this.slots;if(isR(k)){if(from>=0&&!o.noFeed)for(const j of near8(from)){const s=S[j],w=this.wants(s,k);if(w&&(s.buf[k]||0)<w&&this.workers(j).length&&(s.rc<0||CARDS[s.k].rc[s.rc].in[k])){s.buf[k]=(s.buf[k]||0)+1;this.emit('fly',{k,from,to:j});return j}}
   let b=-1,bd=1e9;for(let i=0;i<N;i++)if(S[i]&&S[i].k==k&&!S[i].site&&S[i].n<this.maxOf(i)){const d=from>=0?dist(from,i):0;if(d<bd){bd=d;b=i}}if(b>=0){S[b].n++;this.emit('fly',{k,from,to:b});return b}}
  const e=this.empty(from);if(e<0)return-1;this.put(k,e);this.emit('fly',{k,from,to:e,neu:1});return e}
 workers(i){return this.people.filter(p=>p.at==i)}
 slotCap(s){if(!s)return 0;const C=CARDS[s.k];if(s.site)return 3;return C.cap!=null?C.cap:C.t=='r'?0:1}
 // 玩家动作
 assign(p,i){const s=this.slots[i];if(i<0||!s){p.at=-1;return i<0}
  if(CARDS[s.k].arm&&!s.site){const old=p.role;p.role=CARDS[s.k].arm;s.n--;if(s.n<=0)this.slots[i]=null;if(old!='none')this.drop1(old,i);p.at=-1;this.emit('arm',{p});this.task('arm');return true}
  const c=this.slotCap(s);if(!c)return false;const w=this.workers(i).filter(q=>q!=p);if(w.length>=c)w[0].at=-1;p.at=i;if(s.k=='tree')this.task('job');return true}
 move(a,b,n){const S=this.slots,s=S[a],o=S[b];if(!s||a==b)return null;const mv=()=>{S[b]=s;S[a]=o||null;for(const p of this.people)if(p.at==a)p.at=b;else if(p.at==b&&o)p.at=a};
  if(!o){if(n&&n<s.n&&isR(s.k)){this.put(s.k,b,n);s.n-=n;return'split'}mv();return'move'}
  const R=isR(s.k)&&!s.site;
  if(R&&o.k==s.k&&!o.site){const m=Math.min(s.n,this.maxOf(b)-o.n);if(m<=0)return'full';o.n+=m;s.n-=m;if(s.n<=0)S[a]=null;return'stack'}
  if(R&&o.site){const need=(o.need[s.k]||0)-(o.buf[s.k]||0);if(need>0){const m=Math.min(need,s.n);o.buf[s.k]=(o.buf[s.k]||0)+m;s.n-=m;if(s.n<=0)S[a]=null;return'feed'}if(o.k=='mix'){return this.canMix(s.k,o)?this.mix(a,b):'nomix'}return'no'}
  if(R&&CARDS[o.k].rc){const w=CARDS[o.k].rc.some(r=>r.in[s.k]);if(w){const m=Math.min(s.n,8-(o.buf[s.k]||0));if(m<=0)return'full';o.buf[s.k]=(o.buf[s.k]||0)+m;s.n-=m;if(s.n<=0)S[a]=null;return'feed'}}
  if(R&&isR(o.k)&&!o.site&&this.canMix(s.k,o))return this.mix(a,b);
  mv();return'swap'}
 // 两种料叠一起：凑齐某座建筑的料，就想出来了
 canMix(k,o){const ks=[...new Set([k,...(o.k=='mix'?Object.keys(o.buf):[o.k])])];return Object.keys(CARDS).some(q=>{const nd=CARDS[q].need;return nd&&!this.ideas.includes(q)&&Object.keys(nd).length==2&&ks.every(x=>nd[x])})}
 mixGoals(s){const have=s.buf,ks=Object.keys(have);return Object.keys(CARDS).filter(k=>{const nd=CARDS[k].need;return nd&&!this.ideas.includes(k)&&Object.keys(nd).length==2&&ks.every(x=>nd[x])}).map(k=>{const nd=CARDS[k].need,miss=Object.keys(nd).filter(x=>(have[x]||0)<nd[x]).map(x=>[x,nd[x]-(have[x]||0)]);return{k,miss,n:miss.reduce((a,m)=>a+m[1],0)}}).sort((a,b)=>a.n-b.n)}
 mix(a,b){const S=this.slots,s=S[a],o=S[b];const it=o.k=='mix'?o.buf:{[o.k]:o.n};it[s.k]=(it[s.k]||0)+s.n;S[a]=null;let best=null;for(const k in CARDS){const nd=CARDS[k].need;if(!nd||this.ideas.includes(k))continue;const ks=Object.keys(nd);if(Object.keys(it).every(x=>nd[x])&&ks.every(x=>it[x]>=nd[x])){const v=ks.reduce((q,x)=>q+nd[x],0);if(!best||v>best.v)best={k,v}}}
  if(best){S[b]=null;const neu=!this.ideas.includes(best.k);if(neu)this.learn(best.k);this.startSite(best.k,b,it);const st=S[b];for(const x in it){let left=it[x]-(st.need[x]||0);while(left-->0)this.drop1(x,b)}return neu?'new':'site'}
  S[b]={id:o.id,k:'mix',n:1,uses:0,buf:it,pr:0,rc:-1,hp:0,site:1,need:{}};return'mix'}
 unmix(i){const s=this.slots[i];if(!s||s.k!='mix')return;this.slots[i]=null;for(const k in s.buf)for(let n=s.buf[k];n-->0;)this.drop1(k,i)}
 needOf(k){const o={...CARDS[k].need};if(k=='home')o.wood+=Math.min(6,this.countAll('home'));if(this.law('crew'))for(const x in o)o[x]=Math.max(1,o[x]-1);return o}
 startSite(k,i,items){this.slots[i]={id:this.cid++,k,n:1,uses:0,buf:{},pr:0,rc:-1,hp:0,site:1,need:this.needOf(k)};if(items)for(const x in items)if(this.slots[i].need[x])this.slots[i].buf[x]=Math.min(items[x],this.slots[i].need[x]);this.fillSite(i);return i}
 fillSite(i){const s=this.slots[i],S=this.slots;let ok=1;for(const k in s.need){let q=s.need[k]-(s.buf[k]||0);while(q>0){let b=-1,bd=1e9;for(let j=0;j<N;j++)if(S[j]&&S[j].k==k&&!S[j].site){const d=dist(i,j);if(d<bd){bd=d;b=j}}if(b<0)break;S[b].n--;if(S[b].n<=0)S[b]=null;s.buf[k]=(s.buf[k]||0)+1;q--;this.emit('fly',{k,from:b,to:i,take:1})}if(q>0)ok=0}return ok}
 cancel(i){const s=this.slots[i];if(!s||!s.site)return;for(const p of this.workers(i))p.at=-1;if(s.k=='mix')return this.unmix(i);this.slots[i]=null;for(const k in s.buf)for(let n=s.buf[k];n-->0;)this.drop1(k,i)}
 raze(i){const s=this.slots[i];if(!s||s.site)return;for(const p of this.workers(i))p.at=-1;this.slots[i]=null;const nd=CARDS[s.k].need;if(nd)for(const k in nd)for(let n=nd[k]>>1;n-->0;)this.drop1(k,i)}
 price(k){return Math.max(1,Math.floor((CARDS[k].v||0)*(this.law('trade')?1.4:1)+.35))}
 sell(i,n){const s=this.slots[i];if(!s||!isR(s.k)||s.site)return 0;n=Math.min(n||s.n,s.n);const g=n*this.price(s.k);s.n-=n;if(s.n<=0)this.slots[i]=null;this.coins+=g;this.stat.sold+=g;this.task('sell');this.emit('sell',{i,g});return g}
 packPrice(k){return Math.max(1,PACKS[k].c+(k=='manp'?5*(this.bought.manp||0):Math.floor((this.bought[k]||0)/2)*(k=='armsp'?3:1))-(this.law('packs')?2:0)+(this.diff>=2?2:0))}
 learn(k){if(!this.ideas.includes(k)){this.ideas.push(k);this.emit('idea',{k});this.task('idea')}}
 pick(w){let t=0;for(const k in w)t+=w[k];let x=this.r()*t;for(const k in w)if((x-=w[k])<=0)return k}
 buy(k){const c=this.packPrice(k),P=PACKS[k];if(this.coins<c)return null;if(P.man&&this.people.length>=this.cap)return'cap';this.coins-=c;this.bought[k]=(this.bought[k]||0)+1;this.stat.packs++;const out=[];
  if(P.man){const p=this.addMan();out.push({man:p});out.push({k:'ham'},{k:'ham'})}
  else{let n=P.k+(this.law('packs')?1:0);const un=(P.ids||['mill','well','market']).filter(x=>!this.ideas.includes(x)&&(x!='castle'||this.day>=6));if(un.length&&(this.r()<P.idea||this.noIdea>=2&&P.ids)){const x=un[this.r()*Math.min(3,un.length)|0];this.learn(x);out.push({idea:x});this.noIdea=0}else if(P.ids)this.noIdea++;while(n-->0)out.push({k:this.pick(P.w)})}
  let full=0;for(const o of out)if(o.k){o.to=this.drop1(o.k,-1,{noFeed:1});if(o.to<0){full++;this.coins+=1}}if(full)this.emit('full');this.task('pack');return out}
 // —— 干活
 exLv(p,j){const x=p.ex[j]||0;let l=0;while(l<3&&x>=LV[l+1])l++;return l}
 speed(p,j,i){let v=SPD[this.exLv(p,j)];if(p.hungry)v*=.6;if(p.hurt)v*=.6;const L={chop:'axes',mine:'axes',farm:'seeds',cook:'salt',craft:'tools'}[j];if(L&&this.law(L))v*=1.35;if(j=='build'&&this.law('crew'))v*=2;
  const s=this.slots[i];if(s&&(s.k=='field'||s.k=='garden')&&!s.site&&near8(i).some(q=>this.slots[q]&&this.slots[q].k=='well'&&!this.slots[q].site))v*=1.5;return v}
 pull(i,k){const s=this.slots[i];if((s.buf[k]||0)>0)return true;for(const j of near8(i)){const o=this.slots[j];if(o&&o.k==k&&!o.site){return j}}return-1}
 recipe(i){const s=this.slots[i],R=CARDS[s.k].rc;const can=r=>Object.keys(r.in).every(k=>{let h=s.buf[k]||0;for(const j of near8(i)){const o=this.slots[j];if(o&&o.k==k&&!o.site)h+=o.n}return h>=r.in[k]});if(s.rc>=0)return can(R[s.rc])?R[s.rc]:null;return R.find(can)||null}
 take(i,r){const s=this.slots[i];for(const k in r.in)for(let n=r.in[k];n-->0;){if((s.buf[k]||0)>0){s.buf[k]--;continue}for(const j of near8(i)){const o=this.slots[j];if(o&&o.k==k&&!o.site){o.n--;if(o.n<=0)this.slots[j]=null;this.emit('fly',{k,from:j,to:i,take:1});break}}}}
 status(i){const s=this.slots[i];return s?s.st:''}
 work(dt){const S=this.slots;for(let i=0;i<N;i++){const s=S[i];if(!s)continue;const C=CARDS[s.k]||{},w=this.workers(i);s.st='';
   if(s.site){if(s.k=='mix')continue;const ok=this.fillSite(i);if(!ok){s.st='缺少材料';continue}if(!w.length){s.st='等待建造';continue}let v=0;for(const p of w)v+=this.speed(p,'build',i);const T=4+Object.values(s.need).reduce((a,b)=>a+b,0)*.9;s.pr+=dt*v/T;s.go=1;if(s.pr>=1){const k=s.k;const n=this.put(k,i);for(const p of w){this.gain(p,'build',3);if(this.slotCap(n)<=w.indexOf(p))p.at=-1}this.stat.built++;this.emit('built',{i,k});if(k=='home')this.task('home');if(k=='garden'||k=='field')this.task('garden');if(k=='tower')this.task('tower');if(k=='castle')this.task('castle')}continue}
   if(!w.length){if(s.k!='home')s.go=0;continue}
   if(s.k=='home'){if(w.length<2){s.st='需要两人';s.pr=0;continue}if(this.people.length>=this.cap){s.st='人口已满';s.pr=0;continue}const T=(12+4.5*this.people.length)*(this.law('cradle')?.5:1);s.pr+=dt/T;s.go=1;if(s.pr>=1){s.pr=0;const p=this.addMan();for(const q of w)q.at=-1;this.emit('baby',{i,p});this.task('baby');if(this.people.length>=8)this.task('pop8')}continue}
   const p=w[0];
   if(C.train){s.go=1;for(const q of w){if(q.lv>=4){s.st='已满级';q.at=-1;continue}q.tr=(q.tr||0)+dt/(C.time*(1+q.lv*.5));if(q.tr>=1){q.tr=0;q.lv++;this.emit('train',{i,p:q});}}s.pr=w[0].tr||0;continue}
   if(C.sell){if(!s.cur){let b=-1,bv=0;for(const j of near8(i)){const o=S[j];if(o&&isR(o.k)&&!o.site&&this.price(o.k)>bv){bv=this.price(o.k);b=j}}if(b<0){s.st='无可售物资';s.go=0;continue}s.cur=S[b].k;S[b].n--;if(S[b].n<=0)S[b]=null;this.emit('fly',{k:s.cur,from:b,to:i,take:1})}s.go=1;s.pr+=dt*this.speed(p,'craft',i)/C.time;if(s.pr>=1){s.pr=0;const g=Math.ceil(this.price(s.cur)*1.5);this.coins+=g;this.stat.sold+=g;s.cur=null;this.gain(p,'craft',.5);this.emit('sell',{i,g})}continue}
   let r=C.t=='n'?{in:{},out:C.out,time:C.time}:null;
   if(!r){if(!C.rc)continue;if(s.cr!=null)r=C.rc[s.cr];else{const q=this.recipe(i);if(!q){s.st='缺少材料';s.go=0;continue}this.take(i,q);s.cr=C.rc.indexOf(q);r=q}}
   s.go=1;s.pr+=dt*this.speed(p,C.job,i)/r.time;if(s.pr>=1){
    if(s.out==null){s.out=r.out.slice();if(this.law('lucky')&&this.r()<.2)s.out.push(r.out[0])}
    while(s.out.length){if(this.drop1(s.out[0],i)<0){s.st='没有空位';s.pr=1;break}s.out.shift();this.stat.made++}if(s.out.length)continue;s.out=null;s.pr=0;s.cr=null;this.gain(p,C.job,1);if(s.k=='mill')this.task('chain');
    if(C.t=='n'){s.uses--;this.emit('used',{i});if(s.uses<=0){S[i]=null;for(const q of w)q.at=-1;this.emit('gone',{i,k:s.k});const nx=S.findIndex((o,j)=>o&&o.k==s.k&&!o.site&&!this.workers(j).length);if(nx>=0)p.at=nx}}}}}
 gain(p,j,n){const a=this.exLv(p,j);p.ex[j]=(p.ex[j]||0)+n*(this.law('teach')?2:1);if(this.exLv(p,j)>a)this.emit('skill',{p,j,l:this.exLv(p,j)})}
 step(dt){if(this.stage=='day'){this.t+=dt;this.work(dt);if(this.t>=DAY){this.t=DAY;this.stage='dusk'}}else if(this.stage=='raid')this.fight(dt)}
 get eat(){return 3-(this.law('thrift')?1:0)+(this.diff>=1?1:0)}
 get foodHave(){return this.slots.reduce((a,s)=>a+(s&&isR(s.k)&&!s.site?(CARDS[s.k].f||0)*s.n:0),0)}
 get foodNeed(){return this.people.length*this.eat}
 // 天黑：吃饭
 supper(){const L=[];let left=[];for(const p of this.people.slice()){let q=this.eat;while(q>0){let b=-1,bv=1e9;for(let i=0;i<N;i++){const s=this.slots[i];if(s&&isR(s.k)&&!s.site&&CARDS[s.k].f){const v=CARDS[s.k].v/CARDS[s.k].f+Math.abs(CARDS[s.k].f-q)*.05;if(v<bv){bv=v;b=i}}}if(b<0)break;const s=this.slots[b];q-=CARDS[s.k].f;s.n--;this.emit('fly',{k:s.k,from:b,to:-1,p});if(s.n<=0)this.slots[b]=null}
   if(q>0){p.hungry++;if(p.hungry>=2&&this.people.length>1){left.push(p);this.people=this.people.filter(x=>x!=p)}else L.push(p)}else p.hungry=0}
  for(const p of this.people)p.hurt=0;return{hungry:L,left}}
 get raid(){return RAIDS[this.day]||(this.endless&&this.day%3==0?this.endRaid():null)}
 endRaid(){const k=(this.day-12)/3;return{minion:5+k|0,archer:3+k|0,warrior:3+k|0,fmage:1+(k/2|0),king:k%2?0:1}}
 nextRaid(){for(let d=this.day;d<=200;d++){if(RAIDS[d]||(this.endless&&d>12&&d%3==0))return d;if(d>12&&!this.endless)return 0}}
 // —— 打仗：就在桌面上打
 startRaid(){this.stage='raid';const B=this.bt={u:[],q:[],t:0,ev:[]};const cas=this.count('castle')&&this.slots.some(s=>s&&s.k=='castle'&&!s.site)?1.25:1,dr=this.law('drill')?1.3:1;
  this.people.forEach((p,i)=>{const R=ROLES[p.role],k=(1+.32*p.lv)*dr*cas;let[x,y]=p.at>=0?XY(p.at):[2+i%6,H+.1];B.u.push({side:0,p,x,y:y+.3,hp:R.hp*k,mhp:R.hp*k,atk:R.atk*k*(p.role!='none'&&this.law('forge')?1.35:1),as:R.as,rng:R.rng,spd:1.9,w:this.r()*.5})});
  for(let i=0;i<N;i++){const s=this.slots[i];if(!s||s.site||CARDS[s.k].t!='b')continue;const[x,y]=XY(i),C=CARDS[s.k];s.hp=this.bhp(s.k);B.u.push({side:0,b:i,s,x,y,hp:s.hp,mhp:s.hp,atk:(C.atk||0)*(this.law('wall')?1.5:1),as:.9,rng:C.atk?3.6:0,spd:0,w:this.r()})}
  const m=({3:.8,6:1.05,9:RM[0],12:RM[1]}[this.day]||RM[1]*(1+(this.day-12)*.15))*(this.diff>=1?1.2:1);for(const k in this.raid)for(let j=0;j<this.raid[k];j++){const F=FOES[k];B.u.push({side:1,k,x:F.boss?4:this.r()*(W-1),y:-1-this.r()*.6,hp:F.hp*m,mhp:F.hp*m,atk:F.atk*m,as:F.as,rng:F.rng,spd:F.spd,aoe:F.aoe,boss:F.boss,w:1+this.r(),cd:6})}
  B.u.forEach((u,i)=>u.id=i);return B}
 fight(dt){const B=this.bt;if(B.over)return;B.t+=dt;const D=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y));const lim=u=>{if(!u.side&&u.y<-1)u.y=-1};const live=s=>B.u.filter(u=>u.side==s&&u.hp>0);
  const hurt=(a,b,n)=>{if(b.hp<=0)return;b.hp-=n;B.ev.push({t:'hit',u:b,n});if(b.hp<=0){b.hp=0;B.ev.push({t:'die',u:b});if(b.side)this.stat.kills++;if(b.b!=null){const i=b.b,k=b.s.k;this.slots[i]={id:this.cid++,k,n:1,uses:0,buf:{},pr:0,rc:-1,hp:0,site:1,need:Object.fromEntries(Object.entries(CARDS[k].need).map(([x,v])=>[x,Math.max(1,v>>1)]))};B.ev.push({t:'ruin',i})}}};
  B.q=B.q.filter(e=>e[0]>B.t||(e[1](),0));
  for(const u of B.u){if(u.hp<=0||u.side==0&&u.b!=null&&!u.atk)continue;u.w-=dt;u.mv=0;if(u.p&&!u.b&&(u.ht=(u.ht||0)+dt)>1){u.ht=0;if(B.u.some(c=>c.b!=null&&c.hp>0&&c.s.k=='church'&&D(c,u)<3))u.hp=Math.min(u.mhp,u.hp+u.mhp*.06)}
   const F=live(1-u.side);if(!F.length)continue;let f=null,bd=1e9;for(const g of F){let d=D(u,g);if(u.side==1&&g.b!=null)d=d*1.25+(g.atk?0:.8);if(d<bd){bd=d;f=g}}const d=D(u,f)-(f.b!=null?.45:0);u.f=f;
   if(u.boss&&(u.cd-=dt)<=0){u.cd=7;const x=f.x,y=f.y;B.ev.push({t:'warn',x,y,r:1.5,u});u.w=1.6;B.q.push([B.t+1.1,()=>{if(u.hp<=0)return;B.ev.push({t:'slam',x,y,r:1.5});for(const g of live(0))if(Math.hypot(g.x-x,g.y-y)<1.5)hurt(u,g,u.atk*1.3)}]);continue}
   if(d>u.rng){if(u.spd&&u.w<.4){const l=D(u,f)||1;u.x+=(f.x-u.x)/l*u.spd*dt;u.y+=(f.y-u.y)/l*u.spd*dt;lim(u);u.mv=1}}
   else if(u.w<=0){u.w=1/u.as;const fl=u.rng>1.5?D(u,f)/9:0;B.ev.push({t:'atk',u,f,fl});B.q.push([B.t+.28+fl,()=>{if(u.hp<=0&&!fl)return;hurt(u,f,u.atk);if(u.aoe)for(const g of live(0))if(g!=f&&D(g,f)<1)hurt(u,g,u.atk*.5)}])}}
  const L=B.u.filter(u=>u.hp>0&&u.b==null);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.boss||b.boss?.75:.45;if(d<m){const p=(m-d)*.4;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
  L.forEach(lim);if(!live(1).length)B.over=1,B.win=1;else if(!B.u.some(u=>u.p&&u.hp>0))B.over=1}
 endRaidNow(){const B=this.bt;for(const u of B.u)if(u.p){if(u.hp<=0)u.p.hurt=1;}for(const p of this.people)if(p.at>=0&&!this.slotCap(this.slots[p.at]))p.at=-1;this.bt=null;const w=!!B.win;if(!w){this.stage='lost'}else if(this.day==12&&!this.endless)this.stage='won';else{this.coins+=4+this.day}return w}
 lawOffer(){const o=Object.keys(LAWS).filter(k=>!this.law(k)),r=[];while(r.length<3&&o.length)r.push(o.splice(this.r()*o.length|0,1)[0]);return r}
 dawn(){this.day++;this.t=0;this.stage='day';const n=1+(this.law('dawn')?2:0);const got=[];for(let i=0;i<n;i++){const k=this.pick({tree:4,bush:4,rock:4,wild:2,vein:this.day>4?1.5:0});if(this.drop1(k,-1)>=0)got.push(k)}return got}
 save(){const o={};for(const k of Object.keys(this))if(!['r','bt','ev'].includes(k))o[k]=this[k];o.rs=this.r.get();return JSON.stringify(o)}
 static load(s){const o=JSON.parse(s),t=Object.create(Town.prototype);Object.assign(t,o);t.r=rng(1);t.r.set(o.rs);t.ev=[];t.bt=null;return t}
}
