// Arenas: a height grid + boxes. Holds collision, ray casts, the flow field enemies follow, and the scenery.
import { THREE, U, tmat, toon, makeSky } from './gfx.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { A, prop } from './assets.js';
import { MAPS } from './maps.js';

export const CELL = 4, STEP = 1.5;
const V = THREE.Vector3;
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = (a) => a[Math.random() * a.length | 0];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;

export const THEMES = [
  { n: '日落栈桥', sky: 'sky1', floor: 0, wall: 1, block: 0, trim: 0xf2c14e, trim2: 0x24a19c, sun: [1, .80, .56], sunDir: [-26, 34, -40], sunI: 3.0, shade: [.50, .34, .56], rim: [1, .55, .35], fog: 0xf08a5c, fogR: [55, 260], bot: 0x4a2c3e, grade: [1.03, .99, .97], amb: 'amb1', mus: ['boardwalk', 'boardwalk2'] },
  { n: '失落潟湖', sky: 'sky2', floor: 2, wall: 3, block: 3, trim: 0x7f9c4a, trim2: 0xe8b04a, sun: [1, .95, .72], sunDir: [24, 44, 22], sunI: 3.1, shade: [.27, .44, .50], rim: [.8, 1, .6], fog: 0x9ccfae, fogR: [45, 210], bot: 0x1d4a3a, grade: [.98, 1.02, .97], amb: 'amb2', mus: ['lagoon'] },
  { n: '太空馆', sky: 'sky3', floor: 4, wall: 5, block: 5, trim: 0x35e6e0, trim2: 0xff4fa8, glowTrim: 1, sun: [.86, .86, 1], sunDir: [-20, 44, 24], sunI: 2.9, shade: [.36, .28, .72], rim: [.4, .95, 1], fog: 0x4a2a8c, fogR: [55, 260], bot: 0x140a30, grade: [1, .98, 1.05], amb: 'amb3', mus: ['space'] },
];

export class World {
  constructor(scene) {
    this.scene = scene; this.root = new THREE.Group(); scene.add(this.root);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 170 }); this.sun.shadow.normalBias = .06; this.sun.shadow.bias = -.0006;
    scene.add(this.sun, this.sun.target);
    this.boxes = []; this.tick = [];
  }
  clear() {
    this.root.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
    this.root.clear(); this.boxes = []; this.tick = []; this.barrels = []; this.pads = []; this.rails = []; this.doors = []; this.hazards = [];
  }
  // ---------- build ----------
  build(zone, key, flip = 0) {
    this.clear(); const T = this.T = THEMES[zone]; this.zone = zone;
    let rows = MAPS[key].map.map(r => r.split(''));
    if (flip & 1) rows = rows.map(r => r.reverse().map(c => c === '<' ? '>' : c === '>' ? '<' : c));
    if (flip & 2) rows = rows.reverse().map(r => r.map(c => c === '^' ? 'v' : c === 'v' ? '^' : c));
    const H = this.H = rows.length, W = this.W = rows[0].length; this.rows = rows; this.ox = -W * CELL / 2; this.oz = -H * CELL / 2;
    this.h = new Float32Array(W * H); this.ramp = new Uint8Array(W * H); this.kind = new Uint8Array(W * H); // kind 1 void 2 building
    const props = []; this.start = null; this.doorCells = [];
    const over = MAPS[key].over || {};
    const base = (r, c) => { // height under a prop letter = most common neighbour digit
      let best = {}, bv = 0, bn = 0; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const q = rows[r + a]?.[c + b]; if (q >= '1' && q <= '4') { best[q] = (best[q] || 0) + 1; if (best[q] > bn) { bn = best[q]; bv = +q; } } } return bn >= 3 ? bv : 0; };
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const ch = rows[r][c], i = r * W + c; let h = 0;
      if (ch >= '1' && ch <= '4') h = +ch; else if (ch === '~') { h = -8; this.kind[i] = 1; }
      else if (ch === '#') { h = 4; this.kind[i] = 2; } else if ('^v<>'.includes(ch)) this.ramp[i] = '^v<>'.indexOf(ch) + 1;
      else if (ch !== '.') { h = base(r, c); props.push([ch, r, c]); }
      this.h[i] = h * STEP;
    }
    // ramps: direction = uphill; low height comes from the cell behind
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const i = r * W + c, d = this.ramp[i]; if (!d) continue;
      const [dr, dc] = [[-1, 0], [1, 0], [0, -1], [0, 1]][d - 1]; let rr = r - dr, cc = c - dc, n = 1; while (this.ramp[rr * W + cc] === d) { rr -= dr; cc -= dc; n++; }
      let r2 = r + dr, c2 = c + dc, m = 0; while (this.ramp[r2 * W + c2] === d) { r2 += dr; c2 += dc; m++; }
      const lo = Math.max(0, this.h[rr * W + cc] || 0), hi = Math.max(0, this.h[r2 * W + c2] || 0), L = n + m; (this.rl ||= {})[i] = [lerp(lo, hi, (n - 1) / L), lerp(lo, hi, n / L), d]; this.h[i] = Math.min(this.rl[i][0], this.rl[i][1]); }
    this.scenery(zone, T);
    this.terrain(T);
    for (const [ch, r, c] of props) this.place(ch, r, c, T, zone);
    for (const rl of MAPS[key].rails || []) this.rail(rl.map(([c, r, y]) => new V(this.ox + ((flip & 1) ? W - c : c) * CELL, y, this.oz + ((flip & 2) ? H - r : r) * CELL)), T);
    if (!this.start) this.start = new V(0, 0, this.oz + H * CELL - 5);
    this.bakeNav();
    U.uShade.value.setRGB(...T.shade); U.uRimC.value.setRGB(...T.rim); U.uFogC.value.set(T.fog); U.uFog.value.set(...T.fogR);
    this.sun.color.setRGB(...T.sun); this.sun.intensity = T.sunI; this.sunOff = new V(...T.sunDir);
  }
  cell(x, z) { const c = Math.floor((x - this.ox) / CELL), r = Math.floor((z - this.oz) / CELL); return (c < 0 || r < 0 || c >= this.W || r >= this.H) ? -1 : r * this.W + c; }
  at(x, z) { // terrain height
    const i = this.cell(x, z); if (i < 0) return 99; const rl = this.ramp[i] && this.rl[i]; if (!rl) return this.h[i];
    const fx = (x - this.ox) / CELL % 1, fz = (z - this.oz) / CELL % 1, d = rl[2]; const t = d === 1 ? 1 - fz : d === 2 ? fz : d === 3 ? 1 - fx : fx; return lerp(rl[0], rl[1], t);
  }
  // highest walkable surface at or below y+step
  ground(x, z, y = 99, r = 0) {
    let g = this.at(x, z); if (r) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const q = this.at(x + a, z + b); if (q <= y + .55 && q > g) g = q; }
    for (const b of this.boxes) if (!b.off && b.y1 <= y + .55 && b.y1 > g && Math.abs(x - b.x) < b.hx + r * .7 && Math.abs(z - b.z) < b.hz + r * .7) g = b.y1;
    return g;
  }
  // push a cylinder (radius r, feet y, height h) out of walls and boxes; returns true when something was touched
  collide(p, r, h, step = .55, border = true) {
    let hit = false; const f = p.y + step;
    for (let k = 0; k < 2; k++) {
      const c0 = Math.floor((p.x - r - this.ox) / CELL), c1 = Math.floor((p.x + r - this.ox) / CELL), r0 = Math.floor((p.z - r - this.oz) / CELL), r1 = Math.floor((p.z + r - this.oz) / CELL);
      for (let R = r0; R <= r1; R++) for (let C = c0; C <= c1; C++) {
        const out = C < 0 || R < 0 || C >= this.W || R >= this.H; if (out && !border) continue;
        const x0 = this.ox + C * CELL, z0 = this.oz + R * CELL, nx = clamp(p.x, x0, x0 + CELL), nz = clamp(p.z, z0, z0 + CELL);
        if (!out) { const q = this.ramp[R * this.W + C] ? this.at(clamp(nx, x0 + .01, x0 + CELL - .01), clamp(nz, z0 + .01, z0 + CELL - .01)) : this.h[R * this.W + C]; if (q <= f) continue; }
        hit = this.push(p, r, nx, nz, x0, z0, x0 + CELL, z0 + CELL) || hit;
      }
      for (const b of this.boxes) { if (b.off || b.y1 <= f || b.y0 >= p.y + h) continue; if (Math.abs(p.x - b.x) > b.hx + r || Math.abs(p.z - b.z) > b.hz + r) continue;
        if (b.r) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || .01, m = b.r + r; if (d < m) { p.x = b.x + dx / d * m; p.z = b.z + dz / d * m; hit = true; } }
        else hit = this.push(p, r, clamp(p.x, b.x - b.hx, b.x + b.hx), clamp(p.z, b.z - b.hz, b.z + b.hz), b.x - b.hx, b.z - b.hz, b.x + b.hx, b.z + b.hz) || hit; }
    } return hit;
  }
  push(p, r, nx, nz, x0, z0, x1, z1) {
    const dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz; if (d2 >= r * r) return false;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
    else { const e = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], m = Math.min(...e); if (m === e[0]) p.x = x0 - r; else if (m === e[1]) p.x = x1 + r; else if (m === e[2]) p.z = z0 - r; else p.z = z1 + r; }
    return true;
  }
  // ray against terrain and boxes. returns {t, n} or null
  ray(o, d, max = 200) {
    let best = max, n = null; const s = .5;
    // terrain: walk cells
    let x = o.x, z = o.z, t = 0, C = Math.floor((x - this.ox) / CELL), R = Math.floor((z - this.oz) / CELL);
    const sx = d.x > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1, ax = Math.abs(d.x) < 1e-7 ? 1e9 : CELL / Math.abs(d.x), az = Math.abs(d.z) < 1e-7 ? 1e9 : CELL / Math.abs(d.z);
    let tx = Math.abs(d.x) < 1e-7 ? 1e9 : ((this.ox + (C + (sx > 0 ? 1 : 0)) * CELL) - x) / d.x, tz = Math.abs(d.z) < 1e-7 ? 1e9 : ((this.oz + (R + (sz > 0 ? 1 : 0)) * CELL) - z) / d.z, side = 0;
    for (let k = 0; k < 90 && t < best; k++) {
      const te = Math.min(tx, tz, best), inside = C >= 0 && R >= 0 && C < this.W && R < this.H;
      if (inside) {
        const i = R * this.W + C, y0 = o.y + d.y * t, y1 = o.y + d.y * te;
        if (this.ramp[i]) { const N = 8; let pt = t; for (let q = 1; q <= N; q++) { const tt = lerp(t, te, q / N) - 1e-4; if (o.y + d.y * tt < this.at(o.x + d.x * tt, o.z + d.z * tt)) { if (pt < best) { best = pt; n = new V(0, 1, 0); } break; } pt = tt; } }
        else { const h = this.h[i]; if (y0 < h && k > 0) { if (t < best) { best = t; n = side ? new V(0, 0, -sz) : new V(-sx, 0, 0); } } else if (y1 < h && d.y < 0) { const tt = (h - o.y) / d.y; if (tt < best && tt >= t) { best = tt; n = new V(0, 1, 0); } } }
      }
      if (best <= te) break; if (tx < tz) { t = tx; tx += ax; C += sx; side = 0; } else { t = tz; tz += az; R += sz; side = 1; }
      if ((C < -1 && sx < 0) || (C > this.W && sx > 0) || (R < -1 && sz < 0) || (R > this.H && sz > 0)) break;
    }
    for (const b of this.boxes) { if (b.off || b.thin) continue; let a = 0, e = best, ax_ = -1;
      for (let k = 0; k < 3; k++) { const oo = k === 0 ? o.x : k === 1 ? o.y : o.z, dd = k === 0 ? d.x : k === 1 ? d.y : d.z, l = k === 0 ? b.x - b.hx : k === 1 ? b.y0 : b.z - b.hz, u = k === 0 ? b.x + b.hx : k === 1 ? b.y1 : b.z + b.hz;
        if (Math.abs(dd) < 1e-8) { if (oo < l || oo > u) { a = 1; e = 0; break; } continue; } let t0 = (l - oo) / dd, t1 = (u - oo) / dd; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) { a = t0; ax_ = k; } if (t1 < e) e = t1; if (a > e) break; }
      if (a <= e && a > 0 && a < best && ax_ >= 0) { best = a; n = new V(ax_ === 0 ? -sx : 0, ax_ === 1 ? -Math.sign(d.y) : 0, ax_ === 2 ? -sz : 0); n.box = b; } }
    return n ? { t: best, n, box: n.box } : null;
  }
  los(a, b) { const d = new V().subVectors(b, a), L = d.length(); d.divideScalar(L || 1); return !this.ray(a, d, L - .2); }
  // ---------- navigation ----------
  bakeNav() {
    const n = this.nw = this.W * 2, m = this.nh = this.H * 2, S = this.ns = CELL / 2; this.ny = new Float32Array(n * m); this.nb = new Uint8Array(n * m); this.dist = new Float32Array(n * m).fill(1e9);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = this.ox + (i + .5) * S, z = this.oz + (j + .5) * S, k = j * n + i, h = this.at(x, z); this.ny[k] = h; const ci = this.cell(x, z); if (h < -1 || this.kind[ci] === 2) this.nb[k] = 1;
      for (const b of this.boxes) if (!b.thin && b.y1 > h + .6 && b.y0 < h + 1.6 && Math.abs(x - b.x) < b.hx + .45 && Math.abs(z - b.z) < b.hz + .45) this.nb[k] = 1; }
    // keep only cells connected to the start so nobody spawns on an island
    this.flow(this.start); this.reach = []; for (let k = 0; k < n * m; k++) if (!this.nb[k] && this.dist[k] < 1e8) this.reach.push(k);
  }
  nk(x, z) { const i = clamp(Math.floor((x - this.ox) / this.ns), 0, this.nw - 1), j = clamp(Math.floor((z - this.oz) / this.ns), 0, this.nh - 1); return j * this.nw + i; }
  npos(k, v = new V()) { return v.set(this.ox + (k % this.nw + .5) * this.ns, this.ny[k], this.oz + (Math.floor(k / this.nw) + .5) * this.ns); }
  flow(p) { // distance to the player for every node (bucketed BFS)
    const D = this.dist, n = this.nw, m = this.nh; D.fill(1e9); let k0 = this.nk(p.x, p.z);
    if (this.nb[k0]) { let bd = 1e9, bk = k0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const k = k0 + j * n + i; if (k >= 0 && k < n * m && !this.nb[k] && i * i + j * j < bd) { bd = i * i + j * j; bk = k; } } k0 = bk; }
    D[k0] = 0; let q = [k0], h = 0; const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
    while (h < q.length) { const k = q[h++], x = k % n, y = k / n | 0, dk = D[k];
      for (const [a, b, c] of dirs) { const i = x + a, j = y + b; if (i < 0 || j < 0 || i >= n || j >= m) continue; const e = j * n + i; if (this.nb[e]) continue; if (a && b && (this.nb[y * n + i] || this.nb[j * n + x])) continue;
        const up = this.ny[k] - this.ny[e]; // enemy walks e -> k
        let w = c; if (up > .85) { if (up > 1.7 || (a && b)) continue; w += 5; } else if (up < -.85) w += 1.5; const nd = dk + w; if (nd < D[e] - .01) { D[e] = nd; q.push(e); } } if (q.length > 40000) break; }
  }
  // next step for something at p walking to the flow target
  next(p, away) { const n = this.nw, k = this.nk(p.x, p.z), x = k % n, y = k / n | 0; let b = k, bd = this.dist[k]; if (this.nb[k]) bd = away ? -1 : 1e9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const u = x + i, w = y + j; if (u < 0 || w < 0 || u >= n || w >= this.nh) continue; const e = w * n + u; if (this.nb[e] || this.dist[e] > 1e8) continue; if (i && j && (this.nb[y * n + u] || this.nb[w * n + x])) continue; const up = this.ny[e] - p.y; if (up > 1.8) continue; const d = this.dist[e]; if (away ? d > bd : d < bd) { bd = d; b = e; } }
    return b === k && !this.nb[k] ? null : this.npos(b); }
  spawnPoint(from, dmin = 11, dmax = 40, high = false) { let best = null, bs = -1e9; for (let i = 0; i < 26; i++) { const k = pick(this.reach); const p = this.npos(k); const d = p.distanceTo(from); let s = -Math.abs(clamp(d, dmin, dmax) - d) * 3 + rnd(6); if (high) s += p.y * 2; if (s > bs) { bs = s; best = p; } } return best; }

  // ---------- visuals ----------
  mesh(geo, mat, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; this.root.add(m); return m; }
  terrain(T) {
    const mk = () => ({ p: [], n: [], u: [], c: [], i: [] }), F = mk(), S = mk(), B = mk(); const K = CELL;
    const quad = (G, a, b, c, d, n, uv, col) => { const o = G.p.length / 3; for (const q of [a, b, c, d]) G.p.push(...q); for (let k = 0; k < 4; k++) G.n.push(...n); for (const q of uv) G.u.push(...q); for (const q of col) G.c.push(q, q, q); G.i.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const { W, H, h, ox, oz } = this, trim = [], posts = [], glow = [];
    const hh = (r, c) => (r < 0 || c < 0 || r >= H || c >= W) ? null : h[r * W + c];
    const eh = (r, c, x, z) => { const i = r * W + c; return this.ramp[i] ? this.at(clamp(x, ox + c * K + .001, ox + (c + 1) * K - .001), clamp(z, oz + r * K + .001, oz + (r + 1) * K - .001)) : h[i]; };
    const deep = this.zone === 1 ? -4 : -11;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const i = r * W + c, x = ox + c * K, z = oz + r * K, bl = this.kind[i] === 2; if (this.kind[i] === 1) continue;
      const y00 = eh(r, c, x, z), y10 = eh(r, c, x + K, z), y11 = eh(r, c, x + K, z + K), y01 = eh(r, c, x, z + K);
      const G = bl ? B : F, us = .25, L = (px, pz) => { let a = 1; for (const [dr, dc] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const q = hh(Math.round((pz - oz) / K) + dr, Math.round((px - ox) / K) + dc); if (q !== null && q > h[i] + 1) a -= .13; } return a; };
      const nrm = new V().crossVectors(new V(0, y01 - y00, K), new V(K, y10 - y00, 0)).normalize();
      quad(G, [x, y01, z + K], [x + K, y11, z + K], [x + K, y10, z], [x, y00, z], [nrm.x, nrm.y, nrm.z], [[x * us, z * us + 1], [x * us + 1, z * us + 1], [x * us + 1, z * us], [x * us, z * us]], [L(x, z + K), L(x + K, z + K), L(x + K, z), L(x, z)]);
      for (const [dr, dc, a, b, n] of [[1, 0, [x, z + K], [x + K, z + K], [0, 0, 1]], [-1, 0, [x + K, z], [x, z], [0, 0, -1]], [0, 1, [x + K, z + K], [x + K, z], [1, 0, 0]], [0, -1, [x, z], [x, z + K], [-1, 0, 0]]]) {
        const rr = r + dr, cc = c + dc, o = hh(rr, cc), ya = eh(r, c, ...a), yb = eh(r, c, ...b); let la, lb;
        if (o === null) la = lb = deep; else if (this.kind[rr * W + cc] === 1) la = lb = deep; else { la = eh(rr, cc, ...a); lb = eh(rr, cc, ...b); }
        if (ya - la > .02 || yb - lb > .02) {
          const len = n[0] ? (n[0] > 0 ? -a[1] : a[1]) * us : (n[2] > 0 ? a[0] : -a[0]) * us; const Q = bl ? B : S; const ao = o === null || la < -2 ? .55 : .72;
          quad(Q, [a[0], la, a[1]], [b[0], lb, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], n, [[len, la * us], [len + 1, lb * us], [len + 1, yb * us], [len, ya * us]], [ao, ao, 1, 1]);
          const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, dy = yb - ya, big = Math.max(ya - la, yb - lb) > .7;
          if (big) trim.push([mx, (ya + yb) / 2, mz, n[0] ? Math.PI / 2 : 0, dy * (n[0] ? (n[0] > 0 ? 1 : -1) : (n[2] > 0 ? 1 : -1)), o === null ? 1 : 0, n]);
          if (o === null && !bl) posts.push([mx, Math.max(ya, yb), mz, n]);
        }
      }
    }
    const geo = (G) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); g.setIndex(G.i); return g; };
    this.mesh(geo(F), A.mat('t' + T.floor)); if (S.p.length) this.mesh(geo(S), A.mat('t' + T.wall)); if (B.p.length) this.mesh(geo(B), A.mat('t' + T.block + 'b', T.block));
    // lips along every ledge
    const box = new THREE.BoxGeometry(1, 1, 1); box.userData.keep = 1;
    const inst = (g, mat, list, set, cast = true) => { if (!list.length) return; const m = new THREE.InstancedMesh(g, mat, list.length), o = new THREE.Object3D(); list.forEach((q, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); set(o, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); return m; };
    this.inst = inst; this.box = box;
    inst(box, tmat({ color: T.trim }, { glow: T.glowTrim ? 1.1 : 0 }), trim.filter(q => !q[5]), (o, q) => { o.position.set(q[0] + q[6][0] * .03, q[1] - .07, q[2] + q[6][2] * .03); o.rotation.set(0, q[3], 0); const len = Math.hypot(CELL, q[4]); o.rotateZ(Math.atan2(q[4], CELL)); o.scale.set(len + .02, T.glowTrim ? .12 : .2, .16); });
    this.posts = posts; this.edge(T, posts, inst, box);
  }
  edge(T, posts, inst, box) {
    if (this.zone === 1) { // cliffs and greenery wrap the lagoon
      const g = A.rocks(); const L = [];
      for (const [x, y, z, n] of posts) for (let k = 0; k < 2; k++) L.push([x + n[0] * rnd(1.6, 3.2) + (n[0] ? 0 : rnd(-2, 2)), y - 1.2, z + n[2] * rnd(1.6, 3.2) + (n[2] ? 0 : rnd(-2, 2)), rnd(6.3), rnd(1.6, 3.4)]);
      g.forEach((geo, gi) => inst(geo, A.mat('t3r', 3), L.filter((_, i) => i % g.length === gi), (o, q) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(rnd(-.2, .2), q[3], 0); o.scale.set(q[4] * 1.2, q[4] * 1.1, q[4] * 1.2); }));
      for (const [x, y, z, n] of posts) { const r = Math.random(); if (r < .3) prop(this.root, r < .12 ? 'palm2' : 'palm', x + n[0] * rnd(3, 7), y - .5, z + n[2] * rnd(3, 7), rnd(6.3), rnd(.9, 1.5)); if (r > .45) prop(this.root, r > .72 ? 'plants' : 'plant', x + n[0] * rnd(.9, 1.6), y, z + n[2] * rnd(.9, 1.6), rnd(6.3), rnd(.8, 1.5)); }
      return;
    }
    const neon = this.zone === 2, rail = [], pst = [], bulbs = [];
    for (const [x, y, z, n] of posts) { const ry = n[0] ? Math.PI / 2 : 0; if (this.isDoor(x, z)) continue; rail.push([x + n[0] * .1, y + 1.05, z + n[2] * .1, ry, .14], [x + n[0] * .1, y + .5, z + n[2] * .1, ry, .09]); for (const s of [-1, 1]) pst.push([x + n[0] * .1 + (n[0] ? 0 : s * CELL / 2 * .98), y, z + n[2] * .1 + (n[0] ? s * CELL / 2 * .98 : 0)]); }
    inst(box, tmat({ color: neon ? T.trim2 : 0xf7efe0 }, { glow: neon ? 1.4 : 0 }), rail, (o, q) => { o.position.set(q[0], q[1], q[2]); o.rotation.y = q[3]; o.scale.set(CELL, q[4], q[4]); });
    inst(box, tmat({ color: neon ? 0xe8e4f4 : 0xd8432e }), pst, (o, q) => { o.position.set(q[0], q[1] + .6, q[2]); o.scale.set(.24, 1.3, .24); });
    const ball = new THREE.SphereGeometry(.2, 10, 8); inst(ball, tmat({ color: neon ? 0x9ffcff : 0xffd35a }, { glow: neon ? 1.5 : .5 }), pst, (o, q) => o.position.set(q[0], q[1] + 1.38, q[2]));
    if (!neon) { // pier legs down to the sea
      const legs = posts.map(([x, y, z, n]) => [x - n[0] * .4, z - n[2] * .4]); inst(new THREE.CylinderGeometry(.35, .42, 13, 8), A.mat('t0'), legs, (o, q) => o.position.set(q[0], -7, q[1]));
    }
  }
  isDoor(x, z) { return this.doorCells.some(d => Math.abs(d.x - x) < 2.4 && Math.abs(d.z - z) < 2.4); }
  scenery(zone, T) {
    const sky = makeSky(A.tex[T.sky], new THREE.Color(T.bot)); this.root.add(sky); this.sky = sky;
    const R = Math.max(this.W, this.H) * CELL / 2;
    if (zone === 0) {
      const sea = this.mesh(new THREE.PlaneGeometry(900, 900, 1, 1), A.sea(0x1d7f8c, 0xff9a62), false, false); sea.rotation.x = -Math.PI / 2; sea.position.y = -9;
      const fw = prop(this.root, 'ferris', -R - 26, -7, -R * .3, .9, 1.25), cr = null; if (fw) { fw.userData.nospin = 1; }
      prop(this.root, 'carousel', R + 20, -3, -R - 6, .3, 1.3); prop(this.root, 'tent', R + 26, -4, 10, 0, 1.8); prop(this.root, 'tent2', -R - 16, -4, R * .7, 0, 1.6); prop(this.root, 'tent', -10, -4, -R - 40, .5, 2.2);
      for (const [x, z, s] of [[R + 26, 10, 9], [R + 20, -R - 6, 12], [-R - 16, R * .7, 10], [-10, -R - 40, 13], [-R - 26, -R * .3, 12]]) { const d = this.mesh(new THREE.CylinderGeometry(s, s * .92, 1.4, 20), A.mat('t0'), false); d.position.set(x, -4.4, z); }
      this.coaster(R, 0xd8432e, 0xf7efe0);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, bl = this.mesh(new THREE.SphereGeometry(1.6, 14, 12), tmat({ color: pick([0xe8443a, 0xf7c548, 0x2bb3a8, 0xf28cb1]) }, { rim: .5 }), false, false); bl.scale.y = 1.2; const b0 = [Math.cos(a) * (R + rnd(14, 40)), rnd(12, 30), Math.sin(a) * (R + rnd(14, 40))]; this.tick.push((t) => bl.position.set(b0[0] + Math.sin(t * .3 + i) * 2, b0[1] + Math.sin(t * .5 + i * 2) * 1.5, b0[2])); }
    } else if (zone === 1) {
      const sea = this.mesh(new THREE.PlaneGeometry(700, 700), A.sea(0x2f9a86, 0xbdf0c4), false, false); sea.rotation.x = -Math.PI / 2; sea.position.y = -3;
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28 + rnd(.1), d = R * 1.35 + rnd(6, 34); prop(this.root, pick(['palm', 'palm2', 'palm', 'palm2', 'p_flower']), Math.cos(a) * d, -3, Math.sin(a) * d, rnd(6), rnd(1.5, 2.7)); }
      const g = A.rocks(); const L = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, d = R * 1.4 + rnd(8, 30); L.push([Math.cos(a) * d, -4, Math.sin(a) * d, rnd(5, 11)]); }
      this.later = () => g.forEach((geo, gi) => this.inst(geo, A.mat('t3r', 3), L.filter((_, i) => i % g.length === gi), (o, q) => { o.position.set(q[0], q[1], q[2]); o.rotation.y = q[0]; o.scale.set(q[3], q[3] * rnd(1, 2.2), q[3]); }));
      prop(this.root, 'p_croc', -R - 18, -2.5, -R * .5, .8, 4.2); prop(this.root, 'p_mush', R + 13, -3, R * .3, 0, 3.4); prop(this.root, 'ruins', R + 10, -3, -R - 4, 2, 2);
      this.fall(-R * .3, -R - 17, 0);
    } else {
      for (const [x, y, z, s] of [[-R - 60, 10, -70, 5.5], [R + 70, 34, 30, 3.6], [20, -34, R + 60, 5]]) { const p = prop(this.root, 'p_planet', x, y, z, .4, s * 2.4); if (p) this.tick.push(t => p.rotation.y = t * .04); }
      for (let i = 0; i < 40; i++) { const a = rnd(6.28), d = R * 1.5 + rnd(10, 90), s = rnd(1, 5); const m = this.mesh(new THREE.IcosahedronGeometry(s, 0), tmat({ color: 0x6b5a9c, flatShading: true }), false, false), p0 = [Math.cos(a) * d, rnd(-30, 34), Math.sin(a) * d], sp = rnd(.1, .4); this.tick.push(t => { m.position.set(p0[0], p0[1] + Math.sin(t * sp + a) * 2, p0[2]); m.rotation.set(t * sp * .4, t * sp * .3, 0); }); }
      prop(this.root, 'p_rocket', R + 15, -6, -R * .4, 0, 5); prop(this.root, 'p_rocket', -R - 13, -8, R * .6, 1, 3.6);
      this.coaster(R, 0x35e6e0, 0xff4fa8, true);
    }
  }
  fall(x, z, ry) { const g = new THREE.PlaneGeometry(13, 24, 12, 14), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / 6.5, v = q.getY(i) / 12; q.setZ(i, Math.max(0, v - .7) * -9 - u * u * 1.2 + (1 - v) * .8); q.setX(i, q.getX(i) * (1 + (1 - v) * .09)); } const m = this.mesh(g, A.water(), false, false); m.position.set(x, 9, z); m.rotation.y = ry; const R = A.rocks(), mt = A.mat('t3r', 3); const put = (dx, y, dz, sx, sy, sz) => { const r = this.mesh(R[(Math.abs(dx * 3 + y) | 0) % 3], mt, false, true); r.position.set(x + dx, y, z + dz); r.scale.set(sx, sy, sz); r.rotation.y = dx * 1.7; }; for (const s of [-1, 1]) { put(s * 11, 2, -2, 7, 11, 6); put(s * 10, 13, -3, 5.5, 9, 5); put(s * 19, 1, -5, 8, 10, 7); put(s * 6.5, -2, 2.5, 3, 3.5, 3); } put(0, 8, -7.5, 11, 15, 5); put(4, 21, -7, 9, 4, 5); put(-7, 20.5, -6.5, 7, 4.5, 5); }
  coaster(R, c1, c2, neon) {
    const pts = [], n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = R * 1.35 + 16 + 9 * Math.sin(a * 3); pts.push(new V(Math.cos(a) * d, 5 + 9 * Math.sin(a * 2 + 1) + 6 * Math.sin(a * 5), Math.sin(a) * d)); }
    const cv = this.cv = new THREE.CatmullRomCurve3(pts, true), M = 260, fr = []; for (let i = 0; i < M; i++) { const p = cv.getPointAt(i / M), t = cv.getTangentAt(i / M); const s = new V(-t.z, 0, t.x).normalize(); fr.push([p, t, s]); }
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3(fr.filter((_, i) => i % 2 === 0).map(f => f[0].clone().addScaledVector(f[2], s * .8)), true); this.mesh(new THREE.TubeGeometry(c, 300, .2, 6, true), tmat({ color: c1 }, { glow: neon ? 1.3 : 0 }), false, false); }
    this.later2 = () => { this.inst(this.box, tmat({ color: c2 }, { glow: neon ? .6 : 0 }), fr, (o, f) => { o.position.copy(f[0]); o.lookAt(f[0].clone().add(f[1])); o.scale.set(2, .14, .3); }, false); const leg = fr.filter((_, i) => i % 9 === 0); const base = neon ? -26 : -9; this.inst(this.box, tmat({ color: neon ? 0x6a58b8 : c2 }), leg, (o, f) => { const h = f[0].y - base; o.position.set(f[0].x, base + h / 2 - .2, f[0].z); o.scale.set(.4, h, .4); }, false); };
    const cars = []; for (let k = 0; k < 5; k++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(2, 1.1, 2.6), tmat({ color: k ? c1 : 0xf7c548 }, { rim: .5 })); b.position.y = .9; const s = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1, .4), tmat({ color: 0x2a2440 })); s.position.set(0, 1.5, .8); g.add(b, s); this.root.add(g); cars.push(g); }
    this.tick.push(t => cars.forEach((c, k) => { const u = (t * .035 - k * .0085 + 10) % 1, p = cv.getPointAt(u); c.position.copy(p); c.lookAt(cv.getPointAt((u + .004) % 1)); }));
  }
  rail(pts, T) { // grind rail
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cv.getLength(); this.rails.push({ cv, L }); const c = tmat({ color: 0xffd24a }, { glow: .55, rim: .6 });
    this.mesh(new THREE.TubeGeometry(cv, Math.ceil(L * 1.5), .13, 7), c); const n = Math.max(2, Math.round(L / 5)); for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n), g = Math.max(-9, this.at(p.x, p.z) > 50 ? -9 : this.at(p.x, p.z)), h = p.y - g; if (h < .3) continue; const m = this.mesh(new THREE.CylinderGeometry(.09, .12, h, 6), tmat({ color: 0x5a4a66 })); m.position.set(p.x, g + h / 2, p.z); }
  }
  add(x, y, z, hx, h, hz, o = {}) { const b = Object.assign({ x, z, hx, hz, y0: y, y1: y + h }, o); this.boxes.push(b); return b; }
  place(ch, r, c, T, zone) {
    const x = this.ox + (c + .5) * CELL, z = this.oz + (r + .5) * CELL, y = this.at(x, z), P = (n, s, ry = pick([0, 1.57, 3.14, 4.71]), yy = 0) => prop(this.root, n, x, y + yy, z, ry, s);
    switch (ch) {
      case 'S': this.start = new V(x, y, z); break;
      case 'D': this.doorCells.push(new V(x, y, z)); break;
      case 'R': this.reward = new V(x, y, z); break;
      case 'j': this.pads.push({ x, y, z, r: 1.3 }); if (!P('p_pad', 1)) { const m = this.mesh(new THREE.CylinderGeometry(1.2, 1.4, .35, 18), tmat({ color: 0x2bd4c4 }, { glow: .5 })); m.position.set(x, y + .17, z); } break;
      case 'b': { const m = P('p_barrel', 1) || this.mesh(new THREE.CylinderGeometry(.5, .5, 1.3, 12), tmat({ color: 0xe8443a })); if (!m.parent) m.position.set(x, y + .65, z); this.barrels.push({ m, box: this.add(x, y, z, .5, 1.35, .5), x, y, z, hp: 1 }); break; }
      case 'c': { const n = 1 + (rnd() < .5); this.crate(x + rnd(-.5, .5), y, z + rnd(-.5, .5), rnd(1.3, 1.6)); if (n > 1) this.crate(x + rnd(1, 1.3) * pick([-1, 1]), y, z + rnd(-1, 1), 1.0); break; }
      case 'C': { this.crate(x, y, z, 2); this.crate(x + .2, y + 2, z - .2, 1.3); break; }
      case 'h': { const ry = pick([0, 1.57]); P('p_hotdog', 1, ry); const a = ry ? 1 : 1.75, b = ry ? 1.75 : 1; this.add(x, y, z, a * .85, 1.5, b * .85); break; }
      case 'k': { P('p_booth', 1, this.face(r, c)); this.booth = new V(x, y, z); this.add(x, y, z, 1.6, 3.2, 1.5); break; }
      case 'V': { P('p_vending', 1, this.face(r, c)); this.add(x, y, z, .8, 2.4, .7); break; }
      case 'q': { P('p_claw', 1, this.face(r, c)); this.add(x, y, z, .85, 2.4, .85); break; }
      case 't': { P(rnd() < .5 ? 'tent' : 'tent2', .78, 0); this.add(x, y, z, 2.6, 4, 2.6, { r: 2.6 }); break; }
      case 'M': { const m = prop(this.root, 'carousel', x + 2, y, z + 2, 0, .95); if (m) { m.userData.spin = 1; this.tick.push(t => m.rotation.y = t * .25); } this.add(x + 2, y, z + 2, 5.6, .5, 5.6, { r: 5.6 }); this.add(x + 2, y, z + 2, 1.4, 6, 1.4, { r: 1.4 }); break; }
      case 'l': { P(zone === 2 ? 'lampn' : 'lamp2', .85, this.face(r, c) + 1.57); this.add(x, y, z, .28, 4, .28); break; }
      case 'p': { const m = P(rnd() < .5 ? 'palm' : 'palm2', rnd(.8, 1.05), rnd(6)); this.add(x, y, z, .35, 5, .35); for (let k = 0; k < 2; k++) prop(this.root, 'plant', x + rnd(-1.2, 1.2), y, z + rnd(-1.2, 1.2), rnd(6), rnd(.35, .6)); break; }
      case 'f': { P('p_flower', 1, rnd(6)); this.add(x, y, z, .6, 2, .6); break; }
      case 'm': { P('p_mush', 1, rnd(6)); this.add(x, y, z, .5, 2, .5); this.add(x, y + 1.9, z, 1.5, .6, 1.5, { r: 1.5 }); this.pads.push({ x, y: y + 2.5, z, r: 1.5, soft: 1 }); break; }
      case 'g': { for (let k = 0; k < 4; k++) prop(this.root, pick(['plant', 'plants', 'plant']), x + rnd(-1.5, 1.5), y, z + rnd(-1.5, 1.5), rnd(6), rnd(.4, .9)); break; }
      case 'r': { const g = pick(A.rocks()); const s = rnd(1.1, 1.5); const m = this.mesh(g, A.mat('t3r', 3)); m.position.set(x, y - .3, z); m.rotation.y = rnd(6); m.scale.set(s, s * 1.15, s); this.add(x, y, z, s * .9, s * 1.35, s * .9); break; }
      case 'x': { P('p_croc', 1.15, this.face(r, c)); this.add(x, y, z, 1.7, 3, 1.7); break; }
      case 'o': { P('p_rocket', 1.1, rnd(6)); this.add(x, y, z, 1, 5.6, 1, { r: 1 }); break; }
      case 'B': { const m = P('bumper', .85, rnd(6)); this.add(x, y, z, 1, 1.35, 1); break; }
      case 'P': { this.poster(x, y, z, this.face(r, c)); this.add(x, y, z, 1.5, 3, .25); break; }
      case 'd': { this.dish(x, y, z); this.add(x, y, z, .9, 1.6, .9); break; }
    }
  }
  face(r, c) { // yaw that looks to the middle of the map
    const dx = -(this.ox + (c + .5) * CELL), dz = -(this.oz + (r + .5) * CELL); return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : (dz > 0 ? 0 : Math.PI); }
  crate(x, y, z, s) { const m = this.mesh(A.crateGeo(), A.mat(this.zone === 2 ? 'crate2' : 'crate')); m.position.set(x, y + s / 2, z); m.scale.setScalar(s); this.add(x, y, z, s / 2, s, s / 2); }
  dish(x, y, z) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.7, .95, 1.1, 10), A.mat('t5b', 5)), b = new THREE.Mesh(new THREE.SphereGeometry(.75, 14, 10), tmat({ color: 0xff4fa8 }, { glow: .9, rim: .8 })); a.position.y = .55; b.position.y = 1.5; g.add(a, b); g.position.set(x, y, z); a.castShadow = b.castShadow = true; this.root.add(g); this.tick.push(t => b.scale.setScalar(1 + .06 * Math.sin(t * 4 + x))); }
  poster(x, y, z, ry) { const g = new THREE.Group(), k = Math.random() * 6 | 0, ge = new THREE.PlaneGeometry(2.6, 2.3), u = ge.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (k % 3 + .02 + u.getX(i) * .96) / 3, (1 - (k / 3 | 0) + .02 + u.getY(i) * .96) / 2); const p = new THREE.Mesh(ge, A.mat('posters')), q = p.clone(); p.position.set(0, 1.75, .17); q.position.set(0, 1.75, -.17); q.rotation.y = Math.PI; const f = new THREE.Mesh(new THREE.BoxGeometry(3, 2.7, .3), A.mat('t0')); f.position.y = 1.75; g.add(p, q, f); for (const s of [-1.3, 1.3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.22, 3.3, .4), tmat({ color: 0xd8432e })); l.position.set(s, 1.6, 0); g.add(l); } g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true)); g.position.set(x, y, z); g.rotation.y = ry; this.root.add(g); }
  finish() { this.later?.(); this.later2?.(); this.later = this.later2 = null; }
  update(t, dt, focus) { for (const f of this.tick) f(t); this.sky.position.copy(focus); const s = this.sun; const q = 72 / 2048; const fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; s.target.position.set(fx, 0, fz); s.position.set(fx + this.sunOff.x * 1.4, this.sunOff.y * 1.4, fz + this.sunOff.z * 1.4); }
}
