// 动物：挑选动作、减面、压缩贴图；狼的走跑扑咬为程序生成
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';import {prune,dedup,resample,simplify,weld,unpartition,quantize,meshopt} from '@gltf-transform/functions';
import {Quaternion as Q,Vector3 as V,Matrix4 as M} from 'three';import sharp from 'sharp';import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';import fs from 'fs';
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),W='/home/user/work/dl/',O='/home/user/work/out/';
const dn={Stand_Breathing_01:'idle',Stand_Eating_01:'eat',Walk:'walk',Trot:'trot',Sprint:'run',Hit_Stand_L01:'hit',Death_Stand_R01:'death'};
const L={
 doe:['sk/doe/m.glb',dn,.7],deer:['sk/deer/m.glb',dn,.7],elk:['sk/elk/m.glb',{...dn,Trans_Stand_to_Sprint:'charge'},.8],bighorn:['sk/bighorn/m.glb',dn,.7],
 bear:['sk/bear/m.glb',{Stand_Breathing_01:'idle',Stand_Eating_01:'eat',Walk:'walk',Trot:'trot',Sprint:'run',Attack_StandAngry_01_High:'atk',Attack_StandAngry_02_High:'atk2',Attack_Run_01_AttackF:'charge',StandHind_Breathing_01:'roarI',Trans_Stand_to_StandHind:'roar',Trans_StandHind_to_Stand:'roarO',Hit_Stand_F01:'hit',Death_Stand_R01:'death'},.9],
 hare:['sk/hare/m.glb',{'Armature|Idle  ':'idle','Armature|run ':'run','Armature|walk':'walk'},.4],
 golem:['sk/golem_phons/m.glb',{Idle:'idle',Walk:'walk',Attack1:'atk',Attack2:'atk2',Attack3:'slam',Defence1:'guard',IdlePieces:'pile'},1],
 fox:['quaternius-showcase/public/glb/animals_pack/Fox.glb',{'AnimalArmature|Idle':'idle','AnimalArmature|Idle_2_HeadLow':'sniff','AnimalArmature|Eating':'eat','AnimalArmature|Walk':'walk','AnimalArmature|Gallop':'run','AnimalArmature|Attack':'atk','AnimalArmature|Jump_ToIdle':'jump'},1],
 wolf:['sk/wolf_eso/m.glb',{'metarig|Idle':'idle0'},1]};
function wolf(D){const R=D.getRoot(),N=R.listNodes(),par=new Map();for(const n of N)for(const c of n.listChildren())par.set(c,n);const g=s=>N.find(n=>n.getName().replace(/_0\d+$/,'')===s);
 const wq=n=>{const p=par.get(n);const q=new Q(...n.getRotation());return p?wq(p).multiply(q):q};const wp=n=>{const m=x=>{const p=par.get(x);const k=new M().compose(new V(...x.getTranslation()),new Q(...x.getRotation()),new V(...x.getScale()));return p?m(p).multiply(k):k};return new V().setFromMatrixPosition(m(n))};
 const buf=R.listBuffers()[0],root=g('spine.004');let rootTop=N.find(n=>n.getName()==='_rootJoint');
 // spine.004 是骨架根；头朝 +Z
 const axis={x:new V(1,0,0),y:new V(0,1,0),z:new V(0,0,1)};
 const rest=new Map(N.map(n=>[n,new Q(...n.getRotation())])),pw=new Map(N.map(n=>[n,par.get(n)?wq(par.get(n)):new Q()]));
 const mk=(name,dur,f,n=16)=>{const A=D.createAnimation(name),t=new Float32Array(n+1).map((_,i)=>i/n*dur),ti=D.createAccessor().setType('SCALAR').setArray(t).setBuffer(buf),tr={};
  for(let i=0;i<=n;i++){const P=f(i/n);for(const k in P){(tr[k]??=[])[i]=P[k]}}
  for(const k in tr){if(k==='_y'||k==='_z')continue;const nd=g(k);if(!nd){console.log('no bone',k);continue}const a=new Float32Array((n+1)*4);tr[k].forEach((r,i)=>{const q=new Q();for(const [ax,deg] of Object.entries(r))q.multiply(new Q().setFromAxisAngle(axis[ax],deg*Math.PI/180));const p=pw.get(nd);p.clone().invert().multiply(q).multiply(p).multiply(rest.get(nd)).toArray(a,i*4)});
   A.addSampler(tr[k].s=D.createAnimationSampler().setInput(ti).setOutput(D.createAccessor().setType('VEC4').setArray(a).setBuffer(buf))).addChannel(D.createAnimationChannel().setTargetNode(nd).setTargetPath('rotation').setSampler(tr[k].s))}
  if(tr._y){const nd=rootTop,t0=nd.getTranslation(),sc=new M(),pp=par.get(nd);const m=x=>{const p=par.get(x);const k=new M().compose(new V(...x.getTranslation()),new Q(...x.getRotation()),new V(...x.getScale()));return p?m(p).multiply(k):k};const iv=m(pp).invert();const o=new V().applyMatrix4(iv);const a=new Float32Array((n+1)*3);tr._y.forEach((y,i)=>{new V(0,y,(tr._z?.[i])||0).applyMatrix4(iv).sub(o).add(new V(...t0)).toArray(a,i*3)});const s=D.createAnimationSampler().setInput(ti).setOutput(D.createAccessor().setType('VEC3').setArray(a).setBuffer(buf));A.addSampler(s).addChannel(D.createAnimationChannel().setTargetNode(nd).setTargetPath('translation').setSampler(s))}};
 const S=Math.sin,C=Math.cos,P2=Math.PI*2;
 const leg=(P,side,ph,A,front,lift)=>{const s=S(ph*P2),up=Math.max(0,C(ph*P2));if(front){P['front_thigh.'+side]={x:-A*s};P['front_shin.'+side]={x:lift*up};P['front_foot.'+side]={x:lift*.6*up}}else{P['thigh.'+side]={x:-A*s};P['shin.'+side]={x:lift*.8*up};P['foot.'+side]={x:-lift*.7*up}}};
 const tail=(P,k,a)=>{P['spine.003']={y:a*S(k*P2)};P['spine.002']={y:a*S(k*P2-.8)}};
 mk('idle',2.4,k=>({'spine.006':{x:1.5*S(k*P2)},'spine.009':{x:-2*S(k*P2+.5)},'spine.010':{y:5*S(k*P2)},...(()=>{const P={};tail(P,k,9);return P})()}));
 mk('walk',.95,k=>{const P={_y:.02*S(k*2*P2)};leg(P,'L',k,20,1,34);leg(P,'R',k+.5,20,1,34);leg(P,'L',k+.75,20,0,30);leg(P,'R',k+.25,20,0,30);P['spine.009']={x:3*S(k*2*P2)};tail(P,k,8);return P});
 mk('run',.46,k=>{const P={_y:.13*S(k*P2+.6)};leg(P,'L',k,42,1,64);leg(P,'R',k+.1,42,1,64);leg(P,'L',k+.5,42,0,54);leg(P,'R',k+.6,42,0,54);P['spine.006']={x:8*S(k*P2+2.6)};P['spine.007']={x:-10*S(k*P2+2.6)};P['spine.009']={x:6*S(k*P2)};P['spine.003']={x:14+8*S(k*P2)};return P});
 mk('atk',.75,k=>{const w=k<.35?k/.35:0,h=k>=.35&&k<.6?S((k-.35)/.25*Math.PI):0,P={_y:-.18*S(w*Math.PI/2)*(k<.35)+.35*h,_z:-.25*w+.7*h};P['spine.006']={x:12*w-26*h};P['spine.009']={x:10*w-22*h};P['spine.011']={x:-8*w+14*h};for(const s of 'LR'){P['front_thigh.'+s]={x:18*w-62*h};P['front_shin.'+s]={x:-10*w+30*h};P['thigh.'+s]={x:-14*w+34*h}}return P},20);
 mk('hit',.35,k=>({'spine.006':{y:14*S(k*Math.PI)},'spine.009':{y:22*S(k*Math.PI),x:8*S(k*Math.PI)},_y:-.05*S(k*Math.PI)}),8);
 mk('howl',2.6,k=>{const a=Math.min(1,Math.min(k,1-k)*5);return{'spine.008':{x:-16*a},'spine.009':{x:-26*a},'spine.010':{x:-14*a},'spine.003':{x:10*a}}});
 mk('death',.9,k=>{const a=Math.min(1,k*1.5),e=a*a*(3-2*a);const P={_y:-.95*e};P._root={};delete P._root;P['spine.004']={z:88*e};P['spine.009']={x:12*e};for(const s of 'LR'){P['front_thigh.'+s]={x:-22*e};P['thigh.'+s]={x:18*e}}return P},12);
 R.listAnimations().find(a=>a.getName()==='idle0')?.dispose();
}
// 去掉根骨位移、缩放轨道，降到 20 帧
const LOOP=new Set(['walk','trot','run','charge','atk','atk2','eat','hit']);
function clean(D){const buf=D.getRoot().listBuffers()[0];for(const A of D.getRoot().listAnimations()){const lp=LOOP.has(A.getName());let best=null,bd=0;const tc=[];
 for(const c of A.listChannels()){const p=c.getTargetPath();if(p==='scale'||p==='weights'){c.dispose();continue}if(p==='translation'){const o=c.getSampler().getOutput(),n=o.getCount(),a=o.getElement(0,[]);let m=0;for(let i=1;i<n;i++){const b=o.getElement(i,[]);m=Math.max(m,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}tc.push([c,m])}}
 tc.sort((x,y)=>y[1]-x[1]);tc.forEach(([c,m],i)=>{if(i>2||m<1e-4)c.dispose()});
 for(const c of A.listChannels()){const s=c.getSampler(),I=s.getInput().getArray(),o=s.getOutput(),n=I.length,sz=o.getElementSize(),dur=I[n-1]-I[0];if(n<3||s.getInterpolation()!=='LINEAR')continue;const N=Math.max(2,Math.round(dur*20)+1);if(N>=n&&!(lp&&c.getTargetPath()==='translation'))continue;const M=Math.min(N,n),t=new Float32Array(M),v=new Float32Array(M*sz),q0=new Q(),q1=new Q();const e0=o.getElement(0,[]),e1=o.getElement(n-1,[]);
  for(let k=0;k<M;k++){const T=I[0]+dur*k/(M-1);t[k]=T-I[0];let i=0;while(i<n-2&&I[i+1]<=T)i++;const a=(T-I[i])/((I[i+1]-I[i])||1),x=o.getElement(i,[]),y=o.getElement(i+1,[]);if(sz===4){q0.fromArray(x).slerp(q1.fromArray(y),Math.min(1,a)).toArray(v,k*4)}else for(let j=0;j<sz;j++)v[k*sz+j]=x[j]+(y[j]-x[j])*Math.min(1,a)-(lp?(e1[j]-e0[j])*k/(M-1):0)}
  const ns=D.createAnimationSampler().setInput(D.createAccessor().setType('SCALAR').setArray(t).setBuffer(buf)).setOutput(D.createAccessor().setType(o.getType()).setArray(v).setBuffer(buf));A.addSampler(ns);c.setSampler(ns)}
 const used=new Set(A.listChannels().map(c=>c.getSampler()));for(const x of A.listSamplers())if(!used.has(x))x.dispose()}}
await Promise.all(Object.entries(L).map(async([name,[f,keep,ratio]])=>{const D=await io.read(W+f);for(const a of D.getRoot().listAnimations()){const k=keep[a.getName()];if(k)a.setName(k);else{for(const x of a.listSamplers())x.dispose();for(const x of a.listChannels())x.dispose();a.dispose()}}
 if(name==='wolf')wolf(D);
 clean(D);
 for(const m of D.getRoot().listMaterials()){const sg=m.getExtension('KHR_materials_pbrSpecularGlossiness');if(sg){m.setBaseColorTexture(sg.getDiffuseTexture());m.setExtension('KHR_materials_pbrSpecularGlossiness',null)}m.setMetallicFactor(0).setRoughnessFactor(.95).setMetallicRoughnessTexture(null).setNormalTexture(null).setOcclusionTexture(null)}
 for(const m of D.getRoot().listMeshes())for(const p of m.listPrimitives())for(const s of ['TANGENT','TEXCOORD_1','TEXCOORD_2','COLOR_0'])if(!(name==='fox'&&s==='COLOR_0'))p.setAttribute(s,null);
 await D.transform(resample({tolerance:1e-3}),dedup(),prune({keepLeaves:true}),weld());if(ratio<1)await D.transform(simplify({simplifier:MeshoptSimplifier,ratio,error:.006}));
 for(const t of D.getRoot().listTextures()){const im=await sharp(Buffer.from(t.getImage())).resize(name==='bear'||name==='wolf'?1024:512).webp({quality:85}).toBuffer();t.setImage(new Uint8Array(im)).setMimeType('image/webp')}
 if(D.getRoot().listTextures().length)D.createExtension(EXTTextureWebP).setRequired(true);await D.transform(prune({keepLeaves:true}),unpartition());
 await D.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:14,quantizeNormal:8}));await io.write(O+name+'.glb',D);let tri=0;for(const m of D.getRoot().listMeshes())for(const p of m.listPrimitives())tri+=p.getIndices().getCount()/3;console.log(name,fs.statSync(O+name+'.glb').size>>10,'KB tris',tri|0,D.getRoot().listAnimations().map(a=>a.getName()).join(' '))}));
