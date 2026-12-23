/* 《崖上人家》规则核心：不碰画面，node 里也能跑 */
import T from './terrain.json';
import { LV, DEBT, SITES, RC, VIP, EV, FURN, CURIO } from './story.js';
export * from './story.js';
export const { W, H, D, NX, NY, NZ } = T;
export const key = (x, y, z) => x + ',' + y + ',' + z, un = k => k.split(',').map(Number);
export const rock = (x, y, z) => x < 0 || x >= NX ? z < 1 : y < 0 ? z < T.rock[0][x] : y >= NY ? z < 1 : z < T.rock[y + 1][x];
export const GATE = [0, 0, 4], FALL = NX - .2; // 山门；瀑布在最右边
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
/* 能盖的东西。need：满足客人的哪种念头；cap：每格坐几位；stay：待多久（分钟） */
export const B = {
  deck: { n: '木台', c: 80, open: 1, d: '露天平台，用来连接道路和观景，不会遮挡后方房间的视野。' },
  stair: { n: '楼梯', c: 160, open: 1, d: '通往上一层，顶端自带一块木台。请让木台与楼上的房间左右或前后相邻。' },
  home: { n: '宅院', c: 210, own: 1, cap: 0, loud: 0, d: '你的家，也是伙计的住处，每间可住两位伙计。景色越好、环境越安静，伙计的手艺长进越快。' },
  tea: { n: '茶楼', c: 240, lv: 1, need: 'thirst', p: 17, cap: 3, stay: 50, loud: .12, rest: 38, d: '供客人休息饮茶。视野越开阔、环境越安静，茶价越高。' },
  food: { n: '面馆', c: 270, need: 'hunger', p: 16, cap: 4, stay: 40, loud: .35, smoke: 1, rest: 16, d: '周围越热闹，生意越好。油烟会影响正上方的三层楼。' },
  shop: { n: '杂货铺', c: 300, lv: 2, need: 'fun', p: 20, cap: 3, stay: 20, loud: .2, rest: 0, d: '出售灯笼和土产。相邻的店铺种类越多，收入越高。' },
  inn: { n: '客房', c: 320, lv: 2, need: 'sleep', p: 98, cap: 1, stay: 540, loud: 0, rest: 100, d: '供客人过夜。看重窗外的景色，会受噪音、油烟和潮气影响。' },
  bath: { n: '汤池', c: 560, lv: 3, need: 'bath', p: 44, cap: 3, stay: 70, loud: .1, damp: .25, rest: 55, d: '离瀑布越近，价格越高。会使相邻的房间受潮。' },
  stage: { n: '戏台', c: 700, lv: 4, need: 'opera', p: 19, cap: 7, stay: 90, loud: 1, rest: 10, d: '噪音很大，但能带动相邻的茶楼和面馆，台前的木台可供观众站立。' },
  shrine: { n: '山神庙', c: 620, lv: 5, need: 'pray', p: 26, cap: 4, stay: 30, loud: .05, rest: 5, d: '位置越高，香火越旺，需要安静的环境。' }
};
export const KEYS = Object.keys(B), ROOMS = KEYS.filter(k => !B[k].open && !B[k].own);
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
export const rnd = S => { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function fresh(seed = 1, free = false) {
  const S = { v: 2, lv: free ? 5 : 1, staff: [], pool: [], sid: 1, stock: { tea: 40, rice: 40, ware: 0, wood: 0 }, auto: { tea: 60, rice: 60, ware: 40, wood: 40 }, mk: { tea: 1, rice: 1, ware: 1, wood: 1 }, sites: [], out: null, rcs: ['t0', 'f0', 's0', 'b0'], pages: 0, vdone: [], vip: null, vday: 0, evs: [], ask: null, evday: 3, owe: 0, slow: 0, paid: 0, due: 0, grace: 1, deco: {}, fp: {}, own: [], curio: [], miss: {}, missY: {}, led: null, rs: seed | 0, free, wx: 'sun', nx: 'sun', day: 1, min: 8 * 60, money: free ? 999999 : 1400, rep: 10, rooms: [], nid: 1, guests: [], gid: 1, spawn: 0, mul: Object.fromEntries(ROOMS.map(k => [k, 1])), mod: { loud: 0, spring: 0, smoke: 3, quiet: 1, adj: 0, climb: 1, reach: 0, cost: 1, flow: 1, view: 1, shrine: 0 }, plans: [], offer: null, cnt: { top: 0, sleep: 0, all: 0, maxg: 0, maxi: 0 }, today: { inc: 0, guests: 0, up: 0 }, hist: [] };
  S.led = led0(); relink(S); return S;
}
export function relink(S) { Object.defineProperty(S, 'grid', { value: new Map(), enumerable: false, writable: true, configurable: true }); for (const r of S.rooms) for (const k of r.cells) S.grid.set(k, r); Object.defineProperty(S, 'homes', { get: () => S.rooms.reduce((a, r) => a + (r.t === 'home' ? r.n : 0), 0), enumerable: false, configurable: true }); dirty(S); }
const at = (S, x, y, z) => S.grid.get(key(x, y, z));
export const walk = (S, x, y, z) => x >= 0 && x < NX && z >= 0 && z < NZ && y >= 0 && y < NY && !rock(x, y, z) && !(x === 3 && y === 0 && z === 4 && !S.free) && (!!at(S, x, y, z) || rock(x, y - 1, z));
/* 支撑：0 落在石头或柱子上，1 以上是悬挑出去几格 */
export function stilt(S, x, y, z) { for (let i = 1; i <= 4; i++) { if (rock(x, y - i, z)) return i - 1; if (at(S, x, y - i, z) || y - i < -1) return -1; } return -1; }
function support(S, x, y, z, extra) { const g = (a, b, c) => at(S, a, b, c) || (extra && extra.has(key(a, b, c))); if (rock(x, y - 1, z)) return 0; const b = at(S, x, y - 1, z); if (b) return b.sup || 0; if (stilt(S, x, y, z) >= 0) return 0; let m = 99; if (z > 0 && rock(x, y, z - 1)) return 1; for (const [a, c] of [[x, z - 1], [x - 1, z], [x + 1, z]]) { const q = at(S, a, y, c); if (q && a >= 0) m = Math.min(m, (q.sup || 0) + 1); } return m; }
export const has = (S, k) => S.own.includes(k);
const GIFT = { food: 'bowl', tea: 'qin', inn: 'recipe', bath: 'recipe', shrine: 'bell' };
const size = (S, t) => S.rooms.reduce((a, r) => a + (B[r.t].open === B[t].open ? r.n : 0), 0);
export const cost = (S, t, n, y) => S.free ? 0 : Math.round(B[t].c * n * (1 + y * .07) * (1 + size(S, t) * (B[t].open ? .006 : .03)) * S.mod.cost * (has(S, 'desk') ? .95 : 1) / 5) * 5;
/* 从 a 拖到 b，只沿横向铺开，一间最多五格 */
export function span(a, b, t) { const [x, y, z] = a; if (t === 'stair') return [a]; const s = Math.sign(b[0] - x), n = Math.min(4, Math.abs(b[0] - x)), o = []; for (let i = 0; i <= n; i++) o.push([x + s * i, y, z]); return o.sort((p, q) => p[0] - q[0]); }
export const unlocked = (S, t) => S.free || !B[t].lv || S.lv >= B[t].lv;
export function check(S, t, cs) {
  const y = cs[0][1]; let sup = 0, any = 99; if (!unlocked(S, t)) return { ok: 0, m: `宅院升为「${LV[B[t].lv].n}」后开放` }; if (y >= LV[S.lv].h || (t === 'stair' && y + 1 >= LV[S.lv].h)) return { ok: 0, m: `目前最高可建${LV[S.lv].h}层，升级宅院后可以更高` };
  for (const [x, yy, z] of cs) { if (x < 0 || x >= NX || yy < 0 || yy >= NY || z < 0 || z >= NZ) return { ok: 0, m: '超出可建造范围' }; if (rock(x, yy, z)) return { ok: 0, m: '此处是山体' }; if (at(S, x, yy, z)) return { ok: 0, m: '此处已有建筑' }; if (x === GATE[0] && yy === 0 && z === GATE[2]) return { ok: 0, m: '山门前需要保留通道' }; if (!S.free && yy === 0 && z === GATE[2] && x < 4) return { ok: 0, m: '这里是货场和迎客的空地' }; const b = at(S, x, yy - 1, z); if (t === 'stair' && (yy + 1 >= NY || rock(x, yy + 1, z))) return { ok: 0, m: '上方没有空间，无法修建楼梯' }; if (b && b.t === 'shrine') return { ok: 0, m: '山神庙上方不能再建造' }; }
  if (t === 'home' && !S.free && S.homes + cs.length > LV[S.lv].hm) return { ok: 0, m: `「${LV[S.lv].n}」最多修建${LV[S.lv].hm}间宅院` };
  const ss = cs.map(c => support(S, ...c)); any = Math.min(...ss); sup = Math.max(...ss.map((s, i) => Math.min(s, any + Math.min(...ss.map((q, j) => q === any ? Math.abs(i - j) : 99))))); const lim = 2 + S.mod.reach;
  if (sup > lim) return { ok: 0, m: any > 90 ? '下方缺少支撑' : '悬空伸出过远，无法支撑' };
  let h = 0; for (const [x, , z] of cs) { let k = 0; while (at(S, x, y - 1 - k, z)) k++; h = Math.max(h, k); } if (sup > 0 && h >= 5 - Math.min(2, sup)) return { ok: 0, m: '悬空的底层无法承受更多楼层' };
  const c = cost(S, t, cs.length, y); if (S.money < c) return { ok: 0, c, sup, m: '金钱不足' }; return { ok: 1, c, sup };
}
function put(S, t, cs, sup, paid) { const o = { id: S.nid++, t, x: cs[0][0], y: cs[0][1], z: cs[0][2], n: cs.length, cells: cs.map(c => key(...c)), sup, paid, inc: 0, use: 0, last: 0 }; S.rooms.push(o); for (const k of o.cells) S.grid.set(k, o); return o; }
/* 楼梯顶端自带一块木台 */
export function landing(S) { let n = 0; for (const r of S.rooms.slice()) if (r.t === 'stair' && r.y + 1 < NY && !rock(r.x, r.y + 1, r.z) && !at(S, r.x, r.y + 1, r.z)) { put(S, 'deck', [[r.x, r.y + 1, r.z]], r.sup, 0).auto = 1; n++; } if (n) dirty(S); return n; }
export function build(S, t, cs) { const r = check(S, t, cs); if (!r.ok) return r; S.money -= r.c; S.led.build += r.c; const o = put(S, t, cs, r.sup, r.c); if (t === 'stair') landing(S); if (!S.free && !B[t].open) o.wip = 60 + 40 * o.n; dirty(S); man(S); return { ok: 1, room: o, c: r.c }; }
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
export function remove(S, r) { if (r.t === 'home' && !S.free && beds(S) - r.n * 2 < S.staff.length) return '伙计还住在这里，床位不足时无法拆除'; if (r.t === 'stair') { const u = at(S, r.x, r.y + 1, r.z); if (u && u.auto && !canRemove(S, u)) { S.rooms.splice(S.rooms.indexOf(u), 1); u.cells.forEach(k => S.grid.delete(k)); dirty(S); } } const m = canRemove(S, r); if (m) return m; S.rooms.splice(S.rooms.indexOf(r), 1); r.cells.forEach(k => S.grid.delete(k)); for (const w of S.staff) if (w.r === r.id) w.r = 0; for (const k of r.cells) delete S.deco[k]; const back = Math.round(r.paid * .6); S.money += S.free ? 0 : back; for (const g of S.guests) if (g.in === r.id || g.go === r.id) { g.in = 0; g.go = 0; g.path = null; g.wait = 0; } dirty(S); man(S); return ''; }
/* ---------- 位置带来的好坏，全部是乘法 ---------- */
const E = new WeakMap(); function dirty(S) { E.set(S, { fx: new Map(), dist: null }); }
export function openness(S, x, y, z) { let v = 1; for (let k = z + 1; k < NZ + 1; k++) { if (rock(x, y, k)) return .05; const q = at(S, x, y, k); if (q) v *= B[q.t].open ? .8 : .28; } return v; }
export function fx(S, t, cs, self) { // 返回 {q:总倍数, list:[[名称,倍数]]}
  const y = cs[0][1], b = B[t], L = []; if (b.open) return { q: 1, list: L, view: Math.max(...cs.map(c => openness(S, ...c))) * (1 + y * .09) };
  let view = 0; for (const c of cs) view = Math.max(view, openness(S, ...c)); view *= (.55 + y * .13) * S.mod.view;
  let noise = 0, smoke = 0, damp = cl(1 - (FALL - cs[cs.length - 1][0]) / 5, 0, 1); const near = new Set(); let same = 0;
  for (const r of S.rooms) { if (r === self) continue; const q = B[r.t]; let m = 99; for (const k of r.cells) { const [a, e, c] = un(k); for (const [x, yy, z] of cs) { const dy = e - yy, d = Math.hypot(a - x, dy * 1.1, c - z); m = Math.min(m, d); if (q.smoke && a === x && Math.abs(c - z) < 2 && yy > e && yy - e <= S.mod.smoke) smoke = Math.max(smoke, 1 - (yy - e - 1) * .3); } } if (q.loud) noise += (q.loud + (r.t === 'stage' ? S.mod.loud : 0)) / (1 + m * m * .45); if (q.damp && m < 1.6) damp = Math.max(damp, .4); if (m < 1.6 && !q.open && !q.own && r.t !== t) near.add(r.t); if (r.t === t && m < 3.3) same += r.n; if (r.t === 'stage' && m < 2.3 && r.y === y) near.stage = 1; }
  noise = cl(noise * S.mod.quiet, 0, 1.2); const add = (n, v) => { if (Math.abs(v - 1) > .03) L.push([n, v]); };
  if (t === 'home') { add('风景', .7 + view * .5); add('噪音', 1 - .5 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .4); }
  if (t === 'tea') { add('风景', .6 + view * .75); add('噪音', 1 - .5 * Math.min(1, noise)); if (near.stage) add('邻近戏台', 1.7); }
  if (t === 'food') { add('风景', .85 + view * .2); add('热闹', 1 + Math.min(1, noise) * .3); add('相邻店铺', 1 + near.size * (.1 + S.mod.adj)); if (near.stage) add('邻近戏台', 1.35); }
  if (t === 'shop') { add('相邻店铺', .8 + near.size * (.2 + S.mod.adj)); add('热闹', 1 + Math.min(1, noise) * .2); }
  if (t === 'inn') { add('窗外景色', .45 + view * .85); add('噪音', 1 - .7 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .5); if (damp > .1) add('潮气', 1 - damp * .35); }
  if (t === 'bath') { add('水汽', S.mod.spring ? 1.9 : .75 + damp * 1.15); add('风景', .65 + view * .6); if (smoke) add('油烟', 1 - smoke * .3); }
  if (t === 'stage') { add('相邻茶楼面馆', .8 + [...near].filter(k => k === 'tea' || k === 'food').length * .35); let dk = 0; for (const r of S.rooms) if (r.t === 'deck' && r.y === y && r.cells.some(k => { const [a, , c] = un(k); return cs.some(p => Math.abs(p[0] - a) + Math.abs(p[2] - c) <= 1); })) dk += r.n; add('台前木台', 1 + Math.min(4, dk) * .1); }
  if (t === 'shrine') { add('所在高度', .55 + y * (.15 + S.mod.shrine)); add('噪音', 1 - .6 * Math.min(1, noise)); if (smoke) add('油烟', 1 - smoke * .4); }
  for (const k in DECO) if (DECO[k].f[t] && Object.keys(S.deco).some(c => { if (S.deco[c] !== k) return false; const [a, e, b2] = un(c); return cs.some(([x, yy, z]) => e === yy && Math.hypot(a - x, b2 - z) < 1.6); })) add(DECO[k].n, DECO[k].f[t]);
  if (y && t !== 'shrine' && t !== 'home') add('楼层高度', 1 + y * .06); if (same && t !== 'home') add('附近同类店铺', Math.max(.45, 1 - same * .07));
  let q = S.mul[t] || 1; if (q !== 1) L.push(['图纸', S.mul[t]]); for (const l of L) if (l[0] !== '图纸') q *= l[1]; return { q: cl(q, .2, 9), list: L, view, noise, smoke, damp, near: [...near].length };
}
export function rfx(S, r) { const e = E.get(S); let v = e.fx.get(r.id); if (!v) { v = fx(S, r.t, r.cells.map(un), r); e.fx.set(r.id, v); } return v; }
/* 装饰：放在木台上，影响同层相邻的房间 */
export const DECO = {
  bonsai: { n: '松树盆景', c: 180, f: { tea: 1.15, inn: 1.12, home: 1.1 }, d: '相邻的茶楼、客房和宅院更受欢迎。' }, lantern: { n: '石灯', c: 160, f: { food: 1.12, shop: 1.12, stage: 1.1 }, d: '相邻的面馆、杂货铺和戏台更受欢迎。' },
  cat: { n: '花猫', c: 260, f: { tea: 1.1, inn: 1.1, home: 1.25 }, d: '相邻的茶楼和客房更受欢迎，伙计的手艺也长进更快。' }, crane: { n: '白鹤', c: 900, site: 'crane', f: { bath: 1.2, shrine: 1.2, inn: 1.15 }, d: '相邻的汤池、山神庙和客房更受欢迎。' }
};
export const decoOk = (S, k) => S.free || (S.lv >= 3 && (!DECO[k].site || S.sites.includes(DECO[k].site)));
export function decorate(S, k, c) { const h = S.grid.get(c); if (!h || h.t !== 'deck') return { m: '装饰只能放在木台上' }; const [x, y, z] = un(c), u = S.grid.get(key(x, y - 1, z)); if (u && u.t === 'stair') return { m: '楼梯口需要保留通道' }; if (S.deco[c]) return { m: '这里已有装饰' }; const p = S.free ? 0 : DECO[k].c; if (S.money < p) return { m: '金钱不足' }; S.money -= p; S.led.build += p; S.deco[c] = k; dirty(S); return { ok: 1, c: p, y }; }
export function undeco(S, c) { if (!S.deco[c]) return; S.money += S.free ? 0 : Math.round(DECO[S.deco[c]].c * .6); delete S.deco[c]; dirty(S); }
/* ---------- 人手、用料、定价 ---------- */
const SN = '陈林周吴郑王冯杨许何吕施张孔曹严金魏陶姜谢邹苏潘葛范彭鲁韦马方俞任袁柳', GN = ['阿福', '青山', '春生', '长顺', '石头', '大有', '清泉', '阿贵', '守田', '来喜', '小川', '水生', '小满', '秋月', '巧云', '冬梅', '小桃', '月娥', '采莲', '玉竹'];
export const TRAIT = { quick: ['勤快', '可多照看一间房'], sweet: ['嘴甜', '客人更满意'], thrifty: ['节俭', '用料减少四分之一'], keen: ['好学', '手艺长进更快'], legs: ['脚力好', '探山少走一天'], plain: ['踏实', '工钱较低'] };
export const wage = w => Math.round((w.tr === 'plain' ? .75 : 1) * [30, 50, 78, 115, 165, 230][w.lv]) + (w.w || 0);
function mkStaff(S, lo, hi) { const gi = Math.floor(rnd(S) * GN.length), a = SN[Math.floor(rnd(S) * SN.length)] + GN[gi], tk = Object.keys(TRAIT), av = ROOMS.filter(t => unlocked(S, t)); return { id: S.sid++, n: a, k: av[Math.floor(rnd(S) * av.length)], lv: lo + Math.floor(rnd(S) * (hi - lo + 1)), xp: 0, tr: tk[Math.floor(rnd(S) * tk.length)], r: 0, w: 0, m: gi > 11 ? 1 : [0, 2, 3][Math.floor(rnd(S) * 3)] }; }
export const beds = S => S.homes * 2 + (S.bed0 || 0) + (has(S, 'cot') ? 1 : 0) + (has(S, 'bunk') ? 2 : 0);
export function furnish(S, k) { const q = FURN[k]; if (!q || q.gift || has(S, k)) return '已经有了'; if (S.lv < q.lv) return '宅院等级不足'; if (S.money < q.c) return '金钱不足'; S.money -= q.c; S.led.build += q.c; S.own.push(k); dirty(S); return ''; }
export function roll(S) { S.pool = []; for (let i = 0; i < 3; i++) { const w = mkStaff(S, 1, S.lv >= 4 ? 3 : S.lv >= 2 ? 2 : 1); if (w.m !== 1) w.m = [0, 2, 3][(i + S.day) % 3]; S.pool.push(w); } }
export const hireFee = w => wage(w) * 2;
export function hire(S, id) { const w = S.pool.find(q => q.id === id); if (!w) return ''; if (S.staff.length >= beds(S)) return '床位不足，请扩建宅院'; const c = hireFee(w); if (S.money < c) return '金钱不足'; S.money -= c; S.led.wage += c; S.pool.splice(S.pool.indexOf(w), 1); S.staff.push(w); man(S); return ''; }
export function quit(S, w) { S.staff.splice(S.staff.indexOf(w), 1); if (S.out && S.out.w === w.id) S.out = null; man(S); }
export const crew = (S, r) => S.staff.filter(w => w.r === r.id);
export const crewNeed = r => Math.ceil(r.n / 3);
const away = (S, w) => S.out && S.out.w === w.id;
const skill = (w, t) => w.k === t ? w.lv : Math.max(0, w.lv - 2);
/* 缺人的房间自动补上闲着的伙计，擅长的优先 */
export function man(S) { if (S.free) return; for (const w of S.staff) { const r = w.r && S.rooms.find(q => q.id === w.r); if (!r || away(S, w)) w.r = 0; } for (const r of S.rooms) { if (B[r.t].open || B[r.t].own) continue; let n = crewNeed(r) - crew(S, r).length; while (n-- > 0) { const L = S.staff.filter(w => !w.r && !away(S, w) && !w.hold).sort((a, b) => skill(b, r.t) - skill(a, r.t)); if (!L.length) return; L[0].r = r.id; } } }
export function assign(S, w, r) { w.hold = !r; w.r = 0; if (r) { const L = crew(S, r); if (L.length >= crewNeed(r)) { L.sort((a, b) => skill(a, r.t) - skill(b, r.t))[0].r = 0; } w.r = r.id; } man(S); }
export const served = (S, r) => S.free ? r.n : Math.min(r.n, crew(S, r).reduce((a, w) => a + (w.tr === 'quick' ? 4 : 3), 0));
export const hand = (S, r) => { const L = crew(S, r); return L.length ? L.reduce((a, w) => a + skill(w, r.t), 0) / L.length : 0; };
export const SUP = { tea: 'tea', food: 'rice', shop: 'ware', bath: 'wood' }, SN2 = { tea: '茶叶', rice: '米面', ware: '土产', wood: '柴炭' }, SC = { tea: 5, rice: 5, ware: 8, wood: 12 };
export const room0 = r => r.rc || { tea: 't0', food: 'f0', shop: 's0', bath: 'b0' }[r.t];
export const capS = S => 60 + S.lv * 60 + (has(S, 'rack') ? 60 : 0);
export const buyP = (S, k) => Math.max(1, Math.round(SC[k] * S.mk[k]));
export function buy(S, k, n) { n = Math.min(Math.round(n), Math.floor(capS(S) - S.stock[k]), Math.floor(S.money / buyP(S, k))); if (n <= 0) return 0; const c = n * buyP(S, k); S.money -= c; S.led.buy += c; S.stock[k] += n; S.mk[k] = Math.min(2, S.mk[k] + n / 700); return n; }
/* 能不能开门：'' 可以，staff 没有伙计，stock 没有货，shut 停业 */
export function state(S, r) { if (S.free || B[r.t].open) return ''; if (B[r.t].own) return r.wip > 0 ? 'wip' : ''; if (r.wip > 0) return 'wip'; if (r.shut > S.day) return 'shut'; if (!served(S, r)) return 'staff'; const k = SUP[r.t]; if (k && S.stock[k] < 1) return 'stock'; return ''; }
export const TR = [['平价', .78], ['寻常价', 1], ['上等价', 1.35]], LVM = [1, 1, 1.22, 1.5];
export const mods = (S, r) => { const L = [], h = hand(S, r); if (!S.free) L.push(['伙计手艺', .82 + .09 * h]); if (GIFT[r.t] && has(S, GIFT[r.t])) L.push([FURN[GIFT[r.t]].n, 1.15]); if ((r.lv || 1) > 1) L.push(['房间等级', LVM[r.lv]]); const c = RC[r.rc]; if (c && c.p !== 1) L.push([c.n, c.p]); if (r.pr != null && r.pr !== 1) L.push([TR[r.pr][0], TR[r.pr][1]]); if (wx(S).m[r.t]) L.push(['今日有' + wx(S).n, wx(S).m[r.t]]); return L; };
export const price = (S, r) => Math.max(1, Math.round(B[r.t].p * mods(S, r).reduce((a, m) => a * m[1], rfx(S, r).q)));
export const upCost = r => Math.round(B[r.t].c * r.n * [0, 1.3, 2.8][r.lv || 1] / 5) * 5;
export function upCheck(S, r) { const l = r.lv || 1; if (l >= 3) return '已是最高等级'; if (!S.free && S.lv < (l === 1 ? 2 : 4)) return `宅院升为「${LV[l === 1 ? 2 : 4].n}」后开放`; if (!S.free && hand(S, r) < l + 1) return `需要伙计手艺达到${l === 1 ? '二' : '三'}级`; if (!S.free && S.money < upCost(r)) return '金钱不足'; return ''; }
export function upRoom(S, r) { const m = upCheck(S, r); if (m) return m; if (!S.free) { S.money -= upCost(r); S.led.build += upCost(r); r.paid += upCost(r); } r.lv = (r.lv || 1) + 1; return ''; }
/* ---------- 宅院、债、探山、旧识 ---------- */
export const nextLv = S => S.lv < 5 ? LV[S.lv + 1] : null;
export const reqs = S => { const n = nextLv(S); return n ? n.need(S).map(([t, a, b]) => [t, Math.floor(a), b, a >= b]) : [['还清欠款', S.paid, 5, S.paid >= 5], ['招待旧识', S.vdone.length, 6, S.vdone.length >= 6], ['祖父的手札', S.pages, 5, S.pages >= 5]]; };
export function upHome(S) { const n = nextLv(S); if (!n || S.free) return '已是最高等级'; if (reqs(S).some(q => !q[3])) return '条件尚未满足'; if (S.money < n.c) return '金钱不足'; S.money -= n.c; S.led.build += n.c; S.lv++; S.owe++; roll(S); if (S.lv === 2) { S.stock.ware = 30; S.vday = S.day + 1; } if (S.lv === 3) S.stock.wood = 30; dirty(S); return ''; }
export const dueNow = S => S.paid < 5 ? DEBT[S.paid] + (S.due || 0) : 0, dueDay = S => (S.paid + 1) * 10 + (S.shift || 0);
export function payDebt(S) { const c = dueNow(S); if (!c || S.money < c) return 0; S.money -= c; S.led.debt += c; S.paid++; S.due = 0; S.grace = 1; return c; }
export const siteOpen = (S, k) => !S.sites.includes(k) && (!SITES[k].pre || SITES[k].pre.some(q => S.sites.includes(q)));
export const siteDays = (S, w, k) => Math.max(1, SITES[k].day - (w.tr === 'legs' ? 1 : 0) - (has(S, 'chart') ? 1 : 0));
export function explore(S, k, id) { const w = S.staff.find(q => q.id === id), q = SITES[k]; const again = S.sites.includes(k); if (!w || S.out || (!again && !siteOpen(S, k))) return '现在不能出发'; const fee = again ? 0 : q.c || 0; if (S.money < fee) return '金钱不足'; S.money -= fee; S.led.build += fee; w.r = 0; S.out = { k, w: id, left: siteDays(S, w, k), tot: siteDays(S, w, k) }; man(S); return ''; }
const FIND = { bamboo: S => { S.stock.wood = Math.min(capS(S), S.stock.wood + 30); S.rcs.push('bamboo'); }, pavilion: S => { S.pages++; S.mod.flow *= 1.08; }, tea: S => S.rcs.push('wild'), herb: S => S.rcs.push('herb'), bridge: S => { S.pages++; S.mod.flow *= 1.1; }, cave: S => { S.pages++; S.rcs.push('spring'); S.own.push('lamp'); S.mod.flow *= 1.05; }, pines: S => S.rcs.push('mush'), quarry: S => S.mod.cost *= .9, crane: S => S.mod.view *= 1.08, kiln: S => S.rcs.push('cela'), carving: S => { S.pages++; S.mod.shrine += .04; }, summit: S => S.pages++ };
export const vipRoom = (S, r) => { const v = S.vip && VIP[S.vip.k]; if (!v || r.t !== v.t) return []; return v.ok(r, rfx(S, r), hand(S, r)); };
const U = { beds, cap: capS, rnd, quit, best: S => S.staff.filter(w => w.lv >= 2 && !away(S, w)).sort((a, b) => b.lv - a.lv)[0], join: (S, l) => { S.staff.push(mkStaff(S, l, l)); man(S); }, shut: (S, n) => { const L = S.rooms.filter(r => !B[r.t].open && !B[r.t].own); if (L.length) L[Math.floor(rnd(S) * L.length)].shut = S.day + n; } };
export function answer(S, i) { const e = EV[S.ask]; if (!e) return ''; S.ask = null; e.o[i][1](S, U); dirty(S); man(S); return e.o[i][2]; }
function led0() { return { wage: 0, buy: 0, debt: 0, build: 0 }; }
export function giveOffer(S) { if (S.offer || S.owe < 1) return; const o = PK.filter(k => !S.plans.includes(k)); if (!o.length) { S.owe = 0; return; } S.owe--; S.offer = []; while (S.offer.length < 3 && o.length) S.offer.push(o.splice(Math.floor(rnd(S) * o.length), 1)[0]); }
/* 每天早上：结工钱、进货、行情、探山、旧识、债 */
function dawn(S, ev) {
  if (S.free) return; const say = (k, o) => ev && ev.push({ k, ...o });
  for (const w of S.staff) { const r = S.rooms.find(q => q.id === w.r), hq = S.rooms.filter(q => q.t === 'home'), q = hq.length ? hq.reduce((a, h) => a + rfx(S, h).q * h.n, 0) / S.homes : .8; if (r && w.lv < 5) { w.xp += cl(q, .5, 2) * (w.tr === 'keen' ? 1.6 : 1) * (has(S, 'stove') ? 1.2 : 1); if (r.t !== w.k && w.xp > 1) w.xp -= .4; if (w.xp >= 2 + w.lv * 2.2) { w.xp = 0; w.lv++; say('skill', { w }); } } }
  for (const k in S.mk) S.mk[k] = cl(S.mk[k] * (.8 + rnd(S) * .45) * .85 + .15 + (S.wx === 'rain' ? .08 : 0), .55, 1.8);
  if (S.money < 150) for (const k of ['tea', 'rice']) if (S.stock[k] < 25) { S.stock[k] = 25; say('gift', {}); }
  // 没有手动定过数目的货，按前一天的用量自动调整
  if (S.used) for (const k in S.auto) if (!(S.aset || {})[k]) S.auto[k] = Math.min(capS(S), Math.max(S.auto[k], Math.ceil((S.used[k] || 0) * 1.35 / 10) * 10)); S.used = {};
  for (const k in S.auto) if (ROOMS.some(t => SUP[t] === k && S.rooms.some(r => r.t === t))) buy(S, k, Math.min(S.auto[k], capS(S)) - S.stock[k]);
  if (S.out && (S.wx !== 'rain' || has(S, 'sword')) && --S.out.left <= 0) { const { k, w } = S.out; S.out = null; if (S.sites.includes(k)) { S.trips = (S.trips || 0) + 1; const L = Object.keys(CURIO).filter(q => !S.curio.includes(q)), o = { s: k, w, again: 1 }; if (L.length && rnd(S) < .3 + SITES[k].day * .1) { o.curio = L[Math.floor(rnd(S) * L.length)]; S.curio.push(o.curio); S.rep = Math.min(100, S.rep + 2); if (S.curio.length % 4 === 0) { S.owe++; o.plan = 1; } } else if (rnd(S) < .5) { o.gold = Math.round((60 + rnd(S) * 90) * SITES[k].day * S.lv / 10) * 10; S.money += o.gold; } else { const u = ['tea', 'rice', 'ware', 'wood'][Math.floor(rnd(S) * Math.min(4, S.lv + 1))]; o.sup = u; o.n = Math.round((12 + rnd(S) * 14) * SITES[k].day * (1 + S.lv * .3)); S.stock[u] = Math.min(capS(S), S.stock[u] + o.n); } man(S); say('trip', o); } else { S.sites.push(k); FIND[k](S); dirty(S); man(S); say('found', { s: k, w }); } }
  if (has(S, 'censer')) S.rep = Math.min(100, S.rep + .4);
  if (S.vip && S.day > S.vip.until && !S.guests.some(g => g.vip && g.go > 0 || g.vip && g.in > 0)) { S.guests = S.guests.filter(g => !g.vip); say('vipgo', { v: S.vip.k }); S.vlast = S.vip.k; S.vip = null; S.vday = S.day + 2; }
  if (!S.vip && S.lv >= 2 && S.day >= S.vday) { const L = Object.keys(VIP).filter(k => VIP[k].lv <= S.lv && !S.vdone.includes(k) && (k !== S.vlast || S.vdone.length === 5) && (k !== 'herbw' || S.rcs.includes('herb'))); if (L.length) { const k = L[Math.floor(rnd(S) * L.length)]; S.vip = { k, until: S.day + 8 }; S.guests.push({ id: S.gid++, f: 1, vip: k, at: key(1, 0, 4), need: {}, purse: 9999, st: 400, joy: 0, spent: 0, top: 0, in: 0, go: 0, path: null, i: 0, u: 0, wait: 0, seed: .5, out: 0, n: 0 }); say('vip', { v: k }); } }
  if (!S.ask && S.day >= S.evday && S.day % 10) { let L = Object.keys(EV).filter(k => !S.evs.includes(k) && (!EV[k].if || EV[k].if(S, U))); if (!L.length && S.evs.length > 5) { S.evs = S.evs.slice(-2); } if (L.length) { const k = L[Math.floor(rnd(S) * L.length)]; S.evs.push(k); S.ask = k; S.evday = S.day + 3 + Math.floor(rnd(S) * 2); say('ask', {}); } }
  if (S.paid < 5 && S.day > dueDay(S)) { if (payDebt(S)) say('paid', { n: S.paid }); else if (S.grace > 0) { S.grace--; S.due = Math.round(DEBT[S.paid] * .2); S.shift = (S.shift || 0) + 5; say('grace', {}); } else { S.lost = 1; say('lost', {}); } }
  if (S.day % 2 === 1 || !S.pool.length) roll(S);
  if (!S.won && S.lv >= 5 && reqs(S).every(q => q[3])) { S.won = 1; say('won', {}); }
}
/* ---------- 走路 ---------- */
export function nbr(S, x, y, z) { const o = []; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walk(S, x + a, y, z + c)) o.push([x + a, y, z + c, 1]); const h = at(S, x, y, z); if (h && h.t === 'stair' && walk(S, x, y + 1, z)) o.push([x, y + 1, z, 7]); const l = at(S, x, y - 1, z); if (l && l.t === 'stair') o.push([x, y - 1, z, 3]); return o; }
export function flood(S, from) { const d = new Map([[key(...from), 0]]), p = new Map(), Q = [[0, from]]; while (Q.length) { let i = 0; for (let j = 1; j < Q.length; j++) if (Q[j][0] < Q[i][0]) i = j; const [c, n] = Q.splice(i, 1)[0], k = key(...n); if (c > d.get(k)) continue; for (const [a, b, e, w] of nbr(S, ...n)) { const q = key(a, b, e), nc = c + (w === 7 ? 7 * S.mod.climb : w); if (!(d.get(q) <= nc)) { d.set(q, nc); p.set(q, k); Q.push([nc, [a, b, e]]); } } } return { d, p }; }
export function reach(S) { const e = E.get(S); return e.dist || (e.dist = flood(S, GATE)); }
export const linked = (S, r) => { const m = reach(S).d; return r.cells.some(k => m.has(k)); };
const route = (f, k) => { const o = [k]; let c = k, n = 0; while (f.p.has(c) && n++ < 400) { c = f.p.get(c); o.push(c); } return o.reverse(); };
/* ---------- 客人 ---------- */
export const capOf = (S, r) => B[r.t].cap * served(S, r);
export const inside = (S, r) => S.guests.reduce((a, g) => a + (g.in === r.id || g.go === r.id ? 1 : 0), 0);
function newGuest(S) { let t = 0; const w = FOLK.map(f => f.w * ((wx(S).g || {})[f.k] || 1) * (f.k === 'merchant' ? .4 + S.rep / 50 : f.k === 'pilgrim' ? (S.rooms.some(r => r.t === 'shrine') ? 1.6 : .7) : 1)); let s = rnd(S) * w.reduce((a, b) => a + b); while (t < w.length - 1 && (s -= w[t]) > 0) t++; const f = FOLK[t], need = {}; for (const k in f.need) if (rnd(S) < Math.min(1, f.need[k] + .1)) need[k] = .6 + rnd(S) * .6; const g = { id: S.gid++, f: t, at: key(...GATE), need, purse: Math.round(f.purse * (.75 + rnd(S) * .6) + (need.sleep ? 110 : 0)), st: f.st, joy: 0, spent: 0, top: 0, in: 0, go: 0, path: null, i: 0, u: 0, wait: 0, seed: rnd(S), out: 0, n: 0 }; S.guests.push(g); S.today.guests++; S.cnt.all++; return g; }
function decide(S, g) {
  const f = flood(S, un(g.at)); let b = null, night = S.min > 18 * 60; const F = FOLK[g.f];
  if (g.vip) { if (!g.done) { for (const r of S.rooms) { const q = vipRoom(S, r); if (!q.length || q.includes(false) || state(S, r) || inside(S, r) >= capOf(S, r)) continue; for (const k of r.cells) { const d = f.d.get(k); if (d != null && (!b || d < b.d)) b = { r, k, d }; } } if (!b) { g.wait = 15; return; } g.go = b.r.id; g.path = route(f, b.k); } else { g.out = 1; g.path = f.d.has(key(...GATE)) ? route(f, key(...GATE)) : [g.at]; } g.i = 0; g.u = 0; return; }
  if (g.st > 6) for (const r of S.rooms) { const q = B[r.t]; if (q.open || !g.need[q.need] || (q.need === 'sleep' && !night)) continue; const p = price(S, r); if (p > g.purse || state(S, r) || inside(S, r) >= capOf(S, r)) continue; for (const k of r.cells) { const d = f.d.get(k); if (d == null || d > g.st * 1.05) continue; const v = g.need[q.need] * (1.1 + Math.log2(1 + rfx(S, r).q)) + rfx(S, r).view * F.view * .15 - d * .028 + rnd(S) * .25 - p / F.purse * .7 + (r.pr === 0 ? .35 : 0) + (RC[r.rc] && RC[r.rc].like === g.f ? .7 : 0); if (!b || v > b.v) b = { v, r, k, d }; } }
  if (!b && g.st > 40 && g.n < 2 && !night) { // 没什么想要的，就找个高处看看云
    let bk = null, bv = 0; for (const r of S.rooms) if (r.t === 'deck') for (const k of r.cells) { const d = f.d.get(k); if (d == null || d > g.st * .8) continue; const [x, y, z] = un(k), v = openness(S, x, y, z) * (1 + y * .2) * F.view - d * .02 + rnd(S) * .4; if (y > g.top && v > bv) { bv = v; bk = k; } } if (bk) { g.n++; g.go = -1; g.path = route(f, bk); g.i = 0; g.u = 0; return; } }
  if (!b && g.need.sleep && !night && S.min > 12 * 60 && S.rooms.some(r => r.t === 'inn' && !state(S, r) && inside(S, r) < capOf(S, r))) { g.wait = 25; g.st = Math.min(F.st, g.st + 4); return; }
  if (b) { g.go = b.r.id; g.path = route(f, b.k); } else { g.out = 1; g.go = 0; if (!S.free) blame(S, g, f, night); g.path = f.d.has(key(...GATE)) ? route(f, key(...GATE)) : [g.at]; } g.i = 0; g.u = 0;
}
/* 记下客人没花成钱的原因 */
function blame(S, g, f, night) { for (const n in g.need) { const L = S.rooms.filter(r => B[r.t].need === n); let w; if (!L.length) w = 'none'; else { const o = L.filter(r => !state(S, r)); if (!o.length) w = 'shut'; else if (o.every(r => price(S, r) > g.purse)) w = 'dear'; else if (n === 'sleep' && !night) continue; else if (o.every(r => inside(S, r) >= capOf(S, r))) w = 'full'; else w = 'far'; } const m = S.miss[n] || (S.miss[n] = {}); m[w] = (m[w] || 0) + 1; } }
function leave(S, g) { if (g.vip) { g.dead = 1; return; } const j = g.joy - (g.spent ? 0 : .8) - Object.keys(g.need).length * .22; const sc = cl(12 + g.joy * 21 + g.top * 3.2 - (g.spent ? 0 : 20) - Object.keys(g.need).length * 6, 0, 100); S.rep += (sc - S.rep) * .011; S.today.up += j > 0 ? 1 : 0; g.dead = 1; }
function finish(S, g, ev) { const r = S.rooms.find(q => q.id === g.in); g.in = 0; if (!r) return; const q = B[r.t], e = rfx(S, r); g.st = Math.min(FOLK[g.f].st, g.st + q.rest); delete g.need[q.need]; g.joy += .35 + Math.log2(1 + e.q * (.82 + .09 * hand(S, r))) * .4 + (r.pr === 0 ? .2 : r.pr === 2 ? -.3 : 0) + (crew(S, r).some(w => w.tr === 'sweet') ? .2 : 0) + ((r.lv || 1) - 1) * .12; if (g.vip) { g.done = 1; const v = VIP[g.vip]; S.vdone.push(g.vip); S.own.push({ painter: 'scroll', gourmet: 'bowl', qin: 'qin', general: 'sword', herbw: 'recipe', taoist: 'bell' }[g.vip]); if (g.vip === 'painter') S.mod.view *= 1.08; dirty(S); S.vip = null; S.vday = S.day + 2; S.money += v.m; S.today.inc += v.m; S.rep = Math.min(100, S.rep + 4); S.owe++; g.need = {}; if (ev) ev.push({ k: 'vipok', v: g.vip }); return; } if (r.t === 'inn') { S.cnt.sleep++; g.need.hunger = 1; } if (ev) ev.push({ k: 'done', g, r }); }
/* 往前走 dt 分钟 */
export function tick(S, dt, ev) {
  S.min += dt; for (const r of S.rooms) if (r.wip > 0 && (r.wip -= dt) <= 0) { r.wip = 0; if (ev) ev.push({ k: 'built', r }); } const open = S.min > 7 * 60 && S.min < 21 * 60;
  if (open) { const hr = S.min / 60, peak = .55 + Math.exp(-((hr - 11) ** 2) / 6) + .7 * Math.exp(-((hr - 18) ** 2) / 4); S.spawn += dt * (.026 + S.rep * .0015) * S.mod.flow * wx(S).f * (has(S, 'teaset') ? 1.06 : 1) * [1, 1, 1.15, 1.3, 1.45, 1.6][S.lv] * (S.slow > S.day ? .75 : 1) * peak; while (S.spawn >= 1) { S.spawn--; if (S.guests.length < 220) newGuest(S); } }
  for (const g of S.guests) {
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) { if (g.in > 0) finish(S, g, ev); g.go = 0; g.path = null; } continue; }
    if (!g.path) { decide(S, g); if (!g.path) continue; }
    if (g.i >= g.path.length - 1) { g.path = null; if (g.out) { leave(S, g); continue; }
      if (g.go > 0) { const r = S.rooms.find(q => q.id === g.go); g.go = 0; if (!r) continue; const p = price(S, r); if (p > g.purse || state(S, r)) { if (!g.vip) delete g.need[B[r.t].need]; continue; } const sk = SUP[r.t]; if (sk && !S.free) { S.used = S.used || {}; S.used[sk] = (S.used[sk] || 0) + (RC[r.rc] ? RC[r.rc].use : 1); S.stock[sk] = Math.max(0, S.stock[sk] - (RC[r.rc] ? RC[r.rc].use : 1) * (crew(S, r).some(w => w.tr === 'thrifty') ? .75 : 1)); if (S.stock[sk] < 1 && ev) ev.push({ k: 'dry', s: sk }); } g.purse -= p; g.spent += p; S.money += p; S.today.inc += p; r.inc += p; r.use++; r.last = (r.last || 0) + p; g.in = r.id; g.wait = g.vip ? 90 : r.t === 'inn' ? Math.max(120, 31 * 60 - S.min) : B[r.t].stay * (.8 + g.seed * .4); if (ev) ev.push({ k: 'pay', g, r, p }); } else if (g.go === -1) { g.go = 0; g.wait = 18; const [x, y, z] = un(g.at); g.joy += .12 + openness(S, x, y, z) * y * .07 * FOLK[g.f].view; } continue; }
    const a = g.path[g.i], b = g.path[g.i + 1], A = un(a), Bb = un(b), up = Bb[1] - A[1]; if (!walk(S, ...Bb)) { g.path = null; g.go = 0; if (!walk(S, ...un(g.at))) { g.dead = 1; } continue; }
    g.u += dt * (up ? .11 : .2) * (g.st < 15 ? .7 : 1); if (g.u >= 1) { g.u = 0; g.i++; g.at = b; g.st -= up > 0 ? 7 * S.mod.climb : up < 0 ? 2 : 1; if (Bb[1] > g.top) { g.top = Bb[1]; if (g.top > S.cnt.top) S.cnt.top = g.top; } }
  }
  if (S.guests.some(g => g.dead)) S.guests = S.guests.filter(g => !g.dead);
  if (S.min >= 24 * 60) { const pay = S.free ? 0 : S.staff.reduce((a, w) => a + wage(w), 0) + Math.round(S.rooms.reduce((a, r) => a + (B[r.t].open ? .5 : B[r.t].c * .02) * r.n, 0)); S.led.wage += pay; if (S.money >= pay) S.owed = 0; else if (!S.owed) { S.owed = 1; if (ev) ev.push({ k: 'short' }); } else if (S.staff.length > 2) { const w = S.staff.slice().sort((a, b) => b.lv - a.lv)[0]; quit(S, w); if (ev) ev.push({ k: 'quit', w }); } S.money = Math.max(0, S.money - pay); S.cnt.maxg = Math.max(S.cnt.maxg, S.today.guests); S.cnt.maxi = Math.max(S.cnt.maxi, S.today.inc); S.hist.push({ d: S.day, inc: S.today.inc, g: S.today.guests, ...S.led }); const L0 = S.led; S.led = led0(); S.missY = S.miss; S.miss = {}; if (S.hist.length > 30) S.hist.shift(); const t = S.today; S.day++; S.min = 6 * 60; S.wx = S.nx || 'sun'; S.nx = rollWx(S, S.day + 1); for (const g of S.guests) if (g.in > 0) { const r = S.rooms.find(q => q.id === g.in); if (r && r.t === 'inn') g.wait = Math.max(20, g.wait - 360) > 300 ? 90 : Math.min(150, g.wait); } S.today = { inc: 0, guests: 0, up: 0 }; for (const r of S.rooms) { r.yes = r.last || 0; r.last = 0; } dawn(S, ev); if (ev) ev.push({ k: 'day', inc: t.inc, g: t.guests, w: L0.wage, b: L0.buy, bd: L0.build, db: L0.debt }); }
}
export function pick(S, k) { if (!S.offer || !S.offer.includes(k)) return; S.offer = null; S.plans.push(k); PLAN[k].on(S); dirty(S); }
/* 旧存档：按已经盖好的房子补上宅院等级、伙计和货 */
export function upgrade(S) { if (S.v >= 2) return S; const n = fresh(S.rs, S.free); for (const k in n) if (!(k in S)) S[k] = n[k]; S.cnt = { ...n.cnt, ...S.cnt }; S.v = 2; relink(S); const top = Math.max(0, ...S.rooms.map(r => r.y)) + 1; let l = 1; for (const r of S.rooms) l = Math.max(l, B[r.t].lv || 1); while (l < 5 && LV[l].h < top) l++; S.lv = S.free ? 5 : l; S.offer = null; S.shift = Math.max(0, S.day - 1); S.cnt.maxg = Math.max(0, ...S.hist.map(h => h.g)); S.vday = S.day + 1; S.evday = S.day + 2; if (!S.free) { for (const r of S.rooms) if (!B[r.t].open) for (let i = 0; i < crewNeed(r); i++) S.staff.push({ ...mkStaff(S, 2, 2), k: r.t }); S.bed0 = S.staff.length; for (const k in S.stock) S.stock[k] = S.auto[k] = Math.min(capS(S), 120); roll(S); man(S); } return S; }
/* 新开一局：祖父留下的宅院、茶楼和面馆 */
export function begin(seed) { const S = fresh(seed); S.money = 9e5; build(S, 'home', [[2, 0, 2]]); build(S, 'tea', span([3, 0, 2], [4, 0, 2], 'tea')); build(S, 'food', [[6, 0, 2]]); S.money = 1300; for (const r of S.rooms) r.wip = 0; S.led = led0(); S.staff.push({ ...mkStaff(S, 1, 1), k: 'tea', tr: 'keen' }, { ...mkStaff(S, 1, 1), k: 'food', tr: 'legs' }); roll(S); man(S); return S; }
