"""46 号扩展：在 ceramic_kit 之上加手工痕迹、淋釉分界、足端反解与打滑检测。只供烬山单位（二）使用。"""
import sys; sys.path.insert(0, 'tools/art')
import ceramic_kit as ck
from ceramic_kit import *
from mathutils import noise as mnoise, Quaternion
S, C, PI = math.sin, math.cos, math.pi

# ---------- 曲线 ----------
def lerp(a, b, t): return a+(b-a)*t
def sm(t): t = min(1., max(0., t)); return t*t*(3-2*t)
def ein(t, p=2.): return min(1., max(0., t))**p
def eout(t, p=2.): return 1-(1-min(1., max(0., t)))**p
def key(t, ks):
    """关键帧：ks=[(t, value(s), ease)]，ease 是到达这一帧所用的曲线：s 平滑 i 加速 o 减速 l 线性 b 回弹"""
    if t <= ks[0][0]: return ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t <= b[0]:
            u = (t-a[0])/max(1e-6, b[0]-a[0]); e = b[2] if len(b) > 2 else 's'
            u = {'s': sm(u), 'i': ein(u, 2.2), 'o': eout(u, 2.4), 'l': u, 'b': 1+2.2*(u-1)**3+1.2*(u-1)**2, 'x': ein(u, 3.5)}[e]
            if hasattr(a[1], '__len__'): return tuple(lerp(p, q, u) for p, q in zip(a[1], b[1]))
            return lerp(a[1], b[1], u)
    return ks[-1][1]
def ring_out(t, t0, freq, damp, amp=1.):
    """磕碰后的余颤"""
    return 0. if t < t0 else amp*S((t-t0)*freq*2*PI)*math.exp(-(t-t0)*damp)

# ---------- 网格工具 ----------
def _bm(m): b = bmesh.new(); b.from_mesh(m); return b
def _me(b, name='m'): m = bpy.data.meshes.new(name); b.to_mesh(m); b.free(); return m
def warp(m, fn):
    m = m.copy()
    for v in m.vertices: v.co = fn(Vector(v.co))
    m.update(); return m
def flipfix(m):
    b = _bm(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); return _me(b)
def join(*ms):
    V, F = [], []
    for m in ms: o = len(V); V += [tuple(v.co) for v in m.vertices]; F += [tuple(o+i for i in f.vertices) for f in m.polygons]
    return mesh(V, F)
def hand(m, amp=.008, freq=3., seed=0):
    """手捏的不匀：低频起伏，沿法线"""
    m = m.copy(); m.update(); off = Vector((seed*7.3, seed*3.1, seed*1.7)); ns = [v.normal.copy() for v in m.vertices]
    for v, n in zip(m.vertices, ns): v.co += n*amp*(mnoise.noise(v.co*freq+off)+.5*mnoise.noise(v.co*freq*2.3+off))
    m.update(); return m
def dents(m, pts, r=.05, d=.012):
    """指印：在给定点压出浅窝，窝边微微隆起"""
    m = m.copy(); m.update(); ns = [v.normal.copy() for v in m.vertices]; P = [Vector(p) for p in pts]
    for v, n in zip(m.vertices, ns):
        for p in P:
            q = (v.co-p).length/r
            if q < 1.7: v.co += n*(-d*math.exp(-q*q*2.2)+.35*d*math.exp(-(q-1.15)**2*9))
    m.update(); return m
def pinched(R, z, r, n, depth=.35, segs=None, sect=6, squash=1., tilt=0., seed=0, flat=1.):
    """附加堆纹：一圈贴上去、用拇指逐个压过的泥条"""
    segs = segs or n*3; V = []; F = []; rng = np.random.default_rng(seed); jit = rng.uniform(.8, 1.2, n)
    for i in range(segs):
        a = 2*PI*i/segs; k = abs(C(a*n/2)); rr = r*(1-depth*(1-k**1.4)*jit[int(a/2/PI*n+.5) % n]); 
        for s in range(sect):
            b = 2*PI*s/sect; q = R+rr*C(b); V.append((C(a)*q, S(a)*q*squash, z+rr*flat*S(b)+tilt*C(a)))
    for i in range(segs):
        for s in range(sect): i2 = (i+1) % segs; s2 = (s+1) % sect; F.append((i*sect+s, i2*sect+s, i2*sect+s2, i*sect+s2))
    return mesh(V, F)
def studs(pts, r=.02, h=.6, segs=6):
    """乳钉：贴塑的泥钉。pts=[(点, 法线)]"""
    out = []
    for p, n in pts:
        q = Vector((0, 0, 1)).rotation_difference(Vector(n)); d = lathe([(r, -r*.3), (r*.8, r*h*.6), (0, r*h)], segs=segs, sub=1); d.transform(Matrix.Translation(p) @ q.to_matrix().to_4x4()); out.append(d)
    return join(*out)
def surf(m):
    """记下平滑法线，之后切割、分釉都不会留下折痕"""
    m = m.copy(); m.update(); a = m.attributes.new('nrm', 'FLOAT_VECTOR', 'POINT') if 'nrm' not in m.attributes else m.attributes['nrm']
    a.data.foreach_set('vector', np.array([v.normal for v in m.vertices], 'f4').ravel()); return m
def refine(m, f, band):
    """只在釉线附近加密一次"""
    b = _bm(m); es = set()
    for fa in b.faces:
        vals = [f(v.co) for v in fa.verts]
        if min(vals) < band and max(vals) > -band: es.update(fa.edges)
    bmesh.ops.subdivide_edges(b, edges=list(es), cuts=1, use_grid_fill=True); bmesh.ops.triangulate(b, faces=[x for x in b.faces if len(x.verts) > 4]); return _me(b)
def cut(m, f):
    """沿 f=0 切开（顶点仍重合），返回 (f>0 的一片, f<=0 的一片)"""
    b = _bm(m); b.verts.ensure_lookup_table(); val = {v: f(v.co) for v in b.verts}; eps = 1e-6
    for e in list(b.edges):
        a, c = e.verts; x, y = val[a], val[c]
        if x*y < 0:
            t = x/(x-y)
            if t < .06: val[a] = 0.; continue
            if t > .94: val[c] = 0.; continue
            ne, nv = bmesh.utils.edge_split(e, a, t); val[nv] = 0.
    for fa in list(b.faces):
        z = [v for v in fa.verts if abs(val[v]) < eps]
        if len(z) >= 2 and max(val[v] for v in fa.verts) > eps and min(val[v] for v in fa.verts) < -eps:
            try: bmesh.utils.face_split(fa, z[0], z[1])
            except ValueError: pass
    side = [max((val[v] for v in fa.verts), key=abs) > 0 for fa in b.faces]; b.faces.index_update()
    out = []
    for want in (True, False):
        c = b.copy(); c.faces.ensure_lookup_table(); bmesh.ops.delete(c, geom=[c.faces[i] for i, q in enumerate(side) if q != want], context='FACES'); out.append(_me(c))
    b.free(); return out
_uid = [0]
class GPart(Part):
    def glaze(s, m, mat=MAIN, layers=(), team=0., fine=0.):
        """layers=[(f, 材质, 队伍色)]：依次淋釉，f>0 处改釉。每层边界真实切开。"""
        m = surf(m); pcs = [(m, mat, team)]
        for L in layers:
            f, mt, tm = L[:3]; only = L[3] if len(L) > 3 else None; new = []
            for q, qm, qt in pcs:
                if only is not None and qm not in only: new.append((q, qm, qt)); continue
                if fine and len(L) < 5: q = refine(q, f, fine)
                a, c = cut(q, f)
                if len(a.polygons): new.append((a, mt, tm))
                if len(c.polygons): new.append((c, qm, qt))
            pcs = new
        _uid[0] += 1
        for q in pcs: s.geo.append(q)
        return s
class GModel(Model):
    def part(s, name, pivot=(0, 0, 0), parent=None): p = GPart(name, pivot, parent); s.parts.append(p); return p
    def build(s):
        ob = super().build(); me = ob.data; n = len(me.vertices); has = np.zeros(n, bool); N = np.zeros((n, 3), 'f4'); o = 0
        for p in s.parts:
            for m, _, _ in p.geo:
                k = len(m.vertices); a = m.attributes.get('nrm')
                if a: b = np.zeros(k*3, 'f4'); a.data.foreach_get('vector', b); N[o:o+k] = b.reshape(-1, 3); has[o:o+k] = True
                o += k
        N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]; L = len(me.loops); cn = np.zeros(L*3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); vi = np.zeros(L, int); me.loops.foreach_get('vertex_index', vi)
        fn = np.zeros((L, 3), 'f4')
        for f in me.polygons: fn[f.loop_start:f.loop_start+f.loop_total] = f.normal
        ok = has[vi] & ((N[vi]*fn).sum(1) > .72); cn[ok] = N[vi][ok]; me.normals_split_custom_set([tuple(x) for x in cn])
        # 重合点的 AO 与积釉取平均，免得釉线处一明一暗
        col = me.color_attributes['Col']; c = np.zeros(n*4, 'f4'); col.data.foreach_get('color', c); c = c.reshape(-1, 4); D = {}
        for i, v in enumerate(me.vertices): D.setdefault((s.pidx[i], round(v.co.x, 4), round(v.co.y, 4), round(v.co.z, 4)), []).append(i)
        for g in D.values():
            if len(g) > 1: c[g, 0] = c[g, 0].mean(); c[g, 3] = c[g, 3].mean()
        col.data.foreach_set('color', c.ravel()); s.tris = sum(len(f.vertices)-2 for f in me.polygons); return ob
    def world(s, pose): return dict(zip([p.name for p in s.parts], s._mats(pose)))
    def P(s, name): return next(p for p in s.parts if p.name == name)
    def put(s, pose, name, Wp):
        """按给定的世界矩阵反推该部件的局部姿态"""
        p = s.P(name); par = s.world(pose)[p.parent] if p.parent else Matrix(); L = par.inverted() @ Wp
        pose[name] = dict(loc=tuple(L @ p.pivot-p.pivot), rot=tuple(L.to_3x3().normalized().to_euler()))
    def leg(s, pose, up, lo, foot0, target, pole, foot=None, footrot=(0, 0, 0)):
        """两节腿反解。foot0=静止时踝点，target=要落的世界点，pole=膝盖朝向（世界方向）"""
        W = s.world(pose); U, L = s.P(up), s.P(lo); H, K, F = U.pivot, L.pivot, Vector(foot0); B = W[U.parent] if U.parent else Matrix(); d0 = pose.get(up, {}).get('loc', (0, 0, 0)); Hw = B @ (H+Vector(d0)); T = Vector(target)
        a, b = (K-H).length, (F-K).length; d = T-Hw; D = d.length; Dm = min(D, (a+b)*.9995); s.miss = max(getattr(s, 'miss', 0.), D-Dm); dn = d.normalized(); x = (a*a-b*b+Dm*Dm)/(2*Dm); h = math.sqrt(max(0, a*a-x*x))
        po = Vector(pole); po = (po-dn*po.dot(dn)).normalized(); Kw = Hw+dn*x+po*h; Fw = Hw+dn*Dm
        def fr(p, q): p = p.normalized(); q = (q-p*q.dot(p)).normalized(); return Matrix((p, q, p.cross(q))).transposed()
        r0 = Vector(pole) if s.restpole is None else Vector(s.restpole.get(up, pole))
        def R(v0, v1): return (fr(v1, po) @ fr(v0, r0).transposed()).to_4x4()
        s.put(pose, up, Matrix.Translation(Hw) @ R(K-H, Kw-Hw) @ Matrix.Translation(-H)); s.put(pose, lo, Matrix.Translation(Kw) @ R(F-K, Fw-Kw) @ Matrix.Translation(-K))
        if foot: s.put(pose, foot, Matrix.Translation(Fw) @ Euler(footrot).to_matrix().to_4x4() @ Matrix.Translation(-F))
        return pose
    restpole = None
    def export(s, out, speeds=None):
        t = super().export(out); fp = f'{out}/{s.id}.anim.json'; J = json.load(open(fp))
        for k, v in (speeds or {}).items(): J['clips'][k]['speed'] = v
        json.dump(J, open(fp, 'w'), separators=(',', ':')); return t

# ---------- 步态 ----------
def step(ph, duty, travel, lift, liftshape=1.):
    """ph 0..1，前 duty 段着地匀速后退，其余抬起前摆。返回 (dx, dz, 抬起进度或 -1)"""
    ph %= 1.
    if ph < duty: return travel*(.5-ph/duty), 0., -1.
    u = (ph-duty)/(1-duty); k = travel*(1-duty)/duty  # 抬脚与落脚瞬间与地面同速，衔接处不擦地
    h00 = 2*u**3-3*u*u+1; h10 = u**3-2*u*u+u; h01 = 1-h00; h11 = u**3-u*u; g = .55
    return -travel/2*h00-k*g*h10+travel/2*h01-k*g*h11, lift*S(PI*u**liftshape)**1.15, u
def slip(model, clip, speed, feet, sole=.02, contact=.018):
    """按导出的帧数实测：着地顶点相对地面的滑动（米/帧）与最深入地。"""
    sec, pose, loop, _ = model.clips[clip]; nf = round(sec*FPS); me = model.obj.data; co = np.array([v.co for v in me.vertices]); names = [p.name for p in model.parts]; res = {}
    for f in feet:
        idx = np.where(model.pidx == names.index(f))[0]; P = []
        for k in range(nf+1):
            M = np.array(model._mats(pose((k % nf)/nf if loop else k/nf))[names.index(f)]); q = co[idx] @ M[:3, :3].T+M[:3, 3]; q[:, 0] += speed*k/FPS; P.append(q)
        sl = []; deep = min(q[:, 2].min() for q in P); st = 0
        for a, b in zip(P, P[1:]):
            i = a[:, 2].argmin()
            if a[i, 2] < contact and b[i, 2] < contact: sl.append(math.hypot(*(b[i]-a[i])[:2])); st += 1
        res[f] = (round(max(sl), 4) if sl else None, round(float(np.mean(sl)), 4) if sl else None, st, round(float(deep), 3))
    return res
def topteam(model):
    """俯角 55° 下可见像素中队伍色的占比（光线投射）"""
    me = model.obj.data; me.calc_loop_triangles(); V = np.array([v.co for v in me.vertices]); bvh = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(t.vertices) for t in me.loop_triangles]); tv = [tuple(t.vertices) for t in me.loop_triangles]
    c = np.zeros(len(V)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', c); tm = c.reshape(-1, 4)[:, 1]; res = []; R = np.abs(V).max()*1.8
    for yaw in range(0, 360, 45):
        e = math.radians(55); a = math.radians(yaw); d = Vector((-C(e)*C(a), -C(e)*S(a), -S(e))); x = Vector((-S(a), C(a), 0)); y = x.cross(d); hit = tot = 0; ce = Vector(((V.max(0)+V.min(0))/2))
        for i in np.linspace(-R, R, 90):
            for j in np.linspace(-R, R, 90):
                r = bvh.ray_cast(ce+x*i+y*j-d*20, d)
                if r[0] is None: continue
                tot += 1; hit += tm[list(tv[r[2]])].mean()
        res.append(hit/max(tot, 1))
    return round(float(np.mean(res)), 3), round(min(res), 3), round(max(res), 3)
def report(model):
    V = np.array([v.co for v in model.obj.data.vertices]); print(model.id, 'tris', model.tris, 'parts', len(model.parts), 'size', (V.max(0)-V.min(0)).round(2), 'min', V.min(0).round(2), 'max', V.max(0).round(2), 'team', topteam(model), 'ikmiss', round(getattr(model, 'miss', 0), 4))
