"""大世界：八公里见方。正中一平方公里沿用第一块区域，外面十一种地貌、城镇、道路、路网。
用法 python3 world.py 地形|布局|路网 [预览图]。坐标同 terrain.py：x 向东，z 向南，2 米一格。"""
import numpy as np, sys, pathlib, json, math
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from terrain import noise, fbm, ss, seg, curve, RIFT, ground as centre
ROOT = pathlib.Path(__file__).parent.parent; DATA = ROOT / 'game/data'; TEX = ROOT / 'game/tex'
HALF, N = 4096, 4097; Q = 64.0; ZERO = 100.0                 # 高度存成 (h+100)*64 的 16 位整数
# 名字: 中心, 半径, 色调, 沙, 珊瑚砾, 潮湿, 镜面, 沙纹
BIO = {
    '盐原': ((0, 0), 1500, (1.00, 1.00, 1.00), .30, .15, .10, 0, 0), '白镜': ((250, -2550), 1250, (1.10, 1.12, 1.14), .02, 0, .10, 1, 0),
    '船墓': ((2500, -2500), 1300, (1.02, .80, .64), .55, .25, .05, 0, .3), '渊口': ((2750, -650), 1150, (.76, .78, .84), .05, .75, .15, 0, 0),
    '泥滩': ((2650, 2100), 1350, (.66, .63, .58), .05, .05, .95, .25, 0), '珊瑚林': ((350, 2750), 1350, (1.10, .92, .82), .10, .95, 0, 0, 0),
    '旧岸': ((-2700, 2800), 1700, (.90, .77, .60), .35, .55, 0, 0, 0), '沙海': ((-2700, 150), 1350, (1.13, .99, .78), 1.0, 0, 0, 0, 1),
    '硫泉': ((-2550, -2550), 1150, (1.22, 1.04, .52), .15, .30, .20, .1, 0), '黑豆地': ((1350, -1350), 800, (.50, .50, .54), .10, .95, .05, 0, 0),
    '贝丘': ((-1300, -1600), 850, (1.12, 1.09, 1.02), .30, .75, 0, 0, 0), '草甸': ((1250, 1330), 1250, (.80, .85, .58), .65, .30, .10, 0, 0)}
BN = list(BIO)
CLIFF = [(-4400, 1300), (-3100, 1480), (-2550, 1720), (-2100, 2130), (-1790, 2700), (-1640, 3300), (-1560, 4400)]
ABYSS = ((2850, -760), (820, 470))
FILL = [(1060, -300), (-560, 985), (-1500, 2450)]        # 裂谷塌平、能走过去的三处
PLACES = {   # 名字: x, z, 平整半径, 归属, 样式
    '白仓': (-150, -1720, 95, '盐政司', ''), '剖坞': (2300, -2150, 110, '拆船帮', ''), '沉灯': (2110, -300, 75, '渊下', '渊'), '高脚寮': (2500, 1950, 62, '平民', '草'),
    '叠礁寨': (300, 2600, 100, '礁盟', '礁'), '观潮台': (-1960, 2960, 85, '守潮会', '石'), '旧港': (-2640, 1880, 100, '流匪', ''), '十字埠': (-1900, 60, 95, '沿岸行', '帐'),
    '硫场': (-2330, -2150, 80, '押工社', ''), '贝村': (-1300, -1430, 62, '平民', '贝'), '草棚': (1350, 1300, 66, '平民', '草'),
    '北卡': (-340, -880, 34, '盐政司', ''), '黑豆营': (1240, -1130, 46, '流匪', ''), '塌口营': (-690, 1180, 42, '流匪', ''), '泥口营': (2060, 1430, 40, '流匪', ''),
    '渊边哨': (1660, -120, 34, '押工社', ''), '铁肋谷': (1950, -1700, 40, '', ''), '锚阵': (-1050, 330, 40, '', ''), '沉钟': (900, -2500, 34, '', ''), '油罐场': (-2700, 900, 48, '', ''), '断桅坡': (1500, 2350, 40, '', '')}
ROADS = {
    '西商路': [(-640, 40), (-900, 90), (-1250, 40), (-1600, 90), (-1900, 60)], '北路': [(-330, 110), (-430, -40), (-470, -350), (-360, -640), (-340, -880), (-260, -1250), (-150, -1720)],
    '贝路': [(-150, -1720), (-600, -1660), (-980, -1480), (-1300, -1430)], '硫路': [(-1300, -1430), (-1650, -1700), (-2000, -2020), (-2330, -2150)], '黄路': [(-2330, -2150), (-2150, -1500), (-2240, -800), (-1900, 60)],
    '铁路': [(640, -190), (860, -480), (1060, -860), (1240, -1130), (1600, -1450), (1950, -1700), (2300, -2150)], '冰路': [(-150, -1720), (350, -1830), (900, -2180), (1500, -2250), (2300, -2150)],
    '塌口路': [(640, -190), (900, -250), (1060, -300), (1230, -240), (1660, -120), (2110, -300)], '草路': [(320, 330), (560, 520), (900, 820), (1350, 1300)], '泥路': [(1350, 1300), (1700, 1340), (2060, 1430), (2250, 1720), (2500, 1950)],
    '渊路': [(1350, 1300), (1560, 800), (1600, 300), (1660, -120)], '林路': [(1350, 1300), (1300, 1800), (1500, 2350), (950, 2520), (300, 2600)], '南路': [(-470, 60), (-640, 420), (-700, 760), (-560, 985), (-480, 1300), (-250, 1900), (300, 2600)],
    '岸路': [(300, 2600), (-350, 2540), (-900, 2380), (-1500, 2450), (-1680, 2560), (-1720, 2800), (-1790, 3080), (-1960, 2960)], '港路': [(-1900, 60), (-2250, 480), (-2700, 900), (-3050, 1230), (-2860, 1520), (-2640, 1880)], '崖路': [(-2640, 1880), (-2550, 2250), (-2250, 2600), (-1960, 2960)]}
ROADS = {k: curve(v, 10) for k, v in ROADS.items()}
def fold(v, path, R=64):
    """高度存成差值：每条 64 行，差值放进一个字节，放不下的另存。world.gd 的 _unfold 负责还原"""
    import struct; A, B, n = [], [], v.shape[0]
    for s in range(0, n, R):
        b = v[s:s + R]; d = np.diff(b - np.vstack([np.zeros((1, n), 'i4'), b[:-1]]), axis=1, prepend=0).ravel(); big = abs(d) > 127
        A.append(np.where(big, -128, d).astype('i1').tobytes()); B.append(d[big].astype('<i4').tobytes())
    open(path, 'wb').write(struct.pack('<III', 0x31484557, n, R) + b''.join(struct.pack('<I', len(x)) for x in B) + b''.join(A) + b''.join(B))

def bio(x, z):
    """各地貌的权重。边界被大尺度噪声揉过，不露圆形"""
    wx = x + fbm(x, z, 900, 3, 2) * 520; wz = z + fbm(x, z, 900, 3, 5) * 520
    d = np.stack([np.hypot(wx - c[0], wz - c[1]) / r for c, r, *_ in BIO.values()]).astype('f4'); d -= d.min(0); w = np.exp(-d * 13); return w / w.sum(0)
def cliff(x, z):
    d, s = seg(x, z, curve(CLIFF, 8)); n = np.array(CLIFF, float); side = np.zeros(x.shape)
    # 折线的哪一侧：用最近线段的叉积
    best = np.full(x.shape, 1e9); C = curve(CLIFF, 8)
    for (ax, az), (bx, bz) in zip(C[:-1], C[1:]):
        vx, vz = bx - ax, bz - az; t = np.clip(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); q = np.hypot(x - ax - t * vx, z - az - t * vz); m = q < best; best[m] = q[m]; side[m] = np.sign(vx * (z - az) - vz * (x - ax))[m]
    return d * side      # 正数为旧陆地一侧
def abyss(x, z):
    (cx, cz), (a, b) = ABYSS; u = (x - cx) / a; v = (z - cz) / b; r = np.hypot(u, v) + 1e-6; return (r - 1) * (a * b) / np.hypot(b * u / r, a * v / r) + fbm(x, z, 260, 4, 3) * 95
def base(x, z):
    w = bio(x, z); W = dict(zip(BN, w)); f = lambda s, o, k: fbm(x, z, s, o, k); small = f(38, 3, 2)
    h = np.zeros(x.shape)
    m = f(420, 5, 1) + f(60, 4, 3) * .16
    plain = 2.4 + f(260, 4, 0) * 1.7 + small * .22
    for lo, up in ((.42, 7), (.8, 8)): plain = plain + up * ss(lo, lo + .12, m)
    h += W['盐原'] * plain
    isl = ss(.55, .8, f(330, 3, 4)); h += W['白镜'] * (.75 + small * .06 + isl * 5)
    h += W['船墓'] * (5 + f(300, 4, 0) * 4 + np.abs(f(75, 3, 5)) * 3 + small * .3)
    ab = abyss(x, z); plat = 17 + f(300, 4, 1) * 6 + small * .4 + 7 * ss(.25, .4, m); wob = f(26, 3, 4) * 7; shelf = 3.4 + small * .25
    deep = plat * ss(-4, 9, ab + wob) + shelf * (1 - ss(-4, 9, ab + wob)); sw = 70 + 45 * ss(500, -200, np.hypot(x - 2110, z + 300)) + f(120, 3, 6) * 20
    deep = deep * ss(-sw - 12, -sw, ab + wob) + (-26 + f(40, 3, 2) * 4) * (1 - ss(-sw - 12, -sw, ab + wob)); deep = deep - 34 * ss(-sw - 60, -sw - 150, ab); h += W['渊口'] * deep
    ck = np.abs(f(230, 4, 6)); h += W['泥滩'] * (1.35 + f(90, 3, 0) * .5 - 4.1 * ss(.075, .015, ck) + 3.2 * ss(.55, .8, f(170, 3, 3)))
    c = f(300, 4, 2) + wob * .012; t = 4.5 + small * .4
    for lo, up in ((-.05, 6), (.3, 7), (.68, 8)): t = t + up * ss(lo, lo + .09, c + f(24, 2, 5) * .05)
    h += W['珊瑚林'] * t
    old = 6 + f(260, 3, 0) * 2 + small * .3; h += W['旧岸'] * old
    ph = (x * .9 + z * .38) / 118 + f(420, 3, 1) * 1.5; u = ph - np.floor(ph); du = np.where(u < .68, u / .68, (1 - u) / .32); du = du * du * (3 - 2 * du); amp = 5 + 9 * ss(-.3, .6, f(600, 2, 3)); h += W['沙海'] * (4.5 + du * amp + small * .12)
    dv = np.hypot(x + 2620, z + 2620) + f(260, 4, 2) * 110; cone = 3.5 + 44 * np.exp(-(dv / 400) ** 2) - 20 * np.exp(-(dv / 95) ** 2); stp = 3.4; k = cone / stp + f(50, 3, 4) * .16; fr = k - np.floor(k); te = (np.floor(k) + ss(.72, .98, fr)) * stp; gap = ss(.0, .25, f(110, 3, 5)); h += W['硫泉'] * (te * (1 - gap) + cone * gap + small * .1)
    h += W['黑豆地'] * (5 + f(330, 4, 4) * 3 + small * .35)
    bl = np.maximum(0, f(150, 2, 6)) ; h += W['贝丘'] * (4 + 15 * np.minimum(bl, .9) ** 1.6 + small * .25)
    h += W['草甸'] * (6.5 + f(420, 3, 5) * 6 + f(90, 3, 1) * .9 + small * .15)
    # 旧海岸的崖
    cl = cliff(x, z); cw = cl + f(70, 4, 3) * 16 + f(16, 3, 1) * 3; top = 46 + f(500, 4, 2) * 9 + small * .4; g = .62 * ss(-7, 6, cw) + .38 * ss(12, 26, cw); tal = 9 * ss(-55, -3, cw) * (1 - ss(-6, 4, cw)); h = h * (1 - g) + top * g + tal
    # 正中沿用原来的地形
    e = np.maximum(np.abs(x), np.abs(z)); o = np.zeros(x.shape); k = ss(1080, 655, e)
    if (k > 0).any(): o = centre(np.clip(x, -699, 699), np.clip(z, -699, 699))[0] if False else CEN(x, z)
    h = h * (1 - k) + o * k
    # 裂谷横贯东西
    d, s = seg(x, z, RIFT); d = d + f(22, 4, 2) * 5; w0 = 17 + 7 * np.sin(s / 90) + 3 * np.sin(s / 31); wall = ss(w0 + 5, w0 - 3, d); fl = -13 + f(20, 3, 3) * 1.2 - 3.5 * ss(9, 2, d); ledge = ss(w0 + 1, w0 - 1.5, d + 3.2 * f(12, 2, 4)) * .55 + wall * .45
    fill = np.zeros(x.shape)
    for fx, fz in FILL: fill = np.maximum(fill, ss(80, 42, np.hypot(x - fx, z - fz)))
    cut = h * (1 - ledge) + np.minimum(fl, h) * ledge; soft = h - np.maximum(0, h + 2.6) * ss(58, 6, d); rf = (cut * (1 - fill) + soft * fill); out = 1 - k; h = h * k + rf * out
    h += ss(3560, 4096, e + f(300, 3, 1) * 90) ** 1.5 * (95 + 45 * f(500, 4, 5)); return h, w, cl, ab
def CEN(x, z): return centre(x, z)[0] if (np.maximum(np.abs(x), np.abs(z)).max() < 701) else centre_wide(x, z)
def centre_wide(x, z):
    """中心地形的公式本身能外延，只是 700 米外会起山，这里把那一项减掉"""
    h, rd, *_ = centre(x, z); e = np.maximum(np.abs(x), np.abs(z)); return h - ss(700, 1500, e) * (18 + 26 * fbm(x, z, 700, 4, 5)) * (rd > 40)
GRADE = .15
def road_profiles():
    o = {}
    for n, p in ROADS.items():
        p = np.array(p); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; s = np.arange(0, L[-1], 6.0); X = np.interp(s, L, p[:, 0]); Z = np.interp(s, L, p[:, 1]); b = base(X[None], Z[None])[0][0]
        for q in PLACES.values():
            k = ss(q[2] * 1.3, q[2] * .8, np.hypot(X - q[0], Z - q[1])); b = b * (1 - k) + HEIGHT[q[:2]] * k
        b = np.minimum(b, 60); D = np.abs(s[:, None] - s[None]) * GRADE; g = ((b[None] + D).min(1) + (b[None] - D).max(1)) / 2; g = np.convolve(np.pad(g, 5, 'edge'), np.ones(11) / 11, 'valid'); o[n] = (s, g, np.abs(g - b))
    return o
HEIGHT = {}
def heights():
    for n, q in PLACES.items():
        a = np.linspace(0, 6.28, 40)[None]; r = q[2] * .5; H = base(q[0] + np.cos(a) * r, q[1] + np.sin(a) * r)[0]; HEIGHT[q[:2]] = float(np.median(H))
    HEIGHT[PLACES['沉灯'][:2]] = 3.6; HEIGHT[PLACES['高脚寮'][:2]] = 3.9; HEIGHT[PLACES['白仓'][:2]] = 3.4; HEIGHT[PLACES['旧港'][:2]] = 46.; HEIGHT[PLACES['观潮台'][:2]] = 50.
def full(x, z, prof):
    h, w, cl, ab = base(x, z); e = np.maximum(np.abs(x), np.abs(z)); lim = ss(640, 700, e); rd = np.full(x.shape, 1e9)
    for n, q in PLACES.items():
        d = np.hypot(x - q[0], z - q[1]) + fbm(x, z, 40, 3, 1) * 8
        if d.min() > q[2] + 90: continue
        y = HEIGHT[q[:2]] + fbm(x, z, 24, 3, 5) * .12
        if n == '叠礁寨': y = y + 3.2 * ss(47, 41, d) + 3.2 * ss(25, 20, d)
        if n == '硫场': y = y - 3.4 * ss(30, 20, np.hypot(x - q[0] + 6, z - q[1] + 8))
        k = ss(q[2] + (46 if n not in ('沉灯', '旧港') else 16), q[2], d)
        if n == '旧港': k = k * ss(-6, 4, cl)
        if n == '沉灯': k = k * ss(-88, -70, ab)
        h = h * (1 - k) + y * k
    for n, p in ROADS.items():
        P = np.array(p)
        if x.max() < P[:, 0].min() - 90 or x.min() > P[:, 0].max() + 90 or z.max() < P[:, 1].min() - 90 or z.min() > P[:, 1].max() + 90: continue
        d, s = seg(x, z, p); S, g, dep = prof[n]; dp = np.interp(s, S, dep); k = ss(20 + dp * 1.5, 4.5, d) * lim; h = h * (1 - k) + np.interp(s, S, g) * k; rd = np.minimum(rd, d)
    return h, w, rd, cl
def strip(a):
    i0, i1, step, prof, hh = a; HEIGHT.update(hh); ax = np.arange(-HALF, HALF + 1, step, dtype=float); X, Z = np.meshgrid(ax, ax[i0:i1]); h, w, rd, cl = full(X, Z, prof); return i0, h.astype('f4'), (w.astype('f4') if step >= 4 else None), rd.astype('f4'), cl.astype('f4')
def raster(step):
    heights(); prof = road_profiles(); n = 8192 // step + 1; b = max(16, 1024 // step // 4); jobs = [(i, min(n, i + b), step, prof, HEIGHT) for i in range(0, n, b)]
    with Pool(4) as p: r = sorted(p.imap_unordered(strip, jobs), key=lambda t: t[0])
    return np.vstack([t[1] for t in r]), (np.concatenate([t[2] for t in r], 1) if step >= 4 else None), np.vstack([t[3] for t in r]), np.vstack([t[4] for t in r])
def shade(H, step, C):
    gz, gx = np.gradient(H, step); L = np.clip((1 + gx * .9 + gz * .9) / np.sqrt(1 + gx ** 2 + gz ** 2), .15, 1.7) / 1.5; return np.clip(C * L[..., None], 0, 1)
def maps(H, w, rd, cl, step):
    T = np.array([v[2] for v in BIO.values()]); V = np.array([v[3:] for v in BIO.values()]); a = np.arange(-HALF, HALF + 1, step, dtype=float); X, Z = np.meshgrid(a, a); wl = w.copy(); g = ss(-10, 20, cl); io = BN.index('旧岸'); wl *= 1 - g * .9; wl[io] += g * .9; wl /= wl.sum(0)
    tint = np.tensordot(wl, T, (0, 0)); v = np.tensordot(wl, V, (0, 0)); n1 = fbm(X, Z, 120, 5, 7); n2 = fbm(X, Z, 70, 4, 6)
    sand = np.clip(v[..., 0] * 1.1 - .1 + n1 * .5, 0, 1); coral = np.clip(v[..., 1] * 1.05 + (n2 - .25) * .8 * (.25 + v[..., 1]), 0, 1) * (1 - v[..., 3]); damp = np.clip(v[..., 2] * .9 + ss(1.6, .3, H) * .45 * (1 - v[..., 3]) + ss(-6, -11, H) + n1 * .25 * v[..., 2], 0, 1)
    town = np.zeros(H.shape)
    for q in PLACES.values(): town = np.maximum(town, ss(q[2] * 1.05, q[2] * .6, np.hypot(X - q[0], Z - q[1]) + n2 * 9))
    road = np.maximum(ss(4.6, 1.4, rd + fbm(X, Z, 9, 2, 1) * 1.1), town * (.4 + .4 * ss(-.2, .4, fbm(X, Z, 16, 3, 2)))); mir = np.clip(v[..., 3] * 1.25 - ss(1.05, 1.9, H) * 1.6 - road, 0, 1); tint = tint * (1 + n1[..., None] * .10)
    return tint, sand, coral, damp, road, mir, v[..., 4], wl
if __name__ == '__main__':
    from PIL import Image
    if sys.argv[1] == '预览':
        st = int(sys.argv[3]) if len(sys.argv) > 3 else 8; H, w, rd, cl = raster(st); tint, sand, coral, damp, road, mir, rip, wl = maps(H, w, rd, cl, st)
        C = np.clip(tint * .6, 0, 1); C = C * (1 - .3 * damp[..., None]); C = C * (1 - mir[..., None] * .5) + np.array([.75, .82, .88]) * mir[..., None] * .5; C[H < -12.6] = (.08, .16, .2); C = shade(H, st, C); C[road > .5] *= [1.25, 1.0, .75]
        Image.fromarray((C * 255).astype('u1')).save(sys.argv[2]); gz, gx = np.gradient(H, st); print('高', H.min(), H.max(), '陡坡', (np.hypot(gx, gz) > .85).mean()); print({k: round(v, 1) for k, v in zip(PLACES, HEIGHT.values())})
    if sys.argv[1] == '地形':
        H, _, _, _ = raster(2); u = np.clip((H + ZERO) * Q, 0, 65535).round().astype('<u2'); fold(u.astype('i4'), DATA / 'world_h.bin'); print('高度图', (DATA / 'world_h.bin').stat().st_size >> 10, 'KB')
        np.save('/tmp/claude-0/s/054929613457/scratchpad/w/H.npy', H); H, w, rd, cl = raster(4); tint, sand, coral, damp, road, mir, rip, wl = maps(H, w, rd, cl, 4); I = lambda *c: Image.fromarray((np.clip(np.dstack(c), 0, 1) * 255).astype('u1'))
        I(sand, coral, damp).save(TEX / 'world_a.webp', quality=82, method=6); I(road, mir, rip).save(TEX / 'world_b.webp', quality=86, method=6); I(*[tint[..., i] * .5 for i in range(3)]).resize((1025, 1025), Image.BOX).save(TEX / 'world_t.webp', quality=90, method=6)
        Image.fromarray(wl.argmax(0).astype('u1')[::4, ::4]).save(DATA / 'world_bio.bin', format='PNG', optimize=True); print([(p.name, p.stat().st_size >> 10) for p in (TEX / 'world_a.webp', TEX / 'world_b.webp', TEX / 'world_t.webp', DATA / 'world_bio.bin')])
