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

# 五官分开做，每个人各挑一样再混。幅度都按正常人的范围给：分得出是谁，但每张脸单看都端正。键名首字是部位。底：白、黄、黑三种底子
FACES = {
    '形0': dict(head_rectangular=.5, head_scale_vert_incr=.1), '形1': dict(head_round=.6), '形2': dict(head_oval=.7), '形3': dict(head_invertedtriangular=.5), '形4': dict(head_diamond=.4, c_bones_incr=.4), '形5': dict(head_scale_vert_incr=.2, head_scale_horiz_decr=.25),
    '形8': dict(head_fat_incr=.6, c_volume_incr=.4), '形9': dict(head_fat_decr=.6, c_bones_incr=.4),
    '鼻0': dict(nose_hump_incr=.45, nose_scale_depth_incr=.2), '鼻1': dict(nose_scale_vert_decr=.3, nose_point_up=.35), '鼻2': dict(nose_width3_incr=.4, nose_flaring_incr=.3), '鼻3': dict(nose_scale_vert_incr=.4, nose_point_down=.3),
    '鼻4': dict(nose_curve_convex=.4, nose_scale_depth_incr=.3), '鼻5': dict(nose_volume_incr=.4, nose_point_width_incr=.4), '鼻6': dict(nose_greek_incr=.4, nose_width1_decr=.3, nose_width2_decr=.3), '鼻7': dict(nose_curve_concave=.45),
    '眼0': dict(e_scale_decr=.25, e_height2_decr=.2), '眼1': dict(e_scale_incr=.35, e_height2_incr=.15), '眼2': dict(e_corner2_up=.45, e_eyefold_down=.2), '眼3': dict(e_corner2_down=.35), '眼4': dict(e_bag_incr=.4, e_height3_decr=.2), '眼5': dict(e_trans_out=.25),
    '嘴0': dict(mouth_scale_horiz_incr=.4), '嘴1': dict(mouth_scale_horiz_decr=.3, mouth_cupidsbow_incr=.4), '嘴2': dict(mouth_upperlip_volume_incr=.4, mouth_lowerlip_volume_incr=.45), '嘴3': dict(mouth_upperlip_height_decr=.3, mouth_scale_vert_decr=.15), '嘴4': dict(mouth_angles_up=.35),
    '颌0': dict(chin_width_incr=.4, chin_bones_incr=.45), '颌1': dict(chin_height_decr=.3), '颌2': dict(chin_height_incr=.35), '颌3': dict(chin_cleft_incr=.6, chin_prominent_incr=.3), '颌4': dict(chin_width_decr=.4, chin_triangle=.3),
    '眉0': dict(brow_trans_up=.35), '眉1': dict(brow_angle_up=.4), '眉2': dict(brow_trans_down=.2), '耳': dict(r_scale_incr=.4, r_wing_incr=.4),
}
# 表情：闭眼、皱眉（吃痛、用力）、咧嘴
MOODS = {
    '闭': {'eye-left-closure': 1, 'eye-right-closure': 1},
    '皱': {'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'eye-left-slit': .45, 'eye-right-slit': .45, 'nose-compression': .4},
    '咧': {'mouth-retraction': .7, 'mouth-upward-retraction': .5, 'nose-left-elevation': .5, 'nose-right-elevation': .5},
}

FK = '底形鼻眼嘴颌眉耳情老渊'   # 只动脸的键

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
            '老': sum(target(f'macrodetails/{r}-{sex}-old', n) for r in R) / 3 - sum(R.values()) / 3,
        }
        def T(**k):   # 名字里 _ 当 -，e_ 开头的左右眼一起，c_ 颊，r_ 耳
            o = np.zeros((n, 3))
            for a, x in k.items():
                a = a.replace('_', '-'); g, a = a.split('-', 1)
                fs = {'e': ('eyes/l-eye-', 'eyes/r-eye-'), 'c': ('cheek/l-cheek-', 'cheek/r-cheek-'), 'r': ('ears/l-ear-', 'ears/r-ear-')}.get(g)
                for f in fs or ({'brow': 'eyebrows', 'fore': 'forehead'}.get(g, g) + '/' + {'brow': 'eyebrows', 'fore': 'forehead'}.get(g, g) + '-',): o += target(f + a, n) * x
            return o
        mean = sum(R.values()) / 3; ideal = target(f'macrodetails/proportions/{sex}-young-averagemuscle-averageweight-idealproportions', n) * .7   # 往端正的比例靠，三种底子权重合起来恒为一
        for q, r in (('白', 'caucasian'), ('黄', 'asian'), ('黑', 'african')): keys['底' + q] = R[r] - mean + ideal
        for q, k in FACES.items(): keys[q] = T(**k)
        for q, k in MOODS.items(): keys['情' + q] = sum(target('expression/units/caucasian/' + f, n) * x for f, x in k.items())
        keys['渊'] = T(e_scale_incr=.4, e_trans_out=.25, head_invertedtriangular=.4, c_bones_incr=.3)
        rig = json.load(open(MP + '/rigs/standard/rig.game_engine.json')); rig = rig.get('bones', rig)
        W = json.load(open(MP + '/rigs/standard/weights.game_engine.json'))['weights']
        W0 = W; groups = {}
        for g, f, _ in self.faces: groups.setdefault(g, set()).update(f)
        def pt(e, vv):
            if 'cube_name' in e: return vv[list(groups[e['cube_name']])].mean(0)
            if 'vertex_indices' in e: return vv[e['vertex_indices']].mean(0)
            if 'vertex_index' in e: return vv[e['vertex_index']]
            return np.array(e['default_position'])
        hm = np.zeros(n)
        for g, x in (('head', 1), ('neck_01', .35)):
            for vi, y in W0[g]: hm[vi] += x * y
        ez = base[list(groups['helper-l-eye'])].mean(0)[2]; cr = np.clip((base[:, 2] - ez - .045) / .03, 0, 1); hm = np.clip(hm, 0, 1) * (1 - .8 * cr)   # 只动脸；头盖骨少动，帽子才戴得住
        nk = np.zeros(n)
        for vi, y in W0['neck_01']: nk[vi] = y * (1 - y) * 4 * (base[vi, 2] > ez - .14)
        for a in keys:   # 底子之间的身高差会把头整个抬起来，按颈根的位移扣掉
            if a[0] in FK: keys[a] = keys[a] - (keys[a] * nk[:, None]).sum(0) / nk.sum()
            if a[0] in FK: keys[a] = keys[a] * hm[:, None]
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

class Proxy:
    """MakeHuman 的附件（头发、睫毛、眉毛）：按 mhclo 里记的三角绑定贴到底模上，体型和脸型变化自动跟着走"""
    def __init__(self, h, path):
        L = open(path).read().splitlines(); sc = {}; rows = []; on = False
        for l in L:
            p = l.split()
            if not p or p[0][0] == '#': continue
            if p[0] in ('x_scale', 'y_scale', 'z_scale'): sc[p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
            elif p[0] == 'verts': on = True
            elif on:
                try: rows.append([float(x) for x in p])
                except ValueError: on = not rows   # 有的文件在这里夹了一行材质名
        I = np.array([[int(r[0]), int(r[1]), int(r[2])] if len(r) > 1 else [int(r[0])] * 3 for r in rows]); B = np.array([r[3:6] if len(r) > 1 else [1, 0, 0] for r in rows]); O = np.array([r[6:9] if len(r) > 1 else [0, 0, 0] for r in rows])
        self.I, self.B = I, B
        def fit(v):   # 原坐标 x 右 y 上 z 前，这里 x 右 y 后 z 上
            s = [abs(v[sc[a][0], i] - v[sc[a][1], i]) / sc[a][2] if a in sc else .1 for a, i in (('x', 0), ('y', 2), ('z', 1))]
            return np.einsum('vk,vki->vi', B, v[I]) + np.stack([O[:, 0] * s[0], -O[:, 2] * s[2], O[:, 1] * s[1]], 1)
        self.v = fit(h.v); self.k = {q: np.einsum('vk,vki->vi', B, h.keys[q][I]) for q in h.keys}
        self.w = np.einsum('vk,vkb->vb', B.clip(0), h.w[I]); self.w /= self.w.sum(1, keepdims=True)
        vt = []; self.f = []; self.uv = []
        for l in open(path[:-5] + 'obj'):
            p = l.split()
            if not p: continue
            if p[0] == 'vt': vt.append((float(p[1]), float(p[2])))
            elif p[0] == 'f': q = [x.split('/') for x in p[1:]]; self.f.append([int(x[0]) - 1 for x in q]); self.uv.append([vt[int(x[1]) - 1] for x in q])
