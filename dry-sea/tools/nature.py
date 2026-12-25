"""海蚀柱、死珊瑚、盐堆。平滑网格，石质与积盐由着色器完成。"""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import noise as mn
reset()
def smooth(name, v, f, m, angle=1.0):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(mat(m)); me.validate(); me.shade_smooth(); me.uv_layers.new(name='UVMap'); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def fb(p, s, o=4):
    return sum(mn.noise(Vector(p) / s * 2 ** i) * .5 ** i for i in range(o))
def stack(name, H, R, seed, arch=False, n=72, m=90):
    r = random.Random(seed); o = Vector((seed * 13.1, seed * 7.7, 0)); lean = Vector((r.uniform(-.12, .12), r.uniform(-.12, .12), 0)); v = []; f = []
    lay = [r.uniform(-1, 1) for _ in range(60)]
    for j in range(m + 1):
        u = j / m; z = H * u; prof = 1.55 * math.exp(-u * 7) + .82 - .22 * u + .16 * math.sin(u * 5 + seed) + .10 * lay[int(u * 34)] + .05 * lay[int(u * 59)]
        prof *= 1 if u < .93 else max(.0, 1 - ((u - .93) / .07) ** 2.2) ** .5
        for i in range(n):
            a = i / n * math.tau; d = Vector((math.cos(a), math.sin(a) * .78, 0)); q = d * R * prof + lean * z
            k = fb((d.x * R + o.x, d.y * R + o.y, z * .8), R * .9, 3) * .55 + fb((d.x * R + o.x, d.y * R, z * .28), R * .22, 3) * .22 - abs(fb((d.x * R * 1.2 + o.x, d.y * R * 1.2, z * .12), R * .5, 2)) * .5
            p = q + d * R * prof * k; p.z = z - (2 if j == 0 else 0) + fb((p.x, p.y, 3 + seed), R * .5, 2) * (H * .04 if u > .9 else 0); v.append(tuple(p))
    for j in range(m):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    f.append(tuple(m * n + i for i in range(n))); return smooth(name, v, f, 'rock')
for i, (H, R) in enumerate(((62, 13), (46, 9), (34, 11), (80, 17), (22, 6))): stack(f'stack{i}', H, R, i + 3)
def coral(name, seed, size=1.6, kind='horn'):
    r = random.Random(seed); v = []; f = []
    def tube(a, b, ra, rb, n):
        t = (b - a).normalized(); u = t.orthogonal().normalized(); w = t.cross(u); base = len(v); segs = 3
        for s in range(segs + 1):
            c = a.lerp(b, s / segs); rr = ra + (rb - ra) * s / segs
            for i in range(n): d = u * math.cos(i * math.tau / n) + w * math.sin(i * math.tau / n); q = c + d * rr * (1 + .55 * mn.noise((c + d * rr) * 14)); v.append(tuple(q))
        for s in range(segs):
            for i in range(n): p = base + s * n + i; q = base + s * n + (i + 1) % n; f.append((p, q, q + n, p + n))
        tip = len(v); v.append(tuple(b + t * rb * .9)); [f.append((base + segs * n + i, base + segs * n + (i + 1) % n, tip)) for i in range(n)]
    def grow(p, d, rad, L, depth):
        q = p + d * L; tube(p, q, rad, rad * .78, 6 if depth > 1 else 5)
        if depth == 0: return
        for _ in range(r.choice((2, 2, 3))):
            e = (d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.25, .7))) * .85).normalized(); grow(q - d * rad * .4, e, rad * .72, L * r.uniform(.6, .92), depth - 1)
    if kind == 'horn':
        for _ in range(9): a = r.uniform(0, math.tau); q = r.uniform(0, size * .5); grow(Vector((math.cos(a) * q, math.sin(a) * q, -.12)), Vector((math.cos(a) * .7, math.sin(a) * .7, r.uniform(.6, 1.3))).normalized(), size * r.uniform(.05, .075), size * r.uniform(.2, .32), 3)
    elif kind == 'tuft':
        for _ in range(5): a = r.uniform(0, math.tau); q = r.uniform(0, size * .4); grow(Vector((math.cos(a) * q, math.sin(a) * q, -.06)), Vector((math.cos(a), math.sin(a), 1.1)).normalized(), size * .07, size * .26, 1)
    else:   # 脑珊瑚丘
        n, m = 26, 12
        for j in range(m + 1):
            th = j / m * math.pi * .55
            for i in range(n):
                a = i / n * math.tau; d = Vector((math.cos(a) * math.sin(th), math.sin(a) * math.sin(th), math.cos(th))); k = 1 + .22 * mn.noise(d * 2 + Vector((seed, 0, 0))) - .13 * abs(mn.noise(d * 7 + Vector((seed, 2, 0)))); v.append((d.x * size * k, d.y * size * k, d.z * size * .7 * k - .1))
        for j in range(m):
            for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f.append((a, a + n, b + n, b))
    return smooth(name, v, f, 'coral')
for i in range(3): coral(f'horn{i}', 20 + i, 1.5 + .4 * i)
for i in range(3): coral(f'tuft{i}', 40 + i, .7, 'tuft')
for i in range(2): coral(f'brain{i}', 60 + i, .8 + .7 * i, 'brain')
print({o.name: len(o.data.polygons) for o in bpy.data.objects}); export(sys.argv[1])
