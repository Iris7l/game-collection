import {THREE,S,V3,clamp,lerp,rnd} from './core.js';
let ctx0;function carton(){if(ctx0)return ctx0;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#a5875a';x.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(${i%3?'60,40,18':'225,200,150'},${Math.random()*.13})`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*9,1)}
  for(const[a,b]of[[0,0],[256,0],[0,256],[256,256]]){const g=x.createRadialGradient(a,b,4,a,b,90);g.addColorStop(0,'rgba(50,30,12,.55)');g.addColorStop(1,'rgba(50,30,12,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
  x.fillStyle='rgba(38,26,18,.88)';x.textAlign='center';x.font='700 44px HSans,sans-serif';x.fillText('手枪弹',128,112);x.font='26px HSans,sans-serif';x.fillText('7.62 毫米',128,154);x.fillRect(42,170,172,3);x.font='22px HSans,sans-serif';x.fillText('五十发',128,202);x.fillStyle='rgba(150,38,24,.85)';x.fillRect(0,22,256,16);
  ctx0=new THREE.CanvasTexture(c);ctx0.colorSpace=THREE.SRGBColorSpace;ctx0.anisotropy=8;return ctx0}
function cartonGeo(L){const d=[0,1,2].map(i=>L.hi[i]-L.lo[i]),g=new THREE.BoxGeometry(...d);g.translate(...[0,1,2].map(i=>(L.hi[i]+L.lo[i])/2));return g}
const TL=new THREE.TextureLoader();const texN={n:0};export const texReady=async(ms=30000)=>{const t=performance.now();while(texN.n>0&&performance.now()-t<ms)await new Promise(r=>setTimeout(r,40))};texReady.left=()=>texN.n;
const PK={};
// textures travel in a few GLB containers; unpack them to blob URLs
async function packs(on){await Promise.all([0,1,2,3,4,5].map(async i=>{const r=await fetch(`p/tex${i}.glb`);if(!r.ok)throw Error('tex'+i);const b=await readAll(r,n=>on(i,n)),n=new DataView(b).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n)));for(const m of j.images){const v=j.bufferViews[m.bufferView];PK['t/'+m.name+'.webp']=URL.createObjectURL(new Blob([new Uint8Array(b,28+n+v.byteOffset,v.byteLength)],{type:'image/webp'}))}}))}
export const tex=(f,srgb,rep=1)=>{texN.n++;const t=TL.load(PK[f]||f,()=>texN.n--,undefined,()=>{texN.n--;console.warn('tex',f)});t.flipY=false;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;return t};
const cache={};const T=(f,s)=>cache[f]||(cache[f]=tex('t/'+f+'.webp',s));
export const U={t:{value:0},noise:{value:null},lm0:{value:null},lm1:{value:null},cold:{value:1},LMAX:{value:5},VMAX:{value:5}};
const NOI=`uniform sampler2D uNoise;uniform float uWarm,uCold,uFrost,uWet,uRY,uT;uniform vec3 uRL;varying vec3 vW;varying vec3 vWN;`;
// kind: lm (lightmap) | vc (vertex baked) | amb (ambient cube)
export function patch(m,kind,z,opt={}){
  const own={uAmb:{value:Array.from({length:6},()=>new V3(.05,.05,.05))},uDis:{value:0},uTint:{value:new THREE.Color(1,1,1)},uSprout:{value:0}};m.userData.u=own;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uNoise:U.noise,uWarm:z.warm,uCold:U.cold,uFrost:opt.nofrost?{value:0}:z.frost,uWet:z.wet,uRY:{value:z.ry||0},uRL:{value:z.rl||new V3(0,2,0)},uT:U.t,tL0:U.lm0,tL1:U.lm1,...own});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying vec3 vWN;${kind=='lm'?'attribute vec2 aL;varying vec2 vL;':kind=='vc'?'attribute vec3 aC0;attribute vec3 aC1;varying vec3 vC0;varying vec3 vC1;':''}`)
     .replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);}${kind=='lm'?'vL=aL;':kind=='vc'?`vC0=aC0*aC0*${U.VMAX.value.toFixed(1)};vC1=aC1*aC1*${U.VMAX.value.toFixed(1)};`:''}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${NOI}${kind=='lm'?'uniform sampler2D tL0,tL1;varying vec2 vL;':kind=='vc'?'varying vec3 vC0;varying vec3 vC1;':'uniform vec3 uAmb[6];uniform float uDis;uniform float uSprout;'}uniform vec3 uTint;float gF=0.;`)
     .replace('#include <map_fragment>',`#include <map_fragment>
      {vec3 an=abs(vWN);vec2 q=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);vec4 n1=texture2D(uNoise,q*.31),n2=texture2D(uNoise,q*1.7+.37);float n=n1.r*.65+n2.g*.35;
      ${kind=='amb'?`diffuseColor.rgb*=uTint;if(uDis>0.){float d=n2.r*.6+n1.g*.4;if(d<uDis)discard;float e=(1.-smoothstep(uDis,uDis+.08,d));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01),(1.-smoothstep(uDis,uDis+.25,d)));}
        vec2 qr=mat2(.8,.6,-.6,.8)*q;float ff=texture2D(uNoise,qr*2.3+.2).g*.4+texture2D(uNoise,q*5.3).r*.35+texture2D(uNoise,qr*13.).b*.25;gF=uFrost*smoothstep(.36,.86,n2.g*.35+ff*.5+vWN.y*.24+.06)*.8;`:`float hh=vW.y-uRY;float g=smoothstep(.26,.72,n1.g*.55+n1.r*.25+n2.r*.2);diffuseColor.rgb*=mix(.74,1.06,g);${kind=='lm'?`float wall=1.-step(.5,an.y);diffuseColor.rgb*=1.-wall*.45*(1.-smoothstep(.0,.55,hh+n1.b*.35));`:''}diffuseColor.rgb*=uTint;
        vec2 qr=mat2(.8,.6,-.6,.8)*q,qs=mat2(.36,.93,-.93,.36)*q;float cr=texture2D(uNoise,qr*1.13).r*.40+texture2D(uNoise,qs*3.1).r*.30+texture2D(uNoise,qr*9.7).b*.30;gF=uFrost*smoothstep(.34,.98,n*.52+cr*.48+max(vWN.y,0.)*.10+${kind=='lm'?'wall*(1.-smoothstep(.0,.9,hh))*.16':'.03'});`}
      float sp=step(.9,texture2D(uNoise,q*9.).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.72,.80)*(.72+.35*n2.r+sp*.35),gF*.74);}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,gF*.8);{float w=uWet*smoothstep(.45,.7,texture2D(uNoise,vW.xz*.4+vW.y*.2).g);roughnessFactor=mix(roughnessFactor,.12,w*max(.35,vWN.y));}`)
     .replace('#include <lights_fragment_maps>',kind=='lm'?`vec3 l0=texture2D(tL0,vL).rgb,l1=texture2D(tL1,vL).rgb;vec3 bl=(l0*l0*uCold+l1*l1*uWarm)*${U.LMAX.value.toFixed(1)};BAKE`.replace('BAKE',BAKE):kind=='vc'?`vec3 bl=vC0*uCold+vC1*uWarm;`+BAKE:
      `vec3 wn=inverseTransformDirection(normal,viewMatrix);vec3 w2=wn*wn;vec3 bl=w2.x*(wn.x>0.?uAmb[0]:uAmb[1])+w2.y*(wn.y>0.?uAmb[2]:uAmb[3])+w2.z*(wn.z>0.?uAmb[4]:uAmb[5]);irradiance+=bl*PI;
       #if defined(USE_ENVMAP)
       radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*.6;
       #endif`);
    if(opt.frag)s.fragmentShader=opt.frag(s.fragmentShader);
  };
  const key=kind+(opt.key||'')+(opt.nofrost?'n':'');m.customProgramCacheKey=()=>key;return m;
}
const BAKE=`{vec3 L=normalize(uRL-vW);vec3 wn=inverseTransformDirection(normal,viewMatrix);float g=max(dot(normalize(vWN),L),.0);float k=(dot(wn,L)+.35)/(g+.35);bl*=mix(1.,clamp(k,.25,1.9),.65);}irradiance+=bl*PI;
 #if defined(USE_ENVMAP)
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(bl,vec3(3.))*2.+.15,0.,1.);
 #endif
`;
function noiseTex(){ // tiling fbm RGBA
  const n=256,d=new Uint8Array(n*n*4);const g=(per,seed)=>{const r=[];let s=seed;for(let i=0;i<per*per;i++){s=(s*16807)%2147483647;r.push(s/2147483647)}return (x,y)=>{x*=per;y*=per;const a=Math.floor(x),b=Math.floor(y),f=x-a,h=y-b,u=f*f*(3-2*f),v=h*h*(3-2*h),q=(i,j)=>r[((i%per)+per)%per+(((j%per)+per)%per)*per];return lerp(lerp(q(a,b),q(a+1,b),u),lerp(q(a,b+1),q(a+1,b+1),u),v)}};
  for(let c=0;c<3;c++){const L=[[4,.5],[8,.27],[16,.13],[32,.06],[64,.04]].map(([p,a],i)=>[g(p,1+c*77+i*13+5),a]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(const[f,a]of L)v+=f(x/n,y/n)*a;if(c==2)v=Math.random();d[(y*n+x)*4+c]=clamp(c==2?v:(v-.5)*1.5+.5)*255;d[(y*n+x)*4+3]=255}}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const ARCHP={plaster:{r:1},metalr:{m:.35},pipe:{m:.3},rust:{m:.4},iron:{m:.45},doorg:{m:.05},frame:{m:0},snow:{r:1}};
export class World{
  constructor(){this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x020304);this.g={};this.zones={};this.mats=new Map()}
  async load(onp){
    const J=await(await fetch('a/level.json')).json();const got=[],up=(i,n)=>{got[i]=n;let s=0;for(const v of got)s+=v||0;onp(s)};const[buf]=await Promise.all([fetch('a/level.bin').then(r=>readAll(r,n=>up(6,n))),packs(up)]);this.J=J;this.buf=buf;
    U.noise.value=noiseTex();S.R.m.vol.uniforms.nz.value=S.R.m.fin.uniforms.nz.value=U.noise.value;
    for(const k of[0,1]){const t=await TL.loadAsync(`a/lm${k}.webp`);t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;U['lm'+k].value=t}
    for(const z of['hub','E','W','U','B'])this.zones[z]={id:z,warm:{value:0},frost:{value:1},wet:{value:0},temp:-14,on:0,flick:1};
    this.rooms=J.rooms;for(const id in J.rooms){const r=J.rooms[id];r.g=new THREE.Group();r.g.visible=false;r.links=[];this.scene.add(r.g);const z=this.zones[r.zone];r.Z={warm:z.warm,frost:z.frost,wet:z.wet,ry:r.y,rl:new V3((r.x0+r.x1)/2,r.y+r.h-.25,(r.z0+r.z1)/2)};r.zr=z;r.acts=[];r.props=[]}
    for(const a of J.arch){const g=new THREE.BufferGeometry();this.at(g,'position',a.p,Float32Array,3);this.at(g,'normal',a.n,Int8Array,4,1);this.at(g,'uv',a.u,Float32Array,2);this.at(g,'aL',a.l,Uint16Array,2,1);this.ix(g,a.i,Uint16Array);this.mesh(g,this.arch(a.mat,'lm',a.room),a.room,1)}
    for(const a of J.uni){const g=new THREE.BufferGeometry();this.at(g,'position',a.p,Float32Array,3);this.at(g,'normal',a.n,Int8Array,4,1);this.at(g,'uv',a.u,Float32Array,2);this.vc(g,a.c);this.ix(g,a.i,a.b32?Uint32Array:Uint16Array);this.mesh(g,this.arch(a.mat,'vc',a.room),a.room,1)}
    this.lib={};
    for(const n in J.lib){const L=J.lib[n];this.lib[n]={lo:L.lo,hi:L.hi,parts:L.parts.map(p=>{const g=new THREE.BufferGeometry();this.at(g,'position',p.p,Float32Array,3);this.at(g,'normal',p.nn,Int8Array,4,1);this.at(g,'uv',p.u,Float32Array,2);this.ix(g,p.i,p.b32?Uint32Array:Uint16Array);return{g,p}})}}
    this.props=J.props;
    for(const p of J.props){const o=new THREE.Group();o.position.set(p.x,p.y,p.z);o.rotation.set(p.rx*Math.PI/180,p.r*Math.PI/180,0,'YXZ');o.scale.setScalar(p.s);p.o=o;this.rooms[p.room].g.add(o);this.rooms[p.room].props.push(p);
      this.lib[p.n].parts.forEach((q,i)=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','uv'])g.setAttribute(k,q.g.attributes[k]);g.index=q.g.index;this.vc(g,p.c[i]);g.boundingSphere=q.bs||(q.g.computeBoundingSphere(),q.bs=q.g.boundingSphere);
        const m=new THREE.Mesh(g,this.pmat(q.p,'vc',p.room,p.em,p.n));const big=(this.lib[p.n].hi[1]-this.lib[p.n].lo[1])*p.s>.3||p.solid;m.castShadow=!!big&&q.p.alpha!='BLEND'&&!(p.em&&p.rx==180);m.receiveShadow=true;o.add(m)});o.updateMatrixWorld(true);o.traverse(m=>m.matrixAutoUpdate=false)}
    this.glass();this.probesInit();this.colliders();
    for(const d of J.doors){this.rooms[d.a].links.push(d);this.rooms[d.b].links.push(d);d.open=d.kind=='open'?1:0}
  }
  at(g,k,[o,n],C,s,norm){g.setAttribute(k,new THREE.BufferAttribute(new C(this.buf,o,n),s,!!norm))}
  ix(g,[o,n],C){g.setIndex(new THREE.BufferAttribute(new C(this.buf,o,n),1))}
  vc(g,[o,n]){const b=new THREE.InterleavedBuffer(new Uint8Array(this.buf,o,n),6);g.setAttribute('aC0',new THREE.InterleavedBufferAttribute(b,3,0,true));g.setAttribute('aC1',new THREE.InterleavedBufferAttribute(b,3,3,true))}
  mesh(g,m,room,cast){g.computeBoundingSphere();const o=new THREE.Mesh(g,m);o.matrixAutoUpdate=false;o.castShadow=!!cast;o.receiveShadow=true;this.rooms[room].g.add(o);return o}
  arch(mat,kind,room){const k=mat+kind+room;let m=this.mats.get(k);if(m)return m;const a=ARCHP[mat]||{};
    if(mat=='dark')m=new THREE.MeshStandardMaterial({color:0x050505,roughness:1});
    else{m=new THREE.MeshStandardMaterial({map:T('a_'+mat+'_d',1),normalMap:T('a_'+mat+'_n'),roughnessMap:T('a_'+mat+'_r'),metalness:a.m||0,roughness:1});m.normalScale.set(1.1,1.1)}
    if(mat=='brick'||mat=='ceil')m.normalScale.set(1.4,1.4);
    patch(m,kind,this.rooms[room].Z,{nofrost:mat=='dark'||mat=='snow'});this.mats.set(k,m);return m}
  pmat(p,kind,room,em,name){const k=p.mat+kind+(room||'dyn')+(em||'');let m=this.mats.get(k);if(m&&kind!='amb')return m;
    m=new THREE.MeshStandardMaterial({color:new THREE.Color(...p.col.slice(0,3)),metalness:p.m,roughness:p.r,side:p.ds?2:0});
    if(p.d)m.map=T(p.mat+'_d',1);if(p.n)m.normalMap=T(p.mat+'_n');if(p.rm){m.roughnessMap=m.metalnessMap=T(p.mat+'_r')}
    if(p.alpha=='BLEND'){m.transparent=true;m.opacity=Math.max(.18,p.col[3]??1);m.depthWrite=false;if(!p.d)m.opacity=.25}else if(p.alpha=='MASK')m.alphaTest=.4;
    const z=room?this.rooms[room].Z:this.dz;
    if(em){const lampish=p.alpha=='BLEND'||name=='mounted_fluorescent_lights'||name=='Chandelier_01'||name=='hanging_industrial_lamp';m.userData.em=1;
      const c=name=='mounted_fluorescent_lights'?'vec3(.80,1.,.84)*7.':name=='Chandelier_01'?'vec3(1.,.66,.34)*4.':'vec3(1.,.62,.28)*6.';
      const mask=name=='mounted_fluorescent_lights'?'smoothstep(.22,.5,min(diffuseColor.r,diffuseColor.b))':name=='Chandelier_01'?'smoothstep(.2,.5,min(diffuseColor.r,diffuseColor.b))':p.alpha=='BLEND'?'1.':'smoothstep(.32,.62,min(diffuseColor.r,diffuseColor.b))*.8';
      if(lampish||p.alpha=='BLEND')return this.set(k,patch(m,kind,z,{key:'e'+p.mat+em,frag:f=>f.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=${c}*${mask}*${em==2?'1.':'uWarm'};`)}))}
    patch(m,kind,z);return this.set(k,m)}
  set(k,m){this.mats.set(k,m);return m}
  // free standing dynamic prop (ambient cube lit)
  dyn(n,opt={}){const L=this.lib[n],o=new THREE.Group();o.userData.mats=[];for(const q of L.parts){const m=this.pmat(q.p,'amb',opt.room,0,n);m.userData.solo=1;if(opt.tint){m.color.setRGB(...opt.tint);if(opt.plain){m.map=null;m.metalnessMap=null;m.metalness=.55;m.roughness=.5}}if(opt.carton){Object.assign(m,{map:carton(),normalMap:null,roughnessMap:null,metalnessMap:null,aoMap:null,metalness:0,roughness:.92})}o.userData.mats.push(m);const e=new THREE.Mesh(opt.carton?cartonGeo(L):q.g,m);e.castShadow=opt.cast??true;e.receiveShadow=true;o.add(e)}return o}
  amat(mat,opt={}){const a=ARCHP[mat]||{};const m=new THREE.MeshStandardMaterial({map:T('a_'+mat+'_d',1),normalMap:T('a_'+mat+'_n'),roughnessMap:T('a_'+mat+'_r'),metalness:a.m||0,roughness:1});return patch(m,'amb',opt.room?this.rooms[opt.room].Z:this.dz,opt)}
  get dz(){return this._dz||(this._dz={warm:{value:1},frost:{value:0},wet:{value:0},ry:0})}
  ambient(o,x,y,z,room){const a=this.probe(x,z,room);o.traverse?.(m=>{const u=m.material?.userData?.u;if(u?.uAmb)for(let i=0;i<6;i++)u.uAmb.value[i].copy(a[i])});return a}
  probesInit(){for(const p of this.J.probes){p.D=new Float32Array(this.buf,p.d[0],p.d[1]);this.rooms[p.room].pb=p}this._a=Array.from({length:6},()=>new V3())}
  probe(x,z,room){const p=this.rooms[room].pb,Z=this.rooms[room].zr.warm.value,a=this._a;const fx=clamp((x-p.x0)/p.dx,0,p.nx-1.001),fz=clamp((z-p.z0)/p.dz,0,p.nz-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j;for(let k=0;k<6;k++)a[k].set(0,0,0);
    for(const[a1,b1,w]of[[i,j,(1-u)*(1-v)],[i+1,j,u*(1-v)],[i,j+1,(1-u)*v],[i+1,j+1,u*v]]){const o=(b1*p.nx+a1)*36;for(let k=0;k<6;k++){const c=o+k*3,h=c+18;a[k].x+=w*(p.D[c]+p.D[h]*Z);a[k].y+=w*(p.D[c+1]+p.D[h+1]*Z);a[k].z+=w*(p.D[c+2]+p.D[h+2]*Z)}}return a}
  glass(){ // frosted panes + moon shafts
    const f=`uniform sampler2D n;uniform float t;varying vec2 vU;varying vec2 vS;varying vec3 vV;void main(){vec2 p=vU*vS;float a=texture2D(n,p*.35).r,b=texture2D(n,p*1.3+a*.4).g,c=texture2D(n,p*4.1+b*.5).r;vec2 e=min(vU,1.-vU)*vS;float ed=min(e.x,e.y);float fr=(1.-smoothstep(.1,.75,ed*1.3+a*.6-.25))*.8+.2*c;vec3 sky=mix(vec3(.018,.032,.062),vec3(.10,.17,.30),smoothstep(-.2,1.,1.-vU.y*.6));vec2 q=p*vec2(5.,3.5);q.y+=t*1.7;q.x+=sin(t*.4+floor(q.y))*.3+t*.8;float sn=smoothstep(.965,1.,texture2D(n,q*.19).b*step(.5,b+.2));vec3 o=sky*(.7+.6*b)+vec3(.16,.24,.36)*fr*(.6+.8*c)+sn*.06;gl_FragColor=vec4(o*1.25,1.);}`;
    const gm=new THREE.ShaderMaterial({uniforms:{n:U.noise,t:U.t},vertexShader:`attribute vec2 s;varying vec2 vU;varying vec2 vS;varying vec3 vV;void main(){vU=uv;vS=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:f,side:2});
    const sm=new THREE.ShaderMaterial({uniforms:{n:U.noise,t:U.t},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,vertexShader:`attribute float k;varying vec2 vU;varying float vK;varying vec3 vP;void main(){vU=uv;vK=k;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D n;uniform float t;varying vec2 vU;varying float vK;varying vec3 vP;void main(){float a=smoothstep(0.,.3,vU.x)*(1.-smoothstep(.7,1.,vU.x))*pow(clamp(1.-vU.y,0.,1.),1.3)*smoothstep(0.,.05,vU.y);float d=.4+texture2D(n,vP.xz*.23+vec2(t*.01,vP.y*.3-t*.012)).r;gl_FragColor=vec4(vec3(.42,.58,.9)*a*d*.030,1.);}`});
    for(const w of this.J.glass){const o=new V3(...w.o),u=new V3(...w.U).multiplyScalar(w.w),v=new V3(0,w.h,0),n=new V3(...w.n);const g=new THREE.BufferGeometry(),a=o.clone(),b=o.clone().add(u),c=b.clone().add(v),d=o.clone().add(v);
      g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setAttribute('s',new THREE.Float32BufferAttribute([w.w,w.h,w.w,w.h,w.w,w.h,w.w,w.h],2));g.setIndex([0,1,2,0,2,3]);const m=new THREE.Mesh(g,gm);m.matrixAutoUpdate=false;this.rooms[w.room].g.add(m);
      const dir=n.clone().add(new V3(0,-.72,0)).add(new V3(...w.U).multiplyScalar(.35)).normalize(),L=Math.min(5.2,(o.y+w.h-this.rooms[w.room].y)/-dir.y);const P=[],UV=[],I=[];let q=0;
      for(let i=0;i<5;i++){const y=(i+.5)/5*w.h,s=o.clone().add(new V3(0,y,0));const A=s.clone(),B=s.clone().add(u),l=Math.min(L,(s.y-this.rooms[w.room].y)/-dir.y),C=B.clone().addScaledVector(dir,l),D=A.clone().addScaledVector(dir,l);P.push(...A,...B,...C,...D);UV.push(0,0,1,0,1,1,0,1);I.push(q,q+1,q+2,q,q+2,q+3);q+=4}
      const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));h.setAttribute('k',new THREE.Float32BufferAttribute(P.map(()=>1).slice(0,P.length/3),1));h.setIndex(I);const e=new THREE.Mesh(h,sm);e.renderOrder=5;e.matrixAutoUpdate=false;this.rooms[w.room].g.add(e)}}
  colliders(){const C=this.col=[];for(const w of this.J.walls)C.push({x0:w.x0,x1:w.x1,z0:w.z0,z1:w.z1,y0:-99,y1:99,room:w.room,wall:1,r:0});
    for(const p of this.J.props)if(p.solid){const L=this.lib[p.n];C.push(this.obb(p,L))}
    for(const id in this.rooms)this.rooms[id].col=[];for(const c of C)this.rooms[c.room].col.push(c)}
  obb(p,L){const a=p.r*Math.PI/180,s=p.s;let hx=(L.hi[0]-L.lo[0])/2*s,hz=(L.hi[2]-L.lo[2])/2*s,cx=(L.hi[0]+L.lo[0])/2*s,cz=(L.hi[2]+L.lo[2])/2*s;const sh=/ivstand|Chandelier|locker|cabinet_wood|medcart/.test(p.n)?.75:.94;hx*=sh;hz*=sh;const c=Math.cos(a),n=Math.sin(a);return{obb:1,cx:p.x+cx*c+cz*n,cz:p.z-cx*n+cz*c,hx,hz,c,s:n,y0:p.y,y1:p.y+L.hi[1]*s,room:p.room,p}}
  roomAt(x,z,y,hint){const ok=r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1;if(hint){const r=this.rooms[hint];if(ok(r))return hint;for(const l of r.links){const o=l.a==hint?l.b:l.a;if(ok(this.rooms[o]))return o}}
    let b=null,bd=1e9;for(const id in this.rooms){const r=this.rooms[id];if(ok(r)){const d=Math.abs(this.floor(x,z,id)-y);if(d<bd){bd=d;b=id}}}return b}
  floor(x,z,id){const r=this.rooms[id];if(r.ramp){const[a,t0,t1,y0,y1]=r.ramp;return lerp(y0,y1,clamp(((a=='x'?x:z)-t0)/(t1-t0)))}if(r.pit){const[a,b,c,d,y]=r.pit;if(x>a&&x<b&&z>c&&z<d&&this.pool!==undefined)return Math.max(y,this.pool)}return r.y}
  collide(p,rad,room,y,h=1.6){ // push p (x,z) out of colliders near room
    const seen=[room,...this.rooms[room].links.map(l=>l.a==room?l.b:l.a)];
    for(let it=0;it<3;it++)for(const id of seen)for(const c of this.rooms[id].col){if(c.off||c.y1<=y+.12||c.y0>=y+h)continue;
      if(c.obb){const dx=p.x-c.cx,dz=p.z-c.cz;if(Math.abs(dx)>3||Math.abs(dz)>3)continue;let lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;const qx=clamp(lx,-c.hx,c.hx),qz=clamp(lz,-c.hz,c.hz);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=rad)continue;
        if(d<1e-5){const ax=c.hx-Math.abs(lx),az=c.hz-Math.abs(lz);if(ax<az)lx=Math.sign(lx||1)*(c.hx+rad);else lz=Math.sign(lz||1)*(c.hz+rad)}else{lx=qx+ex/d*rad;lz=qz+ez/d*rad}
        p.x=c.cx+lx*c.c+lz*c.s;p.z=c.cz-lx*c.s+lz*c.c}
      else{const qx=clamp(p.x,c.x0,c.x1),qz=clamp(p.z,c.z0,c.z1);let ex=p.x-qx,ez=p.z-qz,d=Math.hypot(ex,ez);if(d>=rad)continue;
        if(d<1e-5){const a=p.x-c.x0,b=c.x1-p.x,e=p.z-c.z0,f=c.z1-p.z,m=Math.min(a,b,e,f);if(m==a)p.x=c.x0-rad;else if(m==b)p.x=c.x1+rad;else if(m==e)p.z=c.z0-rad;else p.z=c.z1+rad}else{p.x=qx+ex/d*rad;p.z=qz+ez/d*rad}}}}
  // 2D segment vs colliders taller than eye line; used for line of sight / bullets. returns t (0..1) of first hit
  ray(ax,ay,az,bx,by,bz,rooms,minH=0,cb){let best=1,hit=null;const dx=bx-ax,dy=by-ay,dz=bz-az;
    for(const id of rooms)for(const c of this.rooms[id].col){if(c.off)continue;let t0=0,t1=1;const sl=(o,d,lo,hi)=>{if(Math.abs(d)<1e-9){if(o<lo||o>hi)t0=2;return}let a=(lo-o)/d,b=(hi-o)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)};
      if(c.obb){if(c.y1-c.y0<minH)continue;const px=ax-c.cx,pz=az-c.cz;sl(px*c.c-pz*c.s,dx*c.c-dz*c.s,-c.hx,c.hx);sl(px*c.s+pz*c.c,dx*c.s+dz*c.c,-c.hz,c.hz)}else{sl(ax,dx,c.x0,c.x1);sl(az,dz,c.z0,c.z1)}
      sl(ay,dy,c.y0,c.y1);if(t0<=t1&&t0<best){best=t0;hit=c}}
    if(cb)cb(hit);return best}
  near(room,d=1){const s=new Set([room]);let f=[room];for(let i=0;i<d;i++){const n=[];for(const r of f)for(const l of this.rooms[r].links){const o=l.a==r?l.b:l.a;if(!s.has(o)){s.add(o);n.push(o)}}f=n}return[...s]}
  visible(room,px,pz){const s=new Set([room]);let f=[room];for(let i=0;i<4;i++){const n=[];for(const r of f)for(const l of this.rooms[r].links){if(l.open<.02)continue;const o=l.a==r?l.b:l.a;if(!s.has(o)){s.add(o);n.push(o)}}f=n}
    for(const id in this.rooms)this.rooms[id].g.visible=s.has(id);this.vis=s;return s}
  // reflection capture: one cube face per frame after the room or its power state changes, then a PMREM blur
  env(room,cam,force){const r=S.R.r,z=this.rooms[room].zr,k=room+(z.on?1:0)+(z.pw>.8?1:0);if(!this.pm){this.pm=new THREE.PMREMGenerator(r);this.cr=new THREE.WebGLCubeRenderTarget(64,{type:THREE.HalfFloatType,generateMipmaps:false});this.cc=new THREE.CubeCamera(.05,40,this.cr);this.cc.coordinateSystem=THREE.WebGLCoordinateSystem;this.cc.updateCoordinateSystem()}
    if(this.ek!==k){this.ek=k;this.ef=0;const q=this.rooms[room],p=cam.position;this.cc.position.set(clamp(p.x,q.x0+.6,q.x1-.6),p.y,clamp(p.z,q.z0+.6,q.z1-.6));this.cc.updateMatrixWorld(true)}
    while(this.ef<6){const c=this.cc.children[this.ef],sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;const t=r.getRenderTarget();r.setRenderTarget(this.cr,this.ef);r.clear();r.render(this.scene,c);r.setRenderTarget(t);r.shadowMap.autoUpdate=sh;this.ef++;if(!force)return}
    if(this.ef==6){this.ef=7;const e=this.pm.fromCubemap(this.cr.texture);this.et?.dispose();this.et=e;this.scene.environment=e.texture;if(S.vm)S.vm.scene.environment=e.texture}}
  update(dt){U.t.value+=dt;for(const k in this.zones){const z=this.zones[k];z.pw=(z.pw||0)+((z.on?1:0)-(z.pw||0))*(1-Math.exp(-dt*(z.on?1.6:3)));z.ft=(z.ft||0)-dt;if(z.ft<0){z.ft=z.on&&z.pw>.9?(Math.random()<.05?.06:rnd(.05,.4)):rnd(.03,.12);z.fk=z.pw>.9?(Math.random()<.06?rnd(.45,.8):rnd(.93,1)):rnd(.2,1)}z.warm.value=z.pw*z.fk;
      const tgt=z.on?22:-14;z.temp+=(tgt-z.temp)*(1-Math.exp(-dt/(z.on?9:14)));const f=clamp((4-z.temp)/16);z.frost.value=f;z.wet.value=z.on?clamp(1-Math.abs(z.temp-10)/14):0}}
}
async function readAll(res,onp){const L=+res.headers.get('content-length')||0;if(!res.body)return res.arrayBuffer();const r=res.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;c.push(value);n+=value.length;onp?.(n,L)}const b=new Uint8Array(n);let o=0;for(const x of c){b.set(x,o);o+=x.length}return b.buffer}
