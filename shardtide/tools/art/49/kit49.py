"""49 号扩展：在 ceramic_kit 之上加 SDF 捏塑、逐面材质、釉色浓淡绘制、碎陶片、藤壶和成组渲染。ceramic_kit 本身不改。"""
import sys, os, math, json; sys.path.insert(0, 'tools/art')
from ceramic_kit import *
import ceramic_kit as CK
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix, Euler, noise as mnoise
from mathutils.bvhtree import BVHTree
PI = math.pi; S = math.sin; C = math.cos
OUT = 'tools/art/out'
def lerp(a, b, t): return a+(b-a)*t
def sat(x): return min(1., max(0., x))
def sstep(a, b, x): x = np.clip((x-a)/(b-a), 0, 1); return x*x*(3-2*x)
def ease(t): t = sat(t); return t*t*(3-2*t)

# ---------- 噪声（numpy 向量化，周期无关）
def _h(ix, iy, iz, seed):
    n = (ix*374761393+iy*668265263+iz*2147483647+seed*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff; n = ((n ^ (n >> 16))*2246822519) & 0xffffffff
    return ((n ^ (n >> 15)) & 0xffffff)/0xffffff
def vnoise(P, freq=1., seed=0):
    Q = np.asarray(P, float)*freq; I = np.floor(Q).astype(np.int64); f = Q-I; u = f*f*f*(f*(f*6-15)+10); r = 0.
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[..., 0] if dx else 1-u[..., 0])*(u[..., 1] if dy else 1-u[..., 1])*(u[..., 2] if dz else 1-u[..., 2])
                r = r+w*_h(I[..., 0]+dx, I[..., 1]+dy, I[..., 2]+dz, seed)
    return r*2-1
def fbm(P, freq=1., seed=0, octv=3):
    r = 0.; a = 1.; t = 0.
    for o in range(octv): r = r+a*vnoise(P, freq*2**o, seed+o*17); t += a; a *= .5
    return r/t
def n1(co, freq=1., seed=0): return float(vnoise(np.array([[co[0], co[1], co[2]]]), freq, seed)[0])

# ---------- SDF
def ln(v): return np.linalg.norm(v, axis=-1)
def A(*v): return np.array(v, float)
def sph(P, c, r): return ln(P-A(*c))-r
def ell(P, c, r):
    r = A(*r); q = P-A(*c); k0 = ln(q/r); k1 = ln(q/(r*r))+1e-9; return k0*(k0-1)/k1
def cap(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = A(*a); b = A(*b); ba = b-a; t = np.clip(((P-a)@ba)/(ba@ba), 0, 1); return ln(P-a-t[..., None]*ba)-(ra+(rb-ra)*t)
def box(P, c, h, r=.0, R=None):
    q = P-A(*c)
    if R is not None: q = q@R
    q = np.abs(q)-(A(*h)-r); return ln(np.maximum(q, 0))+np.minimum(q.max(-1), 0)-r
def rotm(rx=0, ry=0, rz=0): return np.array(Euler((rx, ry, rz)).to_matrix())
def loc(P, c, rot=(0, 0, 0), s=1.): return ((P-A(*c))@rotm(*rot))/s
def cyl(P, c, r, h, rd=.0):
    q = P-A(*c); d = np.stack([np.hypot(q[..., 0], q[..., 1])-r+rd, np.abs(q[..., 2])-h+rd], -1); return np.minimum(d.max(-1), 0)+ln(np.maximum(d, 0))-rd
def tor(P, c, R, r):
    q = P-A(*c); return np.hypot(np.hypot(q[..., 0], q[..., 1])-R, q[..., 2])-r
def su(a, b, k): h = np.maximum(k-np.abs(a-b), 0)/k; return np.minimum(a, b)-h*h*k*.25
def ss(a, b, k): return -su(-a, b, k)          # a 减去 b
def si(a, b, k): return -su(-a, -b, k)
def poly(P, pts, rs):                          # 一条折线泥条
    d = cap(P, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts)-1): d = np.minimum(d, cap(P, pts[i], pts[i+1], rs[i], rs[i+1]))
    return d

def bmesh_of(V, F): m = bpy.data.meshes.new('n'); m.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); m.update(); return m
def apply_mod(m, kind, **kw):
    o = bpy.data.objects.new('t', m); bpy.context.scene.collection.objects.link(o); md = o.modifiers.new('m', kind)
    for k, v in kw.items(): setattr(md, k, v)
    dg = bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return r
def decimate(m, tris):
    n = sum(len(p.vertices)-2 for p in m.polygons); return apply_mod(m, 'DECIMATE', ratio=min(1., tris/n), use_collapse_triangulate=True) if n > tris else m

def sdf_mesh(f, lo, hi, res, tris, cutz=None):
    """surface nets 取等值面，减面后用场的梯度写回平滑法线，低面数也保得住捏塑的起伏。"""
    lo = A(*lo); hi = A(*hi); n = np.ceil((hi-lo)/res).astype(int)+1; ax = [lo[i]+np.arange(n[i])*res for i in range(3)]
    D = np.empty(n)
    for i in range(0, n[0], 24):
        G = np.stack(np.meshgrid(ax[0][i:i+24], ax[1], ax[2], indexing='ij'), -1); D[i:i+24] = f(G)
    D[0] = D[-1] = 1; D[:, 0] = D[:, -1] = 1; D[:, :, 0] = D[:, :, -1] = 1
    s = D < 0; acc = np.zeros(tuple(n-1)+(3,)); cnt = np.zeros(tuple(n-1))
    base = [slice(0, -1)]*3
    for a in range(3):
        b, c = [k for k in range(3) if k != a]
        for ob in (0, 1):
            for oc in (0, 1):
                s0 = [None]*3; s0[a] = slice(0, -1); s0[b] = slice(ob, n[b]-1+ob); s0[c] = slice(oc, n[c]-1+oc); s1 = list(s0); s1[a] = slice(1, None)
                d0, d1 = D[tuple(s0)], D[tuple(s1)]; x = (d0 < 0) != (d1 < 0); t = np.where(x, d0/np.where(x, d0-d1, 1), 0)
                p = np.zeros(acc.shape); p[..., a] = t; p[..., b] = ob; p[..., c] = oc; acc += p*x[..., None]; cnt += x
    act = cnt > 0; idx = -np.ones(act.shape, int); idx[act] = np.arange(act.sum()); I = np.argwhere(act); V = lo+(I+acc[act]/cnt[act][:, None])*res; F = []
    for a in range(3):
        b, c = (a+1) % 3, (a+2) % 3; sl0 = [slice(None)]*3; sl1 = [slice(None)]*3; sl0[a] = slice(0, -1); sl1[a] = slice(1, None)
        x = s[tuple(sl0)] != s[tuple(sl1)]; E = np.argwhere(x); E = E[(E[:, b] > 0) & (E[:, c] > 0) & (E[:, b] < n[b]-1) & (E[:, c] < n[c]-1)]
        fl = s[tuple(sl0)][tuple(E.T)]; eb = np.eye(3, dtype=int)[b]; ec = np.eye(3, dtype=int)[c]
        q = np.stack([idx[tuple((E-o).T)] for o in (0*eb, eb, eb+ec, ec)], 1); q[~fl] = q[~fl][:, ::-1]; F.append(q)
    F = np.concatenate(F); m = bmesh_of(V, F); m = decimate(m, tris); b = bmesh.new(); b.from_mesh(m)
    if cutz is not None: bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, cutz), plane_no=(0, 0, 1), clear_inner=True)
    bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS'); b.to_mesh(m); b.free()
    return grad_normals(m, f, res*.6)
def grad_normals(m, f, h=.01):
    m.polygons.foreach_set('use_smooth', [True]*len(m.polygons))
    P = np.array([v.co for v in m.vertices]); g = np.stack([f(P+h*np.eye(3)[a])-f(P-h*np.eye(3)[a]) for a in range(3)], -1); g /= ln(g)[:, None]+1e-9
    if len(m.polygons):
        fn = np.array([v.normal for v in m.vertices]); 
        if (g*fn).sum() < 0: m.flip_normals()
        bad = (g*np.array([v.normal for v in m.vertices])).sum(1) < .2; g[bad] = np.array([v.normal for v in m.vertices])[bad]
    m.normals_split_custom_set_from_vertices([tuple(q) for q in g]); return m

# ---------- 网格工具
def P_of(m): a = np.empty(len(m.vertices)*3); m.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def setP(m, P): m.vertices.foreach_set('co', np.asarray(P).ravel()); m.update(); return m
def bump(m, amp, freq=3., seed=0, octv=2, axis=None):
    """沿法线起伏：手捏、风化。"""
    P = P_of(m); N = np.array([v.normal for v in m.vertices]); d = fbm(P, freq, seed, octv)*amp; return setP(m, P+N*d[:, None])
def warp(m, fn): return setP(m, fn(P_of(m)))
def join(ms):
    V = []; F = []
    for m in ms: o = len(V); V += [tuple(v.co) for v in m.vertices]; F += [tuple(o+i for i in p.vertices) for p in m.polygons]
    return mesh(V, F)
def clip_z(m, z=-.05):
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=True); m = bpy.data.meshes.new('c'); b.to_mesh(m); b.free(); return m
def rock(size, seed=0, n=14, bevel=.05, sharp=.0, rough=.02):
    """凸包削出的石块，棱角略磨圆。"""
    rng = np.random.default_rng(seed); v = rng.normal(size=(n, 3)); v /= ln(v)[:, None]; v *= rng.uniform(.8, 1.05, (n, 1)); b = bmesh.new()
    for p in v: b.verts.new(p*A(*size))
    r = bmesh.ops.convex_hull(b, input=b.verts[:]); bmesh.ops.delete(b, geom=[g for g in b.verts if not g.link_faces], context='VERTS')
    bmesh.ops.dissolve_limit(b, angle_limit=math.radians(14), verts=b.verts[:], edges=b.edges[:])
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel*min(size), segments=1, profile=.6, affect='EDGES', clamp_overlap=True)
    bmesh.ops.recalc_face_normals(b, faces=b.faces); m = bpy.data.meshes.new('r'); b.to_mesh(m); b.free(); return m
def shard(r=.3, seed=0, thick=.035, cover=.9, squash=1., cells=3, lip=False):
    """碎陶片：弧面多边形，外釉内胎，断口露胎。用 shard_mat 上色。局部坐标外凸朝 +Z。"""
    rng = np.random.default_rng(seed); k = rng.integers(5, 8); a = np.sort((np.arange(k)+rng.uniform(-.28, .28, k))/k*2*PI); rr = rng.uniform(.62, 1.12, k)*r*cover
    ring = np.stack([np.cos(a)*rr, np.sin(a)*rr*squash], 1); pts = []
    for i in range(k):
        p, q = ring[i], ring[(i+1) % k]; pts += [p, (p+q)/2+rng.normal(0, .035*r, 2)]
    pts = np.array(pts); n = len(pts); R = r*rng.uniform(1.0, 1.5); cz = lambda x, y: math.sqrt(max(0, R*R-x*x-y*y*.75))-R
    V = []; F = []
    for side, off in ((0, 0.), (1, -thick)):
        V.append((0, 0, cz(0, 0)+off))
        for s in (.55, 1.):
            for p in pts: V.append((p[0]*s*(1-side*.03), p[1]*s*(1-side*.03), cz(p[0]*s, p[1]*s)+off))
    o = 1+2*n
    for i in range(n):
        j = (i+1) % n; F += [(0, 1+i, 1+j), (1+i, 1+n+i, 1+n+j, 1+j), (o, o+1+j, o+1+i), (o+1+i, o+1+j, o+1+n+j, o+1+n+i), (1+n+i, o+1+n+i, o+1+n+j, 1+n+j)]
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); m['n'] = n; return m
def shard_parts(m, n=None):
    """拆成（外釉面，内面，断口）三块，便于分别上釉。"""
    n = m['n']; fs = [tuple(p.vertices) for p in m.polygons]; V = [tuple(v.co) for v in m.vertices]; g = [[], [], []]
    for i, f in enumerate(fs): g[(0, 0, 1, 1, 2)[i % 5]].append(f)
    out = []
    for q in g:
        ids = sorted({i for f in q for i in f}); mp = {v: i for i, v in enumerate(ids)}; out.append(mesh([V[i] for i in ids], [tuple(mp[i] for i in f) for f in q]))
    return out
def place(m, at, rot=(0, 0, 0), s=1.): return xf(m, at, rot, s)
def crack_cut(m, planes):
    """用若干平面切掉一侧（break line 再加噪声），断口封面。返回网格。planes=[(点, 法线), ...]，去掉法线所指一侧。"""
    b = bmesh.new(); b.from_mesh(m)
    for co, no in planes:
        r = bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=co, plane_no=no, clear_outer=True); 
        ed = [e for e in b.edges if e.is_boundary]; bmesh.ops.holes_fill(b, edges=ed, sides=0)
    bmesh.ops.recalc_face_normals(b, faces=b.faces); m = bpy.data.meshes.new('k'); b.to_mesh(m); b.free(); return m
_barn = None
def barnacles(pts, seed=0, r=(.03, .07)):
    """藤壶：一堆小火山口，pts=[(位置, 法线)...]。"""
    rng = np.random.default_rng(seed); ms = []
    for p, n in pts:
        s = rng.uniform(*r); m = lathe([(1.05, -.25), (.8, .35), (.5, .8), (.3, .72), (.0, .35)], segs=6, sub=1); q = Vector(n).to_track_quat('Z', 'Y').to_euler(); ms.append(xf(m, p, tuple(q), s))
    return join(ms)
def surf_points(m, k, seed=0, cond=None):
    rng = np.random.default_rng(seed); ps = [p for p in m.polygons if (cond is None or cond(p.center, p.normal))]; w = np.array([p.area for p in ps]); 
    if not len(ps): return []
    ix = rng.choice(len(ps), k, p=w/w.sum()); out = []
    for i in ix:
        p = ps[i]; vs = [np.array(m.vertices[j].co) for j in p.vertices[:3]]; a, b = rng.uniform(size=2); 
        if a+b > 1: a, b = 1-a, 1-b
        out.append((tuple(vs[0]+(vs[1]-vs[0])*a+(vs[2]-vs[0])*b), tuple(p.normal)))
    return out
def sand_skirt(r_in, r_out, h, seed=0, segs=40, fx=1., fy=1., rings=5, dent=None, amp=.25):
    """根部淤沙：贴地隆起，外缘没入地面。"""
    V = []; F = []; rng = np.random.default_rng(seed)
    for j in range(rings+1):
        t = j/rings; 
        for i in range(segs):
            a = 2*PI*i/segs; k = 1+amp*n1((C(a)*1.7, S(a)*1.7, seed), 1., seed); r = lerp(r_in, r_out*k, t); z = h*(1-t)**1.6*(1+.5*n1((C(a)*2.3, S(a)*2.3, seed+5.), 1., 3))-.05*t
            V.append((C(a)*r*fx, S(a)*r*fy, z))
    for j in range(rings):
        for i in range(segs): i2 = (i+1) % segs; F.append((j*segs+i, (j+1)*segs+i, (j+1)*segs+i2, j*segs+i2))
    return mesh(V, F)

# ---------- 模型：逐面材质、釉色浓淡、局部尺度的环境遮蔽
class Model49(Model):
    def __init__(s, id, ground=True, ao=None): super().__init__(id); s.ground = ground; s.ao = ao; s.meta = {}; s.tone = None
    def part(s, name, pivot=(0, 0, 0), parent=None):
        p = super().part(name, pivot, parent); p.opts = []
        def add(m, mat=MAIN, team=0., tone=0., _p=p): Part.add(_p, m, mat, team); _p.opts.append(tone); return _p
        p.add = add; return p
    def build(s):
        V, F, N, mats, team, pidx, tones, fm, NC = [], [], [], [], [], [], [], [], []
        for pi, p in enumerate(s.parts):
            for (m, mat, tm), tone in zip(p.geo, p.opts):
                if not m.has_custom_normals:
                    m = m.copy(); m.polygons.foreach_set('use_smooth', [True]*len(m.polygons)); m.set_sharp_from_angle(angle=math.radians(42))
                cn = np.empty(len(m.loops)*3); m.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); key = {}
                for f in m.polygons:
                    fmat = mat(f.center, f.normal) if callable(mat) else mat; ids = []
                    for li, vi in zip(f.loop_indices, f.vertices):
                        k = (vi, fmat)
                        if k not in key:
                            co = m.vertices[vi].co; key[k] = len(V); V.append(tuple(co)); mats.append(fmat); pidx.append(pi)
                            team.append(float(tm(co)) if callable(tm) else float(tm)); tn = float(tone(co)) if callable(tone) else float(tone); tones.append(tn+(s.tone(co) if s.tone else 0.))
                        ids.append(key[k]); NC.append(tuple(cn[li]))
                    F.append(tuple(ids))
        me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); n = len(V); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.normals_split_custom_set(NC)
        BV = [Vector(v) for v in V]; BF = list(F)
        if s.ground: BV += [Vector((-30, -30, -.001)), Vector((30, -30, -.001)), Vector((30, 30, -.001)), Vector((-30, 30, -.001))]; BF.append((n, n+1, n+2, n+3))
        bvh = BVHTree.FromPolygons(BV, BF); k = 56; i = np.arange(k)+.5; ph = np.arccos(1-2*i/k); th = PI*(1+5**.5)*i; dirs = np.stack([np.cos(th)*np.sin(ph), np.sin(th)*np.sin(ph), np.cos(ph)], 1)
        size = max(.4, max(abs(c) for v in V for c in v)); dist = s.ao or min(max(size*.7, .5), 1.8); vn = np.zeros((n, 3)); 
        for f in me.polygons:
            for li, vi in zip(f.loop_indices, f.vertices): vn[vi] += NC[li]
        vn /= ln(vn)[:, None]+1e-9; ao = np.ones(n); curv = np.zeros(n); cnt = np.zeros(n); co = np.array(V)
        ed = np.empty(len(me.edges)*2, int); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2); a, b = ed[:, 0], ed[:, 1]; d = co[b]-co[a]; L = ln(d)+1e-6; c = ((vn[b]-vn[a])*d).sum(1)/L/L
        np.add.at(curv, a, c); np.add.at(curv, b, c); np.add.at(cnt, a, 1); np.add.at(cnt, b, 1); curv /= np.maximum(cnt, 1)
        pool = np.clip(.5-.42*np.tanh(curv*min(.16, .05+.04*size))+np.array(tones), 0, 1); dv = [Vector(q) for q in dirs]; W = vn@dirs.T
        for i in range(n):
            o = BV[i]+Vector(vn[i])*.006; w = W[i]; hit = tot = 0.
            for q in np.nonzero(w > .08)[0]:
                tot += w[q]; r = bvh.ray_cast(o, dv[q], dist)
                if r[0] is not None: hit += w[q]*(1-(r[3]/dist)**1.3)
            ao[i] = 1-hit/max(tot, 1e-6)
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', np.stack([ao, team, np.array(mats)/8., pool], 1).astype('f4').ravel())
        me.uv_layers.new(name='UV0'); uv = me.uv_layers.new(name='Part'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
        u = np.zeros((len(li), 2), 'f4'); u[:, 0] = np.array(pidx)[li]; uv.data.foreach_set('uv', u.ravel()); me.color_attributes.active_color = col
        s.obj = bpy.data.objects.new(s.id, me); bpy.context.scene.collection.objects.link(s.obj); s.tris = sum(len(f)-2 for f in F); s.pidx = np.array(pidx); return s.obj
    def export(s, out=OUT):
        assert len(s.parts) <= 16, s.id
        if not s.clips: s.clip('idle', .05, lambda t: {})
        t = super().export(out); fp = f'{out}/{s.id}.anim.json'; J = json.load(open(fp)); P = P_of(s.obj.data); J['meta'] = {'tris': t, 'bounds': [[round(float(x), 3) for x in P.min(0)], [round(float(x), 3) for x in P.max(0)]], **s.meta}
        json.dump(J, open(fp, 'w'), separators=(',', ':')); return t

# ---------- 预览渲染：每个物件可带自己的配色
PAL = dict(PALETTES)
PAL['ore'] = ((.50, .455, .39), (.035, .10, .36), (.36, .25, .18), .6)      # 釉矿：第二釉为钴蓝，队伍色通道借作铜红
PAL['wet'] = ((.46, .40, .32), (.15, .115, .09), (.36, .25, .17), .42)      # 滩涂湿泥
PAL['dry'] = ((.68, .63, .54), (.30, .22, .15), (.47, .33, .22), .7)       # 台地干土：白坯泥
COPPER = (.42, .035, .03); ORANGE = (.90, .35, .05); BLUE = (.015, .21, .55)
_mats = {}
def mat_of(pal, team):
    k = (pal, team)
    if k not in _mats or _mats[k].name not in bpy.data.materials:
        CK.PALETTES[pal] = PAL[pal]; m = preview_material(pal, team); _mats[k] = m
    return _mats[k]
_sand = None
def render(items, path, cam=None, tgt=(0, 0, .5), w=1200, h=700, samples=20, lens=50, elev=35, az=0, dist=12, sand=True, sil=False, denoise=True, sun=3.6):
    """items=[dict(m=模型, at=(x,y), rot=度, clip=, t=, pal=, team=, z=)]。镜头默认从 +X 看过来，与 ceramic_kit.preview 的光一致。"""
    sc = bpy.context.scene; hide = list(sc.objects); objs = []
    for o in hide: o.hide_render = True
    for it in items:
        m = it['m']; me = m.pose_mesh(it['clip'], it.get('t', 0)) if it.get('clip') else m.obj.data.copy(); me.materials.clear()
        if sil:
            bm = bpy.data.materials.get('blk') or bpy.data.materials.new('blk'); bm.use_nodes = True; N = bm.node_tree.nodes; N.clear(); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); ou = N.new('ShaderNodeOutputMaterial'); bm.node_tree.links.new(e.outputs[0], ou.inputs[0]); me.materials.append(bm)
        else: me.materials.append(mat_of(it.get('pal', m.meta.get('pal', 'neutral')), it.get('team', m.meta.get('team', ORANGE))))
        o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = (*it.get('at', (0, 0)), it.get('z', 0)); o.rotation_euler = (0, 0, math.radians(it.get('rot', -35))); o.scale = (it.get('s', 1.),)*3; objs.append(o)
    if sand and not sil:
        pm = mesh([(-120, -120, 0), (120, -120, 0), (120, 120, 0), (-120, 120, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.30, .25, .19, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    tg = Vector(tgt); e = math.radians(elev); z = math.radians(az); cam_o = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam_o.data.lens = lens; cam_o.data.clip_end = 500; sc.collection.objects.link(cam_o); cam_o.location = tg+Vector((C(e)*C(z)*dist, C(e)*S(z)*dist, S(e)*dist)); cam_o.rotation_euler = (tg-cam_o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam_o; objs.append(cam_o)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = sun; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1) if sil else (.42, .55, .72, 1); bg.inputs[1].default_value = 1. if sil else .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 4 if sil else samples; sc.cycles.use_denoising = denoise and not sil; sc.cycles.max_bounces = 3; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard' if sil else 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False
