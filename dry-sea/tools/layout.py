"""大世界的摆放：各城镇逐件定位、野外的残船与资源点、城外路网。
先定街口与中心，再按次序找不相撞、不压路的位置，写进 game/data/world.json。用法 python3 layout.py [预览图]"""
import json, math, random, sys, pathlib
import numpy as np
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import world as W
from terrain import RIFT, curve
DATA = W.DATA; KIT = {**json.load(open(DATA / 'town_kit.json')), **json.load(open(DATA / 'world_kit.json'))}; H = np.load('/tmp/claude-0/s/054929613457/scratchpad/w/H.npy', mmap_mode='r')
def h(x, z): i = min(max((z + 4096) / 2, 0), 4095.99); j = min(max((x + 4096) / 2, 0), 4095.99); a, b = int(i), int(j); u, v = j - b, i - a; return float((H[a, b] * (1 - u) + H[a, b + 1] * u) * (1 - v) + (H[a + 1, b] * (1 - u) + H[a + 1, b + 1] * u) * v)
def foot(k):
    q = KIT[k]; w, d = (q['size'][0] / 2 + .5, q['size'][1] / 2 + .6) if q['size'][0] else (.8, .8)
    for b in q['boxes']: w = max(w, abs(b[0]) + max(b[3], b[4] * abs(math.sin(b[6]))) / 2); d = max(d, abs(b[1]) + max(b[4], b[3] * abs(math.sin(b[6]))) / 2)
    return w, d
def corners(x, z, deg, w, d): a = math.radians(deg); c, s = math.cos(a), math.sin(a); return [(x + u * w * c + v * d * s, z - u * w * s + v * d * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def hit(A, B):
    for P in (A, B):
        for i in range(2):
            ax, az = P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]; a = [p[0] * ax + p[1] * az for p in A]; b = [p[0] * ax + p[1] * az for p in B]
            if max(a) < min(b) or max(b) < min(a): return False
    return True
SEG = [(p[i], p[i + 1]) for p in ([list(map(float, q)) for q in r] for r in W.ROADS.values()) for i in range(len(p) - 1)]
def road(x, z):
    m = 1e9
    for (ax, az), (bx, bz) in SEG:
        if abs(ax - x) > 70 or abs(az - z) > 70: continue
        vx, vz = bx - ax, bz - az; t = min(1, max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz + 1e-9))); m = min(m, math.hypot(x - ax - t * vx, z - az - t * vz))
    return m
class Town:
    def __init__(s, n, seed): s.n = n; s.x, s.z, s.r, s.fac, _ = W.PLACES[n]; s.R = random.Random(seed); s.boxes = []; s.out = []
    def ok(s, k, x, z, deg, gap, rd, flat=1.3):
        w, d = foot(k); C = corners(x, z, deg, w + gap, d + gap)
        if any(hit(C, B) for B in s.boxes): return False
        if rd and any(road(*p) < rd for p in C + [(x, z)]): return False
        y = [h(*p) for p in corners(x, z, deg, w, d)] + [h(x, z)]; return max(y) - min(y) < flat
    def fix(s, k, dx, dz, deg, label='', y=None): x, z = s.x + dx, s.z + dz; s.boxes.append(corners(x, z, deg, *foot(k))); s.out.append([k, round(x, 1), round(z, 1), round(deg), label] + ([y] if y is not None else []))
    def put(s, k, r0, r1, label='', face='in', gap=1.1, rd=3.4, a0=None, tries=900):
        for t in range(tries):
            q = s.R.uniform(r0, r1 + 12 * (t / tries) ** 2); a = s.R.uniform(0, 6.283) if a0 is None else math.radians(a0) + s.R.gauss(0, .25 + t / 400); x, z = s.x + math.cos(a) * q, s.z + math.sin(a) * q; deg = math.degrees(math.atan2(s.x - x, s.z - z)) + s.R.uniform(-9, 9) if face == 'in' else s.R.uniform(0, 360)
            if s.ok(k, x, z, deg, gap, rd, 1.3 if t < tries / 2 else 2.0): s.fix(k, x - s.x, z - s.z, deg % 360, label); return True
        print('放不下', s.n, k, label); return False
    def ring(s, wall, gate, r, L, label='寨门', skip=()):
        n = round(2 * math.pi * r / L); r = n * L / 2 / math.pi; g = 0
        for i in range(n):
            a = (i + .5) / n * 2 * math.pi; x, z = math.cos(a) * r, math.sin(a) * r; deg = math.degrees(math.atan2(x, z)); near = road(s.x + x, s.z + z)
            if near < L * .62:
                if not g: s.fix(gate, x, z, deg, label); g = 2
                continue
            g = max(0, g - 1)
            if any(abs((math.degrees(a) - q[0] + 180) % 360 - 180) < q[1] for q in skip): continue
            if any(k[0] == gate and math.hypot(k[1] - s.x - x, k[2] - s.z - z) < L * .95 for k in s.out): continue
            ys = [h(s.x + x + math.cos(a + 1.57) * u, s.z + z + math.sin(a + 1.57) * u) for u in (-L / 2, 0, L / 2)]
            if max(ys) - min(ys) < 3: s.fix(wall, x, z, deg, '', round(min(ys), 2))
def standard(n, seed, st, names, homes, props, ring=None, spread=(15, 34), extra=()):
    T = Town(n, seed); g = lambda k: st + k if st else k
    if ring: T.ring(*ring)
    for e in extra: T.fix(*e)
    for k, l in names: T.put(g(k) if g(k) in KIT else k, *spread, l)
    for i in range(homes): T.put(st + '屋%d' % (i % 2) if st else '民居%d' % (i % 4), spread[0], T.r * .72)
    for k, c in props:
        for i in range(c): T.put(k, 7 if k in ('营火', '灯柱', '灯架') else 11, T.r * .74, face='any', gap=.4, rd=2.6)
    return T
OUT = {}
def add(T): OUT[T.n] = T.out
STD = [('灯柱', 7), ('货堆', 5), ('桶堆', 5), ('晾架', 3), ('营火', 2), ('雪橇', 2)]
add(standard('白仓', 1, '', [('官署', '监仓衙门'), ('旅店', '白仓客栈'), ('医馆', '白仓医局'), ('铁匠', '官铁作'), ('杂货', '盐票行'), ('牢房', '白仓牢房'), ('营房', '白仓营房'), ('营房', '')], 9, STD + [('摊位0', 2), ('摊位1', 2), ('水塔', 1), ('仓棚', 3), ('瞭望塔', 2)], ring=('围墙', '城门', 88, 7.9, '白仓城门', [(270, 52)]), spread=(17, 44)))
add(standard('剖坞', 2, '', [('民居2', '大当家的屋子'), ('旅店', '龙骨酒铺'), ('医馆', '断桨医铺'), ('铁匠', '拆船大炉'), ('杂货', '旧货行'), ('铁匠', '')], 9, STD + [('摊位0', 2), ('摊位2', 2), ('废铁堆', 7), ('起重架', 3), ('瞭望塔', 2), ('帐篷', 4)], extra=[('牢笼', 30, -30, 20, '剖坞的笼子'), ('牢笼', 35, -26, 30, '剖坞的笼子')], spread=(16, 48)))
add(standard('沉灯', 3, '渊', [('旅店', '听潮屋'), ('医馆', '海草医屋'), ('铁匠', '铜火铺'), ('杂货', '灯下铺')], 7, [('灯架', 9), ('桶堆', 5), ('晾架', 5), ('货堆', 2)], extra=[('沉灯堂', 0, -13, 0, '沉灯堂')], spread=(17, 38)))
add(standard('高脚寮', 4, '草', [('旅店', '泥滩客寮'), ('医馆', '草药寮'), ('杂货', '寮口杂货')], 6, [('灯柱', 4), ('晾架', 6), ('桶堆', 3), ('营火', 2), ('雪橇', 3)], spread=(13, 32)))
add(standard('叠礁寨', 5, '礁', [('旅店', '礁下客舍'), ('医馆', '白礁医舍'), ('铁匠', '礁心炉'), ('杂货', '贝钱铺')], 9, [('灯柱', 8), ('营火', 3), ('晾架', 3), ('桶堆', 4), ('货堆', 3)], ring=('礁墙', '礁门', 74, 7.9, '叠礁寨门'), extra=[('礁塔', 0, 0, 0, '礁塔')], spread=(29, 38)))
add(standard('观潮台', 6, '石', [('牢房', '观潮台石牢'), ('营房', '守潮营房'), ('旅店', '守潮客房'), ('医馆', '石灯医院'), ('铁匠', '刻石铁坊'), ('杂货', '潮册铺')], 6, [('灯柱', 8), ('货堆', 3), ('桶堆', 3)], ring=('石墙', '石门', 66, 7.9, '观潮台石门'), extra=[('观潮塔', 0, -6, 0, '观潮塔')], spread=(22, 44)))
T = Town('旧港', 7); CL = [(x, z) for x, z in curve(W.CLIFF, 8)]
def edge(T, dist, step, k, turn=0, y=None, lim=95, drop=0):
    """沿旧岸线摆：dist 为离崖沿的距离，正数在旧陆地一侧"""
    last = None
    for (ax, az), (bx, bz) in zip(CL, CL[1:]):
        L = math.hypot(bx - ax, bz - az); tx, tz = (bx - ax) / L, (bz - az) / L; x, z = ax - tz * dist, az + tx * dist
        if math.hypot(x - T.x, z - T.z) > lim or last and math.hypot(x - last[0], z - last[1]) < step: continue
        last = (x, z); deg = math.degrees(math.atan2(tz, -tx)) + turn; T.fix(k, x - T.x, z - T.z, deg % 360, '', *([round(h(x, z) + drop, 2)] if drop else []))
edge(T, 26, 78, '龙门吊', 90); [T.put(k, 16, 70, l, face='any', rd=3) for k, l in (('空仓', ''), ('空仓', ''), ('空仓', ''), ('石屋1', '旧港的哨屋'), ('牢笼', '旧港的笼子'))]
for k, c in (('帐篷', 5), ('营火', 3), ('废铁堆', 5), ('货堆', 4), ('桶堆', 5), ('旧货箱', 2), ('残屋', 3)): [T.put(k, 10, 72, face='any', gap=.5, rd=2.6) for _ in range(c)]
add(T)
add(standard('十字埠', 8, '帐', [('旅店', '过路大帐'), ('医馆', '随队医帐'), ('铁匠', '蹄铁帐'), ('杂货', '十字货栈'), ('杂货', '远货帐')], 8, [('灯柱', 8), ('货堆', 8), ('桶堆', 5), ('营火', 4), ('雪橇', 6), ('摊位0', 2), ('摊位1', 2), ('摊位2', 2), ('水塔', 1), ('畜栏', 5), ('帐篷', 4)], extra=[('肋门', 62, 0, 90, '十字埠东门')], spread=(16, 46)))
T = standard('硫场', 9, '', [('招工处', '押工社账房'), ('营房', '硫场工棚'), ('营房', '硫场工棚'), ('营房', '社丁营房')], 2, [('灯柱', 6), ('桶堆', 4), ('硫堆', 7), ('营火', 2), ('瞭望塔', 3)], ring=('木栅', '寨门', 68, 7.9, '硫场大门'), extra=[('绞盘', -6, -8, 0, '绞盘'), ('硫窑', 28, -16, 20, '硫窑'), ('硫窑', 24, 22, -10, '硫窑'), ('牢笼', -34, 22, 40, '硫场的笼子'), ('牢笼', -38, 16, 50, '硫场的笼子'), ('牢笼', -30, 28, 30, '硫场的笼子')], spread=(26, 52)); add(T)
add(standard('贝村', 10, '贝', [('旅店', '贝壳客店'), ('医馆', '灰泥医馆'), ('杂货', '村口铺子')], 6, [('灯柱', 5), ('灰窑', 2), ('晾架', 4), ('货堆', 2), ('桶堆', 3), ('营火', 1)], spread=(14, 34)))
add(standard('草棚', 11, '草', [('旅店', '牧人客棚'), ('铁匠', '草棚铁炉'), ('杂货', '毛皮铺')], 7, [('灯柱', 4), ('草垛', 6), ('畜栏', 8), ('晾架', 4), ('桶堆', 3), ('营火', 2)], spread=(14, 36)))
def camp(n, seed, items, r=.8):
    T = Town(n, seed)
    for k, c, l in items: [T.put(k, 5 if k == '营火' else 8, T.r * r, l, face='in' if k in ('帐篷', '营房', '牢笼') else 'any', gap=.5, rd=2.6) for _ in range(c)]
    add(T)
camp('北卡', 20, [('营房', 1, '北卡营房'), ('瞭望塔', 2, ''), ('营火', 1, ''), ('货堆', 2, ''), ('桶堆', 2, ''), ('灯柱', 3, ''), ('帐篷', 1, '')])
for n, s in (('黑豆营', 21), ('塌口营', 22), ('泥口营', 23)): camp(n, s, [('帐篷', 5, ''), ('营火', 2, ''), ('牢笼', 1, n + '的笼子'), ('废铁堆', 2, ''), ('货堆', 1, ''), ('桶堆', 2, ''), ('旧货箱', 1, ''), ('晾架', 1, '')])
camp('渊边哨', 24, [('帐篷', 3, ''), ('营火', 1, ''), ('牢笼', 1, '渊边哨的笼子'), ('瞭望塔', 1, ''), ('货堆', 2, ''), ('桶堆', 1, '')])
T = Town('铁肋谷', 30); a = math.radians(-38)
for i in range(7): T.fix('肋拱', math.cos(a) * (i * 11 - 33) - math.sin(a) * 30, math.sin(a) * (i * 11 - 33) + math.cos(a) * 30, 90 - math.degrees(a) + (i - 3) * 2)
[T.put(k, 12, 38, face='any', gap=.5) for k in ('旧货箱', '废铁堆', '废铁堆', '营火')]; add(T)
camp('锚阵', 31, [('巨锚', 7, ''), ('旧货箱', 1, ''), ('废铁堆', 2, '')], 1.); camp('沉钟', 32, [('大钟', 1, ''), ('旧货箱', 1, ''), ('灯架', 3, '')], .7); camp('油罐场', 33, [('油罐', 4, ''), ('旧货箱', 1, ''), ('废铁堆', 3, ''), ('桶堆', 3, '')], 1.); camp('断桅坡', 34, [('断桅', 4, ''), ('旧货箱', 1, ''), ('废铁堆', 1, '')], 1.)
# —— 野外 ——
R = random.Random(99); WILD = []; used = []
def slope(x, z, r): y = [h(x + a, z + b) for a, b in ((0, 0), (r, 0), (-r, 0), (0, r), (0, -r), (r * .7, r * .7), (-r * .7, -r * .7))]; return max(y) - min(y)
def rift(x, z): return min(math.hypot(x - a, z - b) for a, b in RIFT_)
RIFT_ = curve(RIFT, 12)
def free(x, z, r): return max(abs(x), abs(z)) < 3750 and max(abs(x), abs(z)) > 720 + r and all(math.hypot(x - q[0], z - q[1]) > q[2] + r + 12 for q in W.PLACES.values()) and road(x, z) > r + 6 and rift(x, z) > r + 26 and h(x, z) > .1 and all(math.hypot(x - a, z - b) > r + c + 6 for a, b, c in used)
def scatter(k, n, c, rad, r, steep=2.2, label=''):
    m = 0
    for _ in range(n * 60):
        if m >= n: return
        a, q = R.uniform(0, 6.283), R.random() ** .5 * rad; x, z = c[0] + math.cos(a) * q, c[1] + math.sin(a) * q
        if free(x, z, r) and slope(x, z, r) < steep: used.append((x, z, r)); WILD.append([k, round(x, 1), round(z, 1), R.randrange(360), label]); m += 1
C = {k: v[0] for k, v in W.BIO.items()}
scatter('残船丙', 4, C['船墓'], 1100, 70, 9); scatter('残船乙', 8, C['船墓'], 1150, 42, 6); scatter('残船甲', 12, C['船墓'], 1150, 20, 4); scatter('残船丙', 1, C['旧岸'], 1000, 70, 9); scatter('残船甲', 5, C['泥滩'], 1000, 20, 4); scatter('残船乙', 2, C['泥滩'], 1000, 42, 6); scatter('残船甲', 4, C['沙海'], 1000, 20, 9); scatter('残船乙', 1, C['白镜'], 900, 42, 6); scatter('残船甲', 3, C['白镜'], 900, 20, 4)
scatter('巨锚', 6, C['船墓'], 1100, 6); scatter('断桅', 5, C['船墓'], 1100, 8, 3); scatter('肋拱', 6, C['船墓'], 1100, 10, 3); scatter('油罐', 2, C['旧岸'], 900, 9); scatter('残屋', 14, C['旧岸'], 1200, 9, 2.5)
for b, l in {'船墓': (34, 0, 0), '黑豆地': (6, 0, 26), '旧岸': (10, 4, 0), '沙海': (9, 2, 0), '泥滩': (10, 16, 0), '草甸': (6, 26, 0), '珊瑚林': (4, 14, 0), '硫泉': (6, 0, 0), '贝丘': (5, 8, 0), '渊口': (6, 5, 5), '白镜': (4, 0, 0)}.items():
    rad = W.BIO[b][1] * .85
    for k, n in zip(('废铁堆', '海蓬子丛', '黑豆矿'), l): scatter(k, n, C[b], rad, 3, 1.6)
scatter('硫堆', 14, C['硫泉'], 900, 3, 1.6); scatter('旧货箱', 26, (0, 0), 3600, 2, 1.2)
for _ in range(34): scatter('废铁堆' if _ % 3 else '海蓬子丛', 1, (0, 0), 1900, 3, 1.6)
E_ = Town('旧港', 8); E_.out = []; [E_.fix('栈桥', *q) for q in ()]
STACK = []
for b, n in (('旧岸', 14), ('渊口', 12), ('沙海', 10), ('盐原', 16), ('珊瑚林', 10), ('硫泉', 7), ('船墓', 6), ('草甸', 5)):
    m = 0
    for _ in range(n * 40):
        if m >= n: break
        a, q = R.uniform(0, 6.283), R.random() ** .5 * W.BIO[b][1] * .95; x, z = C[b][0] + math.cos(a) * q, C[b][1] + math.sin(a) * q; s = R.uniform(.7, 1.9)
        if free(x, z, 13 * s): used.append((x, z, 13 * s)); STACK.append([round(x, 1), round(z, 1), round(s, 2), R.randrange(5), R.randrange(360)]); m += 1
json.dump({'places': {n: {'x': q[0], 'z': q[1], 'r': q[2], 'fac': q[3], 'pieces': OUT.get(n, [])} for n, q in W.PLACES.items()}, 'wild': WILD, 'stacks': STACK, 'roads': {k: [[round(float(a)), round(float(b))] for a, b in v[::3]] + [[round(float(v[-1][0])), round(float(v[-1][1]))]] for k, v in W.ROADS.items()}, 'biomes': W.BN}, open(DATA / 'world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({n: len(o) for n, o in OUT.items()}, '野外', len(WILD), '石柱', len(STACK))
