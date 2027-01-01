import{T,BUILT,REG,roomAt,cell,setCell,setBlocks}from'./world.js';import{hitsSolid}from'./phys.js';
import{W,rnd,clamp,lerp,fx,burst,ring,shake,stop,shot,box,hit,pick,seed,NAIL,has,newSave,text}from'./core.js';
import*as G from'./gl.js';import{spr,puppet,HERO,M,tex}from'./puppet.js';import{mkFoe,foeStep,foeDraw,foeGlow}from'./foes.js';
import{mkPlayer,playerStep,heroPose,heroDraw,strike,maxHp,addAp,GOLD,ROSE,SK}from'./player.js';import{mkBoss,bossStep,bossDraw,BI}from'./boss.js';
import{CHARM,ABIL,SIGN,TALK,NAME,BOSSLINE,BOSSEND,PAGES,ITEM}from'./text.js';import{snd,music}from'./audio.js';
const {VW,VH}=G;W.opt={shake:1,flash:1,god:0,speed:1,ab:1};W.zoom=0;W.style=0;W.snd=snd;
export const FEET=o=>(W.room.y+o.y+1)*T;
const RG=()=>REG[W.room.r];
export const itemKey=(r,o)=>o.k==='shard'||o.k==='page'||o.k==='thread'||o.k==='charm'?`it_${o.a}`:`it_${r.id}_${o.x}`;
export const ITEMK=['shard','page','thread','charm','chest','slam'];
export const roomItems=r=>BUILT[r.id].ob.filter(o=>ITEMK.includes(o.k)&&!W.S.flags[itemKey(r,o)]);
// ——— 存档 ———
let mem=null;export const store={get(k){try{return localStorage.getItem(k)}catch{return mem&&mem[k]}},set(k,v){try{localStorage.setItem(k,v)}catch{mem=mem||{};mem[k]=v}}};
export const saveGame=()=>{if(!W.rush&&W.S)store.set('nfb_save',JSON.stringify(W.S))};
export const loadGame=()=>{try{const s=JSON.parse(store.get('nfb_save'));return s&&s.v?{...newSave(),...s}:null}catch{return null}};
// ——— 进房 ———
const deco={};
function decorate(r){if(deco[r.id])return deco[r.id];const R=seed([...r.id].reduce((a,c)=>a*31+c.charCodeAt(0),7)),d=[],B=BUILT[r.id],bossy=B.ob.some(o=>o.k==='boss');const busy=B.ob.filter(o=>['bench','tortoise','mouse','spider','bear','piano','chest','sign'].includes(o.k)).map(o=>o.x);
 for(let y=2;y<r.h;y++){let x=1;while(x<r.w-1){const ok=i=>i<r.w&&B.g[y*r.w+i]===1&&B.g[(y-1)*r.w+i]===0&&B.g[(y-3)*r.w+i]!==1;if(!ok(x)){x++;continue}let e=x;while(ok(e))e++;const n=e-x;let q=x+.8+R()*1.6;let k=R()*4|0;while(q<e-.8){const kind=['lamp','d1','d3','lamp','d2'][k++%5];const tall=B.g[Math.max(0,y-5)*r.w+(q|0)]===0;const h={lamp:158,d1:138,d2:tall?250:150,d3:kind==='d3'&&r.r==='loft'?120:112}[kind];if(!busy.some(b=>Math.abs(b-q)<2)&&n>2)d.push({k:kind,x:(r.x+q)*T,y:(r.y+y)*T,h:h*(.9+R()*.2),dir:R()<.5?-1:1,z:kind==='lamp'?1:0});q+=(bossy?5.5:3.4)+R()*3.6}x=e+1}}
 // 高处的吊灯光斑
 for(let i=0;i<r.w/14;i++)d.push({k:'shaft',x:(r.x+4+R()*(r.w-8))*T,y:(r.y+2)*T,w:60+R()*110,h:r.h*T*.8});
 const g=B.g,D=new Float32Array((r.w+1)*(r.h+1));const op=(x,y)=>x>=0&&y>=0&&x<r.w&&y<r.h&&g[y*r.w+x]!==1;
 for(let y=0;y<=r.h;y++)for(let x=0;x<=r.w;x++){let m=3;for(let j=-3;j<3;j++)for(let i=-3;i<3;i++)if(op(x+i,y+j)){const dx=i>=0?i:-i-1,dy=j>=0?j:-j-1;m=Math.min(m,Math.hypot(dx,dy))}D[y*(r.w+1)+x]=m}
 const fg=[];for(let i=0;i<r.w/20;i++)fg.push({x:R()*r.w*T*1.35,k:['d2','d3','lamp'][R()*3|0],h:190+R()*110,top:R()<.35,dir:R()<.5?1:-1});
 return deco[r.id]={d,D,fg}}
export function enterRoom(id,snap){const r=BUILT[id];W.room=r;W.deco=decorate(r);W.foes=[];W.shots=[];W.drops=W.drops.filter(d=>d.t<0);W.boss=null;W.cut=null;W.arena=null;const S=W.S;const first=!S.seen[id];S.seen[id]=1;
 for(const o of r.ob)if(o.k==='enemy'){let t=o.t==='lamp'?'lamp2':o.t;W.foes.push(mkFoe(t,(r.x+o.x+.5)*T,(r.y+o.y+1)*T-1-(['moth','gull','jelly','balloon','owl','choir','bat'].includes(t)?14:0),r.r))}
 W.obs=r.ob.filter(o=>o.k!=='enemy').map(o=>({...o,X:(r.x+o.x+.5)*T,Y:(r.y+o.y+1)*T,t:rnd(6)}));
 const bo=r.ob.find(o=>o.k==='boss');if(bo&&(!S.flags['boss_'+bo.a]||W.rush))W.bossAt=bo;else W.bossAt=null;if(bo&&!W.bossAt)rewardOb(bo.a);
 if(S.drop&&S.drop.room===id)W.obs.push({k:'bouquet',X:S.drop.x,Y:S.drop.y,t:0});
 if(W.regName!==r.r){W.regName=r.r;W.ui.region(REG[r.r].n)}W.ui.roomName&&W.ui.roomName(r.name);
 music(W.bossAt?null:REG[r.r].mus);const R=REG[r.r];G.post.g0=R.g0;G.post.g1=R.g1;W.cam.init=0;if(snap)camStep(0,true);W.ui.hud()}
const REW={king:'rose',captain:'dash',harlequin:'claw',prima:'dj',rigger:'hook'};
function rewardOb(id){const a=REW[id];if(a&&!W.S.ab[a])W.obs.push({k:'abil',a,X:(W.room.x+W.room.w/2)*T,Y:(W.room.y+W.room.ob.find(o=>o.k==='boss').y+1)*T,t:0})}
export function goto(room,x,y,after){W.tr=1;W.trT=0;W.trGo=()=>{enterRoom(room);const p=W.p,b=p.b;b.x=x;b.y=y;b.vx=b.vy=0;b.hook=null;b.dash=0;p.safe={x,y};camStep(0,true);after&&after()}}
export function spawnAtBench(){const S=W.S,B=S.bench,r=BUILT[B.room];W.p=mkPlayer((r.x+B.x+.5)*T,(r.y+B.y)*T-1);setBlocks(S.flags);enterRoom(B.room);W.p.sit=S.benches.includes(B.room)?1:0;camStep(0,true)}
// ——— 回调 ———
W.cheer=k=>{const p=W.p.b;if(k)text(p.x,p.y-110,'好戏！');snd('clap',1.3);for(let i=0;i<8;i++)fx({x:p.x+rnd(-160,160),y:p.y-260-rnd(120),vy:rnd(60,140),vx:rnd(-30,30),k:'leaf',r:7,c:ROSE,life:1.8,vr:4,drag:.2})};
W.drop=(x,y,n)=>{while(n>0){const v=n>=25?10:n>=8?3:1;n-=v;W.drops.push({x,y:y-20,vx:rnd(-190,190),vy:-rnd(200,430),v,t:0,rot:rnd(6)})}};
W.killFoe=(f,dx)=>{f.dead=1;W.S.kills++;W.drop(f.x,f.y-20,Math.round(f.pet*rnd(.85,1.2)));burst(f.x,f.y-f.h/2,22,[.75,.6,.42],{r:7,s1:460,dx:dx*160,life:.9});burst(f.x,f.y-f.h/2,10,GOLD,{add:1,g:100});ring(f.x,f.y-f.h/2,f.h,[1,.85,.6],.3);snd('break');stop(.07);shake(5);W.foes=W.foes.filter(o=>o!==f);if(f.type==='balloon'){ring(f.x,f.y-50,130,[1,.5,.2],.3,12);if(f.boom&&hit(box(f.x,f.y+30,180,180),W.p.hb()))W.p.hurt(1,f.x,null)}};
W.slamLand=(x,y)=>{const S=W.S,d=[20,28,36,45,56][S.nail];snd('slam');shake(13);ring(x,y-10,190,GOLD,.4,12);burst(x,y,26,[.8,.65,.45],{s1:520,dy:-120});for(const s of[-1,1])fx({x:x+s*40,y,k:'ring',R:120,life:.3,r:6,c:GOLD,add:1});const h=box(x,y+40,290,150);for(const f of[...W.foes])if(hit(h,box(f.x,f.y,f.w,f.h)))strike(f,d,f.x,f.y-30,'slam',Math.sign(f.x-x)||1);if(W.boss&&W.boss.live&&hit(h,W.boss.box()))strike(W.boss,d,W.boss.x,y-50,'slam',1);W.p.mark('slam');W.p.inv=Math.max(W.p.inv,.35);
 for(const o of W.obs)if(o.k==='brk'&&!S.flags['b_'+W.room.id+o.x]&&x>o.X-T-10&&x<o.X-T/2+o.a*T+T/2&&Math.abs(y-(o.Y-T))<26){S.flags['b_'+W.room.id+o.x]=1;setBlocks(S.flags);snd('break');burst(x,y+30,40,[.7,.5,.3],{r:9,s1:600,life:1.1});saveGame()}};
W.hitObj=(h,dir,a)=>{for(const o of W.obs){if(o.k==='bell'&&!a.hit.has(o)&&hit(h,box(o.X,o.Y,50,60))){a.hit.add(o);ringBell(o)}if(o.k==='chest'&&!done(o)&&!a.hit.has(o)&&hit(h,box(o.X,o.Y,70,60))){a.hit.add(o);o.n=(o.n||0)+1;snd('hit');shake(4);burst(o.X,o.Y-30,8,[.8,.6,.3]);W.drop(o.X,o.Y-30,6);if(o.n>=3){W.S.flags[itemKey(W.room,o)]=1;snd('break');W.drop(o.X,o.Y-30,+String(o.a).replace(/\D/g,''));burst(o.X,o.Y-30,26,GOLD,{add:1});saveGame()}}}};
const done=o=>W.S.flags[itemKey(W.room,o)];
function ringBell(o){snd('bell');ring(o.X,o.Y-30,120,GOLD,.6);o.sw=1;if(!W.S.flags[o.a]){W.S.flags[o.a]=1;setTimeout(()=>snd('gate'),350);shake(6);setBlocks(W.S.flags);for(const g of W.obs)if(g.k==='gate'&&g.b===o.a)g.open=1;saveGame()}}
W.spikeBack=()=>{W.tr=1;W.trT=0;W.trGo=()=>{const p=W.p;p.b.x=p.safe.x;p.b.y=p.safe.y;p.b.vx=p.b.vy=0;p.b.dash=0;p.b.kb=0;p.b.hook=null;p.slam=0;p.inv=Math.max(p.inv,1);for(const s of W.shots)s.life=0;camStep(0,true)}};
W.die=()=>{const p=W.p,S=W.S;S.hp=0;p.dead=.001;S.deaths++;W.slow=.3;W.slowT=.7;snd('die');music(null);burst(p.b.x,p.b.y-40,50,[.95,.93,.88],{r:7,s1:480,life:1.4});burst(p.b.x,p.b.y-40,26,ROSE,{k:'leaf',r:8,g:140,life:2});G.post.desat=.7;
 if(!W.rush){if(S.diff>0&&S.petals>0){S.drop={room:W.room.id,x:p.safe.x,y:p.safe.y,n:S.petals};S.petals=0}saveGame()}};
W.bossDying=b=>{music(null);W.cut={t:0};snd('clap');W.bossT=0};
function respawn(){const S=W.S;S.hp=maxHp();S.ap=0;G.post.desat=0;if(W.rush){W.ui.rushEnd(false);return}W.boss=null;W.ui.bossBar(null);spawnAtBench();W.p.sit=1}
// ——— 头目 ———
function sealDoors(on){if(!on){setBlocks(W.S.flags);W.seal=0;return}const r=W.room;W.seal=1;for(let y=0;y<r.h;y++)for(const x of[0,r.w-1])if(r.g[y*r.w+x]!==1)setCell(r.x+x,r.y+y,4);for(let x=0;x<r.w;x++)for(const y of[0,r.h-1])if(r.g[y*r.w+x]!==1)setCell(r.x+x,r.y+y,4);snd('gate');shake(6)}
function startBoss(){const r=W.room,o=W.bossAt;W.bossAt=null;const fl=(r.y+o.y+1)*T;W.arena={x0:(r.x+1)*T,x1:(r.x+r.w-1)*T,y0:(r.y+2)*T,fl};if(o.a==='critic')W.arena.y0=fl-15*T;const b=W.boss=mkBoss(o.a,(r.x+o.x+.5)*T,o.a==='critic'?fl-250:fl,W.rush);const met=W.S.flags['met_'+o.a]||W.rush;W.cut={t:0};W.p.b.vx=0;sealDoors(1);
 const go=()=>{W.S.flags['met_'+o.a]=1;snd('roar');W.ui.bossCard(b.n,b.s);music(b.mus);shake(8);W.cut={t:0,till:met?.7:1.7,then(){W.cut=null;b.live=true;W.ui.bossBar(b)}}};
 if(met)W.cut={t:0,till:.35,then:go};else W.cut={t:0,till:.6,then:()=>W.ui.talk(b.n,BOSSLINE[o.a],go,'boss')}}
function bossDone(){const b=W.boss,S=W.S;W.boss=null;W.cut=null;W.ui.bossBar(null);sealDoors(0);if(W.rush){W.rush.i++;W.ui.rushNext();return}S.flags['boss_'+b.id]=1;if(['king','harlequin','rigger','critic'].includes(b.id))S.notch++;S.hp=Math.min(maxHp(),S.hp+2);W.drop(b.x,b.y-60,{king:60,captain:90,harlequin:130,prima:170,rigger:220,critic:500}[b.id]||0);saveGame();
 if(b.id==='director'){W.cut={};W.ui.ending();return}
 W.cut={};W.ui.talk('',[BOSSEND[b.id]],()=>{W.cut=null;rewardOb(b.id);music(RG().mus)});}
// ——— 交互 ———
const TALKERS=['tortoise','mouse','spider','bear','piano'];
function interact(){const p=W.p,b=p.b,S=W.S;p.near=null;if(W.cut||p.dead||!b.g)return;let bd=70;for(const o of W.obs){const d=Math.abs(o.X-b.x);if(Math.abs(o.Y-b.y)>60)continue;const l=o.k==='bench'?(p.sit?null:'坐下休息'):TALKERS.includes(o.k)?'交谈':null;if(l&&d<bd){bd=d;p.near={o,l}}}}
export function use(o){const p=W.p,S=W.S;if(o.k==='bench'){p.b.x=o.X;p.b.vx=0;p.b.f=1;p.sit=1;S.hp=maxHp();S.bench={room:W.room.id,x:o.x,y:o.y+1};if(!S.benches.includes(W.room.id))S.benches.push(W.room.id);snd('heal');ring(o.X,o.Y-50,140,GOLD,.6);const id=W.room.id,x=p.b.x,y=p.b.y;const r=W.room;W.foes=[];for(const e of r.ob)if(e.k==='enemy'){const t=e.t==='lamp'?'lamp2':e.t,X=(r.x+e.x+.5)*T;if(Math.abs(X-x)>500)W.foes.push(mkFoe(t,X,(r.y+e.y+1)*T-1,r.r))}saveGame();W.ui.hud();W.ui.bench();return}
 p.b.f=Math.sign(o.X-p.b.x)||1;let l=TALK[o.k](S,W.room.id);const shop=o.k==='spider';if(l===0){W.ui.shop();return}l=[...l];let lift=0;if(l[0]==='@lift'){l.shift();lift=1}W.cut={};W.ui.talk(NAME[o.k],l,()=>{W.cut=null;if(o.k==='tortoise'&&W.room.id==='K1')S.flags.t_K1=1;if(shop){S.flags.t_spider=1;W.ui.shop()}if(lift){S.lift=1;W.ui.gain('升降梯钥匙','在梳妆台前休息时，可以乘升降梯前往其他曾经休息过的梳妆台。','key')}saveGame()},o.k)}
function pickup(o){const S=W.S,k=itemKey(W.room,o);S.flags[k]=1;snd('get');ring(o.X,o.Y-30,150,GOLD,.6,8);burst(o.X,o.Y-30,26,GOLD,{add:1,g:100,life:1});
 if(o.k==='shard'){S.shards++;const full=S.shards%2===0;if(full){S.hpMax++;S.hp=maxHp()}W.ui.gain(ITEM.shard[0],full?ITEM.shard[2]:ITEM.shard[1],'mask')}
 if(o.k==='thread'){S.threads++;W.ui.gain(ITEM.thread[0],ITEM.thread[1],'thread')}
 if(o.k==='page'){S.pages++;W.ui.gain(ITEM.page[0],PAGES[S.pages-1],'page')}
 if(o.k==='charm'){S.charms.push(o.a);W.ui.gain(CHARM[o.a].n,CHARM[o.a].d+'可在梳妆台前佩戴。',o.a)}
 if(o.k==='slam'){S.ab.slam=1;W.ui.gain(ABIL.slam.n,ABIL.slam.d,ABIL.slam.i,'spell')}saveGame();W.ui.hud()}
function objStep(dt){const p=W.p,b=p.b,S=W.S;for(const o of[...W.obs]){o.t+=dt;if(o.sw)o.sw=Math.max(0,o.sw-dt*.5);const near=Math.abs(o.X-b.x)<44&&Math.abs(o.Y-30-(b.y-38))<58;
  if((['shard','page','thread','charm','slam'].includes(o.k))&&!done(o)&&near&&!p.dead)pickup(o);
  if(o.k==='abil'&&near&&!W.cut){S.ab[o.a]=1;W.obs=W.obs.filter(q=>q!==o);snd('get');ring(o.X,o.Y-40,240,GOLD,.8,12);const A=ABIL[o.a];saveGame();W.ui.gain(A.n,A.d,A.i,A.k)}
  if(o.k==='bouquet'&&near){W.obs=W.obs.filter(q=>q!==o);if(S.drop){W.drop(o.X,o.Y-20,S.drop.n);S.drop=null}snd('clap',1.2);burst(o.X,o.Y-30,24,ROSE,{k:'leaf',r:8,g:160,life:1.3});saveGame()}}
 const sg=W.obs.find(o=>o.k==='sign'&&Math.abs(o.X-b.x)<130&&Math.abs(o.Y-b.y)<120);W.ui.hint(sg&&!W.cut?sg.a:null);
 for(const d of W.drops){d.t+=dt;d.rot+=dt*3;const dx=b.x-d.x,dy=b.y-36-d.y,l=Math.hypot(dx,dy),R=has('glove')?900:150;if(l<R&&d.t>.45){d.vx+=dx/l*3600*dt;d.vy+=dy/l*3600*dt;d.vx*=.92;d.vy*=.92;d.x+=d.vx*dt;d.y+=d.vy*dt}else{d.vy=Math.min(d.vy+900*dt,260);d.vx*=.985;const ny=d.y+d.vy*dt,c=cell(Math.floor(d.x/T),Math.floor(ny/T));if(c===1||c===2&&d.vy>0||c===4||c===6){d.vy=d.vy>0?0:-d.vy*.3;d.vx*=.8}else d.y=ny;const nx=d.x+d.vx*dt;if(cell(Math.floor(nx/T),Math.floor((d.y-2)/T))===1)d.vx*=-.5;else d.x=nx}
  if(l<34&&d.t>.3){d.dead=1;S.petals+=d.v;snd('petal');W.ui.hud()}}W.drops=W.drops.filter(d=>!d.dead)}
// ——— 弹幕 ———
const solidS=(s,x,y)=>{const c=cell(Math.floor(x/T),Math.floor(y/T));return c===1||c===6||(c===4&&s.kind!=='rose')};
function shotStep(dt){const p=W.p;for(const s of W.shots){s.t+=dt;s.life-=dt;s.rot+=s.vr*dt;if(s.life<=0)continue;const live=!(s.delay&&s.t<s.delay);
  if(s.kind==='bag'&&!live)continue;s.vy+=s.g*dt;if(s.ax)s.vx+=s.ax*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.kind==='anchor'){if(s.t>.5&&!s.rt){s.rt=1;s.vx*=-1}if(s.rt&&Math.abs(s.x-s.own.x)<60)s.life=0}
  if(s.ground){if(solidS(s,s.x+Math.sign(s.vx)*18,s.y-4)||![1,2,4,6].includes(cell(Math.floor(s.x/T),Math.floor((s.y+30)/T)))){s.life=0;burst(s.x,s.y,5,[.8,.7,.5]);continue}if(Math.random()<.5)burst(s.x,s.y+14,1,[.8,.65,.45],{g:200,dy:-120})}
  else if(s.solid&&solidS(s,s.x,s.y)){s.life=0;burst(s.x,s.y,s.kind==='rose'?16:7,s.c,{k:s.kind==='rose'?'leaf':'dot',r:s.kind==='rose'?7:4});if(s.kind==='bag'){shake(5);snd('slam');if(hit(box(s.x,s.y+20,110,60),p.hb()))p.hurt(1,s.x,null)}continue}
  if(s.kind==='rose')fx({x:s.x+rnd(-10,10),y:s.y+rnd(-10,10),k:'leaf',r:5,c:ROSE,life:.5,vr:6,vx:rnd(-40,40),vy:rnd(-20,60)});
  if(s.good){const h=s.kind==='icespike'?box(s.x,s.y+20,46,54):box(s.x,s.y+s.r,s.r*2.1,s.r*2.1);const tr=o=>{if(s.multi){if(s.multi.has(o))return;s.multi.add(o)}const r=strike(o,s.dmg,s.x,s.y,'rose',Math.sign(s.vx)||1);if(r){p.mark(s.kind==='icespike'?'dash':'rose');if(!s.multi){s.life=0}if(r==='block')s.life=0}};
   for(const f of[...W.foes])if(s.life>0&&hit(h,box(f.x,f.y,f.w,f.h)))tr(f);if(W.boss&&W.boss.live&&s.life>0&&hit(h,W.boss.box()))tr(W.boss);for(const o of W.obs)if(o.k==='bell'&&s.kind==='rose'&&!o.sw&&hit(h,box(o.X,o.Y,56,66)))ringBell(o);continue}
  if(!live)continue;if(s.delay&&!s.on){s.on=1;if(s.kind==='pillar'){snd(s.sub==='ice'?'ice':'swish');burst(s.x,s.y,8,s.c,{dy:-300,add:1})}if(s.kind==='string')snd('string');if(s.kind==='spot'||s.kind==='lens')snd('beam')}
  let h=null;if(s.kind==='pillar')h=box(s.x,s.y+10,s.r*1.5,s.hh*.85);else if(s.kind==='string')h=box(s.x,s.y+320,16,900);else if(s.kind==='spot')h=box(s.x,s.y+320,s.r*1.8,900);else if(s.kind==='tide')h=box(s.x,s.y+60,90,118);else if(s.kind==='shock')h=box(s.x,s.y+18,34,42);else h=box(s.x,s.y+s.r*.8,s.r*1.5,s.r*1.5);
  if(s.kind==='lens'){const c=Math.cos(s.ang),n=Math.sin(s.ang);for(let d=40;d<1500;d+=22)if(hit(box(s.x+c*d,s.y+n*d+10,20,20),p.hb())){p.hurt(s.dmg,s.x,null,{nopar:1});break}continue}
  if(hit(h,p.hb())&&!p.dead){const pr=p.par>0&&s.par;const r=p.hurt(s.dmg,s.x-s.vx*.1,pr?s:null,{nopar:!s.par});if(pr&&!r){if(s.own){s.life=0;s.own.boss?s.own.onParry():(s.own.stun=1.2)}else{s.good=true;s.vx=-s.vx*1.5||p.b.f*600;s.vy=-Math.abs(s.vy)*.6;const o=W.boss&&W.boss.live?W.boss:null;if(o){const a=Math.atan2(o.y-o.h/2-s.y,o.x-s.x);s.vx=Math.cos(a)*820;s.vy=Math.sin(a)*820}s.g=0;s.ax=0;s.dmg=Math.round(NAIL[W.S.nail]*(has('mirror')?3:1.8));s.life=1.5;s.solid=true}}else if(r&&!['tide','hook','anchor','sickle','shock'].includes(s.kind))s.life=Math.min(s.life,.0)}}
 W.shots=W.shots.filter(s=>s.life>0)}
// ——— 主步进 ———
export function step(i,dt){W.t+=dt;const p=W.p,S=W.S;if(W.slowT>0){W.slowT-=dt;if(W.slowT<=0)W.slow=1}G.post.hurt=Math.max(0,G.post.hurt-dt*2.2);G.post.ab=lerp(G.post.ab,p.dead?1.2:W.shake>6&&W.opt.ab?.7:0,.1);
 if(W.stop>0){W.stop-=dt;return}dt*=W.slow;
 if(W.tr){W.trT+=dt;if(W.tr===1&&W.trT>.15){W.tr=2;W.trT=0;W.trGo&&W.trGo();W.trGo=null}else if(W.tr===2&&W.trT>.22)W.tr=0;if(W.tr===1)return}
 S.time+=dt;if(W.cut){const c=W.cut;c.t=(c.t||0)+dt;if(c.till&&c.t>=c.till){const f=c.then;c.till=0;f&&f()}}
 if(p.dead){p.dead+=dt;if(p.dead>1.5&&!W.tr){W.tr=1;W.trT=0;W.trGo=respawn}}
 playerStep(p,i,dt);interact();if(p.near&&(i.uP)&&!p.atk){use(p.near.o)}
 const b=p.b,r=W.room;const tx=Math.floor(b.x/T),ty=Math.floor((b.y-30)/T);
 if(!W.tr&&!p.dead&&(tx<r.x||tx>=r.x+r.w||ty<r.y||ty>=r.y+r.h)){const n=roomAt(tx,ty);if(n&&n.id!==r.id){const up=ty<r.y,sx=tx<r.x?-1:tx>=r.x+r.w?1:0;const v=b.vy;W.tr=1;W.trT=0;W.trGo=()=>{enterRoom(n.id);if(up)b.vy=Math.min(v,-800),b.jh=0;if(sx)b.x+=sx*26;p.safe={x:b.x,y:b.y};camStep(0,true);saveGame()}}}
 if(W.bossAt&&!W.cut&&!W.tr&&!p.dead&&b.x>(r.x+3.2)*T&&b.x<(r.x+r.w-3.2)*T&&b.g)startBoss();
 for(const f of[...W.foes]){foeStep(f,dt);if(f.hp<=0&&!f.dead)W.killFoe(f,0)}
 if(W.boss){bossStep(W.boss,dt);if(W.boss&&W.boss.dying>2.6)bossDone()}
 shotStep(dt);objStep(dt);heroPose(p,dt);
 for(const f of W.fx){f.t+=dt;const k=Math.exp(-(f.drag||0)*dt);f.vx*=k;f.vy=f.vy*k+f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.vr*dt}W.fx=W.fx.filter(f=>f.t<f.life);
 W.shake=Math.max(0,W.shake-dt*32);W.zoom*=.9;camStep(dt)}
function camStep(dt,snap){const r=W.room,b=W.p.b,c=W.cam;let tx=b.x+b.f*70+clamp(b.vx*.12,-60,60),ty=b.y-120+clamp(b.vy*.1,-40,130);if(W.boss&&W.arena){tx=lerp(b.x,W.boss.x,.35);ty=b.y-190}
 const w=r.w*T,h=r.h*T,x0=r.x*T,y0=r.y*T;const cx=w<=VW?x0+w/2-VW/2:clamp(tx-VW/2,x0,x0+w-VW),cy=h<=VH?y0+h/2-VH/2:clamp(ty-VH/2,y0,y0+h-VH);if(snap){c.x=cx;c.y=cy}else{c.x+=(cx-c.x)*(1-Math.exp(-6*dt));c.y+=(cy-c.y)*(1-Math.exp(-(Math.abs(b.vy)>800?12:7)*dt))}}
// ——— 绘制 ———
const col=G.rgba,mul=(t,k,a=1)=>G.rgba(t[0]*k,t[1]*k,t[2]*k,a);
function stripe(k,x,y,w,h){const m=M[k],t=tex(k.split('/')[0]);if(!m||!t)return;const pw=m[2]*h/m[3],cap=pw*.04;let q=x;const e=x+w;const U=u=>(m[0]+1+u*(m[2]-2))/t.w,v0=m[1]/t.h,v1=(m[1]+m[3])/t.h;const seg=(a,b,u0,u1)=>G.quad(t,a,y,b,y,b,y+h,a,y+h,U(u0),v0,U(u1),v1);if(w<=pw){const c=Math.min(cap*2,w/2);seg(x,x+c,0,c/pw);seg(x+c,e-c,.08,.08+(w-2*c)/pw*.84);seg(e-c,e,1-c/pw,1)}else{while(q<e-1){const n=Math.min(pw*.9,e-q);seg(q,q+n,.05,.05+n/pw);q+=n}}}
const PT={cellar:.755,sea:.70,carnival:.68,frost:.8,loft:.735,stage:.03,foyer:.03};
function bg(R){const r=W.room,c=W.cam,t=W.bg[r.r];const px=(c.x-r.x*T)/Math.max(1,r.w*T-VW||1),py=(c.y-r.y*T)/Math.max(1,r.h*T-VH||1);const w=1600,h=900;const x=c.x-(w-VW)*clamp(r.w*T>VW?px:.5,0,1),y=c.y-(h-VH)*clamp(r.h*T>VH?py:.5,0,1);G.rect(x,y,w,h,col(.86,.86,.9,1),t,G.ext(0,.18,0,0));
 const f=R.fog;G.quad(G.white,c.x,c.y,c.x+VW,c.y,c.x+VW,c.y+VH,c.x,c.y+VH,0,0,1,1,col(f[0],f[1],f[2],.34));
 G.mode(1);for(const d of W.deco.d)if(d.k==='shaft'){const a=.055+.025*Math.sin(W.t*.5+d.x);const L=R.li;G.use(G.white,6);const c0=col(L[0],L[1],L[2],a),c1=col(L[0],L[1],L[2],0);const s=d.h*.35;G.tri(d.x,d.y,d.x+d.w,d.y,d.x+d.w+s,d.y+d.h,c0,c0,c1);G.tri(d.x,d.y,d.x+d.w+s,d.y+d.h,d.x+s-40,d.y+d.h,c0,c1,c1)}G.mode(0);
 for(let i=0;i<7;i++){const a=W.t*.02+i*1.7,x2=c.x+((i*337+W.t*9-c.x*.3)%1700+1700)%1700-200;G.blob(x2,c.y+VH*.75+Math.sin(a*3)*30,340,col(f[0]*1.5,f[1]*1.5,f[2]*1.5,.16),150)}}
function terrain(R){const r=W.room,c=W.cam,g=r.g,D=W.deco.D,t=W.tx[R.tex],w1=r.w+1;const x0=Math.max(0,Math.floor(c.x/T)-r.x),x1=Math.min(r.w-1,Math.floor((c.x+VW)/T)-r.x),y0=Math.max(0,Math.floor(c.y/T)-r.y),y1=Math.min(r.h-1,Math.floor((c.y+VH)/T)-r.y);
 const cc=d=>mul(R.tint,d<=0?.62:d>=2.6?.05:.62*Math.pow(1-d/2.75,1.5)+.05);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(g[y*r.w+x]!==1)continue;const X=(r.x+x)*T,Y=(r.y+y)*T,u=((r.x+x)%8+8)%8/8,v=((r.y+y)%8+8)%8/8,e=.1235;G.use(t);const a=[X,Y,u+.001,v+.001,cc(D[y*w1+x])],b=[X+T,Y,u+e,v+.001,cc(D[y*w1+x+1])],q=[X+T,Y+T,u+e,v+e,cc(D[(y+1)*w1+x+1])],z=[X,Y+T,u+.001,v+e,cc(D[(y+1)*w1+x])];for(const p of[a,b,q,a,q,z])G.vtx(...p,0)}
 // 暗边
 const O=(x,y)=>x>=0&&y>=0&&x<r.w&&y<r.h&&g[y*r.w+x]!==1;const ol=col(.02,.02,.03,.9);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(g[y*r.w+x]!==1)continue;const X=(r.x+x)*T,Y=(r.y+y)*T;if(O(x-1,y))G.rect(X-1,Y,4,T,ol),G.rect(X+3,Y,2,T,mul(R.li,.45,.35));if(O(x+1,y))G.rect(X+T-3,Y,4,T,ol),G.rect(X+T-5,Y,2,T,mul(R.li,.45,.35));if(O(x,y+1))G.rect(X,Y+T-4,T,5,ol)}
 // 地板花边
 const fk=r.r+'/floor';for(let y=y0;y<=y1+1&&y<r.h;y++){let x=0;while(x<r.w){if(g[y*r.w+x]===1&&y>0&&O(x,y-1)&&g[(y-1)*r.w+x]!==3){let e=x;while(e<r.w&&g[y*r.w+e]===1&&O(e,y-1))e++;const X=(r.x+x)*T-6,w=(e-x)*T+12;if(X<c.x+VW&&X+w>c.x){stripe(fk,X,(r.y+y)*T-5,w,{cellar:46,sea:36,carnival:40,frost:36,loft:38,stage:42,foyer:42}[r.r])}x=e}else x++}}
 for(const s of r.spikes){const k=r.r+'/spike',m=M[k],h=52,pw=Math.min(m[2]*h/m[3],T*3);const n=Math.max(1,Math.round(s.w*T/pw)),w=s.w*T/n;for(let i=0;i<n;i++)spr(k,(r.x+s.x)*T+w*(i+.5),(r.y+s.y+1)*T+6,h+6,{sx:w/(m[2]*(h+6)/m[3])*1.02,dir:i%2?-1:1,e:G.ext(.1,0,0,0)})}
 for(const p of r.plats){const k=r.r+'/plat',m=M[k],w=p.w*T+16,h=w*m[3]/m[2]*(r.r==='stage'||r.r==='foyer'?.8:1),x=(r.x+p.x+p.w/2)*T,y=(r.y+p.y)*T;const b=W.p.b,on=b.g&&Math.abs(b.y-y)<3&&Math.abs(b.x-x)<w/2;p.o=(p.o||0)+((on?1:0)-(p.o||0))*.2;const hh=r.r==='stage'||r.r==='foyer'?h:h;const top=PT[r.r];if(top>.1){G.line(x-w*.4,y-hh*top+4,x-w*.4,y-hh*top-900,2,col(.12,.1,.08,.55));G.line(x+w*.4,y-hh*top+4,x+w*.4,y-hh*top-900,2,col(.12,.1,.08,.55))}spr(k,x,y+p.o*3+hh*(1-top),h,{sx:w/(m[2]*h/m[3])})}}
const NH={tortoise:118,mouse:78,spider:178,bear:206,piano:190};
function objects(R){const S=W.S,r=W.room;for(const o of W.obs){const X=o.X,Y=o.Y;
  if(o.k==='bench')spr('core/o_bench',X,Y+4,168);
  else if(NH[o.k])spr('core/'+o.k,X,Y+4,NH[o.k],{dir:(W.p.b.x>X)===(o.k==='x')?1:W.p.b.x<X?1:-1,warp:(u,v)=>[Math.sin(o.t*1.6+v*2)*2.5*(1-v),Math.sin(o.t*2.1)*2.4*(1-v)]});
  else if(o.k==='sign'){spr('core/i_page',X,Y-34+Math.sin(o.t*2)*3,50,{r:.1});G.mode(1);G.blob(X,Y-58,56,col(1,.8,.4,.22));G.mode(0)}
  else if(o.k==='bell'){spr('core/o_bellw',X,Y+4,86,{ay:0,x:0,r:Math.sin(o.t*14)*(o.sw||0)*.5,sy:1});}
  else if(o.k==='chest'){if(!done(o))spr('core/o_chest',X,Y+4,70)}
  else if(o.k==='gate'){const open=S.flags[o.b];o.q=(o.q??(open?1:0));o.q+=((open?1:0)-o.q)*.06;const h=o.a*T;if(o.q<.98)gate(X,Y-T,h*(1-o.q))}
  else if(o.k==='cur'){const h=o.a*T,d=Math.abs(W.p.b.x-X)<60&&W.p.b.dash>0?1:0;o.q=Math.max((o.q||0)*.94,d);const m=M['core/o_curtain'];spr('core/o_curtain',X,Y-T+h+4,h+14,{sx:86/(m[2]*(h+14)/m[3])*(1-o.q*.45),warp:(u,v)=>[Math.sin(o.t*2+v*5)*(2+o.q*16)*v,0]})}
  else if(o.k==='brk'){if(!S.flags['b_'+r.id+o.x]){const w=o.a*T,h=o.b*T,m=M['core/o_boards'];const cx=X-T/2+w/2,cy=Y-T+h;G.rect(X-T/2,Y-T,w,h,col(.03,.02,.02,1));for(let i=0;i<Math.round(w/h);i++)spr('core/o_boards',X-T/2+h*(i+.5)*(w/h/Math.round(w/h)),cy+2,h+6,{sx:(w/Math.round(w/h))/(m[2]*(h+6)/m[3])*1.04})}}
  else if(['shard','page','thread','charm','slam','abil'].includes(o.k)){if(o.k!=='abil'&&done(o))continue;const i=o.k==='shard'?'mask':o.k==='charm'?o.a:o.k==='slam'?'gear':o.k==='abil'?ABIL[o.a].i:o.k,big=o.k==='abil'?1.5:1;G.mode(1);G.blob(X,Y-38*big,(74+Math.sin(o.t*3)*8)*big,col(1,.82,.45,.5));for(let q=0;q<6;q++){const a=o.t*.5+q*1.047;G.line(X,Y-38*big,X+Math.cos(a)*88*big,Y-38*big+Math.sin(a)*88*big,5,col(1,.85,.5,.12),0)}G.mode(0);spr('core/i_'+i,X,Y-12*big+Math.sin(o.t*2.4)*5,58*big)}
  else if(o.k==='bouquet'){G.mode(1);G.blob(X,Y-20,60,col(1,.3,.4,.4));G.mode(0);for(const a of[-.5,0,.5])spr('core/i_rose',X+a*18,Y+4,60,{r:a})}}
 for(const h of r.hooks){const d=Math.hypot(h.x-W.p.b.x,h.y-W.p.b.y+50)<430&&S.ab.hook;spr('core/o_ring',h.x,h.y+34,130,{r:Math.sin(W.t*1.4+h.x)*.05});if(d){G.mode(1);G.blob(h.x,h.y,46+Math.sin(W.t*6)*6,col(1,.85,.4,.6));G.mode(0)}}
 if(W.seal){for(let y=0;y<r.h;y++)for(const x of[0,r.w-1]){if(r.g[y*r.w+x]===1||(y&&r.g[(y-1)*r.w+x]!==1))continue;let e=y;while(e<r.h&&r.g[e*r.w+x]!==1)e++;gate((r.x+x+.5)*T,(r.y+y)*T,(e-y)*T)}}
 for(const d of W.drops)spr('core/i_rose',d.x,d.y+10,d.v>=10?38:d.v>=3?30:22,{r:d.rot,ay:.5})}
function gate(x,y,h){const m=M['core/o_gate'];spr('core/o_gate',x,y+h+3,h+6,{sx:64/(m[2]*(h+6)/m[3])})}
function shots(){for(const s of W.shots){const live=!(s.delay&&s.t<s.delay),x=s.x,y=s.y,c=s.c;switch(s.kind){
 case'rose':spr('core/i_rose',x,y,s.r*2.7,{ay:.5,r:s.rot});break;case'icespike':case'pillar':if(s.kind==='pillar'&&!live){fx.n;G.mode(1);G.blob(x,y+4,46,col(c[0],c[1],c[2],.35+.3*Math.sin(s.t*30)),14);G.mode(0);break}{const hh=s.kind==='pillar'?s.hh*clamp((s.t-s.delay)*9,0,1)*clamp(s.life*6,0,1):60*clamp(s.t*10,0,1)*clamp(s.life*5,0,1);if(s.sub==='water'){for(let i=0;i<4;i++){G.mode(1);G.blob(x+Math.sin(s.t*20+i*2)*6,y+10-hh*(i+.5)/4,38-i*5,col(.45,.7,1,.55),hh*.22);G.mode(0)}if(M['sea/d1'])spr('sea/d1',x,y+14,hh*.9,{sx:.6})}else{for(const[dx,k]of[[-15,.6],[13,.72],[0,1]]){G.tri(x+dx-11,y+14,x+dx+11,y+14,x+dx,y+14-hh*k,col(.35,.5,.8,1),col(.5,.65,.95,1),col(.95,.98,1,1));G.tri(x+dx-11,y+14,x+dx,y+14,x+dx,y+14-hh*k,col(.7,.85,1,.8),col(.8,.9,1,.5),col(1,1,1,1))}}}break;
 case'shock':G.mode(1);for(let i=0;i<4;i++)G.blob(x-Math.sign(s.vx)*i*15,y+8-i*2,34-i*6,col(1,.75,.4,.6-i*.12),44-i*8);G.mode(0);break;
 case'harpoon':G.line(x-Math.cos(s.rot)*40,y,x+Math.cos(s.rot)*20,y,3,col(.35,.25,.18));G.tri(x+Math.cos(s.rot)*42,y,x+Math.cos(s.rot)*12,y-9,x+Math.cos(s.rot)*12,y+9,col(.75,.8,.9));break;
 case'hook':case'anchor':{const o=s.own;const oy=o.boss?o.y-(o.id==='captain'?110:o.id==='rigger'?s.y>o.y-100?70:150:100):o.y-60;const n=14;for(let i=0;i<n;i++){const u=i/n;G.rect(lerp(o.x,x,u)-3,lerp(oy,y,u)-2,8,4,col(.45,.42,.38))}spr(s.kind==='hook'?'core/i_rope':'core/i_anchor',x,y,s.r*2.8,{ay:.5,r:s.vx>0?-1.57:1.57});break}
 case'knife':if(M['carnival/e_knife']&&tex('carnival'))spr('carnival/e_knife',x,y,44,{ay:.5,r:s.rot});break;case'sickle':G.mode(1);G.blob(x,y,44,col(.7,.7,1,.35));G.mode(0);spr('carnival/b_harl_fore',x,y,120,{ay:.7,r:s.rot});break;
 case'junk':spr(pick2(s,['cellar/d3','cellar/d1','core/i_key','core/i_bell']),x,y,58,{ay:.5,r:s.rot});break;case'ball':G.blob(x,y,26,col(.1,.1,.14));G.blob(x-5,y-6,10,col(.5,.55,.7,.8));break;
 case'bag':if(!live){const Y=W.arena.fl;G.mode(1);G.blob(x,Y-4,54,col(1,.3,.2,.5+.3*Math.sin(s.t*24)),12);G.mode(0)}else{G.line(x,y-40,x,y-700,2,col(.4,.35,.25,.8));spr('loft/b_rig_bag',x,y+26,92)}break;
 case'tide':{for(let i=0;i<3;i++)spr('sea/d1',x-Math.sign(s.vx)*i*44,y+66,150-i*24+Math.sin(s.t*8+i)*8,{dir:-Math.sign(s.vx)});break}
 case'string':G.mode(1);if(!live)G.line(x,W.arena.y0-60,x,W.arena.fl,1.5,col(1,.85,.6,.35+.4*(s.t/s.delay)));else{G.line(x,W.arena.y0-60,x,W.arena.fl,7,col(1,.95,.8,.95));G.line(x,W.arena.y0-60,x,W.arena.fl,22,col(1,.7,.3,.35))}G.mode(0);break;
 case'spot':G.mode(1);{const a=live?.55:.12+.1*Math.sin(s.t*18);const f=W.arena.fl,t=W.arena.y0-40;const k=live?col(1,.75,.4,a):col(1,.25,.15,a);G.quad(G.white,x-s.r*.5,t,x+s.r*.5,t,x+s.r,f,x-s.r,f,0,0,1,1,k)}G.mode(0);break;
 case'lens':G.mode(1);{const a=Math.cos(s.ang),n=Math.sin(s.ang);if(live){G.line(x,y,x+a*1500,y+n*1500,14,col(1,.95,.75,.95),18);G.line(x,y,x+a*1500,y+n*1500,34,col(1,.7,.3,.3),44)}else G.line(x,y,x+a*1500,y+n*1500,1.5,col(1,.5,.3,.7))}G.mode(0);break;
 case'paper':spr('core/i_page',x,y,40,{ay:.5,r:s.rot});break;
 case'note':{G.mode(1);G.blob(x,y,30,col(c[0],c[1],c[2],.6));G.mode(0);G.blob(x-3,y+4,13,col(1,1,.95),10);G.line(x+6,y+3,x+6,y-20,1.8,col(1,1,.95));G.line(x+6,y-20,x+15,y-13,3,col(1,1,.95),1);break}
 case'starr':{G.mode(1);G.blob(x,y,30,col(c[0],c[1],c[2],.55));G.mode(0);star(x,y,s.r*1.25,s.rot,col(c[0],c[1],c[2]),5);break}
 case'ice':{const a=Math.atan2(s.vy,s.vx),cs=Math.cos(a),n=Math.sin(a);G.mode(1);G.blob(x,y,28,col(.5,.7,1,.5));G.mode(0);G.tri(x+cs*20,y+n*20,x-cs*13-n*8,y-n*13+cs*8,x-cs*13+n*8,y-n*13-cs*8,col(1,1,1),col(.6,.8,1),col(.5,.7,1));break}
 default:G.mode(1);G.blob(x,y,s.r*2.4,col(c[0],c[1],c[2],.8));G.blob(x,y,s.r,col(1,1,1,1));G.mode(0)}
 if(s.good&&s.kind!=='rose'&&s.kind!=='icespike'){G.mode(1);G.blob(x,y,44,col(1,.85,.4,.6));G.mode(0)}}}
const pick2=(s,a)=>a[(s.id??(s.id=Math.random()*a.length|0))];
function star(x,y,r,rot,c,n=5){for(let i=0;i<n;i++){const a=rot+i*6.283/n,b=a+3.1416/n,d=a-3.1416/n;G.tri(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r*.45,y+Math.sin(b)*r*.45,x,y,c);G.tri(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(d)*r*.45,y+Math.sin(d)*r*.45,x,y,c)}}
function arc(x,y,r,a0,a1,w,c,k,flip){const N=14;let p=null;for(let i=0;i<=N;i++){const u=i/N,a=a0+(a1-a0)*u,t=Math.sin(Math.PI*Math.pow(u,1.5))*w*(1-k*.75);const q=[x+flip*Math.cos(a)*r,y+Math.sin(a)*r,x+flip*Math.cos(a)*(r-t),y+Math.sin(a)*(r-t)];if(p){const al=Math.min(1,u*1.5)*Math.min(1,(1-k)*1.5);const o=col(c[0],c[1],c[2],al),n=col(c[0]*.6,c[1]*.75,c[2],al*.25);G.tri(p[0],p[1],q[0],q[1],q[2],q[3],o,o,n);G.tri(p[0],p[1],q[2],q[3],p[2],p[3],o,n,n)}p=q}}
function fxDraw(add){for(const f of W.fx){if(!!f.add!==add)continue;const k=f.t/f.life,a=(1-k)*f.a,c=f.c;switch(f.k){
 case'dot':G.blob(f.x,f.y,f.r*1.5*(1-k*.5),col(c[0],c[1],c[2],a));break;case'leaf':{const r=f.r*(1-k*.3),x=f.x,y=f.y,s=Math.sin(f.rot),q=Math.cos(f.rot);G.tri(x+q*r,y+s*r,x-s*r*.5,y+q*r*.5,x-q*r,y-s*r,col(c[0],c[1],c[2],a),col(c[0]*.7,c[1]*.7,c[2]*.7,a),col(c[0],c[1],c[2],a));G.tri(x+q*r,y+s*r,x+s*r*.5,y-q*r*.5,x-q*r,y-s*r,col(c[0]*.8,c[1]*.8,c[2]*.8,a));break}
 case'ring':{const R=f.R*(1-Math.pow(1-k,3)),n=26;for(let i=0;i<n;i++){const A=i/n*6.283,B=(i+1)/n*6.283;G.line(f.x+Math.cos(A)*R,f.y+Math.sin(A)*R,f.x+Math.cos(B)*R,f.y+Math.sin(B)*R,f.r*(1-k),col(c[0],c[1],c[2],a))}break}
 case'star':{const r=f.r*(k<.3?k/.3:1);for(let i=0;i<4;i++){const A=f.rot+i*1.5708+k*.5;G.line(f.x,f.y,f.x+Math.cos(A)*r,f.y+Math.sin(A)*r,r*.11*(1-k),col(c[0],c[1],c[2],a+.2),0)}G.blob(f.x,f.y,r*.6,col(c[0],c[1],c[2],a*.7));break}
 case'warn':G.blob(f.x,f.y,f.r,col(c[0],c[1],c[2],.4+.3*Math.sin(f.t*28)),14);break;
 case'arc':arc(f.x-f.f*f.r*.3,f.y,f.r*(1+k*.15),f.v?-1:-1.25,f.v?1:1.25,f.r*.42,c,k,f.f);break;
 case'slash':{const p=f.stick.b,x=p.x,y=p.y-42,q=k,s=f.r;if(f.dir==='f'){const F=f.f;if(f.n===2){G.line(x+F*10,y+4,x+F*(s*1.35),y+4,11*(1-q),col(c[0],c[1],c[2],1-q),0);arc(x+F*26,y+4,s*.95,-.5,.5,s*.3,c,q,F)}else arc(x-F*8,y+(f.n?2:-2),s*1.06,f.n?1.35:-1.45,f.n?-1.35:1.2,s*.5,c,q,F)}else if(f.dir==='u')arc(x,y-6,s*1.05,-1.57-1.3,-1.57+1.3,s*.5,c,q,f.f);else arc(x,y+18,s*1.0,1.57+1.2,1.57-1.2,s*.5,c,q,f.f);break}}}}
const PR=[];function ambient(R,dt){while(PR.length<46)PR.push({x:rnd(VW),y:rnd(VH),z:rnd(.4,1.4),s:rnd(6)});const c=W.cam;for(const q of PR){const x=((q.x-c.x*q.z*.6+(R.part==='stars'?0:W.t*(R.part==='snow'?-26:9)*q.z))%VW+VW)%VW,fall={snow:52,confetti:44,petals:38,dust:-7,stars:0}[R.part];const y=((q.y-c.y*q.z*.6+W.t*fall*q.z)%VH+VH)%VH;const X=c.x+x+Math.sin(W.t+q.s)*12,Y=c.y+y;if(R.part==='confetti'||R.part==='petals'){const r=5*q.z,a=W.t*2+q.s,cl=R.part==='petals'?[.85,.15,.2]:[[.9,.3,.25],[.95,.75,.3],[.3,.6,.7]][(q.s*3|0)%3];G.quad(G.white,X-r*Math.cos(a),Y-r*.5,X+r*Math.cos(a),Y-r*.4,X+r*Math.cos(a),Y+r*.5,X-r*Math.cos(a),Y+r*.4,0,0,1,1,col(cl[0],cl[1],cl[2],.75))}else{const tw=.3+.3*Math.sin(W.t*1.3+q.s*4);G.blob(X,Y,(R.part==='snow'?4.4:2.8)*q.z,col(R.li[0],R.li[1],R.li[2],R.part==='snow'?.75:tw))}}}
export function render(){const r=W.room,R=RG(),c=W.cam,p=W.p;const s=W.shake*W.opt.shake,cx=Math.round(c.x*2)/2+rnd(-s,s)*.6,cy=Math.round(c.y*2)/2+rnd(-s,s)*.6;const z=1-W.zoom,vw=VW*z,vh=VH*z;const V=()=>G.view(cx+(VW-vw)/2,cy+(VH-vh)/2,vw,vh);
 G.post.amb=R.amb.map(v=>Math.min(1,v*1.42));G.post.fade=W.tr===1?1-clamp(W.trT/.15,0,1):W.tr===2?clamp(W.trT/.22,0,1):W.ui.black?0:1;
 G.target('s');V();bg(R);for(const d of W.deco.d)if(d.k!=='shaft'){const m=d.k;if(d.x<c.x-300||d.x>c.x+VW+300)continue;spr(r.r+'/'+m,d.x,d.y+3,d.h,{dir:d.dir,c:d.z?col(.95,.95,.95,1):col(.5,.5,.56,1),e:G.ext(0,d.z?0:.12,0,0),...(m==='d3'&&r.r==='carnival'?{warp:(u,v)=>[Math.sin(W.t+v*2)*6*(1-v),0]}:0)})}
 terrain(R);objects(R);for(const f of W.foes)foeDraw(f);if(W.boss)bossDraw(W.boss);if(!p.dead)heroDraw(p);shots();fxDraw(false);G.mode(1);for(const f of W.foes)foeGlow(f);fxDraw(true);
 if(p.bow>0){const k=clamp(p.bow/(has('candle')?.62:.95),0,1);G.blob(p.b.x,p.b.y-40,110*k+30,col(1,.8,.4,.35));G.tri(p.b.x-26,p.b.y-520,p.b.x+26,p.b.y-520,p.b.x+95,p.b.y,col(1,.9,.6,.0),col(1,.9,.6,.0),col(1,.85,.5,.3*k));G.tri(p.b.x-26,p.b.y-520,p.b.x+95,p.b.y,p.b.x-95,p.b.y,col(1,.9,.6,0),col(1,.85,.5,.3*k),col(1,.85,.5,.3*k))}G.mode(0);
 if(has('spyglass'))for(const f of W.foes)if(f.hp<f.max){G.rect(f.x-24,f.y-f.h-16,48,5,col(0,0,0,.6));G.rect(f.x-23,f.y-f.h-15,46*f.hp/f.max,3,col(.9,.3,.3))}
 ambient(R);
 // 光
 G.target('l');V();const L=R.li,B=(x,y,q,k,a)=>G.blob(x,y,q,col(k[0],k[1],k[2],a));const fl=1+Math.sin(W.t*9)*.03+Math.sin(W.t*23)*.02;B(p.b.x,p.b.y-50,400,[1,.95,.88],.6);B(p.b.x,p.b.y-60,120,[1,.95,.88],.35);
 for(const d of W.deco.d)if(d.k==='lamp'){B(d.x,d.y-d.h*.8,300*fl,L,.75);B(d.x,d.y-d.h*.85,90*fl,L,.6)}
 for(const o of W.obs){if(o.k==='bench')B(o.X,o.Y-90,300*fl,[1,.8,.5],.8);if(['shard','page','thread','charm','slam','abil'].includes(o.k)&&(o.k==='abil'||!done(o)))B(o.X,o.Y-40,190,GOLD,.7);if(o.k==='sign')B(o.X,o.Y-50,120,GOLD,.4);if(NH[o.k])B(o.X,o.Y-80,240,L,.55);if(o.k==='cur')B(o.X,o.Y+20,170,[1,.5,.4],.35)}
 for(const h of r.hooks)B(h.x,h.y,150,GOLD,.4);for(const s of r.spikes)for(let i=1;i<s.w;i+=3)B((r.x+s.x+i)*T,(r.y+s.y+.5)*T,150,[1,.92,.88],.6);for(const sh of W.shots)B(sh.x,sh.y,sh.kind==='pillar'?170:130,sh.c||[1,.7,.4],.5);for(const f of W.fx)if(f.add)B(f.x,f.y,(f.R||f.r*2.4)*1.6,f.c,.5*(1-f.t/f.life));
 for(const f of W.foes)B(f.x,f.y-f.h/2,170,[1,.95,.9],.5);if(W.boss)B(W.boss.x,W.boss.y-W.boss.h*.55,330,[1,.88,.75],.62);if(p.near&&0)B(0,0,0,L,0);
 // 前景剪影
 G.target('f');G.view(cx*1.32,cy*1.1);const ox=r.x*T*1.32-VW*.16,oy=(r.y+r.h)*T*1.1;for(const f of W.deco.fg){const x=ox+f.x,k=r.r+'/'+f.k;if(x<cx*1.32-400||x>cx*1.32+VW+400)continue;spr(k,x,oy+70,f.h*.8,{dir:f.dir,c:col(.035,.03,.045,.96),e:G.ext(0,.5,0,0)})}
 G.present(W.t)}
