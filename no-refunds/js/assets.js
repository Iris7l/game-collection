// Loads every file, then hands out materials, props, characters and guns.
import { THREE, U, tmat, toon, OUTFX } from './gfx.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { bindRig, makeSkinned } from './rig.js';
const P = 'assets/';
export const CHARS = { usher: 1.95, astro: 2.05, teeth: .75, popdrone: 1.25, flamingo: 2.5, hippo: 2.1, parrot: 1.15, walrus: 2.15, strong: 2.7, duck: 4.6, gorilla: 4.4, manager: 3.1 };
export const GUNS = ['pistol', 'smg', 'shotgun', 'corndog', 'ring', 'rocket', 'rail', 'candy', 'dart', 'tshirt', 'minigun', 'bubble'];
const PROPS = ['ferris', 'carousel', 'tent', 'tent2', 'palm', 'palm2', 'bumper', 'lamp2', 'ruins', 'plant', 'plants', 'p_chest', 'p_vending', 'p_pad', 'p_barrel', 'p_booth', 'p_hotdog', 'p_croc', 'p_rocket', 'p_flower', 'p_mush', 'p_claw', 'p_planet'];
const mats = {}, rigs = {}, props = {}; let rocks = null, crate = null;
export const A = { tex: {}, guns: {}, missing: [], rigs, props };

const TL = new THREE.TextureLoader();
async function tex(n, f = `img/${n}.webp`, rep = true) { const t = await TL.loadAsync(P + f); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; A.tex[n] = t; return t; }
export async function loadAll(onP) {
  const gl = new GLTFLoader(), jobs = [], glb = (n) => gl.loadAsync(P + `glb/${n}.glb`).then(g => { const ms = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { const ge = o.geometry; ge.applyMatrix4(o.matrixWorld); ge.userData.keep = 1; if (!ge.attributes.normal) ge.computeVertexNormals(); ms.push([ge, o.material]); } }); return ms; }).catch(() => { A.missing.push(n); return null; });
  for (let i = 0; i < 6; i++) jobs.push(tex('t' + i)); jobs.push(...['p_merry', 'p_angry'].map(n => tex(n, undefined, false))); for (const n of ['sky1', 'sky2', 'sky3', 'posters', 'stickers']) jobs.push(tex(n, undefined, n !== 'posters'));
  for (const n of PROPS) jobs.push(glb(n).then(m => { if (m) props[n] = m.filter(([g]) => { g.computeBoundingBox(); return g.boundingBox.max.y - g.boundingBox.min.y > .01; }).map(([g, k]) => [g, tmat({ map: k.map, color: k.map ? 0xffffff : k.color, side: k.side, alphaTest: k.transparent || k.alphaTest ? .5 : 0, vertexColors: false }, { rim: .25, hatch: n === 'ferris' ? 0 : 1, ...(n.startsWith('palm') || n.startsWith('plant') ? { wind: .012 } : {}) })]); }));
  for (const n in CHARS) jobs.push(glb(n).then(m => { if (m) { if (n === 'flamingo') m[0][0].rotateY(Math.PI / 2); if (n === 'teeth') m[0][0].translate(.095, 0, 0); rigs[n] = bindRig(m[0][0], n, CHARS[n]); rigs[n].map = m[0][1].map; } }));
  for (const n of GUNS) jobs.push(glb('w_' + n).then(m => { if (m) A.guns[n] = { geo: m[0][0], map: m[0][1].map }; }));
  jobs.push(glb('arm').then(m => { if (m) A.arm = { geo: m[0][0], map: m[0][1].map }; }));
  let d = 0; jobs.forEach(j => j.then(() => onP?.(++d / jobs.length))); await Promise.all(jobs); fallbacks();
}
function fallbacks() { // simple stand-ins so the game still runs if a model file is missing
  for (const n in CHARS) if (!rigs[n]) { const g = new THREE.CapsuleGeometry(.35, 1, 6, 12); g.translate(0, .85, 0); rigs[n] = bindRig(g, '_', CHARS[n]); rigs[n].map = null; }
  for (const n of GUNS) if (!A.guns[n]) { const a = new THREE.BoxGeometry(1.4, .3, .25), b = new THREE.BoxGeometry(.25, .5, .2); a.translate(0, .6, 0); b.translate(-.45, .3, 0); A.guns[n] = { geo: mergeGeometries([a, b]), map: null }; }
}
A.mat = (k, base) => {
  if (mats[k]) return mats[k]; let m;
  if (k === 'posters') m = tmat({ map: A.tex.posters }, { hatch: 0 });
  else if (k.startsWith('crate')) m = tmat({ map: crateTex(k === 'crate2') });
  else { const t = A.tex['t' + (base ?? k[1])]; const tint = { t0: 0xffe2c0, t1: 0xfff4e4, t2: 0xf2ffe2, t3: 0xffffff, t3b: 0xf0e0d0, t4: 0xd8ccff, t5: 0xffffff, t3r: 0xe8dcc8 }[k] ?? 0xffffff; m = tmat({ map: t, color: tint, vertexColors: !['t3r', 't5b', 't0'].includes(k) }, { hatch: k[1] === '3' ? 0 : 1, glow: k[1] === '4' ? .12 : 0 }); }
  return mats[k] = m; };
A.floorMat = (i) => A.mat('t' + i + 'f', i);
function crateTex(neon) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.drawImage(A.tex[neon ? 't5' : 't0'].image, 0, 0, 256, 256); g.fillStyle = neon ? 'rgba(90,70,170,.55)' : 'rgba(255,190,90,.25)'; g.fillRect(0, 0, 256, 256); g.lineWidth = 30; g.strokeStyle = neon ? '#ff4fa8' : '#d8432e'; g.strokeRect(14, 14, 228, 228); g.lineWidth = 4; g.strokeStyle = '#1a1020'; g.strokeRect(2, 2, 252, 252); g.strokeRect(30, 30, 196, 196); const s = [12, 8, 15, 11, 4][neon ? 4 : 0], q = 176; g.drawImage(A.tex.stickers.image, (s % 8) * q, (s / 8 | 0) * q, q, q, 62, 62, 132, 132); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
A.crateGeo = () => { if (!crate) { crate = new THREE.BoxGeometry(1, 1, 1); crate.userData.keep = 1; } return crate; };
A.rocks = () => { if (rocks) return rocks; rocks = [1, 2, 3].map(s => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(), uv = g.attributes.uv; const h = (x, y, z) => Math.sin(x * 2.1 + s * 7) * Math.cos(z * 2.7 + s * 3) * .22 + Math.sin(y * 3.9 + x * 3 + s) * .1;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + h(v.x, v.y, v.z); v.multiplyScalar(k); v.y = Math.max(-.5, Math.min(.92, v.y * 1.1)); v.x = Math.round(v.x * 5) / 5 * .5 + v.x * .5; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); for (let q = i; q < i + 3; q++) { const x = p.getX(q), y = p.getY(q), z = p.getZ(q); b > a && b > c ? uv.setXY(q, x * .5, z * .5) : a > c ? uv.setXY(q, z * .5, y * .5) : uv.setXY(q, x * .5, y * .5); } } g.userData.keep = 1; return g; }); return rocks; };
const water = (frag, tr) => new THREE.ShaderMaterial({ transparent: !!tr, uniforms: { ...U, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }, vertexShader: 'varying vec3 w; varying vec2 vUv; varying float vz; void main(){ vUv=uv; w=(modelMatrix*vec4(position,1.)).xyz; vec4 m=viewMatrix*vec4(w,1.); vz=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: OUTFX + 'varying vec3 w; varying vec2 vUv; varying float vz; uniform float uTime; uniform vec3 c1,c2,uFogC; uniform vec2 uFog; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' + frag });
A.sea = (a, b) => { const m = water('void main(){ vec2 p=w.xz*.16; float a=n(p+uTime*.25),b=n(p*2.1-uTime*.3+a*1.5); float l=abs(a+b*.5-.75); float band=1.-smoothstep(.02,.05,l); float g=smoothstep(.55,.9,b+a*.35); vec3 c=mix(c1,c1*1.35,g*.5); float f=smoothstep(uFog.x,uFog.y*.9,vz); c=mix(c,c2,band*.55*(1.-f*.5)); c=mix(c,uFogC,f*.9); gl_FragColor=vec4(c,1.); gInfo=vec4(0.,0.,0.,vz); }'); m.uniforms.c1.value.set(a); m.uniforms.c2.value.set(b); m.userData.sea = 1; return m; };
A.water = () => { const m = water('void main(){ vec2 p=vec2(vUv.x*9.,vUv.y*3.+uTime*1.4); float a=n(p),b=n(p*vec2(2.,.7)+4.); float s=smoothstep(.3,.75,a*.5+b*.55); vec3 c=mix(vec3(.3,.72,.74),vec3(.8,.97,.95),s); c=mix(c,vec3(.95,1.,1.),smoothstep(.22,.0,vUv.y+a*.1)); gl_FragColor=vec4(c,1.); gInfo=vec4(0.,0.,0.,vz); }'); m.side = THREE.DoubleSide; return m; };

let lampn;
export function prop(root, n, x, y, z, ry = 0, s = 1) {
  const g = new THREE.Group();
  if (n === 'lampn') { lampn ||= [[new THREE.CylinderGeometry(.1, .2, 4.2, 8), tmat({ color: 0x5a4aa8 }, { rim: .5 })], [new THREE.TorusGeometry(.55, .1, 8, 24), tmat({ color: 0x35e6e0 }, { glow: 1.8 })], [new THREE.SphereGeometry(.28, 12, 10), tmat({ color: 0xff8fd0 }, { glow: 1.6 })]]; lampn.forEach(([a, m], i) => { a.userData.keep = 1; const o = new THREE.Mesh(a, m); o.position.y = i ? 4.5 : 2.1; o.castShadow = true; g.add(o); }); }
  else { const d = props[n]; if (!d) return null; for (const [a, m] of d) { const o = new THREE.Mesh(a, m); o.castShadow = s < 1.6 || n.startsWith('palm'); o.receiveShadow = true; g.add(o); } }
  g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g;
}
export function character(n, opt = {}) { const R = rigs[n], m = tmat({ map: R.map || null, color: R.map ? 0xffffff : 0xff5a4a }, { rim: .8, hatch: 0, ...opt }); const s = makeSkinned(R, m); s.mat = m; s.R = R; return s; }
// the manager's television: the painted portrait, cropped to the screen and lit
const faces = {};
export function tvFace(n) {
  if (!faces[n]) { const c = document.createElement('canvas'); c.width = 260; c.height = 224; const g = c.getContext('2d'), im = A.tex[n].image, q = im.width / 320; g.beginPath(); g.roundRect(4, 4, 252, 216, 30); g.clip(); g.drawImage(im, 97 * q, 78 * q, 130 * q, 109 * q, 0, 0, 260, 224); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faces[n] = t; }
  return faces[n]; }
export function tvScreen() { const m = new THREE.Mesh(new THREE.PlaneGeometry(.66, .56), tmat({ map: tvFace('p_merry'), alphaTest: .5 }, { glow: .3, hatch: 0 })); m.position.set(-.03, .345, .315); return m; }
export function gunMesh(n, L = 1) { // muzzle towards -z, grip near the origin, length L
  const d = A.guns[n], g = d.geo; g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new THREE.Vector3()); const m = new THREE.Mesh(g, tmat({ map: d.map, color: d.map ? 0xffffff : 0x8899aa }, { rim: .55, hatch: 0 })); m.castShadow = false; const k = L / s.x; const h = new THREE.Group(), i = new THREE.Group(); m.scale.setScalar(k); m.position.set(-(b.min.x + s.x * .28) * k, -(b.min.y + s.y * .62) * k, -(b.min.z + b.max.z) / 2 * k); i.add(m); i.rotation.y = Math.PI / 2; h.add(i); h.userData = { mat: m.material, muzzle: new THREE.Vector3(0, s.y * .15 * k, -(s.x * .72) * k), L, H: s.y * k }; return h;
}
