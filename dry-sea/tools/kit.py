"""建模工具：按材质名收集面片，最后合成网格。单位米，z 朝上，uv 以米为单位。顶点色 R=锈蚀 G=遮蔽 B=随机。"""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
MATS = {}
def mat(n):
    if n not in MATS: MATS[n] = bpy.data.materials.new(n); 
    return MATS[n]
class Kit:
    def __init__(s, seed=1): s.r = random.Random(seed); s.v = []; s.f = []; s.uv = []; s.m = []; s.c = []; s.M = Matrix(); s.stack = []
    def push(s, M): s.stack.append(s.M); s.M = s.M @ M
    def pop(s): s.M = s.stack.pop()
    def at(s, x=0, y=0, z=0, rz=0, rx=0, ry=0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X')
    def poly(s, pts, uvs, m, c=(.5, 1, .5)):
        b = len(s.v); s.v += [tuple(s.M @ Vector(p)) for p in pts]; s.f.append(tuple(range(b, b + len(pts)))); s.uv.append(uvs); s.m.append(m); s.c.append(c if isinstance(c[0], (tuple, list)) else [c] * len(pts))
    def quad(s, a, b, c, d, m, col=(.5, 1, .5), o=None):
        a, b, c, d = map(Vector, (a, b, c, d)); w = (b - a).length; h = (d - a).length; o = o or (s.r.uniform(0, 9), s.r.uniform(0, 9))
        s.poly((a, b, c, d), [(o[0], o[1]), (o[0] + w, o[1]), (o[0] + w, o[1] + h), (o[0], o[1] + h)], m, col)
    def box(s, x, y, z, w, d, h, m, rz=0, rx=0, ry=0, col=None, center=True):
        """底面中心在 (x,y,z)"""
        col = col or (s.r.uniform(.3, .8), 1, s.r.random()); s.push(s.at(x, y, z, rz, rx, ry)); a, b = w / 2, d / 2; o = (s.r.uniform(0, 9), s.r.uniform(0, 9))
        q = [(-a, -b), (a, -b), (a, b), (-a, b)]
        for i in range(4):
            p, n = q[i], q[(i + 1) % 4]; s.quad((*p, 0), (*n, 0), (*n, h), (*p, h), m, col, o)
        s.quad((-a, -b, h), (a, -b, h), (a, b, h), (-a, b, h), m, col, o); s.quad((-a, b, 0), (a, b, 0), (a, -b, 0), (-a, -b, 0), m, (col[0], .4, col[2]), o); s.pop()
    def beam(s, a, b, w, m, d=None, col=None):
        a, b = Vector(a), Vector(b); v = b - a; L = v.length
        if L < 1e-4: return
        q = v.to_track_quat('Z', 'Y').to_matrix().to_4x4(); s.push(Matrix.Translation(a) @ q); s.box(0, 0, 0, w, d or w, L, m, col=col); s.pop()
    def tube(s, pts, r, m, n=8, col=None, cap=False, r1=None):
        col = col or (s.r.uniform(.3, .8), 1, s.r.random()); P = [Vector(p) for p in pts]; rings = []; L = 0; o = s.r.uniform(0, 9)
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.orthogonal() if i == 0 else (u - t * u.dot(t)); u.normalize(); w = t.cross(u)
            rr = r + ((r1 if r1 is not None else r) - r) * i / max(1, len(P) - 1)
            if i: L += (P[i] - P[i - 1]).length
            rings.append(([p + (u * math.cos(k * math.tau / n) + w * math.sin(k * math.tau / n)) * rr for k in range(n)], L))
        for (A, la), (C, lc) in zip(rings, rings[1:]):
            for k in range(n):
                j = (k + 1) % n; g = r * math.tau / n; s.poly((A[k], A[j], C[j], C[k]), [(o + k * g, la), (o + k * g + g, la), (o + k * g + g, lc), (o + k * g, lc)], m, col)
        if cap:
            for R in (rings[0][0][::-1], rings[-1][0]): s.poly(R, [(math.cos(k), math.sin(k)) for k in range(n)], m, col)
    def cloth(s, a, b, c, d, m, sag=.8, n=10, tear=.0, col=None):
        """四角布棚，中间下垂"""
        a, b, c, d = map(Vector, (a, b, c, d)); col = col or (s.r.random(), 1, s.r.random()); W = (b - a).length; H = (d - a).length; ph = s.r.uniform(0, 9)
        def P(i, j):
            u, v = i / n, j / n; p = a.lerp(b, u).lerp(d.lerp(c, u), v); k = 4 * u * (1 - u) * .5 + 4 * v * (1 - v) * .5; p = p.copy(); p.z -= sag * k * (.75 + .25 * math.sin(u * 7 + ph) * math.cos(v * 6 + ph)) + .05 * math.sin(u * 23 + v * 9 + ph)
            e = min(u, v, 1 - u, 1 - v); return p
        for i in range(n):
            for j in range(n):
                if tear and s.r.random() < tear and (j in (0, n - 1) or i in (0, n - 1)): continue
                s.poly((P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)), [(u * W / n, v * H / n) for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], m, col)
    def drape(s, a, b, h, m, n=12, k=6, col=None, rag=.3):
        """挂布：上边 a-b，下摆参差"""
        a, b = Vector(a), Vector(b); d = (b - a); L = d.length; t = d.normalized(); nrm = Vector((-t.y, t.x, 0)); col = col or (s.r.random(), 1, s.r.random()); ph = s.r.uniform(0, 9); low = [h * (1 - rag * s.r.random()) for _ in range(n + 1)]
        P = lambda i, j: a + d * (i / n) + nrm * (.07 * math.sin(i * 1.9 + ph) * (.3 + j / k)) - Vector((0, 0, low[i] * j / k))
        for i in range(n):
            for j in range(k): s.poly((P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)), [(i * L / n, -(j + 1) * h / k), ((i + 1) * L / n, -(j + 1) * h / k), ((i + 1) * L / n, -j * h / k), (i * L / n, -j * h / k)], m, col)
    def obj(s, name, smooth=('hull',)):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); names = sorted(set(s.m)); [me.materials.append(mat(n)) for n in names]
        me.polygons.foreach_set('material_index', [names.index(m) for m in s.m]); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array([x for u in s.uv for p in u for x in p], 'f'))
        ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); ca.data.foreach_set('color', np.array([x for c in s.c for p in c for x in (*p, 1)], 'f'))
        if smooth != ('hull',):   # 有机形体：合并接缝，平滑着色
            import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bm.to_mesh(me); bm.free()
            for q in me.polygons: q.use_smooth = names[q.material_index] in smooth
        me.validate(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def export(path, objs=None):
    if objs: bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', use_selection=bool(objs), export_vertex_color='ACTIVE', export_yup=True, export_animations=False, export_materials='EXPORT')
