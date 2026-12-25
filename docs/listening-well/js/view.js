import {bin} from './bin.js';
// 画面：剖面井、洞室、岩壁、天气、人物、镜头
import * as THREE from 'three';
import {GLTFLoader} from '../lib/loaders/GLTFLoader.js';import {MeshoptDecoder} from '../lib/libs/meshopt_decoder.module.js';
import {EffectComposer} from '../lib/postprocessing/EffectComposer.js';import {RenderPass} from '../lib/postprocessing/RenderPass.js';import {UnrealBloomPass} from '../lib/postprocessing/UnrealBloomPass.js';import {ShaderPass} from '../lib/postprocessing/ShaderPass.js';
import * as G from './sim.js';import {ROOMS,ROWS,COLS,SH} from './data.js';import {META} from './meta.js';import {Actors} from './actors.js';
export const CW=4,RH=3.6,FL=.34;export const wx=x=>(x-6.5)*CW,wy=r=>-(r+1)*RH;
const V=THREE.Vector3,C=THREE.Color;const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const LOW={q:1};
let ren,scene,cam,comp,bloom,fin,W=1,H=1;export const view={x:0,y:-7,d:34,tx:0,ty:-7,td:34,shake:0,ov:null,mode:null,hover:null,sel:0,time:0};
const T={},GEO={},TEX={};const draco=new GLTFLoader();draco.setMeshoptDecoder(MeshoptDecoder);
const tl=new THREE.TextureLoader();
const tex=(u,srgb=1,rep=1)=>new Promise(r=>tl.load(u,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=8;r(t)},undefined,()=>r(new THREE.Texture())));
async function roomAsset(n){if(GEO[n])return GEO[n];return GEO[n]=(async()=>{const[g,t]=await Promise.all([bin(`a/r/${n}.json`).then(b=>draco.parseAsync(b,'')),tex(`a/r/${n}.webp`,1,0)]);t.flipY=false;t.needsUpdate=true;const L=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){L.push({g:o.geometry,m:o.matrixWorld.clone()})}});return{L,t}})()}
// ---------- 着色 ----------
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const QV=`#include <common>\n`;
function roomMat(t){return new THREE.ShaderMaterial({uniforms:{map:{value:t},lit:{value:1},cold:{value:0},sel:{value:0},ov:{value:new THREE.Vector4(0,0,0,0)},fire:{value:0},day:{value:0},dcol:{value:new C(1,1,1)}},side:THREE.DoubleSide,
 vertexShader:`varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D map;uniform float lit,cold,sel,fire,day;uniform vec4 ov;uniform vec3 dcol;varying vec2 vU;varying vec3 vP;
 void main(){vec3 c=texture2D(map,vU).rgb;float l=dot(c,vec3(.3,.59,.11));if(day>.5){c*=dcol;}else{vec3 dk=vec3(.10,.15,.25)*l*.55;vec3 cc=pow(c,vec3(1.16,1.2,1.27))*1.95;c=mix(dk,cc*mix(1.,lit,.35),clamp(lit,0.,1.));c+=c*vec3(1.,.45,.15)*fire;
 c=mix(c,vec3(l)*vec3(.72,.9,1.18),cold*.42);}c=mix(c,(l*1.6+.03)*ov.rgb,ov.a);c+=sel*vec3(.05,.045,.03)+c*sel*.18;gl_FragColor=vec4(c,1.);}`})}
const cliffU={d:{value:null},n:{value:null},cells:{value:null},kinds:{value:null},t:{value:0},grid:{value:0},hov:{value:new THREE.Vector4(-9,-9,0,0)},hcol:{value:new C(1,.8,.4)},sky:{value:new C(1,1,1)},dep:{value:3}};
const cliffMat=new THREE.ShaderMaterial({uniforms:cliffU,side:THREE.DoubleSide,vertexShader:`attribute float lip;varying vec3 vP,vN;varying float vL;void main(){vL=lip;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform sampler2D d,n,cells,kinds;uniform float t,grid,dep;uniform vec4 hov;uniform vec3 hcol,sky;varying vec3 vP,vN;varying float vL;${NOISE}
void main(){vec2 u=vP.xy*vec2(.085,.085);vec3 a=texture2D(d,u).rgb;vec3 b=texture2D(d,u*3.3+.37).rgb;vec3 c=a*(.55+b*1.5);
 float y=-vP.y;float w=fbm(vec2(vP.x*.06,y*.11));float st=y+w*5.;
 c=mix(vec3(dot(c,vec3(.45,.45,.1))),c,.24);vec3 k=mix(vec3(1.42,1.10,.72),vec3(1.24,.93,.61),smoothstep(2.,9.,st));k=mix(k,vec3(.98,.80,.66),smoothstep(12.,19.,st));k=mix(k,vec3(.55,.76,.80),smoothstep(22.,33.,st));
 float band=smoothstep(.45,.5,fract(st*.42+w*.5))*smoothstep(.62,.55,fract(st*.42+w*.5));k*=1.-band*.22;k*=.9+.25*vn(vec2(vP.x*.35,st*2.6));
 float bz=st*.30+vn(vec2(vP.x*.05,st*.2))*1.6;float ba=fbm(vec2(bz*1.7,vP.x*.015));float b1=smoothstep(.40,.56,ba),b2=smoothstep(.60,.70,ba);vec3 kb=mix(vec3(1.34,1.06,.68),vec3(1.17,.74,.47),b1);kb=mix(kb,vec3(.62,.55,.58),b2);k*=mix(vec3(1.),kb,smoothstep(34.,20.,y)*.85);c=pow(c,vec3(1.18))*1.35;
 c*=k;vec3 nm=texture2D(n,u).xyz*2.-1.;vec3 n2=texture2D(n,u*3.3+.37).xyz*2.-1.;nm.xy+=n2.xy*.7;nm=normalize(nm);
 vec2 cell=vec2(vP.x/4.+6.5,y/3.6);vec2 cu=cell/vec2(13.,10.);
 float inb=step(0.,cu.x)*step(cu.x,1.)*step(0.,cu.y)*step(cu.y,1.);
 // 从洞口溢出来的灯光
 vec4 s=vec4(0.);float ws=0.;vec2 g=vec2(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 q=(floor(cell)+vec2(float(i),float(j))+.5);vec4 z=texture2D(cells,q/vec2(13.,10.));vec2 dd=(cell-q)*vec2(4.,3.6);float o=step(0.,q.x)*step(q.x,13.)*step(0.,q.y)*step(q.y,10.);float f=z.r*o*exp(-dot(dd,dd)*.16);s.r+=f;g-=dd*f*.3;}
 vec3 L=normalize(vec3(-.45,.8,.75));float di=max(dot(nm,L),0.);float surf=smoothstep(9.,-1.,y);
 float gl=clamp(dot(nm.xy,normalize(g+1e-4))*.6+.55,0.,1.4);
 vec3 lightc=vec3(.15,.155,.20)*(.35+di*1.3)+sky*surf*di*.42+vec3(1.,.66,.36)*s.r*gl*1.05;
 lightc*=mix(1.,.55,smoothstep(dep*3.6,dep*3.6+8.,y));
 if(vL>.5){float ao=clamp((-vP.z+.02)*0.+.5,0.,1.);lightc=vec3(1.,.70,.42)*s.r*(.35+.65*max(dot(normalize(vN),normalize(vec3(-.2,.5,.5))),0.))*.8+vec3(.05,.055,.075);}
 c*=lightc*1.75;
 if(inb>.5){vec2 f=fract(cell);vec4 z=texture2D(cells,(floor(cell)+.5)/vec2(13.,10.));float kd=floor(texture2D(kinds,(floor(cell)+.5)/vec2(13.,10.)).r*8.+.5);
  if(kd>.5){vec2 p=(f-.5)*vec2(4.,3.6);vec2 cs=floor(cell)*7.3;float ed=smoothstep(2.0,1.1,length(p*vec2(1.,1.12))+vn(vP.xy*1.7)*.5-.2);float wv=vn(vec2(vP.x*.9,3.)+cs)*1.1-.55;
   float seam=1.-smoothstep(.10,.62,abs(abs(p.y+wv)-.42*step(kd,2.5))+ (vn(vP.xy*4.2+cs)-.5)*.75);float gr=vn(vP.xy*11.+cs),fg=vn(vP.xy*27.);
   if(kd<1.5){float m=seam*ed;float fc=vn(floor(vP.xy*7.+vn(vP.xy*5.)*2.)+cs);vec3 co=c*vec3(.10,.10,.115)*(.5+fc)+vec3(.30,.29,.30)*pow(max(dot(nm,normalize(vec3(-.2+fc*.5,.6,.75))),0.),7.)*smoothstep(.55,.8,fc)*(.12+s.r*.8);c=mix(c,co,smoothstep(.25,.5,m));}
   else if(kd<2.5){float m=seam*ed*smoothstep(.38,.60,gr+.12);vec3 co=mix(vec3(.30,.10,.035),vec3(.78,.36,.12),fg)*(lightc*1.9+.05)+vec3(.9,.6,.3)*pow(fg,9.)*.8;c=mix(c,co*.62,smoothstep(.16,.5,m)*.8);}
   else if(kd<3.5){float drip=smoothstep(.45,.85,vn(vec2(vP.x*2.6+vn(vP.xy*1.6)*1.4+cs.x,vP.y*.7))+.16*gr)*ed;c=mix(c,c*vec3(.28,.46,.52),drip*.9);float gl2=pow(vn(vec2(vP.x*9.,vP.y*3.+t*.9)),7.);c+=vec3(.25,.85,.9)*gl2*drip*.55;c+=vec3(.03,.14,.16)*ed*(.6+.2*sin(t*1.3));}
   else if(kd<4.5){float st2=smoothstep(.5,.85,vn(vec2(vP.x*3.2+vn(vP.xy*1.3)*1.3+cs.x,vP.y*.6+t*.25))+gr*.12)*ed;c=mix(c,vec3(.62,.44,.25)*(lightc*1.5+.03),st2*.75);}
   else if(kd<5.5){vec2 bk=vec2(p.x*1.5+.5*mod(floor(p.y*2.6),2.),p.y*2.6);vec2 bf=fract(bk);float mo=step(.08,bf.x)*step(.12,bf.y)*step(.35,h21(floor(bk)+cs));c=mix(c,c*(.55+mo*.75),ed*.85);}
   else if(kd<6.5){float a1=atan(p.y,p.x);float rr=length(p);float sc=smoothstep(.10,.03,abs(fract(rr*3.2+a1*.16+gr*.1)-.5))*ed;c*=1.-sc*.75;}
   else{vec3 gc=kd<7.5?vec3(1.,.82,.45):vec3(.68,.48,1.);vec2 gp=floor(vP.xy*5.);float sp=h21(gp+cs);vec2 gq=fract(vP.xy*5.)-.5;c+=gc*step(.90,sp)*smoothstep(.22,.0,length(gq))*ed*(.45+.55*sin(t*2.+sp*80.))*.9;}}
  if(grid>0.){vec2 e=min(f,1.-f)*vec2(4.,3.6);float ln=smoothstep(.05,.02,min(e.x,e.y));c+=vec3(.55,.42,.25)*ln*.13*grid*step(z.a,.5);}
  if(z.g>.4){vec2 p=(f-.5)*vec2(4.,3.6);float r=vn(vP.xy*9.)*.09;float x1=abs(p.x-p.y)/1.414+r,x2=abs(p.x+p.y)/1.414+r;float bx=max(abs(p.x),abs(p.y));float m=max(smoothstep(.13,.07,x1),smoothstep(.13,.07,x2))*step(bx,.75);c=mix(c,vec3(.86,.23,.12)*(.55+.12*sin(t*3.)),m*.9*(.6+.4*vn(vP.xy*22.)));}
  if(z.b>.01){vec2 p=(f-.5)*vec2(4.,3.6);float r=length(p*vec2(.8,1.))+vn(vP.xy*2.4)*.7-.35;float o=z.b*2.1;c*=1.-.86*smoothstep(o,o-.35,r);c+=vec3(.3,.2,.1)*smoothstep(.12,.0,abs(r-o))*.35;}
  vec2 hc=floor(cell);if(hc.y==hov.y&&hc.x>=hov.x&&hc.x<hov.x+hov.z){vec2 e;e.x=min(cell.x-hov.x,hov.x+hov.z-cell.x)*4.;e.y=min(f.y,1.-f.y)*3.6;float ed=min(e.x,e.y);c+=hcol*(.05+.55*smoothstep(.12,.04,ed));}}
 gl_FragColor=vec4(c,1.);}`});
const TOD={v:0};
const skyU={t:{value:0},sun:{value:0},storm:{value:0},day:{value:1},asp:{value:1}};
const skyMat=new THREE.ShaderMaterial({uniforms:skyU,depthWrite:false,side:THREE.DoubleSide,vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float t,sun,storm,day;varying vec3 vP;${NOISE}
void main(){vec2 p=vP.xy;float h=clamp(p.y/70.,0.,1.);float nt=1.-smoothstep(-.12,.22,sun);float dk=smoothstep(.45,.0,abs(sun-.06));
 vec3 top=mix(vec3(.10,.27,.50),vec3(.012,.020,.055),nt),bot=mix(vec3(.80,.68,.48),vec3(.045,.06,.115),nt);bot=mix(bot,vec3(.95,.42,.16),dk*.75);top=mix(top,vec3(.22,.16,.30),dk*.4);
 vec3 c=mix(bot,top,pow(h,.62));
 float cl=fbm(vec2(p.x*.018+t*.012,p.y*.06));c=mix(c,mix(vec3(1.,.86,.66),vec3(.08,.09,.14),nt)*mix(1.,.8,dk),smoothstep(.5,.78,cl)*.55*(1.-storm));
 vec2 g=floor(p*2.2);float s=h21(g);float tw=.6+.4*sin(t*2.+s*60.);vec2 sp=fract(p*2.2)-.5;c+=vec3(.9,.95,1.)*step(.986,s)*smoothstep(.16,.0,length(sp))*nt*tw*smoothstep(4.,18.,p.y)*(1.-storm);
 float a=(day-6.)/12.*3.14159;vec2 sc=vec2(-cos(a)*62.,sin(a)*34.+3.);float sd=length(p-sc);c+=vec3(1.,.78,.45)*(smoothstep(3.6,3.,sd)*1.6+exp(-sd*.07)*.42)*(1.-nt)*(1.-storm);
 float b=(mod(day+12.,24.)-6.)/12.*3.14159;vec2 mc=vec2(-cos(b)*52.,sin(b)*30.+6.);float md=length(p-mc);c+=vec3(.75,.85,1.)*(smoothstep(2.3,2.05,md)*.9+exp(-md*.12)*.12)*nt*(1.-storm);
 if(storm>.001){float f=fbm(vec2(p.x*.045-t*.9,p.y*.07+t*.12)+fbm(p*.05-t*.3)*1.4);vec3 sc2=mix(vec3(.34,.17,.07),vec3(.045,.026,.022),smoothstep(.25,.75,f+h*.2));sc2*=mix(1.15,.5,nt);sc2+=vec3(.9,.7,.45)*step(.9965,vn(vec2(floor(t*7.),3.)))*.4*smoothstep(.55,.8,f);float edge=smoothstep(0.,1.,storm*1.6-.6+(f-.5)*.6);c=mix(c,sc2,clamp(max(edge,smoothstep(.0,.5,storm)*.45),0.,1.));}
 gl_FragColor=vec4(c,1.);}`});
const duneU={d:{value:null},n:{value:null},t:{value:0},sky:{value:new C()},sunv:{value:new V(0,1,0)},storm:{value:0},fog:{value:new C()}};
const duneMat=new THREE.ShaderMaterial({uniforms:duneU,vertexShader:`varying vec3 vP,vN;void main(){vN=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D d,n;uniform float t,storm;uniform vec3 sky,sunv,fog;varying vec3 vP,vN;${NOISE}
void main(){vec3 c=texture2D(d,vP.xz*.16).rgb*mix(.8,1.25,vn(vP.xz*.07));vec3 nm=normalize(vN+ (texture2D(n,vP.xz*.16).xzy*2.-1.)*vec3(.8,0.,.8));float l=max(dot(nm,normalize(sunv)),0.);c*=vec3(1.25,.98,.70);c*=sky*(.42+l*1.05);float s=smoothstep(.55,.75,vn(vec2(vP.x*.25-t*3.,vP.z*2.)));c+=vec3(.5,.36,.2)*s*(.03+storm*.3)*sky;c=mix(c,fog,clamp((-vP.z-6.)/170.+storm*.25*clamp(-vP.z/20.,0.,1.),0.,1.));gl_FragColor=vec4(c,1.);}`});
const sandU={d:{value:null}};
function sandMat(){return new THREE.ShaderMaterial({uniforms:{d:sandU.d,lit:{value:1},h:{value:0}},side:THREE.DoubleSide,vertexShader:`uniform float h;varying vec3 vP;varying float vH;varying vec3 vN;void main(){vec3 p=position;vH=p.y;p.y=p.y*h;vP=(modelMatrix*vec4(p,1.)).xyz;vN=normalize(vec3(normal.x*h,normal.y,normal.z*h));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,fragmentShader:`uniform sampler2D d;uniform float lit;varying vec3 vP,vN;varying float vH;void main(){vec3 c=texture2D(d,vP.xz*.35+vP.yy*.2).rgb;float l=.35+.75*max(dot(normalize(vN),normalize(vec3(.3,.8,.6))),0.);gl_FragColor=vec4(c*vec3(1.15,.82,.52)*l*mix(vec3(.10,.13,.20),vec3(.95,.85,.72),clamp(lit,0.,1.)),1.);}`})}
const waterU={t:{value:0}};
function riverMat(){return new THREE.ShaderMaterial({uniforms:{t:waterU.t,lit:{value:1},y0:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`uniform float t;varying vec3 vP,vN;varying float vY;void main(){vec3 p=position;vN=normal;vY=uv.y;vec3 w=(modelMatrix*vec4(p,1.)).xyz;float k=abs(normal.y)>.5?1.:uv.y;w.y+=k*(sin(w.x*2.1+t*1.3)*.022+sin(w.x*4.7-t*1.9+w.z*2.)*.012);vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`uniform float t,lit;varying vec3 vP,vN;varying float vY;${NOISE}
void main(){vec3 c;float al;vec2 p=vec2(vP.x*1.1-t*.55,vP.z*3.2);if(abs(vN.y)>.5){float a=vn(p*1.6),b=vn(p*2.7+vec2(-t*.5,t*.25));float r=pow(1.-abs(a-b),12.);c=mix(vec3(.02,.17,.21),vec3(.06,.44,.47),a)+vec3(.45,1.,.92)*r*.75;al=.86;}else{float a=vn(vec2(vP.x*1.4-t*.5,vP.y*5.)),b=vn(vec2(vP.x*2.3-t*.8,vP.y*7.+t*.3));float r=pow(1.-abs(a-b),9.);c=mix(vec3(.01,.12,.17),vec3(.05,.42,.45),vY*vY)+vec3(.3,.9,.85)*r*.22*vY;c+=vec3(.6,1.,.95)*smoothstep(.9,.985,vY)*.8;al=mix(.86,.62,vY)+smoothstep(.9,.98,vY)*.3;}gl_FragColor=vec4(c*mix(.4,1.,lit),al);}`})}
function waterMat(col,glow=0){return new THREE.ShaderMaterial({uniforms:{t:waterU.t,col:{value:new C(col)},lit:{value:1},gl:{value:glow}},transparent:true,vertexShader:`varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,fragmentShader:`uniform float t,lit,gl;uniform vec3 col;varying vec3 vP;${NOISE}
void main(){vec2 p=vP.xz*vec2(1.1,2.6);float a=vn(p*1.5+vec2(t*.5,0.)),b=vn(p*2.6-vec2(t*.35,t*.2));float r=pow(1.-abs(a-b),9.);vec3 c=col*(.32+a*.3)+vec3(1.,.74,.42)*r*.34*lit*(1.-gl)+vec3(.35,1.,.95)*r*.42*gl;gl_FragColor=vec4(c*mix(.35,1.,lit),.9);}`})}
// 火焰与光晕：实例化公告板
const FM=260;let flG,flames=[];
const flU={t:{value:0}};
function flameMesh(){const q=new THREE.PlaneGeometry(1,1);const g=new THREE.InstancedBufferGeometry();g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;g.setAttribute('ip',new THREE.InstancedBufferAttribute(new Float32Array(FM*4),4));g.setAttribute('ik',new THREE.InstancedBufferAttribute(new Float32Array(FM*4),4));g.instanceCount=0;
 const m=new THREE.ShaderMaterial({uniforms:flU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 ip,ik;varying vec2 vU;varying vec4 vK;varying float vS;void main(){vU=uv;vK=ik;vS=fract(ip.x*7.31+ip.y*3.17);vec4 c=viewMatrix*vec4(ip.xyz,1.);c.xy+=position.xy*ip.w*(ik.w>.5?vec2(.55,1.):vec2(1.));c.z+=ik.w>.5?.03:.12;gl_Position=projectionMatrix*c;}`,fragmentShader:`uniform float t;varying vec2 vU;varying vec4 vK;varying float vS;${NOISE}
 void main(){vec2 p=vU-.5;float T=t*2.4+vS*50.;if(vK.w>.5){float y=vU.y;float n=vn(vec2(p.x*7.+vS*9.,y*3.6-T*1.5));p.x+=(n-.5)*.34*y;float w=.30*(1.-y)*(smoothstep(0.,.16,y));float f=smoothstep(w,w*.25,abs(p.x));f*=smoothstep(1.,.55,y+n*.25);vec3 c=mix(vec3(1.,.30,.05),vec3(1.,.86,.45),f);gl_FragColor=vec4(c*f*vK.x*1.5,1.);}else{float d=length(p)*2.;float f=pow(max(1.-d,0.),2.4)*(.92+.08*sin(T*3.)+.08*vn(vec2(T*3.,vS)));gl_FragColor=vec4(vK.rgb*f,1.);}}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;return o}
function setFlames(){const p=flG.geometry.attributes.ip,k=flG.geometry.attributes.ik;let n=0;for(const f of flames){if(n>=FM)break;const l=f.l?f.l():1;if(l<.03)continue;p.setXYZW(n,f.x,f.y,f.z,f.s);if(f.f)k.setXYZW(n,l*1.6,0,0,1);else k.setXYZW(n,f.c[0]*l,f.c[1]*l,f.c[2]*l,0);n++}flG.geometry.instanceCount=n;p.needsUpdate=k.needsUpdate=true}
// 沙尘粒子
let dust,dustU={t:{value:0},storm:{value:0},px:{value:1}},grit=[],gritM;
function dustMesh(){const N=1400,a=new Float32Array(N*3),b=new Float32Array(N);for(let i=0;i<N;i++){a[i*3]=(Math.random()-.5)*150;a[i*3+1]=Math.random()*34;a[i*3+2]=-Math.random()*22+3;b[i]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('r',new THREE.BufferAttribute(b,1));
 const m=new THREE.ShaderMaterial({uniforms:dustU,transparent:true,depthWrite:false,vertexShader:`attribute float r;uniform float t,storm,px;varying float vA;void main(){vec3 p=position;float v=mix(1.2,34.,storm)*(.6+r);p.x=mod(p.x+t*v+75.,150.)-75.;p.y=mod(p.y+sin(t*(.5+r)+r*40.)*mix(.6,3.,storm),34.);vec4 c=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=px*mix(26.,90.,storm*r)/-c.z;vA=mix(.12,.5,storm)*(.4+r);}`,fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.78,.52,.28,vA*smoothstep(1.,.2,d)*.6);}`});const o=new THREE.Points(g,m);o.frustumCulled=false;return o}
function gritMesh(){const N=700,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('col',new THREE.BufferAttribute(new Float32Array(N*4),4));const m=new THREE.ShaderMaterial({uniforms:dustU,transparent:true,depthWrite:false,vertexShader:`attribute vec4 col;uniform float px;varying vec4 vC;void main(){vC=col;vec4 c=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*c;gl_PointSize=px*col.w*60./-c.z;}`,fragmentShader:`varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vC.rgb,smoothstep(1.,.3,d)*.85);}`});const o=new THREE.Points(g,m);o.frustumCulled=false;return o}
export function puff(x,y,z,n=10,c=[.62,.44,.28],s=1,v=1){for(let i=0;i<n&&grit.length<700;i++)grit.push({x:x+(Math.random()-.5)*.3,y:y+(Math.random()-.5)*.3,z:z+(Math.random()-.5)*.3,vx:(Math.random()-.5)*3*v,vy:(Math.random()*2.4)*v,vz:Math.random()*1.6*v,l:.5+Math.random()*.7,s:s*(.4+Math.random()),c})}
// ---------- 建筑 ----------
const world=new THREE.Group(),deco=new THREE.Group();let kindD,kindT,RV=new Map(),SV=[],cellsT,cellsD,cliff,sig='',house,houseM,actors;
function inst(a,mat){const g=new THREE.Group();for(const{g:geo,m}of a.L){const o=new THREE.Mesh(geo,mat);o.applyMatrix4(m);g.add(o)}return g}
const heapGeo={};function heap(w){if(heapGeo[w])return heapGeo[w];const nx=18*w,nz=14,L=w*CW-.5;const g=new THREE.PlaneGeometry(L,3.3,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const e=sm(0,.5,Math.min((x+L/2)/1.5,(L/2-x)/1.5)*.5+.25)*1;const n=Math.sin(x*1.7+w)*.12+Math.sin(x*.8+z*1.3)*.16+Math.sin(z*2.7+x*3.1)*.05;const back=sm(1.65,-1.5,z);p.setY(i,Math.max(0,(.32+back*.75+n)*e))}g.computeVertexNormals();return heapGeo[w]=g}
const doorBlack=new THREE.MeshBasicMaterial({color:new C(.012,.009,.008),side:THREE.DoubleSide});const doorPl=new THREE.PlaneGeometry(1.5,2.02).rotateY(Math.PI/2);
async function makeRoom(R){const o={R,g:new THREE.Group(),mats:[],lit:0,done:R.done,sand:null,fl:[],k:R.k};const w=R.w;o.g.position.set(wx(R.c),wy(R.r),0);world.add(o.g);RV.set(R.id,o);
 if(R.done){const a=await roomAsset(R.k);if(RV.get(R.id)!==o)return;const m=roomMat(a.t);o.mats.push(m);o.g.add(inst(a,m));const M=META[R.k]||{};o.M=M;
  for(const[x,y,z,f]of M.lamps||[]){const p={x:wx(R.c)+x,y:wy(R.r)+y,z};if(f)o.fl.push({...p,y:p.y+.03,s:.17,f:1,l:()=>o.lit});o.fl.push({...p,s:f?1.7:1.1,c:[.34,.17,.06],l:()=>o.lit})}
  for(const[x,y,z,s]of M.fire||[])o.fl.push({x:wx(R.c)+x,y:wy(R.r)+y+.12,z:z+.05,s:(s||.6)*.8,f:1,l:()=>R.k==='furnace'?(R.on&&G.S.res.coal>0?1:.05):o.lit*(R.work>G.S.t-1?1:.35)},{x:wx(R.c)+x,y:wy(R.r)+y,z:z+.1,s:2.6,c:[.4,.16,.04],l:()=>R.k==='furnace'?(R.on&&G.S.res.coal>0?1:.05):o.lit*(R.work>G.S.t-1?1:.35)});
  const wm=waterMat(R.k==='river'?0x1f8f96:0x2a6b74,R.k==='river'?1:0);const addW=ge=>{const q=new THREE.Mesh(ge,wm);o.wat=wm;o.g.add(q);return q};
  if(R.k==='river'){const H=.42,rm=riverMat();o.wat=rm;const a=new THREE.Mesh(new THREE.PlaneGeometry(11.5,3.8,46,12).rotateX(-Math.PI/2),rm);a.position.set(6,FL+H,-1.98);const b=new THREE.Mesh(new THREE.PlaneGeometry(11.5,H+.1,46,4),rm);b.position.set(6,FL+(H-.1)/2,-.08);a.renderOrder=6;b.renderOrder=7;o.g.add(a,b)}
  else if(M.pool){const[x0,x1,y0,y1]=M.pool;const q=addW(new THREE.PlaneGeometry(x1-x0,y1-y0).rotateX(-Math.PI/2));q.position.set((x0+x1)/2,FL+.35,-(y0+y1)/2);o.pool=q}
  for(const[x,y,r,h]of(M.water||[]).slice(0,1)){const q=addW(new THREE.CircleGeometry(r,24).rotateX(-Math.PI/2));q.position.set(x,FL+h,-y)}
  if(R.k==='mural'){if(R.done2!=null)muralMesh(o,M,R.done2,1);if(R.scene!=null)muralMesh(o,M,G.S.scenes[R.scene]?.m??R.scene,0)}if(R.k==='goat'){o.herd=[0,1,2].map(i=>{const b=beast('goat',[.92,.8,.55][i],640/567,i+.4);b.x0=M.pen[0]+.2;b.x1=M.pen[1]-.2;b.x=b.tx=2.2+i*1.6;b.q.position.set(b.x,FL,-M.pen[2]-.22+.1*i);b.q.renderOrder=2;o.g.add(b.q);return b})}
  if(R.k==='tomb')o.fix=1;
 }else for(let i=0;i<w;i++){const a=await roomAsset(i%2?'bare2':'bare');if(RV.get(R.id)!==o)return;const m=roomMat(a.t);o.mats.push(m);const q=inst(a,m);q.position.x=i*CW;o.g.add(q)}
 const sm_=sandMat();o.sandM=sm_;o.sand=new THREE.Mesh(heap(w),sm_);o.sand.position.set(w*CW/2,FL-.02,-1.72);o.sand.visible=false;o.g.add(o.sand);dirty=1}
// ---------- 牲口：侧影网格，顶点里做低头、迈步、甩尾 ----------
const shG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),shMt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.05,.03,.02,.62*smoothstep(1.,.15,d));}`,side:2});const beastT={};function beast(k,h,ar,seed){const m=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{map:{value:null},t:{value:0},w:{value:0},gz:{value:0},col:{value:new C(1,1,1)}},vertexShader:`uniform float t,w,gz;varying vec2 vU;void main(){vU=uv;vec3 p=position;vec2 o=vec2(-.18*${ar.toFixed(3)},.60);float hd=smoothstep(.36,.12,uv.x)*smoothstep(.34,.52,uv.y);float a=hd*(gz*.95+sin(t*1.7)*.05);vec2 d=p.xy-o;p.xy=o+mat2(cos(a),sin(a),-sin(a),cos(a))*d;float lg=smoothstep(.36,.0,uv.y);float ph=uv.x>.6?(uv.x>.83?0.:3.14):(uv.x>.44?1.57:4.71);p.x+=lg*w*sin(t*7.+ph)*.10;p.y+=lg*w*max(0.,cos(t*7.+ph))*.035+(1.-lg)*w*abs(sin(t*7.))*.012;float tl=smoothstep(.92,1.,uv.x)*smoothstep(.4,.8,uv.y);p.x+=tl*sin(t*4.3)*.03;p.y+=(1.-lg)*sin(t*1.5)*.006;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform sampler2D map;uniform vec3 col;varying vec2 vU;void main(){vec4 c=texture2D(map,vU);if(c.a<.06)discard;gl_FragColor=vec4(c.rgb*col*(.72+.38*vU.y),c.a);}`});
 (beastT[k]||=tex(`a/i/${k}.webp`,1,0)).then(t=>m.uniforms.map.value=t);const g=new THREE.PlaneGeometry(ar,1,32,18).translate(0,.5,0);const q=new THREE.Mesh(g,m);q.scale.set(h,h,1);q.visible=false;const sh=new THREE.Mesh(shG,shMt);sh.position.y=.012;sh.scale.set(ar*.98,1,.34);sh.renderOrder=1;q.add(sh);const b={q,m,h,x:0,tx:0,x0:0,x1:1,wait:seed*3,d:1,w:0,gz:0,s:seed};q.userData.b=b;return b}
function beastTick(b,dt,t,c){const u=b.m.uniforms;b.q.visible=!!u.map.value;if(b.wait>0){b.wait-=dt;b.w=lerp(b.w,0,1-Math.exp(-dt*6));b.gz=lerp(b.gz,b.eat?1:0,1-Math.exp(-dt*2));if(b.wait<=0){b.tx=lerp(b.x0,b.x1,Math.random());b.eat=0}}else{const d=b.tx-b.x;b.w=lerp(b.w,1,1-Math.exp(-dt*5));b.gz=lerp(b.gz,0,1-Math.exp(-dt*4));if(Math.abs(d)<.04){b.wait=3+Math.random()*9;b.eat=Math.random()<.65}else{b.d=d<0?1:-1;b.x+=Math.sign(d)*Math.min(Math.abs(d),dt*.36*b.h)}}b.q.position.x=b.x;b.q.scale.x=b.h*lerp(b.q.scale.x/b.h,b.d,1-Math.exp(-dt*7));u.t.value=t+b.s*7;u.w.value=b.w;u.gz.value=b.gz;u.col.value.setRGB(...c)}
let herd=null;
const muralT={};async function muralMesh(o,M,k,fin){const n=k<6?'ma'+k:'mb'+(k-6);const t=muralT[n]||=await tex(`a/i/${n}.webp`,1,0);const[x0,x1,z0,z1,y]=M.mural;const iw=t.image?.width||1,ih=t.image?.height||1,ar=(x1-x0)/(z1-z0),ia=iw/ih;const g=new THREE.PlaneGeometry(x1-x0,z1-z0);const u=g.attributes.uv;const vh=ia/ar;for(let i=0;i<u.count;i++)u.setY(i,.5+(u.getY(i)-.5)*vh);const m=roomMat(t);m.transparent=true;m.uniforms.pr={value:0};m.fragmentShader=m.fragmentShader.replace('varying vec2 vU;','varying vec2 vU;uniform float pr;'+NOISE).replace('gl_FragColor=vec4(c,1.)','float q=fbm(vU*vec2(5.,2.5));gl_FragColor=vec4(c*.82,smoothstep(q-.06,q+.06,pr*1.15-.05)*.93)');o.mats.push(m);if(fin)m.uniforms.pr.value=1;else o.mural=m;const q=new THREE.Mesh(g,m);q.renderOrder=fin?1:2;q.scale.set(1.045,1.045,1);q.position.set((x0+x1)/2-.02,(z0+z1)/2+.3,-y+(fin?.03:.045));o.g.add(q)}
async function makeCell(r,c){const key='c'+r+'_'+c;const o={g:new THREE.Group(),mats:[],lit:0,cell:[r,c],fl:[],R:{r,c,w:1,k:'bare',id:key}};o.g.position.set(wx(c),wy(r),0);world.add(o.g);RV.set(key,o);const a=await roomAsset((r+c)%2?'bare2':'bare');if(RV.get(key)!==o)return;const m=roomMat(a.t);o.mats.push(m);o.g.add(inst(a,m))}
let dirty=1,shaftN=0;
async function shaftSeg(r){const a=await roomAsset('shaft');const m=roomMat(a.t);const g=inst(a,m);g.position.set(wx(SH),wy(r),0);world.add(g);const o={m,lit:1,r,g,fl:[]};for(const[x,y,z,f]of META.shaft.lamps){const p={x:wx(SH)+x,y:wy(r)+y,z};if(f)o.fl.push({...p,y:p.y+.03,s:.17,f:1,l:()=>o.lit});o.fl.push({...p,s:1.6,c:[.34,.17,.06],l:()=>o.lit})}SV[r]=o;dirty=1}
const hsh=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};const n1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hsh(i,1),hsh(i+1,1),u)};
const shEdge=(y,s)=>1.5+(n1(y*1.3+s*17)-.5)*.22+(n1(y*4+s*31)-.5)*.08;
const FZ=.17;
function buildCliff(){const S=G.S,dep=G.depth();const pos=[],nor=[],lip=[],idx=[];const push=(x,y,z,l,nx=0,ny=0,nz=1)=>{pos.push(x,y,z);nor.push(nx,ny,nz);lip.push(l);return pos.length/3-1};
 const outs=[];for(const R of S.rooms)if(R.done&&META[R.k]?.out)outs.push([R.r,R.c,META[R.k].out,R.w]);else for(let i=0;i<R.w;i++)outs.push([R.r,R.c+i,META[i%2?'bare2':'bare']?.out,1]);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(S.cells[r][c].k==='open')outs.push([r,c,META[(r+c)%2?'bare2':'bare']?.out,1]);
 for(let r=0;r<ROWS+4;r++)for(const sd of[-1,1]){const y0=wy(r),y1=y0+RH,E=95;const N=r<dep?10:1;const ed=[];for(let i=0;i<=N;i++){const y=lerp(y0,y1,i/N);ed.push([r<dep?sd*(shEdge(y,sd)+.16):0,y])}
  if(r===dep&&dep<=ROWS){/* 井底封口 */}
  const cont=[new THREE.Vector2(sd*E,y0),...ed.map(e=>new THREE.Vector2(e[0],e[1])),new THREE.Vector2(sd*E,y1)];if(r===0){cont.pop();for(let i=0;i<=30;i++){const x=sd*lerp(1.66,E,i/30);cont.push(new THREE.Vector2(x,y1+topY(x)))}cont.splice(1+ed.length-1,1)}
  const holes=[];for(const[rr,c,o,w]of outs){if(rr!==r||!o||(c<SH?-1:1)!==sd)continue;const cx=w*CW/2,cy=1.75;const X=wx(c),Y=wy(r);const n=o.length;const off=o.map((p,i)=>{const a=o[(i+n-1)%n],b=o[(i+1)%n];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(p[0]-cx)/w+ny*(p[1]-cy)<0){nx=-nx;ny=-ny}const k=.13;return[p[0]+nx*k,Math.max(.06,p[1]+ny*k),nx,ny]});holes.push(off.map(p=>new THREE.Vector2(X+p[0],Y+p[1])));
   const st=pos.length/3;for(let i=0;i<n;i++){push(X+o[i][0],Y+o[i][1],-.05,1,-off[i][2],-off[i][3],.4);push(X+off[i][0],Y+off[i][1],FZ,1,-off[i][2],-off[i][3],.4)}for(let i=0;i<n;i++){const a=st+i*2,b=st+((i+1)%n)*2;idx.push(a,b,a+1,b,b+1,a+1)}}
  const tri=THREE.ShapeUtils.triangulateShape(cont,holes);const st=pos.length/3;for(const p of[...cont,...holes.flat()])push(p.x,p.y,FZ,0);for(const t of tri)idx.push(st+t[0],st+t[1],st+t[2]);
  if(r<dep){const s2=pos.length/3;for(const[x,y]of ed){push(x-sd*.18,y,-.05,1,-sd,0,.4);push(x,y,FZ,1,-sd,0,.4)}for(let i=0;i<N;i++){const a=s2+i*2;idx.push(a,a+2,a+1,a+2,a+3,a+1)}}}
 // 井底
 {const y=wy(dep-1);const a=pos.length/3;for(const x of[-1.7,1.7]){push(x,y+.02,FZ,0);push(x,y+.02,-3.4,1,0,1,0)}idx.push(a,a+2,a+1,a+2,a+3,a+1)}
 if(cliff){cliff.geometry.dispose();world.remove(cliff)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('lip',new THREE.Float32BufferAttribute(lip,1));g.setIndex(idx);cliff=new THREE.Mesh(g,cliffMat);cliff.frustumCulled=false;world.add(cliff)}
const topY=x=>{const a=Math.abs(x);const k=sm(5,16,a);return k*((n1(x*.09)-.4)*3.2+(n1(x*.3+9)-.5)*.7)-.02};
// 门洞
let doorA=null;const doorG=new THREE.Group();
async function buildDoors(){if(!META.door)return;doorA||=await roomAsset('door');doorG.clear();const m=doorG.userData.m||=roomMat(doorA.t);m.uniforms.lit.value=.75;const S=G.S;
 for(let r=0;r<G.depth();r++)for(let c=0;c<COLS;c++){if(!G.open(r,c)||c===SH)continue;const q=S.cells[r][c];for(const s of[-1,1]){const n=c+s;if(n<0||n>=COLS||!G.open(r,n))continue;if(q.rid&&S.cells[r][n].rid===q.rid)continue;const X=wx(s>0?c+1:c)-s*.5;const g=inst(doorA,m);g.position.set(X-.5,wy(r)+0,0);doorG.add(g);const b=new THREE.Mesh(doorPl,doorBlack);b.position.set(X+s*.06,wy(r)+FL+.98,-1.35);doorG.add(b);
  if(n===SH){const d=new THREE.Mesh(doorPl,doorBlack);d.position.set(-s*1.5+(s>0?0:0),wy(r)+FL+.98,-1.35);doorG.add(d)}}}}
// 岩纹（在岩壁着色里画）
const KD={coal:1,iron:2,vein:3,sand:4,old:5,nest:6,page:7,relic:8};
function buildDecals(){const S=G.S;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const q=S.cells[r][c];kindD[(r*COLS+c)*4]=q.k==='rock'&&q.f&&(q.hint||q.known)?Math.round(KD[q.f]/8*255):0}kindT.needsUpdate=true}
function sync(){const S=G.S;let s=G.depth()+'|';for(const R of S.rooms)s+=R.id+R.k+(R.done?1:0)+(R.k==='mural'?(R.scene??'x')+'/'+(R.done2??'x'):'')+',';s+='|';for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const q=S.cells[r][c];s+=q.k==='open'?'o':q.k==='rock'&&(q.hint||q.known)&&q.f?'h':'.'}if(s===sig)return;sig=s;
 const want=new Set();for(const R of S.rooms){want.add(R.id);const o=RV.get(R.id);const mk=R.k==='mural'?(R.scene??'x')+'/'+(R.done2??'x'):0;if(o&&(o.done!==R.done||o.R!==R||o.mk!==mk)){world.remove(o.g);RV.delete(R.id)}if(!RV.has(R.id)){makeRoom(R);RV.get(R.id).mk=mk}}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(S.cells[r][c].k==='open'){const k='c'+r+'_'+c;want.add(k);if(!RV.has(k))makeCell(r,c)}
 for(const[k,o]of[...RV])if(!want.has(k)){world.remove(o.g);RV.delete(k)}
 const d=G.depth();while(shaftN<d)shaftSeg(shaftN++);while(shaftN>d){const o=SV[--shaftN];if(o)world.remove(o.g);SV.length=shaftN}
 buildCliff();buildDoors();buildDecals();dirty=1}
export function resetWorld(){sig='';for(const o of RV.values())world.remove(o.g);RV.clear();for(const o of SV)if(o)world.remove(o.g);SV=[];shaftN=0;actors?.reset()}
// ---------- 初始化 ----------
export async function init(cv,prog=()=>{}){ren=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});ren.outputColorSpace=THREE.SRGBColorSpace;scene=new THREE.Scene();scene.background=new C(.004,.004,.007);cam=new THREE.PerspectiveCamera(30,1,1,400);
 cellsD=new Float32Array(COLS*ROWS*4);cellsT=new THREE.DataTexture(cellsD,COLS,ROWS,THREE.RGBAFormat,THREE.FloatType);cliffU.cells.value=cellsT;kindD=new Uint8Array(COLS*ROWS*4);kindT=new THREE.DataTexture(kindD,COLS,ROWS);cliffU.kinds.value=kindT;
 let n=0;const st=t=>{n++;prog(n/9);return t};
 const[a,b,c,d]=await Promise.all([tex('a/t/cliff.webp').then(st),tex('a/t/cliff_n.webp',0).then(st),tex('a/t/sand.webp').then(st),tex('a/t/sand_n.webp',0).then(st),roomAsset('shaft').then(st),...['kitchen','bunk','gate'].map(k=>roomAsset(k).then(st))]);
 cliffU.d.value=a;cliffU.n.value=b;duneU.d.value=c;duneU.n.value=d;sandU.d.value=c;
 // 地面与天空
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(520,160),skyMat);sky.position.set(0,66,-190);sky.renderOrder=-5;scene.add(sky);
 const dg=new THREE.PlaneGeometry(400,200,200,90).rotateX(-Math.PI/2);const p=dg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-99.8;const f=sm(0,6,-z);const far=sm(6,60,-z);const near=sm(5,14,Math.abs(x));let y=topY(x)*(1-f)+f*(near*((n1(x*.06+z*.05)-.4)*3+(n1(x*.17-z*.12+40)-.5)*1.2)-.04);y+=far*(Math.pow(n1(x*.022+z*.035+7),2)*15+Math.pow(1-Math.abs(n1(x*.03-z*.02+77)*2-1),2)*5-2.5);if(Math.abs(x)<7&&z>-7)y=-.06;p.setY(i,y);p.setZ(i,z)}dg.computeVertexNormals();scene.add(new THREE.Mesh(dg,duneMat));
 flG=flameMesh();dust=dustMesh();gritM=gritMesh();scene.add(world,deco,doorG,flG,dust,gritM);
 if(META.house)roomAsset('house').then(a=>{houseM=roomMat(a.t);houseM.uniforms.day.value=1;house=inst(a,houseM);house.position.set(-6,-FL,0);scene.add(house)});
 comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.42,.7,.72);comp.addPass(bloom);
 fin=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},vig:{value:1},bad:{value:0},desat:{value:0},storm:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform sampler2D tDiffuse;uniform float t,vig,bad,desat,storm;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
 void main(){vec3 c=texture2D(tDiffuse,vU).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l),desat);c=c*(1.+.22*(1.-exp(-c*3.)))-.0015;c=mix(c,c*vec3(1.03,.99,.93),.6);vec2 q=vU-.5;float v=dot(q,q);c*=1.-v*1.05*vig;c+=vec3(.42,.05,.015)*bad*v*v*.8;c=c/(1.+max(c-.8,0.)*.6);c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(vU+fract(t))-.5)*.018;gl_FragColor=vec4(c,1.);}`});comp.addPass(fin);
 actors=new Actors(scene,{wx,wy,FL,META,litAt,puff});await actors.load(st);resize();addEventListener('resize',resize);return ren}
export function resize(){if(!ren||!comp)return;W=innerWidth;H=innerHeight;const pr=Math.min(devicePixelRatio||1,LOW.q>1?1.75:LOW.q>0?1.25:.8);ren.setPixelRatio(pr);ren.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);cam.aspect=W/H;dustU.px.value=pr*H/800;cam.updateProjectionMatrix()}
export function setQuality(q){LOW.q=q;bloom.enabled=q>0;resize()}
export const litAt=(r,x)=>{if(r<0)return{l:TOD.l,day:1};const c=Math.floor(x);if(c===SH)return{l:SV[r]?.lit??.8,o:SV[r]};const q=G.S.cells[r]?.[c];if(!q)return{l:.6};const o=q.rid?RV.get(q.rid):RV.get('c'+r+'_'+c);return{l:o?.lit??.6,o}};
// ---------- 每帧 ----------
const ov=(v,k)=>{ // 温度/空气/积沙 着色
 if(k==='temp'){const t=clamp((v+8)/34);return t<.4?[lerp(.15,.3,t/.4),lerp(.4,.75,t/.4),1]:t<.65?[.45,.95,.6]:[1,lerp(.8,.3,(t-.65)/.35),.2]}const t=clamp(v/100);return k==='sand'?[lerp(.35,1,t),lerp(.8,.35,t),lerp(.55,.1,t)]:[lerp(1,.35,t),lerp(.25,.9,t),lerp(.15,.85,t)]};
export function camFocus(x,y,d){if(!(Math.abs(x)+Math.abs(y)<999))return;view.tx=x;view.ty=y;if(d)view.td=d}
export function frame(dt,alpha){const S=G.S,t=view.time+=dt;sync();
 const h=G.hour(),sun=Math.sin((h-6)/12*Math.PI)*.9+.05,st=S.storm?.on?1:S.nx&&S.nx.at-S.t<5?clamp(1-(S.nx.at-S.t)/5)*.7:0;view.st=lerp(view.st??0,st,1-Math.exp(-dt*.8));const nt=1-sm(-.15,.25,sun);
 const dc=[lerp(1.05,.17,nt),lerp(.92,.21,nt),lerp(.76,.36,nt)],dk=sm(.42,0,Math.abs(sun-.08));dc[1]*=1-.28*dk*(1-nt);dc[2]*=1-.5*dk*(1-nt);const ss=view.st;for(let i=0;i<3;i++)dc[i]*=lerp(1,[.62,.40,.26][i],ss);TOD.c=dc;TOD.l=lerp(1,.3,nt);
 skyU.t.value=duneU.t.value=waterU.t.value=flU.t.value=cliffU.t.value=dustU.t.value=t;skyU.sun.value=sun;skyU.day.value=h;skyU.storm.value=ss;dustU.storm.value=ss;duneU.storm.value=ss;duneU.sky.value.setRGB(...dc);cliffU.sky.value.setRGB(...dc);duneU.sunv.value.set(-Math.cos((h-6)/12*Math.PI),Math.max(.25,sun),.45);
 const fg=[lerp(.72,.05,nt),lerp(.56,.065,nt),lerp(.38,.12,nt)];for(let i=0;i<3;i++)fg[i]=lerp(fg[i],[.20,.10,.045][i]*lerp(1,.4,nt),ss);duneU.fog.value.setRGB(...fg);houseM?.uniforms.dcol.value.setRGB(...dc);
 if(!herd){herd=[beast('camel',2.35,640/452,1.3),beast('camel',2.1,640/452,2.7)];herd.forEach((b,i)=>{b.x0=i?11:9;b.x1=i?21:17;b.x=b.tx=i?16:11.5;b.q.position.set(b.x,0,i?-3.4:-1.9);b.q.children[0].material=shMt.clone();b.q.children[0].material.depthTest=false;scene.add(b.q)})}for(const b of herd){beastTick(b,dt,t,dc.map(q=>q*1.02));if(ss>.72)b.q.visible=false}
 // 灯
 const dark=S.res.coal<=.5;const base=dark?.16:1;
 for(const o of RV.values()){const R=o.R;let L=0;if(o.cell)L=.30;else if(!R.done)L=.34+.08*Math.sin(t*3);else{L=base;if((R.k==='bunk'||R.k==='cell')&&(h>=22.5||h<5.5))L*=.42;else if(R.slots&&R.slots.length&&!R.slots.some(x=>x))L*=.72;if(R.sand>=100)L*=.3;if(R.k==='river')L=1}
  const fl=1-.07*n1(t*7+(R.c||0)*13+(R.r||0)*7)-(ss>.5?.10*n1(t*13+R.c*3):0);o.lit=lerp(o.lit,L,1-Math.exp(-dt*2.5));const l=o.lit*fl;let v=null;if(view.ov){const q=view.ov==='temp'?(R.done?R.temp:S.rt?.[R.r]??14):view.ov==='air'?S.air[R.r]:R.sand||0;v=ov(q,view.ov)}
  for(const m of o.mats){const u=m.uniforms;u.lit.value=l;u.cold.value=clamp((8-(R.temp??14))/14);u.fire.value=R.fire?R.fire*.01:0;u.sel.value=lerp(u.sel.value,view.sel===R.id?1:view.hover===R.id?.5:0,1-Math.exp(-dt*12));if(v)u.ov.value.set(...v,.72);else u.ov.value.w=0}
  if(o.sand&&R.sand!==undefined){o.sand.visible=R.sand>4;o.sandM.uniforms.h.value=lerp(o.sandM.uniforms.h.value,R.sand/100*2.5,1-Math.exp(-dt*2));o.sandM.uniforms.lit.value=l;if(R.done&&S.storm?.on&&R.r<3&&Math.random()<dt*(5-R.r*1.6)){const x=wx(R.c)+.8+Math.random()*(R.w*CW-1.6);if(grit.length<600)grit.push({x,y:wy(R.r)+3,z:-.6-Math.random()*2,vx:0,vy:-1,vz:0,l:1.1,s:.7+Math.random()*.6,c:[.75*l,.5*l,.26*l]})}}
  if(o.herd)for(const b of o.herd)beastTick(b,dt,t,[1.02*l,.74*l,.50*l]);
  if(o.wat)o.wat.uniforms.lit.value=l;if(o.pool&&R.k==='cistern')o.pool.position.y=FL+.1+.75*clamp(S.res.water/Math.max(60,G.cap('water')));if(o.mural)o.mural.uniforms.pr.value=clamp(R.p||0);
  if(R.fire>0&&Math.random()<dt*20)puff(wx(R.c)+Math.random()*R.w*CW,wy(R.r)+.8+Math.random(),-1.5,1,[1.5,.5,.1],1.4,.6)}
 for(const o of SV)if(o){o.lit=lerp(o.lit,dark?.2:.95,1-Math.exp(-dt*2));o.m.uniforms.lit.value=o.lit*(1-.06*n1(t*6+o.r*9));o.m.uniforms.sel.value=0;if(view.ov==='air'||view.ov==='temp')o.m.uniforms.ov.value.set(...ov(view.ov==='air'?S.air[o.r]:S.rt?.[o.r]??14,view.ov),.72);else o.m.uniforms.ov.value.w=0}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const i=(r*COLS+c)*4,q=S.cells[r][c];let L=0;if(c===SH)L=r<shaftN?(SV[r]?.lit||0)*.8:0;else if(q.k!=='rock')L=litAt(r,c+.5).l||0;cellsD[i]=L;cellsD[i+1]=q.mark?1:0;cellsD[i+2]=q.dig?clamp(q.dig/q.hard):0;cellsD[i+3]=q.k==='rock'||q.k==='solid'?0:1}cellsT.needsUpdate=true;
 cliffU.grid.value=lerp(cliffU.grid.value,view.mode?1:0,1-Math.exp(-dt*8));cliffU.dep.value=shaftN;
 if(dirty){flames=[];for(const o of RV.values())flames.push(...o.fl);for(const o of SV)if(o)flames.push(...o.fl);dirty=0}setFlames();
 // 颗粒
 {const p=gritM.geometry.attributes.position,k=gritM.geometry.attributes.col;let n=0;for(let i=grit.length-1;i>=0;i--){const g=grit[i];g.l-=dt;if(g.l<=0){grit.splice(i,1);continue}g.vy-=5*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;p.setXYZ(n,g.x,g.y,g.z);k.setXYZW(n,g.c[0],g.c[1],g.c[2],g.s*Math.min(1,g.l*3));n++}gritM.geometry.setDrawRange(0,n);p.needsUpdate=k.needsUpdate=true}
 actors.update(dt,alpha,TOD);
 // 镜头
 const top=22,bot=wy(Math.min(ROWS-1,G.depth()+1))-2;view.td=clamp(view.td,11,92);view.tx=clamp(view.tx,-30,30);view.ty=clamp(view.ty,bot,top);const k=1-Math.exp(-dt*7);view.x=lerp(view.x,view.tx,k);view.y=lerp(view.y,view.ty,k);view.d=lerp(view.d,view.td,k);view.shake=Math.max(0,view.shake-dt*1.4);const sh=view.shake*view.shake*.35+(S.storm?.on?.012:0);
 cam.position.set(view.x+(Math.random()-.5)*sh+Math.sin(t*.13)*.12,view.y+view.d*.075+(Math.random()-.5)*sh,view.d);cam.lookAt(view.x,view.y,-1);
 fin.uniforms.t.value=t%10;fin.uniforms.bad.value=lerp(fin.uniforms.bad.value,S.enemies.length||S.air[0]<20?1:0,1-Math.exp(-dt*3));fin.uniforms.desat.value=lerp(fin.uniforms.desat.value,clamp((30-S.hope)/60),.05);comp.render(dt)}
const v3=new V();
export function project(x,y,z=-1.2){v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*W,(-v3.y*.5+.5)*H,v3.z<1]}
export function pick(sx,sy,z=0){v3.set(sx/W*2-1,-(sy/H*2-1),.5).unproject(cam).sub(cam.position);const t=(z-cam.position.z)/v3.z;const X=cam.position.x+v3.x*t,Y=cam.position.y+v3.y*t;return{X,Y,c:Math.floor(X/CW+6.5),r:Math.floor(-Y/RH),x:X/CW+6.5}}
export const pan=(dx,dy)=>{const s=2*Math.tan(cam.fov*Math.PI/360)*view.d/H;view.tx-=dx*s;view.ty+=dy*s;view.x-=dx*s;view.y+=dy*s};
export function zoomAt(sx,sy,f){const a=pick(sx,sy);const o=view.td;view.td=clamp(view.td*f,11,92);const k=1-view.td/o;view.tx+=(a.X-view.tx)*k;view.ty+=(a.Y-view.ty)*k}
export function hoverCells(r,c,w,ok){if(r==null){cliffU.hov.value.set(-9,-9,0,0);return}cliffU.hov.value.set(c,r,w,0);cliffU.hcol.value.setRGB(...(ok?[.55,.95,.72]:[1,.3,.18]))}
export const actorPos=id=>actors.pos(id);export const actorsRef=()=>actors;
