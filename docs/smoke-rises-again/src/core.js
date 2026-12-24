// 渲染核心：资源包、统一材质、天光、后期
import * as T from 'three';
export const U = {                       // 全局共享的着色参数
  t: { value: 0 }, tex: { value: null }, wind: { value: 1 }, snow: { value: 0 }, glow: { value: 0 }, wet: { value: 0 },
  leafA: { value: new T.Color('#7fae45') }, leafB: { value: new T.Color('#5c9440') }, leafC: { value: new T.Color('#9cc255') },
  pine: { value: new T.Color('#4f8148') }, grassA: { value: new T.Color('#7fb14a') }, grassB: { value: new T.Color('#a5c95a') },
  rim: { value: new T.Color('#fff2d8') }, bend: { value: 0.0011 }, bend0: { value: 17 }, inside: { value: 0 }, see: { value: new T.Vector4(0, 0, 0, 0) },
  hTex: { value: null }, sTex: { value: null }, mapS: { value: new T.Vector4(-80, -65, 160, 130) }, pl: { value: new T.Vector3() }, plY: { value: 0 }, skyC: { value: new T.Color('#bfe3f2') }, sunC: { value: new T.Color('#fff') }, sunD: { value: new T.Vector3(0.4, 0.8, 0.4) }, gc: { value: new T.Vector3() }, night: { value: 0 }
};
// 世界微微卷曲：离镜头越远的东西越往下沉
T.ShaderChunk.project_vertex = `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
 mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
 mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
#ifndef NOBEND
if(!isOrthographic){ float bd=max(0.,-mvPosition.z-uBend0); mvPosition.xyz-=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*bd*bd*uBend; }
#endif
gl_Position = projectionMatrix * mvPosition;`;
T.ShaderChunk.common = T.ShaderChunk.common + '\n#ifndef BENDU\n#define BENDU\nuniform float uBend;uniform float uBend0;\n#endif\n';
const bendU = s => { s.uniforms.uBend = U.bend; s.uniforms.uBend0 = U.bend0; };
const _c = T.Material.prototype.onBeforeCompile;
T.Material.prototype.onBeforeCompile = function (s) { bendU(s); };
export const bendUniforms = { uBend: U.bend, uBend0: U.bend0 };

export let R, gl, scene, camera, sun, hemi, Q = { px: 1, sh: 2048, tex: 1024, grass: 1, post: true, name: 'high' };
export const LOW = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
export function init(canvas, q) {
  Object.assign(Q, q);
  R = new T.WebGLRenderer({ canvas, antialias: !Q.post, powerPreference: 'high-performance' });
  gl = R.getContext(); R.setPixelRatio(Math.min(devicePixelRatio, Q.px)); R.shadowMap.enabled = Q.sh > 0; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
  R.outputColorSpace = Q.post ? T.LinearSRGBColorSpace : T.SRGBColorSpace;
  scene = new T.Scene(); scene.fog = new T.Fog('#cfe6ee', 34, 95);
  camera = new T.PerspectiveCamera(33, 1, 1, 190);
  sun = new T.DirectionalLight('#fff3dc', 2.6); sun.castShadow = Q.sh > 0; sun.shadow.mapSize.set(Q.sh || 1, Q.sh || 1); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.2;
  const s = sun.shadow.camera; s.left = -21; s.right = 21; s.top = 21; s.bottom = -21; s.near = 1; s.far = 90; scene.add(sun, sun.target);
  hemi = new T.HemisphereLight('#dcefff', '#b9a27c', 1.5); scene.add(hemi); resize();
}
export function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 46 : 33; camera.updateProjectionMatrix(); if (Q.post) post.size(); }
export function setQuality(q) { Object.assign(Q, q); R.setPixelRatio(Math.min(devicePixelRatio, Q.px)); if (Q.sh) { sun.shadow.mapSize.set(Q.sh, Q.sh); sun.shadow.map && (sun.shadow.map.dispose(), sun.shadow.map = null); } resize(); }

// ---------- 资源包 ----------
export const P = { m: {}, geo: {} }; let buf;
// 二进制文件以 base64 存进 json，公开分享时才能正常下发
export const bin = async url => { const t = atob((await (await fetch(url)).json()).b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };
const gunzip = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export async function loadPack(base, onp) {
  let done = 0, total = 32; const tick = () => onp && onp(++done / total);
  const [j, b] = await Promise.all([fetch(base + 'pack.json').then(r => r.json()).then(x => (tick(), x)), bin(base + 'pack.bin.json').then(gunzip).then(x => (tick(), x))]);
  P.m = j.models; buf = b; const n = j.layers.length, sz = Q.tex; total = n + 2;
  const g = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, g); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(sz) + 1, gl.SRGB8_ALPHA8, sz, sz, n);
  await Promise.all(j.layers.map(async (l, i) => {
    const bl = await fetch(base + 't/' + i + '.webp').then(r => r.blob()); const im = await createImageBitmap(bl, { resizeWidth: sz, resizeHeight: sz, premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, g); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, sz, sz, 1, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close(); tick();
  }));
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, g); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const ex = gl.getExtension('EXT_texture_filter_anisotropic'); ex && gl.texParameterf(gl.TEXTURE_2D_ARRAY, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const t = new T.DataArrayTexture(null, sz, sz, n); const pr = R.properties.get(t); pr.__webglTexture = g; pr.__webglInit = true; pr.__version = t.version; U.tex.value = t; R.resetState();
}
export function geo(n) {               // 模型名 -> BufferGeometry
  if (P.geo[n]) return P.geo[n]; const m = P.m[n]; if (!m) { console.warn('no model', n); return P.geo[n] = new T.BoxGeometry(.2, .2, .2); }
  const N = m.n, dv = new DataView(buf, m.o, N * 20), p = new Float32Array(N * 3), no = new Int8Array(N * 4), uv = new Float32Array(N * 2), d = new Uint8Array(N * 4), c = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { const o = i * 20; for (let k = 0; k < 3; k++) { p[i * 3 + k] = dv.getInt16(o + k * 2, true) * m.s; no[i * 4 + k] = dv.getInt8(o + 8 + k); c[i * 4 + k] = dv.getUint8(o + 16 + k); } uv[i * 2] = dv.getInt16(o + 12, true) / 2048; uv[i * 2 + 1] = dv.getInt16(o + 14, true) / 2048; d[i * 4] = dv.getUint8(o + 6); d[i * 4 + 1] = dv.getUint8(o + 7); d[i * 4 + 2] = dv.getUint8(o + 11); d[i * 4 + 3] = dv.getUint8(o + 19); c[i * 4 + 3] = 255; }
  const ix = m.b === 2 ? new Uint16Array(buf.slice(m.f, m.f + m.i * 2)) : new Uint32Array(buf.slice(m.f, m.f + m.i * 4));
  return P.geo[n] = mk(p, no, uv, d, c, ix);
}
function mk(p, no, uv, d, c, ix) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(no, 4, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('aD', new T.BufferAttribute(d, 4)); g.setAttribute('aC', new T.BufferAttribute(c, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
export function merge(list) {          // [{n, x,y,z, r, s, c}] -> 合并几何
  let N = 0, I = 0; const gs = list.map(l => { const g = l.g || geo(l.n); N += g.attributes.position.count; I += g.index.count; return g; });
  const p = new Float32Array(N * 3), no = new Int8Array(N * 4), uv = new Float32Array(N * 2), d = new Uint8Array(N * 4), c = new Uint8Array(N * 4), ix = N > 65535 ? new Uint32Array(I) : new Uint16Array(I);
  let v = 0, q = 0; const M = new T.Matrix4(), O = new T.Object3D(), V = new T.Vector3(), NM = new T.Matrix3();
  list.forEach((l, i) => { const g = gs[i], a = g.attributes, n = a.position.count; if (l.M) M.copy(l.M); else { O.position.set(l.x || 0, l.y || 0, l.z || 0); O.rotation.set(l.rx || 0, l.r || 0, l.rz || 0); const s = l.s || 1; Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); M.copy(O.matrix); } NM.getNormalMatrix(M);
    const A = a.position.array, B = a.normal.array, C = a.aC.array, t = l.c;
    for (let k = 0; k < n; k++) { V.set(A[k * 3], A[k * 3 + 1], A[k * 3 + 2]).applyMatrix4(M); p[(v + k) * 3] = V.x; p[(v + k) * 3 + 1] = V.y; p[(v + k) * 3 + 2] = V.z; V.set(B[k * 4], B[k * 4 + 1], B[k * 4 + 2]).applyMatrix3(NM).normalize(); no[(v + k) * 4] = V.x * 127; no[(v + k) * 4 + 1] = V.y * 127; no[(v + k) * 4 + 2] = V.z * 127; for (let e = 0; e < 3; e++) c[(v + k) * 4 + e] = t ? Math.min(255, C[k * 4 + e] * t[e]) : C[k * 4 + e]; c[(v + k) * 4 + 3] = 255; }
    uv.set(a.uv.array, v * 2); d.set(a.aD.array, v * 4); const X = g.index.array; for (let k = 0; k < X.length; k++) ix[q + k] = X[k] + v; v += n; q += X.length; });
  return mk(p, no, uv, d, c, ix);
}
// ---------- 统一材质 ----------
const VS_PRE = `attribute vec4 aD;attribute vec4 aC;varying vec2 vU2;flat varying float vLay;flat varying float vKind;varying float vAO;varying vec3 vCo;varying vec3 vWN;varying vec3 vWP;varying float vRnd;uniform float uT;uniform float uWind;uniform vec3 uPl;`;
const VS_POS = `#include <begin_vertex>
 vU2=uv;vLay=aD.y;vKind=aD.x;vAO=aD.w/255.;vCo=pow(aC.rgb/.7,vec3(2.2));
 mat4 wM=modelMatrix;
#ifdef USE_INSTANCING
 wM=modelMatrix*instanceMatrix;
#endif
 vec3 ip=wM[3].xyz;vRnd=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5);
 float sw=aD.z/255.;
 if(sw>0.){vec3 w0=(wM*vec4(transformed,1.)).xyz;float a=sin(uT*1.6+w0.x*.45+w0.z*.3)*.5+sin(uT*3.7+w0.z*1.3+w0.y)*.22;vec3 off=vec3(a,0.,a*.6)*sw*sw*.13*uWind;
  if(vKind>4.5&&vKind<5.5){vec2 dd=ip.xz-uPl.xz;float q=length(dd);off.xz+=normalize(dd+.001)*max(0.,.8-q)*.35*sw;}
  transformed+=(inverse(mat3(wM))*off);}
 vWN=normalize(mat3(wM)*objectNormal);vWP=(wM*vec4(transformed,1.)).xyz;`;
const FS_PRE = `varying vec2 vU2;flat varying float vLay;flat varying float vKind;varying float vAO;varying vec3 vCo;varying vec3 vWN;varying vec3 vWP;varying float vRnd;precision highp sampler2DArray;uniform sampler2DArray uTex;uniform vec3 uLA,uLB,uLC,uPine,uRim;uniform float uSnow,uGlow,uIn,uWet;uniform vec4 uSee;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}`;
const FS_MAP = `
 if(uSee.w>0.&&vWP.y>uPlY+.75){float dz=uSee.z-vViewPosition.z;if(dz>1.1){float q=distance(gl_FragCoord.xy,uSee.xy)/uSee.w;float th=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(q<1.&&th>smoothstep(.45,1.,q)*.9+.1)discard;}}
 vec4 tx=texture(uTex,vec3(vU2,vLay));vec3 co=tx.rgb*vCo;float K=vKind;vec3 emi=vec3(0.);
 if(K>.5&&K<2.5||K>4.5&&K<5.5||tx.a<.4){ float aa=(tx.a-.42)/max(fwidth(tx.a),.0001)+.5; if(aa<.35)discard; }
 #ifdef USE_COLOR_ALPHA
 #endif
 if(K>.5&&K<1.5){vec3 sc=mix(uLA,uLB,smoothstep(.2,.8,fract(vRnd*3.7)));sc=mix(sc,uLC,smoothstep(.75,.95,vRnd));co=vCo*sc*(.9+.2*fract(vRnd*17.));}
 else if(K>1.5&&K<2.5)co=vCo*uPine*(.88+.24*vRnd);
 else if(K>3.5&&K<4.5){float s=smoothstep(.2,.9,fract(vU2.x*.7+vU2.y*.7+cameraPosition.x*.03));co=mix(vec3(.10,.19,.25),vec3(.36,.55,.62),s*.6+.2)*(1.-uGlow);emi=vec3(1.,.63,.24)*uGlow*1.25;}
 else if(K>5.5&&K<6.5){emi=vCo*(.32+uGlow*1.15);co*=.7;}
 #ifdef USE_INSTANCING_COLOR
 if(K<.5||K>2.5)co*=vColor.rgb;
 #endif
 float sn=uSnow*(1.-uIn)*smoothstep(.28,.62,vWN.y+.22*(fract(sin(dot(floor(vWP.xz*3.),vec2(3.1,7.7)))*91.)-.5))*step(emi.r,.4);
 co=mix(co,vec3(.86,.91,.98),sn*(K>4.5&&K<5.5?.25:.93));
 co*=1.-uWet*.22*(1.-uIn);
 diffuseColor.rgb=co*mix(1.,vAO,.92);`;
export function wmat(o = {}) {
  const m = new T.MeshLambertMaterial({ side: o.double ? T.DoubleSide : T.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  m.onBeforeCompile = s => {
    bendU(s); Object.assign(s.uniforms, { uT: U.t, uWind: U.wind, uTex: U.tex, uLA: U.leafA, uLB: U.leafB, uLC: U.leafC, uPine: U.pine, uRim: U.rim, uSnow: U.snow, uGlow: U.glow, uIn: U.inside, uWet: U.wet, uPl: U.pl, uSee: U.see, uPlY: U.plY, uFlash: m.userData.flash || (m.userData.flash = { value: 0 }) });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VS_PRE).replace('#include <begin_vertex>', VS_POS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFlash;uniform float uPlY;\n' + FS_PRE).replace('#include <map_fragment>', FS_MAP).replace('#include <color_fragment>', '')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);\n#ifdef DOUBLE_SIDED\n if(!gl_FrontFacing&&vKind>4.5&&vKind<5.5)normal=normal;\n#endif\nvec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>', `outgoingLight+=emi; float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=uRim*fr*.10*diffuseColor.rgb*3.*(1.-uGlow*.8)*(1.-uIn*.7);outgoingLight=mix(outgoingLight,vec3(1.,.95,.85),uFlash);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'wmat' + (o.double ? 1 : 0); return m;
}
export let WM, WM2; export const depthM = {};
export function mats() {
  WM = wmat(); WM2 = wmat({ double: true });
  const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); d.onBeforeCompile = s => { bendU(s); s.uniforms.uTex = U.tex; s.uniforms.uT = U.t; s.uniforms.uWind = U.wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aD;varying vec2 vU3;flat varying float vL3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU3=uv;vL3=aD.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray uTex;varying vec2 vU3;flat varying float vL3;').replace('#include <map_fragment>', 'if(vL3>.5&&texture(uTex,vec3(vU3,vL3)).a<.45)discard;'); }; d.side = T.DoubleSide; depthM.m = d;
}
const LEAFY = /^(tree|pine|bush|c_|f_|fern|flower|clover|plant|grass)/;
export function mesh(n, o = {}) { const m = new T.Mesh(o.g || geo(n), o.mat || (LEAFY.test(n) ? WM2 : WM)); m.castShadow = o.cast ?? true; m.receiveShadow = true; m.customDepthMaterial = depthM.m; if (o.x !== undefined) m.position.set(o.x, o.y || 0, o.z || 0); if (o.r) m.rotation.y = o.r; if (o.s) m.scale.setScalar(o.s); return m; }
export function inst(n, list, o = {}) {  // 实例化一组
  const g = geo(n), m = new T.InstancedMesh(g, LEAFY.test(n) ? WM2 : WM, Math.max(1, o.cap || list.length)), O = new T.Object3D(); m.customDepthMaterial = depthM.m; m.castShadow = o.cast ?? true; m.receiveShadow = true; m.count = list.length;
  list.forEach((l, i) => { O.position.set(l.x, l.y || 0, l.z); O.rotation.set(l.rx || 0, l.r || 0, l.rz || 0); const s = l.s ?? 1; Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = o.cull ?? true; if (m.frustumCulled) m.computeBoundingSphere(); return m;
}
// ---------- 后期：泛光、移轴、调色 ----------
export const grade = { sat: { value: 1.08 }, tint: { value: new T.Color(1, 1, 1) }, fade: { value: 0 }, vig: { value: .28 }, tilt: { value: 1 }, warm: { value: 0 } };
export const post = (() => {
  let A, B, C, D, q, cam; const M = (f, u) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const br = M('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(a,v+px*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(6.));gl_FragColor=vec4(c*.25,1.);}', { a: { value: null }, px: { value: new T.Vector2() } });
  const bl = M('uniform sampler2D a;uniform vec2 d;void main(){vec4 c=texture2D(a,v)*.227;c+=(texture2D(a,v+d*1.38)+texture2D(a,v-d*1.38))*.316;c+=(texture2D(a,v+d*3.23)+texture2D(a,v-d*3.23))*.0703;gl_FragColor=c;}', { a: { value: null }, d: { value: new T.Vector2() } });
  const fin = M(`uniform sampler2D a,b;uniform float sat,fade,vig,tilt,warm;uniform vec3 tint;
  vec3 tm(vec3 x){x*=1.02;vec3 h=max(x-.72,0.);return min(x,.72)+h/(1.+h*2.6);}
  void main(){vec3 c=texture2D(a,v).rgb,g=texture2D(b,v).rgb;float d=abs(v.y-.46);float k=smoothstep(.26,.62,d)*tilt;c=mix(c,g,k*.85);
   vec3 h=max(g-.78,0.);c+=h*.55+g*.045;c*=tint;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=tm(c);
   vec2 q=v-.5;c*=1.-vig*dot(q,q)*1.7;c=mix(c,vec3(0.),fade);c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { a: { value: null }, b: { value: null }, ...grade });
  const go = (m, t) => { q.material = m; R.setRenderTarget(t); R.render(q, cam); };
  return {
    size() { const s = R.getDrawingBufferSize(new T.Vector2()), o = { type: T.HalfFloatType }; [A, B, C, D].forEach(x => x && x.dispose()); A = new T.WebGLRenderTarget(s.x, s.y, { ...o, samples: 4 }); const w = s.x >> 2, h = s.y >> 2; B = new T.WebGLRenderTarget(s.x >> 1, s.y >> 1, o); C = new T.WebGLRenderTarget(w, h, o); D = new T.WebGLRenderTarget(w, h, o); if (!q) { q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; cam = new T.OrthographicCamera(); } this.s = s; },
    draw(sc, cm) {
      R.info.reset(); if (!Q.post) { R.setRenderTarget(null); R.render(sc, cm); return; }
      R.setRenderTarget(A); R.clear(); R.render(sc, cm); const s = this.s; br.uniforms.a.value = A.texture; br.uniforms.px.value.set(.5 / s.x, .5 / s.y); go(br, B); br.uniforms.a.value = B.texture; br.uniforms.px.value.set(1 / s.x, 1 / s.y); go(br, C);
      for (let i = 0; i < 2; i++) { bl.uniforms.a.value = C.texture; bl.uniforms.d.value.set((1 + i) * 4 / s.x, 0); go(bl, D); bl.uniforms.a.value = D.texture; bl.uniforms.d.value.set(0, (1 + i) * 4 / s.y); go(bl, C); }
      fin.uniforms.a.value = A.texture; fin.uniforms.b.value = C.texture; go(fin, null);
    }
  };
})();
