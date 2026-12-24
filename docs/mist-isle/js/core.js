import * as T from '../v/three.js';
export {T};
export const W=912,HALF=456,N=457; // world size, half size, height samples per side (2 m apart)
export const G={time:0,dt:0,q:1,U:{uTime:{value:0},uWind:{value:1},uMist:{value:null},uMistD:{value:.055},uMistY:{value:6},uHaze:{value:.0011},uHazeCol:{value:new T.Color(.6,.72,.85)},uHazeSun:{value:new T.Color(1,.8,.5)},uMistCol:{value:new T.Color(.6,.66,.7)},uMistSun:{value:new T.Color(1,.85,.6)},uSun:{value:new T.Vector3(0,1,0)},uH:{value:null},uTint:{value:null},uWet:{value:0},uSnow:{value:0},uCam:{value:new T.Vector3()},uP:{value:new T.Vector3()},uSunCol:{value:new T.Color()},uAmb:{value:new T.Color()}}};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),hyp=Math.hypot,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function rng(s){s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function noise2(seed){const r=rng(seed),p=new Uint8Array(512),g=[];for(let i=0;i<256;i++)p[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<256;i++){p[i+256]=p[i];const a=r()*6.2832;g.push(Math.cos(a),Math.sin(a))}
 return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;const a=X&255,b=Y&255,u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10);const d=(i,j,dx,dy)=>{const k=p[p[(a+i)&255]+((b+j)&255)]*2;return g[k]*dx+g[k+1]*dy};return lerp(lerp(d(0,0,x,y),d(1,0,x-1,y),u),lerp(d(0,1,x,y-1),d(1,1,x-1,y-1),u),v)*1.5}}
export const fbm=(n,x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*n(x*f+i*17.3,y*f-i*9.1);f*=2.03;a*=.5}return s};
export const FOGV=`varying vec3 vW;`,FOGF=`varying vec3 vW;uniform sampler2D uMist;uniform float uMistD,uMistY,uHaze,uTime;uniform vec3 uHazeCol,uHazeSun,uMistCol,uMistSun,uSun;
vec3 mistFog(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);vec3 n=d/max(L,.001);float s=pow(max(dot(n,uSun),0.),8.);float m=0.,pt=0.;
for(int i=0;i<5;i++){float t=(float(i)+1.)/5.;t*=t;float q=(t+pt)*.5;vec3 p=cameraPosition+d*q;vec4 a=texture2D(uMist,p.xz/912.+.5+vec2(uTime*.0009,0.)*sin(p.z*.02));m+=a.r*(t-pt)*exp(-max(p.y-uMistY,0.)*.04);pt=t;}
float h=1.-exp(-L*uHaze*(.4+.6*exp(-max(min(cameraPosition.y,w.y),0.)*.02)));c=mix(c,mix(uHazeCol,uHazeSun,s),h);
float k=1.-exp(-pow(m*L*uMistD,1.25));return mix(c,mix(uMistCol,uMistSun,s*.55),k);}`;
const rep=(s,a,b)=>{if(!s.includes(a))console.warn('patch miss',a);return s.replace(a,b)};
// every material in the game goes through this: shared fog, optional wind, un-flipped leaf normals, extra code
export function patch(m,o={}){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,G.U,o.u||{});let v=sh.vertexShader,f=sh.fragmentShader;
 v=rep(v,'#include <fog_pars_vertex>',FOGV+'\nuniform float uTime,uWind;uniform vec3 uP;\n'+(o.vp||''));
 v=rep(v,'#include <fog_vertex>',`vec4 wq=vec4(transformed,1.);
#ifdef USE_BATCHING
wq=batchingMatrix*wq;
#endif
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
wq=modelMatrix*wq;vW=wq.xyz;`);
 if(o.wind)v=rep(v,'#include <begin_vertex>',`#include <begin_vertex>
{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float hh=max(position.y,0.);float am=${o.wind==='leaf'?'min(hh*hh*.0035,.35)':'hh*hh*.12'}*uWind;float ph=uTime*1.7+ip.x*.13+ip.z*.17;
transformed.x+=am*(sin(ph)+.5*sin(ph*2.3+position.z*2.));transformed.z+=am*.7*cos(ph*.9+position.x);
transformed+=normal*${o.wind==='leaf'?'.035':'.0'}*sin(uTime*3.1+position.x*4.+position.y*5.+ip.x)*uWind;
}`);
 if(o.vb)v=rep(v,'#include <begin_vertex>','#include <begin_vertex>\n'+o.vb);if(o.vn)v=rep(v,'#include <beginnormal_vertex>',o.vn);if(o.vm)v=rep(v,'void main() {','void main() {\n'+o.vm);
 f=rep(f,'#include <fog_pars_fragment>',FOGF+'\n'+(o.fp||''));f=rep(f,'#include <fog_fragment>','gl_FragColor.rgb=mistFog(gl_FragColor.rgb,vW);');
 if(o.noflip)f=rep(f,'#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
 if(o.fm)f=rep(f,'#include <map_fragment>',o.fm);if(o.fc)f=rep(f,'#include <color_fragment>','#include <color_fragment>\n'+o.fc);if(o.fe)f=rep(f,'#include <emissivemap_fragment>',o.fe);if(o.fo)f=rep(f,'#include <opaque_fragment>',o.fo+'\n#include <opaque_fragment>');
 sh.vertexShader=v;sh.fragmentShader=f;m.userData.sh=sh};m.customProgramCacheKey=()=>o.key||JSON.stringify([o.wind,o.noflip,o.vb,o.fm,o.fc,o.fe,o.fo,o.vn,o.vm]);return m}
// events
const L={};export const on=(k,f)=>(L[k]??=[]).push(f),emit=(k,...a)=>(L[k]||[]).forEach(f=>f(...a));
