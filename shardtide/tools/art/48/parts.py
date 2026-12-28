"""烬山建筑共用构件：火口、砖烟囱、旗、流釉、裂缝火光、长窑扫掠、残基瓦砾。建在 jslib 之上。"""
from jslib import *
clip01 = lambda x: max(0., min(1., x))
def ash(lo=.35, k=.7, f=.9, seed=0):
    """MAIN<->SECOND patches: ash that settled on what faces up / the fire side"""
    return lambda c: clip01(lo+k*n1(c, f, seed))
def mud(lo=.6, k=.55, f=.8, seed=0):
    lo = .80+.25*lo; k *= .9; f *= 1.7
    """SECOND<->CLAY patches for rammed earth"""
    return lambda c: 1+clip01(lo+k*n1(c, f, seed))
def upright(m):
    b = bmesh.new(); b.from_mesh(m); b.normal_update(); t = sum(f.normal.z*f.calc_area() for f in b.faces)
    if t < 0: bmesh.ops.reverse_faces(b, faces=b.faces[:])
    b.to_mesh(m); b.free(); return m
def recalc(m):
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m
def at(m, loc, rz=0.): return xf(m, loc, (0, 0, rz))
def archface(w, h, x):
    A = arch_pts(w, h, 10); return recalc(mesh([(x, y, z) for y, z in A]+[(x-.02, 0, h*.4)], [tuple(range(len(A)))]))
def mouth(body, fire, loc, rz, w, h, x0, x1, th=.18, seed=0, open_=.36, rows=6, nv=13, coal=True, brick=CLAY):
    """窑口: vault + voussoirs + dry-laid door with the glow leaking through, stoke hole open at the foot"""
    f = lambda m: at(m, loc, rz)
    body.add(f(vault(w, h, th, x0, x1, lip=.05)), MAIN, 0, -.05); body.add(f(voussoirs(w, h, th*1.15, x1-.02, .20, nv, seed)), ash(.45, .8, 2, seed), 0, .05)
    xb = x1-.30; so = h*open_; bk = []; rng = np.random.default_rng(seed)
    full = bricked(w*.98, h*.98, xb, .13, rows, seed); V = [v.co for v in full.vertices]
    keep = [p for p in full.polygons]; comps = {}
    # drop bricks inside the stoke hole
    import collections
    par = list(range(len(V)))
    def fd(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for p in keep:
        q = list(p.vertices)
        for z in q[1:]: par[fd(z)] = fd(q[0])
    g = collections.defaultdict(list); [g[fd(i)].append(i) for i in range(len(V))]; drop = set()
    for r, ix in g.items():
        cy = sum(V[i].y for i in ix)/len(ix); cz = sum(V[i].z for i in ix)/len(ix)
        if abs(cy) < w*.27 and cz < so: drop.add(r)
    F = [tuple(p.vertices) for p in keep if fd(p.vertices[0]) not in drop]; body.add(f(mesh(V, F)), brick, 0, .1)
    body.add(f(blk((.2, w*.66, .1), .02, (xb+.02, 0, so+.02), jit=.01, seed=seed)), IRON)
    fire.add(f(archface(w*.99, h*.99, xb-.12)), EMBER)
    if coal:
        body.add(f(xf(coals(.26, w*.26, .16, 16, .055, seed), (x1-.10, 0, .02))), IRON); fire.add(f(xf(coals(.2, w*.2, .2, 12, .05, seed+9), (x1-.18, 0, .03))), EMBER)
def stackchim(part, x, y, z0, z1, r0=.4, r1=.27, seed=0, courses=8, hat=True, fire=None, sq=5, mat=None, rz=0., tm=0.):
    """砖烟囱: battered square stack, courses showing, corbelled head, tile hat on four bricks"""
    m = terrace(r0, r0, 0, z1-z0, courses, sq, r0-r1, 20, seed, .018, rough=.02, rings=(.7,)); part.add(at(m, (x, y, z0), rz), mat or ash(.25, .8, 1.1, seed), tm)
    for k, (a, b) in enumerate(((.045, .09), (.0, .10))): part.add(at(blk((2*(r1+.05+k*.055),)*2+(b,), .02, (0, 0, z1-z0+a+k*.09), jit=.008, seed=seed+k), (x, y, z0), rz), CLAY if k == 0 else SECOND)
    zt = z1+.19
    if hat:
        for sx in (-1, 1):
            for sy in (-1, 1): part.add(at(blk((.10, .10, .2), .015, (sx*r1*.85, sy*r1*.85, .1), jit=.008, seed=seed), (x, y, zt), rz), MAIN)
        h = lathe([(r1+.16, .17), (r1+.19, .20), (r1*.9, .30), (r1*.45, .42), (.07, .47), (.09, .55), (0, .6)], 12, 1, wobble=.03, seed=seed); part.add(at(h, (x, y, zt), rz), MAIN, 1. if hat == 'team' else 0)
        part.add(at(lathe([(r1+.15, .165), (0, .2)][::-1], 12, 1), (x, y, zt), rz), IRON)
    e = xf(lathe([(r1*.8, .0), (r1*.5, .06), (0, .09)], 10, 1), (x, y, zt)); (fire or part).add(e, EMBER)
    return (x, y, zt+(.3 if hat else .1))
def chalk(s, t, a, L=.5, w=.035, seed=0, n=12, ang=1.2, off=.012, branch=True):
    """裂缝: a jagged glowing crack drawn on a Surf"""
    rng = np.random.default_rng(seed); T_, A_ = [t], [a]; d = ang
    for i in range(n): d2 = d+rng.uniform(-.8, .8); T_.append(T_[-1]+S(d2)*L/n/s.L); r = float(s.rz(np.clip(T_[-1], 0, 1))[0]); A_.append(A_[-1]+C(d2)*L/n/max(.2, r))
    T_ = np.clip(T_, .01, .99); wd = w*np.sin(np.linspace(.25, PI, n+1))**.8+.004; o = []
    for sgn in (-1, 1): o.append(s.pt(T_, np.array(A_)+sgn*wd/2/np.maximum(.2, s.rz(T_)[0]), off))
    ms = [recalc_out(grid(np.stack(o, 1), False), s)]
    if branch and L > .3: k = n//2; ms.append(chalk(s, T_[k], A_[k], L*.45, w*.7, seed+5, 7, ang-1.2, off, False))
    return join(ms)
def recalc_out(m, s):
    c = Vector((0, 0, (s.z0+s.z1)*.4)); 
    if s.trans is not None: c = Matrix(s.trans) @ c
    b = bmesh.new(); b.from_mesh(m); b.normal_update(); t = sum((f.calc_center_median()-c).dot(f.normal) for f in b.faces)
    if t < 0: bmesh.ops.reverse_faces(b, faces=b.faces[:])
    b.to_mesh(m); b.free(); return m
def flame(h=.5, r=.14, seed=0, n=3):
    """a clump of thrown tongues; the part itself is scaled by the clips"""
    rng = np.random.default_rng(seed); o = []
    for i in range(n):
        k = 1 if i == 0 else rng.uniform(.5, .75); a = i*2.2+rng.uniform(0, 1); q = 0 if i == 0 else r*.75
        o.append(lathe_bend([(0, 0), (r*k*.8, .04*h), (r*k, h*k*.25), (r*k*.62, h*k*.55), (r*k*.22, h*k*.85), (0, h*k)], 7, (C(a)*.18*h, S(a)*.18*h), (C(a)*q, S(a)*q)))
    return join(o)
def lathe_bend(pr, segs, bend, loc):
    m = lathe(pr, segs, 1); z1 = max(p[1] for p in pr)
    for v in m.vertices: k = (v.co.z/z1)**2; v.co.x += bend[0]*k+loc[0]; v.co.y += bend[1]*k+loc[1]
    return m
def sweep(path, sec, ss, closed=False, cap=False):
    P = []
    for s_ in ss:
        p = np.array(path(s_), float); d = np.array(path(s_+.01), float)-np.array(path(s_-.01), float); d[2] = 0; d /= np.linalg.norm(d)+1e-9; side = np.array([-d[1], d[0], 0]); q = np.asarray(sec(s_), float); P.append(p+side*q[:, :1]+np.array([0, 0, 1.])*q[:, 1:2])
    P = np.array(P); m = grid(P, closed)
    if cap:
        V = [tuple(v.co) for v in m.vertices]; F = [tuple(f.vertices) for f in m.polygons]
        for r in (0, -1): o = len(V); V += [tuple(x) for x in P[r]]; F.append(tuple(range(o, o+P.shape[1])))
        m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m
    return upright(m)
def spline(pts):
    P = [np.array(p, float) for p in pts]; P = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; n = len(P)-3
    def f(s_):
        x = s_*n; i = int(max(0, min(n-1, math.floor(x)))); t = x-i; a, b, c, d = P[i:i+4]; return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)
    return f
def cord(part, loc, rz, w, h, L, r=.085, seed=0, keep=None, sides=5):
    a, b = logs(w, h, L, r, seed, sides, keep); part.add(at(a, loc, rz), WOOD, 0, .18); part.add(at(b, loc, rz), WOOD, 0, -.45, 1.0)
def banner(m, parent, loc, H=2.2, w=.62, h=1.0, seed=0, rz=0., name='flag', mark=True):
    """a kiln-mark pennant: cloth hung from a cross-spar, swinging as one rigid piece"""
    parent.add(beam(loc, (loc[0]+.02, loc[1]-.02, loc[2]+H), .034, 6), WOOD); parent.add(at(pot('lidded', .07, 8, seed), (loc[0]+.02, loc[1]-.02, loc[2]+H-.01)), MAIN)
    pv = (loc[0]+.02, loc[1]-.02, loc[2]+H-.08); p = m.part(name, pv, parent.name)
    c = cloth(w, h, 6, 7, .05, seed=seed, tatter=.10); p.add(at(c, pv, rz), CLOTH, 1.); d = np.array([C(rz), S(rz)]); p.add(beam((pv[0]-d[0]*.05, pv[1]-d[1]*.05, pv[2]+.01), (pv[0]+d[0]*w, pv[1]+d[1]*w, pv[2]-.03), .02, 5), WOOD); return p
def awning(part, a, b, drop, depth, rz=0, loc=(0, 0, 0), team=1., seed=0, stripes=0, n=9):
    """布棚: sagging cloth between two spars; (width a, depth b)"""
    P = []; 
    for j in range(6):
        u = j/5; P.append([((v-.5)*0+u*b, (v-.5)*a, -drop*u-.10*S(PI*u)*(1+.3*S(v*9+seed))-.05*abs(S(v*PI*3))*u) for v in np.linspace(0, 1, n)])
    m1 = upright(grid(np.array(P), False)); V = [tuple(v.co) for v in m1.vertices]; k = len(V); F = [tuple(f.vertices) for f in m1.polygons]; m2 = mesh(V+[(x, y, z-.018) for x, y, z in V], F+[tuple(k+i for i in f)[::-1] for f in F])
    st = (lambda c: 1. if int((c.y+20)*stripes) % 2 else 0.) if stripes else team
    part.add(at(m2, loc, rz), CLOTH, st if not stripes else (lambda c: 1. if (int(math.floor((-(c.x-loc[0])*S(rz)+(c.y-loc[1])*C(rz)+20)*stripes)) % 2) else 0.))
def roofset(part, pos, n, c, r, seed, team_rows=(), mat=None, miss=0., pan=True, tm_cols=None):
    R = Roof(pos, n, c, r, seed, miss); tr = set(team_rows)
    if pan: part.add(R.pan(.05), WOOD, 0, .3)
    is_t = lambda j, k: (k in tr) if tm_cols is None else (j in tm_cols and (not tr or k in tr))
    part.add(R.rolls(lambda j, k: not is_t(j, k)), mat if mat is not None else ash(.2, .7, 1.4, seed))
    if tr or tm_cols: part.add(R.rolls(is_t), MAIN, 1., -.04)
    return R
def stairs(part, loc, rz, n, w, run, rise, seed=0, mat=None):
    for i in range(n): part.add(at(blk((run*1.15, w*(1-.02*i), rise*(n-i)), .025, (run*(i+.5), 0, rise*(n-i)/2), jit=.012, seed=seed+i), loc, rz), mat or mud(.55, .6, 1.4, seed))
def rubble(part, n, R, seed=0, z=0., r=(.06, .16), mat=CLAY, inner=0., sq=1.):
    rng = np.random.default_rng(seed); o = []
    for i in range(n): a = rng.uniform(0, TAU); q = inner+(R-inner)*math.sqrt(rng.random()); s_ = rng.uniform(*r); o.append(blk((s_*rng.uniform(1.2, 2), s_*rng.uniform(1, 1.6), s_*rng.uniform(.6, 1)), s_*.18, (C(a)*q, S(a)*q*sq, z+s_*.3), (rng.uniform(-.4, .4), rng.uniform(-.4, .4), rng.uniform(0, 6)), jit=s_*.12, seed=seed*77+i))
    part.add(join(o), mat)
def sherds(part, s, n, R, seed=0, z=0., inner=0., mat=None, size=(.10, .2), sq=1., team=0.):
    """broken pieces of the actual pot, lying round its foot, some curling up"""
    rng = np.random.default_rng(seed); o = []
    for i in range(n):
        t0 = rng.uniform(.1, .7); dt = rng.uniform(*size); a0 = rng.uniform(0, 6); r = max(.3, float(s.rz(t0)[0])); m = s.shard(t0, min(1, t0+dt), a0, a0+dt*s.L/r*rng.uniform(.8, 1.4), .07, seed=seed*13+i); a = rng.uniform(0, TAU); q = inner+(R-inner)*math.sqrt(rng.random()); up = rng.random() < .35
        m.transform(Matrix.Translation((C(a)*q, S(a)*q*sq, z+(.10 if not up else .16))) @ Euler((rng.uniform(-.25, .25)+(PI*.8 if up else 0), rng.uniform(-.3, .3), rng.uniform(0, 6))).to_matrix().to_4x4()); o.append(m)
    part.add(recalc(join(o)), mat or ash(.35, .8, 1.5, seed), team)
def torn(base, amp, seed, low=None, lw=1.):
    """rim height of a broken wall as function of angle; low = angle where it gapes"""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6, 5)
    def f(a):
        v = base+amp*(.5*S(a*2+ph[0])+.35*S(a*5+ph[1])+.25*S(a*11+ph[2])+.2*abs(S(a*17+ph[3])))
        if low is not None: d = (a-low+PI) % TAU-PI; v -= base*.75*math.exp(-(d/lw)**2)
        return max(.06, min(.98, v))
    return f
def gable(part, W, D, zr, ze, loc=(0, 0, 0), rz=0., n=10, c=4, r=.085, seed=0, team_rows=(), lift=.08, x0=0., back=None, miss=0., mat=None):
    """two tiled slopes, ridge along Y; back = run of the rear slope if different"""
    for i, (d, z2) in enumerate(((D, ze), (back or D, ze if not back else zr-(zr-ze)*back/D))):
        roofset(part, mapv(slope(W, d, zr, z2, 1.35, lift), Matrix.Translation(loc) @ Euler((0, 0, rz+PI*i)).to_matrix().to_4x4()), n, c if d > D*.7 else max(2, c-1), r, seed+i, team_rows, mat, miss)
    ridge(part, W, zr, loc, rz, r, seed)
def ridge(part, W, zr, loc, rz, r, seed=0, tm=0., horn=.12):
    h = W/2+.02; part.add(at(tube([(0, -h-.05, zr+.10+horn), (0, -h+.06, zr+.06), (0, 0, zr+.045), (0, h-.06, zr+.06), (0, h+.05, zr+.10+horn)], [r*.55, r*1.15, r*1.2, r*1.15, r*.55], 7, 3), loc, rz), MAIN if tm else CLAY, tm)
def hip(part, Wy, Wx, rl, zr, ze, loc=(0, 0, 0), n=12, c=4, r=.08, seed=0, team_rows=(), lift=.14, ends=True, mat=None):
    """four-sided roof with upturned corners; rl = ridge length along Y"""
    M0 = Matrix.Translation(loc)
    for i in range(2): roofset(part, mapv(slope(Wy, Wx/2, zr, ze, 1.5, lift, cut=1-rl/Wy), M0 @ Euler((0, 0, PI*i)).to_matrix().to_4x4()), n, c, r, seed+i, team_rows, mat)
    n2 = max(4, round(n*Wx/Wy))
    for i in range(2): roofset(part, mapv(slope(Wx, (Wy-rl)/2, zr, ze, 1.5, lift, x0=rl/2, cut=.96), M0 @ Euler((0, 0, PI/2+PI*i)).to_matrix().to_4x4()), n2, c, r, seed+2+i, team_rows, mat)
    if ends:
        for sx in (-1, 1):
            for sy in (-1, 1):
                pos = slope(Wy, Wx/2, zr, ze, 1.5, lift, cut=1-rl/Wy); q = [pos(u, 1.) for u in (0, .3, .6, .85, 1.0)]; e = np.array(q[-1])-np.array(q[-2]); q.append(tuple(np.array(q[-1])+np.array([e[0]*.35, e[1]*.35, .10])))
                part.add(xf(tube([(x*sx, y*sy, z+.05) for x, y, z in q], [r*.9, r*.95, r, r, r*.95, r*.4], 6, 2), loc), CLAY)
def gruin(id, ax, ay, h, seed, extra, smoke=(0, 0, .8), layers=2, p=5, n=36, sq=None):
    m = ready(id); b = m.part('body'); f = m.part('fire', (0, 0, h), 'body'); b.add(terrace(0, 0, 0, h, layers, batter=.08, seed=seed, out=sup(ax, ay, p, 44), rough=.045), mud(.7, .5, .9, seed), 0, .05); extra(m, b, f)
    if n: rubble(b, n, max(ax, ay)*.92, seed+2, h, (.05, .15), CLAY, sq=ay/ax); rubble(b, n//3, max(ax, ay)*.6, seed+3, h+.04, (.08, .16), MAIN, sq=ay/ax)
    if not m.parts[1].geo: f.add(xf(coals(.3, .3, .12, 9, .05, seed), (0, 0, h+.02)), EMBER)
    m.anchors = {'smoke': [smoke]}; m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, flick(t, .12)))}); return m
def charred(part, pts, r=.055):
    for a, b_ in pts: part.add(beam(a, b_, r, 6, 0, r*.7), IRON)
def tiles(part, n, R, z, seed=0, sq=1., tm=1):
    """fallen roof tiles, a few with the owner's glaze"""
    rng = np.random.default_rng(seed); o = [[], []]
    for i in range(n): a = rng.uniform(0, TAU); q = R*math.sqrt(rng.random()); t = lathe([(.085, -.14), (.075, .14)], 5, 1, arc=(0, PI)); o[1 if rng.random() < .28 and tm else 0].append(xf(t, (C(a)*q, S(a)*q*sq, z+.03+rng.uniform(0, .08)), (rng.uniform(-.3, .3)+PI/2, rng.uniform(-.3, .3), rng.uniform(0, 6))))
    if o[0]: part.add(join(o[0]), ash(.2, .8, 1.5, seed))
    if o[1]: part.add(join(o[1]), MAIN, 1.)
def still(m): m.clip('idle', 2., lambda t: {}, True)
REG, RUIN = {}, {}
def reg(f): REG[f.__name__] = f; return f
def rreg(f): RUIN[f.__name__] = f; return f
def ready(id): 
    m = BModel(id); return m
