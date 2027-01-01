import { G } from './g.js';
const P = 'assets/'; let ac, master, sfx, mus, amb, duck, lp, list = {}, buf = {}, last = {}, song = null, ambN = null, voice = null, noise;
export const AU = { ready: false };
const fetchBuf = async (u) => buf[u] ||= await fetch(P + u).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
export async function initAudio() { // must run from a click
  if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .16;
  master = ac.createGain(); master.connect(comp); comp.connect(ac.destination); sfx = ac.createGain(); sfx.connect(master); duck = ac.createGain(); duck.connect(master); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 20000; mus = ac.createGain(); mus.connect(lp); lp.connect(duck); amb = ac.createGain(); amb.gain.value = .22; amb.connect(duck);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setVol(); list = await fetch(P + 'snd/list.json').then(r => r.json()).catch(() => ({})); AU.ready = true;
  for (const k in list) if (!k.startsWith('amb')) list[k].forEach(f => fetchBuf('snd/' + f));
  if (AU.want) music(AU.want);
}
export function setVol() { if (!ac) return; master.gain.value = G.set.vol; mus.gain.value = G.set.mus * .5; }
// name, {v volume, r rate, pos world position, lim seconds between repeats}
export function snd(name, o = {}) {
  if (!AU.ready || ac.state !== 'running') return; const now = ac.currentTime; if (now - (last[name] || 0) < (o.lim ?? .035)) return; last[name] = now;
  const fs = list[name]; const b = fs && buf['snd/' + fs[o.i ?? (Math.random() * fs.length | 0)]]; let v = (o.v ?? .6), pan = 0;
  if (o.pos && G.P) { const c = G.cam, dx = o.pos.x - c.position.x, dz = o.pos.z - c.position.z, d = Math.hypot(dx, dz); v *= 1 / (1 + d * .07); const y = G.P.yaw; pan = d > 1 ? (dx * Math.cos(y) - dz * Math.sin(y)) / d * .7 : 0; if (v < .02) return; }
  const g = ac.createGain(); g.gain.value = v; const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(sfx);
  if (b) { const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.r ?? 1) * (1 + (Math.random() - .5) * (o.vary ?? .1)) * (G.slow ? .75 : 1); s.connect(g); s.start(now + (o.dly || 0), 0, o.len || undefined); }
  return g;
}
// synthesised punch under the samples: a falling sine and a burst of noise
export function thump(f = 120, t = .12, v = .5, n = .3, hp = 800) {
  if (!AU.ready || ac.state !== 'running') return; const a = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 2.2, a); o.frequency.exponentialRampToValueAtTime(f * .5, a + t); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + t); o.connect(g); g.connect(sfx); o.start(a); o.stop(a + t);
  if (n) { const s = ac.createBufferSource(), h = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = hp; q.gain.setValueAtTime(n, a); q.gain.exponentialRampToValueAtTime(.001, a + t * .8); s.connect(h); h.connect(q); q.connect(sfx); s.start(a, Math.random() * .5, t); }
}
export function blip(f = 660, t = .07, v = .15, type = 'square', to) { if (!AU.ready || ac.state !== 'running') return; const a = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + t); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + t); o.connect(g); g.connect(sfx); o.start(a); o.stop(a + t); }
export async function music(names) { AU.want = names; if (!AU.ready) return; names = names.length ? names : ['hub']; const k = names.join(); if (song?.k === k) return; if (song) { const s = song; s.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2); setTimeout(() => { s.dead = 1; try { s.s.stop(); } catch { } }, 1300); }
  const me = song = { k, g: ac.createGain() }; me.g.gain.setValueAtTime(0, ac.currentTime); me.g.gain.linearRampToValueAtTime(1, ac.currentTime + .8); me.g.connect(mus); let i = names.length > 1 ? 1 : 0;
  const play = async () => { if (me.dead || song !== me) return; const b = await fetchBuf('mus/' + names[i % names.length] + '.mp3'); i++; if (!b || me.dead || song !== me) return; const s = ac.createBufferSource(); s.buffer = b; if (names.length === 1) { s.loop = true; s.loopStart = .03; s.loopEnd = b.duration - .05; } else s.onended = play; s.connect(me.g); s.start(0, .03); me.s = s; }; play(); }
export async function ambience(n) { if (!AU.ready) { AU.amb = n; return; } try { ambN?.stop(); } catch { } const b = list[n] && await fetchBuf('snd/' + list[n][0]); if (!b) return; ambN = ac.createBufferSource(); ambN.buffer = b; ambN.loop = true; ambN.connect(amb); ambN.start(); }
export function calm(on) { if (ac) lp.frequency.setTargetAtTime(on ? 620 : 20000, ac.currentTime, on ? .5 : .15); }
export async function say(file) { if (!AU.ready) return 0; const b = await fetchBuf('voice/' + file + '.mp3'); if (!b) return 0; try { voice?.stop(); } catch { } voice = ac.createBufferSource(); voice.buffer = b; const g = ac.createGain(), h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 260; g.gain.value = 1.5; voice.connect(h); h.connect(g); g.connect(master); duck.gain.setTargetAtTime(.45, ac.currentTime, .1); voice.onended = () => duck.gain.setTargetAtTime(1, ac.currentTime, .3); voice.start(); return b.duration; }
