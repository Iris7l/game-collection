"""第一块区域的地形。输出近景 1 米精度高度与地表分布，以及 8 公里远景。坐标：x 向东，z 向南，原点在区域中心。"""
import numpy as np, sys, pathlib
from scipy.ndimage import gaussian_filter, map_coordinates
OUT = pathlib.Path(__file__).parent.parent / 'game/data'
rng = np.random.default_rng(41)
G = rng.normal(size=(8, 256, 256))
def noise(x, z, s, k=0):
    """周期值噪声，三次插值"""
    a = np.stack([(z / s) % 256, (x / s) % 256]); return map_coordinates(G[k % 8], a, order=3, mode='grid-wrap') * .55
def fbm(x, z, s, o=5, k=0):
    return sum(noise(x + 37 * i, z - 91 * i, s / 2 ** i, k + i) * .5 ** i for i in range(o))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(x, z, pts):
    """到折线的距离，以及沿线位置"""
    d = np.full(x.shape, 1e9); s = np.zeros(x.shape); L = 0
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]):
        vx, vz = bx - ax, bz - az; l = np.hypot(vx, vz); t = np.clip(((x - ax) * vx + (z - az) * vz) / l ** 2, 0, 1)
        q = np.hypot(x - ax - t * vx, z - az - t * vz); m = q < d; d[m] = q[m]; s[m] = L + t[m] * l; L += l
    return d, s
def curve(p, n=14):
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            o.append(.5 * ((2 * q[i]) + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t ** 2 + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3))
    return o + [tuple(p[-1])]
RIFT = curve([(4200, -900), (1400, -420), (640, -90), (400, 30), (250, 60), (120, 170), (40, 300), (-120, 400), (-230, 520), (-300, 700), (-900, 1500), (-2500, 4200)])
ROADS = [curve(p) for p in ([(-60, 30), (40, 60), (105, 62), (143, 80), (154, 104), (157, 132), (160, 160), (215, 195), (300, 250), (320, 330)],        # 城 — 裂谷桥 — 灯塔废墟
                            [(40, 60), (120, -60), (240, -150), (330, -240), (400, -330)],                      # 城 — 拆船帮
                            [(-60, 30), (-200, 90), (-330, 110), (-470, 60), (-640, 40)],                       # 往西商路
                            [(150, 40), (300, -40), (460, -130), (640, -190)])]                                 # 往东商路
SHIP = ((-255, -120), (45, -60))   # 船首、船尾
CAMP, RUIN = (410, -350), (320, 350)
def ground(x, z):
    h = 2.2 + fbm(x, z, 260, 5, 0) * 1.5 + fbm(x, z, 38, 3, 2) * .22
    # 珊瑚台地：几层台阶，边缘陡
    m = fbm(x, z, 420, 5, 1) + .9 * ss(120, 520, -z) * ss(-900, -100, -x * .6 - 300 + 0 * x) + 1.15 * ss(180, 620, z - .3 * x) + .8 * ss(330, 640, -x) - .55
    wob = fbm(x, z, 60, 4, 3) * .16
    for lo, up in ((.35, 8), (.75, 9), (1.2, 12)):
        h += up * ss(lo, lo + .1, m + wob) * (1 + .1 * fbm(x, z, 30, 3, 4))
    # 东南低洼盆地
    bd = np.hypot((x - 330) / 1.35, z - 175); h -= 2.6 * ss(190, 60, bd)
    # 平整：城、营地、废墟、道路
    ds, _ = seg(x, z, SHIP)
    def flat(h, d, r0, r1, y): k = ss(r1, r0, d); return h * (1 - k) + (y + fbm(x, z, 24, 3, 5) * .12) * k
    h = flat(h, np.minimum(ds, np.hypot((x + 70) / 1.5, z + 0)), 105, 190, 3.6)
    h = flat(h, np.hypot(x - CAMP[0], z - CAMP[1]), 62, 120, 4.2); h = flat(h, np.hypot(x - RUIN[0], z - RUIN[1]), 40, 95, 5.0)
    rd = np.full(x.shape, 1e9)
    for r in ROADS: rd = np.minimum(rd, seg(x, z, r)[0])
    soft = 2.6 + fbm(x, z, 300, 3, 6) * .7; k = ss(26, 5, rd); h = h * (1 - k) + np.minimum(h, soft + 2) * k
    # 船身压出的盐堆
    side = ss(30, 4, ds); h += side * 2.2 * (1 + .5 * fbm(x, z, 14, 3, 7))
    # 裂谷
    d, s = seg(x, z, RIFT); d = d + fbm(x, z, 22, 4, 2) * 5
    w = 17 + 7 * np.sin(s / 90) + 3 * np.sin(s / 31)
    wall = ss(w + 5, w - 3, d); floor = -13 + fbm(x, z, 20, 3, 3) * 1.2 - 3.5 * ss(9, 2, d)
    ledge = ss(w + 1, w - 1.5, d + 3.2 * fbm(x, z, 12, 2, 4)) * .55 + wall * .45
    h = h * (1 - ledge) + floor * ledge
    # 两处可以走下去的斜坡
    for (ax, az), (bx, bz) in (((95, 105), (128, 160)), ((470, 20), (425, 8))):
        q, t = seg(x, z, [(ax, az), (bx, bz)]); L = np.hypot(bx - ax, bz - az); k = ss(8, 4.5, q); h = h * (1 - k) + (2.4 + (-11.5 - 2.4) * np.clip(t / L, 0, 1) ** .9) * k * 1.0
    # 远处边缘起山
    e = np.maximum(np.abs(x), np.abs(z)); h += ss(700, 1500, e) * (18 + 26 * fbm(x, z, 700, 4, 5)) * (rd > 40)
    return h, rd, d - w, m + wob, bd
if __name__ == '__main__':
    n = 1281; a = np.linspace(-640, 640, n); X, Z = np.meshgrid(a, a); H, rd, rift, m, bd = ground(X, Z)
    gx, gz = np.gradient(H)[::-1]; sl = np.hypot(gx, gz)
    rock = ss(.55, 1.1, gaussian_filter(sl, .7)); plate = ss(.33, .45, m)
    coral = np.clip(plate * .8 + ss(26, 4, rift) * .7 + (fbm(X, Z, 70, 4, 6) - .55) * 1.2, 0, 1)
    sand = np.clip(ss(.1, .8, fbm(X, Z, 120, 5, 7) + .35 * ss(3, 1, H)) * .85, 0, 1)
    damp = np.clip(np.maximum(ss(1.6, .3, H) * .8, ss(-8, -12, H)), 0, 1); road = ss(4.2, 1.2, rd + fbm(X, Z, 9, 2, 1) * 1.1)
    town = ss(1.12, .8, np.hypot((X + 74) / 92, (Z + 12) / 58)); road = np.maximum(road, town * (.45 + .5 * ss(-.2, .4, fbm(X, Z, 16, 3, 2))))
    from PIL import Image
    (np.round(H * 256) / 256).astype('<f4').tofile(OUT / 'height.bin')   # 取整到四毫米，压缩后小得多
    Image.fromarray((np.stack([sand, coral, rock, damp], -1) * 255).astype('u1')).save(OUT.parent / 'tex/splat.png'); Image.fromarray((road * 255).astype('u1')).save(OUT.parent / 'tex/road.png')
    b = np.linspace(-4096, 4096, 1025); H2 = ground(*np.meshgrid(b, b))[0];
    print('高度', H.min().round(1), H.max().round(1), '城', H[640 + 20, 640 - 70].round(2), '坡度>45度占比', (sl > 1).mean().round(3))
    L = np.clip((1 + gx * .7 + gz * .7) / np.sqrt(1 + sl ** 2), 0, 1.6) / 1.6; C = np.stack([L * 255] * 3, -1); C[..., 0] *= 1 - .3 * damp; C[road > .5] *= [1, .75, .5]; C[H < 0] *= [.5, .7, 1]
    Image.fromarray(C.clip(0, 255).astype('u1')).save(sys.argv[1])
