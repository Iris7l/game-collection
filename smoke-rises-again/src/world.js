// 雁回镇的地形、水面、草地、天气与固定布景
import * as T from 'three';
import { U, scene, sun, hemi, R, Q, P, geo, merge, mesh, inst, WM, WM2, depthM, wmat, bendUniforms, grade, camera } from './core.js';
export const out = new T.Group(); export const W = { x0: -80, z0: -65, w: 160, d: 130 };
const cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
export const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 7, y * 2.1) * .3 + vn(x * 4.3, y * 4.3 + 3) * .15;
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const riverX = z => -15 + 3.4 * Math.sin(z * .09) + 1.5 * Math.sin(z * .21 + 1);
export const BR = { x: riverX(1), z: 1 }, DOCK = { x: 7, z0: 43, z1: 56 }, POND = { x: -66, z: 14, r: 4.6 }, WL = -.42;
export function H(x, z) {
  let h = Math.max(0, fbm(x * .07, z * .07) - .42) * 1.5 * (ss(-27, -34, z) + ss(62, 72, x)) * ss(-52, -46, z);
  const mz = -54 - 3 * Math.sin(x * .11) - (Math.abs(x - 22) < 9 ? 0 : 0); h += ss(mz + 3.2, mz - 2.5, z) * (3.6 + 5 * fbm(x * .09, z * .09)) + ss(mz - 6, mz - 24, z) * (8 + 8 * fbm(x * .05, z * .05));
  h += ss(-73.5, -80, x + 2 * Math.sin(z * .2)) * (3 + 3 * fbm(z * .1, 4)) * ss(44, 36, z) + ss(73.5, 80, x + 2 * Math.sin(z * .17)) * (3 + 3 * fbm(z * .1, 9)) * ss(44, 36, z);
  const sea = ss(42, 52, z + 2.5 * Math.sin(x * .07) + (x > 50 ? -7 * ss(50, 56, x) * ss(74, 66, x) : 0)); h = h * (1 - sea) - 2.6 * sea;
  const d = Math.abs(x - riverX(z)); h -= 1.55 * (1 - ss(2.3, 4.1, d)) * (z < -50 ? ss(-60, -50, z) : 1) * (1 - sea * .8);
  const p = Math.hypot(x - POND.x, (z - POND.z) * 1.15); h -= 1.2 * (1 - ss(POND.r - 1.6, POND.r + .5, p + .5 * Math.sin(Math.atan2(z - POND.z, x - POND.x) * 3)));
  return h;
}
export const onBridge = (x, z) => Math.abs(x - BR.x) < 4.15 && Math.abs(z - BR.z) < 1.2, onDock = (x, z) => Math.abs(x - DOCK.x) < 1.05 && z > DOCK.z0 && z < DOCK.z1 - .3 || Math.abs(x - DOCK.x) < 3 && z > DOCK.z1 - 3 && z < DOCK.z1 - .3;
export function Y(x, z) { if (onBridge(x, z)) return Math.max(H(x, z), .75 * Math.sin(Math.PI * cl((x - BR.x + 4) / 8, 0, 1)) + .06); if (onDock(x, z)) return .12; return H(x, z); }
export const waterAt = (x, z) => H(x, z) < WL - .12 && !onBridge(x, z) && !onDock(x, z) ? (Math.hypot(x - POND.x, z - POND.z) < 7 ? 'p' : z > 41 ? 's' : 'r') : null;
// ---------- 布局 ----------
export const B = {  // 建筑：模型、位置、朝向、碰撞半宽
  home: { m: 'cottage', x: -44, z: -15, r: 0, hw: 3.2, hd: 3, door: [-44, -11.2] },
  shop: { m: 'shop', x: 4, z: -8, r: 0, hw: 3.5, hd: 2.8 }, post: { m: 'post', x: 15.5, z: -11.5, r: 0, hw: 3, hd: 2.5 }, inn: { m: 'inn', x: 30, z: -11.5, r: 0, hw: 6.6, hd: 3.6 }, clinic: { m: 'clinic', x: 45, z: -8, r: 0, hw: 3.1, hd: 2.7 },
  luo: { m: 'luo', x: 3, z: 15, r: 0, hw: 2.9, hd: 3.8 }, museum: { m: 'museum', x: 35, z: 15.5, r: 0, hw: 4.4, hd: 3.8 }, bai: { m: 'bai', x: 49, z: 14.5, r: 0, hw: 2.9, hd: 2.6 },
  school: { m: 'school', x: 61, z: -12, r: 0, hw: 4.2, hd: 2.9 }, smith: { m: 'smith', x: 4, z: -27, r: 0, hw: 3.3, hd: 2.7, ex: [-1.1, -27.3, 2, 2.2] }, qi: { m: 'qi', x: 35, z: -38, r: 0, hw: 2.4, hd: 2.4 },
  jiang: { m: 'jiang', x: -3, z: 36, r: 0, hw: 2.5, hd: 3 }, mill: { m: 'mill', x: -27, z: 27, r: .2, hw: 2, hd: 2 }, light: { m: 'lighthouse', x: 61, z: 45.5, r: 0, hw: 2.1, hd: 2.1 }
};
for (const k in B) { const b = B[k], m = P.m?.[b.m]; if (!b.door) b.door = [b.x, b.z + b.hd + 1]; }
export const ANCH = { plaza: [18, 3], bridge: [BR.x + 5.4, .2], bridge2: [BR.x + 5.8, 2], bench1: [12.5, -3.2], bench2: [23.5, -3.2], board: [10.4, 1], dock: [7, 50], dock2: [8.4, 54], beach: [22, 40], beach2: [38, 40], hill: [-33, -36], forest: [47, -34], mine: [22, -48], pier: [5, 44], tree: [26, 7], flowers: [54, 20], south: [18, 24], east: [55, -4], mill: [-24, 30], light: [56, 42], farm: [-40, -7], well: [-1.5, -2], inn: [27, -5], garden: [44, 21], smithy: [-.6, -24.3], fishst: [1.8, 39.5] };
export const blockers = [];           // {x,z,hw,hd} 静态矩形碰撞
export let hTex, sTex, sData; const SW = 640, SD = 520;
export const groundAt = (x, z) => { const i = cl(((x - W.x0) * 4) | 0, 0, SW - 1), j = cl(((z - W.z0) * 4) | 0, 0, SD - 1), o = (j * SW + i) * 4; return { path: sData[o], sand: sData[o + 1], stone: sData[o + 2] }; };
export function maskGrass(x, z, v) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const a = Math.round((x - W.x0) * 4) + i, b = Math.round((z - W.z0) * 4) + j; if (a >= 0 && b >= 0 && a < SW && b < SD) sData[(b * SW + a) * 4 + 3] = v; } sTex.needsUpdate = true; }
function paintSplat() {
  const c = document.createElement('canvas'); c.width = SW; c.height = SD; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, SW, SD); g.scale(4, 4); g.translate(80, 65); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
  const path = (w, ...p) => { g.strokeStyle = '#f00'; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i + 1 < p.length; i += 2) { const nx = i + 3 < p.length ? (p[i] + p[i + 2]) / 2 : p[i], ny = i + 3 < p.length ? (p[i + 1] + p[i + 3]) / 2 : p[i + 1]; g.quadraticCurveTo(p[i], p[i + 1], nx, ny); } g.stroke(); };
  g.filter = 'blur(1.6px)'; g.globalCompositeOperation = 'lighten';
  path(2.6, -44, -10.5, -42, -6, -34, 0, -24, 1.5, BR.x - 3, 1); path(3, BR.x + 3, 1, 2, .5, 18, 2, 34, .5, 48, -.5, 61, -6.5); path(2.8, 18, 2, 18.5, 14, 17.5, 24, 18, 34, 14, 41); path(2.4, 18, 2, 18, -6, 20, -20, 19, -34, 22, -48); path(2.2, 19, -23, 10, -23, 3.5, -23); path(2, 20, -35, 28, -34, 35, -34); path(2.5, 3, 21.5, 10, 23, 18, 23.5, 34, 22, 49, 19.5, 58, 25, 58, 38, 60, 42);
  path(1.8, 15.5, -8, 15.6, -3); path(1.8, 4, -4.5, 4, 0); path(2, 27, -7, 27, 0); path(1.8, 45, -4.5, 45, 0); path(1.8, 35, 19.5, 35, 22); path(1.9, 13, 39, 4, 40, -3, 40.5); path(2, -30, .5, -27, 12, -25, 27, -25, 31); path(1.7, -44, -9, -52, -9, -60, -9.5); path(1.6, -33, -1, -36, -18, -33, -34);
  g.fillStyle = '#00f'; g.beginPath(); g.arc(18, 2, 8.2, 0, 7); g.fill(); g.fillStyle = '#f00'; g.beginPath(); g.ellipse(-44, -9.8, 5, 2.4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, -48, 5, 3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-1, -23, 4, 2.4, 0, 0, 7); g.fill();
  g.filter = 'none'; const d = g.getImageData(0, 0, SW, SD).data; sData = new Uint8Array(d.length); sData.set(d);
  for (let j = 0; j < SD; j++) for (let i = 0; i < SW; i++) {
    const x = W.x0 + (i + .5) / 4, z = W.z0 + (j + .5) / 4, o = (j * SW + i) * 4, n = fbm(x * .5, z * .5); let r = sData[o], b = sData[o + 2]; if (b > 40) r = 0; sData[o] = r; const h = hTex.image.src[Math.min(260, Math.round((z - W.z0) * 2)) * 321 + Math.min(320, Math.round((x - W.x0) * 2))];
    const rd = Math.abs(x - riverX(z)), sand = Math.max(ss(38.5, 41.5, z + (n - .5) * 5 + 2.5 * Math.sin(x * .07) - (x > 50 ? 7 * ss(50, 56, x) * ss(74, 66, x) : 0)), h < -.12 ? 1 : 0, ss(4.6, 3.6, rd + (n - .5) * 1.6) * .0); sData[o + 1] = Math.max(sand * 255, 0);
    let gm = 255 * (1 - Math.max(r / 255 * 1.7, b / 255 * 2, sand * 1.6)); if (h > 2.2 || h < -.1) gm = 0; for (const k in B) { const q = B[k]; if (Math.abs(x - q.x) < q.hw + .1 && Math.abs(z - q.z) < q.hd + .1) gm = 0; } sData[o + 3] = cl(gm, 0, 255);
  }
  sTex = new T.DataTexture(sData, SW, SD, T.RGBAFormat); sTex.magFilter = sTex.minFilter = T.LinearFilter; sTex.needsUpdate = true; U.sTex.value = sTex;
}
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3)*.15;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=i+g;vec2 o=vec2(h21(q),h21(q+17.))*.75+.12;float d=length(g+o-f);if(d<a){b=a;a=d;id=q;}else if(d<b)b=d;}return vec3(a,b-a,h21(id));}`;
export let ground, water, grass; const RAIN = { value: 0 };
export function buildTerrain() {
  const src = new Float32Array(321 * 261), hf = new Uint16Array(321 * 261); for (let j = 0; j < 261; j++) for (let i = 0; i < 321; i++) { const h = H(W.x0 + i / 2, W.z0 + j / 2); src[j * 321 + i] = h; hf[j * 321 + i] = T.DataUtils.toHalfFloat(h); }
  hTex = new T.DataTexture(hf, 321, 261, T.RedFormat, T.HalfFloatType); hTex.magFilter = hTex.minFilter = T.LinearFilter; hTex.needsUpdate = true; hTex.image.src = src; U.hTex.value = hTex; paintSplat();
  const nx = 275, nz = 250, g = new T.PlaneGeometry(220, 200, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new T.MeshLambertMaterial(); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, bendUniforms, { sT: U.sTex, gA: U.grassA, gB: U.grassB, uSnow: U.snow, uWet: U.wet, uT: U.t, uRain: RAIN });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vN0=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vN0;uniform sampler2D sT;uniform vec3 gA,gB;uniform float uSnow,uWet,uT,uRain;' + NOISE).replace('#include <map_fragment>', `
      vec2 w=vP.xz;vec2 uv=(w-vec2(-80.,-65.))/vec2(160.,130.);vec2 wob=(vec2(vn(w*1.6),vn(w*1.6+31.))-.5)*.9;vec4 sp=texture2D(sT,uv+wob/vec2(160.,130.));sp.a=1.;
      float n=fb(w*.12),n2=fb(w*.9);vec3 c=mix(gA,gB,smoothstep(.32,.68,n));c*=.93+.14*n2;
      vec3 sand=mix(vec3(.80,.66,.42),vec3(.90,.78,.55),n2);sand*=.97+.04*sin(w.y*5.+n*14.);
      vec3 v=vor(w*1.25);vec3 dirt=mix(vec3(.50,.345,.19),vec3(.61,.44,.26),n2);dirt=mix(dirt,vec3(.62,.52,.38)*(.85+.3*v.z),smoothstep(.30,.24,v.x)*step(.45,v.z)*.8);
      vec3 q=vor(w*1.05+vec2(3.));vec3 st=mix(vec3(.50,.45,.38),vec3(.66,.60,.50),q.z)*(.94+.12*n2);st=mix(vec3(.36,.36,.24),st,smoothstep(.03,.13,q.y));
      float k=smoothstep(.38,.62,sp.g);c=mix(c,sand,k);float pr=smoothstep(.40,.56,sp.r);c=mix(c,c*.72,smoothstep(.22,.45,sp.r)*(1.-pr)*.6);c=mix(c,dirt,pr);float ps=smoothstep(.42,.52,sp.b);c=mix(c,st,ps);
      float sl=1.-smoothstep(.62,.80,normalize(vN0).y);vec3 rk=mix(vec3(.36,.33,.32),vec3(.56,.52,.48),fb(vec2(w.x*.7+w.y*.3,vP.y*1.6)))*(.85+.3*vn(vec2(w.x*.5+w.y*.5,vP.y*5.)));c=mix(c,rk,sl);
      float uw=smoothstep(-.25,-.55,vP.y);c=mix(c,vec3(.55,.50,.34)*(.8+.4*n2),uw);
      float sn=uSnow*(1.-uw)*(1.-sl*.85);c=mix(c,vec3(.83,.89,.97)*(.95+.07*n2),sn*(1.-.72*max(pr,ps))*(1.-k*.25));
      c*=1.-uWet*.24*(1.-uSnow);if(uRain>.0){vec2 rc=w*2.2;vec2 ri=floor(rc);float rt=fract(uT*1.3+h21(ri)*7.);float rd=length(fract(rc)-.5-.25*(vec2(h21(ri+3.),h21(ri+9.))-.5));c+=uRain*max(pr,ps)*.16*smoothstep(.05,.0,abs(rd-rt*.42))*(1.-rt);}
      diffuseColor.rgb=c;`);
  };
  ground = new T.Mesh(g, m); ground.receiveShadow = true; out.add(ground);
  // 水
  const wg = new T.PlaneGeometry(220, 200, 150, 140); wg.rotateX(-Math.PI / 2);
  const wm = new T.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...bendUniforms, hT: U.hTex, uT: U.t, sky: U.skyC, sunC: U.sunC, sunD: U.sunD, night: U.night, uSnow: U.snow, uRain: RAIN },
    vertexShader: `#include <common>\n#include <fog_pars_vertex>\nvarying vec3 vW;varying vec3 vV;void main(){vec3 transformed=position;transformed.y=${WL.toFixed(2)};vW=transformed;vV=cameraPosition-vW;#include <project_vertex>\n#include <fog_vertex>\n}`.replace(/;#include/g, ';\n#include'),
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vW;varying vec3 vV;uniform sampler2D hT;uniform float uT,night,uSnow,uRain;uniform vec3 sky,sunC,sunD;${NOISE}
    void main(){vec2 w=vW.xz;vec2 uv=(w-vec2(-80.,-65.)+.25)/vec2(160.5,130.5);float h=texture2D(hT,uv).r;float dep=vW.y-h;if(dep<-.05)discard;float sea=smoothstep(38.,46.,w.y);vec2 fl=mix(vec2(.0,.55),vec2(.12,.16),sea)*uT;
     float a=vn(w*.85+vec2(0.,-fl.y*2.)+vec2(fl.x,0.)),b=vn(w*1.9-vec2(uT*.22,fl.y*2.6)),c=vn(w*4.2+vec2(uT*.3,-fl.y*3.));vec3 n=normalize(vec3((a-.5)*.5+(b-.5)*.35+(c-.5)*.12,1.,(b-.5)*.4+(a-.5)*.4));
     vec3 V=normalize(vV);float fr=pow(1.-max(dot(n,V),0.),4.);float d=smoothstep(0.,1.7,dep);vec3 shal=vec3(.30,.66,.62),deep=mix(vec3(.09,.38,.47),vec3(.06,.33,.52),sea);vec3 col=mix(shal,deep,d);col*=mix(1.,.30,night);
     col=mix(col,sky,fr*.55+.10);float cau=pow(max(0.,1.-abs(a-b)*5.),3.)*(1.-d)*.22;col+=cau*sunC*(1.-night);
     vec3 hv=normalize(sunD+V);float sp=pow(max(dot(n,hv),0.),220.)*1.6+step(.97,b*c*1.5)*.16*smoothstep(.3,1.,dot(sunD,vec3(0,1,0)));col+=sunC*sp*(1.-night*.6);
     float wv=sin(dep*9.-uT*1.5+a*5.)*.5+.5;float foam=smoothstep(.30,.0,dep+(.5-b)*.22)*.9+smoothstep(.75,.0,dep)*step(.90,wv*(.6+.55*c))*.5*mix(.35,1.,sea);foam=clamp(foam,0.,1.);col=mix(col,mix(vec3(.95,.99,1.),vec3(.35,.45,.6),night),foam*.8);
     if(uRain>0.){vec2 rc=w*1.7;vec2 ri=floor(rc);float rt=fract(uT*1.2+h21(ri)*7.);float rd=length(fract(rc)-.5);col+=uRain*.22*smoothstep(.06,.0,abs(rd-rt*.45))*(1.-rt);}
     gl_FragColor=vec4(col,mix(.62,.93,d)+foam*.3);\n#include <fog_fragment>\n}` });
  water = new T.Mesh(wg, wm); water.renderOrder = 2; out.add(water);
  buildGrass();
}
// 翻过的地不长草：一米一格的遮罩
const soilMask = new T.DataTexture(new Uint8Array(160 * 130 * 4), 160, 130); soilMask.needsUpdate = true;
export function setSoil(keys) { const d = soilMask.image.data; d.fill(0); for (const k of keys) { const [x, z] = k.split(',').map(Number), i = ((z + 65) * 160 + x + 80) * 4; if (i >= 0 && i < d.length) d[i] = 255; } soilMask.needsUpdate = true; }
function buildGrass() {
  const N = Math.round(26000 * Q.grass), S = 42, g = new T.InstancedBufferGeometry(); const v = [], ix = []; let r = rng(5);
  for (let b = 0; b < 4; b++) { const a = r() * 6.28, x = (r() - .5) * .34, z = (r() - .5) * .34, h = .75 + r() * .5, w = .045, l = (r() - .5) * .28, o = v.length / 4, c = Math.cos(a), s = Math.sin(a); v.push(x - c * w, 0, z - s * w, 0, x + c * w, 0, z + s * w, 0, x + l * .4 - c * w * .7, h * .55, z - s * w * .7, .55, x + l * .4 + c * w * .7, h * .55, z + s * w * .7, .55, x + l, h, z + l * .3, 1); ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  g.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Float32Array(v), 4), 4, 0)); g.setIndex(ix); const of = new Float32Array(N * 4); r = rng(9); for (let i = 0; i < N; i++) { of[i * 4] = r() * S; of[i * 4 + 1] = r() * S; of[i * 4 + 2] = r() * 6.28; of[i * 4 + 3] = r(); } g.setAttribute('of', new T.InstancedBufferAttribute(of, 4)); g.instanceCount = N;
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, bendUniforms, { uT: U.t, uWind: U.wind, hT: U.hTex, sT: U.sTex, uPl: U.pl, gA: U.grassA, gB: U.grassB, uSnow: U.snow, uWet: U.wet, uC: U.gc, mT: { value: soilMask } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 of;uniform float uT,uWind,uSnow;uniform sampler2D hT,sT,mT;uniform vec3 uPl,uC;varying float vH;varying vec2 vXZ;varying float vR;' + NOISE).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', `
      vec2 b=of.xy+floor((uC.xz-of.xy)/${S}.+.5)*${S}.;vec2 uv=(b-vec2(-80.,-65.))/vec2(160.,130.);vec4 sp=texture2D(sT,uv);float ty=texture2D(hT,(b-vec2(-80.,-65.)+.25)/vec2(160.5,130.5)).r;
      float cl=fb(b*.35);float sc=smoothstep(.35,.95,sp.a)*(.35+.75*smoothstep(.3,.7,cl))*(.7+.6*of.w)*.40*(1.-uSnow*.45);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)sc=0.;if(texture2D(mT,uv).r>.5)sc=0.;float ed=length((b-uC.xz)/${S / 2}.);sc*=smoothstep(1.,.86,ed);
      float cs=cos(of.z),sn=sin(of.z);vec3 q=vec3(position.x*cs-position.z*sn,position.y,position.x*sn+position.z*cs);float w0=position.y;vH=w0;vR=of.w;q*=vec3(sc*1.9+.2*step(.01,sc),sc,sc*1.9+.2*step(.01,sc));
      float wa=vn(b*.12-vec2(uT*.55,uT*.2))*1.3-.35+.18*sin(uT*3.+b.x*2.+b.y);q.xz+=vec2(wa,wa*.5)*w0*w0*sc*.55*uWind;vec2 dd=b-uPl.xz;float dl=length(dd);float ps=max(0.,.75-dl)*w0;q.xz+=normalize(dd+.001)*ps*.55;q.y*=1.-ps*.7;
      vec3 transformed=vec3(b.x+q.x,ty+q.y-.02,b.y+q.z);if(sc<.03)transformed=vec3(0.,-99.,0.);vXZ=b;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;varying vec2 vXZ;varying float vR;uniform vec3 gA,gB;uniform float uSnow,uWet;' + NOISE).replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>', `float n=fb(vXZ*.12);vec3 c=mix(gA,gB,smoothstep(.32,.68,n));c*=mix(.80,1.24,vH)*(.92+.16*vR);c=mix(c,vec3(.9,.94,1.),uSnow*smoothstep(.15,.7,vH)*.85);diffuseColor.rgb=c*(1.-uWet*.2*(1.-uSnow));`);
  };
  U.gc.value = new T.Vector3(); grass = new T.Mesh(g, m); grass.frustumCulled = false; grass.receiveShadow = true; out.add(grass);
}
// ---------- 粒子 ----------
export const FX = (() => {
  const N = 700, a = new Float32Array(N * 4), c = new Float32Array(N * 4), k = new Float32Array(N * 2), L = []; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new T.InstancedBufferAttribute(a, 4), C = new T.InstancedBufferAttribute(c, 4), K = new T.InstancedBufferAttribute(k, 2); g.setAttribute('ps', A); g.setAttribute('co', C); g.setAttribute('kd', K);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...bendUniforms }, vertexShader: `#include <common>\nattribute vec4 ps,co;attribute vec2 kd;varying vec2 v;varying vec4 vC;varying float vK;void main(){v=position.xy;vC=co;vK=kd.x;float s=sin(kd.y),c=cos(kd.y);vec2 q=vec2(v.x*c-v.y*s,v.x*s+v.y*c)*ps.w;vec4 mv=viewMatrix*vec4(ps.xyz,1.);float bd=max(0.,-mv.z-uBend0);mv.xyz-=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*bd*bd*uBend;mv.xy+=q;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec2 v;varying vec4 vC;varying float vK;void main(){float r=length(v),a;if(vK<.5)a=smoothstep(1.,.15,r);else if(vK<1.5)a=smoothstep(1.,.85,r);else if(vK<2.5){vec2 p=v;a=smoothstep(.06,-.02,length(vec2(p.x*1.9,p.y))-.9);}else if(vK<3.5){vec2 p=v*1.15;p.y-=.15;float x=abs(p.x);a=smoothstep(.05,-.05,length(vec2(p.x,p.y-.62*sqrt(x)))-.72);}else if(vK<4.5){float s=max(0.,1.-abs(v.x)*5.)*max(0.,1.-abs(v.y))+max(0.,1.-abs(v.y)*5.)*max(0.,1.-abs(v.x));a=min(1.,s*1.4);}else a=smoothstep(.12,.0,abs(r-.85));if(a*vC.a<.01)discard;gl_FragColor=vec4(vC.rgb,a*vC.a);}` });
  const M = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 6;
  return { mesh: M, L, add(o) { if (L.length < N) L.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: .1, s1: null, c: [1, 1, 1], a: 1, k: 0, t: 0, life: 1, r: 0, vr: 0, drag: 0 }, o)); },
    burst(n, f) { for (let i = 0; i < n; i++) this.add(f(i, Math.random)); },
    tick(dt) { let n = 0; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.life) { L[i] = L[L.length - 1]; L.pop(); continue; } } for (const p of L) { const u = p.t / p.life; p.vy -= p.g * dt; const d = 1 - p.drag * dt; p.vx *= d; p.vz *= d; if (p.sway) { p.vx += Math.sin(p.t * 2 + p.r) * p.sway * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -.3; p.vx *= .6; p.vz *= .6; } p.r += p.vr * dt; const o = n * 4; a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = p.s1 === null ? p.s : p.s + (p.s1 - p.s) * u; c[o] = p.c[0]; c[o + 1] = p.c[1]; c[o + 2] = p.c[2]; c[o + 3] = p.a * (p.in ? Math.min(1, u / p.in) : 1) * (1 - u ** 2.2); k[n * 2] = p.k; k[n * 2 + 1] = p.r; n++; } g.instanceCount = n; A.needsUpdate = C.needsUpdate = K.needsUpdate = true; M.visible = n > 0; } };
})();
// 雨雪
export const rainFX = (() => { const N = 1500, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) o[i] = Math.random(); g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = N;
  const u = { uT: U.t, uC: { value: new T.Vector3() }, snow: { value: 0 }, op: { value: 0 }, R: { value: new T.Vector3() } }; const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec4 o;uniform float uT,snow;uniform vec3 uC,R;varying float a;varying vec2 v;void main(){vec3 b=vec3(o.x*34.,0.,o.y*34.);float sp=mix(17.,1.7,snow)*(.8+.4*o.w);float y=mod(o.z*15.-uT*sp,15.);b.xz=b.xz+floor((uC.xz-b.xz)/34.+.5)*34.;vec3 p=vec3(b.x,uC.y+y-1.,b.z);p.x+=mix(y*.10,sin(uT*.9+o.w*20.)*.6,snow);p.z+=snow*cos(uT*.7+o.z*20.)*.5;v=position.xy;a=smoothstep(0.,1.,y)*(.5+.5*o.w);p+=snow>.5?R*position.x*.055+vec3(0.,1.,0.)*(position.y*2.-1.)*.055:R*position.x*.011+vec3(-.10,1.,0.)*position.y*.62;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform float snow,op;varying float a;varying vec2 v;void main(){float k=snow>.5?smoothstep(1.,.3,length(vec2(v.x,v.y*2.-1.))):v.y*.5;gl_FragColor=vec4(mix(vec3(.72,.84,.95),vec3(1.),snow),k*a*op);}` }); const M = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 7; M.visible = false; return { mesh: M, u }; })();
// 夜灯光晕
export let glows; const glowL = [];
export function addGlow(x, y, z, s = 1.6, c = [1, .62, .26]) { glowL.push([x, y, z, s, c]); }
export const glowList = () => glowL.slice();
export function clearGlow() { glowL.length = 0; }
export function buildGlows(parent) { if (glows) { glows.parent?.remove(glows); glows.geometry.dispose(); } const n = glowL.length, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const p = new Float32Array(n * 4), c = new Float32Array(n * 3); glowL.forEach((l, i) => { p.set(l.slice(0, 4), i * 4); c.set(l[4], i * 3); }); g.setAttribute('ps', new T.InstancedBufferAttribute(p, 4)); g.setAttribute('co', new T.InstancedBufferAttribute(c, 3)); g.instanceCount = n;
  glows = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...bendUniforms, gl: U.glow, uT: U.t }, vertexShader: `#include <common>\nattribute vec4 ps;attribute vec3 co;varying vec2 v;varying vec3 c;uniform float uT;void main(){v=position.xy;c=co;vec4 mv=viewMatrix*vec4(ps.xyz,1.);float bd=max(0.,-mv.z-uBend0);mv.xyz-=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*bd*bd*uBend;mv.xy+=v*ps.w*(1.+.05*sin(uT*3.+ps.x*9.));mv.z+=.4;gl_Position=projectionMatrix*mv;}`, fragmentShader: `varying vec2 v;varying vec3 c;uniform float gl;void main(){float r=length(v);gl_FragColor=vec4(c*gl*(pow(max(0.,1.-r),2.4)*.62),1.);}` })); glows.frustumCulled = false; glows.renderOrder = 5; parent.add(glows); }
// ---------- 天光 ----------
const SKY = [[5, '#27345a', '#8fa4d8', .45, '#7b8fc4', .75, 1], [6, '#f3b98c', '#ffc48a', 1.5, '#cfc3dc', 1.0, .6], [7.5, '#d8e6e6', '#ffe2b0', 2.5, '#dbe8f2', 1.35, .1], [11, '#c4e4ee', '#fff4de', 3.0, '#dcefff', 1.55, 0], [15, '#cbe6ea', '#fff0d0', 2.95, '#dcecf8', 1.5, 0], [17.3, '#f6d09a', '#ffc781', 2.5, '#e2d3d0', 1.3, .15], [18.6, '#e48f6d', '#ff9358', 1.65, '#b9a4c8', 1.1, .6], [20, '#3c4878', '#8c9fe0', .7, '#7f8fc8', .95, 1], [26, '#1c2747', '#8398dc', .5, '#6c80be', .85, 1]];
const cA = new T.Color(), cB = new T.Color(), lerpC = (t, a, b, k) => t.copy(cA.set(a)).lerp(cB.set(b), k);
export const env = { season: 0, wx: 'sun', wet: 0, inside: 0 };
const SEAS = [ // grassA grassB leafA B C pine 色调
  ['#699a48', '#8fb45f', '#8dc14b', '#f3a9bd', '#a6cc5b', '#4d8650', [1.01, 1.01, .985]], ['#5b9242', '#7fab50', '#5fa23a', '#4d8f3a', '#7bb548', '#3f7a48', [1.02, 1.01, .96]], ['#a9a045', '#c9b050', '#e0862f', '#cf4f2c', '#efb53a', '#567c46', [1.05, 1., .93]], ['#8f9b6c', '#a8ad80', '#9aa08a', '#8d9482', '#b0ad94', '#4f7a63', [.97, 1., 1.06]]];
export function setSeason(s) { env.season = s; const q = SEAS[s]; U.grassA.value.set(q[0]); U.grassB.value.set(q[1]); U.leafA.value.set(q[2]); U.leafB.value.set(q[3]); U.leafC.value.set(q[4]); U.pine.value.set(q[5]); U.snow.value = s === 3 ? 1 : 0; }
export function light(h, px, pz, dt) {   // h 6..26
  let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++; const a = SKY[i], b = SKY[i + 1], k = cl((h - a[0]) / (b[0] - a[0]), 0, 1), rain = env.wx === 'rain' || env.wx === 'storm' ? 1 : env.wx === 'snow' ? .6 : 0; env.rk = env.rk === undefined ? rain : env.rk + (rain - env.rk) * Math.min(1, dt * .8); const rk = env.rk;
  lerpC(scene.fog.color, a[1], b[1], k); scene.fog.color.lerp(cA.set(h > 19.5 || h < 5.5 ? '#2a3554' : '#a9b9c0'), rk * .75); scene.background = scene.fog.color; U.skyC.value.copy(scene.fog.color);
  lerpC(sun.color, a[2], b[2], k); sun.intensity = (a[3] + (b[3] - a[3]) * k) * (1 - rk * .62); lerpC(hemi.color, a[4], b[4], k); hemi.intensity = (a[5] + (b[5] - a[5]) * k) * (1 + rk * .12); hemi.groundColor.set(env.season === 3 ? '#b9c4d6' : '#b8a276'); const nt = a[6] + (b[6] - a[6]) * k; U.night.value = nt; U.glow.value = Math.min(1, nt * 1.15 + rk * .22); U.sunC.value.copy(sun.color);
  const day = h < 19.3 && h > 5.4, t = day ? cl((h - 5.5) / 13.8, .04, .96) : .36, ang = Math.PI * t, sx = Math.cos(ang) * .85, sy = Math.sin(ang) * .85 + .32, sz = .55; const S = 1.5; const cx = Math.round(px / S) * S, cz = Math.round(pz / S) * S; U.sunD.value.set(sx, sy, sz).normalize(); sun.position.set(cx + U.sunD.value.x * 44, U.sunD.value.y * 44, cz + U.sunD.value.z * 44); sun.target.position.set(cx, 0, cz);
  env.wet += ((rk > .5 && env.wx !== 'snow' ? 1 : 0) - env.wet) * Math.min(1, dt * .25); U.wet.value = env.wet; RAIN.value = env.wx === 'snow' ? 0 : rk; U.wind.value = env.wx === 'storm' ? 2.4 : rk > .5 ? 1.5 : 1;
  const g = SEAS[env.season][6], n = nt * .5; grade.tint.value.setRGB(g[0] * (1 - n * .10), g[1] * (1 - n * .05), g[2] * (1 + n * .14)); grade.sat.value = 1.04 - rk * .16; grade.vig.value = .26 + nt * .18; const f = scene.fog; f.near = 30 - rk * 8; f.far = 92 - rk * 22;
  rainFX.mesh.visible = rk > .05 && !env.inside; rainFX.u.op.value = rk * (env.wx === 'snow' ? 1.4 : .8); rainFX.u.snow.value = env.season === 3 ? 1 : 0; rainFX.u.uC.value.set(px, 0, pz); rainFX.u.R.value.setFromMatrixColumn(camera.matrixWorld, 0);
}
// ---------- 固定布景 ----------
export const houses = {}, smokes = [], townTrees = []; export let sails, statics;
export function placeHouse(k, state) { // state: 1 完好 0 破败
  const b = B[k]; if (houses[k]) { out.remove(houses[k]); } let n = b.m; const ruined = !state && P.m[n + '_r']; if (ruined) n += '_r'; let m; if (!state && !ruined && ['inn', 'mill', 'lighthouse'].includes(b.m)) { m = mesh(n, { g: merge([{ n, c: [.5, .52, .5] }]) }); } else m = mesh(n); m.position.set(b.x, H(b.x, b.z), b.z); m.rotation.y = b.r; out.add(m); houses[k] = m; if (b.m === 'mill') { sails = mesh('mill_b'); const h = P.m.mill.m?.hub || [0, 5.5, 1.8]; sails.position.set(b.x + Math.sin(b.r) * h[2], h[1], b.z + Math.cos(b.r) * h[2]); sails.rotation.y = b.r; if (houses.sail) out.remove(houses.sail); houses.sail = sails; out.add(sails); sails.userData.on = state; }
}
export const chimney = k => { const b = B[k], m = P.m[b.m].m?.smoke, y = H(b.x, b.z); if (k === 'home') return [b.x - 1.35, y + 5.0, b.z - .2]; if (k === 'inn') return [b.x - 2.3, y + 9.1, b.z - .9]; return m ? [b.x + m[0], y + m[1], b.z + m[2]] : [b.x, y + 6, b.z]; };
function chunk(n, L, o = {}) { const C = {}; for (const l of L) (C[Math.floor(l.x / 26) + '_' + Math.floor(l.z / 26)] ||= []).push(l); return Object.values(C).map(c => { const m = inst(n, c, o); if (m.boundingSphere) m.boundingSphere.radius += 3; out.add(m); return m; }); }
export function buildTown() {
  const L = [], r = rng(77), put = (n, x, z, o = {}) => { L.push({ n, x, y: (o.y ?? H(x, z)), z, r: o.r || 0, s: o.s || 1, c: o.c }); if (o.b) blockers.push({ x, z, hw: o.b[0], hd: o.b[1] ?? o.b[0] }); };
  put('fountain', 18, 2, { b: [2.05], c: [.95, 1.0, 1.12] }); put('well', -2.6, -3.6, { b: [.85] }); addGlow(18, .8, 2, 2, [.25, .5, .6]); put('board', 9.6, -1.2, { b: [1, .25] });
  for (const [x, z, a] of [[12.4, -4.4, 0], [23.6, -4.4, 0], [12.2, 8.2, Math.PI], [23.8, 8.2, Math.PI], [40, .9 + 2, Math.PI], [2.5, 41.8, .2]]) put('bench', x, z, { r: a, b: [.8, .35] });
  const lamp = (x, z, a = 0) => { put('lamp', x, z, { r: a, b: [.15] }); addGlow(x + .45 * Math.cos(a), H(x, z) + 1.85, z - .45 * Math.sin(a), 1.9); }; for (const q of [[-6, -1.6], [0, 2.6], [10, 7], [26, 7, 3.14], [10, -5.4], [26.2, -4], [38, -2], [52, -3.4], [20.8, 14], [15.6, 20.6], [20.4, 28], [27, 24.6], [42, 23.4], [16.6, 36], [2, 42], [9, 24.8], [21.8, -14], [16.8, -28], [23.8, -42], [30, -32.4], [-1.4, -20.6], [57, 32], [-21, 3.4], [-38, -5.8]]) lamp(...q);
  put('fishstall', 1.8, 38, { b: [1.3, .8] }); put('boat', 10.6, 52, { y: -.5, r: 1.5 }); put('boat', 25, 43.5, { y: -.05, r: .7, b: [1.3, .8] }); put('mine', 22, -51.2, { b: [2.6, .6], y: H(22, -49) }); put('cart', 25.5, -47.5, { r: .5, b: [.6] }); put('crate_a', 7.9, -5.2, { b: [.4] }); put('crate_c', 8.7, -5.6, { b: [.4] }); put('barrel', 1, -4.6, { b: [.4] }); put('stallcart', 26, 20.2, { r: .3, b: [1.2, .8] }); put('barrel', 23.7, -7.2, { b: [.4] }); put('barrel_a', 24.5, -7.4, { b: [.4] }); put('anvil', 1.2, -23.2, { r: .4, b: [.45] }); put('hay', -31.5, 24.5, { b: [.9] }); put('log', 6.8, 19.6, { r: 1.2, b: [.4, .9] }); put('crate', 7, 17.2, { b: [.5] }); put('stump', 6.8, 14.6, { b: [.4] });
  put('sign', BR.x - 5, -1, { b: [.15] }); put('sign', 19.8, -31.6, { b: [.15] }); put('sign', 21, 31.5, { b: [.15] });
  put('bridge', BR.x, 1, { y: .02 }); for (let z = DOCK.z0; z < DOCK.z1; z++) { put('dock', DOCK.x, z + .5, { y: .12 }); if (z % 3 === 0) for (const s of [-1, 1]) put('dockpost', DOCK.x + s, z + .5, { y: 0 }); } for (const s of [-1, 1]) { put('dock', DOCK.x + s * 2, 53.5, { y: .12 }); put('dock', DOCK.x + s * 2, 54.5, { y: .12 }); put('dock', DOCK.x + s * 2, 55.5, { y: .12 }); put('dockpost', DOCK.x + s * 3, 55.8, { y: 0 }); }
  blockers.push({ x: BR.x, z: BR.z - 1.45, hw: 4.2, hd: .22 }, { x: BR.x, z: BR.z + 1.45, hw: 4.2, hd: .22 });
  const fen = (n, x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), k = Math.round(d); for (let i = 0; i < k; i++) { const t = (i + .5) / k; put(n, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { r: Math.atan2(-(z1 - z0), x1 - x0) }); } blockers.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2 + .12, hd: Math.abs(z1 - z0) / 2 + .12 }); };
  fen('fence_w', 46, 18.2, 47.6, 18.2); fen('fence_w', 50.6, 18.2, 53.4, 18.2); fen('fence_w', 53.4, 12, 53.4, 18.2); fen('fence_s', 56.4, -7.6, 59.2, -7.6); fen('fence_s', 63, -7.6, 66, -7.6); fen('fence_w', 40.8, -4, 43.4, -4); fen('fence_w', 46.8, -4, 49.6, -4);
  // 农场围栏
  fen('fence', -70, -19.5, -48.5, -19.5); fen('fence', -39.5, -19.5, -26, -19.5); fen('fence', -26, -19.5, -26, -1.5); fen('fence', -26, 3.5, -26, 21); fen('fence', -70, 21.5, -30, 21.5);
  // 花坛
  const fl = ['flowerA', 'flowerB', 'flowerA1', 'flowerB1', 'clover'].filter(n => P.m[n]); const FL = []; const bed = (x, z, w, d, n) => { for (let i = 0; i < n; i++) { const a = x + (r() - .5) * w, b = z + (r() - .5) * d; FL.push({ n: fl[r() * fl.length | 0], x: a, y: H(a, b), z: b, r: r() * 6, s: .9 + r() * .6 }); } };
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + .26; if (Math.abs(Math.sin(a)) < .3 || Math.abs(Math.cos(a)) < .3) continue; bed(18 + Math.cos(a) * 9.2, 2 + Math.sin(a) * 9.2, 2, 2, 7); } bed(50, 20, 5, 1.6, 14); bed(-44, -7, 0, 0, 0); bed(-48.5, -11, 1.4, 2.4, 9); bed(-39.8, -11, 1.4, 2.4, 9); bed(8, -3.6, 2, 1, 6); bed(41.5, -3.4, 2, .8, 6); bed(48.5, -3.4, 2, .8, 6); for (let i = 0; i < 70; i++) { const x = -70 + r() * 142, z = -46 + r() * 84; const g = groundAt(x, z); if (g.path + g.stone + g.sand < 40 && H(x, z) > -.1 && H(x, z) < 1.5 && !(x < -27 && z > -8 && z < 21)) bed(x, z, 1.6, 1.6, 4); }
  // 镇上的树（不可砍）
  const TR = [[-7, -8], [10, -13.5], [21.5, -15], [38.8, -11], [52.5, -12], [55, -1.5], [68, -6], [26.5, 9.5], [8.5, 11], [10.4, 18.5], [27.5, 15.5], [41.8, 17], [57, 12], [22.6, 19.6], [13.4, 28.5], [24, 31], [34, 28], [46, 27.5], [64, 20], [68, 8], [-8, 12], [-7.6, 21], [-8.4, 28], [6.6, 30], [-3, -14], [10.5, -20], [-9, -33], [28, -24], [40, -22], [66, 30], [70, -20], [-20.6, -7], [-21, 12], [-22.4, 20], [-68, 25.5], [-58, 26.5], [-45, 28], [-36, 33], [-62, 34], [-50, 35.5], [-72, -2], [-72.4, 6]];
  const byN = {}; TR.forEach(([x, z], i) => { const n = ['tree1', 'tree3', 'tree1', 'tree2'][i % 4], s = .92 + r() * .3; (byN[n] ||= []).push({ x, z, y: H(x, z) - .05, r: r() * 6.28, s }); blockers.push({ x, z, hw: .42, hd: .42 }); townTrees.push([x, z]); });
  for (let i = 0; i < 150; i++) { let x, z; if (i < 80) { x = -78 + r() * 156; z = -66 - r() * 14 + 6; } else if (i < 115) { x = -79 - r() * 12; z = -60 + r() * 95; } else { x = 79 + r() * 12; z = -60 + r() * 95; } if (Math.abs(x - riverX(z)) < 5) continue; const n = r() < .6 ? 'pine1' : 'pine2'; (byN[n] ||= []).push({ x, z, y: H(x, z) - .2, r: r() * 6.28, s: .9 + r() * .6 }); }
  for (const n in byN) chunk(n, byN[n]);
  const rk = { rock1: [], rock2: [], rock3: [] }; for (const [x, z, s] of [[66, 48, 2.2], [57, 49, 1.8], [63.5, 51, 2.4], [55, 46, 1.2], [68, 44.5, 1.6], [-20, 44, 1.6], [-26, 46, 2], [30, 48, 1.4], [44, 46.5, 1.7], [14, -52.5, 2], [30, -52.6, 2.2], [33, -50.5, 1.3], [-11, -44, 1.4], [-20, -42, 1.2]]) { rk['rock' + (1 + (r() * 3 | 0))].push({ x, z, y: H(x, z) - .1, s, r: r() * 6 }); blockers.push({ x, z, hw: s * .55, hd: s * .55 }); } for (const n in rk) if (rk[n].length) out.add(inst(n, rk[n], { cull: false }));
  const bs = { bush1: [], bush2: [] }; for (let i = 0; i < 46; i++) { const x = -74 + r() * 148, z = -46 + r() * 84, g = groundAt(x, z), h = H(x, z); if (g.path + g.stone + g.sand > 20 || h < -.05 || h > 1.6 || x < -26 && z > -20 && z < 22) continue; let bad = 0; for (const k in B) if (Math.abs(x - B[k].x) < B[k].hw + 1 && Math.abs(z - B[k].z) < B[k].hd + 1.6) bad = 1; if (bad) continue; bs[r() < .5 ? 'bush1' : 'bush2'].push({ x, z, y: h - .03, s: .8 + r() * .7, r: r() * 6 }); blockers.push({ x, z, hw: .35, hd: .35 }); } for (const n in bs) chunk(n, bs[n]);
  const by2 = {}; FL.forEach(f => (by2[f.n] ||= []).push(f)); out.flowers = []; for (const n in by2) out.flowers.push(...chunk(n, by2[n], { cast: false }));
  // 分区合并
  const ch = {}; for (const l of L) (ch[(Math.floor(l.x / 40)) + ',' + Math.floor(l.z / 40)] ||= []).push(l); for (const k in ch) { const m = mesh('', { g: merge(ch[k]) }); out.add(m); }
  for (const k in B) { const b = B[k]; blockers.push({ x: b.x, z: b.z, hw: b.hw, hd: b.hd }); if (b.ex) blockers.push({ x: b.ex[0], z: b.ex[1], hw: b.ex[2], hd: b.ex[3] }); }
}
// 节日布置
export const festG = new T.Group();
export function festDecor(on) { festG.clear(); if (!on) return; const L = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = 18 + Math.cos(a) * 8.6, z = 2 + Math.sin(a) * 8.6; L.push({ n: 'redlantern', x, y: 3.1 + .25 * Math.sin(i * 1.7), z, s: 1.3 }); } for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785; L.push({ n: 'sign', x: 18 + Math.cos(a) * 8.6, y: -99, z: 0 }); } for (const x of [12.5, 15.2, 20.8, 23.5]) L.push({ n: 'table', x, y: 0, z: 6.4, s: 1 }); const T0 = [12.5, 15.2, 20.8, 23.5], FD = [['f_apple', 1.6], ['f_orange', 1.6], ['f_peach', 1.6], ['c_pumpkin4', .55], ['c_cabbage4', .6], ['jar', .5], ['pot', .5], ['f_cherry', 1.5], ['vase2', .5]].filter(f => P.m[f[0]]); T0.forEach((x, i) => { for (let j = 0; j < 7; j++) { const f = FD[(i * 5 + j * 2) % FD.length]; L.push({ n: f[0], x: x - 1.02 + j * .34, y: .73, z: 6.4 + ((j % 2) - .5) * .4, s: f[1], r: j }); } }); festG.add(mesh('', { g: merge(L.filter(l => l.y > -50)) })); const pts = []; for (let i = 0; i < 17; i++) { const a = i / 16 * 6.283; pts.push(new T.Vector3(18 + Math.cos(a) * 8.6, 3.5 + .25 * Math.sin(i * 1.7), 2 + Math.sin(a) * 8.6)); if (i < 16) { const b = (i + .5) / 16 * 6.283; pts.push(new T.Vector3(18 + Math.cos(b) * 8.6, 3.25, 2 + Math.sin(b) * 8.6)); } } festG.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .018, 4), new T.MeshLambertMaterial({ color: '#5a4636' }))); }

export const grassQ = k => { if (grass) grass.geometry.instanceCount = Math.round(26000 * k); };
