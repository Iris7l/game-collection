import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,resample,quantize,textureCompress,mergeDocuments,unpartition,weld} from '@gltf-transform/functions';import sharp from 'sharp';import fs from 'fs';import path from 'path';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const K=(process.env.KAYKIT||'kaykit').replace(/\/?$/,'/');// 下载好的 KayKit 素材包目录
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const files=walk(K).filter(f=>/\.(gltf|glb)$/.test(f));
export const find=n=>{const m=files.filter(f=>path.basename(f).replace(/\.gltf\.glb$|\.gltf$|\.glb$/,'')===n);if(!m.length)throw Error('missing '+n);return m[0]};
const DEF=/^(root|hips|spine|chest|head|(upperarm|lowerarm|wrist|hand|handslot|upperleg|lowerleg|foot|toes)\.[lr])$/;
export async function chars(list,out){const doc=new Document();
 for(const n of list){const d=await io.read(find(n));d.getRoot().listAnimations().forEach(a=>{a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>{const i=c.getInput(),o=c.getOutput();c.dispose();i&&i.dispose();o&&o.dispose()});a.dispose()});
  const sc=d.getRoot().listScenes()[0];const h=d.createNode(n);for(const c of sc.listChildren()){sc.removeChild(c);h.addChild(c)}sc.addChild(h);
  d.getRoot().listNodes().forEach(x=>{if(x!==h&&/IK|control-/.test(x.getName()))x.setExtras({ik:1})});mergeDocuments(doc,d)}
 const [s,...r]=doc.getRoot().listScenes();for(const q of r){for(const c of q.listChildren())s.addChild(c);q.dispose()}
 await doc.transform(dedup(),prune({keepLeaves:true}),weld(),quantize({pattern:/^(NORMAL|TEXCOORD|WEIGHTS|JOINTS)/}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:92}),unpartition());
 await io.write(out,doc)}
export async function anims(src,names,out){const d=await io.read(find(src));
 for(const a of d.getRoot().listAnimations()){if(!names.includes(a.getName())){a.dispose();continue}
  for(const c of a.listChannels()){const n=c.getTargetNode().getName(),p=c.getTargetPath();if(!DEF.test(n)||p==='scale'||(p==='translation'&&!/^(hips|root)$/.test(n))){const s=c.getSampler();c.dispose();s.dispose()}}}
 d.getRoot().listNodes().forEach(n=>n.setMesh(null).setSkin(null));d.getRoot().listMeshes().forEach(m=>m.dispose());d.getRoot().listSkins().forEach(m=>m.dispose());
 d.getRoot().listMaterials().forEach(m=>m.dispose());d.getRoot().listTextures().forEach(m=>m.dispose());
 await d.transform(resample({tolerance:2e-3}),prune({keepLeaves:true}),quantize(),unpartition());await io.write(out,d);console.log(d.getRoot().listAnimations().length,'clips')}
export async function props(names,out,size=1024){const doc=new Document();
 for(const n of names){const d=await io.read(find(n));const sc=d.getRoot().listScenes()[0];const h=d.createNode(n);for(const c of sc.listChildren()){sc.removeChild(c);h.addChild(c)}sc.addChild(h);mergeDocuments(doc,d)}
 const [s,...r]=doc.getRoot().listScenes();for(const q of r){for(const c of q.listChildren())s.addChild(c);q.dispose()}
 await doc.transform(dedup(),prune({keepLeaves:true}),weld(),quantize(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[size,size],quality:92}),dedup(),unpartition());await io.write(out,doc)}
