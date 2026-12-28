"""45 号的共用层：在 ceramic_kit 之上加
  - 每顶点材质（落灰釉的流淌边线）、火痕（积釉通道里的低频起伏）
  - 二骨 IK 陶偶骨架：状态 -> 每个部件的世界矩阵；关键帧轨道、步态生成（着地脚严格按移速后退）
  - 度量：队伍色俯视占比、脚底滑动、握持误差、剪影
"""
import sys; sys.path.insert(0, 'tools/art')
from ceramic_kit import *
import ceramic_kit as KIT
from mathutils import noise, Quaternion
import numpy as np, math, json, os
PI = math.pi; sin = math.sin; cos = math.cos
OUT = 'tools/art/out'

# ---------------------------------------------------------------- 形体
def prof(pts, sub=3, grooves=(), gd=.011, gw=.014):
    """拉坯轮廓：样条取样，再在指定高度压出弦纹（真实几何的凹槽）。"""
    P = KIT._catmull(pts, sub) if sub > 1 else [tuple(p) for p in pts]
    for g in grooves:
        for i in range(len(P)-1):
            (r0, z0), (r1, z1) = P[i], P[i+1]
            if z0 < g <= z1:
                f = lambda z: r0+(r1-r0)*(z-z0)/(z1-z0)
                P[i+1:i+1] = [(f(g-gw), g-gw), (f(g)-gd, g-.002), (f(g+gw), g+gw)]; break
    return P

def rdp(P, tol, gap=.16):
    """轮廓抽稀：弯处留点，直处省点；剪影误差不超过 tol。"""
    P = [np.array(p, float) for p in P]
    def go(i, j):
        if j <= i+1: return []
        d = P[j]-P[i]; L = np.linalg.norm(d); q = [abs(d[0]*(P[k]-P[i])[1]-d[1]*(P[k]-P[i])[0])/L if L > 1e-6 else np.linalg.norm(P[k]-P[i]) for k in range(i+1, j)]; k = int(np.argmax(q))
        if q[k] < tol and L < gap: return []
        if q[k] < tol: k = (j-i)//2-1
        return go(i, i+1+k)+[i+1+k]+go(i+1+k, j)
    return [tuple(P[i]) for i in [0]+go(0, len(P)-1)+[len(P)-1]]
def pot(pts, segs=20, sub=3, grooves=(), seed=0, wobble=.012, gd=.011, gw=.014, tol=.005, **k):
    return lathe(rdp(prof(pts, sub, grooves, gd, gw), tol), segs=segs, sub=1, seed=seed, wobble=wobble, **k)
def throw(part, pts, segs=24, sub=4, grooves=(), seed=0, wobble=.012, gd=.011, gw=.014, tol=.0045, flow=None, bands=(), M=None, lo=MAIN, hi=SECOND, squash=1.):
    """主器形：抽稀后的拉坯轮廓。flow=(轴,值,第几次穿越,幅度,种子,倾向x,倾向y)：落灰釉的流淌线是真实的一圈网格边，所以边界干净。
    bands=[(轴,a,b,第几次穿越)]：队伍色釉带，同样落在真实的边上。轴 'z' 或 'r'；穿越 1 是自下而上头一次，-1 是最后一次。"""
    P = [np.array(p) for p in rdp(prof(pts, sub, grooves, gd, gw), tol)]; Ls = np.r_[0, np.cumsum([np.linalg.norm(b-a) for a, b in zip(P, P[1:])])]; S = list(Ls); R = np.array(P)
    def cross(ax, v, pick):
        c = 1 if ax == 'z' else 0; X = [Ls[i]+(Ls[i+1]-Ls[i])*(v-R[i, c])/(R[i+1, c]-R[i, c]) for i in range(len(R)-1) if (R[i, c]-v)*(R[i+1, c]-v) <= 0 and abs(R[i, c]-R[i+1, c]) > 1e-9]; return X[0] if pick == 1 else X[-1]
    e = .0025; T = []; s0 = None
    for ax, a, b, pk in bands: q = sorted((cross(ax, a, pk), cross(ax, b, pk))); T.append(q); S += [q[0]-e, q[0]+e, q[1]-e, q[1]+e]
    if flow: s0 = cross(*flow[:3]); S = [x for x in S if abs(x-s0) > .012]+[s0-e, s0+e]
    S = np.array(sorted(S)); S = S[np.r_[True, np.diff(S) > 1e-5]]; rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 6); Q = np.random.default_rng(flow[4] if flow else 0).uniform(0, 6.28, 5); V = []; F = []; mt = []; tm = []; rows = []
    def ds(a): k = .5*sin(3*a+Q[0])+.35*sin(5*a+Q[1])+.25*sin(9*a+Q[2]); return flow[3]*(.35-1.6*abs(k)**1.3)-((flow[5]*cos(a)+flow[6]*sin(a)) if len(flow) > 5 else 0)
    win = 2.*max(abs(ds(.05*i)) for i in range(126)) if flow else 1.
    for j, sj in enumerate(S):
        tt = float(any(a < sj < b for a, b in T)); mm = (hi if sj > s0 else lo) if flow else lo; row = []; pole = min(np.interp(sj, Ls, R[:, 0]), 9) < 1e-4
        for i in range(1 if pole else segs):
            a = 2*PI*i/segs; q = sj+(ds(a)*max(0, 1-abs(sj-s0)/win) if flow else 0); r = np.interp(q, Ls, R[:, 0]); z = np.interp(q, Ls, R[:, 1]); k = 1+wobble*(sin(a*2+ph[0]+z*2)*.6+sin(a*3+ph[1]-z*3)*.4)
            row.append(len(V)); V.append((cos(a)*r*k, sin(a)*r*k*squash, z)); mt.append(mm); tm.append(tt)
        rows.append(row)
    for A, B in zip(rows, rows[1:]):
        for i in range(segs):
            f = [A[i % len(A)], A[(i+1) % len(A)], B[(i+1) % len(B)], B[i % len(B)]]; g = [x for n, x in enumerate(f) if x != f[n-1]]
            if len(set(g)) >= 3: F.append(tuple(g))
    m = mesh(V, F); c = [p.center.copy() for p in m.polygons]; 
    if M is not None: m.transform(M)
    part.add(m, np.array(mt, float), np.array(tm)); return part

def thumb_band(r, z, h=.05, d=.028, n=14, slope=0., seed=0, squash=1.):
    """指压泥条：一圈附加堆纹，每隔一段被拇指按下去。"""
    V, F = [], []; segs = n*2; sec = [(-.01, -.5), (.75, -.42), (1., 0), (.75, .42), (-.01, .5)]; rng = np.random.default_rng(seed)
    for i in range(segs):
        a = 2*PI*i/segs; press = (.42 if i % 2 else 1.)*(1+rng.uniform(-.1, .1)); wide = 1.12 if i % 2 else .92
        for (o, u) in sec:
            rr = r+slope*u*h+d*o*(press if o > 0 else 1); V.append((cos(a)*rr, sin(a)*rr*squash, z+u*h*wide+.004*sin(a*3+seed)))
    m = len(sec)
    for i in range(segs):
        for j in range(m-1): F.append((i*m+j, ((i+1) % segs)*m+j, ((i+1) % segs)*m+j+1, i*m+j+1))
    return mesh(V, F)

def loft(rings, cap=True):
    n = len(rings[0]); V = [p for r in rings for p in r]; F = []
    for i in range(len(rings)-1):
        for s in range(n): F.append((i*n+s, i*n+(s+1) % n, (i+1)*n+(s+1) % n, (i+1)*n+s))
    if cap: F += [tuple(range(n))[::-1], tuple((len(rings)-1)*n+s for s in range(n))]
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def rrect(x, w, h, cz=0., cy=0., n=8, p=.75, base=False):
    """x 处的圆角截面。base=True 时底面压平到 cz。"""
    out = []
    for i in range(n):
        a = 2*PI*(i+.5)/n; c, s = cos(a), sin(a); y = math.copysign(abs(c)**p, c)*w; z = math.copysign(abs(s)**p, s)*h
        out.append((x, cy+y, cz+(max(z, 0) if base else z)))
    return out

def shoe(L=.27, W=.15, H=.10, heel=.09):
    """捏出来的厚底陶鞋：后跟圆、脚掌宽、鞋头略翘。原点在踝下鞋底。"""
    st = [(-heel, .30, .55, .012), (-heel+.03, .44, .92, .0), (.0, .47, 1.0, 0.), (L*.30, .50, .80, 0.), (L*.52, .47, .62, .0), (L-heel, .26, .40, .018)]
    n = 10; R = []
    for x, w, h, z in st:
        ring = []
        for i in range(n):
            a = 2*PI*i/n; c, s = cos(a), sin(a); y = math.copysign(abs(c)**.8, c)*W*w; zz = max(s, -.12)*H*h
            ring.append((x, y, max(z, zz+.012*h+z)))
        R.append(ring)
    return loft(R)

def frameZ(p0, p1, hint=(1, 0, 0)):
    d = (Vector(p1)-Vector(p0)); d.normalize(); h = Vector(hint); x = h-d*h.dot(d)
    if x.length < 1e-3: x = Vector((0, 1, 0))-d*d.y
    x.normalize(); y = d.cross(x); return Matrix((x, y, d)).transposed()

def along(m, p0, p1, hint=(1, 0, 0)):
    m = m.copy(); m.transform(Matrix.Translation(p0) @ frameZ(p0, p1, hint).to_4x4()); return m

def tf(m, M): m = m.copy(); m.transform(M); return m
def joint(p, r=.06, squash=.85, segs=8):
    return xf(lathe([(0, -r*squash), (r*.75, -r*.6), (r, 0), (r*.75, r*.6), (0, r*squash)], segs=segs, sub=1), p)
def fist(w=.052, L=.10):
    """拳：一团捏实的泥，拇指压在外侧。沿 +Z 伸出。"""
    R = [[(cos(2*PI*i/8)*w*a*1.12, sin(2*PI*i/8)*w*a*.92, L*z) for i in range(8)] for a, z in ((.55, -.12), (1., .18), (1.08, .55), (.80, .92), (.3, 1.06))]
    return loft(R)

# ---------------------------------------------------------------- 釉
def drip(z0, amp=.06, seed=0, w=.05, hi=1., lo=0., n=3, tilt=(0, 0)):
    """落灰釉：高于流淌线为第二釉，低于为铁褐胎。线随角度起伏，受火面（tilt 指向）灰更厚、流得更低。"""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 5)
    def f(c):
        a = math.atan2(c.y, c.x); k = .5*sin(n*a+ph[0])+.35*sin((n+2)*a+ph[1])+.25*sin((2*n+3)*a+ph[2]); k = -abs(k)**1.3*1.6+.35
        zl = z0+amp*k-(tilt[0]*cos(a)+tilt[1]*sin(a)); return lo+(hi-lo)*min(1, max(0, .5+(c.z-zl)/w))
    return f
def fire(c, s=0.):
    """火痕：积釉通道上的低频明暗，迎火面偏暖偏亮，背火面偏冷偏暗。"""
    return .20*noise.noise(Vector((c.x*3.1+s, c.y*3.1, c.z*3.7)))+.10*noise.noise(Vector((c.x*9+s, c.y*9, c.z*11)))-.05*(c.x*.8+c.y*.4)

class UPart(Part):
    def add(s, m, mat=MAIN, team=0., pool=None): s.geo.append((m, mat, team, pool)); return s

class UModel(Model):
    def __init__(s, id): super().__init__(id); s.points = {}; s.k = 1.
    def part(s, name, pivot=(0, 0, 0), parent=None): p = UPart(name, pivot, parent); s.parts.append(p); return p
    def _mats(s, pose):      # 本组的姿态函数直接给世界矩阵；k 是整体缩放，只影响平移
        out = []
        for p in s.parts: M = pose[p.name].copy(); M.translation *= s.k; out.append(M)
        return out
    def build(s):
        V, F, mats, team, pidx, pl = [], [], [], [], [], []; K = s.k
        gv = lambda x, v: float(x[v.index]) if isinstance(x, np.ndarray) else float(x(v.co)) if callable(x) else float(x)
        for pi, p in enumerate(s.parts):
            for m, mat, tm, pf in p.geo:
                o = len(V)
                for v in m.vertices:
                    V.append(tuple(v.co*K)); mats.append(gv(mat, v)); pidx.append(pi)
                    team.append(gv(tm, v)); pl.append((pf(v.co) if callable(pf) else (pf or 0.))+fire(v.co, pi*.37))
                for f in m.polygons: F.append(tuple(o+i for i in f.vertices))
        me = mesh(V, F); n = len(V); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(46))
        bvh = BVHTree.FromPolygons([Vector(v) for v in V]+[Vector((-9, -9, -.001)), Vector((9, -9, -.001)), Vector((9, 9, -.001)), Vector((-9, 9, -.001))], F+[(n, n+1, n+2, n+3)])
        rng = np.random.default_rng(1); dirs = rng.normal(size=(64, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]
        size = 1.0; ao = np.ones(n); curv = np.zeros(n); cnt = np.zeros(n)
        for e in me.edges:
            a, b = e.vertices; d = (me.vertices[b].co-me.vertices[a].co); L = d.length+1e-6; d /= L
            c = (me.vertices[b].normal-me.vertices[a].normal).dot(d)/L; curv[a] += c; curv[b] += c; cnt[a] += 1; cnt[b] += 1
        curv /= np.maximum(cnt, 1); pool = np.clip(.5-curv*.02+np.array(pl), 0, 1)
        for i, v in enumerate(me.vertices):
            hit = tot = 0.
            for d in dirs:
                w = float(d[0]*v.normal.x+d[1]*v.normal.y+d[2]*v.normal.z)
                if w <= .05: continue
                tot += w; r = bvh.ray_cast(v.co+v.normal*.005, Vector(d), size*.6)
                if r[0] is not None: hit += w*(1-r[3]/(size*.6))
            ao[i] = 1-hit/max(tot, 1e-6)
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        col.data.foreach_set('color', np.stack([ao, team, np.array(mats)/8., pool], 1).astype('f4').ravel())
        me.uv_layers.new(name='UV0'); uv = me.uv_layers.new(name='Part'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
        u = np.zeros((len(li), 2), 'f4'); u[:, 0] = np.array(pidx)[li]; uv.data.foreach_set('uv', u.ravel()); me.color_attributes.active_color = col
        s.obj = bpy.data.objects.new(s.id, me); bpy.context.scene.collection.objects.link(s.obj); s.tris = sum(len(f)-2 for f in F); s.pidx = np.array(pidx)
        s.F = F; s.team = np.array(team); s.matid = np.array(mats); return s.obj
    def export(s, out):
        n = super().export(out); p = f'{out}/{s.id}.anim.json'; J = json.load(open(p)); J['points'] = s.points; json.dump(J, open(p, 'w'), separators=(',', ':')); return n

# ---------------------------------------------------------------- 骨架
def TR(loc, rot): return Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
def ik(p0, tgt, a, b, pole):
    d = tgt-p0; L = max(1e-4, d.length); miss = max(0., L-(a+b)*.999); L2 = min(L, (a+b)*.999); L2 = max(L2, abs(a-b)*1.02+1e-4); d = d/L; end = p0+d*L2
    x = (a*a-b*b+L2*L2)/(2*L2); h = math.sqrt(max(0, a*a-x*x)); q = pole-d*pole.dot(d); q.normalize(); return p0+d*x+q*h, end, miss
def bone(p0, p1, n):
    d = (p1-p0).normalized(); h = (n-d*n.dot(d)).normalized(); return Matrix((d, h.cross(d), h)).transposed()

def hold(w):
    """手持物框架 w=(x,y,z, 偏航,侧倾,俯仰,自转, zc)：局部 Z 是长轴、X 是刃口方向；zc 是落在 (x,y,z) 上的那一点。俯仰 0 竖直，pi/2 指向前方。"""
    R = Matrix.Rotation(w[3], 4, 'Z') @ Matrix.Rotation(w[4], 4, 'X') @ Matrix.Rotation(w[5], 4, 'Y') @ Matrix.Rotation(w[6], 4, 'Z')
    return Matrix.Translation(w[:3]) @ R @ Matrix.Translation((0, 0, -w[7]))
class Rig:
    """静止姿态 = 状态 base（身体位移与转角取零）。肢体几何按静止关节位置建模，姿态用世界矩阵给出。"""
    def __init__(s, hip=(0, .12, .56), thigh=.27, shin=.24, ank=.09, sh=(0, .30, 1.05), up=.24, fore=.24, neck=(0, 0, 1.3), base=None, held=None, extra=None, kneeout=.25, legs=None, poles=None):
        s.hip, s.thigh, s.shin, s.ank, s.sh, s.up, s.fore, s.neck, s.kneeout = hip, thigh, shin, ank, sh, up, fore, Vector(neck), kneeout
        s.held = held or {}; s.poles = poles or {}; s.legs = legs or {'L': (hip[0], hip[1]), 'R': (hip[0], -hip[1])}; s.extra = extra; s.P = Vector((0, 0, hip[2])); s.miss = {}
        s.base = dict(b=(0, 0, 0), br=(0, 0, 0), h=(0, 0, 0), hl=(0, 0, 0), fL=(.0, hip[1]+.02, 0, 0, .18), fR=(.0, -hip[1]-.02, 0, 0, -.18), hL=(.2, .4, .8), hR=(.2, -.4, .8), eL=(-.4, .7, -.6), eR=(-.4, -.7, -.6), w=(.3, 0, .9, 0, 0, 0, 0, 0), v=(.3, 0, .9, 0, 0, 0, 0, 0), gL=1., gR=1., gpL=(0, 0, 0), gpR=(0, 0, 0), lag=(0, 0, 0))
        s.base.update(base or {}); s.base = {k: np.atleast_1d(np.array(v, float)) for k, v in s.base.items()}
        s.rest = s.joints(s.base)
    def st(s, **o):
        d = dict(s.base); d.update({k: np.atleast_1d(np.array(v, float)) for k, v in o.items()}); return d
    def joints(s, S):
        J = {}; B = Matrix.Translation(s.P+Vector(S['b'])) @ Euler(S['br']).to_matrix().to_4x4() @ Matrix.Translation(-s.P); J['B'] = B; R3 = B.to_3x3()
        J['W'] = B @ hold(S['w']); J['V'] = B @ hold(S['v'])
        for n, (hx, hy) in s.legs.items():
            f = S['f'+n]; Fm = Matrix.Translation(f[:3]) @ Matrix.Rotation(f[4], 4, 'Z') @ Matrix.Rotation(f[3], 4, 'Y'); an = Fm @ Vector((0, 0, s.ank)); hp = B @ Vector((hx, hy, s.hip[2]))
            pole = Matrix.Rotation(f[4], 3, 'Z') @ Vector(s.poles.get(n, (1, (hy > 0)*s.kneeout-(hy < 0)*s.kneeout, 0))); kn, en, ms = ik(hp, an, s.thigh, s.shin, pole); J['foot'+n] = Fm; J['leg'+n] = (hp, kn, en, pole); J['mf'+n] = ms
        for n, sg in (('L', 1), ('R', -1)):
            sh = B @ Vector((s.sh[0], sg*s.sh[1], s.sh[2])); pole = R3 @ Vector(S['e'+n]); free = B @ Vector(S['h'+n]); g = float(S['g'+n][0])
            tg = free.lerp(J[s.held[n]] @ Vector(S['gp'+n]), g) if n in s.held and g > 0 else free
            el, ha, ms = ik(sh, tg, s.up, s.fore, pole); J['arm'+n] = (sh, el, ha, pole); J['mh'+n] = ms
        return J
    def solve(s, S):
        J = s.joints(S); R = s.rest; W = {}; B = J['B']; W['body'] = B
        W['head'] = B @ Matrix.Translation(s.neck+Vector(S['hl'])) @ Euler(S['h']).to_matrix().to_4x4() @ Matrix.Translation(-s.neck)
        for n in set(s.legs) | {'L', 'R'}:
            if n in s.legs: W['foot'+n] = J['foot'+n] @ R['foot'+n].inverted()
            for a, b, k in ((('leg', 'shin', 'leg'),) if n in s.legs else ())+((('arm', 'fore', 'arm'),) if n in 'LR' else ()):
                p0, p1, p2, po = J[k+n]; q0, q1, q2, qo = R[k+n]
                po = (p2-p0).cross(po).normalized(); qo = (q2-q0).cross(qo).normalized()
                W[a+n] = Matrix.Translation(p0) @ (bone(p0, p1, po) @ bone(q0, q1, qo).transposed()).to_4x4() @ Matrix.Translation(-q0)
                W[b+n] = Matrix.Translation(p1) @ (bone(p1, p2, po) @ bone(q1, q2, qo).transposed()).to_4x4() @ Matrix.Translation(-q1)
            for k in ('mh', 'mf'):
                if k+n in J: s.miss[k+n] = max(s.miss.get(k+n, 0), J[k+n])
        if s.extra: s.extra(S, J, W, R)
        return W

# ---------------------------------------------------------------- 时间轴
def _ease(u, e):
    if e == 'lin': return u
    if e == 'in': return u*u*(.4+.6*u)
    if e == 'out': return 1-(1-u)**2.6
    if e == 'back': c = 1.9; v = u-1; return 1+(c+1)*v**3+c*v*v
    if e == 'hold': return 0. if u < 1 else 1.
    return u*u*(3-2*u)
class Track:
    """keys: [(秒, 缓动, 状态)]；delay: 某些通道滞后若干秒，形成余势。"""
    def __init__(s, keys, T, loop=False, delay=None): s.keys, s.T, s.loop, s.delay = keys, T, loop, delay or {}
    def _at(s, t, chans):
        if s.loop: t = t % s.T
        k = s.keys
        if t <= k[0][0]: return {c: k[0][2][c] for c in chans}
        for a, b in zip(k, k[1:]):
            if t <= b[0]: u = _ease((t-a[0])/(b[0]-a[0]), b[1]); return {c: a[2][c]*(1-u)+b[2][c]*u for c in chans}
        return {c: k[-1][2][c] for c in chans}
    def __call__(s, t):
        ch = list(s.keys[0][2]); S = s._at(t, [c for c in ch if c not in s.delay])
        for c, d in s.delay.items(): S.update(s._at(t-d, [c]))
        return S
def bell(t, c, w): x = abs(t-c)/w; return .5+.5*cos(PI*x) if x < 1 else 0.
def with_lag(fn, T, loop, gain=1.6, d=.07):
    """挂件（柴捆、盖子、火盖）落后于身体，再追上来。"""
    def f(t):
        S = fn(t); P = fn((t-d) % T if loop else max(0, t-d)); S = dict(S)
        z = P['b'][2]-S['b'][2]; S['lag'] = gain*(P['br']-S['br'])+np.array([0, z*1.5, 0]); return S
    return f

def gait(rig, v, T, duty=.42, lift=.13, toe=.11, heel=.07, track=.10, yawf=.10, drop=.035, bob=.028, sway=.02, roll=.05, yaw=.09, lean=.10, strike=.22, push=.75, x0=.0, fn=None, feet=None, rr=0.):
    """步态：支撑脚以 -v 匀速后退（不打滑），后段绕脚掌滚起；摆动段用两端速度匹配的埃尔米特曲线。"""
    St = v*T*duty-rr
    feet = feet or {'L': (0., x0, track, yawf), 'R': (.5, x0, -track, -yawf)}
    def foot(ph, k):
        _, x0, yy, yw = feet[k]; ph %= 1.
        if ph < duty:
            s = ph/duty; x = x0+St/2-St*s
            if s < .16: p = -strike*(1-s/.16); c = -heel
            elif s < .52: return (x, yy, 0, 0, yw)
            else: p = push*((s-.52)/.48)**1.6; c = toe
            q = Vector((x+c, 0, 0))+Matrix.Rotation(p, 3, 'Y') @ Vector((-c, 0, 0)); return (q.x, yy, max(0, q.z), p, yw)
        u = (ph-duty)/(1-duty); Ts = T*(1-duty); a = foot0(duty-1e-6, k); b = foot0(0, k)
        h00 = 2*u**3-3*u*u+1; h10 = u**3-2*u*u+u; h01 = -2*u**3+3*u*u; h11 = u**3-u*u; m = -St/duty*(1-duty)
        x = h00*a[0]+h10*m*.6+h01*b[0]+h11*m*.8; z = a[2]*(1-u)+b[2]*u+lift*sin(PI*u**.85)**1.1
        p = a[3]*(1-_ease(min(1, u*1.35), 'io'))+b[3]*_ease(max(0, u*1.35-.35), 'io')+.18*sin(PI*u); return (x, yy*(1-.12*sin(PI*u)), z, p, yw)
    foot0 = foot
    def st(t):
        ph = (t/T) % 1.; S = dict(rig.base); c = 2*PI*(ph-duty/2)
        S.update(b=np.array([.0, sway*cos(c), -drop-bob*cos(2*c)]), br=np.array([-roll*cos(c), lean+.025*cos(2*c+.9), -yaw*cos(2*PI*ph)]), h=np.array([.6*roll*cos(c), -lean*.55-.02*cos(2*c), .8*yaw*cos(2*PI*ph)]),
                 **{'f'+k: np.array(foot(ph+feet[k][0], k)) for k in feet})
        if fn: fn(S, ph, c)
        return S
    st.v, st.T = v, T; return st

def add_clip(m, rig, name, T, fn, loop, ev=None, lag=1.6):
    f = with_lag(fn, T, loop, lag); m.clip(name, T, lambda u: rig.solve(f(u*T)), loop, ev)

# ---------------------------------------------------------------- 肢体几何
def limbs(m, rig, arm=(.066, .056), cuff=None, leg=(.085, .07), greave=None, foot=None, hand=(.052, .10), arm_mat=MAIN, cuff_mat=MAIN, cuff_team=0., leg_mat=CLAY, greave_mat=MAIN, foot_mat=CLAY):
    cuff = cuff or [(.045, .0), (.062, .02), (.056, .09), (.070, .185), (.078, .20), (.060, .205)]
    greave = greave or [(.052, .0), (.074, .03), (.066, .11), (.078, .185), (.086, .205), (.060, .21)]
    for n, sg in (('L', 1), ('R', -1)):
        sh, el, ha, po = rig.rest['arm'+n]; a = m.part('arm'+n); f = m.part('fore'+n)
        a.add(joint(sh, arm[0]*1.28), arm_mat); a.add(tube([sh, sh.lerp(el, .5)+po.normalized()*.012, el], [arm[0], arm[0]*.92, arm[1]], segs=8, sub=2), arm_mat); a.add(joint(el, arm[1]*1.12), CLAY)
        f.add(along(lathe(cuff, segs=10, sub=1), el, ha), cuff_mat, cuff_team); f.add(along(fist(*hand), ha-(ha-el).normalized()*hand[1]*.55, ha+(ha-el).normalized()*.1), CLAY)
    for n, sg in (('L', 1), ('R', -1)):
        hp, kn, an, po = rig.rest['leg'+n]; l = m.part('leg'+n); s = m.part('shin'+n); ft = m.part('foot'+n)
        l.add(tube([hp, hp.lerp(kn, .5), kn], [leg[0], leg[0]*1.02, leg[1]], segs=8, sub=2), leg_mat); l.add(joint(kn, leg[1]*1.10), CLAY)
        s.add(along(lathe(greave, segs=10, sub=1), kn, an, po), greave_mat)
        ft.add(tf(foot or shoe(), rig.rest['foot'+n]), foot_mat)
    return m

# ---------------------------------------------------------------- 度量
def raster(m, clip=None, t=0., yaw=0., elev=55, px=220, height=2.6):
    """正交 z 缓冲：返回覆盖、队伍色、部件、材质图。用来量占比与剪影，不等 Cycles。"""
    me = m.pose_mesh(clip, t) if clip else m.obj.data; V = np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    c, s = cos(yaw), sin(yaw); V = V @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); e = math.radians(elev)
    X = V[:, 1]; Y = V[:, 2]*cos(e)-V[:, 0]*sin(e); D = V[:, 0]*cos(e)+V[:, 2]*sin(e); k = px/height; ox, oy = px/2, px*.72
    P = np.stack([ox+X*k, oy-Y*k], 1); zb = np.full((px, px), -1e9); tm = np.zeros((px, px)); mt = np.full((px, px), -1.)
    for f in m.F:
        for i in range(1, len(f)-1):
            a, b, q = f[0], f[i], f[i+1]; p = P[[a, b, q]]; lo = np.floor(p.min(0)).astype(int); hi = np.ceil(p.max(0)).astype(int)+1; lo = np.maximum(lo, 0); hi = np.minimum(hi, px)
            if (hi <= lo).any(): continue
            ar = (p[1, 0]-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(p[1, 1]-p[0, 1])
            if abs(ar) < 1e-9: continue
            gx, gy = np.meshgrid(np.arange(lo[0], hi[0])+.5, np.arange(lo[1], hi[1])+.5)
            w1 = ((gx-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(gy-p[0, 1]))/ar; w2 = ((p[1, 0]-p[0, 0])*(gy-p[0, 1])-(gx-p[0, 0])*(p[1, 1]-p[0, 1]))/ar; w0 = 1-w1-w2
            ins = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6); d = w0*D[a]+w1*D[b]+w2*D[q]; sl = (slice(lo[1], hi[1]), slice(lo[0], hi[0])); ok = ins & (d > zb[sl])
            zb[sl][ok] = d[ok]; tm[sl][ok] = (w0*m.team[a]+w1*m.team[b]+w2*m.team[q])[ok]; mt[sl][ok] = (w0*m.matid[a]+w1*m.matid[b]+w2*m.matid[q])[ok]
    return zb > -1e8, tm, mt
def team_ratio(m, clip='idle', n=8, elev=55):
    r = []
    for i in range(n): c, t, _ = raster(m, clip, 0, 2*PI*i/n, elev, px=170); r.append(t[c].sum()/c.sum())
    return float(np.mean(r)), min(r), max(r)
def slip(m, rig, name, v, side='L'):
    """从导出的帧里量：贴地的鞋底顶点在世界里每秒滑多少米。"""
    sec, pose, loop, _ = m.clips[name]; nf = round(sec*FPS); nm = [p.name for p in m.parts]; pi = nm.index('foot'+side if 'foot'+side in nm else 'shin'+side); me = m.obj.data; idx = np.where(m.pidx == pi)[0]; C = np.array([me.vertices[int(i)].co for i in idx]); C = np.c_[C, np.ones(len(C))]
    fr = [np.array(m._mats(pose((f % nf)/nf))[pi])[:3] for f in range(nf+1)]; P = [C @ M.T for M in fr]; out = []; mz = min(p[:, 2].min() for p in P)
    for f in range(nf):
        a, b = P[f], P[f+1]; k = (a[:, 2] < .012) & (b[:, 2] < .012)
        if k.any(): d = (b-a)[k]; d[:, 0] += v/FPS; out.append(np.abs(np.linalg.norm(d[:, :2], axis=1)).min()*FPS)
    return dict(contact=len(out), of=nf, mean=float(np.mean(out)) if out else None, max=float(np.max(out)) if out else None, minz=float(mz))
def report(m, rig, v, walks=('walk',)):
    tr = team_ratio(m); C = np.zeros(len(m.obj.data.vertices)*3); m.obj.data.vertices.foreach_get('co', C); C = C.reshape(-1, 3); nm = [p.name for p in m.parts]
    b = np.isin(m.pidx, [nm.index(x) for x in nm if x in ('body', 'head', 'bundle', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'footL', 'footR')])
    print(f'[{m.id}] tris {m.tris} parts {len(m.parts)} height {C[b,2].max():.2f} max radius(no weapon) {np.hypot(C[b,0],C[b,1]).max():.2f} team {tr[0]:.1%} ({tr[1]:.0%}-{tr[2]:.0%})')
    rig.miss.clear()
    for k, (sec, pose, loop, ev) in m.clips.items():
        rig.miss.clear(); prev = None; big = (0, ''); lowz = 9
        for f in range(round(sec*FPS)+1):
            M = m._mats(pose(f/round(sec*FPS)))
            if prev:
                for p, a, c in zip(m.parts, prev, M):
                    if a.to_scale().x > .5 and c.to_scale().x > .5: an = a.to_quaternion().rotation_difference(c.to_quaternion()).angle; big = max(big, (math.degrees(min(an, 2*PI-an)), p.name))
            prev = M
        print(f'   {k:12s} {sec:.2f}s loop={loop} ev={ev} 握持/脚误差 {max(rig.miss.values()):.3f} 单帧最大转角 {big[0]:.0f}° {big[1]}', {a: round(b, 3) for a, b in rig.miss.items() if b > .01})
    for w in walks: print('   滑步', w, *[' '.join(f'{k}={x if isinstance(x,int) else round(x,3)}' for k,x in slip(m, rig, w, v, q).items() if x is not None)+' |' for q in 'LR'])

# ---------------------------------------------------------------- 出图
def sheet(items, path, w=1200, h=640, samples=28, elev=32, lens=60, gap=1.9, zc=.85, team=(.90, .35, .05), yaw0=-35, fill=None, grid=False):
    """items: [(model, clip, 秒, 相对偏航角度)]，一排排开。"""
    sc = bpy.context.scene; mat = preview_material('jinshan', team); objs = []; hide = list(sc.objects)
    for o in hide: o.hide_render = True
    x = 0
    for it in items:
        m, clip, t, yw = it[:4]; me = m.pose_mesh(clip, t/m.clips[clip][0]) if clip else m.obj.data.copy(); me.materials.clear(); me.materials.append(mat)
        o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = (0, x, 0); o.rotation_euler = (0, 0, math.radians(yaw0+yw)); objs.append(o); x += gap
    pm = mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.30, .25, .19, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    W = fill or x+.2; mid = Vector((0, (x-gap)/2, zc)); d = W*lens/36; e = math.radians(elev)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((cos(e)*d, 0, sin(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False
def main(build, v, views, walks=('walk',)):
    """python unit.py [export] [图名...]"""
    reset(); m, rig = build(); m.build(); report(m, rig, v, walks)
    if 'export' in sys.argv: print('export', m.export(OUT))
    for k, f in views.items():
        if k in sys.argv: f(m)
