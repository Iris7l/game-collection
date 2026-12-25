// 共享材质。所有受光材质都会读同一张“夜灯地图”，路灯和店铺的暖光会真实地照到地面、树和人身上。
import*as T3 from'three';
export const U={uLM:{value:null},uNight:{value:0},uT:{value:0},uWind:{value:1},uWet:{value:0},uHM:{value:null},uFlash:{value:new T3.Color(0,0,0)}};
const chunkV=`varying vec3 vWP;`,chunkF=`varying vec3 vWP;uniform sampler2D uLM;uniform float uNight;uniform float uT;uniform vec3 uFlash;uniform float uWet;uniform sampler2D uHM;
vec3 nightLight(vec3 wp){vec2 uv=wp.xz/320.;float gh=texture2D(uHM,(wp.xz*.25+.5)/81.).r;vec3 l=texture2D(uLM,uv).rgb;return l*l*1.55*uNight*exp(-max(0.,wp.y-gh-3.5)*.13)+uFlash;}`;
export function patch(m,o={}){m.userData.p=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader=chunkV+(o.vh||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.v||'')).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wpp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   wpp=instanceMatrix*wpp;
   #endif
   vWP=(modelMatrix*wpp).xyz;`);
  if(o.vr)s.vertexShader=o.vr(s.vertexShader);
  s.fragmentShader=chunkF+(o.fh||'')+'\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*nightLight(vWP);\n'+(o.f||'')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.dry?'':'roughnessFactor=mix(roughnessFactor,roughnessFactor*.45,uWet);')+(o.fr||''));if(o.fr2)s.fragmentShader=o.fr2(s.fragmentShader)};
  m.customProgramCacheKey=()=>o.key||'std';return m}
const S=(p,o)=>patch(new T3.MeshStandardMaterial({vertexColors:true,...p}),o);
export const M={
 p:S({roughness:.42,metalness:0,envMapIntensity:.9}),            // 喷漆
 m:S({roughness:.88}),                                          // 木头、布料、水泥
 c:S({roughness:.26,metalness:.85}),                            // 金属
 t:S({roughness:.8,side:T3.DoubleSide}),                        // 布篷
 l:S({roughness:.08,metalness:0,transparent:true,opacity:.38,depthWrite:false,envMapIntensity:1.6,side:T3.DoubleSide}), // 玻璃
 w:S({roughness:.2,metalness:.1},{key:'win',f:'totalEmissiveRadiance+=vColor.rgb*uNight*1.05;'}), // 夜里亮灯的窗
 g:S({roughness:.3,emissive:0},{key:'bulb',vh:'attribute float aPh;varying float vPh;',v:'vPh=aPh;',fh:'varying float vPh;',f:'float ch=.45+.55*smoothstep(.35,.0,abs(fract(vPh-uT*.55)-.5)-.12);totalEmissiveRadiance+=vColor.rgb*mix(.22,2.2*ch,uNight);'}),
 e:S({roughness:.4},{key:'glow',f:'totalEmissiveRadiance+=vColor.rgb*mix(.12,1.5,uNight);'}), // 整块发光（霓虹、月亮）
 x:S({roughness:.12,transparent:true,opacity:.82,side:T3.DoubleSide},{key:'flow',f:'float w=sin(dot(vWP,vec3(1.7,2.6,1.3))*2.2-uT*7.)*.5+.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,1.,1.),smoothstep(.72,1.,w)*.7);'}), // 水流
 sign(t){return patch(new T3.MeshStandardMaterial({map:t,roughness:.6}),{key:'sign',f:'totalEmissiveRadiance+=diffuseColor.rgb*uNight*.85;'})}};
