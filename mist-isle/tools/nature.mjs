// Pack the CC0 nature models into one file, with two detail levels per tree.
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {weld,prune,dedup,mergeDocuments,meshopt,quantize,reorder,unpartition} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await S.ready;
const Q='dl/tilakverse-assets/quaternius/',N=Q+'stylized-nature-megakit/glTF/',B=Q+'stylized-nature-pack/glTF/';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const r=(p,a)=>a.map(i=>p+'_'+i);
// [dir, names, trunk tris L0, trunk tris L1, leaf keep L0, leaf keep L1]
const L=[[N,r('CommonTree',[1,2,3,5]),900,160,.8,.24],[N,r('Pine',[1,2,3,4,5]),800,140,1,1],[N,r('TwistedTree',[1,2,4,5]),1400,260,.8,.22],[N,r('DeadTree',[1,2,3,5]),2200,800,1,1],[B,r('BirchTree',[1,2,4,5]),700,140,.8,.24],
[N,['Bush_Common','Bush_Common_Flowers'],0,0,.55,.2],[N,['Clover_1','Fern_1','Flower_3_Group','Flower_4_Group','Grass_Common_Short','Grass_Common_Tall','Grass_Wispy_Short','Grass_Wispy_Tall','Mushroom_Common','Mushroom_Laetiporus','Plant_1','Plant_7','Pebble_Round_1','Petal_1','Rock_Medium_1','Rock_Medium_2','Rock_Medium_3'],500,0,1,0]];
const out=new Document();const buf=out.createBuffer();out.createScene();const mats={},texs={};
async function tex(t,leaf){const k=t.getURI();if(texs[k])return texs[k];const sz=/Rocks|^Leaves\.png/.test(k)?1024:512;
 let im=sharp(Buffer.from(t.getImage())).resize(sz,sz,{fit:'fill'});
 // bleed colour under transparent pixels so mipmaps have no dark halo
 const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});let s=[0,0,0],n=0;for(let i=0;i<data.length;i+=4)if(data[i+3]>200){s[0]+=data[i];s[1]+=data[i+1];s[2]+=data[i+2];n++}
 for(let i=0;i<data.length;i+=4){const a=data[i+3]/255;if(a<.5)for(let c=0;c<3;c++)data[i+c]=data[i+c]*a*2+s[c]/n*(1-a*2)}
 const w=await sharp(data,{raw:info}).webp({quality:84,alphaQuality:80}).toBuffer();return texs[k]=out.createTexture(k.replace(/\..*/,'')).setImage(w).setMimeType('image/webp')}
const tx2=out.createExtension(ALL_EXTENSIONS.find(e=>e.EXTENSION_NAME==='EXT_texture_webp')).setRequired(true);
function thin(P,Nn,U,I,keep){ // drop whole leaf cards, enlarge the rest
 const m=P.length/3,par=[...Array(m).keys()],f=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
 const h=new Map();for(let i=0;i<m;i++){const k=P.slice(i*3,i*3+3).map(v=>v.toFixed(4)).join();if(h.has(k))par[f(i)]=f(h.get(k));else h.set(k,i)}
 for(let i=0;i<I.length;i+=3){par[f(I[i])]=f(I[i+1]);par[f(I[i+2])]=f(I[i+1])}
 const g=new Map();for(let i=0;i<I.length;i+=3){const k=f(I[i]);(g.get(k)||g.set(k,[]).get(k)).push(I[i],I[i+1],I[i+2])}
 const a=[...g.values()];if(a.length<8)return [P,I,a.length];const s=Math.min(1.75,Math.pow(1/keep,.42)),np=P.slice(),o=[];let acc=0;
 a.forEach((t,i)=>{acc+=keep;if(acc<1&&keep<1)return;acc-=1;o.push(...t);const v=[...new Set(t)],c=[0,0,0];v.forEach(j=>{for(let q=0;q<3;q++)c[q]+=P[j*3+q]/v.length});v.forEach(j=>{for(let q=0;q<3;q++)np[j*3+q]=c[q]+(P[j*3+q]-c[q])*s})});
 return [np,o,a.length]}
let rep=[];
for(const [dir,names,t0,t1,k0,k1] of L)for(const nm of names){const d=await io.read(dir+nm+'.gltf');await d.transform(weld());
 for(const lod of (t1||k1)?[0,1]:[0]){const mesh=out.createMesh(nm+'_L'+lod);let tot=0;
  for(const p of d.getRoot().listMeshes()[0].listPrimitives()){const mt=p.getMaterial(),bt=mt.getBaseColorTexture(),leaf=/Leav|Flower|Grass|leav/.test(mt.getName());
   let P=[...p.getAttribute('POSITION').getArray()],Nn=p.getAttribute('NORMAL').getArray();const ua=p.getAttribute('TEXCOORD_0');const U=new Float32Array(ua.getCount()*2);for(let i=0;i<ua.getCount();i++)U.set(ua.getElement(i,[]),i*2);
   let I=[...p.getIndices().getArray()];const k=lod?k1:k0,t=lod?t1:t0;
   if(leaf&&k<1)[P,I]=thin(P,Nn,U,I,k);
   if(!leaf&&t&&I.length/3>t){const [ix]=S.simplifyWithAttributes(new Uint32Array(I),new Float32Array(P),3,U,2,[.3,.3],null,t*3,.08,[]);I=[...ix];if(I.length/3>t*1.5){const [ix2]=S.simplifySloppy(new Uint32Array(I),new Float32Array(P),3,null,t*3,.05);if(ix2.length)I=[...ix2]}}
   const map=new Map(),np=[],nn=[],nu=[],ni=I.map(j=>{if(!map.has(j)){map.set(j,map.size);np.push(P[j*3],P[j*3+1],P[j*3+2]);nn.push(Nn[j*3],Nn[j*3+1],Nn[j*3+2]);nu.push(U[j*2],U[j*2+1])}return map.get(j)});
   const mn=mt.getName().replace('_NormalTree','_Normal');mats[mn]??=out.createMaterial(mn).setBaseColorTexture(await tex(bt,leaf)).setRoughnessFactor(1).setMetallicFactor(0).setAlphaMode(leaf?'MASK':'OPAQUE').setAlphaCutoff(.4).setDoubleSided(leaf);
   const A=(t,a)=>out.createAccessor().setType(t).setArray(new Float32Array(a)).setBuffer(buf);
   mesh.addPrimitive(out.createPrimitive().setAttribute('POSITION',A('VEC3',np)).setAttribute('NORMAL',A('VEC3',nn)).setAttribute('TEXCOORD_0',A('VEC2',nu)).setIndices(out.createAccessor().setType('SCALAR').setArray(new Uint16Array(ni)).setBuffer(buf)).setMaterial(mats[mn]));tot+=ni.length/3}
  out.getRoot().listScenes()[0].addChild(out.createNode(nm+'_L'+lod).setMesh(mesh));rep.push(nm+'_L'+lod+':'+(tot|0))}}
await out.transform(dedup(),prune(),meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write('out/nature.glb',out);console.log(rep.join(' '));
