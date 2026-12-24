// retarget.mjs outPrefix char=path ... : world-space retarget of UAL1/UAL2 clips on mixamo-named rigs
import fs from 'fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import * as T from 'three';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),X='../dl/oga/x/';
const FPS=15;
const U1=X+'universal-animation-library/Animation Library[Standard]/Godot/AnimationLibrary_Godot_Standard.glb',U2=X+'universal-animation-library-2/Universal Animation Library 2 [Standard]/Unreal-Godot/UAL2_Standard.glb';
const CL={[U1]:{idle:'Idle_Loop',walk:'Walk_Loop',run:'Jog_Fwd_Loop',talk:'Idle_Talking_Loop',act:'Interact',pick:'PickUp_Table',kneel:'Fixing_Kneeling',sit:'Sitting_Idle_Loop',dance:'Dance_Loop',sword:'Sword_Attack',cast:'Spell_Simple_Shoot',hold:'Idle_Torch_Loop',push:'Push_Loop',hit:'Hit_Chest',fall:'Death01'},
[U2]:{harvest:'Farm_Harvest',plant:'Farm_PlantSeed',water:'Farm_Watering',chop:'TreeChopping_Loop',fold:'Idle_FoldArms_Loop',carry:'Walk_Carry_Loop',eat:'Consume',yes:'Yes',no:'Idle_No_Loop',throw:'OverhandThrow',wake:'LayToIdle'}};
const M1={Hips:'DEF-hips',Spine:'DEF-spine.001',Spine1:'DEF-spine.002',Spine2:'DEF-spine.003',Neck:'DEF-neck',Head:'DEF-head'};
const M2={Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'Head'};
for(const[S,s,l]of[['Left','.L','_l'],['Right','.R','_r']]){const a={Shoulder:'shoulder',Arm:'upper_arm',ForeArm:'forearm',Hand:'hand',UpLeg:'thigh',Leg:'shin',Foot:'foot',ToeBase:'toe'},b={Shoulder:'clavicle',Arm:'upperarm',ForeArm:'lowerarm',Hand:'hand',UpLeg:'thigh',Leg:'calf',Foot:'foot',ToeBase:'ball'};for(const k in a){M1[S+k]='DEF-'+a[k]+s;M2[S+k]=b[k]+l}}
const NEXT={};for(const S of['Left','Right'])Object.assign(NEXT,{[S+'Arm']:S+'ForeArm',[S+'ForeArm']:S+'Hand',[S+'UpLeg']:S+'Leg',[S+'Leg']:S+'Foot',[S+'Shoulder']:S+'Arm'});
const san=s=>s.replace(/mixamorig:?/,'');
function rig(doc){const N={};const mk=(n,p)=>{const o=new T.Object3D();o.name=n.getName();o.position.fromArray(n.getTranslation());o.quaternion.fromArray(n.getRotation());o.scale.fromArray(n.getScale());p.add(o);N[o.name]=N[san(o.name)]=o;o.src=n;n.listChildren().forEach(c=>mk(c,o))};const R=new T.Object3D();doc.getRoot().listScenes()[0].listChildren().forEach(n=>mk(n,R));R.updateMatrixWorld(true);return{R,N}}
const wq=o=>o.getWorldQuaternion(new T.Quaternion()),wp=o=>o.getWorldPosition(new T.Vector3());
const src=[];for(const f in CL){const d=await io.read(f),r=rig(d),M=f===U1?M1:M2;const rest={};for(const k in M){const o=r.N[M[k]];if(!o)console.log('miss',M[k]);rest[k]={q:wq(o),p:wp(o)}}
 const an={};for(const c in CL[f]){const a=d.getRoot().listAnimations().find(a=>a.getName()===CL[f][c]);if(!a){console.log('noclip',c);continue}
  const ch=a.listChannels().map(h=>{const s=h.getSampler();return{o:r.N[h.getTargetNode().getName()],p:h.getTargetPath(),t:s.getInput().getArray(),v:s.getOutput().getArray()}});const dur=Math.max(...ch.map(h=>h.t[h.t.length-1]));const n=Math.max(2,Math.round(dur*FPS)+1),fr=[];
  for(let i=0;i<n;i++){const t=i/(n-1)*dur;for(const h of ch){const w=h.p==='rotation'?4:3;if(h.p==='scale')continue;let k=0;while(k<h.t.length-1&&h.t[k+1]<t)k++;const k2=Math.min(k+1,h.t.length-1),a0=h.t[k2]>h.t[k]?Math.min(1,Math.max(0,(t-h.t[k])/(h.t[k2]-h.t[k]))):0;const A=Array.from(h.v.slice(k*w,k*w+w)),B=Array.from(h.v.slice(k2*w,k2*w+w));if(w===4)h.o.quaternion.fromArray(A).slerp(new T.Quaternion().fromArray(B),a0);else h.o.position.set(...A.map((x,j)=>x+(B[j]-x)*a0))}
   r.R.updateMatrixWorld(true);const f0={};for(const k in M){const o=r.N[M[k]];f0[k]=wq(o)}f0.hp=wp(r.N[M.Hips]);fr.push(f0)}
  an[c]={dur,fr}}
 src.push({rest,an})}
const out={},bufs=[];let off=0;
for(const a of process.argv.slice(3)){const[n,p]=a.split('=');const d=await io.read(p),r=rig(d);{const L=o=>{const v=wp(o.LeftUpLeg).sub(wp(o.RightUpLeg));return Math.atan2(v.x,v.z)},S=src[0].rest,w=S.LeftUpLeg.p.clone().sub(S.RightUpLeg.p),yaw=Math.atan2(w.x,w.z)-L(r.N);r.R.rotation.y=yaw;r.R.updateMatrixWorld(true);console.log(n,'yaw fix',Math.round(yaw*57.3))}const K=Object.keys(M1).filter(k=>r.N[k]);const rest={};for(const k of K)rest[k]={q:wq(r.N[k]),p:wp(r.N[k])};
 const order=[];r.R.traverse(o=>{const k=san(o.name);if(K.includes(k)&&!order.includes(k))order.push(k)});
 const pinv=wq(r.N.Hips.parent).invert();const psc=r.N.Hips.parent.getWorldScale(new T.Vector3()).x;
 out[n]={bones:order.map(k=>r.N[k].name),clips:{}};
 for(const s of src){const al={};for(const k of order){al[k]=new T.Quaternion();const nx=NEXT[k];if(nx&&rest[nx]&&s.rest[nx]){const dt=rest[nx].p.clone().sub(rest[k].p).normalize(),ds=s.rest[nx].p.clone().sub(s.rest[k].p).normalize();al[k].setFromUnitVectors(dt,ds)}}
  for(const S of['Left','Right'])al[S+'Hand'].copy(al[S+'ForeArm']);
  const sc=rest.Hips.p.y/s.rest.Hips.p.y;
  for(const c in s.an){const{dur,fr}=s.an[c];const q=new Int16Array(fr.length*order.length*4),hp=new Float32Array(fr.length*3);
   fr.forEach((f,i)=>{const W={};order.forEach((k,j)=>{const w=f[k].clone().multiply(s.rest[k].q.clone().invert()).multiply(al[k]).multiply(rest[k].q);const o=r.N[k];if(k==='Head')w.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.21));
     // parent world: nearest mapped ancestor posed, times rest offset between
     let par=o.parent,chain=[];while(par&&!order.includes(san(par.name))&&par.parent){chain.unshift(par);par=par.parent}
     let pq=par&&W[san(par.name)]?W[san(par.name)].clone():r.R.quaternion.clone();for(const z of chain)pq.multiply(z.quaternion);
     W[k]=w;const l=pq.invert().multiply(w).normalize();if(i>0){const pi=((i-1)*order.length+j)*4;if(l.x*q[pi]+l.y*q[pi+1]+l.z*q[pi+2]+l.w*q[pi+3]<0)l.set(-l.x,-l.y,-l.z,-l.w)}
     const x=(i*order.length+j)*4;q[x]=l.x*32767;q[x+1]=l.y*32767;q[x+2]=l.z*32767;q[x+3]=l.w*32767});
    const dp=f.hp.clone().sub(s.rest.Hips.p).multiplyScalar(sc);if(/walk|run|carry|push/.test(c)){dp.x=0;dp.z=0}
    const wpv=rest.Hips.p.clone().add(dp);r.N.Hips.parent.worldToLocal(wpv);hp.set([wpv.x,wpv.y,wpv.z],i*3)});
   out[n].clips[c]={d:+dur.toFixed(3),n:fr.length,o:off};for(const b of[hp,q]){const B=Buffer.from(b.buffer);const pad=(4-B.length%4)%4;bufs.push(B,Buffer.alloc(pad));off+=B.length+pad}}}
 console.log(n,order.length,Object.keys(out[n].clips).length)}
fs.writeFileSync(process.argv[2]+'.json',JSON.stringify(out));fs.writeFileSync(process.argv[2]+'.bin',Buffer.concat(bufs));console.log('bytes',off)
