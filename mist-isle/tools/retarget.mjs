// 把 Universal Animation Library 的动作按世界空间旋转差重定向到任意人形骨骼
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup,resample,textureCompress,simplify,weld,meshopt} from '@gltf-transform/functions';
import {Quaternion as Q,Vector3 as V,Matrix4 as M} from 'three';import sharp from 'sharp';import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';
const [,,tgt,out,cfgs]=process.argv,cfg=JSON.parse(cfgs);
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const U='/home/user/work/dl/tilakverse-assets/quaternius/';
const S=[await io.read(U+'universal-animation-library/Unreal-Godot/UAL1.glb'),await io.read(U+'universal-animation-library-2/Unreal-Godot/UAL2.glb'),...await Promise.all((cfg.extra||[]).map(f=>io.read(f)))];const still={};
const D=await io.read(tgt);D.getRoot().listAnimations().forEach(a=>{a.listSamplers().forEach(x=>x.dispose());a.listChannels().forEach(x=>x.dispose());a.dispose()});
// rotation of a matrix that may carry scale; the result must be unit length or bones pulse between keys
const rotOf=m=>{const q=new Q();m.decompose(new V(),q,new V());return q.normalize()};
const FPS=cfg.fps||20;
const world=(doc)=>{ // name -> {node,parent}
  const par=new Map();for(const n of doc.getRoot().listNodes())for(const c of n.listChildren())par.set(c,n);return par};
const wm=(n,par,ov)=>{const o=ov&&ov.get(n);const m=new M().compose(new V(...(o?.t||n.getTranslation())),new Q(...(o?.r||n.getRotation())),new V(...n.getScale()));const p=par.get(n);return p?wm(p,par,ov).multiply(m):m};
const mix={pelvis:'Hips',spine_01:'Spine',spine_02:'Spine1',spine_03:'Spine2',neck_01:'Neck',Head:'Head'};
for(const [s,L] of [['l','Left'],['r','Right']]){Object.assign(mix,{['clavicle_'+s]:L+'Shoulder',['upperarm_'+s]:L+'Arm',['lowerarm_'+s]:L+'ForeArm',['hand_'+s]:L+'Hand',['thigh_'+s]:L+'UpLeg',['calf_'+s]:L+'Leg',['foot_'+s]:L+'Foot',['ball_'+s]:L+'ToeBase'});
 for(const [f,F] of [['index','Index'],['middle','Middle'],['ring','Ring'],['pinky','Pinky'],['thumb','Thumb']])for(const i of [1,2,3])mix[`${f}_0${i}_${s}`]=`${L}Hand${F}${i}`}
const tn=D.getRoot().listNodes(),tpar=world(D);
const T={};for(const s in mix){const n=cfg.mixamo?tn.find(n=>n.getName().replace(/_\d+$/,'').replace('mixamorig:','')===mix[s]):tn.find(n=>n.getName()===s);if(n)T[s]=n}
console.log('mapped',Object.keys(T).length);
const childOf={pelvis:'spine_01',spine_01:'spine_02',spine_02:'spine_03',spine_03:'neck_01',neck_01:'Head'};
for(const s of 'lr')Object.assign(childOf,{['clavicle_'+s]:'upperarm_'+s,['upperarm_'+s]:'lowerarm_'+s,['lowerarm_'+s]:'hand_'+s,['hand_'+s]:'middle_01_'+s,['thigh_'+s]:'calf_'+s,['calf_'+s]:'foot_'+s,['foot_'+s]:'ball_'+s,...Object.fromEntries(['index','middle','ring','pinky','thumb'].flatMap(f=>[[`${f}_01_${s}`,`${f}_02_${s}`],[`${f}_02_${s}`,`${f}_03_${s}`]]))});
const noalign=new Set(cfg.noalign||[]);
const buf=D.getRoot().listBuffers()[0];
const order=Object.keys(T);
const trest={},thead={};for(const s of order){const w=wm(T[s],tpar);trest[s]=rotOf(w);thead[s]=new V().setFromMatrixPosition(w)}
const LEG=thead.thigh_l.distanceTo(thead.calf_l)+thead.calf_l.distanceTo(thead.foot_l);
for(const [want,as,opt] of cfg.clips){
 const doc=S.find(d=>d.getRoot().listAnimations().some(a=>a.getName()===want));if(!doc){console.log('missing',want);continue}
 const an=doc.getRoot().listAnimations().find(a=>a.getName()===want),par=world(doc),nodes=doc.getRoot().listNodes(),src={};
 for(const s of order)src[s]=nodes.find(n=>n.getName()===s);const ord=order.filter(s=>src[s]); // motion capture has no fingers
 const chans=an.listChannels().map(c=>({n:c.getTargetNode(),p:c.getTargetPath(),t:c.getSampler().getInput().getArray(),v:c.getSampler().getOutput()}));
 const dur=Math.max(...chans.map(c=>c.t[c.t.length-1])),t0=opt?.from||0,t1=Math.min(opt?.to||dur,dur),N=Math.max(2,Math.round((t1-t0)*FPS)+1);
 const srest={},shead={};for(const s of ord){const w=wm(src[s],par);srest[s]=rotOf(w);shead[s]=new V().setFromMatrixPosition(w)}
 const sLEG=shead.thigh_l.distanceTo(shead.calf_l)+shead.calf_l.distanceTo(shead.foot_l),k=LEG/sLEG;
 const tr={};for(const s of ord){const c=childOf[s];let q=new Q();if(c&&T[c]&&src[c]&&!noalign.has(s)){q.setFromUnitVectors(thead[c].clone().sub(thead[s]).normalize(),shead[c].clone().sub(shead[s]).normalize())}else if(s.startsWith('hand')||/_03_/.test(s)){const p=s.replace('hand','lowerarm').replace('_03_','_02_');q=(tr[p]?.c||new Q()).clone()}tr[s]={c:q,r:q.clone().multiply(trest[s])}}
 const times=new Float32Array(N),rot={},hip=new Float32Array(N*3);for(const s of ord)rot[s]=new Float32Array(N*4);
 for(let f=0;f<N;f++){const t=t0+(t1-t0)*f/(N-1);times[f]=t-t0;const ov=new Map();
  for(const c of chans){let i=0;while(i<c.t.length-1&&c.t[i+1]<=t)i++;const j=Math.min(i+1,c.t.length-1),a=j>i?Math.min(1,Math.max(0,(t-c.t[i])/(c.t[j]-c.t[i]))):0;const A=c.v.getElement(i,[]),B=c.v.getElement(j,[]);let o=ov.get(c.n);if(!o)ov.set(c.n,o={});
   if(c.p==='rotation')o.r=new Q(...A).slerp(new Q(...B),a).toArray();else if(c.p==='translation')o.t=A.map((x,q)=>x+(B[q]-x)*a)}
  const tw={},done=new Map();
  for(const s of ord){const w=wm(src[s],par,ov);const q=rotOf(w);tw[s]=q.multiply(srest[s].clone().invert()).multiply(tr[s].r);if(cfg.damp?.[s]!=null)tw[s]=trest[s].clone().slerp(tw[s],cfg.damp[s])}
  // to local, parents first
  const local=(s)=>{const n=T[s];let p=tpar.get(n);let pw=new Q();const chain=[];while(p){const ps=order.find(x=>T[x]===p);if(ps){pw=tw[ps].clone();break}chain.unshift(new Q(...p.getRotation()));p=tpar.get(p)}for(const c of chain)pw.multiply(c);return pw.invert().multiply(tw[s])};
  for(const s of ord){const l=local(s);if(f){const pr=new Q().fromArray(rot[s],(f-1)*4);if(pr.dot(l)<0)l.set(-l.x,-l.y,-l.z,-l.w)}l.normalize().toArray(rot[s],f*4)}
  const sp=new V().setFromMatrixPosition(wm(src.pelvis,par,ov)).sub(shead.pelvis).multiplyScalar(k);if(opt?.dy)sp.y+=opt.dy;if(opt?.inplace){sp.x*=.0;sp.z*=.0}
  const hp=tpar.get(T.pelvis),iw=hp?wm(hp,tpar).invert():new M();thead.pelvis.clone().add(sp).applyMatrix4(iw).toArray(hip,f*3)}
 const A=D.createAnimation(as),ti=D.createAccessor().setType('SCALAR').setArray(times).setBuffer(buf);
 const add=(n,p,ty,arr)=>{const sm=D.createAnimationSampler().setInput(ti).setOutput(D.createAccessor().setType(ty).setArray(arr).setBuffer(buf));A.addSampler(sm).addChannel(D.createAnimationChannel().setTargetNode(n).setTargetPath(p).setSampler(sm))};
 for(const s of ord)add(T[s],'rotation','VEC4',rot[s]);if(as==='jog0')for(const s of order)still[s]=rot[s].slice(0,4);for(const s of order)if(!src[s]&&still[s]){const a=new Float32Array(N*4);for(let f=0;f<N;f++)a.set(still[s],f*4);add(T[s],'rotation','VEC4',a)}add(T.pelvis,'translation','VEC3',hip);
}
for(const a of D.getRoot().listAnimations())if(a.getName()==='jog0'){for(const c of a.listChannels())c.dispose();for(const x of a.listSamplers())x.dispose();a.dispose()}
await D.transform(resample({tolerance:5e-4}),dedup(),prune({keepLeaves:true}),weld());
if(cfg.simplify)await D.transform(simplify({simplifier:MeshoptSimplifier,ratio:cfg.simplify,error:.004}));
for(const t of D.getRoot().listTextures()){const s=t.getSize()||[0,0];const mx=cfg.tex||1024;const im=await sharp(Buffer.from(t.getImage())).resize(Math.min(mx,s[0]),Math.min(mx,s[1])).webp({quality:86}).toBuffer();t.setImage(new Uint8Array(im)).setMimeType('image/webp')}
if(D.getRoot().listTextures().length){const {EXTTextureWebP}=await import('@gltf-transform/extensions');D.createExtension(EXTTextureWebP).setRequired(true)}
await D.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:14,quantizeNormal:8}));await io.write(out,D);console.log(out,(await import('fs')).statSync(out).size>>10,'KB',D.getRoot().listAnimations().map(a=>a.getName()).join(' '));
