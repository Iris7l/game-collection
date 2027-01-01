// 3D 表现层：立体微缩场景。只读取引擎状态与事件，不含任何规则。
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {L,T,DX,DY,eff,heroEff,terr,gateOpen,pressed,next} from './engine.js';
import {drawLabel,drawCustom} from './labels.js';
import {THEMES} from './themes.js';

const C=h=>new THREE.Color(h);
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const ez={out:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,lin:t=>t,in:t=>t*t*t,bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984;}};
const YAW=[Math.PI*.86,Math.PI/2*.92,0,-Math.PI/2*.92];
const PROPS={metal:[.38,.55],brass:[.30,.85],glass:[.08,.0],eye:[.12,0],honey:[.10,0],glow:[.6,0,1.6]};
const BASE={main:'#D98C3A',trim:'#F2DDB0',accent:'#CC3A2A',dark:'#26263A',light:'#F8EFD9',metal:'#A9A9AE',wood:'#8F5530',card:'#C99058',tape:'#E8C98C',glass:'#A9DDE6',glow:'#FFE08A',leaf:'#3C8752',brass:'#D9A441',red:'#D43B2E',blue:'#2B62A0',white:'#FBF8F0',eye:'#14141C',honey:'#F0A01C',paper:'#F4E9CF',brick:'#A84E36',pink:'#F09A95'};

export class View{
  constructor(canvas){ this.cv=canvas; this.tweens=[]; this.time=0; this.quality='high'; this.parts=[]; this.objs=[]; this.shake=0; this.mx=0;this.my=0; this.onSfx=()=>{}; this.geoCache=new Map();
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; r.toneMapping=THREE.NeutralToneMapping; r.toneMappingExposure=1.0;
    this.scene=new THREE.Scene(); this.cam=new THREE.PerspectiveCamera(20,1,1,120);
    const pm=new THREE.PMREMGenerator(r); this.scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture; this.scene.environmentIntensity=.32;
    this.sun=new THREE.DirectionalLight('#FFF0D8',2.7); this.sun.castShadow=true; this.sun.shadow.mapSize.set(2048,2048); this.sun.shadow.bias=-.0004; this.sun.shadow.normalBias=.025; this.sun.shadow.radius=5; this.scene.add(this.sun,this.sun.target);
    this.hemi=new THREE.HemisphereLight('#FFFFFF','#C8A078',1.05); this.scene.add(this.hemi);
    this.hot=[0,1,2].map(()=>{const p=new THREE.PointLight('#FF7A28',0,4,1.6);this.scene.add(p);return p;});
    this.world=new THREE.Group(); this.scene.add(this.world);
    this.tex={}; }
  async load(onP){
    const g=await new Promise((ok,no)=>new GLTFLoader().load('assets/kit.glb',ok,e=>onP&&e.total&&onP(e.loaded/e.total),no)); this.kit={};
    g.scene.updateMatrixWorld(true);
    for(const n of g.scene.children){ const ps=[]; n.traverse(m=>{ if(m.isMesh){ const ge=m.geometry.clone(); ge.applyMatrix4(m.matrixWorld); for(const k of Object.keys(ge.attributes)) if(k!=='position'&&k!=='normal') ge.deleteAttribute(k); ps.push([m.material.name.split('.')[0],ge]); } }); this.kit[n.name]=ps; }
    for(let l=1;l<=10;l++){ const t=new THREE.CanvasTexture(drawLabel(l)); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; this.tex[l]=t; }
    this.stickG=new THREE.PlaneGeometry(1,1);
    this.partG=new THREE.PlaneGeometry(1,1); this.puffTex=this.radial(); this.buildPost(); }
  radial(){ const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.72,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c); }
  /* 一种材质覆盖全部模型：颜色在顶点色里，粗糙/金属/自发光在 aRM 里 */
  mat(o={}){ const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,transparent:!!o.transparent,opacity:o.opacity??1,depthWrite:o.depthWrite??true});
    m.userData.u={tint:{value:C('#ffffff')},mixv:{value:0},gloss:{value:0},glow:{value:C('#000000')},ghost:{value:0},tm:this.tu||(this.tu={value:0})};
    m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{uTint:m.userData.u.tint,uMix:m.userData.u.mixv,uGloss:m.userData.u.gloss,uGlow:m.userData.u.glow,uGhost:m.userData.u.ghost,uT:m.userData.u.tm});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRM;varying vec3 vRM;varying vec3 vOb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM;vOb=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRM;varying vec3 vOb;uniform vec3 uTint;uniform float uMix;uniform float uGloss;uniform vec3 uGlow;uniform float uGhost;uniform float uT;\nfloat h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
       .replace('#include <color_fragment>','#include <color_fragment>\nfloat gr=n3(vOb*vec3(46.,46.,46.))*.6+n3(vOb*vec3(9.,60.,9.))*.4;diffuseColor.rgb*=.955+.09*gr;float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(.55+.75*lum),uMix);')
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(vRM.x,.07,uGloss);')
       .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vRM.y;')
       .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vRM.z+uGlow*(.75+.25*sin(uT*7.+vOb.y*9.));')
       .replace('#include <opaque_fragment>','if(uGhost>0.){float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);diffuseColor.a*=mix(1.,.28+.72*fr+.08*sin(vOb.y*26.-uT*3.),uGhost);outgoingLight+=vec3(.42,.36,.85)*fr*uGhost;}\n#include <opaque_fragment>'); };
    m.customProgramCacheKey=()=>'mis1'; return m; }
  geo(name,over){ const k=name+(over?JSON.stringify(over):'')+this.theme.id; if(this.geoCache.has(k))return this.geoCache.get(k);
    const pal={...BASE,...this.theme.pal,...over}, out=[]; if(!this.kit[name]) throw Error('无模型 '+name);
    for(const [mn,g0] of this.kit[name]){ const g=g0.clone(), n=g.attributes.position.count, c=C(pal[mn]||'#f0f'), p=PROPS[mn]||[.72,0,0], col=new Float32Array(n*3), rm=new Float32Array(n*3); for(let i=0;i<n;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;rm[i*3]=p[0];rm[i*3+1]=p[1];rm[i*3+2]=p[2]||0;} g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.setAttribute('aRM',new THREE.BufferAttribute(rm,3)); out.push(g); }
    const m=out.length>1?mergeGeometries(out):out[0]; this.geoCache.set(k,m); return m; }
  mesh(name,mat,over){ const m=new THREE.Mesh(this.geo(name,over),mat||this.smat); m.castShadow=m.receiveShadow=true; return m; }
  sticker(l,s){ const m=new THREE.Mesh(this.stickG,new THREE.MeshStandardMaterial({map:this.tex[l],transparent:true,alphaTest:.35,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); m.scale.setScalar(s); m.receiveShadow=true; return m; }
  tw(dur,fn,o={}){ const t={t:-(o.delay||0),dur,fn,e:o.ease||ez.out,done:o.done,id:o.id}; this.tweens.push(t); return t; }
  finish(){ let n=0; while(this.tweens.some(t=>t.id==='act')&&n++<9) for(const t of this.tweens.filter(t=>t.id==='act')){ t.fn(1); t.dead=true; t.done&&t.done(); this.tweens.splice(this.tweens.indexOf(t),1);} }
  px(p){ return p%this.lv.w-(this.lv.w-1)/2; } pz(p){ return (p/this.lv.w|0)-(this.lv.h-1)/2; }

  /* ───────── 建关 ───────── */
  clear(){ this.world.traverse(o=>{ if(o.material&&o.material!==this.smat&&o.material.dispose) o.material.dispose(); }); this.world.clear(); for(const p of this.parts) this.scene.remove(p.m); this.parts=[]; this.tweens=[]; this.objs=[]; for(const h of this.hot) h.intensity=0; }
  build(lv,st,themeId,opt={}){
    const th=THEMES[themeId]; if(this.theme!==th){ this.theme=th; for(const g of this.geoCache.values()) g.dispose(); this.geoCache.clear(); }
    this.clear(); this.lv=lv; this.st=st; this.smat?.dispose(); this.smat=this.mat(); const W=this.world, w=lv.w,h=lv.h;
    this.sun.color.set(th.sun); this.sun.intensity=th.sunI; this.hemi.color.set(th.sky); this.hemi.groundColor.set(th.bounce); this.hemi.intensity=th.hemiI; this.scene.background=C(th.bg);
    this.sun.position.set(-5.5,11,5.5); const R=Math.max(w,h)*.75+3.2; Object.assign(this.sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:30}); this.sun.shadow.camera.updateProjectionMatrix();
    this.desk(th);
    const cell=lv.cell, at=(x,y)=>x<0||y<0||x>=w||y>=h?0:cell[y*w+x], solid=t=>t===T.VOID||t===T.WALL;
    // 与可走格八邻域都不相接的墙不画
    const near=(x,y)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!solid(at(x+a,y+b)))return true;return false;};
    let rs=opt.seed||7; const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;}; for(let i=0;i<5;i++)rnd();
    this.tiles=[]; this.special={}; this.ice={}; this.gates=[]; this.plates=[]; const put=(m,x,z,y=0)=>{ m.position.set(x,y,z); m.userData.y=y; W.add(m); this.tiles.push(m); return m; };
    const water=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const p=y*w+x,t=cell[p],X=this.px(p),Z=this.pz(p); if(t===T.VOID)continue; if(t===T.WALL&&!near(x,y))continue;
      const fl=(x+y)%2?th.floorA:th.floorB;
      put(this.mesh('under',null,{dark:th.base}),X,Z,0);
      if(t===T.WATER){ water.push([x,y,X,Z]); continue; }
      if(t===T.TRAP){ put(this.mesh('trap'),X,Z); continue; }
      if(t===T.PLATE_A||t===T.PLATE_B){ put(this.mesh('plate_base',null,{dark:th.base}),X,Z); const m=put(this.mesh('plate',null,{accent:t===T.PLATE_A?'#E0483A':'#2F74D0'}),X,Z); this.plates.push({p,m}); continue; }
      if(t===T.GATE_A||t===T.GATE_B){ put(this.mesh('gate_base',null,{dark:th.base}),X,Z); const m=put(this.mesh('gate',null,{accent:t===T.GATE_A?'#E0483A':'#2F74D0'}),X,Z); 
        if(!solid(at(x-1,y))||!solid(at(x+1,y))) if(solid(at(x,y-1))||solid(at(x,y+1))) m.rotation.y=Math.PI/2; this.gates.push({p,m,t,open:false,bars:put(this.bars(t),X,Z)}); continue; }
      put(this.mesh('floor',null,{main:fl}),X,Z);
      if(t===T.WALL){ const edge=(!at(x-1,y)||!at(x+1,y)||!at(x,y-1)||!at(x,y+1)||x===0||y===0||x===w-1||y===h-1); const ks=th.walls, m=this.mesh(ks[rnd()*ks.length|0]); const back=solid(at(x,y-1)); m.scale.set(.96,back?.62:.40,.96); put(m,X,Z); 
        if(edge&&rnd()<.0) m.visible=false; if(/boll|hedge|glue|tank|parcels/.test(m.geometry.name))m.rotation.y=(rnd()*4|0)*Math.PI/2; }
      if(t===T.DRY){ const m=put(this.mesh('dry'),X,Z); m.scale.y=.85; if(solid(at(x,y-1))&&solid(at(x,y+1)))m.rotation.y=Math.PI/2; }
      if(t===T.ICE){ const mt=this.mat({transparent:true,opacity:.82}); const m=put(this.mesh('ice',mt),X,Z); m.renderOrder=2; this.ice[p]=m; } }
    if(water.length) this.waterMesh(water,at,th);
    // 物体
    for(let i=0;i<lv.n;i++) this.objs.push(this.makeObj(i,lv,st,th,rnd));
    this.hero=this.makeHero(); W.add(this.hero.g);
    this.props(th,w,h,rnd); this.sync(st,true); this.fit();
    if(opt.intro!==false) this.intro(); }
  desk(th){ const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle=th.bg;x.fillRect(0,0,1024,1024); let s=th.id*977+3;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    for(let i=0;i<26;i++){ x.save(); x.translate(r()*1024,r()*1024); x.rotate(r()*7); x.fillStyle=[th.bg2,th.bg3,th.bg2][i%3]; x.strokeStyle=th.bg3; const k=40+r()*80; const q=i%5; x.beginPath();
      if(q===0){ x.moveTo(-k,0);x.quadraticCurveTo(0,-k*1.5,k,0);x.quadraticCurveTo(k*.7,k*.35,0,-k*.25);x.quadraticCurveTo(-k*.7,k*.35,-k,0);x.fill(); }
      else if(q===1){ for(let j=0;j<16;j++){const a=j*Math.PI/8,R=j%2?k*.16:k*.85;x.lineTo(Math.cos(a)*R,Math.sin(a)*R);}x.closePath();x.fill(); }
      else if(q===2){ x.lineWidth=7;x.arc(0,0,k*.5,0,7);x.stroke();x.beginPath();x.arc(0,0,k*.2,0,7);x.fill(); }
      else if(q===3){ x.roundRect(-k*.8,-k*.3,k*1.6,k*.6,k*.3);x.fill(); }
      else { x.lineWidth=6; for(let j=-2;j<3;j++){x.beginPath();x.moveTo(-k*.6,j*17);x.lineTo(k*.6,j*17);x.stroke();} } x.restore(); }
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,5); t.anisotropy=8;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0,envMapIntensity:.5})); m.rotation.x=-Math.PI/2; m.position.y=-.75; m.receiveShadow=true; this.world.add(m); }
  waterMesh(cells,at,th){ const g=new THREE.PlaneGeometry(1,1,1,1); g.rotateX(-Math.PI/2); const im=new THREE.InstancedMesh(g,this.wmat=new THREE.ShaderMaterial({uniforms:{uT:this.tu,a:{value:C(th.water[0])},b:{value:C(th.water[1])},f:{value:C('#FFFDF2')}},
      vertexShader:'attribute vec4 e;attribute vec2 cr;varying vec4 vE;varying vec2 vU;varying vec2 vW;varying vec2 vC;void main(){vE=e;vC=cr;vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*modelViewMatrix*w;}',
      fragmentShader:`uniform float uT;uniform vec3 a,b,f;varying vec4 vE;varying vec2 vU;varying vec2 vW;varying vec2 vC;
      float ln(vec2 p){float s=sin(p.x*3.+uT*.7+sin(p.y*2.1+uT*.4)*1.3);return s;}
      void main(){vec2 p=vW;float w=sin(p.y*5.+sin(p.x*2.6+uT*.8)*.9+uT*.6);float seg=smoothstep(.35,.6,sin(p.x*2.2-uT*.35+floor(p.y*1.6)*2.4));float l=smoothstep(.93,.985,w)*seg;
      float wob=.025*sin(uT*2.+p.x*7.+p.y*5.);float d=9.;if(vE.x>.5)d=min(d,vU.x);if(vE.y>.5)d=min(d,1.-vU.x);if(vE.z>.5)d=min(d,1.-vU.y);if(vE.w>.5)d=min(d,vU.y);
      vec3 c=mix(a,b,.5+.5*sin(p.x*.9+p.y*.7+uT*.25));c=mix(c,c*.72,smoothstep(.55,.0,d)*.55*step(.5,vE.z));c=mix(c,f,l*.75);c=mix(c,f,smoothstep(.075+wob,.055+wob,d)*.95);c=mix(c,f,smoothstep(.02,.0,abs(d-.16-wob))*.4);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}),cells.length); const e=new Float32Array(cells.length*4),cr=new Float32Array(cells.length*2),M=new THREE.Matrix4(); const land=(x,y)=>at(x,y)!==T.WATER&&at(x,y)!==0?1:at(x,y)===0?1:0;
    cells.forEach(([x,y,X,Z],i)=>{ M.makeTranslation(X,-.16,Z); im.setMatrixAt(i,M); e.set([land(x-1,y),land(x+1,y),land(x,y-1),land(x,y+1)],i*4); }); g.setAttribute('e',new THREE.InstancedBufferAttribute(e,4)); g.setAttribute('cr',new THREE.InstancedBufferAttribute(cr,2)); im.userData.y=0; this.world.add(im); this.tiles.push(im);
    // 水池外沿的玻璃挡板
    for(const [x,y,X,Z] of cells) for(let d=0;d<4;d++) if(at(x+DX[d],y+DY[d])===0){ const b=new THREE.Mesh(this.rimG||(this.rimG=new THREE.BoxGeometry(1,.3,.05)),this.rimM||(this.rimM=new THREE.MeshStandardMaterial({color:'#F8EFD9',roughness:.6}))); b.position.set(X+DX[d]*.475,-.15,Z+DY[d]*.475); b.userData.y=-.15; if(d%2)b.rotation.y=Math.PI/2; b.castShadow=b.receiveShadow=true; this.world.add(b); this.tiles.push(b);} }
  makeObj(i,lv,st,th,rnd){ const g=new THREE.Group(), kind=lv.kinds[i], door=kind==='door', mt=this.mat({transparent:false}); const o={i,g,door,mt,lab:-1,fx:null,gone:false,ph:rnd()*6};
    const body=new THREE.Group(); g.add(body); o.body=body;
    const nm=door?(lv.fixed[i]?'door_rivet':'door_paper'):'obj_'+(kind==='crate'?th.objs[i%th.objs.length]:kind);
    o.mesh=this.mesh(nm,mt); body.add(o.mesh); if(door){ o.turn=new THREE.Group(); body.add(o.turn); o.turn.add(o.mesh); o.open=[2,3,1,0].filter(d=>{const n=next(lv,st.op[i],d);return n>=0&&lv.cell[n]!==T.VOID&&lv.cell[n]!==T.WALL;}); o.yaw=this.doorYaw(o,st); o.turn.rotation.y=o.yaw; o.mesh.scale.y=.92; o.leaf=this.mesh('door_leaf',mt); o.leaf.position.set(-.31,.05,.09); o.leaf.scale.set(1,.9,1); o.turn.add(o.leaf); }
    o.top=door?1.2:nm==='obj_suitcase'?.665:nm==='obj_filebox'?.70:nm==='obj_drum'?.72:.71; o.hw=door?.1:nm==='obj_drum'?.415:nm==='obj_filebox'?.425:nm==='obj_parcel'?.435:.43;
    o.lbl=new THREE.Group(); body.add(o.lbl); this.world.add(g); return o; }
  /* 门朝着能走过来的那一侧开；主角走到旁边时，正对主角 */
  doorYaw(o,s){ let f=o.open[0]??2; for(const d of o.open) if(next(this.lv,s.op[o.i],d)===s.hp) f=d; return YAW[f]*(f%2?.7:1); }
  makeHero(){ const mt=this.mat({transparent:false}), g=new THREE.Group(), b=new THREE.Group(), h={g,b,mt,lab:-1,hop:0,walk:0,blink:2,look:0}; g.add(b);
    h.body=this.mesh('hero_body',mt); h.ring=this.mesh('hero_ring',mt); h.twine=new THREE.Group(); const tw=this.mesh('hero_twine',mt); tw.position.y=-.71; h.twine.position.y=.71; h.twine.add(tw); b.add(h.body,h.ring,h.twine);
    h.eyes=[-1,1].map(s=>{const e=this.mesh('hero_eye'); e.position.set(s*.105,.50,.15); e.castShadow=false; b.add(e); return e;});
    h.legs=[-1,1].map(s=>{const e=this.mesh('hero_leg',mt); e.position.set(s*.13,.155,0); g.add(e); return e;});
    h.arms=[-1,1].map(s=>{const e=this.mesh('hero_arm',mt); e.position.set(s*.31,.42,.0); if(s<0)e.rotation.y=Math.PI; b.add(e); return e;});
    h.lbl=new THREE.Group(); b.add(h.lbl); h.fx=null; h.y=0; g.scale.setScalar(1.2); return h; }
  props(th,w,h,rnd){ const put=(n,x,z,s=1,ry=0,over)=>{const m=this.mesh(n,null,over);m.position.set(x,-.75,z);m.scale.setScalar(s);m.rotation.y=ry;this.world.add(m);m.userData.y=-.75;m.userData.prop=1;this.tiles.push(m);return m;}; const X=w/2,Z=h/2;
    this.reg=put('registrar',-X-1.35,-Z+.55,1.45,.55); this.reg.userData.talk=0; this.regEyes=[-1,1].map(s=>{const e=this.mesh('reg_eye');e.position.set(s*.14,2.12,.18);this.reg.add(e);return e;});
    const list=th.props, spots=[[X+1.5,-Z+.4],[X+1.35,Z-.5],[-X-1.5,Z-.2],[X+2.9,.4],[-X-3.0,.9],[-X-2.8,-Z-1.2],[X+2.7,-Z-1.4],[.8,-Z-1.8],[-1.7,-Z-2.0]];
    list.forEach(([n,s],i)=>{ const p=spots[i%spots.length]; const m=put(n,p[0]+(rnd()-.5)*.5,p[1]+(rnd()-.5)*.5,s,n==='prop_clock'||n==='prop_lamp'?-.35:rnd()*6); if(n==='prop_pencil'){ m.rotation.set(Math.PI/2,0,rnd()*3);m.position.y=-.66;m.userData.y=-.66; } }); }
  intro(){ this.introT=1; for(const m of this.tiles){ const y=m.userData.y, d=m.userData.prop?.25+Math.random()*.25:Math.hypot(m.position.x,m.position.z)*.07+Math.random()*.05; m.position.y=y-5; const s0=m.scale.clone(); if(m.userData.prop){ m.position.y=y; m.scale.setScalar(.001); this.tw(.55,t=>m.scale.copy(s0).multiplyScalar(Math.max(.001,t)),{delay:d,ease:ez.back,id:'intro'}); } else this.tw(.6,t=>m.position.y=lerp(m.userData.y-5,m.userData.y,t),{delay:d,ease:ez.back,id:'intro'}); }
    this.objs.forEach((o,i)=>{ const b=o.body; b.position.y=7; b.scale.setScalar(1); this.tw(.55,t=>b.position.y=7*(1-t),{delay:.55+i*.07,ease:ez.bounce,done:()=>{this.puff(o.g.position.x,o.g.position.y,o.g.position.z,4);}}); });
    const hb=this.hero.g; hb.visible=false; const d=.75+this.objs.length*.05; this.tw(.01,()=>{},{delay:d,done:()=>{hb.visible=true;}}); this.heroDrop=6; this.tw(.45,t=>this.heroDrop=6*(1-t),{delay:d,ease:ez.in,done:()=>{this.heroDrop=0;this.squash=.35;this.onSfx('land');this.puff(hb.position.x,hb.position.y,hb.position.z,6);}}); }

  /* ───────── 状态同步 ───────── */
  /* 门关着、里面却有东西：四面围上斜纹拦杆，一眼看出进不去 */
  bars(t){ const col=t===T.GATE_A?'#E0483A':'#2F74D0'; this.barMat??={}; const mt=this.barMat[t]??=(()=>{ const c=document.createElement('canvas');c.width=256;c.height=32;const x=c.getContext('2d');x.fillStyle='#FFF8E8';x.fillRect(0,0,256,32);x.fillStyle=col;for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*36,32);x.lineTo(i*36+18,32);x.lineTo(i*36+36,0);x.lineTo(i*36+18,0);x.fill();} const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tx,roughness:.5}); })();
    const g=new THREE.Group(), bg=this.barG??=new THREE.BoxGeometry(1.06,.13,.05), pg=this.barP??=new THREE.CylinderGeometry(.05,.05,.78,10), pm=this.barPM??=new THREE.MeshStandardMaterial({color:'#2B2D3A',roughness:.5});
    for(let i=0;i<4;i++){ const q=new THREE.Group(); q.rotation.y=i*Math.PI/2; for(const y of[.26,.56]){ const m=new THREE.Mesh(bg,mt);m.position.set(0,y,.505);m.castShadow=true;q.add(m);} const c=new THREE.Mesh(pg,pm);c.position.set(.5,.39,.5);c.castShadow=true;q.add(c);g.add(q); } g.visible=false; return g; }
  yOf(p,l,s){ return this.lv.cell[p]===T.WATER?(l===L.GHOST?.05:-.46):0; }
  heroY(s){ const p=s.hp; for(let i=0;i<this.lv.n;i++) if(s.op[i]===p){ return eff(s,s.ol[i])===L.FLOATS&&this.lv.cell[p]===T.WATER?.25:.0; } return this.lv.cell[p]===T.WATER?-.24:0; }
  /* 撤销、重来：丢掉没放完的动画，按规则状态重新摆好（开场升起的动画保留） */
  reset(s){ this.finish(); this.tweens=this.tweens.filter(t=>t.id==='intro'); for(const o of this.objs)o.lab=null; this.hero.lab=null; for(const p of this.parts)if(p.static)p.kill=true; this.hero.g.visible=true; this.heroDrop=0; this.sync(s,true); }
  sync(s,snap){ this.st=s;
    for(const o of this.objs){ const p=s.op[o.i]; if(p<0){ if(!o.gone||snap) o.g.visible=false; o.gone=true; continue; } o.gone=false; o.g.visible=true; o.body.visible=true; o.body.rotation.set(0,0,0); o.body.scale.setScalar(1); if(snap)o.body.position.y=0; o.g.position.set(this.px(p),this.yOf(p,eff(s,s.ol[o.i]),s),this.pz(p)); this.setLab(o,s.ol[o.i],eff(s,s.ol[o.i]),s); }
    for(const o of this.objs) if(o.door&&!o.gone){ o.yaw=this.doorYaw(o,s); if(snap)o.turn.rotation.y=o.yaw; }
    const h=this.hero; h.g.position.set(this.px(s.hp),this.heroY(s),this.pz(s.hp)); h.yaw=YAW[s.hd]; if(snap)h.b.parent.rotation.y=h.yaw; this.setHero(s.hl,heroEff(s));
    for(const g of this.gates){ g.bars.visible=!gateOpen(this.lv,s,g.t)&&s.op.includes(g.p)&&s.hp!==g.p; const op=gateOpen(this.lv,s,g.t)||s.hp===g.p||s.op.includes(g.p); if(op!==g.open||snap){ g.open=op; const y0=g.m.position.y,y1=op?-.80:0; g.m.userData.y=y1; if(snap)g.m.position.y=y1; else { this.onSfx('gate'); this.tw(.3,t=>g.m.position.y=lerp(y0,y1,t),{ease:ez.back}); } } }
    for(const q of this.plates){ const d=pressed(this.lv,s,q.p); q.m.position.y=d?-.055:0; q.m.userData.y=q.m.position.y; if(d&&!q.d&&!snap)this.onSfx('plate'); q.d=d; }
    for(const p in this.ice){ const melted=s.melt>>this.lv.iceIdx.get(+p)&1; this.ice[p].visible=!melted; if(!melted){this.ice[p].scale.setScalar(1);} }
    let k=0; const hs=[]; if(heroEff(s)===L.HOT)hs.push(h.g); for(const o of this.objs)if(!o.gone&&eff(s,s.ol[o.i])===L.HOT)hs.push(o.g); for(const l of this.hot){ const g=hs[k++]; l.userData.g=g; l.intensity=g?6:0; } }
  style(mt,e){ const u=mt.userData.u; u.mixv.value=0;u.gloss.value=0;u.glow.value.set('#000');u.ghost.value=0; const gh=e===L.GHOST; if(mt.transparent!==gh){ mt.transparent=gh; mt.needsUpdate=true; } 
    if(e===L.HEAVY){u.tint.value.set('#4A4F63');u.mixv.value=.82;} else if(e===L.GHOST){u.tint.value.set('#B9ADFF');u.mixv.value=.7;u.ghost.value=1;} else if(e===L.HOT){u.tint.value.set('#F0561E');u.mixv.value=.7;u.glow.value.set('#7A1E04');}
    else if(e===L.SLIPPERY){u.tint.value.set('#FFE25A');u.mixv.value=.45;u.gloss.value=1;} else if(e===L.STICKY){u.tint.value.set('#E8A23A');u.mixv.value=.4;u.gloss.value=.6;} }
  setLab(o,l,e,s){ const key=l+'|'+e; if(o.lab===key)return; o.lab=key; o.l=l; o.e=e; o.lbl.clear(); if(o.fx){o.body.remove(o.fx);} o.fx=new THREE.Group(); o.body.add(o.fx); this.style(o.mt,e); o.feet=null;
    if(l===L.DITTO){ const u=o.mt.userData.u; if(!e){u.tint.value.set('#5D86E8');u.mixv.value=.6;} }
    if(o.door){ if(l){ const a=this.sticker(l,.42); a.position.set(0,1.27,.13); o.lbl.add(a); } const on=e===L.EXIT; o.leaf.rotation.y=on?-2.15:0; o.mt.userData.u.glow.value.multiplyScalar(1); if(!on&&!l){} o.arrow=on; }
    else if(l){ const a=this.sticker(l,.66); a.rotation.x=-Math.PI/2; a.position.y=o.top+.012+(e===L.STICKY?.055:0); a.rotation.z=((o.i*37)%11-5)*.018; const b=this.sticker(l,.50); b.position.set(0,.36,o.hw+.012); b.rotation.z=((o.i*53)%9-4)*.02; o.lbl.add(a); if(e!==L.ALIVE)o.lbl.add(b); }
    const fx=(n,x,y,z,sc)=>{const m=this.mesh(n);m.position.set(x,y,z);m.scale.setScalar(sc);o.fx.add(m);return m;};
    if(e===L.FLOATS)fx('fx_ring',0,.30,0,1.0); if(e===L.STICKY&&!o.door)fx('fx_honey',0,0,0,1);
    if(e===L.ALIVE){ o.feet=[[-.24,.2],[.24,.2],[-.24,-.2],[.24,-.2]].map(([x,z])=>fx('fx_leg',x,.20,z,1)); o.eyes=[-1,1].map(q=>{const m=fx('fx_eye',q*.17,o.top-.20,o.hw+.0,1.15);return m;}); o.mesh.position.y=.18; o.lbl.position.y=.18; if(o.eyes)o.eyes.forEach(q=>q.position.y+=.18);} else {o.mesh.position.y=0;o.lbl.position.y=0;}
    if(e===L.EXIT&&!o.door){ o.mt.userData.u.glow.value.set('#0E5A30'); o.arrow=true; } else if(!o.door)o.arrow=false;
    if(e===L.SLIPPERY){ const d=new THREE.Mesh(this.discG||(this.discG=new THREE.CircleGeometry(.62,32)),new THREE.MeshStandardMaterial({color:'#FFE98A',roughness:.05,transparent:true,opacity:.55})); d.rotation.x=-Math.PI/2;d.position.y=.012;o.fx.add(d); } }
  setHero(l,e){ const h=this.hero, key=l+'|'+e; if(h.lab===key)return; h.lab=key;h.l=l;h.e=e; h.lbl.clear(); if(h.fx)h.b.remove(h.fx); h.fx=new THREE.Group(); h.b.add(h.fx); this.style(h.mt,e); if(l===L.DITTO){h.mt.userData.u.tint.value.set('#7FA0F0');h.mt.userData.u.mixv.value=.5;} if(l===L.EXIT){h.mt.userData.u.tint.value.set('#9BE8B4');h.mt.userData.u.mixv.value=.45;h.mt.userData.u.glow.value.set('#0B3A20');} if(l===L.ALIVE){h.mt.userData.u.tint.value.set('#FFC2CF');h.mt.userData.u.mixv.value=.45;}
    if(l){ const a=this.sticker(l,.37); a.position.set(0,.29,.152); const b=this.sticker(l,.42); b.position.set(0,.36,-.152); b.rotation.y=Math.PI; h.lbl.add(a,b); }
    if(!l&&this.myLabel){ if(this.myTx!==this.myLabel){ this.myTx=this.myLabel; const t=new THREE.CanvasTexture(drawCustom(this.myLabel)); t.colorSpace=THREE.SRGBColorSpace; this.tex.my=t; } const a=this.sticker('my',.40); a.position.set(0,.27,.152); h.lbl.add(a); }
    const fx=(n,x,y,z,s)=>{const m=this.mesh(n);m.position.set(x,y,z);m.scale.setScalar(s);h.fx.add(m);return m;};
    if(e===L.FLOATS)fx('fx_ring',0,.20,0,.80); if(e===L.CHARGE){ const m=fx('fx_cap',0,.72,0,.72); m.rotation.x=.0; h.ring.visible=true; } if(e===L.STICKY)fx('fx_honey',0,.36,0,.52); }

  /* ───────── 播放一步 ───────── */
  play(s0,r,a){ this.finish(); const s=r.s, D=.135, lv=this.lv, by=new Map(); let extra=0; const h=this.hero;
    for(const e of r.ev) if(e.k==='move'){ if(!by.has(e.i))by.set(e.i,[]); by.get(e.i).push(e); }
    let long=0; const late=r.ev.filter(e=>!['move','swap','turn','bump'].includes(e.k)); const sw=r.ev.find(e=>e.k==='swap');
    for(const [i,mv] of by){ const from=mv[0].from,to=mv[mv.length-1].to,n=mv.length,dur=D*(n>1?.42*n+.6:1); long=Math.max(long,dur); const g=i<0?h.g:this.objs[i].g;
      const y0=i<0?h.g.position.y:this.yOf(from,this.objs[i].e), hy=i<0?this.heroY(s):(lv.cell[to]===T.WATER?-.46:0), x0=this.px(from),z0=this.pz(from),x1=this.px(to),z1=this.pz(to); if(i<0){h.moving=dur;h.yaw=YAW[a];}
      const ob=i>=0&&this.objs[i], hop=ob&&ob.e===L.ALIVE;
      this.tw(dur,t=>{ g.position.x=lerp(x0,x1,t);g.position.z=lerp(z0,z1,t);g.position.y=lerp(y0,hy,i<0?t:clamp((t-.55)/.45,0,1))+(hop?Math.sin(t*Math.PI)*.16:0); },{id:'act',ease:n>1?ez.lin:ez.io}); }
    if(by.has(-1)) this.onSfx('step',this.st.hl); if([...by.keys()].some(i=>i>=0&&this.objs[i].e!==L.ALIVE)) this.onSfx(by.size>1||true?'push':'' ,this.objs[[...by.keys()].find(i=>i>=0)].e); if([...by.keys()].some(i=>i>=0&&this.objs[i].e===L.ALIVE)) this.onSfx('hop');
    if([...by].some(([,m])=>m.length>1)) this.onSfx('slide');
    if(r.ev.some(e=>e.k==='turn')) h.yaw=YAW[s.hd]; const b=r.ev.find(e=>e.k==='bump'); if(b&&!by.has(-1)) this.bump(s.hd,b.why);
    if(sw){ this.swapFx(s0,s,sw); long=.2; }
    const last=()=>{ for(const e of late) this.lateFx(e,s0,s); if(e_win) return; this.sync(s); };
    const e_win=r.ev.some(e=>e.k==='win'); this.tw(long+.001,()=>{},{id:'act',done:last}); return long; }
  swapFx(s0,s,e){ const o=this.objs[e.i],h=this.hero, HP=h.g.position,OP=o.g.position; this.onSfx(e.got?'peel':'slap',e.got||e.gave);
    const fly=(l,a,b,del)=>{ const m=this.sticker(l,.6); m.material.depthTest=true; this.scene.add(m); m.visible=false; const y0=a.y+(a===OP?o.top:.45),y1=b.y+(b===OP?o.top:.45); this.parts.push({m,life:9,static:true,kill:false}); const pr=this.parts[this.parts.length-1];
      this.tw(.2,t=>{ m.visible=t>0; m.position.set(lerp(a.x,b.x,t),lerp(y0,y1,t)+Math.sin(t*Math.PI)*.75,lerp(a.z,b.z,t)+.25); m.rotation.set(-1.0+t*.5,Math.sin(t*3.1)*.9,(l%2?1:-1)*t*6.28); m.scale.setScalar(lerp(.6,.5,t)+Math.sin(t*3.1)*.22); },{delay:del,ease:ez.io,id:'act',done:()=>{pr.kill=true; this.burst(b.x,y1+.1,b.z,l); this.onSfx('slap',l);} }); };
    o.lbl.clear(); h.lbl.clear(); o.lab=h.lab=null; if(e.got)fly(e.got,OP,HP,0); if(e.gave)fly(e.gave,HP,OP,0);
    this.tw(.32,t=>{const q=Math.sin(t*Math.PI*2.2)*(1-t)*.14; o.body.scale.set(1+q,1-q,1+q);},{delay:.2,ease:ez.lin}); this.squash=.22; h.reach=.25; }
  lateFx(e,s0,s){ if(e.k==='win'){ return; } const o=e.i>=0?this.objs[e.i]:null, X=this.px(e.at??e.to),Z=this.pz(e.at??e.to); const vanish=(fn,d,ease)=>{ o.gone=true; this.tw(d,fn,{ease:ease||ez.in,done:()=>{o.g.visible=false;}}); };
    if(e.k==='sink'){ this.onSfx('splash'); this.splash(X,Z); o.g.position.set(X,-.46,Z); vanish(t=>{o.g.position.y=-.46-t*1.1;o.body.rotation.z=t*.5;o.body.scale.setScalar(1-t*.3);},.6); }
    if(e.k==='fall'){ this.onSfx('fall'); vanish(t=>{o.g.position.y=-t*2.2;o.body.scale.setScalar(1-t*.6);o.body.rotation.x=t*1.2;},.4); this.puff(X,0,Z,8); }
    if(e.k==='burn'){ this.onSfx('burn'); this.embers(X,Z,26); o.mt.userData.u.tint.value.set('#1C1210');o.mt.userData.u.mixv.value=.95;o.mt.userData.u.glow.value.set('#B43A08'); vanish(t=>{o.body.scale.set(1-t*.6,1-t,1-t*.6);},.5,ez.io); }
    if(e.k==='melt'){ this.onSfx('melt'); const m=this.ice[e.at]; this.splash(X,Z,.05); this.tw(.35,t=>{m.scale.set(1+t*.1,Math.max(.01,1-t),1+t*.1);},{ease:ez.io}); setTimeout(()=>{},0); m.userData.melting=1; }
    if(e.k==='left'){ this.onSfx('leave'); o.gone=true; const x0=o.g.position.x,z0=o.g.position.z; this.confetti(X,.8,Z,16); this.tw(.35,t=>{o.g.position.x=lerp(x0,X,t);o.g.position.z=lerp(z0,Z,t);o.body.scale.setScalar(Math.max(.01,1-t));o.body.position.y=Math.sin(t*3.1)*.5;},{ease:ez.io,done:()=>{o.g.visible=false;}}); } }
  bump(d,why){ const h=this.hero.g,x=h.position.x,z=h.position.z; this.onSfx('bump',why); this.tw(.16,t=>{const q=Math.sin(t*Math.PI)*.13;h.position.x=x+DX[d]*q;h.position.z=z+DY[d]*q;},{id:'act',ease:ez.lin}); }
  refuse(why){ this.finish(); this.shakeNo=.35; this.onSfx('no',why); }
  win(s0,ev,cb){ const h=this.hero, e=ev.find(q=>q.k==='win'), X=this.px(e.to),Z=this.pz(e.to), x0=h.g.position.x,z0=h.g.position.z,o=this.objs[e.i]; h.moving=.5; this.onSfx('win'); this.confetti(X,1,Z,46); h.l0=1;
    this.tw(.42,t=>{ h.g.position.x=lerp(x0,X,t);h.g.position.z=lerp(z0,Z,t); h.g.position.y=o.door?0:Math.sin(t*Math.PI)*.9+t*.5; h.g.scale.setScalar(1.2*(1-Math.max(0,t-.55)*2.2)); },{ease:ez.io,done:()=>{h.g.visible=false;this.onSfx('stamp');cb&&cb();}}); }
  screen(x,y,z){ const v=new THREE.Vector3(x,y,z).project(this.cam); return [(v.x+1)/2*this.cv.clientWidth,(1-v.y)/2*this.cv.clientHeight]; }
  heroScreen(){ const p=this.hero.g.position; return this.screen(p.x,p.y+.5,p.z); }

  /* ───────── 粒子 ───────── */
  part(x,y,z,o){ if(this.parts.length>260)return; const m=new THREE.Mesh(this.partG,new THREE.MeshBasicMaterial({color:o.c,map:o.sq?null:this.puffTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})); m.position.set(x,y,z); m.scale.setScalar(o.s); if(!o.sq)m.quaternion.copy(this.cam.quaternion); else m.rotation.set(Math.random()*6,Math.random()*6,0); this.scene.add(m); this.parts.push({m,life:o.life,max:o.life,v:o.v,g:o.g||0,s:o.s,gr:o.gr||0,sq:o.sq,drag:o.drag??2,rv:(Math.random()-.5)*14}); }
  puff(x,y,z,n){ for(let i=0;i<n;i++){const a=i/n*6.28+Math.random();this.part(x+Math.cos(a)*.35,y+.05,z+Math.sin(a)*.35,{c:'#FFFBEF',s:.16+Math.random()*.1,life:.45,v:[Math.cos(a)*1.4,.6,Math.sin(a)*1.4],gr:.25,drag:4});} }
  burst(x,y,z,l){ const c=[,'#2B2D3A','#1E88A8','#8B7BE5','#E5527A','#E8502A','#F2C230','#D98A12','#1F9D61','#2F5FD0','#B3282D'][l]; for(let i=0;i<9;i++){const a=i/9*6.28;this.part(x,y,z,{c:i%2?c:'#FFFDF2',s:.09,life:.4,v:[Math.cos(a)*2.4,1.6+Math.random(),Math.sin(a)*2.4],g:-7,sq:1});} }
  splash(X,Z,y=-.15){ for(let i=0;i<14;i++){const a=Math.random()*6.28,q=Math.random()*1.5;this.part(X,y,Z,{c:i%3?'#FFFFFF':'#BDEBF2',s:.1+Math.random()*.1,life:.6,v:[Math.cos(a)*q,2.6+Math.random()*1.4,Math.sin(a)*q],g:-9,drag:.5});} }
  embers(X,Z,n){ for(let i=0;i<n;i++)this.part(X+(Math.random()-.5)*.7,.2+Math.random()*.5,Z+(Math.random()-.5)*.7,{c:['#FFD24A','#FF7A28','#3A2420'][i%3],s:.08+Math.random()*.1,life:.7+Math.random()*.4,v:[(Math.random()-.5),1.6+Math.random()*1.4,(Math.random()-.5)],sq:i%3===2}); }
  confetti(x,y,z,n){ const cs=['#D43B2E','#F2C230','#1E88A8','#1F9D61','#FFFDF2','#E5527A']; for(let i=0;i<n;i++){const a=Math.random()*6.28,q=1+Math.random()*2.2;this.part(x,y,z,{c:cs[i%6],s:.10+Math.random()*.07,life:1.2+Math.random()*.5,v:[Math.cos(a)*q,3+Math.random()*2.6,Math.sin(a)*q],g:-6.5,sq:1,drag:1.2});} }

  /* ───────── 相机与后期 ───────── */
  fit(){ const W=this.cv.clientWidth||innerWidth,H=this.cv.clientHeight||innerHeight; if(!this.lv)return; const {w,h}=this.lv, asp=W/H; this.cam.aspect=asp; const pit=this.pit??.98, tan=Math.tan(this.cam.fov*Math.PI/360); const small=W<700; const mw=small?.7:2.8, top=small?1.9:1.3, bot=small?2.7:1.5;
    const need=Math.max((w+mw)/2/(tan*asp),((h)*Math.sin(pit)+top+bot)/2/tan); this.dist=clamp(need*(this.zoom||1),14,70); this.tgt=new THREE.Vector3(this.offX||0,0,(bot-top)*.32); this.cam.far=this.dist+60; this.cam.updateProjectionMatrix();
    const pr=Math.min(devicePixelRatio||1,this.quality==='high'?2:1.25); this.r.setPixelRatio(pr); this.r.setSize(W,H,false); this.comp?.setPixelRatio(pr); this.comp?.setSize(W,H); this.gtao?.setSize(W*pr*.5|0,H*pr*.5|0); }
  buildPost(){ const c=this.comp=new EffectComposer(this.r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4})); c.addPass(new RenderPass(this.scene,this.cam));
    this.gtao=new GTAOPass(this.scene,this.cam,4,4); this.gtao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:12,distanceFallOff:1,screenSpaceRadius:false}); this.gtao.blendIntensity=.85; c.addPass(this.gtao);
    this.bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.22,.5,.92); c.addPass(this.bloom); c.addPass(new OutputPass());
    this.fin=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},r:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform sampler2D tDiffuse;uniform float t,r;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){float b=smoothstep(.26,.62,abs(u.y-.5))*.0045;vec3 c=vec3(0);float w=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,q=sqrt(float(i)/12.);vec2 o=vec2(cos(a),sin(a)*r)*q*b;c+=texture2D(tDiffuse,u+o).rgb;w+=1.;}c/=w;
      float v=smoothstep(1.05,.35,length((u-.5)*vec2(1.,.92)));c*=mix(.80,1.,v);c+=(h(u*900.+t)-.5)*.022;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);gl_FragColor=vec4(c,1.);}`}); c.addPass(this.fin); }
  setQuality(q){ this.quality=q; this.sun.shadow.mapSize.setScalar(q==='high'?2048:1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map=null; this.fit(); }

  /* ───────── 每帧 ───────── */
  frame(dt){ dt=Math.min(dt,.05); this.time+=dt; const T0=this.time; if(this.tu)this.tu.value=T0; if(!this.lv)return;
    for(const t of [...this.tweens]){ if(t.dead)continue; t.t+=dt; if(t.t<0)continue; const k=Math.min(1,t.t/t.dur); t.fn(t.e(k)); if(k>=1){ t.dead=true; const i=this.tweens.indexOf(t); if(i>=0)this.tweens.splice(i,1); t.done&&t.done(); } }
    const h=this.hero; if(h){ if(h.moving>0){h.moving-=dt;h.walk+=dt*24;} const mv=h.moving>0?1:0; h.amp=lerp(h.amp||0,mv,1-Math.exp(-dt*18)); this.squash=(this.squash||0)*Math.exp(-dt*9); const hv=h.e===L.HEAVY, gh=h.e===L.GHOST, fl=h.e===L.FLOATS;
      let dy=h.yaw-h.g.rotation.y; dy=((dy+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; h.g.rotation.y+=dy*(1-Math.exp(-dt*20));
      const br=Math.sin(T0*2.6)*.012, bob=gh?.10+Math.sin(T0*2.4)*.04:0; h.b.position.y=Math.abs(Math.sin(h.walk))*.06*h.amp+bob+(this.heroDrop||0); if(this.heroDrop)h.legs.forEach(l=>l.position.y=.155+this.heroDrop); else h.legs.forEach(l=>l.position.y=.155+(gh?bob:0));
      const sq=this.squash*Math.cos(this.squash*30); h.b.scale.set(1+sq*.5-br,1-sq*.7+br,1+sq*.5-br); h.b.rotation.z=Math.sin(h.walk)*.07*h.amp+(this.shakeNo>0?Math.sin(this.shakeNo*50)*.10:0); h.b.rotation.x=.10*h.amp; if(this.shakeNo>0)this.shakeNo-=dt;
      h.legs.forEach((l,i)=>{l.rotation.x=Math.sin(h.walk+i*Math.PI)*.75*h.amp;l.visible=!gh;}); h.reach=Math.max(0,(h.reach||0)-dt); h.arms.forEach((l,i)=>{const s=i?1:-1; l.rotation.z=s*(.05+Math.sin(T0*2.6)*.05)+(h.reach>0?s*1.6:0); l.rotation.x=Math.sin(h.walk+(1-i)*Math.PI)*.8*h.amp;});
      h.twine.rotation.z=Math.sin(T0*1.9)*.07-dy*.35+Math.sin(h.walk*.5)*.1*h.amp; h.twine.rotation.x=-.18*h.amp+Math.sin(T0*2.3)*.04; h.blink-=dt; if(h.blink<0)h.blink=2+Math.random()*3; const bl=h.blink<.12?.12:1; h.eyes.forEach(e=>e.scale.y=lerp(e.scale.y,bl,.6)); 
      if(this.lv.cell[this.st.hp]===3&&fl&&!this.tweens.some(t=>t.id==='act')) h.g.position.y=this.heroY(this.st)+Math.sin(T0*2)*.03; }
    for(const o of this.objs){ if(o.gone||!o.g.visible)continue; const inW=this.st.op[o.i]>=0&&this.lv.cell[this.st.op[o.i]]===3; if(o.e===L.FLOATS&&inW){o.body.rotation.z=Math.sin(T0*1.7+o.ph)*.035;o.body.rotation.x=Math.cos(T0*1.4+o.ph)*.03;} if(o.e===L.GHOST){o.body.position.y=.12+Math.sin(T0*2+o.ph)*.05;} else if(!this.introT&&o.body.position.y&&!this.tweens.length)o.body.position.y=0;
      if(o.feet){ const m=this.hero.amp; o.feet.forEach((f,i)=>f.rotation.x=Math.sin(T0*22+i*1.7)*.6*m); o.mesh.position.y=.18+Math.sin(T0*4+o.ph)*.015; if((T0+o.ph)%3.4<.12)o.eyes.forEach(e=>e.scale.y=.15);else o.eyes.forEach(e=>e.scale.y=1.15); const hp=this.hero.g.position; o.eyes.forEach(e=>e.rotation.y=clamp((hp.x-o.g.position.x)*.25,-.7,.7)); }
      if(o.e===L.HOT&&Math.random()<dt*14)this.part(o.g.position.x+(Math.random()-.5)*.6,.72,o.g.position.z+(Math.random()-.5)*.6,{c:Math.random()<.5?'#FFC23A':'#FF6A20',s:.14+Math.random()*.12,life:.55,v:[0,1.5,0],gr:-.18});
      if(o.door){ let q=o.yaw-o.turn.rotation.y; q=((q+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; o.turn.rotation.y+=q*(1-Math.exp(-dt*14)); o.lbl.position.z=Math.abs(Math.sin(o.turn.rotation.y))*.36; }
      if(o.arrow){ o.ar||(o.ar=this.arrow()); o.g.add(o.ar); o.ar.visible=true; o.ar.position.y=(o.door?1.75:1.25)+Math.sin(T0*3.2)*.09; o.ar.rotation.y=T0*1.6; } else if(o.ar)o.ar.visible=false; }
    if(h&&h.e===L.HOT&&Math.random()<dt*14)this.part(h.g.position.x+(Math.random()-.5)*.4,.85,h.g.position.z+(Math.random()-.5)*.3,{c:Math.random()<.5?'#FFC23A':'#FF6A20',s:.13+Math.random()*.1,life:.5,v:[0,1.5,0],gr:-.18});
    for(const l of this.hot)if(l.userData.g){l.position.copy(l.userData.g.position);l.position.y+=1.1;l.intensity=6+Math.sin(T0*13)*1.2;}
    if(this.introT){this.introT-=dt/2;if(this.introT<=0)this.introT=0;}
    if(this.reg){ const k=this.talking?1:0; this.reg.rotation.z=Math.sin(T0*9)*.018*k; this.reg.scale.y=1.45*(1+Math.sin(T0*17)*.012*k); const hp=h.g.position; this.reg.rotation.y=lerp(this.reg.rotation.y,Math.atan2(hp.x-this.reg.position.x,hp.z-this.reg.position.z)*.55+.1,.04); const bl=(T0%4.3)<.13?.1:1; this.regEyes.forEach(e=>e.scale.y=bl); }
    for(const p of [...this.parts]){ if(p.static){ if(p.kill){this.scene.remove(p.m);p.m.material.dispose();this.parts.splice(this.parts.indexOf(p),1);} continue; } p.life-=dt; if(p.life<=0){this.scene.remove(p.m);p.m.material.dispose();this.parts.splice(this.parts.indexOf(p),1);continue;} const q=Math.exp(-p.drag*dt); p.v[0]*=q;p.v[2]*=q;p.v[1]=p.v[1]*q+p.g*dt; p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt; const k=p.life/p.max; p.m.material.opacity=Math.min(1,k*2.2); p.m.scale.setScalar(Math.max(.01,p.s+p.gr*(1-k))); if(p.sq){p.m.rotation.x+=p.rv*dt;p.m.rotation.y+=p.rv*dt*.7;} }
    this.cx=lerp(this.cx||0,this.mx,.05);this.cy=lerp(this.cy||0,this.my,.05); const pit=(this.pit??.98)+this.cy*.03,yaw=(this.yaw||0)+this.cx*.07; this.cam.position.set(this.tgt.x+Math.sin(yaw)*Math.cos(pit)*this.dist,this.tgt.y+Math.sin(pit)*this.dist,this.tgt.z+Math.cos(yaw)*Math.cos(pit)*this.dist); this.cam.lookAt(this.tgt); }
  arrow(){ const g=new THREE.Group(), m=new THREE.Mesh(this.arG||(this.arG=(()=>{const s=new THREE.Shape();s.moveTo(-.07,.2);s.lineTo(.07,.2);s.lineTo(.07,.02);s.lineTo(.17,.02);s.lineTo(0,-.17);s.lineTo(-.17,.02);s.lineTo(-.07,.02);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});e.translate(0,0,-.03);return e;})()),new THREE.MeshStandardMaterial({color:'#2FD07F',emissive:'#1FAF60',emissiveIntensity:.8,roughness:.4})); m.castShadow=true; g.add(m); return g; }
  render(){ if(!this.lv)return; if(this.quality==='high'){ this.fin.uniforms.t.value=this.time%7; this.fin.uniforms.r.value=this.cam.aspect; this.comp.render(); } else this.r.render(this.scene,this.cam); }
  pick(cx,cy){ const r=this.cv.getBoundingClientRect(),n=new THREE.Vector2((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2),rc=new THREE.Raycaster(); rc.setFromCamera(n,this.cam);
    const hit=rc.intersectObjects(this.objs.filter(o=>!o.gone).map(o=>o.mesh),false)[0]; if(hit){const o=this.objs.find(o=>o.mesh===hit.object);return {i:o.i,p:this.st.op[o.i]};}
    const hh=rc.intersectObject(this.hero.body,false)[0]; if(hh)return {hero:true,p:this.st.hp}; const v=new THREE.Vector3(); if(!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v))return null; const x=Math.round(v.x+(this.lv.w-1)/2),y=Math.round(v.z+(this.lv.h-1)/2); return x<0||y<0||x>=this.lv.w||y>=this.lv.h?null:{p:y*this.lv.w+x}; }
}
