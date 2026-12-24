// 人物与动物
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { U, P, mesh, geo, WM, scene, bin } from './core.js';
let AN, BIN; const RAW = {}, CLIPS = {}; const NF = T.PropertyBinding.sanitizeNodeName;
export const HT = { pf: 1.42, pm: 1.46, shen: 1.36, qin: 1.72, luo: 1.7, tang: 1.52, tao: 1.56, wen: 1.52, jiang: 1.52, bai: 1.52, qi: 1.48, ji: 1.48, gu: 1.6 };
export async function loadChars(base, onp) {
  [AN, BIN] = await Promise.all([fetch(base + 'an.json').then(r => r.json()), bin(base + 'an.bin.json')]);
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); let n = 0; const ks = Object.keys(HT); await Promise.all(ks.map(async k => { RAW[k] = await L.parseAsync(await bin(base + k + '.glb.json'), ''); onp && onp(++n / ks.length); }));
}
function clips(k) {
  if (CLIPS[k]) return CLIPS[k]; const A = AN[k], nb = A.bones.length, o = {}; for (const c in A.clips) { const q = A.clips[c], hp = new Float32Array(BIN, q.o, q.n * 3), qs = new Int16Array(BIN, q.o + q.n * 12, q.n * nb * 4), tm = new Float32Array(q.n); for (let i = 0; i < q.n; i++) tm[i] = q.d * i / Math.max(1, q.n - 1); const tr = [new T.VectorKeyframeTrack(NF(A.bones[0]) + '.position', tm, hp.slice())]; for (let b = 0; b < nb; b++) { const v = new Float32Array(q.n * 4); for (let i = 0; i < q.n; i++) for (let e = 0; e < 4; e++) v[i * 4 + e] = qs[(i * nb + b) * 4 + e] / 32767; tr.push(new T.QuaternionKeyframeTrack(NF(A.bones[b]) + '.quaternion', tm, v)); } o[c] = new T.AnimationClip(c, q.d, tr); } return CLIPS[k] = o;
}
const LOOP = new Set(['idle', 'walk', 'run', 'talk', 'sit', 'dance', 'hold', 'fold', 'carry', 'kneel', 'push']);
export class Actor {
  constructor(who) {
    this.who = who; this.g = new T.Group(); const s = RAW[who].scene, w = new T.Group(); w.add(s); w.rotation.y = -Math.PI / 2; this.g.add(w); s.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(s), k = HT[who] / (bx.max.y - bx.min.y); s.scale.multiplyScalar(k); s.position.y = -bx.min.y * k; this.k = k; this.h = HT[who];
    s.traverse(o => { if (o.isMesh) { const map = o.material.map; if (map) map.anisotropy = 4; const m = new T.MeshLambertMaterial({ map, color: '#ffffff' }); m.onBeforeCompile = q => { q.uniforms.uBend = U.bend; q.uniforms.uBend0 = U.bend0; q.uniforms.uRim = U.rim; q.uniforms.nt = U.night; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float nt;').replace('#include <opaque_fragment>', 'float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*(uRim*fr*.42*(1.-nt*.5)+.05+nt*vec3(.05,.055,.09));\n#include <opaque_fragment>'); }; o.material = m; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } if (o.isBone && /RightHand$/.test(o.name)) this.hand = o; if (o.isBone && /Head$/.test(o.name)) this.head = o; });
    this.mx = new T.AnimationMixer(s); this.act = {}; this.cur = null; this.yaw = 0; this.ty = 0; this.x = this.z = this.y = 0; this.play('idle', { fade: 0 }); this.mx.update(Math.random() * 2);
  }
  play(n, o = {}) {
    const c = clips(this.who)[n]; if (!c) return; if (this.cur === n && !o.once) { this.act[n].timeScale = o.speed || 1; return; } const a = this.act[n] ||= this.mx.clipAction(c); a.reset(); a.timeScale = o.speed || 1; const once = o.once || !LOOP.has(n); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = true; const f = o.fade ?? .16; if (this.cur && this.act[this.cur] !== a) this.act[this.cur].fadeOut(f); a.enabled = true; a.setEffectiveWeight(1); if (this.cur && f) a.fadeIn(f); a.play(); this.cur = n; this.once = once ? c.duration / (o.speed || 1) - .08 : 0; this.next = o.next || 'idle'; if (o.at) a.time = o.at;
  }
  hold(o) { if (this.held) this.held.parent?.remove(this.held); this.held = o; if (o && this.hand) { this.g.updateMatrixWorld(true); const v = new T.Vector3(); this.hand.getWorldScale(v); const gs = new T.Vector3(); this.g.getWorldScale(gs); o.scale.multiplyScalar(gs.x / v.x); o.position.multiplyScalar(gs.x / v.x); this.hand.add(o); } }
  place(x, y, z, yaw) { this.x = x; this.y = y; this.z = z; if (yaw !== undefined) this.yaw = this.ty = yaw; this.sync(); }
  sync() { this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.yaw; }
  tick(dt) { let d = ((this.ty - this.yaw + Math.PI) % 6.2831853 + 6.2831853) % 6.2831853 - Math.PI; this.yaw += d * Math.min(1, dt * 12); if (this.once > 0) { this.once -= dt; if (this.once <= 0) { this.once = 0; if (this.next) this.play(this.next); } } this.mx.update(dt); this.sync(); }
  dispose() { this.g.parent?.remove(this.g); }
}
// ---------- 动物：分块模型 + 程序动画 ----------
export class Beast {
  constructor(kind, o = {}) { this.kind = kind; this.g = new T.Group(); this.p = {}; this.t = Math.random() * 9; this.x = this.y = this.z = 0; this.yaw = this.ty = Math.random() * 6; this.sp = 0; this.s = o.s || 1; this.g.scale.setScalar(this.s); this.w = Math.random() * 3; for (const n in P.m) if (n.startsWith(kind + '.')) { const v = P.m[n].m?.pivot || [0, 0, 0], m = mesh(n, o.c ? { mat: WM } : {}); const q = new T.Group(); q.position.set(...v); q.add(m); this.g.add(q); this.p[n.slice(kind.length + 1)] = q; q.userData.y = v[1]; } }
  place(x, y, z) { this.x = x; this.y = y; this.z = z; this.g.position.set(x, y, z); }
  // 闲逛：walk(x,z) 判断能否走
  roam(dt, walk, y, R) { this.w -= dt; if (this.w < 0) { if (this.sp > 0 || Math.random() < .35) { this.sp = 0; this.w = 1.5 + Math.random() * 5; this.eat = Math.random() < .5; } else { this.sp = this.kind === 'hen' ? .7 : .55; this.w = 1 + Math.random() * 2.5; this.ty = R && Math.hypot(this.x - R[0], this.z - R[1]) > R[2] ? Math.atan2(R[0] - this.x, R[1] - this.z) : Math.random() * 6.28; } } if (this.sp) { const nx = this.x + Math.sin(this.yaw) * this.sp * dt, nz = this.z + Math.cos(this.yaw) * this.sp * dt; if (walk(nx, nz)) { this.x = nx; this.z = nz; } else { this.ty += 2.2; this.w = 1; } } this.y = y(this.x, this.z); this.tick(dt); }
  tick(dt) {
    this.t += dt; let d = ((this.ty - this.yaw + Math.PI) % 6.2831853 + 6.2831853) % 6.2831853 - Math.PI; this.yaw += d * Math.min(1, dt * 5); const p = this.p, t = this.t, mv = this.sp > 0, sw = mv ? Math.sin(t * (this.kind === 'hen' ? 16 : 9)) : 0, A = .55 * Math.min(1.4, .6 + this.sp * .5); if (p.legL) { p.legL.rotation.x = sw * A; p.legR.rotation.x = -sw * A; } if (p.legFL) { p.legFL.rotation.x = p.legBR.rotation.x = sw * A; p.legFR.rotation.x = p.legBL.rotation.x = -sw * A; }
    const bob = mv ? Math.abs(sw) * .03 : 0, br = 1 + Math.sin(t * 2.2) * .012; if (p.body) { p.body.position.y = p.body.userData.y + bob; p.body.scale.set(br, 1 / br, br); } if (p.head) { const e = !mv && this.eat && !['dog', 'cat'].includes(this.kind); this.hx = (this.hx || 0) + ((e ? .75 + .08 * Math.sin(t * 7) : .05 * Math.sin(t * 1.3)) - (this.hx || 0)) * Math.min(1, dt * 4); p.head.rotation.x = this.hx; p.head.rotation.y = mv ? 0 : .25 * Math.sin(t * .7); p.head.position.y = p.head.userData.y + bob; } if (p.tail) p.tail.rotation.y = Math.sin(t * (this.kind === 'dog' ? 12 : 2.4)) * .5; if (this.kind === 'hen' && p.wingL) { const f = this.flap > 0 ? Math.sin(t * 40) * .8 + .5 : 0; this.flap = Math.max(0, (this.flap || 0) - dt); p.wingL.rotation.z = f; p.wingR.rotation.z = -f; if (!mv && this.eat && p.body) p.body.rotation.x = .28 + .22 * Math.sin(t * 8); else if (p.body) p.body.rotation.x *= .9; }
    if (this.kind === 'goose' || this.kind === 'bat') { const f = Math.sin(t * (this.kind === 'bat' ? 15 : 5.5)) * .65; p.wingL.rotation.z = f; p.wingR.rotation.z = -f; } if (this.jump > 0) { this.jump -= dt; this.g.position.y += 0; }
    this.g.position.set(this.x, this.y + (this.jump > 0 ? Math.abs(Math.sin(this.jump * 9)) * .16 : 0), this.z); this.g.rotation.y = this.yaw;
  }
  dispose() { this.g.parent?.remove(this.g); }
}
