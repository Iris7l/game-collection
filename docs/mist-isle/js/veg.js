import {T,G,HALF,clamp,ss,hyp,rng,noise2,patch,rnd,damp} from './core.js';
import {w,height,slope,biome,mistAt} from './world.js';
// natural objects: everything scattered over the island that is not built by the player
export const TY={};export const TL=[];
const def=(k,m,o)=>{const t={k,m,i:TL.length,s:1,r:.4,...o};TY[k]=t;TL.push(t)};
const tree=(k,m,s,r,hp,o={})=>def(k,m,{tree:1,s,r,hp,...o});
tree('oak1','CommonTree_1',1,.55,60,{n:'橡树',wood:6});tree('oak2','CommonTree_2',1.05,.5,60,{n:'橡树',wood:6});tree('oak3','CommonTree_3',1,.45,60,{n:'橡树',wood:6});
tree('pine1','Pine_1',1.35,.42,55,{n:'松树',wood:6,resin:.5});tree('pine2','Pine_2',1.35,.42,55,{n:'松树',wood:6,resin:.5});tree('pine4','Pine_4',1.4,.5,75,{n:'高松',wood:8,resin:.7});tree('pine5','Pine_5',1.3,.45,60,{n:'松树',wood:6,resin:.5});
tree('red1','TwistedTree_1',.56,.75,110,{n:'红叶古树',wood:10,hard:1});tree('red2','TwistedTree_2',.56,.7,110,{n:'红叶古树',wood:10,hard:1});tree('red4','TwistedTree_4',.55,.75,110,{n:'红叶古树',wood:10,hard:1});
tree('dead1','DeadTree_1',.9,.5,40,{n:'枯树',wood:5});tree('dead2','DeadTree_2',.85,.45,40,{n:'枯树',wood:5});tree('dead3','DeadTree_3',.8,.4,40,{n:'枯树',wood:5});
tree('birch1','BirchTree_1',1.35,.3,45,{n:'白桦',wood:5});tree('birch2','BirchTree_2',1.3,.32,45,{n:'白桦',wood:5});tree('birch4','BirchTree_4',1.5,.3,40,{n:'白桦',wood:4});
for(const i of[1,2,3])def('rock'+i,'Rock_Medium_'+i,{rock:1,r:1.35,hp:80,n:'岩石',far:230,dim:.92});
def('orecu','kit:ore',{rock:1,ore:'cuore',r:1.15,hp:90,tier:1,n:'铜矿',far:190,met:0xe0783a});def('orefe','kit:ore',{rock:1,ore:'feore',r:1.15,hp:130,tier:2,n:'铁矿',far:190,met:0x9c4a2e,s:1.1});def('oreag','kit:ore',{rock:1,ore:'agore',r:1.15,hp:180,tier:3,n:'银矿',far:190,met:0xeaf4ff,s:1.15});
def('berry','Bush_Common_Flowers',{pick:'berry',cnt:[2,4],r:0,n:'浆果丛',far:80,over:'berries',keep:1,l1:1,re:900});def('bushr','Bush_Common',{far:80,r:0,l1:1});def('bush','Bush_Common_Flowers',{far:80,r:0,l1:1});
def('fern','Fern_1',{far:55,r:0,s:.75});def('flA','Flower_3_Group',{far:48,r:0,s:.5});def('flB','Flower_4_Group',{far:48,r:0,s:.42});def('clover','Clover_1',{far:42,r:0,s:.6});def('plant','Plant_1',{far:48,r:0,s:.75});def('viol','Plant_7',{far:42,r:0,s:.6});def('peb','Pebble_Round_1',{far:45,r:0,s:1.3});
def('reed','Grass_Wispy_Tall',{pick:'fiber',cnt:[2,3],far:70,r:0,s:1.25,n:'芦草',re:500});def('mush','Mushroom_Common',{pick:'mush',cnt:[1,2],far:55,r:0,s:.75,n:'蘑菇',re:800});def('shelf','Mushroom_Laetiporus',{far:50,r:0,s:.6});
def('branch','kit:pk_branch',{pick:'wood',cnt:[1,2],far:55,r:0,s:1.2,n:'枯枝',re:600});def('stone','kit:pk_stone',{pick:'stone',cnt:[1,2],far:55,r:0,s:1.1,n:'石块',re:700});def('flint','kit:pk_flint',{pick:'flint',cnt:[1,2],far:55,r:0,s:1.4,n:'燧石',re:700});
def('flax','kit:crop_flax',{pick:'flax',cnt:[2,3],far:60,r:0,s:1.1,n:'野亚麻',re:900});def('nest','kit:nest',{pick:'egg',cnt:[1,2],far:55,r:0,n:'鸟巢',re:1200,extra:'feather'});def('salt','kit:crystal',{pick:'salt',cnt:[2,3],far:90,r:0,s:.8,n:'霜晶',re:1500,glow:1});
def('wheatw','kit:crop_wheat',{pick:'wheat',cnt:[1,2],far:60,r:0,s:1,n:'野麦',re:900});
export const O=[];const CS=16,CN=57,cells=[];
export const cellsNear=(x,z,r,f)=>{const a=Math.max(0,(x-r+HALF)/CS|0),b=Math.min(CN-1,(x+r+HALF)/CS|0),c=Math.max(0,(z-r+HALF)/CS|0),d=Math.min(CN-1,(z+r+HALF)/CS|0);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(const o of cells[j*CN+i])f(o)};
export function place(seed){O.length=0;cells.length=0;for(let i=0;i<CN*CN;i++)cells.push([]);
 const R=rng(seed*31+77),n=noise2(seed+9),n2=noise2(seed+10);const P=w.poi;
 const free=(x,z,m)=>{for(const p of P)if(hyp(p.x-x,p.z-z)<(p.r?p.r*.95:9)+m)return false;return hyp(x-w.spawn[0],z-w.spawn[1])>7+m};
 const put=(k,x,z,s=1,dy=0)=>{const t=TY[k],y=height(x,z);const o={i:O.length,t,x,z,y:y+dy,r:R()*6.283,s:t.s*s,hp:t.hp||1,on:1,at:0,h:R()};O.push(o);const c=cells[((z+HALF)/CS|0)*CN+((x+HALF)/CS|0)];c&&c.push(o);return o};
 const pk=a=>a[R()*a.length|0],path=(x,z)=>w.path[Math.round((z+HALF)/2)*457+Math.round((x+HALF)/2)]||0;
 const grid=(st,f)=>{for(let z=-400;z<400;z+=st)for(let x=-400;x<400;x+=st){const px=x+R()*st*.9,pz=z+R()*st*.9,h=height(px,pz);if(h<1.15)continue;f(px,pz,h,biome(px,pz),slope(px,pz))}};
 grid(4.6,(x,z,h,b,s)=>{if(s>.75||path(x,z)>60)return;const c=n(x*.022,z*.022),r=R();let p=[.05+Math.max(0,c)*.75,.55+c*.45,.30+c*.45,.17+c*.2,h<46?.30+c*.45:h<66?.14+c*.2:0][b];if(h<2.2)p*=.25;if(r>p||!free(x,z,2.5))return;
  let k=[()=>c>.25&&R()<.3?pk(['birch1','birch2']):R()<.12?'pine1':pk(['oak1','oak2','oak3']),()=>R()<.08?'dead1':pk(['pine1','pine2','pine4','pine4','pine5']),()=>n2(x*.03,z*.03)>.12?pk(['birch1','birch2','birch4']):pk(['red1','red2','red4']),()=>R()<.8?pk(['dead1','dead2','dead3']):'oak3',()=>R()<.2?'dead3':pk(['pine1','pine2','pine4'])][b]();put(k,x,z,.8+R()*.45,-.12)});
 grid(8.5,(x,z,h,b,s)=>{const r=R(),p=[.035,.07,.075,.02,.13][b]+(s>.5?.1:0);if(r>p||path(x,z)>40||!free(x,z,3))return;put('rock'+(1+R()*3|0),x,z,.45+R()*R()*1.3,-.35)});
 // ore veins: clustered so that a trip pays off
 const vein=(k,b,cnt,lo,hi)=>{let t=0;while(cnt>0&&t++<4000){const x=rnd2(-380,380),z=rnd2(-380,380),h=height(x,z);if(biome(x,z)!==b||h<lo||h>hi||slope(x,z)>1.1||!free(x,z,4))continue;const m=2+R()*3|0;for(let i=0;i<m;i++){const a=R()*6.28,d=i?2.5+R()*4:0,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(height(px,pz)>lo*.8&&free(px,pz,2))put(k,px,pz,.85+R()*.35,-.2)}cnt--}};const rnd2=(a,b)=>a+R()*(b-a);
 vein('orecu',1,20,3,90);vein('orecu',0,3,4,40);vein('orefe',2,17,5,90);vein('orefe',3,8,1.3,30);vein('oreag',4,20,24,120);
 grid(6.4,(x,z,h,b,s)=>{if(s>.8||path(x,z)>90||!free(x,z,.5))return;const r=R();const c=n2(x*.04,z*.04);
  if(b===0){if(r<.022)put('berry',x,z,.8+R()*.3);else if(r<.07)put('bush',x,z,.7+R()*.5);else if(r<.12)put('branch',x,z);else if(r<.165)put('stone',x,z);else if(r<.175)put('nest',x,z);else if(r<.186)put('wheatw',x,z)}
  else if(b===1){if(r<.012)put('berry',x,z,.9);else if(r<.05)put('mush',x,z,.8+R()*.6);else if(r<.12)put('branch',x,z);else if(r<.16)put('stone',x,z);else if(r<.20)put('shelf',x,z);else if(r<.207)put('nest',x,z)}
  else if(b===2){if(r<.075)put('bushr',x,z,.7+R()*.5);else if(r<.115)put('flax',x,z);else if(r<.15)put('stone',x,z);else if(r<.17)put('branch',x,z);else if(r<.182)put('mush',x,z);else if(r<.196)put('wheatw',x,z)}
  else if(b===3){if(r<.05)put('mush',x,z,1);else if(r<.1)put('branch',x,z);else if(r<.12)put('stone',x,z)}
  else if(r<.05)put('stone',x,z);else if(r<.078&&h>26)put('salt',x,z,.6+R()*.6);
  if(h<3&&b!==3&&R()<.16)put('flint',x,z)});
 grid(3.3,(x,z,h,b,s)=>{if(s>.7||path(x,z)>130||!free(x,z,0))return;const r=R(),c=n(x*.05,z*.05);
  if(b===0){if(h<2)return;if(r<.05+Math.max(0,c)*.35)put(c>.2?'flA':n2(x*.03,z*.03)>0?'flB':'clover',x,z,.8+R()*.5);else if(r<.1)put('reed',x,z,.62)}
  else if(b===1){if(r<.24+c*.2)put('fern',x,z,.7+R()*.7);else if(r<.27)put('peb',x,z);else if(r<.3)put('viol',x,z)}
  else if(b===2){if(r<.09)put('plant',x,z,.7+R()*.6);else if(r<.14)put('viol',x,z);else if(r<.17)put('peb',x,z);else if(r<.2)put('reed',x,z,.7)}
  else if(b===3){if(r<.34+c*.4)put('reed',x,z,.8+R()*.6);else if(r<.38)put('fern',x,z,.8)}
  else if(r<.05)put('peb',x,z,1.2)});
 return O}
// ---------- rendering
const flat=(geo,m)=>{const g=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2],['color',4]]){const a=geo.attributes[k];if(!a)continue;const f=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let q=0;q<n;q++)f[i*n+q]=a.getComponent(i,q);g.setAttribute(k,new T.BufferAttribute(f,n))}g.setIndex(geo.index);if(m)g.applyMatrix4(m);return g};export {flat};
const mats={};export let root;
function leafMat(m,rock){const k=m.name+(rock||'');if(mats[k])return mats[k];const leaf=/Leav|Flower|Grass|leav|Mush/.test(m.name);const c=/Bark_Normal/.test(k)?0xb09a86:/BirchTree_Leaves/.test(k)?0xf0cf7a:/Leaves_Twisted/.test(k)?0xd47660:/Leaf|Pine/.test(k)&&leaf?0xc4d2b4:0xffffff;
 return mats[k]=patch(new T.MeshLambertMaterial({map:m.map,color:c,side:leaf?2:0,alphaTest:leaf?.42:0}),{wind:leaf&&!/Mush/.test(k)?(/Grass|^Leaves$|^Flowers$/.test(k)?'grass':'leaf'):0,noflip:leaf,key:'leaf'+leaf+(/Grass|^Leaves$|^Flowers$/.test(k)?1:0)+/Mush/.test(k),
  fc:/Bark/.test(k)?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.4,.2)))*vec3(1.05,1.,.92),.42);':leaf&&!/Mush|Grass|^Leaves$|^Flowers$/.test(k)?'{float q=length(vW-cameraPosition);if(q<4.2&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>smoothstep(1.6,4.2,q))discard;}':'',fo:leaf?`{float bk=pow(max(dot(normalize(vW-cameraPosition),uSun),0.),3.);outgoingLight+=diffuseColor.rgb*bk*.55*uSunCol*(reflectedLight.directDiffuse.r>.01?1.:.35);}`:'',fp:'uniform vec3 uSunCol;'})}
const kitMats={};
export const SM={};
export function build(scene,nat,kit){root=new T.Group();scene.add(root);const prim=n=>{const o=nat.getObjectByName(n);if(!o)throw n;const r=[];o.updateWorldMatrix(true,true);o.traverse(q=>q.isMesh&&r.push({g:flat(q.geometry,q.matrixWorld),m:q.material}));return r};
 const cnt={};for(const o of O)cnt[o.t.k]=(cnt[o.t.k]||0)+1;
 for(const t of TL){const cap=Math.min(cnt[t.k]||1,t.tree?260:t.far>150?400:420);const mk=(ps,c)=>ps.map(p=>{const m=new T.InstancedMesh(p.g,p.m,c);m.count=0;m.frustumCulled=false;m.castShadow=t.tree||t.rock||t.l1;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);return m});
  if(t.m.startsWith('kit:')){const ps=kit(t.m.slice(4),t.met,t.glow);t.L=[mk(ps,cap)]}
  else{const p0=prim(t.m+'_L0').map(p=>({g:p.g,m:leafMat(p.m)}));t.L=[mk(p0,cap)];t.p0=p0;if(t.tree||t.l1){t.L.push(mk(prim(t.m+'_L1').map(p=>({g:p.g,m:leafMat(p.m)})),Math.min(cnt[t.k]||1,520)));t.L[1].forEach(m=>m.castShadow=!!t.l1)}}
  if(t.over){t.ov=mk(kit(t.over),cap)}}
 const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3();for(const o of O)setM(o)}
const m4=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(),v3=new T.Vector3(),s3=new T.Vector3();
function setM(o,tx=0,tz=0){eu.set(tx,o.r,tz,'XZY');q.setFromEuler(eu);m4.compose(v3.set(o.x,o.y,o.z),q,s3.setScalar(o.s*(o.g??1)));(o.M??=new Float32Array(16)).set(m4.elements)}
export const mOf=o=>o.M;
// impostor atlas for distant trees
let imp;
export function impostors(r,scene){const tr=TL.filter(t=>t.tree),C=256,rt=new T.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.NoColorSpace});const s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);const old=r.getClearAlpha(),oc=r.getClearColor(new T.Color());r.setClearColor(0x3a4a2a,0);r.setRenderTarget(rt);r.clear();const b=new T.Box3();
 tr.forEach((t,i)=>{b.makeEmpty();const ms=t.p0.map(p=>{p.g.computeBoundingBox();b.union(p.g.boundingBox);const m=new T.Mesh(p.g,new T.MeshBasicMaterial({map:p.m.map,color:p.m.color,side:2,alphaTest:p.m.alphaTest,vertexColors:false}));m.material.onBeforeCompile=x=>{x.vertexShader=x.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvn=normal;');x.fragmentShader=x.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vn;').replace('#include <opaque_fragment>','outgoingLight*=.62+.45*clamp(vn.y*.7+vn.x*.3+.2,0.,1.);\n#include <opaque_fragment>')};s.add(m);return m});const hw=Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z),h=b.max.y+.2;t.iw=hw*2;t.ih=h;t.ic=i;cam.left=-hw;cam.right=hw;cam.top=h;cam.bottom=0;cam.position.set(0,0,50);cam.updateProjectionMatrix();rt.viewport.set(i%4*C+2,(i>>2)*C+2,C-4,C-4);rt.scissor.set(i%4*C,(i>>2)*C,C,C);rt.scissorTest=true;r.setRenderTarget(rt);r.render(s,cam);ms.forEach(m=>s.remove(m))});
 r.setRenderTarget(null);r.setClearColor(oc,old);
 const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);const nT=O.filter(o=>o.t.tree).length,IA=new T.InstancedBufferAttribute(new Float32Array(nT*4),4),IB=new T.InstancedBufferAttribute(new Float32Array(nT*4),4);IA.setUsage(T.DynamicDrawUsage);IB.setUsage(T.DynamicDrawUsage);const ig=new T.InstancedBufferGeometry();ig.index=g.index;ig.setAttribute('position',g.attributes.position);ig.setAttribute('normal',g.attributes.normal);ig.setAttribute('uv',g.attributes.uv);ig.setAttribute('ia',IA);ig.setAttribute('ib',IB);ig.instanceCount=0;
 const mat=patch(new T.MeshLambertMaterial({map:rt.texture,alphaTest:.35}),{key:'imp',vp:'attribute vec4 ia,ib;',vn:'vec3 objectNormal=normalize(vec3(cameraPosition.x-ia.x,30.,cameraPosition.z-ia.z)*vec3(.02,.04,.02));',vb:`{vec2 d=normalize(cameraPosition.xz-ia.xz);transformed=vec3(ia.x+d.y*position.x*ib.x,ia.y+position.y*ib.y,ia.z-d.x*position.x*ib.x);}`,fm:'diffuseColor*=texture2D(map,vMapUv);',vm:''});
 const pv=mat.onBeforeCompile;mat.onBeforeCompile=x=>{pv(x);x.vertexShader=x.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(vec2(mod(ib.z,4.),floor(ib.z/4.))+(uv*.984+.008))*.25;')};
 imp=new T.Mesh(ig,mat);imp.frustumCulled=false;imp.IA=IA;imp.IB=IB;scene.add(imp)}
let last=0,lx=1e9,lz=0,lq=new T.Quaternion();const shaking=new Set(),fr=new T.Frustum(),sph=new T.Sphere(),pm=new T.Matrix4();
export const shake=(o,p=.05)=>{o.sh=p;shaking.add(o)};
export const dirty=()=>{last=0};
export function update(cam,dt,now){for(const o of shaking){o.sh*=Math.exp(-6*dt);if(o.sh<.002){shaking.delete(o);setM(o)}else setM(o,Math.sin(G.time*38)*o.sh,Math.cos(G.time*31)*o.sh)}
 const mv=hyp(cam.position.x-lx,cam.position.z-lz),rot=1-Math.abs(cam.quaternion.dot(lq));if(!shaking.size&&last&&now-last<900&&mv<2.5&&rot<.0012)return;last=now;lx=cam.position.x;lz=cam.position.z;lq.copy(cam.quaternion);
 pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
 for(const t of TL){t.c0=t.c1=t.cv=0}let ni=0;const A=imp.IA.array,B=imp.IB.array,d0=[34,48,60][G.q],d1=[85,120,160][G.q];
 for(const o of O){if(!o.on&&!o.t.keep)continue;const t=o.t,dx=o.x-lx,dz=o.z-lz,d=hyp(dx,dz);if(!t.tree&&d>t.far*(G.q?1:.7))continue;const rad=(t.tree?9:2.5)*o.s/(t.s||1);sph.center.set(o.x,o.y+(t.tree?4.5:.8),o.z);sph.radius=rad+3;if(d>26&&!fr.intersectsSphere(sph))continue;
  if(t.tree&&d>d1){if(d>760)continue;const k=ni++*4;A[k]=o.x;A[k+1]=o.y;A[k+2]=o.z;B[k]=t.iw*o.s;B[k+1]=t.ih*o.s;B[k+2]=t.ic;continue}
  const l=t.L.length>1&&d>(t.tree?d0:26)?1:0,L=t.L[l],n=l?t.c1:t.c0;if(n>=L[0].instanceMatrix.count){if(t.tree){const k=ni++*4;A[k]=o.x;A[k+1]=o.y;A[k+2]=o.z;B[k]=t.iw*o.s;B[k+1]=t.ih*o.s;B[k+2]=t.ic}continue}
  for(const m of L)m.instanceMatrix.array.set(o.M,n*16);if(l)t.c1++;else t.c0++;if(t.ov&&o.on&&t.cv<t.ov[0].instanceMatrix.count){for(const m of t.ov)m.instanceMatrix.array.set(o.M,t.cv*16);t.cv++}}
 for(const t of TL){t.L.forEach((L,l)=>{const n=l?t.c1:t.c0;for(const m of L){m.count=n;m.visible=n>0;m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);if(n)m.instanceMatrix.needsUpdate=true}});if(t.ov)for(const m of t.ov){m.count=t.cv;m.visible=t.cv>0;m.instanceMatrix.needsUpdate=true}}
 imp.geometry.instanceCount=ni;imp.visible=ni>0;for(const a of[imp.IA,imp.IB]){a.clearUpdateRanges();a.addUpdateRange(0,ni*4);a.needsUpdate=true}}
export function regrow(day){for(const o of O)if(!o.on&&o.at&&day>=o.at){if(o.t.tree||o.t.rock){if(o.blocked)continue}o.on=1;o.hp=o.t.hp||1;o.at=0;last=0}}
// ---------- grass carpet, placed entirely on the GPU around the camera
export function grass(scene){const bl=[],nm=[],ix=[],R=rng(5);const N=9;for(let b=0;b<N;b++){const a=R()*6.28,r=R()*.24,x=Math.cos(a)*r,z=Math.sin(a)*r,f=R()*6.28,h=.62+R()*.5,wd=.017+R()*.011,ln=.12+R()*.2,cx=Math.cos(f),cz=Math.sin(f),o=bl.length/3;for(const[y,k]of[[0,1],[.5,.8],[1,0]]){const bx=x-cz*ln*y*y,bz=z+cx*ln*y*y;if(k){bl.push(bx+cx*wd*k,y*h,bz+cz*wd*k,bx-cx*wd*k,y*h,bz-cz*wd*k);nm.push(y,b/N,0,y,b/N,0)}else{bl.push(bx,y*h,bz);nm.push(1,b/N,0)}}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 const mk=(Rd,n,wid,r0,key)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(bl,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setIndex(ix);const a=new Float32Array(n*4),q=rng(n);for(let i=0;i<n*4;i++)a[i]=q();g.setAttribute('ia',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=patch(new T.MeshLambertMaterial({side:2}),{key:key,noflip:1,vp:`attribute vec4 ia;uniform sampler2D uH,uTint;uniform vec3 uCam;varying vec4 vG;
  float hAt(vec2 p){vec2 u=(p+456.)/2.;vec2 i=floor(u),f=u-i;ivec2 q=ivec2(i);float a=texelFetch(uH,q,0).r,b=texelFetch(uH,q+ivec2(1,0),0).r,c=texelFetch(uH,q+ivec2(0,1),0).r,d=texelFetch(uH,q+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}`,
  vn:'vec3 objectNormal=vec3(0.,1.,0.);',vb:`{float R=${Rd.toFixed(1)};vec2 rel=mod(ia.xy*2.*R-uCam.xz,2.*R)-R;vec2 p=uCam.xz+rel;float d=length(rel);vec4 t=texture2D(uTint,p/914.+.5);float k=smoothstep(.08,.75,t.a)*step(ia.w,t.a*1.6)*(1.-smoothstep(R*.72,R*.98,d))*smoothstep(${(r0-6).toFixed(1)},${r0.toFixed(1)}+.01,d);float s=k*(.55+ia.z*.75);
  float c=cos(ia.w*40.),e=sin(ia.w*40.);vec3 v=position*vec3(${wid.toFixed(1)}*s,s,${wid.toFixed(1)}*s);v.xz=mat2(c,e,-e,c)*v.xz;float y=normal.x;float g=sin(uTime*1.3+p.x*.09+p.y*.06)*.5+sin(uTime*2.7+p.x*.31-p.y*.2)*.25;v.xz+=vec2(1.,.6)*(g+.35)*.22*y*y*s*uWind;vec2 pd=p-uP.xz;float pl=length(pd);v.xz+=pd/max(pl,.1)*(1.-smoothstep(.2,1.1,pl))*.5*y*s;v.y*=1.-.45*(1.-smoothstep(.2,.9,pl));
  transformed=vec3(p.x,hAt(p)-.03,p.y)+v;if(k<.02||p.x<-450.||p.x>450.||p.y<-450.||p.y>450.)transformed=vec3(0.,-999.,0.);vG=vec4(t.rgb,y+ia.z*.15);}`,fp:'varying vec4 vG;uniform vec3 uSunCol;',fm:`{vec3 c=vG.rgb*vG.rgb;diffuseColor.rgb*=mix(c*.5,c*1.75+vec3(.02,.02,.004),clamp(vG.a,0.,1.));}`,
  fo:`{float bk=pow(max(dot(normalize(vW-cameraPosition),uSun),0.),4.);outgoingLight+=diffuseColor.rgb*bk*.8*uSunCol*vG.a;}`});
  const M=new T.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;scene.add(M);return M};
 return[mk(26,[4500,12000,18000][G.q],1.15,-9,'gr0'),mk(76,[4000,12000,20000][G.q],3.4,24,'gr1')]}
