import {THREE,S,V3,clamp,lerp,rnd} from './core.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {patch,tex} from './world.js';
const Q4=THREE.Quaternion;
export const CH={man:{h:1.74},woman:{h:1.63},nurse:{h:1.86},crawl:{h:1.72},father:{h:1.70},boss:{h:2.38}};
let AN,AB;const T={};
const PAR={Spine:'Hips',Spine1:'Spine',Spine2:'Spine1',Neck:'Spine2',Head:'Neck'};for(const s of['Left','Right'])Object.assign(PAR,{[s+'Shoulder']:'Spine2',[s+'Arm']:s+'Shoulder',[s+'ForeArm']:s+'Arm',[s+'Hand']:s+'ForeArm',[s+'UpLeg']:'Hips',[s+'Leg']:s+'UpLeg',[s+'Foot']:s+'Leg'});
export async function loadChars(){
  AN=await(await fetch('a/anim.json')).json();AB=new Int16Array(await(await fetch('a/anim.bin')).arrayBuffer());const L=new GLTFLoader();
  for(const k in CH)for(const c of'dnr')ct(k,c);await Promise.all(Object.keys(CH).map(async k=>{const g=await L.loadAsync(`a/${k}.glb`);T[k]=prep(k,g.scene)}))}
function prep(k,scene){
  const root=new THREE.Group();const turn=new THREE.Group();turn.rotation.y=-Math.PI/2;turn.add(scene);root.add(turn);root.updateMatrixWorld(true);
  const bones={};scene.traverse(o=>{const n=o.name.replace(/^mixamorig:?/,'');if(AN.bones.includes(n))bones[n]=o});
  const rw={},rp={};for(const b of AN.bones){rw[b]=bones[b].getWorldQuaternion(new Q4());rp[b]=bones[b].getWorldPosition(new V3())}
  const A={};const nx={LeftArm:'LeftForeArm',LeftForeArm:'LeftHand',LeftUpLeg:'LeftLeg',LeftLeg:'LeftFoot',RightArm:'RightForeArm',RightForeArm:'RightHand',RightUpLeg:'RightLeg',RightLeg:'RightFoot'};
  const toe=s=>{let o=null;scene.traverse(q=>{if(q.name.endsWith(s+'ToeBase'))o=q});return o.getWorldPosition(new V3())};
  for(const b of AN.bones){let q=new Q4();const d=AN.dirs[b];if(d){const e=(b.endsWith('Foot')?toe(b.slice(0,-4)):rp[nx[b]]).clone().sub(rp[b]).normalize();q.setFromUnitVectors(e,new V3(...d).normalize())}A[b]=q}
  A.LeftHand=A.LeftForeArm;A.RightHand=A.RightForeArm;for(const b in A)A[b]=A[b].clone().multiply(rw[b]);
  const hp=bones.Hips.parent,ip=new THREE.Matrix4().copy(hp.matrixWorld).invert(),pq=hp.getWorldQuaternion(new Q4()).invert(),hh=rp.Hips.y;
  const lq=new V3();const clips={};
  for(const c in AN.clips){const C=AN.clips[c],n=C.n,W=20*4+3,times=new Float32Array(n),tr={};for(const b of AN.bones)tr[b]=new Float32Array(n*4);const pos=new Float32Array(n*3);const wq={};for(const b of AN.bones)wq[b]=new Q4();const d=new Q4(),t=new Q4(),last={};
    for(let f=0;f<n;f++){times[f]=f/AN.fps;const o=C.o+f*W;AN.bones.forEach((b,i)=>{d.set(AB[o+i*4],AB[o+i*4+1],AB[o+i*4+2],AB[o+i*4+3]).normalize();wq[b].copy(d).multiply(A[b])});
      for(const b of AN.bones){const p=PAR[b];if(p)t.copy(wq[p]).invert().multiply(wq[b]);else t.copy(pq).multiply(wq[b]);if(last[b]&&last[b].dot(t)<0)t.set(-t.x,-t.y,-t.z,-t.w);(last[b]||(last[b]=new Q4())).copy(t);t.toArray(tr[b],f*4)}
      lq.set(AB[o+80]/4096*hh,AB[o+81]/4096*hh,AB[o+82]/4096*hh).applyMatrix4(ip).toArray(pos,f*3)}
    const tk=AN.bones.map(b=>new THREE.QuaternionKeyframeTrack(bones[b].name+'.quaternion',times,tr[b]));tk.push(new THREE.VectorKeyframeTrack(bones.Hips.name+'.position',times,pos));
    clips[c]=new THREE.AnimationClip(c,(n-1)/AN.fps,tk);clips[c].spd=C.speed||0;clips[c].hh=hh;clips[c].lp=C.loop}
  return{root,clips,hh}}
const TX={};const ct=(k,c)=>TX[k+c]||(TX[k+c]=(()=>{const t=tex(`t/chr_${k}_${c}.webp`,c=='d');return t})());
export class Actor{
  constructor(k){this.k=k;const t=T[k];this.o=new THREE.Group();const c=clone(t.root);this.b={};c.traverse(o=>{const n=o.name.replace(/^mixamorig:?/,'');if(AN.bones.includes(n))this.b[n]=o;if(o.isSkinnedMesh){this.mesh=o;o.frustumCulled=false;o.castShadow=o.receiveShadow=true}});
    this.s=CH[k].h;c.scale.setScalar(this.s);this.inner=c;this.o.add(c);this.dz={warm:{value:1},frost:{value:0},wet:{value:0},ry:0};
    const m=new THREE.MeshStandardMaterial({map:ct(k,'d'),normalMap:ct(k,'n'),roughnessMap:ct(k,'r'),metalnessMap:null,metalness:0,roughness:1});m.normalScale.set(1.1,1.1);this.mat=patch(m,'amb',this.dz,{key:'sk'});this.mesh.material=m;this.u=m.userData.u;
    this.mx=new THREE.AnimationMixer(c);this.clips=t.clips;this.act={};this.cur=null;this.hh=t.hh*this.s}
  // play clip; returns duration in s
  play(n,{fade=.25,rate=1,at=0,restart}={}){const c=this.clips[n];let a=this.act[n];if(!a){a=this.act[n]=this.mx.clipAction(c);if(!c.lp){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}else if(c.lp==2||n=='lie')a.setLoop(THREE.LoopPingPong)}
    a.timeScale=rate;if(this.cur===a&&!restart)return c.duration/rate;const p=this.cur;a.reset();a.enabled=true;a.time=at<0?c.duration:at;a.setEffectiveWeight(1);a.play();if(p&&p!==a){if(fade>0)a.crossFadeFrom(p,fade,false);else p.stop()}this.cur=a;this.cn=n;return c.duration/rate}
  // ground speed (m/s) the clip was recorded for at rate 1
  clipSpeed(n){return this.clips[n].spd*this.hh||1}
  tick(dt,upd=true){if(upd)this.mx.update(dt)}
  pose(n,t){this.play(n,{fade:0,restart:1});this.act[n].time=t;this.mx.update(0)}
  dispose(){this.o.removeFromParent();this.mx.stopAllAction()}
}
