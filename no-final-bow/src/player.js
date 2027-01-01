import{T,cell,setBlocks}from'./world.js';import{P,step,mkBody,onSpike,hitsSolid}from'./phys.js';
import{W,rnd,clamp,fx,burst,ring,shake,stop,shot,box,hit,NAIL,has,text}from'./core.js';import*as G from'./gl.js';import{puppet,HERO,lerpPose}from'./puppet.js';
export const GOLD=[1,.82,.42],ROSE=[1,.28,.36];
export const maxHp=()=>W.S.hpMax+(has('thimble')?2:0);
export const spellCost=()=>has('quill')?25:33;
export const addAp=n=>{const S=W.S;S.ap=clamp(S.ap+n,0,99)};
export function nail(){let d=NAIL[W.S.nail];if(has('gear'))d*=1.3;if(has('glasses')&&W.S.hp<=1)d*=1.6;return Math.round(d)}
export function mkPlayer(x,y){const p={b:mkBody(x,y),inv:0,acd:0,abuf:0,atk:null,combo:0,ct:0,par:0,pcd:0,ctr:0,bow:0,cast:0,ct2:0,dead:0,safe:{x,y},st:0,style:[],pose:{},t:0,run:0,slam:0,sit:0,after:[],ice:0,hurtT:0,near:null};
 p.hb=()=>box(p.b.x,p.b.y-6,26,60);
 p.hurt=(d,sx,src,o={})=>{const S=W.S,b=p.b;if(p.dead||p.inv>0||W.cut||p.slam>0&&!o.spike)return false;if(b.dash>0&&!o.spike&&has('crystal'))return false;
  if(p.par>0&&!o.spike&&!o.nopar){p.parry(src,sx);return false}
  if(W.opt.god)d=0;if(S.diff===0)d=1;if(!o.spike&&S.diff===2&&src&&src.boss&&src.rage)d=Math.max(d,1);
  S.hp-=d;p.inv=has('anchor')?1.9:1.35;p.hurtT=.35;p.bow=0;p.atk=null;p.hitless=0;W.snd('hurt');G.post.hurt=1;stop(.13);shake(11);burst(b.x,b.y-40,16,[.95,.95,.92],{r:5});ring(b.x,b.y-40,70,[1,.4,.4]);
  if(!o.spike&&!has('anchor')){b.kb=.16;b.kx=(b.x<sx?-1:1)*380;b.vy=-320;b.dash=0;b.hook=null}
  if(S.hp<=0)W.die();return true};
 p.parry=(src,sx)=>{const b=p.b;p.par=0;p.pcd=0;p.inv=Math.max(p.inv,.55);p.ctr=1.4;addAp(22);W.snd('parry');stop(.12);shake(6);const x=b.x+b.f*34;fx({x,y:b.y-46,k:'star',r:80,life:.25,c:[1,.95,.7],add:1});ring(x,b.y-46,95,GOLD,.35,8);burst(x,b.y-46,18,GOLD,{s1:520,g:200,add:1});W.zoom=.05;
  p.mark('parry');if(src){if(src.boss)src.onParry&&src.onParry();else if(src.hp){src.stun=1.1;src.flash=1;src.atk=null}}};
 p.mark=k=>{const s=p.style;if(s[s.length-1]!==k)s.push(k);if(s.length>3)s.shift();p.st=3;if(s.length===3&&new Set(s).size===3){p.style=[];addAp(has('joker')?16:8);W.cheer(k)}};
 return p}
const HB={f:[58,-8,104,66],u:[8,-66,88,92],d:[2,44,82,86]};
function hitbox(p){const b=p.b,k=has('needle')?1.22:1,h=HB[p.atk.dir];return p.atk.dir==='f'?box(b.x+b.f*h[0]*k,b.y+h[1],h[2]*k,h[3]):p.atk.dir==='u'?box(b.x+b.f*h[0],b.y+h[1],h[2]*k,h[3]*k):box(b.x+b.f*h[0],b.y+h[1]*k,h[2]*k,h[3]*k)}
function pogo(p){const b=p.b;b.vy=-740;b.jh=0;b.air=1;b.dj=1;b.g=false;b.coy=0}
export function strike(o,d,x,y,type,dirx){const p=W.p;if(o.boss)return o.take(d,x,y,type,dirx);
 if(o.hp<=0)return false;const front=Math.sign(x-o.x||1)===o.f||type==='down'&&0;if((o.shield&&type!=='down'&&type!=='slam'&&Math.sign(p.b.x-o.x)===o.f)||(o.guard&&type!=='slam')){W.snd('clink');burst(x,y,8,[1,.95,.8],{add:1});stop(.04);return'block'}
 o.hp-=d;o.took++;o.flash=1;const heavy=o.w>78;if(!heavy&&type!=='down'){o.kb=.12;o.kx=dirx*(o.fly?300:240);if(o.fly)o.vy*=.3}
 W.snd('hit');stop(type==='slam'?.09:.055);shake(type==='slam'?8:3);burst(x,y,9,[.95,.8,.55],{r:4,dx:dirx*160});fx({x,y,k:'star',r:52,life:.14,c:[1,.95,.85],add:1,rot:rnd(3)});
 if(o.hp<=0)W.killFoe(o,dirx);return true}
export function playerStep(p,i,dt){const b=p.b,S=W.S,A=S.ab;p.t+=dt;for(const k of['inv','acd','abuf','par','pcd','ctr','ct','cast','st','hurtT'])p[k]=Math.max(0,p[k]-dt);if(!p.st)p.style=[];
 if(p.dead)return;if(p.sit){if(i.l||i.r||i.jumpP||i.atkP){p.sit=0}else return}
 const free=!W.cut&&!p.bow&&!p.slam;b.lock=W.cut||p.bow>0||p.slam>0||p.hurtT>.2;b.slow=p.atk&&b.g?.82:1;P.DCD=has('ribbon')?.22:.42;
 // 鞠躬回血
 if(i.bow&&b.g&&!W.cut&&S.hp<maxHp()&&S.ap>=33&&!p.atk&&p.hurtT<=0&&!p.slam){if(!p.bow)W.snd('charge2');p.bow+=dt;b.vx=0;const need=has('candle')?.62:.95;if(Math.random()<.5)fx({x:b.x+rnd(-50,50),y:b.y-rnd(90),vx:0,vy:-80,k:'leaf',r:5,c:ROSE,life:.7,vr:5});if(p.bow>=need){p.bow=.001;S.ap-=33;S.hp++;W.snd('heal');ring(b.x,b.y-40,110,GOLD,.5,6);burst(b.x,b.y-40,20,ROSE,{k:'leaf',g:120,r:7,life:1});if(S.ap<33||S.hp>=maxHp())p.bow=0}}else p.bow=0;
 const inp=W.cut?{}:(p.bow||p.slam)?{}:i;if(W.cut&&W.cut.walk)inp[W.cut.walk>0?'r':'l']=true;
 if(p.slam>0){b.vx=0;b.vy=p.slam===2?1500:-60;p.slt+=dt;if(p.slam===1&&p.slt>.16)p.slam=2}
 const oy=b.y;if(p.slam===2){b.dash=0;b.hook=null;const was=b.g;step(b,{},A,dt,null);b.vy=1500;if(Math.random()<.9)fx({x:b.x+rnd(-14,14),y:b.y-70,k:'dot',vy:-200,c:GOLD,r:5,life:.3,add:1});if(b.g||p.slt>1.6){p.slam=0;b.vy=0;W.slamLand(b.x,b.y)}}else step(b,inp,A,dt,W.room.hooks);
 for(const e of b.ev){if(e==='jump'){W.snd('jump');burst(b.x,b.y,5,[.6,.55,.5],{g:-40,s1:120})}else if(e==='djump'){W.snd('djump');for(let k=0;k<10;k++)fx({x:b.x+rnd(-20,20),y:b.y-10,vx:rnd(-160,160),vy:rnd(40,200),k:'leaf',r:7,c:[.75,.85,1],life:.8,vr:7});ring(b.x,b.y,46,[.7,.8,1])}else if(e==='wjump')W.snd('jump');else if(e==='dash'){W.snd('dash');shake(2);p.icing=0}else if(e==='hook')W.snd('chain');else if(e==='land'){if(b.lv>420){W.snd('land');burst(b.x,b.y,6,[.55,.5,.45],{g:-30,s1:130,dy:-30})}}}
 if(b.dash>0){p.after.push({x:b.x,y:b.y,f:b.f,t:.22,pose:{...p.pose}});if(has('crystal')&&b.g&&(p.icing=(p.icing||0)-dt)<=0){p.icing=.05;shot({x:b.x,y:b.y-20,vx:0,life:1.1,kind:'icespike',good:true,dmg:4+S.nail*2,r:20,par:false,solid:false,multi:new Set})}}
 p.after=p.after.filter(a=>(a.t-=dt)>0);
 if(b.g&&Math.abs(b.vx)>40){const k=p.run;p.run+=Math.abs(b.vx)*dt/62;if(Math.floor(k/Math.PI)!==Math.floor(p.run/Math.PI))W.snd('step')}
 // 安全落脚点
 if(b.g&&!p.inv&&cell(Math.floor(b.x/T),Math.floor((b.y+4)/T))===1&&cell(Math.floor((b.x-30)/T),Math.floor((b.y+4)/T))===1&&cell(Math.floor((b.x+30)/T),Math.floor((b.y+4)/T))===1&&cell(Math.floor((b.x-60)/T),Math.floor((b.y-10)/T))!==3&&cell(Math.floor((b.x+60)/T),Math.floor((b.y-10)/T))!==3)p.safe={x:b.x,y:b.y};
 if(onSpike(b)&&!p.dead&&!W.tr){const h=p.inv>0?0:1;if(h)p.hurt(1,b.x,null,{spike:1});if(!p.dead)W.spikeBack()}
 if(W.cut)return;
 // 弹反
 if(i.parP&&p.pcd<=0&&!p.slam&&free){p.par=has('mirror')?.3:.2;p.pcd=.5;W.snd('swish2');fx({x:b.x+b.f*30,y:b.y-44,k:'arc',f:b.f,r:44,life:.18,c:[.75,.85,1],add:1,v:1})}
 // 攻击
 if(i.atkP)p.abuf=.13;if(p.abuf>0&&p.acd<=0&&free&&b.dash<=.05&&!b.hook){p.abuf=0;const dir=i.u?'u':i.d&&!b.g?'d':'f';p.acd=has('metronome')?.28:.38;p.combo=p.ct>0?(p.combo+1)%3:0;p.ct=.62;p.atk={dir,t:0,hit:new Set,n:p.combo,crit:p.ctr>0};if(p.ctr>0)p.ctr=0;W.snd('slash',.9+p.combo*.1);
  const k=has('needle')?1.22:1;fx({x:b.x,y:b.y-40,k:'slash',dir,f:b.f,n:p.combo,life:.17,r:92*k,c:p.atk.crit?GOLD:[.95,.97,1],add:1,stick:p})}
 if(p.atk){const a=p.atk;a.t+=dt;if(a.t<.12){const h=hitbox(p);const crit=a.crit?2.2:1;const doHit=(o,bx)=>{if(a.hit.has(o)||!hit(h,bx))return;a.hit.add(o);const x=clamp(b.x+(a.dir==='f'?b.f*70:0),bx.x0,bx.x1),y=clamp(b.y+(a.dir==='u'?-100:a.dir==='d'?20:-42),bx.y0,bx.y1);const r=strike(o,Math.round(nail()*crit),x,y,a.dir==='d'?'down':a.dir==='u'?'up':'slash',b.f);if(r){if(a.dir==='d')pogo(p);if(r!=='block'){addAp((has('moth')?15:11));p.mark(a.dir==='f'?'slash':a.dir)}if(a.dir==='f'&&!b.g===false){b.kb=.05;b.kx=-b.f*(r==='block'?420:120)}}};
   for(const f of W.foes)doHit(f,box(f.x,f.y,f.w,f.h));if(W.boss&&W.boss.live)doHit(W.boss,W.boss.box());
   for(const s of W.shots)if(!s.good&&!a.hit.has(s)&&!s.ground&&s.kind!=='bag'&&hit(h,box(s.x,s.y+s.r,s.r*2,s.r*2))){a.hit.add(s);if(a.dir==='d')pogo(p);if(s.par&&s.kind!=='hook'){s.life=0;burst(s.x,s.y,8,s.c,{add:1});W.snd('clink');addAp(3)}}
   if(a.dir==='d'&&!a.sp){const cy=Math.floor((h.y1-14)/T);for(let x=Math.floor((h.x0+12)/T);x<=Math.floor((h.x1-12)/T);x++)if(cell(x,cy)===3&&b.vy>-200){a.sp=1;pogo(p);W.snd('clink');burst(b.x,cy*T+20,7,[1,.9,.7],{add:1});break}}
   W.hitObj(h,a.dir,a)}
  if(a.t>.26)p.atk=null}
 // 返场绝技
 if(i.spellP&&S.ap>=spellCost()&&p.cast<=0&&free){const c=spellCost();if(i.d&&A.slam){S.ap-=c;p.slam=1;p.slt=0;p.inv=Math.max(p.inv,.5);b.dash=0;W.snd('charge2')}
  else if(A.rose){S.ap-=c;p.cast=.3;W.snd('rose');const pw=[15,20,26,32,40][S.nail];if(i.u){for(const k of[-.34,-.12,.12,.34])shot({x:b.x,y:b.y-80,vx:Math.sin(k)*820,vy:-Math.cos(k)*820,good:true,dmg:Math.round(pw*.55),kind:'rose',r:18,life:.7,par:false,vr:14,c:ROSE});b.vy=Math.max(b.vy,60)}
   else{shot({x:b.x+b.f*34,y:b.y-42,vx:b.f*860,good:true,dmg:pw,kind:'rose',r:24,life:.95,par:false,vr:16*b.f,c:ROSE,multi:new Set});b.kb=.08;b.kx=-b.f*160;if(!b.g)b.vy=Math.min(b.vy,-60)}shake(4);burst(b.x+b.f*40,b.y-42,16,ROSE,{k:'leaf',dx:b.f*200,g:200,r:7,life:.9})}}
}
// ——— 动作 ———
const RUN=k=>{const s=Math.sin(k),c=Math.cos(k),l=s*46;return{root:9,y:-Math.abs(c)*4,thighF:-l-6,legF:Math.max(0,c)*58+8,thighB:l-6,legB:Math.max(0,-c)*58+8,armF:s*26+8,foreF:-32,armB:-s*32,foreB:-38,sword:36,head:-4+s*2}};
const Q={idle:t=>({y:Math.sin(t*2.2)*1.2,head:Math.sin(t*2.2+.6)*2.4,armF:4+Math.sin(t*2.2)*2,foreF:-14,sword:34,armB:-4,foreB:-14,thighF:-5,thighB:7,legF:4}),
 up:{root:5,thighF:-52,legF:62,thighB:14,legB:26,armF:24,foreF:-30,armB:-70,foreB:-24,sword:30,head:-6},fall:{root:-2,thighF:-24,legF:26,thighB:20,legB:34,armF:-60,foreF:-10,armB:-96,foreB:-14,sword:60,head:8},
 dash:{root:38,thighF:18,legF:22,thighB:46,legB:30,armF:44,foreF:-8,armB:60,foreB:-6,sword:140,head:-26},wall:{root:-8,thighF:-48,legF:70,thighB:-10,legB:40,armF:-128,foreF:-20,armB:20,foreB:-30,sword:70,head:10},
 bow:k=>({root:52*k,y:4*k,head:14*k,armF:-34*k,foreF:-66*k,sword:130*k,armB:66*k,foreB:-10,thighF:-54*k,legF:4*k,thighB:-30*k,legB:26*k}),
 par:{root:-6,armF:-84,foreF:-34,sword:42,armB:-50,foreB:-50,thighF:-26,legF:18,thighB:24,legB:8,head:-4},hurt:{root:-26,armF:-80,foreF:-30,armB:-100,foreB:-10,thighF:-40,legF:20,thighB:10,legB:40,head:-16,sword:20},
 cast:{root:-10,armF:20,foreF:-30,sword:60,armB:-96,foreB:-4,thighF:-22,legF:18,thighB:24,legB:10,head:-4},slam:{root:8,thighF:-70,legF:96,thighB:-40,legB:90,armF:-20,foreF:-6,sword:112,armB:-30,foreB:-40,head:10},hook:{root:26,armB:-140,foreB:-10,armF:30,foreF:-10,sword:60,thighF:16,legF:26,thighB:40,legB:34,head:-18},
 sit:{y:-16,root:-4,thighF:-88,legF:84,thighB:-80,legB:76,armF:-24,foreF:-50,sword:80,armB:-30,foreB:-50,head:6}};
const AT={f:[[{armF:-168,foreF:-16,sword:40,root:-10,thighF:-18,thighB:26,head:-6},{armF:-34,foreF:-10,sword:44,root:18,thighF:-38,legF:20,thighB:32,legB:10,head:-10}],[{armF:36,foreF:-20,sword:60,root:14,thighF:-20,thighB:24,head:-8},{armF:-128,foreF:-6,sword:52,root:-8,thighF:-30,legF:14,thighB:28,legB:8,head:6}],[{armF:30,foreF:-84,sword:60,root:-10,thighF:-6,thighB:26,head:-2},{armF:-88,foreF:-2,sword:90,root:26,thighF:-50,legF:26,thighB:42,legB:6,head:-20}]],u:[{armF:10,foreF:-20,sword:40,root:6},{armF:-176,foreF:-4,sword:86,root:-8,head:-20,thighF:-14,thighB:16}],d:[{armF:-70,foreF:-40,sword:60,root:0,thighF:-60,legF:80,thighB:-20,legB:70},{armF:-10,foreF:-4,sword:104,root:14,thighF:-64,legF:92,thighB:-30,legB:86,head:14}]};
export function heroPose(p,dt){const b=p.b;let q,sp=18;if(p.sit)q=Q.sit;else if(p.dead)q=Q.hurt;else if(p.hurtT>0)q=Q.hurt;else if(p.slam)q=Q.slam;else if(p.bow>0){q=Q.bow(1);sp=9}else if(b.hook)q=Q.hook;else if(b.dash>0){q=Q.dash;sp=40}else if(p.par>0||p.pcd>.32){q=Q.par;sp=40}else if(p.cast>0){q=Q.cast;sp=30}
 else if(b.wall&&b.vy>0)q=Q.wall;else if(!b.g)q=b.vy<0?Q.up:Q.fall;else if(Math.abs(b.vx)>50)q=RUN(p.run);else q=Q.idle(p.t);
 if(p.atk){const a=p.atk,k=a.dir==='f'?AT.f[a.n]:AT[a.dir];const base=b.g&&Math.abs(b.vx)>60?RUN(p.run):q;const u=k[a.t<.035?0:1];q={...base,...u};if(b.g&&Math.abs(b.vx)>60){q.thighF=base.thighF;q.thighB=base.thighB;q.legF=base.legF;q.legB=base.legB}if(a.t<.035)p.pose={...p.pose,...u};sp=46}
 p.pose=lerpPose(p.pose,q,1-Math.exp(-sp*dt));return p.pose}
export const SK=.098;export function heroDraw(p){const b=p.b,off=b.y-30;for(const a of p.after)puppet(HERO,a.x,a.y-31,a.f,a.pose,{c:G.rgba(.45,.6,1,a.t*2),e:G.ext(.6,0,0,.6)});
 const inv=p.inv>0&&!p.dead&&p.hurtT<=0&&Math.sin(p.t*38)>0;puppet(HERO,b.x,off-1,b.f,p.pose,{c:G.rgba(1,1,1,inv?.45:1),e:G.ext(p.hurtT>.22?.9:p.ctr>0?.12+.1*Math.sin(p.t*20):0,0,0,0)});
 if(b.hook){G.line(b.x+b.f*16,b.y-70,b.hook.x,b.hook.y,1.6,G.rgba(.85,.8,.65,1))}}
