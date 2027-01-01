// Damage rules, status effects, player shots and enemy shots.
import { THREE, tmat, toon } from './gfx.js';
import { G, after } from './g.js'; import { rnd, pick, clamp, lerp } from './world.js';
import { FX, part, burst, light, tracer, shake, stop, num, word, boom, warn, CONF } from './fx.js';
import { snd, thump, blip } from './audio.js';
import { ELEM, LAYER, FUSE, AFFIX, STK, SYN } from './data.js';
const V = THREE.Vector3, t1 = new V(), t2 = new V();
export const HV = (id) => { const l = G.run?.stk[id]; return l ? STK[id].v[l - 1] : 0; }; // value of an owned sticker, 0 when missing
export const syn = (t) => (G.run?.syn[t] || 0) >= SYN[t][0];
const els = ['fire', 'goo', 'zap'];

// ---- geometry tests ----
const closest = (o, d, max, ax, ay0, ay1, az) => { // ray vs vertical segment → [distance, t]
  const a = d.x * d.x + d.z * d.z; let t = a > 1e-6 ? ((ax - o.x) * d.x + (az - o.z) * d.z) / a : 0; t = clamp(t, 0, max); let y = clamp(o.y + d.y * t, ay0, ay1); t = clamp((ax - o.x) * d.x + (y - o.y) * d.y + (az - o.z) * d.z, 0, max); y = clamp(o.y + d.y * t, ay0, ay1); return [Math.hypot(o.x + d.x * t - ax, o.y + d.y * t - y, o.z + d.z * t - az), t]; };
export function rayFoe(f, o, d, max, fat = 0) { if (f.dead || f.spawnT > 0) return null; const r = f.r + fat, hd = f.head; let crit = false, t = -1;
  if (hd) { const hr = f.hr + fat * .6; t2.subVectors(hd, o); const q = t2.dot(d); if (q > 0 && q < max + hr) { const m = Math.sqrt(Math.max(0, t2.lengthSq() - q * q)); if (m < hr) { crit = true; t = Math.max(0, q - Math.sqrt(hr * hr - m * m)); } } }
  const [m, q] = closest(o, d, max, f.pos.x, f.pos.y + Math.min(r, f.h / 2), f.pos.y + Math.max(f.h - r, f.h / 2), f.pos.z); if (m < r) { const tt = Math.max(0, q - Math.sqrt(Math.max(0, r * r - m * m))); if (t < 0 || (!crit && tt < t)) t = tt; } return t >= 0 && t <= max ? { t, crit, f } : null; }
export const near = (p, r, not) => G.foes.filter(f => !f.dead && f.spawnT <= 0 && !not?.has?.(f) && f !== not && Math.hypot(f.pos.x - p.x, f.pos.y + f.h / 2 - p.y, f.pos.z - p.z) < r + f.r);
export const nearest = (p, r, not, los) => { let b = null, bd = r; for (const f of near(p, r, not)) { const d = f.mid().distanceTo(p); if (d < bd && (!los || G.W.los(p, f.mid()))) { bd = d; b = f; } } return b; };

// ---- damage to enemies ----
const match = (el, lay) => { const e = ELEM[el]; return !e.good ? 1 : e.good === lay ? 1.6 : e.bad === lay ? .6 : 1; };
// o: el, crit, pt, dir, src (gun|burn|skill|boom|melee|fuse), proc (false = no chain effects), w
export function hurt(f, dmg, o = {}) {
  if (f.dead || f.spawnT > 0 || f.inv > 0 || !(dmg > 0)) return 0; const el = o.el || 'none', R = G.run; let mul = 1;
  if (f.st.zap > 0) mul *= 1.18; if (f.big) mul *= 1 + HV('crown') / 100; if (G.P.chompBuff > 0) mul *= 1.5; mul *= 1 + (R?.meta.dmg || 0) / 100;
  if (f.charm > 0 && o.src === 'gun') mul *= .5;
  if (f.boss && dmg < 1e8) { const fl = [.655, .325, 0][f.ph_ || 0] * f.maxHp, av = f.hp() - fl; if (av <= 0) return 0; mul = Math.min(mul, (av + 1) / dmg); } // a boss never skips a phase
  let left = dmg * mul, done = 0, lay = null, good = 0;
  for (const L of f.lay) { if (L.hp <= 0) continue; const m = match(el, L.t); lay ||= L.t; good ||= m; const d = Math.min(L.hp, left * m); L.hp -= d; done += d; left -= d / m; if (L.hp <= 0 && left > .5 && f.lay.some(q => q.hp > 0)) { layerBreak(f, L.t); } if (left <= .01) break; if (L.hp <= 0 && L.t !== 'plush') { left *= .5; } }
  f.hit = 1; f.flash = .11; f.hurtT = 0; R && (R.dealt += done); const pt = o.pt || f.mid();
  f.numAcc = (f.numAcc || 0) + done; f.numCrit ||= o.crit; f.numEl = el; f.numPt = (f.numPt || new V()).copy(pt); f.numT ??= (o.src === 'burn' ? .2 : .045);
  if (lay === 'shield') { burst(pt, 3, 5, 0x8fe3ff, 4, .12, .3); snd('bubble', { pos: pt, v: .35, r: 1.4, lim: .06 }); } else if (lay === 'metal') { burst(pt, o.crit ? 6 : 3, 3, 0xffdf80, 7, .05, .22); snd('hit', { pos: pt, v: .35, lim: .05 }); } else burst(pt, o.crit ? 6 : 3, 0, 0xfff4e0, 3.4, .16, .32);
  if (o.dir && !f.boss) { const k = (o.knock || Math.min(3, dmg / f.maxHp * 9)) * (f.type === 'hippo' ? 0 : 1) / (1 + f.r); f.vel.x += o.dir.x * k; f.vel.z += o.dir.z * k; if (o.knock > 6) { f.vel.y = Math.max(f.vel.y, o.up ?? 4.5); f.air = true; f.thrown = .7; f.thrownBy = dmg; } f.flinch = Math.min(1, f.flinch + dmg / f.maxHp * 4); }
  const hp = f.hp(); if (hp <= 0) kill(f, o); else if (!f.boss && !f.elite && hp < f.maxHp * (HV('jaws') ? .38 : .24) && !f.stagUsed && f.type !== 'teeth' && o.src !== 'burn') { f.stagUsed = true; f.stag = 3.4; f.cancel?.(); word(f.top(), 4, '#3fd36b', .12); blip(520, .12, .18, 'triangle', 980); }
  return done;
}
function layerBreak(f, t) { const p = f.mid(); if (t === 'shield') { snd('shield', { pos: p, v: .7 }); burst(p, 14, 5, 0x8fe3ff, 7, .2, .5); part(p.x, p.y, p.z, 0, 0, 0, 1, f.h * 1.3, .15, 0x9fe8ff, { g: 0 }); } else if (t === 'metal') { snd('break', { pos: p, v: .8 }); burst(p, 12, 2, [0xb8c4d8, 0xf0b429, 0x7a8499], 8, .24, 1); part(p.x, p.y, p.z, 0, 0, 0, 1, f.h, .15, 0xffe08a, { g: 0 }); word(f.top(), 3, '#f0b429', .11); } f.stun = Math.max(f.stun, f.boss ? .3 : .5); }
export function applyStatus(f, el, base, str = 1) {
  if (f.dead || el === 'none' || !el) return; const dur = HV('cotton') ? 6 : 5; const other = els.find(e => e !== el && f.st[e] > 0);
  if (other && !(f.fuseCd > 0)) { f.st[other] = 0; f.fuseCd = f.boss ? 3 : 1.6; return fuse(f, [el, other].sort().join('+'), base); }
  f.st[el] = dur; if (el === 'fire') f.burn = Math.max(f.burn || 0, base * .34 * str); if (el === 'goo') f.gooD = Math.max(f.gooD || 0, base * .16 * str); if (el === 'zap') f.zapD = base; }
function fuse(f, k, base) { const p = f.mid(), F = FUSE[k]; if (!F) return; G.run && G.run.fused++; blip(300, .2, .2, 'sawtooth', 900);
  if (k === 'fire+goo') { boom(p, 3.6, 0xffb02b, { word: 0 }); word(p, 7, '#ffb02b', .17); for (const q of near(p, 4.4)) hurt(q, base * (q === f ? 2.6 : 1.7), { el: 'fire', src: 'fuse', pt: q.mid() }); }
  else if (k === 'fire+zap') { word(p, 5, '#ff6ad5', .15); if (f.big) hurt(f, base * 3, { el: 'zap', src: 'fuse' }); else { f.charm = 6; f.cancel?.(); } burst(p, 12, 1, 0xff6ad5, 5, .25, .5); }
  else { word(p, 6, '#b6f05a', .15); G.pools.push({ p: f.pos.clone(), r: 3, t: 5, d: Math.max(base * .9, f.maxHp * (f.boss ? .006 : .05)), el: 'goo', col: 0xb6f05a }); } }

export function kill(f, o = {}) {
  if (f.dead) return; f.dead = true; f.deadT = 0; f.cancel?.(); const R = G.run, P = G.P, p = f.mid(), base = o.dmg || 30; R.kills++; R.combo = (R.comboT > 0 ? R.combo : 0) + 1; R.comboT = 2.6; G.killHook?.(f, o);
  const d = o.dir ? o.dir.clone() : t1.subVectors(f.pos, P.pos).setY(0).normalize().clone(); f.vel.set(d.x * (o.knock || 6), 5 + rnd(2), d.z * (o.knock || 6)); f.spin = rnd(-9, 9);
  burst(p, f.big ? 30 : 12, 2, CONF, 7, .2, 1.1, { up: 4 }); burst(p, 7, 0, 0xfff4e0, 5, .42 * Math.max(.7, f.r * 1.5), .5); part(p.x, p.y, p.z, 0, 0, 0, 1, f.h * 1.1, .14, 0xffffff, { g: 0 }); snd('dart', { pos: p, v: .55, r: .7 }); thump(200, .09, .25, .16, 1500);
  if (Math.random() < .22 || f.big) word(f.top(), pick([0, 1, 2, 3]), pick(['#ff3b6b', '#ff8f2b', '#22b8ff', '#9b4dff']), f.big ? .24 : .15);
  if (o.src === 'gun' || o.src === 'melee') stop(f.big ? .09 : .028); shake(f.big ? .4 : .06);
  // stickers and affixes that react to kills
  const w = o.w, E = (e) => w && w.st.e[e]; const lv = R.lvlMul();
  if (o.src === 'gun' && w) { if (E('leech')) P.heal(3); if (E('refill')) w.mag = Math.min(w.st.mag, w.mag + Math.ceil(w.st.mag * .3)); if (E('frenzy')) P.frenzy = 2.5; if (E('boom')) blast(p, 3, 55 * lv, { src: 'boom' }); if (E('spreadcandy')) { const q = nearest(p, 9, f); if (q) { q.candy = 2; q.candyD = 60 * lv; } } }
  if (HV('pop') && Math.random() * 100 < HV('pop') && R.popN < 14) { R.popN++; burst(p, 9, 6, 0xfff2cf, 7, .3, .9); after(() => G.run === R && blast(p, 3.2, 42 * lv + f.maxHp * .12, { src: 'boom' }), 90); }
  if (HV('slime')) G.pools.push({ p: f.pos.clone(), r: HV('slime'), t: 5, d: 26 * lv, el: 'goo', col: 0x8be04e });
  if (HV('bowl')) f.bowl = HV('bowl') * lv; if (HV('glass')) P.cd = Math.max(0, P.cd - G.run.skillCd() * HV('glass') / 100);
  if (HV('donut') && (R.donut = (R.donutT > 0 ? R.donut : 0) + 1) >= 3) { R.donut = 0; P.heal(HV('donut')); } R.donutT = 3;
  if (HV('wing') && !P.ground) P.dashes = Math.min(P.maxDash(), P.dashes + 1);
  if (HV('comet') && ++R.comet >= 8) { R.comet = 0; comet(HV('comet') * lv); }
  if (syn('fire') && f.st.fire > 0) for (const q of near(p, 3.4, f)) applyStatus(q, 'fire', f.burn / .34);
  if (f.elite === 'bomb') { warn(f.pos.x, f.pos.y, f.pos.z, 4, .9); after(() => G.run === R && foeBlast(p, 4, 22 * R.foeDmg()), 900); }
  if (!f.noDrop) G.dropFor?.(f);
}
// explosion that hurts enemies (and barrels)
export function blast(p, r, dmg, o = {}) { const k = 1 + HV('horn') / 100; r *= 1 + HV('horn') / 200; dmg *= k; boom(p, r, o.col || (o.el && o.el !== 'none' ? ELEM[o.el].hex : 0xff8f2b), o); const hit = new Set();
  for (const f of near(p, r)) { const d = f.mid().distanceTo(p), q = clamp(1.15 - d / (r + f.r) * .6, .4, 1); if (d > 1.5 && !G.W.los(p, f.mid())) continue; t1.subVectors(f.mid(), p).normalize(); hurt(f, dmg * q, { src: 'boom', dir: t1.clone(), knock: 4 + q * 5, up: 3, ...o, pt: f.mid() }); if (o.el) applyStatus(f, o.el, dmg * .6); if (HV('pie') && Math.random() * 100 < HV('pie') && !f.boss) { f.stun = Math.max(f.stun, 1.8); f.pie = 1.8; burst(f.top(), 8, 0, 0xffffff, 3, .3, .5); } hit.add(f); }
  for (const b of G.W.barrels) if (!b.dead && Math.hypot(b.x - p.x, b.z - p.z) < r + .5 && !b.pend) { b.pend = 1; after(() => barrel(b), 120); }
  if (syn('boom') && !o.echo) { const q = p.clone(), R = G.run; after(() => G.run === R && blast(q, r * .8, dmg / k * .4, { ...o, echo: 1, word: 0 }), 380); }
  if (o.self) { const d = G.P.pos.distanceTo(p); if (d < r) G.P.vel.addScaledVector(t1.subVectors(G.P.pos, p).add(new V(0, 1, 0)).normalize(), 9 * (1 - d / r) + 3); } return hit; }
export function foeBlast(p, r, dmg, o = {}) { boom(p, r, o.col || 0xff5a3c, o); const d = Math.hypot(G.P.pos.x - p.x, G.P.pos.y + .9 - p.y, G.P.pos.z - p.z); if (d < r + .35 && G.W.los(p, t2.copy(G.P.pos).setY(G.P.pos.y + 1))) G.P.hurt(dmg * clamp(1.2 - d / r * .6, .5, 1), p); for (const a of G.allies) if (a.p.distanceTo(p) < r) a.hp -= dmg; }
export function barrel(b) { if (b.dead) return; b.dead = true; b.box.off = true; b.m.parent?.remove(b.m); const lv = G.run ? G.run.lvlMul() : 1, p = new V(b.x, b.y + .7, b.z); blast(p, 5, 130 * lv, { el: 'fire', src: 'boom' }); if (G.P.pos.distanceTo(p) < 4) G.P.hurt(14, p); }
export function comet(d) { let b = null, bn = 0; for (const f of G.foes) if (!f.dead) { const n = near(f.mid(), 5).length + (f.big ? 2 : 0); if (n > bn) { bn = n; b = f; } } if (!b) return; const p = b.pos.clone(); warn(p.x, p.y, p.z, 4.5, .8, 0x57c8ff); const a = new V(p.x + 14, p.y + 30, p.z + 8), R = G.run; for (let i = 0; i < 12; i++) after(() => { if (G.run !== R) return; const q = a.clone().lerp(p, i / 12); burst(q, 4, 0, [0xffb02b, 0xff6a2b, 0xfff0c0], 2, .8, .4); }, i * 62); after(() => G.run === R && blast(p.clone().setY(p.y + .5), 5, d, { src: 'boom', col: 0x57c8ff }), 780); }
export function zapChain(f, n, dmg, hitSet) { let a = f; const S = hitSet || new Set([f]); for (let i = 0; i < n; i++) { const q = nearest(a.mid(), 9, S); if (!q) break; S.add(q); arc(a.mid(), q.mid()); hurt(q, dmg, { el: 'zap', src: 'chain', pt: q.mid() }); applyStatus(q, 'zap', dmg); a = q; } if (S.size > 1) snd('zap', { pos: f.pos, v: .5 }); }
export function arc(a, b, col = 0x7fdcff) { let p = a.clone(); const n = 5; for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(new V(rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5))); tracer(p, q, col, .07, .13); p = q; } }

// ---- a gun bullet lands ----
export function gunHit(f, w, h, o = {}) { // h: {pt, dir, crit, dist, bounces, frac}
  const S = w.st, P = G.P, R = G.run, pr = o.noProc !== true; let crit = h.crit || Math.random() * 100 < HV('clover') || P.sureCrit > 0 || (h.ric && syn('bounce')); if (S.noCrit) crit = crit && Math.random() < .5;
  const c = { dist: h.dist ?? P.pos.distanceTo(f.pos), full: f.hp() >= f.maxHp * .995, magLeft: w.mag / S.mag, air: !P.ground, slide: P.slide, status: f.st.fire > 0 || f.st.goo > 0 || f.st.zap > 0, big: f.big, hp: P.hp / P.maxHp, get alone() { return near(f.mid(), 7, f).length === 0; } };
  let aff = S.aff; for (const a of w.affix) { const A = AFFIX[a]; if (A.f) aff *= A.f(c); }
  let b = 1 + (c.air ? (HV('wing') + (P.glide ? HV('chute') : 0)) / 100 : 0) + Math.min(1, Math.hypot(P.vel.x, P.vel.z) / 16) * HV('coaster') / 100 + (P.hp < P.maxHp * .4 ? HV('angry') / 100 : 0) + HV('pig') / 100 * R.coins / 100 + (P.duo > 0 ? HV('duo') / 100 : 0) + (h.bounces || 0) * HV('pinball') / 100;
  if (HV('aim')) { f.agg = (f.aggT > 0 ? f.agg : 0) + 1; f.aggT = 2; b += Math.min(HV('aim') / 100, f.agg * .05 * (S.slowGun ? 2 : 1)); }
  let d = S.dmg * (h.frac ?? 1) * aff * b * (o.mul || 1); if (crit) { d *= S.crit * (P.ads && HV('scope') ? 1 + HV('scope') / 100 : 1); }
  if (S.e.double) { if (h.crit) { w.dbl = Math.min(6, (w.dbl || 1) * 2); } }
  const el = S.el; hurt(f, d, { el, crit, pt: h.pt, dir: h.dir, src: 'gun', w, knock: o.knock, dmg: d }); f.numCrit = f.numCrit || crit; G.hitMark?.(crit, f.dead);
  if (crit) snd('crit', { v: .3, lim: .05 }); else blip(1500 + rnd(200), .025, .05, 'triangle');
  if (!pr) return d; const q = Math.min(1, S.proc), one = S.dmg;
  if (el !== 'none' && Math.random() < q * (S.spark ? 1.7 : 1)) applyStatus(f, el, one * 1.1 + 8 * R.lvlMul()); const lv = R.lvlMul();
  if (HV('chili') && Math.random() * 100 < HV('chili') * S.pc) applyStatus(f, 'fire', 34 * lv); if (HV('sour') && Math.random() * 100 < HV('sour') * S.pc) applyStatus(f, 'goo', 34 * lv);
  if (HV('cotton') && !f.boss) { f.sticky = (f.sticky || 0) + S.pc * 1.2; f.slow = 1.2; if (f.sticky > 9) { f.sticky = 0; f.stun = Math.max(f.stun, HV('cotton')); burst(f.mid(), 8, 0, 0xffa8dc, 3, .4, .6); } }
  if (crit) { if (HV('soda') && Math.random() < S.pc * 2.2) zapChain(f, HV('soda'), d * .4); if (HV('prism') && Math.random() * 100 < HV('prism') * S.pc * 1.6) applyStatus(f, pick(els), 34 * lv); if (HV('tomato') && f.st.fire > 0) { for (const g of near(h.pt, 3, f)) { hurt(g, d * HV('tomato') / 100, { el: 'fire', src: 'chain' }); applyStatus(g, 'fire', 30 * lv); } burst(h.pt, 7, 5, 0xff5a2b, 6, .2, .5); } if (S.e.free && Math.random() < .4) w.mag = Math.min(S.mag, w.mag + 1); if (syn('crit')) P.quickRel = true; if (S.brand === 'grand') ric(f, w, d * .55, h); }
  if (syn('zap') && f.st.zap > 0 && Math.random() < .12) zapChain(f, 2, d * .5);
  if (!h.ric && HV('beach') && Math.random() * 100 < HV('beach') * Math.min(1, S.pc * 1.5)) ric(f, w, d * .6, h);
  if (S.loud && !o.splashed) { const r = 1.6 + HV('horn') / 80; part(h.pt.x, h.pt.y, h.pt.z, 0, 0, 0, 1, r * 1.1, .1, 0x8fdcff, { g: 0 }); for (const g of near(h.pt, r, f)) hurt(g, d * .45, { el, src: 'boom' }); }
  if (S.e.kernels) { const p = h.pt.clone(), R0 = G.run; if (Math.random() < .5) { part(p.x, p.y, p.z, 0, 1, 0, 6, .3, .5, 0xfff2cf); after(() => { if (G.run !== R0) return; burst(p, 4, 6, 0xfff2cf, 4, .2, .5); for (const g of near(p, 1.8)) hurt(g, one * 1.1, { src: 'boom' }); thump(300, .05, .2, .2, 1800); }, 420); } }
  if (S.base.balloon && !f.dead) { f.bal = (f.bal || 0) + 1; if (f.bal >= 3) { f.bal = 0; blast(f.mid(), 2.6, one * 1.5, { src: 'boom', col: 0xff5b7f }); } }
  return d;
}
function ric(f, w, d, h) { const S = new Set([f]); let a = f, n = 1 + (HV('pinball') ? 1 : 0); for (let i = 0; i < n; i++) { const q = nearest(a.mid(), 12, S, true); if (!q) break; S.add(q); const hp = syn('bounce') && q.head ? q.head : q.mid(); tracer(a.mid(), hp, 0xffe9a0, .05, .1); hurt(q, d * (1 + (i + 1) * HV('pinball') / 100) * (syn('bounce') ? w.st.crit : 1), { el: w.st.el, src: 'chain', crit: syn('bounce'), pt: hp }); a = q; } }

// ---- projectiles ----
const geos = {}, mats = {};
const look = (k) => { if (geos[k]) return [geos[k], mats[k]]; let g, m; const L = (c, o) => tmat({ color: c }, { rim: .6, hatch: 0, ...o });
  if (k === 'dog') { g = new THREE.CapsuleGeometry(.12, .34, 4, 8); g.rotateX(Math.PI / 2); m = L(0xd98a3c); } else if (k === 'ring') { g = new THREE.TorusGeometry(.3, .07, 8, 20); g.rotateX(Math.PI / 2); m = L(0xff4f6d, { glow: .7 }); }
  else if (k === 'rocket') { g = new THREE.ConeGeometry(.14, .6, 8); g.rotateX(Math.PI / 2); m = L(0xe8443a, { glow: .5 }); } else if (k === 'shirt') { g = new THREE.BoxGeometry(.5, .34, .5); m = L(0xffd24a, { glow: .3 }); }
  else if (k === 'bubble' || k === 'fbubble') { g = new THREE.SphereGeometry(.34, 14, 10); m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,v; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'layout(location=1) out vec4 gI; varying vec3 n,v; void main(){ float f=1.-max(dot(n,v),0.); vec3 c=mix(vec3(.5,.95,1.),vec3(1.,.5,.95),f); gl_FragColor=vec4(c*(.6+f*1.4)+step(.96,dot(n,normalize(vec3(-.5,.6,.6)))),.16+f*f*.84); gI=vec4(0.); }' }); }
  else if (k === 'ticket') { g = new THREE.BoxGeometry(.3, .05, .46); m = L(0xffd24a, { glow: 1.1 }); } else if (k === 'corn') { g = new THREE.IcosahedronGeometry(.19, 0); m = L(0xfff0b8, { glow: .9 }); }
  else if (k === 'laser') { g = new THREE.CapsuleGeometry(.07, .7, 3, 6); g.rotateX(Math.PI / 2); m = L(0xff4fd0, { glow: 2.4 }); } else if (k === 'duckling') { g = new THREE.SphereGeometry(.38, 10, 8); const b = new THREE.ConeGeometry(.14, .3, 6); b.rotateX(Math.PI / 2); b.translate(0, .05, .42); m = L(0xffd21f, { glow: .5 }); } else if (k === 'cymbal') { g = new THREE.CylinderGeometry(.95, .95, .09, 20); m = L(0xffc93a, { glow: .9 }); }
  else if (k === 'card') { g = new THREE.BoxGeometry(.42, .05, .6); m = L(0xff4fa8, { glow: 1.3 }); } else if (k === 'shell') { g = new THREE.SphereGeometry(.34, 10, 8); m = L(0x5b4a6b, { glow: .2 }); } else { g = new THREE.SphereGeometry(.16, 8, 6); m = L(0xfff0b8, { glow: 1 }); }
  g.userData.keep = 1; geos[k] = g; mats[k] = m; return [g, m]; };
const pool = {};
export function shoot(o) { // {p, v, g, r, look, team, dmg, w, ...}
  const [g, m] = look(o.look || 'ball'); const M = (pool[o.look] ||= []).pop() || new THREE.Mesh(g, m); M.castShadow = false; M.scale.setScalar(o.sc || 1); G.scene.add(M); M.position.copy(o.p); const s = Object.assign({ m: M, t: 0, life: 4, g: 0, r: .15, hits: new Set(), bn: 0 }, o); s.p = o.p.clone(); s.v = o.v.clone(); if (G.shots.length > 220) drop(G.shots.shift()); G.shots.push(s); return s; }
const drop = (s) => { G.scene.remove(s.m); (pool[s.look] ||= []).push(s.m); };
export function clearShots() { G.shots.forEach(drop); G.shots.length = 0; }
export function updShots(dt) {
  const P = G.P, pc = t2.copy(P.pos).setY(P.pos.y + P.eyeH * .62).clone(); const d = new V();
  for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i]; s.t += dt; let dead = s.t > s.life; const sp = s.orbit > 0 ? 0 : 1;
    if (s.orbit > 0) { s.orbit -= dt; s.a0 = (s.a0 || 0) + dt * 5; s.p.set(P.pos.x + Math.cos(s.a0 + s.oi) * 1.7, P.pos.y + 1.1, P.pos.z + Math.sin(s.a0 + s.oi) * 1.7); for (const q of G.shots) if (q.team === 'foe' && q.p.distanceTo(s.p) < .8) q.t = 99; if (s.orbit <= 0) { const f = nearest(s.p, 30); s.v.copy(f ? d.subVectors(f.mid(), s.p).normalize() : P.dir()).multiplyScalar(16).clone(); } }
    if (sp && !dead) {
      s.v.y -= s.g * dt; if (s.drag) { const k = Math.exp(-s.drag * dt); s.v.multiplyScalar(k); }
      if (s.home) { const f = s.tgt && !s.tgt.dead ? s.tgt : (s.tgt = nearest(s.p, 16, s.hits)); if (f) { d.subVectors(f.mid(), s.p).normalize(); s.v.addScaledVector(d, s.home * 7 * dt); const L = s.v.length(), M = s.maxV || 14; if (L > M) s.v.multiplyScalar(M / L); } } if (s.hp && s.team === 'foe') { d.subVectors(pc, s.p).normalize(); const L = s.v.length(); s.v.addScaledVector(d, s.hp * dt).setLength(L); }
      if (s.back && s.t > s.back && !s.ret) { s.ret = 1; s.hits.clear(); } if (s.ret) { d.subVectors(s.from.mid(), s.p); if (d.length() < 2) dead = true; d.normalize(); s.v.lerp(d.multiplyScalar(s.sp0), dt * 5); }
      const L = s.v.length() * dt; d.copy(s.v).normalize(); const wh = L > 0 ? G.W.ray(s.p, d, L + s.r * .6) : null; let far = wh ? wh.t : L;
      if (s.ghost) { } else if (s.team === "me") {
        let best = null; for (const f of G.foes) { if (s.hits.has(f)) continue; const h = rayFoe(f, s.p, d, far, s.r); if (h && (!best || h.t < best.t)) best = h; }
        if (best) { s.p.addScaledVector(d, best.t); dead = hitShot(s, best, d) || dead; if (!dead) s.p.addScaledVector(d, .05); far = 0; }
        else if (wh) { s.p.addScaledVector(d, Math.max(0, wh.t - s.r * .5)); dead = wallShot(s, wh, d); far = 0; }
      } else { // enemy shots
        const c = closest(s.p, d, far, P.pos.x, P.pos.y + .3, P.pos.y + P.eyeH, P.pos.z);
        if (!s.charm && c[0] < s.r + .34) { if (P.reflect > 0) { s.team = 'me'; s.v.negate().multiplyScalar(1.3); s.dmgR = 1; s.t = 0; s.ret = s.back = 0; snd('hit', { v: .5, r: 1.5 }); burst(s.p, 5, 1, 0xfff0a0, 4, .2, .3); } else if (s.splash) { foeBlast(s.p.clone(), s.splash, s.dmg); dead = true; } else { P.hurt(s.dmg, s.p); dead = !s.back; if (s.back) s.charm = .5; } far = 0; }
        else if (s.charm === true) { for (const f of G.foes) if (!(f.charm > 0) && rayFoe(f, s.p, d, far, s.r)) { hurt(f, s.dmg * 8 * G.run.lvlMul(), { src: 'skill' }); dead = true; break; } } else for (const a of G.allies) if (a.p.distanceTo(s.p) < 1.1) { a.hp -= s.dmg; dead = true; }
        if (!dead && wh) { if (wh.box && G.W.barrels.some(b => b.box === wh.box && (barrel(b), 1))) { } if (s.splash) { foeBlast(s.p.clone().addScaledVector(d, wh.t - .2), s.splash, s.dmg); dead = true; } else if (s.bounce > 0) { s.bounce--; s.p.addScaledVector(d, wh.t - .05); s.v.reflect(wh.n).multiplyScalar(.85); far = 0; snd('quack', { pos: s.p, v: .4 }); } else if (!s.back) { dead = true; burst(s.p, 3, 0, 0xfff0d0, 2, .14, .25); } }
        if (typeof s.charm === 'number') { s.charm -= dt; if (s.charm <= 0) s.charm = 0; } }
      if (!dead) s.p.addScaledVector(d, far); if (s.p.y < -12) dead = true;
    }
    if (s.trail) { s.tr = (s.tr || 0) + dt; if (s.tr > .025) { s.tr = 0; part(s.p.x, s.p.y, s.p.z, rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5), 0, .3, .4, Math.random() < .4 ? 0xffb02b : 0xfff0d8); } }
    if (s.fuse && s.t > s.fuse) { explodeShot(s); dead = true; }
    if (dead) { if (s.team === 'me' && s.splash && s.t > s.life && !s.done) explodeShot(s); drop(s); G.shots.splice(i, 1); continue; }
    s.m.position.copy(s.p); if (s.v.lengthSq() > .1) { t1.copy(s.p).add(s.v); s.m.lookAt(t1); } if (s.look === 'ring' || s.look === 'cymbal') s.m.rotation.set(.25, s.t * 20, .15); if (s.look === 'corn' || s.look === 'duckling' || s.look === 'dog') s.m.rotation.x += s.t * 8; if (s.look === 'bubble') s.m.scale.setScalar((s.sc || 1) * (1 + Math.sin(s.t * 9 + i) * .07) * Math.min(1, s.t * 6));
  } }
function explodeShot(s) { if (s.done) return; s.done = 1; const w = s.w; if (!w) return blast(s.p.clone(), s.splash || 2.5, s.dmg, { el: s.el, src: 'skill' }); const S = w.st; if (s.look === 'bubble') { burst(s.p, 6, 5, 0xa8f0ff, 4, .14, .3); snd('bubble', { pos: s.p, v: .5, r: 1.3 }); for (const f of near(s.p, s.splash)) { if (!s.hits.has(f)) gunHit(f, w, { pt: f.mid(), dir: null, frac: .6 }, { noProc: true }); } for (const q of G.shots) if (q !== s && q.look === 'bubble' && !q.done && !(q.orbit > 0) && q.p.distanceTo(s.p) < 1.6) after(() => { q.t = 99; }, 60); return; }
  const p = s.p.clone(), k = S.aff * (s.mul || 1); blast(p, s.splash * (S.loud ? 1.25 : 1), S.dmg * k * (s.frac || 1), { el: S.el === 'none' ? undefined : S.el, src: 'gun', w, self: 1 });
  if (S.e.cluster && !s.child) for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28; shoot({ ...prOf(w), p: p.clone().add(new V(0, .3, 0)), v: new V(Math.cos(a) * 6, 7, Math.sin(a) * 6), w, team: 'me', child: 1, frac: .4, splash: 2.4, sc: .7, fuse: .9 + i * .1, hits: new Set(), t: 0 }); }
  if (S.e.swarm && !s.child) for (let i = 0; i < 4; i++) { const a = rnd(6.28); shoot({ look: 'rocket', p: p.clone().add(new V(0, .5, 0)), v: new V(Math.cos(a) * 9, 10, Math.sin(a) * 9), w, team: 'me', child: 1, frac: .32, splash: 2.2, sc: .6, home: 9, maxV: 24, trail: 1, r: .12, life: 3 }); } }
export const prOf = (w) => { const p = w.st.base.pr; return { look: p.look, g: p.g, r: p.r, splash: p.splash, bounce: p.bounce, fuse: p.fuse, home: p.home, life: p.life || 4, drag: p.drag, trail: p.trail, knock: p.knock, ric: p.ric, pierce: p.pierce, maxV: 15 }; };
function hitShot(s, h, d) { const f = h.f; s.hits.add(f); if (s.dmgR) { hurt(f, s.dmg * 7 * G.run.lvlMul(), { src: 'skill', dir: d.clone() }); return true; } if (!s.w) { if (s.splash) { explodeShot(s); return true; } hurt(f, s.dmg, { el: s.el, src: 'skill', dir: d.clone() }); return true; }
  const S = s.w.st; if (s.splash && s.look !== 'bubble') { gunHit(f, s.w, { pt: s.p.clone(), dir: d.clone(), crit: h.crit, frac: .25 * (s.frac || 1) }); explodeShot(s); return true; }
  gunHit(f, s.w, { pt: s.p.clone(), dir: d.clone(), crit: h.crit, bounces: s.bn, frac: s.frac, ric: s.bn > 0 }, { knock: s.knock, mul: s.mul }); if (s.look === 'bubble') { explodeShot(s); return true; } if (S.loud) boomSmall(s.p); if (S.e.pile && s.knock) f.pile = .8;
  if (s.ric > 0 || S.e.endless) { const q = nearest(s.p, 16, S.e.endless && s.hits.size > 6 ? new Set([f]) : s.hits, true); if (q && s.bn < 24) { s.ric--; s.bn++; const sp = s.v.length(); s.v.subVectors(syn('bounce') && q.head ? q.head : q.mid(), s.p).setLength(sp); s.t = 0; snd('hit', { pos: s.p, v: .4, r: 1.5 }); return false; } }
  if (s.pierce > 0) { s.pierce--; return false; } return true; }
const boomSmall = (p) => part(p.x, p.y, p.z, 0, 0, 0, 1, 1.5, .1, 0x8fdcff, { g: 0 });
function wallShot(s, h, d) { const b = h.box && G.W.barrels.find(b => b.box === h.box && !b.dead); if (b) { barrel(b); return true; } if (!s.w || s.dmgR) { if (s.splash) explodeShot(s); return true; } if (s.bounce > 0) { s.bounce--; s.v.reflect(h.n); s.v.multiplyScalar(.62); snd('land', { pos: s.p, v: .3, r: 1.6 }); return false; }
  if (s.look === 'ring') { if (s.ric > 0) { s.ric--; s.bn++; s.v.reflect(h.n); snd('hit', { pos: s.p, v: .35, r: 1.6 }); const q = nearest(s.p, 14, null, true); if (q) s.v.setLength(s.v.length()).lerp(t1.subVectors(q.mid(), s.p).setLength(s.v.length()), .8); return false; } } if (s.splash) { explodeShot(s); return true; } burst(s.p, 5, 0, 0xfff0d0, 3, .2, .3); return true; }
// ground pools (acid, fire trails)
export function updPools(dt) { for (let i = G.pools.length - 1; i >= 0; i--) { const q = G.pools[i]; q.t -= dt; if (!q.m) q.m = warn(q.p.x, G.W.ground(q.p.x, q.p.z, q.p.y + .5), q.p.z, q.r, q.t, q.col); q.k = (q.k || 0) - dt; if (q.k <= 0) { q.k = .3; for (const f of G.foes) if (!f.dead && Math.hypot(f.pos.x - q.p.x, f.pos.z - q.p.z) < q.r + f.r && Math.abs(f.pos.y - q.p.y) < 1.8) { hurt(f, q.d * .3, { el: q.el, src: 'burn' }); if (q.el === 'goo') { f.st.goo = Math.max(f.st.goo, 1.2); if (syn('goo')) { const L = f.lay.find(l => l.t === 'metal' && l.hp > 0); if (L) L.hp = Math.max(1, L.hp - L.max * .05); } } else if (q.el === 'fire') applyStatus(f, 'fire', q.d * .8); } if (Math.random() < .8) { const a = rnd(6.28), r = Math.sqrt(rnd()) * q.r; part(q.p.x + Math.cos(a) * r, q.p.y + .15, q.p.z + Math.sin(a) * r, 0, 1.2, 0, q.el === 'fire' ? 0 : 5, .24, .5, q.col, { g: -1 }); } } if (q.t <= 0) { q.m?.kill(); G.pools.splice(i, 1); } } }
