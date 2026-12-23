// 战斗与流程，全部是平面上的计算，不依赖画面，方便机器人测试
import {GOD,BOON,BM,boonV,GUN,GMOD,WPN,WMOD,RES,VOW,CURSE,GAIN,ROOM,BOSSROOM,SHOPROOM} from './data.js';
import {SCRIPT,STAT,BOSS} from './foes.js';
export const TAU=Math.PI*2,H=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,ang=d=>{d%=TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
export const dirA=(x,z)=>Math.atan2(x,z);
const o_boss=(g,B)=>B[g.rnd()*B.length|0];
export class Sim{
 constructor(o={}){let s=(o.seed||Math.random()*1e9)|0||1;this.rnd=()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296};
  this.meta=o.meta||{};const m=k=>this.meta[k]||0;this.ev=[];this.t=0;this.stop=0;this.slow=0;this.id=1;this.diff=o.diff??1;this.vows=o.vows||{};this.runs=o.runs??9;
  this.run={reg:0,rm:0,n:0,coins:m('gold')*30,ash:0,boons:{},gun:'pistol',gm:{},wm:{},wpn:o.wpn||'blade',kills:0,steals:0,time:0,defy:m('def'),fb:0,reroll:m('reroll')*2,ham:0,seen:[],dmgIn:0,hist:[],curse:[],gain:{},secret:0,noHit:0};
  if(m('luckgun'))this.run.gun=this.pick(Object.keys(GUN).filter(k=>k!='pistol'));
  const p=this.p={me:1,x:0,z:0,a:Math.PI,vx:0,vz:0,r:.38,hp:Math.max(30,100+m('hp')*10-this.vow('v_thin')*20),mhp:Math.max(30,100+m('hp')*10-this.vow('v_thin')*20),st:'idle',t:0,combo:0,comboT:0,dashN:1,dashT:0,inv:0,ammo:16,ult:0,kx:0,kz:0,cd:0,hot:0,after:0,guard:14,shotN:0,charge:0,an:'idle',at:0,ad:1,aimT:0,mir:0,god:0,orb:[],stl:0,last:[0,0],hurtT:9};
  p.dashN=this.maxDash;p.ammo=this.mag;this.buf={atk:0,dash:0,ult:0};this.enter(o.camp?{type:'shop',rw:'camp'}:m('first')?{type:'combat',rw:'which'}:{type:'combat',rw:'god',god:this.pickGod()})}
 // ---------- 数值 ----------
 b(id){const q=this.run.boons[id];return q?boonV(BM[id],q.r,q.l):0}
 has(id){return !!this.run.boons[id]}
 vow(id){return this.vows[id]||0}
 get heat(){return VOW.reduce((s,v)=>s+this.vow(v.id)*v.h,0)}
 cur(id){return this.run.curse.some(c=>c.c==id)}
 gn(id){return this.run.gain[id]||0}
 // 手里的枪和某位神有没有共鸣
 res(k=this.run.gun){const q=RES[k];return !!q&&this.run.gun==k&&Object.keys(this.run.boons).some(b=>BM[b].g==q[0]||BM[b].g2==q[0])}
 get ultK(){return(this.has('l_ti')?1.6:1)*(1+.6*this.gn('q_ult'))}
 get maxDash(){return 1+(this.meta.dash||0)+(this.has('sh_3')?1:0)+this.gn('q_move')}
 get mag(){return Math.round((20+(this.meta.mag||0)*4+(this.run.gm.g_mag||0)*12+this.gn('q_mag')*15)*(this.cur('c_mag')?.5:1))}
 R(a,b){return a+this.rnd()*(b-a)} pick(a){return a[this.rnd()*a.length|0]}
 emit(k,o){this.ev.push({k,...o})}
 // ---------- 房间 ----------
 enter(d){const r=this.run;this.door=d;r.n++;this.foes=[];this.bul=[];this.tele=[];this.zone=[];this.ring=[];this.item=[];this.late=[];this.prop=[];this.npc=[];this.crack=null;this.use=null;this.trial=d.trial?1:0;this.wave=0;this.phase='fight';this.off=null;this.dir={god:0};
  const src=d.type=='boss'?BOSSROOM:d.type=='shop'?SHOPROOM:ROOM[d.map??=this.pickMap()];const W=Math.max(...src.map(s=>s.length));const mir=d.type=='combat'&&this.rnd()<.5;this.W=W+2;this.D=src.length+2;this.g=[];const p=this.p;this.exits=[];
  for(let z=0;z<this.D;z++){const row=[];for(let x=0;x<this.W;x++){let c=(src[z-1]||'')[mir?W-x:x-1]||'#';if(c=='E'){p.x=x+.5;p.z=z-.4;c='.'}if(c=='X'){this.exits.push({x:x+.5,z:z+.5});c='#'}if('PTUB'.includes(c)){this.prop.push({k:c,x:x+.5,z:z+.5,hp:c=='T'?90:c=='U'?1:c=='B'?1:1e9,r:c=='U'?.42:c=='B'?.5:.62,id:this.id++,a:this.R(0,TAU)})}row.push(c)}this.g.push(row)}
  this.exits.sort((a,b)=>a.x-b.x);if(d.type=='boss')this.exits=[this.exits[1]||this.exits[0]];this.start={x:p.x,z:p.z};
  p.vx=p.vz=p.kx=p.kz=0;p.a=Math.PI;p.st='idle';p.inv=1;p.dashN=this.maxDash;p.dashT=0;p.last=[p.x,p.z];p.ammo=Math.min(this.mag,Math.max(p.ammo,12));this.trapT=0;this.flow=null;this.flowT=0;this.lock=.9;this.nmir=0;this.boss=null;
  if(d.type=='combat'&&this.runs>0&&this.rnd()<.36)this.mkCrack();
  if(d.rw=='camp'){this.phase='camp';this.npc.push({k:'elder',x:p.x+2.6,z:p.z-2.4,a:-.5})}else if(d.type=='shop'){this.npc.push({k:'trader',x:this.W/2,z:5.4,a:0});this.phase='clear';this.stock();this.openDoors()}
  else if(d.type=='boss'){this.lock=1.6;const B=BOSS[r.reg];this.spawn(this.runs<1?B[0]:o_boss(this,B),this.W/2,6,{boss:1})}
  else this.plan(d);
  this.emit('room',{d})}
 // 有裂缝的墙：挑一处正对镜头的墙面
 mkCrack(){const L=[];for(let z=1;z<this.D-3;z++)for(let x=2;x<this.W-2;x++)if(this.g[z][x]=='#'&&'.S'.includes(this.g[z+1][x])&&this.g[z][x-1]=='#'&&this.g[z][x+1]=='#'&&this.g[z+1][x-1]!='#'&&this.g[z+1][x+1]!='#'&&!this.exits.some(e=>Math.abs(e.x-x-.5)<2.6)&&!this.prop.some(q=>H(q.x-x-.5,q.z-z-1.5)<1.6))L.push([x,z]);if(L.length){const[x,z]=this.pick(L);this.crack={x:x+.5,z:z+1,hp:26}}}
 hitCrack(x,z,r,d){const c=this.crack;if(!c||c.hp<=0||H(c.x-x,c.z-z)>r)return;c.hp-=d;this.emit('clang',{x:c.x,z:c.z+.2});if(c.hp>0)return;this.run.secret++;this.emit('secret',{x:c.x,z:c.z});const u=this.rnd();
  if(u<.42)for(let i=0;i<11;i++)this.drop('coin',c.x,c.z+.7,2);else if(u<.6){this.drop('heart',c.x,c.z+.7);this.drop('heart',c.x,c.z+.7);this.drop('heart',c.x,c.z+.7)}else this.item.push({k:'rw',rw:u<.78?'gmod':u<.9?'gun':'pact',free:1,x:c.x,z:c.z+1.1,vx:0,vz:0,t:0,id:this.id++})}
 // 被踢出去的石棺：压人，挡子弹，撞到墙才停
 slide(dt){for(const q of this.prop){if(!q.v||q.hp<=0)continue;const st=3;for(let i=0;i<st&&q.v;i++){const nx=q.x+Math.sin(q.d)*q.v*dt/st,nz=q.z+Math.cos(q.d)*q.v*dt/st,c=this.cell(nx+Math.sin(q.d)*q.r*.8,nz+Math.cos(q.d)*q.r*.8);
   if(c=='#'){this.hitCrack(nx,nz,1.7,99);this.stopT(q);break}q.x=nx;q.z=nz;if(this.cell(q.x,q.z)=='L'){q.hp=0;q.v=0;this.flowT=0;this.emit('break',{q});break}
   for(const o of this.prop)if(o!=q&&o.hp>0&&H(o.x-q.x,o.z-q.z)<o.r+q.r*.9){if(o.k=='U'){this.hitProp(o,9);continue}this.hitProp(o,60);if(o.k=='T'&&o.hp>0){o.v=q.v*.8;o.d=Math.atan2(o.x-q.x,o.z-q.z);o.hs=new Set}this.stopT(q);break}}
   if(!q.v)continue;for(const e of this.foes)if(!e.dead&&!(e.born>0)&&!e.fly&&!q.hs.has(e)&&H(e.x-q.x,e.z-q.z)<e.r+q.r+.15){q.hs.add(e);this.hit(e,46*[1,1.6,2.4][this.run.reg],'kick',{kx:Math.sin(q.d),kz:Math.cos(q.d),kb:11});if(e.boss){this.stopT(q);break}}
   for(const b of this.bul)if(!b.own&&!b.solid&&H(b.x-q.x,b.z-q.z)<q.r+.75){b.life=0;this.puff(b)}if(q.v){q.v*=Math.exp(-dt*1.5);if(q.v<2)this.stopT(q,1)}}}
 stopT(q,s){q.v=0;this.flowT=0;if(!s)this.emit('slam',{x:q.x,z:q.z,t:1})}
 pickMap(){const s=this.run.seen;let i;do i=this.rnd()*ROOM.length|0;while(s.includes(i));s.push(i);if(s.length>5)s.shift();return i}
 plan(d){const r=this.run,g=r.reg,R0=[['husk',10],['gun',12],['monk',18],['orb',9],['bug',7],['fisher',15]],R1=[['fisher',15],['husk',10],['gun',12],['shield',20],['bug',7],['orb',9],['turret',14],['brute',36],['monk',18]],R2=[['choir',18],['mirror',24],['fisher',15],['blade',20],['gun',12],['monk',18],['shield',20],['orb',9],['brute',36],['turret',14],['bug',7]];
  const P=[R0,R1,R2][g].filter(q=>!(g==0&&(r.rm<1&&q[0]=='monk'||r.rm<2&&q[0]=='fisher')));let bud=[26,40,56][g]+r.rm*[6,6,7][g];bud*=(.85+.15*this.diff)*(1+.25*this.vow('v_num'))*(d.trial?.9:1);const kinds=[];while(kinds.length<3){const k=this.pick(P);if(!kinds.includes(k))kinds.push(k)}if(kinds.every(k=>k[0]=='choir'||k[0]=='turret'))kinds[0]=P[P.length-1];if(g==0&&r.n==1)kinds.splice(0,3,P[0],P[1],P[0]);
  const wv=2+(r.rm>2||g>0?1:0);this.waves=[];for(let w=0;w<wv;w++){let b=bud*(w==0?.85:1)/1.35,L=[];while(b>5&&L.length<9+2*this.vow('v_num')){const o=kinds.filter(k=>k[1]<=b+3&&!(k[0]=='turret'&&L.filter(q=>q=='turret').length>1)&&!(k[0]=='brute'&&L.includes('brute'))&&!(k[0]=='choir'&&(L.includes('choir')||!L.length)));if(!o.length)break;const k=this.pick(o);L.push(k[0]);b-=k[1]}this.waves.push(L)}
  if(d.elite){const e=g==0?this.pick(['husk','gun','monk']):g==1?this.pick(['shield','brute','gun']):this.pick(['blade','brute','monk','mirror']);this.waves=[this.waves[0],[...this.waves[1].slice(0,3),'*'+e]]}
  this.nextWave()}
 nextWave(){const L=this.waves[this.wave++];for(const q of L){const el=q[0]=='*',k=el?q.slice(1):q,s=this.spot(this.wave==1?7:4.5);this.late.push({t:(this.wave==1?.9:.35)+this.rnd()*.5,f:()=>this.spawn(k,s.x,s.z,{elite:el})});this.emit('warn',{x:s.x,z:s.z,big:el})}this.pendN=(this.pendN||0)+L.length}
 spot(min){for(let i=0;i<200;i++){const x=this.R(2,this.W-2),z=this.R(2,this.D-2);if(this.free(x,z,.8)&&this.cell(x,z)=='.'&&H(x-this.p.x,z-this.p.z)>min&&this.reach(x,z))return{x,z}}return{x:this.W/2,z:this.D/2}}
 reach(x,z){if(!this.flow)this.mkFlow();return this.flow[(z|0)*this.W+(x|0)]<900}
 cell(x,z){const r=this.g[Math.floor(z)];return r?r[Math.floor(x)]||'#':'#'}
 solid(c,fly){return c=='#'||(!fly&&c=='L')}
 free(x,z,r,fly){for(let a=0;a<8;a++)if(this.solid(this.cell(x+Math.sin(a*.785)*r,z+Math.cos(a*.785)*r),fly))return false;for(const q of this.prop)if(q.hp>0&&H(q.x-x,q.z-z)<q.r+r)return false;return true}
 los(x0,z0,x1,z1){const d=H(x1-x0,z1-z0),n=Math.ceil(d/.3);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;if(this.cell(x,z)=='#')return false;for(const q of this.prop)if(q.hp>0&&(q.k=='P'||q.k=='T')&&H(q.x-x,q.z-z)<q.r*.8)return false}return true}
 mkFlow(){const W=this.W,D=this.D,f=this.flow=new Float32Array(W*D).fill(999),blk=new Uint8Array(W*D);for(let z=0;z<D;z++)for(let x=0;x<W;x++)if(this.solid(this.g[z][x]))blk[z*W+x]=1;for(const q of this.prop)if(q.hp>0&&q.k!='U')blk[(q.z|0)*W+(q.x|0)]=1;const s=(this.p.z|0)*W+(this.p.x|0),Q=[s];f[s]=0;for(let i=0;i<Q.length;i++){const c=Q[i],v=f[c]+1;for(const d of[1,-1,W,-W]){const n=c+d;if(n>=0&&n<W*D&&!blk[n]&&f[n]>v){f[n]=v;Q.push(n)}}}}
 // 朝玩家走：看得见就直走，看不见就顺着流场走
 way(e){const p=this.p,dx=p.x-e.x,dz=p.z-e.z,d=H(dx,dz)||1;if(e.fly||this.los(e.x,e.z,p.x,p.z)&&!this.pit(e.x,e.z,p.x,p.z))return[dx/d,dz/d];const W=this.W,c=(e.z|0)*W+(e.x|0);let b=this.flow[c],bx=dx/d,bz=dz/d;for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const v=this.flow[c+z*W+x]+(x&&z?.4:0);if(x&&z&&(this.flow[c+x]>900||this.flow[c+z*W]>900))continue;if(v<b){b=v;let tx=(e.x|0)+x+.5-e.x,tz=(e.z|0)+z+.5-e.z;if(!z)tz*=3;if(!x)tx*=3;const l=H(tx,tz)||1;bx=tx/l;bz=tz/l}}return[bx,bz]}
 pit(x0,z0,x1,z1){const n=Math.ceil(H(x1-x0,z1-z0)/.5);for(let i=1;i<n;i++)if(this.cell(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)=='L')return true;return false}
 move(o,dx,dz,fly){let hit=0;const r=o.r*.8,t=(x,z)=>{for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])if(this.solid(this.cell(x+a,z+b),fly))return true;return false};
  if(t(o.x,o.z)&&!this.solid(this.cell(o.x,o.z),fly)){o.x+=(Math.floor(o.x)+.5-o.x)*.15;o.z+=(Math.floor(o.z)+.5-o.z)*.15}
  const n=Math.max(1,Math.ceil(H(dx,dz)/.25));for(let i=0;i<n;i++){if(!t(o.x+dx/n,o.z))o.x+=dx/n;else hit=1;if(!t(o.x,o.z+dz/n))o.z+=dz/n;else hit=1}
  for(const q of this.prop)if(q.hp>0&&!(o.dashing&&q.k=='U')){const x=o.x-q.x,z=o.z-q.z,d=H(x,z)||.01,m=q.r+o.r*.85;if(d<m){const nx=q.x+x/d*m,nz=q.z+z/d*m;if(!t(nx,nz)){o.x=nx;o.z=nz}else{o.x-=dx;o.z-=dz}if(q.k=='P'||q.k=='T')hit=2}}
  return hit}
 // ---------- 敌人 ----------
 spawn(k,x,z,o={}){const s=STAT[k],g=this.run.reg,e={k,x,z,a:0,r:s.r,h:s.h||1.7,hp:1,mhp:1,sp:s.sp,fly:s.fly,poise:s.poise||0,kx:0,kz:0,mvx:0,mvz:0,burn:0,bv:0,bt:0,chill:0,ct:0,frz:0,stun:0,wet:0,sta:0,fl:0,an:'idle',at:0,ad:1,id:this.id++,born:.5,dm:[1,1.2,1.42][g]*(.7+.3*this.diff)*(1+.2*this.vow('v_dmg')),t:0,sz:1,...o};
  e.mhp=e.hp=Math.round(s.hp*(o.boss?1:[1,1.75,2.75][g])*(1+this.run.rm*(o.boss?0:.05))*(.8+.2*this.diff)*(1+.15*this.vow('v_hp'))*(o.elite?2.6:1));if(o.elite){e.sz=1.22;e.r*=1.15;e.aff=this.shuf(['fast','nova','burst']).slice(0,1+this.vow('v_elite')).join('+');if(e.aff.includes('fast'))e.sp*=1.35;e.poise=1}
  if(o.boss){this.boss=e;e.poise=2;e.ph=1;e.born=1.4}e.g=SCRIPT[k](e,this);this.foes.push(e);if(!o.boss&&!o.sum)this.pendN=Math.max(0,this.pendN-1);this.emit('spawn',{x,z,e});return e}
 play(o,n,d=1,s=0,to=1){o.an=n;o.at=0;o.ad=d;o.a0=s;o.a1=to;o.aid=(o.aid||0)+1}
 near(x,z,skip){let b=null,m=1e9;for(const e of this.foes){if(e.dead||skip?.has?.(e)||e.born>0)continue;const d=H(e.x-x,e.z-z);if(d<m){m=d;b=e}}return[b,m]}
 // 伤害总入口。src: atk shot dash ult bolt burn mist wall boom ref duo
 hit(e,d,src,o={}){if(e.dead||e.born>0)return 0;if(e.hide&&src!='burn')return 0;const p=this.p,R=this.run;let k=1,crit=o.crit?1:0;const hand=src=='atk'||src=='dash'||src=='shot';k+=.25*this.gn('q_dmg');
  if(hand)k+=(this.meta.dmg||0)*.05;
  if(src=='atk'||src=='dash'){k+=(this.b('fr_atk')+this.b('ti_atk')+this.b('mi_atk'))/100;if(e.sta){d+=e.sta;e.sta=0}}
  if(src=='shot')k+=(this.b('fr_shot')+this.b('mi_shot'))/100;
  if(p.hp>p.mhp*.7)k+=this.b('bu_3')/100;if(e.wet>0)k+=this.b('ti_2')/100;if(e.frz>0)k+=this.b('fr_1')/100;
  const back=o.kx!=null&&hand&&(o.kx*Math.sin(e.a)+o.kz*Math.cos(e.a))>.35;if(back){k+=this.b('sh_2')/100;if(src!='shot')k+=WPN[R.wpn].back||0}
  if(hand&&p.after>0&&this.has('sh_dash')){k+=this.b('sh_dash')/100;p.afterUse=1}
  if(!crit&&hand){const c=(src=='shot'?this.b('sh_shot'):this.b('sh_atk'))/100+(this.has('l_sh')?.15:0)+.12*this.gn('q_crit')+(o.g=='pistol'&&this.res('pistol')?.2:0);if(o.g=='twin'&&back&&this.res('twin'))crit=1;if(this.rnd()<c||(this.has('d_frsh')&&e.frz>0))crit=1}
  if(crit){k*=2.5+this.b('sh_1')/100;if(this.has('l_sh')&&hand)this.gain(1);if(this.has('d_bush'))this.burn(e,3,Math.max(this.b('bu_atk'),this.b('bu_shot'),5))}
  // 炉卫正面举着盾
  if(e.block&&hand&&!o.brk){const f=o.kx*Math.sin(e.a)+o.kz*Math.cos(e.a);if(f<-.25){k*=.12;this.emit('block',{x:e.x-o.kx*.7,z:e.z-o.kz*.7});if(src!='shot')e.guard=(e.guard||0)+1}}
  if(e.ward){if(e.ward.dead)e.ward=null;else{k*=.2;this.emit('warded',{e})}}
  const v=Math.max(1,Math.round(d*k));e.hp-=v;e.fl=.12;if(e.boss)e.took=(e.took||0)+v;
  this.emit('hit',{x:e.x,z:e.z,h:e.h*e.sz,v,crit,src,e,kx:o.kx||0,kz:o.kz||0});
  if(src!='burn'&&src!='ult'&&!o.noult)p.ult=Math.min(100,p.ult+v*(.075/(1+R.reg*.45))*this.ultK*(src=='ref'?1.4:1));
  // 击退
  if(o.kb&&!e.fix){let q=o.kb*(e.boss?.08:e.poise==1?.4:1)*(src=='atk'||src=='dash'?(this.has('ti_atk')?1.7:1):1);e.kx=o.kx*q;e.kz=o.kz*q;if(q>4){e.pushed=.45;if(this.has('ti_2')&&(this.has('ti_atk')||src=='wave'||src=='tide'))e.wet=4;if(this.has('d_thti')&&!e.zapT){e.zapT=.5;this.bolt(e,22)}if(this.has('d_buti')&&e.burn>0&&!e.stmT){e.stmT=1;this.boom(e.x,e.z,2.2,40,'steam')}}
   if(!e.poise&&q>2.5&&!e.super){e.stun=Math.max(e.stun,.22);this.interrupt(e)}else if(e.poise==1&&crit&&q>6)e.stun=.15}
  if(e.hp<=0)this.kill(e,src,back);return v}
 interrupt(e){if(e.boss||e.super)return;e.g=SCRIPT[e.k](e,this,1);e.block=e.k=='shield'&&!(e.guard>5);e.tok=0;this.tele=this.tele.filter(t=>t.o!=e);this.play(e,'hit',.3,0,.9)}
 burn(e,n,v){const m=6+(this.has('d_frbu')&&e.chill>0?4:0);e.burn=Math.min(m,e.burn+n);e.bv=Math.max(e.bv,v);e.bl=4}
 chill(e,n){if(e.frz>0||e.dead)return;e.chill=Math.min(8,e.chill+n);e.ct=5;if(e.chill>=8)this.freeze(e,1.3)}
 freeze(e,t){if(e.boss&&!this.has('l_fr')){e.chill=4;return}if(e.boss)t*=.5;if(this.has('l_fr'))t*=2;if(e.frzCd>0)return;e.frz=t;e.chill=0;e.frzCd=t+(e.boss?9:3);this.emit('freeze',{e});if(!e.boss)this.interrupt(e)}
 bolt(e,d,jump=0,seen){if(!e||e.dead)return;this.bN=(this.bN||0)+1;let k=1+this.b('th_1')/100;if(this.has('l_th')&&this.bN%10==0)k*=5;if(this.has('d_thfr')&&e.chill+e.frz>0){k*=1.6;this.chill(e,1)}if(this.has('th_3'))e.sta=this.b('th_3');this.hit(e,d*k,'bolt',{});this.emit('bolt',{x:e.x,z:e.z,big:k>3})}
 chain(from,d,n){const s=new Set([from]);let c=from;n+=this.has('th_1')?1:0;for(let i=0;i<n;i++){let b=null,m=5.5;for(const e of this.foes)if(!e.dead&&!s.has(e)&&!(e.born>0)){const q=H(e.x-c.x,e.z-c.z);if(q<m){m=q;b=e}}if(!b)break;this.emit('arc',{x0:c.x,z0:c.z,x1:b.x,z1:b.z});s.add(b);this.bolt(b,d);c=b}}
 boom(x,z,r,d,kind='fire',own=1,kb=6){this.hitCrack(x,z,r+.4,d);this.emit('boom',{x,z,r,kind});for(const e of this.foes)if(H(e.x-x,e.z-z)<r+e.r){const q=H(e.x-x,e.z-z)||1;this.hit(e,d,'boom',{kx:(e.x-x)/q,kz:(e.z-z)/q,kb})}for(const q of this.prop)if(q.hp>0&&H(q.x-x,q.z-z)<r+q.r)this.hitProp(q,d);if(!own&&H(this.p.x-x,this.p.z-z)<r+.3)this.hurt(own===0?18:own,x,z)}
 kill(e,src,back){if(e.dead)return;e.dead=1;const R=this.run;R.kills++;this.tele=this.tele.filter(t=>t.o!=e);this.emit('die',{e,x:e.x,z:e.z});
  if(this.has('bu_1')&&e.burn>0&&!e.boss)this.late.push({t:.08,f:()=>this.boom(e.x,e.z,2.4,this.b('bu_1'))});if(this.has('fr_2')&&(e.chill>3||e.frz>0))this.late.push({t:.05,f:()=>this.boom(e.x,e.z,2.3,this.b('fr_2'),'ice')});
  if(back&&R.wm.w_step)this.p.dashN=Math.min(this.maxDash,this.p.dashN+1);
  if(e.aff?.includes('burst'))for(let i=0;i<14;i++)this.shoot(e.x,e.z,i/14*TAU,5.5,8*e.dm);
  if(e.k=='bug'&&!e.popped){e.popped=1;this.late.push({t:.3,f:()=>{this.boom(e.x,e.z,2.3,45,'fire',14*e.dm)}});this.tele.push({k:'circle',x:e.x,z:e.z,r:2.3,t:0,T:.3})}
  if(e.sum)return;const c=e.boss?14:e.elite?6:this.rnd()<.55?1+(STAT[e.k].hp>80?1:0):0;for(let i=0;i<c;i++)this.drop('coin',e.x,e.z,e.boss?4:e.elite?2:1);if(this.rnd()<.045&&!e.boss)this.drop('heart',e.x,e.z);for(let i=0;i<(e.boss?0:2);i++)this.drop('ember',e.x,e.z);
  if(e.boss){for(const o of this.foes)if(o!=e&&!o.dead)this.kill(o);for(const b of this.bul)if(!b.own)this.puff(b);this.bul=this.bul.filter(b=>b.own);this.zone=[];this.ring=[];this.tele=[];this.slow=1.6;this.p.inv=3;R.ash+=[18,30,50][R.reg]}else R.ash+=e.elite?4:.35}
 drop(k,x,z,v=1){const a=this.R(0,TAU),s=this.R(2,5);this.item.push({k,x,z,vx:Math.sin(a)*s,vz:Math.cos(a)*s,v,t:0,id:this.id++})}
 gain(n){const p=this.p;p.ammo=Math.min(this.mag,p.ammo+n)}
 puff(b){this.emit('puff',{x:b.x,z:b.z,own:b.own})}
 shoot(x,z,a,sp,d,o={}){const k=(1-(this.b('fr_3')||0)/100)*(1+.12*this.vow('v_spd'))*(this.cur('c_bul')?1.3:1);if(o.aim)o={...o,aim:o.aim*k};const b={x,z,vx:Math.sin(a)*sp*k,vz:Math.cos(a)*sp*k,r:.2,d,life:7,t:0,id:this.id++,...o};this.bul.push(b);return b}
 clearBul(x,z,r){for(const b of this.bul)if(!b.own&&H(b.x-x,b.z-z)<r){b.life=0;this.puff(b)}}
 hurt(d,x,z,o={}){const p=this.p;if(p.inv>0||p.hp<=0||this.phase=='dead')return false;if(p.mir>0){p.inv=.3;return false}if(this.has('mi_2')&&p.guard<=0){p.guard=this.b('mi_2');p.inv=.6;this.emit('guard',{x:p.x,z:p.z});return false}
  d=Math.round(d*(this.cur('c_hurt')?1.4:1)*(this.door.type=='boss'?1+.2*this.vow('v_dmg'):1));p.hp-=d;if(this.trial){this.trial=0;this.emit('trialX',{x:p.x,z:p.z})}this.run.dmgIn+=d;p.inv=.85;p.hurtT=0;const q=H(p.x-x,p.z-z)||1;p.kx=(p.x-x)/q*6;p.kz=(p.z-z)/q*6;this.stop=.09;this.emit('hurt',{x:p.x,z:p.z,v:d});if(p.st!='dash'&&p.st!='ult'){p.st='hurt';p.t=0;this.play(p,'hit',.3)}
  if(this.has('mi_3')){this.clearBul(p.x,p.z,4);for(let i=0;i<10;i++)this.bul.push({x:p.x,z:p.z,vx:Math.sin(i*.628)*15,vz:Math.cos(i*.628)*15,r:.2,d:this.b('mi_3'),own:1,life:.6,t:0,src:'ref',kind:'shard',id:this.id++,hits:new Set})}
  if(p.hp<=0){if(this.has('l_bu')&&!this.run.phx){this.run.phx=1;this.rise(.5);this.boom(p.x,p.z,5,160)}else if(this.run.defy>0){this.run.defy--;this.rise(.4)}else{p.hp=0;p.st='dead';p.t=0;this.phase='dead';this.play(p,'die',2);this.slow=1.2;this.emit('dead',{})}}return true}
 rise(k){const p=this.p;p.hp=Math.round(p.mhp*k);p.inv=2.5;this.clearBul(p.x,p.z,30);for(const e of this.foes)if(!e.boss)e.stun=Math.max(e.stun,1);this.slow=.8;this.emit('rise',{x:p.x,z:p.z})}
 hitProp(q,d){if(q.hp<=0||q.k=='P')return;q.hp-=d;this.emit('prop',{q});if(q.hp<=0){this.flowT=0;this.emit('break',{q});if(q.k=='U'){const n=this.rnd()<.4?1+this.rnd()*2|0:0;for(let i=0;i<n;i++)this.drop('coin',q.x,q.z);if(this.rnd()<.35)this.drop('ember',q.x,q.z)}if(q.k=='B')this.late.push({t:.12,f:()=>{this.boom(q.x,q.z,2.7,55+this.run.reg*30,'fire',15);this.zone.push({k:'fire',x:q.x,z:q.z,r:1.6,t:0,T:3.5,n:0,own:0,d:8})}})}}
 // ---------- 每一步 ----------
 step(dt,I){this.ev.length>400&&(this.ev.length=0);if(this.stop>0){this.stop-=dt;for(const k of['atk','dash','ult'])if(I[k+'P'])this.buf[k]=.2;return}if(this.slow>0){this.slow-=dt;dt*=.3}this.t+=dt;const p=this.p;if(this.phase!='dead')this.run.time+=dt;
  for(const k of['atk','dash','ult']){if(I[k+'P'])this.buf[k]=.2;else this.buf[k]=Math.max(0,this.buf[k]-dt)}
  if((this.flowT-=dt)<=0){this.mkFlow();this.flowT=.25}if(this.lock>0)this.lock-=dt;
  this.player(dt,I);for(let i=this.late.length;i--;){const l=this.late[i];if((l.t-=dt)<=0){this.late.splice(i,1);l.f()}}
  for(const e of this.foes)this.foe(e,dt);
  // 互相推开
  const F=this.foes;for(let i=0;i<F.length;i++){const a=F[i];if(a.dead||a.fix)continue;for(let j=i+1;j<F.length;j++){const b=F[j];if(b.dead)continue;const x=b.x-a.x,z=b.z-a.z,d=H(x,z)||.01,m=(a.r+b.r)*1.05;if(d<m){const q=(m-d)*.5,A=a.boss?0:1,B=b.boss||b.fix?0:1;if(A)this.move(a,-x/d*q,-z/d*q,a.fly);if(B)this.move(b,x/d*q,z/d*q,b.fly)}}if(!p.dashing&&!a.hide&&!(a.born>0)&&p.hp>0){const x=p.x-a.x,z=p.z-a.z,d=H(x,z)||.01,m=a.r+p.r;if(d<m)this.move(p,x/d*(m-d)*.6,z/d*(m-d)*.6)}}
  this.slide(dt);this.bullets(dt);this.zones(dt);this.items(dt);for(const t of this.tele){t.t+=dt;if(t.o&&t.fol){t.x=t.o.x;t.z=t.o.z}}this.tele=this.tele.filter(t=>t.t<t.T);
  this.foes=this.foes.filter(e=>!e.dead||(e.dead+=dt)<1.02);
  if(this.phase=='fight'&&this.lock<=0&&!this.foes.some(e=>!e.dead)&&!this.late.length&&!(this.pendN>0)){if(this.door.type!='boss'&&this.wave<this.waves.length)this.nextWave();else this.clear()}}
 clear(){this.phase='clear';this.emit('clear',{});const p=this.p,d=this.door,R=this.run;p.ammo=Math.max(p.ammo,Math.min(this.mag,14));for(const b of this.bul)if(!b.own){this.puff(b);b.life=0}if(this.has('ti_3'))this.heal(3);
  for(const c of R.curse)c.left--;for(const c of R.curse.filter(c=>c.left<=0)){R.gain[c.g]=(R.gain[c.g]||0)+1;this.emit('lift',{c})}{const L=R.curse.filter(c=>c.left<=0);R.curse=R.curse.filter(c=>c.left>0);for(const c of L){if(c.g=='q_hp'){p.mhp+=40;this.heal(40)}if(c.g=='q_mag')this.gain(15)}}
  if(d.type=='boss'){this.heal(Math.round(p.mhp*.3));if(R.reg==2){this.phase='won';R.ash+=60;this.emit('won',{});return}this.item.push({k:'rw',rw:'god',god:this.pickGod(),rare:2,x:this.W/2,z:this.D/2,vx:0,vz:0,t:0,id:this.id++});return}
  let x=this.W/2,z=this.D/2,b=1e9;for(let i=2;i<this.D-2;i++)for(let j=2;j<this.W-2;j++)if(this.cell(j+.5,i+.5)=='.'&&this.free(j+.5,i+.5,1.35)&&this.reach(j+.5,i+.5)){const q=H(j+.5-this.W/2,i+.5-this.D/2)+H(j+.5-p.x,i+.5-p.z)*.3;if(q<b){b=q;x=j+.5;z=i+.5}}
  this.item.push({k:'rw',rw:d.rw,god:d.god,rare:d.elite?1:0,n:this.trial?2:1,x,z,vx:0,vz:0,t:0,id:this.id++})}
 heal(n){if(this.cur('c_noheal'))return;n=Math.max(1,Math.round(n*(1-.3*this.vow('v_heal'))));const p=this.p,o=p.hp;p.hp=Math.min(p.mhp,p.hp+n);if(p.hp>o)this.emit('heal',{x:p.x,z:p.z,v:p.hp-o})}
 pickGod(){const h=[...new Set(Object.keys(this.run.boons).filter(k=>BM[k].slot<3||isNaN(BM[k].slot)).map(k=>BM[k].g))];const all=Object.keys(GOD);return h.length>=4||(h.length>=2&&this.rnd()<.6)?this.pick(h):this.pick(all)}
 openDoors(){const R=this.run;if(this.door.type=='boss'){this.exits[0].d={type:'combat',rw:'god',god:this.pickGod(),next:1};this.emit('doors',{});return}
  const nx=R.rm+1,n=this.exits.length,used=new Set;for(const x of this.exits){if(nx==6){x.d={type:'boss',rw:'boss'};continue}if(nx==5){x.d={type:'shop',rw:'shop'};continue}
   let rw,god,k=0;do{const u=this.rnd();rw=u<.48?'god':u<.59?'pom':u<.68?(R.ham<2&&R.rm>=1?'ham':'god'):u<.77?'gun':u<.83?'gmod':u<.89?'hp':u<.93?'gold':this.runs>0&&R.curse.length<2?'pact':'god';if(rw=='pom'&&Object.keys(R.boons).length<2)rw='god';if(!used.has('rest')&&rw!='god'&&this.rnd()<(this.p.hp<this.p.mhp*.5?.75:this.p.hp<this.p.mhp*.8?.3:.05)){rw='rest';used.add('rest')}god=rw=='god'?this.pickGod():null}while(used.has(rw+god)&&k++<20);used.add(rw+god);x.d={type:'combat',rw,god};if((nx==3||nx==4)&&!used.has('el')&&this.rnd()<.55+.3*this.vow('v_elite')){x.d.elite=1;used.add('el')}else if(this.runs>0&&nx>1&&!used.has('tr')&&rw!='gold'&&rw!='rest'&&this.rnd()<.3){x.d.trial=1;used.add('tr')}}
  if(nx==5||nx==6)this.exits=[this.exits[this.exits.length>>1]];this.emit('doors',{})}
 go(x){const R=this.run,d=x.d;if(d.next){R.reg++;R.rm=0;R.seen=[]}else R.rm++;this.enter(d)}
 // ---------- 奖励 ----------
 offer(it){const R=this.run;this.phase='offer';let L=[];
  if(it.rw=='which')L=this.shuf(Object.keys(GOD)).slice(0,3).map(g=>({t:'which',id:g}));
  else if(it.rw=='pact'){const G=this.shuf(GAIN),C=this.shuf(CURSE.filter(c=>!this.cur(c.id)));L=[0,1,2].map(i=>({t:'pact',id:G[i].id,c:C[i].id,left:3+(this.rnd()*2|0)}))}
  else if(it.rw=='god')L=this.offerGod(it.god,it.rare||0);
  else if(it.rw=='pom'){const ids=Object.keys(R.boons).filter(k=>{const b=BM[k];return !(b.slot>=3)&&!b.nolv});L=this.shuf(ids).slice(0,3).map(id=>({t:'up',id,r:R.boons[id].r,l:R.boons[id].l}))}
  else if(it.rw=='ham')L=this.shuf(WMOD[R.wpn].filter(m=>!R.wm[m.id])).slice(0,3).map(m=>({t:'wm',id:m.id,m}));
  else if(it.rw=='gmod')L=this.shuf(GMOD).slice(0,3).map(m=>({t:'gm',id:m.id,m}));
  else if(it.rw=='gun')L=this.shuf(Object.keys(GUN).filter(g=>g!=R.gun)).slice(0,3).map(g=>({t:'gun',id:g}));
  else{if(it.rw=='hp'){this.p.mhp+=20;this.heal(30)}if(it.rw=='rest')this.heal(Math.round(this.p.mhp*.4));if(it.rw=='gold')for(let i=0;i<14;i++)this.drop('coin',it.x,it.z,3);this.emit('got',{rw:it.rw});if(it.n>1){it.n=1;this.offer(it);return}this.done();return}
  if(!L.length){this.heal(20);this.done();return}if(this.vow('v_few')&&it.rw!='which')L=L.slice(0,2);this.off={it,L};this.emit('offer',{})}
 done(){this.phase='clear';if(this.door.type!='shop'&&!this.exits.some(x=>x.d)&&!this.item.some(i=>i.k=='rw'&&!i.free))this.openDoors()}
 // 不要这份东西
 skip(){const it=this.off?.it;if(!it)return;this.off=null;if(it.rw=='pact')this.heal(20);if(it.n>1){it.n--;this.offer(it);return}this.done()}
 shuf(a){a=[...a];for(let i=a.length;i-->1;){const j=this.rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
 offerGod(g,rare){const R=this.run,L=[],own=R.boons,lk=(this.meta.luck||0)*.05+rare*.22;const roll=()=>{const u=this.rnd();return u<.05+lk*.45?2:u<.2+lk?1:0};
  const slotOf=s=>Object.keys(own).find(k=>BM[k].slot===s);const gods=new Set(Object.keys(own).filter(k=>typeof BM[k].slot=='string').map(k=>BM[k].g));const cnt=q=>Object.keys(own).filter(k=>BM[k].g==q&&BM[k].slot<3||BM[k].g==q&&typeof BM[k].slot=='string').length;
  const sp=BOON.filter(b=>!own[b.id]&&((b.slot==3&&(b.g==g||b.g2==g)&&gods.has(b.g)&&gods.has(b.g2))||(b.slot==4&&b.g==g&&cnt(g)>=3)));if(sp.length&&this.rnd()<.35+rare*.15+(this.meta.luck||0)*.03)L.push({t:'new',id:this.pick(sp).id,r:0,l:1});
  const base=this.shuf(BOON.filter(b=>b.g==g&&!own[b.id]&&(typeof b.slot=='string'||b.slot===0)&&(!b.need||b.need.some(n=>own[n]))));
  // 先给还空着的位置
  base.sort((a,b)=>{const q=x=>typeof x.slot=='string'?(slotOf(x.slot)?2:0):1;return q(a)-q(b)+(this.rnd()-.5)*1.6});
  for(const b of base){if(L.length>=3)break;const s=typeof b.slot=='string'?slotOf(b.slot):null;let r=roll();if(s)r=Math.max(r,Math.min(2,own[s].r+1));L.push({t:'new',id:b.id,r:b.min?0:r,l:1,rep:s||null})}
  for(const id of this.shuf(Object.keys(own).filter(k=>BM[k].g==g&&!(BM[k].slot>=3)&&!BM[k].nolv))){if(L.length>=3)break;L.push({t:'up',id,r:own[id].r,l:own[id].l})}return L}
 reroll(){const R=this.run;if(R.reroll<=0||!this.off)return;R.reroll--;const it=this.off.it;this.offer(it)}
 take(i){const o=this.off.L[i],R=this.run,p=this.p;if(!o)return;const it=this.off.it,m0=this.mag,d0=this.maxDash;if(o.t=='which'){it.rw='god';it.god=o.id;this.offer(it);return}if(o.t=='pact')R.curse.push({c:o.c,g:o.id,left:o.left});else if(o.t=='new'){if(o.rep)delete R.boons[o.rep];R.boons[o.id]={r:o.r,l:o.l}}else if(o.t=='up')R.boons[o.id].l++;else if(o.t=='wm'){R.wm[o.id]=1;R.ham++}else if(o.t=='gm')R.gm[o.id]=(R.gm[o.id]||0)+1;else if(o.t=='gun'){R.gun=o.id;p.ammo=this.mag}
  R.hist.push(o.id);if(this.mag>m0)p.ammo=this.mag;if(this.maxDash>d0)p.dashN=this.maxDash;p.ammo=Math.min(p.ammo,this.mag);this.off=null;this.emit('take',{o});if(it.n>1){it.n--;this.offer(it);return}this.done()}
 stock(){const k=['heal'];const o=this.shuf(['god','god2','pom','ham','gun','gmod','hp']).filter(q=>!(q=='ham'&&this.run.ham>=2)&&!(q=='pom'&&Object.keys(this.run.boons).length<1)).slice(0,3);const C={heal:35,god:60,god2:60,pom:55,ham:95,gun:45,gmod:55,hp:60};[...k,...o].forEach((q,i)=>this.item.push({k:'shop',rw:q=='god2'?'god':q,god:q.startsWith('god')?this.pickGod():null,cost:Math.round(C[q]*(1+this.run.reg*.2)),x:this.W/2-4.5+i*3,z:8,vx:0,vz:0,t:0,id:this.id++}))}
 // ---------- 玩家 ----------
 player(dt,I){const p=this.p,R=this.run,W=WPN[R.wpn];p.t+=dt;p.at+=dt;p.inv=Math.max(0,p.inv-dt);p.mir=Math.max(0,p.mir-dt);p.after=Math.max(0,p.after-dt);p.cd=Math.max(0,p.cd-dt);p.aimT=Math.max(0,p.aimT-dt);p.guard-=dt;p.hurtT+=dt;p.comboT-=dt;p.dashing=p.st=='dash';p.moving=0;
  p.kx*=Math.exp(-dt*9);p.kz*=Math.exp(-dt*9);if(p.st=='dead')return;if(this.phase=='offer')return;
  if(p.dashN<this.maxDash){p.dashT+=dt;if(p.dashT>.62*(this.cur('c_dash')?1.5:1)){p.dashN++;p.dashT=0}}
  let mx=I.mx||0,mz=I.mz||0;const ml=H(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  let aa=p.a;if(I.auto){const[e,d]=this.near(p.x,p.z);aa=I.ax||I.az?dirA(I.ax,I.az):e&&d<13?dirA(e.x-p.x,e.z-p.z):ml>.1?dirA(mx,mz):p.a}else if(I.ax||I.az)aa=dirA(I.ax,I.az);p.aim=aa;
  // 挥击朝哪边：按着方向键就朝那边；站着不动时，鼠标朝鼠标，按键和手柄朝近处的敌人，没有敌人就朝脸的方向
  let ma=aa;if(I.face&&ml>.1)ma=dirA(mx,mz);else if(I.auto&&!(I.ax||I.az)){const[e,d]=this.near(p.x,p.z);ma=e&&d<4.5?dirA(e.x-p.x,e.z-p.z):p.a}
  // 近身时稍微帮玩家对准
  const snap=(r)=>{let b=null,m=.75;for(const e of this.foes){if(e.dead||e.born>0||e.hide)continue;const d=H(e.x-p.x,e.z-p.z);if(d>r+e.r)continue;const q=Math.abs(ang(dirA(e.x-p.x,e.z-p.z)-ma));if(q<m){m=q;b=e}}return b?dirA(b.x-p.x,b.z-p.z):ma};
  const canD=p.dashN>0&&p.st!='dash'&&p.st!='ult';
  if(this.buf.dash>0&&canD){this.buf.dash=0;const d=ml>.1?dirA(mx,mz):p.a;p.a=p.da=d;p.st='dash';p.t=0;p.dashN--;p.inv=Math.max(p.inv,.24);p.dhit=new Set;p.combo=0;p.charge=0;this.play(p,'dodge',.24,.05,.9);this.emit('dash',{x:p.x,z:p.z,a:d});p.last=this.cell(p.x,p.z)!='L'?[p.x,p.z]:p.last;
   if(this.has('th_dash')){this.boltAt(p.x,p.z,2,this.b('th_dash'))}if(this.has('fr_dash'))this.zone.push({k:'mist',x:p.x+Math.sin(d)*1.8,z:p.z+Math.cos(d)*1.8,r:2,t:0,T:2,n:0,own:1,d:this.b('fr_dash')})}
  if(p.st=='dash'){const T=.19,k=p.t<T?23.5:0,rs=1+.7*Math.min(1,this.gn('q_steal'));const h=this.move(p,Math.sin(p.da)*k*dt,Math.cos(p.da)*k*dt,true);
   if(this.has('bu_dash')&&(p.fz=(p.fz||0)+k*dt)>.8){p.fz=0;this.zone.push({k:'fire',x:p.x,z:p.z,r:.95,t:0,T:2,n:0,own:1,d:this.b('bu_dash')})}
   // 窃火：穿过敌人的子弹，把它变成自己的火种
   for(const b of this.bul)if(!b.own&&!b.solid&&H(b.x-p.x,b.z-p.z)<rs+b.r){b.life=0;const n=2+(R.gm.g_steal||0)+this.gn('q_steal');this.gain(n);p.hot=Math.min(40,p.hot+n);p.stl++;R.steals++;p.ult=Math.min(100,p.ult+.9*this.ultK);this.emit('steal',{x:b.x,z:b.z});if(this.has('th_2')&&p.stl%6==0){const[e]=this.near(p.x,p.z);if(e)this.bolt(e,this.b('th_2'))}if(this.has('d_mibu')&&p.orb.length<8)p.orb.push({t:0,h:0})}
   for(const e of this.foes)if(!e.dead&&!p.dhit.has(e)&&H(e.x-p.x,e.z-p.z)<e.r+.7){p.dhit.add(e);if(this.has('ti_dash'))this.hit(e,this.b('ti_dash'),'wave',{kx:Math.sin(p.da),kz:Math.cos(p.da),kb:9});if(this.has('d_tish'))this.hit(e,24,'dash',{kx:Math.sin(p.da),kz:Math.cos(p.da),kb:3,crit:1})}
   for(const q of this.prop)if(q.k=='U'&&q.hp>0&&H(q.x-p.x,q.z-p.z)<q.r+.5)this.hitProp(q,9);
   for(const q of this.prop)if(q.k=='T'&&q.hp>0&&!q.v&&H(q.x-p.x,q.z-p.z)<q.r+.62&&Math.sin(p.da)*(q.x-p.x)+Math.cos(p.da)*(q.z-p.z)>0){q.v=14.5;q.d=dirA(q.x-p.x,q.z-p.z);q.d=p.da+ang(q.d-p.da)*.35;q.hs=new Set;this.emit('kick',{x:q.x,z:q.z})}
   for(const b of this.bul)if(b.mine&&b.t>.3&&H(b.x-p.x,b.z-p.z)<1.1)b.life=0;
   if(p.t>=T){if(this.cell(p.x,p.z)=='L'){if(p.t<T+.12)this.move(p,Math.sin(p.da)*18*dt,Math.cos(p.da)*18*dt,true);else this.unpit()}if(this.cell(p.x,p.z)!='L'){p.st='idle';p.t=0;p.after=.55;p.dstrike=.28;if(this.has('mi_dash'))p.mirB=.5;this.play(p,'idle')}}
   if(this.buf.atk>0&&p.t>.1&&this.cell(p.x,p.z)!='L'){p.st='idle';p.dstrike=.28;p.after=.55;if(this.has('mi_dash'))p.mirB=.5}else return}
  p.dstrike=Math.max(0,(p.dstrike||0)-dt);p.mirB=Math.max(0,(p.mirB||0)-dt);if(p.st=='hurt'&&p.t>.16){p.st='idle'}
  if(this.buf.ult>0&&p.ult>=100&&p.st!='ult'){this.buf.ult=0;p.st='ult';p.t=0;p.inv=1;p.ult=0;p.a=aa;this.play(p,'raise',.75,.25,.8);this.emit('ultc',{x:p.x,z:p.z})}
  if(p.st=='ult'){if(p.t>.32&&!p.ud){p.ud=1;this.ultGo()}if(p.t>.6){p.st='idle';p.ud=0}return}
  // 挥击
  const fast=(R.wm.w_fast?1.25:1)*(1+.18*this.gn('q_fast'));
  if(this.buf.atk>0||I.atk){if((p.st=='idle'||p.st=='hurt'&&p.t>.1)&&!(p.st=='atk')){this.buf.atk=0;if(p.comboT<=0)p.combo=0;const ds=p.dstrike>0;p.hd=ds?W.dash:W.hits[p.combo];p.ds=ds;p.fin=!ds&&p.combo==W.hits.length-1;p.st='atk';p.t=0;p.hs=new Set;p.a=snap(3.6);p.charge=0;const h=p.hd;this.play(p,h[7],(h[1]+h[2]+h[3])/fast,h[8],h[9]);this.emit('swing',{a:p.a,h,fin:p.fin,ds,n:p.combo});if(R.wm.w_pull&&p.fin)for(const e of this.foes)if(!e.dead&&!e.poise&&H(e.x-p.x,e.z-p.z)<5.5){const q=H(e.x-p.x,e.z-p.z)||1;e.kx=-(e.x-p.x)/q*q*2.2;e.kz=-(e.z-p.z)/q*q*2.2}p.dstrike=0}}
  if(p.st=='atk'){const h=p.hd,s=h[1]/fast,ac=h[2]/fast,rc=h[3]/fast,T=s+ac+rc;const fw=p.t<s+ac?h[6]/(s+ac):0;let k=fw;for(const e of this.foes)if(!e.dead&&H(e.x-p.x-Math.sin(p.a)*.7,e.z-p.z-Math.cos(p.a)*.7)<e.r+.3)k=0;this.move(p,(Math.sin(p.a)*k+mx*1.6)*dt,(Math.cos(p.a)*k+mz*1.6)*dt);
   if(p.t>=s&&p.t<s+ac+.02)this.slash(h);
   if(p.t>=T||(p.t>=s+ac+rc*.45&&(this.buf.atk>0||I.atk))){p.st='idle';p.combo=p.ds?0:(p.combo+1)%W.hits.length;p.comboT=.4;if(p.afterUse){p.after=0;p.afterUse=0}}
   else return}
  // 射击
  const g=GUN[R.gun];p.aiming=0;this.orbs(I,aa,dt);
  if(I.shot&&p.st!='atk'){p.aimT=.35;p.a=aa;p.aiming=1;if(g.charge){if(p.ammo>=g.cost)p.charge=Math.min(1,p.charge+dt/g.charge*(1+.25*(R.gm.g_fast||0)));if(p.charge>=1&&p.cd<=0)this.fire(aa,1)}else if(p.cd<=0)this.fire(aa,1)}else if(p.charge>.35){this.fire(aa,p.charge);p.charge=0}else p.charge=0;
  // 走动
  const sp=6.3*(1+.12*this.gn('q_move'))*(p.aiming?.62:1)*(this.slowZ?.6:1);this.slowZ=0;this.move(p,(mx*sp+p.kx)*dt,(mz*sp+p.kz)*dt);p.moving=ml*sp;p.vx=mx*sp;p.vz=mz*sp;if(ml>.1&&!p.aiming&&p.aimT<=0)p.a+=ang(dirA(mx,mz)-p.a)*Math.min(1,dt*16);else if(p.aimT>0)p.a+=ang(aa-p.a)*Math.min(1,dt*20);
  if(p.st=='idle'){const w=ml>.1?'run':'idle';if(p.an!=w){p.an=w;p.at=0;p.ad=0}}
  // 日冕
  for(let i=p.orb.length;i--;){const o=p.orb[i];o.t+=dt;o.h-=dt;const a=this.t*3.4+i*TAU/p.orb.length;o.x=p.x+Math.sin(a)*1.9;o.z=p.z+Math.cos(a)*1.9;if(o.h<=0)for(const e of this.foes)if(!e.dead&&H(e.x-o.x,e.z-o.z)<e.r+.35){this.hit(e,this.b('d_mibu'),'duo',{});o.h=.4;break}if(o.t>8)p.orb.splice(i,1)}
  if(this.phase=='clear')this.touch(I)}
 unpit(){const p=this.p;p.x=p.last[0];p.z=p.last[1];p.st='idle';p.hp=Math.max(1,p.hp-5);p.inv=1;this.emit('pit',{x:p.x,z:p.z})}
 slash(h){const p=this.p,R=this.run,rk=(R.wm.w_long?1.3:1),rad=h[4]*rk,spin=p.fin&&R.wm.w_spin,half=spin?3.2:h[5];let hit=0;const sx=Math.sin(p.a),sz=Math.cos(p.a);
  const inA=(x,z,r)=>{const dx=x-p.x,dz=z-p.z,d=H(dx,dz);return d<rad+r&&(d<r+.55||Math.abs(ang(dirA(dx,dz)-p.a))<half+Math.atan2(r,d))};
  for(const e of this.foes){if(e.dead||p.hs.has(e)||e.born>0)continue;if(!inA(e.x,e.z,e.r))continue;p.hs.add(e);let d=h[0]*(spin?1.4:1)*(p.ds&&R.wm.w_dash?2:1);const big=p.fin||p.ds||h[0]>40;this.hit(e,d,p.ds?'dash':'atk',{kx:sx,kz:sz,kb:big?9:3.6,brk:p.ds});hit=1;
   if(this.has('th_atk'))this.chain(e,this.b('th_atk'),2);if(this.has('fr_atk'))this.chill(e,big?2:1);if(this.has('bu_atk'))this.burn(e,big?2:1,this.b('bu_atk'));this.gain(p.hs.size<3?1:.5)}
  for(const q of this.prop)if(q.hp>0&&!p.hs.has(q)&&inA(q.x,q.z,q.r)){p.hs.add(q);if(q.k!='P')this.hitProp(q,h[0]);else this.emit('clang',{x:q.x-sx*.5,z:q.z-sz*.5})}
  if(this.crack?.hp>0&&!p.hs.has(this.crack)&&inA(this.crack.x,this.crack.z,.5)){p.hs.add(this.crack);this.hitCrack(this.crack.x,this.crack.z,1,h[0])}
  if(this.has('mi_atk')&&p.fin)for(const b of this.bul)if(!b.own&&!b.solid&&inA(b.x,b.z,.4))this.reflect(b,h[0]);
  if(!p.hs.w&&p.fin){p.hs.w=1;if(R.wm.w_wave)this.bul.push({x:p.x+sx,z:p.z+sz,vx:sx*17,vz:sz*17,r:1,d:h[0]*.7,own:1,life:.75,t:0,src:'atk',kind:'wave',pierce:99,id:this.id++,hits:new Set,kb:6});if(R.wm.w_quake)for(const o of[-.5,0,.5])this.bul.push({x:p.x+sx,z:p.z+sz,vx:Math.sin(p.a+o)*13,vz:Math.cos(p.a+o)*13,r:.8,d:h[0]*.4,own:1,life:.6,t:0,src:'atk',kind:'quake',pierce:99,id:this.id++,hits:new Set,kb:8});if(R.wm.w_throw)for(let i=-2;i<3;i++)this.bul.push({x:p.x+sx*.6,z:p.z+sz*.6,vx:Math.sin(p.a+i*.2)*22,vz:Math.cos(p.a+i*.2)*22,r:.22,d:h[0]*.6,own:1,life:.45,t:0,src:'atk',kind:'dagger',id:this.id++,hits:new Set,kb:2})}
  if(hit){const big=p.fin||p.ds||h[0]>40;this.stop=Math.max(this.stop,big?.085:.045);this.emit('smack',{big,a:p.a})}}
 reflect(b,d){const e=this.near(b.x,b.z)[0],s=H(b.vx,b.vz)*1.9+6,a=e?dirA(e.x-b.x,e.z-b.z):Math.atan2(-b.vx,-b.vz);b.vx=Math.sin(a)*s;b.vz=Math.cos(a)*s;b.own=1;b.src='ref';b.kind='ref';b.d=(12+d*.5)*(1+this.b('mi_1')/100);b.life=1.6;b.hits=new Set;b.turn=0;b.grav=0;this.emit('reflect',{x:b.x,z:b.z})}
 fire(a,c){const p=this.p,R=this.run,k=R.gun,g=GUN[k];let cost=g.cost,blood=0;if(k=='gift')cost=Math.max(1,Math.min(Math.floor(p.ammo),Math.floor(p.hot),14));if(k=='orbit'&&this.bul.filter(b=>b.orb).length>=7)return;
  if(p.ammo<cost){if(g.debt&&p.hp>3){blood=1;cost=0;p.hp--}else{if(!(this.dryT>this.t)){this.dryT=this.t+.5;this.emit('dry',{})}return}}p.ammo-=cost;const hot=p.hot>0;if(hot)p.hot=Math.max(0,p.hot-cost);p.cd=g.cd/(1+.25*(R.gm.g_fast||0));p.shotN++;p.charge=0;const rs=this.res();
  const dm=g.dmg*(g.charge?.4+.6*c:1)*(1+(hot?.4+.35*(R.gm.g_hot||0):0))*(1+.1*(R.gm.g_pierce||0))*(blood?2.5:1);const sx=Math.sin(a),sz=Math.cos(a);
  const mk=(aa,q=1,o={})=>{const s=g.sp*this.R(.95,1.05),L=g.life*(k=='flame'&&rs?1.5:1);const b={x:p.x+sx*.8,z:p.z+sz*.8,vx:Math.sin(aa)*s,vz:Math.cos(aa)*s,r:g.r,d:dm*q,own:1,hot,life:L,L,t:0,src:'shot',kind:k,pierce:(g.pierce||0)+(R.gm.g_pierce||0),bounce:(g.bounce||0)+(this.has('mi_shot')?1:0),aoe:g.aoe,kb:g.kb,id:this.id++,hits:new Set,blood,...o};if(this.cell(b.x,b.z)=='#'){b.x=p.x;b.z=p.z}this.bul.push(b);return b};
  if(k=='gift'){const n=hot?cost:1;for(let i=0;i<n;i++)mk(a+(n>1?(i/(n-1)-.5)*Math.min(2.6,n*.28):0),1,{seek:1,pierce:(rs?1:0)+(R.gm.g_pierce||0)})}
  else if(k=='orbit')mk(a,1,{orb:1,oa:this.R(0,TAU),blk:2});
  else if(k=='mine'){const L=this.bul.filter(b=>b.mine);if(L.length>=5)L[0].life=0;const q=a+this.R(-.5,.5),v=this.R(6,14);mk(a,1,{mine:1,vx:Math.sin(q)*v,vz:Math.cos(q)*v})}
  else if(k=='dice'){const n=1+(this.rnd()*6|0);mk(a,n,{dice:n,aoe:n==6?1.9:0,crit:rs&&n>4?1:0,r:.15+n*.025});this.emit('dice',{x:p.x,z:p.z,n})}
  else for(let i=0;i<g.n_;i++)mk(a+(g.n_>1?(i/(g.n_-1)-.5)*g.spr*2.6:this.R(-1,1)*g.spr),1,k=='boom'?{ret:0}:k=='magnet'?{eat:1,n:0}:{});
  if(g.rear)for(let i=0;i<g.n_;i++)mk(a+Math.PI+(i/(g.n_-1)-.5)*g.spr*2.6,g.rear,{x:p.x-sx*.6,z:p.z-sz*.6});
  if(this.has('l_mi')&&k!='orbit'&&k!='mine'&&k!='gift'){mk(a+.3,.7);mk(a-.3,.7)}
  if(this.has('ti_shot')&&p.shotN%3==0)this.bul.push({x:p.x,z:p.z,vx:sx*15,vz:sz*15,r:.85,d:this.b('ti_shot'),own:1,life:.8,t:0,src:'wave',kind:'tide',pierce:99,id:this.id++,hits:new Set,kb:7});
  const hv=g.dmg>30||g.n_>3||k=='gift'&&cost>4;this.play(p,g.an,Math.max(.28,g.cd),g.an=='throw'?.3:.0,g.an=='throw'?.7:.6);p.kx-=sx*(hv?3.2:.5);p.kz-=sz*(hv?3.2:.5);p.a=a;this.emit('fire',{x:p.x+sx*.9,z:p.z+sz*.9,a,g:k,hot,blood,n:cost});if(p.afterUse){p.after=0;p.afterUse=0}}
 // 星环：按住时绕着人转，松开后飞出去
 orbs(I,aa,dt){const p=this.p,L=this.bul.filter(b=>b.orb);if(!L.length)return;const go=!I.shot||this.run.gun!='orbit';if(this.res('orbit')&&(this.orT=(this.orT||0)-dt)<=0){this.orT=.45;const[e,d]=this.near(p.x,p.z);if(e&&d<4){this.emit('arc',{x0:p.x,z0:p.z,x1:e.x,z1:e.z});this.bolt(e,8*L.length)}}
  L.forEach((b,i)=>{if(go){b.orb=0;b.life=b.L=.9;let q=aa;const e=this.near(b.x,b.z)[0];if(e){const w=dirA(e.x-b.x,e.z-b.z);if(Math.abs(ang(w-aa))<.6)q=w}b.vx=Math.sin(q)*22;b.vz=Math.cos(q)*22;b.hits.clear();return}b.life=6;b.oa=this.t*4.2+i*TAU/L.length;b.x=p.x+Math.sin(b.oa)*1.45;b.z=p.z+Math.cos(b.oa)*1.45;b.vx=Math.cos(b.oa)*.01;b.vz=-Math.sin(b.oa)*.01;for(const o of this.bul)if(!o.own&&!o.solid&&o.life>0&&H(o.x-b.x,o.z-b.z)<.55){o.life=0;this.puff(o);this.emit('spark',{x:b.x,z:b.z,own:1});if(--b.blk<=0){b.life=0;break}}})}
 boltAt(x,z,r,d){this.emit('bolt',{x,z});for(const e of this.foes)if(!e.dead&&H(e.x-x,e.z-z)<r+e.r)this.bolt(e,d)}
 ultGo(){const p=this.p;this.emit('ult',{x:p.x,z:p.z});this.clearBul(p.x,p.z,40);const d=70*(1+this.run.reg*.35);for(const e of this.foes){if(e.dead)continue;const q=H(e.x-p.x,e.z-p.z)||1,kx=(e.x-p.x)/q,kz=(e.z-p.z)/q;if(q<8.5)this.hit(e,d,'ult',{kx,kz,kb:11});if(this.has('ti_ult'))this.hit(e,this.b('ti_ult'),'tide',{kx,kz,kb:17});if(this.has('bu_ult'))this.burn(e,6,this.b('bu_ult'));if(this.has('fr_ult')){this.hit(e,this.b('fr_ult'),'ult',{});this.freeze(e,2.5)}}
  if(this.has('th_ult'))for(let i=0;i<12;i++)this.late.push({t:.2+i*.32,f:()=>{const L=this.foes.filter(e=>!e.dead);if(L.length)this.bolt(this.pick(L),this.b('th_ult'))}});
  if(this.has('sh_ult'))for(let i=0;i<8;i++)this.late.push({t:.15+i*.14,f:()=>{const L=this.foes.filter(e=>!e.dead&&!(e.born>0));if(L.length){const e=this.pick(L);this.emit('shade',{x:e.x,z:e.z});this.hit(e,this.b('sh_ult'),'ult',{crit:1})}}});
  if(this.has('mi_ult')){p.mir=3;p.mirU=3}this.stop=.12}
 // 钱不够的部分用体力补：每三枚金币折两点体力
 bloodCost(u){const d=u.cost-this.run.coins;return d>0?Math.ceil(d*.66):0}
 touch(I){const p=this.p;this.use=null;for(const it of this.item)if((it.k=='rw'||it.k=='shop')&&H(it.x-p.x,it.z-p.z)<1.7)this.use=it;for(const x of this.exits)if(x.d&&H(x.x-p.x,x.z+1.6-p.z)<1.9)this.use=x;
  if(I.useP&&this.use&&this.lock<=0){const u=this.use;this.use=null;if(u.d){this.go(u);return}if(u.k=='shop'){const bl=this.bloodCost(u);if(bl>=p.hp){this.emit('poor',{});return}if(bl){p.hp-=bl;this.run.coins=0;this.emit('bleed',{x:p.x,z:p.z,v:bl})}else this.run.coins-=u.cost;this.item.splice(this.item.indexOf(u),1);this.emit('buy',{});if(u.rw=='heal'){this.heal(Math.round(p.mhp*.35));return}if(u.rw=='hp'){p.mhp+=20;this.heal(30);return}this.offer(u);return}this.item.splice(this.item.indexOf(u),1);this.offer(u)}}
 // ---------- 敌人的每一步 ----------
 foe(e,dt){if(e.dead)return;e.t+=dt;e.at+=dt;e.fl-=dt;if(e.born>0){e.born-=dt;return}for(const k of['wet','zapT','stmT','frzCd','pushed'])if(e[k]>0)e[k]-=dt;
  if(e.burn>0){e.bt+=dt;if(!(this.has('d_frbu')&&e.chill>0))e.bl-=dt;if(e.bt>.5){e.bt=0;this.hit(e,e.bv*e.burn*.5*(1+this.b('bu_2')/100),'burn',{});if(e.dead)return}if(e.bl<=0){e.burn=0;e.bv=0}}
  if(e.chill>0&&(e.ct-=dt)<=0){e.chill--;e.ct=.6}
  if(e.frz>0){e.frz-=dt;if(e.frz<=0){this.emit('thaw',{x:e.x,z:e.z});if(this.has('fr_2'))this.boom(e.x,e.z,2.3,this.b('fr_2'),'ice')}}
  const sl=(1-Math.min(.5,e.chill*.06))*(e.slow||1)*(1+.12*this.vow('v_spd'))*(this.cur('c_rage')?1.2:1);
  e.mvx=e.mvz=0;if(e.frz>0){e.at-=dt}else if(e.stun>0)e.stun-=dt;else{e.acc=(e.acc||0)+dt*(e.boss?(1+.12*this.vow('v_spd'))*(this.cur('c_rage')?1.2:1):sl);while(e.acc>=1/60){e.acc-=1/60;const q=e.g.next();if(q.done)e.g=SCRIPT[e.k](e,this)}}
  if(!e.fix){const h=this.move(e,(e.mvx*sl+e.kx)*dt,(e.mvz*sl+e.kz)*dt,e.fly||e.air);if(h&&e.pushed>0&&H(e.kx,e.kz)>3.2){e.pushed=0;e.kx=e.kz=0;if(this.has('ti_1')){this.hit(e,this.b('ti_1'),'wall',{});e.stun=Math.max(e.stun,.6);this.emit('slam',{x:e.x,z:e.z})}}}
  const f=Math.exp(-dt*(e.pushed>0?5:8));e.kx*=f;e.kz*=f;
  if(e.an=='run'||e.an=='idle')e.spd=H(e.mvx,e.mvz)*sl;
  if(e.aff?.includes('nova')&&(e.nv=(e.nv||3)-dt)<=0&&!e.frz){e.nv=5;const n=12;for(let i=0;i<n;i++)this.shoot(e.x,e.z,i/n*TAU+e.t,4.6,8*e.dm)}}
 // ---------- 子弹 ----------
 bullets(dt){const p=this.p,B=this.bul;for(const b of B){b.t+=dt;b.life-=dt;if(b.life<=0&&!b.mine)continue;if(b.orb)continue;if(b.own&&this.odd(b,dt))continue;if(b.wait>0){b.wait-=dt;if(b.wait<=0&&b.aim){const a=dirA(p.x-b.x,p.z-b.z),s=b.aim;b.vx=Math.sin(a)*s;b.vz=Math.cos(a)*s}continue}
   if(b.turn){const s=H(b.vx,b.vz),a=dirA(b.vx,b.vz)+b.turn*dt;b.vx=Math.sin(a)*s;b.vz=Math.cos(a)*s;if(b.tdec)b.turn*=Math.exp(-dt*b.tdec)}if(b.home&&b.t<b.home){const a=dirA(b.vx,b.vz),w=dirA(p.x-b.x,p.z-b.z),s=H(b.vx,b.vz),n=a+cl(ang(w-a),-1.7*dt,1.7*dt);b.vx=Math.sin(n)*s;b.vz=Math.cos(n)*s}if(b.acl){const s=H(b.vx,b.vz),n=Math.max(1,s+b.acl*dt);b.vx*=n/s;b.vz*=n/s}
   const ox=b.x,oz=b.z,st=Math.max(1,Math.ceil(H(b.vx,b.vz)*dt/.3));for(let i=0;i<st&&b.life>0;i++){b.x+=b.vx*dt/st;b.z+=b.vz*dt/st;const lob=b.kind=='bomb';
    if(this.cell(b.x,b.z)=='#'){if(b.ghost&&b.t<b.ghost)continue;if(b.bounce>0){b.bounce--;if(b.kind=='rico'){b.d*=1.25;this.emit('spark',{x:ox,z:oz,own:1,hot:1});if(this.res('rico')){const[e,d]=this.near(ox,oz);if(e&&d<7){this.emit('arc',{x0:ox,z0:oz,x1:e.x,z1:e.z});this.bolt(e,14)}}}const hx=this.cell(b.x,oz)=='#';if(hx)b.vx*=-1;else b.vz*=-1;b.x=ox;b.z=oz;b.life=Math.max(b.life,.5);b.hits?.clear();continue}if(b.kind=='wave'||b.kind=='tide'||b.kind=='quake'){b.life=0;continue}if(b.own)this.hitCrack(b.x,b.z,.9,b.d);if(b.ret===0){b.ret=1;b.hits.clear();b.x=ox;b.z=oz;continue}if(b.ret){b.x=ox;b.z=oz;b.life=Math.min(b.life,.12);continue}b.life=0;this.emit('spark',{x:b.x,z:b.z,own:b.own,hot:b.hot});if(b.aoe)this.bang(b,ox,oz);continue}
    if(!lob)for(const q of this.prop)if(q.hp>0&&H(q.x-b.x,q.z-b.z)<q.r+b.r*.6&&!(b.kind=='tide'||b.kind=='wave'||b.kind=='quake')){if(b.own||q.k!='U'||1){if(q.k=='U'&&!b.own)continue;if(b.own||q.k=='T'||q.k=='B')this.hitProp(q,b.own?b.d:14);b.life=0;this.emit('spark',{x:b.x,z:b.z,own:b.own,hot:b.hot});if(b.aoe)this.bang(b,b.x,b.z);break}}
    if(b.life<=0)break;
    if(b.own){for(const e of this.foes){if(e.dead||e.born>0||e.hide||b.hits.has(e)||H(e.x-b.x,e.z-b.z)>e.r+b.r+.08)continue;b.hits.add(e);const s=H(b.vx,b.vz)||1;if(b.aoe){b.life=0;this.bang(b,b.x,b.z);this.onShot(e,b);break}
      if(e.refl&&b.src=='shot'&&(b.vx*Math.sin(e.a)+b.vz*Math.cos(e.a))/s<-.2){b.own=0;b.src='';b.kind='';b.orb=b.seek=b.ret=undefined;const v=Math.max(6,Math.min(9,s*.45)),q=dirA(p.x-b.x,p.z-b.z)+this.R(-.25,.25);b.vx=Math.sin(q)*v;b.vz=Math.cos(q)*v;b.d=8*e.dm;b.r=.2;b.life=4;b.pierce=b.bounce=0;this.emit('mirror',{x:b.x,z:b.z});break}
      this.hit(e,b.d,b.src,{kx:b.vx/s,kz:b.vz/s,kb:b.kb||1.5,g:b.kind,crit:b.crit});if(b.src=='shot')this.onShot(e,b);if(b.src=='ref'&&this.has('d_mith'))this.chain(e,20,3);if(b.pierce>0)b.pierce--;else{b.life=0;this.emit('spark',{x:b.x,z:b.z,own:1,hot:b.hot})}if(b.life<=0)break}}
    else if(p.hp>0){const d=H(p.x-b.x,p.z-b.z);if((p.mir>0||p.mirB>0)&&d<1.25&&!b.solid){this.reflect(b,p.mir>0?this.b('mi_ult')*2:this.b('mi_dash')*2);continue}if(d<.27+b.r*.8&&p.st!='dash'){if(this.hurt(b.d,b.x-b.vx,b.z-b.vz)||p.inv<=0){b.life=0}else if(p.inv>0&&p.st!='dash'&&p.hurtT<.8)b.life=0}}}
   if(b.life<=0&&b.t>0&&b.kind=='bomb'&&b.own&&b.aoe&&!b.boomed&&b.hits.size==0&&b.t>=b.L-.03){b.boomed=1;this.boom(b.x,b.z,b.aoe,b.d)}}
  this.bul=this.bul.filter(b=>b.life>0)}
 // 爆开的子弹
 bang(b,x,z){const rs=b.src=='shot'&&this.res(b.kind);if(b.kind=='magnet')b.aoe+=Math.min(1.6,b.n*.12);this.boom(x,z,b.aoe,b.d,'fire',1,rs&&b.kind=='bomb'?14:6);if(rs&&b.kind=='bomb')this.zone.push({k:'mist',x,z,r:b.aoe*.9,t:0,T:2.2,n:0,own:1,d:8});if(rs&&b.kind=='mine')this.zone.push({k:'fire',x,z,r:1.8,t:0,T:3,n:0,own:1,d:7});b.boomed=1}
 // 怪枪的子弹每一步要做的事；返回真表示这一步不再往下算
 odd(b,dt){const p=this.p;
  if(b.mine){const f=Math.exp(-dt*7);b.vx*=f;b.vz*=f;const nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(this.cell(nx,nz)!='#'){b.x=nx;b.z=nz}if(b.life<=0||b.t>.35&&this.foes.some(e=>!e.dead&&!(e.born>0)&&!e.hide&&H(e.x-b.x,e.z-b.z)<e.r+1.15)){b.life=0;this.bang(b,b.x,b.z)}return 1}
  if(b.seek){let e=null,m=1e9;for(const o of this.foes){if(o.dead||o.born>0||o.hide||b.hits.has(o))continue;const d=H(o.x-b.x,o.z-b.z);if(d<m){m=d;e=o}}if(e&&b.t>.1){const a=dirA(b.vx,b.vz),w=dirA(e.x-b.x,e.z-b.z),n=a+cl(ang(w-a),-9*dt,9*dt),s=Math.min(24,H(b.vx,b.vz)+22*dt);b.vx=Math.sin(n)*s;b.vz=Math.cos(n)*s}}
  if(b.eat){for(const o of this.bul)if(!o.own&&!o.solid&&o.life>0&&H(o.x-b.x,o.z-b.z)<1.9){o.life=0;b.n++;b.d+=8;b.r=Math.min(.95,.5+b.n*.03);this.emit('eat',{x:o.x,z:o.z,x1:b.x,z1:b.z})}if(this.res('magnet')&&(b.ch=(b.ch||0)-dt)<=0){b.ch=.3;for(const e of this.foes)if(!e.dead&&H(e.x-b.x,e.z-b.z)<2.6)this.chill(e,1)}if(b.life<.03&&!b.boomed){this.bang(b,b.x,b.z);b.life=0;return 1}}
  if(b.ret!=null){if(!b.ret&&b.t>.34){b.ret=1;b.hits.clear()}if(b.ret){const d=H(p.x-b.x,p.z-b.z)||1,s=21;b.vx+=((p.x-b.x)/d*s-b.vx)*Math.min(1,dt*9);b.vz+=((p.z-b.z)/d*s-b.vz)*Math.min(1,dt*9);if(d<.8){b.life=0;this.gain(1);this.emit('catch',{x:p.x,z:p.z});return 1}}if(this.res('boom'))for(const o of this.bul)if(!o.own&&!o.solid&&o.life>0&&H(o.x-b.x,o.z-b.z)<.8)this.reflect(o,20)}
  return 0}
 onShot(e,b={}){const k=b.kind;if(k&&this.res(k)){if(k=='smg'&&(this.smN=(this.smN||0)+1)%10==0)this.bolt(e,34);else if(k=='rail')this.chill(e,4);else if(k=='shot')this.burn(e,1,4);else if(k=='debt'&&b.blood&&this.rnd()<.3)this.heal(1)}if(k=='flame')this.burn(e,this.res('flame')?2:1,4);
   if(this.has('th_shot')&&!(e.tsT>this.t)){e.tsT=this.t+.18;this.boltAt(e.x,e.z,1.4,this.b('th_shot'))}if(this.has('fr_shot'))this.chill(e,1);if(this.has('bu_shot'))this.burn(e,1,this.b('bu_shot'))}
 zones(dt){const p=this.p;for(const z of this.zone){z.t+=dt;z.n-=dt;if(z.n<=0){z.n=.5;if(z.own){for(const e of this.foes)if(!e.dead&&H(e.x-z.x,e.z-z.z)<z.r+e.r){if(z.k=='mist'){this.hit(e,z.d,'mist',{});this.chill(e,1)}else this.hit(e,z.d,'mist',{})}}}
    if(!z.own&&z.t>(z.arm||0)&&p.st!='dash'&&p.hp>0&&H(p.x-z.x,p.z-z.z)<z.r)this.hurt(z.d,z.x,z.z)}this.zone=this.zone.filter(z=>z.t<z.T);
  for(const r of this.ring){r.r+=r.sp*dt;if(p.hp>0&&p.st!='dash'){const d=H(p.x-r.x,p.z-r.z);if(Math.abs(d-r.r)<r.w){const a=dirA(p.x-r.x,p.z-r.z);if(!(r.gap||[]).some(g=>Math.abs(ang(a-g))<r.gw))this.hurt(r.d,r.x,r.z)}}}this.ring=this.ring.filter(r=>r.r<r.R);
  // 地刺：每三秒一轮，先亮再出
  this.trapT+=dt;const c=this.trapT%3.2;this.trap=c<1.9?0:c<2.5?1:2;if(this.trap==2&&this.phase=='fight'){if(p.st!='dash'&&this.cell(p.x,p.z)=='S')this.hurt(9,p.x,p.z+.1);if(!(this.trHit>this.t)){this.trHit=this.t+3;for(const e of this.foes)if(!e.dead&&!e.fly&&!e.boss&&this.cell(e.x,e.z)=='S')this.hit(e,22,'trap',{noult:1})}}}
 items(dt){const p=this.p;for(const i of this.item){i.t+=dt;if(i.k=='rw'||i.k=='shop')continue;i.vx*=Math.exp(-dt*5);i.vz*=Math.exp(-dt*5);const dx=p.x-i.x,dz=p.z-i.z,d=H(dx,dz)||1;if(i.t>.45&&p.hp>0&&(d<3.2||this.phase=='clear'||i.k=='ember')){const s=Math.min(16,4+i.t*7);i.x+=dx/d*s*dt;i.z+=dz/d*s*dt;if(d<.6){i.got=1;if(i.k=='coin')this.run.coins+=Math.round(i.v*(1+this.b('ti_3')/100));else if(i.k=='heart')this.heal(10);else this.gain(1);this.emit('pick',{i})}}else{const nx=i.x+i.vx*dt,nz=i.z+i.vz*dt;if(this.cell(nx,nz)!='#'){i.x=nx;i.z=nz}}}this.item=this.item.filter(i=>!i.got)}
}
