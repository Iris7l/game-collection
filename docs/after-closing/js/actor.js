// 角色：读取压缩模型、骨骼、材质，以及关键帧动作和布料弹簧
import * as THREE from 'three';
const cache = new Map(); let INDEX = null; const tl = new THREE.TextureLoader();
export const V = (n) => new URL('../models/' + n, import.meta.url).href;
export async function index() { return INDEX || (INDEX = await (await fetch(V('index.json'))).json()); }
export async function loadModel(name) {
  if (cache.has(name)) return cache.get(name);
  const p = (async () => {
    const m = (await index())[name]; const b64 = atob(await (await fetch(V(name + '.mesh.json'))).json()); const bytes = Uint8Array.from(b64, c => c.charCodeAt(0)); const raw = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const v = m.v; let o = 0; const pos = new Float32Array(v * 3), nor = new Float32Array(v * 3), uv = new Float32Array(v * 2), si = new Uint8Array(v * 4), sw = new Uint8Array(v * 4), idx = new Uint32Array(m.i);
    const q = new Uint16Array(raw, 0, v * 3); o += v * 6; for (let a = 0; a < 3; a++) { let s = 0; for (let i = 0; i < v; i++) { s = (s + q[a * v + i]) & 65535; pos[i * 3 + a] = m.lo[a] + s / 65535 * m.sc; } }
    const n8 = new Int8Array(raw, o, v * 3); o += v * 3; for (let a = 0; a < 3; a++) for (let i = 0; i < v; i++) nor[i * 3 + a] = n8[a * v + i] / 127;
    const u16 = new Uint16Array(raw.slice(o, o + v * 4)); o += v * 4; for (let a = 0; a < 2; a++) { let s = 0; for (let i = 0; i < v; i++) { s = (s + u16[a * v + i]) & 65535; uv[i * 2 + a] = m.uo[a] + s / 65535 * m.us; } }
    const b1 = new Uint8Array(raw, o, v * 4); o += v * 4; const b2 = new Uint8Array(raw, o, v * 4); o += v * 4; for (let a = 0; a < 4; a++) for (let i = 0; i < v; i++) { si[i * 4 + a] = b1[a * v + i]; sw[i * 4 + a] = b2[a * v + i]; }
    const d = new Int32Array(raw.slice(o)); let s = 0; for (let i = 0; i < m.i; i++) idx[i] = s += d[i];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 2.5;
    const tx = {}; await Promise.all(m.tex.map(async k => { const t = await tl.loadAsync(V(`${name}_${k}.webp`)); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (k === 'c') t.colorSpace = THREE.SRGBColorSpace; tx[k] = t; }));
    return { m, g: rip(g, m, name), tx, name };
  })(); cache.set(name, p); return p;
}
// 蒙皮后会被拉成薄膜的三角形，在读取时剪开
const RIP = { chest: { lid: .47 }, hizuki: { chest: [0, 1, 0], cape: [.3, 0, 0] }, mino: { armR: -1.3, hammer: 0 }, deer: { armR: -1.3 }, puppet: { dollR: .6, dollL: .6 }, zombie: { armR: -.7, armL: -.7 }, heavy: { armR: -1.3 } };
function rip(g, m, name) {
  const pose = RIP[name]; if (!pose) return g; const P = g.attributes.position.array, S = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, I = g.index.array, N = m.bones.length, M = [];
  m.bones.forEach(([n, p, pv], i) => { const q = pose[n] || 0, R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(Array.isArray(q) ? q : [q, 0, 0]))), T = new THREE.Matrix4().makeTranslation(...pv).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-pv[0], -pv[1], -pv[2])); M[i] = p == null ? T : M[p].clone().multiply(T); });
  const n = P.length / 3; if (name === 'mino') for (let i = 0; i < n; i++) if (P[i * 3 + 1] < .15 && Math.hypot(P[i * 3], P[i * 3 + 2]) < .5 && P[i * 3 + 1] < .125) { W.fill(0, i * 4, i * 4 + 4); W[i * 4] = 255; S[i * 4] = 0; }
  const Q = new Float32Array(P.length), v = new THREE.Vector3(); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const w = W[i * 4 + k] / 255; if (!w) continue; v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(M[S[i * 4 + k]]); Q[i * 3] += v.x * w; Q[i * 3 + 1] += v.y * w; Q[i * 3 + 2] += v.z * w; }
  const L = (A, a, b) => Math.hypot(A[a * 3] - A[b * 3], A[a * 3 + 1] - A[b * 3 + 1], A[a * 3 + 2] - A[b * 3 + 2]); const out = [];
  for (let i = 0; i < I.length; i += 3) { let bad = false; for (let k = 0; k < 3 && !bad; k++) { const a = I[i + k], b = I[i + (k + 1) % 3], l0 = L(P, a, b), l1 = L(Q, a, b); bad = l1 > .03 && l1 > l0 * 2.6; } if (!bad) out.push(I[i], I[i + 1], I[i + 2]); }
  g.setIndex(out); return g;
}
export function skinMat(tx, m, opt = {}) {
  const u = { uFlash: { value: 0 }, uFlashC: { value: new THREE.Color(1, 1, 1) }, uRim: { value: new THREE.Color(opt.rim || 0x6f86ff) }, uRimP: { value: opt.rimP ?? .9 }, uGlow: { value: opt.glowI ?? 2.2 }, uKey: { value: new THREE.Vector3(...(m.glow ? m.glow.slice(0, 3) : [0, 0, 0])).normalize() }, uKeyT: { value: new THREE.Vector2(m.glow ? m.glow[3] : 9, m.glow ? m.glow[4] : 1) }, uDark: { value: 1 }, uGain: { value: new THREE.Vector2(opt.gain || 1, opt.gam || 1) }, uT: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ map: tx.c, normalMap: tx.n || null, roughnessMap: tx.o || null, metalnessMap: tx.o || null, roughness: tx.o ? 1 : .72, metalness: tx.o ? 1 : 0, side: THREE.DoubleSide, envMapIntensity: opt.env ?? .75 }); if (tx.n) mat.normalScale.set(.8, .8);
  mat.userData.u = u; mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    if (opt.shard) { s.uniforms.uS = opt.shard; s.vertexShader = 'attribute vec3 aC;attribute vec4 aR;uniform float uS;mat3 rx(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}\n' + s.vertexShader.replace('#include <begin_vertex>', `float st=max(0.,uS-aR.w*.12);mat3 R=rx(normalize(aR.xyz+.001),st*(3.+6.*aR.w));vec3 vv=(aR.xyz)*vec3(1.3,1.5,1.3)+vec3(0.,.9,0.);vec3 ce=aC+vv*st;ce.y-=2.6*st*st;float fl=.03;if(ce.y<fl){ce.y=fl;}float sc=1.-smoothstep(.9,1.5,st);vec3 transformed=ce+R*(position-aC)*sc;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal;'); }
    s.fragmentShader = 'uniform vec2 uGain;uniform float uFlash,uRimP,uGlow,uDark,uT;uniform vec3 uFlashC,uRim,uKey;uniform vec2 uKeyT;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=min(vec3(1.),pow(diffuseColor.rgb,vec3(uGain.y))*uGain.x);').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 bc=diffuseColor.rgb;float ln=length(bc)+1e-4;float gk=smoothstep(uKeyT.y,min(.995,uKeyT.y+.1),dot(pow(bc,vec3(.6))/length(pow(bc+1e-4,vec3(.6))),uKey))*smoothstep(uKeyT.x*.35,uKeyT.x*.9,ln);totalEmissiveRadiance+=bc*gk*uGlow*(.85+.15*sin(uT*3.));`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=uRim*fr*uRimP*(.35+.65*saturate(normal.x*.6+normal.y*.6+.25));outgoingLight*=uDark;outgoingLight=mix(outgoingLight,uFlashC*.95,uFlash);\n#include <opaque_fragment>`);
  }; mat.customProgramCacheKey = () => opt.shard ? 'sh' : 'sk'; return mat;
}
const ez = { io: t => t * t * (3 - 2 * t), o: t => 1 - (1 - t) ** 3, i: t => t * t * t, b: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, l: t => t, x: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t) };
const SOFTK = { puppet: .4, king: .3, necro: .5, heavy: .6, deer: .6 };
const SOFT = new Set(['skirt', 'cape', 'hair', 'dollR', 'dollL', 'chainR', 'chainL', 'tail', 'tail2']);
const GAIN = { hanami: [1.7, .92], hizuki: [1.75, .9], akari: [.62, 1.15], puppet: [1.05, 1], necro: [1.35, .95], mino: [1.25, 1] };
export class Actor {
  constructor(md, { side = 1, yaw = 0, scale = 1, rim } = {}) {
    this.md = md; this.m = md.m; this.side = side; this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body);
    this.mat = skinMat(md.tx, md.m, { rim, gain: (GAIN[md.name] || [1])[0], gam: (GAIN[md.name] || [1, 1])[1] }); this.u = this.mat.userData.u; const mesh = this.mesh = new THREE.SkinnedMesh(md.g, this.mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    const bones = this.bones = {}; const list = md.m.bones.map(([n, p, pv], i) => { const b = new THREE.Bone(); b.name = n; bones[n] = b; b.userData.pv = pv; b.userData.i = i; return b; });
    md.m.bones.forEach(([n, p, pv], i) => { const b = list[i]; if (p == null) { mesh.add(b); b.position.set(...pv); } else { const q = md.m.bones[p][2]; list[p].add(b); b.position.set(pv[0] - q[0], pv[1] - q[1], pv[2] - q[2]); } b.userData.rp = b.position.clone(); });
    mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); this.body.add(mesh);
    this.H = md.m.h * scale; const s = this.H / md.m.hy; mesh.scale.setScalar(s); this.S = s; this.yaw = yaw + (md.m.face || 0) * Math.PI / 180; this.body.rotation.y = this.yaw; this.t = Math.random() * 9; this.anim = null; this.pose = {}; this.soft = {}; for (const n in bones) if (SOFT.has(n)) this.soft[n] = { a: new THREE.Vector3(), v: new THREE.Vector3() };
    this.home = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.last = null; this.flash = 0; this.sh = 0; this.idleAmp = 1; this.lunge = 1; this.off = new THREE.Vector3(); this.dead = false;
  }
  play(def, sp = 1) { this.anim = { def, t: 0, sp, dur: def.k[def.k.length - 1][0] }; return def; }
  sample(def, t) {
    const out = {}; let a = def.k[0], b = a; for (let i = 0; i < def.k.length; i++) { if (def.k[i][0] <= t) { a = def.k[i]; b = def.k[i + 1] || a; } }
    const f = b === a ? 0 : ez[b[2] || 'io']((t - a[0]) / (b[0] - a[0])); const ks = new Set([...Object.keys(a[1]), ...Object.keys(b[1])]);
    for (const k of ks) { const x = a[1][k] || [0, 0, 0], y = b[1][k] || [0, 0, 0]; out[k] = [0, 1, 2].map(i => (x[i] || 0) + ((y[i] || 0) - (x[i] || 0)) * f); } return out;
  }
  update(dt) {
    if (this.dead) return; this.t += dt; const t = this.t, B = this.bones, A = this.idleAmp; this.u.uT.value = t; let P = {};
    if (this.anim) { this.anim.t += dt * this.anim.sp; if (this.anim.t >= this.anim.dur) this.anim = null; else P = this.sample(this.anim.def, this.anim.t); }
    const br = Math.sin(t * 1.9), sw = Math.sin(t * .9 + 1); const id = this.idle ? this.idle(t, br, sw) : { chest: [.018 * br, .02 * sw, .01 * sw], head: [-.012 * br, .05 * Math.sin(t * .6), .012 * sw], arms: [.012 * br, 0, .012 * br], armR: [.02 * br, 0, .015 * sw], armL: [.02 * br, 0, -.015 * sw], hips: [0, .012 * sw, .006 * sw] };
    for (const n in B) { const b = B[n], p = P[n], q = id[n], r = b.rotation, pp = P[n + '.p']; r.set((p ? p[0] : 0) + (q ? q[0] * A : 0), (p ? p[1] : 0) + (q ? q[1] * A : 0), (p ? p[2] : 0) + (q ? q[2] * A : 0)); b.position.copy(b.userData.rp); if (n === 'hips') b.position.y += .004 * br * A; if (pp) { b.position.x += pp[0]; b.position.y += pp[1]; b.position.z += pp[2]; } }
    const mv = P.p || [0, 0, 0], sq = P.s ? P.s[0] : 0; this.off.set((mv[2] > 0 ? mv[2] * this.lunge : mv[2]) * this.side, mv[1], mv[0]); this.body.position.copy(this.off); if (this.sh > 0) { this.sh -= dt; const a = this.sh * .35; this.body.position.x += (Math.random() - .5) * a; this.body.position.y += Math.abs(Math.random() - .5) * a * .4; }
    this.body.rotation.y = this.yaw + (P.r ? P.r[1] : 0); this.body.rotation.z = -(P.r ? P.r[0] : 0) * this.side; this.mesh.scale.set(this.S * (1 - sq * .5), this.S * (1 + sq), this.S * (1 - sq * .5));
    // 布料：跟着身体速度摆动
    const w = this.group.position.clone().add(this.body.position); if (this.last && dt > 0) this.vel.lerp(w.clone().sub(this.last).divideScalar(dt), .5); this.last = w; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), lx = this.vel.x * c - this.vel.z * s, lz = this.vel.x * s + this.vel.z * c; const ch = B.chest ? B.chest.rotation : { x: 0, y: 0, z: 0 };
    for (const n in this.soft) { const o = this.soft[n], k = n.startsWith('doll') ? 40 : 70, d = n.startsWith('doll') ? 3.2 : 7; const tx = THREE.MathUtils.clamp(lz * .11, -.6, .6) + .025 * Math.sin(t * 1.3 + n.length) - ch.x * .5, tz = THREE.MathUtils.clamp(-lx * .11, -.6, .6) + .03 * Math.sin(t * 1.05 + n.length * 2) - ch.z * .5; const h = Math.min(dt, .033); o.v.x += ((tx - o.a.x) * k - o.v.x * d) * h; o.v.z += ((tz - o.a.z) * k - o.v.z * d) * h; o.a.x += o.v.x * h; o.a.z += o.v.z * h; const f = SOFTK[this.md.name] ?? 1; B[n].rotation.x += o.a.x * f; B[n].rotation.z += o.a.z * f; }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 9); this.u.uFlash.value = this.flash;
  }
  hit(c = 0xffffff, a = .85, sh = .28) { this.flash = a; this.u.uFlashC.value.set(c); this.sh = sh; }
  at(h = .55, f = 0) { return new THREE.Vector3(this.group.position.x + this.body.position.x + f * this.side, this.group.position.y + this.body.position.y + this.H * h, this.group.position.z + this.body.position.z + .25); }
  bonePos(n, off = [0, 0, 0]) { const v = new THREE.Vector3(...off); this.bones[n].localToWorld(v); return v; }
  // 碎裂：把当前姿势的网格切成碎块
  shatter(scene) {
    const g = this.md.g, idx = g.index.array, n = idx.length, P = g.attributes.position, m = this.mesh; m.updateMatrixWorld(true); m.skeleton.update(); const v = new THREE.Vector3(), nv = P.count, wp = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); m.localToWorld(v); wp[i * 3] = v.x; wp[i * 3 + 1] = v.y; wp[i * 3 + 2] = v.z; }
    const K = 90, seeds = []; for (let k = 0; k < K; k++) { const i = Math.random() * nv | 0; seeds.push([wp[i * 3], wp[i * 3 + 1], wp[i * 3 + 2], Math.random() * 2 - 1, Math.random() * 1.4 - .3, Math.random() * 2 - 1, Math.random()]); }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), aC = new Float32Array(n * 3), aR = new Float32Array(n * 4), U = g.attributes.uv.array, N = g.attributes.normal.array;
    const cs = Math.cos(this.body.rotation.y), sn = Math.sin(this.body.rotation.y);
    for (let i = 0; i < n; i += 3) { const a = idx[i] * 3; let bi = 0, bd = 1e9; for (let k = 0; k < K; k++) { const s = seeds[k], d = (wp[a] - s[0]) ** 2 + (wp[a + 1] - s[1]) ** 2 + (wp[a + 2] - s[2]) ** 2; if (d < bd) { bd = d; bi = k; } } const s = seeds[bi]; for (let j = 0; j < 3; j++) { const q = idx[i + j], o = i + j; pos.set(wp.subarray(q * 3, q * 3 + 3), o * 3); const nx = N[q * 3], nz = N[q * 3 + 2]; nor[o * 3] = nx * cs + nz * sn; nor[o * 3 + 1] = N[q * 3 + 1]; nor[o * 3 + 2] = -nx * sn + nz * cs; uv[o * 2] = U[q * 2]; uv[o * 2 + 1] = U[q * 2 + 1]; aC.set(s.slice(0, 3), o * 3); aR.set(s.slice(3), o * 4); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setAttribute('aC', new THREE.BufferAttribute(aC, 3)); G.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
    const uS = { value: 0 }, mat = skinMat(this.md.tx, this.m, { shard: uS, gain: this.u.uGain.value.x, gam: this.u.uGain.value.y }), M = new THREE.Mesh(G, mat); M.frustumCulled = false; M.castShadow = true; scene.add(M); this.group.visible = false; this.dead = true; return { M, uS, mat, G };
  }
}
