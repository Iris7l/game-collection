"""人体底模：读 MakeHuman 的 CC0 底模与形变，摆成动作库的 T 姿势，绑到动作库骨架。"""
import json, gzip, os
import numpy as np
MP = os.environ.get('MPFB', '/home/user/dl/mpfb2') + '/src/mpfb/data'
UAL = os.environ.get('UAL', '/home/user/dl/ual/UAL1.glb')

def load_obj():
    v, vt, faces, cur = [], [], [], None
    for l in open(MP + '/3dobjs/base.obj'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': vt.append([float(p[1]), float(p[2])])
        elif p[0] == 'g': cur = p[1]
        elif p[0] == 'f':
            q = [a.split('/') for a in p[1:]]
            faces.append((cur, [int(a[0]) - 1 for a in q], [int(a[1]) - 1 for a in q]))
    v = np.array(v) * 0.1
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1), np.array(vt), faces

def target(name, n):
    d = np.zeros((n, 3))
    for l in gzip.open(f'{MP}/targets/{name}.target.gz', 'rt'):
        p = l.split()
        if len(p) == 4 and p[0] != '#':
            x, y, z = map(float, p[1:]); d[int(p[0])] = (x * .1, -z * .1, y * .1)
    return d

def rot_between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)

def frame(d, s):
    d = d / np.linalg.norm(d); s = s - d * (s @ d); s /= np.linalg.norm(s)
    return np.stack([d, s, np.cross(d, s)], 1)

PARENT = {'spine_01': 'pelvis', 'spine_02': 'spine_01', 'spine_03': 'spine_02', 'neck_01': 'spine_03', 'Head': 'neck_01'}
for s in 'lr':
    PARENT.update({f'clavicle_{s}': 'spine_03', f'upperarm_{s}': f'clavicle_{s}', f'lowerarm_{s}': f'upperarm_{s}', f'hand_{s}': f'lowerarm_{s}',
                   f'thigh_{s}': 'pelvis', f'calf_{s}': f'thigh_{s}', f'foot_{s}': f'calf_{s}', f'ball_{s}': f'foot_{s}'})
    for f in ('thumb', 'index', 'middle', 'ring', 'pinky'):
        PARENT.update({f'{f}_01_{s}': f'hand_{s}', f'{f}_02_{s}': f'{f}_01_{s}', f'{f}_03_{s}': f'{f}_02_{s}'})
ORDER = ['pelvis'] + list(PARENT)

class Human:
    """sex: male/female。verts 已在 T 姿势、脚踩 0 高度；keys 为形变名到顶点偏移。"""
    def __init__(self, sex, ual_heads, ual_tails):
        V, self.vt, self.faces = load_obj(); n = len(V)
        U = f'macrodetails/universal-{sex}-young-'
        avg = target(U + 'averagemuscle-averageweight', n)
        R = {r: target(f'macrodetails/{r}-{sex}-young', n) for r in ('caucasian', 'asian', 'african')}
        base = V + avg + sum(R.values()) / 3
        keys = {
            '壮': target(U + 'maxmuscle-averageweight', n) - avg,
            '瘦': target(U + 'averagemuscle-minweight', n) - avg,
            '胖': target(U + 'averagemuscle-maxweight', n) - avg,
            '老': target(f'macrodetails/universal-{sex}-old-averagemuscle-averageweight', n) - avg,
            '脸甲': (R['caucasian'] - R['asian']) * .8, '脸乙': (R['african'] - R['asian']) * .8,
        }
        T = lambda *a: sum(target(x, n) for x in a)
        keys['脸丙'] = T('head/head-rectangular', 'chin/chin-width-incr') * .8
        keys['脸丁'] = T('head/head-invertedtriangular') * .8
        keys['渊'] = T('eyes/l-eye-scale-incr', 'eyes/r-eye-scale-incr', 'eyes/l-eye-trans-out', 'eyes/r-eye-trans-out', 'head/head-invertedtriangular', 'head/head-scale-vert-incr')
        rig = json.load(open(MP + '/rigs/standard/rig.game_engine.json')); rig = rig.get('bones', rig)
        W = json.load(open(MP + '/rigs/standard/weights.game_engine.json'))['weights']
        groups = {}
        for g, f, _ in self.faces: groups.setdefault(g, set()).update(f)
        def pt(e, vv):
            if 'cube_name' in e: return vv[list(groups[e['cube_name']])].mean(0)
            if 'vertex_indices' in e: return vv[e['vertex_indices']].mean(0)
            if 'vertex_index' in e: return vv[e['vertex_index']]
            return np.array(e['default_position'])
        g2 = lambda b: 'head' if b == 'Head' else b
        H = {b: pt(rig[g2(b)]['head'], base) for b in ORDER}; Tl = {b: pt(rig[g2(b)]['tail'], base) for b in ORDER}
        # 顶点权重
        self.w = np.zeros((n, len(ORDER)))
        for i, b in enumerate(ORDER):
            for vi, x in W[g2(b)]: self.w[vi, i] = x
        for vi, x in W.get('Root', []): self.w[vi, 0] += x * (self.w[vi].sum() < 1e-6)
        s = self.w.sum(1, keepdims=True); self.w = np.where(s > 0, self.w / np.maximum(s, 1e-9), 0); self.w[s[:, 0] == 0, 0] = 1
        # 逐骨对齐到动作库 T 姿势
        nxt = {'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
        Rm = {}; P = {}
        for b in ORDER:
            par = PARENT.get(b); base_b = b.rsplit('_', 1)[0]; sd = b[-1]
            if b in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head') or 'clavicle' in b or 'ball' in b or 'foot' in b: Rm[b] = np.eye(3)
            elif 'hand' in b:
                f = lambda D: frame(D[f'middle_01_{sd}'] - D[b], D[f'index_01_{sd}'] - D[f'pinky_01_{sd}'])
                Rm[b] = f(ual_heads) @ f(H).T
            elif base_b.startswith('thumb'): Rm[b] = Rm[f'hand_{sd}']
            else:
                ch = {'upperarm': 'lowerarm', 'lowerarm': 'hand', 'thigh': 'calf', 'calf': 'foot'}.get(base_b)
                d0 = (H[f'{ch}_{sd}'] if ch else Tl[b]) - H[b]
                d1 = (ual_heads[f'{ch}_{sd}'] if ch else ual_tails[b]) - ual_heads[b]
                pre = Rm[f'hand_{sd}'] if not ch else np.eye(3)
                Rm[b] = rot_between(pre @ d0, d1) @ pre
            P[b] = H[b].copy() if par is None else P[par] + Rm[par] @ (H[b] - H[par])
        MR = np.stack([Rm[b] for b in ORDER]); H0 = np.stack([H[b] for b in ORDER]); P0 = np.stack([P[b] for b in ORDER])
        def pose(v): return np.einsum('vb,bvi->vi', self.w, np.einsum('bij,bvj->bvi', MR, v[None] - H0[:, None]) + P0[:, None])
        body = sorted(set().union(*[groups['body']]))
        out = pose(base)
        leg = lambda D: D['thigh_l'][2] - D['foot_l'][2]
        k = leg(ual_heads) / leg(P); z0 = out[body][:, 2].min() * k
        off = np.array([0, ual_heads['thigh_l'][1] - P['thigh_l'][1] * k, -z0])
        self.v = out * k + off
        self.keys = {a: pose(base + d) * k + off - self.v for a, d in keys.items()}
        for a in self.keys:   # 胖瘦变化后仍要踩地
            self.keys[a][:, 2] -= (self.v + self.keys[a])[body][:, 2].min()
        self.heads = {b: P[b] * k + off for b in ORDER}; self.scale = k; self.groups = groups
