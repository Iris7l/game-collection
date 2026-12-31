"""五官贴图：把脸上每个像素还原到三维位置，再按位置画眉、唇、发际、胡茬、眼线、皱纹。face_mask.py 输出目录 MakeHuman附件目录"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, mh, rig
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
N = 4096; BOX = (.62, .17, .94, .87)   # 只留脸和头皮那块展开图
def noise(u, v, seed):   # 平滑噪声，0..1
    g = np.random.default_rng(seed).random((256, 256)); return map_coordinates(g, [np.mod(v, 256), np.mod(u, 256)], order=1, mode='wrap')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
for sex, tag in (('male', 'm'), ('female', 'f')):
    bpy.ops.wm.read_factory_settings(use_empty=True); arm, UH, UT = rig.ual_rig(); h = mh.Human(sex, UH, UT)
    ey = h.v[sorted(h.groups['helper-l-eye'])].mean(0); hz = h.heads['Head'][2]; P = np.full((N, N, 3), np.nan, 'f')
    for g, f, u in h.faces:
        if g != 'body': continue
        V = h.v[f]
        if V[:, 2].mean() < ey[2] - .17 or abs(V[:, 0]).max() > .13: continue
        for t in ((0, 1, 2), (0, 2, 3)) if len(f) == 4 else ((0, 1, 2),):
            A = h.vt[[u[i] for i in t]] * [N, -N] + [0, N]; B = V[list(t)]; lo = np.maximum(np.floor(A.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(A.max(0)).astype(int) + 2, N)
            X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); d = (A[1, 1] - A[2, 1]) * (A[0, 0] - A[2, 0]) + (A[2, 0] - A[1, 0]) * (A[0, 1] - A[2, 1])
            if abs(d) < 1e-9: continue
            a = ((A[1, 1] - A[2, 1]) * (X - A[2, 0]) + (A[2, 0] - A[1, 0]) * (Y - A[2, 1])) / d; b = ((A[2, 1] - A[0, 1]) * (X - A[2, 0]) + (A[0, 0] - A[2, 0]) * (Y - A[2, 1])) / d; c = 1 - a - b; e = .03; m = (a > -e) & (b > -e) & (c > -e)
            P[lo[1]:hi[1], lo[0]:hi[0]][m] = (a[..., None] * B[0] + b[..., None] * B[1] + c[..., None] * B[2])[m]
    ok = ~np.isnan(P[..., 0]); x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); dz = z - ey[2]; dy = y - ey[1]; front = ok & (dy < .045)
    st = noise(x * 5200 + dz * 2600, dz * 700, 1); fine = noise(x * 2600 + 99, dz * 2600, 2); big = noise(x * 260 + 40, dz * 260 + y * 200, 3)
    # 眉：弧线，内粗外细，按毛流断开
    t = np.clip((ax - .010) / .046, 0, 1); mid = .0215 + .0065 * np.sin(np.pi * np.clip(t * .92, 0, 1)) - .004 * t; th = (.0066 if sex == 'male' else .0046) * (1 - .58 * t); brow = front * ss(1, .45, abs(dz - mid) / th) * ss(.009, .014, ax) * ss(.058, .050, ax) * (.55 + .55 * ss(.25, .6, st))
    # 唇：上唇带唇峰，下唇略厚；口裂压一道暗线
    q = np.clip(ax / .0245, 0, 1); m0 = -.0690; up = .0072 * (1 - q ** 1.8) * (1 - .22 * np.exp(-(ax / .003) ** 2)); dn = .0088 * (1 - q ** 2.4); lip = front * (dy < .02) * np.where(dz > m0, ss(1.15, .75, (dz - m0) / np.maximum(up, 1e-5)), ss(1.15, .75, (m0 - dz) / np.maximum(dn, 1e-5))) * (q < 1); 
    # 头皮：额头高，鬓角下探，后脑到颈；边缘是一根根渐稀的
    line = .053 - np.clip((dy - .050) * 1.35, 0, .135) + .006 * (big - .5) - .006 * np.exp(-((ax - .068) / .010) ** 2) * (dy > .02); scalp = ok * ss(-.004, .006, dz - line + .006 * (st - .5)) * (dz > -.10)
    # 胡茬：两腮、下巴、上唇，鼻唇沟以内的颊部没有
    cheek = -.050 - .020 * np.exp(-((ax - .034) / .016) ** 2) + np.clip(dy - .02, 0, .05) * .9; stub = ok * (dy < .075) * ss(.004, -.006, dz - cheek) * ss(-.142, -.112, dz) * (1 - lip); stub = np.maximum(stub, front * ss(.028, .020, ax) * ss(-.045, -.050, dz) * ss(-.066, -.062, dz) * (1 - lip)); stub *= .55 + .45 * fine
    # 眼线与眼窝：离眼球中心的距离
    d = np.sqrt((ax - ey[0]) ** 2 + dy ** 2 + dz ** 2); r0 = np.nanmin(np.where(front, d, np.nan)); lash = front * ss(r0 + .0042, r0 + .0012, d) * (.45 + .55 * ss(-.002, .003, dz)); sock = front * ss(.026, .013, np.hypot(ax - ey[0], (dz + .003) * 1.2)) * (1 - brow)
    # 皱纹：抬头纹、鱼尾、法令、眼袋
    wr = ss(.0016, .0002, abs(np.mod(dz + .0022 * np.sin(ax * 70) + .001 * big, .0105) - .005)) * ss(.034, .040, dz) * ss(.060, .054, dz) * ss(.055, .035, ax)
    wr = np.maximum(wr, ss(.0016, .0003, abs(np.mod((dz + .002) / np.maximum(ax - .036, .004) * .012 + .003, .006) - .003)) * ss(.049, .053, ax) * ss(.070, .060, ax) * ss(.017, .009, abs(dz)))
    nl = .0165 + (-.034 - dz) * .52; wr = np.maximum(wr, ss(.0030, .0004, abs(ax - nl)) * ss(-.030, -.040, dz) * ss(-.082, -.070, dz)); wr = np.maximum(wr, .8 * ss(.0018, .0003, abs(dz + .0165 - 14 * (ax - ey[0]) ** 2)) * ss(.015, .010, abs(ax - ey[0]))) * front
    flush = front * np.maximum(np.exp(-(((ax - .040) / .017) ** 2 + ((dz + .034) / .017) ** 2)), np.exp(-((ax / .012) ** 2 + ((dz + .036) / .012) ** 2)))
    A = np.stack([brow, lip, scalp, stub], 2); B = np.stack([np.maximum(lash, 0), sock, wr, flush], 2)
    for k, M in (('a', A),):   # 眼窝、皱纹、血色现在由真人皮肤贴图提供
        M = np.nan_to_num(M); M = np.stack([gaussian_filter(M[..., i], .8) for i in range(4)], 2); q8 = (np.clip(M, 0, 1) * 255).astype('u1'); im = Image.merge('RGBA', [Image.fromarray(q8[..., i]).crop([int(q * N) for q in BOX]).resize((1024, 2048), Image.LANCZOS) for i in range(4)])   # 分通道缩小，不然透明处颜色会被清掉
        im.save(f'{sys.argv[1]}/face_{tag}{k}.png', optimize=True)
    # 十二种眉毛：把素材里的眉毛片投到脸的展开图上
    from mathutils import Vector; from mathutils.bvhtree import BVHTree
    reg = front & (dz > -.004) & (dz < .046) & (ax < .066); reg[:, :int(BOX[0] * N)] = False; Y, X = np.nonzero(reg); bx = [X.min() / N, Y.min() / N, (X.max() + 1) / N, (Y.max() + 1) / N]; rows = []
    for i in range(1, 13):
        q = mh.Proxy(h, f'{sys.argv[2]}/eyebrows/eyebrow{i:03}/eyebrow{i:03}.mhclo'); im = np.asarray(Image.open(f'{sys.argv[2]}/eyebrows/eyebrow{i:03}/eyebrow{i:03}.png').convert('RGBA'), 'f')[..., 3] / 255; T = [t for f in q.f for t in ((f[0], f[1], f[2]), (f[0], f[2], f[-1]))[:len(f) - 2]]; TU = [t for u in q.uv for t in ((u[0], u[1], u[2]), (u[0], u[2], u[-1]))[:len(u) - 2]]; bv = BVHTree.FromPolygons([tuple(a) for a in q.v], T); M = np.zeros((N, N), 'f')
        for a, b in zip(Y[::1], X[::1]):
            if (a | b) & 1: continue   # 隔行取样，最后反正要缩小
            o = Vector(P[a, b]); c, _, k, d = bv.find_nearest(o)
            if d > .009: continue
            A0, B0, C0 = (q.v[t] for t in T[k]); m = np.linalg.lstsq(np.stack([B0 - A0, C0 - A0], 1), np.array(c) - A0, rcond=None)[0]; u = np.array(TU[k][0]) * (1 - m.sum()) + np.array(TU[k][1]) * m[0] + np.array(TU[k][2]) * m[1]; far = (o - c).length
            if far > .0068: continue
            M[a:a + 2, b:b + 2] = im[int((1 - u[1]) * 511.9) % 512, int(u[0] * 511.9) % 512]
        rows.append(Image.fromarray((M * 255).astype('u1')).crop([round(t * N) for t in bx]).resize((256, 512), Image.LANCZOS))
    W = Image.new('L', (256, 512 * 12)); [W.paste(t, (0, 512 * i)) for i, t in enumerate(rows)]; W.save(f'{sys.argv[1]}/brow_{tag}.png', optimize=True); print('眉框', tag, [round(t, 5) for t in bx])
    print(sex, int(ok.sum()), ey, r0, os.path.getsize(f'{sys.argv[1]}/face_{tag}a.png'))
