"""43 号扩展：在 ceramic_kit 之上补充自适应拉坯、贴花叶片、施釉线、两段肢体逆解、步态和关键帧。"""
import sys; sys.path.insert(0, 'tools/art')
from ceramic_kit import *
import ceramic_kit as ck
PI = math.pi; TAU = 2*PI
V3 = lambda *a: np.array(a, float)

# ---------- 造型 ----------
def _spline(P, n=14):
    """向心 Catmull-Rom，密采样；不会像均匀参数那样在密集控制点处打圈。"""
    P = [np.array(p, float) for p in P]
    if len(P) == 2: return [P[0]+(P[1]-P[0])*k/n for k in range(n+1)]
    P = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]; t0 = 0; t1 = t0+max(np.linalg.norm(b-a), 1e-6)**.5; t2 = t1+max(np.linalg.norm(c-b), 1e-6)**.5; t3 = t2+max(np.linalg.norm(d-c), 1e-6)**.5
        for k in range(n):
            t = t1+(t2-t1)*k/n
            A1 = (t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b; A2 = (t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c; A3 = (t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            B1 = (t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2; B2 = (t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3; out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    out.append(P[-2]); return out

def _dp(Q, tol):
    keep = [0, len(Q)-1]; st = [(0, len(Q)-1)]
    while st:
        a, b = st.pop()
        if b-a < 2: continue
        d = Q[b]-Q[a]; L = np.linalg.norm(d)+1e-9; best, bi = 0, -1
        for i in range(a+1, b):
            w = Q[i]-Q[a]; e = abs(d[0]*w[1]-d[1]*w[0])/L if L > 1e-6 else np.linalg.norm(w)
            if e > best: best, bi = e, i
        if best > tol: keep.append(bi); st += [(a, bi), (bi, b)]
    return sorted(keep)

def curve(pts, tol=.0022, cuts=()):
    """pts: (r, z) 或 (r, z, 1) 表示硬折角。返回精简后的轮廓；cuts 是需要插入双行的高度（只切第一次穿过处）。"""
    runs = [[]]
    for p in pts:
        runs[-1].append(p[:2])
        if len(p) > 2 and p[2] and len(runs[-1]) > 1: runs.append([p[:2]])
    if len(runs[-1]) < 2: runs.pop()
    out = []
    for r in runs:
        Q = _spline(r); Q = [np.array((max(0., q[0]), q[1])) for q in Q]; k = _dp(Q, tol); q = [Q[i] for i in k]; out += q if not out else q[1:]
    for c in cuts:
        for i in range(len(out)-1):
            a, b = out[i], out[i+1]
            if (a[1]-c)*(b[1]-c) < 0:
                f = (c-a[1])/(b[1]-a[1]); e = min(.003/abs(b[1]-a[1]), .3*f, .3*(1-f)); out[i+1:i+1] = [a+(b-a)*(f-e), a+(b-a)*(f+e)]; break
    return out

def throw(pts, segs=24, tol=.0022, cuts=(), mod=None, wobble=.008, seed=0, squash=1., center=(0, 0), cap=True):
    """拉坯。cap=False 时两端敞开（器口、圈条、唇边都要敞开，否则会被盖成一张圆片）。mod(a, z, r, k) -> (r, z) 可做刻花、施釉线。闭合处收成一点，法线始终朝外。"""
    pr = curve(pts, tol, cuts); rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 4); V = []; F = []; rows = []
    for j, (r, z) in enumerate(pr):
        if r < 1e-3: rows.append([len(V)]*segs); V.append((center[0], center[1], z)); continue
        row = []
        for i in range(segs):
            a = TAU*i/segs; rr, zz = (mod(a, z, r, j/(len(pr)-1)) if mod else (r, z)); rr *= 1+wobble*(math.sin(2*a+ph[0]+z*3)*.6+math.sin(3*a+ph[1]-z*4)*.4)
            row.append(len(V)); V.append((center[0]+math.cos(a)*rr, center[1]+math.sin(a)*rr*squash, zz))
        rows.append(row)
    for A, B in zip(rows, rows[1:]):
        for i in range(segs):
            q = [A[i], A[(i+1) % segs], B[(i+1) % segs], B[i]]; q = [x for k, x in enumerate(q) if x != q[k-1]]
            if len(q) > 2: F.append(tuple(q))
    for row, rev in ((rows[0], 1), (rows[-1], 0)):
        if cap and row[0] != row[1]: F.append(tuple(row[::-1] if rev else row))
    return mesh(V, F)

def radius_at(pts, z):
    pr = curve(pts, .0008)
    for a, b in zip(pr, pr[1:]):
        if a[1] <= z <= b[1] and b[1] > a[1]: return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])
    return pr[-1][0]

def leaf(path, widths, normals, camber=0., thick=.012, nu=4, rib=0., edge=.0, sub=3, side=None):
    """贴花叶片（莲瓣、羽毛、矛刃、飘带）。path 中心线，widths 半宽，normals 单个或逐点外法线，camber 横向弧度，rib 中脊。"""
    P = [np.array(p, float) for p in path]; m = len(P); N = normals if hasattr(normals[0], '__len__') else [normals]*m; W = widths if hasattr(widths, '__len__') else [widths]*m
    Q = [np.concatenate([P[i], [W[i]], np.array(N[i], float)]) for i in range(m)]; D = _spline(Q, sub); V = []; F = []; rows = []; n = len(D)
    for i, q in enumerate(D):
        c, w, nn = q[:3], max(q[3], 0), q[4:]; t = D[min(i+1, n-1)][:3]-D[max(i-1, 0)][:3]; t /= np.linalg.norm(t)+1e-9
        nn = nn-t*np.dot(nn, t); nn /= np.linalg.norm(nn)+1e-9; s = np.cross(nn, t); fr = []; bk = []
        if w < 1e-3: fr = bk = [len(V)]*(nu+1); V.append(c)
        else:
            for j in range(nu+1):
                u = 2*j/nu-1; p = c+s*w*u+nn*(camber*w*(1-u*u)+rib*(1-abs(u))); fr.append(len(V)); V.append(p)
            for j in range(nu+1):
                if j in (0, nu) and edge <= 0: bk.append(fr[j]); continue
                u = 2*j/nu-1; k = edge if j in (0, nu) else thick; bk.append(len(V)); V.append(V[fr[j]]-nn*k)
        rows.append((fr, bk))
    def quad(a, b, c, d):
        q = [a, b, c, d]; q = [x for k, x in enumerate(q) if x != q[k-1]]
        if len(set(q)) > 2: F.append(tuple(q))
    for (f0, b0), (f1, b1) in zip(rows, rows[1:]):
        for j in range(nu): quad(f0[j], f1[j], f1[j+1], f0[j+1]); quad(b0[j+1], b1[j+1], b1[j], b0[j])
        if edge > 0: quad(b0[0], b1[0], f1[0], f0[0]); quad(f0[nu], f1[nu], b1[nu], b0[nu])
    for (f, b), rev in ((rows[0], 0), (rows[-1], 1)):
        if f[0] != f[1]:
            for j in range(nu): quad(*((f[j], f[j+1], b[j+1], b[j]) if not rev else (f[j+1], f[j], b[j], b[j+1])))
    return mesh(V, F)

def petals(n, zs, rs, ws, a0=0., arc=TAU, thick=.012, nu=4, rib=.006, sub=3, camber=None, center=(0, 0), only=None):
    """绕器身一圈的莲瓣；zs 高度、rs 半径、ws 半宽。"""
    out = []
    for k in range(n):
        if only and k not in only: continue
        a = a0+arc*k/n; d = V3(math.cos(a), math.sin(a), 0); path = [d*r+V3(center[0], center[1], z) for r, z in zip(rs, zs)]; nr = []
        for i in range(len(zs)):
            j0, j1 = max(i-1, 0), min(i+1, len(zs)-1); dr, dz = rs[j1]-rs[j0], zs[j1]-zs[j0]; q = d*(-dz)+V3(0, 0, dr); q /= np.linalg.norm(q)+1e-9; q = q if (dz < 0) else -q; nr.append(q)
        cam = camber if camber is not None else max(ws)/(2*max(rs))
        out.append(leaf(path, ws, nr, cam, thick, nu, rib, 0, sub))
    return join(out)

def join(ms):
    V, F = [], []
    for m in ms:
        o = len(V); V += [tuple(v.co) for v in m.vertices]; F += [tuple(o+i for i in f.vertices) for f in m.polygons]
    return mesh(V, F)

def align(m, p0, p1, up=(0, 1, 0)):
    """把沿 +Z 的器形搬到 p0→p1 方向；up 指定器形的 +Y 朝向。"""
    p0, p1 = V3(*p0), V3(*p1); z = p1-p0; z /= np.linalg.norm(z); y = V3(*up); y = y-z*np.dot(y, z); y /= np.linalg.norm(y); x = np.cross(y, z)
    M = Matrix([[x[0], y[0], z[0], p0[0]], [x[1], y[1], z[1], p0[1]], [x[2], y[2], z[2], p0[2]], [0, 0, 0, 1]]); m = m.copy(); m.transform(M); return m

def limb(p0, p1, prof, segs=10, squash=1., up=(0, 1, 0), tol=.003, seed=0):
    """肢体也是小瓶：prof=[(r, 0..1), ...]，沿骨骼方向。"""
    L = float(np.linalg.norm(V3(*p1)-V3(*p0))); return align(throw([(q[0], q[1]*L, *q[2:]) for q in prof], segs, tol, wobble=.0, squash=squash, seed=seed), p0, p1, up)

def shoe(x, y, L=.25, W=.055, H=.075, curl=.05, segs=10, back=.075):
    """捏塑翘头履：一条横躺的泥坯，底压平，头上翘。"""
    st = [(-back, .55, .55, 0), (-back*.75, .85, .9, 0), (0, .95, 1.0, 0), (L*.32, 1., .72, 0), (L*.50, .92, .52, .004), (L*.64, .62, .40, .018), (L-back, .18, .20, curl)]
    V, F = [], []; n = len(st)
    for sx, w, h, lift in st:
        for i in range(segs):
            a = TAU*i/segs; c, s = math.cos(a), math.sin(a); V.append((x+sx, y+c*W*w, max(0, s)*H*h+lift+(.0 if s < 0 else 0)+max(0, -s)*0))
    for j in range(n-1):
        for i in range(segs): F.append((j*segs+i, (j+1)*segs+i, (j+1)*segs+(i+1) % segs, j*segs+(i+1) % segs))
    F.append(tuple(range(segs))); F.append(tuple((n-1)*segs+i for i in range(segs))[::-1])
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=5e-4); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=5e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def fist(p, r=.05, d=(1, 0, 0)):
    """捏出来的手：略扁的泥团加一截拇指。"""
    k = join([xf(throw([(0, -1), (.72, -.72), (1, 0), (.72, .72), (0, 1)], 8, .04, wobble=.05), scale=(r*1.05, r*.85, r)), tube([(r*.2, -r*.5, -r*.1), (r*.9, -r*.35, r*.35), (r*1.05, r*.25, r*.3)], [r*.38, r*.40, r*.28], 5, 2)]); return xf(k, p)

def drip(z0, amp, h, n=5, seed=0):
    """施釉线：釉水流淌停住的边缘。配合 radius_at 使用。返回 d(a)。"""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 4)
    return lambda a: amp*(.5*math.sin(n*a+ph[0])+.3*math.sin((n+2)*a+ph[1])+.35*math.sin(2*a+ph[2]))

def glazed(pts, z0, amp, segs=28, h=.12, thick=.006, n=5, seed=0, tol=.0025, cuts=(), extra=None, wobble=.008):
    """胎上罩一层釉：返回 (露胎的下半, 釉层)。釉层下缘按 drip 起伏并有积釉厚度。"""
    d = drip(z0, amp, h, n, seed); lo = [p for p in pts if p[1] < z0]; hi = [p for p in pts if p[1] > z0+.001]; rz = radius_at(pts, z0)
    def mod(a, z, r, k):
        if z < z0+h and k < .9:
            f = 1-max(0, (z-z0)/h); zz = z+d(a)*f; rr = radius_at(pts, min(max(zz, pts[0][1]+1e-3), z0+h)); return rr+(r-radius_at(pts, max(z, z0))), zz
        return extra(a, z, r, k) if extra else (r, z)
    zt = z0+amp+.02; low = throw(lo+[(rz, z0)]+[(radius_at(pts, zt), zt)], segs, tol, wobble=wobble, seed=seed)
    up = throw([(rz-.004, z0-.001), (rz+thick*1.2, z0+.004), (radius_at(pts, z0+.02)+thick*.9, z0+.02)]+[(p[0]+(thick*.4 if i < 2 else 0), *p[1:]) for i, p in enumerate(hi) if p[1] > z0+.03 or i > 3], segs, tol, cuts, mod, wobble, seed)
    return low, up

# ---------- 姿态 ----------
def T(v): return Matrix.Translation(Vector(v))
def Rm(rx=0, ry=0, rz=0): return Euler((rx, ry, rz)).to_matrix().to_4x4()
def about(p, rx=0, ry=0, rz=0, loc=(0, 0, 0)): return T(Vector(p)+Vector(loc)) @ Rm(rx, ry, rz) @ T(-Vector(p))
def _frame(a, b, pole):
    x = (Vector(b)-Vector(a)).normalized(); z = x.cross(Vector(pole)).normalized(); y = z.cross(x); return Matrix((x, y, z)).transposed()
def aim(p0, d0, u0, p1, d1, u1):
    """把以 p0 为原点、主轴 d0、副轴 u0 的刚体摆到 p1、d1、u1。"""
    A = _frame((0, 0, 0), d0, u0); B = _frame((0, 0, 0), d1, u1); return T(p1) @ (B @ A.transposed()).to_4x4() @ T(-Vector(p0))

class Limb2:
    err = 0.
    def __init__(s, up, lo, S, E, W, pole): s.up, s.lo, s.S, s.E, s.W, s.pole = up, lo, Vector(S), Vector(E), Vector(W), Vector(pole); s.l1 = (s.E-s.S).length; s.l2 = (s.W-s.E).length
    def solve(s, S, W, pole, out):
        S, W, pole = Vector(S), Vector(W), Vector(pole); d = W-S; L = d.length; m = (s.l1+s.l2)*.9985
        if L > m: Limb2.err = max(Limb2.err, L-m); W = S+d*(m/L); d = W-S; L = m
        L = max(L, abs(s.l1-s.l2)*1.01+1e-4); x = d.normalized(); a = (s.l1**2-s.l2**2+L*L)/(2*L); h = math.sqrt(max(0, s.l1**2-a*a)); y = (pole-x*pole.dot(x)).normalized(); E = S+x*a+y*h
        out[s.up] = T(S) @ (_frame(S, E, y) @ _frame(s.S, s.E, s.pole).transposed()).to_4x4() @ T(-s.S)
        out[s.lo] = T(E) @ (_frame(E, W, y) @ _frame(s.E, s.W, s.pole).transposed()).to_4x4() @ T(-s.E); return W, out[s.lo]

def to_pose(m, W):
    out = {}
    for p in m.parts:
        M = W.get(p.name)
        if M is None: continue
        q = M @ p.pivot; k = M.to_scale(); d = dict(loc=tuple(q-p.pivot), rot=tuple(M.to_euler()))
        if abs(k[0]-1) > 1e-3: d['scale'] = tuple(k)
        out[p.name] = d
    return out

def gait(ph, v, Tc, duty, lift, ft=.14, hl=.06, h=.08, off=0., toe=.75, strike=.22, kick=.35):
    """一只脚在身体坐标里的轨迹；支撑期以 -v 匀速后退，所以在世界里不滑。返回 (脚踝 x, z, 俯仰)。"""
    ph %= 1.; A = v*Tc*duty/2
    def st(s):
        c = off+A-2*A*s
        if s < .18: th = -strike*(1-s/.18); px, k = c-hl, hl
        else: th = toe*max(0, (s-.55)/.45)**1.6; px, k = c+ft, -ft
        return px+math.cos(th)*k+math.sin(th)*h, -math.sin(th)*k+math.cos(th)*h, th
    if ph < duty: return st(ph/duty)
    u = (ph-duty)/(1-duty); a = st(1.); b = st(0.); sv = -v*Tc*(1-duty)*.6; h00 = 2*u**3-3*u*u+1; h10 = u**3-2*u*u+u; h01 = 1-h00; h11 = u**3-u*u
    x = h00*a[0]+h10*sv+h01*b[0]+h11*sv; w = u**(.63/ (kick+.28)); z = h00*a[1]+h01*b[1]+lift*math.sin(PI*w)**1.25
    th = a[2]*(1-u)**2+.5*math.sin(PI*min(1, u*1.5))*(1 if u < .67 else 0)+b[2]*max(0, (u-.45)/.55)**1.5; return x, z, th

_E = dict(l=lambda t: t, io=lambda t: t*t*(3-2*t), i=lambda t: t*t, o=lambda t: 1-(1-t)**2, i3=lambda t: t**3, o3=lambda t: 1-(1-t)**3, back=lambda t: 1+2.2*(t-1)**3+1.2*(t-1)**2)
def K(t, *keys):
    """K(t, (t0, v0), (t1, v1, 'io'), ...)：到达每个键所用的缓动写在该键上。"""
    if t <= keys[0][0]: return np.array(keys[0][1], float)
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]: f = _E[b[2] if len(b) > 2 else 'io']((t-a[0])/(b[0]-a[0])); return np.array(a[1], float)*(1-f)+np.array(b[1], float)*f
    return np.array(keys[-1][1], float)

# ---------- 检查 ----------
def posed(m, clip=None, t=0.):
    me = m.pose_mesh(clip, t) if clip else m.obj.data; V = np.array([v.co for v in me.vertices]); me.calc_loop_triangles(); Tn = np.array([tuple(x.vertices) for x in me.loop_triangles])
    C = np.zeros(len(V)*4); m.obj.data.color_attributes['Col'].data.foreach_get('color', C); return V, Tn, C.reshape(-1, 4)
def raster(V, F, C, yaw, pitch, px):
    """正交光栅化，返回 (深度, 顶点色插值)。px 每米像素。"""
    c, s = math.cos(yaw), math.sin(yaw); X = V[:, 0]*c-V[:, 1]*s; Y = V[:, 0]*s+V[:, 1]*c; Z = V[:, 2]; sp, cp = math.sin(pitch), math.cos(pitch)
    sx = Y*px; sy = (Z*cp-X*sp)*px; dep = X*cp+Z*sp; sx -= sx.min()-1; sy = sy.max()-sy+1; w, h = int(sx.max())+3, int(sy.max())+3; D = np.full((h, w), -1e9); I = np.zeros((h, w, C.shape[1]))
    for t in F:
        x, y = sx[t], sy[t]; x0, x1 = int(math.ceil(x.min()-.5)), int(math.floor(x.max()-.5)); y0, y1 = int(math.ceil(y.min()-.5)), int(math.floor(y.max()-.5))
        if x1 < x0 or y1 < y0: continue
        ar = (x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(ar) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(x0, x1+1)+.5, np.arange(y0, y1+1)+.5); b1 = ((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/ar; b2 = ((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/ar; b0 = 1-b1-b2
        d = b0*dep[t[0]]+b1*dep[t[1]]+b2*dep[t[2]]; ok = (b0 >= -1e-6) & (b1 >= -1e-6) & (b2 >= -1e-6) & (d > D[y0:y1+1, x0:x1+1])
        if ok.any(): D[y0:y1+1, x0:x1+1][ok] = d[ok]; I[y0:y1+1, x0:x1+1][ok] = (b0[..., None]*C[t[0]]+b1[..., None]*C[t[1]]+b2[..., None]*C[t[2]])[ok]
    return D, I
def team_share(m, clip='idle'):
    V, F, C = posed(m, clip, 0.); a = b = 0; r = []
    for k in range(8): D, I = raster(V, F, C, k*PI/4+.2, math.radians(55), 110); v = D > -1e8; r.append(I[..., 1][v].mean())
    return np.mean(r), min(r), max(r)

def shots(items, path, w=1400, h=760, samples=24, elev=28, az=-35, lens=60, dist=None, gap=None, look=None, pal='xiting', team=(.90, .35, .05), dx=0., ground=(.30, .25, .19)):
    """近景合图：items=[(model, clip, t), ...]，用 kit 的釉面近似材质。az 是模型相对镜头的朝向。"""
    sc = bpy.context.scene; mat = bpy.data.materials.get('glaze_'+pal+str(team)) or preview_material(pal, team); mat.name = 'glaze_'+pal+str(team); objs = []
    for o in sc.objects: o.hide_render = True
    if not gap: gap = 1.6
    y = -(len(items)-1)/2*gap; hm = 0
    for it in items:
        m, c, t = it[:3]; me = m.pose_mesh(c, t) if c else m.obj.data.copy(); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = (0, y, 0); o.rotation_euler = (0, 0, math.radians(it[3] if len(it) > 3 else az)); objs.append(o); y += gap; hm = max(hm, max(v.co.z for v in me.vertices))
    pm = mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (*ground, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    mid = Vector(look or (0, dx, hm*.46)); W = max(gap*len(items), hm*1.25*w/h); d = dist or W*lens/36; e = math.radians(elev)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((math.cos(e)*d, 0, math.sin(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    for en, col, rot, ang in ((3.8, (1, .86, .70), (48, 0, 35), .03),):
        sd = bpy.data.lights.new('s', 'SUN'); sd.energy = en; sd.angle = ang; sd.color = col; so = bpy.data.objects.new('s', sd); so.rotation_euler = tuple(math.radians(q) for q in rot); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
