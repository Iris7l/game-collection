"""各地貌的植被与石头：珊瑚树、扇珊瑚、海藻秆、硫柱、枯树、大贝壳。"""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import noise as mn
reset(); V = Vector; T = math.tau
def out(name, v, f, m):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.materials.append(mat(m)); me.validate(); me.shade_smooth(); me.uv_layers.new(name='UVMap'); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
def tube(v, f, pts, rad, n, rough=.18, fr=1.2):
    b0 = len(v); u = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); u = t.orthogonal() if u is None else u - t * u.dot(t); u.normalize(); w = t.cross(u)
        for k in range(n): d = u * math.cos(k * T / n) + w * math.sin(k * T / n); q = p + d * rad[i]; v.append(p + d * rad[i] * (1 + rough * mn.noise(q * fr) * 2))
    for i in range(len(pts) - 1):
        for k in range(n): a = b0 + i * n + k; c = b0 + i * n + (k + 1) % n; f.append((a, c, c + n, a + n))
    v.append(pts[-1] + (pts[-1] - pts[-2]).normalized() * rad[-1] * .8); e = len(v) - 1; l = b0 + (len(pts) - 1) * n; [f.append((l + k, l + (k + 1) % n, e)) for k in range(n)]
def ctree(name, sd, H, R, spread, plates):
    """珊瑚树：粗干分杈，顶上摊开成一层层的盘"""
    r = random.Random(sd); v = []; f = []
    def plate(c, q):
        n = 20; b = len(v); el = r.uniform(.75, 1.1); ph = r.uniform(0, 6); rr = lambda k, s: q * s * (1 + .16 * math.sin(k * T / n * 3 + ph) + .10 * mn.noise(V((k * 1.3, sd, q))) * 2)
        for s, z in ((.16, -.30 * q), (.62, -.10 * q), (1.0, .05 * q), (.97, .11 * q), (.55, .03 * q)):
            for k in range(n): a = k * T / n; v.append(c + V((math.cos(a) * rr(k, s), math.sin(a) * rr(k, s) * el, z + (.05 * q * math.sin(k * 2.3 + ph) if s > .9 else 0))))
        for i in range(4): [f.append((b + i * n + k, b + i * n + (k + 1) % n, b + i * n + n + (k + 1) % n, b + i * n + n + k)) for k in range(n)]
        v.append(c + V((0, 0, .0))); e = len(v) - 1; [f.append((b + 4 * n + k, b + 4 * n + (k + 1) % n, e)) for k in range(n)]
    def grow(p, d, L, rad, dep):
        pts = [p]; dd = d
        for i in range(4): dd = (dd + V((r.uniform(-.25, .25), r.uniform(-.25, .25), .22))).normalized(); pts.append(pts[-1] + dd * L / 4)
        tube(v, f, pts, [rad * (1 - .09 * i) for i in range(5)], 9 if dep > 1 else 6, .2, 1.4 / max(.2, rad))
        if dep == 0:
            if plates: plate(pts[-1], r.uniform(.8, 1.25) * plates)
            return
        for i in range(r.choice((2, 3, 3))): a = r.uniform(0, T); grow(pts[-1] - dd * rad * .5, (dd + V((math.cos(a), math.sin(a), r.uniform(0, .35))) * spread).normalized(), L * r.uniform(.55, .8), rad * .66, dep - 1)
    tube(v, f, [V((0, 0, -.8)), V((0, 0, .3)), V((0, 0, .9))], [R * 1.7, R * 1.35, R], 11, .3, .8); grow(V((0, 0, .5)), V((r.uniform(-.15, .15), r.uniform(-.15, .15), 1)), H * .42, R, 2); out(name, v, f, 'coral')
ctree('ctree0', 1, 11, .75, .85, 1.7); ctree('ctree1', 2, 15, 1.0, .75, 2.2); ctree('ctree2', 5, 8, .55, .95, 1.4); ctree('ctree3', 8, 9, .5, .8, 0)
def fan(name, sd, H):
    r = random.Random(sd); v = []; f = []
    def go(p, a, L, rad, dep):
        q = p + V((math.sin(a) * L, r.uniform(-.06, .06) * L, math.cos(a) * L)); m = p.lerp(q, .5) + V((0, r.uniform(-.05, .05), 0)); tube(v, f, [p, m, q], [rad, rad * .9, rad * .8], 5, .15, 6)
        if dep: [go(q, a + s * r.uniform(.22, .5), L * r.uniform(.72, .9), rad * .72, dep - 1) for s in (-1, 1)]
    for s in (-.35, .1, .5): go(V((s * .3, 0, -.2)), s, H * .27, H * .028, 4)
    out(name, v, f, 'coral')
fan('fan0', 3, 2.6); fan('fan1', 4, 4.2)
def kelp(name, sd, n, H):
    r = random.Random(sd); v = []; f = []
    for i in range(n):
        a = r.uniform(0, T); q = r.random() ** .6 * 1.3; p = V((math.cos(a) * q, math.sin(a) * q, -.1)); h = H * r.uniform(.55, 1.1); b = V((r.uniform(-.3, .3), r.uniform(-.3, .3), 0)); pts = [p + V((0, 0, h * k / 4)) + b * (k / 4) ** 2 * h * .7 for k in range(5)]; tube(v, f, pts, [.03, .028, .024, .018, .01], 4, 0)
        for k in range(1, 5):   # 干叶子，耷拉着
            for s in (-1, 1):
                w = r.uniform(0, T); d = V((math.cos(w), math.sin(w), 0)); L = r.uniform(.25, .55) * H * .35; c = pts[k]; n0 = V((-d.y, d.x, 0)) * .05 * (1 + H * .25); m = c + d * L * .6 + V((0, 0, .02)); e = c + d * L + V((0, 0, -L * .75)); z = len(v); v += [c, m + n0, m - n0, e]; f += [(z, z + 1, z + 2), (z + 1, z + 3, z + 2)]
    out(name, v, f, 'kelp')
kelp('kelp0', 1, 9, 1.0); kelp('kelp1', 2, 12, 1.6); kelp('kelp2', 3, 7, 2.8)
def chim(name, sd, H, R):
    v = []; f = []; r = random.Random(sd); n = 18; m = 16
    for j in range(m + 1):
        u = j / m
        for i in range(n): a = i * T / n; q = R * (1.6 * math.exp(-u * 4) + .55 + .10 * math.sin(u * 22 + sd) + .22 * mn.noise(V((math.cos(a) * 1.6, math.sin(a) * 1.6, u * 5 + sd)))); q *= 1 if j < m else .55; v.append(V((math.cos(a) * q + u * u * R * .5, math.sin(a) * q, u * H - .4 + (.18 * H * mn.noise(V((math.cos(a) * 2, math.sin(a) * 2, sd))) if j > m - 3 else 0))))
    for j in range(m): [f.append((j * n + i, j * n + (i + 1) % n, j * n + n + (i + 1) % n, j * n + n + i)) for i in range(n)]
    v.append(V((R * .5, 0, H - .8 - H * .1))); [f.append((m * n + i, m * n + (i + 1) % n, len(v) - 1)) for i in range(n)]; out(name, v, f, 'rock')
chim('chim0', 1, 3.2, .9); chim('chim1', 2, 5.5, 1.2); chim('chim2', 3, 1.5, 1.1)
def dead(name, sd, H):
    r = random.Random(sd); v = []; f = []
    def go(p, d, L, rad, dep):
        pts = [p]; dd = d
        for i in range(4): dd = (dd + V((r.uniform(-.35, .35), r.uniform(-.35, .35), .1))).normalized(); pts.append(pts[-1] + dd * L / 4)
        tube(v, f, pts, [rad * (1 - .13 * i) for i in range(5)], 7 if dep > 1 else 4, .12, 3)
        if dep:
            for i in range(3): a = r.uniform(0, T); s = pts[2 + i % 3]; go(s, (dd * .5 + V((math.cos(a), math.sin(a), r.uniform(0, .7)))).normalized(), L * r.uniform(.5, .75), rad * .5, dep - 1)
    go(V((0, 0, -.3)), V((.1, 0, 1)), H * .5, H * .035, 3); out(name, v, f, 'dead')
dead('dead0', 1, 6); dead('dead1', 6, 8)
def shell(name, sd, R, half=False):
    v = []; f = []; n = 28; m = 9
    for k in (0, 1):
        for j in range(m + 1):
            for i in range(n + 1):
                a = math.pi * (.08 + .84 * i / n); q = R * j / m; z = R * .42 * math.sin(math.pi * min(1, j / m * .82 + .05)) * (1 - (2 * i / n - 1) ** 2 * .6) + (.05 if i % 2 else -.03) * R * j / m - .05 * k * R; v.append(V((math.cos(a) * q * 1.12, math.sin(a) * q - R * .5, z)))
    w = n + 1; s = (m + 1) * w
    for j in range(m):
        for i in range(n): a = j * w + i; f.append((a, a + w, a + w + 1, a + 1)); f.append((s + a, s + a + 1, s + a + w + 1, s + a + w))
    M = Matrix.Rotation(.5 if half else -.08, 4, 'X'); out(name, [M @ p + V((0, 0, -.05)) for p in v], f, 'shellrock')
shell('shell0', 1, .5); shell('shell1', 2, 1.6, True); shell('shell2', 3, .28)
def nodl(name, sd, n, R):
    r = random.Random(sd); v = []; f = []
    for i in range(n):
        a = r.uniform(0, T); q = r.random() ** .6 * R; c = V((math.cos(a) * q, math.sin(a) * q, 0)); s = r.uniform(.07, .24); b = len(v); N = 8; M = 5
        for j in range(M + 1):
            for k in range(N): t = math.pi * j / M; d = V((math.sin(t) * math.cos(k * T / N), math.sin(t) * math.sin(k * T / N), math.cos(t) * .75)); v.append(c + d * s * (1 + .3 * mn.noise(d * 2.5 + V((i, sd, 0)))) + V((0, 0, s * .4)))
        for j in range(M): [f.append((b + j * N + k, b + j * N + N + k, b + j * N + N + (k + 1) % N, b + j * N + (k + 1) % N)) for k in range(N)]
    out(name, v, f, 'nodrock')
nodl('nod0', 1, 14, 1.0); nodl('nod1', 2, 22, 1.7)
print({o.name: len(o.data.polygons) for o in bpy.data.objects}); export(sys.argv[1])
