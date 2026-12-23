import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import * as SK from 'three/examples/jsm/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
export {T};
const V=(x,y,z)=>new T.Vector3(x,y,z);export const A={props:{},chars:{},clips:{}};
export const CX=2.36,CZ=2.72,wx=x=>(x-4)*CX,wz=y=>(y-2)*CZ;
export async function load(onp){const L=new GLTFLoader();let n=0;const ld=async f=>{const k=f.replace(/^m\/|\.glb$/g,'');await new Promise((r,j)=>{const e=document.createElement('script');e.src='m/'+k+'.js';e.onload=r;e.onerror=()=>j(Error('加载失败 '+k));document.head.append(e)});const b=Uint8Array.from(atob(window['GLB_'+k]),c=>c.charCodeAt(0));delete window['GLB_'+k];const g=await L.parseAsync(b.buffer,'');onp&&onp(++n/3);return g};
 const [p,c,a]=await Promise.all([ld('m/props.glb'),ld('m/chars.glb'),ld('m/anims.glb')]);
 const fix=o=>o.traverse(x=>{if(x.userData.name)x.name=T.PropertyBinding.sanitizeNodeName(x.userData.name);if(x.material){x.material.metalness=0;x.material.roughness=.72;if(x.material.map)x.material.map.anisotropy=4}});
 p.scene.updateMatrixWorld(true);for(const o of p.scene.children){fix(o);A.props[o.name]=bake(o)}
 for(const o of c.scene.children){fix(o);A.chars[o.userData.name||o.name]=o}
 for(const k of a.animations){for(const t of k.tracks){t.name=t.name.replace(/_\d+\./,'.')}A.clips[k.name]=k}}
// 量化过的网格还原成浮点，按材质合并
function flo(g,m,joint){const o=new T.BufferGeometry(),n=g.attributes.position.count,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),v=V(),nm=new T.Matrix3().getNormalMatrix(m),p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;
 for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,i*3);v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize().toArray(N,i*3);if(u){U[i*2]=u.getX(i);U[i*2+1]=u.getY(i)}}
 o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(U,2));
 if(joint!=null){const J=new Uint16Array(n*4),W=new Float32Array(n*4),s=g.attributes.skinIndex,w=g.attributes.skinWeight;for(let i=0;i<n;i++)if(joint>=0){J[i*4]=joint;W[i*4]=1}else for(let k=0;k<4;k++){J[i*4+k]=s.getComponent(i,k);W[i*4+k]=w.getComponent(i,k)}o.setAttribute('skinIndex',new T.BufferAttribute(J,4));o.setAttribute('skinWeight',new T.BufferAttribute(W,4))}
 if(g.index)o.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array),1));else o.setIndex([...Array(n).keys()]);return o}
export function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map();root.traverse(x=>{if(!x.isMesh)return;const k=x.material.map?x.material.map.uuid:x.material.uuid;if(!by.has(k))by.set(k,{m:x.material,g:[]});by.get(k).g.push(flo(x.geometry,inv.clone().multiply(x.matrixWorld)))});
 const o=new T.Group();for(const{m,g}of by.values()){const e=new T.Mesh(g.length>1?mergeGeometries(g):g[0],m);e.castShadow=e.receiveShadow=true;o.add(e)}return o}
export const prop=n=>{const o=A.props[n].clone();return o};
// —— 角色外观：每种职业/分支带不同装备
const hue=(from,to,sat=1,lit=1)=>({from,to,sat,lit});
const LOOK={};const V4=[['Barbarian',0],['Rogue',hue([90,190],205,.8,.95)],['Mage',hue([215,300],25,.55,1.35)],['Rogue_Hooded',hue([90,190],12,.85,.9)]];
V4.forEach(([b,h],i)=>{LOOK['v'+i]=[b,[],h];LOOK['v'+i+'a']=[b,[],h,{r:'axe_1handed'}]});
Object.assign(LOOK,{sword:['Knight',['1H_Sword','Round_Shield','Knight_Helmet','Knight_Cape']],axe:['Barbarian',['2H_Axe','Barbarian_Hat','Barbarian_Cape']],bow:['Rogue_Hooded',['2H_Crossbow','Rogue_Cape']],minion:['Skeleton_Minion',[],0,{r:'Skeleton_Blade'}],archer:['Skeleton_Minion',[],0,{r:'Skeleton_Crossbow'}],warrior:['Skeleton_Warrior',[],0,{r:'Skeleton_Axe',l:'Skeleton_Shield_Large_A'}],fmage:['Skeleton_Mage',[],0,{r:'Skeleton_Staff'}],king:['Skeleton_Warrior',[],hue([320,370],44,1.2,1.2),{r:'Skeleton_Axe'}]});
const ACC=/^(1H_|2H_|Knife|Throwable|.*Shield|Spellbook|Mug|.*_Hat$|.*_Cape$|.*_Helmet$)/,texC={},geoC={};
function recolor(tex,h){const k=tex.uuid+JSON.stringify(h);if(texC[k])return texC[k];const im=tex.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data,co=new T.Color(),hs={};
 for(let i=0;i<a.length;i+=4){co.setRGB(a[i]/255,a[i+1]/255,a[i+2]/255).getHSL(hs);let H=hs.h*360;const H2=H<60?H+360:H;if(hs.s>.08&&((H>=h.from[0]&&H<=h.from[1])||(H2>=h.from[0]&&H2<=h.from[1]))){co.setHSL(h.to/360,Math.min(1,hs.s*h.sat),Math.min(.92,hs.l*h.lit));a[i]=co.r*255;a[i+1]=co.g*255;a[i+2]=co.b*255}}
 x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.flipY=tex.flipY;t.colorSpace=tex.colorSpace;t.wrapS=tex.wrapS;t.wrapT=tex.wrapT;t.anisotropy=4;return texC[k]=t}
export function makeChar(look){const [base,on,h,held]=LOOK[look],src=A.chars[base];const root=SK.clone(src);
 let sk=null;const drop=[];root.updateMatrixWorld(true);root.traverse(x=>{if(x.isSkinnedMesh&&!sk)sk=x.skeleton});
 if(!geoC[look]){const inv=root.matrixWorld.clone().invert(),gs=new Map();const put=(mat,g)=>{const k=mat.map?mat.map.uuid:mat.uuid;if(!gs.has(k))gs.set(k,{m:mat,g:[]});gs.get(k).g.push(g)};
  // 参考姿势用绑定姿势，不受当前动作影响
  const bind=i=>sk.boneInverses[i].clone().invert(),I=new T.Matrix4();const eyes=[];
  root.traverse(x=>{if(!x.isMesh)return;const nm=x.name;if(ACC.test(nm)&&!on.includes(nm)&&!/^Skeleton/.test(nm))return;if(x.isSkinnedMesh){put(x.material,flo(x.geometry,x.bindMatrix,-1))}else{let b=x.parent;const m=new T.Matrix4().compose(x.position,x.quaternion,x.scale);while(b&&!b.isBone){m.premultiply(new T.Matrix4().compose(b.position,b.quaternion,b.scale));b=b.parent}const i=sk.bones.indexOf(b);if(i>=0)put(x.material,flo(x.geometry,bind(i).multiply(m),i))}});
  if(held)for(const s of['r','l'])if(held[s]){const i=sk.bones.findIndex(b=>b.name.replace(/_\d+$/,'')=='handslot'+s);A.props[held[s]].children.forEach(c=>put(c.material,flo(c.geometry,bind(i),i)))}
  const L=[...gs.values()].map(v=>({m:v.m,g:mergeGeometries(v.g)}));geoC[look]={g:L.length>1?mergeGeometries(L.map(l=>l.g),true):L[0].g,m:L.map(l=>l.m)}}
 const G=geoC[look];root.traverse(x=>{if(x.isMesh)drop.push(x)});drop.forEach(x=>x.removeFromParent());
 const mats=G.m.map((m,i)=>{if(!m.map)return m;const c=m.clone();if(h&&i==0)c.map=recolor(m.map,h);c.emissive=new T.Color(0);return c});
 const me=new T.SkinnedMesh(G.g,mats.length>1?mats:mats[0]);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;root.add(me);me.bind(sk,new T.Matrix4());
 root.position.set(0,0,0);const o=new T.Group();o.add(root);root.traverse(b=>{if(b.isBone)b.name=b.name.replace(/_\d+$/,'')});
 const mx=new T.AnimationMixer(root);return{o,root,me,mats:mats.filter(m=>m.map),mx,acts:{},look}}
export function play(ch,name,{loop=1,fade=.12,speed=1,dur,at=0}={}){const cl=A.clips[name];if(!cl)return;if(loop&&ch.cur==name){ch.act.timeScale=speed;return}let a=ch.acts[name];if(!a)a=ch.acts[name]=ch.mx.clipAction(cl);a.reset();a.setLoop(loop?T.LoopRepeat:T.LoopOnce);a.clampWhenFinished=true;a.timeScale=dur?cl.duration/dur:speed;a.time=at;a.setEffectiveWeight(1);if(ch.act&&ch.act!=a){a.crossFadeFrom(ch.act,fade,false)}a.play();ch.act=a;ch.cur=name;return cl.duration/a.timeScale}
// —— 场景
export function makeStage(canvas,q){const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.9;
 const S=new T.Scene();const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.3;
 const cam=new T.PerspectiveCamera(30,1,1,200);
 const key=new T.DirectionalLight(0xffe2b8,3.1);key.position.set(-11,22,9);key.target.position.set(0,0,-4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:5,far:60});key.shadow.bias=-.0006;key.shadow.normalBias=.04;key.shadow.radius=5;S.add(key,key.target);
 const rim=new T.DirectionalLight(0x7fa8ff,1.3);rim.position.set(9,10,-22);S.add(rim);const hemi=new T.HemisphereLight(0xbfd0ff,0x5a3a24,.55);S.add(hemi);
 const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:q>1?4:q?2:0}));comp.addPass(new RenderPass(S,cam));const bloom=new UnrealBloomPass(new T.Vector2(256,256),.3,.5,1.25);comp.addPass(bloom);comp.addPass(new OutputPass());
 const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2()},vig:{value:1},flash:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 px;uniform float vig,flash;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float t=smoothstep(.86,1.,u.y)*1.6;if(t>.05){vec3 s=c;for(int i=0;i<8;i++){float a=float(i)*.785;s+=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*px*t*(1.+mod(float(i),2.))).rgb;}c=s/9.;}
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c=mix(c*vec3(.93,.97,1.07),c*vec3(1.05,1.,.93),smoothstep(.1,.75,l));vec2 d=(u-.5)*vec2(1.,.92);c*=1.-vig*smoothstep(.36,.86,length(d))*.62;c+=flash;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
 const st={R,S,cam,key,rim,hemi,comp,bloom,grade,q,shake:0,look:V(0,0,-3),dist:40,pitch:.9,base:null};
 st.resize=(w,h)=>{const pr=Math.min(devicePixelRatio||1,q>1?2:q?1.5:1);R.setPixelRatio(pr);R.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);bloom.resolution.set(w/2,h/2);grade.uniforms.px.value.set(1/w,1/h);cam.aspect=w/h;st.w=w;st.h=h;st.fit&&st.fit()};
 st.render=()=>{if(st.q)comp.render();else R.render(S,cam)};return st}
// 把一组点塞进画面
export function fitCam(st,pts,pitch,box,look){const c=st.cam,dir=V(0,Math.sin(pitch),Math.cos(pitch));let lo=10,hi=160,off=V(0,0,0);const v=V();const m=new T.PerspectiveCamera(c.fov,c.aspect,1,400);
 const ext=d=>{m.position.copy(look).addScaledVector(dir,d);m.lookAt(look);m.updateMatrixWorld();m.updateProjectionMatrix();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){v.copy(p).project(m);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}return[x0,x1,y0,y1]};
 for(let i=0;i<26;i++){const d=(lo+hi)/2,[x0,x1,y0,y1]=ext(d);if(x1-x0>box[1]-box[0]||y1-y0>box[3]-box[2])lo=d;else hi=d}
 const[x0,x1,y0,y1]=ext(hi);return{pos:m.position.clone(),look:look.clone(),sx:((box[0]+box[1])/2-(x0+x1)/2)/2,sy:((box[2]+box[3])/2-(y0+y1)/2)/2}}
export const brass=()=>new T.MeshStandardMaterial({color:0xe2ad4a,metalness:.95,roughness:.28,envMapIntensity:2});
// 图标：用同一套模型渲染
export function iconRenderer(R){const S=new T.Scene();S.environmentIntensity=.45;S.add(new T.HemisphereLight(0xffffff,0x9a7a5a,1.0));const d=new T.DirectionalLight(0xfff0d8,2.1);d.position.set(-2,4,5);S.add(d);const cam=new T.OrthographicCamera(-1,1,1,-1,-20,20),rt=new T.WebGLRenderTarget(128,128,{samples:4,colorSpace:T.SRGBColorSpace}),buf=new Uint8Array(128*128*4),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),im=x.createImageData(128,128);
 return(o,env,ry=0,crop)=>{S.environment=env;const g=new T.Group();g.add(o);g.rotation.set(.12,ry,0);S.add(g);g.updateMatrixWorld(true);let b=new T.Box3().setFromObject(g);if(crop)b=new T.Box3(V(...crop[0]),V(...crop[1]));const e=b.getSize(V()),m=b.getCenter(V()),s=Math.max(e.x,e.y)*.54;Object.assign(cam,{left:m.x-s,right:m.x+s,top:m.y+s,bottom:m.y-s});cam.position.set(0,0,0);cam.updateProjectionMatrix();const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(S,cam);R.readRenderTargetPixels(rt,0,0,128,128,buf);R.setRenderTarget(null);R.toneMapping=tm;S.remove(g);
  for(let y=0;y<128;y++)for(let i=0;i<128;i++){const a=((127-y)*128+i)*4,q=(y*128+i)*4,al=buf[a+3];for(let k=0;k<3;k++){im.data[q+k]=buf[a+k]}im.data[q+3]=al}x.putImageData(im,0,0);return c.toDataURL('image/png')}}
