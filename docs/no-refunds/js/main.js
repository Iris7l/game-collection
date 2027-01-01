import { THREE, Gfx, U } from './gfx.js'; import { G, save, runTimers } from './g.js'; import { World, clamp } from './world.js'; import { loadAll, A } from './assets.js';
import { initAudio, AU, snd, setVol, music, ambience } from './audio.js'; import { initFX, FX, updFX } from './fx.js'; import { updShots, updPools, rayFoe } from './combat.js'; import { updFoes, updWaves } from './foes.js';
import { Player, K, M, updAllies, clearAllies } from './player.js'; import { updRun, newRun } from './run.js'; import { UI, makeThumbs, lock, lockFail, close } from './ui.js';
const $ = (s) => document.querySelector(s), cv = $('#c'), Q = new URLSearchParams(location.search); G.bot = Q.get('bot') ? 1 : 0; G.M = M; G.K = K;
const gfx = G.gfx = new Gfx(cv); gfx.maxPR = Math.min(2, devicePixelRatio) * G.set.qual; if (Q.get('scale')) { gfx.lockScale = +Q.get('scale'); }
const scene = G.scene = new THREE.Scene(); const cam = G.cam = new THREE.PerspectiveCamera(78, 1, .05, 900); G.pools = []; G.allies = []; G.inter = []; G.rt = 0;
addEventListener('resize', () => gfx.resize());
// ---- input ----
const play = () => G.mode === 'play' && !G.modal && !G.fading;
const use = (k) => { const o = G.near; if (!o || o.done) return; if (k === 'X') { o.scrap?.(); o.scrap && UI.near(); return; } o.use(); G.near = null; };
addEventListener('keydown', e => { if (e.code === 'Tab' || e.code === 'Space' || (e.ctrlKey && /Key[WASDRFC]/.test(e.code))) e.preventDefault(); if (e.repeat) return; K[e.code] = 1; if (G.modal) { G.modalKey?.(e.code); return; } if (!play()) return; if (e.code === 'KeyE') return use('E'); if (e.code === 'KeyX') return use('X'); if (e.code === 'KeyP' || (e.code === 'Escape' && !document.pointerLockElement)) return UI.pause(); if (!G.P.dead) G.P.key(e.code); });
addEventListener('keyup', e => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; M.l = M.r = 0; if (play() && !G.bot) UI.pause(); });
addEventListener('mousemove', e => { if (!play()) return; const lk = document.pointerLockElement === cv; if (!lk && !G.nolock) return; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; M.dx += e.movementX; M.dy += e.movementY; if (!lk) { M.ex = e.clientX / innerWidth; } });
addEventListener('mousedown', e => { if (G.modal || G.mode !== 'play') return; if (!document.pointerLockElement && !G.nolock && !G.bot) { lock(); return; } if (e.button === 0) M.l = 1; if (e.button === 2) M.r = 1; });
addEventListener('mouseup', e => { if (e.button === 0) M.l = 0; if (e.button === 2) M.r = 0; }); addEventListener('contextmenu', e => e.preventDefault()); let wt = 0; addEventListener('wheel', e => { if (play() && performance.now() - wt > 160) { wt = performance.now(); G.P.key('Wheel'); } }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { G.locked = 1; G.nolock = 0; $('#re')?.classList.remove('on'); } if (!document.pointerLockElement && play() && !G.nolock && !G.bot) UI.pause(); }); document.addEventListener('pointerlockerror', lockFail);
document.addEventListener('visibilitychange', () => { if (document.hidden && play() && !G.bot) UI.pause(); });
// ---- loop ----
let last = performance.now(); const uf = () => gfx.pFin.uniforms;
export function sim(dt) { // one simulation step
  const P = G.P; G.dt = dt; G.t += dt; runTimers(); if (!G.run || !G.W.ready) return; if (!P.dead) P.update(dt); else { P.vel.y -= 20 * dt; P.pos.y = Math.max(G.W.ground(P.pos.x, P.pos.z, P.pos.y), P.pos.y + P.vel.y * dt); P.cam(dt); }
  G.ft = (G.ft || 0) - dt; if (G.ft <= 0) { G.ft = .2; G.W.flow(P.pos); } updFoes(dt); updShots(dt); updWaves(dt); updPools(dt); updAllies(dt); updRun(dt); updFX(dt); }
G.sim = sim;
function frame(now) { requestAnimationFrame(frame); const rd = Math.min(.05, (now - last) / 1000); last = now; G.rt += rd; if (G.hold) return; if (G.nolock && play() && M.ex !== undefined) { const e = M.ex < .06 ? M.ex - .06 : M.ex > .94 ? M.ex - .94 : 0; M.dx += e * 22000 * rd; }
  const active = (G.mode === 'play' || G.mode === 'over') && !G.modal; if (active || (G.mode === 'over' && G.run)) { let k = 1; if (FX.hitstop > 0) { FX.hitstop -= rd; k = .04; } if (G.slowT > 0) { G.slowT -= rd; k *= .3; } const n = rd * k > .024 ? 2 : 1; for (let i = 0; i < n; i++) sim(rd * k / n); }
  draw(rd); }
function draw(rd) { const P = G.P, R = G.run; if (!G.W?.ready || !R) return; U.uTime.value = G.t; G.W.update(G.t, rd, cam.position); { const u = uf(); const low = P.hp < P.maxHp * .3 && !P.dead; u.uHurt.value = P.hurtV; u.uLow.value = low ? .55 + .25 * Math.sin(G.rt * 5) : P.dead ? 1 : 0; u.uSpeed.value = (P.speedK || 0) * .8 + (P.dashT > 0 ? .8 : 0); u.uAb.value = P.hurtV * .6 + (P.fovK || 0) * .3; G.fl = Math.max(0, (G.fl || 0) - rd * 2); u.uFlash.value = G.fl; u.uSlow.value = G.slowT > 0 ? 1 : 0; u.uSat.value = P.dead ? .25 : 1; }
  if (!G.modal) { const e = cam.position, d = P.dir(); G.aimed = null; const w = G.W.ray(e, d, 90), L = w ? w.t : 90; for (const f of G.foes) if (rayFoe(f, e, d, L, .05)) { G.aimed = f; break; } UI.frame(rd); }
  gfx.render(scene, cam, P.vs, P.vc); if (!gfx.lockScale) gfx.adapt(rd); }
G.draw = draw;
// ---- boot ----
(async () => { const bar = $('#boot i'), tx = $('#boot p'); const touch = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; if (touch) $('#boot').classList.add('touch'); gfx.resize(); G.W = new World(scene);
  try { await Promise.all([document.fonts.load('40px Lucky', '0123456789'), document.fonts.load('40px SmileySans', '概不退款')]); } catch { }
  await loadAll(p => { bar.style.width = p * 100 + '%'; }); if (A.missing.length) console.log('missing', A.missing.join()); initFX(scene); makeThumbs(); G.P = new Player(); UI.init(); try { G.credits = await (await fetch('credits.html')).text(); } catch { } $('#boot').classList.add('rdy');
  const go = async () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); $('#boot').remove(); UI.title(); await initAudio(); setVol(); music(AU.want || ['hub']); };
  if (G.bot) { $('#boot').remove(); UI.title(); } else { addEventListener('pointerdown', go); addEventListener('keydown', go); } requestAnimationFrame(frame); document.title = G.bot ? 'ready' : document.title; G.ready = 1; window.G = G; G.newRun = newRun; window.claude?.hot?.ready?.(); })().catch(e => { console.error('boot', e.stack || e); const t = $('#boot p'); if (t) t.textContent = '加载失败，请刷新页面再试一次。'; });
