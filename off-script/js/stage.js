// 三维舞台：场馆、单位、特效、镜头
import * as T from '../lib/three.js';
import {Char,load,toon,ink,SIZE} from './char.js';
import {PROP,TILE,cv,beltTex,hazTex,trapdoor} from './props.js';
import {VENUES} from './data.js';
const V=T.Vector3;
export const wx=x=>x-3.5,wz=y=>y-3.5;
const DXY=[[0,-1],[1,0],[0,1],[-1,0]];
const PAL={
 junk:{mat:'#d9b48a',mat2:'#cfa676',rim:'#8a4a24',apron:'#d8562a',ap2:'#2a1a18',rope:0xffb02a,sky:0x2a1712,fog:0x3a1f18,floor:0x4a2e22,key:0xffd9a8,hemi:0xffb070,ground:0x40202a,crowd:[0xc4572e,0x8a5a3a,0x6f7d4a,0x9c3f4a,0xb8893a],bd:.52,spot:0xffb060},
 swamp:{mat:'#a9c49a',mat2:'#9ab88b',rim:'#4a3a24',apron:'#3f7a4a',ap2:'#132420',rope:0x9dff6a,sky:0x0a1f1c,fog:0x123028,floor:0x1c4a3a,key:0xe6ffd0,hemi:0x90e0a0,ground:0x14302c,crowd:[0x4f8a4a,0x6a5a8a,0x3f6f70,0x8a7a3a,0x7a4a6a],bd:.36,spot:0xb8ff9a},
 ice:{mat:'#cfe2f2',mat2:'#bdd6ea',rim:'#3b5f94',apron:'#2f6fc4',ap2:'#122044',rope:0x5ad8ff,sky:0x0c1a38,fog:0x1c3668,floor:0x5a90c4,key:0xf0f8ff,hemi:0x9cc8ff,ground:0x24406c,crowd:[0x4a78b8,0x7a5ab0,0xb04a5a,0x3f8f9a,0x8a92b0],bd:.42,spot:0xa8e4ff},
 hell:{mat:'#f0c49a',mat2:'#e6b488',rim:'#7a3428',apron:'#d8402a',ap2:'#ffc24a',rope:0xffd24a,sky:0x5a2a3c,fog:0x8a4a44,floor:0x7a3a2c,key:0xfff0d0,hemi:0xffc090,ground:0x7a4030,crowd:[0xd8503a,0x3aa08a,0xf0a03a,0x8a4a9a,0x5a9ad0],bd:.7,spot:0xffc07a},
 dome:{mat:'#d9cdea',mat2:'#cbbce2',rim:'#b8862a',apron:'#5a3aa8',ap2:'#120c28',rope:0xffd23f,sky:0x0e0820,fog:0x261650,floor:0x33206a,key:0xfff2dc,hemi:0xb8a0ff,ground:0x2a1850,crowd:[0x6a4ab8,0xb84a9a,0x4a6ab8,0xb8903a,0x8a4ad0],bd:.55,spot:0xffe08a},
};
export const FX_WORD={punch:['POW!','WHAM!','BAM!','THWACK!'],slam:['SLAM!','BOOM!','KRAK!'],table:['CRASH!','SMASH!'],bump:['BONK!','CLONK!'],out:['RING OUT!'],zap:['ZAP!'],boom:['KABOOM!'],block:['CLANG!'],cancel:['HUH?']};
export class Stage{
  constructor(canvas,q=1){
    this.r=new T.WebGLRenderer({canvas,antialias:q>0,powerPreference:'high-performance'});this.r.outputColorSpace=T.SRGBColorSpace;this.r.shadowMap.enabled=q>0;this.r.shadowMap.type=T.PCFSoftShadowMap;this.q=q;
    this.s=new T.Scene();this.cam=new T.PerspectiveCamera(30,1,.1,120);this.t=0;this.units=new Map();this.speed=1;this.shake=0;this.hype=0;this.slow=1;
    this.yaw=0;this.pitch=.82;this.zoom=1;this.focus=new V(0,0,0);this.camOff=new V();this.punch=0;
    this.hemi=new T.HemisphereLight(0xffffff,0x404060,1.25);this.key=new T.DirectionalLight(0xffffff,2.15);this.key.position.set(-5,12,6);this.key.castShadow=true;const c=this.key.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;c.far=30;this.key.shadow.mapSize.set(2048,2048);this.key.shadow.bias=-.0008;this.key.shadow.normalBias=.03;this.rim=new T.DirectionalLight(0xffffff,1.1);this.rim.position.set(6,7,-8);
    this.s.add(this.hemi,this.key,this.rim);
    this.world=new T.Group();this.actors=new T.Group();this.over=new T.Group();this.tilesG=new T.Group();this.fxG=new T.Group();this.s.add(this.world,this.tilesG,this.over,this.actors,this.fxG);
    this.initParticles();this.ray=new T.Raycaster();this.plane=new T.Plane(new V(0,1,0),0);
    this.tweens=[];this.mk={};this.resize();
  }
  resize(){const w=innerWidth,h=innerHeight;this.w=w;this.h=h;this.r.setPixelRatio(Math.min(devicePixelRatio,this.q>1?2:1.6));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.fit()}
  // 让擂台落在界面留给它的那块区域里
  fit(){const p=this.pad||{l:0,r:0,t:0,b:0};const w=this.w,h=this.h,aw=w-p.l-p.r,ah=h-p.t-p.b;const need=9.2,tan=Math.tan(this.cam.fov*Math.PI/360);
    const dW=need/2/(tan*(aw/h)),dH=(8.4*Math.sin(this.pitch)+1.2)/2/(tan*(ah/h));this.dist=Math.max(dW,dH)*1.0+1.2;if(this.s.fog){this.s.fog.near=this.dist+6;this.s.fog.far=this.dist+34}this.cam.setViewOffset(w,h,-(p.l-p.r)/2,-(p.t-p.b)/2,w,h);this.cam.updateProjectionMatrix()}
  clear(g){while(g.children.length){const o=g.children.pop();o.parent=null}}
  build(S){
    this.venue=S.venue;const P=this.P=PAL[S.venue];this.clear(this.world);this.clear(this.actors);this.clear(this.over);this.clear(this.tilesG);this.units.clear();this.spk=null;this.tileM=new Map();this.anim=[];
    this.s.background=new T.Color(P.sky);this.s.fog=new T.Fog(P.fog,20,52);this.hemi.color.set(P.hemi).lerp(new T.Color(0xffffff),.45);this.hemi.groundColor.set(P.ground);this.key.color.set(P.key);this.rim.color.set(P.spot);
    this.ring(S,P);this.arena(S,P);this.S=S;this.fit();
  }
  ring(S,P){
    const W=this.world,N=1024;
    const mat=cv(N,N,c=>{const u=N/8;for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)&1?P.mat:P.mat2;c.fillRect(x*u,y*u,u,u)}
      c.save();c.translate(N/2,N/2);c.globalAlpha=.16;c.fillStyle=P.ap2;c.beginPath();c.arc(0,0,N*.3,0,7);c.arc(0,0,N*.265,0,7,true);c.fill();c.rotate(-.12);c.font='900 118px "Bangers","Impact",sans-serif';c.textAlign='center';c.fillText('OFF SCRIPT',0,42);c.restore();
      c.globalAlpha=.10;c.fillStyle='#3a1f28';for(let i=0;i<46;i++){c.beginPath();c.ellipse((i*397)%N,(i*661)%N,8+(i*7)%26,5+(i*5)%14,i,0,7);c.fill()}c.globalAlpha=1;
      c.strokeStyle='rgba(40,20,40,.26)';c.lineWidth=3;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*u,0);c.lineTo(i*u,N);c.moveTo(0,i*u);c.lineTo(N,i*u);c.stroke()}});
    const top=new T.Mesh(new T.PlaneGeometry(8,8),toon({map:mat}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;W.add(top);
    const base=new T.Mesh(new T.BoxGeometry(8.7,.22,8.7),toon({color:P.rim}));base.position.y=-.125;base.receiveShadow=true;W.add(ink(base,.03));
    const ap=cv(1024,128,(c,w,h)=>{c.fillStyle=P.apron;c.fillRect(0,0,w,h);c.fillStyle=P.ap2;for(let i=-1;i<18;i++){c.beginPath();c.moveTo(i*64,h);c.lineTo(i*64+32,h);c.lineTo(i*64+64,h*.72);c.lineTo(i*64+32,h*.72);c.fill()}c.fillStyle='#fff6e0';c.strokeStyle=P.ap2;c.lineWidth=10;c.font='900 66px "Bangers","Impact",sans-serif';c.textAlign='center';for(const x of[170,512,854]){c.strokeText('OFF SCRIPT',x,74);c.fillText('OFF SCRIPT',x,74)}});
    for(let d=0;d<4;d++){const a=new T.Mesh(new T.PlaneGeometry(8.6,1.05),toon({map:ap}));a.position.set(DXY[d][0]*4.31,-.75,DXY[d][1]*4.31);a.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];W.add(a)}
    const post=(x,z,h=1.12,c=0xe8e4f0,r=.075)=>{const p=new T.Mesh(new T.CylinderGeometry(r,r,h,10),toon({color:c}));p.position.set(x,h/2,z);p.castShadow=true;W.add(ink(p,.016));return p};
    for(const x of[-4.13,4.13])for(const z of[-4.13,4.13]){post(x,z,1.25,P.apron,.1);const b=new T.Mesh(new T.SphereGeometry(.13,12,8),toon({color:P.rope}));b.position.set(x,1.3,z);W.add(ink(b))}
    this.ropes=[];this.gapM=[];
    const chev=this.chev||(this.chev=cv(128,128,c=>{c.strokeStyle='#120c18';c.lineWidth=34;c.lineJoin='round';const f=()=>{c.beginPath();c.moveTo(24,40);c.lineTo(64,92);c.lineTo(104,40);c.stroke()};f();c.strokeStyle='#ffd23f';c.lineWidth=18;f()}));
    const stripe=this.stripe||(this.stripe=cv(128,32,c=>{for(let i=-1;i<6;i++){c.fillStyle=i&1?'#120c18':'#ffd23f';c.beginPath();c.moveTo(i*26,32);c.lineTo(i*26+26,32);c.lineTo(i*26+52,0);c.lineTo(i*26+26,0);c.fill()}}));
    ['N','E','S','W'].forEach((k,d)=>{for(let i=0;i<8;i++){const e=S.edges[k][i],[ex,ey]=DXY[d];const cx=d%2?ex*4.13:wx(i),cz=d%2?wz(i):ey*4.13;const g=new T.Group();g.position.set(cx,0,cz);g.rotation.y=d%2?Math.PI/2:0;W.add(g);
      if(e==='r'||e==='e'){const col=e==='e'?0xfff04a:P.rope;[.34,.62,.9].forEach((h,j)=>{const m=new T.Mesh(new T.CylinderGeometry(.03,.03,1.04,6),e==='e'?new T.MeshBasicMaterial({color:j%2?0xffffff:col}):toon({color:j===1?0xf6f0ff:col}));m.rotation.z=Math.PI/2;m.position.y=h;m.castShadow=true;g.add(ink(m,.011));this.ropes.push({m,d,i,j,e,v:0,x:0})})}
      else if(e==='w'){for(let j=0;j<5;j++){const m=new T.Mesh(new T.BoxGeometry(.05,1,.05),toon({color:0x9aa0b4}));m.position.set(-.42+j*.21,.5,0);g.add(ink(m,.01))}for(const h of[.12,.94]){const m=new T.Mesh(new T.BoxGeometry(1.02,.09,.08),toon({color:0xffc93a}));m.position.y=h;g.add(ink(m,.012))}}
      else{const p=new T.Mesh(new T.PlaneGeometry(1,.24),new T.MeshBasicMaterial({map:stripe}));p.rotation.x=-Math.PI/2;p.rotation.z=0;p.position.set(0,.005,0);g.add(p);const a=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map:chev,transparent:true,depthWrite:false}));a.rotation.x=-Math.PI/2;a.rotation.z=[Math.PI,Math.PI/2,0,-Math.PI/2][d]-(d%2?Math.PI/2:0);const h=new T.Group();h.position.set(cx+ex*.52,.02,cz+ey*.52);a.rotation.z=[Math.PI,Math.PI/2,0,-Math.PI/2][d];h.add(a);W.add(h);this.gapM.push({h,ex,ey,bx:cx+ex*.5,bz:cz+ey*.5});
        for(const s of[-1,1]){const n=S.edges[k][i+s];if(n!=='o'&&i+s>=0&&i+s<8){post(cx+(d%2?0:s*.5),cz+(d%2?s*.5:0),1.0,0xffc93a,.055)}}}
    }});
    // 台阶边缘的灯泡
    const bulbs=[];for(let i=0;i<36;i++){const s=i%9/8*8.4-4.2,d=i/9|0;const m=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:0xfff2b0}));m.position.set(d%2?DXY[d][0]*4.37:s,-.12,d%2?s:DXY[d][1]*4.37);W.add(m);bulbs.push(m)}this.bulbs=bulbs;
  }
  arena(S,P){
    const W=this.world;
    const fl=new T.Mesh(new T.CircleGeometry(40,40),toon({map:cv(512,512,(c,w)=>{const g=c.createRadialGradient(256,256,40,256,256,256);const k=new T.Color(P.floor);g.addColorStop(0,'#'+k.clone().multiplyScalar(1.05).getHexString());g.addColorStop(.3,'#'+k.clone().multiplyScalar(.5).getHexString());g.addColorStop(1,'#'+k.clone().multiplyScalar(.12).getHexString());c.fillStyle=g;c.fillRect(0,0,w,w)})}));fl.rotation.x=-Math.PI/2;fl.position.y=-1.3;fl.receiveShadow=true;W.add(fl);
    // 背景画：取场馆原画的上半部分
    const tx=new T.TextureLoader().load(`a/i/v_${S.venue}.webp`);tx.colorSpace=T.SRGBColorSpace;tx.repeat.set(1,P.bd);tx.offset.set(0,1-P.bd);
    const bd=new T.Mesh(new T.CylinderGeometry(27,27,17,40,1,true,Math.PI-1.15,2.3),new T.MeshBasicMaterial({map:tx,side:T.BackSide,fog:false,color:0xb8b0c4}));tx.wrapS=T.RepeatWrapping;tx.repeat.x=-1;tx.offset.x=1;bd.position.set(0,5.6,4);W.add(bd);
    // 围栏
    for(let d=0;d<4;d++){const b=new T.Mesh(new T.BoxGeometry(11.4,.8,.16),toon({color:P.ap2}));b.position.set(DXY[d][0]*5.7,-.9,DXY[d][1]*5.7);b.rotation.y=d%2?Math.PI/2:0;W.add(ink(b,.03));const t=new T.Mesh(new T.BoxGeometry(11.4,.1,.24),toon({color:new T.Color(P.rope).multiplyScalar(.42)}));t.position.copy(b.position);t.position.y=-.47;t.rotation.y=b.rotation.y;W.add(ink(t,.02))}
    // 观众
    const seats=[];for(let row=0;row<8;row++){const R=6.35+row*.98,n=Math.floor(R*2.2);for(const d of[0,1,3,2]){if(d===2&&row>1)continue;for(let i=0;i<n;i++){const s=(i+.5)/n*2-1;const a=s*(R+.6),jx=Math.sin(i*12.9+row*78.2+d*3)*.16;const x=d%2?DXY[d][0]*R:a+jx,z=d%2?a+jx:DXY[d][1]*R;if(d%2&&z>R-.2)continue;seats.push([x,-1.15+row*.5*(d===2?0:1),z,Math.atan2(-x,-z)])}}}
    const n=this.q>0?seats.length:Math.floor(seats.length*.5);const uni=this.cu={t:{value:0},h:{value:.2}};
    const bob=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=uni.t;s.uniforms.uH=uni.h;s.vertexShader='uniform float uT,uH;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;float ph=instanceMatrix[3][0]*2.7+instanceMatrix[3][2]*1.9;float jp=pow(abs(sin(uT*(3.+uH*5.)+ph)),1.6);transformed.y+=jp*(.05+uH*.42);transformed.x+=sin(uT*1.7+ph)*.03;`)};return m};
    const G=new T.CapsuleGeometry(.33,.42,3,9),I=new T.InstancedMesh(G,bob(toon({})),n),EY=new T.InstancedMesh(new T.SphereGeometry(.085,7,6),bob(new T.MeshBasicMaterial({color:0xb8b0c8})),n*2),PU=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),bob(new T.MeshBasicMaterial({color:0x120c18})),n*2),HN=new T.InstancedMesh(new T.ConeGeometry(.08,.26,5),bob(toon({color:0x9a8a78})),n*2),AR=new T.InstancedMesh(new T.CapsuleGeometry(.075,.34,2,6),bob(toon({})),n*2);
    const d2=d=>.62-(d-6)*.045;const m=new T.Matrix4(),q=new T.Quaternion(),col=new T.Color(),sc=new V(),ps=new V();const up=new V(0,1,0),q2=new T.Quaternion(),ex=new T.Euler();
    for(let i=0;i<n;i++){const[x,y,z,a]=seats[this.q>0?i:i*2];const r=k=>{const s=Math.sin(i*127.1+k*311.7)*43758.5;return s-Math.floor(s)};const w=.85+r(1)*.5,h=.8+r(2)*.55;q.setFromAxisAngle(up,a);
      const dist=Math.hypot(x,z);const dim=Math.max(.16,d2(dist));
      col.set(P.crowd[Math.floor(r(3)*P.crowd.length)]).multiplyScalar(dim*(.8+r(4)*.4));I.setMatrixAt(i,m.compose(ps.set(x,y+.35*h,z),q,sc.set(w,h,w)));I.setColorAt(i,col);
      const one=r(5)<.25;for(const s of[0,1]){const k=i*2+s,ox=one?0:(s?.12:-.12),es=one?(s?0:1.7):1+r(6)*.4;const f=new V(ox*w,.6*h,.3*w).applyQuaternion(q);EY.setMatrixAt(k,m.compose(ps.set(x+f.x,y+f.y,z+f.z),q,sc.setScalar(es*.95)));const f2=new V(ox*w,.6*h,(.3+.06*es)*w).applyQuaternion(q);PU.setMatrixAt(k,m.compose(ps.set(x+f2.x,y+f2.y,z+f2.z),q,sc.setScalar(es)));
        const hs=r(7)<.55?.7+r(8)*.8:0;const f3=new V((s?.2:-.2)*w,.92*h,0).applyQuaternion(q);ex.set(0,a,s?-.35:.35);HN.setMatrixAt(k,m.compose(ps.set(x+f3.x,y+f3.y,z+f3.z),q2.setFromEuler(ex),sc.setScalar(hs)));
        const f4=new V((s?.42:-.42)*w,.62*h,.04).applyQuaternion(q);const raised=r(9+s)<.6;ex.set(0,a,(s?-1:1)*(raised?.45:2.4));AR.setMatrixAt(k,m.compose(ps.set(x+f4.x,y+f4.y-(raised?0:.3),z+f4.z),q2.setFromEuler(ex),sc.setScalar(1)));AR.setColorAt(k,col)}}
    I.castShadow=false;for(const o of[I,EY,PU,HN,AR]){o.frustumCulled=false;W.add(o)}
    // 应援牌
    const sg=['MOE!','OFF SCRIPT','RING OUT!','LET EM WIN','BOO SHARK','YETI HUGS','SAPO #1','TABLES!','GO JOBBERS','HI MOM'];for(let i=0;i<10;i++){const[x,y,z,a]=seats[(i*53+17)%n];const t=cv(256,128,c=>{c.fillStyle=['#fff6e0','#ffd23f','#ff8ad0','#8fe8ff'][i%4];c.fillRect(0,0,256,128);c.lineWidth=12;c.strokeStyle='#120c18';c.strokeRect(0,0,256,128);c.fillStyle='#120c18';c.font='900 '+(sg[i].length>7?44:62)+'px "Bangers","Impact",sans-serif';c.textAlign='center';c.fillText(sg[i],128,84)});const p=new T.Mesh(new T.PlaneGeometry(1.25,.62),new T.MeshBasicMaterial({map:t,color:0x9a92a8}));p.position.set(x,y+1.55,z);p.rotation.y=a;W.add(p);this.anim.push(k=>{p.position.y=y+1.5+Math.sin(k*3+i)*.1*(1+this.hype*.2);p.rotation.z=Math.sin(k*2.3+i*2)*.12})}
    // 灯架和光柱
    const beamT=cv(64,256,c=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,256)});this.beams=[];
    for(let i=0;i<6;i++){const g=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.18,1.7,14,18,1,true),new T.MeshBasicMaterial({map:beamT,color:P.spot,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));c.position.y=-7;g.add(c);g.position.set(-10+i*4,11,-9-Math.abs(i-2.5)*.8);W.add(g);this.beams.push({g,c,i})}
    // 场馆特色
    if(S.venue==='junk')for(let i=0;i<9;i++){const g=new T.Group();const cs=[0xb84a2e,0x3f7a8a,0xc4a03a,0x6a6a72,0x8a3a5a];for(let j=0;j<3+i%3;j++){const b=new T.Mesh(new T.BoxGeometry(2.2,.6,1.1),toon({color:cs[(i+j*2)%5]}));b.position.set(Math.sin(i+j)*.2,.3+j*.62,0);b.rotation.y=Math.sin(i*3+j*5)*.2;g.add(ink(b,.03))}const a=-1.45+i*.36;g.position.set(Math.sin(a)*17.5,1.7,-Math.cos(a)*17.5+1.5);g.rotation.y=-a;W.add(g)}
    if(S.venue==='ice')for(let i=0;i<16;i++){const m=new T.Mesh(new T.ConeGeometry(.5+i%3*.25,2.4+i%4,5),toon({color:0xa8e4ff}));const a=-1.5+i*.2;m.position.set(Math.sin(a)*16.6,3.4+(i%4)*.5,-Math.cos(a)*16.6+1);W.add(ink(m,.03))}
    if(S.venue==='hell'){for(let i=0;i<7;i++){const a=-1.4+i*.47,x=Math.sin(a)*16.4,z=-Math.cos(a)*16.4+1,g=new T.Group();g.position.set(x,6.2,z);const b=new T.Mesh(this.chiliGeo||(this.chiliGeo=(()=>{const p=new T.CatmullRomCurve3([[0,1.25,0],[.05,.6,0],[-.05,-.3,0],[.35,-1.2,0],[.95,-1.6,0]].map(v=>new T.Vector3(...v))),G=new T.TubeGeometry(p,20,1,12,false),P=G.attributes.position,c=new T.Vector3();for(let j=0;j<=20;j++){const u=j/20,r=u<.12?.45+u*2.4:.74*Math.pow(1-(u-.12)/.88,.62)+.02;p.getPointAt(u,c);for(let k=0;k<=12;k++){const n=j*13+k;P.setXYZ(n,c.x+(P.getX(n)-c.x)*r,c.y+(P.getY(n)-c.y)*r,(P.getZ(n))*r)}}G.computeVertexNormals();return G})()),toon({color:i%2?0xe8321e:0xff8a1e}));g.add(ink(b,.05));const h=new T.Mesh(new T.CylinderGeometry(.1,.42,.7,8),toon({color:0x4fa03a}));h.position.y=1.5;g.add(ink(h,.04));const r=new T.Mesh(new T.CylinderGeometry(.03,.03,4.6,4),new T.MeshBasicMaterial({color:0x3a1a20}));r.position.set(.2,-3.6,0);g.add(r);W.add(g);this.anim.push(k=>{g.rotation.z=Math.sin(k*.9+i*1.7)*.1;g.position.y=6.2+Math.sin(k*1.3+i)*.16})}
      const bulb=new T.SphereGeometry(.13,8,6),bm=[0xffe07a,0xff7a4a,0x7ae0c8].map(c=>new T.MeshBasicMaterial({color:c}));for(let i=0;i<48;i++){const a=-1.42+i/47*2.84,q=(i%8)/8,m=new T.Mesh(bulb,bm[i%3]);m.position.set(Math.sin(a)*14.2,7.1-Math.sin(q*Math.PI)*.8,-Math.cos(a)*14.2+1);W.add(m)}}
    if(S.venue==='swamp'){for(let i=0;i<26;i++){const a=-1.5+i*.12;const m=new T.Mesh(new T.SphereGeometry(.11,8,6),new T.MeshBasicMaterial({color:[0xffe08a,0xff8a6a,0x9affc0][i%3]}));m.position.set(Math.sin(a)*14.5,5.8-Math.abs(Math.sin(i*.52))*1.0,-Math.cos(a)*14.5);W.add(m)}}
    if(S.venue==='dome')for(let i=0;i<8;i++){const a=-1.47+i*.42;const m=new T.Mesh(new T.CylinderGeometry(.4,.4,7,10),toon({color:0xe0a83a}));m.position.set(Math.sin(a)*17,3.4,-Math.cos(a)*17+1);W.add(ink(m,.03))}
    this.weather=S.venue;
  }
  // ---- 粒子 ----
  initParticles(){const n=this.pn=500;this.pd=Array.from({length:n},()=>({l:0}));const g=this.pg=new T.BufferGeometry();this.pp=new Float32Array(n*3);this.pc=new Float32Array(n*4);this.ps=new Float32Array(n*2);g.setAttribute('position',new T.BufferAttribute(this.pp,3));g.setAttribute('aC',new T.BufferAttribute(this.pc,4));g.setAttribute('aS',new T.BufferAttribute(this.ps,2));
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:1}},vertexShader:'attribute vec4 aC;attribute vec2 aS;varying vec4 vC;varying float vK;uniform float uH;void main(){vC=aC;vK=aS.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aS.x*uH/-p.z;}',fragmentShader:'varying vec4 vC;varying float vK;void main(){vec2 u=gl_PointCoord-.5;float r=length(u);float a;vec3 c=vC.rgb;if(vK<.5){if(r>.5)discard;c=mix(c,c*.72,step(.36,r));a=1.;}else if(vK<1.5){float an=atan(u.y,u.x);float s=.28+.2*step(0.,sin(an*5.));if(r>s)discard;a=1.;}else if(vK<2.5){if(abs(u.x)>.4||abs(u.y)>.2)discard;a=1.;}else{a=smoothstep(.5,.0,r);}gl_FragColor=vec4(c,vC.a*a);\n#include <colorspace_fragment>\n}'});this.pm=m;this.points=new T.Points(g,m);this.points.frustumCulled=false;this.s.add(this.points);this.pi=0;this.tc=new T.Color()}
  emit(o){const p=this.pd[this.pi=(this.pi+1)%this.pn];Object.assign(p,{x:0,y:.5,z:0,vx:0,vy:0,vz:0,g:0,l:.6,m:.6,s:.2,s2:0,k:0,c:0xffffff,a:1,dr:0},o);p.m=p.l;this.tc.set(p.c);p.r=this.tc.r;p.gg=this.tc.g;p.b=this.tc.b}
  burst(x,y,z,n,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(o.v||3)*(.4+Math.random()*.8);this.emit({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:(o.vy??2.5)*(.4+Math.random()),g:o.g??8,l:(o.l||.6)*(.6+Math.random()*.7),s:(o.s||.2)*(.6+Math.random()*.8),s2:o.s2??0,k:o.k||0,c:Array.isArray(o.c)?o.c[Math.floor(Math.random()*o.c.length)]:o.c,a:o.a??1,dr:o.dr||0})}}
  tickP(dt){const P=this.pd;for(let i=0;i<this.pn;i++){const p=P[i];if(p.l<=0){this.ps[i*2]=0;continue}p.l-=dt;p.vy-=p.g*dt;const d=1-p.dr*dt;p.vx*=d;p.vy*=p.dr?d:1;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g>0&&p.y<.03&&Math.abs(p.x)<4.3&&Math.abs(p.z)<4.3&&p.vy<0){p.vy*=-.35;p.y=.03;p.vx*=.6;p.vz*=.6}const k=Math.max(0,p.l/p.m);this.pp.set([p.x,p.y,p.z],i*3);this.pc.set([p.r,p.gg,p.b,p.a*Math.min(1,k*2.4)],i*4);this.ps[i*2]=Math.max(0,p.s2+(p.s-p.s2)*k);this.ps[i*2+1]=p.k}
    this.pm.uniforms.uH.value=this.h*this.r.getPixelRatio()/(2*Math.tan(this.cam.fov*Math.PI/360));for(const k of['position','aC','aS'])this.pg.attributes[k].needsUpdate=true}
  // ---- 单位 ----
  async preload(ts){await Promise.all([...new Set(ts)].map(load))}
  async addU(u,opt={}){
    if(this.units.has(u.id))return this.units.get(u.id);
    let v;if(u.k==='obj'){const g=PROP[u.t]();v={k:'obj',t:u.t,g,hp:u.hp};if(u.t==='cam'||u.t==='vip')g.rotation.y=u.t==='vip'?0:u.x<4?.7:-.7}
    else{const c=new Char(u.t,await load(u.t));v={k:u.k,t:u.t,c,g:c.g,hp:u.hp};c.look(u.k==='hero'?0:2);c.yaw=c.face;
      const sh=new T.Mesh(new T.CircleGeometry(.36,20),new T.MeshBasicMaterial({color:u.k==='hero'?0x2ee6ff:0x120c18,transparent:true,opacity:u.k==='hero'?.5:.25,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;c.g.add(sh);v.sh=sh;if(u.champ)c.crown=1}
    v.id=u.id;v.g.position.set(wx(u.x),0,wz(u.y));this.units.set(u.id,v);this.actors.add(v.g);
    if(opt.drop){v.g.position.y=6;await this.tw(.32,k=>v.g.position.y=6*(1-k*k));this.sh(.25);this.puff(u.x,u.y)}
    else if(opt.pop){v.g.scale.setScalar(.01);this.tw(.25,k=>v.g.scale.setScalar(Math.min(1,k*1.0)+Math.sin(k*Math.PI)*.25))}
    return v}
  drop(id){const v=this.units.get(id);if(v){this.actors.remove(v.g);this.units.delete(id)}}
  sync(S){ // 逻辑与画面对齐
    this.S=S;const ids=new Set(S.units.map(u=>u.id));for(const id of[...this.units.keys()])if(!ids.has(id))this.drop(id);
    for(const u of S.units){const v=this.units.get(u.id);if(!v){this.addU(u);continue}v.g.position.set(wx(u.x),0,wz(u.y));v.g.scale.setScalar(1);v.g.rotation.set(0,v.k==='obj'?v.g.rotation.y:0,0);v.hp=u.hp;if(v.c){v.c.setLoop(null);v.c.air=0;v.c.dim=u.k==='hero'&&u.acted}}
    this.syncTiles(S);this.faceAll(S)}
  faceAll(S){for(const u of S.units){const v=this.units.get(u.id);if(!v?.c)continue;if(u.k==='foe'&&u.it&&!['spin','cross','diag'].includes(u.it.a)){v.c.look(u.it.d);v.c.tense=1}else{v.c.tense=u.k==='foe'&&!!u.it;let b=null,bd=99;for(const w of S.units)if(w.k!=='obj'&&w.k!==u.k){const d=Math.abs(w.x-u.x)+Math.abs(w.y-u.y);if(d<bd){bd=d;b=w}}if(b)v.c.face=Math.atan2(b.x-u.x,b.y-u.y)}}}
  syncTiles(S){for(let i=0;i<64;i++){const t=S.tiles[i],o=this.tileM.get(i);if((o?.t||'.')===t)continue;if(o){this.tilesG.remove(o.g);this.tileM.delete(i)}if(t==='.')continue;this.setTile(i%8,i>>3,t)}
    this.mark('haz',S.haz.map(h=>[h.x,h.y]),hazTex,.02);
    if(S.belt)this.mark('belt',[[S.belt.x,S.belt.y]],beltTex,.016);
    const k=S.spawn.map(s=>s.x+','+s.y).join();if(k!==this.spk){this.spk=k;(this.spG||[]).forEach(g=>this.over.remove(g));this.spG=S.spawn.map(s=>{const g=trapdoor();g.position.set(wx(s.x),.022,wz(s.y));this.over.add(g);return g})}}
  mark(n,L,tex,y){const k=L.join('|');if(this.mk[n]?.k===k&&this.mk[n].g.parent)return;if(this.mk[n])this.over.remove(this.mk[n].g);const g=new T.Group();for(const[x,z]of L){const m=new T.Mesh(new T.PlaneGeometry(.94,.94),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(wx(x),y,wz(z));g.add(m)}this.over.add(g);this.mk[n]={k,g}}
  setTile(x,y,t){const i=y*8+x,o=this.tileM.get(i);if(o){this.tilesG.remove(o.g);this.tileM.delete(i)}if(t==='.')return;const g=new T.Group();g.position.set(wx(x),0,wz(y));const tex=t==='g'&&this.venue==='swamp'&&!this.pinkGoo?.has(i)?TILE.gs:TILE[t];
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.y=.008;m.renderOrder=1;g.add(m);
    if(t==='f')for(let k=0;k<4;k++){const f=new T.Mesh(new T.ConeGeometry(.13,.5,6),new T.MeshBasicMaterial({color:k%2?0xffd23f:0xff7a2a,transparent:true,opacity:.9}));f.position.set(Math.cos(k*1.57+.6)*.24,.22,Math.sin(k*1.57+.6)*.24);f.userData.k=k+i;g.add(f)}
    if(t==='s')for(let k=0;k<5;k++){const f=new T.Mesh(new T.SphereGeometry(.24,10,8),toon({color:0xcfc8de,transparent:true,opacity:.75}));f.position.set(Math.cos(k*1.26)*.24,.3+k%2*.24,Math.sin(k*1.26)*.24);f.userData.k=k;g.add(f)}
    this.tilesG.add(g);this.tileM.set(i,{t,g})}
  // ---- 标示层 ----
  overlay(name,items){ // items:[{x,y,c,o,kind,d}]
    this.ov=this.ov||{};let G=this.ov[name];if(!G||!G.parent){G=this.ov[name]=new T.Group();this.over.add(G);G.pool=[]}
    const P=G.pool;items.forEach((it,i)=>{let m=P[i];if(!m){m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.rotation.x=-Math.PI/2;m.rotation.order='YXZ';P.push(m);G.add(m)}
      m.visible=true;m.material.map=this.ovTex(it.kind||'fill');m.material.color.set(it.c);m.material.opacity=it.o??.5;m.material.depthTest=!it.top;m.material.needsUpdate=true;const s=it.s||.96;m.scale.set(s,s*(it.len||1),1);m.position.set(wx(it.x),it.h||.03,wz(it.y));m.rotation.y=it.d!=null?[0,-Math.PI/2,Math.PI,Math.PI/2][it.d]:0;m.renderOrder=it.ro||3;m.userData=it});
    for(let i=items.length;i<P.length;i++)P[i].visible=false}
  ovTex(k){this.ot=this.ot||{};if(this.ot[k])return this.ot[k];return this.ot[k]=cv(128,128,c=>{c.fillStyle=c.strokeStyle='#fff';if(k==='fill'){c.globalAlpha=.55;c.beginPath();c.roundRect(5,5,118,118,16);c.fill();c.globalAlpha=1;c.lineWidth=7;c.stroke()}
    if(k==='danger'){c.save();c.beginPath();c.roundRect(3,3,122,122,10);c.clip();c.globalAlpha=.42;c.fillRect(0,0,128,128);c.globalAlpha=.75;c.lineWidth=11;for(let i=-128;i<256;i+=32){c.beginPath();c.moveTo(i,128);c.lineTo(i+128,0);c.stroke()}c.restore();c.lineWidth=8;c.beginPath();c.roundRect(5,5,118,118,10);c.stroke()}
    if(k==='dot'){c.beginPath();c.arc(64,64,17,0,7);c.fill()}
    if(k==='ring'){c.lineWidth=12;c.beginPath();c.arc(64,64,50,0,7);c.stroke();c.lineWidth=4;c.beginPath();c.arc(64,64,38,0,7);c.stroke()}
    if(k==='corner'){c.lineWidth=13;for(const[a,b]of[[8,8],[120,8],[8,120],[120,120]]){const s=a<64?1:-1,t=b<64?1:-1;c.beginPath();c.moveTo(a+s*34,b);c.lineTo(a,b);c.lineTo(a,b+t*34);c.stroke()}}
    if(k==='arrow'){c.fillStyle='#120c18';const A=g=>{c.beginPath();c.moveTo(64,14-g);c.lineTo(104+g,64+g*.6);c.lineTo(80+g*.6,64+g*.6);c.lineTo(80+g*.6,114+g);c.lineTo(48-g*.6,114+g);c.lineTo(48-g*.6,64+g*.6);c.lineTo(24-g,64+g*.6);c.closePath();c.fill()};A(7);c.fillStyle='#fff';A(0)}})}
  pickTile(cx,cy){const p=new T.Vector2(cx/this.w*2-1,-(cy/this.h*2-1));this.ray.setFromCamera(p,this.cam);
    const o=this.ray.ray.intersectPlane(this.plane,new V());if(!o)return null;const x=Math.floor(o.x+4),y=Math.floor(o.z+4);
    // 优先点到角色身上
    let best=null,bd=1e9;for(const v of this.units.values()){const h=v.c?v.c.size:.8;for(const f of[.35,.7]){const q=this.proj(v.g.position.x,h*f,v.g.position.z);const r=this.unitPx()*(v.c?v.c.size>1.55?.42:.33:.3);const own=Math.round(v.g.position.x+3.5)===x&&Math.round(v.g.position.z+3.5)===y;const d=Math.hypot(q.x-cx,q.y-cy);if(d<r*(own?1.2:.72)&&d<bd){bd=d;best=v}}}
    const res=x>=0&&y>=0&&x<8&&y<8?{x,y,c:Math.hypot(o.x+3.5-x,o.z+3.5-y)<.36}:null;if(best){const bx=Math.round(best.g.position.x+3.5),by=Math.round(best.g.position.z+3.5);return{x:bx,y:by,id:best.id,floor:res}}if(res)return{...res,floor:res};return x>=-1&&y>=-1&&x<=8&&y<=8?{x,y,off:1}:null}
  unitPx(){const a=this.proj(0,0,0),b=this.proj(1,0,0);return Math.hypot(a.x-b.x,a.y-b.y)}
  proj(x,y,z){const v=this._v||(this._v=new V());v.set(x,y,z).project(this.cam);return{x:(v.x+1)/2*this.w,y:(1-v.y)/2*this.h}}
  // ---- 动效工具 ----
  tw(d,f,e){return new Promise(r=>{this.tweens.push({t:0,d:d,f,r,e})})}
  wait(d){return this.tw(d,()=>{})}
  sh(a){this.shake=Math.min(1,this.shake+a)}
  puff(x,y,c=0xe8dccc,n=8){this.burst(wx(x),.1,wz(y),n,{v:1.8,vy:.7,g:0,l:.45,s:.34,s2:.05,c,a:.8,dr:3})}
  stars(x,y,n=7,h=.8){this.burst(wx(x),h,wz(y),n,{v:3,vy:3,g:9,l:.55,s:.26,k:1,c:[0xffe14a,0xffffff,0xff9a3a]})}
  confetti(n=80){for(let i=0;i<n;i++)this.emit({x:(Math.random()-.5)*9,y:5+Math.random()*3,z:(Math.random()-.5)*8,vx:(Math.random()-.5)*1.5,vy:-.6,vz:(Math.random()-.5)*1.5,g:1.1,l:2.8+Math.random()*1.6,s:.17,s2:.12,k:2,c:[0xff3fa8,0xffd23f,0x2ee6ff,0x7ddb4a,0xffffff][i%5],dr:.4})}
  pyro(){for(const x of[-4.9,4.9])for(const z of[-4.9,0,4.9])for(let i=0;i<16;i++)this.emit({x,y:-.6,z,vx:(Math.random()-.5)*1.2,vz:(Math.random()-.5)*1.2,vy:6+Math.random()*4,g:7,l:.9+Math.random()*.5,s:.2,k:1,c:[0xffe08a,0xffffff,this.P.rope][i%3]})}
  ropeHit(d,x,y){const i=d%2?y:x;for(const r of this.ropes)if(r.d===d){const k=Math.abs(r.i-i);if(k<3)r.v+=(3.2-k)*2.1}}
  render(dt){
    dt=Math.min(dt,.05);this.t+=dt;const t=this.t;const g=dt*this.speed*this.slow;
    for(let i=this.tweens.length-1;i>=0;i--){const w=this.tweens[i];w.t+=g;const k=Math.min(1,w.t/w.d);w.f(k);if(k>=1){this.tweens.splice(i,1);w.r()}}
    for(const v of this.units.values()){if(v.c){v.c.glow=v.c.hl?[.12+.08*Math.sin(t*7),.12+.08*Math.sin(t*7),.02]:null;v.c.update(g,t);if(v.c.dim){for(const m of v.c.mats)m.color.setScalar(.55)}else for(const m of v.c.mats)m.color.setScalar(1)}
      else{const u=v.g.userData;if(u.spark){u.spark.scale.setScalar(1+Math.sin(t*30)*.4);if(Math.random()<.2)this.emit({x:v.g.position.x+.07,y:.8,z:v.g.position.z,vy:1.6,vx:(Math.random()-.5)*1.4,g:4,l:.3,s:.12,k:1,c:0xffd23f})}if(u.light)u.light.visible=Math.sin(t*5)>-.4;if(u.head&&v.hp<=1&&Math.random()<.12)this.emit({x:v.g.position.x,y:1,z:v.g.position.z,vy:.9,g:0,l:.9,s:.15,s2:.4,c:0x555066,a:.6})}}
    for(const[,o]of this.tileM){if(o.t==='f')o.g.children.forEach(f=>{if(f.userData.k!=null){f.scale.y=.8+Math.sin(t*11+f.userData.k*2)*.3;f.scale.x=f.scale.z=.9+Math.sin(t*8+f.userData.k)*.15}});if(o.t==='s')o.g.children.forEach(f=>{if(f.userData.k!=null)f.position.y=.3+Math.sin(t*1.6+f.userData.k)*.12})}
    for(const r of this.ropes||[]){r.v+=(-r.x*190-r.v*7)*g;r.x+=r.v*g;const o=r.x*.05;r.m.position.z=(r.d===0?-o:r.d===2?o:r.d===1?o:-o);if(r.e==='e'&&Math.random()<.004)this.emit({x:r.d%2?DXY[r.d][0]*4.13:wx(r.i),y:.34+r.j*.28,z:r.d%2?wz(r.i):DXY[r.d][1]*4.13,vx:(Math.random()-.5)*2,vy:1,vz:(Math.random()-.5)*2,g:4,l:.25,s:.2,k:1,c:0xfff8a0})}
    for(const m of this.gapM||[]){const k=(t*1.1)%1;m.h.position.x=m.bx+m.ex*k*.3;m.h.position.z=m.bz+m.ey*k*.3;m.h.children[0].material.opacity=Math.sin(k*Math.PI)}
    (this.bulbs||[]).forEach((b,i)=>b.material.color.setHex((Math.floor(t*4)+i)%3?0x8a6a3a:0xfff6c8));
    this.over.children.forEach(o=>{});for(const n of['haz'])if(this.mk[n])this.mk[n].g.children.forEach(m=>m.material.opacity=.7+Math.sin(t*6)*.3);(this.spG||[]).forEach(g=>{g.children[0].rotation.z=t*1.2});
    if(this.ov?.sel)for(const m of this.ov.sel.children){const s=1+Math.sin(t*6)*.05;m.scale.set(s,s,1)}
    if(this.ov?.threat)for(const m of this.ov.threat.children)if(m.visible&&m.userData.kind==='danger')m.material.opacity=(m.userData.o||.6)*(.82+.18*Math.sin(t*5));
    const hy=this.hy=(this.hy||0)+((this.hype/10)+(this.cheer||0)-(this.hy||0))*Math.min(1,dt*3);if(this.cheer>0)this.cheer=Math.max(0,this.cheer-dt*.7);if(this.cu){this.cu.t.value=t;this.cu.h.value=Math.min(1.1,hy)}
    for(const b of this.beams||[]){b.g.rotation.z=Math.sin(t*(.4+hy*.6)+b.i*1.7)*(.35+hy*.2);b.g.rotation.x=.45+Math.sin(t*.5+b.i)*.2;b.c.material.opacity=.1+hy*.16}
    for(const f of this.anim||[])f(t);
    if(Math.random()<.35){const x=(Math.random()-.5)*20,z=(Math.random()-.8)*14;const v=this.weather;if(v==='ice')this.emit({x,y:7,z,vy:-1,vx:.3,l:5,s:.1,s2:.1,c:0xffffff,a:.9});else if(v==='hell')this.emit({x,y:-1,z,vy:1.6,vx:Math.sin(t)*.4,l:3.4,s:.11,c:0xff9a3a,k:3});else if(v==='swamp'&&Math.random()<.4)this.emit({x,y:1+Math.random()*3,z,vx:Math.sin(t+x)*.4,vy:.1,l:2.6,s:.22,s2:.22,c:0xd8ff7a,k:3});else if(v==='junk'&&Math.random()<.5)this.emit({x,y:Math.random()*4,z,vx:.7,vy:.05,l:3,s:.09,s2:.09,c:0xffc890,a:.5,k:3})}
    this.tickP(g);
    this.shake=Math.max(0,this.shake-dt*2.2);const s=this.shake*this.shake*.32;
    this.punch*=Math.exp(-dt*4);const D=this.dist*this.zoom*(1-this.punch*.1);const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
    this.camOff.lerp(this.focus,Math.min(1,dt*4));const f=this.camOff;
    this.cam.position.set(f.x+Math.sin(this.yaw)*cp*D+(Math.random()-.5)*s,sp*D+(Math.random()-.5)*s,f.z+Math.cos(this.yaw)*cp*D);this.cam.lookAt(f.x,.15,f.z);
    this.r.render(this.s,this.cam);
  }
}
