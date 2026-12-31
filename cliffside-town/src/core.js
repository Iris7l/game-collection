/* 《崖上人家》规则核心：不碰画面，node 里也能跑 */
import T from './terrain.json';
import { LAND, SIZE, RC, TOWN, STAR, SEASON, SD, PLAN, EV } from './story.js';
export * from './story.js';
export const { W, H, D, NX, NY, NZ, fall: FALL } = T;
export const key = (x, y, z) => x + ',' + y + ',' + z;
const UN = new Map(); export const un = k => { let v = UN.get(k); if (!v) UN.set(k, v = k.split(',').map(Number)); return v; };
const [PX0, PX1, PZ0, PZ1, PY] = T.pil;
export const rock = (x, y, z) => { if (x < 0 || x >= NX) return z < 1; if (x >= PX0 && x <= PX1 && z >= PZ0 && z <= PZ1 && y <= PY) return true; return y >= NY ? z < 1 : z < T.rock[Math.max(0, y + 1)][x]; };
export const OX = 22, OZ = 3, GATE = [OX, 0, OZ + 4]; // 山门所在的格子
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), inb = (x, y, z) => x >= 0 && x < NX && y >= 0 && y < NY && z >= 0 && z < NZ;
/* 每个格子属于哪块地 */
const LA = Array.from({ length: NX * NY }, (_, i) => { const x = i % NX, y = i / NX | 0; for (const k in LAND) { const [a, b, c, d] = LAND[k].b; if (x >= a && x <= b && y >= c && y <= d) return k; } return ''; });
export const landAt = (x, y) => x < 0 || x >= NX || y < 0 || y >= NY ? '' : LA[x + NX * y];
export const MARK = new Map(Object.entries(LAND).filter(([, l]) => l.at).map(([k, l]) => [key(...l.at), k]));
export const LK = Object.keys(LAND);
export const beside = (a, b) => { const [p, q, r, s] = LAND[a].b, [t, u, v, w] = LAND[b].b; return p <= u + 1 && t <= q + 1 && r <= w + 1 && v <= s + 1 && !((p === u + 1 || t === q + 1) && (r === w + 1 || v === s + 1)); };
/* 能盖的东西。need：满足客人的哪种念头；cap：每格坐几位；stay：待多久（分钟）；pop：住户达到多少后开放；wk：几格需要一位伙计 */
export const B = {
  deck: { n: '木台', c: 70, open: 1, g: 'path', d: '露天平台，用来连通道路，也能让客人停下来看景。横向或前后拖动可以连续铺设。' },
  stair: { n: '楼梯', c: 140, open: 1, g: 'path', d: '通往上一层，顶端自带一块木台。客人每爬一层都会消耗不少体力。' },
  bridge: { n: '索桥', c: 110, open: 1, pop: 4, g: 'path', d: '两端系牢就能跨过深谷，最长十格。桥下仍可照常建造，桥面上不能盖房。' },
  lift: { n: '吊篮', c: 240, open: 1, pop: 12, g: 'path', d: '向上拖动修一口竖井，客人乘吊篮上下几乎不费体力。同时能载的人有限，人多了要排队。' },
  dock: { n: '云舟渡', c: 3600, own: 1, pop: 52, wk: 9, loud: .3, g: 'path', d: '云海上的渡口，客人乘船直接到达这一层，不必从山门爬上来。前方必须开阔。' },
  home: { n: '民居', c: 210, own: 1, loud: 0, g: 'live', d: '有空床位就会有人搬来，住户会自己去店里干活，也交房租。景色越好、环境越安静，房租越高。' },
  tea: { n: '茶楼', c: 240, need: 'thirst', p: 17, cap: 3, stay: 50, loud: .12, rest: 38, wk: 3, g: 'shop', d: '供客人休息饮茶。视野越开阔、环境越安静，茶价越高。' },
  food: { n: '面馆', c: 270, need: 'hunger', p: 16, cap: 4, stay: 40, loud: .35, smoke: 1, rest: 16, wk: 3, g: 'shop', d: '周围越热闹，生意越好。油烟会影响正上方的三层楼。' },
  shop: { n: '杂货铺', c: 300, pop: 5, need: 'fun', p: 20, cap: 3, stay: 20, loud: .2, rest: 0, wk: 3, g: 'shop', d: '出售灯笼和土产。相邻的店铺种类越多，收入越高。' },
  inn: { n: '客房', c: 340, pop: 8, need: 'sleep', p: 98, cap: 1, stay: 540, loud: 0, rest: 100, wk: 3, g: 'shop', d: '供客人过夜。窗外景色越好，房价越高，噪音、油烟和潮气都会让房价下降。' },
  bath: { n: '汤池', c: 560, pop: 20, need: 'bath', p: 44, cap: 3, stay: 70, loud: .1, damp: .25, rest: 55, wk: 3, g: 'shop', d: '离瀑布越近，价格越高。会使相邻的房间受潮。' },
  stage: { n: '戏台', c: 700, pop: 28, need: 'opera', p: 18, cap: 6, stay: 90, loud: 1, rest: 10, wk: 3, g: 'shop', d: '噪音很大，但能给相邻的茶楼和面馆带来生意。台前铺上木台，观众就有地方站着看戏。' },
  shrine: { n: '山神庙', c: 620, pop: 36, need: 'pray', p: 26, cap: 4, stay: 30, loud: .05, rest: 5, wk: 3, g: 'shop', d: '建得越高香火越旺，但周围不能太吵。' },
  school: { n: '书院', c: 780, pop: 42, need: 'learn', p: 30, cap: 4, stay: 80, loud: .05, rest: 20, wk: 3, g: 'shop', d: '供读书人落脚，附近的住户学手艺也更快。周围需要保持安静。' },
  field: { n: '梯田', c: 130, own: 1, pop: 10, wk: 5, loud: 0, g: 'make', d: '只能开在露天的山石地面上。每天出产茶叶或米面，不用再花钱进货。' },
  craft: { n: '竹木坊', c: 360, own: 1, pop: 16, wk: 2, loud: .45, g: 'make', d: '每天出产土产或柴炭，用不完的自动卖出。干活的声音不小。' },
  tower: { n: '望云塔', c: 1500, pop: 64, need: 'climb', p: 30, cap: 5, stay: 45, loud: .05, rest: 0, wk: 99, g: 'make', d: '可以在塔顶一层一层继续往上加。塔越高，门票越贵，远远看见塔、特意赶来的人也越多。' }
};
export const KEYS = Object.keys(B), ROOMS = KEYS.filter(k => B[k].need), GROUPS = [['path', '道路'], ['live', '住处'], ['shop', '店铺'], ['make', '作坊与高塔'], ['deco', '装饰']];
export const NEED = { thirst: '想喝茶', hunger: '想吃饭', fun: '想逛逛', opera: '想听戏', sleep: '想过夜', bath: '想泡汤', pray: '来上香', learn: '来读书', climb: '想登高' };
export const FOLK = [
  { k: 'porter', n: '脚夫', w: 5, purse: 60, st: 150, need: { hunger: 1, thirst: .7 }, view: .3 },
  { k: 'scholar', n: '书生', w: 4, purse: 120, st: 85, need: { thirst: 1, learn: .8, fun: .3, opera: .3, sleep: .5 }, view: 1.5 },
  { k: 'family', n: '一家子', w: 4, purse: 170, st: 80, need: { hunger: .9, fun: .8, opera: .45, thirst: .5, sleep: .2, climb: .4 }, view: .8 },
  { k: 'pilgrim', n: '香客', w: 3, purse: 110, st: 130, need: { pray: 1, thirst: .6, hunger: .5, sleep: .2 }, view: .6 },
  { k: 'merchant', n: '商人', w: 2, purse: 360, st: 65, need: { sleep: .8, bath: .8, hunger: .7, fun: .4, opera: .4 }, view: 1 },
  { k: 'fan', n: '戏迷', w: 2, purse: 190, st: 90, need: { opera: 1.2, thirst: .8, hunger: .4 }, view: .4 },
  { k: 'noble', n: '贵客', w: 1.6, purse: 900, st: 48, need: { sleep: .9, bath: .9, opera: .6, fun: .7, thirst: .5, climb: .5 }, view: 1.2, rep: 45 },
  { k: 'artist', n: '雅士', w: 2, purse: 320, st: 75, need: { thirst: 1, climb: .9, learn: .4, sleep: .7 }, view: 2, rep: 35 }];
/* 天时：每天一种，前一天就能知道。f 客人多少，m 各类房间的价格，g 哪类客人变多 */
export const WX = {
  sun: { n: '晴', w: 5, f: 1, m: {}, d: '' },
  sea: { n: '云海', w: 2, f: 1.1, m: { tea: 1.3, inn: 1.25, tower: 1.4 }, g: { artist: 2.5 }, d: '云海漫上山腰，来看景的客人增多，茶楼、客房和望云塔的价格上涨。' },
  rain: { n: '雨', w: 2.2, f: .75, m: { tea: 1.3, bath: 1.4, inn: 1.2 }, d: '山路湿滑，客人减少，但茶楼、汤池和客房的价格上涨。' },
  snow: { n: '雪', w: 3.2, f: .8, m: { bath: 1.3, food: 1.2 }, d: '下雪了，走山路的人少了，来泡汤和吃热面的反倒更多。' },
  fair: { n: '庙会', w: 1.4, f: 1.4, m: { shrine: 1.4, shop: 1.3, stage: 1.2 }, g: { pilgrim: 3, fan: 2 }, d: '香客和戏迷纷纷上山，山神庙、杂货铺和戏台的价格上涨，晚上还有烟火。' },
  caravan: { n: '商队', w: 1.4, f: 1.05, m: { inn: 1.15 }, g: { merchant: 5 }, d: '有商队途经此地，出手阔绰的商人增多。' }
};
export const season = S => Math.floor((S.day - 1) / SD) % 4, sday = S => (S.day - 1) % SD + 1;
export const wx = S => WX[S.wx] || WX.sun;
const rollWx = (S, day) => { if (day < 3) return 'sun'; const w = Math.floor((day - 1) / SD) % 4 === 3, L = Object.keys(WX).filter(k => (k === 'sun' || k !== S.nx) && k !== (w ? 'rain' : 'snow')); let s = rnd(S) * L.reduce((a, k) => a + WX[k].w, 0); for (const k of L) if ((s -= WX[k].w) <= 0) return k; return 'sun'; };
export const rnd = S => { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const led0 = () => ({ wage: 0, buy: 0, build: 0, rent: 0, sell: 0 });
export function fresh(seed = 1, free = false) {
  const S = { v: 3, free, rs: seed | 0, day: 1, min: 7 * 60, wx: 'sun', nx: 'sun', money: free ? 999999 : 2000, rep: 12, land: free ? LK.slice() : ['gate'], rooms: [], nid: 1, staff: [], sid: 1, guests: [], gid: 1, spawn: 0, stock: { tea: 40, rice: 40, ware: 0, wood: 0 }, auto: 1, mk: { tea: 1, rice: 1, ware: 1, wood: 1 }, used: {}, use0: {}, rcs: ['t0', 'f0', 's0', 'b0', 'c0', 'c1', 'g0', 'g1'], deco: {}, plans: [], offer: null, owe: 0, sz: 0, top: 0, town: [], stars: [], evs: [], ask: null, askd: 0, evday: 5, slow: 0, miss: {}, missY: {}, led: led0(), mul: Object.fromEntries(ROOMS.map(k => [k, 1])), mod: { loud: 0, spring: 0, smoke: 3, quiet: 1, adj: 0, climb: 1, reach: 0, cost: 1, flow: 1, view: 1, shrine: 0, lift: 1, yield: 1, bed: 0, boat: 1, bamboo: 0, teahill: 0, fame: 0 }, cnt: { top: 0, all: 0, maxg: 0, maxi: 0 }, today: { inc: 0, guests: 0 }, hist: [] };
  relink(S); if (free) { S.rcs = Object.keys(RC); S.mod.bamboo = S.mod.teahill = 1; } return S;
}
export function relink(S) { Object.defineProperty(S, 'grid', { value: new Map(), enumerable: false, writable: true, configurable: true }); Object.defineProperty(S, 'byId', { value: new Map(), enumerable: false, writable: true, configurable: true }); for (const r of S.rooms) { S.byId.set(r.id, r); for (const k of r.cells) S.grid.set(k, r); } dirty(S); }
const at = (S, x, y, z) => S.grid.get(key(x, y, z));
export const owned = (S, x, y) => S.land.includes(landAt(x, y));
export const pop = S => S.staff.length;
export const sizeOf = S => { let i = 0; while (i < SIZE.length - 1 && pop(S) >= SIZE[i + 1][0]) i++; return i; };
export const unlocked = (S, t) => S.free || !B[t].pop || S.top >= B[t].pop;
/* 能不能走 */
export const walk = (S, x, y, z) => inb(x, y, z) && !rock(x, y, z) && owned(S, x, y) && (!!at(S, x, y, z) || rock(x, y - 1, z)) && !(!S.free && y === 0 && z === GATE[2] && x === OX + 3);
const wet = (x, z) => x === FALL && z < 2; // 瀑布落下来的位置
/* ---------- 支撑：0 落在石头或柱子上，1 以上是悬挑出去几格 ---------- */
export function stilt(S, x, y, z) { for (let i = 1; i <= 4; i++) { if (rock(x, y - i, z)) return i - 1; if (at(S, x, y - i, z) || y - i < -1) return -1; } return -1; }
function support(S, x, y, z) { if (rock(x, y - 1, z)) return 0; const b = at(S, x, y - 1, z); if (b) return b.t === 'bridge' ? 99 : b.sup || 0; if (stilt(S, x, y, z) >= 0) return 0; let m = 99; if (z > 0 && rock(x, y, z - 1)) return 1; for (const [a, c] of [[x, z - 1], [x - 1, z], [x + 1, z]]) { const q = at(S, a, y, c); if (q && a >= 0 && q.t !== 'bridge') m = Math.min(m, (q.sup || 0) + 1); } return m; }
const size = (S, t) => S.rooms.reduce((a, r) => a + (B[r.t].open === B[t].open ? r.n : 0), 0);
/* 塔：从某格往下数有几层 */
export const base = (S, r) => { let b = r, q; while ((q = at(S, b.x, b.y - 1, b.z)) && q.t === 'tower') b = q; return b; };
export const floors = (S, r) => { let n = 1; while ((at(S, r.x, r.y + n, r.z) || 0).t === 'tower') n++; return n; };
const grade = (n, o) => o ? 1 + n * .004 : 1 + n * .012 + (n / 90) ** 2;
export const cost = (S, t, n, y, c) => { if (S.free) return 0; let k = B[t].c * n * (1 + y * .05) * grade(size(S, t), B[t].open) * S.mod.cost; if (t === 'tower' && c) { const b = at(S, c[0], c[1] - 1, c[2]); if (b && b.t === 'tower') k *= 1.17 ** floors(S, base(S, b)); } if (t === 'dock') k *= 1 + .8 * S.rooms.filter(r => r.t === 'dock').length; return Math.round(k / 5) * 5; };
/* 从 a 拖到 b：房间横着铺，道路可以前后铺，吊篮和塔往上走 */
export const MAXN = { deck: 8, bridge: 10, lift: 8, field: 6 };
export function span(a, b, t) { const [x, y, z] = a, o = [], m = (MAXN[t] || 5) - 1; if (t === 'stair' || t === 'tower' || t === 'dock') return [a]; if (t === 'lift') { const n = cl(b[1] - y, 0, m); for (let i = 0; i <= n; i++) o.push([x, y + i, z]); return o; } const zz = (t === 'deck' || t === 'bridge') && b[2] != null && Math.abs(b[2] - z) > Math.abs(b[0] - x), d = zz ? b[2] - z : b[0] - x, s = Math.sign(d), n = Math.min(m, Math.abs(d)); for (let i = 0; i <= n; i++) o.push(zz ? [x, y, z + s * i] : [x + s * i, y, z]); return o.sort((p, q) => p[0] - q[0] || p[2] - q[2]); }
/* 索桥的一头有没有东西可以系 */
const anchor = (S, x, y, z, skip) => { if (rock(x, y, z) || rock(x, y - 1, z)) return true; const q = at(S, x, y, z); return !!q && q !== skip && q.t !== 'bridge'; };
const ends = cs => { const a = cs[0], b = cs[cs.length - 1], z = cs.length > 1 && a[2] !== b[2]; return cs.length === 1 ? null : z ? [[a[0], a[1], a[2] - 1], [b[0], b[1], b[2] + 1]] : [[a[0] - 1, a[1], a[2]], [b[0] + 1, b[1], b[2]]]; };
const tied = (S, cs, skip) => { const f = e => anchor(S, ...e, skip); if (cs.length === 1) { const [x, y, z] = cs[0]; return f([x - 1, y, z]) && f([x + 1, y, z]) || f([x, y, z - 1]) && f([x, y, z + 1]); } const e = ends(cs); return (f(e[0]) || rock(cs[0][0], cs[0][1] - 1, cs[0][2])) && (f(e[1]) || rock(cs.at(-1)[0], cs.at(-1)[1] - 1, cs.at(-1)[2])); };
export function check(S, t, cs) {
  const no = (m, c) => ({ ok: 0, m, c }), y = cs[0][1]; if (!unlocked(S, t)) return no(`住户达到${B[t].pop}人后开放`);
  for (const [x, yy, z] of cs) {
    if (!inb(x, yy, z)) return no('超出可建造范围'); if (rock(x, yy, z)) return no('此处是山体'); if (at(S, x, yy, z)) return no('此处已有建筑'); if (!owned(S, x, yy)) return no(`「${LAND[landAt(x, yy)].n}」尚未买下`);
    if (wet(x, z)) return no('此处是瀑布'); if (MARK.has(key(x, yy, z))) return no(`此处是${LAND[MARK.get(key(x, yy, z))].n}的古迹`); if (MARK.has(key(x, yy - 1, z))) return no('古迹上方不能建造'); if (yy === 0 && z === GATE[2] && x >= OX && x < OX + 4) return no(x === OX ? '山门前需要保留通道' : '这里是货场和迎客的空地');
    const b = at(S, x, yy - 1, z), u = at(S, x, yy + 1, z); if (b && (b.t === 'bridge' || b.t === 'field')) return no(`${B[b.t].n}上方不能建造`); if (b && b.t === 'shrine') return no('山神庙上方不能再建造'); if (b && b.t === 'tower' && t !== 'tower') return no('塔顶只能继续加高');
    if (t === 'stair' && (yy + 1 >= NY || rock(x, yy + 1, z) || wet(x, z))) return no('上方没有空间，无法修建楼梯'); if (t === 'stair' && !owned(S, x, yy + 1)) return no(`上方的「${LAND[landAt(x, yy + 1)].n}」尚未买下`);
    if (t === 'field') { if (!rock(x, yy - 1, z)) return no('梯田只能开在山石地面上'); for (let i = 1; i < 6; i++) if (at(S, x, yy + i, z) || rock(x, yy + i, z)) return no('梯田上方必须露天'); }
    if (t === 'dock') for (let k = z + 1; k < NZ; k++) if (at(S, x, yy, k) || rock(x, yy, k) || rock(x, yy - 1, k) || rock(x, yy - 2, k)) return no('渡口前方必须是开阔的云海');
    if (B[t].g !== 'path' || t === 'deck') { for (let i = 2; i < 6; i++) { const q = at(S, x, yy - i, z); if (q && q.t === 'field') return no('会遮住下方的梯田'); if (q) break; } }
  }
  if (t === 'bridge') { if (!tied(S, cs)) return no('索桥两端都要系在山石或建筑上'); const c = cost(S, t, cs.length, y); return S.money < c ? { ok: 0, c, sup: 0, m: '金钱不足' } : { ok: 1, c, sup: 0 }; }
  if (t === 'lift') { let c = 0; const s = support(S, ...cs[0]); if (s > 2 + S.mod.reach) return no('下方缺少支撑'); for (const q of cs) c += cost(S, t, 1, q[1]); return S.money < c ? { ok: 0, c, sup: s, m: '金钱不足' } : { ok: 1, c, sup: s }; }
  const ss = cs.map(c => support(S, ...c)), any = Math.min(...ss), sup = Math.max(...ss.map((s, i) => Math.min(s, any + Math.min(...ss.map((q, j) => q === any ? Math.abs(i - j) : 99))))), lim = 2 + S.mod.reach;
  if (sup > lim) return no(any > 90 ? '下方缺少支撑' : '悬空伸出过远，无法支撑');
  let h = 0; for (const [x, , z] of cs) { let k = 0; while (at(S, x, y - 1 - k, z)) k++; h = Math.max(h, k); } if (sup > 0 && h >= 5 - Math.min(2, sup)) return no('悬空的底层无法承受更多楼层');
  const c = cost(S, t, cs.length, y, cs[0]); if (S.money < c) return { ok: 0, c, sup, m: '金钱不足' }; return { ok: 1, c, sup };
}
function put(S, t, cs, sup, paid) { const o = { id: S.nid++, t, x: cs[0][0], y: cs[0][1], z: cs[0][2], n: cs.length, cells: cs.map(c => key(...c)), sup, paid, inc: 0, last: 0 }; S.rooms.push(o); S.byId.set(o.id, o); for (const k of o.cells) S.grid.set(k, o); return o; }
export const mid = r => { let x = 0, z = 0; for (const k of r.cells) { const c = un(k); x += c[0]; z += c[2]; } return [x / r.n + .5, r.y, z / r.n + .5]; };
/* 楼梯顶端自带一块木台 */
export function landing(S) { let n = 0; for (const r of S.rooms.slice()) if (r.t === 'stair' && r.y + 1 < NY && !rock(r.x, r.y + 1, r.z) && !at(S, r.x, r.y + 1, r.z)) { put(S, 'deck', [[r.x, r.y + 1, r.z]], r.sup, 0).auto = 1; n++; } if (n) dirty(S); return n; }
export function build(S, t, cs) { const r = check(S, t, cs); if (!r.ok) return r; S.money -= r.c; S.led.build += r.c; const L = []; if (t === 'lift' || t === 'deck' && cs.length > 1 && cs[0][2] !== cs[1][2]) for (const c of cs) L.push(put(S, t, [c], t === 'lift' ? r.sup : Math.min(r.sup, support(S, ...c)), Math.round(r.c / cs.length))); else L.push(put(S, t, cs, r.sup, r.c)); if (t === 'stair') landing(S); if (!S.free && !B[t].open) for (const o of L) o.wip = 60 + 30 * o.n; dirty(S); man(S); return { ok: 1, room: L[0], all: L, c: r.c }; }
/* ---------- 缓存：盖了房子、换了人之后要重算的东西都放在这里 ---------- */
const E = new WeakMap(); function dirty(S) { E.set(S, { fx: new Map(), pr: new Map(), fl: new Map(), reach: null, crew: null, town: null, wk: null }); }
export function touch(S) { const e = E.get(S); e.pr.clear(); e.crew = null; e.pull = null; }
/* ---------- 走路：按格子编号算最短路 ---------- */
const NN = NX * NY * NZ, ID = (x, y, z) => x + NX * (y + NY * z), XYZ = i => [i % NX, (i / NX | 0) % NY, i / (NX * NY) | 0], idk = k => ID(...un(k)), kid = i => key(...XYZ(i));
function heap() { const h = [], c = []; return { push(i, v) { let k = h.length; h.push(i); c.push(v); while (k) { const p = (k - 1) >> 1; if (c[p] <= v) break; h[k] = h[p]; c[k] = c[p]; k = p; } h[k] = i; c[k] = v; }, pop() { const r = [h[0], c[0]], i = h.pop(), v = c.pop(), n = h.length; if (n) { let k = 0; while (true) { let a = 2 * k + 1; if (a >= n) break; if (a + 1 < n && c[a + 1] < c[a]) a++; if (c[a] >= v) break; h[k] = h[a]; c[k] = c[a]; k = a; } h[k] = i; c[k] = v; } return r; }, get n() { return h.length; } }; }
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function nbr(S, x, y, z) { const o = []; for (const [a, c] of DIR) if (walk(S, x + a, y, z + c)) o.push([x + a, y, z + c, 1]); const h = at(S, x, y, z), u = at(S, x, y + 1, z), l = at(S, x, y - 1, z); if (h && h.t === 'stair' && walk(S, x, y + 1, z)) o.push([x, y + 1, z, 7 * S.mod.climb]); if (l && l.t === 'stair') o.push([x, y - 1, z, 3]); if (h && h.t === 'lift') { if (u && u.t === 'lift') o.push([x, y + 1, z, 1.5]); if (l && l.t === 'lift') o.push([x, y - 1, z, 1.5]); } return o; }
/* 每个格子能不能走、是不是楼梯或吊篮，盖了东西以后算一次 */
function codes(S) { const e = E.get(S); if (e.wk) return e.wk; const a = e.wk = new Uint8Array(NN); for (let z = 0, i = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++, i++) if (!rock(x, y, z) && rock(x, y - 1, z) && walk(S, x, y, z)) a[i] = 1; for (const r of S.rooms) for (const k of r.cells) { const [x, y, z] = un(k); if (walk(S, x, y, z)) a[ID(x, y, z)] = 1 | (r.t === 'stair' ? 2 : r.t === 'lift' ? 4 : 0); } return a; }
const SY = NX, SZ = NX * NY;
export function flood(S, froms) { const wk = codes(S), d = new Float32Array(NN).fill(Infinity), p = new Int32Array(NN).fill(-1), Q = heap(), cu = 7 * S.mod.climb; for (const f of froms) { const i = ID(...f); d[i] = 0; Q.push(i, 0); } let i, c; const go = (q, w) => { if (wk[q] && c + w < d[q] - 1e-4) { d[q] = c + w; p[q] = i; Q.push(q, c + w); } }; while (Q.n) { [i, c] = Q.pop(); if (c > d[i] + 1e-4) continue; const x = i % NX, y = (i / NX | 0) % NY, z = i / SZ | 0, w = wk[i]; if (x + 1 < NX) go(i + 1, 1); if (x) go(i - 1, 1); if (z + 1 < NZ) go(i + SZ, 1); if (z) go(i - SZ, 1); if (y + 1 < NY) { if (w & 2) go(i + SY, cu); if (w & 4 && wk[i + SY] & 4) go(i + SY, 1.5); } if (y) { if (wk[i - SY] & 2) go(i - SY, 3); if (w & 4 && wk[i - SY] & 4) go(i - SY, 1.5); } } return { d, p, get: k => d[idk(k)], has: k => d[idk(k)] < Infinity }; }
const from = (S, k) => { const m = E.get(S).fl; let f = m.get(k); if (!f) { if (m.size > 120) m.delete(m.keys().next().value); m.set(k, f = flood(S, [un(k)])); } return f; };
export const docks = S => S.rooms.filter(r => r.t === 'dock' && !(r.wip > 0));
export const doors = S => [GATE, ...docks(S).map(r => [r.x, r.y, r.z])];
export function reach(S) { const e = E.get(S); return e.reach || (e.reach = flood(S, doors(S))); }
export const linked = (S, r) => { const m = reach(S); return r.cells.some(k => m.has(k)); };
const route = (f, k) => { const o = [k]; let c = idk(k), n = 0; while (f.p[c] >= 0 && n++ < 600) { c = f.p[c]; o.push(kid(c)); } return o.reverse(); };
/* 这几格旁边有没有客人走得到的地方 */
export const near = (S, cs) => { const m = reach(S), h = (x, y, z) => inb(x, y, z) && m.d[ID(x, y, z)] < Infinity; return cs.some(([x, y, z]) => h(x, y, z) || DIR.some(([a, c]) => h(x + a, y, z + c))); };
/* 替走不到的房间找一条最便宜的路：缺木台补木台，缺楼梯补楼梯 */
export function plan(S, r) {
  if (linked(S, r)) return { ok: 0, steps: [], c: 0 }; const bad = new Set(), goal = new Set(r.cells), src = JSON.stringify({ ...S, guests: [], hist: [], staff: [] }), R0 = reach(S);
  const can = (a, b, e) => inb(a, b, e) && !rock(a, b, e) && owned(S, a, b) && !wet(a, e) && !MARK.has(key(a, b, e)) && !(at(S, a, b - 1, e) && ['bridge', 'field', 'tower', 'shrine'].includes(at(S, a, b - 1, e).t));
  for (let tr = 0; tr < 12; tr++) {
    const d = new Map(), p = new Map(), Q = heap(); for (let i = 0; i < NN; i++) if (R0.d[i] < Infinity) { d.set(kid(i), 0); Q.push(i, 0); } let end = null;
    while (Q.n) { const [i, c] = Q.pop(), k = kid(i); if (c > d.get(k)) continue; if (goal.has(k)) { end = k; break; } const [x, y, z] = XYZ(i), h = at(S, x, y, z), go = (a, b, e, w, up) => { const free = walk(S, a, b, e); if (!free && !can(a, b, e)) return; const q = key(a, b, e); if (!free && bad.has(q)) return; const n = c + w + (free ? .01 : up ? 1 : B.deck.c); if (!(d.get(q) <= n)) { d.set(q, n); p.set(q, [k, up]); Q.push(ID(a, b, e), n); } };
      for (const [a, e] of DIR) if (inb(x + a, y, z + e) && !rock(x + a, y, z + e)) go(x + a, y, z + e, 0, 0); if (y + 1 < NY && !rock(x, y + 1, z)) { if (h && h.t === 'stair') go(x, y + 1, z, 0, 0); else if ((!h || (h.t === 'deck' && h.n === 1)) && !bad.has('^' + k) && !(z === GATE[2] && y === 0 && x < OX + 4 && x >= OX) && can(x, y + 1, z)) go(x, y + 1, z, B.stair.c, 1); } const l = at(S, x, y - 1, z); if (l && l.t === 'stair') go(x, y - 1, z, 0, 0); else if (!l && y > 0 && !rock(x, y - 1, z) && !bad.has('^' + key(x, y - 1, z)) && can(x, y - 1, z)) go(x, y - 1, z, B.stair.c, 2); }
    if (!end) return null; const path = []; for (let k = end; k; k = p.has(k) ? p.get(k)[0] : null) path.push([k, p.has(k) ? p.get(k)[1] : 0]); path.reverse();
    const st = new Map(); path.forEach(([k, up], i) => { if (up === 1) st.set(path[i - 1][0], 'stair'); if (up === 2) st.set(k, 'stair'); else if (!walk(S, ...un(k)) && !st.has(k)) st.set(k, 'deck'); }); const T = JSON.parse(src); relink(T); T.money = 1e12; const steps = [...st]; let fail = null, left = steps.slice(), g = 0; // 从有支撑的地方开始一块块补
    while (left.length && g++ < 60) { const n = left.length; left = left.filter(([k, t]) => { const c = un(k), h = at(T, ...c); if (h && t === 'deck') return false; if (h && t === 'stair') { if (h.t === 'stair') return false; swap(T, h); return false; } return !build(T, t, [c]).ok; }); if (left.length === n) { fail = left[0]; break; } }
    if (fail) { bad.add(fail[0]); if (fail[1] === 'stair') bad.add('^' + fail[0]); continue; } const R = T.byId.get(r.id); if (!linked(T, R)) { bad.add(steps[0] ? steps[0][0] : ''); continue; } return { ok: 1, steps, c: S.free ? 0 : Math.round(1e12 - T.money) };
  } return null; }
function swap(S, h) { const c = [h.x, h.y, h.z]; drop(S, h); const r = cost(S, 'stair', 1, h.y); S.money -= r; S.led.build += r; put(S, 'stair', [c], h.sup, r + h.paid); landing(S); dirty(S); }
export function connect(S, r) { const p = plan(S, r); if (!p || !p.ok) return { m: '附近没有合适的位置，请手动修建' }; if (S.money < p.c) return { m: '金钱不足' }; let left = p.steps, g = 0; const cs = []; while (left.length && g++ < 60) left = left.filter(([k, t]) => { const c = un(k), h = at(S, ...c); cs.push(c, [c[0], c[1] + 1, c[2]]); if (h && t === 'deck') return false; if (h) { if (h.t !== 'stair') swap(S, h); return false; } return !build(S, t, [c]).ok; }); return { ok: 1, c: p.c, cs }; }
function drop(S, r) { S.rooms.splice(S.rooms.indexOf(r), 1); S.byId.delete(r.id); for (const k of r.cells) S.grid.delete(k); }
export function canRemove(S, r) { if (r.t !== 'bridge') for (const k of r.cells) { const [x, y, z] = un(k); if (at(S, x, y + 1, z)) return '上方还有建筑，无法拆除'; } const nb = S.rooms.filter(q => q !== r && q.y === r.y); if (nb.some(q => q.t === 'bridge' && r.t !== 'bridge' && !tied(S, q.cells.map(un), r))) return '有索桥系在这里，无法拆除'; if (nb.some(q => q.sup > r.sup && q.cells.some(k => { const [x, , z] = un(k); return r.cells.some(j => { const [a, , c] = un(j); return Math.abs(a - x) + Math.abs(c - z) === 1; }); }))) return '相邻的悬空建筑依靠它支撑，无法拆除'; return ''; }
export function remove(S, r) { if (r.t === 'stair') { const u = at(S, r.x, r.y + 1, r.z); if (u && u.auto && !canRemove(S, u)) { drop(S, u); dirty(S); } } const m = canRemove(S, r); if (m) return m; drop(S, r); for (const w of S.staff) { if (w.r === r.id) w.r = 0; if (w.h === r.id) w.h = 0; } for (const k of r.cells) delete S.deco[k]; if (!S.free) S.money += Math.round(r.paid * .7); for (const g of S.guests) if (g.in === r.id || g.go === r.id) { g.in = 0; g.go = 0; g.path = null; g.wait = 0; } dirty(S); house(S); man(S); return ''; }
/* ---------- 买地 ---------- */
export const landOpen = (S, k) => !S.land.includes(k) && S.land.some(q => beside(q, k));
export const landCost = (S, k) => S.free ? 0 : Math.round(LAND[k].c * (1 + .12 * Math.max(0, S.land.length - 1)) / 50) * 50;
export function buyLand(S, k) { if (!landOpen(S, k)) return '要先买下相邻的山崖'; const c = landCost(S, k); if (S.money < c) return '金钱不足'; S.money -= c; S.led.build += c; S.land.push(k); LAND[k].on(S); dirty(S); return ''; }
/* ---------- 位置带来的好坏，全部是乘法 ---------- */
export function openness(S, x, y, z) { let v = 1; for (let k = z + 1; k < NZ + 1; k++) { if (k < NZ && rock(x, y, k)) return .05; const q = at(S, x, y, k); if (q) v *= q.t === 'bridge' ? .95 : B[q.t].open || q.t === 'field' ? .8 : .28; } return v; }
const XY = new WeakMap(), xyz = r => { let v = XY.get(r); if (!v || v.length !== r.cells.length) XY.set(r, v = r.cells.map(un)); return v; };
const gap = (r, cs) => { let m = 9801; const L = xyz(r); for (let i = 0; i < L.length; i++) { const p = L[i]; for (let j = 0; j < cs.length; j++) { const q = cs[j], dx = p[0] - q[0], dy = (p[1] - q[1]) * 1.1, dz = p[2] - q[2], d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } } return Math.sqrt(m); };
export function fx(S, t, cs, self) { // 返回 {q:总倍数, list:[[名称,倍数]]}
  const y = cs[0][1], b = B[t], L = [], hv = .55 + Math.min(y, 13) * .1; let view = 0; for (const c of cs) view = Math.max(view, openness(S, ...c)); if (b.open) return { q: 1, list: L, view: view * (1 + y * .09) };
  view *= hv * S.mod.view * (landAt(cs[0][0], y) === 'peak' ? 1.25 : 1); let noise = 0, smoke = 0, damp = cl(1.15 - Math.min(...cs.map(c => Math.abs(c[0] - FALL))) / 5, 0, 1); const nr = new Set(); let same = 0;
  for (const r of S.rooms) { if (r === self || Math.abs(r.y - y) > 5 || Math.abs(r.x - cs[0][0]) > 15) continue; const q = B[r.t]; if (q.open && r.t !== t && !q.loud && !q.smoke && !q.damp) continue; if (q.smoke) for (const k of r.cells) { const [a, e, c] = un(k); for (const [x, yy, z] of cs) if (a === x && Math.abs(c - z) < 2 && yy > e && yy - e <= S.mod.smoke) smoke = Math.max(smoke, 1 - (yy - e - 1) * .3); } const m = gap(r, cs); if (q.loud) noise += (q.loud + (r.t === 'stage' ? S.mod.loud : 0)) / (1 + m * m * .45); if (q.damp && m < 1.6) damp = Math.max(damp, .4); if (m < 1.6 && !q.open && !q.own && r.t !== t) nr.add(r.t); if (r.t === t && m < 3.3) same += r.n; if (r.t === 'stage' && m < 2.3 && r.y === y) nr.stage = 1; }
  noise = cl(noise * S.mod.quiet, 0, 1.2); const add = (n, v) => { if (Math.abs(v - 1) > .03) L.push([n, v]); };
  if (t === 'home') { add('风景', .7 + view * .5); add('噪音', 1 - .5 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .4); }
  if (t === 'tea') { add('风景', .6 + view * .75); add('噪音', 1 - .5 * Math.min(1, noise)); if (nr.stage) add('邻近戏台', 1.6); }
  if (t === 'food') { add('风景', .85 + view * .2); add('热闹', 1 + Math.min(1, noise) * .3); add('相邻店铺', 1 + nr.size * (.1 + S.mod.adj)); if (nr.stage) add('邻近戏台', 1.35); }
  if (t === 'shop') { add('相邻店铺', .8 + nr.size * (.2 + S.mod.adj)); add('热闹', 1 + Math.min(1, noise) * .2); }
  if (t === 'inn') { add('窗外景色', .45 + view * .85); add('噪音', 1 - .7 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .5); if (damp > .1) add('潮气', 1 - damp * .35); }
  if (t === 'bath') { add('水汽', S.mod.spring ? 1.9 : .75 + damp * 1.15); add('风景', .65 + view * .6); if (smoke) add('油烟', 1 - smoke * .3); }
  if (t === 'stage') { add('相邻茶楼面馆', .8 + [...nr].filter(k => k === 'tea' || k === 'food').length * .35); let dk = 0; for (const r of S.rooms) if (r.t === 'deck' && r.y === y && gap(r, cs) < 1.1) dk += r.n; add('台前木台', 1 + Math.min(4, dk) * .1); }
  if (t === 'shrine') { add('所在高度', .55 + Math.min(y, 15) * (.1 + S.mod.shrine)); add('噪音', 1 - .6 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .4); }
  if (t === 'school') { add('噪音', 1.25 - .8 * Math.min(1, noise)); add('风景', .8 + view * .3); if (smoke) add('油烟', 1 - smoke * .4); }
  if (t === 'tower') { const n = self ? floors(S, self) : 1; add('塔的高度', n ** .85); add('视野', .6 + Math.min(NY, y + n) * .06); }
  if (t === 'field') { let v = 0; for (const c of cs) v += openness(S, ...c) > .5 ? 1 : .7; add('日照', v / cs.length); if (landAt(cs[0][0], y) === 'teahill' && S.mod.teahill) add('野茶坡', 2); }
  if (t === 'craft' && landAt(cs[0][0], y) === 'bamboo' && S.mod.bamboo) add('竹林坡', 2);
  for (const k in DECO) if (DECO[k].f[t] && Object.keys(S.deco).some(c => { if (S.deco[c] !== k) return false; const [a, e, b2] = un(c); return cs.some(([x, yy, z]) => e === yy && Math.hypot(a - x, b2 - z) < 1.6); })) add(DECO[k].n, DECO[k].f[t]);
  if (y && b.need && t !== 'shrine' && t !== 'tower') add('楼层高度', 1 + y * .04); if (same && b.need) add('附近同类店铺', Math.max(.5, 1 - same * .055));
  let q = S.mul[t] || 1; if (Math.abs(q - 1) > .01) L.push(['图纸和名声', S.mul[t]]); for (const l of L) if (l[0] !== '图纸和名声') q *= l[1]; return { q: cl(q, .2, 30), list: L, view, noise, smoke, damp, near: nr.size };
}
export function rfx(S, r) { const e = E.get(S); let v = e.fx.get(r.id); if (!v) { v = fx(S, r.t, r.cells.map(un), r); e.fx.set(r.id, v); } return v; }
/* 装饰：放在木台上，影响同层相邻的房间 */
export const DECO = {
  bonsai: { n: '松树盆景', c: 180, pop: 9, f: { tea: 1.15, inn: 1.12, home: 1.1, school: 1.1 }, d: '相邻的茶楼、客房、书院和民居更受欢迎。' }, lantern: { n: '石灯', c: 160, pop: 9, f: { food: 1.12, shop: 1.12, stage: 1.1, shrine: 1.1 }, d: '相邻的面馆、杂货铺、戏台和山神庙更受欢迎。' },
  cat: { n: '花猫', c: 260, pop: 14, f: { tea: 1.1, inn: 1.1, home: 1.25 }, d: '相邻的茶楼、客房和民居更受欢迎。' }, crane: { n: '白鹤', c: 900, land: 'nest', f: { bath: 1.2, shrine: 1.2, inn: 1.15 }, d: '相邻的汤池、山神庙和客房更受欢迎。' }
};
export const DK = Object.keys(DECO), decoOk = (S, k) => S.free || (DECO[k].land ? S.land.includes(DECO[k].land) : S.top >= DECO[k].pop);
export function decoCheck(S, k, c) { const h = S.grid.get(c); if (!h || h.t !== 'deck') return '装饰只能放在木台上'; const [x, y, z] = un(c), u = at(S, x, y - 1, z); if (u && u.t === 'stair') return '楼梯口需要保留通道'; if (S.deco[c]) return '这里已有装饰'; if (!decoOk(S, k)) return '尚未开放'; return S.free || S.money >= DECO[k].c ? '' : '金钱不足'; }
export function decorate(S, k, c) { const m = decoCheck(S, k, c); if (m) return { m }; const p = S.free ? 0 : DECO[k].c; S.money -= p; S.led.build += p; S.deco[c] = k; dirty(S); return { ok: 1, c: p, y: un(c)[1] }; }
export function undeco(S, c) { if (!S.deco[c]) return; S.money += S.free ? 0 : Math.round(DECO[S.deco[c]].c * .7); delete S.deco[c]; dirty(S); }
/* ---------- 街坊：几种房子凑到一起就会成形 ---------- */
export function towns(S) {
  const e = E.get(S); if (e.town) return e.town; const L = [], used = new Set(); e.town = L;
  for (const k in TOWN) { const t = TOWN[k]; for (const r of S.rooms) { if (r.t !== t.a || r.wip > 0 || used.has(k + r.id) || t.a === 'tower' && base(S, r) !== r) continue; const cs = r.cells.map(un), c = { deco: 0 }, m = []; for (const q of S.rooms) { if (Math.abs(q.y - r.y) > 2 || Math.abs(q.x - r.x) > 14 || q.wip > 0 || gap(q, cs) > 2.45) continue; c[q.t] = (c[q.t] || 0) + q.n; m.push(q); for (const u of q.cells) if (S.deco[u]) c.deco++; } if (!t.ok(c, r, rfx(S, r), S, t.a === 'tower' ? floors(S, r) : 0)) continue; for (const q of m) if (q.t === t.a) used.add(k + q.id); L.push({ k, r: r.id, m: new Set(m.filter(q => !B[q.t].open && q.t !== 'field').map(q => q.id)), at: mid(r) }); } }
  return L; }
export const townOf = (S, r) => towns(S).find(t => t.m.has(r.id));
/* ---------- 住户 ---------- */
const SN = '陈林周吴郑王冯杨许何吕施张孔曹严金魏陶姜谢邹苏潘葛范彭鲁韦马方俞任袁柳', GN = ['阿福', '青山', '春生', '长顺', '石头', '大有', '清泉', '阿贵', '守田', '来喜', '小川', '水生', '小满', '秋月', '巧云', '冬梅', '小桃', '月娥', '采莲', '玉竹', '云舒', '杏儿', '丹青', '映雪', '竹君'];
export const TRAIT = { quick: ['勤快', '可多照看一间房'], sweet: ['嘴甜', '客人更满意'], thrifty: ['节俭', '用料减少四分之一'], keen: ['好学', '手艺长进更快'], plain: ['踏实', '工钱较低'] };
export const wage = w => Math.round((w.tr === 'plain' ? .75 : 1) * [16, 20, 30, 44, 62, 84][w.lv]);
export const JOBS = KEYS.filter(k => B[k].wk && B[k].wk < 99);
function mkStaff(S, lo, hi) { const gi = Math.floor(rnd(S) * GN.length), a = SN[Math.floor(rnd(S) * SN.length)] + GN[gi], tk = Object.keys(TRAIT), av = JOBS.filter(t => unlocked(S, t)); const need = av.filter(t => S.rooms.some(r => r.t === t && crew(S, r).length < crewNeed(r))), L = need.length && rnd(S) < .6 ? need : av; return { id: S.sid++, n: a, k: L[Math.floor(rnd(S) * L.length)], lv: lo + Math.floor(rnd(S) * (hi - lo + 1)), xp: 0, tr: tk[Math.floor(rnd(S) * tk.length)], r: 0, h: 0, d: S.day, m: gi > 11 ? 1 : [0, 2, 3][Math.floor(rnd(S) * 3)] }; }
export const bedsOf = (S, r) => r.t === 'home' && !(r.wip > 0) ? r.n * (1 + (r.lv || 1) + S.mod.bed) : 0;
export const beds = S => S.rooms.reduce((a, r) => a + bedsOf(S, r), 0);
/* 给没有住处的人分房 */
export function house(S) { const n = new Map(); for (const w of S.staff) { const r = w.h && S.byId.get(w.h); if (!r || (n.get(r.id) || 0) >= bedsOf(S, r)) w.h = 0; else n.set(r.id, (n.get(r.id) || 0) + 1); } for (const w of S.staff) if (!w.h) for (const r of S.rooms) if ((n.get(r.id) || 0) < bedsOf(S, r)) { w.h = r.id; n.set(r.id, (n.get(r.id) || 0) + 1); break; } }
export function join(S, lo, hi) { const w = mkStaff(S, lo, hi || lo); S.staff.push(w); S.top = Math.max(S.top, S.staff.length); house(S); man(S); return w; }
export function quit(S, w) { S.staff.splice(S.staff.indexOf(w), 1); touch(S); man(S); }
export const crew = (S, r) => { const e = E.get(S); if (!e.crew) { e.crew = new Map(); for (const w of S.staff) if (w.r) { let L = e.crew.get(w.r); if (!L) e.crew.set(w.r, L = []); L.push(w); } } return e.crew.get(r.id) || []; };
export const crewNeed = r => B[r.t].wk && B[r.t].wk < 99 ? Math.ceil(r.n / B[r.t].wk) : 0;
const skill = (w, t) => w.k === t ? w.lv : Math.max(0, w.lv - 1.5);
/* 缺人的地方自动补上闲着的住户，擅长的优先 */
export function man(S) { if (S.free) return; for (const w of S.staff) if (w.r && !S.byId.has(w.r)) w.r = 0; touch(S); let idle = S.staff.filter(w => !w.r && !w.hold); if (!idle.length) return; const pr = { tea: 1, food: 1, inn: 2, shop: 2, bath: 2, field: 4, craft: 4, dock: 0 }; for (const r of S.rooms.slice().sort((a, b) => (pr[a.t] ?? 3) - (pr[b.t] ?? 3))) { let n = crewNeed(r) - crew(S, r).length; while (n-- > 0) { if (!idle.length) { touch(S); return; } idle.sort((a, b) => skill(b, r.t) - skill(a, r.t)); idle.shift().r = r.id; } } touch(S); }
export function assign(S, w, r) { w.hold = !r; w.r = 0; touch(S); if (r) { const L = crew(S, r); if (L.length >= crewNeed(r)) { L.slice().sort((a, b) => skill(a, r.t) - skill(b, r.t))[0].r = 0; } w.r = r.id; } man(S); }
const WKN = { quick: 1 };
export const served = (S, r) => S.free ? r.n : Math.min(r.n, crew(S, r).reduce((a, w) => a + B[r.t].wk + (WKN[w.tr] || 0), 0));
export const hand = (S, r) => { const L = crew(S, r); return L.length ? L.reduce((a, w) => a + skill(w, r.t), 0) / L.length : 0; };
/* 房租：看房子的位置和等级，也看走几步能到多少种店 */
export const serve = (S, r) => { const e = E.get(S), k = 's' + r.id; if (e.pr.has(k)) return e.pr.get(k); let v = 0; const f = from(S, r.cells[0]), seen = new Set(); for (const q of S.rooms) if (B[q.t].need && q.t !== 'inn' && !seen.has(q.t) && f.get(q.cells[0]) < 34) seen.add(q.t); v = seen.size; e.pr.set(k, v); return v; };
export const rent = (S, r) => Math.round(7 * rfx(S, r).q * [1, 1, 1.5, 2.2][r.lv || 1] * (1 + serve(S, r) * .12) * (townOf(S, r) ? 1.2 : 1));
/* ---------- 货 ---------- */
export const SUP = { tea: 'tea', food: 'rice', shop: 'ware', bath: 'wood' }, SN2 = { tea: '茶叶', rice: '米面', ware: '土产', wood: '柴炭' }, SC = { tea: 5, rice: 5, ware: 8, wood: 12 }, GOODS = Object.keys(SC);
export const makes = r => r.t === 'field' ? (r.rc === 'g1' ? 'rice' : 'tea') : r.rc === 'c1' ? 'wood' : 'ware';
export const output = (S, r) => Math.round(({ tea: 7, rice: 7, ware: 9, wood: 6 })[makes(r)] * served(S, r) * rfx(S, r).q * (.8 + .1 * hand(S, r)) * (1 + ((r.lv || 1) - 1) * .5) * S.mod.yield * (r.t === 'field' ? SEASON[season(S)].y : 1) * (townOf(S, r) ? 1.2 : 1));
export const room0 = r => r.rc || { tea: 't0', food: 'f0', shop: 's0', bath: 'b0', craft: 'c0', field: 'g0' }[r.t];
export const capS = S => 160 + pop(S) * 12;
export const buyP = (S, k) => Math.max(1, Math.round(SC[k] * S.mk[k]));
export function buy(S, k, n) { n = Math.min(Math.round(n), Math.floor(capS(S) - S.stock[k]), Math.floor(S.money / buyP(S, k))); if (n <= 0) return 0; const c = n * buyP(S, k); S.money -= c; S.led.buy += c; S.stock[k] += n; S.mk[k] = Math.min(2, S.mk[k] + n / (900 + pop(S) * 60)); return n; }
export const want = (S, k) => Math.min(capS(S), Math.round(24 + Math.max(S.use0[k] || 0, S.used[k] || 0) * 1.4));
const uses = (S, k) => S.rooms.some(r => SUP[r.t] === k);
/* 能不能开门：'' 可以，staff 没有伙计，stock 没有货，shut 停业，part 塔的上层 */
export function state(S, r) { if (r.t === 'tower' && (at(S, r.x, r.y - 1, r.z) || 0).t === 'tower') return 'part'; if (B[r.t].open) return ''; if (r.wip > 0) return 'wip'; if (S.free) return ''; if (r.shut > S.day) return 'shut'; if (crewNeed(r) && !served(S, r)) return 'staff'; const k = SUP[r.t]; if (k && S.stock[k] < 1) return 'stock'; return ''; }
export const TR = [['平价', .78], ['寻常价', 1], ['上等价', 1.3]], LVM = [1, 1, 1.25, 1.6];
export const mods = (S, r) => { const L = [], h = hand(S, r); if (!S.free && r.t !== 'tower') L.push(['伙计手艺', .82 + .09 * h]); if ((r.lv || 1) > 1) L.push(['房间等级', LVM[r.lv]]); const c = RC[r.rc]; if (c && c.p !== 1) L.push([c.n, c.p]); const t = townOf(S, r); if (t) L.push([TOWN[t.k].n, 1.2]); if (r.pr != null && r.pr !== 1) L.push([TR[r.pr][0], TR[r.pr][1]]); const s = SEASON[season(S)]; if (s.m[r.t]) L.push([s.n + '季', s.m[r.t]]); if (wx(S).m[r.t]) L.push(['今日' + (S.wx === 'rain' || S.wx === 'snow' ? '有' : '是') + wx(S).n, wx(S).m[r.t]]); return L; };
export const price = (S, r) => { const e = E.get(S); let v = e.pr.get(r.id); if (v == null) e.pr.set(r.id, v = Math.max(1, Math.round(B[r.t].p * mods(S, r).reduce((a, m) => a * m[1], rfx(S, r).q)))); return v; };
export const LVP = [0, 0, 18, 50]; // 升到二等、三等需要的住户数
export const upCost = (S, r) => Math.round(B[r.t].c * r.n * [0, 1.6, 4][r.lv || 1] * (.4 + .6 * grade(size(S, r.t))) * S.mod.cost / 5) * 5;
export const canUp = r => !B[r.t].open && r.t !== 'tower' && r.t !== 'dock';
export function upCheck(S, r) { const l = r.lv || 1; if (l >= 3) return '已是最高等级'; if (S.free) return ''; if (S.top < LVP[l + 1]) return `住户达到${LVP[l + 1]}人后开放`; if (S.money < upCost(S, r)) return '金钱不足'; return ''; }
export function upRoom(S, r) { const m = upCheck(S, r); if (m) return m; if (!S.free) { const c = upCost(S, r); S.money -= c; S.led.build += c; r.paid += c; } r.lv = (r.lv || 1) + 1; touch(S); return ''; }
/* ---------- 名气 ---------- */
export function pull(S) { const e = E.get(S); if (e.pull != null) return e.pull; const n = {}; let v = 21; for (const r of S.rooms) if (B[r.t].need && state(S, r) !== 'part' && !(r.wip > 0) && (linked(S, r))) n[r.t] = (n[r.t] || 0) + (r.t === 'tower' ? floors(S, r) * 1.6 : r.n) * Math.min(4, rfx(S, r).q) * (1 + ((r.lv || 1) - 1) * .25); for (const k in n) v += 7.5 * Math.sqrt(n[k]); const kinds = new Set(towns(S).map(t => t.k)); v += kinds.size * 7 + (towns(S).length - kinds.size) * 2 + (S.land.length - 1) * 6 + Math.min(40, Object.keys(S.deco).length) * .7 + S.stars.length * 5; return e.pull = v; }
export const flow = S => pull(S) * (.5 + S.rep / 110) * S.mod.flow * wx(S).f * SEASON[season(S)].f * (S.slow > S.day ? .75 : 1);
/* ---------- 图纸、事件、名人 ---------- */
export function giveOffer(S) { if (S.offer || !S.owe || S.free) return; const L = Object.keys(PLAN).filter(k => !S.plans.includes(k) && (k !== 'p_troupe' || unlocked(S, 'stage')) && (k !== 'p_spring' || unlocked(S, 'bath')) && (k !== 'p_incense' || unlocked(S, 'shrine')) && (k !== 'p_lift' || unlocked(S, 'lift')) && (k !== 'p_boat' || unlocked(S, 'dock')) && (k !== 'p_field' || unlocked(S, 'field'))); if (!L.length) { S.owe = 0; return; } S.owe--; S.offer = []; while (S.offer.length < 3 && L.length) S.offer.push(L.splice(Math.floor(rnd(S) * L.length), 1)[0]); }
export function pick(S, k) { if (!S.offer || !S.offer.includes(k)) return; S.offer = null; S.plans.push(k); PLAN[k].on(S); dirty(S); house(S); }
export const evMoney = S => Math.max(120, Math.round((S.hist.slice(-3).reduce((a, h) => a + h.inc, 0) / Math.max(1, Math.min(3, S.hist.length)) || 300) * .35 / 10) * 10);
const util = S => { const L = t => S.rooms.filter(r => r.t === t && !(r.wip > 0) && linked(S, r)), mx = (a, f) => a.reduce((m, r) => Math.max(m, f(r)), 0), sc = r => rfx(S, r).q * (.82 + .09 * hand(S, r)) * LVM[r.lv || 1]; return { best: t => mx(L(t), sc), view: t => mx(L(t), r => rfx(S, r).view), quiet: t => mx(L(t).filter(r => rfx(S, r).noise <= .3), sc), high: t => mx(L(t), r => r.y + 1), cells: () => S.rooms.reduce((a, r) => a + (B[r.t].open ? 0 : r.n), 0), free: () => beds(S) - S.staff.length, join: lv => join(S, lv), stock: (k, n) => { S.stock[k] = Math.min(capS(S) * 1.5, S.stock[k] + n / 4); }, shut: d => { const o = S.rooms.filter(r => B[r.t].need && r.t !== 'tower' && !(r.wip > 0)); if (o.length) { o[Math.floor(rnd(S) * o.length)].shut = S.day + d; touch(S); } } }; };
export function answer(S, i) { const e = EV[S.ask]; if (!e) return ''; e.o[i][1](S, evMoney(S), util(S)); S.rep = cl(S.rep, 0, 100); S.money = Math.max(0, Math.round(S.money)); S.ask = null; S.evday = S.day + 3 + Math.floor(rnd(S) * 3); touch(S); return e.o[i][2]; }
/* 每天清早 */
function dawn(S, ev) {
  const say = (k, o = {}) => { if (ev) ev.push({ k, ...o }); };
  for (const k of GOODS) { S.use0[k] = Math.max(S.used[k] || 0, (S.use0[k] || 0) * .5); S.used[k] = 0; S.mk[k] = cl(S.mk[k] * .7 + .3 + (rnd(S) - .5) * .3, .65, 1.6); }
  if (S.free) { for (const k of GOODS) S.stock[k] = capS(S); S.today.make = 0; return; }
  // 出产，超过库存的卖掉
  for (const r of S.rooms) if ((r.t === 'field' || r.t === 'craft') && !state(S, r)) { const k = makes(r), n = output(S, r); r.yes = n; S.stock[k] += n; }
  for (const k of GOODS) { const keep = uses(S, k) ? Math.min(capS(S), want(S, k) * 1.6) : 0; if (S.stock[k] > keep && S.rooms.some(r => (r.t === 'field' || r.t === 'craft') && makes(r) === k)) { const n = S.stock[k] - keep, c = Math.round(n * SC[k] * S.mk[k] * .8); S.stock[k] = keep; S.money += c; S.led.sell += c; } }
  if (S.auto) for (const k of GOODS) if (uses(S, k)) buy(S, k, want(S, k) - S.stock[k]);
  // 房租
  let rt = 0; for (const w of S.staff) { const h = S.byId.get(w.h); if (h) rt += rent(S, h); } S.money += rt; S.led.rent += rt;
  // 手艺
  for (const w of S.staff) if (w.r && w.lv < 5) { const h = S.byId.get(w.h), r = S.byId.get(w.r); if (!r) continue; const sc = h && S.rooms.some(q => q.t === 'school' && Math.abs(q.y - h.y) < 5 && Math.abs(q.x - h.x) < 10 && !state(S, q)); w.xp += (w.k === r.t ? 1 : .55) * (h ? cl(rfx(S, h).q, .5, 1.8) : .5) * (w.tr === 'keen' ? 1.6 : 1) * (sc ? 1.6 : 1); if (w.xp >= [0, 4, 9, 16, 26][w.lv]) { w.xp = 0; w.lv++; if (w.k !== r.t && w.lv >= 2) w.k = r.t; say('skill', { w }); } }
  // 搬来
  const fr = beds(S) - S.staff.length; if (fr > 0) { const n = Math.min(fr, 1 + Math.floor(S.rep / 22) + Math.floor(S.staff.length / 16)), L = []; for (let i = 0; i < n; i++) L.push(join(S, 1, S.top >= 60 ? 3 : S.top >= 20 ? 2 : 1)); say('come', { L }); }
  for (const k in RC) if (RC[k].pop && S.top >= RC[k].pop && !S.rcs.includes(k)) { S.rcs.push(k); say('rc', { c: k }); }
  if (S.mod.fame) S.rep = Math.min(100, S.rep + .5);
  // 名人
  const U = util(S), SL = Object.keys(STAR).filter(k => !S.stars.includes(k) && STAR[k].ok(S, U)); if (SL.length && S.day > (S.stard || 0)) { const k = SL[Math.floor(rnd(S) * SL.length)]; S.stars.push(k); STAR[k].on(S); S.stard = S.day + 1; dirty(S); say('star', { s: k }); }
  if (S.ask && S.day > S.askd) { S.ask = null; S.evday = S.day + 2; }
  if (!S.ask && S.day >= S.evday) { let L = Object.keys(EV).filter(k => !S.evs.slice(-4).includes(k) && (!EV[k].if || EV[k].if(S, U))); if (L.length) { const k = L[Math.floor(rnd(S) * L.length)]; S.evs.push(k); S.ask = k; S.askd = S.day + 1; say('ask', { e: k }); } }
  touch(S);
}
/* 规模和街坊有没有变化 */
export function grow(S, ev) { for (const t of towns(S)) if (!S.town.includes(t.k)) { S.town.push(t.k); S.rep = Math.min(100, S.rep + 1.5); if (ev) ev.push({ k: 'town', t }); } if (S.free) return; let i = S.sz; while (i < SIZE.length - 1 && S.top >= SIZE[i + 1][0]) i++; const ex = Math.max(0, Math.floor((S.top - 170) / 60)); while (S.sz < i) { S.sz++; S.owe++; if (ev) ev.push({ k: 'size', i: S.sz }); } while ((S.szx || 0) < ex) { S.szx = (S.szx || 0) + 1; S.owe++; } }
/* ---------- 客人 ---------- */
export const capOf = (S, r) => r.t === 'tower' ? B.tower.cap + 2 * floors(S, r) : Math.floor(B[r.t].cap * served(S, r) * (r.t === 'inn' ? 1 : 1 + ((r.lv || 1) - 1) * .15));
export const inside = (S, r) => { let n = 0; for (const g of S.guests) if (g.in === r.id || g.go === r.id) n++; return n; };
const mkGuest = (S, o) => { const g = { id: S.gid++, f: 0, at: key(...GATE), need: {}, purse: 0, st: 100, joy: 0, spent: 0, top: 0, in: 0, go: 0, path: null, i: 0, u: 0, wait: 0, seed: rnd(S), out: 0, n: 0, ...o }; S.guests.push(g); return g; };
/* 镇子大了以后，来的人多半结伴：co 是一行几个人，画面上只走一两个，花钱、占座都按人数算 */
function newGuest(S, door, co = 1) { const w = FOLK.map(f => (f.rep && S.rep < f.rep ? 0 : f.w) * ((wx(S).g || {})[f.k] || 1) * (f.k === 'merchant' ? .4 + S.rep / 50 : f.k === 'pilgrim' ? (S.rooms.some(r => r.t === 'shrine') ? 1.6 : .7) : f.k === 'noble' ? (door ? 2.4 : .5) : 1)); let t = 0, s = rnd(S) * w.reduce((a, b) => a + b); while (t < w.length - 1 && (s -= w[t]) > 0) t++; const f = FOLK[t], need = {}; for (const k in f.need) if (rnd(S) < Math.min(1, f.need[k] + .1)) need[k] = .6 + rnd(S) * .6; const g = mkGuest(S, { f: t, need, purse: Math.round(f.purse * (.75 + rnd(S) * .6) * (1 + S.rep / 160) + (need.sleep ? 120 : 0)), st: f.st }); g.co = co; if (door) g.at = door.cells[0]; S.today.guests += co; S.cnt.all += co; return g; }
/* 住户出门逛：从自己家出发，逛完回家 */
function stroll(S) { if (S.stars.length && rnd(S) < .3) { const k = S.stars[Math.floor(rnd(S) * S.stars.length)], h = S.rooms.find(r => r.t === 'home' && linked(S, r)); if (h && !S.guests.some(g => g.star === k)) { mkGuest(S, { f: 7, rs: 's' + k, star: k, hm: h.cells[0], at: h.cells[0], need: { thirst: 1, climb: .6, opera: .5 }, purse: 9999, st: 300 }); return; } } const L = S.staff.filter(w => w.h && !S.guests.some(g => g.rs === w.id)); if (!L.length) return; const w = L[Math.floor(rnd(S) * L.length)], h = S.byId.get(w.h), nd = ['thirst', 'hunger', 'fun', 'opera', 'bath'], need = {}; need[nd[Math.floor(rnd(S) * nd.length)]] = 1; if (rnd(S) < .5) need[nd[Math.floor(rnd(S) * nd.length)]] = .8; mkGuest(S, { f: 2, rs: w.id, m: w.m, hm: h.cells[0], at: h.cells[Math.floor(rnd(S) * h.n)], need, purse: 40 + w.lv * 25, st: 160 }); }
function decide(S, g) {
  const f = from(S, g.at); let b = null; const night = S.min > 18 * 60, F = FOLK[g.f];
  const go = (id, k) => { g.go = id; g.path = route(f, k); g.i = 0; g.u = 0; };
  if (g.st > 6) for (const r of S.rooms) { const q = B[r.t]; if (!q.need || !g.need[q.need] || (q.need === 'sleep' && !night)) continue; let k = null, d = Infinity; for (const c of r.cells) { const v = f.get(c); if (v < d) { d = v; k = c; } } if (!k || d > g.st * 1.05) continue; const st = state(S, r); if (st) continue; const p = pay(S, g, r); if (p > g.purse || (S._occ.get(r.id) || 0) >= capOf(S, r)) continue; const e = rfx(S, r), v = g.need[q.need] * (1.1 + Math.log2(1 + e.q)) + e.view * F.view * .15 - d * .028 + rnd(S) * .25 - p / F.purse * .7 + (r.pr === 0 ? .35 : 0) + (RC[r.rc] && RC[r.rc].like === g.f ? .7 : 0); if (!b || v > b.v) b = { v, r, k, d }; }
  if (!b && (!g.rs || g.star) && g.st > 40 && g.n < 2 && !night) { // 没什么想要的，就找个高处或古迹看看云
    let bk = null, bv = 0; for (const r of S.rooms) if (r.t === 'deck' || r.t === 'bridge') for (const k of r.cells) { const d = f.get(k); if (!(d <= g.st * .8)) continue; const [x, y, z] = un(k), v = openness(S, x, y, z) * (1 + y * .2) * F.view - d * .02 + rnd(S) * .4; if (y > g.top && v > bv) { bv = v; bk = k; } } for (const [k, l] of MARK) if (S.land.includes(l)) { const d = f.get(k), v = 2.2 - d * .02 + rnd(S); if (d <= g.st * .8 && v > bv) { bv = v; bk = k; } } if (bk) { g.n++; go(-1, bk); return; } }
  if (!b && g.need.sleep && !night && S.min > 12 * 60 && S.rooms.some(r => r.t === 'inn' && !state(S, r) && (S._occ.get(r.id) || 0) < capOf(S, r))) { g.wait = 25; g.st = Math.min(F.st, g.st + 4); return; }
  if (b) { S._occ.set(b.r.id, (S._occ.get(b.r.id) || 0) + (g.co || 1)); go(b.r.id, b.k); return; }
  if (!S.free && !g.rs) blame(S, g, night); let k = null, d = Infinity; if (g.rs) k = f.has(g.hm) ? g.hm : null; else for (const o of doors(S)) { const q = key(...o), v = f.get(q); if (v < d) { d = v; k = q; } } g.out = 1; if (k) go(0, k); else { g.path = [g.at]; g.i = 0; }
}
export const pay = (S, g, r) => g.rs ? Math.max(1, Math.round(price(S, r) * .5)) : price(S, r);
/* 记下客人没花成钱的原因 */
function blame(S, g, night) { for (const n in g.need) { if (n === 'sleep' && !night) continue; const L = S.rooms.filter(r => B[r.t].need === n && state(S, r) !== 'part'); let w; if (!L.length) w = 'none'; else { const o = L.filter(r => !state(S, r)); if (!o.length) w = 'shut'; else if (o.every(r => price(S, r) > g.purse)) w = 'dear'; else if (o.every(r => (S._occ.get(r.id) || 0) >= capOf(S, r))) w = 'full'; else w = 'far'; } const m = S.miss[n] || (S.miss[n] = {}); m[w] = (m[w] || 0) + (g.co || 1); } if (g.jam) { const m = S.miss.lift || (S.miss.lift = {}); m.jam = (m.jam || 0) + 1; } }
function leave(S, g) { g.dead = 1; if (g.rs) return; const n = Object.keys(g.need).length, sc = cl(14 + g.joy * 20 + Math.min(12, g.top) * 2 - (g.spent ? 0 : 20) - n * 5 - (g.jam ? 10 : 0), 0, 100); S.rep = cl(S.rep + (sc - S.rep) * Math.max(.0035, .9 * (g.co || 1) / (60 + S.today.guests + (S.hist.at(-1) || { g: 0 }).g)), 0, 100); }
function finish(S, g, ev) { const r = S.byId.get(g.in); g.in = 0; if (!r) return; const q = B[r.t], e = rfx(S, r); g.st = Math.min(FOLK[g.f].st, g.st + q.rest); delete g.need[q.need]; g.joy += .35 + Math.log2(1 + e.q * (.82 + .09 * hand(S, r))) * .4 + (r.pr === 0 ? .2 : r.pr === 2 ? -.3 : 0) + (crew(S, r).some(w => w.tr === 'sweet') ? .2 : 0) + ((r.lv || 1) - 1) * .15 + (townOf(S, r) ? .2 : 0); if (r.t === 'inn') g.need.hunger = 1; if (ev) ev.push({ k: 'done', g, r }); }
export const CYC = 120; // 云舟多少分钟来一趟
export const shaft = (S, x, z) => x + ',' + z, liftCap = S => 5 * S.mod.lift;
/* 往前走 dt 分钟 */
export function tick(S, dt, ev) {
  S.min += dt; for (const r of S.rooms) if (r.wip > 0 && (r.wip -= dt) <= 0) { r.wip = 0; dirty(S); if (r.t === 'home') house(S); man(S); const sk = SUP[r.t]; if (sk && S.auto && !S.free && S.stock[sk] < 12) buy(S, sk, 30); if (ev) ev.push({ k: 'built', r }); } const open = S.min > 7 * 60 && S.min < 21 * 60;
  if (!S._occ) Object.defineProperty(S, '_occ', { value: new Map(), enumerable: false, writable: true }); const occ = S._occ, ride = new Map(); occ.clear(); for (const g of S.guests) { const i = g.in > 0 ? g.in : g.go > 0 ? g.go : 0; if (i) occ.set(i, (occ.get(i) || 0) + (g.co || 1)); if (g.lf) ride.set(g.lf, (ride.get(g.lf) || 0) + 1); }
  const dk = docks(S); if (open) { const hr = S.min / 60, peak = .55 + Math.exp(-((hr - 11) ** 2) / 6) + .7 * Math.exp(-((hr - 18) ** 2) / 4), F = flow(S), avg = Math.max(1, F / 380), rate = F / 870 * peak / avg, co = () => avg > 1 ? Math.floor(avg) + (rnd(S) < avg % 1 ? 1 : 0) : 1; S.spawn += dt * rate; while (S.spawn >= 1) { S.spawn--; if (S.guests.length < 330) newGuest(S, null, co()); }
    for (const r of dk) { if (state(S, r)) continue; r.bt = (r.bt ?? CYC * .5) - dt; r.q = Math.min(18, (r.q || 0) + dt * (rate * .22 + .012) * S.mod.boat); if (r.bt <= 0) { r.bt += CYC; let n = Math.floor(r.q); r.q -= n; while (n-- > 0 && S.guests.length < 350) newGuest(S, r, co()); if (ev) ev.push({ k: 'boat', r }); } }
    if (S.staff.length > 3 && (hr < 9 || hr > 16.5) && rnd(S) < dt * Math.min(.12, S.staff.length * .0016)) stroll(S); }
  for (const g of S.guests) {
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) { if (g.in > 0) finish(S, g, ev); g.go = 0; g.path = null; } continue; }
    if (!g.path) { decide(S, g); if (!g.path) continue; }
    if (g.i >= g.path.length - 1) { g.path = null; g.lf = 0; if (g.out) { leave(S, g); continue; }
      if (g.go > 0) { const r = S.byId.get(g.go); g.go = 0; if (!r) continue; const p = pay(S, g, r); if (p > g.purse || state(S, r)) { delete g.need[B[r.t].need]; continue; } const sk = SUP[r.t]; if (sk && !S.free) { const u = (RC[r.rc] ? RC[r.rc].use : 1) * (crew(S, r).some(w => w.tr === 'thrifty') ? .75 : 1) * (g.co || 1); S.used[sk] = (S.used[sk] || 0) + u; S.stock[sk] = Math.max(0, S.stock[sk] - u); if (S.stock[sk] < 1) { if (S.auto && S.money > buyP(S, sk) * 30) buy(S, sk, Math.max(20, want(S, sk) * .5)); else if (ev) ev.push({ k: 'dry', s: sk }); } } const pp = p * (g.co || 1); g.purse -= p; g.spent += p; S.money += pp; S.today.inc += pp; r.inc += pp; r.last = (r.last || 0) + pp; g.in = r.id; g.wait = r.t === 'inn' ? Math.max(120, 31 * 60 - S.min) : B[r.t].stay * (.8 + g.seed * .4); if (ev) ev.push({ k: 'pay', g, r, p: pp }); } else if (g.go === -1) { g.go = 0; g.wait = 18; const [x, y, z] = un(g.at); g.joy += MARK.has(g.at) ? .5 : .12 + openness(S, x, y, z) * y * .06 * FOLK[g.f].view; } continue; }
    const a = g.path[g.i], b = g.path[g.i + 1], A = un(a), Bb = un(b), up = Bb[1] - A[1]; if (!walk(S, ...Bb)) { g.path = null; g.go = 0; g.lf = 0; if (!walk(S, ...un(g.at))) g.dead = 1; continue; }
    const lift = up && (S.grid.get(a) || 0).t === 'lift' && (S.grid.get(b) || 0).t === 'lift'; if (lift && !g.lf) { const s = shaft(S, A[0], A[2]), n = ride.get(s) || 0; if (n >= liftCap(S)) { g.qw = (g.qw || 0) + dt; if (g.qw > 45 && !g.jam) { g.jam = 1; if (ev) ev.push({ k: 'jam', at: A }); } continue; } ride.set(s, n + 1); g.lf = s; g.qw = 0; } else if (!lift) g.lf = 0;
    g.u += dt * (lift ? .42 : up ? .11 : .2) * (!lift && g.st < 15 ? .7 : 1); if (g.u >= 1) { g.u = 0; g.i++; g.at = b; g.st -= lift ? .8 : up > 0 ? 7 * S.mod.climb : up < 0 ? 2 : 1; if (Bb[1] > g.top) { g.top = Bb[1]; if (g.top > S.cnt.top) S.cnt.top = g.top; } }
  }
  if (S.guests.some(g => g.dead)) S.guests = S.guests.filter(g => !g.dead);
  if (S.min >= 24 * 60) { const w = S.free ? 0 : S.staff.reduce((a, w) => a + (w.r ? wage(w) : 0), 0) + Math.round(S.rooms.reduce((a, r) => a + (B[r.t].open ? .4 : B[r.t].c * .02 * (r.lv || 1)) * r.n, 0)); S.led.wage += w; if (S.money >= w) S.owed = 0; else if (!S.owed) { S.owed = 1; if (ev) ev.push({ k: 'short' }); } else if (S.staff.length > 3) { const q = S.staff.slice().sort((a, b) => b.lv - a.lv)[0]; quit(S, q); if (ev) ev.push({ k: 'quit', w: q }); } S.money = Math.max(0, S.money - w); if (S.money < 60 && S.today.inc < 40 && !S.free) { S.money += 260; if (ev) ev.push({ k: 'gift' }); }
    const t = S.today; S.day++; S.min = 6 * 60; S.wx = S.nx || 'sun'; S.nx = rollWx(S, S.day + 1); for (const g of S.guests) if (g.in > 0) { const r = S.byId.get(g.in); if (r && r.t === 'inn') g.wait = 40 + g.seed * 130; } const L0 = S.led; S.led = led0(); S.missY = S.miss; S.miss = {}; for (const r of S.rooms) { if (r.t !== 'field' && r.t !== 'craft') r.yes = r.last || 0; r.last = 0; } S.today = { inc: 0, guests: 0 }; dawn(S, ev); S.cnt.maxg = Math.max(S.cnt.maxg, t.guests); S.cnt.maxi = Math.max(S.cnt.maxi, t.inc); S.hist.push({ d: S.day - 1, inc: t.inc, g: t.guests, p: S.staff.length, ...L0 }); if (S.hist.length > 60) S.hist.shift(); if (ev) ev.push({ k: 'day', inc: t.inc, g: t.guests, w: L0.wage, b: L0.buy, r: S.led.rent + S.led.sell }); if (sday(S) === 1 && S.day > 1 && ev) ev.push({ k: 'season', s: season(S) }); }
  if ((S._gr = (S._gr || 0) + dt) > 20) { S._gr = 0; grow(S, ev); }
}
/* 新开一局：一块空地、一间小屋和两个跟你上山的人 */
export function begin(seed) { const S = fresh(seed); S.money = 9e5; build(S, 'home', [[25, 0, 4]]); S.money = 2000; S.rooms[0].wip = 0; S.led = led0(); dirty(S); S.staff.push({ ...mkStaff(S, 1, 1), k: 'tea', tr: 'keen', m: 1, n: '柳小满' }, { ...mkStaff(S, 1, 1), k: 'food', tr: 'quick', m: 0, n: '周石头' }); S.top = 2; house(S); man(S); return S; }
/* 旧存档的山崖和现在不同，房子按原价折成钱，愿意跟来的伙计一起上山 */
export function upgrade(o) { if (!o || o.v >= 3) return o; const S = begin(o.rs || 1), got = Math.round((o.rooms || []).reduce((a, r) => a + (r.paid || 0), 0)); S.money = Math.min(60000, 2000 + Math.round(o.money || 0) + got); S.rep = cl(o.rep || 12, 12, 60); S.from = { m: S.money, d: o.day }; return S; }
