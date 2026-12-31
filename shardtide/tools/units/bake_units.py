#!/usr/bin/env python3
"""Offline baker: <id>.glb + <id>.anim.json (ceramic_kit export) -> <id>.rtsm, read by Rts.View.Units.UnitMeshLibrary.
usage: bake_units.py <src_dir> <out_dir> [id ...] [--building id,id] [--force]
What it does: welds duplicated vertices, bakes 3 LODs (bpy collapse decimation, per part), measures local thickness (so the
shader can keep spears at least a pixel wide), converts the Blender Z-up part matrices to Godot Y-up and stores them as an
RGBA32F vertex animation texture (3 texels per part, one row per frame), finds head pivot / muzzle / smoke / fire anchors,
and renders a signed-distance silhouette used as the far zoom icon.
Optional hand-made overrides: <id>.anchors.json  {"smoke":[{"part":"body","pos":[x,y,z]}], ...}  in Blender space.
"""
import sys, os, json, struct, gzip, re, math, time
import bpy                                             # must come before mathutils
import numpy as np
MAGIC = b'RTSM'; VERSION = 3
C = np.array([[1., 0, 0], [0, 0, 1], [0, -1, 0]])     # Blender (x,y,z) -> Godot (x,z,-y)
ICON = 64

def read_glb(path):
    b = open(path, 'rb').read(); assert b[:4] == b'glTF', path
    n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); off = 20+n+8; blob = b[off:]
    CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0)+a.get('byteOffset', 0); k = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        st = v.get('byteStride', 0)
        if st and st != dt.itemsize*k: x = np.stack([np.frombuffer(blob, dt, k, o+st*q) for q in range(a['count'])])
        else: x = np.frombuffer(blob, dt, a['count']*k, o).reshape(-1, k)
        return x.astype('f8')/np.iinfo(dt).max if a.get('normalized') else x
    P, N, T, K, I = [], [], [], [], []; base = 0
    for node in j['nodes']:
        if 'mesh' not in node: continue
        assert not any(k in node for k in ('matrix', 'rotation', 'scale')), 'glb nodes must carry no rotation or scale'
        for pr in j['meshes'][node['mesh']]['primitives']:
            A = pr['attributes']; p = acc(A['POSITION']).astype('f8')+np.array(node.get('translation', (0, 0, 0)))
            P.append(p); N.append(acc(A['NORMAL']).astype('f8')); T.append(np.rint(acc(A['TEXCOORD_1'])[:, 0]).astype(int))
            c = acc(A['COLOR_0']).astype('f8'); K.append(c if c.shape[1] == 4 else np.hstack([c, np.full((len(c), 1), .5)])); I.append(acc(pr['indices']).astype(int).reshape(-1, 3)+base); base += len(p)
    return np.vstack(P), np.vstack(N), np.concatenate(T), np.vstack(K), np.vstack(I)

def weld(P, N, T, K, I, nq=.05):
    """Identical position, part and paint; normals within ~3 degrees share one vertex."""
    key = np.column_stack([np.rint(P*2e4), T, np.rint(K*255), np.rint(N/nq)]).astype(np.int64)
    _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    n = np.zeros((len(idx), 3)); np.add.at(n, inv, N); n /= np.linalg.norm(n, axis=1)[:, None]+1e-12
    J = inv[I]; ok = (J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2]); return P[idx], n, T[idx], K[idx], J[ok]

def order_cache(I, nv):
    """Greedy strip-like ordering would be nicer; spatial first-use reordering already keeps the vertex cache warm."""
    seen = np.full(nv, -1); f = I.ravel(); _, first = np.unique(f, return_index=True); o = f[np.sort(first)]; seen[o] = np.arange(len(o)); return o, seen[I]

def thickness(P, N, T, I):
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    out = np.full(len(P), 9.)
    for t in np.unique(T):
        f = I[T[I[:, 0]] == t]
        if not len(f): continue
        bv = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(map(int, q)) for q in f])
        for i in np.where(T == t)[0]:
            n = Vector(N[i]); r = bv.ray_cast(Vector(P[i])-n*.0015, -n, 9.)
            if r[0] is not None: out[i] = r[3]+.0015
    return np.clip(out, .001, 9.)

def decimate(P, N, T, K, I, target):
    """Collapse per connected piece so no part and no paint region can bleed into its neighbour."""
    import bpy, bmesh
    key = np.column_stack([np.rint(P*2e4), T, np.rint(K[:, 2]*8)]).astype(np.int64)
    _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); J = inv[I]
    J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2])]
    me = bpy.data.meshes.new('d'); me.from_pydata([tuple(p) for p in P[idx]], [], [tuple(map(int, f)) for f in J]); me.update()
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', K[idx].astype('f4').ravel())
    pa = me.attributes.new('part', 'FLOAT', 'POINT'); pa.data.foreach_set('value', T[idx].astype('f4'))
    ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob)
    # vertices on the edge of the team paint keep their place twice as long
    tm = K[idx][:, 1]; w = np.ones(len(idx)); e = np.vstack([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]); d = np.abs(tm[e[:, 0]]-tm[e[:, 1]]) > .4; w[e[d].ravel()] = .35
    vg = ob.vertex_groups.new(name='w')
    for v in (1., .35): vg.add([int(i) for i in np.where(w == v)[0]], v, 'REPLACE')
    md = ob.modifiers.new('m', 'DECIMATE'); md.ratio = min(1., target/max(1, len(J))); md.use_collapse_triangulate = True; md.vertex_group = 'w'; md.vertex_group_factor = 1.
    m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    m2.polygons.foreach_set('use_smooth', [True]*len(m2.polygons)); m2.set_sharp_from_angle(angle=math.radians(55)); m2.calc_loop_triangles()
    nv = len(m2.vertices); co = np.zeros(nv*3); m2.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    cc = np.zeros(nv*4, 'f4'); m2.color_attributes['Col'].data.foreach_get('color', cc); cc = cc.reshape(-1, 4).astype('f8'); pp = np.zeros(nv, 'f4'); m2.attributes['part'].data.foreach_get('value', pp)
    nt = len(m2.loop_triangles); lt = np.zeros(nt*3, int); m2.loop_triangles.foreach_get('loops', lt); lv = np.zeros(len(m2.loops), int); m2.loops.foreach_get('vertex_index', lv)
    cn = np.zeros(len(m2.loops)*3, 'f4'); m2.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3).astype('f8')
    vi = lv[lt]; cc[:, 2] = np.rint(cc[:, 2]*8)/8
    bpy.data.objects.remove(ob); 
    return weld(co[vi], cn[lt], np.rint(pp[vi]).astype(int), np.clip(cc[vi], 0, 1), np.arange(len(lt)).reshape(-1, 3), .12)

def conv(frames, np_):
    """[row-major 3x4]*parts in Blender axes -> same layout in Godot axes: M' = C M C^-1."""
    M = np.array(frames, 'f8').reshape(len(frames), np_, 3, 4); R = C @ M[..., :3] @ C.T; t = M[..., 3] @ C.T
    return np.concatenate([R, t[..., None]], -1)

def silhouette(V, I):
    """White side view (facing right) as a signed distance field, 64x64."""
    from PIL import Image, ImageDraw; from scipy.ndimage import distance_transform_edt as edt
    q = V[:, [0, 1]]*np.array([1, -1.]) ; q = q+V[:, [2]]*np.array([[.42, .18]])       # slight three-quarter view reads better than a pure profile
    a, b = q.min(0), q.max(0); S = ICON*8; k = S*.82/max(b-a); q = (q-(a+b)/2)*k+S/2; im = Image.new('L', (S, S)); dr = ImageDraw.Draw(im)
    for t in I: dr.polygon([tuple(q[i]) for i in t], fill=255)
    m = np.array(im) > 127; d = (edt(m)-edt(~m))/8; d = d.reshape(ICON, 8, ICON, 8).mean((1, 3)); return np.clip(128+d*24, 0, 255).astype('u1')

def bake(src, out, id, building=False):
    P, N, T, K, I = read_glb(f'{src}/{id}.glb'); raw = len(P); P, N, T, K, I = weld(P, N, T, K, I)
    J = json.load(open(f'{src}/{id}.anim.json')) if os.path.exists(f'{src}/{id}.anim.json') else {'parts': ['body'], 'clips': {}}
    parts = J['parts']; n = len(parts); clips = []; rows = []; r = 0
    if not J['clips']: J['clips'] = {'idle': {'fps': 20, 'loop': True, 'events': {}, 'frames': [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]*n]}}
    for k in sorted(J['clips'], key=lambda k: (k != 'idle', k)):
        c = J['clips'][k]; M = conv(c['frames'], n)
        if c['loop']: M = np.concatenate([M, M[:1]])          # one repeated row: frame+1 is always valid, no wrap logic on the GPU
        clips.append(dict(name=k, start=r, frames=len(M)-1, fps=c['fps'], loop=c['loop'], events=c.get('events') or {})); rows.append(M); r += len(M)
    V = np.concatenate(rows)                                # rows, parts, 3, 4
    def posed(row, P=P, T=T): return np.einsum('nij,nj->ni', V[row][T][:, :, :3], P)+V[row][T][:, :, 3]
    tris = len(I); th = thickness(P, N, T, I); lods = [(P, N, T, K, I, th)]
    t1, t2 = (max(2200, tris*.32), max(700, tris*.10)) if building else (min(1500+max(0, tris-5000)*.14, max(700, tris*.30)), min(520+max(0, tris-5000)*.04, max(300, tris*.10)))
    for t in (t1, t2):
        if t >= tris*.9: lods.append(lods[-1]); continue
        p, nn, tt, kk, ii = decimate(P, N, T, K, I, t); lods.append((p, nn, tt, kk, ii, thickness(p, nn, tt, ii)))
    # bounds over all animation (every 3rd row), ground size, height of the body without weapon
    lo, hi = P.min(0), P.max(0)
    for q in range(0, len(V), 3): w = posed(q); lo = np.minimum(lo, w.min(0)); hi = np.maximum(hi, w.max(0))
    low = {}; 
    for i, nm in enumerate(parts):
        s = P[T == i]
        if len(s): low[i] = s
    core = [i for i in low if not re.search(r'spear|flag|banner|weapon|bow|sling|pole|tong|staff', parts[i], re.I)] or list(low)
    height = max(low[i][:, 1].max() for i in core)
    hd = [i for i in low if re.search(r'^(head|hat|face|helm|crest|lid_head)', parts[i], re.I)]; hp = [0, 0, 0]
    if hd: h = low[hd[0]]; b = h[h[:, 1] < h[:, 1].min()+.12*(np.ptp(h[:, 1])+1e-6)]; hp = b.mean(0).tolist()
    ws = 0.
    wk = next((c for c in clips if c['name'] == 'walk'), None)
    if wk and not building:
        Q = np.stack([posed(wk['start']+f) for f in range(wk['frames']+1)]); v = (Q[1:]-Q[:-1])*wk['fps']; mid = (Q[1:, :, 1]+Q[:-1, :, 1])/2; g = mid.min(); s = []
        for f in range(len(v)):
            c = mid[f] < mid[f].min()+.03
            if mid[f].min() < g+.05: s.append(np.percentile(-v[f][c, 0], 85))
        ws = float(np.percentile(s, 70)) if s else 0.
    # anchors: explicit file wins, otherwise derived from part names and ember paint
    A = {}
    def add(kind, part, pos): A.setdefault(kind, []).append(dict(part=int(part), pos=[round(float(x), 4) for x in pos]))
    def many(kind, v):                                       # modellers write anchors in three shapes; accept them all
        if isinstance(v, dict): add(kind, parts.index(v['part']) if v.get('part') in parts else 0, C @ np.array(v['pos'], float))
        elif len(v) and hasattr(v[0], '__len__') or (len(v) and isinstance(v[0], dict)): [many(kind, q) for q in v]
        elif len(v) >= 3: add(kind, 0, C @ np.array(v[:3], float))
    for D in [J.get('sockets') or {}, J.get('anchors') or {}]+[json.load(open(f)) for f in (f'{src}/{id}.anchors.json', f'tools/art/47/sock_{id}.json') if os.path.exists(f)]:
        for kind, v in D.items():
            if kind not in A: many(kind, v)
    for i, s in low.items():
        if re.search(r'chim|smoke|stack|flue', parts[i], re.I) and 'smoke' not in A: top = s[s[:, 1] > s[:, 1].max()-.08]; add('smoke', i, [*top.mean(0)[:1], s[:, 1].max(), top.mean(0)[2]])
    em = np.rint(K[:, 2]*8) == 6
    if em.any() and 'fire' not in A:
        for i in np.unique(T[em]): add('fire', i, P[em & (T == i)].mean(0))
    if building and 'smoke' not in A: top = P[P[:, 1] > P[:, 1].max()-.06]; add('smoke', T[np.argmax(P[:, 1])], [top[:, 0].mean(), P[:, 1].max(), top[:, 2].mean()])
    atk = next((c for c in clips if c['name'] == 'attack'), None)
    if atk and 'muzzle' not in A:
        w = posed(atk['start']+min(atk['frames'], round(atk['events'].get('hit', .3)*atk['fps']))); i = int(np.argmax(w[:, 0]-.3*np.abs(w[:, 2]))); add('muzzle', T[i], P[i])
    if building and 'damage' not in A:                       # spread-out, upward facing, exposed spots for flames when badly hurt
        c = np.where((N[:, 1] > .25) & (K[:, 0] > .55) & (P[:, 1] > .25*height))[0]; pick = []
        if len(c):
            pick = [c[np.argmax(P[c, 1]*.3+P[c, 0])]]
            while len(pick) < min(6, len(c)): d = np.min([np.linalg.norm(P[c]-P[q], axis=1) for q in pick], 0); pick.append(c[np.argmax(d)])
        for q in pick: add('damage', T[q], P[q])
    blob = bytearray(); L = []
    def put(a): o = len(blob); blob.extend(a.tobytes()); return o
    for (p, nn, tt, kk, ii, tk) in lods:
        o, ii = order_cache(ii, len(p)); p, nn, tt, kk, tk = p[o], nn[o], tt[o], kk[o], tk[o]
        L.append(dict(verts=len(p), tris=len(ii), pos=put(p.astype('<f4')), nrm=put(nn.astype('<f4')), col=put(np.rint(np.clip(kk, 0, 1)*255).astype('u1')),
                      uv2=put(np.column_stack([tt, tk]).astype('<f4')), idx=put(ii[:, [0, 2, 1]].astype('<i4'))))   # Godot front faces are clockwise
    vat = put(V.reshape(len(V), n*3, 4).astype('<f4')); icon = put(silhouette(posed(0), I))
    tri = P[I]; up = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])/2; vis = np.maximum(0, up @ np.array([-.45, .82, .35])); team = float((vis*K[I][:, :, 1].mean(1)).sum()/vis.sum())
    H = dict(id=id, building=building, parts=parts, clips=clips, rows=len(V), lods=L, vat=vat, icon=icon, iconSize=ICON, height=round(float(height), 3), walkSpeed=round(ws, 3), min=lo.round(3).tolist(), max=hi.round(3).tolist(),
             headParts=sum(1 << i for i in hd if i < 24), headPivot=[round(x, 4) for x in hp], anchors=A, teamShare=round(team, 3))
    h = json.dumps(H, ensure_ascii=False, separators=(',', ':')).encode(); h += b' '*((-len(h)) % 4)
    os.makedirs(out, exist_ok=True); f = f'{out}/{id}.rtsm'
    with open(f+'.tmp', 'wb') as w: w.write(MAGIC+struct.pack('<II', VERSION, len(h)+4+len(blob))); w.write(gzip.compress(struct.pack('<I', len(h))+h+bytes(blob), 6, mtime=0))
    os.replace(f+'.tmp', f)
    print(f'{id:14s} verts {raw}->{len(P)}  tris {" / ".join(str(l["tris"]) for l in L)}  verts {" / ".join(str(l["verts"]) for l in L)}  parts {n} clips {",".join(c["name"] for c in clips)} rows {len(V)} h {height:.2f} walk {ws:.2f}m/s  team {team:.0%}  anchors {",".join(f"{k}{len(v)}" for k, v in A.items())}  {os.path.getsize(f)//1024}KB')

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; force = '--force' in sys.argv
    src, out, ids = a[0], a[1], a[2:] or sorted(f[:-4] for f in os.listdir(a[0]) if f.endswith('.glb')); data = 'data/buildings.json'
    bset = {b['id'] for b in json.load(open(data))} if os.path.exists(data) else set()
    for i in ids:
        s = f'{src}/{i}.glb'; d = f'{out}/{i}.rtsm'
        deps = [q for q in (s, f'{src}/{i}.anim.json', f'{src}/{i}.anchors.json', __file__) if os.path.exists(q)]
        if not force and os.path.exists(d) and os.path.getmtime(d) > max(map(os.path.getmtime, deps)): continue
        try: bake(src, out, i, i in bset or i.endswith('_ruin') or i.startswith('nt_') or any(x.startswith('--building') and i in x for x in sys.argv))
        except Exception as e: print(i, 'FAILED', type(e).__name__, e)
