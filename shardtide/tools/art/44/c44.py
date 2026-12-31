"""44 号自用的扩展：流釉、花瓣薄壳、三段腿反解、步态、量测与合影。只引用 ceramic_kit，不改它。"""
import sys, os, json, math
sys.path.insert(0, 'tools/art'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ceramic_kit import *
from ceramic_kit import _catmull
S, C, PI, TAU = math.sin, math.cos, math.pi, 2*math.pi
OUT = 'tools/art/out'; SHOT = 'tools/art/44/shots'

# ---------- 曲线 ----------
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ss(x): x = clamp(x); return x*x*(3-2*x)
def lerp(a, b, t): return a+(b-a)*t
def keys(t, *ks):
    """ks=(t, value[, ease]) ; ease: 's' smooth, 'o' ease-out (burst), 'i' ease-in, 'l' linear, 'b' overshoot. value scalar or tuple."""
    if t <= ks[0][0]: return ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t <= b[0]:
            u = (t-a[0])/(b[0]-a[0]+1e-9); e = b[2] if len(b) > 2 else 's'
            u = {'s': ss(u), 'l': u, 'o': 1-(1-u)**3, 'i': u**2.4, 'b': 1+2.2*(u-1)**3+1.2*(u-1)**2}[e]
            return tuple(lerp(p, q, u) for p, q in zip(a[1], b[1])) if hasattr(a[1], '__len__') else lerp(a[1], b[1], u)
    return ks[-1][1]
def ring(t, t0, freq, decay, amp):
    """瓷器磕碰后的细颤：t0 之后的衰减振荡"""
    return 0. if t < t0 else amp*math.exp(-decay*(t-t0))*S(TAU*freq*(t-t0))

# ---------- 造型 ----------
def grid(fn, nu, nv, wrap=False, caps=False):
    cols = nu if wrap else nu+1; V = [fn(i/nu, j/nv) for j in range(nv+1) for i in range(cols)]; F = []
    for j in range(nv):
        for i in range(nu): i2 = (i+1) % cols if wrap else i+1; F.append((j*cols+i, j*cols+i2, (j+1)*cols+i2, (j+1)*cols+i))
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-5)
    if caps: bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def shell(fn, nu, nv, thick, edge=.45):
    """薄壳：fn(u,v)->(x,y,z)，u、v 都在 0..1，两面加厚，边缘收薄（edge = 边缘厚度比例）。"""
    P = np.array([[fn(i/nu, j/nv) for i in range(nu+1)] for j in range(nv+1)], float)
    du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); N = np.cross(du, dv); L = np.linalg.norm(N, axis=2, keepdims=True)
    N = N/np.maximum(L, 1e-9)
    for j in (0, nv):
        k = 1 if j == 0 else nv-1; bad = L[j, :, 0] < 1e-9; N[j, bad] = N[k, bad]
    N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
    e = np.array([[edge+(1-edge)*min(1, 4*min(i/nu, 1-i/nu, (1-j/nv), 1.))**.6 for i in range(nu+1)] for j in range(nv+1)])[:, :, None]*thick/2
    A, B = P+N*e, P-N*e; w = nu+1; off = w*(nv+1); V = list(A.reshape(-1, 3))+list(B.reshape(-1, 3)); F = []
    for j in range(nv):
        for i in range(nu):
            a = j*w+i; F.append((a, a+1, a+w+1, a+w)); F.append((off+a, off+a+w, off+a+w+1, off+a+1))
    rim = [i for i in range(w)]+[j*w+nu for j in range(1, nv+1)]+[nv*w+i for i in range(nu-1, -1, -1)]+[j*w for j in range(nv-1, 0, -1)]
    for a, b in zip(rim, rim[1:]+rim[:1]): F.append((a, off+a, off+b, b))
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def drips(base, seed, n=7, long=.12, width=.16, wave=.012):
    """流釉下缘高度 z(a)：几道长短不一的泪痕"""
    r = np.random.default_rng(seed); A = np.sort(r.uniform(0, TAU, n)+0.); Ls = long*r.uniform(.25, 1., n); W = width*r.uniform(.7, 1.25, n); ph = r.uniform(0, 6, 2)
    def z(a):
        q = base+wave*S(3*a+ph[0])+wave*.7*S(5*a+ph[1])
        return q-max(l*math.exp(-(((a-c+PI) % TAU-PI)/w)**2) for c, l, w in zip(A, Ls, W))
    return z

def glaze_coat(profile, zedge, segs=32, rows=10, th=.010, top=None, squash=1., wobble=.008, seed=0, relief=None):
    """挂在胎上的厚釉：从 profile 顶端流到 zedge(a)，下缘积成圆珠。profile 必须自下而上单调。relief(a,z)->外凸量"""
    pr = _catmull(profile, 5); zs = np.array([p[1] for p in pr]); rs = np.array([p[0] for p in pr]); top = top or zs[-1]; rng = np.random.default_rng(seed); ph = rng.uniform(0, 6, 2)
    def fn(u, v):
        a = u*TAU; z1 = zedge(a); w = v**.85; z = lerp(z1, top, w); r = float(np.interp(z, zs, rs))
        k = 0 if v == 0 else (1.5 if v < 1.5/rows else (1.25 if v < 2.5/rows else 1.)); rr = r*(1+wobble*S(2*a+ph[0]+2*z))+th*k+(relief(a, z) if relief else 0)
        return (C(a)*rr, S(a)*rr*squash, z-(.004 if v == 0 else 0))
    m = grid(fn, segs, rows, wrap=True)  # 敞口的釉层：重算法线可能朝里，校正为朝外，否则整层被算成全黑的遮蔽
    if sum((f.center.x*f.normal.x+f.center.y*f.normal.y)*f.area for f in m.polygons) < 0: m.flip_normals()
    return m

def on_surface(profile, squash=1.):
    pr = _catmull(profile, 6); zs = [p[1] for p in pr]; rs = [p[0] for p in pr]
    return lambda a, z, off=0.: (C(a)*(np.interp(z, zs, rs)+off), S(a)*(np.interp(z, zs, rs)+off)*squash, z)

def grad(axis_fn, a, b): return lambda co: ss((axis_fn(co)-a)/(b-a))

# ---------- 腿 ----------
def _frame(d, n):
    d = Vector(d).normalized(); n = Vector(n); n = (n-d*n.dot(d)).normalized(); return Matrix((d, n, d.cross(n))).transposed()
class Leg:
    """大腿-小腿-足。rest 三点 hip/knee/ankle 与弯曲平面法线 n；足底保持世界姿态，所以脚不打滑。"""
    def __init__(s, names, hip, knee, ankle, n=(0, 1, 0), parent='body'):
        s.names, s.h, s.k, s.a, s.n, s.parent = names, Vector(hip), Vector(knee), Vector(ankle), Vector(n), parent; s.l1 = (s.k-s.h).length; s.l2 = (s.a-s.k).length
        s.side = 1 if (s.k-s.h).cross(s.a-s.k).dot(s.n) >= 0 else -1; s.err = 0.
    def solve(s, B, ankle, footrot=(0, 0, 0), out=None):
        """B: 父部件的世界矩阵（4x4，相对静置），ankle: 踝的世界目标，footrot: 足的世界欧拉角"""
        out = {} if out is None else out; Bi = B.inverted(); t = Bi @ Vector(ankle); d = t-s.h; L = d.length; Lm = min(L, (s.l1+s.l2)*.9995); s.err = max(s.err, L-Lm); u = d/L; Lm = max(Lm, abs(s.l1-s.l2)*1.01)
        n = (s.n-u*s.n.dot(u)).normalized(); perp = u.cross(n)*s.side; x = (s.l1**2-s.l2**2+Lm**2)/(2*Lm); y = math.sqrt(max(0, s.l1**2-x*x))
        kp = s.h+u*x+perp*y; at = s.h+u*Lm
        r1 = _frame(kp-s.h, n) @ _frame(s.k-s.h, s.n).transposed(); r2 = _frame(at-kp, n) @ _frame(s.a-s.k, s.n).transposed()
        r3 = (Bi.to_3x3().normalized()) @ Euler(footrot).to_matrix()
        out[s.names[0]] = dict(rot=tuple(r1.to_euler())); out[s.names[1]] = dict(rot=tuple((r1.transposed() @ r2).to_euler())); out[s.names[2]] = dict(rot=tuple((r2.transposed() @ r3).to_euler())); return out

def root_mat(pivot, d):
    p = Vector(pivot); return Matrix.Translation(p+Vector(d.get('loc', (0, 0, 0)))) @ Euler(d.get('rot', (0, 0, 0))).to_matrix().to_4x4() @ Matrix.Translation(-p)

def step(ph, duty, stroke, lift, peak=.45):
    """返回 (x 偏移, z 抬高, 摆动进度或 -1)。支撑期以恒速后移，摆动期用 Hermite 接续速度。"""
    ph %= 1.
    if ph < duty: return stroke*(.5-ph/duty), 0., -1.
    u = (ph-duty)/(1-duty); v = -stroke/duty*(1-duty); h00, h10, h01, h11 = 2*u**3-3*u*u+1, u**3-2*u*u+u, -2*u**3+3*u*u, u**3-u*u
    q = u**(math.log(.5)/math.log(peak)); return h00*-stroke/2+h10*v+h01*stroke/2+h11*v, lift*S(PI*q)**1.3, u

# ---------- 量测 ----------
def slip(m, clip, speed, feet, zmax=.03):
    """量脚底：脚部件最低点贴地的相邻两帧里，脚底中心相对地面的速度（应为 0）。返回平均、最大（米/秒）"""
    sec, pose, loop, _ = m.clips[clip]; n = round(sec*FPS); co = np.array([v.co for v in m.obj.data.vertices]); out = []; pen = 0
    F = [m._mats(pose(f/n)) for f in range(n+1)]
    for name in feet:
        i = [p.name for p in m.parts].index(name); P = co[m.pidx == i]; P = P[P[:, 2] < P[:, 2].min()+.02]; c = np.append(P.mean(0), 1)
        W = [np.array(M[i])[:3] for M in F]; q = [w @ c for w in W]; lo = [(P @ w[:, :3].T+w[:, 3])[:, 2].min() for w in W]; pen = min(pen, min(lo))
        for a, b, la, lb in zip(q, q[1:], lo, lo[1:]):
            if la < zmax and lb < zmax and a[2] < zmax+.02 and b[2] < zmax+.02: out.append(abs((b[0]-a[0])*FPS+speed))
    return dict(slip_mean=round(float(np.mean(out)), 3) if out else None, slip_max=round(float(np.max(out)), 3) if out else None, contacts=len(out), sink=round(float(pen), 3))

def _emis(mode):
    m = bpy.data.materials.new('e'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); L.new(e.outputs[0], o.inputs[0])
    if mode == 'team':
        a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; sp = N.new('ShaderNodeSeparateColor'); L.new(a.outputs[0], sp.inputs[0]); L.new(sp.outputs[1], e.inputs[0])
    else: e.inputs[0].default_value = (0, 0, 0, 1)
    return m
def flat_render(mesh_, path, mode='team', az=35, elev=55, px=200, scale=None, mh=None, focus=None, w=None):
    """平涂渲染：team 遮罩或黑剪影，正交镜头。"""
    sc = bpy.context.scene; hide = [(o, o.hide_render) for o in sc.objects]
    for o, _ in hide: o.hide_render = True
    me = mesh_; me.materials.clear(); mat = _emis(mode); me.materials.append(mat); ob = bpy.data.objects.new('f', me); sc.collection.objects.link(ob); ob.rotation_euler = (0, 0, math.radians(-az))
    e = math.radians(elev); cd = bpy.data.cameras.new('fc'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('fc', cd); sc.collection.objects.link(cam); mid = Vector(focus or (0, 0, (mh or 1)/2)); cd.ortho_scale = scale; cam.location = mid+Vector((C(e)*40, 0, S(e)*40)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.cycles.max_bounces = 0; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = w or px; sc.render.resolution_y = px; sc.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = path; bpy.ops.render.render(write_still=True); sc.render.film_transparent = False; sc.render.image_settings.color_mode = 'RGB'
    bpy.data.objects.remove(ob); bpy.data.objects.remove(cam)
    for o, h in hide: o.hide_render = h
    from PIL import Image; return np.asarray(Image.open(path).convert('RGBA'), float)/255
def team_share(m, clip='idle', t=0.):
    r = []; mh = max(v.co.z for v in m.obj.data.vertices)
    for az in (0, 60, 120, 180, 240, 300):
        im = flat_render(m.pose_mesh(clip, t), '/tmp/44team.png', 'team', az=az, px=220, scale=mh*2.6, mh=mh); a = im[..., 3]; r.append(float((im[..., 0]*a).sum()/a.sum()))
    return round(sum(r)/len(r), 3), [round(x, 2) for x in r]

def seam(m, clip):
    """循环首尾：末帧到首帧的位移与相邻帧中位位移之比（≤约 1.5 即无跳动）"""
    sec, pose, loop, _ = m.clips[clip]; n = round(sec*FPS); F = np.array([[[x for row in M[:3] for x in row] for M in m._mats(pose(f/n))] for f in range(n)]); d = np.abs(np.diff(F, axis=0)).max((1, 2)); e = np.abs(F[0]-F[-1]).max(); return round(float(e/max(np.median(d), 1e-6)), 2)

def finish(m, sockets, speed=None, notes=None):
    """导出并给 json 补 sockets（特效挂点，静置坐标，Blender 轴）与 stride。旧读取器会忽略多出的键。"""
    tris = m.export(OUT); p = f'{OUT}/{m.id}.anim.json'; J = json.load(open(p)); J['sockets'] = {k: {'part': a, 'pos': [round(x, 3) for x in b]} for k, (a, b) in sockets.items()}
    if speed: J['walk_speed'] = speed
    if notes: J.update(notes)
    json.dump(J, open(p, 'w'), separators=(',', ':')); vs = m.obj.data.vertices; bb = [[round(f(v.co[i] for v in vs), 2) for f in (min, max)] for i in range(3)]
    print(f'{m.id}: tris {tris} parts {len(m.parts)} bbox {bb} clips', {k: (v[0], v[3]) for k, v in m.clips.items()}); return tris
