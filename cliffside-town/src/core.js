/* 《崖上人家》规则核心：不碰画面，node 里也能跑 */
import T from './terrain.json';
export const { W, H, D, NX, NY, NZ } = T;
export const key = (x, y, z) => x + ',' + y + ',' + z, un = k => k.split(',').map(Number);
export const rock = (x, y, z) => x < 0 || x >= NX ? z < 1 : y < 0 ? z < T.rock[0][x] : y >= NY ? z < 1 : z < T.rock[y + 1][x];
export const GATE = [0, 0, 4], FALL = NX - .2; // 山门；瀑布在最右边
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
/* 能盖的东西。need：满足客人的哪种念头；cap：每格坐几位；stay：待多久（分钟） */
export const B = {
  deck: { n: '木台', c: 80, open: 1, d: '露天平台，用来连接道路和观景，不会遮挡后方房间的视野。' },
  stair: { n: '楼梯', c: 160, open: 1, d: '通往上一层，顶端自带一块木台。请让木台与楼上的房间左右或前后相邻。' },
  tea: { n: '茶楼', c: 240, need: 'thirst', p: 17, cap: 3, stay: 50, loud: .12, rest: 38, d: '供客人休息饮茶。视野越开阔、环境越安静，茶价越高。' },
  food: { n: '面馆', c: 270, need: 'hunger', p: 16, cap: 4, stay: 40, loud: .35, smoke: 1, rest: 16, d: '周围越热闹，生意越好。油烟会影响正上方的三层楼。' },
  shop: { n: '杂货铺', c: 300, need: 'fun', p: 20, cap: 3, stay: 20, loud: .2, rest: 0, d: '出售灯笼和土产。相邻的店铺种类越多，收入越高。' },
  inn: { n: '客房', c: 320, need: 'sleep', p: 98, cap: 1, stay: 540, loud: 0, rest: 100, d: '供客人过夜。看重窗外的景色，会受噪音、油烟和潮气影响。' },
  bath: { n: '汤池', c: 560, need: 'bath', p: 44, cap: 3, stay: 70, loud: .1, damp: .25, rest: 55, d: '离瀑布越近，价格越高。会使相邻的房间受潮。' },
  stage: { n: '戏台', c: 700, need: 'opera', p: 19, cap: 7, stay: 90, loud: 1, rest: 10, d: '噪音很大，但能带动相邻的茶楼和面馆，台前的木台可供观众站立。' },
  shrine: { n: '山神庙', c: 620, need: 'pray', p: 26, cap: 4, stay: 30, loud: .05, rest: 5, d: '位置越高，香火越旺，需要安静的环境。' }
};
export const KEYS = Object.keys(B), ROOMS = KEYS.filter(k => !B[k].open);
export const NEED = { thirst: '想喝茶', hunger: '想吃面', fun: '想逛逛', opera: '想听戏', sleep: '想过夜', bath: '想泡汤', pray: '来上香' };
export const FOLK = [
  { k: 'porter', n: '脚夫', w: 5, purse: 60, st: 150, need: { hunger: 1, thirst: .7 }, view: .3 },
  { k: 'scholar', n: '书生', w: 4, purse: 110, st: 85, need: { thirst: 1, fun: .3, opera: .3, sleep: .5 }, view: 1.5 },
  { k: 'family', n: '一家子', w: 4, purse: 150, st: 80, need: { hunger: .9, fun: .8, opera: .45, thirst: .5, sleep: .2 }, view: .8 },
  { k: 'pilgrim', n: '香客', w: 3, purse: 100, st: 130, need: { pray: 1, thirst: .6, hunger: .5 }, view: .6 },
  { k: 'merchant', n: '商人', w: 2, purse: 320, st: 65, need: { sleep: .8, bath: .8, hunger: .7, fun: .4, opera: .4 }, view: 1 },
  { k: 'fan', n: '戏迷', w: 2, purse: 170, st: 90, need: { opera: 1.2, thirst: .8, hunger: .4 }, view: .4 }];
/* 图纸：每三天挑一张，决定这一局往哪边长 */
export const PLAN = {
  p_tea: { n: '明前茶', d: '茶楼价格提高五成', on: S => S.mul.tea *= 1.5 }, p_broth: { n: '老汤底', d: '面馆价格提高四成', on: S => S.mul.food *= 1.4 },
  p_silk: { n: '新被褥', d: '客房价格提高四成', on: S => S.mul.inn *= 1.4 }, p_troupe: { n: '名角儿', d: '戏台价格提高六成，噪音也会增大', on: S => { S.mul.stage *= 1.6; S.mod.loud += .25; } },
  p_spring: { n: '引一眼热泉', d: '汤池不再受瀑布距离影响', on: S => S.mod.spring = 1 }, p_chimney: { n: '高烟囱', d: '油烟只影响正上方一层', on: S => S.mod.smoke = 1 },
  p_wall: { n: '厚板壁', d: '所有噪音减半', on: S => S.mod.quiet *= .5 }, p_stall: { n: '赶集', d: '面馆和杂货铺每有一种相邻店铺，价格再提高一成五', on: S => S.mod.adj += .15 },
  p_lift: { n: '滑竿', d: '客人上楼消耗的体力减少四成', on: S => S.mod.climb *= .6 }, p_beam: { n: '大木匠', d: '悬空建造可多伸出一格，建造费用降低一成', on: S => { S.mod.reach += 1; S.mod.cost *= .9; } },
  p_fame: { n: '游记', d: '客人数量增加三成', on: S => S.mod.flow *= 1.3 }, p_view: { n: '望云亭', d: '景色带来的加成提高四成', on: S => S.mod.view *= 1.4 }, p_incense: { n: '开光', d: '山神庙每高一层，价格再提高一成', on: S => S.mod.shrine += .1 }
};
export const PK = Object.keys(PLAN);
/* 天时：每天一种，前一天就能知道。f 客人多少，m 各类房间的价格，g 哪类客人变多 */
export const WX = {
  sun: { n: '晴', w: 5, f: 1, m: {}, d: '' },
  sea: { n: '云海', w: 2, f: 1.1, m: { tea: 1.3, inn: 1.25 }, d: '云海漫上山腰，来看景的客人增多，茶楼和客房的价格上涨。' },
  rain: { n: '雨', w: 2.2, f: .75, m: { tea: 1.3, bath: 1.4, inn: 1.2 }, d: '山路湿滑，客人减少，但茶楼、汤池和客房的价格上涨。' },
  fair: { n: '庙会', w: 1.4, f: 1.35, m: { shrine: 1.4, shop: 1.3, stage: 1.2 }, g: { pilgrim: 3, fan: 2 }, d: '香客和戏迷纷纷上山，山神庙、杂货铺和戏台的价格上涨。' },
  caravan: { n: '商队', w: 1.4, f: 1.05, m: { inn: 1.15 }, g: { merchant: 5 }, d: '有商队途经此地，出手阔绰的商人增多。' }
};
export const wx = S => WX[S.wx] || WX.sun;
const rollWx = (S, day) => { if (day < 3) return 'sun'; const L = Object.keys(WX).filter(k => k === 'sun' || k !== S.nx); let s = rnd(S) * L.reduce((a, k) => a + WX[k].w, 0); for (const k of L) if ((s -= WX[k].w) <= 0) return k; return 'sun'; };
export const GOALS = [
  { d: '修建楼梯，让客人到达第二层', t: S => S.cnt.top >= 1, m: 240 }, { d: '单日接待四十位客人', t: S => S.today.guests >= 40, m: 420 }, { d: '让一位客人在客房过夜', t: S => S.cnt.sleep >= 1, m: 520 },
  { d: '让客人到达第五层', t: S => S.cnt.top >= 4, m: 760 }, { d: '单日收入达到四千文', t: S => S.today.inc >= 4000, m: 1300 }, { d: '在第八层或更高处修建山神庙', t: S => S.rooms.some(r => r.t === 'shrine' && r.y >= 7), m: 2000 }, { d: '名声达到七十五', t: S => S.rep >= 75, m: 3000 }, { d: '单日收入达到一万二千文', t: S => S.today.inc >= 12000, m: 5000 }];
const rnd = S => { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function fresh(seed = 1, free = false) {
  const S = { v: 1, rs: seed | 0, free, wx: 'sun', nx: 'sun', day: 1, min: 8 * 60, money: free ? 999999 : 1400, rep: 10, rooms: [], nid: 1, guests: [], gid: 1, spawn: 0, mul: Object.fromEntries(ROOMS.map(k => [k, 1])), mod: { loud: 0, spring: 0, smoke: 3, quiet: 1, adj: 0, climb: 1, reach: 0, cost: 1, flow: 1, view: 1, shrine: 0 }, plans: [], offer: null, goal: 0, cnt: { top: 0, sleep: 0, all: 0 }, today: { inc: 0, guests: 0, up: 0 }, hist: [] };
  relink(S); return S;
}
export function relink(S) { Object.defineProperty(S, 'grid', { value: new Map(), enumerable: false, writable: true, configurable: true }); for (const r of S.rooms) for (const k of r.cells) S.grid.set(k, r); dirty(S); }
const at = (S, x, y, z) => S.grid.get(key(x, y, z));
export const walk = (S, x, y, z) => x >= 0 && x < NX && z >= 0 && z < NZ && y >= 0 && y < NY && !rock(x, y, z) && (!!at(S, x, y, z) || rock(x, y - 1, z));
/* 支撑：0 落在石头或柱子上，1 以上是悬挑出去几格 */
export function stilt(S, x, y, z) { for (let i = 1; i <= 4; i++) { if (rock(x, y - i, z)) return i - 1; if (at(S, x, y - i, z) || y - i < -1) return -1; } return -1; }
function support(S, x, y, z, extra) { const g = (a, b, c) => at(S, a, b, c) || (extra && extra.has(key(a, b, c))); if (rock(x, y - 1, z)) return 0; const b = at(S, x, y - 1, z); if (b) return b.sup || 0; if (stilt(S, x, y, z) >= 0) return 0; let m = 99; if (z > 0 && rock(x, y, z - 1)) return 1; for (const [a, c] of [[x, z - 1], [x - 1, z], [x + 1, z]]) { const q = at(S, a, y, c); if (q && a >= 0) m = Math.min(m, (q.sup || 0) + 1); } return m; }
const size = (S, t) => S.rooms.reduce((a, r) => a + (B[r.t].open === B[t].open ? r.n : 0), 0);
export const cost = (S, t, n, y) => S.free ? 0 : Math.round(B[t].c * n * (1 + y * .07) * (1 + size(S, t) * (B[t].open ? .006 : .034)) * S.mod.cost / 5) * 5;
/* 从 a 拖到 b，只沿横向铺开，一间最多五格 */
export function span(a, b, t) { const [x, y, z] = a; if (t === 'stair') return [a]; const s = Math.sign(b[0] - x), n = Math.min(4, Math.abs(b[0] - x)), o = []; for (let i = 0; i <= n; i++) o.push([x + s * i, y, z]); return o.sort((p, q) => p[0] - q[0]); }
export function check(S, t, cs) {
  const y = cs[0][1]; let sup = 0, any = 99;
  for (const [x, yy, z] of cs) { if (x < 0 || x >= NX || yy < 0 || yy >= NY || z < 0 || z >= NZ) return { ok: 0, m: '超出可建造范围' }; if (rock(x, yy, z)) return { ok: 0, m: '此处是山体' }; if (at(S, x, yy, z)) return { ok: 0, m: '此处已有建筑' }; if (x === GATE[0] && yy === 0 && z === GATE[2]) return { ok: 0, m: '山门前需要保留通道' }; const b = at(S, x, yy - 1, z); if (t === 'stair' && (yy + 1 >= NY || rock(x, yy + 1, z))) return { ok: 0, m: '上方没有空间，无法修建楼梯' }; if (b && b.t === 'shrine') return { ok: 0, m: '山神庙上方不能再建造' }; }
  const ss = cs.map(c => support(S, ...c)); any = Math.min(...ss); sup = Math.max(...ss.map((s, i) => Math.min(s, any + Math.min(...ss.map((q, j) => q === any ? Math.abs(i - j) : 99))))); const lim = 2 + S.mod.reach;
  if (sup > lim) return { ok: 0, m: any > 90 ? '下方缺少支撑' : '悬空伸出过远，无法支撑' };
  let h = 0; for (const [x, , z] of cs) { let k = 0; while (at(S, x, y - 1 - k, z)) k++; h = Math.max(h, k); } if (sup > 0 && h >= 5 - Math.min(2, sup)) return { ok: 0, m: '悬空的底层无法承受更多楼层' };
  const c = cost(S, t, cs.length, y); if (S.money < c) return { ok: 0, c, sup, m: '金钱不足' }; return { ok: 1, c, sup };
}
function put(S, t, cs, sup, paid) { const o = { id: S.nid++, t, x: cs[0][0], y: cs[0][1], z: cs[0][2], n: cs.length, cells: cs.map(c => key(...c)), sup, paid, inc: 0, use: 0, last: 0 }; S.rooms.push(o); for (const k of o.cells) S.grid.set(k, o); return o; }
/* 楼梯顶端自带一块木台 */
export function landing(S) { let n = 0; for (const r of S.rooms.slice()) if (r.t === 'stair' && r.y + 1 < NY && !rock(r.x, r.y + 1, r.z) && !at(S, r.x, r.y + 1, r.z)) { put(S, 'deck', [[r.x, r.y + 1, r.z]], r.sup, 0).auto = 1; n++; } if (n) dirty(S); return n; }
export function build(S, t, cs) { const r = check(S, t, cs); if (!r.ok) return r; S.money -= r.c; const o = put(S, t, cs, r.sup, r.c); if (t === 'stair') landing(S); dirty(S); return { ok: 1, room: o, c: r.c }; }
/* 这几格旁边有没有客人走得到的地方 */
export const near = (S, cs) => { const m = reach(S).d; return cs.some(([x, y, z]) => m.has(key(x, y, z)) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => m.has(key(x + a, y, z + c)))); };
/* 替走不到的房间找一条最便宜的路：缺木台补木台，缺楼梯补楼梯 */
export function plan(S, r) {
  if (linked(S, r)) return { ok: 0, steps: [], c: 0 }; const bad = new Set(), goal = new Set(r.cells), src = JSON.stringify({ ...S, guests: [], hist: [] });
  for (let tr = 0; tr < 24; tr++) {
    const d = new Map(), p = new Map(), done = new Set(); for (const k of reach(S).d.keys()) d.set(k, 0); let end = null;
    while (true) { let k = null, c = 1e9; for (const [q, v] of d) if (!done.has(q) && v < c) { c = v; k = q; } if (!k) break; if (goal.has(k)) { end = k; break; } done.add(k); const [x, y, z] = un(k), h = at(S, x, y, z), go = (a, b, e, w, up) => { if (a < 0 || a >= NX || b < 0 || b >= NY || e < 0 || e >= NZ || rock(a, b, e)) return; const q = key(a, b, e), free = walk(S, a, b, e); if (!free && bad.has(q)) return; const n = c + w + (free ? .01 : up ? 1 : B.deck.c); if (!(d.get(q) <= n)) { d.set(q, n); p.set(q, [k, up]); } };
      for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) go(x + a, y, z + e, 0, 0); if (h && h.t === 'stair') go(x, y + 1, z, 0, 0); else if ((!h || (h.t === 'deck' && h.n === 1)) && !bad.has('^' + k) && !(x === GATE[0] && y === 0 && z === GATE[2])) go(x, y + 1, z, B.stair.c, 1); const l = at(S, x, y - 1, z); if (l && l.t === 'stair') go(x, y - 1, z, 0, 0); else if (!l && y > 0 && !rock(x, y - 1, z) && !bad.has('^' + key(x, y - 1, z))) go(x, y - 1, z, B.stair.c, 2); }
    if (!end) return null; const path = []; for (let k = end; k; k = p.has(k) ? p.get(k)[0] : null) path.push([k, p.has(k) ? p.get(k)[1] : 0]); path.reverse();
    const st = new Map(); path.forEach(([k, up], i) => { if (up === 1) st.set(path[i - 1][0], 'stair'); if (up === 2) st.set(k, 'stair'); else if (!walk(S, ...un(k)) && !st.has(k)) st.set(k, 'deck'); }); const T = JSON.parse(src); relink(T); T.money = 1e9; const steps = [...st]; let fail = null, left = steps.slice(), g = 0; // 从有支撑的地方开始一块块补
    while (left.length && g++ < 60) { const n = left.length; left = left.filter(([k, t]) => { const c = un(k), h = at(T, ...c); if (h && t === 'deck') return false; if (h && t === 'stair') { if (h.t === 'stair') return false; swap(T, h); return false; } return !build(T, t, [c]).ok; }); if (left.length === n) { fail = left[0]; break; } }
    if (fail) { bad.add(fail[0]); if (fail[1] === 'stair') bad.add('^' + fail[0]); continue; } const R = T.rooms.find(q => q.id === r.id); if (!linked(T, R)) { bad.add(steps[0] ? steps[0][0] : ''); continue; } return { ok: 1, steps, c: S.free ? 0 : 1e9 - T.money };
  } return null; }
function swap(S, h) { const c = [h.x, h.y, h.z]; S.rooms.splice(S.rooms.indexOf(h), 1); S.grid.delete(key(...c)); const r = cost(S, 'stair', 1, h.y); S.money -= r; put(S, 'stair', [c], h.sup, r + h.paid); landing(S); dirty(S); }
export function connect(S, r) { const p = plan(S, r); if (!p || !p.ok) return { m: '附近没有合适的位置，请手动修建' }; if (S.money < p.c) return { m: '金钱不足' }; let left = p.steps, g = 0; const ys = new Set(); while (left.length && g++ < 60) left = left.filter(([k, t]) => { const c = un(k), h = at(S, ...c); ys.add(c[1]); if (h && t === 'deck') return false; if (h) { if (h.t !== 'stair') swap(S, h); return false; } return !build(S, t, [c]).ok; }); return { ok: 1, c: p.c, ys: [...ys] }; }
export function canRemove(S, r) { for (const k of r.cells) { const [x, y, z] = un(k); if (at(S, x, y + 1, z)) return '上方还有建筑，无法拆除'; } const rest = S.rooms.filter(q => q !== r && q.y === r.y && q.sup > 0); if (rest.some(q => q.sup > r.sup && q.cells.some(k => { const [x, , z] = un(k); return r.cells.some(j => { const [a, , c] = un(j); return Math.abs(a - x) + Math.abs(c - z) === 1; }); }))) return '相邻的悬空建筑依靠它支撑，无法拆除'; return ''; }
export function remove(S, r) { if (r.t === 'stair') { const u = at(S, r.x, r.y + 1, r.z); if (u && u.auto && !canRemove(S, u)) { S.rooms.splice(S.rooms.indexOf(u), 1); u.cells.forEach(k => S.grid.delete(k)); dirty(S); } } const m = canRemove(S, r); if (m) return m; S.rooms.splice(S.rooms.indexOf(r), 1); r.cells.forEach(k => S.grid.delete(k)); const back = Math.round(r.paid * .6); S.money += S.free ? 0 : back; for (const g of S.guests) if (g.in === r.id || g.go === r.id) { g.in = 0; g.go = 0; g.path = null; g.wait = 0; } dirty(S); return ''; }
/* ---------- 位置带来的好坏，全部是乘法 ---------- */
const E = new WeakMap(); function dirty(S) { E.set(S, { fx: new Map(), dist: null }); }
export function openness(S, x, y, z) { let v = 1; for (let k = z + 1; k < NZ + 1; k++) { if (rock(x, y, k)) return .05; const q = at(S, x, y, k); if (q) v *= B[q.t].open ? .8 : .28; } return v; }
export function fx(S, t, cs, self) { // 返回 {q:总倍数, list:[[名称,倍数]]}
  const y = cs[0][1], b = B[t], L = []; if (b.open) return { q: 1, list: L, view: Math.max(...cs.map(c => openness(S, ...c))) * (1 + y * .09) };
  let view = 0; for (const c of cs) view = Math.max(view, openness(S, ...c)); view *= (.55 + y * .13) * S.mod.view;
  let noise = 0, smoke = 0, damp = cl(1 - (FALL - cs[cs.length - 1][0]) / 5, 0, 1); const near = new Set(); let same = 0;
  for (const r of S.rooms) { if (r === self) continue; const q = B[r.t]; let m = 99; for (const k of r.cells) { const [a, e, c] = un(k); for (const [x, yy, z] of cs) { const dy = e - yy, d = Math.hypot(a - x, dy * 1.1, c - z); m = Math.min(m, d); if (q.smoke && a === x && Math.abs(c - z) < 2 && yy > e && yy - e <= S.mod.smoke) smoke = Math.max(smoke, 1 - (yy - e - 1) * .3); } } if (q.loud) noise += (q.loud + (r.t === 'stage' ? S.mod.loud : 0)) / (1 + m * m * .45); if (q.damp && m < 1.6) damp = Math.max(damp, .4); if (m < 1.6 && !q.open && r.t !== t) near.add(r.t); if (r.t === t && m < 3.3) same += r.n; if (r.t === 'stage' && m < 2.3 && r.y === y) near.stage = 1; }
  noise = cl(noise * S.mod.quiet, 0, 1.2); const add = (n, v) => { if (Math.abs(v - 1) > .03) L.push([n, v]); };
  if (t === 'tea') { add('风景', .6 + view * .75); add('噪音', 1 - .5 * Math.min(1, noise)); if (near.stage) add('邻近戏台', 1.7); }
  if (t === 'food') { add('风景', .85 + view * .2); add('热闹', 1 + Math.min(1, noise) * .3); add('相邻店铺', 1 + near.size * (.1 + S.mod.adj)); if (near.stage) add('邻近戏台', 1.35); }
  if (t === 'shop') { add('相邻店铺', .8 + near.size * (.2 + S.mod.adj)); add('热闹', 1 + Math.min(1, noise) * .2); }
  if (t === 'inn') { add('窗外景色', .45 + view * .85); add('噪音', 1 - .7 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .5); if (damp > .1) add('潮气', 1 - damp * .35); }
  if (t === 'bath') { add('水汽', S.mod.spring ? 1.9 : .75 + damp * 1.15); add('风景', .65 + view * .6); if (smoke) add('油烟', 1 - smoke * .3); }
  if (t === 'stage') { add('相邻茶楼面馆', .8 + [...near].filter(k => k === 'tea' || k === 'food').length * .35); let dk = 0; for (const r of S.rooms) if (r.t === 'deck' && r.y === y && r.cells.some(k => { const [a, , c] = un(k); return cs.some(p => Math.abs(p[0] - a) + Math.abs(p[2] - c) <= 1); })) dk += r.n; add('台前木台', 1 + Math.min(4, dk) * .1); }
  if (t === 'shrine') { add('所在高度', .55 + y * (.15 + S.mod.shrine)); add('噪音', 1 - .6 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .4); }
  if (y && t !== 'shrine') add('楼层高度', 1 + y * .06); if (same) add('附近同类店铺', Math.max(.45, 1 - same * .07));
  let q = S.mul[t]; if (S.mul[t] !== 1) L.push(['图纸', S.mul[t]]); for (const l of L) if (l[0] !== '图纸') q *= l[1]; return { q: cl(q, .2, 9), list: L, view, noise, smoke, damp };
}
export function rfx(S, r) { const e = E.get(S); let v = e.fx.get(r.id); if (!v) { v = fx(S, r.t, r.cells.map(un), r); e.fx.set(r.id, v); } return v; }
export const price = (S, r) => Math.max(1, Math.round(B[r.t].p * rfx(S, r).q * (wx(S).m[r.t] || 1)));
/* ---------- 走路 ---------- */
export function nbr(S, x, y, z) { const o = []; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walk(S, x + a, y, z + c)) o.push([x + a, y, z + c, 1]); const h = at(S, x, y, z); if (h && h.t === 'stair' && walk(S, x, y + 1, z)) o.push([x, y + 1, z, 7]); const l = at(S, x, y - 1, z); if (l && l.t === 'stair') o.push([x, y - 1, z, 3]); return o; }
export function flood(S, from) { const d = new Map([[key(...from), 0]]), p = new Map(), Q = [[0, from]]; while (Q.length) { let i = 0; for (let j = 1; j < Q.length; j++) if (Q[j][0] < Q[i][0]) i = j; const [c, n] = Q.splice(i, 1)[0], k = key(...n); if (c > d.get(k)) continue; for (const [a, b, e, w] of nbr(S, ...n)) { const q = key(a, b, e), nc = c + (w === 7 ? 7 * S.mod.climb : w); if (!(d.get(q) <= nc)) { d.set(q, nc); p.set(q, k); Q.push([nc, [a, b, e]]); } } } return { d, p }; }
export function reach(S) { const e = E.get(S); return e.dist || (e.dist = flood(S, GATE)); }
export const linked = (S, r) => { const m = reach(S).d; return r.cells.some(k => m.has(k)); };
const route = (f, k) => { const o = [k]; let c = k, n = 0; while (f.p.has(c) && n++ < 400) { c = f.p.get(c); o.push(c); } return o.reverse(); };
/* ---------- 客人 ---------- */
export const inside = (S, r) => S.guests.reduce((a, g) => a + (g.in === r.id || g.go === r.id ? 1 : 0), 0);
function newGuest(S) { let t = 0; const w = FOLK.map(f => f.w * ((wx(S).g || {})[f.k] || 1) * (f.k === 'merchant' ? .4 + S.rep / 50 : f.k === 'pilgrim' ? (S.rooms.some(r => r.t === 'shrine') ? 1.6 : .7) : 1)); let s = rnd(S) * w.reduce((a, b) => a + b); while (t < w.length - 1 && (s -= w[t]) > 0) t++; const f = FOLK[t], need = {}; for (const k in f.need) if (rnd(S) < Math.min(1, f.need[k] + .1)) need[k] = .6 + rnd(S) * .6; const g = { id: S.gid++, f: t, at: key(...GATE), need, purse: Math.round(f.purse * (.75 + rnd(S) * .6)), st: f.st, joy: 0, spent: 0, top: 0, in: 0, go: 0, path: null, i: 0, u: 0, wait: 0, seed: rnd(S), out: 0, n: 0 }; S.guests.push(g); S.today.guests++; S.cnt.all++; return g; }
function decide(S, g) {
  const f = flood(S, un(g.at)); let b = null, night = S.min > 18 * 60; const F = FOLK[g.f];
  if (g.st > 6) for (const r of S.rooms) { const q = B[r.t]; if (q.open || !g.need[q.need] || (q.need === 'sleep' && !night)) continue; const p = price(S, r); if (p > g.purse || inside(S, r) >= q.cap * r.n) continue; for (const k of r.cells) { const d = f.d.get(k); if (d == null || d > g.st * 1.05) continue; const v = g.need[q.need] * (1.1 + Math.log2(1 + rfx(S, r).q)) + rfx(S, r).view * F.view * .15 - d * .028 + rnd(S) * .25; if (!b || v > b.v) b = { v, r, k, d }; } }
  if (!b && g.st > 40 && g.n < 2 && !night) { // 没什么想要的，就找个高处看看云
    let bk = null, bv = 0; for (const r of S.rooms) if (r.t === 'deck') for (const k of r.cells) { const d = f.d.get(k); if (d == null || d > g.st * .8) continue; const [x, y, z] = un(k), v = openness(S, x, y, z) * (1 + y * .2) * F.view - d * .02 + rnd(S) * .4; if (y > g.top && v > bv) { bv = v; bk = k; } } if (bk) { g.n++; g.go = -1; g.path = route(f, bk); g.i = 0; g.u = 0; return; } }
  if (!b && g.need.sleep && !night && S.min > 13 * 60 && S.rooms.some(r => r.t === 'inn')) { g.wait = 25; g.st = Math.min(F.st, g.st + 4); return; }
  if (b) { g.go = b.r.id; g.path = route(f, b.k); } else { g.out = 1; g.go = 0; g.path = f.d.has(key(...GATE)) ? route(f, key(...GATE)) : [g.at]; } g.i = 0; g.u = 0;
}
function leave(S, g) { const j = g.joy - (g.spent ? 0 : .8) - Object.keys(g.need).length * .22; const sc = cl(12 + g.joy * 21 + g.top * 3.2 - (g.spent ? 0 : 20) - Object.keys(g.need).length * 6, 0, 100); S.rep += (sc - S.rep) * .011; S.today.up += j > 0 ? 1 : 0; g.dead = 1; }
function finish(S, g, ev) { const r = S.rooms.find(q => q.id === g.in); g.in = 0; if (!r) return; const q = B[r.t], e = rfx(S, r); g.st = Math.min(FOLK[g.f].st, g.st + q.rest); delete g.need[q.need]; g.joy += .35 + Math.log2(1 + e.q) * .4; if (r.t === 'inn') { S.cnt.sleep++; g.need.hunger = 1; } if (ev) ev.push({ k: 'done', g, r }); }
/* 往前走 dt 分钟 */
export function tick(S, dt, ev) {
  const p0 = S.min; S.min += dt; const open = S.min > 7 * 60 && S.min < 21 * 60;
  if (open) { const hr = S.min / 60, peak = .55 + Math.exp(-((hr - 11) ** 2) / 6) + .7 * Math.exp(-((hr - 18) ** 2) / 4); S.spawn += dt * (.026 + S.rep * .0015) * S.mod.flow * wx(S).f * peak; while (S.spawn >= 1) { S.spawn--; if (S.guests.length < 220) newGuest(S); } }
  for (const g of S.guests) {
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) { if (g.in > 0) finish(S, g, ev); g.go = 0; g.path = null; } continue; }
    if (!g.path) { decide(S, g); if (!g.path) continue; }
    if (g.i >= g.path.length - 1) { g.path = null; if (g.out) { leave(S, g); continue; }
      if (g.go > 0) { const r = S.rooms.find(q => q.id === g.go); g.go = 0; if (!r) continue; const p = price(S, r); if (p > g.purse) { delete g.need[B[r.t].need]; continue; } g.purse -= p; g.spent += p; S.money += p; S.today.inc += p; r.inc += p; r.use++; r.last = (r.last || 0) + p; g.in = r.id; g.wait = r.t === 'inn' ? Math.max(120, 31 * 60 - S.min) : B[r.t].stay * (.8 + g.seed * .4); if (ev) ev.push({ k: 'pay', g, r, p }); } else if (g.go === -1) { g.go = 0; g.wait = 18; const [x, y, z] = un(g.at); g.joy += .12 + openness(S, x, y, z) * y * .07 * FOLK[g.f].view; } continue; }
    const a = g.path[g.i], b = g.path[g.i + 1], A = un(a), Bb = un(b), up = Bb[1] - A[1]; if (!walk(S, ...Bb)) { g.path = null; g.go = 0; if (!walk(S, ...un(g.at))) { g.dead = 1; } continue; }
    g.u += dt * (up ? .11 : .2) * (g.st < 15 ? .7 : 1); if (g.u >= 1) { g.u = 0; g.i++; g.at = b; g.st -= up > 0 ? 7 * S.mod.climb : up < 0 ? 2 : 1; if (Bb[1] > g.top) { g.top = Bb[1]; if (g.top > S.cnt.top) S.cnt.top = g.top; } }
  }
  if (S.guests.some(g => g.dead)) S.guests = S.guests.filter(g => !g.dead);
  const G = GOALS[S.goal]; if (G && !S.free && G.t(S)) { S.money += G.m; S.goal++; if (ev) ev.push({ k: 'goal', G }); }
  if (S.min >= 24 * 60) { const wage = S.free ? 0 : Math.round(S.rooms.reduce((a, r) => a + (B[r.t].open ? 1 : B[r.t].c * .045 * (1 + r.y * .04)) * r.n, 0)); S.money = Math.max(0, S.money - wage); S.hist.push({ d: S.day, inc: S.today.inc, g: S.today.guests, w: wage }); if (S.hist.length > 30) S.hist.shift(); const t = S.today; S.day++; S.min = 6 * 60; S.wx = S.nx || 'sun'; S.nx = rollWx(S, S.day + 1); for (const g of S.guests) if (g.in > 0) { const r = S.rooms.find(q => q.id === g.in); if (r && r.t === 'inn') g.wait = Math.max(20, g.wait - 360) > 300 ? 90 : Math.min(150, g.wait); } S.today = { inc: 0, guests: 0, up: 0 }; for (const r of S.rooms) { r.yes = r.last || 0; r.last = 0; } if (S.day % 3 === 1 && !S.free) { const o = PK.filter(k => !S.plans.includes(k)); S.offer = []; while (S.offer.length < 3 && o.length) S.offer.push(o.splice(Math.floor(rnd(S) * o.length), 1)[0]); if (!S.offer.length) S.offer = null; } if (ev) ev.push({ k: 'day', inc: t.inc, g: t.guests, w: wage }); }
}
export function pick(S, k) { if (!S.offer || !S.offer.includes(k)) return; S.offer = null; S.plans.push(k); PLAN[k].on(S); dirty(S); }
