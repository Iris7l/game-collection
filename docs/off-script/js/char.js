// 角色：载入 GLB、卡通着色、描边、程序化动作
import * as T from '../lib/three.js';
import {GLTFLoader} from '../lib/GLTFLoader.js';
import {clone as skClone} from '../lib/SkeletonUtils.js';
const L=new GLTFLoader(),cache=new Map();
export const SIZE={moe:1.32,yetta:1.36,sapo:1.12,volta:1.2,larry:1.18,pete:1.24,gloria:1.22,fuse:1.05,goon:1.12,bull:1.28,spit:1.2,lob:1.34,puff:1.05,crab:1.25,ref:1.2,octo:1.22,heavy:1.48,manager:1.18,bat:1.08,mole:1.05,snipe:1.32,spin:1.16,
  scrap:1.85,raccoon:1.6,gator:1.75,toad:1.7,frost:1.75,mammoth:1.95,devil:1.75,hound:1.75,shark:1.9};
const grad=(()=>{const t=new T.DataTexture(new Uint8Array([118,118,118,255,196,196,196,255,255,255,255,255]),3,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
export const toon=(o={})=>new T.MeshToonMaterial({gradientMap:grad,...o});
const outlineMat=()=>{const m=new T.MeshBasicMaterial({color:0x120c18,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*0.0095;')};m.customProgramCacheKey=()=>'ol';return m};
export const inkMat=outlineMat();
// 静态物件描边
export function ink(mesh,w=.018){const m=new T.MeshBasicMaterial({color:0x120c18,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(normal)*${w.toFixed(4)};`)};m.customProgramCacheKey=()=>'ink'+w;const o=new T.Mesh(mesh.geometry,m);o.raycast=()=>{};mesh.add(o);return mesh}
export function load(t){if(!cache.has(t))cache.set(t,L.loadAsync(`a/m/${t}.glb`).catch(e=>{console.warn('model',t,e);return null}));return cache.get(t)}
const V=T.Vector3,Q=T.Quaternion,E=T.Euler;
const BN=['hips','spine','chest','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR'];
// ---- 姿势：角度制，模型空间轴（x 右手边为负、y 上、z 朝前）。左手侧写 L，右侧自动镜像 ----
const mir=v=>[v[0],-v[1],-v[2]];
const P=(o)=>{const r={};for(const k in o){if(k.endsWith('B')){const b=k.slice(0,-1);r[b+'L']=o[k];r[b+'R']=mir(o[k])}else r[k]=o[k]}return r};
const REST=P({armB:[8,-14,-58],foreB:[-14,-22,-8],legB:[0,0,2],hips:[0,0,0]});
const POSE={
 rest:REST,
 guard:P({...{},armB:[-18,-52,-46],foreB:[-20,-68,20],legL:[-14,0,4],legR:[12,0,-4],spine:[8,0,0],chest:[4,0,0]}),
 wind:P({armL:[-10,-50,-40],foreL:[-20,-60,10],armR:[20,40,20],foreR:[0,80,0],chest:[0,-34,0],spine:[0,-14,0],hips:[0,-8,0],legL:[-22,0,4],legR:[18,0,-4]}),
 punch:P({armL:[10,-20,-55],foreL:[-20,-70,0],armR:[-4,88,6],foreR:[0,4,0],chest:[4,42,0],spine:[6,20,0],hips:[4,12,0],legL:[-34,0,4],shinL:[26,0,0],legR:[30,0,-4],_z:.22}),
 lift:P({armB:[-6,-20,62],foreB:[-10,-10,16],chest:[-14,0,0],spine:[-10,0,0],head:[-14,0,0],legB:[-10,0,8],shinB:[16,0,0],_y:-.03}),
 grab:P({armB:[-4,-78,-14],foreB:[0,-14,0],chest:[14,0,0],spine:[12,0,0],legB:[-20,0,8],shinB:[34,0,0],_y:-.08,_z:.12}),
 throwb:P({armB:[-60,-10,70],foreB:[-20,0,10],chest:[-34,0,0],spine:[-30,0,0],head:[-26,0,0],legB:[6,0,10],_y:-.04,_z:-.05}),
 swing:P({armL:[0,-70,-14],foreL:[0,-10,0],armR:[0,30,16],chest:[8,-60,0],spine:[6,-26,0],legB:[-12,0,10]}),
 swing2:P({armL:[0,10,-14],foreL:[0,-10,0],armR:[0,100,16],foreR:[0,14,0],chest:[8,62,0],spine:[6,28,0],hips:[0,14,0],legB:[-12,0,10]}),
 crouch:P({armB:[20,20,-50],foreB:[-30,-20,0],spine:[24,0,0],chest:[16,0,0],legB:[-58,0,10],shinB:[86,0,0],footB:[-22,0,0],_y:-.17}),
 fly:P({armB:[-30,20,24],foreB:[0,-20,0],spine:[24,0,0],chest:[10,0,0],head:[-24,0,0],legB:[34,0,10],shinB:[36,0,0]}),
 kick:P({armB:[10,30,-10],foreB:[-20,-30,0],spine:[-24,0,0],chest:[-10,0,0],legR:[-88,0,-6],shinR:[4,0,0],legL:[-70,0,6],shinL:[20,0,0],_y:.12}),
 stomp:P({armB:[-10,-20,-6],foreB:[-40,-40,0],spine:[10,0,0],legR:[-78,0,-10],shinR:[80,0,0],legL:[-4,0,4],_y:.05}),
 cast:P({armB:[0,-70,2],foreB:[0,-8,0],spine:[4,0,0],chest:[2,0,0],legL:[-20,0,4],legR:[18,0,-4],_z:.05}),
 roar:P({armB:[24,30,10],foreB:[-10,-30,30],chest:[-18,0,0],spine:[-10,0,0],head:[-22,0,0],legB:[-10,0,12],shinB:[14,0,0]}),
 hit:P({armB:[-10,-40,-10],foreB:[-20,-30,0],spine:[-22,0,8],chest:[-14,10,0],head:[-18,14,6],legL:[-24,0,4],legR:[8,0,-8],_z:-.08}),
 lie:P({armB:[0,0,6],foreB:[0,0,10],legB:[-6,0,12],_rx:-88,_y:.1,_z:-.32}),
 cheer:P({armB:[0,-10,70],foreB:[0,-10,26],chest:[-8,0,0],head:[-12,0,0]}),
 cheer2:P({armB:[0,-14,40],foreB:[0,-20,60],chest:[2,0,0],legB:[-16,0,4],shinB:[26,0,0],_y:-.05}),
 taunt:P({armL:[0,-60,-30],foreL:[-30,-60,30],armR:[10,20,-10],foreR:[-20,60,-10],chest:[0,16,0],head:[0,-10,8],hips:[0,10,0]}),
 throwA:P({armR:[-40,20,-60],foreR:[-10,40,-40],armL:[0,-70,-10],chest:[-12,-30,0],spine:[-10,-10,0],legL:[-20,0,4],legR:[14,0,-4]}),
 throwB:P({armR:[-10,90,30],foreR:[0,10,0],armL:[10,0,-50],chest:[22,34,0],spine:[16,10,0],legL:[-34,0,4],shinL:[20,0,0],legR:[26,0,-4],_z:.12}),
 belly:P({armB:[30,50,0],foreB:[0,-30,20],spine:[-26,0,0],chest:[-10,0,0],legB:[-16,0,8],shinB:[20,0,0],_z:.2}),
 tongue:P({armB:[30,30,-40],foreB:[-20,-20,0],spine:[26,0,0],chest:[12,0,0],head:[-14,0,0],legB:[-24,0,8],shinB:[34,0,0],_z:.1,_y:-.06}),
 spinP:P({armB:[0,0,0],foreB:[0,0,0],legB:[-4,0,8]}),
};
// 动作：[时刻, 姿势名]，最后回到 rest
const CLIP={
 punch:[[0,'rest'],[.14,'wind'],[.24,'punch'],[.4,'punch'],[.62,'rest']],
 foul:[[0,'rest'],[.16,'throwA'],[.3,'cast'],[.55,'cast'],[.75,'rest']],
 wide:[[0,'rest'],[.16,'swing'],[.3,'swing2'],[.45,'swing2'],[.68,'rest']],
 suplex:[[0,'rest'],[.12,'grab'],[.26,'grab'],[.44,'lift'],[.62,'throwb'],[.8,'throwb'],[1.05,'rest']],
 whip:[[0,'rest'],[.12,'grab'],[.24,'swing'],[.42,'swing2'],[.58,'swing2'],[.8,'rest']],
 hug:[[0,'rest'],[.14,'grab'],[.3,'guard'],[.62,'guard'],[.8,'rest']],
 stomp:[[0,'rest'],[.18,'stomp'],[.3,'crouch'],[.44,'crouch'],[.65,'rest']],
 roar:[[0,'rest'],[.16,'crouch'],[.34,'roar'],[.74,'roar'],[.95,'rest']],
 cast:[[0,'rest'],[.16,'wind'],[.28,'cast'],[.5,'cast'],[.7,'rest']],
 throw:[[0,'rest'],[.18,'throwA'],[.32,'throwB'],[.46,'throwB'],[.68,'rest']],
 kick:[[0,'rest'],[.1,'crouch'],[.22,'kick'],[.4,'kick'],[.62,'rest']],
 leap:[[0,'rest'],[.1,'crouch'],[.2,'fly'],[.46,'fly'],[.56,'crouch'],[.8,'rest']],
 belly:[[0,'rest'],[.14,'crouch'],[.24,'belly'],[.38,'belly'],[.6,'rest']],
 tongue:[[0,'rest'],[.1,'crouch'],[.2,'tongue'],[.5,'tongue'],[.7,'rest']],
 hit:[[0,'hit'],[.18,'hit'],[.42,'rest']],
 block:[[0,'rest'],[.08,'guard'],[.35,'guard'],[.55,'rest']],
 spin:[[0,'rest'],[.1,'spinP'],[.5,'spinP'],[.7,'rest']],
 taunt:[[0,'rest'],[.2,'taunt'],[1.0,'taunt'],[1.25,'rest']],
 up:[[0,'lie'],[.3,'crouch'],[.6,'rest']],
};
const ease=t=>t*t*(3-2*t);
const tq=new Q,tq2=new Q,te=new E,D=Math.PI/180;
export class Char{
  constructor(t,gltf){
    this.t=t;this.g=new T.Group();this.body=new T.Group();this.g.add(this.body);this.size=(SIZE[t]||1.2)*(SIZE[t]>1.55?1.08:1.16);this.face=0;this.yaw=0;this.clip=null;this.ct=0;this.loop=null;this.ph=Math.random()*9;this.cur={};this.flash=0;this.spd=.8+Math.random()*.4;this.mats=[];
    if(gltf){const m=skClone(gltf.scene);m.scale.setScalar(this.size);this.body.add(m);this.model=m;const B={};
      m.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh)this.sk=o});
      const src=this.sk;const mat=toon({map:src.material.map});if(mat.map){mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4}src.material=mat;src.castShadow=true;src.frustumCulled=false;this.mats.push(mat);
      const o=new T.SkinnedMesh(src.geometry,inkMat);o.bind(src.skeleton,src.bindMatrix);o.frustumCulled=false;o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale);src.parent.add(o);this.ol=o;
      m.updateMatrixWorld(true);const inv=m.getWorldQuaternion(new Q).invert();
      this.B=BN.map(n=>{const b=B[n];if(!b)return null;return{n,b,rq:b.quaternion.clone(),w:inv.clone().multiply(b.getWorldQuaternion(new Q)),wi:null,p:b.position.clone()}}).filter(Boolean);for(const b of this.B)b.wi=b.w.clone().invert();
      // 手臂绑定姿势过低的模型，先抬回接近水平，动作才不会穿进身体
      const mp=n=>m.worldToLocal(B[n].getWorldPosition(new V()));for(const sd of['L','R']){const b=this.B.find(b=>b.n==='arm'+sd);if(!b||!B['hand'+sd])continue;const d=mp('hand'+sd).sub(mp('arm'+sd)),an=Math.atan2(-d.y,Math.abs(d.x))/D;if(an>30)b.fix=new Q().setFromAxisAngle(new V(0,0,1),(an-18)*D*Math.sign(d.x))}
    }else{ // 模型没载入时，用原画做成硬纸立牌
      const tx=new T.TextureLoader().load(`a/p/${t}_f.webp`,x=>{const im=x.image,h=this.size,w=h*im.width/im.height;m.scale.set(w,h,1);m.position.y=h/2+.04});tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1,1),toon({map:tx,alphaTest:.5,side:T.DoubleSide}));m.castShadow=true;const b=new T.Mesh(new T.CylinderGeometry(.3,.33,.06,20),toon({color:0x5b4c86}));b.position.y=.03;this.body.add(m,ink(b));this.B=[];this.mats.push(m.material);this.flat=1}
    this.tmp={};this.apply(POSE.rest,1,0);
  }
  play(c,o={}){if(!CLIP[c])return 0;this.clip=CLIP[c];this.cname=c;this.ct=0;this.cs=o.s||1;this.hold=o.hold;return this.clip.at(-1)[0]/this.cs}
  setLoop(l){this.loop=l}
  look(d){this.face=[Math.PI,Math.PI/2,0,-Math.PI/2][d]}
  apply(p,k,time){ // 合成后的姿势写进骨骼
    const B=this.B;for(const b of B){const v=p[b.n]||[0,0,0];te.set(v[0]*D,v[1]*D,v[2]*D,'YXZ');tq.setFromEuler(te);if(b.fix)tq.multiply(b.fix);tq2.copy(b.wi).multiply(tq).multiply(b.w);b.b.quaternion.copy(b.rq).multiply(tq2)}
    this.body.position.y=((p._y||0))*this.size+(this.air||0);this.body.position.z=(p._z||0)*this.size;this.body.rotation.x=(p._rx||0)*D;
  }
  update(dt,time){
    const mix=(a,b,k)=>{const r=this.tmp;const ks=new Set([...Object.keys(a),...Object.keys(b)]);for(const n in r)if(!ks.has(n))delete r[n];for(const n of ks){const x=a[n],y=b[n];if(n[0]==='_')r[n]=(x||0)+((y||0)-(x||0))*k;else{const X=x||Z,Y=y||Z;r[n]=[X[0]+(Y[0]-X[0])*k,X[1]+(Y[1]-X[1])*k,X[2]+(Y[2]-X[2])*k]}}return r};
    let p;const t=time*this.spd+this.ph;
    if(this.clip){this.ct+=dt*this.cs;const c=this.clip,e=c.at(-1);if(this.ct>=e[0]){if(!this.hold)this.clip=null;p={...POSE[e[1]]}}else{let i=0;while(c[i+1][0]<=this.ct)i++;const a=c[i],b=c[i+1];p={...mix(POSE[a[1]],POSE[b[1]],ease((this.ct-a[0])/(b[0]-a[0])))}}}
    if(!p){
      if(this.loop==='walk'||this.loop==='run'){const r=this.loop==='run'?1.5:1,s=Math.sin(time*13*r),c=Math.cos(time*13*r);p={...REST,legL:[s*42*r,0,3],legR:[-s*42*r,0,-3],shinL:[Math.max(0,c)*46,0,0],shinR:[Math.max(0,-c)*46,0,0],armL:[-s*30,-20,-52],armR:[s*30,20,52],foreL:[0,-50,0],foreR:[0,50,0],spine:[8*r,s*8,0],_y:Math.abs(c)*.05}}
      else if(this.loop==='fall'){p={...POSE.hit,_rx:-30}}
      else if(this.loop==='lie'){p={...POSE.lie}}
      else if(this.loop==='cheer'){const k=(Math.sin(t*7)+1)/2;p={...mix(POSE.cheer,POSE.cheer2,ease(k))};p._y=(p._y||0)+Math.abs(Math.sin(t*7))*.12}
      else{const s=Math.sin(t*2.2),q=Math.sin(t*1.1);p={...REST,chest:[s*2.4,q*4,0],spine:[s*1.4+2,0,q*1.6],head:[-s*2,q*7,0],armL:[8+s*3,-16,-56+s*3],armR:[8+s*3,16,56-s*3],foreL:[-16,-30+s*4,-8],foreR:[-16,30-s*4,8],legL:[-5,0,3],legR:[5,0,-3],hips:[0,q*2,q*1.4]};
        if(this.tense){p={...mix(p,POSE.guard,.75)};p._y=Math.abs(Math.sin(t*5))*.025}}
    }
    if(!this.clip&&this.last&&this.blend>0){this.blend=Math.max(0,this.blend-dt*7);p={...mix(p,this.last,ease(this.blend))}}
    if(this.clip){this.last={...p};this.blend=0}else if(this.lastLoop!==this.loop){this.blend=1;this.lastLoop=this.loop}else if(this.blend<=0||!this.last)this.last={...p};
    this.apply(p);
    let dy=this.face-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*13);this.body.rotation.y=(this.flat?Math.sin(this.yaw)*.45:this.yaw)+(this.cname==='spin'&&this.clip?this.ct*30:0);
    this.body.rotation.order='YXZ';
    const z=this.body.position.z;this.body.position.x=Math.sin(this.yaw)*z;this.body.position.z=Math.cos(this.yaw)*z;
    if(this.flash>0){this.flash-=dt*4;const f=Math.max(0,this.flash);for(const m of this.mats)m.emissive.setRGB(f,f*.8,f*.7)}else if(this.glow){for(const m of this.mats)m.emissive.setRGB(...this.glow)}else for(const m of this.mats)m.emissive.setRGB(0,0,0);
    if(this.sq){this.sq=Math.max(0,this.sq-dt*4);const s=Math.sin(this.sq*Math.PI)*.22*this.sq;this.body.scale.set(1+s,1-s,1+s)}else this.body.scale.setScalar(1);
  }
}
const Z=[0,0,0];
export async function makeChar(t){return new Char(t,await load(t))}
