import {T,G,patch} from './core.js';import {GLTFLoader,MeshoptDecoder,skClone} from '../v/three.js';import {flat} from './veg.js';
// textures go through <img> so that a page policy without blob: fetches still loads them
try{window.createImageBitmap=undefined}catch(e){}
export const A={};const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function load(prog){const n=['nature','kit','hero','spirit','wolf','bear','elk','doe','deer','bighorn','hare','golem','fox','extra'];let d=0;const im=new Image();const ip=new Promise((r,j)=>{im.onload=r;im.onerror=()=>j('ground')});im.src='a/ground.webp';
 await Promise.all([ip.then(()=>prog(++d/(n.length+1))),...n.map(async k=>{A[k]=await L.loadAsync(`a/m/${k}.glb`);prog(++d/(n.length+1))})]);A.ground=im;
 for(const o of A.kit.scene.children)kit0[o.name]=o;for(const k of n.slice(2,-1)){A[k].clips={};for(const c of A[k].animations)A[k].clips[c.name]=c}}
const kit0={},KM={},gc={};
const base=m=>({map:m.map,vertexColors:true});
export const fires={value:1};
export function km(m,met,ghost){ // kit material by name; met = metal tint
 const k=m.name+(m.name==='metal'?met||'':'')+(ghost||'');if(KM[k])return KM[k];let x;
 if(m.name==='metal')x=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.45,color:met||0xffffff});
 else if(m.name==='glow')x=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.6,2.6,2.6)});
 else if(m.name==='glass')x=new T.MeshLambertMaterial({color:0x8fb4c0,transparent:true,opacity:.42});
 else x=new T.MeshLambertMaterial({map:m.map,vertexColors:true});
 if(x.map)x.map.anisotropy=4;
 patch(x,m.name==='glow'?{key:'glow',fc:'diffuseColor.rgb*=.85+.3*sin(uTime*9.+vW.x*3.)*sin(uTime*13.7+vW.z*5.);'}:m.name==='glass'?{key:'glass',fp:'uniform float uNight;',fe:'totalEmissiveRadiance+=vec3(1.,.62,.25)*uNight*.8;'}:{key:'kit'+m.name,fc:m.name==='wood'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.4,.2)))*vec3(1.08,1.,.9),.24)*1.12;':''});return KM[k]=x}
// -> [{g,m}] flattened geometry per material
export function kit(name,met){const k=name;if(!gc[k]){const o=kit0[name];if(!o)throw'kit '+name;o.updateWorldMatrix(true,true);const r=[];o.traverse(q=>q.isMesh&&r.push({g:flat(q.geometry,q.matrixWorld),m:q.material}));gc[k]=r}return gc[k].map(p=>({g:p.g,m:km(p.m,met)}))}
export const kitNames=()=>Object.keys(kit0);
export function kitObj(name,met,cast=true){const g=new T.Group();for(const p of kit(name,met)){const m=new T.Mesh(p.g,p.m);m.castShadow=cast&&p.m.name!=='glow';m.receiveShadow=true;g.add(m)}g.name=name;return g}
// skinned creature instance
export function actor(k,o={}){const src=A[k],s=skClone(src.scene),root=new T.Group();root.add(s);const mats=[];s.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false;const m0=q.material;const m=new T.MeshLambertMaterial({map:m0.map,color:o.color??m0.color.clone(),side:m0.side,alphaTest:m0.alphaTest||(m0.transparent?.4:0),emissive:o.emissive??0,emissiveIntensity:o.ei??1,transparent:!!o.alpha,opacity:o.alpha??1});if(m0.vertexColors)m.vertexColors=true;const u={uHit:{value:0},uDis:{value:0}};m.userData.u=u;const gy=k==='golem'?.86:k==='wolf'?.72:0;patch(m,{key:'act'+(o.alpha?1:0)+gy,u,fp:'uniform float uHit,uDis;uniform vec3 uAmb;',fc:'{float dn=fract(sin(dot(floor(vW*22.),vec3(12.9,78.2,37.7)))*43758.5);if(dn<uDis)discard;}'+(gy?`{float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2)),bl=smoothstep(-.005,.03,diffuseColor.b-diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lu)*${k==='golem'?'vec3(2.5,2.4,2.2)':'vec3(1.25,1.2,1.15)'},bl*${gy});}`:''),
 fo:'{vec3 vv=normalize(vViewPosition);float nv=max(dot(vv,normal),0.);/* soft sky fill, tinted by the surface and faded where the normal turns within a pixel, so outlines do not sparkle */float rim=pow(1.-nv,3.)*(1.-smoothstep(.12,.5,fwidth(nv)));outgoingLight+=uAmb*(diffuseColor.rgb*.5+.012)*rim;outgoingLight=mix(outgoingLight,vec3(1.7,.62,.32),uHit*(.1+.8*pow(1.-nv,1.4)));}'});q.material=m;mats.push(m)}});
 s.scale.setScalar(o.s||1);const mx=new T.AnimationMixer(s);const a={root,s,mx,mats,clips:src.clips,cur:null,name:'',play(n,{fade=.18,loop=true,sp=1,at=0,force}={}){if(this.name===n&&!force){if(this.cur)this.cur.timeScale=sp;return this.cur}const c=this.clips[n];if(!c)return this.cur;const x=mx.clipAction(c);x.reset();x.time=at;x.setLoop(loop?T.LoopRepeat:T.LoopOnce);x.clampWhenFinished=true;x.timeScale=sp;x.enabled=true;x.setEffectiveWeight(1);if(this.cur&&this.cur!==x){x.crossFadeFrom(this.cur,fade,false)}x.play();this.cur=x;this.name=n;return x},dur(n){return this.clips[n]?.duration||.5},hit(v){for(const m of mats)m.userData.u.uHit.value=v},dis(v){for(const m of mats)m.userData.u.uDis.value=v}};return a}
