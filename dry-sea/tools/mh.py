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

# 十四张脸：白、黄、黑三种底子各占多少，再加各自的特征。每个人由一张为主、另一张为辅混成
FACES = [
    (.9, .1, .0, dict(head_rectangular=.8, chin_width_incr=.7, chin_prominent_incr=.6, nose_hump_incr=.7, nose_scale_vert_incr=.4, brow_trans_down=.6, e_height2_decr=.5, mouth_scale_horiz_incr=.3)),   # 方颌驼峰鼻
    (.1, .9, .0, dict(head_round=.9, c_volume_incr=.8, nose_scale_vert_decr=.5, nose_width3_incr=.5, e_eyefold_down=.5, chin_height_decr=.5, mouth_scale_horiz_decr=.2)),   # 圆脸短鼻
    (.0, .1, .9, dict(head_oval=.7, c_bones_incr=.8, nose_width3_incr=.4, mouth_upperlip_volume_incr=.4, chin_prominent_incr=.4, fore_scale_vert_incr=.15)),   # 高颧厚唇
    (.8, .0, .2, dict(head_invertedtriangular=.9, chin_width_decr=.8, nose_scale_vert_incr=.9, nose_point_down=.7, nose_scale_depth_incr=.6, c_inner_decr=.8, e_scale_decr=.3)),   # 尖脸长鼻
    (.3, .7, .0, dict(head_square=.9, chin_width_incr=1., c_bones_incr=.7, nose_compression_compress=.5, brow_trans_down=.4, mouth_scale_horiz_incr=.6, e_corner2_up=.7)),   # 宽颌吊眼
    (.5, .1, .4, dict(head_triangular=.8, chin_height_incr=.6, c_volume_incr=.5, nose_volume_incr=.8, nose_point_width_incr=.7, mouth_angles_down=.7, e_bag_incr=.8)),   # 下宽蒜头鼻
    (.9, .0, .1, dict(head_diamond=.9, c_inner_decr=1., c_bones_incr=1., nose_curve_convex=.8, nose_scale_depth_incr=.7, chin_cleft_incr=.7, e_push1_in=.4, brow_trans_forward=.6)),   # 鹰钩鼻凹颊
    (.2, .3, .5, dict(head_fat_incr=1., chin_jaw_drop_incr=.5, nose_width2_incr=.6, nose_scale_horiz_incr=.5, e_scale_decr=.4, mouth_lowerlip_volume_incr=.6, r_wing_incr=.7)),   # 胖脸招风耳
    (.4, .6, .0, dict(head_scale_vert_incr=.35, head_scale_horiz_decr=.5, nose_scale_vert_incr=.5, nose_width1_decr=.5, chin_height_incr=.8, brow_angle_up=.6, e_trans_in=.4, mouth_scale_horiz_decr=.4)),   # 长脸窄鼻
    (.0, .3, .7, dict(head_rectangular=.6, chin_prognathism_incr=.7, nose_base_up=.5, nose_flaring_incr=.8, e_trans_out=.5, fore_nubian_incr=.5, mouth_scale_vert_incr=.4)),   # 突颌宽眼
    (.7, .3, .0, dict(head_age_decr=.7, chin_triangle=.6, nose_point_up=.8, nose_scale_vert_decr=.4, e_scale_incr=.6, mouth_cupidsbow_incr=.6, c_volume_incr=.3, brow_trans_up=.5)),   # 翘鼻大眼
    (.5, .5, .0, dict(head_fat_decr=1., c_inner_decr=.9, chin_prominent_decr=.7, nose_greek_incr=.6, mouth_trans_forward=.4, e_eyefold_angle_down=.8, e_corner2_down=.7, r_scale_incr=.6)),   # 缩颌垂眼
    (.3, .0, .7, dict(head_square=.6, chin_bones_incr=.8, brow_trans_forward=.8, brow_trans_down=.7, nose_width1_incr=.8, nose_trans_out=.2, mouth_lowerlip_height_incr=.4, e_height1_decr=.5)),   # 粗眉骨
    (.0, 1., .0, dict(head_oval=.8, c_bones_incr=.4, chin_width_decr=.5, nose_scale_depth_decr=.5, e_epicanthus_in=.6, e_corner2_up=.4, mouth_scale_vert_decr=.4, fore_scale_vert_incr=.1)),   # 鹅蛋脸
]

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
        mean = sum(R.values()) / 3
        for i, (c, a, f, k) in enumerate(FACES): keys['脸%d' % i] = (R['caucasian'] * c + R['asian'] * a + R['african'] * f) - mean + T(**k)
        keys['渊'] = T(e_scale_incr=1, e_trans_out=1, head_invertedtriangular=1, head_scale_vert_incr=1)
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
            if a[0] in '脸老渊': keys[a] = keys[a] - (keys[a] * nk[:, None]).sum(0) / nk.sum()
            if a[0] in '脸老渊': keys[a] = keys[a] * hm[:, None]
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
