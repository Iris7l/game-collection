#!/usr/bin/env python3
"""把 ceramic_kit 导出的任意 <id>.glb 预切成二十来块陶片，写成 <id>.gshard（Rts.View.Glaze.ShardSet 读取）。
用法: python3 -I fracture.py 输出目录 a.glb [b.glb ...] [--pieces 22] [--tris 2600]
方法: 按表面积撒点做三维 Voronoi；逐三角形按单元裁剪外表面；同一单元里贴着的部件并成一片；外表面向内偏移一个胎厚得到内壁，
断口补一圈侧壁并略微打毛。所以碎片是带弧度、有厚度的陶片，而不是实心石块。静置姿态取凸包上最低且站得稳的那个面。
"""
import sys, os, json, struct, argparse, numpy as np
from scipy.spatial import cKDTree, ConvexHull
def read_glb(path):
    b = open(path, 'rb').read(); assert b[:4] == b'glTF', path
    n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); blob = b[20+n+8:]; CT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = NC[a['type']]; dt = np.dtype(CT[a['componentType']]); x = np.frombuffer(blob, dt, a['count']*k, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, k)
        return x.astype('f8')/np.iinfo(dt).max if a.get('normalized') else x.astype('f8')
    P, N, K, T, I, o = [], [], [], [], [], 0
    for m in j['meshes']:
        for pr in m['primitives']:
            A = pr['attributes']; p = acc(A['POSITION']); c = acc(A['COLOR_0']); c = c if c.shape[1] == 4 else np.hstack([c, np.full((len(c), 1), .5)])
            P.append(p); N.append(acc(A['NORMAL'])); K.append(c); T.append(acc(A['TEXCOORD_1'])[:, 0]); I.append(acc(pr['indices']).astype(int).reshape(-1, 3)+o); o += len(p)
    return np.vstack(P), np.vstack(N), np.vstack(K), np.concatenate(T), np.vstack(I)
def decimate(P, N, K, T, I, target):
    if len(I) <= target: return P, N, K, T, I
    import bpy
    # 按“位置+材质+部件”焊接，再整体塌边，硬边随后按角度重算
    key = np.column_stack([np.rint(P*2e4), np.rint(T), np.rint(K[:, 2]*8)]).astype(np.int64); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); F = inv[I]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    me = bpy.data.meshes.new('m'); me.from_pydata(P[ix].tolist(), [], F.tolist()); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', K[ix].astype('f4').ravel()); ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = target/len(F); md.use_collapse_triangulate = True; ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    p = np.array([v.co[:] for v in ev.vertices]); f = np.array([t.vertices[:] for t in ev.loop_triangles]); k = np.zeros(len(p)*4, 'f4'); ev.color_attributes['Col'].data.foreach_get('color', k); k = k.reshape(-1, 4).astype('f8'); _, nn = cKDTree(P[ix]).query(p); k[:, 2] = K[ix][nn, 2]
    fn = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]]); fl = np.linalg.norm(fn, axis=1); fu = fn/(fl[:, None]+1e-15); inc = [[] for _ in p]
    for q, t in enumerate(f):
        for c in t: inc[c].append(q)
    # 每个角用夹角 45 度以内的邻面平均法线
    V = {}; oP, oN, oK, F2 = [], [], [], np.zeros_like(f)
    for q, t in enumerate(f):
        for c in range(3):
            v = t[c]; w = [r for r in inc[v] if fu[r]@fu[q] > .70]; n = fn[w].sum(0); n /= np.linalg.norm(n)+1e-15; kk = (v, *np.rint(n*20).astype(int))
            if kk not in V: V[kk] = len(oP); oP.append(p[v]); oN.append(n); oK.append(k[v])
            F2[q, c] = V[kk]
    return np.array(oP), np.array(oN), np.array(oK), np.zeros(len(oP)), F2
def clip(poly, n, d):
    out = []; m = len(poly); s = [v[:3]@n-d for v in poly]
    for i in range(m):
        a, b = poly[i], poly[(i+1) % m]; sa, sb = s[i], s[(i+1) % m]
        if sa <= 0: out.append(a)
        if (sa < 0 < sb) or (sb < 0 < sa): out.append(a+(b-a)*(sa/(sa-sb)))
    return out
def fracture(path, out, pieces, tris):
    rng = np.random.default_rng(11); name = os.path.basename(path)[:-4]; P, N, K, T, I = decimate(*read_glb(path), tris); P0 = P[I].mean(1)[:, 1]; a0 = np.linalg.norm(np.cross(P[I[:, 1]]-P[I[:, 0]], P[I[:, 2]]-P[I[:, 0]]), axis=1); o0 = np.argsort(P0); H = float(P0[o0][np.searchsorted(np.cumsum(a0[o0])/a0.sum(), .975)]*1.03); ks = max(H/1.9, .35)  # 身高按面积分位取，长杆武器不算
    X = np.hstack([P, N, K]); A = X[I]; ar = np.linalg.norm(np.cross(P[I[:, 1]]-P[I[:, 0]], P[I[:, 2]]-P[I[:, 0]]), axis=1)/2
    # 单元中心：表面上按面积采样后做几轮 Lloyd，得到大小有别又不碎的分割
    c = rng.choice(len(I), 6000, p=ar/ar.sum()); u = rng.random((6000, 2)); u[u.sum(1) > 1] = 1-u[u.sum(1) > 1]; S = P[I[c, 0]]+(P[I[c, 1]]-P[I[c, 0]])*u[:, :1]+(P[I[c, 2]]-P[I[c, 0]])*u[:, 1:]
    lo, hi, best = 6, 60, None
    def build(nc):
        r2 = np.random.default_rng(5); C = S[r2.choice(len(S), nc, replace=False)]
        for _ in range(3): l = cKDTree(C).query(S)[1]; C = np.array([S[l == i].mean(0) if (l == i).any() else C[i] for i in range(nc)])*.55+C*.45
        cells = [[] for _ in range(nc)]; Dn = [[None]*nc for _ in range(nc)]
        for i in range(nc):
            for j in range(nc):
                if i != j: n = C[j]-C[i]; L = np.linalg.norm(n); n = n/L; Dn[i][j] = (n, n@(C[i]+C[j])/2)
        dv = np.linalg.norm(P[:, None]-C[None], axis=2); own = dv.argmin(1)
        for q, t in enumerate(I):
            if own[t[0]] == own[t[1]] == own[t[2]]: cells[own[t[0]]].append(A[q]); continue  # 凸单元，三点同属则整块同属
            for i in range(nc):
                poly = list(A[q]); 
                for j in np.argsort(np.linalg.norm(C-C[i], axis=1))[1:]:
                    poly = clip(poly, *Dn[i][j])
                    if len(poly) < 3: break
                for w in range(1, len(poly)-1): cells[i].append(np.array([poly[0], poly[w], poly[w+1]]))
        res = []
        for tri in cells:
            if not tri: continue
            tri = np.array(tri); a = np.linalg.norm(np.cross(tri[:, 1, :3]-tri[:, 0, :3], tri[:, 2, :3]-tri[:, 0, :3]), axis=1)/2; tri = tri[a > 1e-9]
            if not len(tri): continue
            pk = np.rint(tri[:, :, :3].reshape(-1, 3)*1e4).astype(np.int64); up, inv = np.unique(pk, axis=0, return_inverse=True); inv = inv.ravel().reshape(-1, 3); par = np.arange(len(up))
            def find(x):
                while par[x] != x: par[x] = par[par[x]]; x = par[x]
                return x
            for t in inv: par[find(t[1])] = find(t[0]); par[find(t[2])] = find(t[0])
            for x, y in cKDTree(up/1e4).query_pairs(.022*ks): par[find(x)] = find(y)
            g = np.array([find(t[0]) for t in inv]); a = np.linalg.norm(np.cross(tri[:, 1, :3]-tri[:, 0, :3], tri[:, 2, :3]-tri[:, 0, :3]), axis=1)/2
            for z in np.unique(g): res.append((a[g == z].sum(), tri[g == z]))
        tot = sum(r[0] for r in res); return [r for r in res if r[0] > tot*.0045]
    for _ in range(6):
        nc = (lo+hi)//2; r = build(nc)
        if best is None or abs(len(r)-pieces) < abs(len(best)-pieces): best = r
        if len(r) == pieces: break
        if len(r) > pieces: hi = nc-1
        else: lo = nc+1
        if lo > hi: break
    vp, vn, vc, vu, vi, data = [], [], [], [], [], []; base = 0
    def emit(p, n, c, fresh, sid, f):
        nonlocal base; vp.append(p); vn.append(n); vc.append(c); vu.append(np.column_stack([np.full(len(p), fresh), np.full(len(p), sid)])); vi.append(f+base); base += len(p)
    best = sorted(best, key=lambda r: -r[0])[:32]
    for sid, (area, tri) in enumerate(best):
        F = tri.reshape(-1, 10); pk = np.rint(F[:, :3]*1e4).astype(np.int64); mid = np.rint(F[:, 8]*8).astype(int); _, inv = np.unique(np.column_stack([pk, mid]), axis=0, return_inverse=True); inv = inv.ravel(); m = inv.max()+1; f = inv.reshape(-1, 3)
        pos = np.zeros((m, 3)); pos[inv] = F[:, :3]; col = np.zeros((m, 4)); col[inv] = F[:, 6:10]; fn = np.cross(F[1::3, :3]-F[::3, :3], F[2::3, :3]-F[::3, :3]); nr = np.zeros((m, 3)); [np.add.at(nr, f[:, q], fn) for q in range(3)]; nr /= np.linalg.norm(nr, axis=1)[:, None]+1e-15
        E = {}
        for t in f:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                if a != b: E[(a, b)] = E.get((a, b), 0)+1
        bd = [e for e in E if (e[1], e[0]) not in E]; bv = np.unique([v for e in bd for v in e]).astype(int) if bd else np.zeros(0, int)
        # 局部厚度：沿内法线到对面的距离，细肢体不会翻面
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        global BV
        th = np.full(m, .030*ks)
        for i in range(m):
            h = BV.ray_cast(Vector(pos[i]-nr[i]*.002), Vector(-nr[i]), .2)
            if h[0] is not None: th[i] = min(th[i], max(.004, h[3]*.46))
        jit = np.zeros((m, 3)); jit[bv] = rng.normal(0, .0045*ks, (len(bv), 3)); jit -= nr*(jit*nr).sum(1)[:, None]
        jit = np.where(np.linalg.norm(jit, axis=1)[:, None] > .009*ks, 0, jit); pj = pos+jit
        o = np.rint(np.column_stack([F[:, :3]*1e4, F[:, 3:6]*30, mid])).astype(np.int64); _, ix, iv = np.unique(o, axis=0, return_index=True, return_inverse=True); emit(pj[inv[ix]], F[ix, 3:6], F[ix, 6:10], 0, sid, iv.ravel().reshape(-1, 3))   # 外表面
        inner = pj-nr*th[:, None]+jit*.6; ic = np.column_stack([np.full(m, .62), np.zeros(m), np.where(np.isin(np.rint(col[:, 2]*8), (3, 4, 5, 6, 7)), col[:, 2], 2/8.), np.full(m, .5)])
        thin = th.mean() < .012*ks
        if bd:
            if not thin or True: emit(inner, -nr, ic, 0, sid, f[:, ::-1])
            q = np.array(bd); a, b = q[:, 0], q[:, 1]; W = np.stack([pj[a], pj[b], inner[b], inner[a]], 1); wn = np.cross(W[:, 3]-W[:, 0], W[:, 1]-W[:, 0]); wn /= np.linalg.norm(wn, axis=1)[:, None]+1e-15; k = np.arange(len(q))*4
            cc = np.repeat(ic[a], 4, 0); cc[:, 0] = .9; fr = np.repeat(np.where(np.rint(ic[a, 2]*8) == 2, 1., 0.), 4); keep = base; emit(W.reshape(-1, 3), np.repeat(wn, 4, 0), cc, 0, sid, np.vstack([np.column_stack([k, k+3, k+2]), np.column_stack([k, k+2, k+1])])); vu[-1][:, 0] = fr
        allp = np.vstack([pj, inner]) if bd else pj; cen = (F[::3, :3]+F[1::3, :3]+F[2::3, :3])/3; w = np.linalg.norm(fn, axis=1); com = (cen*w[:, None]).sum(0)/w.sum()
        try:
            hu = ConvexHull(allp, qhull_options='QJ'); bestf = None
            for eq in np.unique(np.round(hu.equations, 3), axis=0):
                n, d = eq[:3], eq[3]; n = n/np.linalg.norm(n); hgt = -(com@n+d)
                su = allp[allp@n+d > -.006*ks]; foot = com+n*hgt; e1 = np.cross(n, [1, 0, 0] if abs(n[0]) < .8 else [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(n, e1); s2 = np.column_stack([(su-foot)@e1, (su-foot)@e2]); ang = np.sort(np.arctan2(s2[:, 1], s2[:, 0])); gap = np.diff(np.append(ang, ang[0]+2*np.pi)).max() if len(ang) > 2 else 9
                sc = hgt+(0 if gap < np.pi*1.02 else 1.)*ks
                if bestf is None or sc < bestf[0]: bestf = (sc, n, hgt)
            n, hgt = bestf[1], bestf[2]
        except Exception: n, hgt = np.array([0, -1., 0]), com[1]-allp[:, 1].min()
        d = np.array([0, -1., 0]); ax = np.cross(n, d); w_ = 1+n@d; quat = np.array([1., 0, 0, 0]) if w_ < 1e-6 else np.append(ax, w_); quat /= np.linalg.norm(quat)
        data.append([*com, np.linalg.norm(allp-com, axis=1).max(), *quat, max(hgt, .004), area, 0, 0])
    vp, vn, vc, vu, vi = map(np.vstack, (vp, vn, vc, vu, vi)); vn /= np.linalg.norm(vn, axis=1)[:, None]+1e-15
    vi = vi[:, ::-1]  # Godot 以顺时针为正面
    os.makedirs(out, exist_ok=True)
    with open(f'{out}/{name}.gshard', 'wb') as h:
        h.write(b'GSHD'+struct.pack('<iiiif', 1, len(vp), vi.size, len(data), H)); h.write(vp.astype('<f4').tobytes()); h.write(vn.astype('<f4').tobytes()); h.write((np.clip(vc, 0, 1)*255+.5).astype('u1').tobytes()); h.write(vu.astype('<f4').tobytes()); h.write(vi.astype('<i4').tobytes()); h.write(np.array(data, '<f4').tobytes())
    print(f'{name}: {len(data)} 片, 源 {len(I)} 三角, 碎片 {len(vi)} 三角 {len(vp)} 顶点, 高 {H:.2f} m, 面积覆盖 {sum(r[0] for r in best)/ar.sum():.3f}, {os.path.getsize(f"{out}/{name}.gshard")//1024} KB')
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('glb', nargs='+'); a.add_argument('--pieces', type=int, default=22); a.add_argument('--tris', type=int, default=1700); z = a.parse_args(); import bpy
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for g in z.glb:
        P, N, K, T, I = read_glb(g); BV = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(map(int, t)) for t in I]); fracture(g, z.out, z.pieces, z.tris)
