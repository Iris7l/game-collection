// Shared game state. Modules attach themselves here so they can talk without import cycles.
export const G = { t: 0, dt: 0, scale: 1, foes: [], shots: [], drops: [], hooks: {}, mode: 'menu', set: { vol: .8, mus: .6, sens: 1, fov: 78, shake: 1, inv: 0, qual: 1, num: 1 } };
export const save = (() => { const k = 'norefunds1'; let d = {}; try { d = JSON.parse(localStorage.getItem(k) || '{}'); } catch { } d = Object.assign({ tickets: 0, meta: {}, unlock: {}, seen: {}, seenG: {}, runs: 0, wins: 0, best: 0, vip: 0, maxVip: 0, skill: 'spin', set: {}, tut: {}, endless: 0 }, d); Object.assign(G.set, d.set); return { d, put() { d.set = G.set; try { localStorage.setItem(k, JSON.stringify(d)); } catch { } } }; })();
// timers that follow game time, so pausing and slow motion never break an attack
const tm = []; export const after = (fn, ms) => { tm.push([G.t + ms / 1000, fn]); };
export const runTimers = () => { for (let i = tm.length - 1; i >= 0; i--) if (tm[i][0] <= G.t) { const f = tm[i][1]; tm.splice(i, 1); f(); } }; export const clearTimers = () => { tm.length = 0; };
