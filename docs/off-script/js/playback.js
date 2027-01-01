// 把规则引擎吐出的事件演出来
import {wx,wz,FX_WORD} from './stage.js';
import {FOES} from './data.js';
import * as A from './audio.js';
import * as T from '../lib/three.js';
import {toon,ink} from './char.js';
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const rp=a=>a[Math.floor(Math.random()*a.length)];
export class Player{
  constructor(st,ui){this.st=st;this.ui=ui}
  word(k,x,y,big,c){this.ui.pop(rp(FX_WORD[k]),wx(x),1.35,wz(y),big?'word big':'word',c)}
  async run(ev,S){
    const st=this.st,ui=this.ui,U=id=>st.units.get(id);this.S=S;let kills=0,rings=0;const pend=[];const flush=async()=>{if(pend.length)await Promise.all(pend.splice(0))};
    const FO=id=>S.units.find(u=>u.id===id);
    for(let i=0;i<ev.length;i++){const e=ev[i],v=e.id!=null?U(e.id):null;
      switch(e.t){
        case'act':this.actor=v;break;
        case'walk':{if(!v)break;await flush();const P=e.path;const gr=v.t==='larry';v.c?.setLoop(e.fly&&!gr?'fall':e.run?'run':'walk');if(e.run)A.play('whoosh');for(let k=1;k<P.length;k++){const[ax,ay]=P[k-1],[bx,by]=P[k];v.c&&(v.c.face=Math.atan2(bx-ax,by-ay));await st.tw(e.run?.065:.13,q=>{v.g.position.set(wx(ax+(bx-ax)*q),e.fly&&!gr?.22:0,wz(ay+(by-ay)*q))});if(e.run)st.puff(ax,ay,0xe8dccc,3)}v.c?.setLoop(null);v.g.position.y=0;break}
        case'fx':await flush();await this.fx(e,v);break;
        case'dmg':{if(!v)break;v.hp=e.hp;v.c?.play('hit');if(v.c){v.c.flash=1;v.c.sq=1}ui.pop('-'+e.n,wx(e.x),(v.c?v.c.size:1)+.15,wz(e.y),v.k==='foe'?'num foe':'num hero');ui.hp(e.id,e.hp);st.stars(e.x,e.y,4+e.n*3);
          A.play(e.src==='elec'?'zap':e.src==='fire'?'fire':e.src==='bump'?'slam':e.n>1?'hit2':'punch',{v:.9});st.sh(.12+e.n*.1);if(v.t==='cam'){A.play('static');ui.glitch();ui.call('cam')}if(e.n>=2)st.punch=Math.min(1,st.punch+.5);pend.push(st.wait(.13));break}
        case'block':{if(!v)break;v.c?.play('block');A.play('clang',{v:.6});this.word('block',e.x,e.y);pend.push(st.wait(.12));break}
        case'cancel':{if(!v)break;ui.intent(e.id,null);A.play('boing',{v:.5,r:.8});this.word('cancel',e.x,e.y);st.burst(wx(e.x),1.5,wz(e.y),6,{v:1.4,vy:1.4,g:3,s:.22,k:1,c:[0x9ad8ff,0xffffff]});pend.push(st.wait(.1));break}
        case'flip':if(v){A.play('boo',{v:.35,r:1.5});ui.pop('转身',wx(e.x),1.5,wz(e.y),'tag');await st.wait(.12)}break;
        case'push':{if(!v)break;await flush();const P=e.path,n=P.length-1;v.c?.play('hit',{s:.7});v.c&&(v.c.face=Math.atan2(-DX[e.d],-DY[e.d]));A.play('whoosh',{v:.6});const d=.055*n+.07;await st.tw(d,q=>{const k=1-(1-q)*(1-q)*.6-(1-q)*.4,f=k*n,a=Math.min(n-1,Math.floor(f)),r=f-a;v.g.position.set(wx(P[a][0]+(P[a+1][0]-P[a][0])*r),v.c?Math.sin(q*Math.PI)*.1*Math.min(3,n):0,wz(P[a][1]+(P[a+1][1]-P[a][1])*r))});st.puff(P[n][0],P[n][1],0xe8dccc,3);break}
        case'toss':{if(!v)break;await flush();const h=e.leap?(e.leap===2?4.2:1.6):e.slam?2.6:2.1,d=e.leap===2?.75:.42;v.c?.play(e.leap?'leap':'hit',{s:e.leap===2?.7:1});if(e.leap)A.play('jump',{v:.6});const ax=wx(e.fx),az=wz(e.fy),bx=wx(e.x),bz=wz(e.y);if(e.leap&&v.c)v.c.face=Math.atan2(bx-ax,bz-az);
          await st.tw(d,q=>{v.g.position.set(ax+(bx-ax)*q,Math.sin(q*Math.PI)*h,az+(bz-az)*q);if(!e.leap)v.g.rotation.x=q*6.28;if(e.rocket&&Math.random()<.7)st.burst(v.g.position.x,v.g.position.y+.3,v.g.position.z,2,{v:.6,vy:.3,g:0,s:.3,c:[0xffd23f,0xff7a2a]})});v.g.rotation.x=0;v.g.position.y=0;if(v.c)v.c.sq=1;st.puff(e.x,e.y,0xe8dccc,8);A.play('slam',{v:e.leap===2?1:.65});st.sh(e.leap===2?.6:.22);if(!e.leap)this.word('slam',e.x,e.y);break}
        case'swap':{const a=U(e.a),b=U(e.b);A.play('whoosh',{r:.7});await st.tw(.34,q=>{const k=q*q*(3-2*q),s=Math.sin(q*Math.PI);a?.g.position.set(wx(e.ax+(e.bx-e.ax)*k),s*1.1,wz(e.ay+(e.by-e.ay)*k));b?.g.position.set(wx(e.bx+(e.ax-e.bx)*k),s*.5,wz(e.by+(e.ay-e.by)*k))});st.puff(e.ax,e.ay,0x9ae4ff);st.puff(e.bx,e.by,0x9ae4ff);break}
        case'rope':{st.ropeHit(e.d,e.x,e.y);A.play(e.elec?'zap':'boing',{v:.75});if(e.elec)st.burst(wx(e.x)+DX[e.d]*.5,.6,wz(e.y)+DY[e.d]*.5,10,{v:3,vy:2,g:5,s:.22,k:1,c:[0xfff8a0,0xffffff]});await st.wait(.06);break}
        case'wall':A.play('clang');st.sh(.25);st.stars(e.x,e.y,6);await st.wait(.05);break;
        case'bump':{const a=U(e.a),b=U(e.b);await flush();if(a&&b){const p=a.g.position.clone();await st.tw(.07,q=>a.g.position.set(p.x+DX[e.d]*.3*q,p.y,p.z+DY[e.d]*.3*q));this.word('bump',e.x+DX[e.d]*.5,e.y+DY[e.d]*.5);st.sh(.25);if(b.c)b.c.sq=1;st.tw(.12,q=>a.g.position.set(p.x+DX[e.d]*.3*(1-q),p.y,p.z+DY[e.d]*.3*(1-q)))}break}
        case'table':{await flush();const t=U(e.id);if(t){st.actors.remove(t.g);st.units.delete(e.id);ui.unlabel(e.id)}A.play('table');A.vo('table');st.sh(.5);st.punch=.7;st.burst(wx(e.x),.5,wz(e.y),22,{v:3.4,vy:4,g:11,l:.9,s:.24,k:2,c:[0xc98a4b,0x8a5528,0xe8b070]});this.word('table',e.x,e.y,1);st.cheer=.7;ui.call('table');await st.wait(.16);break}
        case'stuck':if(v){A.play('splat',{v:.5});ui.pop('推不动',wx(e.x),1.5,wz(e.y),'tag');await st.wait(.1)}break;
        case'boom':{await flush();A.play('boom',{v:e.big?1.1:.95});st.sh(e.big?1:.65);st.punch=1;const x=wx(e.x),z=wz(e.y),k=e.big?2:1;st.burst(x,.5,z,18*k,{v:4*k,vy:3,g:2,l:.5,s:.75,s2:.1,c:[0xffe14a,0xff8a2a,0xff4a2a],dr:3});st.burst(x,.6,z,12,{v:2*k,vy:2.4,g:-1,l:1.1,s:.5,s2:.9,c:[0x4a4058,0x6a6078],a:.8,dr:3});this.word('boom',e.x,e.y,1);ui.call('boom');await st.wait(.18);break}
        case'chain':{A.play('zap');const N=e.nodes;for(let r=0;r<4;r++)for(let k=1;k<N.length;k++){let b=0,bd=99;for(let j=0;j<k;j++){const d=Math.abs(N[j][0]-N[k][0])+Math.abs(N[j][1]-N[k][1]);if(d<bd){bd=d;b=j}}for(let q=0;q<=6;q++){const f=q/6;st.emit({x:wx(N[b][0]+(N[k][0]-N[b][0])*f)+(Math.random()-.5)*.25,y:.7+(Math.random()-.5)*.4,z:wz(N[b][1]+(N[k][1]-N[b][1])*f)+(Math.random()-.5)*.25,l:.28,s:.26,k:1,c:q%2?0xfff8a0:0xc6ff3a})}}this.word('zap',...N.at(-1));await st.wait(.2);break}
        case'storm':{for(const[x,y]of e.L){for(let q=0;q<16;q++)st.emit({x:wx(x)+(Math.random()-.5)*.3,y:q*.45,z:wz(y)+(Math.random()-.5)*.3,l:.4,s:.4,k:1,c:q%2?0xffffff:0xc6ff3a})}A.play('zap');A.play('boom',{v:.6});st.sh(.8);await st.wait(.3);break}
        case'tile':st.pinkGoo=st.pinkGoo||new Set();if(e.v==='g')st.pinkGoo.add(e.y*8+e.x);if(e.v==='i'){A.play('ice',{v:.3});st.burst(wx(e.x),.2,wz(e.y),5,{v:1.4,vy:1.6,g:5,s:.16,k:1,c:0xe0faff})}if(e.v==='f')A.play('fire',{v:.4});st.setTile(e.x,e.y,e.v);break;
        case'die':{await flush();if(!v)break;if(e.k==='foe'){kills++;A.play('ooh',{v:.7});st.cheer=1;v.c?.setLoop('lie');const g=v.g;await st.tw(.3,q=>{g.position.y=Math.sin(q*Math.PI)*.35});ui.unlabel(e.id);const b=!!FOES[e.ty]?.boss;if(b){A.play('cheer');st.slow=.35;st.confetti(140);st.sh(1);await st.wait(.5);st.slow=1}st.tw(.45,q=>{g.position.y=-q*1.4;g.scale.setScalar(1-q*.4)}).then(()=>{st.actors.remove(g)});st.puff(e.x,e.y,0xffffff,12);st.units.delete(e.id)}
          else{if(!['table','barrel','bomb'].includes(e.ty)){A.play('table',{v:.6});st.burst(wx(e.x),.5,wz(e.y),16,{v:2.8,vy:3,g:9,s:.24,k:2,c:[0x4a5a86,0xb9c0cc,0x2a2438]})}if(e.ty==='table'){A.play('table',{v:.7});st.burst(wx(e.x),.5,wz(e.y),14,{v:2.8,vy:3,g:9,s:.22,k:2,c:[0xc98a4b,0x8a5528]})}st.drop(e.id);ui.unlabel(e.id)}break}
        case'ringout':{await flush();if(!v)break;const g=v.g,p=g.position.clone(),dx=DX[e.d],dz=DY[e.d];if(e.k==='foe'){rings++;kills++}A.play('whoosh',{r:.7});if(e.k==='foe'){A.vo(rings>1?'multi':'ringout');A.play('ooh',{d:.25});st.cheer=1.2;ui.call('ringout')}else A.play('boo',{v:.5});v.c?.setLoop('fall');st.punch=.8;const boss=FOES[v.t]?.boss;
          const lx=e.hole?0:dx*3.1,lz=e.hole?0:dz*3.1;if(e.k==='foe')this.word('out',e.x+(e.hole?0:dx*.6),e.y+(e.hole?0:dz*.6),1);await st.tw(e.hole?.45:.62,q=>{g.position.set(p.x+lx*q,e.hole?-q*q*2.4:Math.sin(q*Math.PI*.8)*1.9-q*1.5,p.z+lz*q);g.rotation.x=dz*q*7;g.rotation.z=-dx*q*7});st.sh(.55);A.play('slam');st.burst(g.position.x,-.8,g.position.z,14,{v:3,vy:3,g:6,s:.34,c:[0xe8dccc,0xffffff]});g.rotation.set(0,0,0);
          if(e.k==='hero'){g.visible=true;st.actors.remove(g);st.units.delete(e.id);ui.unlabel(e.id)}else if(boss){await st.wait(.15);const u=FO(e.id);if(u){g.position.set(p.x,0,p.z);v.c.setLoop(null);v.c.play('up')}}else{st.actors.remove(g);st.units.delete(e.id);ui.unlabel(e.id)}break}
        case'ko':{await flush();if(!v)break;A.play('slam');A.play('boo',{v:.5});v.c.setLoop('lie');st.slow=.5;st.sh(.5);await st.wait(.5);st.slow=1;ui.call('ko');ui.bark(e.id,v.t,'ko');await st.wait(.5);st.puff(e.x,e.y,0xffffff,12);st.drop(e.id);ui.unlabel(e.id);break}
        case'revive':if(v){v.hp=1;ui.hp(e.id,1);v.c.play('up');st.burst(wx(e.x),.4,wz(e.y),20,{v:1.6,vy:4,g:3,s:.26,k:1,c:[0xffffff,0x9ae4ff,0xffe14a]});ui.pop('爬起来了',wx(e.x),1.5,wz(e.y),'tag good');A.play('bell',{v:.6});await st.wait(.4)}break;
        case'heal':{const w=v||U(e.id);if(w){w.hp+=e.n;const u=FO(e.id);ui.hp(e.id,u?u.hp:w.hp)}ui.pop('+'+e.n,wx(e.x),1.5,wz(e.y),'num heal');st.burst(wx(e.x),.6,wz(e.y),8,{v:.8,vy:2.4,g:1,s:.24,k:1,c:[0x7dff8a,0xffffff]});break}
        case'hype':ui.hype(e.v,e.n);st.hype=e.v;A.heat(e.v);break;
        case'signal':ui.signal(e.v);if(e.late)ui.call('late');break;
        case'intent':break;
        case'again':if(v){ui.pop('再来一招',wx(FO(e.id)?.x??0),1.6,wz(FO(e.id)?.y??0),'tag good');A.play('bell',{v:.5});await st.wait(.15)}break;
        case'haz':{await flush();const x=wx(e.x),z=wz(e.y);if(e.k==='icicle'){await st.tw(.16,()=>st.emit({x,y:3+Math.random()*2,z,vy:-18,l:.14,s:.5,c:0xbfefff}));A.play('ice',{v:.7});st.burst(x,.2,z,14,{v:3,vy:3,g:8,s:.26,k:1,c:[0xbfefff,0xffffff]})}
          else if(e.k==='scrap'){st.puff(e.x,e.y,0xc8a080,10);A.play('clang',{r:.7})}else if(e.k==='zap'){A.play('zap');for(let q=0;q<18;q++)st.emit({x:x+(Math.random()-.5)*.3,y:q*.35,z:z+(Math.random()-.5)*.3,l:.35,s:.34,k:1,c:q%2?0xffffff:0xffe14a})}
          else{A.play(e.k==='lava'?'fire':'splat',{v:.8});st.burst(x,.1,z,18,{v:1.2,vy:7,g:12,l:.8,s:.34,c:e.k==='lava'?[0xff7a2a,0xffd23f,0xd8301f]:[0x5a7a3a,0x8ab84a,0x3a5a2a]})}st.sh(.35);await st.wait(.12);break}
        case'hazmark':case'spawnmark':break;
        case'new':{const u=FO(e.id);if(!u)break;await flush();const t={...u,x:e.x,y:e.y};if(e.foe){st.puff(e.x,e.y,0x8a7a9a,14);A.play('whistle',{v:.35})}await st.addU(t,{drop:e.drop,pop:!e.drop});ui.label(t);if(e.foe)await st.wait(.12);break}
        case'back':{const u=FO(e.id);if(!u)break;if(v){v.g.position.set(wx(e.x),0,wz(e.y));break}await st.addU({...u,x:e.x,y:e.y},{pop:1});ui.label(u);A.play('jump',{v:.5});await st.wait(.15);break}
        case'blockspawn':ui.pop('堵住了入口',wx(e.x),1.5,wz(e.y),'tag good');await st.wait(.1);break;
        case'belt':ui.pop('腰带 +1',wx(0),1.6,wz(0),'tag good');if(v){v.c.play('taunt');ui.pop('腰带 +1',v.g.position.x,1.7,v.g.position.z,'tag good')}A.play('bell',{v:.6});await st.wait(.35);break;
        case'atk':{await flush();if(v)await this.atk(e,v);break}
        case'foul':if(v||U(e.id)){A.play('whistle');ui.pop('犯规',wx(e.x),1.6,wz(e.y),'tag bad');await st.wait(.2)}break;
        case'bell':A.play('bell');break;
        case'offair':ui.glitch(1);A.play('static');await st.wait(.6);break;
        case'phase':await flush();await ui.phase(e.v);break;
      }
    }
    await flush();
    if(kills>=3)ui.call('many');else if(kills>=2){A.vo('double');ui.call('double')}
    return{kills,rings};
  }
  async proj(kind,ax,ay,bx,by,h=1.6,d=.34){const st=this.st;const C={rock:0x5a9c98,cactus:0x4fb04a,goo:0xff5ad1,bomb:0x2a2438,smoke:0xb8b0c8,crate:0xb8793a,trash:0x7a8a5a,ice:0x9ae4ff,fire:0xff7a2a,venom:0x9dff3a,cash:0xffd23f};
    const g=kind==='crate'?new T.BoxGeometry(.4,.4,.4):kind==='rock'?new T.IcosahedronGeometry(.28,0):new T.SphereGeometry(.2,12,10);const m=ink(new T.Mesh(g,toon({color:C[kind]||0xffffff})));st.fxG.add(m);A.play('whoosh',{v:.6});const a=[wx(ax),wz(ay)],b=[wx(bx),wz(by)];
    await st.tw(d,q=>{m.position.set(a[0]+(b[0]-a[0])*q,.7+Math.sin(q*Math.PI)*h-q*.4,a[1]+(b[1]-a[1])*q);m.rotation.x=q*9;m.rotation.z=q*6});st.fxG.remove(m);st.burst(b[0],.35,b[1],10,{v:2.4,vy:2.4,g:7,s:.24,c:C[kind]||0xffffff})}
  async fx(e,v){const st=this.st;if(!v)return;const c=v.c,ox=v.g.position.x+3.5,oy=v.g.position.z+3.5;if(e.d!=null)c.look(e.d);else if(e.x!=null&&(e.x!==Math.round(ox)||e.y!==Math.round(oy)))c.face=Math.atan2(e.x-ox,e.y-oy);
    const w=k=>st.wait(k);
    switch(e.k){
      case'punch':c.play(e.wide?'wide':'punch',{s:1.1});await w(.2);A.play(e.wide?'slap':'hit2',{v:.7});if(Math.random()<.6)this.word('punch',e.x,e.y);break;
      case'quake':c.play('stomp',{s:1.1});await w(.25);A.play('slam',{v:1});st.sh(e.big?1:.5);for(let i=0;i<(e.big?34:18);i++){const a=i*.7,r=e.big?5:3;st.emit({x:wx(e.x),y:.12,z:wz(e.y),vx:Math.cos(a)*r,vz:Math.sin(a)*r,l:.5,s:.36,s2:.05,c:e.ghost?0x9ae4ff:0xe8dccc,a:.85,dr:2})}if(e.big){this.word('slam',e.x,e.y,1);await w(.1)}break;
      case'throw':c.play('throw');await w(.26);await this.proj(e.o,ox,oy,e.x,e.y,e.o==='bomb'?1.4:2);if(e.o==='goo')A.play('splat');if(e.o==='smoke')A.play('whoosh',{r:.5});break;
      case'suplex':c.play('suplex');await w(.36);break;
      case'whip':c.play('whip');await w(.34);break;
      case'hug':{c.play('hug');A.play('whoosh');await w(.36);A.play('slap');break}
      case'cone':{c.play('cast');await w(.2);const C={ice:[0xe0faff,0x7fd8ff],wind:[0xd8ecff,0x9ac8e8],fire:[0xffe14a,0xff7a2a,0xd8301f],needle:[0xfff6d8,0x7ddb4a]}[e.c];A.play(e.c==='ice'?'ice':e.c==='fire'?'fire':'whoosh',{v:.7});for(let i=0;i<(e.big?70:e.s?22:34);i++){const s=(Math.random()-.5)*(e.big?1.9:e.s?1.6:.7),sp=(e.big?11:e.s?6:9)*(.6+Math.random()*.6);st.emit({x:v.g.position.x+DX[e.d]*.4,y:.3+Math.random()*.8,z:v.g.position.z+DY[e.d]*.4,vx:DX[e.d]*sp+DY[e.d]*s*2.4,vz:DY[e.d]*sp+DX[e.d]*s*2.4,vy:Math.random()*.6,l:.55,s:e.c==='needle'?.14:.32,s2:.05,k:e.c==='fire'?0:1,c:C[i%C.length],a:.9})}if(e.big)st.sh(.6);await w(e.big?.3:.12);break}
      case'tongue':{c.play('tongue');await w(.14);A.play(e.rope?'whoosh':'splat',{r:1.2});const m=ink(new T.Mesh(new T.CylinderGeometry(e.rope?.035:.07,e.rope?.035:.09,1,8),toon({color:e.rope?0xb8793a:0xff6a9a})));st.fxG.add(m);const L=Math.abs(e.x-ox)+Math.abs(e.y-oy);const set=k=>{const l=Math.max(.05,L*k);m.scale.y=l;m.position.set(v.g.position.x+DX[e.d]*l/2,.85,v.g.position.z+DY[e.d]*l/2);m.rotation.set(DY[e.d]?Math.PI/2:0,0,DX[e.d]?Math.PI/2:0)};await st.tw(.11,set);st.tw(.2,q=>set(1-q)).then(()=>st.fxG.remove(m));break}
      case'kick':c.play('kick');await w(.2);A.play('hit2');this.word('punch',e.x,e.y);break;
      case'shot':{c.play('cast');await w(.18);A.play(e.c==='gun'?'boom':'zap',{v:.6,r:e.c==='gun'?1.7:1});const n=Math.max(Math.abs(e.x-ox),Math.abs(e.y-oy))*5;for(let i=0;i<=n;i++){const f=i/n;st.emit({x:wx(ox+(e.x-ox)*f),y:.75,z:wz(oy+(e.y-oy)*f),l:.24,s:.34,c:e.c==='gun'?0xffe08a:i%2?0xffffff:0xc6ff3a})}await w(.08);break}
      case'boo':c.play('roar');await w(.2);A.play('boo',{v:.5,r:1.25});if(e.x!=null)st.burst(wx(e.x),.9,wz(e.y),12,{v:1.4,vy:1.2,g:-1,s:.34,c:[0x9ae4ff,0xffffff],a:.7});await w(.12);break;
      case'elec':c.play('roar');await w(.2);A.play('zap');st.burst(v.g.position.x,.7,v.g.position.z,30,{v:5,vy:1.4,g:0,l:.35,s:.3,k:1,c:[0xc6ff3a,0xffffff],dr:4});st.sh(.3);break;
      case'belly':c.play('belly');await w(.2);A.play('boing');break;
    }}
  async atk(e,v){const st=this.st,c=v.c;const k=e.a,w=x=>st.wait(x);st.focusOn?.(e.x,e.y);c.tense=0;if(!['spin','cross','diag'].includes(k))c.look(e.d);const big=FOES[v.t].boss;this.ui.intent(e.id,null);
    st.overlay('hit',e.tiles.map(([x,y])=>({x,y,c:0xff3a2a,o:.8,kind:'fill'})));
    if(k==='punch'){c.play('punch');await w(.22);A.play('hit2',{v:.6})}
    else if(k==='foul'){c.play('foul');await w(.24);A.play('whistle')}
    else if(k==='wide'||k==='both'){c.play('wide');await w(.24);A.play('whoosh')}
    else if(k==='reach'){c.play('punch',{s:.85});await w(.26);A.play('slam',{v:.7});st.sh(.25)}
    else if(k==='spin'){c.play('spin');A.play('whoosh',{r:.8});await w(.3)}
    else if(k==='charge'||k==='stampede'){c.play('roar',{s:1.5});if(big)A.play('roar');await w(.3)}
    else if(k==='shot'||k==='tongue'){c.play(k==='tongue'?'tongue':'cast');await w(.18);const t=e.tiles.at(-1);if(t){if(k==='tongue')await this.fx({k:'tongue',d:e.d,x:t[0],y:t[1]},v);else await this.proj('venom',e.x,e.y,t[0],t[1],.15,.05*e.tiles.length+.08)}}
    else if(k==='lob'){c.play('throw');await w(.28);if(e.tiles[0])await this.proj('crate',e.x,e.y,...e.tiles[0],2.4,.42);A.play('table',{v:.5})}
    else if(k==='triple'){c.play('throw');await w(.28);await Promise.all(e.tiles.map(t=>this.proj(v.t==='devil'?'fire':'trash',e.x,e.y,...t,2,.4)))}
    else if(k==='beam'||k==='cross'){c.play('cast');await w(.22);A.play(v.t==='shark'?'coin':v.t==='frost'?'ice':'zap');const C=v.t==='frost'?[0xbfefff,0xffffff]:v.t==='shark'?[0x7ddb4a,0xffd23f]:[0xff5a8a,0xffe0f0];for(const[x,y]of e.tiles)for(let i=0;i<5;i++)st.emit({x:wx(x)+(Math.random()-.5)*.5,y:.5+Math.random()*.5,z:wz(y)+(Math.random()-.5)*.5,l:.36,s:.4,k:v.t==='shark'?2:0,c:C[i%2]});st.sh(.3);await w(.12)}
    else if(k==='slam'){c.play('leap',{s:.9});await w(.3);A.play('slam');st.sh(.7);for(const[x,y]of e.tiles)st.puff(x,y,0xe8dccc,5);await w(.08)}
    else if(k==='diag'){c.play('roar');await w(.26);A.play('fire');for(const[x,y]of e.tiles)st.burst(wx(x),.3,wz(y),6,{v:1,vy:3,g:2,s:.4,c:[0xffd23f,0xff7a2a]});await w(.12)}
    st.wait(.3).then(()=>st.overlay('hit',[]))}
}
