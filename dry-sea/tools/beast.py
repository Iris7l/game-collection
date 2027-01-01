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
# 驮甲兽：等足类的大个子，一节一节的背甲，八条短腿，背上可以驮货
def pack(k):
    n = 9
    for i in range(n):
        t = i / (n - 1); y0 = -1.45 + t * 2.9; w = .86 * (1 - abs(t - .46) ** 2.2 * 1.9); h = .80 * (1 - abs(t - .45) ** 2 * 1.7); L = .25
        def f(u, v):
            a = (u - .5) * math.pi * 1.12; e = v - .5; r = 1 + .055 * math.cos(e * math.pi) + .05 * (e > .25); p = Vector((math.sin(a) * w * r, y0 + e * L * 2.0, .10 + math.cos(a) * h * r)); return p * (1 + .035 * mn.noise(p * 3.1 + Vector((i * 3, 0, 0))) + .015 * mn.noise(p * 11))
        nu, nv = 22, 6; P = [[Vector(f(a / nu, b / nv)) for a in range(nu + 1)] for b in range(nv + 1)]
        for b in range(nv):
            for a in range(nu): k.poly((P[b][a], P[b][a + 1], P[b + 1][a + 1], P[b + 1][a]), [(a * .1, b * .08 + i), (a * .1 + .1, b * .08 + i), (a * .1 + .1, b * .08 + .08 + i), (a * .1, b * .08 + .08 + i)], 'chitin', (.97, .45 + .55 * min(1, b / 3), .3 + .3 * mn.noise(P[b][a] * 2)))
        if 0 < i < n - 1: [k.tube([(s * w * .93, y0, -.10), (s * (w + .16), y0 + .07, -.20), (s * (w + .22), y0 + .17, -.24)], .09, 'chitin', n=7, r1=.02, col=S) for s in (-1, 1)]
    blob(k, lambda u, v: Vector((math.sin(u * math.tau) * .66 * math.sin(v * math.pi) ** .7, -.05 - math.cos(u * math.tau) * 1.45 * math.sin(v * math.pi) ** .7, -.08 - (.20 if v < .5 else .80) * math.cos(v * math.pi))), 'chitin', 20, 10, 1)
    blob(k, lambda u, v: Vector((math.sin(u * math.tau) * .46 * math.sin(v * math.pi) ** .6, -1.62 - math.cos(u * math.tau) * .34 * math.sin(v * math.pi) ** .6, .12 - .30 * math.cos(v * math.pi))), 'chitin', 18, 10, 1)
    for s in (-1, 1):
        blob(k, lambda u, v: Vector((s * .33 + .085 * math.sin(u * math.tau) * math.sin(v * math.pi), -1.83 + .07 * math.cos(u * math.tau) * math.sin(v * math.pi), .24 - .07 * math.cos(v * math.pi))), 'eye_black', 10, 6)
        k.tube([(s * .18, -1.88, .15), (s * .40, -2.35, .34), (s * .62, -2.95, .18), (s * .70, -3.25, .02)], .035, 'chitin', n=6, r1=.006, col=S); k.tube([(s * .10, -1.90, .02), (s * .16, -2.08, -.10), (s * .08, -2.16, -.24)], .05, 'chitin', n=6, r1=.015, col=S)
        k.tube([(s * .22, 1.42, .0), (s * .38, 1.85, -.05), (s * .42, 2.15, -.16)], .07, 'chitin', n=6, r1=.015, col=S)
def load(k):
    for s in (-1, 1):
        for j, (y, c) in enumerate(((-.55, 'canvas_red'), (.25, 'plank'), (.75, 'canvas_red'))):
            z = .30
            if c == 'plank': k.box(s * 1.02, y, z - .22, .34, .62, .46, 'plank')
            else: blob(k, lambda u, v: Vector((s * 1.02 + .24 * math.sin(u * math.tau) * math.sin(v * math.pi) ** .5, y + .30 * math.cos(u * math.tau) * math.sin(v * math.pi) ** .5, z - .28 * math.cos(v * math.pi) + .02 * math.sin(u * 19))), c, 14, 8, 1)
    for y in (-.62, .02, .66): k.tube([(s * .98 * math.sin(a), y, .12 + .98 * math.cos(a)) for s in (1,) for a in [x / 12 * 3.3 - 1.65 for x in range(13)]], .03, 'plank', n=5, col=S)
    for a in range(3): k.tube([(-.42, -.5 + a * .5, 1.05), (.42, -.5 + a * .5, 1.05)], .15, 'canvas_red' if a % 2 else 'plank', n=9, cap=True, col=S)
go('驮身', pack); go('驮货', load); go('驮腿一', leg(.42, .11, .08, 1)); go('驮腿二', leg(.62, .075, .02, 2))
# 旱鳅：会上岸的鱼，前鳍撑地，尾巴甩着往前窜。分四段
def eel(i):
    Y = [(-.62, -.16), (-.18, .24), (.22, .62), (.60, 1.12)][i]
    def prof(y):
        t = (y + .62) / 1.74; w = .215 * max(0, 1 - t) ** .75 * min(1, .55 + t * 5) + .012; return w, w * (1.02 - .1 * t) + .02
    def fn(k):
        def f(u, v):
            y = Y[0] + (Y[1] - Y[0]) * v; w, h = prof(y); a = u * math.tau; e = 1
            if i == 0 and v < .18: e = (v / .18) ** .5
            p = Vector((math.sin(a) * w * e * (1.08 if math.cos(a) < 0 else .92), y, math.cos(a) * h * e)); return p + Vector((math.sin(a), 0, math.cos(a))) * .012 * mn.noise(p * 16)
        blob(k, f, 'chitin', 20, 9, .6)
        fin = lambda A, B, C, D, m=8: [k.poly((A.lerp(B, j / m), A.lerp(B, (j + 1) / m), D.lerp(C, (j + 1) / m), D.lerp(C, j / m)), [(0, j / m), (0, (j + 1) / m), (.3, (j + 1) / m), (.3, j / m)], 'canvas_red', (.5, .6 + .4 * (j % 2), .3)) for j in range(m)]
        if i == 0:
            for s in (-1, 1):
                blob(k, lambda u, v: Vector((s * .105 + .068 * math.sin(u * math.tau) * math.sin(v * math.pi), -.44 + .068 * math.cos(u * math.tau) * math.sin(v * math.pi), .205 - .068 * math.cos(v * math.pi))), 'chitin', 12, 8, .3); blob(k, lambda u, v: Vector((s * .148 + .036 * math.sin(u * math.tau) * math.sin(v * math.pi), -.465 + .042 * math.cos(u * math.tau) * math.sin(v * math.pi), .222 - .042 * math.cos(v * math.pi))), 'eye_black', 10, 6, .3)
                for j in range(5): k.tube([(s * (.03 + j * .03), -.615 + j * .022, -.02), (s * (.03 + j * .03), -.63 + j * .022, -.075)], .011, 'plank', n=4, r1=.001, col=S)
        if i in (1, 2): fin(Vector((0, Y[0], prof(Y[0])[1] - .01)), Vector((0, Y[1], prof(Y[1])[1] - .01)), Vector((0, Y[1] + .10, prof(Y[1])[1] + (.20 if i == 1 else .05))), Vector((0, Y[0] + .06, prof(Y[0])[1] + (.16 if i == 1 else .18))))
        if i == 3: fin(Vector((0, .78, .09)), Vector((0, 1.10, .02)), Vector((0, 1.36, .20)), Vector((0, .98, .22))); fin(Vector((0, .78, -.09)), Vector((0, 1.10, -.02)), Vector((0, 1.36, .20)), Vector((0, .98, -.16)))
    return fn
for i in range(4): go(f'鳅{i}', eel(i), i + 3)
def paw(k):
    k.tube([(0, 0, 0), (0, .02, .16), (0, .05, .30)], .062, 'chitin', n=8, r1=.045, col=S)
    for j in range(5): a = (j - 2) * .33; k.tube([(0, .05, .29), (math.sin(a) * .16, .05 - .02, .29 + math.cos(a) * .15), (math.sin(a) * .22, .05, .29 + math.cos(a) * .20)], .018, 'chitin', n=5, r1=.006, col=S)
    for j in range(4): a, b = (j - 2) * .33, (j - 1) * .33; k.poly([(0, .05, .29), (math.sin(a) * .20, .05, .29 + math.cos(a) * .18), (math.sin(b) * .20, .05, .29 + math.cos(b) * .18)], [(0, 0), (.2, 0), (.2, .2)], 'canvas_red', S)
go('鳅鳍', paw)
if len(sys.argv) > 2:   # 预览
    import mathutils; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x, sc.render.resolution_y = 1300, 620
    for o in list(bpy.data.objects):
        if not o.name.startswith(('驮', '鳅')): o.hide_render = True; continue
        for m in o.data.materials: m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = {'chitin': (.35, .27, .2, 1), 'eye_black': (0, 0, 0, 1), 'canvas_red': (.5, .12, .07, 1), 'plank': (.35, .25, .15, 1)}.get(m.name, (.5, .5, .5, 1))
        if o.name.startswith('鳅'): o.location = (3.2, 0, .25) if o.name != '鳅鳍' else (4.3, 0, .1)
        elif o.name.startswith('驮腿'): o.location = (-2.4 - .5 * (o.name == '驮腿二'), 0, 0)
        else: o.location = (0, 0, .7)
    L = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); L.data.energy = 4; L.rotation_euler = (.7, .3, .5); bpy.context.collection.objects.link(L); W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.6, .65, .7, 1)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(c); c.location = (3.6, -7.2, 3.6); c.rotation_euler = (mathutils.Vector((.9, 0, .5)) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 45; sc.camera = c; sc.render.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)
export(sys.argv[1])
