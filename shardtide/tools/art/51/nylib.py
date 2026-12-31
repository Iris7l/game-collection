"""51 号：泥裔建筑公用手法。生泥：体素揉合、泥条盘墙、指沟、泥塘、苇捆筏、浮木、苇顶、苇席、贝片、没有脸的泥人。
建在 48 的 jslib/parts 之上（只读引用）。单位米，Z 朝上，正门朝 +X，游戏镜头从 -Y 上方看过来。"""
import sys; sys.dont_write_bytecode = True
sys.path.insert(0, 'tools/art/48'); sys.path.insert(0, 'tools/art')
from parts import *
import ceramic_kit as K
OUT = 'tools/art/out'; IMG = 'tools/art/51/img'
PAL_NY = ((.20, .165, .13), (.62, .55, .43), (.23, .125, .08), .55)
REG, RUIN = {}, {}
def reg(f): REG[f.__name__] = f; return f
def rreg(f): RUIN[f.__name__] = f; return f
WATER = dict(pool=.44, ao=1.25)            # 水面：釉厚拉满，平滑
def lerp(a, b, t): return a+(b-a)*t
def ease(t): t = min(1, max(0, t)); return t*t*(3-2*t)
def rng_(s): return np.random.default_rng(s)
# ---------- 模型 ----------
class NY(BModel):
    """warp 整体手工歪斜；raft=True 时：岸上有一圈塌下来的泥脚盖住苇筏，_float 片段里泥脚收起，露出筏子，整座随水起伏。"""
    def __init__(s, id, raft=False): super().__init__(id); s.warp = .03; s.raft = raft; s.size_k = 1.7
    def float_clips(s, amp=.035, tilt=.012):
        for n, (sec, pose, loop, ev) in list(s.clips.items()):
            k = max(1, round(sec/3.2)) if loop else 1
            def f(t, pose=pose, k=k, loop=loop):
                d = dict(pose(t)); a = TAU*t*k; e = 1 if loop else S(PI*t)
                d['base'] = dict(loc=(0, 0, amp*S(a)*e), rot=(tilt*S(a+1.3)*e, tilt*.8*(C(a) if loop else S(TAU*t)*e), 0)); d['apron'] = dict(scale=(.62, .62, .02)); return d
            s.clip(n+'_float', sec, f, loop, ev)
def ready(id, raft=False): return NY(id, raft)
# ---------- 泥 ----------
def _bm(m, fn):
    b = bmesh.new(); b.from_mesh(m); fn(b); b.to_mesh(m); b.free(); return m
def clay(ms, vox=.06, smooth=4, tris=2500, seed=0, amp=.02, f=1.6, coil=0., coil_a=.02, lines=None):
    """把几件粗形揉成一块泥：体素重塑、抹平、按出指痕，再减面。coil=盘条高度；lines=[(方向xyz, 频率, 深)] 指沟。"""
    m = join(ms) if isinstance(ms, (list, tuple)) else ms; o = bpy.data.objects.new('c', m); bpy.context.scene.collection.objects.link(o)
    md = o.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = vox; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = smooth
    dg = bpy.context.evaluated_depsgraph_get(); q = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    n = len(q.vertices); P = np.zeros(n*3); q.vertices.foreach_get('co', P); P = P.reshape(-1, 3); N = np.zeros(n*3); q.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
    d = amp*noise(P, f, seed)
    if coil: ph = P[:, 2]/coil+.35*noise(P, .8, seed+3); d = d+coil_a*(np.abs(np.sin(PI*ph))**.5-.7)*np.clip(1-np.abs(N[:, 2])*1.1, 0, 1)
    for v, fr, a in lines or []:
        u = P @ np.array(v, float)*fr+.5*noise(P, .7, seed+9); d = d-a*np.clip(np.cos(TAU*u), 0, 1)**2*np.clip(noise(P, .55, seed+5)*2+.6, 0, 1)
    P = P+N*d[:, None]; q.vertices.foreach_set('co', P.ravel()); q.update()
    k = sum(len(p.vertices)-2 for p in q.polygons)
    if k > tris:
        o = bpy.data.objects.new('c', q); bpy.context.scene.collection.objects.link(o); md = o.modifiers.new('d', 'DECIMATE'); md.ratio = tris/k; dg = bpy.context.evaluated_depsgraph_get(); q = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    return q
def dry(m, lo=.3, k=.6, f=.9, seed=0, up=.6, zr=None):
    """MAIN 与 SECOND 的分界：朝上的面先干，泛出浅灰白。zr=(z0,z1) 高处更干。"""
    D = {}; 
    for v in m.vertices:
        w = lo+k*n1(v.co, f, seed)+up*(v.normal.z-.5)
        if zr: w += .8*(min(1, max(0, (v.co.z-zr[0])/(zr[1]-zr[0])))-.5)
        D[tuple(round(c, 3) for c in v.co)] = clip01((w-.5)*3+.5)
    return lambda c: D.get(tuple(round(x, 3) for x in c), 0.)
def ball(r, loc=(0, 0, 0), s=(1, 1, 1), n=10): return xf(lathe([(0, -r)]+[(r*C(a), r*S(a)) for a in np.linspace(-1.2, 1.2, 7)]+[(0, r)], n, 1), loc, (0, 0, 0), s)
def heap(R, prof, segs=48, seed=0, groove=.03, ng=26, rough_=.04, squash=1., loc=(0, 0, 0), cap=True, twist=.6):
    """一堆泥：prof=[(r01, z)...] 自外到内；一把把手指从上往下抹出的沟。R 数字或 fn(a)。"""
    Rf = R if callable(R) else (lambda a: R*(1+.05*S(2*a+seed)+.04*S(3*a+seed*2.3)+.025*S(7*a+seed))); pr = np.array(K._catmull([(p[0]+9, p[1]) for p in prof], 3)); pr[:, 0] -= 9; P = []; A = np.linspace(0, TAU, segs, endpoint=False); zm = pr[:, 1].max()
    for j, (r, z) in enumerate(pr):
        u = j/(len(pr)-1); row = []
        for a in A:
            fing = max(0, C(ng*(a+twist*u*u*.25)+1.2*S(3*a+seed)))**2*S(PI*min(1, u*1.05))*(.5+.5*S(2*a+seed*1.7)+.3)
            q = Rf(a)*r; n = n1((q*C(a), q*S(a), z), 1.0, seed); h = z*(1+.10*S(2*a+seed+u*2)*(1 if z > .1 else 0)); q -= groove*fing*.8; h -= groove*fing*(.7 if z > .06 else 0)
            row.append((loc[0]+q*C(a), loc[1]+q*S(a)*squash, loc[2]+h+rough_*n*min(1, max(0, h)/.2)))
        P.append(row)
    return upright(grid(np.array(P), True, cap1=cap))
def coilwall(path, n, r=.10, h=None, segs=60, closed=True, seed=0, batter=.10, slump=None, dent=.018, z0=0., t0=0., t1=1.):
    """泥条墙：沿 path(s)->(x,y) 盘 n 圈泥条，条与条之间有真缝，墙头高低塌落。slump(s)->0..1 该处墙高比例。"""
    H = h or r*1.75; ss = np.linspace(t0, t1, segs, endpoint=not closed); g = rng_(seed); ph = g.uniform(0, 6, n+2); sl = slump or (lambda s: 1.); W = lambda k: r*(1.25-batter*k*.5)
    def sec(k_, s_):  # 半剖面点列（外侧自下而上，再内侧自上而下）
        top = max(.6, n*sl(s_)*(1+.07*S(s_*TAU*3+ph[0])+.05*S(s_*TAU*7+ph[1]))); L = []; Rr = []
        for i in range(n):
            for f in (.0, .22, .5, .78):
                q = min(top, i+f); b = abs(S(PI*(q % 1.))) if q < top else .5; off = b**.6*r*.42-r*.30+dent*S(s_*TAU*(17+i)+ph[i])*b; w = W(q)*(1 if q < top-.4 else .72); wav = .02*S(s_*TAU*5+ph[i])
                L.append((w+off+wav, q*H)); Rr.append((-(w+off)+wav, q*H))
        L.append((W(top)*.35, top*H+r*.25)); Rr.append((-W(top)*.35, top*H+r*.25)); return L+Rr[::-1]
    P = []
    for s_ in ss:
        e = .004; p = np.array(path(s_ % 1. if closed else s_), float)[:2]; d = np.array(path((s_+e) % 1. if closed else min(1, s_+e)), float)[:2]-np.array(path((s_-e) % 1. if closed else max(0, s_-e)), float)[:2]; d /= np.linalg.norm(d)+1e-9; nrm = np.array([d[1], -d[0]])
        P.append([(p[0]+nrm[0]*a, p[1]+nrm[1]*a, z0+z) for a, z in sec(0, s_)])
    P = np.array(P); V = P.reshape(-1, 3); c = P.shape[1]; R_ = P.shape[0]; F = []
    for j in range(R_ if closed else R_-1):
        k = (j+1) % R_
        for i in range(c-1): F.append((j*c+i, k*c+i, k*c+i+1, j*c+i+1))
    if not closed: F += [tuple(range(c)), tuple((R_-1)*c+i for i in range(c))[::-1]]
    return recalc(_bm(mesh(V, F), lambda b: (bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-3), bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-4))))
def loop(rx, ry=None, p=2.6, cx=0., cy=0., a0=0., wob=.03, seed=0):
    ry = ry or rx
    def f(s):
        a = a0+TAU*s; c, s_ = C(a), S(a); k = 1+wob*(S(2*a+seed)+.7*S(3*a+seed*2)+.4*S(5*a+seed)); return (cx+rx*k*math.copysign(abs(c)**(2/p), c), cy+ry*k*math.copysign(abs(s_)**(2/p), s_))
    return f
# ---------- 水 ----------
def pond(p, path, z, inset=.0, mat=SECOND, segs=40, rings=(.0, .35, .7, 1.), seed=0, c=(0, 0)):
    A = [path(s) for s in np.linspace(0, 1, segs, endpoint=False)]; V = [(c[0], c[1], z)]; F = []
    for k in rings[1:]:
        for x, y in A: q = 1-inset; V.append((c[0]+(x-c[0])*k*q, c[1]+(y-c[1])*k*q, z+.012*n1((x*k, y*k, 0), 1.4, seed)*(1 if k < 1 else 0)))
    F += [(0, 1+i, 1+(i+1) % segs) for i in range(segs)]
    for r in range(len(rings)-2): F += [(1+r*segs+i, 1+(r+1)*segs+i, 1+(r+1)*segs+(i+1) % segs, 1+r*segs+(i+1) % segs) for i in range(segs)]
    p.add(mesh(V, F), mat, 0, WATER['pool'], WATER['ao'])
def ripple(p, x, y, z, r, mat=SECOND, w=.022, seg=(0, TAU), pool=-.02, n=20):
    A = np.linspace(seg[0], seg[1], n+1); W = [(x+C(a)*r*(1+.03*S(3*a)), y+S(a)*r, z+.012) for a in A]; p.add(tube(W, [w*.2]+[w]*(n-1)+[w*.2], 4, 1, .5), mat, 0, pool, 1.2)
class Bubbles:
    """塘面鼓起又破掉的泥泡。每只一件。"""
    def __init__(s, m, parent, pts, mat=SECOND, seed=0, pool=.25):
        g = rng_(seed); s.n = []
        for i, (x, y, z, r) in enumerate(pts):
            nm = f'bub{len(s.n)}_{seed}'; p = m.part(nm, (x, y, z), parent); p.add(xf(lathe([(r*1.25, -.01), (r*1.02, r*.12), (r*.98, r*.35), (r*.72, r*.72), (r*.34, r*.92), (0, r*.97)], 9, 1), (x, y, z)), mat, 0, pool, 1.2); s.n.append((nm, g.uniform(0, 1), int(g.integers(1, 3))))
    def __call__(s, t, rate=1):
        d = {}
        for nm, ph, k in s.n:
            u = (t*k*rate+ph) % 1.; q = ease(u/.55) if u < .8 else max(0, 1-(u-.8)/.06); fl = 1+.25*S(PI*min(1, max(0, (u-.8)/.06))); d[nm] = dict(scale=(max(.02, q*fl), max(.02, q*fl), max(.02, q)))
        return d
# ---------- 苇与木 ----------
def drift(pts, r, seed=0, segs=7, r2=None, knots=True):
    """浮木：弯、收分、有节疤，断头参差。"""
    g = rng_(seed); P = [np.array(p, float) for p in pts]; L = sum(np.linalg.norm(P[i+1]-P[i]) for i in range(len(P)-1))
    if len(P) == 2: P = [P[0], P[0]*.66+P[1]*.34+g.normal(size=3)*L*.018, P[0]*.33+P[1]*.67+g.normal(size=3)*L*.018, P[1]]
    n = len(P); r2 = r*.72 if r2 is None else r2; m = tube(P, [lerp(r, r2, i/(n-1))*g.uniform(.9, 1.12) for i in range(n)], segs, 2, .92)
    if knots:
        ms = [m]
        for k in range(1+int(L > 1.6)):
            t = g.uniform(.3, .8); i = min(n-2, int(t*(n-1))); c = P[i]+(P[i+1]-P[i])*(t*(n-1)-i); d = np.cross(P[i+1]-P[i], g.normal(size=3)); d /= np.linalg.norm(d)+1e-9; ms.append(tube([c, c+d*r*1.6, c+d*r*2.3+np.array([0, 0, r*.6])], [r*.55, r*.38, r*.16], 5, 1))
        m = join(ms)
    return m
def bundle(p, a, b, r=.15, ties=3, seed=0, mat=CLOTH, tie=WOOD, splay=1.25, segs=9, bow=0., team=0.):
    """苇捆：一束束有棱，绳子勒出腰，两头散开。"""
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); d /= L; g = rng_(seed); up = np.array([0, 0, 1.]) if abs(d[2]) < .9 else np.array([1., 0, 0]); x = np.cross(d, up); x /= np.linalg.norm(x); y = np.cross(x, d); T_ = [(k+.5)/ties for k in range(ties)]; us = [0, .035]
    for t in T_: us += [t-.5/ties*.55 if t > .3/ties else t, t-.02, t+.02]
    us = sorted(set([round(min(1, max(0, u)), 4) for u in us+[.965, 1.]])); P = []
    for u in us:
        near = min(abs(u-t) for t in T_)*L; k = 1-.20*math.exp(-(near/.05)**2); e = min(u, 1-u); k *= lerp(splay, 1, min(1, e/.10)); c = a+d*L*u+np.array([0, 0, bow*4*u*(1-u)]); jl = (g.uniform(-.07, .07, segs) if e < .01 else np.zeros(segs)); P.append([c+d*jl[i]+(x*C(TAU*i/segs)+y*S(TAU*i/segs))*r*k*(1 if i % 2 else .86) for i in range(segs)])
    q = join([grid(np.array(P), True, cap0=True, cap1=True)]); p.add(recalc(q), mat, team)
    for t in T_: c = a+d*L*t+np.array([0, 0, bow*4*t*(1-t)]); W = [c+(x*C(q_)+y*S(q_))*r*.86 for q_ in np.linspace(0, TAU, segs+1)]; p.add(tube(W, r*.14+.006, 4, 1), tie)
def blade(x, y, z, h, a, bend, w=.05):
    """一片苇叶。"""
    ca, sa = C(a), S(a); V = []; n = 4
    for i in range(n): t = i/(n-1); q = bend*h*t*t; ww = w*(1-t*.96)*(.75+.6*t*(1-t)*2); zz = h*t-(.35*bend*h*t**3); V += [(x+ca*q-sa*ww, y+sa*q+ca*ww, z+zz), (x+ca*q+sa*ww, y+sa*q-ca*ww, z+zz)]
    return mesh(V, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n-1)])
def reeds(p, x, y, z, n=9, h=1., r=.16, seed=0, heads=.4, mat=CLOTH, spread=.35, w=.04):
    """一丛苇：秆、叶、蒲棒。"""
    g = rng_(seed); B, H_, ST = [], [], []
    for i in range(n):
        a = g.uniform(0, TAU); q = r*math.sqrt(g.random()); l = h*g.uniform(.6, 1.08); x0, y0 = x+q*C(a), y+q*S(a); b = spread*g.uniform(.5, 1.3)
        if g.random() < heads:
            e = (x0+C(a)*b*.35*l, y0+S(a)*b*.35*l, z+l); ST.append(tube([(x0, y0, z-.05), (x0+C(a)*b*.12*l, y0+S(a)*b*.12*l, z+l*.55), e], [.016, .014, .012], 4, 1)); H_.append(xf(lathe([(0, 0), (.03, .02), (.034, .13), (.024, .17), (0, .22)], 6, 1), (e[0], e[1], e[2]-.03)))
        else: B.append(blade(x0, y0, z-.04, l*.95, a, b, w))
    if B: p.add(join(B), mat, 0, 0, 1.1)
    if ST: p.add(join(ST), mat, 0, 0, 1.1)
    if H_: p.add(join(H_), WOOD)
def thatch(p, pos, courses=4, n=26, th=.07, seed=0, team=(), mats=(CLOTH, WOOD), jag=.10, under=True, alt=None):
    """苇顶：一层压一层，一绺一绺长短不齐，檐口参差。pos(u,v) 同 jslib.slope/cone：u 0 脊→1 檐。"""
    g = rng_(seed); R_ = Roof(pos, n, courses); N_ = n*2
    for c in range(courses):
        rows = [[], [], [], [], []]; u0 = max(0, c/courses-.05); L = 1/courses; tuft = np.repeat(g.uniform(0, 1, N_//2+2), 2)[:N_+1]*.35+g.uniform(0, 1, N_+1)*.65; hz = .55+.9*np.convolve(g.uniform(0, 1, N_+3), [.25, .5, .25], 'valid')
        for i in range(N_+1):
            v = i/N_; e = (c+1)/courses+L*(.30-.62*jag/.10*tuft[i]*.55); k = (.35+.65*hz[i])*(1 if i % 2 else .42)
            for j, (u, o) in enumerate(((u0, th*.10), (lerp(u0, e, .40), th*.62*k), (lerp(u0, e, .80), th*1.0*k), (e, th*.80*k), (e-.004, -.015))):
                pt, d, w, nn = R_.fr(min(1.10, u), min(.999, max(.001, v))); rows[j].append(pt+nn*o)
        m = upright(grid(np.array(rows), False)); tm = 1. if c in team else 0.; p.add(m, mats[1] if (alt and c in alt) else mats[0], tm, 0, 1.12-.13*(c % 2))
    if under: p.add(R_.pan(.03), WOOD, 0, .2, .8)
def weave(W, H, nx=10, ny=8, a=.012, th=.034, sag=.05, seed=0, fr=.03, wave=0.):
    """苇席：经纬真起伏，边上散穗。XY 平面，中心在原点，返回闭合薄片。"""
    g = rng_(seed); P = [[(W*(i/nx-.5)+(g.uniform(-fr, fr) if i in (0, nx) else 0), H*(j/ny-.5)+(g.uniform(-fr, fr) if j in (0, ny) else 0), (a if (i+j) % 2 else -a)-sag*4*((i/nx-.5)**2+(j/ny-.5)**2)+wave*S(i*1.1+seed)*S(j*.9+seed)) for i in range(nx+1)] for j in range(ny+1)]
    m1 = upright(grid(np.array(P), False)); V = [tuple(v.co) for v in m1.vertices]; k = len(V); F = [tuple(f.vertices) for f in m1.polygons]; c = nx+1; bd = [(i, i+1) for i in range(nx)]+[((j)*c+nx, (j+1)*c+nx) for j in range(ny)]+[(ny*c+i+1, ny*c+i) for i in range(nx)]+[((j+1)*c, j*c) for j in range(ny)]
    return recalc(mesh(V+[(x, y, z-th) for x, y, z in V], F+[tuple(k+i for i in f)[::-1] for f in F]+[(b, a_, k+a_, k+b) for a_, b in bd]))
def stripes(n, axis=0, W=1., duty=.5):
    return lambda c: 1.
def mat_on(p, m, M, team=1., stripe=None):
    """把席子放到位；stripe=(轴, 宽, 比例) 为本地坐标的染色条纹。"""
    tm = [1.]*len(m.vertices)
    if stripe: ax, w, q = stripe; tm = [1. if ((v.co[ax]+50)/w) % 1. < q else 0. for v in m.vertices]
    m = m.copy(); m.transform(M); D = {tuple(round(c, 3) for c in v.co): t*team for v, t in zip(m.vertices, tm)}; p.add(m, CLOTH, lambda c: D.get(tuple(round(x, 3) for x in c), team), 0, 1.05)
def drape(p, fn, nu=10, nv=6, th=.025, team=1., a=.012, seed=0, mat=CLOTH, tfn=None):
    """盖在东西上的席子：fn(u,v)->点。"""
    g = rng_(seed); P = np.array([[fn(min(1, max(0, i/nu+(g.uniform(-.02, .02) if i in (0, nu) else 0))), min(1, max(0, j/nv+(g.uniform(-.03, .03) if j in (0, nv) else 0)))) for i in range(nu+1)] for j in range(nv+1)], float); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2)[..., None]+1e-9
    if N[..., 2].sum() < 0: N = -N
    ck = np.array([[a if (i+j) % 2 else -a for i in range(nu+1)] for j in range(nv+1)])[..., None]; T_ = P+N*(th+ck); B = P-N*.004; c = nu+1; V = [tuple(q) for r in T_ for q in r]+[tuple(q) for r in B for q in r]; k = len(V)//2; F = [(j*c+i, j*c+i+1, (j+1)*c+i+1, (j+1)*c+i) for j in range(nv) for i in range(nu)]; F += [tuple(k+i for i in f)[::-1] for f in F]; bd = [(i, i+1) for i in range(nu)]+[(j*c+nu, (j+1)*c+nu) for j in range(nv)]+[(nv*c+i+1, nv*c+i) for i in range(nu)]+[((j+1)*c, j*c) for j in range(nv)]
    m = recalc(mesh(V, F+[(b, a_, k+a_, k+b) for a_, b in bd])); 
    if tfn: D = {tuple(round(float(x), 3) for x in V[(j*c+i)+k*s]): tfn(i/nu, j/nv) for j in range(nv+1) for i in range(nu+1) for s in (0, 1)}; p.add(m, mat, lambda q: D.get(tuple(round(x, 3) for x in q), team), 0, 1.05)
    else: p.add(m, mat, team, 0, 1.05)
def rags(p, x, y, z, n=4, L=.4, seed=0, r=.05, team=1., w=.06):
    """扎在木桩上的布条。"""
    g = rng_(seed); o = []
    for i in range(n):
        a = TAU*i/n+g.uniform(-.4, .4); l = L*g.uniform(.65, 1.15); V = []; q0 = r
        for j in range(4): t = j/3; q = q0+.10*S(PI*t*.8)*g.uniform(.7, 1.2)+.03*t; ww = w*(1-.25*t); V += [(x+C(a)*q-S(a)*ww, y+S(a)*q+C(a)*ww, z-l*t), (x+C(a)*q+S(a)*ww, y+S(a)*q-C(a)*ww, z-l*t-.02*(j == 3))]
        o.append(mesh(V, [(2*j, 2*j+1, 2*j+3, 2*j+2) for j in range(3)]))
    p.add(join(o), CLOTH, team, 0, 1.1); p.add(xf(lathe([(r*1.0, -.05), (r*1.45, -.02), (r*1.45, .03), (r*.9, .06)], 8, 1), (x, y, z)), CLOTH, team)
def flag(m, parent, x, y, z, H=1.9, w=.62, h=.42, rz=0., seed=0, name='flag', r=.035, team=1.):
    """苇旗：长秆，席旗横挑，尾端扎苇穗。"""
    q = m.part(name, (x, y, z), parent.name); q.add(drift([(x, y, z-.05), (x+.03, y, z+H*.5), (x+.01, y+.02, z+H)], r, seed, 6, r*.6, False), WOOD); d = np.array([C(rz), S(rz), 0]); top = np.array([x+.01, y+.02, z+H*.93])
    def f(u, v): return top+d*(u*w)+np.array([-S(rz), C(rz), 0])*.07*S(u*PI*1.6+.4)*u+np.array([0, 0, -v*h*(1-.35*u)-.10*u*u])
    drape(q, f, 7, 5, .012, team, .010, seed); q.add(tube([tuple(top+np.array([0, 0, .02])), tuple(top+d*w*1.05+np.array([0, 0, -.06]))], .018, 5, 1), WOOD); g = rng_(seed+4); q.add(join([blade(x+.01, y+.02, z+H-.04, .34, TAU*i/5, .5, .035) for i in range(5)]), CLOTH); return q
def fl(t, k=1., ph=0.): return dict(rot=(.03*k*S(TAU*t+ph), .025*k*S(TAU*t+1+ph), .12*k*S(TAU*t+ph)+.05*k*S(TAU*2*t+1+ph)))
def sway(t, k=.05, ph=0.): return dict(rot=(k*S(TAU*t+ph), k*.8*S(TAU*t+1.1+ph), 0))
def hut(p, loc, rz, W, L, H, seed=0, ribs_=4, team=None, mud_=.22, n=15, door=True):
    """苇秆拱棚：几道苇捆弯成拱，铺苇，底边糊泥。轴沿本地 X，开口 +X。team=(u0,u1) 该段盖染席。"""
    M = Matrix.Translation(loc) @ Euler((0, 0, rz)).to_matrix().to_4x4(); f = lambda m: tilt(m, M); arc = lambda q, o=0.: ((W/2+o)*C(q)*(1-.06*S(q)), (H+o)*S(q)**.82)
    P = []; g = rng_(seed); xs = np.linspace(-L/2, L/2, 9)
    for j, x in enumerate(xs): sg = -.04*(1-(2*j/8-1)**2); P.append([(x+(g.uniform(-.05, .05) if j in (0, 8) else 0), arc(q, .03*(1 if (i % 2) else .35)+sg)[0], arc(q, .03*(1 if (i % 2) else .35)+sg)[1]) for i, q in enumerate(np.linspace(.0, PI, 2*n+1))])
    p.add(f(upright(grid(np.array(P), False))), CLOTH, 0, 0, 1.05)
    P2 = np.array([[(x, arc(q, -.05)[0], arc(q, -.05)[1]) for q in np.linspace(0, PI, 11)] for x in (-L/2+.02, L/2-.02)]); p.add(f(upright(grid(P2, False))), WOOD, 0, 0, .55)
    p.add(f(recalc(mesh([(-L/2+.05, *arc(q, -.04)) for q in np.linspace(0, PI, 11)], [tuple(range(11))]))), WOOD, 0, .1, .8)
    for k in range(ribs_):
        x = lerp(-L/2+.04, L/2-.03, k/(ribs_-1)); e = k in (0, ribs_-1); p.add(f(tube([(x, *arc(q, .05)) for q in np.linspace(.02, PI-.02, 9)], [.075 if e else .05]*9, 6, 1)), WOOD if not e else CLOTH, 0, .05)
        if e: [p.add(f(tube([(x+.09*C(b), arc(q, .05)[0]+.09*S(b)*C(q), arc(q, .05)[1]+.09*S(b)*S(q)) for b in np.linspace(0, TAU, 7)], .016, 4, 1)), WOOD) for q in (.5, 1.1, PI/2, 2.0, 2.6)]
    if team:
        u0, u1 = team; nv = 12; ff = lambda u, v: (lerp(-L/2, L/2, lerp(u0, u1, u)), *arc(lerp(.42, PI-.42, v), .085)); q = p.geo.__len__(); drape(p, ff, 5, nv, .02, 1., .012, seed); p.geo[q:] = [(tilt(p.geo[q][0], M), *p.geo[q][1:])]
    for sg in (-1, 1): p.add(f(coilwall(lambda s_, sg=sg: (lerp(-L/2-.04, L/2+.02, s_), sg*(W/2+.02)), 2, mud_*.42, segs=9, closed=False, seed=seed+sg)), MAIN)
    p.add(f(coilwall(lambda s_: (-L/2-.03, lerp(-W/2, W/2, s_)), 2, mud_*.40, segs=7, closed=False, seed=seed+5)), MAIN)
def tilt(m, M): m = m.copy(); m.transform(M); return m
def shell(r=.1, n=6):
    """一片贝：扇形，微拱。"""
    V = [(-r*.9, 0, .01)]+[(r*C(a)*.95, r*S(a)*.72, .005) for a in np.linspace(-1.9, 1.9, n)]+[(0, 0, r*.36)]; k = len(V)-1; return mesh(V, [(k, i, i+1) for i in range(0, k-1)]+[(k, k-1, 0)])
def shells(p, pts, seed=0, r=(.05, .11), mats=(SECOND, SECOND, IRON, SECOND, MAIN), flatten=.35, team=0.):
    """散在地上的贝壳。pts=[(x,y,z)...]"""
    g = rng_(seed); O = {}
    for x, y, z in pts: m = xf(shell(g.uniform(*r)), (x, y, z+.012), (g.uniform(-flatten, flatten), g.uniform(-flatten, flatten), g.uniform(0, 6))); O.setdefault(mats[int(g.integers(len(mats)))], []).append(m)
    for k, v in O.items(): p.add(join(v), k, team if k == SECOND else 0, .05, 1.1)
def spread(n, R, seed=0, c=(0, 0), z=0., inner=0., sq=1.):
    g = rng_(seed); o = []
    for i in range(n): a = g.uniform(0, TAU); q = inner+(R-inner)*math.sqrt(g.random()); o.append((c[0]+q*C(a), c[1]+q*S(a)*sq, z))
    return o
def splats(p, pts, seed=0, r=(.08, .2), mat=MAIN, pool=.3):
    """甩落的稀泥。"""
    g = rng_(seed); o = []
    for x, y, z in pts: q = g.uniform(*r); ph = g.uniform(0, 6); o.append(lathe([(q, 0), (q*.86, .03), (q*.5, .045), (0, .05)], 9, 1, wobble=.09, seed=int(g.integers(99))) .copy()); o[-1] = xf(o[-1], (x, y, z), (0, 0, ph), (1, g.uniform(.6, 1), 1))
    p.add(join(o), mat, 0, pool, 1.1)
def person(h=1., seed=0, arms='down', hunch=.1, base=True, vox=.035, tris=560, done=1.):
    """没有开脸的泥人：矮墩身子，圆头，指沟。done<1 时只捏到半截。arms: down/up/reach/none。"""
    g = rng_(seed); s = h; M = []
    M.append(lathe([(.20*s, 0), (.23*s, .05*s), (.20*s, .22*s), (.23*s, .42*s), (.20*s, .58*s), (.10*s, .66*s), (0, .67*s)], 10, 2, wobble=.05, seed=seed))
    if done > .6:
        M.append(ball(.135*s, (hunch*s*.8, 0, .80*s), (1, .95, 1.12), 9)); M.append(tube([(0, 0, .58*s), (hunch*.6*s, 0, .72*s)], .075*s, 6, 1))
        for sg in (-1, 1):
            if arms == 'none' or (arms == 'one' and sg < 0): continue
            q = {'down': [(0, .19, .56), (.05, .27, .42), (.10, .25, .24)], 'up': [(0, .19, .56), (.06, .33, .70), (.08, .30, .94)], 'reach': [(0, .19, .56), (.17, .27, .52), (.36, .20, .56)], 'one': [(0, .19, .56), (.1, .30, .60), (.2, .28, .80)]}[arms]; M.append(tube([(x*s, y*sg*s, z*s) for x, y, z in q], [.075*s, .062*s, .07*s], 6, 2))
    if base: M.append(lathe([(.27*s, -.02), (.28*s, .05*s), (.20*s, .09*s), (0, .1*s)], 9, 1, wobble=.08, seed=seed))
    return clay(M, vox*s**.5, 3, tris, seed, .012*s, 4, 0)
# ---------- 筏 ----------
def raft(m, hx, hy, zd=.36, seed=0, r=.165, mudR=.93, apron=True):
    """苇捆扎的筏，两根横木压着，绳子捆牢；上面摊一层泥。返回 (base, 泥面高)。岸上有 apron 泥脚。"""
    b = m.part('base'); g = rng_(seed); n = max(4, round(2*hy/(r*2.05))); 
    for i in range(n): y = lerp(-hy+r, hy-r, i/(n-1)); bundle(b, (-hx+g.uniform(0, .10), y, r), (hx-g.uniform(0, .10), y, r+g.uniform(-.01, .02)), r, max(2, round(hx*1.5)), seed*9+i, CLOTH if i % 3 else WOOD, WOOD if i % 3 else CLOTH, 1.12, 8)
    for sx in (-1, 1): b.add(drift([(sx*hx*.80, -hy-.05, r*2.05), (sx*hx*.82, 0, r*2.10), (sx*hx*.79, hy+.05, r*2.05)], .085, seed+sx, 7), WOOD); [b.add(tube([(sx*hx*.80-.10, y, r*1.9), (sx*hx*.80, y, r*2.65), (sx*hx*.80+.10, y, r*1.9)], .022, 4, 2), CLOTH) for y in np.linspace(-hy+.12, hy-.12, 4)]
    o = sup(hx*mudR, hy*mudR, 4.2, 40); b.add(terrace(0, 0, zd-.12, zd, 1, batter=.10, seed=seed, out=o, rough=.05, rings=(.86, .5)), MAIN, 0, .06)
    if apron:
        a = m.part('apron', (0, 0, .16), 'base'); nseg = 48; A = np.linspace(0, TAU, nseg, endpoint=False); o1 = sup(1, 1, 4.2 if min(hx, hy) > 1.1 else 3.0, nseg); P = []; zk = zd/.36; sm_ = 1.0 if min(hx, hy) > 1.1 else 1.07
        for rr_, z in ((1.045, -.03), (1.035, .05), (.99, .19*zk), (.94, .30*zk), (.885, .365*zk), (.80, .37*zk), (.66, .345*zk), (.60, .2*zk)):
            rr_ = rr_*sm_
            P.append([(q[0]*hx*rr_*(1+.030*S(5*x+seed)*(rr_ > .9)-.022*max(0, C(23*x+S(3*x)))**2*S(PI*min(1, max(0, z)/.4))), q[1]*hy*rr_*(1+.030*S(4*x+seed*2)*(rr_ > .9)-.022*max(0, C(23*x+S(3*x)))**2*S(PI*min(1, max(0, z)/.4))), z*(1+.10*S(3*x+seed)) if z > 0 else z) for x, q in zip(A, o1)])
        a.add(upright(grid(np.array(P), True)), MAIN, 0, .04)
    return b, zd
# ---------- 预览 ----------
PALS = {'ny': PAL_NY, 'xt': ((.36, .56, .45), (.80, .80, .72), (.36, .20, .13), .15), 'js': ((.20, .115, .07), (.50, .40, .24), (.33, .165, .10), .42)}
def pmat(pal='ny', team=(.90, .35, .05)):
    """照着 glaze_builtin 的 ash=0 分支搭的近似材质：釉厚→深色，水面才有清漆光。"""
    a, b, c, rough_ = PALS[pal]; m = bpy.data.materials.new('p_'+pal); m.use_nodes = True; T_ = m.node_tree; N = T_.nodes; L = T_.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); at_ = N.new('ShaderNodeVertexColor'); at_.layer_name = 'Col'; sp = N.new('ShaderNodeSeparateColor'); L.new(at_.outputs[0], sp.inputs[0])
    def ramp(vals):
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
        while len(e) < len(vals): e.new(.5)
        for i, v in enumerate(vals): e[i].position = max(0, (i-.5)/8); e[i].color = (*v, 1) if hasattr(v, '__len__') else (v, v, v, 1)
        L.new(sp.outputs[2], r.inputs[0]); return r.outputs[0]
    def mix(f, x, y, mode='MIX'):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; i = [q for q in n.inputs if q.type == 'RGBA']; (L.new(f, n.inputs[0]) if not isinstance(f, float) else setattr(n.inputs[0], 'default_value', f))
        for q, w in zip(i, (x, y)): (L.new(w, q) if not isinstance(w, tuple) else setattr(q, 'default_value', (*w, 1)))
        return [o for o in n.outputs if o.type == 'RGBA'][0]
    def mr(x, a0, a1, b0=0., b1=1.): n = N.new('ShaderNodeMapRange'); n.inputs[1].default_value = a0; n.inputs[2].default_value = a1; n.inputs[3].default_value = b0; n.inputs[4].default_value = b1; n.interpolation_type = 'SMOOTHSTEP'; L.new(x, n.inputs[0]); return n.outputs[0]
    def mul(x, y): n = N.new('ShaderNodeMath'); n.operation = 'MULTIPLY'; L.new(x, n.inputs[0]); (L.new(y, n.inputs[1]) if not isinstance(y, float) else setattr(n.inputs[1], 'default_value', y)); return n.outputs[0]
    deep = lambda q: tuple(x*x*k+x*l for x, k, l in zip(q, (.8, 1.02, .98), (.1, .16, .15))); rest = [(.075, .07, .072), (.93, .64, .24), (.30, .175, .085), (1, .25, .03), (.46, .36, .25)]
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.3; th = N.new('ShaderNodeMath'); th.operation = 'MULTIPLY_ADD'; L.new(nz.outputs[0], th.inputs[0]); th.inputs[1].default_value = .4; ad = N.new('ShaderNodeMath'); ad.operation = 'SUBTRACT'; L.new(at_.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = .2; L.new(ad.outputs[0], th.inputs[2]); th = th.outputs[0]
    gl = ramp([1., 1., 0, 0, 0, 0, 0, 0]); base = ramp([a, b, c]+rest); base = mix(sp.outputs[1], base, team); dp = ramp([deep(a), deep(b), c]+rest); dp = mix(sp.outputs[1], dp, tuple(x*.55 for x in team))
    base = mix(mul(mul(mr(th, .45, .95), .85), gl), base, dp); base = mix(mul(mul(mr(th, .08, .36, 1., 0.), .62), gl), base, tuple(1.15*x for x in c))
    g = N.new('ShaderNodeCombineColor'); [L.new(sp.outputs[0], g.inputs[i]) for i in range(3)]; base = mix(.62, base, g.outputs[0], 'MULTIPLY'); L.new(base, bs.inputs['Base Color'])
    wt = mul(mr(at_.outputs[1], .80, .90), gl); rr_ = ramp([rough_, .4, .75, .42, .26, .74, .9, .93]); L.new(mix(wt, rr_, (.08, .08, .08)), bs.inputs['Roughness']); L.new(ramp([0., 0, 0, .85, 1, 0, 0, 0]), bs.inputs['Metallic'])
    cw = wt if pal == 'ny' else gl; L.new(cw, bs.inputs['Coat Weight']); bs.inputs['Coat Roughness'].default_value = .06
    em = ramp([0., 0, 0, 0, 0, 0, 1, 0]); L.new(em, bs.inputs['Emission Strength']); bs.inputs['Emission Color'].default_value = (1, .28, .05, 1); return m
def scene(items, path, az=-90, elev=55, w=900, h=640, samples=20, center=(0, 0, .8), dist=None, ortho=None, lens=50, ground=(.30, .25, .19)):
    """items=[(mesh, 'ny', (x,y,z))]"""
    sc = bpy.context.scene; objs = []; hide = list(sc.objects); mats = {}
    for o in hide: o.hide_render = True
    for me, pal, loc in items: 
        mats.setdefault(pal, None); mats[pal] = mats[pal] or pmat(pal); me = me.copy(); me.materials.clear(); me.materials.append(mats[pal]); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = loc; objs.append(o)
    pm = mesh([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (*ground, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    A, e = math.radians(az), math.radians(elev); mid = Vector(center); d = dist or 40; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.location = mid+Vector((C(e)*d*C(A), C(e)*d*S(A), S(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam); cam.data.lens = lens
    if ortho: cam.data.type = 'ORTHO'; cam.data.ortho_scale = ortho
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, A+math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False
def views(m, path, S_=None, vs=((-50, 25, 1.0), (-90, 55, 1.0), (-90, 55, .33)), clip=None, t=0., w=620, h=560, samples=12, water=None):
    """并排：近景 25 度、游戏俯角 55 度（放大）、游戏里真实大小。"""
    from PIL import Image
    me = m.pose_mesh(clip, t) if clip else m.obj.data; co = np.array([v.co for v in me.vertices]); H = co[:, 2].max(); E_ = np.abs(co[:, :2]).max(); im = []
    for k, (az, el, z) in enumerate(vs):
        e = math.radians(el); need = max(2*E_*1.30*w/w, (H*C(e)+2.3*E_*S(e))*1.12*w/h); f = f'{path}_{k}.png'; W_, H_ = (w, h) if z == 1 else (int(w*z*1.0), h)
        if z == 1: scene([(me, 'ny', (0, 0, 0))], f, az, el, w, h, samples, (0, 0, H*.42), ortho=need)
        else: scene([(me, 'ny', (0, 0, 0))], f, az, el, 200, 200, samples*2, (0, 0, H*.42), ortho=max(need, 5.2)*1.0)
        im.append(Image.open(f).convert('RGB')); import os as _o; _o.remove(f)
    W_ = sum(i.width for i in im); R_ = Image.new('RGB', (W_, max(i.height for i in im)), (70, 62, 52)); x = 0
    for i in im: R_.paste(i, (x, 0)); x += i.width
    R_.save(path+'.png')
def team55(m, az=-90, n=170):
    me = m.obj.data; bv = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(f.vertices) for f in me.polygons]); col = np.zeros(len(me.vertices)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', col); T_ = col.reshape(-1, 4)[:, 1]; e, a = math.radians(55), math.radians(az); f = Vector((-C(e)*C(a), -C(e)*S(a), -S(e))); r = Vector((-S(a), C(a), 0)); u = r.cross(f); u = -u if u.z < 0 else u; H = max(v.co.z for v in me.vertices); L = max(math.hypot(v.co.x, v.co.y) for v in me.vertices)+H*.5; hit = tm = 0
    for i in range(n):
        for j in range(n):
            q = bv.ray_cast(Vector((0, 0, H/2))+r*((2*i/n-1)*L)+u*((2*j/n-1)*L)-f*40, f)
            if q[0] is None: continue
            hit += 1; tm += np.mean([T_[v] for v in me.polygons[q[2]].vertices]) > .5
    return tm/max(1, hit)
