"""背船蟹（大兽）与盐虱（猎物）。各部件原点在关节处，动作由游戏里的脚步逻辑驱动。前方为 -y。"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import noise as mn
reset()
def blob(k, f, m, nu=28, nv=16, uvs=2.0, col=None):
    """f(经, 纬) 返回点；经 0..1 绕一圈，纬 0..1 从底到顶"""
    P = [[Vector(f(i / nu, j / nv)) for i in range(nu)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu): n = (i + 1) % nu; k.poly((P[j][i], P[j][n], P[j + 1][n], P[j + 1][i]), [(i / nu * uvs, j / nv * uvs), ((i + 1) / nu * uvs, j / nv * uvs), ((i + 1) / nu * uvs, (j + 1) / nv * uvs), (i / nu * uvs, (j + 1) / nv * uvs)], m, col or [(.97, .55 + .45 * jj / nv, .25 + .5 * max(0, mn.noise(P[jj][ii] * 1.7))) for jj, ii in ((j, i), (j, n), (j + 1, n), (j + 1, i))])
S = (.97, 1, .4)
def carapace(k):
    def f(u, v):
        a = u * math.tau; t = (v - .5) * math.pi; c = max(0, math.cos(t)) ** .62; x = math.sin(a) * 1.55 * c * (1 + .12 * math.cos(a)); y = -math.cos(a) * 1.25 * c; z = math.sin(t) * (.62 if t > 0 else .40); p = Vector((x, y, z)); r = .10 * mn.noise(p * 2.2) + .045 * mn.noise(p * 6) + .10 * max(0, mn.noise(p * 3.4 + Vector((7, 0, 0))) - .25) * (z > 0); return p * (1 + r)
    blob(k, f, 'chitin', 44, 22, 3)
    for i in range(11): a = (i / 10 - .5) * 2.5; p = Vector((math.sin(a) * 1.62, -math.cos(a) * 1.28, .08)); d = Vector((math.sin(a), -math.cos(a), .25)); k.tube([p, p + d * .16, p + d * .30], .085, 'chitin', n=7, r1=.012, col=S)
    for s in (-1, 1): k.tube([(s * .30, -1.12, .18), (s * .34, -1.34, .34), (s * .36, -1.40, .46)], .055, 'chitin', n=8, col=S); blob(k, lambda u, v: Vector((s * .365 + .075 * math.sin(u * math.tau) * math.sin(v * math.pi), -1.42 + .075 * math.cos(u * math.tau) * math.sin(v * math.pi), .52 - .085 * math.cos(v * math.pi))), 'eye_black', 10, 6); k.tube([(s * .12, -1.2, .02), (s * .22, -1.55, .05), (s * .12, -1.75, -.16), (s * .05, -1.70, -.30)], .07, 'chitin', n=7, r1=.02, col=S); k.tube([(s * .2, -1.2, .16), (s * .5, -2.0, .5), (s * .95, -2.7, .35)], .022, 'chitin', n=5, r1=.004, col=S)
def house(k):
    """驮在背上的半截渔船"""
    n = 11; m = 9; r = random.Random(4); R = []
    for i in range(n + 1):
        u = i / n; w = 1.25 * (1 - (abs(u - .42) / .62) ** 2.4) ** .5 if abs(u - .42) < .62 else .05; w = max(w, .10); row = []
        for j in range(m + 1): t = (j / m - .5) * math.pi; row.append(Vector((math.sin(t) * w, -1.5 + u * 4.0, .15 + 1.0 * (1 - math.cos(t)) ** 1.3 * .75 + .45 * max(0, u - .55) ** 1.5 + (1 - math.cos(t)) * .25)))
        R.append(row)
    # 倒扣：船底朝天
    T = lambda p: Vector((p.x, p.y, 1.95 - p.z))
    for i in range(n):
        for j in range(m):
            if r.random() < .10 and 0 < j < m - 1: continue
            k.quad(T(R[i][j]), T(R[i + 1][j]), T(R[i + 1][j + 1]), T(R[i][j + 1]), 'painted' if (j + i) % 5 else 'rust', (.97, .8, r.random()), (i * .37, j * .3))
    for i in range(0, n + 1, 2): k.tube([T(p) * 1.0 for p in R[i]], .045, 'rust', n=5, col=S)
    k.tube([T(R[i][m // 2]) + Vector((0, 0, .04)) for i in range(n + 1)], .07, 'rust', n=6, col=S)
    for _ in range(26): i = r.randrange(1, n); j = r.randrange(1, m); p = T(R[i][j]); k.tube([p, p + Vector((r.uniform(-.1, .1), r.uniform(-.1, .1), .16))], r.uniform(.05, .11), 'coral', n=6, r1=.03, col=S)
    k.tube([T(R[3][m // 2]), T(R[3][m // 2]) + Vector((.1, .1, 1.5))], .05, 'plank', n=6, col=S); k.drape((.05, -.40, 3.1), (.05, .75, 3.0), .9, 'canvas_red', rag=.5)
def leg(L, r0, r1, spikes=0):
    def fn(k):
        def f(u, v):
            a = u * math.tau; z = v * L; r = r0 + (r1 - r0) * v + .10 * r0 * math.sin(v * 9) + (.25 * r0 if v < .12 else 0); p = Vector((math.cos(a) * r * .72, math.sin(a) * r, z)); return p * 1.0 + Vector((math.cos(a), math.sin(a), 0)) * .035 * mn.noise(p * 5 + Vector((r0 * 40, 0, 0)))
        blob(k, f, 'chitin', 10, 9, 1)
        for i in range(spikes): z = L * (.2 + .7 * i / spikes); k.tube([(0, r0 * .6, z), (0, r0 * .6 + .09, z + .06)], .03, 'chitin', n=5, r1=.004, col=S)
    return fn
def claw(sc):
    def fn(k):
        for low in (0, 1):
            def f(u, v):
                a = u * math.tau; z = v * 1.35 * sc; w = (.36 * (1 - v) ** .55 + .03) * sc * (1 if low else .8); w *= (.55 + .45 * min(1, v * 5)); cy = (-.20 if low else .16) * sc + (.32 if low else -.30) * sc * v ** 2.2; p = Vector((math.cos(a) * w * .62, cy + math.sin(a) * w * .62, z)); return p + Vector((math.cos(a), math.sin(a), 0)) * .05 * mn.noise(p * 4)
            blob(k, f, 'chitin', 12, 11, 1)
        for i in range(6): z = (.45 + i * .13) * sc; k.tube([(0, -.06 * sc, z), (0, .05 * sc, z)], .045 * sc, 'chitin', n=5, r1=.01, col=S)
    return fn
def go(n, fn, seed=1): k = Kit(seed); fn(k); o = k.obj(n, ('hull', 'chitin', 'eye_black')); return o
go('蟹身', carapace); go('蟹壳', house); go('蟹腿一', leg(1.25, .24, .15, 3)); go('蟹腿二', leg(1.75, .16, .025, 4)); go('蟹臂', leg(1.05, .24, .22)); go('大螯', claw(1.25)); go('小螯', claw(.85))
def seg(i):
    def fn(k):
        w = [.20, .27, .30, .29, .25, .17][i]
        def f(u, v): a = u * math.tau; t = (v - .3) * math.pi * .72; c = max(0, math.cos(t)); p = Vector((math.sin(a) * w * c, -math.cos(a) * .115 * (.6 + .5 * c), .19 * math.sin(t) * (w / .3) + .02)); return p * (1 + .10 * mn.noise(p * 14))
        blob(k, f, 'chitin', 18, 8, .5); [k.tube([(s * w * .6, 0, 0), (s * w * 1.15, 0, .02), (s * w * 1.35, 0, -.13)], .018, 'chitin', n=5, r1=.005, col=S) for s in (-1, 1)]
        if i == 0: [k.tube([(s * .07, -.09, .06), (s * .16, -.30, .14), (s * .30, -.42, .10)], .010, 'chitin', n=4, r1=.002, col=S) for s in (-1, 1)]; [k.tube([(s * .10, -.08, .07), (s * .12, -.11, .09)], .02, 'eye_black', n=6, cap=True) for s in (-1, 1)]
    return fn
for i in range(6): go(f'虱{i}', seg(i), i + 2)
export(sys.argv[1])
