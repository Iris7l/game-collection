import * as THREE from 'three';
import { GLTFLoader } from './GLTFLoader.js';
import { TOWERS, ENEMIES, HERO } from './data.js';
import { at, nearest } from './sim.js';

const V=new THREE.Vector3(), Q=new THREE.Quaternion(), M=new THREE.Matrix4(), S=new THREE.Vector3(), UP=new THREE.Vector3(0,1,0), C=new THREE.Color();
const rnd=(a=1,b=0)=>b+Math.random()*(a-b), TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;

// ---------- 各地貌的配色（取自国家公园老海报） ----------
const BIOMES={
  forest:{g:['#567f5b','#4b7354','#628a60','#40654c'],path:'#dcab6c',edge:'#8a5a37',mid:'#e8c088',sky:'#29433f',sun:'#ffe2b0',si:2.7,hemi:['#bfe0d8','#4a5b3c'],hi:1.35,trees:['p_pine','p_pine','p_maple'],water:['#2c6d78','#3f8a8f','#6fb3a8'],amb:'leaf'},
  lake:{g:['#6b8152','#5d7549','#7b8d58','#4f6844'],path:'#dfb67c',edge:'#875a3a',mid:'#ecca98',sky:'#2a4a4c',sun:'#ffdba6',si:2.7,hemi:['#c4e3e0','#5a5a3a'],hi:1.35,trees:['p_maple','p_maple','p_pine'],water:['#1f5f73','#2f7d8a','#63b0ad'],amb:'leaf'},
  desert:{g:['#b87750','#aa6946','#c58760','#99593c'],path:'#efd2a0',edge:'#7f452f',mid:'#f7e2ba',sky:'#7b3f33',sun:'#fff0cc',si:3,hemi:['#ffe3c2','#8a4e38'],hi:1.3,trees:['p_cactus','p_cactus','p_mesa'],water:['#2c6d78','#3f8a8f','#6fb3a8'],amb:'dust'},
  snow:{g:['#b9cfdb','#a9c2d1','#cbdce4','#98b3c5'],path:'#8399ae',edge:'#5c7189',mid:'#9db1c2',sky:'#3b566f',sun:'#fff4e0',si:2.35,hemi:['#d8eaff','#7f93a8'],hi:1.45,trees:['p_snowpine'],water:['#2c6d78','#3f8a8f','#6fb3a8'],amb:'snow'},
  swamp:{g:['#5c6f4c','#4f6243','#6a7b54','#425439'],path:'#b59a69',edge:'#5f4a30',mid:'#c8b083',sky:'#28383a',sun:'#f2e6b6',si:2.2,hemi:['#c0d6c4','#46503a'],hi:1.35,trees:['p_cypress'],water:['#25504d','#35695f','#5d8f79'],amb:'fly'},
  night:{g:['#4a5179','#40476c','#565d87','#363c5d'],path:'#a596a8',edge:'#2e2f4e',mid:'#bcaebb',sky:'#1b1d38',sun:'#b9c8ff',si:2.1,hemi:['#8f9ee0','#3b3560'],hi:1.6,trees:['p_mesa','p_cactus'],water:['#2c6d78','#3f8a8f','#6fb3a8'],amb:'star'},
};
// 每个模型的走路参数：hip 胯高，arm 手臂外侧界线，wing 翅膀界线
export const ESC=1.18, TSC=1.32;
const RIG={
  h_bigfoot:{hip:.32,arm:.2,h:HERO.h},u_pants:{hip:.8,h:1.25},
  e_hiker:{hip:.3,arm:.17,h:1.35},e_jogger:{hip:.5,arm:.12,h:1.35},e_influencer:{hip:.28,h:1.3},e_kayaker:{hip:.32,h:1.45},e_guide:{hip:.36,h:1.6},e_ghillie:{hip:.2,h:1.35},e_bbq:{hip:.24,h:1.65},e_mib:{hip:.42,h:1.7},
  e_drone:{h:.95,fly:1.5},e_cart:{h:1.5,veh:1},e_rv:{h:2.1,veh:1},e_bus:{h:2.7,veh:1},e_balloon:{h:3,fly:1.1},b_tvvan:{h:2.8,veh:1},b_dozer:{h:2.7,veh:1},b_blimp:{h:3,fly:1.7},
  t_mothman:{wing:.2},t_jersey:{wing:.19},
};
const ENEMY_MODEL={tvvan:'b_tvvan',dozer:'b_dozer',blimp:'b_blimp'};
export const enemyModel=k=>ENEMY_MODEL[k]||'e_'+k;
for(const k in RIG) if(RIG[k].h) RIG[k].h*=k==='h_bigfoot'?1.2:RIG[k].veh||RIG[k].fly?1.08:ESC;
const TOWER_MODEL=k=>k==='den'?'t_den':'t_'+k;

// ---------- 带形变的批量角色材质 ----------
const DEFORM_PARS=`attribute vec4 aA; attribute vec4 aF; varying vec4 vF; uniform vec4 uRig; uniform float uT;
vec3 deform(vec3 p){ float ph=aA.x, wk=aA.y, sq=aA.z, ln=aA.w;
  if(uRig.x>0.){ float w=smoothstep(uRig.x,0.,p.y); float s=clamp(p.x/.04,-1.,1.); float sw=sin(ph)*s; p.z+=sw*.2*wk*w; p.y+=max(0.,cos(ph)*s)*.075*wk*w; }
  if(uRig.y>0.){ float a=smoothstep(uRig.y,uRig.y+.06,abs(p.x))*step(uRig.x*.55,p.y)*smoothstep(.72,.5,p.y); p.z-=sin(ph)*sign(p.x)*.16*wk*a; }
  if(uRig.z>0.){ float d=max(0.,abs(p.x)-uRig.z); float f=sin(uT*uRig.w+ph); p.z+=d*f*.75; p.y+=d*f*.18; }
  p.y+=abs(cos(ph))*.035*wk; p.x+=sin(ph)*.045*p.y*wk;
  p.z+=ln*p.y*p.y; p.y*=1.-sq; p.xz*=1.+sq*.6; return p; }`;
function charMaterial(tex,rig,rim){
  const m=new THREE.MeshLambertMaterial({map:tex}); const u={uRig:{value:new THREE.Vector4(rig.hip||0,rig.arm||0,rig.wing||0,rig.wing?9:0)},uT:TIME,uRim:{value:new THREE.Color(rim)}};
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DEFORM_PARS+'\nvarying vec3 vN2; varying vec3 vP2;').replace('#include <begin_vertex>','vec3 transformed=deform(position); vF=aF;').replace('#include <project_vertex>','#include <project_vertex>\nvN2=normalize(transformedNormal); vP2=mvPosition.xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vF; varying vec3 vN2; varying vec3 vP2; uniform vec3 uRim;')
      .replace('#include <map_fragment>','#include <map_fragment>\n float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=pow(max(mix(vec3(lum),diffuseColor.rgb,1.2),0.),vec3(.8));')
      .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.34; float rm=pow(1.-max(0.,dot(normalize(vN2),normalize(-vP2))),3.); outgoingLight+=uRim*rm*.55; outgoingLight=mix(outgoingLight,vF.rgb,vF.a);\n#include <opaque_fragment>`); };
  return m; }
function outlineMaterial(rig,col='#1a2024'){ const u={uRig:{value:new THREE.Vector4(rig.hip||0,rig.arm||0,rig.wing||0,rig.wing?9:0)},uT:TIME,uC:{value:new THREE.Color(col)},uW:{value:.013}};
  return new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexShader:DEFORM_PARS+`uniform float uW; void main(){ vF=aF; vec3 p=deform(position)+normal*uW; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.); }`,fragmentShader:'uniform vec3 uC; void main(){ gl_FragColor=vec4(uC,1.); \n#include <colorspace_fragment>\n}'}); }
const TIME={value:0};

class Flock{ // 一种模型的所有实例
  constructor(scene,geo,tex,rig,cap,rim='#ffd9a0',outline=true){ this.cap=cap; this.n=0; const g=geo.clone(); this.a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4); this.f=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4); this.a.setUsage(THREE.DynamicDrawUsage); this.f.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA',this.a); g.setAttribute('aF',this.f);
    this.mesh=new THREE.InstancedMesh(g,charMaterial(tex,rig,rim),cap); this.mesh.castShadow=true; this.mesh.receiveShadow=false; this.mesh.frustumCulled=false; scene.add(this.mesh);
    if(outline){ this.out=new THREE.InstancedMesh(g,outlineMaterial(rig),cap); this.out.instanceMatrix=this.mesh.instanceMatrix; this.out.frustumCulled=false; scene.add(this.out); } }
  begin(){ this.n=0; }
  add(x,y,z,ry,h,ph=0,wk=0,sq=0,ln=0,r=0,g=0,b=0,a=0,rx=0,rz=0){ if(this.n>=this.cap) return; const i=this.n++; E.set(rx,ry,rz,'YXZ'); Q.setFromEuler(E); M.compose(V.set(x,y,z),Q,S.set(h,h,h)); this.mesh.setMatrixAt(i,M); this.a.setXYZW(i,ph,wk,sq,ln); this.f.setXYZW(i,r,g,b,a); }
  end(){ this.mesh.count=this.n; if(this.out)this.out.count=this.n; this.mesh.instanceMatrix.needsUpdate=true; this.a.needsUpdate=true; this.f.needsUpdate=true; }
  dispose(){ this.mesh.removeFromParent(); this.out?.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.out?.material.dispose(); }
}
const E=new THREE.Euler();

// ---------- 粒子贴图：八种卡通图形 ----------
function atlas(){ const c=document.createElement('canvas'); c.width=1024;c.height=256; const x=c.getContext('2d'); const cell=(i,f)=>{x.save();x.translate(128*(i%8)+64,128*(i>>3)+64);f(x);x.restore();};
  cell(0,x=>{const g=x.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128);});
  cell(1,x=>{x.fillStyle='#fff';x.beginPath();x.arc(0,0,46,0,TAU);x.fill();});
  cell(2,x=>{x.fillStyle='#fff';for(const[a,b,r]of[[-18,8,30],[18,10,28],[0,-14,32],[-2,18,26]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill();} x.fillStyle='rgba(0,0,0,.13)';for(const[a,b,r]of[[-14,24,18],[20,24,16]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill();}});
  cell(3,x=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<16;i++){const r=i%2?22:58,a=i/16*TAU;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();});
  cell(4,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,-54);x.quadraticCurveTo(40,8,30,28);x.arc(0,26,31,.1,Math.PI-.1);x.quadraticCurveTo(-40,8,0,-54);x.fill();});
  cell(5,x=>{x.strokeStyle='#fff';x.lineWidth=11;x.lineCap='round';for(let i=0;i<3;i++){x.save();x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,-50);x.lineTo(0,50);x.moveTo(-14,-36);x.lineTo(0,-24);x.lineTo(14,-36);x.moveTo(-14,36);x.lineTo(0,24);x.lineTo(14,36);x.stroke();x.restore();}});
  cell(6,x=>{x.fillStyle='#b9772c';x.beginPath();x.arc(0,0,52,0,TAU);x.fill();x.fillStyle='#f6c44e';x.beginPath();x.arc(0,-3,44,0,TAU);x.fill();x.fillStyle='#c98a2e';x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:25,a=i/10*TAU-Math.PI/2;x.lineTo(Math.cos(a)*r,-3+Math.sin(a)*r);}x.fill();});
  cell(7,x=>{x.fillStyle='#fff';x.beginPath();x.ellipse(-26,-10,26,34,-.5,0,TAU);x.ellipse(26,-10,26,34,.5,0,TAU);x.fill();x.beginPath();x.ellipse(-18,26,16,22,.4,0,TAU);x.ellipse(18,26,16,22,-.4,0,TAU);x.fill();x.fillStyle='rgba(0,0,0,.45)';x.fillRect(-6,-34,12,72);});
  cell(8,x=>{x.fillStyle='#2a2020';x.font='900 118px Arial';x.textAlign='center';x.textBaseline='middle';x.lineWidth=20;x.strokeStyle='#2a2020';x.lineJoin='round';x.strokeText('!',0,6);x.fillStyle='#ffd84f';x.fillText('!',0,6);});
  cell(9,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,-54);x.quadraticCurveTo(44,0,0,54);x.quadraticCurveTo(-44,0,0,-54);x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=5;x.beginPath();x.moveTo(0,-40);x.lineTo(0,44);x.stroke();});
  cell(10,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,-56);x.bezierCurveTo(10,-20,44,-6,36,24);x.bezierCurveTo(30,54,-30,54,-36,24);x.bezierCurveTo(-42,0,-10,-8,0,-56);x.fill();});
  cell(11,x=>{x.fillStyle='#22282b';x.beginPath();x.roundRect(-46,-26,92,60,10);x.fill();x.fillRect(-20,-40,40,16);x.fillStyle='#d9dde0';x.beginPath();x.arc(0,4,22,0,TAU);x.fill();x.fillStyle='#38535e';x.beginPath();x.arc(0,4,15,0,TAU);x.fill();});
  cell(12,x=>{x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.arc(0,0,48,0,TAU);x.stroke();});
  cell(13,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(-40,-24);x.lineTo(0,18);x.lineTo(40,-24);x.lineTo(40,4);x.lineTo(0,46);x.lineTo(-40,4);x.fill();});
  cell(14,x=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const r=i%2?22:54,a=i/10*TAU-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();});
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
export const P={soft:0,dot:1,puff:2,burst:3,drop:4,flake:5,coin:6,moth:7,bang:8,leaf:9,flame:10,cam:11,ring:12,chev:13,star:14};

class Particles{ constructor(scene,cap=2600){ this.cap=cap; this.L=[]; const g=new THREE.InstancedBufferGeometry(); const q=new THREE.PlaneGeometry(1,1); g.index=q.index; g.attributes.position=q.attributes.position; g.attributes.uv=q.attributes.uv;
    const mk=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*n),n);a.setUsage(THREE.DynamicDrawUsage);return a;}; this.p=mk(4);this.c=mk(4);this.e=mk(3); g.setAttribute('iP',this.p);g.setAttribute('iC',this.c);g.setAttribute('iE',this.e); this.g=g;
    const m=new THREE.ShaderMaterial({uniforms:{t:{value:atlas()}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec4 iP; attribute vec4 iC; attribute vec3 iE; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ vC=iC; vA=iE.z; vec2 q=uv; float k=iE.x; q=vec2((mod(k,8.)+q.x)/8., 1.-(floor(k/8.)+1.-q.y)/2.); vU=q; float c=cos(iE.y),s=sin(iE.y); vec2 o=mat2(c,s,-s,c)*position.xy*iP.w; vec4 v=viewMatrix*vec4(iP.xyz,1.); v.xy+=o; gl_Position=projectionMatrix*v; }`,
      fragmentShader:`uniform sampler2D t; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ vec4 x=texture2D(t,vU); float a=x.a*vC.a; if(a<.004) discard; gl_FragColor=vec4(x.rgb*vC.rgb,1.);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*a,a*vA); }`});
    this.mesh=new THREE.Mesh(g,m); this.mesh.frustumCulled=false; this.mesh.renderOrder=20; scene.add(this.mesh); }
  // o: x,y,z,vx,vy,vz,g,s,s1,l,k,c,a,add,r,vr,drag
  add(o){ if(this.L.length>=this.cap) return; o.t=0; o.g=o.g||0; o.vx=o.vx||0;o.vy=o.vy||0;o.vz=o.vz||0; o.s1=o.s1??o.s; o.a=o.a??1; o.r=o.r||0; o.vr=o.vr||0; o.drag=o.drag||0; C.set(o.c||'#ffffff'); o.cr=C.r;o.cg=C.g;o.cb=C.b; this.L.push(o); }
  step(dt){ let n=0; const L=this.L; for(let i=0;i<L.length;i++){ const o=L[i]; if(o.delay>0){o.delay-=dt;L[n++]=o;continue;} o.t+=dt; if(o.t>=o.l) continue; o.vy-=o.g*dt; const d=Math.exp(-o.drag*dt); o.vx*=d;o.vy*=d;o.vz*=d; o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt; if(o.y<.04&&o.g){o.y=.04;o.vy*=-.35;o.vx*=.6;o.vz*=.6;} o.r+=o.vr*dt; L[n++]=o; } L.length=n;
    let k=0; for(const o of L){ if(o.delay>0) continue; const u=o.t/o.l; const f=o.fi?Math.min(1,u/o.fi):1; this.p.setXYZW(k,o.x,o.y,o.z,lerp(o.s,o.s1,o.ease?1-(1-u)*(1-u):u)); this.c.setXYZW(k,o.cr,o.cg,o.cb,o.a*f*(o.hold&&u<o.hold?1:(1-(o.hold?(u-o.hold)/(1-o.hold):u)))); this.e.setXYZ(k,o.k,o.r,o.add?0:1); k++; }
    this.g.instanceCount=k; for(const a of [this.p,this.c,this.e]){a.clearUpdateRanges();a.addUpdateRange(0,k*a.itemSize);a.needsUpdate=true;} } }

class Bars{ constructor(scene,cap=260){ const g=new THREE.InstancedBufferGeometry(); const q=new THREE.PlaneGeometry(1,1); g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv; this.cap=cap; this.p=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4); this.v=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4); g.setAttribute('iP',this.p);g.setAttribute('iV',this.v); this.g=g;
    this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,vertexShader:`attribute vec4 iP;attribute vec4 iV;varying vec2 vU;varying vec4 vV;void main(){vU=uv;vV=iV;vec4 v=viewMatrix*vec4(iP.xyz,1.);v.xy+=position.xy*vec2(iP.w,.17);gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying vec2 vU;varying vec4 vV;void main(){float b=step(.04,vU.x)*step(vU.x,.96)*step(.2,vU.y)*step(vU.y,.8);vec3 c=vec3(.07,.09,.1);float x=(vU.x-.04)/.92;if(b>.5){c=x<vV.x?(vV.z>.5?mix(vec3(.2,.55,.3),vec3(.35,.75,.4),vU.y):mix(vec3(.75,.16,.1),vec3(.98,.42,.2),vV.x)):vec3(.17,.15,.16); if(x<vV.y&&vU.y>.5)c=vec3(.95,.75,.3);}gl_FragColor=vec4(c,.95);\n#include <colorspace_fragment>\n}`})); this.mesh.frustumCulled=false;this.mesh.renderOrder=30;scene.add(this.mesh); this.n=0; }
  add(x,y,z,w,f,s=0,ally=0){ if(this.n>=this.cap)return; this.p.setXYZW(this.n,x,y,z,w); this.v.setXYZW(this.n++,f,s,ally,0); } end(){ this.g.instanceCount=this.n; this.p.needsUpdate=this.v.needsUpdate=true; this.n=0; } }

// ---------- 载入模型 ----------
export const MODELS=['h_bigfoot','u_pants','e_hiker','e_jogger','e_influencer','e_kayaker','e_drone','e_guide','e_ghillie','e_bbq','e_mib','e_cart','e_rv','e_balloon','e_bus','b_tvvan','b_dozer','b_blimp','t_jackalope','t_nessie','t_mothman','t_yeti','t_den','t_jersey','t_frogman','t_flatwoods','t_raccoon','p_pine','p_maple','p_rock','p_cabin','p_tent','p_cactus','p_mesa','p_snowpine','p_cypress','p_pylon','p_train','p_ufo','p_arch','p_campfire'];
const LIB={};
// 生成的模型朝向不一，这里统一转到面朝 +z
const YAW={b_dozer:Math.PI*.5,b_tvvan:-Math.PI*.5};
export async function loadModels(onProg){ const L=new GLTFLoader(); let n=0; const one=async k=>{ try{ const g=await L.loadAsync('assets/m/'+k+'.glb'); let mesh; g.scene.traverse(o=>{if(o.isMesh&&!mesh)mesh=o;}); g.scene.updateMatrixWorld(true); const geo=mesh.geometry; geo.applyMatrix4(mesh.matrixWorld); if(YAW[k]) geo.rotateY(YAW[k]); const map=mesh.material.map; map.anisotropy=4; LIB[k]={geo,map}; }
    catch(e){ console.warn('缺少模型',k,e.message); const geo=new THREE.CapsuleGeometry(.22,.5,4,10).translate(0,.5,0); const t=new THREE.DataTexture(new Uint8Array([180,140,100,255]),1,1);t.needsUpdate=true;t.colorSpace=THREE.SRGBColorSpace; LIB[k]={geo,map:t,ph:1}; } onProg&&onProg(++n/MODELS.length); };
  const q=[...MODELS]; await Promise.all([0,1,2,3,4,5].map(async()=>{while(q.length)await one(q.shift());})); }

function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- 地面：一张手绘感的画布 ----------
const GW=48,GH=32; // 世界尺寸
function paintGround(map,B,paths,px){ const c=document.createElement('canvas'); c.width=GW*px;c.height=GH*px; const x=c.getContext('2d'); x.scale(px,px); x.translate(GW/2,GH/2); const r=mulberry(map.id.length*977+map.id.charCodeAt(1)*31);
  x.fillStyle=B.g[0]; x.fillRect(-GW/2,-GH/2,GW,GH);
  const blob=(cx,cz,R,col,a=1,sq=.7,n=11)=>{ x.globalAlpha=a;x.fillStyle=col;x.beginPath(); const pts=[];for(let i=0;i<n;i++){const t=i/n*TAU,q=R*(.72+r()*.5);pts.push([cx+Math.cos(t)*q,cz+Math.sin(t)*q*sq]);} for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2; i?x.quadraticCurveTo(a[0],a[1],mx,mz):x.moveTo((pts[n-1][0]+a[0])/2,(pts[n-1][1]+a[1])/2),i||x.quadraticCurveTo(a[0],a[1],mx,mz);} x.closePath();x.fill();x.globalAlpha=1; };
  for(let i=0;i<46;i++) blob(-24+r()*48,-16+r()*32,1.6+r()*3.6,B.g[1+(i%3)],.55); for(let i=0;i<60;i++) blob(-24+r()*48,-16+r()*32,.5+r()*1.2,B.g[2-(i%2)],.5);
  // 细碎的草与石子笔触
  for(let i=0;i<2600;i++){ const X=-24+r()*48,Z=-16+r()*32; x.strokeStyle=B.g[(r()*4)|0]; x.globalAlpha=.7; x.lineWidth=.035+r()*.03; x.beginPath(); const h=.1+r()*.16; if(map.biome==='desert'||map.biome==='snow'||map.biome==='night'){x.moveTo(X,Z);x.quadraticCurveTo(X+h,Z-.05,X+h*2.4,Z);} else {x.moveTo(X,Z);x.lineTo(X-.04,Z-h);x.moveTo(X+.06,Z);x.lineTo(X+.1,Z-h*.8);} x.stroke(); } x.globalAlpha=1;
  // 水面的岸线
  for(const w of map.water||[]){ const wob=(k,col)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<=60;i++){const t=i/60*TAU,q=k+.07*Math.sin(t*5+1)+.05*Math.sin(t*9);x.lineTo(w[0]+Math.cos(t)*(w[2]+q),w[1]+Math.sin(t)*(w[3]+q));}x.fill();}; wob(.55,B.edge);wob(.42,B.path);wob(.12,B.mid);wob(-.02,B.water[0]); }
  for(const k of map.ice||[]){ blob(k[0],k[1],k[2]+.2,'#d9eef6',.9,.95,16); blob(k[0],k[1],k[2]-.35,'#c0e2f0',.9,.95,16); }
  // 路
  const draw=(w,col,jit=0,dy=0)=>{ x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round'; for(const p of paths){x.beginPath();p.P.forEach((q,i)=>{const j=jit?(Math.sin(i*1.7)*jit):0;i?x.lineTo(q[0]+j,q[1]+dy+j*.6):x.moveTo(q[0],q[1]+dy);});x.stroke();} };
  draw(2.12,B.edge,.05,.1); draw(1.86,B.path,.04); draw(1.05,B.mid,.09); 
  for(const p of paths) for(let d=0;d<p.len;d+=.16){ const q=at(p,d); const s=(r()-.5)*1.75; const X=q.x+Math.cos(q.a)*s,Z=q.z-Math.sin(q.a)*s; const e=Math.abs(s)>.7; x.fillStyle=r()<.5?B.edge:B.mid; x.globalAlpha=e?.75:.28; x.beginPath();x.ellipse(X,Z,.03+r()*.075,.02+r()*.05,0,0,TAU);x.fill(); if(r()<.09){x.globalAlpha=.3;x.fillStyle=B.edge;const f=(o)=>{x.beginPath();x.ellipse(X+Math.cos(q.a)*o,Z-Math.sin(q.a)*o,.05,.09,-q.a,0,TAU);x.fill();};f(.09);f(-.09);} } x.globalAlpha=1;
  if(map.ice){ for(const k of map.ice) for(const p of paths) for(let d=0;d<p.len;d+=.25){const q=at(p,d); if(Math.hypot(q.x-k[0],q.z-k[1])<k[2]){x.globalAlpha=.6;x.fillStyle='#d6f0fb';x.beginPath();x.arc(q.x,q.z,.75,0,TAU);x.fill();}} x.globalAlpha=.8;x.strokeStyle='#ffffff';x.lineWidth=.05;for(const k of map.ice)for(let i=0;i<14;i++){const a=r()*TAU,q=r()*k[2]*.85;x.beginPath();x.moveTo(k[0]+Math.cos(a)*q,k[1]+Math.sin(a)*q);x.lineTo(k[0]+Math.cos(a)*q+.5,k[1]+Math.sin(a)*q-.18);x.stroke();}x.globalAlpha=1; }
  if(map.rail){ const X=map.rail.x; x.fillStyle=B.g[3];x.globalAlpha=.55;x.fillRect(X-.75,-16,1.5,32);x.globalAlpha=1; for(let z=-16;z<16;z+=.55){x.fillStyle='#5b3a2a';x.fillRect(X-.72,z,1.44,.24);x.fillStyle='#74503a';x.fillRect(X-.72,z,1.44,.08);} for(const o of[-.45,.45]){x.fillStyle='#3a3f45';x.fillRect(X+o-.06,-16,.12,32);x.fillStyle='#aeb6bb';x.fillRect(X+o-.03,-16,.05,32);} }
  for(const p of map.pylons||[]){ x.globalAlpha=.3;x.fillStyle='#5fe0d0';x.beginPath();x.arc(p[0],p[1],p[2],0,TAU);x.fill();x.globalAlpha=.9;x.strokeStyle='#8ff2e4';x.lineWidth=.07;x.setLineDash([.4,.25]);x.stroke();x.setLineDash([]);x.globalAlpha=1; }
  // 海报般的暗角
  const g=x.createRadialGradient(0,0,11,0,0,25); g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,B.sky); x.globalAlpha=.85;x.fillStyle=g;x.fillRect(-GW/2,-GH/2,GW,GH);x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }

// ---------- 视图 ----------
export class View{
  constructor(canvas,q='high'){ this.canvas=canvas; this.quality=q; const R=this.R=new THREE.WebGLRenderer({canvas,antialias:q!=='low',powerPreference:'high-performance'}); R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFShadowMap; R.toneMapping=THREE.NoToneMapping;
    this.cam=new THREE.PerspectiveCamera(26,1,1,120); this.shake=0; this.t=0; this.fl={}; this.zoom=1; this.pan=[0,0]; this.insets={t:64,b:150,l:0,r:0}; this.runners=[]; this.zaps=[]; this.rings=[]; this.tw=new Map(); this.resize(); }
  setQuality(q){ this.quality=q; this.resize(); }
  resize(){ const w=innerWidth,h=innerHeight; const pr=Math.min(devicePixelRatio||1,this.quality==='high'?2:this.quality==='mid'?1.35:.85); this.R.setPixelRatio(pr); this.R.setSize(w,h,false); this.cam.aspect=w/h; this.fit(); }
  fit(){ const c=this.cam,w=innerWidth,h=innerHeight,I=this.insets; const pitch=50*Math.PI/180; const dir=new THREE.Vector3(0,Math.sin(pitch),Math.cos(pitch)); const pts=[[-14.6,0,-7.4],[15.6,0,-7.4],[-14.6,0,7.2],[15.6,0,7.2]]; const y0=1-2*(I.t/h),y1=-1+2*(I.b/h),x0=-1+2*(I.l/w),x1=1-2*(I.r/w);
    c.clearViewOffset(); c.updateProjectionMatrix(); let D=70,tx=.5,tz=0; for(let k=0;k<60;k++){ c.position.set(tx,0,tz).addScaledVector(dir,D); c.lookAt(tx,0,tz); c.updateMatrixWorld(true); let a=1e9,b=-1e9,e=1e9,f=-1e9; for(const p of pts){V.set(...p).project(c); a=Math.min(a,V.x);b=Math.max(b,V.x);e=Math.min(e,V.y);f=Math.max(f,V.y);} const k1=(b-a)/(x1-x0),k2=(f-e)/(y0-y1); const s=Math.max(k1,k2); D*=1+(s-1)*.6; const ex=(a+b)/2-(x0+x1)/2, ey=(e+f)/2-(y0+y1)/2; tx+=ex*D*.12*c.aspect*.5; tz-=ey*D*.13; }
    this.base={D,tx,tz,dir}; this.applyCam(); }
  applyCam(){ const b=this.base; if(!b)return; const z=this.zoom; const px=z>1?clamp(this.pan[0],-15*(1-1/z),15*(1-1/z)):0,pz=z>1?clamp(this.pan[1],-8*(1-1/z),8*(1-1/z)):0; this.pan=[px,pz]; const s=this.shake; const sx=(Math.random()-.5)*s,sy=(Math.random()-.5)*s; this.cam.position.set(b.tx+px+sx,0,b.tz+pz+sy).addScaledVector(b.dir,b.D/z); this.cam.lookAt(b.tx+px+sx,0,b.tz+pz+sy); this.cam.updateMatrixWorld(true); }
  pick(cx,cy,y=0){ V.set(cx/innerWidth*2-1,1-cy/innerHeight*2,.5).unproject(this.cam).sub(this.cam.position).normalize(); const t=(y-this.cam.position.y)/V.y; return {x:this.cam.position.x+V.x*t,z:this.cam.position.z+V.z*t}; }
  toScreen(x,y,z){ V.set(x,y,z).project(this.cam); return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]; }

  load(sim){ this.unload(); const map=sim.map,B=this.B=BIOMES[map.biome]; this.sim=sim; const sc=this.scene=new THREE.Scene(); sc.background=new THREE.Color(B.sky); sc.fog=new THREE.Fog(B.sky,this.base.D+7,this.base.D+24);
    const sun=this.sun=new THREE.DirectionalLight(B.sun,B.si); sun.position.set(-13,20,7); sun.castShadow=true; sun.shadow.mapSize.set(this.quality==='low'?1024:2048,this.quality==='low'?1024:2048); Object.assign(sun.shadow.camera,{left:-19,right:19,top:14,bottom:-14,near:1,far:50}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.03; sun.shadow.radius=3; sun.shadow.intensity=.62; sc.add(sun,sun.target,new THREE.HemisphereLight(B.hemi[0],B.hemi[1],B.hi));
    const g=new THREE.Mesh(new THREE.PlaneGeometry(GW,GH).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:paintGround(map,B,sim.paths,this.quality==='high'?72:48)})); g.receiveShadow=true; sc.add(g);
    this.water=[]; for(const w of map.water||[]) sc.add(this.makeWater(w,B));
    this.decorate(map,B,sim); 
    this.fx=new Particles(sc); this.bars=new Bars(sc); this.ringGeo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
    this.discs=[]; this.range=this.disc('#fff2c8'); this.range2=this.disc('#7fe3ff'); this.heroDisc=this.disc('#ffd84f'); this.heroDisc.visible=true;
    this.ghostF=null; const im=(geo,col,cap,em)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:col,emissive:em||col,emissiveIntensity:.25}),cap);m.frustumCulled=false;m.castShadow=true;m.count=0;sc.add(m);return m;};
    this.pj={jack:im(new THREE.IcosahedronGeometry(.17,0).scale(1,1,1.35),'#8b5a34',400),snow:im(new THREE.SphereGeometry(.3,10,8),'#f4fbff',80,'#9fc4dd'),coco:im(new THREE.SphereGeometry(.14,7,6),'#7a4b2b',300)};
    this.logM=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.7,14).rotateZ(Math.PI/2),[new THREE.MeshLambertMaterial({color:'#8a5a38'}),new THREE.MeshLambertMaterial({color:'#e3bd84'}),new THREE.MeshLambertMaterial({color:'#e3bd84'})]); this.logM.castShadow=true; this.logP=[];
    const add=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}); this.beamMat=add; this.beams=[];
    this.runners=[]; this.zaps=[]; this.tw.clear(); this.fl={}; this.arrowT=0; this.lift={}; this.shake=0; this.ufos=[]; this.applyCam(); }
  unload(){ if(!this.scene) return; this.scene.traverse(o=>{ if(o.geometry&&!Object.values(LIB).some(l=>l.geo===o.geometry)) o.geometry.dispose(); const m=o.material; if(m)(Array.isArray(m)?m:[m]).forEach(m=>{ if(m.map&&!Object.values(LIB).some(l=>l.map===m.map)) m.map.dispose(); m.uniforms?.t?.value?.dispose?.(); m.dispose(); }); }); this.sun?.shadow?.map?.dispose(); this.scene=null; }
  flock(k,cap=70){ return this.fl[k]||(this.fl[k]=new Flock(this.scene,LIB[k].geo,LIB[k].map,RIG[k]||{},cap,this.B.sun)); }
  static3(k,list,sh=true){ if(!list.length) return; const m=new THREE.InstancedMesh(LIB[k].geo,new THREE.MeshLambertMaterial({map:LIB[k].map,emissiveMap:LIB[k].map,emissive:'#ffffff',emissiveIntensity:.16}),list.length); list.forEach((o,i)=>{ Q.setFromAxisAngle(UP,o.r||0); m.setMatrixAt(i,M.compose(V.set(o.x,o.y||0,o.z),Q,S.set(o.s*(o.w||1),o.s,o.s*(o.w||1)))); if(o.c)m.setColorAt(i,C.set(o.c)); }); m.castShadow=sh; m.receiveShadow=true; m.frustumCulled=false; this.scene.add(m); return m; }
  makeWater(w,B){ const m=new THREE.Mesh(new THREE.PlaneGeometry(2*w[2]+.4,2*w[3]+.4).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,uniforms:{uT:TIME,a:{value:new THREE.Color(B.water[0])},b:{value:new THREE.Color(B.water[1])},c:{value:new THREE.Color(B.water[2])},s:{value:new THREE.Vector2(w[2],w[3])}},vertexShader:'varying vec2 p;uniform vec2 s;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uT;uniform vec3 a,b,c;uniform vec2 s;varying vec2 p;void main(){vec2 q=p/s;float r=length(q)+.02*sin(atan(q.y,q.x)*7.+uT*.6);if(r>1.)discard;float w=sin(p.x*1.6+sin(p.y*2.2+uT*.7)*.9+uT*.5)+sin(p.y*3.1-uT*.8+p.x*.6);vec3 k=mix(a,b,step(.62,w*.5+r*.35));k=mix(k,c,step(1.62,w)*.8);k=mix(k,c,step(.955,r)*.9);k=mix(k,b,step(.86,r)*step(r,.955)*.5);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`})); m.position.set(w[0],.012,w[1]); return m; }
  decorate(map,B,sim){ const r=mulberry(map.id.charCodeAt(0)*7+map.id.length), by={}; const put=(k,o)=>(by[k]=by[k]||[]).push(o); const free=(x,z,d)=>sim.paths.every(p=>nearest(p,x,z).dist>d)&&!(map.water||[]).some(w=>((x-w[0])/(w[2]+.8))**2+((z-w[1])/(w[3]+.8))**2<1)&&!(map.rail&&Math.abs(x-map.rail.x)<1.6);
    const tint=()=>C.setHSL(.1,.1,.82+r()*.18).getStyle(); const T=k=>({p_pine:3.1,p_maple:2.7,p_cactus:2.1,p_mesa:3.6,p_snowpine:3.1,p_cypress:3.5})[k];
    for(let i=0;i<420;i++){ const x=-23+r()*46,z=-14.5+r()*24; const out=Math.abs(x)>15.2||z<-8.2||z>8.7; if(!out||!free(x,z,1.9)) continue; if(z>8.7&&r()<.55) continue; if(x>12&&z>-4&&z<5&&x<18.5) continue; if(Object.values(by).flat().some(o=>Math.hypot(o.x-x,o.z-z)<1.35)) continue; const k=B.trees[(r()*B.trees.length)|0]; put(k,{x,z,r:r()*TAU,s:T(k)*(.75+r()*.5)*(z>8.7?.62:1),c:tint()}); }
    for(const k of map.rocks||[]){ if(map.biome==='desert'||map.biome==='night') put('p_mesa',{x:k[0],z:k[1],r:r()*TAU,s:k[2]*1.35}); else if(r()<.5) put('p_rock',{x:k[0],z:k[1],r:r()*TAU,s:k[2]*1.25,w:1.1}); else { put(B.trees[0],{x:k[0],z:k[1]-.1,r:r()*TAU,s:k[2]*1.9}); put('p_rock',{x:k[0]+k[2]*.55,z:k[1]+k[2]*.45,r:r()*6,s:.62}); } }
    // 营地（终点）
    const e=sim.paths[0].P.at(-1), ex=e[0]+1.9; put('p_cabin',{x:ex+.4,z:e[1]-1.5,r:-.75,s:2.9}); put('p_tent',{x:ex+.9,z:e[1]+2.1,r:-1.9,s:1.35}); put('p_campfire',{x:ex-.5,z:e[1]+.75,r:.4,s:.62}); this.fireAt=[ex-.5,.25,e[1]+.75]; put('p_tent',{x:ex+2.6,z:e[1]+.6,r:-1.4,s:1.3});
    for(const p of sim.paths){ const q=at(p,2.2); put('p_arch',{x:q.x,z:q.z,r:q.a,s:2.5}); }
    for(const p of map.pylons||[]) put('p_pylon',{x:p[0],z:p[1],r:0,s:2.6});
    for(const f of map.fog||[]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(2*f[2]+1.6,2*f[2]+1.6).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:TIME,r:{value:f[2]+.8}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uT,r;varying vec2 p;float n(vec2 q){return sin(q.x*1.7+uT*.35+sin(q.y*1.3-uT*.2)*1.4)*.5+sin(q.y*2.3-uT*.28+q.x*.9)*.5;}void main(){float d=length(p)/r;float a=smoothstep(1.,.62,d+.09*n(p*1.4));a*=.62+.22*n(p)+.1*n(p*2.3+3.);gl_FragColor=vec4(.8,.86,.8,clamp(a,0.,.86));\n#include <colorspace_fragment>\n}`})); m.position.set(f[0],1.15,f[1]); m.renderOrder=12; this.scene.add(m); }
    this.pylons=map.pylons||[]; for(const k in by) this.static3(k,by[k]);
    // 小装饰：草丛、花、碎石
    const N=230,tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(.09,.34,4).translate(0,.15,0),new THREE.MeshLambertMaterial({color:'#fff'}),N*3); let n=0; const cols=map.biome==='desert'?['#8f8a4c','#a99a55','#6f7443']:map.biome==='snow'?['#e6f1f6','#d2e4ee','#8fa6a0']:map.biome==='night'?['#5d6a92','#6f7ba6','#4b5580']:map.biome==='lake'?['#c98b3c','#8f9a50','#d9a24b']:['#7da35f','#5f8d58','#94b266']; for(let i=0;i<N*3&&n<N*3;i++){ const x=-15+r()*30,z=-8+r()*16.2; if(!free(x,z,1.15)) continue; for(let j=0;j<3;j++){ E.set((r()-.5)*.7,r()*6,(r()-.5)*.7); Q.setFromEuler(E); tuft.setMatrixAt(n,M.compose(V.set(x+(r()-.5)*.25,0,z+(r()-.5)*.2),Q,S.setScalar(.6+r()*.8))); tuft.setColorAt(n++,C.set(cols[(r()*3)|0])); if(n>=N*3)break; } } tuft.count=n; tuft.receiveShadow=true; this.scene.add(tuft);
    if(map.rail){ this.train=new THREE.Mesh(LIB.p_train.geo,new THREE.MeshLambertMaterial({map:LIB.p_train.map,emissiveMap:LIB.p_train.map,emissive:'#fff',emissiveIntensity:.2})); this.train.scale.setScalar(2.9); this.train.castShadow=true; this.train.visible=false; this.scene.add(this.train); }
  }
  disc(col){ const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(col)},a:{value:1},uT:TIME,w:{value:.05}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a,uT,w;varying vec2 p;void main(){float r=length(p);if(r>1.)discard;float e=smoothstep(1.-w,1.-w*.6,r);float d=step(.25,fract(atan(p.y,p.x)*5.1+uT*.25));gl_FragColor=vec4(c,a*(e*(.45+.5*d)+.13*(1.-e)+.1*r*r));\n#include <colorspace_fragment>\n}'})); m.visible=false; m.renderOrder=2; this.scene.add(m); return m; }
  showDisc(m,x,z,r,col){ m.visible=true; m.position.set(x,.03,z); m.scale.set(r,1,r); m.material.uniforms.w.value=.1/r; if(col) m.material.uniforms.c.value.set(col); }
  ring(x,z,r,col,l=.45,y=.06){ const m=new THREE.Mesh(this.ringGeo,this.ringMat(col)); m.position.set(x,y,z); m.renderOrder=3; this.scene.add(m); this.rings.push({m,r,l,t:0}); }
  ringMat(col){ return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(col)},u:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float u;varying vec2 p;void main(){float r=length(p);float w=.3*(1.-u)+.04;float a=smoothstep(1.-w,1.-w*.3,r)*step(r,1.)*(1.-u*u);gl_FragColor=vec4(c,a*.9);\n#include <colorspace_fragment>\n}'}); }
  bolt(pts,col='#a8f0ff',w=.13,l=.22){ const V3=[]; for(let i=0;i<pts.length-1;i++){ const a=pts[i],b=pts[i+1]; const n=6; for(let j=0;j<n;j++){ const u=j/n,k=j?.24:0; V3.push([lerp(a[0],b[0],u)+rnd(k,-k),lerp(a[2],b[2],u)+rnd(k,-k),lerp(a[1],b[1],u)+rnd(k,-k)]); } } const z=pts.at(-1); V3.push([z[0],z[2],z[1]]); const pos=[],idx=[]; const cd=this.base.dir; const d=new THREE.Vector3(),s=new THREE.Vector3(); V3.forEach((p,i)=>{ const q=V3[Math.min(i+1,V3.length-1)],o=V3[Math.max(0,i-1)]; d.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]); s.crossVectors(d,cd).normalize().multiplyScalar(w); pos.push(p[0]+s.x,p[1]+s.y,p[2]+s.z,p[0]-s.x,p[1]-s.y,p[2]-s.z); if(i)idx.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1); }); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})); m.renderOrder=21; m.frustumCulled=false; this.scene.add(m); this.zaps.push({m,l,t:0}); }

  // ---------- 事件 → 特效 ----------
  puffs(x,y,z,n,c,s=.5,v=1.6){ for(let i=0;i<n;i++){const a=rnd(TAU);this.fx.add({x,y,z,vx:Math.cos(a)*rnd(v,v*.4),vy:rnd(1.4,.3),vz:Math.sin(a)*rnd(v,v*.4),s:s*rnd(1,.6),s1:s*1.7,l:rnd(.7,.4),k:P.puff,c,drag:3,r:rnd(TAU),a:.95});} }
  burst(x,y,z,n,k,c,o={}){ for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(o.v||3,(o.v||3)*.4);this.fx.add({x,y,z,vx:Math.cos(a)*v,vy:rnd(o.vy||3.6,1),vz:Math.sin(a)*v,g:o.g??9,s:rnd(o.s||.22,(o.s||.22)*.6),s1:o.s1??.05,l:rnd(o.l||.7,.35),k,c:Array.isArray(c)?c[(Math.random()*c.length)|0]:c,r:rnd(TAU),vr:rnd(8,-8),add:o.add});} }
  handle(ev){ const fx=this.fx, tw=id=>{let q=this.tw.get(id);if(!q)this.tw.set(id,q={rec:0,pop:0,a:0});return q;};
    for(const e of ev) switch(e.t){
      case 'build': tw(e.tower.id).pop=1; this.puffs(e.tower.x,.3,e.tower.z,12,'#efe0c0',.6,2.6); this.ring(e.tower.x,e.tower.z,1.5,'#ffe9b0'); break;
      case 'upgrade': tw(e.tower.id).pop=1; for(let i=0;i<18;i++){const a=i/18*TAU;fx.add({x:e.tower.x+Math.cos(a)*.8,y:.1,z:e.tower.z+Math.sin(a)*.8,vy:rnd(3.4,1.8),s:.3,s1:.06,l:rnd(.9,.5),k:P.star,c:i%2?'#ffd84f':'#fff6d8',r:rnd(TAU),vr:4});} this.ring(e.tower.x,e.tower.z,1.7,'#ffd84f',.6); break;
      case 'sell': this.puffs(e.tower.x,.5,e.tower.z,12,'#d8d0bd',.7,2); this.tw.delete(e.tower.id); break;
      case 'fire': tw(e.tower.id).rec=1; break;
      case 'hit': if(e.k==='mothman')this.burst(e.x,e.y,e.z,3,P.moth,'#c9a7ff',{s:.24,g:0,v:1.6,vy:1.4,l:.5}); else this.burst(e.x,e.y,e.z,4,P.dot,['#8b5a34','#c98d52'],{s:.14,v:2.2}); break;
      case 'boom': if(e.c==='snow'){ this.ring(e.x,e.z,e.r*1.1,'#e8f7ff',.4); this.puffs(e.x,.3,e.z,Math.min(12,5+e.r*3),'#f2faff',.55,e.r*2.1); this.burst(e.x,.3,e.z,7,P.flake,'#ffffff',{s:.26,v:3}); }
        else if(e.c==='spore'){ this.ring(e.x,e.z,e.r*1.2,'#c7f25c',.5); this.puffs(e.x,.5,e.z,10,'#8fbf3a',.8,4); this.puffs(e.x,.5,e.z,8,'#ff8a2a',.6,3); fx.add({x:e.x,y:.8,z:e.z,s:3.6,s1:4.4,l:.22,k:P.soft,c:'#ffd36a',add:1}); this.shake=Math.max(this.shake,.12); }
        else if(e.c==='moth'){ this.ring(e.x,e.z,e.r,'#b69cff',.35); this.burst(e.x,.8,e.z,6,P.moth,'#c9a7ff',{s:.3,g:0,v:2.6,vy:2,l:.6}); }
        else { this.ring(e.x,e.z,e.r*1.1,'#ffb04a',.4); this.puffs(e.x,.4,e.z,9,'#ff9a3c',.6,3); fx.add({x:e.x,y:.6,z:e.z,s:2.4,s1:3,l:.18,k:P.soft,c:'#ffd9a0',add:1}); } break;
      case 'spray': { const s=this.sprayFrom(e); for(let i=0;i<12;i++){const u=i/12;fx.add({x:s[0],y:s[1],z:s[2],delay:u*.1,vx:(e.x-s[0])/.24+rnd(.6,-.6),vy:(e.y-s[1])/.24+1.3,vz:(e.z-s[2])/.24+rnd(.6,-.6),g:10,s:.3,s1:.22,l:.24,hold:.95,k:P.drop,c:i%3?'#7fd6e6':'#e2fbff',r:rnd(TAU)});} for(let i=0;i<8;i++){const a=rnd(TAU);fx.add({x:e.x,y:e.y,z:e.z,delay:.22,vx:Math.cos(a)*e.r*2.6,vy:rnd(3,1),vz:Math.sin(a)*e.r*2.6,g:9,s:.24,s1:.06,l:.45,k:P.drop,c:'#a8e8f2',r:rnd(TAU)});} this.ring(e.x,e.z,e.r,'#a8ecf5',.4); } break;
      case 'zap': this.bolt(e.pts); this.bolt(e.pts,'#ffffff',.05,.16); for(const p of e.pts.slice(1)) fx.add({x:p[0],y:p[2],z:p[1],s:.9,s1:.3,l:.2,k:P.burst,c:'#c9f6ff',r:rnd(TAU),add:1}); break;
      case 'conduct': this.burst(e.x,.7,e.z,4,P.burst,'#ffe66a',{s:.3,g:2,v:2.6,l:.4,add:1}); break;
      case 'storm': { const t=e.tw; for(let i=0;i<7;i++){const a=rnd(TAU),r=rnd(t.s.range);this.bolt([[t.x+Math.cos(a)*r,t.z+Math.sin(a)*r,8],[t.x+Math.cos(a)*r*.96,t.z+Math.sin(a)*r*.96,0]],'#d6fbff',.18,.35);} this.ring(t.x,t.z,t.s.range,'#a8f0ff',.6); this.flash='#cfefff'; this.shake=.2; break; }
      case 'tsunami': { const t=e.tw; for(let k=0;k<3;k++) setTimeout(()=>this.scene&&this.ring(t.x,t.z,t.s.range,'#7fd6e6',.8),k*110); for(let i=0;i<46;i++){const a=i/46*TAU;fx.add({x:t.x,y:.3,z:t.z,vx:Math.cos(a)*t.s.range*1.5,vy:rnd(3,1.4),vz:Math.sin(a)*t.s.range*1.5,g:6,s:.6,s1:.3,l:.7,k:P.puff,c:i%2?'#bfeef5':'#7fd0de',r:rnd(TAU)});} break; }
      case 'omen': { const t=e.tw; this.ring(t.x,t.z,t.s.range,'#ff5a4a',.9); this.ring(t.x,t.z,t.s.range*.6,'#ff5a4a',.6); for(let i=0;i<26;i++){const a=rnd(TAU);fx.add({x:t.x,y:1.4,z:t.z,vx:Math.cos(a)*rnd(6,2),vy:rnd(2,0),vz:Math.sin(a)*rnd(6,2),s:.35,s1:.2,l:.9,k:P.moth,c:'#ff8f7a',r:rnd(TAU),vr:rnd(6,-6)});} break; }
      case 'freeze': this.burst(e.e.x,.8,e.e.z,5,P.flake,'#dff6ff',{s:.3,g:1.5,v:1.6,l:.8}); break;
      case 'fear': fx.add({x:e.e.x,y:e.e.E.h+.5,z:e.e.z,vy:.8,s:.3,s1:.75,ease:1,l:.8,hold:.6,k:P.bang}); break;
      case 'blink': this.puffs(e.x,.6,e.z,9,'#e9b8ff',.5,2); this.burst(e.x,.8,e.z,6,P.star,'#ffe66a',{s:.26}); break;
      case 'shield': this.burst(e.e.x,1.2,e.e.z,9,P.dot,['#e5702a','#f59a4c'],{s:.26,v:3.4,vy:5,l:.9}); break;
      case 'crit': fx.add({x:e.x,y:1.6,z:e.z,s:.6,s1:1.5,ease:1,l:.3,k:P.burst,c:'#ffd23f',r:rnd(TAU)}); break;
      case 'punch': fx.add({x:e.x,y:.8,z:e.z,s:e.s?.4:.7,s1:e.s?.8:1.4,ease:1,l:.2,k:P.burst,c:'#fff1c0',r:rnd(TAU)}); if(!e.s)this.puffs(e.x,.15,e.z,3,'#e9d6b0',.3,1.6); break;
      case 'kill': this.onKill(e); break;
      case 'leak': fx.add({x:e.e.x,y:1.2,z:e.e.z,s:2,s1:7,l:.25,k:P.burst,c:'#ffffff',add:1}); this.flash='#ffffff'; this.shake=Math.max(this.shake,.18); break;
      case 'roar': for(let i=0;i<3;i++) setTimeout(()=>this.scene&&this.ring(e.x,e.z,e.r,'#ffd27a',.55),i*100); this.puffs(e.x,.2,e.z,16,'#e9d6b0',.6,5); this.shake=.35; this.heroPose=1; break;
      case 'ufo': this.ufos.push({x:e.x,z:e.z,r:e.r,t:0}); break;
      case 'drop': this.puffs(e.x,.2,e.z,5,'#e9d6b0',.4,1.8); break;
      case 'avalanche': this.shake=.5; for(let i=0;i<260;i++){const z=-9.5+rnd(1);fx.add({x:rnd(16,-16),y:rnd(1.6,.2),z,delay:rnd(.5),vz:rnd(16,9),vy:rnd(1.5),s:rnd(1.6,.7),s1:2,l:rnd(1.1,.6),k:P.puff,c:i%3?'#ffffff':'#d3e6f0',r:rnd(TAU),drag:.8});} break;
      case 'spot': for(const t of e.L){ this.bolt([[e.e.x,e.e.z,2.6],[t.x,t.z,1]],'#fff3b8',.3,.5); fx.add({x:t.x,y:1.2,z:t.z,s:1,s1:3,l:.5,k:P.soft,c:'#fff3b8',add:1}); } break;
      case 'airdrop': this.puffs(e.x,1,e.z,14,'#ffd0e4',.6,3); break;
      case 'quake': this.ring(e.x,e.z,2.6,'#e9c27a',.5); this.puffs(e.x,.2,e.z,12,'#c9a877',.6,3.4); this.shake=.3; break;
      case 'down': this.puffs(e.u.x,.5,e.u.z,8,'#ffffff',.5,2); break;
      case 'revive': this.puffs(this.sim.hero.x,.4,this.sim.hero.z,14,'#ffe9b0',.6,3); break;
      case 'lvl': { const h=this.sim.hero; this.ring(h.x,h.z,2,'#ffd84f',.7); this.burst(h.x,1.4,h.z,16,P.star,['#ffd84f','#fff6d8'],{s:.34,vy:6}); break; }
      case 'log': this.puffs(e.x,.3,e.z,8,'#c9a877',.5,2); break;
      case 'income': for(let i=0;i<6;i++) fx.add({x:e.tower.x+rnd(.5,-.5),y:1.4,z:e.tower.z,delay:i*.05,vx:rnd(1.2,-1.2),vy:rnd(5,3.4),vz:rnd(1,-1),g:10,s:.36,s1:.3,l:.8,hold:.7,k:P.coin}); break;
      case 'wave': break;
    } }
  sprayFrom(e){ const t=e.tw; return [t.x+Math.sin(t.a)*.4,1.75,t.z+Math.cos(t.a)*.4]; }
  onKill(k){ const e=k.e,fx=this.fx; const n=Math.min(6,1+Math.ceil(k.gold/9)); for(let i=0;i<n;i++) fx.add({x:e.x,y:e.E.air?1.8:.7,z:e.z,vx:rnd(1.8,-1.8),vy:rnd(5.5,3.4),vz:rnd(1.4,-1.4),g:11,s:.34,s1:.28,l:rnd(.95,.7),hold:.75,k:P.coin});
    if(e.E.veh||e.k==='drone'){ const big=e.E.boss?2.4:e.E.veh?1.3:.6; this.puffs(e.x,(e.E.air?1.8:.6),e.z,10*big,'#6b6660',.8*big**.5,3*big**.5); this.puffs(e.x,(e.E.air?1.8:.6),e.z,8*big,'#ff9a3c',.7*big**.5,2.4*big**.5); this.burst(e.x,1,e.z,10*big,P.dot,['#3a3f45','#d9d2c0','#c9482c'],{s:.24*big**.5,v:4,vy:7,l:1}); fx.add({x:e.x,y:1,z:e.z,s:3*big,s1:4*big,l:.2,k:P.soft,c:'#ffe0a8',add:1}); this.ring(e.x,e.z,1.8*big,'#ffcf8a',.5); this.shake=Math.max(this.shake,e.E.boss?.6:e.E.veh?.16:0); }
    else { this.runners.push({k:enemyModel(e.k),x:e.x,z:e.z,a:e.a+Math.PI+(e.off>=0?-.9:.9)*rnd(1.2,.6),h:RIG[enemyModel(e.k)].h,t:0,ph:e.ph,v:rnd(6,4.6)}); fx.add({x:e.x,y:e.E.h+.35,z:e.z,vy:1.2,s:.4,s1:.8,ease:1,l:.7,hold:.6,k:P.bang}); if(Math.random()<.6)fx.add({x:e.x,y:.9,z:e.z,vx:rnd(1.4,-1.4),vy:4.4,vz:rnd(1.4,-1.4),g:11,s:.36,s1:.36,l:1.5,hold:.8,k:P.cam,vr:rnd(9,-9)}); this.puffs(e.x,.15,e.z,4,'#e9d6b0',.34,1.5); } }

  // ---------- 每帧 ----------
  frame(dt,ui){ if(!this.scene) return; const s=this.sim; this.t+=dt; TIME.value=this.t; const sd=ui.speed>0?dt*ui.speed:0; this.shake*=Math.exp(-7*dt); const fx=this.fx; 
    for(const k in this.fl) this.fl[k].begin(); const run=Math.min(3,ui.speed||0);
    // 敌人
    for(const e of s.enemies){ const k=enemyModel(e.k),R=RIG[k]; e.pa=e.pa===undefined?e.a:e.pa+Math.atan2(Math.sin(e.a-e.pa),Math.cos(e.a-e.pa))*Math.min(1,dt*9); const stop=e.frz>0||e.stun>0||e.by; const sp=e.fear>0?e.E.sp*1.6:s.eSpeed(e); if(!stop) e.ph+=sd*sp*(R.veh?9:5.2)/Math.max(.7,e.E.h*.75); let y=0,rx=0,rz=0,wk=stop?0:1,sq=0,ln=0; let tr=0,tg=0,tb=0,ta=0;
      if(R.fly){ y=R.fly+Math.sin(this.t*2.2+e.ph)*.12; rx=e.k==='drone'?.18:0; rz=Math.sin(this.t*1.7+e.id)*.06; wk=0; } if(R.veh){ sq=Math.sin(e.ph)*.014; rz=Math.sin(e.ph*.53)*.018; wk=0; }
      if(e.by){ ln=Math.max(0,Math.sin(this.t*7+e.id))*.22; }
      if(e.stun>0&&!e.frz) rz=Math.sin(this.t*16+e.id)*.07;
      if(e.lift>0){ const u=1-e.lift/2.6; y+=Math.min(1,u*1.6)*3.6; e.pa+=dt*5; rz=.3; wk=.8; e.ph+=dt*16; }
      if(e.frz>0){tr=.62;tg=.88;tb=1;ta=.62;} else if(e.burnT>0){tr=1;tg=.42;tb=.08;ta=.22+.1*Math.sin(this.t*14+e.id);} else if(e.sporeT>0){tr=.55;tg=.8;tb=.15;ta=.3;} else if(e.wet>0){tr=.3;tg=.68;tb=.85;ta=.24;}
      const hid=e.E.hidden||(s.map.fog&&!e.E.air&&s.map.fog.some(f=>Math.hypot(f[0]-e.x,f[1]-e.z)<f[2]));
      if(e.hitT>0){ const w=e.hitT/.12; tr=lerp(tr,1,w);tg=lerp(tg,1,w);tb=lerp(tb,.95,w);ta=Math.max(ta,w*.6); sq+=w*.05; }
      this.flock(k,e.E.veh?40:130).add(e.x,y,e.z,e.pa,R.h,e.ph,wk,sq,ln,tr,tg,tb,ta,rx,rz); e.vy=y;
      if(e.hp<e.max||e.sh<e.shMax) this.bars.add(e.x,y+R.h+.18,e.z,e.E.boss?2.4:e.E.veh?1.5:.85,clamp(e.hp/e.max,0,1),e.shMax?e.sh/e.shMax:0);
      if(sd>0){ if(e.burnT>0&&Math.random()<dt*9) fx.add({x:e.x+rnd(.25,-.25),y:y+rnd(.9,.3),z:e.z+rnd(.2,-.1),vy:1.7,s:.34,s1:.05,l:.45,k:P.flame,c:Math.random()<.5?'#ff9a2e':'#ffd24a'}); if(e.wet>0&&Math.random()<dt*4) fx.add({x:e.x+rnd(.25,-.25),y:y+.8,z:e.z+.1,vy:-.6,g:4,s:.15,s1:.1,l:.4,k:P.drop,c:'#8fe0ee'}); if(e.sporeT>0&&Math.random()<dt*6) fx.add({x:e.x+rnd(.4,-.4),y:y+rnd(1,.2),z:e.z+rnd(.3,-.3),vy:.5,s:.3,s1:.75,l:.8,k:P.puff,c:'#9ccb45',a:.55}); if(e.haste&&Math.random()<dt*4) fx.add({x:e.x,y:.2,z:e.z-.1,vy:.9,s:.2,s1:.1,l:.5,k:P.chev,c:'#c79bff',r:Math.PI}); if(hid&&Math.random()<dt*2) fx.add({x:e.x+rnd(.4,-.4),y:rnd(1,.3),z:e.z,vy:-.4,s:.2,l:.7,k:P.leaf,c:'#7da35f',r:rnd(TAU),vr:3}); } }
    // 被吓跑的人
    for(const r of this.runners){ r.t+=dt; r.ph+=dt*22; r.x+=Math.sin(r.a)*r.v*dt; r.z+=Math.cos(r.a)*r.v*dt; const f=clamp((1.5-r.t)*3,0,1); this.flock(r.k,130).add(r.x,Math.abs(Math.sin(r.ph*.5))*.2,r.z,r.a+Math.sin(r.ph*.4)*.2,r.h*f,r.ph,1.7,0,-.12); if(Math.random()<dt*14) fx.add({x:r.x,y:.12,z:r.z,vy:.5,s:.22,s1:.5,l:.4,k:P.puff,c:'#e9d6b0',a:.7}); } this.runners=this.runners.filter(r=>r.t<1.5);
    // 塔
    const beams=[]; for(const t of s.towers){ let q=this.tw.get(t.id); if(!q)this.tw.set(t.id,q={rec:0,pop:0,a:t.a}); q.rec=Math.max(0,q.rec-dt*5); q.pop=Math.max(0,q.pop-dt*2.6); if(t.k!=='raccoon'&&t.k!=='den') q.a+=Math.atan2(Math.sin(t.a-q.a),Math.cos(t.a-q.a))*Math.min(1,dt*12); const lv=t.up[0]+t.up[1]+t.up[2],mx=Math.max(...t.up); const h=TOWERS[t.k].h*TSC*(1+lv*.028+(mx>=4?.12:mx>=3?.05:0)); const pop=q.pop>0?Math.sin(q.pop*9)*q.pop*.3:0; const br=Math.sin(this.t*2.6+t.id)*.012; let ln=q.rec*.16,y=0,rz=0; const fire=t.firing&&!t.stun; if(t.k==='jersey'&&fire) ln=.16+Math.sin(this.t*30)*.02; if(t.k==='flatwoods'){ y=.12+Math.sin(this.t*1.8+t.id)*.07; } if(t.k==='mothman') y=.1+Math.sin(this.t*2.4+t.id)*.1; const sq=br+q.rec*.09+pop; const stunned=t.stun>0; if(stunned) rz=Math.sin(this.t*18)*.05; const el=ui.sel===t?.0:0;
      this.flock(TOWER_MODEL(t.k),44).add(t.x,y+.06,t.z,q.a,h,this.t+t.id,0,sq,t.k==='den'||t.k==='raccoon'?0:ln,1,.95,.6,stunned?.45:el,0,rz);
      this.pedestal(t,mx,lv);
      if(sd>0){ if(t.k==='jersey'&&fire){ const a=q.a,R=t.s.range; for(let i=0;i<(this.quality==='low'?1:3);i++){ const da=t.s.arc>2?rnd(TAU):rnd(t.s.arc,-t.s.arc)*.8; const v=R/.38; const blue=t.up[0]>=2; fx.add({x:t.x+Math.sin(a+da)*.5,y:1.05,z:t.z+Math.cos(a+da)*.5,vx:Math.sin(a+da)*v,vy:rnd(.2,-1.6),vz:Math.cos(a+da)*v,s:.35,s1:1.05,l:.38,k:Math.random()<.6?P.flame:P.puff,c:blue?(Math.random()<.5?'#5ab8ff':'#d2f0ff'):(Math.random()<.4?'#ffe07a':Math.random()<.5?'#ff9a2e':'#ff5a24'),r:rnd(TAU),vr:rnd(5,-5),a:.85}); } }
        if(t.pyl&&Math.random()<dt*3) fx.add({x:t.x+rnd(.6,-.6),y:.2,z:t.z+rnd(.6,-.6),vy:1.4,s:.22,s1:.02,l:.7,k:P.star,c:'#7ff2e2'}); if(stunned&&Math.random()<dt*7) fx.add({x:t.x+rnd(.5,-.5),y:h+.1,z:t.z,vy:.3,s:.3,s1:.1,l:.5,k:P.star,c:'#ffe66a',vr:6}); if(t.haste&&Math.random()<dt*1.2) fx.add({x:t.x+rnd(.5,-.5),y:.3,z:t.z,vy:1.1,s:.2,s1:.05,l:.8,k:P.chev,r:Math.PI,c:'#ffd84f'}); if(mx>=4&&Math.random()<dt*5) fx.add({x:t.x+rnd(.7,-.7),y:rnd(1.6,.1),z:t.z+rnd(.5,-.5),vy:.7,s:.2,s1:.02,l:.8,k:P.star,c:'#ffe9a0'}); }
      if(t.k==='flatwoods'&&t.beam&&fire) for(const id of t.beam){ const e=s.enemies.find(e=>e.id===id); if(e) beams.push([t,e,h,t.ramp[id]||0]); } }
    this.drawBeams(beams,sd); this.endPedestals();
    // 夜行裤
    for(const u of s.units){ if(u.dead>0) continue; if(u.moving) u.ph=(u.ph||0)+sd*13; u.pa=(u.pa??0)+Math.atan2(Math.sin(u.a-(u.pa??0)),Math.cos(u.a-(u.pa??0)))*Math.min(1,dt*10); const kick=u.fight?Math.max(0,Math.sin(u.atk*7)):0; this.flock('u_pants',80).add(u.x,0,u.z,u.pa,RIG.u_pants.h,u.fight?1.57*Math.sin(this.t*9+u.id):u.ph||0,u.moving?1:u.fight?1.4:0,Math.sin(this.t*3+u.id)*.01,kick*.1,1,1,1,u.hurt>0?.6:0); if(u.hp<u.max) this.bars.add(u.x,1.5,u.z,.7,u.hp/u.max,0,1); }
    // 大脚
    const h=s.hero; if(!(h.dead>0)){ if(h.moving) h.ph=(h.ph||0)+sd*9.5; h.pa=(h.pa??0)+Math.atan2(Math.sin(h.a-(h.pa??0)),Math.cos(h.a-(h.pa??0)))*Math.min(1,dt*10); this.heroPose=Math.max(0,(this.heroPose||0)-dt*1.4); const at=h.fight?Math.max(0,Math.sin((1-h.atk*HERO.rate)*Math.PI*1.2)):0; const hh=RIG.h_bigfoot.h*(1+h.lvl*.018+this.heroPose*.16*Math.abs(Math.sin(this.heroPose*14))); this.flock('h_bigfoot',2).add(h.x,0,h.z,h.pa,hh,h.fight?at*2.6:h.ph||0,h.moving?1:h.fight?1.3:0,Math.sin(this.t*2.2)*.012-this.heroPose*.08,h.fight?at*.22:0,1,.6,.5,h.hurt>0?.35:0); this.bars.add(h.x,hh+.25,h.z,1.3,h.hp/h.max,0,1); this.showDisc(this.heroDisc,h.x,h.z,ui.heroSel?.95:.7); this.heroDisc.material.uniforms.a.value=ui.heroSel?1.3:.6; } else this.heroDisc.visible=false;
    // 弹丸
    const pj={jack:0,snow:0,coco:0}; const pm=(k,x,y,z,a,sc=1)=>{ if(pj[k]>=this.pj[k].instanceMatrix.count)return; E.set(this.t*9,a,0,'YXZ'); Q.setFromEuler(E); this.pj[k].setMatrixAt(pj[k]++,M.compose(V.set(x,y,z),Q,S.setScalar(sc))); };
    for(const p of s.shots){ if(p.delay>0) continue; if(p.k==='jackalope'){ const big=p.s.dmg>120?1.7:p.s.dmg>40?1.35:1; pm('jack',p.x,p.y,p.z,p.a||0,big); if(sd>0&&(p.s.crit||p.s.splash)&&Math.random()<.5) fx.add({x:p.x,y:p.y,z:p.z,s:.26,s1:.05,l:.25,k:p.s.splash?P.flame:P.star,c:p.s.splash?'#ff9a2e':'#ffe66a'}); } else if(p.k==='mothman'){ if(sd>0||!p.v0){ fx.add({x:p.x,y:p.y+Math.sin(this.t*11+p.id)*.12,z:p.z,s:.52+Math.sin(this.t*26+p.id)*.14,l:.045,hold:.99,k:P.moth,c:p.s.dmg>60?'#ff7a68':'#b99aff',r:Math.sin(this.t*8+p.id)*.5}); if(Math.random()<.35) fx.add({x:p.x,y:p.y,z:p.z,vy:-.4,s:.14,s1:.02,l:.4,k:P.dot,c:'#e3d2ff'}); } } else if(p.k==='yeti'){ pm('snow',p.x,p.y+.2,p.z,0,.8+p.s.splash*.28); if(sd>0) fx.add({x:p.x,y:p.y+.2,z:p.z,s:.24,s1:.05,l:.3,k:P.dot,c:'#ffffff',a:.8}); } else pm('coco',p.x,Math.max(.1,p.y),p.z,0); }
    for(const k in pj){ this.pj[k].count=pj[k]; this.pj[k].instanceMatrix.needsUpdate=true; }
    // 滚木
    while(this.logP.length<s.logs.length){const m=this.logM.clone();this.scene.add(m);this.logP.push(m);} this.logP.forEach((m,i)=>{const l=s.logs[i]; m.visible=!!l; if(l){ m.position.set(l.x,.42,l.z); l.rt=(l.rt||0)-sd*14; m.rotation.set(l.rt,l.a,0,'YXZ'); if(sd>0&&Math.random()<.6) fx.add({x:l.x+rnd(.7,-.7),y:.1,z:l.z,vy:.7,s:.3,s1:.6,l:.5,k:P.puff,c:'#d9bd8c',a:.8}); } });
    this.drawUfos(dt,sd); this.drawTrain(sd); this.ambient(dt,sd,ui);
    for(const r of this.rings){ r.t+=dt; const u=Math.min(1,r.t/r.l),k=r.r*(1-(1-u)**3); r.m.scale.set(k,1,k); r.m.material.uniforms.u.value=u; if(u>=1){r.m.removeFromParent();r.m.material.dispose();} } this.rings=this.rings.filter(r=>r.t<r.l);
    for(const z of this.zaps){ z.t+=dt; z.m.material.opacity=1-z.t/z.l; if(z.t>=z.l){z.m.removeFromParent();z.m.geometry.dispose();z.m.material.dispose();} } this.zaps=this.zaps.filter(z=>z.t<z.l);
    this.overlay(ui); fx.step(dt); this.bars.end(); for(const k in this.fl) this.fl[k].end(); this.applyCam(); this.R.render(this.scene,this.cam); }
  pedestal(t,mx,lv){ if(!this.ped){ const mk=(g,c)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:'#fff'}),44);m.receiveShadow=true;m.castShadow=true;m.frustumCulled=false;m.count=0;this.scene.add(m);return m;}; this.ped={sc:this.scene,a:mk(new THREE.CylinderGeometry(.62,.7,.14,18).translate(0,.07,0)),b:mk(new THREE.TorusGeometry(.64,.055,6,24).rotateX(Math.PI/2).translate(0,.13,0)),pip:new THREE.InstancedMesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshLambertMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:.15}),44*6),n:0,p:0}; this.ped.pip.frustumCulled=false; this.scene.add(this.ped.pip); }
    const p=this.ped; if(p.n>=44)return; Q.identity(); if(this.sim.inWater(t.x,t.z)||t.k==='den'||t.k==='raccoon') S.set(.001,.001,.001); else S.setScalar(1); M.compose(V.set(t.x,0,t.z),Q,S); p.a.setMatrixAt(p.n,M); p.b.setMatrixAt(p.n,M); p.a.setColorAt(p.n,C.set(mx>=3?'#6d5a4a':'#8a7357')); p.b.setColorAt(p.n,C.set(mx>=4?'#ffcf4a':mx>=3?'#dfe6ea':mx>=1?'#c98a4e':'#6b5843')); p.n++;
    const pc=['#ef6b3a','#4fb0c6','#f2c14e']; let i=0; for(let a=0;a<3;a++) for(let j=0;j<t.up[a];j++){ const an=Math.PI/2+(i-(lv-1)/2)*.3; Q.identity(); p.pip.setMatrixAt(p.p,M.compose(V.set(t.x+Math.cos(an)*.72,.14,t.z+Math.sin(an)*.72),Q,S.setScalar(1))); p.pip.setColorAt(p.p++,C.set(pc[a])); i++; } }
  endPedestals(){ if(!this.ped) return; if(this.ped.sc!==this.scene){this.ped=null;return;} const p=this.ped; p.a.count=p.b.count=p.n; p.pip.count=p.p; for(const m of [p.a,p.b,p.pip]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;} p.n=p.p=0; }
  drawBeams(L,sd){ while(this.beams.length<L.length){ const g=new THREE.CylinderGeometry(1,1,1,8,1,true).translate(0,.5,0); const a=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ff7a4a',transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false})),b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#fff0d0',transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})); a.frustumCulled=b.frustumCulled=false; this.scene.add(a,b); this.beams.push([a,b]); }
    this.beams.forEach((m,i)=>{ const q=L[i]; m[0].visible=m[1].visible=!!q; if(!q) return; const [t,e,h,r]=q; const a=V.set(t.x+Math.sin(t.a)*.2,h*.76,t.z+Math.cos(t.a)*.2).clone(),b=new THREE.Vector3(e.x,(e.vy||0)+e.E.h*.45,e.z),d=b.clone().sub(a),L2=d.length(); Q.setFromUnitVectors(UP,d.normalize()); const w=.05+r*.13+Math.sin(this.t*40)*.012; m[0].position.copy(a);m[1].position.copy(a);m[0].quaternion.copy(Q);m[1].quaternion.copy(Q); m[0].scale.set(w*1.9,L2,w*1.9);m[1].scale.set(w*.7,L2,w*.7); m[0].material.color.set(t.up[1]>=1?'#b4e03a':'#ff6a3a'); if(sd>0&&Math.random()<.5) this.fx.add({x:b.x,y:b.y,z:b.z,vx:rnd(2,-2),vy:rnd(3),vz:rnd(2,-2),s:.3+r*.3,s1:.05,l:.3,k:P.burst,c:t.up[1]>=1?'#d8f27a':'#ffb07a',add:1}); }); }
  drawUfos(dt,sd){ for(const u of this.ufos){ u.t+=sd; if(!u.g){ u.g=new THREE.Group(); const m=new THREE.Mesh(LIB.p_ufo.geo,new THREE.MeshLambertMaterial({map:LIB.p_ufo.map,emissiveMap:LIB.p_ufo.map,emissive:'#fff',emissiveIntensity:.35})); m.scale.setScalar(1.9); m.castShadow=true; const b=new THREE.Mesh(new THREE.CylinderGeometry(.7,u.r,5.2,28,1,true).translate(0,-2.6,0),new THREE.MeshBasicMaterial({color:'#8ff2c8',transparent:true,opacity:.28,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false})); u.g.add(m,b); u.b=b; this.scene.add(u.g); } const k=u.t<.4?u.t/.4:u.t>2.7?Math.max(0,1-(u.t-2.7)/.5):1; u.g.position.set(u.x+(1-k)*(u.t>1?9:-9),5.4+(1-k)*5,u.z-(1-k)*3); u.g.children[0].rotation.y=this.t*1.3; u.b.material.opacity=k>=.99?.22+Math.sin(this.t*20)*.06:0; if(k>=.99&&Math.random()<.5){const a=rnd(TAU);this.fx.add({x:u.x+Math.cos(a)*u.r*rnd(1),y:.1,z:u.z+Math.sin(a)*u.r*rnd(1),vy:5,s:.26,s1:.05,l:.8,k:P.star,c:'#b4ffe0'});} if(u.t>3.25){u.g.removeFromParent();u.dead=1;} } this.ufos=this.ufos.filter(u=>!u.dead); }
  drawTrain(sd){ if(!this.train) return; const T=this.sim.train; this.train.visible=!!T&&T.t>1; if(T){ this.train.position.set(this.sim.map.rail.x,0,T.z); this.train.rotation.y=0; if(sd>0&&T.t>1){ this.shake=Math.max(this.shake,.1); for(let i=0;i<2;i++) this.fx.add({x:this.sim.map.rail.x,y:2.8,z:T.z+.5,vy:2,vz:-2,s:.6,s1:1.8,l:1.1,k:P.puff,c:'#e6ddcf',r:rnd(TAU),a:.85}); } if(T.t<1.6&&Math.random()<.3){ for(const z of[-6,-2,2,6]) this.fx.add({x:this.sim.map.rail.x,y:.4,z,s:.9,s1:1.4,l:.35,k:P.bang}); } } }
  ambient(dt,sd,ui){ const fx=this.fx,a=this.B.amb; if(this.fireAt&&Math.random()<dt*22){const f=this.fireAt; fx.add({x:f[0]+rnd(.12,-.12),y:f[1],z:f[2]+rnd(.1,-.1),vy:rnd(1.8,.9),s:.4,s1:.05,l:rnd(.6,.35),k:P.flame,c:Math.random()<.5?'#ff8a2a':'#ffd24a'});} 
    const r=Math.random(); if(a==='leaf'&&r<dt*2.2) fx.add({x:rnd(17,-15),y:5,z:rnd(7,-9),vx:-.8,vy:-.8,vz:.3,s:.2,l:6,fi:.1,hold:.8,k:P.leaf,c:Math.random()<.5?'#e0843c':'#d9b04a',r:rnd(TAU),vr:rnd(3,-3)}); if(a==='snow'&&r<dt*16) fx.add({x:rnd(18,-16),y:7,z:rnd(9,-9),vx:-.7,vy:-1.4,s:.13,l:5,fi:.1,hold:.8,k:P.dot,c:'#ffffff',a:.9}); if(a==='dust'&&r<dt*2) fx.add({x:-17,y:.5,z:rnd(8,-8),vx:rnd(6,3),s:.5,s1:1.5,l:4,fi:.2,k:P.puff,c:'#e9c79a',a:.25}); if(a==='fly'&&r<dt*4) fx.add({x:rnd(15,-15),y:rnd(1.6,.4),z:rnd(8,-8),vx:rnd(.5,-.5),vy:rnd(.3,-.2),s:.16,s1:.2,l:2.4,fi:.3,k:P.soft,c:'#e6f27a',add:1}); if(a==='star'&&r<dt*3) fx.add({x:rnd(15,-15),y:rnd(3,.4),z:rnd(8,-8),vy:.25,s:.12,s1:.02,l:2.6,fi:.3,k:P.star,c:'#b9c8ff'});
    for(const f of this.sim.map.fog||[]) if(Math.random()<dt*4){const q=rnd(TAU),d=Math.sqrt(Math.random())*f[2]; fx.add({x:f[0]+Math.cos(q)*d,y:rnd(1.2,.5),z:f[1]+Math.sin(q)*d,vx:rnd(.25,-.25),s:2.4,s1:3.4,l:4,fi:.35,k:P.soft,c:'#dbe6da',a:.42});}
    for(const p of this.pylons) if(Math.random()<dt*1.4) this.ring(p[0],p[1],p[2],'#7ff2e2',1.1);
    // 开波前沿路流动的箭头
    if(ui.arrows){ this.arrowT-=dt; if(this.arrowT<=0){ this.arrowT=.34; ui.arrows.forEach(i=>{ const pt=this.sim.paths[i]; const off=(this.t*3)%2.4; for(let d=1.4+off;d<pt.len-1;d+=2.4){ const q=at(pt,d); const [sx,sy]=[0,0]; fx.add({x:q.x,y:.12,z:q.z,vx:Math.sin(q.a)*2.4,vz:Math.cos(q.a)*2.4,s:.42,l:.42,fi:.3,k:P.chev,c:'#fff4d0',a:.62,r:this.scrAngle(q)}); } }); } } }
  scrAngle(q){ const a=this.toScreen(q.x,0,q.z),b=this.toScreen(q.x+Math.sin(q.a)*.3,0,q.z+Math.cos(q.a)*.3); return -Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2; }
  overlay(ui){ this.range.visible=this.range2.visible=false; const s=this.sim; if(ui.sel&&s.towers.includes(ui.sel)){ this.showDisc(this.range,ui.sel.x,ui.sel.z,ui.sel.s.range,'#fff2c8'); if(ui.sel.k==='den') this.showDisc(this.range2,ui.sel.rx,ui.sel.rz,.8,'#ffffff'); }
    if(ui.place&&ui.cur){ const ok=ui.ok; const T=TOWERS[ui.place]; this.showDisc(this.range,ui.cur.x,ui.cur.z,T.base.range*s.g.range,ok?'#b7f08a':'#ff5f45'); this.flock(TOWER_MODEL(ui.place),44).add(ui.cur.x,.06,ui.cur.z,0,T.h*TSC,this.t,0,0,0,ok?.7:1,ok?1:.2,ok?.5:.12,ok?.18:.6); }
    if(this.spot&&!ui.cur?.never){ this.spD=this.spD&&this.spD.parent===this.scene?this.spD:this.disc('#ffe08a'); this.showDisc(this.spD,this.spot[0],this.spot[1],.9+Math.sin(this.t*5)*.1); this.spD.material.uniforms.a.value=1.7; } else if(this.spD) this.spD.visible=false;
    if(ui.aim&&ui.cur){ const S=HERO.skills[ui.aim]; this.showDisc(this.range2,ui.cur.x,ui.cur.z,S.r,ui.aim==='ufo'?'#8ff2c8':'#ffd84f'); } }
}
