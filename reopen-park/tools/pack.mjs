// 统一素材：解压、裁剪、合并、缩贴图到 webp、量化。输入输出目录由参数给出
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,simplify,textureCompress,quantize,flatten,join,dequantize} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const [,,src,out,list]=process.argv;
for(const s of JSON.parse(fs.readFileSync(list))){
  const d=await io.read(`${src}/${s.f}.glb`);
  if(s.nodes){for(const n of d.getRoot().listNodes())if(n.getMesh()&&!s.nodes.includes(n.getName()))n.dispose()}
  await d.transform(dequantize(),dedup(),flatten(),join(),weld());
  if(s.ratio)await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:s.ratio,error:.01}));
  await d.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[s.tex||512,s.tex||512],quality:86}),prune(),quantize({quantizePosition:14,quantizeTexcoord:12,quantizeNormal:8}));
  for(const x of d.getRoot().listExtensionsUsed())if(x.extensionName.includes('meshopt'))x.dispose();
  await io.write(`${out}/${s.o}.glb`,d);
  const t=d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+(p.getIndices()?.getCount()||0)/3,0);
  console.log(s.o,(fs.statSync(`${out}/${s.o}.glb`).size/1024|0)+'KB',t|0,d.getRoot().listTextures().map(t=>t.getSize()?.join('x')).join());
}
