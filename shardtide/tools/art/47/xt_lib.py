"""汐庭建筑公用件：在 ceramic_kit 之上扩展的器形、屋顶、水具、生活物件、残基与检查工具。47 号所有。"""
import sys; sys.path.insert(0, 'tools/art')
from ceramic_kit import *
import ceramic_kit as K, random
S = math.sin; C = math.cos; PI = math.pi; TAU = 2*PI
def R(d): return math.radians(d)
def lerp(a, b, t): return a+(b-a)*t
def ease(t): t = min(1, max(0, t)); return t*t*(3-2*t)
def seg(t, a, b): return min(1, max(0, (t-a)/(b-a)))
def clean(V, F, cap=0, recalc=True):
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-4)
    if cap: bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=cap)
    if recalc: bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(m); b.free(); return m

def rev(profile, segs=24, sub=3, fn=None, cap=True):
    """拉坯，带自由变形。fn(a, t, r, z) -> (r, z)，t 为沿剖面 0..1。"""
    pr = K._catmull(profile, sub) if sub > 1 else [(float(r), float(z)) for r, z in profile]; n = len(pr); V = []; F = []
    for j, (r, z) in enumerate(pr):
        for i in range(segs):
            a = TAU*i/segs; q, h = fn(a, j/(n-1), r, z) if fn else (r, z); V.append((C(a)*q, S(a)*q, h))
    for j in range(n-1):
        for i in range(segs): F.append((j*segs+i, j*segs+(i+1) % segs, (j+1)*segs+(i+1) % segs, (j+1)*segs+i))
    return clean(V, F, segs+1 if cap else 0, recalc=bool(cap))      # 开口件按剖面自下而上定朝向；引擎剔除背面，猜反就只剩内壁

def rr(hx, hy, r, m, e):
    r = max(0, min(r, hx, hy)); P = []
    for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        cx, cy = sx*(hx-r), sy*(hy-r)
        arc = [(cx+r*C(PI/2*(k+i/m)), cy+r*S(PI/2*(k+i/m)), abs(S(PI*(i/m)))) for i in range(m+1)]; P += arc
        nx, ny = ((-1, 1), (-1, -1), (1, -1), (1, 1))[k]; nr = (nx*(hx-r)+(r*C(PI/2*(k+1))), ny*(hy-r)+(r*S(PI/2*(k+1)))); a = arc[-1]
        for i in range(1, e): P.append((lerp(a[0], nr[0], i/e), lerp(a[1], nr[1], i/e), 0.))
    return P
def box(hx, hy, profile, r=.4, m=4, e=3, lift=None, rib=0., cap=True, sub=1):
    """泥板盘筑：圆角矩形截面沿剖面放样。profile=[(外扩, z), ...]；lift(t)=翘角高度；rib=瓦垄起伏。"""
    pr = profile if sub == 1 else [(a-9, b) for a, b in K._catmull([(p+9, z) for p, z in profile], sub)]
    V = []; F = []; n = len(pr); N = None
    for j, (o, z) in enumerate(pr):
        P = rr(max(0, hx+o), max(0, hy+o), max(.0, r+o), m, e); N = len(P)
        for i, (x, y, c) in enumerate(P):
            h = z+(lift(j/(n-1))*c**1.5 if lift else 0)+(rib*(1 if i % 2 else -1) if 0 < j < n-1 else 0); V.append((x, y, h))
    for j in range(n-1):
        for i in range(N): F.append((j*N+i, j*N+(i+1) % N, (j+1)*N+(i+1) % N, (j+1)*N+i))
    return clean(V, F, N+1 if cap else 0)

def petal(path, W, tip=.55, cup=.12, th=.03, cols=4, sub=3, root=.55, point=1.):
    """贴花莲瓣/瓦片。path=[(r, z)...] 自根到尖，沿 +X；W 半宽；cup 横向翻卷。"""
    P = K._catmull(path, sub); n = len(P); V = []; F = []
    for side in (0, 1):
        for j, (r, z) in enumerate(P):
            t = j/(n-1); w = W*(lerp(root, 1, ease(t/tip)) if t < tip else max(.02, math.sqrt(max(0, 1-((t-tip)/(1-tip))**2))**point))
            a = P[max(j-1, 0)]; b = P[min(j+1, n-1)]; d = math.hypot(b[0]-a[0], b[1]-a[1])+1e-9; nx, nz = -(b[1]-a[1])/d, (b[0]-a[0])/d
            for i in range(cols+1):
                v = 2*i/cols-1; k = cup*(v*v)*(w/W) - (th if side else 0)*(1-.75*abs(v)**3)
                V.append((r+nx*k, v*w, z+nz*k))
    c = cols+1; o = n*c
    for j in range(n-1):
        for i in range(cols): q = j*c+i; F.append((q, q+1, q+c+1, q+c)); F.append((o+q, o+q+c, o+q+c+1, o+q+1))
        for i in (0, cols): q = j*c+i; F.append((q, q+c, o+q+c, o+q))
    for j in (0, n-1):
        for i in range(cols): q = j*c+i; F.append((q, o+q, o+q+1, q+1))
    return clean(V, F)
def around(m, n, loc=(0, 0, 0), a0=0., pick=None, scale=1.):
    return [xf(m, loc, (0, 0, a0+TAU*i/n), scale) for i in range(n) if pick is None or pick(i)]
def adds(p, ms, mat=MAIN, team=0.):
    for m in ms: p.add(m, mat, team)
    return p
def rot_to(m, d, loc):
    """把沿 +Z 的器物转向方向 d。"""
    q = Vector((0, 0, 1)).rotation_difference(Vector(d)); m = m.copy(); m.transform(Matrix.Translation(loc) @ q.to_matrix().to_4x4()); return m

def lathe(profile, *a, cap=None, **k):
    """同 kit.lathe，但默认不封开口（封口会盖住水面，也白费面数）；cap=True 时封。"""
    if cap or k.get('arc'): return K.lathe(profile, *a, **k)
    segs = k.pop('segs', a[0] if a else 20); sub = k.pop('sub', a[1] if len(a) > 1 else 3); wob = k.get('wobble', 0.); rid = k.get('ridges', 0.)
    return rev(profile, segs, sub, (lambda q, t, r, z: (r*(1+wob*S(2*q+z*2)+rid*S(z*60+q)), z)) if wob or rid else None, cap=False)
# ---------- 流釉 ----------
def drips(z0, amp, n, seed=0, wave=.25):
    """釉脚线：n 道长短不一的垂釉。返回 edge(a)->z。"""
    rng = random.Random(seed); D = [(TAU*(i+rng.uniform(-.22, .22))/n, rng.uniform(.35, 1.), rng.uniform(.28, .40)*TAU/n) for i in range(n)]
    def f(a):
        k = 0.
        for c, h, w in D: d = math.remainder(a-c, TAU)/w; k = max(k, h*math.exp(-d*d*1.4))
        return z0-amp*(k+wave*.5*S(2*a+seed)-.25)
    return f
def pour(p, J, loc, edge, mat=MAIN, team=0., top=None, segs=44, fn=None, off=.024, rows=6, sub=4, thin_top=True):
    """沿器身浇一层釉：下缘按 edge(a) 垂流、积成厚边；釉厚写进 pool 属性。"""
    pr = K._catmull(J, sub); zs = np.array([q[1] for q in pr]); rs = np.array([q[0] for q in pr]); zt = top or float(zs.max()); V = []; F = []; A = []; L = []
    for i in range(segs):
        a = TAU*i/segs; e = min(zt-.12, max(float(zs.min())+.02, edge(a))); L.append([(e-.004, -.004, .80), (e+.018, off*1.5, .98), (e+.065, off*1.25, .86)]+[(lerp(e+.13, zt, (j/rows)**.9), off if j < rows else off*.5, lerp(.62, .50, j/rows) if j < rows or not thin_top or top else .34) for j in range(rows+1)])
    n = len(L[0])
    for j in range(n):
        for i in range(segs):
            a = TAU*i/segs; z, o, k = L[i][j]; r = float(np.interp(z, zs, rs)); r, h = fn(a, 0, r, z) if fn else (r, z); r += o; V.append((C(a)*r, S(a)*r, h)); A.append(k)
    for j in range(n-1):
        for i in range(segs): F.append((j*segs+i, j*segs+(i+1) % segs, (j+1)*segs+(i+1) % segs, (j+1)*segs+i))
    m = mesh(V, F); at = m.attributes.new('pool', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.array(A, 'f4')); p.add(xf(m, loc), mat, team)
def body(p, J, segs, fn, loc, foot, crowns=(), mat=MAIN, seed=1, rows=7):
    """器身：露胎足 + 主釉垂流 + 若干层罩釉。foot/crowns=(z0, amp, n[, mat, team, top])。"""
    z0, amp, n = foot[:3]; pr = K._catmull(J, 3); zc = z0+amp*.45; q = [c for c in pr if c[1] < zc]; q.append((float(np.interp(zc, [c[1] for c in pr], [c[0] for c in pr])), zc)); p.add(xf(rev(q, max(20, int(segs*.7)), 1, fn, cap=False), loc), CLAY)
    pour(p, J, loc, drips(z0, amp, n, seed), mat, 0., None, segs, fn, .022, rows, thin_top=False)
    for k, c in enumerate(crowns): pour(p, J, loc, drips(c[0], c[1], c[2], seed+7+k), c[3] if len(c) > 3 else SECOND, c[4] if len(c) > 4 else 0., c[5] if len(c) > 5 else None, segs, fn, .045+.012*k, 5)
def wet(m, k=.80):
    """深水：釉厚拉满，读作一汪水。"""
    at = m.attributes.new('pool', 'FLOAT', 'POINT') if 'pool' not in m.attributes else m.attributes['pool']; at.data.foreach_set('value', np.full(len(m.vertices), k, 'f4')); return m
def stones(p, pts, r=.15, z=0., h=.045, seed=0, mats=(SECOND, CLAY, SECOND)):
    """汀步：一块块不规整的陶板。"""
    rng = random.Random(seed)
    for i, (x, y) in enumerate(pts):
        q = r*rng.uniform(.82, 1.15); ph = rng.uniform(0, 6); f = lambda a, t, s_, h_: (s_*(1+.10*S(2*a+ph)+.07*S(3*a-ph)), h_)
        p.add(xf(rev([(q*1.02, 0), (q, h*.8), (q*.92, h), (0, h*1.05)], 9, 1, f, cap=False), (x, y, z)), mats[i % len(mats)])
def shallow(p, hx, hy, z, r, rings=(), seed=0):
    """浅水院：盘内一层水，涟漪以月白细线勾出。rings=[(x, y, r)...]。"""
    p.add(wet(flat(hx, hy, z+.02, r, 4, 4), .75), MAIN)
    for x, y, q in rings:
        W = [(x+C(TAU*k/20)*q, y+S(TAU*k/20)*q, z+.024) for k in range(20)]; ok = [abs(c[0]) < hx-.07 and abs(c[1]) < hy-.07 and (abs(c[0]) < hx-r*.5 or abs(c[1]) < hy-r*.5) for c in W]; best = []
        for k0 in range(20):
            run = []
            for k in range(k0, k0+16):
                if not ok[k % 20]: break
                run.append(W[k % 20])
            if len(run) > len(best): best = run
        if len(best) > 3: p.add(tube(best, [.004]+[.013]*(len(best)-2)+[.004], segs=4, sub=1, flat=.6), SECOND)
def ribs(p, path, n, loc=(0, 0, 0), a0=0., fn=None, r=.032, mat=MAIN, team=0., tip=SECOND, segs=5, sub=1, lift=.012):
    """筒瓦垄：沿屋面剖面 path=[(r, z)...]（自檐到脊）铺 n 道，檐口有瓦当。"""
    P = K._catmull(path, sub) if sub > 1 else path
    for i in range(n):
        a = a0+TAU*i/n; Q = []
        for j, (q, z) in enumerate(P): q, z = fn(a, 0, q, z) if fn else (q, z); Q.append((C(a)*q, S(a)*q, z+lift))
        p.add(xf(tube(Q, [r*(1-.45*j/(len(Q)-1)) for j in range(len(Q))], segs=segs, sub=1), loc), mat, team(i) if callable(team) else team)
        if tip is not None: x, y, z = Q[0]; p.add(xf(rot_to(lathe([(r*1.45, 0), (r*1.35, r*.7), (0, r*.9)], segs=7, sub=1), (C(a), S(a), .12), (x, y, z)), loc), tip)
def puddles(p, n, area, z, seed=0, keep=None, r=(.07, .20)):
    """地上溅落的釉渍。"""
    rng = random.Random(seed)
    for i in range(n):
        x, y = rng.uniform(-1, 1)*area[0], rng.uniform(-1, 1)*area[1]; q = rng.uniform(*r); ph = rng.uniform(0, 6)
        if keep and not keep(x, y): continue
        R_ = [q*(1+.28*S(2*a+ph)+.16*S(5*a+ph*2)) for a in [TAU*k/11 for k in range(11)]]
        p.add(mesh([(x, y, z+.016)]+[(x+C(TAU*k/11)*R_[k], y+S(TAU*k/11)*R_[k], z+.004) for k in range(11)], [(0, 1+k, 1+(k+1) % 11) for k in range(11)]), rng.choice((MAIN, SECOND, MAIN)))
def net(p, a, b, c, d, nu=7, nv=5, sag=.12, r=.010, floats=5, team=1.):
    """晾着的渔网：四角 a-b（上缘） d-c（下缘），上缘一串陶浮子。"""
    a, b, c, d = map(Vector, (a, b, c, d)); P = lambda u, v: a.lerp(b, u).lerp(d.lerp(c, u), v)-Vector((0, 0, sag*S(PI*u)*(1-.4*v)))
    for i in range(nu+1): p.add(tube([P(i/nu, v) for v in (0, .33, .67, 1)], r, segs=3, sub=1), CLOTH)
    for j in range(nv+1): p.add(tube([P(u, j/nv) for u in (0, .25, .5, .75, 1)], r*(1.8 if j in (0, nv) else 1), segs=3, sub=1), CLOTH)
    for i in range(floats): p.add(xf(K.lathe([(0, -.055), (.045, -.02), (.045, .02), (0, .055)], segs=6, sub=1), P((i+.5)/floats, 0)), CLAY if i % 2 else MAIN, team if i % 2 == 0 else 0.)
def boards(p, hx, hy, z, r, n=9, seed=0):
    """浮台木板面：一条条略有错落的旧板。"""
    rng = random.Random(seed); w = 2*hy/n
    for i in range(n):
        y = -hy+w*(i+.5); e = abs(y)+w*.5-(hy-r); L = hx-(r-math.sqrt(max(0, r*r-e*e)) if e > 0 else 0)-.01; cut = rng.uniform(-.5, .5)*L
        for x0, x1 in ((-L, cut-.012), (cut+.012, L)): p.add(slab((x1-x0, w*.90, .04), 0., ((x0+x1)/2, y, z-.006+rng.uniform(0, .012))), WOOD)
# ---------- 小器物（沿 Z，底在原点） ----------
def bowl(r=.1, h=None, n=10): h = h or r*.75; return lathe([(r*.42, 0), (r*.4, h*.12), (r*.85, h*.62), (r*1.04, h), (r*.94, h), (r*.6, h*.4), (0, h*.22)], segs=n, sub=1)
def cup(r=.07, h=.12, n=8): return lathe([(r*.6, 0), (r*.95, h*.4), (r*1.08, h), (r*.9, h), (0, h*.3)], segs=n, sub=1)
def vase(h=.4, r=.1, n=10, neck=.35, lip=.62):
    return lathe([(r*.55, 0), (r*.62, h*.05), (r, h*.34), (r*.86, h*.52), (r*neck, h*.70), (r*neck*.9, h*.86), (r*lip, h), (r*lip*.7, h*.985), (0, h*.93)], segs=n, sub=1)
def meiping(h=.4, r=.12, n=10): return lathe([(r*.55, 0), (r*.6, h*.25), (r*.98, h*.66), (r*.9, h*.82), (r*.35, h*.90), (r*.45, h), (r*.25, h*.99), (0, h*.95)], segs=n, sub=1)
def jar(h=.4, r=.2, n=12): return lathe([(r*.62, 0), (r*.72, h*.06), (r, h*.5), (r*.86, h*.82), (r*.66, h*.92), (r*.76, h), (r*.62, h), (0, h*.72)], segs=n, sub=1)
def lidded(h=.4, r=.2, n=12):
    return [(lathe([(r*.6, 0), (r*.72, h*.05), (r, h*.42), (r*.88, h*.66), (r*.7, h*.72)], segs=n, sub=1), 0), (lathe([(r*.9, h*.70), (r*.92, h*.73), (r*.55, h*.85), (r*.12, h*.90), (r*.17, h*.97), (0, h)], segs=n, sub=1), 1)]
def ingot(l=.26, w=.17, h=.12): return slab((l, w, h), .018)            # 不子（泥砖）
def post(x, y, z0, z1, r=.045, n=6): return tube([(x, y, z0), (x, y, (z0+z1)/2), (x, y, z1)], [r*1.1, r, r*.9], segs=n, sub=1)
def beam(a, b, r=.04, n=6, sag=0.):
    a = Vector(a); b = Vector(b); return tube([a, (a+b)/2-Vector((0, 0, sag)), b], r, segs=n, sub=1 if not sag else 3)
def rope(a, b, sag=.12, r=.016, n=4, sub=3): return beam(a, b, r, n, sag) if sub == 3 else tube([a, ((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2-sag), b], r, segs=n, sub=sub)
def cloth(L, W, sag=.05, n=6, hem=.0, fold=.03, k=2):
    """垂挂的布：顶边沿 Y，从 z=0 垂到 -L，薄片闭合。"""
    V = []; F = []; c = 5
    for s in (0, 1):
        for j in range(n+1):
            t = j/n
            for i in range(c): v = 2*i/(c-1)-1; V.append((fold*S(v*PI*k+t*1.5)*(.3+t)+sag*S(PI*t)+(.012 if s else 0), v*W/2*(1-.10*S(PI*t)), -L*t-hem*abs(v)*t))
    o = (n+1)*c
    for j in range(n):
        for i in range(c-1): q = j*c+i; F += [(q, q+1, q+c+1, q+c), (o+q, o+q+c, o+q+c+1, o+q+1)]
        for i in (0, c-1): q = j*c+i; F.append((q, q+c, o+q+c, o+q))
    for j in (0, n):
        for i in range(c-1): q = j*c+i; F.append((q, o+q, o+q+1, q+1))
    return clean(V, F)
def awning(p, a, b, depth, drop, dirv, mat=CLOTH, team=1., n=7, sag=.10, scallop=.05):
    """遮棚：a-b 为高边，沿 dirv 伸出 depth、下落 drop。"""
    a, b = Vector(a), Vector(b); d = Vector(dirv).normalized(); V = []; F = []; m = 5
    for s in (0, 1):
        for i in range(n+1):
            q = a.lerp(b, i/n)
            for j in range(m+1):
                t = j/m; z = -drop*t-sag*S(PI*t)*(.6+.4*S(PI*i/n))-(scallop*(1 if i % 2 else 0) if j == m else 0); V.append(q+d*depth*t+Vector((0, 0, z-(.02 if s else 0))))
    c = m+1; o = (n+1)*c
    for i in range(n):
        for j in range(m): q = i*c+j; F += [(q, q+1, q+c+1, q+c), (o+q, o+q+c, o+q+c+1, o+q+1)]
        for j in (0, m): q = i*c+j; F.append((q, q+c, o+q+c, o+q))
    for i in (0, n):
        for j in range(m): q = i*c+j; F.append((q, o+q, o+q+1, q+1))
    p.add(clean(V, F), mat, team)

def rack(p, loc, ry, L, W, tiers, items, post_h=None, seed=0):
    """晾坯架：木柱、木板与一排排待烧的坯。items(k, i)->[(mesh, mat[, team])] 或 None；tiers=[z...]。"""
    x0, y0 = loc[:2]; z0 = loc[2]; M = lambda m: xf(m, loc, (0, 0, ry)); h = post_h or tiers[-1]+.12
    for sx in (-1, 1):
        for sy in (-1, 1): p.add(M(post(sx*(L/2-.05), sy*(W/2-.03), 0, h, .03, 5)), WOOD)
    rng = random.Random(seed)
    for k, z in enumerate(tiers):
        for sy in (-1, 1): p.add(M(slab((L, W*.42, .035), .0, (0, sy*W*.24, z))), WOOD)
        n = items(k, -1); 
        for i in range(n):
            it = items(k, i)
            if it is None: continue
            x = lerp(-L/2+L/n/2, L/2-L/n/2, i/(n-1) if n > 1 else .5)
            for q in it: p.add(M(xf(q[0], (x+rng.uniform(-.012, .012), rng.uniform(-.02, .02), z+.018), (0, 0, rng.uniform(0, 6)))), q[1], q[2] if len(q) > 2 else 0.)
def ladder(p, a, b, w=.26, n=5, r=.02):
    a, b = Vector(a), Vector(b); d = (b-a); s = Vector((-d.y, d.x, 0)); s = s.normalized()*w/2 if s.length > 1e-3 else Vector((0, w/2, 0))
    for k in (-1, 1): p.add(beam(a+s*k, b+s*k, r, 5), WOOD)
    for i in range(1, n+1): q = a.lerp(b, i/(n+1)); p.add(beam(q-s*1.1, q+s*1.1, r*.8, 4), WOOD)
def lantern(p, top, drop=.25, r=.09, lit=True):
    x, y, z = top; p.add(beam((x, y, z), (x, y, z-drop), .009, 4), CLOTH); z -= drop
    p.add(xf(lathe([(r*.5, z-r*2.0), (r*.95, z-r*1.5), (r, z-r*.8), (r*.5, z-r*.25)], segs=8, sub=1), (x, y, 0)), EMBER if lit else SECOND)
    p.add(xf(lathe([(r*.4, z-r*.35), (r*1.35, z-r*.55), (r*.6, z-.05*r), (0, z+r*.1)], segs=8, sub=1), (x, y, 0)), SECOND); p.add(xf(lathe([(0, z-r*2.15), (r*.6, z-r*2.1), (r*.62, z-r*1.9)], segs=8, sub=1), (x, y, 0)), SECOND)
def banner(p, base, h, L=.7, W=.34, dirv=(0, -1), pole=.028, team=1.):
    x, y, z = base; p.add(tube([(x, y, z), (x, y, z+h*.5), (x, y, z+h)], [pole*1.2, pole, pole*.7], segs=6, sub=1), WOOD); dx, dy = dirv; a = math.atan2(dy, dx)
    p.add(beam((x, y, z+h*.95), (x+dx*W*1.15, y+dy*W*1.15, z+h*.97), pole*.55, 4), WOOD); p.add(xf(cloth(L, W, fold=.035), (x+dx*W*.6, y+dy*W*.6, z+h*.955), (0, 0, a-PI/2)), CLOTH, team)
    p.add(xf(meiping(.16, .05, 7), (x, y, z+h)), SECOND)
def trough(pts, r=.12, segs=7, th=.022):
    """水槽：半剖的筒瓦沿路径连成。返回 (槽体, 水面)。"""
    V = []; F = []; W = []; G = []; P = [Vector(q) for q in pts]; c = segs+1
    for i, q in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]); d.z = 0; d.normalize(); s = Vector((-d.y, d.x, 0))
        for k, rr_ in ((0, r), (1, r-th)):
            for j in range(c): a = PI*j/segs; V.append(q+s*C(a)*rr_*(1.0)+Vector((0, 0, -S(a)*rr_)))
        W += [q+s*r*.86-Vector((0, 0, r*.36)), q-s*r*.86-Vector((0, 0, r*.36))]
    o = 2*c
    for i in range(len(P)-1):
        for j in range(segs): a = i*o+j; F += [(a, a+1, a+o+1, a+o), (a+c, a+c+o, a+c+o+1, a+c+1)]
        for j in (0, segs): a = i*o+j; F.append((a, a+o, a+c+o, a+c))
        G.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    for i in (0, len(P)-1):
        for j in range(segs): a = i*o+j; F.append((a, a+c, a+c+1, a+1))
    return clean(V, F), mesh(W, G)
def add_trough(p, pts, r=.12, segs=7, mat=SECOND, legs=None):
    a, w = trough(pts, r, segs); p.add(a, mat); p.add(w, MAIN)
    for q in legs or []: p.add(post(q[0], q[1], q[3] if len(q) > 3 else 0, q[2], .032, 5), WOOD)
def pool(r, z, n=24, rings=3): return lathe([(0, z)]+[(r*(i+1)/rings, z) for i in range(rings)], segs=n, sub=1)
def disc(r, z, n=24, rings=2): return mesh([(0, 0, z)]+[(C(TAU*i/n)*r*(k+1)/rings, S(TAU*i/n)*r*(k+1)/rings, z) for k in range(rings) for i in range(n)], [(0, 1+i, 1+(i+1) % n) for i in range(n)]+[(1+k*n+i, 1+(k+1)*n+i, 1+(k+1)*n+(i+1) % n, 1+k*n+(i+1) % n) for k in range(rings-1) for i in range(n)])
def _w(m, z0, amp=.034):
    """浪沿：盘口随形起伏。"""
    for v in m.vertices:
        if v.co.z > z0: v.co.z += amp*(S(v.co.x*8.2+1)+S(v.co.y*8.2+1))*.5+amp*.5
    return m
def wheel(r=.8, w=.3, n=8, cups=None, spokes=6):
    """水车：木轮辐，轮缘绑一圈陶罐。轴沿 Y，圆心在原点。返回 [(mesh, mat)]。"""
    out = []; ring = lambda y, q, s: xf(lathe([(q-.03, -.022), (q+.03, -.022), (q+.03, .022), (q-.03, .022), (q-.03, -.022)], segs=s, sub=1), (0, y, 0), (PI/2, 0, 0))
    for y in (-w/2, w/2):
        out.append((ring(y, r, n*2), WOOD))
        for i in range(spokes): a = TAU*i/spokes; out.append((beam((0, y, 0), (C(a)*r, y, S(a)*r), .022, 4), WOOD))
    for i in range(n):
        a = TAU*i/n; j = K.lathe([(.065, 0), (.076, .014), (.105, .12), (.09, .197), (.07, .22), (.08, .24), (.065, .24), (0, .17)], segs=8, sub=1) if cups is None else cups; d = (-S(a), 0, C(a)); out.append((rot_to(j, d, (C(a)*(r+.03)-d[0]*.11, 0, S(a)*(r+.03)-d[2]*.11)), SECOND if i % 2 else MAIN))
    out.append((xf(lathe([(0, -w*.8), (.06, -w*.8), (.075, 0), (.06, w*.8), (0, w*.8)], segs=8, sub=1), (0, 0, 0), (PI/2, 0, 0)), CLAY)); return out

# ---------- 台座 ----------
def rim_fn(n, amp, z0): return lambda a, t, r, z: (r*(1+amp*C(n*a)*max(0, min(1, (z-z0)*4))), z)
def base_tray(p, hx, hy, z=.34, r=.5, floor=SECOND, m=4, e=4, foot=CLAY, rimw=.10, team_rim=0.):
    """圈足承盘：露胎圈足、青釉弧壁、月白口沿，盘心略低。盘面高度 z。"""
    p.add(box(hx, hy, [(-.24, 0), (-.20, .0), (-.17, z*.30), (-.22, z*.36)], r, m, e, cap=False), foot)
    e = max(e, 9); p.add(_w(box(hx, hy, [(-.22, z*.34), (-.12, z*.55), (-.03, z*.86), (0, z*1.10)], r, m, e, cap=False), z*1.05), MAIN)
    p.add(_w(box(hx, hy, [(0, z*1.10), (-.015, z*1.22), (-rimw*.55, z*1.25), (-rimw, z*1.08), (-rimw-.02, z)], r, m, e, cap=False), z*1.05), SECOND, team_rim)
    p.add(flat(hx-rimw-.02, hy-rimw-.02, z, r-rimw-.02, m, 4), floor)
def flat(hx, hy, z, r, m=4, e=4):
    P = rr(hx, hy, r, m, e); n = len(P); V = [(0, 0, z)]+[(x*k, y*k, z) for k in (.4, .72, 1.) for x, y, _ in P]
    F = [(0, 1+i, 1+(i+1) % n) for i in range(n)]+[(1+k*n+i, 1+(k+1)*n+i, 1+(k+1)*n+(i+1) % n, 1+k*n+(i+1) % n) for k in (0, 1) for i in range(n)]; return mesh(V, F)
def float_tray(p, hx, hy, z=.62, r=.5, n=(3, 3), floor=SECOND, m=4, e=4):
    """浮盘：承盘下绑一圈封口的浮瓮，水涨船高。"""
    base_h = z-.30
    e = max(e, 8); p.add(_w(box(hx, hy, [(-.36, .16), (-.30, .16), (-.16, base_h-.02), (-.03, z*.96), (0, z+.03)], r, m, e, cap=False), z+.02), MAIN)
    p.add(_w(box(hx, hy, [(0, z+.03), (-.01, z+.075), (-.05, z+.085), (-.10, z+.03), (-.12, z)], r, m, e, cap=False), z+.02), SECOND)
    p.add(flat(hx-.12, hy-.12, z-.02 if floor == WOOD else z, r-.12, m, 3), CLAY if floor == WOOD else floor)
    if floor == WOOD: boards(p, hx-.13, hy-.13, z, max(.05, r-.12), max(6, round(hy*5)))
    body = lathe([(0, -.40), (.12, -.39), (.205, -.24), (.215, -.05), (.15, .10), (.085, .15), (.12, .20), (0, .21)], segs=10, sub=1); seal = lathe([(.125, .19), (.128, .22), (.05, .27), (0, .27)], segs=8, sub=1)
    k = 0
    for sx, sy, cnt, L in ((1, 0, n[1], hy), (-1, 0, n[1], hy), (0, 1, n[0], hx), (0, -1, n[0], hx)):
        for i in range(cnt):
            q = (i+.5)/cnt*2-1; q *= (L-.34); x = sx*(hx-.21) if sx else q; y = sy*(hy-.21) if sy else q; d = (sx, sy, .06)
            p.add(rot_to(body, d, (x, y, .225)), CLAY if k % 3 else SECOND); p.add(rot_to(seal, d, (x, y, .225)), CLOTH); k += 1
def steps(p, x, z, w=.8, n=3, y=0, run=.17, mat=SECOND, ang=0.):
    """踏步，自 (x,y) 向 +X 下降（ang 旋转）。"""
    for i in range(n): h = z*(n-i)/(n+1); p.add(xf(slab((run*1.25, w*(1+.07*i), h), .02, (run*(i+.5), 0, h/2)), (x, y, 0), (0, 0, ang)), mat)
def plank(p, a, b, w=.5, n=5):
    a, b = Vector(a), Vector(b); d = b-a; L = d.length; ry = -math.asin(d.z/L); rz = math.atan2(d.y, d.x)
    for i in range(n): q = a.lerp(b, (i+.5)/n); p.add(xf(slab((L/n*.9, w*(1+.06*S(i*7)), .04), .008), q, (0, ry, rz)), WOOD)
def opening(R0, z0, w, h, depth=.16, n=6, frame=.06):
    """器壁上的圆券门洞（面向 +X，贴在半径 R0 处）：返回 (券口, 洞底)。"""
    out = []; V = []; F = []; pts = [(-w/2, 0)]+[(-C(PI*i/n)*w/2, h-w/2+S(PI*i/n)*w/2) for i in range(n+1)]+[(w/2, 0)]; c = len(pts)
    prof = [(1, -.02), (1+frame*2/w, .0), (1+frame*2/w, .05), (1, .06), (.97, -.02), (.92, -depth)]
    for k, d in prof:
        for y, z in pts: V.append((R0+d, y*k, z0+(z*(1+(k-1)*.55) if z > 0 else 0)))
    for j in range(len(prof)-1):
        for i in range(c-1): F.append((j*c+i, j*c+i+1, (j+1)*c+i+1, (j+1)*c+i))
    f = clean(V, F); B = [(R0-depth*.9 if False else R0+.012, y*.97, z0+z*.98) for y, z in pts]; back = mesh(B, [tuple(range(c))]); return f, back

# ---------- 残基 ----------
def broken(profile, h, segs=22, sub=2, th=.09, seed=0, amp=.35, arc=None, scale=1., mat=MAIN, inner=None):
    """残器：剖面在 h 高附近断开，断口参差。返回 [(mesh, mat)]：外壁、内壁、露胎断面。"""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 5); pr = K._catmull(profile, sub); z0 = pr[0][1]
    raw = [h*(1+amp*(.5*S(TAU*i/segs+ph[0])+.35*S(3*TAU*i/segs+ph[1])))+h*amp*.55*(rng.random()-.5) for i in range(segs)]
    zs = np.array([p[1] for p in pr]); rs = np.array([p[0] for p in pr]); top = zs.max(); raw = [min(top, max(z0+.08, q)) for q in raw]; J = 7; Vo = []; Vi = []; Fo = []; Fi = []; Fe = []
    for i in range(segs):
        a = TAU*i/segs
        for j in range(J): z = lerp(z0, raw[i], j/(J-1)); r = float(np.interp(z, zs, rs)); Vo.append((C(a)*r, S(a)*r, z)); r2 = max(.02, r-th); Vi.append((C(a)*r2, S(a)*r2, z))
    for i in range(segs):
        k = (i+1) % segs
        for j in range(J-1): Fo.append((i*J+j, k*J+j, k*J+j+1, i*J+j+1)); Fi.append((i*J+j, i*J+j+1, k*J+j+1, k*J+j))
    E = []; 
    for i in range(segs): E += [Vector(Vo[i*J+J-1]), Vector(Vi[i*J+J-1])]
    for i in range(segs): k = (i+1) % segs; Fe.append((2*i, 2*k, 2*k+1, 2*i+1))
    mo = mesh(Vo, Fo); mi = mesh(Vi, Fi); me = mesh(E, Fe); return [(mo, mat), (mi, SECOND if inner is None else inner), (me, CLAY)]
def shard(r=.3, seed=0, curve=.12, th=.035, n=6):
    """一块弧面碎陶片。返回 [(釉面, main), (背与断口, clay)]。"""
    rng = random.Random(seed); A = [TAU*(i+rng.uniform(-.3, .3))/n for i in range(n)]; q = [r*rng.uniform(.6, 1.15) for _ in A]
    T = [(0, 0, curve*r*2)]+[(C(a)*k*.55, S(a)*k*.55, curve*r*2*.75) for a, k in zip(A, q)]+[(C(a)*k, S(a)*k, 0) for a, k in zip(A, q)]
    F = [(0, 1+i, 1+(i+1) % n) for i in range(n)]+[(1+i, 1+n+i, 1+n+(i+1) % n, 1+(i+1) % n) for i in range(n)]; top = mesh(T, F)
    B = [(x, y, z-th) for x, y, z in T]; o = len(B); G = [tuple(reversed(f)) for f in F]; V = B+T[1+n:]; G += [(1+n+i, 1+n+(i+1) % n, o+(i+1) % n, o+i) for i in range(n)]; return [(top, MAIN), (mesh(V, G), CLAY)]
def scatter(p, n, area, seed=0, r=(.10, .30), z=0., mats=(MAIN, MAIN, SECOND), keep=None, team=0.):
    rng = random.Random(seed)
    for i in range(n):
        x, y = rng.uniform(-area[0], area[0]), rng.uniform(-area[1], area[1])
        if keep and not keep(x, y): continue
        s = shard(rng.uniform(*r), seed*31+i, rng.uniform(.06, .22)); up = rng.random() < .65; rot = (rng.uniform(-.35, .35)+(0 if up else PI), rng.uniform(-.35, .35), rng.uniform(0, 6)); mt = rng.choice(mats)
        for m, k in s: p.add(xf(m, (x, y, z+rng.uniform(.03, .07)+(0 if up else .05)), rot), mt if k == MAIN else CLAY, team if (k == MAIN and rng.random() < .4) else 0.)
def rubble(p, n, area, seed=0, z=0., s=(.10, .22), mat=CLAY):
    rng = random.Random(seed)
    for i in range(n): q = rng.uniform(*s); p.add(slab((q*1.5, q, q*.7), .012, (rng.uniform(-area[0], area[0]), rng.uniform(-area[1], area[1]), z+q*.25), (rng.uniform(-.5, .5), rng.uniform(-.5, .5), rng.uniform(0, 6))), mat)

# ---------- 建筑骨架 ----------
def local_pool(m):
    """釉厚按每件器物自身的大小算：平缓处约 .5，口沿与棱线薄（露胎），凹处厚。整座建筑统一算会让小件全部露胎。"""
    n = len(m.vertices); co = np.zeros(n*3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.zeros(n*3); m.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    e = np.zeros(len(m.edges)*2, int); m.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); d = co[e[:, 1]]-co[e[:, 0]]; L = np.linalg.norm(d, axis=1)+1e-6; c = ((no[e[:, 1]]-no[e[:, 0]])*d).sum(1)/L**2
    q = np.zeros(n); k = np.zeros(n); [(np.add.at(q, e[:, i], c), np.add.at(k, e[:, i], 1)) for i in (0, 1)]; ext = min(1.2, float(np.sort(np.ptp(co, axis=0))[1])+.02); return np.clip(.50-.016*(q/np.maximum(k, 1)*ext-2.5), .33, .88)
class Bld(Model):
    """带浮动底座的建筑：根部件 base；float=True 时为每个片段补 *_float（涨潮漂浮时用）。build 时自动校正开口曲面的朝向。"""
    def __init__(s, id, float=False): super().__init__(id); s.floats = float; s.sockets = {}; s.base = s.part('base')
    def clips_with_float(s, amp=.035, tilt=.010):
        for n, (sec, pose, loop, ev) in list(s.clips.items()):
            k = max(1, round(sec/3.2)) if loop else 1
            def f(t, pose=pose, k=k, loop=loop):
                d = dict(pose(t)); a = TAU*t*k; e = 1 if loop else S(PI*t); q = d.get('base', {}); l0 = q.get('loc', (0, 0, 0)); r0 = q.get('rot', (0, 0, 0))
                d['base'] = dict(loc=(l0[0], l0[1], l0[2]+amp*S(a)*e), rot=(r0[0]+tilt*S(a+1.3)*e, r0[1]+(tilt*.8*C(a)*e if loop else 0), r0[2])); return d
            s.clip(n+'_float', sec, f, loop, ev)
    def orient(s, n=80):
        G = [(p, i) for p in s.parts for i in range(len(p.geo))]; V = []; F = []; own = []; opened = []
        for k, (p, i) in enumerate(G):
            m = p.geo[i][0]; o = len(V); V += [v.co.copy() for v in m.vertices]; F += [tuple(o+q for q in f.vertices) for f in m.polygons]; own += [k]*len(m.polygons)
            from collections import Counter
            c = Counter(tuple(sorted(e)) for f in m.polygons for e in f.edge_keys); opened.append(any(q == 1 for q in c.values()))
        bvh = BVHTree.FromPolygons(V, F); H = max(v.z for v in V); E = max(math.hypot(v.x, v.y) for v in V); fr = np.zeros(len(G)); bk = np.zeros(len(G)); L = E+H*.6
        for az in range(0, 360, 60):
            for el in (20, 55, 85):
                a, e = R(az+el), R(el); f = Vector((-C(e)*C(a), -C(e)*S(a), -S(e))); r = Vector((-S(a), C(a), 0)); u = f.cross(r); u = -u if u.z < 0 else u; c = Vector((0, 0, H/2))
                for i in range(n):
                    for j in range(n):
                        q = bvh.ray_cast(c+r*((2*i/n-1)*L)+u*((2*j/n-1)*L)-f*50, f)
                        if q[0] is None: continue
                        (fr if q[1].dot(f) < 0 else bk)[own[q[2]]] += 1
        s.flipped = 0; bad = 0
        for k, (p, i) in enumerate(G):
            if opened[k] and bk[k] > fr[k]: g = p.geo[i]; m = g[0].copy(); m.flip_normals(); p.geo[i] = (m, *g[1:]); s.flipped += 1; bad += fr[k]
            else: bad += bk[k]
        s.worst = sorted(((int(min(fr[k], bk[k]) if opened[k] else bk[k]), p.name, i, p.geo[i][1], opened[k]) for k, (p, i) in enumerate(G)), reverse=True)[:8]
        s.backface = bad/max(1, (fr+bk).sum()); s.geotris = sorted(((sum(len(f.vertices)-2 for f in p.geo[i][0].polygons), p.name, i, p.geo[i][1]) for p, i in G), reverse=True)
    def build(s):
        s.orient(); o = super().build(); me = o.data; col = np.zeros(len(me.vertices)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', col); col = col.reshape(-1, 4); k = 0
        for p in s.parts:
            for m, mat, tm in p.geo:
                n = len(m.vertices)
                if 'pool' in m.attributes: a = np.zeros(n, 'f4'); m.attributes['pool'].data.foreach_get('value', a); col[k:k+n, 3] = np.clip(a+(col[k:k+n, 3]-.5)*.35, 0, 1)
                else: col[k:k+n, 3] = local_pool(m)
                k += n
        me.color_attributes['Col'].data.foreach_set('color', col.ravel()); return o

# ---------- 检查 ----------
def preview_material(pal='xiting', team=(.90, .35, .05)):
    """照游戏 glaze.gdshaderinc 的青瓷一支近似：釉厚决定 露胎/薄/中/深 四段颜色，流淌噪声，队色硬边。"""
    m = K.preview_material(pal, team); T = m.node_tree; N = T.nodes; L = T.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); at = next(n for n in N if n.type == 'VERTEX_COLOR'); sp = next(n for n in N if n.type == 'SEPARATE_COLOR')
    def M(op, a, b, c=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    def mix(f, a, b, mode='MIX'):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; q = [i for i in n.inputs if i.type == 'RGBA']; L.new(f, n.inputs[0]) if not isinstance(f, float) else setattr(n.inputs[0], 'default_value', f)
        for i, v in zip(q, (a, b)): L.new(v, i) if not isinstance(v, tuple) else setattr(i, 'default_value', (*v, 1))
        return next(o for o in n.outputs if o.type == 'RGBA')
    geo = N.new('ShaderNodeNewGeometry'); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY'; L.new(geo.outputs['Position'], vm.inputs[0]); vm.inputs[1].default_value = (2.6, 2.6, .42); nz = N.new('ShaderNodeTexNoise'); L.new(vm.outputs[0], nz.inputs['Vector']); nz.inputs['Scale'].default_value = 1.; f = nz.outputs[0]
    thick = M('ADD', M('MULTIPLY_ADD', M('SUBTRACT', at.outputs[1], .5), 1.75, .46), M('ADD', M('MULTIPLY', M('SUBTRACT', f, .5), .55), M('MULTIPLY', M('SUBTRACT', .75, sp.outputs[0]), .22)))
    def ramp(E):
        r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) < len(E): e.new(.5)
        for i, (p, c) in enumerate(E): e[i].position = p; e[i].color = (*c, 1)
        L.new(thick, r.inputs[0]); return r.outputs[0]
    B = (.36, .17, .095); g0 = ramp([(0, B), (.13, (.60, .50, .32)), (.34, (.375, .585, .465)), (.52, (.375, .585, .465)), (.98, (.08, .245, .205))]); g1 = ramp([(0, B), (.13, (.70, .56, .40)), (.34, (.80, .815, .735)), (.52, (.80, .815, .735)), (.98, (.39, .54, .54))])
    old = bs.inputs['Base Color'].links[0].from_socket; idv = M('MULTIPLY', sp.outputs[2], 8.); gl = mix(M('GREATER_THAN', idv, .5), g0, g1); rt = ramp([(.35, tuple(1.08*q for q in team)), (.95, tuple(.58*q for q in team))]); tm = N.new('ShaderNodeMapRange'); tm.inputs[1].default_value = .44; tm.inputs[2].default_value = .56; L.new(sp.outputs[1], tm.inputs[0]); gl = mix(tm.outputs[0], gl, rt)
    [L.new(tm.outputs[0], l.to_socket) for l in list(sp.outputs[1].links) if l.to_node != tm]; ao = N.new('ShaderNodeCombineColor'); [L.new(sp.outputs[0], ao.inputs[i]) for i in range(3)]; gl = mix(.7, gl, ao.outputs[0], 'MULTIPLY'); L.new(mix(M('LESS_THAN', idv, 1.5), old, gl), bs.inputs['Base Color']); return m
def shot(models, path, az=35, elev=35, dist=None, lens=50, w=1100, h=760, samples=32, clip=None, times=(0,), team=(.90, .35, .05), gap=None, cols=None, mid_z=None, ground=(.30, .25, .19), labels=None, black=False, center=None):
    sc = bpy.context.scene; mat = preview_material('xiting', team); objs = []
    for o in list(sc.objects): o.hide_render = True
    if black: mat = bpy.data.materials.new('blk'); mat.use_nodes = True; N = mat.node_tree.nodes; N.clear(); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); o_ = N.new('ShaderNodeOutputMaterial'); mat.node_tree.links.new(e.outputs[0], o_.inputs[0])
    items = [(m, t) for m in models for t in times]; ext = max(math.hypot(v.co.x, v.co.y) for m in models for v in m.obj.data.vertices); hs = max(v.co.z for m in models for v in m.obj.data.vertices); gap = gap or ext*2.15; cols = cols or len(items); A = R(az); rx = Vector((-S(A), C(A), 0)); fw = Vector((-C(A), -S(A), 0)); rows = -(-len(items)//cols)
    for i, (m, t) in enumerate(items):
        me = m.pose_mesh(clip, t) if clip and clip in m.clips else m.obj.data.copy(); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = rx*((i % cols)-(cols-1)/2)*gap - fw*((i//cols)-(rows-1)/2)*gap; objs.append(o)
    pm = mesh([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True
    if black: N = g.node_tree.nodes; N.clear(); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.8, .8, .8, 1); o_ = N.new('ShaderNodeOutputMaterial'); g.node_tree.links.new(e.outputs[0], o_.inputs[0])
    else: bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (*ground, 1); bs.inputs['Roughness'].default_value = .5
    pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    mid = Vector(center) if center else Vector((0, 0, mid_z if mid_z is not None else hs*.40)); d = dist or max((cols-1)*gap+ext*2.1, (hs*C(R(elev))+2*ext*S(R(elev))*.9+(rows-1)*gap*S(R(elev)))*1.12*w/h)*lens/36; e = R(elev)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((C(e)*d*C(A), C(e)*d*S(A), S(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (R(48), 0, A+R(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 1 if black else samples; sc.cycles.use_denoising = not black; sc.cycles.max_bounces = 3; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard' if black else 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
def team_share(m, elev=55, azs=(-90, 0, 45, 90, 180), n=130):
    """俯视可见面积中的队伍色占比：从 55 度俯角投射网格光线实测。"""
    me = m.obj.data; bvh = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(f.vertices) for f in me.polygons]); col = np.zeros(len(me.vertices)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', col); T = col.reshape(-1, 4)[:, 1]; H = max(v.co.z for v in me.vertices); E = max(math.hypot(v.co.x, v.co.y) for v in me.vertices); res = []
    for az in azs:
        a, e = R(az), R(elev); f = Vector((-C(e)*C(a), -C(e)*S(a), -S(e))); r = Vector((-S(a), C(a), 0)); u = r.cross(f)*1; u = -u if u.z < 0 else u; c = Vector((0, 0, H/2)); L = E+H; hit = tm = 0
        for i in range(n):
            for j in range(n):
                o = c+r*((2*i/n-1)*L)+u*((2*j/n-1)*L)-f*50; q = bvh.ray_cast(o, f)
                if q[0] is None: continue
                hit += 1; p = me.polygons[q[2]]; tm += float(np.mean([T[v] for v in p.vertices]))
        res.append(tm/max(hit, 1))
    return float(np.mean(res)), res
def report(m):
    V = np.array([v.co for v in m.obj.data.vertices]); ts, lst = team_share(m); return dict(id=m.id, tris=m.tris, parts=len(m.parts), verts=len(V), x=[round(float(V[:, 0].min()), 2), round(float(V[:, 0].max()), 2)], y=[round(float(V[:, 1].min()), 2), round(float(V[:, 1].max()), 2)], h=round(float(V[:, 2].max()), 2), back=round(m.backface, 4), team=round(ts, 3), team_az=[round(q, 2) for q in lst], clips={k: v[0] for k, v in m.clips.items()})
