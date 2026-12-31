"""烬山建筑公用手法：泥条盘筑、流釉、夯土台、匣钵、筒瓦顶、柴垛、砖券、残壁。只扩展 ceramic_kit，不改它。单位米，Z 朝上，正门朝 +X。"""
import sys; sys.path.insert(0, 'tools/art')
from ceramic_kit import *
import ceramic_kit as K
PI = math.pi; TAU = 2*PI; S = math.sin; C = math.cos
OUT = 'tools/art/out'; IMG = 'tools/art/48/img'

def noise(p, f=1., seed=0):
    """smooth pseudo-noise in about -1..1 ; p = (n,3)"""
    p = np.asarray(p, float)*f; rng = np.random.default_rng(seed+77); o = np.zeros(len(p)); w = 0
    for k in range(4):
        d = rng.normal(size=(3, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; ph = rng.uniform(0, 6.28, 3); s = 1.9**k; g = .6**k
        q = p @ d.T*s*2.1+ph; o += g*np.sin(q[:, 0]+1.3*np.sin(q[:, 1]*.7))*np.cos(q[:, 2]*.9); w += g
    return o/w*1.5
def n1(c, f=1., seed=0): return float(noise([(c[0], c[1], c[2])], f, seed)[0])

def grid(P, closed=True, flip=False, cap0=False, cap1=False, twist=False):
    """P[rows, cols, 3] -> mesh. rows go up, cols go counter-clockwise => normals point outwards."""
    P = np.asarray(P, float); r, c, _ = P.shape; V = P.reshape(-1, 3); F = []
    for j in range(r-1):
        for i in range(c if closed else c-1):
            k = (i+1) % c; f = (j*c+i, j*c+k, (j+1)*c+k, (j+1)*c+i); F.append(f[::-1] if flip else f)
    if cap0: F.append(tuple(range(c)) if flip else tuple(range(c))[::-1])
    if cap1: q = tuple((r-1)*c+i for i in range(c)); F.append(q[::-1] if flip else q)
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-4); b.to_mesh(m); b.free(); return m

def join(ms):
    V, F = [], []
    for m in ms:
        o = len(V); V += [tuple(v.co) for v in m.vertices]; F += [tuple(o+i for i in f.vertices) for f in m.polygons]
    return mesh(V, F)

class Surf:
    """A hand-coiled surface of revolution that can also be glazed over (pour), holed, broken and sampled."""
    def __init__(s, profile, coils=10, bulge=.03, finger=0., nf=15, wobble=.018, seed=0, squash=1., lean=(0, 0), sub=8, trans=None):
        pr = np.array(K._catmull(profile, sub)); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]; s.d = d/d[-1]; s.L = d[-1]; s.pr = pr
        s.coils, s.bulge, s.finger, s.nf, s.wob, s.sq, s.lean = coils, bulge, finger, nf, wobble, squash, lean; rng = np.random.default_rng(seed)
        s.ph = rng.uniform(0, TAU, 8); s.cph = rng.uniform(0, TAU, max(1, coils)+2); s.cr = rng.uniform(.75, 1.2, max(1, coils)+2); s.z0, s.z1 = pr[0, 1], pr[-1, 1]; s.trans = trans; s.seed = seed
    def rz(s, t): return np.interp(t, s.d, s.pr[:, 0]), np.interp(t, s.d, s.pr[:, 1])
    def pt(s, t, a, off=0., detail=1.):
        t, a, off = np.broadcast_arrays(np.asarray(t, float), np.asarray(a, float), np.asarray(off, float)); tc = np.clip(t, 0, 1); r, z = s.rz(tc); e = 1e-3; r1, z1 = s.rz(np.clip(tc+e, 0, 1)); r0, z0 = s.rz(np.clip(tc-e, 0, 1))
        tr, tz = r1-r0, z1-z0; L = np.hypot(tr, tz)+1e-12; nr, nz = tz/L, -tr/L; o = off.copy()
        if s.coils and detail:
            q = tc*s.coils; c = np.clip(np.floor(q).astype(int), 0, s.coils-1); f = np.clip(q-c, 0, 1); b = np.sin(PI*f).clip(0)**.55
            o = o+detail*s.bulge*s.cr[c]*b
            if s.finger: o = o-detail*s.finger*np.clip(np.cos(a*s.nf+s.cph[c]), 0, 1)**3*np.sin(PI*f)
        k = 1+s.wob*(np.sin(a*2+s.ph[0]+z*1.1)*.6+np.sin(a*3+s.ph[1]-z*1.7)*.4+.35*np.sin(a*7+s.ph[2]+z*4))
        rr = np.maximum(0, r*k+nr*o); zz = z+nz*o; h = (z-s.z0); X = np.cos(a)*rr+s.lean[0]*h; Y = np.sin(a)*rr*s.sq+s.lean[1]*h
        P = np.stack([X, Y, zz], -1)
        if s.trans is not None: M = np.array(s.trans); P = P @ M[:3, :3].T+M[:3, 3]
        return P
    def rows(s, per=4):
        if not s.coils: return np.linspace(0, 1, per+1)
        fr = {2: [0, .5], 3: [0, .3, .7], 4: [0, .16, .5, .84]}[per]; return np.array([(c+f)/s.coils for c in range(s.coils) for f in fr]+[1.])
    def body(s, segs=48, per=4, arc=None, cap=False):
        a = np.linspace(0, TAU, segs, endpoint=False) if arc is None else np.linspace(arc[0], arc[1], segs+1); t = s.rows(per)
        return grid(s.pt(t[:, None], a[None, :]), arc is None, cap1=cap)
    def pour(s, reach, th=.028, drips=9, dl=.22, segs=72, rows=7, seed=0, top=1., width=.10, arc=None):
        """Thick glaze poured from t=top down to about t=reach, ending in runs with a heavy bead at each tip."""
        rng = np.random.default_rng(seed+5); a = np.linspace(0, TAU, segs, endpoint=False) if arc is None else np.linspace(arc[0], arc[1], segs+1); ext = np.zeros(len(a)); fat = np.zeros(len(a))
        cen = (np.arange(drips)+rng.uniform(-.32, .32, drips))*TAU/drips
        for c in cen:
            w = width*rng.uniform(.7, 1.35); l = dl*rng.uniform(.3, 1.); d = (a-c+PI) % TAU-PI; g = np.exp(-(np.abs(d)/w)**2.6); ext = np.maximum(ext, l*g); fat = np.maximum(fat, g*min(1, l/dl+.3))
        ext += .035*np.sin(a*5+rng.uniform(0, 6))+.02*np.sin(a*11+rng.uniform(0, 6)); end = np.clip(reach-ext, .01, top-.02)
        if arc is not None: q = np.minimum(1, np.minimum(np.arange(len(a)), np.arange(len(a))[::-1])/3.); end = top-(top-end)*np.sqrt(q)
        P = []
        for j in range(rows+1):
            u = j/rows; t = top+(end-top)*u; P.append(s.pt(t, a, th*(1+.25*fat*u)*(1 if j else .4), detail=.75))
        P.append(s.pt(end-.35*th/s.L, a, th*.75*(1+.9*fat), detail=.6)); P.append(s.pt(end-1.0*th/s.L, a, -.01, detail=.6))
        return grid(P[::-1], arc is None)
    def band(s, t, r=.05, n=30, dent=.35, per=3):
        """Applied rope of clay with thumb dents, pressed round the body at height t."""
        seg = n*per; a = np.linspace(0, TAU, seg, endpoint=False); k = 1-dent*np.clip(np.cos(a*n), 0, 1)**2; base = s.pt(t, a, 0, .3); up = s.pt(min(1, t+.02), a, 0, .3)-s.pt(max(0, t-.02), a, 0, .3); up /= np.linalg.norm(up, axis=1)[:, None]; tan = np.roll(base, -1, 0)-np.roll(base, 1, 0); tan /= np.linalg.norm(tan, axis=1)[:, None]; nor = np.cross(tan, up)
        return grid([base+up*(r*S(x))[..., None]+nor*(r*C(x)*k)[..., None] if False else base+up*(r*S(x))+nor*((r*C(x))*k)[:, None]+nor*.01 for x in (-1.75, -1.05, -.35, .35, 1.05, 1.75)])
    def frame(s, t, a):
        p = s.pt(t, a, 0, .4); u = s.pt(t+.01, a, 0, 0)-s.pt(t-.01, a, 0, 0); u /= np.linalg.norm(u); w = s.pt(t, a+.02, 0, 0)-s.pt(t, a-.02, 0, 0); w /= np.linalg.norm(w); n = np.cross(w, u); return Matrix(((n[0], w[0], u[0], p[0]), (n[1], w[1], u[1], p[1]), (n[2], w[2], u[2], p[2]), (0, 0, 0, 1)))
    def shell(s, cut, th=.12, segs=48, per=4, floor=0):
        """Broken standing wall. cut(a)-> t where the wall ends. Outer face, torn rim, inner face."""
        a = np.linspace(0, TAU, segs, endpoint=False); T = np.array([cut(x) for x in a]); n = max(4, int(s.coils*per*T.max())); P = [s.pt(T*j/n, a) for j in range(n+1)]; P.append(s.pt(T+.004, a, -th*.45, 0)); P += [s.pt(T*(1-j/5), a, -th, 0) for j in range(0, 6)]; return grid(P)
    def shard(s, t0, t1, a0, a1, th=.1, n=5, seed=0):
        """A loose curved sherd cut from this very pot, centred at its own middle, convex side up."""
        rng = np.random.default_rng(seed); k = 11; t_m, a_m = (t0+t1)/2, (a0+a1)/2; an = np.linspace(0, TAU, k, endpoint=False); rad = rng.uniform(.62, 1.05, k); O, I = [], []
        for f in (.0, .5, 1.):
            t = t_m+np.sin(an)*rad*f*(t1-t0)/2; aa = a_m+np.cos(an)*rad*f*(a1-a0)/2; O.append(s.pt(np.clip(t, 0, 1), aa)); I.append(s.pt(np.clip(t, 0, 1), aa, -th, 0))
        m = grid(O+I[::-1], flip=True); M = s.frame(t_m, a_m); m.transform(M.inverted()); m.transform(Euler((0, -PI/2, 0)).to_matrix().to_4x4()); return m

def blk(size, bevel=.02, loc=(0, 0, 0), rot=(0, 0, 0), taper=1., jit=0., seed=0):
    """cheap brick: one-segment bevel, optional hand-cut corners"""
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1.); rng = np.random.default_rng(abs(seed))
    for v in b.verts:
        k = taper if v.co.z > 0 else 1.; v.co = Vector((v.co.x*size[0]*k, v.co.y*size[1]*k, v.co.z*size[2]))+Vector(rng.uniform(-jit, jit, 3))
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(bevel, min(size)*.4), segments=1, affect='EDGES')
    b.transform(Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()); m = bpy.data.meshes.new('s'); b.to_mesh(m); b.free(); return m

def sup(ax, ay, p=4., segs=44, a0=0.):
    a = np.linspace(0, TAU, segs, endpoint=False)+a0; c, s = np.cos(a), np.sin(a); return np.stack([ax*np.sign(c)*np.abs(c)**(2/p), ay*np.sign(s)*np.abs(s)**(2/p)], 1)
def terrace(ax, ay, z0, z1, layers=3, p=4., batter=.08, segs=44, seed=0, groove=.022, loc=(0, 0), rough=.03, rings=(.93, .72, .45, .2), dome=0., out=None):
    """Rammed-earth platform: visible tamping layers, battered sides, worn rounded edge. out = custom outline (n,2)."""
    o = sup(ax, ay, p, segs) if out is None else np.asarray(out, float); segs = len(o); rng = np.random.default_rng(seed); P = []; h = (z1-z0)/layers; L = np.linalg.norm(o, axis=1)[:, None]; dirn = o/L
    def ring(ins, z):
        q = o-dirn*ins; nz = noise(np.c_[q, np.full(segs, z*1.2)], 1.1, seed); q = q+dirn*(nz*rough)[:, None]; return np.c_[q+np.array(loc), np.full(segs, z)]
    for l in range(layers):
        j = rng.uniform(-.018, .018); b0 = batter*(z1-z0)*l/layers/(z1-z0) if 0 else batter*l/layers
        P += [ring(b0+groove+j, z0+h*l), ring(b0+j, z0+h*l+min(.03, h*.12)), ring(b0+batter/layers*.8+j, z0+h*(l+1)-(min(.02, h*.08) if l < layers-1 else min(.05, h*.2)))]
    P.append(ring(batter+.05, z1)); 
    for k in rings: q = ring(0, z1); c = np.array([*loc, z1]); q = c+(q-c)*k; q[:, 2] = z1+dome*(1-k*k)+.012*noise(q, 2.2, seed+3); P.append(q)
    return grid(P, cap1=True)

def saggar(r=.2, h=.22, segs=11, lid=False, seed=0, fill=False, wob=.02, wall=.16):
    """匣钵: the coarse firing box. Thick rim, slightly waisted, throwing groove."""
    rng = np.random.default_rng(seed); k = 1+rng.uniform(-.04, .04); w = r*wall
    pr = [(r*.95, 0), (r, h*.08), (r*.965, h*.45), (r*1.0, h*.8), (r*1.04, h*.86), (r*1.03, h)]
    pr += [(r*.5, h*1.10), (0, h*1.13)] if lid else [(r-w, h), (r-w*1.2, h*(.8 if fill else .3)), (0, h*(.84 if fill else .28))]
    m = lathe([(a*k, b) for a, b in pr], segs=segs, sub=1, wobble=wob, seed=seed); return xf(m, rot=(0, 0, rng.uniform(0, 6)))
def stack(n, r=.2, h=.22, seed=0, loc=(0, 0, 0), segs=11, top='lid', sway=.012):
    rng = np.random.default_rng(seed); z = 0; o = []
    for i in range(n): last = i == n-1; o.append(xf(saggar(r*rng.uniform(.95, 1.05), h, segs, last and top == 'lid', seed*31+i, not last or top == 'fill'), (rng.uniform(-sway, sway), rng.uniform(-sway, sway), z), (rng.uniform(-.02, .02), rng.uniform(-.02, .02), 0))); z += h*.985
    return xf(join(o), loc)

def logs(w, h, L, r=.09, seed=0, sides=5, keep=None, jl=.06):
    """Split firewood cord. Runs along X with length L; section fills w (Y) by h (Z). Returns (bark, ends)."""
    rng = np.random.default_rng(seed); V, F, V2, F2 = [], [], [], []; row = 0; z = r*.8
    while z < h:
        y = -w/2+r*(1 if row % 2 else .55)+rng.uniform(0, r*.3)
        while y < w/2-r*.5:
            q = r*rng.uniform(.82, 1.12)
            if keep is None or keep(y, z):
                n = sides if rng.random() < .65 else 3; a0 = rng.uniform(0, TAU); an = a0+np.sort(np.arange(n)*TAU/n+rng.uniform(-.25, .25, n)); rad = q*rng.uniform(.88, 1.12, n)*(1.12 if n == 3 else 1); x0, x1 = -L/2+rng.uniform(-jl, jl), L/2+rng.uniform(-jl, jl); ty, tz = rng.uniform(-.02, .02, 2)
                A = [(x0, y+C(a)*b-ty, z+S(a)*b-tz) for a, b in zip(an, rad)]; B = [(x1, y+C(a)*b+ty, z+S(a)*b+tz) for a, b in zip(an, rad)]
                o = len(V); V += A+B; F += [(o+i, o+(i+1) % n, o+n+(i+1) % n, o+n+i)[::-1] for i in range(n)]; o = len(V2); V2 += A+B; F2 += [tuple(o+i for i in range(n))[::-1], tuple(o+n+i for i in range(n))]
            y += q*1.92
        z += r*1.62; row += 1
    return mesh(V, F), mesh(V2, F2)

class Roof:
    """筒瓦顶: barrel tiles laid course by course over a sagging, hand-built slope. pos(u,v)->3d ; u 0 ridge..1 eave ; v 0..1 along ridge."""
    def __init__(s, pos, n, courses, r=.075, seed=0, miss=0., tilt=.03): s.pos, s.n, s.c, s.r, s.seed, s.miss, s.tilt = pos, n, courses, r, seed, miss, tilt
    def fr(s, u, v):
        p = np.array(s.pos(u, v), float); d = np.array(s.pos(min(1.02, u+.02), v), float)-np.array(s.pos(max(0, u-.02), v), float); d /= np.linalg.norm(d); w = np.array(s.pos(u, v+.01), float)-np.array(s.pos(u, v-.01), float); w -= d*np.dot(w, d); w /= np.linalg.norm(w)+1e-9; n = np.cross(d, w); n = -n if n[2] < 0 else n; return p, d, w, n
    def wk(s, u, v): return min(1., np.linalg.norm(np.array(s.pos(u, v+.5/s.n), float)-np.array(s.pos(u, v-.5/s.n), float))/(2.02*s.r))
    def rolls(s, sel=None, eave=True):
        rng = np.random.default_rng(s.seed); V, F = [], []; K_ = 5; ang = np.linspace(-.15, PI+.15, K_)
        for j in range(s.n):
            v = (j+.5)/s.n
            for c in range(s.c):
                jy, jz, jl, dead = rng.uniform(-s.r*.14, s.r*.14), rng.uniform(0, s.r*.16), rng.uniform(-.018, .018), rng.random()
                if (sel and not sel(j, c)) or dead < s.miss: continue
                o = len(V)
                for u, k, li in ((c/s.c, .82, 0), ((c+1)/s.c+jl+.012, 1.05, s.r*.28)):
                    p, d, w, n = s.fr(u, v); g = s.wk(u, v)
                    for x in ang: V.append(p+w*(C(x)*s.r*k+jy)*g+n*(S(x)*s.r*k*.95*max(g, .5)+jz+li))
                F += [(o+i, o+i+1, o+K_+i+1, o+K_+i) for i in range(K_-1)]
                if eave and c == s.c-1:   # 瓦当: round end disc
                    p, d, w, n = s.fr(1.0+jl+.02, v); q = len(V); 
                    for x in np.linspace(0, TAU, 8, endpoint=False): V.append(p+w*(C(x)*s.r*1.12+jy)+n*(S(x)*s.r*1.12+s.r*.2)+d*.02)
                    F.append(tuple(range(q, q+8)))
                else: F.append(tuple(o+K_+i for i in range(K_)))
        m = mesh(V, F); return fixn(m, s)
    def pan(s, th=.05):
        us = np.linspace(0, 1.0, s.c+1); vs = np.linspace(0, 1, s.n+1); P = [[np.array(s.pos(u, v), float) for v in vs] for u in us]; Q = [[p-np.array([0, 0, th]) for p in r] for r in P]; Rn, Cq = len(us), len(vs); V = [tuple(p) for r in P for p in r]+[tuple(p) for r in Q for p in r]; o = Rn*Cq; F = [(j*Cq+i, j*Cq+i+1, (j+1)*Cq+i+1, (j+1)*Cq+i) for j in range(Rn-1) for i in range(Cq-1)]; F += [tuple(o+i for i in f)[::-1] for f in F]
        R, Cn = len(us), len(vs); bd = [(i, i+1) for i in range(Cn-1)]+[(i*Cn+Cn-1, (i+1)*Cn+Cn-1) for i in range(R-1)]+[((R-1)*Cn+i+1, (R-1)*Cn+i) for i in range(Cn-1)]+[((i+1)*Cn, i*Cn) for i in range(R-1)]
        F += [(b, a, o+a, o+b) for a, b in bd]; m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m
def fixn(m, roof):
    """orient tile faces up/outwards"""
    F = []; V = [v.co.copy() for v in m.vertices]; cen = Vector([sum(c)/len(V) for c in zip(*V)]) if V else Vector()
    p, d, w, n = roof.fr(.5, .5)
    for f in m.polygons:
        q = f.normal; c = f.center; u = tuple(f.vertices); pd = min(((Vector(roof.pos(1, t/10.))-c).length for t in range(11))) if len(u) != 4 else 0
        if len(u) == 4: good = q.z > -.05 or True; ref = Vector(n); 
        F.append((u, q))
    out = []
    for u, q in F:
        if len(u) == 4:
            a = V[u[0]]; mid = (V[u[0]]+V[u[1]]+V[u[2]]+V[u[3]])/4; out.append(u)
        else: out.append(u)
    return mesh(V, out)
def slope(W, L, zr, ze, sag=1.45, lift=.10, x0=0., yc=0., cut=0., skew=0.):
    """one roof slope: ridge along Y at x=x0, falling towards +X over run L. cut narrows the ridge (hip roof)."""
    def pos(u, v):
        y = (v-.5)*2; w = W/2*(1-cut*(1-u)); z = zr-(zr-ze)*(1-(1-u)**sag) if u <= 1 else ze-(u-1)*(zr-ze)*.3; return (x0+L*u, yc+y*w, z+lift*abs(y)**3.5*u*u-.035*(1-y*y)*(1-u*.4))
    return pos
def cone(r0, r1, z0, z1, sag=1.5, a0=0., a1=TAU, lift=0.):
    def pos(u, v): a = a0+(a1-a0)*v; r = r0+(r1-r0)*u; z = z0-(z0-z1)*(1-(1-u)**sag) if u <= 1 else z1-(u-1)*(z0-z1)*.3; return (r*C(a), r*S(a), z)
    return pos
def mapv(pos, M):
    M = Matrix(M); return lambda u, v: tuple(M @ Vector(pos(u, v)))
def T(loc=(0, 0, 0), rz=0., rx=0., ry=0., s=1.): return Matrix.Translation(loc) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Scale(s, 4)

def arch_pts(w, h, n=14):
    """inner outline of a horseshoe kiln mouth in (y,z), from right foot over the crown to left foot"""
    r = w/2; zs = h-r; P = [(r*.94, 0), (r*.99, zs*.5)]; P += [(r*C(a), zs+r*S(a)) for a in np.linspace(0, PI, n)]; P += [(-r*.99, zs*.5), (-r*.94, 0)]; return P
def vault(w, h, th, x0, x1, n=14, lip=.05, flare=.0):
    """thick fire-mouth tunnel: outer skin, rolled lip, inner barrel. opens towards +X"""
    A = np.array(arch_pts(w, h, n)); c = np.array([0, h*.42]); N = len(A); nrm = np.zeros_like(A); t = np.gradient(A, axis=0); nrm = np.stack([t[:, 1], -t[:, 0]], 1); nrm /= np.linalg.norm(nrm, axis=1)[:, None]; 
    def row(off, x): Q = A+nrm*off; Q[:, 1] = np.maximum(Q[:, 1], 0); return np.c_[np.full(N, x), Q]
    P = [row(th*1.0+flare, x0), row(th, x1-lip*1.6), row(th+lip*.7, x1-lip*1.1), row(th+lip*.6, x1-lip*.2), row(th*.55, x1+lip*.25), row(lip*.1, x1), row(-.0, x1-lip), row(0, x0)]
    m = grid(P, False, flip=False); b = bmesh.new(); b.from_mesh(m); b.normal_update()
    f = max(b.faces, key=lambda f: f.calc_center_median().z)
    if f.normal.z < 0: bmesh.ops.reverse_faces(b, faces=b.faces[:])
    b.to_mesh(m); b.free(); return m
def voussoirs(w, h, th, x, dx, n=13, seed=0, gap=.90, bevel=.018):
    """ring of wedge bricks standing proud of the arch"""
    A = np.array(arch_pts(w+th, h+th/2, 24)); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]; o = []; rng = np.random.default_rng(seed)
    for i in range(n):
        s_ = d[-1]*(i+.5)/n; y, z = np.interp(s_, d, A[:, 0]), np.interp(s_, d, A[:, 1]); y2, z2 = np.interp(s_+.03, d, A[:, 0]), np.interp(s_+.03, d, A[:, 1]); a = math.atan2(z2-z, y2-y); o.append(blk((dx*rng.uniform(.9, 1.12), d[-1]/n*gap, th*rng.uniform(.92, 1.1)), bevel, (x+rng.uniform(-.015, .015), y, z), (a+rng.uniform(-.03, .03), 0, 0), jit=.008, seed=seed*50+i))
    return join(o)
def bricked(w, h, x, th=.12, rows=6, seed=0, gap=.03, miss=()):
    """fire-door wall: bricks laid dry with gaps for the glow; fits an arch w*h"""
    rng = np.random.default_rng(seed); o = []; hh = h/rows; r = w/2; zs = h-r
    for j in range(rows):
        z = hh*(j+.5); half = r if z < zs else math.sqrt(max(0, r*r-(z+hh*.3-zs)**2)); n = max(1, round(2*half/(hh*1.75))); off = (j % 2)*.5; ed = [-half]+[-half+2*half*(k+off*.8)/n for k in range(0 if off else 1, n)]+[half]; ed = sorted(set(round(e, 4) for e in ed))
        for k in range(len(ed)-1):
            if ed[k+1]-ed[k] < .07 or (j, k) in miss: continue
            o.append(blk((th*rng.uniform(.85, 1.1), ed[k+1]-ed[k]-gap, hh-gap*.9), 0, (x+rng.uniform(-.02, .02), (ed[k]+ed[k+1])/2, z), (rng.uniform(-.03, .03), 0, rng.uniform(-.04, .04)), jit=.006, seed=seed*99+j*9+k))
    return join(o)
def coals(w, d, h, n, r=.06, seed=0):
    rng = np.random.default_rng(seed); o = []
    for i in range(n): a = rng.uniform(0, TAU); q = math.sqrt(rng.random()); o.append(blk((r*rng.uniform(1.2, 2.2), r*rng.uniform(1.2, 2), r*rng.uniform(1.2, 2)), 0, (C(a)*q*w, S(a)*q*d, h*(1-q*q)*rng.uniform(.5, 1)), tuple(rng.uniform(0, 3, 3)), 1, r*.35, i))
    return join(o)
def fire_eye(surf, t, a, r=.11, seed=0):
    """observation hole: a pinched clay collar and a disc of fire"""
    M = surf.frame(t, a); c = lathe([(r*1.5, -.03), (r*1.45, .035), (r*1.2, .085), (r*.98, .08), (r*.9, .02)], 11, 1, wobble=.05, seed=seed); e = lathe([(r*.98, .02), (r*.6, .035), (0, .04)], 9, 1)
    R = M @ Euler((0, PI/2, 0)).to_matrix().to_4x4(); c.transform(R); e.transform(R); return c, e
def cloth(w, h, nx=8, nz=6, wave=.05, th=.014, seed=0, tatter=.05, freq=2.):
    """hanging banner in the XZ plane, attached along x=0; free end waves"""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6); P, Q = [], []
    for j in range(nz+1):
        z = -h*j/nz; r1, r2 = [], []
        for i in range(nx+1):
            x = w*i/nx; y = wave*(i/nx)**.7*S(freq*x/w*PI+ph+j*.35); zz = z-(tatter*rng.uniform(0, 1) if j == nz else 0)-.04*w*(i/nx)**2; r1.append((x, y+th/2, zz)); r2.append((x, y-th/2, zz))
        P.append(r1); Q.append(r2)
    V = [p for r in P for p in r]+[p for r in Q for p in r]; n = (nx+1)*(nz+1); F = []
    for j in range(nz):
        for i in range(nx): a, b, c, d = j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i; F += [(d, c, b, a)[::-1], (n+a, n+b, n+c, n+d)[::-1]]
    bd = [(i, i+1) for i in range(nx)]+[(j*(nx+1)+nx, (j+1)*(nx+1)+nx) for j in range(nz)]+[(nz*(nx+1)+i+1, nz*(nx+1)+i) for i in range(nx)]+[((j+1)*(nx+1), j*(nx+1)) for j in range(nz)]
    F += [(a, b, n+b, n+a) for a, b in bd]; m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m
POTS = {'jar': [(.50, 0), (.56, .06), (.78, .5), (.80, .75), (.6, 1.02), (.44, 1.1), (.5, 1.2), (.42, 1.2), (.38, 1.05), (0, .95)],
 'bottle': [(.42, 0), (.46, .05), (.66, .45), (.55, .85), (.22, 1.15), (.17, 1.45), (.27, 1.6), (.19, 1.6), (.1, 1.4), (0, 1.35)],
 'basin': [(.45, 0), (.5, .05), (.85, .45), (1.0, .62), (.96, .68), (.82, .5), (.5, .25), (0, .2)],
 'urn': [(.45, 0), (.48, .05), (.72, .55), (.86, 1.0), (.84, 1.25), (.66, 1.42), (.72, 1.52), (.6, 1.5), (.55, 1.3), (0, 1.15)],
 'lidded': [(.45, 0), (.5, .05), (.75, .45), (.76, .8), (.62, .98), (.7, 1.0), (.68, 1.06), (.4, 1.22), (.12, 1.3), (.15, 1.42), (0, 1.48)]}
def pot(kind, s=.25, segs=12, seed=0, loc=(0, 0, 0), rot=(0, 0, 0)): return xf(lathe([(a*s, b*s) for a, b in POTS[kind]], segs, 1, wobble=.025, seed=seed), loc, rot)
def beam(a, b, r=.05, segs=6, sag=0., r2=None):
    a, b = np.array(a, float), np.array(b, float); m = (a+b)/2-np.array([0, 0, sag]); return tube([a, m, b], [r, (r+(r2 or r))/2, r2 or r], segs, 1 if not sag else 2)
def rough(m, amp=.02, f=3., seed=0):
    m = m.copy(); P = np.array([v.co[:] for v in m.vertices]); N = np.array([v.normal[:] for v in m.vertices]); P += N*(amp*noise(P, f, seed))[:, None]; m.vertices.foreach_set('co', P.ravel()); m.update(); return m

class BPart(Part):
    def add(s, m, mat=MAIN, team=0., pool=0., ao=1.):
        """mat may be a function(co)->float between two NEIGHBOURING ids (0/1 or 1/2) for ash-fall patches. pool/ao bias brightness."""
        s.geo.append((m, mat, team, pool, ao)); return s
class BModel(Model):
    """Model + hand-made warp of the whole building, soot, damp foot, smoke/fire anchors."""
    warp = .03; warp_f = .55; size_k = 2.2
    def __init__(s, id): super().__init__(id); s.soot = []; s.anchors = {}
    def part(s, name, pivot=(0, 0, 0), parent=None): p = BPart(name, pivot, parent); s.parts.append(p); return p
    def build(s):
        Vs, F, mats, team, pidx, pb, ab = [], [], [], [], [], [], []; o = 0
        for pi, p in enumerate(s.parts):
            for m, mat, tm, pool, ao in p.geo:
                n = len(m.vertices); co = np.zeros(n*3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3); Vs.append(co)
                mats.append(np.array([mat(Vector(c)) for c in co]) if callable(mat) else np.full(n, float(mat))); team.append(np.array([float(tm(Vector(c))) for c in co]) if callable(tm) else np.full(n, float(tm))); pidx.append(np.full(n, pi)); pb.append(np.full(n, pool)); ab.append(np.full(n, ao)); F += [tuple(o+i for i in f.vertices) for f in m.polygons]; o += n
        V = np.concatenate(Vs); mats, team, pidx, pb, ab = map(np.concatenate, (mats, team, pidx, pb, ab))
        W = np.stack([noise(V, s.warp_f, k) for k in (11, 12, 13)], 1)*s.warp*np.clip(V[:, 2:3]/.8, .15, 1); W[:, 2] *= .5; V = V+W; s.warpfn = lambda c: c+(np.stack([noise(np.array([c]), s.warp_f, k) for k in (11, 12, 13)], 1)[0]*s.warp*min(1, max(.15, c[2]/.8)))
        me = mesh(V, F); n = len(V); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(44))
        bvh = BVHTree.FromPolygons([Vector(v) for v in V]+[Vector((-9, -9, -.001)), Vector((9, -9, -.001)), Vector((9, 9, -.001)), Vector((-9, 9, -.001))], F+[(n, n+1, n+2, n+3)])
        rng = np.random.default_rng(1); dirs = rng.normal(size=(40, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; D = [Vector(d) for d in dirs]; R = max(1.6, .45*np.abs(V).max()); curv = np.zeros(n); cnt = np.zeros(n)
        N = np.zeros(n*3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); E_ = np.zeros(len(me.edges)*2, int); me.edges.foreach_get('vertices', E_); E_ = E_.reshape(-1, 2); d = V[E_[:, 1]]-V[E_[:, 0]]; L = np.linalg.norm(d, axis=1)+1e-6; c = ((N[E_[:, 1]]-N[E_[:, 0]])*d).sum(1)/L/L
        for k in (0, 1): np.add.at(curv, E_[:, k], c); np.add.at(cnt, E_[:, k], 1)
        curv /= np.maximum(cnt, 1); pool = np.clip(.5-np.tanh(curv*s.size_k*.05)*.5+pb, 0, 1); ao = np.ones(n); dot = N @ dirs.T
        for i in range(n):
            hit = tot = 0.; vn = Vector(N[i]); q = Vector(V[i])+vn*.012; di = dot[i]
            for k in np.nonzero(di > .05)[0]:
                w = di[k]; tot += w; r = bvh.ray_cast(q, D[k], R)
                if r[0] is not None: hit += w*(1-r[3]/R)
            ao[i] = 1-hit/max(tot, 1e-6)
        ao *= ab; ao *= 1-.22*np.exp(-np.clip(V[:, 2], 0, 9)/.16)
        for p, r, k in s.soot: ao *= 1-k*np.exp(-(np.linalg.norm(V-np.array(p), axis=1)/r)**2)
        ember = np.abs(mats-6) < .1; ao = np.where(ember, 1., np.clip(ao, .05, 1)); pool = np.where(ember, .4, pool)
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', np.stack([ao, team, mats/8., pool], 1).astype('f4').ravel())
        me.uv_layers.new(name='UV0'); uv = me.uv_layers.new(name='Part'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li); u = np.zeros((len(li), 2), 'f4'); u[:, 0] = pidx[li]; uv.data.foreach_set('uv', u.ravel()); me.color_attributes.active_color = col
        s.obj = bpy.data.objects.new(s.id, me); bpy.context.scene.collection.objects.link(s.obj); s.tris = sum(len(f)-2 for f in F); s.pidx = pidx; return s.obj
    def export(s, out=OUT):
        t = super().export(out); p = f'{out}/{s.id}.anim.json'; J = json.load(open(p)); J['anchors'] = {k: [q if isinstance(q, dict) else [round(float(x), 3) for x in q] for q in v] for k, v in s.anchors.items()}; json.dump(J, open(p, 'w'), separators=(',', ':')); return t

def topview_team(m, px=220):
    """share of visible team colour from the in-game camera (55 deg), measured by ray casting"""
    me = m.obj.data; bvh = BVHTree.FromObject(m.obj, bpy.context.evaluated_depsgraph_get()); col = me.color_attributes['Col'].data; e = math.radians(55); f = Vector((-C(e), 0, -S(e))); u = Vector((-S(e), 0, C(e))); r = Vector((0, 1, 0)); R = max(math.hypot(v.co.x, v.co.y) for v in me.vertices)+max(v.co.z for v in me.vertices)*.6; hit = tm = 0
    for i in range(px):
        for j in range(px):
            o = r*((i/px-.5)*2*R)+u*((j/px-.5)*2*R)-f*30+Vector((0, 0, max(v[2] for v in me.vertices[0:1][0].co[:] and [[0, 0, 1.2]]))); q = bvh.ray_cast(o, f)
            if q[2] is None: continue
            hit += 1; p = me.polygons[q[2]]; tm += sum(col[k].color[1] for k in p.vertices)/len(p.vertices) > .5
    return tm/max(1, hit)
def flick(t, k=1., ph=0.): a = TAU*t; return 1+k*(.5*S(a*2+ph)+.3*S(a*5+ph*2)+.2*S(a*3+1.7+ph))
def shot(m, name, clip=None, times=(0,), w=1000, h=800, samples=20, elev=38, dist=None, team=(.90, .35, .05), game=False, lens=50):
    preview(m if isinstance(m, list) else [m], f'{IMG}/{name}.png', 'jinshan', clip, times, w, h, samples, elev, dist, lens, game, team)
