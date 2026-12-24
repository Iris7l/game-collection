import {T,G,clamp,lerp,damp,hyp,rnd,pick,angd,emit,ss} from './core.js';import {w,height,biome,mistAt,slope,normalAt} from './world.js';import {env} from './sky.js';import {M,DIFF} from './data.js';import {actor,kitObj} from './assets.js';import * as V from './veg.js';import * as BL from './build.js';import * as FX from './fx.js';import * as AU from './audio.js';import {P,D,boon,lvl} from './state.js';import {hurtP,PL} from './player.js';
export const C=[];let sc;export const init=s=>{sc=s};const near2=(a,b)=>hyp(a.x-b.x,a.z-b.z);
const ES={}; // small lamp for the lantern bearers
export function spawn(k,x,z,o={}){const d=M[k],a=actor(d.m,{s:d.s*(o.sz||rnd(.93,1.07)),color:d.col,emissive:d.em,ei:1,alpha:d.alpha});const hp=Math.round(d.hp*(d.pet?1:D().hp)*(o.hpk||1));const c={k,d,a,x,z,y:height(x,z),yaw:rnd(6.28),hp,mh:hp,st:'idle',t:rnd(3),cd:rnd(1,2),hx:o.hx??x,hz:o.hz??z,vx:0,vz:0,fl:0,r:d.r,sp:0,post:0,sn:rnd(3),...o};sc.add(a.root);a.root.position.set(x,c.y,z);
 if(d.rest&&!o.awake){c.st='rest';a.play('guard',{loop:false,sp:0});c.sk=d.h*.62}else if(d.m==='spirit'){a.play('spawn',{loop:false});c.st='spawn';c.t=1.1;c.dis=1}else a.play('idle');
 if(d.light||k==='b3'){const l=c.lamp=kitObj('f_hanglamp');l.scale.setScalar(k==='b3'?1.5:1);let hb;a.s.traverse(q=>{if(!hb&&/Right.?Hand|hand.?r|R_Hand|RightHand/i.test(q.name))hb=q});c.hb=hb;sc.add(l)}
 C.push(c);return c}
export function remove(c){const i=C.indexOf(c);if(i>=0)C.splice(i,1);sc.remove(c.a.root);if(c.lamp)sc.remove(c.lamp);c.gone=1}
export function clear(){for(const c of[...C])remove(c)}
const say=(c,n,v=1,p=1)=>AU.play(n,{x:c.x,y:c.y+1,z:c.z,v,p,ref:c.d.boss?12:6});
const PIT={b0:.8,b1:.75,b4:.7,b3:.75,b5:.55,horned:.72,golem:1};
export function hit(c,dmg,o={}){if(c.st==='dead'||c.st==='spawn'&&c.dis>.6)return 0;const d=c.d;if(c.st==='rest'){wake(c)}let k=1;if(o.ag&&d.mist)k*=1.35;if(o.blunt&&d.rock)k*=1.6;else if(d.rock&&!o.pick&&!o.blunt)k*=.65;if(o.pick&&d.rock)k*=1.8;if(c.st==='stun')k*=1.5;if(o.sneak)k*=2;dmg=Math.max(1,Math.round(dmg*k*rnd(.92,1.08)));c.hp-=dmg;c.fl=1;emit('dmg',c.x,c.y+d.h*.8,c.z,dmg,k>1.3);
 if(!d.pet&&!o.dot){c.ag=14;c.calm=0;if(d.pack)for(const q of C)if(q!==c&&q.k===c.k&&near2(q,c)<22)q.ag=12}
 const hx=c.x+(P.x-c.x)*.25,hz=c.z+(P.z-c.z)*.25,hy=c.y+d.h*.6;if(!o.dot){if(d.rock){FX.chips(hx,hy,hz,0x9a9890,9,.12,4);say(c,'hitstone')}else if(d.mist){FX.spark(hx,hy,hz,0x7fc8ff,14,4);say(c,'sphurt',.8,PIT[c.k]||1)}else{FX.chips(hx,hy,hz,0x6a1c18,7,.07,3);say(c,'hit')}}
 if(c.hp<=0){die(c);return dmg}
 if(o.dot)return dmg;c.post+=dmg/c.mh*(d.boss?2.3:2.4)*(o.stag||1);if(c.post>1&&c.st!=='stun'){c.post=0;c.st='stun';c.t=d.boss?3:1.1;if(!c.a.clips.stun)c.a.play(c.a.clips.flinch?'flinch':c.a.clips.hit?'hit':'idle',{loop:false,sp:d.boss?.5:.9,force:1});emit('stun',c)}else if(!d.boss&&c.st!=='atk'&&c.a.clips.hit&&c.st!=='stun'){c.a.play('hit',{loop:false,sp:1.5,force:1,fade:.06});c.st='flinch';c.t=.32}
 if(o.kx){const m=(d.boss?.25:d.r>.7?.5:1)*(o.kb||1);c.kx=o.kx*m;c.kz=o.kz*m}return dmg}
function die(c){c.st='dead';c.t=0;c.a.play('death',{loop:false,fade:.1});if(!c.a.clips.death){c.tip=1}c.a.cur.clampWhenFinished=true;say(c,c.d.snd||'hit',.8,.8*(PIT[c.k]||1));emit('kill',c)}
const wake=c=>{c.a.play('slam',{loop:false,force:1,sp:.6,fade:.3});c.st='wake';c.t=1.9;for(let i=0;i<4;i++)FX.puff(c.x+rnd(-1,1)*c.r,c.y+.3,c.z+rnd(-1,1)*c.r,0xb0a898,6,1.2);emit('quake',c.x,c.z,.6);say(c,'golem',1.2,.8)};
// steering with collision
const o_={x:0,z:0};
function go(c,dx,dz,sp,dt){const l=hyp(dx,dz)||1;dx/=l;dz/=l;const d=c.d;let ax=0,az=0;V.cellsNear(c.x+dx*2,c.z+dz*2,3,o=>{if(!o.on||!o.t.r)return;const ex=o.x-c.x,ez=o.z-c.z,f=ex*dx+ez*dz,q=hyp(ex,ez),R=o.t.r*o.s/(o.t.tree?o.t.s:1)+c.r;if(f>0&&q<R+2.2){const s=ex*dz-ez*dx,k=(1-(q-R)/2.2)*1.3;if(Math.abs(s)<R+.4){const g=s>0?-1:1;ax+=dz*g*k;az+=-dx*g*k}}});if(!d.boss){dx+=ax;dz+=az;const m=hyp(dx,dz)||1;dx/=m;dz/=m}
 const ty=Math.atan2(dx,dz);c.yaw+=angd(c.yaw,ty)*Math.min(1,dt*(sp>4?6:4));c.sp=damp(c.sp,sp,6,dt);const f=Math.max(.15,Math.cos(angd(c.yaw,ty)));mv(c,Math.sin(c.yaw)*c.sp*f*dt,Math.cos(c.yaw)*c.sp*f*dt)}
function mv(c,mx,mz){const nx=c.x+mx,nz=c.z+mz,h0=height(c.x,c.z),h=height(nx,nz);c.blk=0;if(h<(c.d.mist?-1.2:-.55)&&h<h0||Math.abs(nx)>430||Math.abs(nz)>430){c.blk=1;return}if((h-h0)/Math.max(hyp(mx,mz),.001)>1.5&&!c.d.boss){c.blk=1;return}
 o_.x=nx;o_.z=nz;if(!c.d.mist||c.d.boss===undefined)V.cellsNear(nx,nz,3,o=>{if(!o.on||!o.t.r)return;const R=o.t.r*(o.t.tree?o.s/o.t.s:o.s)*.9+c.r*.8,ex=o_.x-o.x,ez=o_.z-o.z,q=hyp(ex,ez);if(q<R&&q>.001){o_.x=o.x+ex/q*R;o_.z=o.z+ez/q*R;c.tree=o}});
 for(const q of statics){const ex=o_.x-q.x,ez=o_.z-q.z,m=hyp(ex,ez),R=q.r+c.r;if(m<R&&m>.001){o_.x=q.x+ex/m*R;o_.z=q.z+ez/m*R}}
 const p=BL.collide(o_,Math.min(c.r,1),c.y,Math.min(c.d.h,2.6),.6);c.wall=p;if(p)c.wt=(c.wt||0)+.016;else c.wt=0;c.x=o_.x;c.z=o_.z}
export const statics=[]; // round blockers of landmark models
const face=(c,x,z,k,dt)=>{c.yaw+=angd(c.yaw,Math.atan2(x-c.x,z-c.z))*Math.min(1,k*dt)};
const loco=(c,sp)=>{const A=c.a,cl=A.clips;if(sp<.15)A.play('idle',{fade:.25});else if(sp<2.6||!cl.run)A.play(cl.walk?'walk':'run',{sp:clamp(sp/(c.d.wk*1.15),.6,2),fade:.25});else A.play(cl.gallop?'gallop':'run',{sp:clamp(sp/c.d.sp,.7,1.4)*(c.d.boss?.85:1),fade:.2})};
const fireNear=(x,z,k=1)=>{let b=null,bd=1e9;for(const f of fires){const d=hyp(f.x-x,f.z-z)-f.ward*k;if(d<bd){bd=d;b=f}}return bd<0?b:null};export let fires=[];export const setFires=f=>{fires=f};
export const rocks=[],waves=[];
export function wave(x,z,R,dmg,col=0xcfe0ff){waves.push({x,z,y:height(x,z),r:1,R,dmg,h:0,col});AU.play('rock',{x,z,v:1.3,ref:12,p:.7});emit('quake',x,z,1)}
function rain(c){const n=c.k==='b5'?9:7;for(let i=0;i<n;i++){const a=rnd(6.28),r=i?rnd(1,9):0;rocks.push({x:P.x+Math.cos(a)*r+PL.vx*.6,z:P.z+Math.sin(a)*r+PL.vz*.6,t:1.1+i*.16,T:1.1+i*.16,dmg:c.d.dmg*.65,col:c.k==='b5'?0x8a6cff:0xa8d8ff})}}
const lose=c=>{c.ag=0;c.st='idle';c.t=1};
function boss(c,dt,d){const f=1-c.hp/c.mh;c.sc=(c.sc??4)-dt;if(c.ph===undefined)c.ph=0;const D_=c.d;
 if(D_.sum&&c.ph<2&&f>(c.ph?.66:.33)){c.ph++;const[k,n]=D_.sum;for(let i=0;i<n+(c.ph-1);i++){const a=i/n*6.28+c.yaw;const q=spawn(k,c.x+Math.sin(a)*6,c.z+Math.cos(a)*6,{ag:99,min:1,hpk:.7,awake:1});FX.puff(q.x,q.y+1,q.z,D_.mist?0x8898c8:0xb8b0a0,10,1);q.boss=c}c.st='roar';c.t=1.3;c.a.play(c.a.clips.howl?'howl':c.a.clips.roar?'roar':c.a.clips.slam?'slam':'idle',{loop:false,force:1});say(c,c.k==='b0'?'howl':'roar',1.1,PIT[c.k]||1);emit('quake',c.x,c.z,.6);return true}
 if(c.sc>0||c.st!=='chase')return false;const o=[];if(D_.charge&&d>5.5)o.push('charge');if(D_.leap&&d>4&&d<13)o.push('leap');if(D_.wave&&d<11)o.push('wave');if(D_.rain&&d>4)o.push('rain');if(D_.blink&&d>6)o.push('blink');if(!o.length)return false;const m=pick(o);c.sc=rnd(4.5,7.5)*(1-f*.35);
 if(m==='charge'){c.st='wind';c.nx='charge';c.t=.8;c.a.play('idle');say(c,D_.roar||D_.snd,.9,PIT[c.k]||1);for(let i=0;i<6;i++)FX.puff(c.x,c.y+.2,c.z,0xb8a888,2,.6)}
 else if(m==='leap'){c.st='wind';c.nx='leap';c.t=.42;c.a.play('idle')}
 else if(m==='wave'){c.st='wind';c.nx='wave';c.t=.55;c.a.play(c.a.clips.slam?'slam':c.a.clips.atk2?'atk2':'atk',{loop:false,force:1,sp:.8})}
 else if(m==='rain'){c.st='cast';c.t=1.2;c.a.play(c.a.clips.atk2?'atk2':'slam',{loop:false,force:1,sp:.7});rain(c);say(c,'gem',1,.5)}
 else{c.st='blink';c.t=.9;c.bl=0;say(c,'spirit',1,.8)}return true}
const SV=new T.Vector3(),Nn=new T.Vector3(),Up=new T.Vector3(0,1,0),Q=new T.Quaternion(),Q2=new T.Quaternion();
function strike(c,k=1,reach,arc=1){const d=near2(c,P);if(d<reach+.35&&Math.abs(P.y-c.y)<c.d.h+1&&Math.abs(angd(c.yaw,Math.atan2(P.x-c.x,P.z-c.z)))<arc)hurtP(c.d.dmg*k,c);if(!c.d.pet)for(const q of C)if(q.d.pet&&q.st!=='dead'&&near2(q,c)<reach&&Math.random()<.5)hit(q,c.d.dmg*.4,{});
 if(c.wall||c.raid){const x=c.x+Math.sin(c.yaw)*reach*.6,z=c.z+Math.cos(c.yaw)*reach*.6;let b=null,bd=2.2;BL.near(x,z,2.2,p=>{const e=hyp(p.x-x,p.z-z);if(e<bd&&Math.abs(p.y-c.y)<3){bd=e;b=p}});if(b)BL.hurt(b,c.d.dmg*(c.d.boss?2.2:1.1)*(b.b.mt==='stone'?.6:1))}}
export let danger=0,bossC=null;
export function update(dt,cam){danger=0;bossC=null;const pd=P.dead;for(const c of[...C]){const d=c.d,A=c.a;let D0=near2(c,P);c.dp=D0;if(d.boss&&c.st!=='dead')bossC=c;
  if(c.fl>0){c.fl=Math.max(0,c.fl-dt*5);A.hit(c.fl)}
  if(c.st==='dead'){c.t+=dt;if(c.tip)A.s.rotation.z=Math.min(1.5,c.t*4);const w0=d.boss?3:2.4;if(c.t>w0){const q=(c.t-w0)/1.4;A.dis(q);if(Math.random()<dt*20)FX.emit({x:c.x+rnd(-1,1)*c.r,y:c.y+rnd(d.h*.5),z:c.z+rnd(-1,1)*c.r,vy:rnd(.4,1.4),life:1,s:.12,c:d.mist?[.5,1.4,2.4]:[1.8,1.5,1],a:.8,k:0,add:1});if(q>1){remove(c);continue}}A.mx.update(dt);A.root.position.y=c.y=damp(c.y,height(c.x,c.z),8,dt);continue}
  if(D0>150&&!d.boss&&!d.pet&&!c.raid){remove(c);continue}
  c.cd-=dt;c.t-=dt;c.ag=(c.ag||0)-dt;c.post=Math.max(0,c.post-dt*.07);
  if(c.kx||c.kz){mv(c,c.kx*dt,c.kz*dt);c.kx=damp(c.kx,0,7,dt);c.kz=damp(c.kz,0,7,dt);if(Math.abs(c.kx)+Math.abs(c.kz)<.1)c.kx=c.kz=0}
  if(c.st==='spawn'){c.dis=clamp(c.t/1.1);A.dis(c.dis);if(c.t<=0){c.st='idle';A.dis(0)}}
  else if(c.st==='rest'){if(D0<d.see*.55&&!pd)wake(c)}else if(c.st==='wake'){if(c.t<0){c.st='chase';c.ag=20}}
  else if(c.st==='stun'||c.st==='flinch'||c.st==='roar'||c.st==='cast'){if(c.t<0){c.st='chase';if(c.st!=='chase')c.st='idle'}}
  else if(c.st==='wind'){face(c,P.x,P.z,5,dt);A.hit(.35*(.5+.5*Math.sin(G.time*26)));if(c.t<0){A.hit(0);if(c.nx==='charge'){c.st='charge';c.t=1.7;c.cy=c.yaw;c.hitd=0;A.play(A.clips.charge?'charge':'run',{sp:1.5})}else if(c.nx==='leap'){c.st='leap';c.t=c.lt=.62;c.hitd=0;c.lx=P.x+PL.vx*.35;c.lz=P.z+PL.vz*.35;c.ox=c.x;c.oz=c.z;A.play('run',{sp:.7});say(c,'growl',1,.8)}else{wave(c.x+Math.sin(c.yaw)*c.r,c.z+Math.cos(c.yaw)*c.r,13,d.dmg*.7);c.st='cast';c.t=.7}}}
  else if(c.st==='charge'){const s=d.sp*1.55;c.tree=null;const x0=c.x,z0=c.z;mv(c,Math.sin(c.yaw)*s*dt,Math.cos(c.yaw)*s*dt);c.sp=s;if(!c.hitd&&D0<c.r+1.1&&!pd){c.hitd=1;hurtP(d.dmg*1.25,c,1.8)}if(Math.random()<dt*22)FX.puff(c.x,c.y+.2,c.z,0xb8a888,2,.8);const bump=c.tree||c.wall||c.blk||hyp(c.x-x0,c.z-z0)<s*dt*.4;if(c.wall)BL.hurt(c.wall,d.dmg*2.5);if(bump){if(c.tree){V.shake(c.tree,.12);emit('fellby',c.tree)}c.st='stun';c.t=2.4;A.play(A.clips.hit?'hit':'idle',{loop:false,sp:.5,force:1});say(c,'crash',1.2);emit('quake',c.x,c.z,.8);emit('stun',c)}else if(c.t<0){c.st='chase';c.cd=.6}}
  else if(c.st==='leap'){const q=1-c.t/c.lt;c.x=lerp(c.ox,c.lx,q);c.z=lerp(c.oz,c.lz,q);c.hop=Math.sin(q*Math.PI)*2;if(!c.hitd&&q>.6&&D0<2.1&&!pd){c.hitd=1;hurtP(d.dmg*1.15,c)}if(c.t<0){c.hop=0;c.st='chase';c.cd=.9;FX.puff(c.x,c.y+.2,c.z,0xd8d4c8,8,.8)}}
  else if(c.st==='blink'){c.bl+=dt;A.dis(c.bl<.45?c.bl/.45:1-(c.bl-.45)/.45);if(c.bl>=.45&&!c.bd){c.bd=1;const a=PL.camYaw+rnd(-.5,.5);const nx=P.x+Math.sin(a)*3.6,nz=P.z+Math.cos(a)*3.6;FX.puff(c.x,c.y+1.5,c.z,0x8898c8,14,1.2);if(height(nx,nz)>-.6){c.x=nx;c.z=nz}FX.puff(c.x,c.y+1.5,c.z,0x8898c8,14,1.2);c.yaw=Math.atan2(P.x-c.x,P.z-c.z)}if(c.t<0){c.bd=0;A.dis(0);c.st='chase';c.cd=.35}}
  else if(c.st==='atk'){const k=c.ak,T_=k.T,q=1-c.t/T_;if(q<k.h*.75)face(c,P.x,P.z,d.boss?5:4,dt);if(q<k.h)A.hit(q>k.h-.28?.4*Math.sin((q-(k.h-.28))/.28*Math.PI):0);if(!c.hd&&q>=k.h){c.hd=1;A.hit(0);AU.play('swing',{x:c.x,z:c.z,v:.7,p:.8});if(c.tg&&!c.tg.gone&&c.tg!==P){if(near2(c,c.tg)<k.r+1)hit(c.tg,d.dmg*(d.pet?1:.5),{kx:0})}else strike(c,1,k.r*(c.sz||1));if(k.n==='slam'){FX.puff(c.x+Math.sin(c.yaw)*k.r*.7,c.y+.2,c.z+Math.cos(c.yaw)*k.r*.7,0xc8c0b0,12,1);emit('quake',c.x,c.z,.5)}}if(!c.hd&&q>k.h*.5&&q<k.h)mv(c,Math.sin(c.yaw)*dt*1.8,Math.cos(c.yaw)*dt*1.8);if(c.t<0){c.st='chase';c.cd=d.cd*rnd(.55,1.1)*(d.boss?.75:1)}}
  else if(d.pet)pet(c,dt);
  else{ // decide
   if(d.flee){const fr=c.ag>0||D0<d.flee*(boon('beast')?.6:1)*(PL.sprint?1.25:PL.slow?.5:1)&&!pd;if(fr){if(!c.fe){c.fe=1;c.fa=rnd(-.5,.5)}const a=Math.atan2(c.x-P.x,c.z-P.z)+c.fa+(c.blk?1.4:0);if(c.blk)c.fa+=dt*4;c.fa+=Math.sin(G.time*2+c.sn*9)*dt;go(c,Math.sin(a),Math.cos(a),d.sp,dt);if(D0>d.flee*2.3&&c.ag<=0)c.fe=0;loco(c,c.sp);c.w=0}else{c.fe=0;wander(c,dt)}}
   else{const see=d.see*(boon('beast')&&!d.mist&&!d.boss?.6:1)*(env.night>.5&&d.pack?1.35:1);let agr=(c.ag>0||D0<see&&(!d.terr||D0<d.see))&&!pd;const home=hyp(c.x-c.hx,c.z-c.hz);if(!d.boss&&!c.raid&&!c.min&&home>75)agr=false;if(pd&&c.st==='chase')lose(c);
    const lit=d.mist&&!d.boss&&!c.raid&&!c.min&&fireNear(P.x,P.z,1),tor=d.mist&&!d.boss&&PL.torch;
    if(c.raid&&!agr){c.st='chase';agr=!pd;}
    if(agr){if(c.st!=='chase'){c.st='chase';if(d.snd&&!d.boss)say(c,d.pack&&Math.random()<.4?'howl':d.snd,.8,PIT[c.k]||1);if(d.pack)for(const q of C)if(q.k===c.k&&near2(q,c)<20)q.ag=Math.max(q.ag||0,8)}danger=Math.max(danger,D0<34?1:0);
     if(!d.boss||!boss(c,dt,D0)){const rch=d.atk.map(a=>a[2]*(c.sz||1));const mr=Math.min(...rch)*.82+(d.boss?.4:0);
      if(lit&&D0<fires[0]?.ward+30){ // circle at the edge of the light
       const f=lit,fd=hyp(c.x-f.x,c.z-f.z);if(fd<f.ward+1.5)go(c,c.x-f.x,c.z-f.z,d.sp,dt);else if(fd>f.ward+7)go(c,f.x-c.x,f.z-c.z,d.sp*.7,dt);else{const a=Math.atan2(c.x-f.x,c.z-f.z)+1.5*(c.sn>1.5?1:-1);go(c,Math.sin(a),Math.cos(a),d.wk,dt)}loco(c,c.sp)}
      else if(c.raid&&c.goal&&D0>7&&!c.goal.dead&&BL.P.includes(c.goal)){const e=hyp(c.goal.x-c.x,c.goal.z-c.z);if(e>2.1&&!(c.wt>.5)){go(c,c.goal.x-c.x,c.goal.z-c.z,d.sp*.8,dt);loco(c,c.sp)}else if(c.cd<0){face(c,(c.wall||c.goal).x,(c.wall||c.goal).z,20,dt);atk(c)}else{loco(c,0);c.sp=0}}
      else if(D0<mr){c.sp=damp(c.sp,0,10,dt);const bk=c.r*1.15+.75-D0;if(bk>0&&D0>.05){c.x+=(c.x-P.x)/D0*bk*3*dt;c.z+=(c.z-P.z)/D0*bk*3*dt}face(c,P.x,P.z,6,dt);if(c.cd<0)atk(c);else loco(c,0)}
      else if(c.wt>.6&&c.cd<0){atk(c)}
      else if(d.pack&&c.cd>.4&&D0<6&&!c.min){const a=Math.atan2(c.x-P.x,c.z-P.z)+.9*(c.sn>1.5?1:-1);go(c,P.x+Math.sin(a)*4.2-c.x,P.z+Math.cos(a)*4.2-c.z,d.sp*.55,dt);loco(c,c.sp)}
      else if(tor&&D0<5.5&&c.cd>0){face(c,P.x,P.z,5,dt);loco(c,0);c.sp=0}
      else{go(c,P.x-c.x+PL.vx*.25,P.z-c.z+PL.vz*.25,d.sp*(D0>10?1:.92),dt);loco(c,c.sp)}}
     if(d.boss){const e=hyp(c.x-c.hx,c.z-c.hz);if(hyp(P.x-c.hx,P.z-c.hz)>62){c.out=(c.out||0)+dt;if(c.out>9){emit('bossout',c)}}else c.out=0;if(e>48){go(c,c.hx-c.x,c.hz-c.z,d.sp,dt)}}}
    else{if(c.st==='chase')lose(c);wander(c,dt)}}}
  // fire burns the shades that come with the surge
  if(d.mist&&!d.boss&&(c.raid||c.min)){const f=fireNear(c.x,c.z,.75);if(f&&f.src){c.bt=(c.bt||0)+dt;if(c.bt>.8){c.bt=0;hit(c,f.cold?9:4,{dot:1});FX.spark(c.x,c.y+1.2,c.z,0xffa050,6,2)}}}
  if(d.mist&&!c.raid&&!d.boss&&!c.min&&(env.night<.3&&mistAt(c.x,c.z)<.35)){c.st='dead';c.t=2.4;A.play('death',{loop:false})}
  for(const q of C)if(q!==c&&q.st!=='dead'){const ex=c.x-q.x,ez=c.z-q.z,m=hyp(ex,ez),R=(c.r+q.r)*.85;if(m<R&&m>.01&&!d.boss){c.x+=ex/m*(R-m)*.3;c.z+=ez/m*(R-m)*.3}}
  // animate and place
  const g=BL.ground(c.x,c.z,c.y+.2);c.y=Math.abs(g-c.y)>2?g:damp(c.y,g,14,dt);if(D0<70||(G.fr+(c.sn*9|0))%3===0)A.mx.update(D0<70?dt:dt*3);A.root.visible=D0<190;A.root.position.set(c.x,Math.max(c.y,d.mist?-.2:-.6)+(c.hop||0)-(c.sk>0?(c.st!=='rest'&&(c.sk=Math.max(0,c.sk-dt*d.h*.42)),c.sk):0)+(d.mist?.08+.06*Math.sin(G.time*2+c.sn):0),c.z);
  if(d.mist||d.rock){A.root.rotation.set(0,c.yaw,0)}else{normalAt(c.x,c.z,Nn);Nn.lerp(Up,.35).normalize();Q2.setFromUnitVectors(Up,Nn);Q.setFromAxisAngle(Up,c.yaw);A.root.quaternion.slerp(Q2.multiply(Q),Math.min(1,dt*12))}
  if(c.lamp&&c.hb){c.hb.getWorldPosition(SV);c.lamp.position.copy(SV);c.lamp.visible=A.root.visible&&c.st!=='spawn';if(Math.random()<dt*6)FX.emit({x:SV.x,y:SV.y-.7,z:SV.z,vy:.4,life:.8,s:.4,c:c.k==='b3'?[.4,2,1.1]:[.5,1.2,2.2],a:.5,k:0,add:1})}
  // footsteps and voices
  if(c.sp>1&&D0<26&&!d.mist){c.fs=(c.fs||0)+c.sp*dt;if(c.fs>(d.r>.7?2.4:1.7)){c.fs=0;AU.play(d.rock?'golem':'step_grass',{x:c.x,z:c.z,v:d.rock?.4:d.r>.7?.9:.35,p:d.rock?1.4:.8,ref:4});if(d.boss)emit('quake',c.x,c.z,.18)}}}
 // shock rings
 for(let i=waves.length-1;i>=0;i--){const q=waves[i],r0=q.r;q.r+=dt*13;for(let k=0;k<5;k++){const a=rnd(6.28),x=q.x+Math.cos(a)*q.r,z=q.z+Math.sin(a)*q.r;FX.emit({x,y:height(x,z)+.2,z,vy:rnd(1,3),life:.45,s:.5,c:[.62,.6,.56],a:.5,k:2,gr:1.4,g:4})}const d=near2(q,P);if(!q.h&&d>=r0-.6&&d<q.r+.2&&P.y-height(P.x,P.z)<.55&&!pd){q.h=1;hurtP(q.dmg,{x:q.x,z:q.z,d:{},wave:1},1.2)}if(q.r>q.R)waves.splice(i,1)}
 for(let i=rocks.length-1;i>=0;i--){const q=rocks[i];q.t-=dt;const y=height(q.x,q.z);if(!q.m){q.m=new T.Mesh(ringG,ringM.clone());q.m.material.color.setHex(q.col).multiplyScalar(1.6);normalAt(q.x,q.z,Nn);q.m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),Nn);q.m.position.set(q.x,y+.12,q.z);sc.add(q.m);q.k=kitObj('crystal');sc.add(q.k)}const k=clamp(q.t/q.T);q.m.scale.setScalar(2.1*(1-k*.6));q.m.material.opacity=.25+.55*(1-k);q.k.position.set(q.x,y+Math.max(0,q.t)*26-.3,q.z);q.k.rotation.set(Math.PI+q.t*3,q.t*5,0);
  if(q.t<=0){sc.remove(q.m,q.k);q.m.material.dispose();rocks.splice(i,1);FX.chips(q.x,y+.3,q.z,q.col,12,.14,5);FX.puff(q.x,y+.3,q.z,0xdfe8f4,5,.9);AU.play('rock',{x:q.x,z:q.z,v:.8,p:1.3});if(near2(q,P)<2.1&&!pd)hurtP(q.dmg,{x:q.x,z:q.z,d:{},wave:1})}}}
const ringG=new T.RingGeometry(.86,1,40),ringM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4});
function atk(c){const o=c.d.atk,k=pick(o),dr=c.a.dur(k[0]);const sp=c.d.boss?clamp(dr/1.25,.6,1.5):clamp(dr/1.05,.6,1.7);c.ak={n:k[0],h:k[1],r:k[2],T:dr/sp};c.st='atk';c.t=dr/sp;c.hd=0;c.a.play(k[0],{loop:false,sp,force:1,fade:.1});if(Math.random()<.3&&c.d.snd)say(c,c.d.snd,.6,(PIT[c.k]||1)*1.1)}
function wander(c,dt){if(c.t<0){c.t=rnd(3,8);c.w=Math.random()<.6?1:0;const a=rnd(6.28),r=rnd(4,16);c.gx=c.hx+Math.sin(a)*r;c.gz=c.hz+Math.cos(a)*r;if(!c.w&&c.a.clips.eat&&Math.random()<.6)c.eat=1;else c.eat=0}
 if(c.w&&hyp(c.gx-c.x,c.gz-c.z)>1.2&&!c.blk){go(c,c.gx-c.x,c.gz-c.z,c.d.wk,dt);loco(c,c.sp)}else{c.blk=0;c.w=0;c.sp=damp(c.sp,0,6,dt);if(c.eat)c.a.play('eat',{fade:.4});else if(c.a.clips.sniff&&c.sn>2)c.a.play('sniff',{fade:.4});else c.a.play('idle',{fade:.35})}if(c.d.snd&&!c.d.boss&&c.dp<60&&Math.random()<dt*.012)say(c,c.d.pack&&env.night>.5?'howl':c.d.snd,.5,PIT[c.k]||1)}
function pet(c,dt){const D0=c.dp;let e=null,ed=boon('beast')?14:9;if(!P.dead)for(const q of C)if(!q.d.pet&&q.st!=='dead'&&q.st!=='rest'&&(q.st==='chase'||q.st==='atk')&&q.dp<14){const m=near2(q,c);if(m<ed){ed=m;e=q}}
 if(!c.tame){if(D0<5)face(c,P.x,P.z,3,dt);wander(c,dt);return}if(c.hp<c.mh)c.hp=Math.min(c.mh,c.hp+dt*2);
 if(D0>45){const a=PL.camYaw;c.x=P.x+Math.sin(a)*4;c.z=P.z+Math.cos(a)*4;c.y=height(c.x,c.z)}
 if(e){if(ed<e.r+1.2){face(c,e.x,e.z,10,dt);c.sp=0;if(c.cd<0){c.tg=e;const dr=c.a.dur('atk');c.ak={n:'atk',h:.45,r:2,T:dr};c.st='atk';c.t=dr;c.hd=0;c.a.play('atk',{loop:false,force:1});c.cd=1.4}else loco(c,0)}else{go(c,e.x-c.x,e.z-c.z,c.d.sp,dt);loco(c,c.sp)}return}c.tg=null;
 if(D0>3.4){go(c,P.x-c.x,P.z-c.z,D0>9?7.6:D0>5?4.6:2.2,dt);loco(c,c.sp)}else{c.sp=damp(c.sp,0,6,dt);if(c.t<0){c.t=rnd(4,9);c.pz=pick(['idle','idle','sniff','eat'])}c.a.play(c.pz||'idle',{fade:.35})}}
// population around the player
let pt=2;const N={hare:3,doe:3,deer:2,wolf:4,bear:1,elk:3,bighorn:3,golem:2,shade:4,horned:1};
export function populate(dt){pt-=dt;if(pt>0||P.dead)return;pt=1.4;const b=C.filter(c=>!c.d.pet&&!c.d.boss&&!c.raid&&c.st!=='dead').length;if(b>15||bossC)return;const a=rnd(6.28),r=rnd(48,82),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r,h=height(x,z);if(h<1||slope(x,z)>.8)return;const bi=biome(x,z),n=env.night,m=mistAt(x,z);if(w.poi.some(p=>p.r&&(p.k!=='ruin'&&p.k!=='altar')&&hyp(p.x-x,p.z-z)<p.r+18))return;let near=0;BL.near(x,z,16,()=>{near=1;return false});if(near)return;
 const early=env.day<=1&&P.bea[0]!==2,sd=hyp(x-w.spawn[0],z-w.spawn[1]);let T_=[];if(bi===0)T_=[['hare',3],['doe',2],['deer',1],...(sd>85&&(n>.5||!early)?[['wolf',n>.5?1.6:.4]]:[])];else if(bi===1)T_=[['wolf',2],['doe',1.4],['hare',1],['bear',.7]];else if(bi===2)T_=[['elk',2.2],['hare',1],['deer',1.5],['wolf',.8]];else if(bi===3)T_=[['shade',m>.3||n>.5?2.4:0],['hare',.8],['doe',.5]];else T_=[['bighorn',2],['golem',1.3],['wolf',1.3]];
 if(n>.6&&m>.4&&sd>70)T_.push(['shade',bi===0?1.2:2.2]);if(n>.8&&m>.5&&env.day>=3&&bi>0&&!C.some(c=>c.k==='horned'))T_.push(['horned',.35]);let s=0;for(const t of T_)s+=t[1];let q=rnd(s),k;for(const t of T_){q-=t[1];if(q<=0){k=t[0];break}}if(!k||C.filter(c=>c.k===k).length>=N[k])return;const g=k==='wolf'?1+(Math.random()<.65)+(Math.random()<.3&&bi!==0):k==='doe'||k==='elk'||k==='bighorn'?1+(Math.random()<.6):1;for(let i=0;i<g;i++){const px=x+rnd(-4,4),pz=z+rnd(-4,4);if(height(px,pz)>.8)spawn(k,px,pz,{hx:x,hz:z})}}
