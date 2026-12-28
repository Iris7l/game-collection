"""50 号共用层（泥裔）：生泥不拉坯，全靠手捏。形体用距离场揉在一起（泥条、泥团、指印都是真几何），
取面后抽稀，法线取自距离场；骨架支持任意条腿、任意条胳膊、挤压拉伸与湿泥的余颤（弹簧模拟）。"""
import sys; sys.path[:0] = ['tools/art/45', 'tools/art/46', 'tools/art']
from base import *
from units import lump, pulse
import base as B45, jk as JK
import ceramic_kit as KIT
KIT.PALETTES['niyi'] = ((.20, .165, .13), (.62, .55, .43), (.23, .125, .08), .55)
IMG = 'tools/art/50/img/'; TAU = 2*PI; V3 = Vector
def tf(m, M):   # 连同记下的法线一起转
    m = m.copy(); m.transform(M); a = m.attributes.get('nrm')
    if a: q = np.zeros(len(m.vertices)*3, 'f4'); a.data.foreach_get('vector', q); q = q.reshape(-1, 3) @ np.array(M.to_3x3().normalized()).T; a.data.foreach_set('vector', q.astype('f4').ravel())
    return m
def smst(t): t = min(1., max(0., t)); return t*t*(3-2*t)
key = JK.key

# ------------------------------------------------------------ 距离场捏泥
def _rot(r): return np.array(Euler(r).to_matrix()) if r is not None else np.eye(3)
class Clay:
    def __init__(s, k=.05, seed=0, lump=.010, lf=5.5):
        s.ops, s.k, s.dn, s.dsp, s.bb = [], k, [], [], []; g = np.random.default_rng(seed*7+3); s.rng = g
        s.nd = g.normal(size=(7, 3)); s.nd *= (lf*g.uniform(.6, 1.9, 7)/np.linalg.norm(s.nd, axis=1))[:, None]; s.np = g.uniform(0, 6.28, 7); s.lump = lump; s.floor = None; s.pg = 24.
    def _b(s, c, r): s.bb += [np.array(c, float)-r, np.array(c, float)+r]
    def cap(s, a, b, ra, rb=None, k=None, op='u'):
        a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb; ab = b-a; L2 = ab@ab+1e-12
        def f(P): t = np.clip((P-a)@ab/L2, 0, 1); return np.linalg.norm(P-a-t[:, None]*ab, axis=1)-(ra+(rb-ra)*t)
        s.ops.append((op, f, s.k if k is None else k)); (s._b(a, ra), s._b(b, rb)) if op == 'u' else 0; return s
    def chain(s, pts, rs, k=None, op='u'):
        """一条弯的泥条：样条经过各点。"""
        rs = rs if hasattr(rs, '__len__') else [rs]*len(pts); P = [np.array(p, float) for p in pts]; Q = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o = []; q = []
        for i in range(1, len(Q)-2):
            for j in range(4):
                t = j/4; a, b, c, d = Q[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); q.append(rs[i-1]*(1-t)+rs[i]*t)
        o.append(P[-1]); q.append(rs[-1]); O = np.array(o); R = np.array(q)
        def f(X):
            m = np.full(len(X), 9.)
            for a, b, ra, rb in zip(O, O[1:], R, R[1:]): ab = b-a; t = np.clip((X-a)@ab/(ab@ab+1e-12), 0, 1); m = np.minimum(m, np.linalg.norm(X-a-t[:, None]*ab, axis=1)-(ra+(rb-ra)*t))
            return m
        s.ops.append((op, f, s.k if k is None else k)); [s._b(a, r) for a, r in zip(O, R)] if op == 'u' else 0; return s
    def ell(s, c, r, rot=None, k=None, op='u'):
        c = np.array(c, float); r = np.array(r if hasattr(r, '__len__') else (r,)*3, float); M = _rot(rot)
        def f(P): q = (P-c)@M; a = np.linalg.norm(q/r, axis=1); b = np.linalg.norm(q/(r*r), axis=1)+1e-9; return np.where(a < .35, (a-1)*r.min(), a*(a-1)/b)
        s.ops.append((op, f, s.k if k is None else k)); s._b(c, np.abs(M)@r) if op == 'u' else 0; return s
    def box(s, c, h, rd=.03, rot=None, k=None, op='u'):
        c = np.array(c, float); h = np.array(h, float); M = _rot(rot)
        def f(P): q = np.abs((P-c)@M)-h+rd; return np.linalg.norm(np.maximum(q, 0), axis=1)+np.minimum(q.max(1), 0)-rd
        s.ops.append((op, f, s.k if k is None else k)); s._b(c, np.abs(M)@h) if op == 'u' else 0; return s
    def ring(s, c, R, r, rot=None, k=None, op='u'):
        c = np.array(c, float); M = _rot(rot)
        def f(P): q = (P-c)@M; return np.hypot(np.hypot(q[:, 0], q[:, 1])-R, q[:, 2])-r
        s.ops.append((op, f, s.k if k is None else k)); s._b(c, R+r) if op == 'u' else 0; return s
    def dent(s, p, r=.05, d=.014, st=(1, 1, 1), rot=None):
        s.dn.append((np.array(p, float), r, d, _rot(rot)/np.array(st, float))); return s
    def coils(s, p0, p1, pitch=.07, amp=.010, seed=0, tilt=.35, lo=0., hi=1.):
        """盘筑的泥条缝：沿 p0->p1 每隔 pitch 一道收进去的缝，绕圈微微起伏。"""
        p0 = np.array(p0, float); ax = np.array(p1, float)-p0; L = np.linalg.norm(ax); ax /= L; u = np.cross(ax, [.3, .8, .52]); u /= np.linalg.norm(u); w = np.cross(ax, u); g = np.random.default_rng(seed); q = g.uniform(0, 6.28, 3)
        def f(P):
            d = P-p0; h = d@ax; a = np.arctan2(d@w, d@u); hh = h+pitch*tilt*(np.sin(a+q[0])*.6+np.sin(2*a+q[1])*.3+np.sin(3*a+q[2])*.2); e = np.clip((h/L-lo)/.08, 0, 1)*np.clip((hi-h/L)/.08, 0, 1); return amp*(1-np.abs(np.sin(PI*hh/pitch))**.55*1.25)*e
        s.dsp.append(f); return s
    def base(s, P):
        d = None
        for op, f, k in s.ops:
            e = f(P)
            if d is None: d = e; continue
            if op == 'u': h = np.clip(.5+.5*(d-e)/k, 0, 1) if k > 0 else (d > e)*1.; d = d*(1-h)+e*h-k*h*(1-h)
            elif op == 's': h = np.clip(.5-.5*(d+e)/k, 0, 1); d = d*(1-h)-e*h+k*h*(1-h)
            else: h = np.clip(.5-.5*(d-e)/k, 0, 1); d = d*(1-h)+e*h+k*h*(1-h)
        return d
    def detail(s, P):
        q = np.zeros(len(P))
        for p, r, d, M in s.dn: u = np.linalg.norm((P-p)@M, axis=1)/r; q += d*np.exp(-u*u*2.0)-.38*d*np.exp(-(u-1.12)**2*9)
        for f in s.dsp: q += f(P)
        return q
    def f(s, P):
        P = np.atleast_2d(np.asarray(P, float)); d = s.base(P); d = d+s.detail(P)-s.lump*np.sin(P@s.nd.T+s.np).mean(1)*2.2
        if s.floor is not None: e = s.floor-P[:, 2]; h = np.clip(.5-.5*(d-e)/.02, 0, 1); d = d*(1-h)+e*h+.02*h*(1-h)
        return d
    def grad(s, P, e=.004):
        g = np.stack([s.f(P+np.eye(3)[i]*e)-s.f(P-np.eye(3)[i]*e) for i in range(3)], 1); return g/(np.linalg.norm(g, axis=1)[:, None]+1e-9), np.linalg.norm(g, axis=1)/(2*e)
    def project(s, P, n=4):
        for _ in range(n): g, L = s.grad(P); P = P-g*(s.f(P)/np.maximum(L, .4))[:, None].clip(-.03, .03)
        return P
    def nets(s, res):
        lo = np.min(s.bb, 0)-.04; hi = np.max(s.bb, 0)+.04; n = np.ceil((hi-lo)/res).astype(int)+2; ax = [lo[i]+res*np.arange(n[i]) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
        F = np.concatenate([s.f(G[i:i+200000]) for i in range(0, len(G), 200000)]).reshape(n); ins = F < 0; c = np.zeros(n-1, int)
        for a in (0, 1):
            for b in (0, 1):
                for d in (0, 1): c += ins[a:n[0]-1+a, b:n[1]-1+b, d:n[2]-1+d]
        act = (c > 0) & (c < 8); ix = np.full(n-1, -1); A = np.argwhere(act); ix[act] = np.arange(len(A)); X = np.zeros((len(A), 3)); W = np.zeros(len(A))
        cor = np.array([(a, b, d) for a in (0, 1) for b in (0, 1) for d in (0, 1)])
        for p in cor:
            for i in range(3):
                if p[i]: continue
                q = p.copy(); q[i] = 1; f0 = F[tuple((A+p).T)]; f1 = F[tuple((A+q).T)]; m = (f0 < 0) != (f1 < 0); t = np.where(m, f0/np.where(m, f0-f1, 1), 0); X[m] += (p+(q-p)*t[:, None])[m]; W[m] += 1
        X = lo+res*(A+X/W[:, None]); Q = []
        for i in range(3):
            j, k = (i+1) % 3, (i+2) % 3; sl0 = [slice(None)]*3; sl1 = [slice(None)]*3; sl0[i] = slice(0, -1); sl1[i] = slice(1, None); m = ins[tuple(sl0)] != ins[tuple(sl1)]; E = np.argwhere(m); E = E[(E[:, j] > 0) & (E[:, k] > 0) & (E[:, j] < n[j]-1) & (E[:, k] < n[k]-1)]
            ej, ek = np.eye(3, dtype=int)[j], np.eye(3, dtype=int)[k]; q = np.stack([ix[tuple((E-ej-ek).T)], ix[tuple((E-ek).T)], ix[tuple(E.T)], ix[tuple((E-ej).T)]], 1); fl = ins[tuple(E.T)]; q[~fl] = q[~fl][:, ::-1]; Q.append(q)
        return X, np.concatenate(Q)
    def prints(s, n, r=(.040, .062), d=(.010, .018), where=None, gap=1.6, seed=0):
        """随处按下的拇指印：表面取点，彼此不重叠。"""
        X, _ = s.nets(.035); g = np.random.default_rng(seed+91); X = X[g.permutation(len(X))]; X = s.project(X); G, _ = s.grad(X); got = []
        for x, nn in zip(X, G):
            if len(got) >= n: break
            rr = g.uniform(*r)
            if where is not None and not where(x, nn): continue
            if any(np.linalg.norm(x-p) < gap*max(rr, q) for p, q in got): continue
            got.append((x, rr)); t = np.cross(nn, g.normal(size=3)); t /= np.linalg.norm(t); M = np.stack([t, np.cross(nn, t), nn], 1); s.dn.append((x, rr, g.uniform(*d), M/np.array((1.35, .85, 1.))))
        return s
    def strokes(s, p, d, along, r=.028, L=.13, n=3, dep=.013, gap=1.9):
        """三指抹过的痕：在 p 沿 d 方向的表面上，顺 along 拖出 n 道并排的浅沟。"""
        M = s.on(p, d); q, z = np.array(M.translation), np.array(M.col[2])[:3]; a = np.array(along, float); a -= z*(a@z); a /= np.linalg.norm(a); b = np.cross(z, a)
        for i in range(n): o = (i-(n-1)/2)*r*gap; s.dn.append((q+b*o+a*L*.12*(i%2), r, dep*(1.1 if i%2 else .9), np.stack([a, b, z], 1)/np.array((L/r*(1.-.12*(i%2)), 1., 1.6))))
        return s
    def face(s, p, d, eye=.040, sep=.085, dep=.040, nose=.045, mouth=.0, up=.0, tilt=0.):
        """没开脸的脸：两个拇指窝，中间捏起一道鼻梁，嘴只是指甲划的一道。"""
        M = s.on(p, d); q, z = np.array(M.translation), np.array(M.col[2])[:3]; y = np.cross([0, 0, 1.], z); y /= np.linalg.norm(y); u = np.cross(z, y)
        if nose: s.cap(q+u*(eye*.9+up)-z*nose*.35, q-u*eye*.75+z*nose*.12, nose*.40, nose*.48, nose*.8)
        for k in (1, -1): s.dent(q+y*sep*k+u*(up+k*eye*.10), eye, dep, (1, 1, 1)); s.dn[-1] = (s.dn[-1][0], eye, dep, np.stack([y, u, z], 1)/np.array((1.05, .88+.06*k, 1.5)))
        if mouth: s.dn.append((q-u*mouth, eye*.8, dep*.42, np.stack([y, u, z], 1)/np.array((1.9, .42, 1.5))))
        return s
    def mesh(s, tris, res=.016):
        X, Q = s.nets(res); X = s.project(X, 2); m = KIT.mesh(X, [tuple(map(int, q)) for q in Q]); n0 = len(Q)*2
        ob = bpy.data.objects.new('c', m); bpy.context.scene.collection.objects.link(ob); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1., tris/n0); md.use_collapse_triangulate = True
        m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
        b = bmesh.new(); b.from_mesh(m2); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=2e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m2); b.free()
        return s.stamp(m2)
    def stamp(s, m):
        P = np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co', P); P = s.project(P.reshape(-1, 3), 2); m.vertices.foreach_set('co', P.ravel()); G, _ = s.grad(P, .006)
        a = m.attributes.new('nrm', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', G.astype('f4').ravel()); a = m.attributes.new('pl', 'FLOAT', 'POINT'); a.data.foreach_set('value', (np.clip(s.detail(P)*s.pg, -.34, .46)).astype('f4')); m.update(); return m
    def hit(s, o, d, far=2.):
        """从外往里找表面：o + d*r，r 由大到小第一次碰到。"""
        o, d = np.asarray(o, float), np.asarray(d, float); R = np.linspace(far, 0, 160); r = np.zeros(len(d))
        F = np.stack([s.f(o+d*x) for x in R], 1); i = np.argmax(F < 0, 1); i = np.where(F.min(1) < 0, i, 159); hi = R[np.maximum(i-1, 0)]; lo = R[i]
        for _ in range(14): mid = (hi+lo)/2; m = s.f(o+d*mid[:, None]) < 0; lo = np.where(m, mid, lo); hi = np.where(m, hi, mid)
        return (hi+lo)/2
    def on(s, p, d, sink=0.):
        """贴在表面的位置框架：从 p+d*远处 朝 -d 找到表面，Z 朝外。"""
        d = Vector(d).normalized(); r = s.hit(np.array(p)[None], np.array(d)[None])[0]; q = Vector(p)+d*(r-sink); g, _ = s.grad(np.array(q)[None]); n = Vector(g[0]); return Matrix.Translation(q) @ frameZ((0, 0, 0), n).to_4x4()

# ------------------------------------------------------------ 布、绳、芦苇、贝、瓷片
def band(cl, M, w=.07, t=.016, n=40, a0=0., a1=TAU, h=0., wav=.012, seed=0, off=.0, far=1.2, fray=0.):
    """贴着泥身缠一圈布条（或绳）。M 的局部 Z 是缠绕轴。h 可为 函数(角度)。"""
    g = np.random.default_rng(seed); q = g.uniform(0, 6.28, 4); full = abs(a1-a0-TAU) < 1e-3; N = n if full else n+1; M = Matrix(M) if not isinstance(M, Matrix) else M; R = np.array(M.to_3x3()); o = np.array(M.translation); prof_ = [(-.5, -.3), (-.47, .75), (0, 1.0), (.47, .75), (.5, -.3)]; O, D, H = [], [], []
    for i in range(N):
        a = a0+(a1-a0)*i/n; hh = h(a) if callable(h) else h; hh += wav*(sin(a*2+q[0])*.6+sin(a*5+q[1])*.4)
        for u, k in prof_: ww = w*(1+.16*sin(a*3+q[2])+fray*g.uniform(-.2, .2)*(abs(u) > .4)); O.append(o+R[:, 2]*(hh+u*ww)); D.append(R@np.array((cos(a), sin(a), 0))); H.append(k*t*(1+.35*sin(a*7+q[3])*(k > .8))+off)
    r = cl.hit(np.array(O), np.array(D), far); X = np.array(O)+np.array(D)*(r+np.array(H))[:, None]; m = len(prof_); F = []
    for i in range(n if full else N-1):
        for j in range(m-1): i2 = (i+1) % N; F.append((i*m+j, i2*m+j, i2*m+j+1, i*m+j+1))
    me = KIT.mesh(X, F); return JK.flipfix(me) if False else me
def rope(pts, r=.018, segs=6, twist=1.): return tube(pts, r, segs=segs, sub=3)
def strip(pts, w, nrm=(0, 0, 1), t=.012, wob=.0, seed=0, sub=3):
    """一条垂着的布：中线 pts，逐点宽 w（可列表），nrm 是布面朝向；末端撕成不齐的角。"""
    P = [np.array(p, float) for p in pts] if sub == 1 else _cat(pts, sub); n = len(P); w = w if hasattr(w, '__len__') else [w]*2; W = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(w)), w); V, F = [], []; g = np.random.default_rng(seed)
    for i, p in enumerate(P):
        d = P[min(i+1, n-1)]-P[max(i-1, 0)]; d /= np.linalg.norm(d)+1e-9; s = np.cross(d, nrm); s /= np.linalg.norm(s)+1e-9; u = np.cross(s, d)
        for k, y in ((0, -1), (0, 0), (0, 1), (1, 1), (1, 0), (1, -1)): e = d*(.45*W[i]*(-.5 if y == 0 else .3*y)) if i == n-1 else 0; V.append(p+s*W[i]*.5*y+u*((-t if k else t)*.5+wob*sin(i*1.3+y*2+seed)+(.10*W[i] if y == 0 else 0))+e)
    for i in range(n-1):
        for k in range(6): F.append((i*6+k, i*6+(k+1) % 6, (i+1)*6+(k+1) % 6, (i+1)*6+k))
    F += [(0, 5, 4, 1), (1, 4, 3, 2), ((n-1)*6, (n-1)*6+1, (n-1)*6+4, (n-1)*6+5), ((n-1)*6+1, (n-1)*6+2, (n-1)*6+3, (n-1)*6+4)]; return JK.flipfix(mesh(V, F))
def _cat(pts, sub):
    P = [np.array(p, float) for p in pts]; Q = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o = []
    for i in range(1, len(Q)-2):
        for j in range(sub): t = j/sub; a, b, c, d = Q[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return o+[P[-1]]
def reed(p0, p1, r=.014, nodes=3, bend=(0, 0, 0), segs=6):
    """芦秆：每节收腰、节上一圈凸棱。"""
    p0, p1 = np.array(p0, float), np.array(p1, float); P, R = [], []
    for i in range(nodes+1):
        for u, k in ((0., .92), (.06, 1.28), (.12, .95), (.6, .92)) if i < nodes else ((0., .9),): t = (i+u)/nodes; P.append(p0+(p1-p0)*t+np.array(bend)*4*t*(1-t)); R.append(r*k)
    return tube(P, R, segs=segs, sub=1)
def leaf(pts, w=.05, nrm=(1, 0, 0), t=.006): return strip(pts, [w*.35, w, w*.6, .004], nrm, t, sub=1)
def mussel(L=.30, W=.17, H=.075, n=9, m=9, ridge=.045):
    """河蚌半片：壳嘴在原点，向 +X 展开，凸面朝 +Z；一圈圈生长线是真的棱。"""
    V, F = [], []; lay = []
    for j in range(m+1):
        u = j/m
        for i in range(2*n):
            a = TAU*i/(2*n); x = cos(a); y = sin(a); ex = L*(.40+.60*x*1.0)*1.0; ox = .40*L; k = u; wy = W*y*(1-.35*max(0, -x))*(1+.12*x)
            px = ox*(1-(1-k)*.55)+(.60*L*x if x > 0 else .40*L*x)*k-ox*.45*(1-k)*1.; pz = H*(1-k**2.2)+H*ridge*(1 if j % 2 else -1)*(0 < j < m); V.append((px, wy*k, pz))
    for j in range(m):
        for i in range(2*n): q = (i+1) % (2*n); F.append((j*2*n+i, (j+1)*2*n+i, (j+1)*2*n+q, j*2*n+q))
    o = len(V); V += [(x*.985, y*.97, z-.016) for x, y, z in V[m*2*n:(m+1)*2*n]]; F += [(m*2*n+i, o+i, o+(i+1) % (2*n), m*2*n+(i+1) % (2*n)) for i in range(2*n)]; F.append(tuple(range(o, o+2*n))[::-1])
    me = mesh(V, F); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); a = me.attributes.new('pl', 'FLOAT', 'POINT')
    for v in me.vertices:   # 生长线深浅相间
        x, y, _ = v.co; k = math.hypot((x-.40*L)/(.55*L), y/W); a.data[v.index].value = .22*sin(k*TAU*m*.5)+.12*k
    return me
def snail(R=.12, turns=2.6, rise=1.15, segs=9, step=11, grow=2.3, lip=1.12):
    """螺壳：越绕越粗的管子，轴沿 +Z，壳口在底。"""
    n = int(turns*step); rings = []
    for i in range(n+1):
        t = i/n; q = grow**(-(turns*(1-t))); a = TAU*turns*t; rr = R*.60*q*(lip if i == n else 1); c = R*.46*q; z = R*rise*(1-q)*2.0+R*.3; f = np.array((cos(a), sin(a), 0)); ring = []
        for s in range(segs): b = TAU*s/segs; k = 1+.05*(1 if i % 2 else -1); ring.append(tuple(f*(c+rr*cos(b)*k)+np.array((0, 0, z+rr*sin(b)*k*1.12))))
        rings.append(ring)
    return loft(rings)
def shard(r=.07, seed=0, t=.012, curve=.3):
    """碎瓷片：不规则多边形，微弧，尖角朝 +Z，立在 z=0。"""
    g = np.random.default_rng(seed); n = 6; A = np.sort(g.uniform(0, TAU, n)+np.arange(n)*0); A = TAU*(np.arange(n)+g.uniform(-.3, .3, n))/n; Rr = r*g.uniform(.55, 1.15, n); P = [(Rr[i]*sin(A[i]), Rr[i]*(cos(A[i])*1.25+.75)) for i in range(n)]
    V = [(curve*(y*y)-t/2, y, z) for y, z in P]+[(curve*(y*y)+t/2, y, z) for y, z in P]; return JK.flipfix(mesh(V, [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]))
def barnacle(r=.04, seed=0): return lathe([(r*1.1, -.012), (r*.86, r*.40), (r*.62, r*.95), (r*.50, r*.98), (r*.40, r*.60), (0, r*.35)], segs=9, sub=1, wobble=.14, seed=seed)
def noisef(seed=0, f=5.):
    g = np.random.default_rng(seed); d = g.normal(size=(6, 3)); d *= (f*g.uniform(.7, 1.7, 6)/np.linalg.norm(d, axis=1))[:, None]; p = g.uniform(0, 6.28, 6); d = [Vector(x) for x in d]; return lambda c: sum(sin(c.dot(x)+y) for x, y in zip(d, p))/3.

# ------------------------------------------------------------ 模型
class MPart(Part):
    def add(s, m, mat=MAIN, team=0., pool=None): s.geo.append((m, mat, team, pool)); return s
    def clay(s, m, mat=MAIN, layers=(), fine=.018, team=0.):
        """layers=[(f, 材质, 队伍色)]：f>0 处换泥色，边界真实切开。"""
        pcs = [(m, mat, team)]
        for L in layers:
            f, mt, tm = L[:3]; new = []
            for q, qm, qt in pcs:
                if len(L) > 3 and qm not in L[3]: new.append((q, qm, qt)); continue
                q = JK.refine(q, f, fine) if fine and tm > 0 else q; a, c = JK.cut(q, f)
                if len(a.polygons): new.append((a, mt, tm))
                if len(c.polygons): new.append((c, qm, qt))
            pcs = new
        for q in pcs: s.geo.append((*q, None))
        return s
class MudModel(UModel):
    def part(s, name, pivot=(0, 0, 0), parent=None): p = MPart(name, pivot, parent); s.parts.append(p); return p
    def build(s):
        K = s.k; V, F, mats, team, pidx, pl, N, has = [], [], [], [], [], [], [], []
        gv = lambda x, v: float(x[v.index]) if isinstance(x, np.ndarray) else float(x(v.co)) if callable(x) else float(x)
        for pi, p in enumerate(s.parts):
            for m, mat, tm, pf in p.geo:
                o = len(V); k = len(m.vertices); a = m.attributes.get('nrm'); b = m.attributes.get('pl'); q = np.zeros(k*3, 'f4'); a.data.foreach_get('vector', q) if a else 0; N.append(q.reshape(-1, 3)); has += [bool(a)]*k; z = np.zeros(k, 'f4'); b.data.foreach_get('value', z) if b else 0
                for v in m.vertices: V.append(tuple(v.co*K)); mats.append(gv(mat, v)); pidx.append(pi); team.append(gv(tm, v)); pl.append((pf(v.co) if callable(pf) else (pf or 0.))+float(z[v.index]))
                for f in m.polygons: F.append(tuple(o+i for i in f.vertices))
        me = mesh(V, F); n = len(V); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(46)); N = np.vstack(N); has = np.array(has); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]
        L = len(me.loops); cn = np.zeros(L*3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); vi = np.zeros(L, int); me.loops.foreach_get('vertex_index', vi); fn = np.zeros((L, 3), 'f4')
        for f in me.polygons: fn[f.loop_start:f.loop_start+f.loop_total] = f.normal
        ok = has[vi] & ((N[vi]*fn).sum(1) > .3); cn[ok] = N[vi][ok]; me.normals_split_custom_set([tuple(x) for x in cn]); vn = np.array([v.normal for v in me.vertices]); vn[has] = N[has]
        big = 30; bvh = BVHTree.FromPolygons([Vector(v) for v in V]+[Vector((-big, -big, -.001)), Vector((big, -big, -.001)), Vector((big, big, -.001)), Vector((-big, big, -.001))], F+[(n, n+1, n+2, n+3)])
        rng = np.random.default_rng(1); dirs = rng.normal(size=(56, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; dv = [Vector(d) for d in dirs]; size = s.__dict__.get('ao', 1.); ao = np.ones(n); dot = vn@dirs.T
        for i in range(n):
            w = dot[i]; j = np.nonzero(w > .05)[0]; o = Vector(V[i])+Vector(vn[i])*.006; h = 0.
            for q in j:
                r = bvh.ray_cast(o, dv[q], size*.6)
                if r[0] is not None: h += w[q]*(1-r[3]/(size*.6))
            ao[i] = 1-h/max(w[j].sum(), 1e-6)
        D = {}
        for i, v in enumerate(V): D.setdefault((pidx[i], round(v[0], 4), round(v[1], 4), round(v[2], 4)), []).append(i)
        pool = np.clip(.46+np.array(pl), 0, 1)
        for g in D.values():
            if len(g) > 1: ao[g] = ao[g].mean(); pool[g] = pool[g].mean()
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', np.stack([ao, team, np.array(mats)/8., pool], 1).astype('f4').ravel())
        me.uv_layers.new(name='UV0'); uv = me.uv_layers.new(name='Part'); u = np.zeros((L, 2), 'f4'); u[:, 0] = np.array(pidx)[vi]; uv.data.foreach_set('uv', u.ravel()); me.color_attributes.active_color = col
        s.obj = bpy.data.objects.new(s.id, me); bpy.context.scene.collection.objects.link(s.obj); s.F = F; s.tris = sum(len(f)-2 for f in F); s.pidx = np.array(pidx); s.team = np.array(team); s.matid = np.array(mats); return s.obj
    def pose_mesh(s, clip, t):     # 切线法线随部件一起转
        M = s._mats(s.clips[clip][1](t)); me = s.obj.data.copy(); L = len(me.loops); cn = np.zeros(L*3, 'f4'); s.obj.data.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); vi = np.zeros(L, int); me.loops.foreach_get('vertex_index', vi)
        P = np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); A = np.array([np.array(m) for m in M]); P = np.einsum('nij,nj->ni', A[s.pidx][:, :3, :3], P)+A[s.pidx][:, :3, 3]; me.vertices.foreach_set('co', P.ravel()); me.update()
        IT = np.array([np.linalg.inv(a[:3, :3]).T if abs(np.linalg.det(a[:3, :3])) > 1e-12 else np.eye(3) for a in A]); c = np.einsum('nij,nj->ni', IT[s.pidx[vi]], cn); c /= np.linalg.norm(c, axis=1)[:, None]+1e-9; me.normals_split_custom_set([tuple(x) for x in c]); return me

# ------------------------------------------------------------ 骨架：任意腿、任意胳膊，挤压拉伸
class MRig:
    """limbs: 腿 legs={n:(hip, foot, a, b, pole)}，臂 arms={n:(sh, a, b)}。状态通道：b, br 身体；sq 压扁(-)/拉长(+)；h, hl 头；f+n 脚；h+n 手；e+n 肘向；w,v 手持物。j 是弹簧余颤(6)。"""
    def __init__(s, P, legs, arms, neck, base=None, held=None, ank=0., feet=False, extra=None, sqk=1.6, jh=(.35, .6)):
        s.P, s.neck, s.legs, s.arms, s.ank, s.feet, s.extra, s.held, s.sqk, s.jh = Vector(P), Vector(neck), legs, arms, ank, feet, extra, held or {}, sqk, jh; s.miss = {}
        d = dict(b=(0, 0, 0), br=(0, 0, 0), sq=0., h=(0, 0, 0), hl=(0, 0, 0), hs=0., j=(0,)*6, w=(.3, 0, .9, 0, 0, 0, 0, 0), v=(.3, 0, .9, 0, 0, 0, 0, 0))
        for n, l in legs.items(): d['f'+n] = (*l[1], 0, l[5] if len(l) > 5 else 0)
        for n in arms: d['h'+n] = (.3, .3, .7); d['e'+n] = (-.4, .7 if arms[n][0][1] > 0 else -.7, -.6); d['g'+n] = 1.; d['gp'+n] = (0, 0, 0)
        d.update(base or {}); s.base = {k: np.atleast_1d(np.array(v, float)) for k, v in d.items()}; s.rest = s.joints(s.base)
    def st(s, **o): d = dict(s.base); d.update({k: np.atleast_1d(np.array(v, float)) for k, v in o.items()}); return d
    def joints(s, S):
        J = {}; q = float(S['sq'][0])+max(-.13, min(.13, s.sqk*float(S['j'][2]))); q = max(-.4, min(.4, q)); R0 = Euler(S['br']).to_matrix().to_4x4(); T0 = Matrix.Translation(s.P+Vector(S['b'])); xy = (1+q)**-.5; B = T0 @ R0 @ Matrix.Diagonal((xy, xy, 1+q, 1)) @ Matrix.Translation(-s.P)
        J['B'] = B; J['R'] = R0; J['q'] = q; R3 = R0.to_3x3(); Q = lambda w: Matrix.Translation(B @ Vector(w[:3])) @ R0 @ hold(np.r_[0, 0, 0, w[3:]]); J['W'] = Q(S['w']); J['V'] = Q(S['v'])
        for n, l in s.legs.items():
            f = S['f'+n]; Fm = Matrix.Translation(f[:3]) @ Matrix.Rotation(f[4], 4, 'Z') @ Matrix.Rotation(f[3], 4, 'Y'); an = Fm @ Vector((0, 0, s.ank)); hp = B @ Vector(l[0]); pole = Matrix.Rotation(f[4], 3, 'Z') @ Vector(l[4]) if s.feet else Vector(l[4]); kn, en, ms = ik(hp, an, l[2], l[3], pole); J['foot'+n] = Fm; J['leg'+n] = (hp, kn, en, pole); J['mf'+n] = ms
        for n, l in s.arms.items():
            sh = B @ Vector(l[0]); pole = R3 @ Vector(S['e'+n]); free = B @ Vector(S['h'+n]); g = float(S['g'+n][0]); tg = free.lerp(J[s.held[n]] @ Vector(S['gp'+n]), g) if n in s.held and g > 0 else free; el, ha, ms = ik(sh, tg, l[1], l[2], pole); J['arm'+n] = (sh, el, ha, pole); J['mh'+n] = ms
        return J
    def solve(s, S):
        J = s.joints(S); R = s.rest; W = {'body': J['B']}; j = S['j']; hs = float(S['hs'][0])+max(-.12, min(.12, s.sqk*.8*float(j[2]))); xy = (1+hs)**-.5
        W['head'] = Matrix.Translation(J['B'] @ s.neck) @ J['R'] @ Matrix.Translation(Vector(S['hl'])+Vector((j[0], j[1], j[2]))*s.jh[0]) @ Euler(tuple(S['h']+np.array(j[3:6])*s.jh[1]+np.array((-j[1], j[0], 0))*s.jh[1]*2)).to_matrix().to_4x4() @ Matrix.Diagonal((xy, xy, 1+hs, 1)) @ Matrix.Translation(-s.neck)
        def two(k, a, b, n):
            p0, p1, p2, po = J[k+n]; q0, q1, q2, qo = R[k+n]; po = (p2-p0).cross(po).normalized(); qo = (q2-q0).cross(qo).normalized()
            W[a+n] = Matrix.Translation(p0) @ (bone(p0, p1, po) @ bone(q0, q1, qo).transposed()).to_4x4() @ Matrix.Translation(-q0); W[b+n] = Matrix.Translation(p1) @ (bone(p1, p2, po) @ bone(q1, q2, qo).transposed()).to_4x4() @ Matrix.Translation(-q1)
        for n in s.legs:
            two('leg', 'leg', 'shin', n); s.miss['mf'+n] = max(s.miss.get('mf'+n, 0), J['mf'+n])
            if s.feet: W['foot'+n] = J['foot'+n] @ R['foot'+n].inverted()
        for n in s.arms: two('arm', 'arm', 'fore', n); s.miss['mh'+n] = max(s.miss.get('mh'+n, 0), J['mh'+n])
        if s.extra: s.extra(S, J, W, R)
        return W
def about(p, M, rot=(0, 0, 0), sc=(1, 1, 1), loc=(0, 0, 0)):
    p = Vector(p); return M @ Matrix.Translation(p+Vector(loc)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*sc, 1)) @ Matrix.Translation(-p)
def jiggle(fn, T, loop, freq=3.4, z=.22, amp=1., sig=None):
    """湿泥的余颤：以身体的加速度驱动六个弹簧，循环动作模拟到稳态。返回新的状态函数。"""
    dt = 1/120; n = max(4, round(T/dt)); dt = T/n; sig = sig or (lambda S: np.r_[S['b'], S['br']]); X = np.array([sig(fn(i*dt)) for i in range(n+(0 if loop else 1))])
    A = (np.roll(X, -1, 0)-2*X+np.roll(X, 1, 0))/dt**2 if loop else np.gradient(np.gradient(X, dt, axis=0), dt, axis=0); A = np.clip(A, -90, 90)
    ker = np.array([1, 2, 3, 2, 1])/9.; A = np.stack([np.convolve(np.r_[A[-2:, i], A[:, i], A[:2, i]] if loop else np.pad(A[:, i], 2, 'edge'), ker, 'valid') for i in range(6)], 1)
    w = TAU*freq; q = np.zeros(6); v = np.zeros(6); O = np.zeros_like(A)
    for c in range(12 if loop else 1):
        for i in range(len(A)): v += dt*(-w*w*q-2*z*w*v-A[i]); q = q+dt*v; O[i] = q
    if not loop: k = np.clip((T-np.arange(len(O))*dt)/.12, 0, 1)[:, None]; O = O*k
    O = O*amp
    def f(t): S = dict(fn(t)); x = t/dt; i = int(x); u = x-i; a = O[i % n] if loop else O[min(i, len(O)-1)]; b = O[(i+1) % n] if loop else O[min(i+1, len(O)-1)]; S['j'] = a*(1-u)+b*u; return S
    return f
def clip(m, rig, name, T, fn, loop, ev=None, **k): f = jiggle(fn, T, loop, **k); m.clip(name, T, lambda u: rig.solve(f(u*T)), loop, ev)

# ------------------------------------------------------------ 肢体与常用配件
def limb(a, b, ra, rb, seed, bulge=0., pr=2, tris=190, k=.05, ends=1., hand=None, coil=0., po=(0, 0, 1)):
    """一节手捏的肢体：两端鼓出，好让关节处的泥连在一起。"""
    a, b = Vector(a), Vector(b); c = Clay(k, seed, .013, 9); c.cap(a, b, ra, rb)
    if bulge: c.ell(a.lerp(b, .45)+Vector(po).normalized()*bulge*.4, (ra+bulge*.5,)*3)
    if coil: c.coils(a, b, coil, .006, seed)
    if hand: hand(c, a, b)
    if pr: c.prints(pr, (.032, .048), (.014, .023), seed=seed)
    return c.mesh(tris, .014)
def mitt(r=.07, tl=.09):
    """连指的泥手：掌心一团，拇指单独捏出来。"""
    def f(c, a, b): d = (b-a).normalized(); s = d.cross(Vector((0, 0, 1))).normalized() if abs(d.z) < .9 else Vector((0, 1, 0)); u = s.cross(d); c.ell(b+d*r*.1, (r, r, r)); c.cap(b, b+d*r*1.15+u*r*.25, r*.72, r*.60); c.cap(b, b+u*r*1.05+d*r*.55, r*.40, r*.34, .02)
    return f
def foot(L=.30, W=.20, H=.11, seed=0, toes=3, tris=170):
    """脚：一块按扁的泥，脚趾是三道指痕。原点在踝下。"""
    c = Clay(.04, seed, .006, 9); c.ell((L*.16, 0, H*.42), (L*.52, W*.5, H*.55)); c.ell((-L*.10, 0, H*.62), (L*.27, W*.40, H*.62)); c.floor = .0
    for i in range(toes): y = W*(.62*(i+.5)/toes-.31)*1.25; c.ell((L*.56-abs(y)*.45, y, H*.30), (L*.15, W*.17, H*.34), k=.012)
    return c.mesh(tris, .012)

def basket(z0, z1, r0, r1, rows=9, cols=22, d=.013, sq=1., t=.03):
    """苇编的篓：经纬交错的凹凸是真的，口沿外翻，内里有底。"""
    V, F = [], []
    for side in (0, 1):
        for j in range(rows+1):
            u = j/rows; r = r0+(r1-r0)*u**.8+.02*sin(PI*u)-(t if side else 0); z = z0+(z1-z0)*(u if not side else max(.35, u))
            for i in range(cols): a = TAU*i/cols; q = r+(d if (i+j) % 2 else -d)*(1 if not side else .4); V.append((cos(a)*q, sin(a)*q*sq, z))
    n = (rows+1)*cols
    for side in (0, 1):
        for j in range(rows):
            for i in range(cols): q = (i+1) % cols; o = side*n; f = (o+j*cols+i, o+j*cols+q, o+(j+1)*cols+q, o+(j+1)*cols+i); F.append(f if not side else f[::-1])
    for i in range(cols): q = (i+1) % cols; F.append((rows*cols+i, rows*cols+q, n+rows*cols+q, n+rows*cols+i))
    F += [tuple(range(cols))[::-1], tuple(range(n, n+cols))]; me = mesh(V, F); a = me.attributes.new('pl', 'FLOAT', 'POINT')
    for k in range(2*n): j, i = (k % n)//cols, k % cols; a.data[k].value = -.24 if (i+j) % 2 else .34
    return me
def wattle(R, z, r=.022, n=12, sq=1.):
    """篓口的绞边：两股苇秆拧在一起。"""
    return JK.join(*[tube([(cos(a)*(R+.4*r*cos(n*a/2+p)), sin(a)*(R+.4*r*cos(n*a/2+p))*sq, z+.7*r*sin(n*a/2+p)) for a in np.linspace(0, TAU, n*3+1)], r*.75, segs=5, sub=1) for p in (0, PI)])

# ------------------------------------------------------------ 出图
_mats = {}
def sheet(items, path, w=1200, h=640, samples=20, elev=32, lens=60, gap=1.9, zc=.85, team=(.90, .35, .05), yaw0=-35, fill=None, dist=None, wrap=0, row=3.):
    """items: [(model, clip, 秒, 相对偏航, 色板)]。wrap>0 时换行。"""
    sc = bpy.context.scene; objs = []; hide = list(sc.objects)
    for o in hide: o.hide_render = True
    M = {p: preview_material(p, team) for p in {(i[4] if len(i) > 4 else 'niyi') for i in items}}; xs = []; x = 0
    for q, it in enumerate(items):
        m, cl, t, yw = it[:4]; me = m.pose_mesh(cl, t/m.clips[cl][0]) if cl else m.obj.data.copy(); me.materials.clear(); me.materials.append(M[it[4] if len(it) > 4 else 'niyi']); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
        c = q % wrap if wrap else q; r = q//wrap if wrap else 0; g = gap if not hasattr(gap, '__len__') else 0; x = c*gap if g else gap[q]; o.location = (r*row, x, 0); xs.append(x); o.rotation_euler = (0, 0, math.radians(yaw0+yw)); objs.append(o)
    pm = mesh([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.30, .25, .19, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    rows = (len(items)-1)//wrap if wrap else 0; W = fill or max(xs)-min(xs)+(gap if not hasattr(gap, '__len__') else 2.); mid = Vector((rows*row/2, (max(xs)+min(xs))/2, zc)); d = dist or W*lens/36; e = math.radians(elev)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((cos(e)*d, 0, sin(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False
def shoot(m, which, acts, size=1.6, zc=.75, view='idle'):
    """n 近景 22 度三向，t 俯视 55 度，a 动作拼图，g 局内距离。acts=[(clip,[秒...])]"""
    from PIL import Image; n = m.id; R = []
    if 'n' in which: sheet([(m, view, 0, 5), (m, view, 0, 95), (m, view, 0, 185)], f'{IMG}{n}_near.png', w=1380, h=620, samples=26, elev=22, gap=size, zc=zc, lens=70)
    if 't' in which: sheet([(m, view, 0, 0), (m, view, 0, 90), (m, view, 0, 180)], f'{IMG}{n}_top.png', w=1200, h=520, samples=18, elev=55, gap=size, zc=zc*.7, lens=70)
    if 'a' in which:
        for i, (c, ts) in enumerate(acts): p = f'/tmp/_{n}{i}.png'; sheet([(m, c, t, 20) for t in ts], p, w=1380, h=int(1380/len(ts)*1.02) if len(ts) > 3 else 420, samples=9, elev=18, gap=size*1.06, zc=zc, lens=70); R.append(Image.open(p).convert('RGB'))
        S = Image.new('RGB', (1380, sum(r.height for r in R))); y = 0
        for r in R: S.paste(r, (0, y)); y += r.height
        S.save(f'{IMG}{n}_act.png')
    if 'g' in which: sheet([(m, 'idle', 0, k*60) for k in range(3)]+[(m, 'walk', .1*k, k*60) for k in range(3)], f'{IMG}{n}_game.png', w=960, h=300, samples=20, elev=55, gap=max(2., size*1.2), zc=.3, lens=50, dist=34)
def finish(m, rig, v, acts, size, zc, feet=('L', 'R'), anch=None):
    import time; t = time.time(); m.build(); a = sys.argv[1] if len(sys.argv) > 1 else 'n'
    b = np.zeros(len(m.obj.data.vertices)*3); m.obj.data.vertices.foreach_get('co', b); b = b.reshape(-1, 3); nm = [p.name for p in m.parts]; core = ~np.isin(m.pidx, [i for i, x in enumerate(nm) if x in ('tool', 'club', 'pipe', 'load', 'shards', 'treadmill')]); tr = team_ratio(m, n=6)
    print(f'[{m.id}] tris {m.tris} parts {len(m.parts)} h {b[core, 2].max():.2f} r {np.hypot(b[core, 0], b[core, 1]).max():.2f} ext {b.min(0).round(2)} {b.max(0).round(2)} team55 {tr[0]:.1%} ({tr[1]:.0%}-{tr[2]:.0%})', {nm[i]: int(sum(len(f)-2 for f in m.F if m.pidx[f[0]] == i)) for i in range(len(nm))})
    for k, (sec, pose, loop, ev) in m.clips.items():
        if rig: rig.miss.clear()
        lo = 9
        for f in range(round(sec*FPS)+1): M = m._mats(pose(f/round(sec*FPS))); A = np.array([np.array(x) for x in M]); z = np.einsum('nj,nj->n', A[m.pidx][:, 2, :3], b)+A[m.pidx][:, 2, 3]; vis = A[m.pidx][:, 0, 0]**2+A[m.pidx][:, 1, 0]**2 > .01; lo = min(lo, z[core & vis].min())
        print(f'   {k:14s} {sec:.2f}s loop={loop} ev={ev} minz {lo:.3f}', {a: round(b, 3) for a, b in (rig.miss if rig else {}).items() if b > .012})
    if v and 'walk' in m.clips:
        for q in feet: print('   slip', q, {k: (x if isinstance(x, int) else round(x, 3)) for k, x in B45.slip(m, rig, 'walk', v, q).items() if x is not None})
    if 'x' in a:
        m.export(OUT)
        if anch: json.dump(anch, open(f'{OUT}/{m.id}.anchors.json', 'w'))
    shoot(m, a, acts, size, zc); print('   done', round(time.time()-t, 1)); return m
