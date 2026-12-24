import {THREE,S,V3,clamp,lerp,damp,rnd,pick,angDiff,smooth} from './core.js';
import {A} from './audio.js';import {ITEMS} from './text.js';
const f=new V3,o=new V3,d=new V3,e=new V3,q=new THREE.Quaternion;
export const KEY={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',run:'ShiftLeft',crouch:'KeyC',use:'KeyE',light:'KeyF',reload:'KeyR',heal:'KeyH',bag:'Tab',map:'KeyM'};
export class Player{
  constructor(){Object.assign(this,{x:0,z:4.6,y:0,yaw:0,pitch:0,room:'lobby',hp:100,warm:100,stam:100,crouch:0,ch:0,fl:0,run:0,spd:0,dead:0,busy:0,bob:0,shk:0,kick:0,hurt:0,vx:0,vz:0,dx:0,dy:0,cd:0,recT:0,hold:0});this.k={};this.mag={pistol:0,shotgun:0};this.w='none';this.owned=[]}
  get cold(){const Z=S.W.rooms[this.room];return Z.safe||S.G.f.lit&&Z.zone=='hub'?0:clamp((6-Z.zr.temp)/20)}
  look(mx,my){const s=S.G.opt.sens*.0021*(this.ads?.6:1);this.yaw-=mx*s;this.pitch=clamp(this.pitch-my*s*(S.G.opt.inv?-1:1),-1.45,1.45);this.dx+=mx*s;this.dy+=my*s}
  low(){return S.W.rooms[this.room].h<2.2}
  tick(dt){const G=S.G,W=S.W,k=this.k;if(this.dead)return this.cam(dt);const R=W.rooms[this.room];
    const fr=G.locked()?1:0;let ix=fr?0:(k[KEY.right]?1:0)-(k[KEY.left]?1:0)+(this.jx||0),iz=fr?0:(k[KEY.fwd]?1:0)-(k[KEY.back]?1:0)+(this.jz||0);const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
    const low=this.low()&&!this.inPit;this.cr=this.crouch||low;this.ch=damp(this.ch,this.cr?1:0,10,dt);
    this.ads=this.aim&&!fr&&this.w!='none'&&this.w!='wrench'&&!S.vm.next;
    const run=k[KEY.run]&&iz>.2&&!this.cr&&!this.ads&&this.stam>1&&!this.tired;this.run=run&&l>0;const cw=clamp((35-this.warm)/35),hw=this.hp<35?.88:1;
    if(this.run){this.stam-=dt*(9+cw*8);if(this.stam<=1)this.tired=1}else{this.stam=Math.min(100,this.stam+dt*(l?9:16)*(1-cw*.5));if(this.stam>30)this.tired=0}
    let sp=(this.run?3.75:this.cr?low?1.55:1.15:this.ads?1.3:2.15)*hw*(this.slowT>0?.6:1)*(R.pit&&this.wade?.7:1);if(this.slowT>0)this.slowT-=dt;
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw),wx=(ix*c-iz*s)*sp,wz=(-ix*s-iz*c)*sp;this.vx=damp(this.vx,wx,11,dt);this.vz=damp(this.vz,wz,11,dt);
    const ox=this.x,oz=this.z;const n=Math.ceil(Math.hypot(this.vx,this.vz)*dt/.12)||1;for(let i=0;i<n;i++){const p={x:this.x+this.vx*dt/n,z:this.z+this.vz*dt/n};
      if(R.pit){const t=R.pit;const m=.26;if(this.inPit){p.x=clamp(p.x,t[0]+m,t[1]-m);p.z=clamp(p.z,t[2]+m,t[3]-m)}else if(!G.f.ice)push(p,t,m)}
      if(!this.inPit)W.collide(p,.25,this.room,this.y,this.cr?1:1.65);for(const en of G.en)if(en.solid&&!en.npc&&en.room==this.room&&Math.abs(en.y-this.y)<1){const dx=p.x-en.x,dz=p.z-en.z,D=Math.hypot(dx,dz),r=en.boss?.7:en.lift>.2?.2:Math.abs((this.slip||-9)-1-G.stat.time)<1?.12:.45;if(D<r&&D>.001){if(!en.boss&&(this.jam=(this.jam||0)+dt/n)>1.6){this.jam=0;this.slip=G.stat.time+1.4}p.x+=dx/D*(r-D)*.6;p.z+=dz/D*(r-D)*.6}}
      this.x=p.x;this.z=p.z;const id=W.roomAt(this.x,this.z,this.y,this.room);if(id){if(id!=this.room){this.room=id;G.enter(id)}}else{this.x=ox;this.z=oz}}
    const fy=this.inPit?W.rooms.pool.pit[4]:(W.rooms[this.room].pit&&G.f.ice&&inR(this,W.rooms[this.room].pit)?-.06:W.floor(this.x,this.z,this.room));this.y=damp(this.y,fy,16,dt);this.spd=Math.hypot(this.x-ox,this.z-oz)/Math.max(dt,.001);
    this.sd=(this.sd||0)+this.spd*dt;const st=this.run?1.25:this.cr?.75:.82;if(this.sd>st){this.sd=0;const fl=R.fl,name=G.f.pooldry&&this.inPit||R.zr.wet.value>.6&&Math.random()<.25?'step_water':/wood|parquet/.test(fl)?'step_w':'step_c';A.play(name,{vol:this.run?.55:this.cr?.12:.3,wet:.35,rate:this.run?1.05:.95});G.noise(this.x,this.z,this.room,this.run?7.5:this.cr?.5:3)}
    // body heat
    const cd=this.cold;if(cd>0)this.warm=Math.max(0,this.warm-dt*cd*G.D.cold*(this.run?.75:1));else this.warm=Math.min(100,this.warm+dt*(R.safe?7:4.5));
    if(this.warm<=0){this.ct=(this.ct||0)+dt;if(this.ct>2.2){this.ct=0;G.hurt(4,null,'cold')}}
    if(this.hp<30&&this.hurtT===undefined)this.hurtT=0;if(this.recT>0)this.recT-=dt;
    // weapons
    if(this.cd>0)this.cd-=dt;if(!fr&&this.fire&&!S.vm.next&&this.cd<=0)this.attack();if(this.reT>0){this.reT-=dt;if(this.reT<=0)this.reloadDone()}
    this.cam(dt)}
  cam(dt){const c=S.cam,G=S.G;this.bob+=dt*(this.spd>.3?this.spd*2.35:0);const b=clamp(this.spd/3.4)*G.opt.bob;this.shk=damp(this.shk,0,5,dt);this.kick=damp(this.kick,0,9,dt);const T=performance.now()/1000;const cw=clamp((40-this.warm)/40);
    const h=lerp(this.dead?.5:1.60,this.low()&&!this.inPit?1.12:.95,this.dead?this.deadK||0:this.ch);if(this.dead)this.deadK=damp(this.deadK||0,1,2,dt);const cy=this.dead?lerp(1.6,.28,smooth(0,1,this.deadK)):h;
    c.position.set(this.x+Math.cos(this.yaw)*Math.cos(this.bob)*.018*b,this.y+cy-Math.abs(Math.sin(this.bob))*.032*b+Math.sin(T*1.6)*.003,this.z-Math.sin(this.yaw)*Math.cos(this.bob)*.018*b);
    const sw=(cw*.012+(this.hp<30?.004:0)+(this.slowT>0?.02:0));c.rotation.set(this.pitch+this.kick+(Math.sin(T*1.3)+Math.sin(T*2.9)*.5)*sw+rnd(-1,1)*this.shk*.03,this.yaw+(Math.cos(T*1.1)+Math.sin(T*2.3)*.4)*sw+rnd(-1,1)*this.shk*.03,Math.cos(this.bob)*.004*b+(this.dead?-.5*this.deadK:0)+rnd(-1,1)*this.shk*.02,'YXZ');
    const fv=G.opt.fov*(this.ads?.78:this.run?1.05:1);this.fv=damp(this.fv||fv,fv,9,dt);if(Math.abs(c.fov-this.fv)>.02){c.fov=this.fv;c.updateProjectionMatrix()}c.updateMatrixWorld()}
  equip(w){if(w==this.w||!(w=='none'||this.owned.includes(w)))return;this.w=w;this.reT=0;S.vm.equip(w);A.play('pickup',{vol:.35});S.ui.hud(1)}
  attack(){const G=S.G,w=this.w;if(w=='none')return;if(w=='wrench'){if(this.stam<12){this.fire=0;return}this.cd=.76;this.stam-=17;this.alt=!this.alt;S.vm.swingNow(this.alt);A.play('swing',{vol:.6});G.after(.205,()=>!this.dead&&this.melee());return}
    if(this.reT>0)return;const c=this.mag;if(!c[w]){this.fire=0;this.cd=.3;A.play('dry',{vol:.7});if(G.count(w=='pistol'?'ammo9':'shell')>0)this.reload();return}
    c[w]--;G.stat.shots++;if(w=='pistol')this.fire=0;else this.fire=0;this.cd=w=='pistol'?.24:.5;S.vm.fire(w=='shotgun');A.play(w=='pistol'?'shot_pistol':'shot_gun',{vol:1,wet:.7});this.kick+=w=='pistol'?.022:.075;this.shk+=w=='pistol'?.12:.5;G.noise(this.x,this.z,this.room,22);
    f.set(0,0,-1).applyQuaternion(S.cam.quaternion);o.copy(S.cam.position);S.fx.flash(e.copy(o).addScaledVector(f,.8),w=='pistol'?30:60);S.ui.hud(1);
    const n=w=='pistol'?1:8,cw=clamp((45-this.warm)/45);const sp=(w=='pistol'?this.ads?.0035:.022:this.ads?.032:.05)+(this.spd>1?.012:0)+cw*.018;const H=new Map();
    for(let i=0;i<n;i++){d.copy(f);const a=rnd(6.283),r=sp*Math.sqrt(Math.random());d.x+=rnd(-1,1)*0;e.set(Math.cos(a)*r,Math.sin(a)*r,0).applyQuaternion(S.cam.quaternion);d.add(e).normalize();this.bullet(o,d,w=='pistol'?26:13.5,w,H,i)}
    let any=0;for(const[en,h]of H){any=1;const dm=en.hit(h.d*(w=='shotgun'&&en.pd>5?clamp(1.35-en.pd*.07,.35,1):1),h.head>h.n*.34?'head':h.leg>h.n*.6?'leg':'body',f,'shot');S.ui.mark(en.st=='down'||en.st=='dying')}if(any)G.stat.hits++}
  bullet(o,d,dmg,w,H,i){const G=S.G,W=S.W,max=30;const e2=o.clone().addScaledVector(d,max);const rs=[...(W.vis||[this.room])];let hc=null;let t=W.ray(o.x,o.y,o.z,e2.x,e2.y,e2.z,rs,0,h=>hc=h)*max;if(d.y<-.001){const fy=this.y;const tf=(fy-o.y)/d.y;if(tf>0&&tf<t){t=tf;hc={fl:1}}}else{const R=W.rooms[this.room],tc=(this.y+R.h-o.y)/d.y;if(tc>0&&tc<t){t=tc;hc={fl:-1}}}
    let b=null,be=null;for(const en of G.en){const r=en.ray(o,d,t);if(r&&(!b||r.t<b.t)){b=r;be=en}}
    if(be){const p=o.clone().addScaledVector(d,b.t);const h=H.get(be)||{d:0,n:0,head:0,leg:0};h.d+=dmg;h.n++;if(b.part=='head')h.head++;if(b.part=='leg')h.leg++;H.set(be,h);if(be.st=='sleep')S.fx.frost(p,6);S.fx.blood(p,d,i?3:9,be.room);if(!i)A.play('gore',{pos:p,vol:.7});if(!i){const q=p.clone().addScaledVector(d,.5);const tw=W.ray(q.x,q.y,q.z,q.x+d.x*2.2,q.y+d.y*2.2,q.z+d.z*2.2,[be.room],0,h=>hc=h);if(tw<1&&hc&&!hc.obb)S.fx.stain(q.addScaledVector(d,tw*2.2-.02),norm(hc,q),rnd(.5,.9))}return}
    if(t<max-.1){const p=o.clone().addScaledVector(d,t-.01),n=hc?.fl?new V3(0,hc.fl,0):norm(hc,p);if(i<4){S.fx.dust(p,2)}if(hc?.obb)S.fx.spark(p,3);S.fx.hole(p,n);if(!i)A.play('hit_metal',{pos:p,vol:.25})}}
  melee(){const G=S.G;f.set(0,0,-1).applyQuaternion(S.cam.quaternion);o.copy(S.cam.position);let b=null,bd=9;for(const en of G.en){if(!en.solid||en.npc||!en.A||!en.seen)continue;const dx=en.x-this.x,dz=en.z-this.z,D=Math.hypot(dx,dz);if(D>(en.boss?2.6:2.0)||Math.abs(en.y+en.lift-this.y)>1.3)continue;const a=(dx*f.x+dz*f.z)/(D*Math.hypot(f.x,f.z)||1);if(a<.62&&D>.6)continue;if(D<bd){bd=D;b=en}}
    if(b){const high=b.crawl||b.lift>.2?'head':this.pitch>.08||b.st=='sleep'?'head':this.pitch<-.55?'leg':'body';const hd=high=='head'&&!b.crawl;b.A.b[hd?'Head':b.crawl?'Spine2':'Spine1'].getWorldPosition(e);const w=b.st=='sleep';b.hit(35*(hd?.72:1),hd?'head':high=='leg'?'leg':'body',f,'melee');if(w)S.fx.frost(e.clone(),22);S.fx.blood(e.clone(),f,8,b.room);A.play('hit_flesh',{vol:.9});A.play(w?'ice_crack':'gore',{vol:.7});this.shk+=.35;S.ui.mark(b.st=='down');G.noise(this.x,this.z,this.room,6);S.hit=.055;return}
    const t=S.W.ray(o.x,o.y,o.z,o.x+f.x*1.5,o.y+f.y*1.5,o.z+f.z*1.5,[...(S.W.vis||[this.room])]);if(t<1){const p=o.clone().addScaledVector(f,t*1.5-.03);S.fx.spark(p,6);A.play('hit_metal',{vol:.6});this.shk+=.3;G.noise(this.x,this.z,this.room,11);G.smash?.(p)}}
  reload(){const w=this.w,G=S.G;if(w!='pistol'&&w!='shotgun'||this.reT>0||S.vm.next)return;const cap=w=='pistol'?8:2,it=w=='pistol'?'ammo9':'shell';if(this.mag[w]>=cap||!G.count(it))return;const full=!this.mag[w],t=(w=='pistol'?full?1.9:1.45:1.9)*(1+clamp((40-this.warm)/40)*.35);this.reT=t;S.vm.reload(full,t);A.play(w=='pistol'?'reload_p':'reload_s',{vol:.8});if(w=='shotgun')G.after(t*.5,()=>this.reT>0&&A.play('reload_s',{vol:.7}));G.noise(this.x,this.z,this.room,3)}
  reloadDone(){const w=this.w,G=S.G,cap=w=='pistol'?8:2,it=w=='pistol'?'ammo9':'shell';const n=Math.min(cap-this.mag[w],G.count(it));G.take(it,n);this.mag[w]+=n;S.ui.hud(1)}
}
const inR=(p,t)=>p.x>t[0]&&p.x<t[1]&&p.z>t[2]&&p.z<t[3];
function push(p,t,m){if(p.x>t[0]-m&&p.x<t[1]+m&&p.z>t[2]-m&&p.z<t[3]+m){const a=p.x-(t[0]-m),b=t[1]+m-p.x,c=p.z-(t[2]-m),d=t[3]+m-p.z,k=Math.min(a,b,c,d);if(k==a)p.x=t[0]-m;else if(k==b)p.x=t[1]+m;else if(k==c)p.z=t[2]-m;else p.z=t[3]+m}}
function norm(c,p){if(!c)return new V3(0,1,0);if(c.obb){const dx=p.x-c.cx,dz=p.z-c.cz,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;if(p.y>c.y1-.02)return new V3(0,1,0);const n=Math.abs(lx)/c.hx>Math.abs(lz)/c.hz?[Math.sign(lx),0]:[0,Math.sign(lz)];return new V3(n[0]*c.c+n[1]*c.s,0,-n[0]*c.s+n[1]*c.c)}const a=[[p.x-c.x0,-1,0],[c.x1-p.x,1,0],[p.z-c.z0,0,-1],[c.z1-p.z,0,1]].sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))[0];return new V3(a[1],0,a[2])}
