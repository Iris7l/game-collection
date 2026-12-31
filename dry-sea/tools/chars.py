# 人物模型导出后再过一遍 slim_glb.py，压缩包能小 6 MB
"""角色：一副骨架、一具身体、分层服装。衣物都从身体表面长出来，因此体型变化时自动贴合。
顶点色 R = 身体分区/16，G = 遮蔽，B = 磨损（边缘、下摆）。分区：0头 1胸 2腹 3左上臂 4左前臂手 5右上臂 6右前臂手 7左大腿 8左小腿脚 9右大腿 10右小腿脚
头单独一件，只有它带全套脸型，身体只带胖瘦。用法 chars.py male|female 输出.glb MakeHuman附件目录(hair/ eyelashes/)"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy, numpy as np, mh, rig
from mathutils import Vector, Matrix, noise as mn
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
bpy.ops.wm.read_factory_settings(use_empty=True)
sex, out = sys.argv[1], sys.argv[2]; F = sex == 'female'
arm, UH, UT = rig.ual_rig(); arm.name = 'Rig'; h = mh.Human(sex, UH, UT); rig.fit(arm, h.heads); J = h.heads; OR = mh.ORDER
body_i = np.array(sorted(h.groups['body'])); BK = cKDTree(h.v[body_i]); FN = [q for q in h.keys if q[0] in mh.FK]; KN = ['壮', '瘦', '胖'] + FN; rnd = random.Random(3)
SEC = {'Head': 0, 'neck_01': 0, 'spine_03': 1, 'spine_02': 1, 'spine_01': 2, 'pelvis': 2, 'clavicle_l': 1, 'clavicle_r': 1, 'upperarm_l': 3, 'lowerarm_l': 4, 'upperarm_r': 5, 'lowerarm_r': 6, 'thigh_l': 7, 'calf_l': 8, 'foot_l': 8, 'ball_l': 8, 'thigh_r': 9, 'calf_r': 10, 'foot_r': 10, 'ball_r': 10}
for b in OR:
    if b not in SEC: SEC[b] = 4 if b.endswith('_l') else 6
SV = np.array([SEC[b] for b in OR])
def secs(w):
    m = np.zeros((len(w), 11)); [np.add.at(m.T, SV[i], w[:, i]) for i in range(len(OR))]; return m.argmax(1)
class G:
    """衣片：顶点、面、逐角 uv、权重、形变、边缘磨损"""
    def __init__(s, v, f, uv, w, k, wear=None, ao=None): s.v, s.f, s.uv, s.w, s.k = v, f, uv, w, k; s.wear = np.zeros(len(v)) if wear is None else wear; s.ao = np.ones(len(v)) if ao is None else ao; s.sec = None
    def __add__(a, b):
        n = len(a.v); g = G(np.vstack([a.v, b.v]), a.f + [[i + n for i in q] for q in b.f], a.uv + b.uv, np.vstack([a.w, b.w]), {q: np.vstack([a.k[q], b.k[q]]) for q in KN}, np.r_[a.wear, b.wear], np.r_[a.ao, b.ao])
        g.sec = np.r_[a.sections(), b.sections()]; return g
    def sections(s): return secs(s.w) if s.sec is None else s.sec
def norms(v, f):
    n = np.zeros_like(v); q = np.array([x[:4] if len(x) > 3 else [*x, x[2]] for x in f]); c = np.cross(v[q[:, 2]] - v[q[:, 0]], v[q[:, 3]] - v[q[:, 1]])
    for i in range(4): np.add.at(n, q[:, i], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def follow(v, k=6):
    """从最近的身体表面取权重与形变"""
    d, i = BK.query(v, k); a = 1 / np.maximum(d, 1e-4) ** 2; a /= a.sum(1, keepdims=True); ix = body_i[i]; return np.einsum('vk,vkb->vb', a, h.w[ix]), {q: np.einsum('vk,vkb->vb', a, h.keys[q][ix]) for q in KN}
def limb_uv(p, sec_axis, c):
    pass
def metric_uv(v, f, w):
    """按身体分段做柱面展开，单位米"""
    s = secs(w); uvs = []
    ax = {0: ('z', J['Head']), 1: ('z', J['spine_02']), 2: ('z', J['pelvis'])}
    for q in f:
        k = int(np.bincount(s[q]).argmax()); o = []
        for i in q:
            x, y, z = v[i]
            if k <= 2: a, l, r = math.atan2(x, -y), z, .16
            elif k <= 6: a, l, r = math.atan2(y - J['upperarm_l'][1], z - J['upperarm_l'][2]), abs(x), .055
            else: t = 'thigh_l' if k <= 8 else 'thigh_r'; a, l, r = math.atan2(x - J[t][0], -(y - J[t][1])), z, .08
            o.append([a, l, r])
        m = o[0][0]
        for t in o:
            while t[0] - m > math.pi: t[0] -= math.tau
            while t[0] - m < -math.pi: t[0] += math.tau
        uvs.append([(t[0] * t[2], t[1]) for t in o])
    return uvs
def fromskin(grp, test, sub=1):
    """取身体或紧身衣的一块表面，细分一次"""
    fs = [q for g, q, _ in h.faces if g == grp and test(h.v[q].mean(0))]; u = sorted({i for q in fs for i in q}); ix = {a: i for i, a in enumerate(u)}; v = h.v[u]; w = h.w[u]; k = {q: h.keys[q][u] for q in KN}; f = [[ix[i] for i in q] for q in fs]
    for _ in range(sub):
        e = {}; pts = [(v, w, *[k[q] for q in KN])]; add = []; nf = []
        def mid(a, b):
            c = (min(a, b), max(a, b))
            if c not in e: e[c] = len(v) + len(add); add.append(c)
            return e[c]
        cen = []
        E = [[mid(q[i], q[(i + 1) % len(q)]) for i in range(len(q))] for q in f]; base = len(v) + len(add)
        for n, q in enumerate(f): [nf.append([q[i], E[n][i], base + n, E[n][i - 1]]) for i in range(len(q))]
        A = np.array(add); up = lambda X: np.vstack([X, (X[A[:, 0]] + X[A[:, 1]]) / 2, np.array([X[q].mean(0) for q in f])]); v, w = up(v), up(w); k = {q: up(k[q]) for q in KN}; f = nf
    for _ in range(3 if sub else 0):   # 平滑，去掉肌肉细节，像布
        s = np.zeros_like(v); c = np.zeros(len(v)); q = np.array(f)
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)): np.add.at(s, q[:, a], v[q[:, b]]); np.add.at(s, q[:, b], v[q[:, a]]); np.add.at(c, q[:, a], 1); np.add.at(c, q[:, b], 1)
        bd = border(f, len(v)); m = ~bd; v[m] = v[m] * .4 + (s[m] / c[m, None]) * .6
    return v, f, w, k
def border(f, n):
    c = {}
    for q in f:
        for i in range(len(q)): a, b = q[i], q[(i + 1) % len(q)]; c[(min(a, b), max(a, b))] = c.get((min(a, b), max(a, b)), 0) + 1
    o = np.zeros(n, bool)
    for (a, b), x in c.items():
        if x == 1: o[a] = o[b] = True
    return o
def folds(v, w, amt, seed):
    """衣褶：肘、膝、腰处横向堆叠，其余沿身体纵向"""
    o = np.zeros(len(v)); s = secs(w); jn = [(J['lowerarm_l'], 3), (J['lowerarm_r'], 3), (J['calf_l'], 7), (J['calf_r'], 7)]
    for i, p in enumerate(v):
        q = Vector(p) + Vector((seed * 3.1, 0, seed * 1.7)); along = Vector((q.x * 9, q.y * 9, q.z * 2.4)) if s[i] <= 2 or s[i] >= 7 else Vector((q.x * 4, q.y * 12, q.z * 12)); a = 1 - abs(mn.noise(along)) * 2.2
        j = max(math.exp(-((np.linalg.norm(p - c) / .10) ** 2)) for c, _ in jn); j = max(j, .7 * math.exp(-((p[2] - J['spine_01'][2] - .02) / .07) ** 2)); ring = Vector((q.x * 26, q.y * 7, q.z * 7)) if 3 <= s[i] <= 6 else Vector((q.x * 6, q.y * 6, q.z * 27)); b = 1 - abs(mn.noise(ring)) * 2.4
        o[i] = a * (1 - j) * .8 + b * j * 1.5 + mn.noise(q * 30) * .15
    return o * amt
def drape(v, f, it):
    """布在胸背的凹处是绷直的，不会陷进肌肉缝里：反复抹平，但始终不穿进身体"""
    q = np.array(f); bd = border(f, len(v)); E = np.vstack([q[:, [0, 1]], q[:, [1, 2]], q[:, [2, 3]], q[:, [3, 0]]]); m = ~bd
    for t in range(it):
        s = np.zeros_like(v); c = np.zeros(len(v)); np.add.at(s, E[:, 0], v[E[:, 1]]); np.add.at(s, E[:, 1], v[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1); v[m] = v[m] * .3 + (s[m] / c[m, None]) * .7
        if t % 5 == 4 or t == it - 1:
            for i in np.nonzero(m)[0]:
                h_ = BV.find_nearest(Vector(v[i])); d = (Vector(v[i]) - h_[0]).dot(h_[1])
                if d < .002: v[i] += np.array(h_[1]) * (.002 - d)
    return v
def cloth(grp, test, thick, fold=.006, seed=1, sub=1, loose=None, hem=True, it=0):
    v, f, w, k = fromskin(grp, test, sub)
    if it: v = drape(v, f, it)
    n = norms(v, f); d = thick + folds(v, w, fold, seed)
    if loose is not None: d = d + np.array([loose(p) for p in v])
    bd = border(f, len(v)); d = np.where(bd, thick * .9 + (0 if loose is None else np.array([loose(p) for p in v])), d); p = v + n * np.maximum(d, .003)[:, None]; ao = np.clip(.72 + (d - d.mean()) / (fold * 4 + 1e-6), .4, 1); uv = metric_uv(v, f, w); wear = bd * 1.
    g = G(p, f, uv, w, k, wear, ao)
    if hem:   # 卷边，给衣料厚度
        ed = {}
        for q in f:
            for i in range(len(q)): a, b = q[i], q[(i + 1) % len(q)]; key = (min(a, b), max(a, b)); ed[key] = None if key in ed else (a, b)
        ids = np.nonzero(bd)[0]; m = {a: len(p) + i for i, a in enumerate(ids)}; g.v = np.vstack([p, v[ids] + n[ids] * .001]); g.w = np.vstack([w, w[ids]]); g.k = {q: np.vstack([k[q], k[q][ids]]) for q in KN}; g.wear = np.r_[wear, np.ones(len(ids))]; g.ao = np.r_[ao, np.full(len(ids), .4)]
        for x in ed.values():
            if x: a, b = x; g.f.append([b, a, m[a], m[b]]); g.uv.append([(0, 0), (.01, 0), (.01, .01), (0, .01)])
    return g
def rings(P, m_sec=None, close=True, uvr=.1, k=None, w=None, wear=None):
    """P: [环][点][3] → 网格；权重取自身体或给定"""
    P = np.array(P); R, N = P.shape[:2]; v = P.reshape(-1, 3); f = []; uv = []; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P.mean(1), axis=0), axis=1))]
    for i in range(R - 1):
        for j in range(N if close else N - 1):
            a, b = i * N + j, i * N + (j + 1) % N; f.append([a, b, b + N, a + N]); u0, u1 = j / N * uvr * math.tau, (j + 1) / N * uvr * math.tau; uv.append([(u0, L[i]), (u1, L[i]), (u1, L[i + 1]), (u0, L[i + 1])])
    W, K = follow(v)
    if w is not None: W = w
    if k is not None: K = k
    return G(v, f, uv, W, K, wear)
def rigid(v, f, bone, uv=None, wear=None, keyfrom=None):
    v = np.array(v, float); w = np.zeros((len(v), len(OR))); w[:, OR.index(bone)] = 1; c = v.mean(0) if keyfrom is None else keyfrom; _, k = follow(np.array([c])); k = {q: np.repeat(k[q], len(v), 0) for q in KN}
    return G(v, [list(q) for q in f], uv or [[(v[i][0] + v[i][1] * .7, v[i][2]) for i in q] for q in f], w, k, wear)
def tubeg(pts, r, bone, n=8, r1=None):
    P = [Vector(p) for p in pts]; O = []; u = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.orthogonal() if u is None else u - t * u.dot(t); u.normalize(); q = t.cross(u); rr = r + ((r if r1 is None else r1) - r) * i / max(1, len(P) - 1); O.append([tuple(p + (u * math.cos(a) + q * math.sin(a)) * rr) for a in [j * math.tau / n for j in range(n)]])
    v = [p for q in O for p in q]; f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(len(O) - 1) for j in range(n)]; f += [list(range(n))[::-1], [(len(O) - 1) * n + j for j in range(n)]]; return rigid(v, f, bone)
def boxg(c, s, bone, R=None):
    v = [Vector(((i & 1) - .5, ((i >> 1) & 1) - .5, ((i >> 2) & 1) - .5)) for i in range(8)]; v = [Vector((p.x * s[0], p.y * s[1], p.z * s[2])) for p in v]; v = [(R @ p if R else p) + Vector(c) for p in v]
    return rigid([tuple(p) for p in v], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], bone)
def plate(center, nrm, up, w, hh, bulge, bone, nx=8, ny=6, th=.006, shape=None, soft=False):
    """弧面甲片，带厚度"""
    n = Vector(nrm).normalized(); u = Vector(up); u = (u - n * u.dot(n)).normalized(); r = u.cross(n); C = Vector(center); v = []; f = []
    for side in (0, 1):
        for j in range(ny + 1):
            for i in range(nx + 1):
                a, b = i / nx * 2 - 1, j / ny * 2 - 1; ww, bb = (a, b) if shape is None else shape(a, b); p = C + r * ww * w / 2 + u * bb * hh / 2 - n * (bulge * (ww * ww * .8 + bb * bb * .35)) - n * th * side + n * .003 * mn.noise(Vector((a * 3 + C.x * 40, b * 3, C.z * 9))); v.append(tuple(p))
    m = (nx + 1) * (ny + 1)
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1)); f.append((a + m, a + nx + 1 + m, a + nx + 2 + m, a + 1 + m))
    e = [i for i in range(nx + 1)] + [j * (nx + 1) + nx for j in range(1, ny + 1)] + [ny * (nx + 1) + i for i in range(nx - 1, -1, -1)] + [j * (nx + 1) for j in range(ny - 1, 0, -1)]
    for i in range(len(e)): a, b = e[i], e[(i + 1) % len(e)]; f.append((b, a, a + m, b + m))
    wr = np.zeros(2 * m); wr[e] = 1; g = rigid(v, f, bone, wear=wr)
    if soft: g.w, g.k = follow(g.v)
    return g
def emit(name, g, mat, keys=True, lim=.004):
    me = bpy.data.meshes.new(name); me.from_pydata(g.v.tolist(), [], g.f); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array([c for q in g.uv for p in q for c in p], 'f'))
    s = g.sections(); ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.stack([(s + .5) / 16, g.ao, g.wear, np.ones(len(s))], 1).astype('f').ravel())
    if mat not in bpy.data.materials: bpy.data.materials.new(mat)
    me.materials.append(bpy.data.materials[mat]); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for bi, b in enumerate(OR):
        w = g.w[:, bi]; nz = np.nonzero(w > .01)[0]
        if len(nz): vg = ob.vertex_groups.new(name=b); [vg.add([int(i)], float(w[i]), 'REPLACE') for i in nz]
    ob.shape_key_add(name='Basis')
    for q in KN if keys else ():
        if q in FN and np.abs(g.k[q]).max() < lim: continue   # 只差几毫米的件不带脸型，省下一半体积
        k = ob.shape_key_add(name=q); k.value = 0; k.data.foreach_set('co', (g.v + g.k[q]).ravel())
    for q, t in getattr(g, 'tight', {}).items(): k = ob.shape_key_add(name=q); k.value = 0; k.data.foreach_set('co', t.ravel())   # 外面套着衣甲时收紧
    me.shade_smooth(); ob.parent = arm; m = ob.modifiers.new('A', 'ARMATURE'); m.object = arm; return ob
# —— 身体 ——
EY = h.v[sorted(h.groups['helper-l-eye'])].mean(0); top_ = np.max([np.abs(h.keys[q]).max(1) for q in FN], 0) > 1e-5   # 脸型会动到的点归头，接缝落在衣领底下
def skin(name, fs, keep):
    ob = rig.mesh(name, h, [(f, u) for g, f, u in h.faces if g == 'body' and fs(f)], arm); me = ob.data; src = np.array(ob['src']); v = h.v[src]; s = secs(h.w[src])
    for q in KN:
        if q not in keep: ob.shape_key_remove(ob.data.shape_keys.key_blocks[q])
    c = np.stack([(s + .5) / 16, np.ones(len(src)), np.zeros(len(src)), np.ones(len(src))], 1)
    ln = v[:, 2] - EY[2] - .053 + np.clip((v[:, 1] - EY[1] - .05) * 1.35, 0, .135); c[:, 2] = np.clip(.5 + ln / .08, 0, 1)   # B：离发际线多远，.5 正在线上
    c[:, 1] = v[:, 2] < J['foot_l'][2] + .02   # G：脚，穿了鞋就不画
    ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', c.astype('f').ravel()); me.materials.append(bpy.data.materials.get('skin') or bpy.data.materials.new('skin'))
skin('头', lambda f: top_[f].any(), KN); skin('身体', lambda f: not top_[f].any(), KN[:3]); ey = h.v[sorted(h.groups['helper-l-eye'])].mean(0)
eyes = rig.mesh('眼睛', h, [(f, u) for g, f, u in h.faces if g in ('helper-l-eye', 'helper-r-eye')], arm); eyes.data.materials.append(bpy.data.materials.new('eye')); ca = eyes.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
ev = h.v[np.array(eyes['src'])]; cc = np.where(ev[:, 0:1] > 0, ey, ey * [-1, 1, 1]); r = np.hypot(ev[:, 0] - cc[:, 0], ev[:, 2] - cc[:, 2]) / .0125; ca.data.foreach_set('color', np.stack([np.full(len(ev), .5 / 16), np.ones(len(ev)), np.clip(r, 0, 1), np.ones(len(ev))], 1).astype('f').ravel())
for lp, u in zip(eyes.data.loops, eyes.data.uv_layers[0].data): q = lp.vertex_index; u.uv = (.5 + (ev[q, 0] - cc[q, 0]) / .025, .5 + (ev[q, 2] - cc[q, 2]) / .025)   # 平铺虹膜
Zw, Zs, Zn = J['spine_01'][2] + .03, J['upperarm_l'][2], J['neck_01'][2]; El, Wr = J['lowerarm_l'][0], J['hand_l'][0]; Sx = J['upperarm_l'][0]; Zk, Za, Zp = J['calf_l'][2], J['foot_l'][2], J['pelvis'][2]
BV = BVHTree.FromPolygons([tuple(p) for p in h.v], [q for g, q, _ in h.faces if g == 'body'])
# —— 衣物 ——
tights = 'helper-tights'
from tailor import Tailor
TL = Tailor(arm, h, OR, os.environ.get('CLOTH_CACHE'))
def edges(f): return np.array(sorted({(min(q[i], q[(i + 1) % len(q)]), max(q[i], q[(i + 1) % len(q)])) for q in f for i in range(len(q))}))
def mean(v, E):
    s = np.zeros_like(v); c = np.zeros(len(v)); [(np.add.at(s, E[:, a], v[E[:, 1 - a]]), np.add.at(c, E[:, a], 1)) for a in (0, 1)]; return s / np.maximum(c, 1)[:, None]
def onskin(v, off, far=.06):   # 贴身的位置：最近的皮肤往外一点
    o = v.copy()
    for i, x in enumerate(v):
        q = BV.find_nearest(Vector(x)); d = Vector(x) - q[0]; o[i] = np.array(q[0] + q[1] * off) if q[0] else x
    return o
def dress_w(z, x, y=-1):   # 垂在髋下的布：一部分跟骨盆，一部分跟腿
    w = np.zeros(len(OR)); u = max(0, min(1, (Zp + .05 - z) / .20)); b_ = max(0, min(1, (y - J['pelvis'][1]) / .06)); sd = .5 + .5 * math.tanh(x / (.060 + .06 * b_)); leg = .94 * u * u * (3 - 2 * u) * (1 - .4 * b_ * max(0, min(1, (z - Zp + .26) / .14))); cf = max(0, min(1, (Zk + .10 - z) / .30)) * (.45 + .50 * max(0, min(1, (y - J['pelvis'][1]) / .08))) * leg   # 后片跟着小腿，迈步时腿不会从袍子后面捅出来
   
    w[OR.index('pelvis')] = 1 - leg; w[OR.index('thigh_l')] = (leg - cf) * sd; w[OR.index('thigh_r')] = (leg - cf) * (1 - sd); w[OR.index('calf_l')] = cf * sd; w[OR.index('calf_r')] = cf * (1 - sd); return w
def hang_w(P):   # 胯和大腿根贴着身体走，免得抬腿时裤子穿出来；越往下越按裙摆走
    P = np.asarray(P); a, _ = follow(P, 30); b = np.array([dress_w(x[2], x[0], x[1]) for x in P]); u = np.clip((Zp - .12 - P[:, 2]) / .22, 0, 1); u = np.maximum(u, np.clip((P[:, 1] - J['pelvis'][1]) / .06, 0, 1) * np.clip((Zp + .06 - P[:, 2]) / .08, 0, 1))[:, None]; return a * (1 - u) + b * u
def finish(v, f, uv, w, k, bd, sec=None, tight=None, ragged=0):
    """模拟完的布：按凹凸算遮蔽，卷边给出厚度"""
    E = edges(f)
    for _ in range(5): d = mean(v, E) - v; k_ = np.clip(np.linalg.norm(d, axis=1) / .004 - .6, 0, .8); k_[bd] = 0; v = v + d * k_[:, None]   # 熨开挤成一团的死褶
    n = norms(v, f); lap = ((mean(v, E) - v) * n).sum(1); lap = .5 * lap + .5 * mean(lap[:, None], E)[:, 0]; ao = np.clip(.86 - lap / .0040 * .26, .50, 1); wear = bd * 1.; g = G(v, [list(q) for q in f], list(uv), w, k, wear, ao); ed = {}
    for q in f:
        for i in range(len(q)): a, b = q[i], q[(i + 1) % len(q)]; key = (min(a, b), max(a, b)); ed[key] = None if key in ed else (a, b)
    ids = np.nonzero(bd)[0]; m = {a: len(v) + i for i, a in enumerate(ids)}; inn = (mean(v, E) - v)[ids]; inn /= np.maximum(np.linalg.norm(inn, axis=1, keepdims=True), 1e-6); back = v[ids] - n[ids] * .006 + inn * .012   # 翻进里面的一道边
    g.v = np.vstack([v, back]); g.w = np.vstack([w, w[ids]]); g.k = {q: np.vstack([k[q], k[q][ids]]) for q in KN}; g.wear = np.r_[wear, np.full(len(ids), .5)]; g.ao = np.r_[ao, np.full(len(ids), .35)]; g.sec = None if sec is None else np.r_[sec, sec[ids]]
    if tight is not None: t_ = np.vstack([tight, tight[ids] - n[ids] * .004]); m_ = np.clip((g.v[:, 2] - Zw + .035) / .03, 0, 1)[:, None]; g.tight = {'收': g.v + (t_ - g.v) * m_, '收摆': g.v + (t_ - g.v) * (1 - m_)}   # 穿甲只收上身，套外衣连下摆一起收
    for x in ed.values():
        if x: a, b = x; g.f.append([b, a, m[a], m[b]]); g.uv.append([(0, 0), (.01, 0), (.01, .01), (0, .01)])
    return g
def body_ring(z, off, n=40):   # 绕身一圈，取凸轮廓：带子是绷直的，不陷进后腰
    row = []; c = J['spine_01'][1]; o = Vector((0, c, z)); D = [Vector((math.sin(a), -math.cos(a), 0)) for a in np.arange(144) / 144 * math.tau]; H = [BV.ray_cast(o + d * .3, -d, .3) for d in D]; Q = np.array([tuple((x[0] if x[0] else o + d * .15) - o)[:2] for x, d in zip(H, D)])
    for j in range(n):   # 支撑函数的极角半径：每条切线挡住的最近处
        a = j / n * math.tau; d = np.array([math.sin(a), -math.cos(a)]); r = min((Q @ e).max() / (d @ e) for e in [np.array([math.sin(a + t), -math.cos(a + t)]) for t in np.linspace(-1.3, 1.3, 53)]); row.append(o + Vector((d[0], d[1], 0)) * (r + off))
    return row
def cinch(v, lim):   # 腰带勒住的地方，布不能鼓到带子外面去
    Z = np.linspace(Zw - .05, Zw + .06, 6); T = np.array([[(p - Vector((0, J['spine_01'][1], z))).length for p in body_ring(z, 0, 72)] for z in Z]); o = v.copy(); c = np.array([0, J['spine_01'][1]])
    for i in np.nonzero((v[:, 2] > Zw - .05) & (v[:, 2] < Zw + .06) & (np.abs(v[:, 0]) < .25))[0]:
        d = v[i, :2] - c; r = np.linalg.norm(d); a = math.atan2(d[0], -d[1]) % math.tau / math.tau * 72; q = np.interp(v[i, 2], Z, T[:, int(a) % 72] * (1 - a % 1) + T[:, (int(a) + 1) % 72] * (a % 1)) + lim + .5 * max(0, abs(v[i, 2] - Zw - .003) - .030)
        if r > q: o[i, :2] = c + d * q / r
    return o
def sew(test, loose, pins, grow=.07, ext=None, pad=0.0, tight=.008, rag=0, **kw):
    """裁片取自紧身衣的一块，按 loose 放宽，ext=(下摆高度, 行数, 外张) 往下接一截，pins 给出钉住的地方和离身距离"""
    v, f, w, k = fromskin(tights, test, 1); v = drape(v, f, 24); n = norms(v, f); bd = border(f, len(v)); hold = np.array([pins(p, b) for p, b in zip(v, bd)]); sec = secs(w); uvb = v.copy()
    off = np.array([loose(p) for p in v]); off = np.where(hold > 0, hold, off); E = edges(f)
    for _ in range(3): off = np.where(hold > 0, hold, .5 * off + .5 * mean(off[:, None], E)[:, 0])
    p = v + n * (off + pad * (pad > .01))[:, None]; pin = (hold > 0) * 1.; t = cinch(v + n * tight, .013)
    if ext:
        z1, rows, fl = ext; low = [i for i in np.nonzero(bd)[0] if v[i, 2] < Zw and abs(v[i, 0]) < .30]; at = {i: i for i in low}; be = [(q[i], q[(i + 1) % 4]) for q in f for i in range(4) if q[i] in at and q[(i + 1) % 4] in at]; cn = {}
        for a, b in be: cn[(min(a, b), max(a, b))] = cn.get((min(a, b), max(a, b)), 0) + 1
        be = [(a, b) for a, b in be if cn[(min(a, b), max(a, b))] == 1]; c = np.array([0, J['pelvis'][1]]); f = [list(q) for q in f]; prev = at; P = [p]; Tn = [t]; W = [w]; ks = {q: [k[q]] for q in KN}; tot = len(p); lw = np.array(low); rr = random.Random(int(z1 * 1000)); jag = np.array([rag * (.5 + mn.noise(Vector((p[i, 0] * 9, p[i, 1] * 9, 3))) + .5 * rr.random()) for i in low])
        for m_ in range(1, rows + 1):
            u = m_ / rows; q = p[lw].copy(); d = q[:, :2] - c; d /= np.linalg.norm(d, axis=1, keepdims=True); q[:, 2] = p[lw, 2] + (z1 + jag * u - p[lw, 2]) * u; rad = np.linalg.norm(q[:, :2] - c, axis=1)
            for j_, x in enumerate(q):   # 只会越往下越宽，罩住胯和臀，不陷进去
                o_ = Vector((c[0], c[1], max(x[2], Zp - .10))); dd = Vector((*d[j_], 0)); hit = BV.ray_cast(o_ + dd * .5, -dd, .5); rad[j_] = max(reach[j_] if m_ > 1 else 0, rad[j_], (hit[0] - o_).length + .026 if hit[0] else 0)
            reach = rad; q[:, :2] = c + d * (rad + fl * u)[:, None]; P.append(q); tt = onskin(q, .014); Tn.append(tt)
            W.append(hang_w(q)); [ks[a].append(k[a][lw]) for a in KN]; now = {i: tot + j for j, i in enumerate(low)}; f += [[b, a, now[a], now[b]] for a, b in be]; prev_ = prev; f[-len(be):] = [[prev[b], prev[a], now[a], now[b]] for a, b in be]; prev = now; tot += len(low)
        p = np.vstack(P); t = np.vstack(Tn); w = np.vstack(W); k = {a: np.vstack(ks[a]) for a in KN}; pin = np.r_[pin, np.zeros(len(p) - len(pin))]; sec = np.r_[sec, np.full(len(p) - len(sec), 2)]; bd = border(f, len(p))
    uv = metric_uv(p, f, w if not ext else np.where((np.arange(len(p)) >= len(uvb))[:, None], np.eye(len(OR))[OR.index('pelvis')], w)); r = cinch(TL.drape(p, f, w, pin, grow=grow, pad=pad, **kw), .024 if pad < .01 else .031); E = edges(f); fr = ~border(f, len(p)); r[fr] = r[fr] * .7 + mean(r, E)[fr] * .3
    return finish(r, f, uv, w, k, bd, sec, t if tight else None)
nk = lambda p, up=.0: p[2] < Zn + .012 + up + .55 * (p[1] - J['neck_01'][1])   # 领口：前低后高
ramp = lambda x, a, b: max(0., min(1., (x - a) / (b - a)))
collar = lambda p, b: .007 if b and abs(p[0]) < .13 and p[2] > Zs - .04 else 0
waist = lambda p, o=.012: o if abs(p[2] - Zw) < .016 else 0
emit('短衫', sew(lambda p: Zw - .035 < p[2] and abs(p[0]) < Sx + .19 and nk(p), lambda p: .016 + .014 * ramp(abs(p[0]), Sx, Sx + .15), lambda p, b: collar(p, b) or waist(p), .055, (Zp - .12, 15, .030), pad=.004, hip=.014), 'cloth')
emit('长衫', sew(lambda p: Zw - .035 < p[2] and abs(p[0]) < Wr - .025 and nk(p, .022), lambda p: .017 + .010 * ramp(abs(p[0]), Sx, El), lambda p, b: collar(p, b) or waist(p) or (.011 if b and abs(p[0]) > El else 0), .07, (Zp - .15, 17, .035), pad=.004, hip=.014), 'cloth')
legs = lambda z0: lambda p: z0 < p[2] < Zp + .10 and abs(p[0]) < .3
def hips(v, t, m):   # 左右分开：哪条腿缠了绷带就勒紧哪条
    a = np.clip(.5 + v[:, 0] / .03, 0, 1)[:, None]; return {'收左胯': v + (t - v) * m * a, '收右胯': v + (t - v) * m * (1 - a)}
trs = sew(legs(Za + .05), lambda p: .008 + .023 * ramp(Zp - p[2], .14, .30) + .006 * ramp(Zk - p[2], 0, .15), lambda p, b: .006 if p[2] > Zp - .10 else .010 if p[2] < Za + .085 else 0, .085, tight=.001); t_ = trs.tight['收'] + trs.tight['收摆'] - trs.v; m_ = np.clip((Zk + .05 - trs.v[:, 2]) / .10, 0, 1)[:, None]; trs.tight = {'收腿': trs.v + (t_ - trs.v) * m_, **hips(trs.v, t_, 1 - m_)}   # 打绑腿、穿长靴只收小腿；套长袍再收大腿
emit('裤子', trs, 'cloth')
sho = sew(legs(Zk + .02), lambda p: .008 + .024 * ramp(Zp - p[2], .14, .28), lambda p, b: .006 if p[2] > Zp - .10 else 0, .05, tight=.001); sho.tight = hips(sho.v, sho.tight['收'] + sho.tight['收摆'] - sho.v, 1); emit('短裤', sho, 'cloth')
def skirt(z0, z1, flare, slit, n=84, m=20, seed=1, rag=.05, gap=0.0, off=.022):
    rr = random.Random(seed); c = np.array([0, J['pelvis'][1] - .005]); A = []; hem = [rag * rr.random() ** 1.5 * (1 if rr.random() < .6 else .2) for _ in range(n + 1)]; cut = [rag * 1.2 * (rr.random() < .06) for _ in range(n + 1)]; hem = [sum(hem[max(0, x - 2):x + 3]) / len(hem[max(0, x - 2):x + 3]) for x in range(n + 1)]; W = []; base = []
    for j in range(n + 1):   # 每个方向在髋部以上的身体外径
        a = gap + (math.tau - 2 * gap) * j / n; d = Vector((math.sin(a), -math.cos(a), 0)); rad = []
        for z in np.linspace(z0, Zp - .10, 7): o = Vector((c[0], c[1], z)); far = o + d * .6; hit = BV.ray_cast(far, -d, .6); rad.append((hit[0].xy - o.xy).length if hit[0] else .12)
        base.append((a, d, rad))
    for i in range(m + 1):
        u = i / m; row = []
        for j, (a, d, rad) in enumerate(base):
            z = z0 + (z1 - z0) * u + (hem[j] + cut[j]) * u ** 3; q = min(1, (z0 - z) / (z0 - (Zp - .10))) * 6; k = int(min(5, q)); r0 = max(np.interp(q, range(7), rad), max(rad[:k + 1]) * .97) if z > Zp - .10 else max(rad)
            fo = math.sin(a * 9 + 1.7 * math.sin(a * 2 + seed) + seed) * .5 + math.sin(a * 17 + seed * 2) * .3 + mn.noise(Vector((a * 3, u * 2, seed))) * .5; r = r0 + off + .010 * min(1, u * 5) + (flare + .05 * max(0, d.y)) * u + fo * .016 * u ** .8; row.append((c[0] + d.x * r * 1.02, c[1] + d.y * r, z))
        A.append(row)
    P = np.array(A); v = P.reshape(-1, 3); ix = {b: OR.index(b) for b in OR}; w = np.zeros((len(v), len(OR)))
    w = hang_w(v)
    g = rings(P, close=False, uvr=.2, w=w); _, K = follow(np.array([(p[0] * .8, p[1] * .8, max(p[2], Zp - .12)) for p in v])); pin = np.zeros(len(v)); pin[:2 * (n + 1)] = 1
    x = TL.drape(v, g.f, w, pin, grow=.045, pad=.022, hip=.006, bend=.4, mass=.35); E = edges(g.f); bd = border(g.f, len(v)); x[~bd] = x[~bd] * .7 + mean(x, E)[~bd] * .3; out = finish(x, g.f, g.uv, w, K, bd, np.full(len(v), 2)); out.wear[:n + 1] = 0; return out
open_front = lambda p: not (p[1] < J['spine_03'][1] and abs(p[0]) < .035 + .03 * max(0, (p[2] - Zs + .22) / .2))
def coat(x, wide=.010, neck=.0, front=open_front, grow=.05, cuff=0):   # 外套上身：罩在收紧的衬衣外面
    return sew(lambda p: p[2] > Zw - .035 and abs(p[0]) < x and front(p) and nk(p, neck), lambda p: .014 + wide * ramp(abs(p[0]), Sx, Sx + .2), lambda p, b: collar(p, b) or (.010 if p[2] < Zw - .005 else 0) or waist(p, .012) or (cuff if b and abs(p[0]) > El else 0), grow, pad=.016, tight=0, bend=.4, mass=.35)
emit('油布大衣', coat(Wr - .08, .014, .02) + skirt(Zw + .01, Zk - .10, .10, 0, seed=2, rag=.05, gap=.16), 'cloth')
emit('短褂', coat(El - .04, .012) + skirt(Zw + .01, Zp - .20, .05, 0, seed=4, rag=.03, gap=.14, m=10), 'cloth')
emit('罩袍', coat(Sx + .01, .0, 0, lambda p: True) + skirt(Zw + .01, Zk - .02, .05, 0, seed=7, rag=.02, gap=.012, off=.026), 'cloth')
emit('破袍', coat(Wr - .06, .030, .02, lambda p: True) + skirt(Zw + .01, Za + .12, .08, 0, seed=9, rag=.09, gap=.02), 'cloth')
TL.close()
def boot(top, name, thick=.011):
    """靴：脚面按截面放样成鞋楦，靴筒沿小腿收放，另加鞋底和绑带"""
    g = None; fv = h.v[body_i]
    for sd in (1, -1):
        b = 'calf_l' if sd > 0 else 'calf_r'; fb = 'foot_l' if sd > 0 else 'foot_r'; bb = 'ball_l' if sd > 0 else 'ball_r'; q = fv[(fv[:, 0] * sd > 0) & (fv[:, 2] < Za + .035)]; y0, y1 = q[:, 1].min(), q[:, 1].max(); R = []; S = []; Y = np.linspace(y0 - .012, y1 + .012, 17); prof = []
        for y in Y:
            m = q[np.abs(q[:, 1] - np.clip(y, y0 + .02, y1 - .012)) < .016]; prof.append((m[:, 0].min(), m[:, 0].max(), m[:, 2].max()))
        P = np.array(prof)
        for _ in range(3): P[1:-1] = P[1:-1] * .5 + (P[2:] + P[:-2]) * .25
        P[:4, 2] = np.maximum(P[:4, 2], [.040, .046, .052, .058])
        for i, (y, (xa, xb, zt)) in enumerate(zip(Y, P)):
            e = [.52, .84, .97][i] if i < 3 else [.62, .88][16 - i] if i > 14 else 1; cx = (xa + xb) / 2; w = (xb - xa) / 2 * e + thick * .8 * e; zt = (zt + thick) * (.72 + .28 * e); row = []; so = []
            for k in range(16):
                t = k / 16 * math.tau; cs, sn = math.cos(t), math.sin(t); X = cx + w * math.copysign(abs(cs) ** .75, cs); z = .012 + (zt - .012) * (max(0, sn) ** .8) if sn > 0 else .012 * (1 + sn) ; row.append((X, y, z)); so.append((cx + (w + .006) * math.copysign(abs(cs) ** .6, cs), y + (-.006 if i < 2 else .006 if i > 14 else 0), .020 if sn > 0 else 0.0))
            R.append(row); S.append(so)
        ft = rings(R, uvr=.05); nn = len(ft.v) - 16; ft.f += [list(range(16))[::-1], [nn + j for j in range(16)]]; ft.uv += [[(.02 * math.cos(j * math.tau / 16), .02 * math.sin(j * math.tau / 16)) for j in range(16)]] * 2   # 鞋头鞋跟封口
        toe = np.clip((J['ball_l'][1] + .015 - ft.v[:, 1]) / .03, 0, 1); ft.w = np.zeros_like(ft.w); ft.w[:, OR.index(bb)] = toe; ft.w[:, OR.index(fb)] = 1 - toe; ft.k = {k_: np.zeros_like(ft.v) for k_ in KN}
        sl = rings(S, uvr=.05); sl.f += [ft.f[-2], ft.f[-1]]; sl.uv += ft.uv[-2:]; sl.w = ft.w.copy(); sl.k = ft.k; sl.ao = np.full(len(sl.v), .45); T = []; wr = []; n = 9 if top > .2 else 5
        for i in range(n + 1):
            u = i / n; z = Za - .030 + (top - Za + .030) * u; o = thick + .004 * math.sin(i * 2.3) * (1 - u) + (.012 * u if top > .2 else .004); T.append([tuple(p + Vector((0, 0, .008 * mn.noise(p * 12) * u))) for p in limb_ring(b, z, o, sd, 20)]); wr += [u ** 4] * 20
        T.append([tuple(Vector(p) + (Vector((J[b][0], J[b][1] + .012, p[2])) - Vector(p)) * .16) for p in T[-1]]); wr += [.4] * 20; sh = rings(T, uvr=.06, wear=np.array(wr)); lo = np.clip((Za + .05 - sh.v[:, 2]) / .07, 0, 1); sh.w = np.zeros_like(sh.w); sh.w[:, OR.index(fb)] = lo; sh.w[:, OR.index(b)] = 1 - lo
        x = ft + sl + sh
        for z in np.linspace(Za + .06, top - .045, 3 if top > .2 else 1): x = x + strap(b, z, thick + .008, .022, sd)
        g = x if g is None else g + x
    return emit(name, g, 'leather')
def limb_ring(bone, t, off, sd, n=18):
    """绕小腿或手臂一圈的外径。腿用高度 t，手臂用 |x|=t"""
    pts = []; armb = 'arm' in bone; ref = J[bone]
    for i in range(n):
        a = i / n * math.tau; d = Vector((0, math.sin(a), math.cos(a))) if armb else Vector((math.sin(a), -math.cos(a), 0)); o = Vector((sd * t, ref[1], ref[2])) if armb else Vector((ref[0], ref[1] + .012, t)); hit = BV.ray_cast(o, d, .16) if 'thigh' in bone else BV.ray_cast(o + d * (.10 if armb else .12), -d, .12); r = (hit[0] - o).length if hit[0] else .11 if 'thigh' in bone else .045; r = min(r, .085 if armb else .13 if 'thigh' in bone else .11); pts.append(o + d * (r + off))
    return pts
def strap(bone, t, off, width, sd):
    armb = 'arm' in bone; R = [[tuple(p) for p in limb_ring(bone, t + s * width / 2, off + b, sd)] for s, b in ((-1, -.004), (-1, .004), (1, .004), (1, -.004))]
    if (sd < 0) != (not armb): R = [r[::-1] for r in R]
    g = rings(R, uvr=.05); return g
boot(Zk - .06, '长靴'); boot(Za + .09, '短靴', .010)
def wrap(bone, t0, t1, off, sd, turns, seed, name=None):
    rr = random.Random(seed); g = None; n = turns; armb = 'arm' in bone; prev = None; R = []
    for i in range(n * 3 + 1):
        u = i / (n * 3); o = off + (.0035 if i % 3 == 1 else .0005 if i % 3 == 0 else .0025) + rr.uniform(0, .0012); pts = limb_ring(bone, t0 + (t1 - t0) * u, o, sd); tilt = .010
        pts = [p + (Vector((sd, 0, 0)) if armb else Vector((0, 0, 1))) * tilt * math.sin(k / len(pts) * math.tau) for k, p in enumerate(pts)]; R.append([tuple(p) for p in (pts if (sd > 0) == (t1 > t0) or not armb else pts[::-1])])
    g = rings(R, uvr=.05); g.wear = np.tile([.0], len(g.v)); return g
em = lambda n, g, m: emit(n, g, m)
em('缠臂', wrap('lowerarm_l', El + .03, Wr - .01, .004, 1, 8, 1) + wrap('lowerarm_r', El + .03, Wr - .01, .004, -1, 8, 2), 'leather')
em('绑腿', wrap('calf_l', Za + .06, Zk - .05, .012, 1, 9, 3) + wrap('calf_r', Za + .06, Zk - .05, .012, -1, 9, 4), 'cloth')
# 绷带：哪里受伤缠哪里
for nm, b, a0, a1, sd in (('左臂', 'upperarm_l', Sx + .07, El - .03, 1), ('右臂', 'upperarm_r', Sx + .07, El - .03, -1), ('左腿', 'thigh_l', Zk + .07, Zk + .24, 1), ('右腿', 'thigh_r', Zk + .07, Zk + .24, -1)): em('绷带_' + nm, wrap(b, a0, a1, (.030 if F else .034) if 'arm' in b else .015, sd, 5, 7), 'bandage')
def body_wrap(z0, z1, off, turns, tilt=.02, n=36):
    R = []
    for i in range(turns * 3 + 1):
        z = z0 + (z1 - z0) * i / (turns * 3); R.append([tuple(p + Vector((0, 0, tilt * math.sin(j / n * math.tau + i * .5)))) for j, p in enumerate(body_ring(z, off + (.003 if i % 3 == 1 else 0), n))])
    return rings(R, uvr=.16)
em('绷带_腹', body_wrap(Zw - .03, Zw + .10, .036, 5), 'bandage'); em('绷带_胸', body_wrap(Zw + .15, Zs - .14, .036, 6, .035), 'bandage')
def head_ring(z, off, tilt=0, n=28, lim=.2):
    o0 = Vector((0, J['Head'][1] - .012, z)); row = []
    for j in range(n):
        a = j / n * math.tau; d = Vector((math.sin(a), -math.cos(a), 0)); o = o0 + Vector((0, 0, tilt * -math.cos(a))); hit = BV.ray_cast(o + d * .3, -d, .3); r = (hit[0] - o).length if hit[0] else .08; row.append(tuple(o + d * (min(r, lim) + off)))
    return row
Ze = ey[2]; em('绷带_头', rings([head_ring(Ze + .022 + .045 * i / 9, .005 + (.003 if i % 3 == 1 else 0), .008 * math.sin(i)) for i in range(10)], uvr=.09), 'bandage')
# 腰带、绳带、围巾、兜帽
def belt(z, off, hh, name, mat, twist=False):
    R = []; n = 40
    for dz, o in ((-1, -.004), (-1, .005), (1, .005), (1, -.004)): R.append([(Vector(p) + Vector((0, 0, 0))).to_tuple() for p in body_ring(z + dz * hh / 2, off + o, n)])
    return rings(R, uvr=.16)
buckle = boxg(Vector(body_ring(Zw + .01, .040)[0]), (.055, .012, .05), 'spine_01'); em('皮带', belt(Zw + .01, .034, .045, '', '') + buckle + boxg(Vector(body_ring(Zw - .02, .06)[9]), (.05, .10, .10), 'pelvis') + boxg(Vector(body_ring(Zw - .02, .055)[26]), (.10, .05, .08), 'pelvis'), 'leather')
def rope(z, off, r, ph):
    c = body_ring(z, off, 48); R = []; n = 6
    for j, p in enumerate(c): t = (c[(j + 1) % 48] - c[j - 1]).normalized(); u = Vector((0, 0, 1)); q = t.cross(u); R.append([tuple(p + (q * math.cos(a) + u * math.sin(a)) * r * (1 + .18 * math.cos(3 * a + j * 1.1))) for a in [i / n * math.tau + j * .35 for i in range(n)]])
    R.append(R[0]); g = rings(R, uvr=.012); return g
g = rope(Zw + .025, .040, .010, 0) + rope(Zw + .002, .041, .011, 1) + rope(Zw - .020, .043, .010, 2); p0 = body_ring(Zw, .055)[3]
for dx, L in ((0, .24), (.022, .18)): g = g + tubeg([p0 + Vector((dx, 0, 0)), p0 + Vector((dx * 1.2, -.006, -L * .5)), p0 + Vector((dx * 1.6, .0, -L))], .009, 'pelvis', 6, .013)
em('绳带', g, 'rope')
def scarf():
    R = []; c = Vector((0, J['neck_01'][1] - .008, Zn)); n = 34; prof = [(.030, -.060), (.062, -.052), (.074, -.025), (.060, .0), (.070, .018), (.060, .042), (.030, .048)]
    for r, z in prof:
        row = []
        for j in range(n): a = j / n * math.tau; d = Vector((math.sin(a), -math.cos(a), 0)); f = 1 + .20 * mn.noise(Vector((a * 2.2, z * 34, 3))) + .10 * math.sin(a * 5 + z * 60); row.append(tuple(c + Vector((d.x * (.048 + r * 1.02) * f, d.y * (.055 + r) * f, z - .030 * (-d.y) * (1 if d.y < 0 else .2) + .010 * math.sin(a * 3 + r * 40)))))
        R.append(row)
    g = rings(R, uvr=.12); g.sec = np.full(len(g.v), 1); return g
em('围巾', scarf(), 'cloth')
def hood(z_off=0):
    c = Vector((0, J['Head'][1] - .005, Ze + .02)); R = []; n = 22; m = 12
    for i in range(m + 1):   # 从额前向后包到颈
        th = .60 + (2.62 - .60) * i / m; row = []
        for j in range(n + 1):
            ph = (j / n * 2 - 1) * 1.62; d = Vector((math.sin(ph) * .86, -math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th + .35) + (-.55 if abs(ph) > 1.2 else 0) * (abs(ph) - 1.2)));
            r = .128 + .010 * mn.noise(Vector((ph * 3, th * 3, 1))) + (.012 if i == 0 else 0); y = -math.cos(th) * math.cos(ph * .55) * .118; z = math.sin(th) * math.cos(ph * .62) * .132; x = math.sin(ph) * .104; k = max(0, abs(ph) - .9) / .72; z -= k * .15 * (1 - .15 * abs(th)); x *= 1 + .12 * k; row.append(tuple(c + Vector((x, y + .012, z)) + Vector((x, y, z)).normalized() * .012 * mn.noise(Vector((ph * 4, th * 5, 2)))))
        R.append(row)
    wr = np.zeros((m + 1, n + 1)); wr[0] = 1; g = rings(R, close=False, uvr=.09, wear=wr.ravel()); w = np.zeros((len(g.v), len(OR))); lo = np.clip((Zn + .03 - g.v[:, 2]) / .06, 0, 1); w[:, OR.index('Head')] = 1 - lo; w[:, OR.index('neck_01')] = lo; g.w = w; g.sec = np.zeros(len(g.v), int); g.k = {q: np.zeros_like(g.v) for q in KN}; return g
def cowl():   # 兜帽：从头心往四周量头的外形，抹掉耳朵和下巴的起伏，再罩一层松布，前面留出脸
    c = Vector((0, J['Head'][1] + .004, ey[2] + .004)); m, n = 26, 56; fr = c.y - ey[1]; D = [[None] * n for _ in range(m + 1)]; r = np.zeros((m + 1, n))
    for i in range(m + 1):
        for j in range(n):
            a = j / n * math.tau; up = math.cos(a); h_ = (.078 if up > 0 else .118) * abs(up) ** 1.5 + .074 * (1 - abs(up) ** 1.5); t0 = math.atan2(h_, fr - .012 - .030 * (1 - abs(up)) - (.02 if up < 0 else 0) * -up); th = t0 + (math.pi - t0) * i / m
            d = Vector((math.sin(th) * math.sin(a), -math.cos(th), math.sin(th) * math.cos(a))); D[i][j] = d; hit = BV.ray_cast(c + d * .4, -d, .4); r[i, j] = min((hit[0] - c).length if hit[0] else .1, .205)
    q = r.copy()
    for _ in range(14): q = np.maximum((np.roll(q, 1, 1) + np.roll(q, -1, 1) + np.vstack([q[:1], q[:-1]]) + np.vstack([q[1:], q[-1:]])) / 4, r * .985 * (np.arange(m + 1)[:, None] < 1) + 0)
    q[-1] = q[-1].mean(); R = []
    for i in range(m + 1):
        row = []
        for j in range(n):
            d = D[i][j]; low = max(0, min(1, (-d.z - .25) * 2)); lump = mn.noise(Vector((d.x * 3.2, d.y * 3.2, d.z * 6 + 4))) * .007 + math.sin(d.z * 24 + 2.5 * d.x + 3 * mn.noise(d * 2)) * .0055 * low; o = max(q[i, j], r[i, j] - .012) + .015 + lump + (.007 if i == 0 else .004 if i == 1 else 0) + .012 * max(0, d.y) * (1 - low); row.append(tuple(c + d * o))
        R.append(row)
    R = [[tuple(Vector(p) - D[0][j] * .008 + Vector((0, .006, 0))) for j, p in enumerate(R[0])]] + R; wr = np.zeros((m + 2, n)); wr[1] = .5; g = rings(R, uvr=.13, wear=wr.ravel())
    lo = np.clip((Zn + .035 - g.v[:, 2]) / .07, 0, 1); lo2 = np.clip((Zn - .02 - g.v[:, 2]) / .06, 0, 1) * .6; g.w = np.zeros((len(g.v), len(OR))); g.w[:, OR.index('Head')] = 1 - lo; g.w[:, OR.index('neck_01')] = lo * (1 - lo2); g.w[:, OR.index('spine_03')] = lo * lo2; g.sec = np.zeros(len(g.v), int); g.k = {x: np.zeros_like(g.v) for x in KN}; return g
em('兜帽', cowl(), 'cloth')
wrapt = cloth('body', lambda p: p[2] - ey[2] > .062 - (0 if p[1] < ey[1] + .05 else min(.050, (p[1] - ey[1] - .05) * .5)) and abs(p[0]) < .13, .011, .010, 14, it=12)
def roll(z, off, r_, tilt, tw, seed):   # 额前拧成一股的布卷，绕头一圈
    C = [Vector(p) for p in head_ring(z, off, tilt, 110)]; R = []; n = len(C)
    for i, p in enumerate(C):
        t = (C[(i + 1) % n] - C[i - 1]).normalized(); u = Vector((0, 0, 1)); u = (u - t * u.dot(t)).normalized(); q = t.cross(u); rr = r_ * (1 + .18 * mn.noise(Vector((i * .12, seed, 0)))); R.append([tuple(p + (u * math.cos(b) * 1.25 + q * math.sin(b)) * rr * (1 + .13 * math.cos(2 * b + i / n * math.tau * tw))) for b in [k * math.tau / 10 for k in range(10)]])
    return rings(R + [R[0]], uvr=.02)
em('头巾', wrapt + roll(Ze + .060, .010, .015, -.022, 5, 1) + tubeg([(.012, J['Head'][1] + .098, Ze + .022), (.03, J['Head'][1] + .112, Ze + .010), (.012, J['Head'][1] + .118, Ze - .004)], .015, 'Head') + boxg((.02, J['Head'][1] + .112, Ze - .055), (.045, .007, .11), 'Head', Matrix.Rotation(.10, 3, 'Y')) + boxg((-.018, J['Head'][1] + .108, Ze - .045), (.036, .007, .09), 'Head', Matrix.Rotation(-.14, 3, 'Y')), 'cloth')
# 帽与盔
def lathe(prof, c, bone, sy=1.12, n=28, dent=.0):
    R = [[tuple(Vector(c) + Vector((math.sin(a) * r * (1 + dent * mn.noise(Vector((a * 2, z * 20, 1)))), -math.cos(a) * r * sy, z))) for a in [j / n * math.tau for j in range(n)]] for r, z in prof]; g = rings(R, uvr=.1); w = np.zeros((len(g.v), len(OR))); w[:, OR.index(bone)] = 1; g.w = w; g.k = {q: np.zeros_like(g.v) for q in KN}; g.sec = np.full(len(g.v), SEC[bone]); return g
top = h.v[body_i][:, 2].max(); hc = (0, J['Head'][1] - .012, Ze + .035); H = top - Ze - .035
helm = lathe([(.17, -.030), (.172, -.026), (.105, .006), (.102, .02), (.098, .05), (.080, .095), (.045, H + .012), (.004, H + .020)], hc, 'Head', 1.16); helm.wear = (np.hypot(helm.v[:, 0], (helm.v[:, 1] - hc[1]) / 1.16) > .165) * 1.
band = lathe([(.106, .002), (.109, .006), (.109, .024), (.104, .028)], hc, 'Head', 1.16); em('宽檐盔', helm + band + lathe([(.006, H + .015), (.010, H + .02), (.008, H + .045), (.001, H + .06)], hc, 'Head', 1, 8), 'metal')
em('草帽', lathe([(.235, -.02), (.237, -.014), (.112, .022), (.106, .045), (.098, .085), (.070, H + .010), (.004, H + .012)], hc, 'Head', 1.1, dent=.10), 'straw')
em('铁皮盔', lathe([(.104, -.045), (.108, -.040), (.107, .02), (.100, .055), (.080, .10), (.04, H + .012), (.004, H + .016)], hc, 'Head', 1.17, dent=.05) + boxg(Vector(hc) + Vector((0, -.121, -.03)), (.022, .008, .085), 'Head') + lathe([(.109, -.02), (.112, -.016), (.112, .004), (.108, .008)], hc, 'Head', 1.17), 'metal')
# 护甲
def cuirass(rows, z0, z1, off, seg, bone_soft=True, lam=True):
    g = None; c = J['spine_02'][1]
    for i in range(rows):
        za = z0 + (z1 - z0) * i / rows; zb = z0 + (z1 - z0) * (i + 1) / rows + .018; R = []
        for z, o in ((za, off - .006), (za, off + .006), (za + (zb - za) * .5, off + .007), (zb, off + .001)):
            row = []
            for j in range(seg):
                a = j / seg * math.tau; d = Vector((math.sin(a), -math.cos(a), 0)); q = Vector((0, c, min(z, Zs - .10))); hit = BV.ray_cast(q + d * .3, -d, .3); r = min((hit[0] - q).length if hit[0] else .15, .185) + o; row.append((d.x * r, c + d.y * r * (1.03 if d.y < 0 else 1), z))
            R.append(row)
        x = rings(R, uvr=.17); x.wear = np.repeat([1, 1, .1, .3], seg); g = x if g is None else g + x
        for j in range(0, seg, 5): a = j / seg * math.tau; p = Vector(R[2][j]); rv = boxg(p, (.012, .012, .012), 'spine_02'); fw, fk = follow(np.array([p])); rv.w = np.repeat(fw, 8, 0); rv.k = {q: np.repeat(fk[q], 8, 0) for q in KN}; g = g + rv
    return g
def shoulder(sd, w=.17, hh=.15, mat=0, n=3):
    b = 'upperarm_l' if sd > 0 else 'upperarm_r'; g = None
    for i in range(n): p = Vector((sd * (Sx + .015 + .042 * i), J['upperarm_l'][1], Zs + .072 - .010 * i)); x = plate(p, (sd * (.25 + .22 * i), 0, 1), (sd, 0, 0), .17 - .012 * i, .085, .062, b, th=.005); g = x if g is None else g + x
    return g
def limb_plate(bone, t, sd, w, hh, off, front=True):
    armb = 'arm' in bone; r = limb_ring(bone, t, off, sd)
    if armb: return plate(r[0], (0, 0, 1), (sd, 0, 0), w, hh, .035, bone)
    return plate(r[0], (0, -1, 0), (0, 0, 1), w, hh, .035, bone)
gre = limb_plate('calf_l', (Zk + Za) / 2 + .03, 1, .105, .27, .022) + limb_plate('calf_r', (Zk + Za) / 2 + .03, -1, .105, .27, .022) + limb_plate('calf_l', Zk + .01, 1, .10, .10, .030) + limb_plate('calf_r', Zk + .01, -1, .10, .10, .030)
vam = limb_plate('lowerarm_l', (El + Wr) / 2, 1, .085, .19, .012) + limb_plate('lowerarm_r', (El + Wr) / 2, -1, .085, .19, .012)
em('皮甲', cuirass(1, Zw + .0, Zs - .055, .034, 40) + strap2 if False else cuirass(2, Zw + .0, Zs - .055, .034, 40), 'leather')
em('甲片', cuirass(6, Zw - .01, Zs - .05, .036, 40) + shoulder(1) + shoulder(-1), 'metal'); em('板甲', cuirass(3, Zw - .02, Zs - .04, .042, 40) + shoulder(1, n=4) + shoulder(-1, n=4) + vam, 'metal'); em('胫甲', gre, 'metal')
em('单肩铁', shoulder(1, n=3) + plate(Vector((.03, J['spine_03'][1] - .135, Zs - .10)), (0, -1, .1), (.55, 0, 1), .035, .40, .012, 'spine_03', soft=True), 'metal')
# 背包、义肢
by = J['spine_03'][1] + .115
def pack():
    v = []; f = []; n, m = 10, 9; c = Vector((0, by + .075, Zs - .16)); R = []
    for i in range(m + 1):
        u = i / m; z = (u - .5) * .40; s = (1 - abs(2 * u - 1) ** 4) ** .5 * .9 + .1; R.append([tuple(c + Vector((math.copysign(abs(math.sin(a)) ** .6, math.sin(a)) * .145 * s, -math.copysign(abs(math.cos(a)) ** .6, math.cos(a)) * .085 * s, z + .012 * math.sin(a * 3)))) for a in [j / 20 * math.tau for j in range(20)]])
    g = rings(R, uvr=.12); w = np.zeros((len(g.v), len(OR))); w[:, OR.index('spine_03')] = 1; g.w = w; g.sec = np.full(len(g.v), 1); roll = tubeg([(-.19, by + .075, Zs + .07), (0, by + .08, Zs + .066), (.19, by + .075, Zs + .07)], .062, 'spine_03', 12); return g + roll
em('背包', pack(), 'cloth')
g = None
for sd in (1, -1):
    path = [(sd * .085, by, Zs - .28), (sd * .13, J['spine_03'][1], Zs - .20), (sd * .115, J['spine_03'][1] - .125, Zs - .10), (sd * .095, J['spine_03'][1] - .07, Zs + .035), (sd * .085, by, Zs + .0)]
    P = [Vector(p) for p in path]; O = []
    for i in range(17):
        t = i / 16 * 4; k = min(3, int(t)); a = t - k; p0, p1, p2, p3 = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, 4)]; p = .5 * ((2 * p1) + (p2 - p0) * a + (2 * p0 - 5 * p1 + 4 * p2 - p3) * a * a + (3 * p1 - p0 - 3 * p2 + p3) * a ** 3); hit = BV.find_nearest(p); p = hit[0] + hit[1] * .036 if hit[0] else p; O.append(p)
    x = rings([[tuple(p + Vector((q * .018, 0, 0)) + n * e) for q, e in ((-1, 0), (1, 0), (1, .006), (-1, .006))] for p in O for n in [BV.find_nearest(p)[1]]], uvr=.01); g = x if g is None else g + x
em('背带', g, 'leather')
def iron_arm(sd, kind):
    b1, b2 = ('lowerarm_l', 'hand_l') if sd > 0 else ('lowerarm_r', 'hand_r'); y, z = J[b1][1], J[b1][2]; X = lambda x, dy=0, dz=0: (sd * x, y + dy, z + dz); r = .036 if kind else .030
    g = tubeg([X(El - .035), X(El - .02), X(El + .03), X(El + .05)], r * 1.35, b1, 14, r * 1.2) + tubeg([X(El + .05), X(Wr - .06), X(Wr - .01)], r, b1, 12, r * .72)
    if kind:
        for dy in (-.024, .024): g = g + tubeg([X(El + .02, dy, .03), X(Wr - .03, dy * .8, .024)], .007, b1, 6)
        g = g + boxg(X(Wr + .035), (.075, .072, .034), b2)
        for q in range(4): g = g + tubeg([X(Wr + .07, -.028 + q * .019), X(Wr + .115, -.030 + q * .020, -.004), X(Wr + .150, -.030 + q * .020, -.022)], .0085, b2, 6, .006)
        g = g + tubeg([X(Wr + .02, -.035), X(Wr + .055, -.062, -.010)], .009, b2, 6)
    else: g = g + tubeg([X(Wr - .01), X(Wr + .03)], .013, b1, 8) + tubeg([X(Wr + .03), X(Wr + .075, 0, .015), X(Wr + .10, 0, -.015), X(Wr + .075, 0, -.05), X(Wr + .045, 0, -.04)], .009, b1, 7, .005)
    return g
def iron_leg(sd, kind):
    b1, b2 = ('calf_l', 'foot_l') if sd > 0 else ('calf_r', 'foot_r'); x, y = J[b1][0], J[b1][1]; X = lambda z, dy=0, dx=0: (x + dx, y + dy, z)
    if not kind: return tubeg([X(Zk + .05), X(Zk - .02), X(Zk - .06)], .062, b1, 14, .05) + tubeg([X(Zk - .06), X(.12, .015), X(.0, .02)], .036, b1, 10, .026) + tubeg([X(.02, .02), X(.0, .02)], .036, b1, 10)
    g = tubeg([X(Zk + .05), X(Zk - .03), X(Zk - .07)], .064, b1, 14, .052)
    for dx, dy in ((-.03, 0), (.03, 0), (0, .04)): g = g + tubeg([X(Zk - .06, dy, dx), X(Za + .02, dy * .6 + .02, dx * .8)], .014, b1, 8)
    return g + tubeg([X(Za + .03, .03), X(Za - .02, .03)], .038, b1, 10) + boxg((x, y - .045, .028), (.082, .235, .048), b2) + plate((x, y - .08, .062), (0, -.3, 1), (0, -1, 0), .085, .12, .02, b2)
for nm, sd, fn in (('左臂', 1, iron_arm), ('右臂', -1, iron_arm), ('左腿', 1, iron_leg), ('右腿', -1, iron_leg)):
    for kd, m in ((0, 'wood'), (1, 'metal')): g = fn(sd, kd); g.sec = np.full(len(g.v), 15); em(f'义肢_{nm}_{("木", "铁")[kd]}', g, m)
# 头发、胡须、珊瑚
def hair(test, L, name, clump=.5, layers=1, seed=1, droop=0, back=0):
    v, f, w, k = fromskin('body', test, 0); n = norms(v, f); rr = random.Random(seed); bd = border(f, len(v)); d = np.array([L * (.55 + .75 * abs(mn.noise(Vector(p) * 20 + Vector((seed, 0, 0)))) + clump * .6 * mn.noise(Vector((p[0] * 90, p[1] * 25, p[2] * 25)))) for p in v]); d[bd] = .0015; low = np.clip((Ze + .06 - v[:, 2]) / .12, 0, 1); p = v + n * np.maximum(d, .0015)[:, None]; p[:, 2] -= droop * low * d / L; p[:, 1] += back * d / L
    uv = [[(math.atan2(v[i][0], -(v[i][1] - J['Head'][1])) * .1, v[i][2] + v[i][1]) for i in q] for q in f]; g = G(p, f, uv, w, {q: k[q] for q in KN}, bd * 1., np.clip(.55 + d / L * .4, .3, 1)); return g
C = {tuple(i): 0 for i in ()}; hdv = np.array(bpy.data.objects['身体'].data.color_attributes['Color'].data[0].color) is None
def scalp(p):
    dz = p[2] - ey[2]; return p[2] > Zn + .02 and dz > .052 + (0 if p[1] < ey[1] + .055 else -min(.13, (p[1] - ey[1] - .055) * 1.35)) and (p[1] > ey[1] + .008 or dz > .060) and abs(p[0]) < .095
def tail(x0, z0, y0, L, r, n=9, side=0, knot=0):   # 一束头发垂下去；knot 为辫子的节数
    P = [Vector((x0 + side * .03 * (i / n), y0 + .022 * math.sin(min(1, i / n * 2.2) * math.pi * .5) + .010 * i / n, z0 - L * i / n)) for i in range(n + 1)]
    R = []
    for i, p in enumerate(P):
        u = i / n; q = r * (.75 + .5 * math.sin(math.pi * min(1, u * 1.25))) * (1 - .55 * u) * (1 + .28 * math.sin(u * knot * math.tau) if knot else 1 + .1 * mn.noise(Vector((u * 5, side, 1)))); R.append([(p.x + math.cos(a) * q * 1.15, p.y + math.sin(a) * q * .85, p.z) for a in [j * math.tau / 10 for j in range(10)]])
    g = rings(R, uvr=.03); w = np.zeros((len(g.v), len(OR))); lo = np.clip((Zn + .05 - g.v[:, 2]) / .14, 0, 1); w[:, OR.index('Head')] = 1 - lo; w[:, OR.index('neck_01')] = lo * .55; w[:, OR.index('spine_03')] = lo * .45; g.w = w; g.sec = np.zeros(len(g.v), int); g.k = {q: np.zeros_like(g.v) for q in KN}; g.wear = np.repeat(np.linspace(0, 1, n + 1) ** 4, 10); return g
MX = sys.argv[3]; LIM = .002
def proxy(path, keep=None):
    p = mh.Proxy(h, f'{MX}/{path}.mhclo'); w = p.w.copy(); up = OR.index('spine_03')
    for b in OR:
        if 'clavicle' in b or 'arm' in b: w[:, up] += w[:, OR.index(b)]; w[:, OR.index(b)] = 0   # 抬胳膊不扯头发
    v = p.v.copy()
    for i in np.nonzero(v[:, 2] < Zn + .03)[0]:   # 垂到肩背的头发要在衣服外面
        q = BV.find_nearest(Vector(v[i])); d = (Vector(v[i]) - q[0]).dot(q[1]); t = .034 * min(1, (Zn + .03 - v[i, 2]) / .06)
        if d < t: v[i] += np.array(q[1]) * (t - d)
    ix = [i for i, f in enumerate(p.f) if keep is None or keep(v[f].mean(0))]; u = sorted({a for i in ix for a in p.f[i]}); m = {a: i for i, a in enumerate(u)}
    return G(v[u], [[m[a] for a in p.f[i]] for i in ix], [p.uv[i] for i in ix], w[u], {q: p.k[q][u] for q in KN})
def hem(name, g, lim=None): g.ao = np.clip((g.v[:, 2] - Zn) / .4, 0, 1); g.sec = np.zeros(len(g.v), int); return emit(name, g, 'hair', lim=lim or LIM)   # G 存离颈根的高度，戴帽子时按高度收掉头顶
for nm, f in (('短发1', 'short01'), ('短发2', 'short02'), ('短发3', 'short03'), ('短发4', 'short04'), ('齐发2', 'bob02'), ('披发', 'long01'), ('马尾', 'ponytail01')): hem(nm, proxy(f'hair/{f}/{f}'))
bun = lathe([(.004, -.030), (.022, -.024), (.031, -.004), (.028, .014), (.015, .027), (.003, .030)], (0, J['Head'][1] + .070, top + .004), 'Head', 1.0, 18, .22)
bun.uv = [[(.16 + .10 * (math.atan2(bun.v[a][0], bun.v[a][1] - J['Head'][1] - .07) / math.tau % 1), .62 + 2.2 * (bun.v[a][2] - top)) for a in q] for q in bun.f]
hem('束发', proxy('hair/ponytail01/ponytail01', lambda c: c[1] < J['Head'][1] + .075 and c[2] > Zn + .05) + bun)
g = proxy('eyelashes/eyelashes02/eyelashes02'); g.sec = np.zeros(len(g.v), int); emit('睫毛', g, 'hair', lim=.0003)
def cards(test, L, n, seed, wd=.0075, out=.35, fwd=0):
    """胡须：从皮肤上长出的一片片毛，根部贴着脸，往下弯"""
    fs = [q for g, q, _ in h.faces if g == 'body' and test(h.v[q].mean(0))]; ar = np.array([np.linalg.norm(np.cross(h.v[q[2]] - h.v[q[0]], h.v[q[-1]] - h.v[q[1]])) for q in fs]); rr = np.random.default_rng(seed); g = None; V = []; F = []; UV = []; W = []; K = {q: [] for q in KN}
    for t in rr.choice(len(fs), n, p=ar / ar.sum()):
        q = fs[t]; a, b = rr.random(2); c = np.array([(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b])[:len(q)]; c /= c.sum(); p = c @ h.v[q]; nr = np.array(BV.find_nearest(Vector(p))[1]); dn = np.array([rr.normal(0, .16) - p[0] * 1.5, fwd, -1.]); dn = dn - nr * (dn @ nr) * .75; dn /= np.linalg.norm(dn); sd = np.cross(nr, dn); sd /= np.linalg.norm(sd); l = L(p) * rr.uniform(.7, 1.15); k0 = len(V); lane = rr.integers(8) / 8
        for i in range(4):
            u = i / 3; e = p + dn * l * u + nr * (.0008 + l * out * u * (1.15 - u * .7)) + np.array([0, 0, -l * .22 * u * u])
            for sg in (-1, 1): V.append(e + sd * sg * wd * (.55, 1, .7, .06)[i]); W.append(c @ h.w[q]); [K[x].append(c @ h.keys[x][q]) for x in KN]
        for i in range(3): F.append([k0 + 2 * i, k0 + 2 * i + 1, k0 + 2 * i + 3, k0 + 2 * i + 2]); UV.append([(lane, 1 - i / 3), (lane + .125, 1 - i / 3), (lane + .125, 1 - (i + 1) / 3), (lane, 1 - (i + 1) / 3)])
    return G(np.array(V), F, UV, np.array(W), {q: np.array(K[q]) for q in KN})
print('头关节比眼低', Ze - J['Head'][2], '颈', Ze - Zn, 'Ze', Ze, ey); jaw = lambda p: ey[2] - .135 < p[2] < ey[2] - .078 and p[1] < ey[1] + .050
if not F:
    side = lambda p: max(0, 1 - abs(p[0]) / .05); lip = lambda p: abs(p[0]) < .026 and ey[2] - .0615 < p[2] < ey[2] - .050 and p[1] < ey[1] + .01; low = lambda p: jaw(p) and not (abs(p[0]) < .027 and p[2] > ey[2] - .083)
    hem('短须', cards(low, lambda p: .014, 900, 5, .0040, .30), lim=.0035)
    hem('长须', cards(low, lambda p: .022 + .075 * side(p), 950, 7, .0050, .22), lim=.0035)
    hem('山羊胡', cards(lambda p: low(p) and abs(p[0]) < .024 and p[1] < ey[1] + .03, lambda p: .045, 330, 9, .0042, .2), lim=.0035)
def coral():
    g = None; pts = []
    for i in body_i[::7]:
        p = h.v[i]; b = OR[int(h.w[i].argmax())]
        if b in ('Head', 'neck_01', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'spine_03', 'clavicle_l', 'clavicle_r') and (p[1] > ey[1] + .055 or 'arm' in b and p[2] > Zs or b in ('neck_01',)) and mn.noise(Vector(p) * 9 + Vector((5, 0, 0))) > .10 and rnd.random() < .5: pts.append((p, b))
    for p, b in pts:
        q = BV.find_nearest(Vector(p)); n = q[1]; L = rnd.uniform(.006, .022); e = (n + Vector((rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(-.2, .6)))).normalized(); x = tubeg([q[0] - n * .004, q[0] + n * L * .5, q[0] + n * L * .5 + e * L * .7], rnd.uniform(.004, .008), b, 5, .0025); x.w = np.repeat(h.w[body_i[BK.query(p)[1]]][None], len(x.v), 0); g = x if g is None else g + x
    return g
em('礁角', coral(), 'coral')
tot = {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'}; print(sex, len(tot), '件', tot)
for o in bpy.data.objects:
    for k in ('src',):
        if k in o: del o[k]
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_morph=True, export_morph_normal=True, export_vertex_color='ACTIVE', export_skins=True, export_def_bones=False, export_all_influences=False)
