"""真人皮肤贴图：把 MakeHuman 的 CC0 皮肤裁成脸部图集和身体图集。skin_tex.py 皮肤目录 输出目录
先从 makehuman_system_assets_cc0.zip 里取出 skins/*/*.png，按 皮肤名.png 放进皮肤目录"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
src, out = sys.argv[1:3]; W = 2048; BOX = (.62, .17, .94, .87); HW, HH = 512, 2048   # 压缩贴图要 2 的幂次，不然引擎会放大，白占空间
HEAD = ['young_caucasian', 'young_asian', 'middleage_caucasian', 'middleage_asian', 'old_caucasian', 'old_asian', 'young_african', 'middleage_african', 'old_african']
BODY = ['young_caucasian', 'old_caucasian', 'middleage_african']
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def load(k, sex):
    n = k.rstrip('2') + '_' + sex + ('2' if k.endswith('2') else ''); return np.asarray(Image.open(f'{src}/{n}.png').convert('RGB')).astype('f') / 255
def plain(a):   # 躯干中段和零散小块一律换成大面积的平均肤色，边缘羽化
    m = np.zeros((W, W), 'f')
    for x0, y0, x1, y1 in ((.29, .27, .47, .34), (.30, .48, .46, .66), (.26, .63, .44, .80), (0, .35, .16, .46), (.74, .85, 1, 1), (.96, .74, 1, 1)): m[int(y0 * W):int(y1 * W), int(x0 * W):int(x1 * W)] = 1
    # 掌心与手指在 .36 以右、.80 以下，要留着
    m[int(.80 * W):, int(.36 * W):int(.53 * W)] = 0
    m = gaussian_filter(m, 14)[..., None]; c = np.median(a[int(.18 * W):int(.25 * W), int(.25 * W):int(.5 * W)].reshape(-1, 3), 0); return a * (1 - m) + c * m
for sex, t in (('male', 'm'), ('female', 'f')):
    H, B, ha, ba = [], [], [], []
    for k in HEAD:
        a = load(k, sex); face = a[int(.45 * W):int(.60 * W), int(.77 * W):int(.90 * W)].reshape(-1, 3); ha.append(np.median(lin(face), 0))
        H.append(Image.fromarray((a * 255).astype('u1')).crop([int(q * W) for q in BOX]).resize((HW, HH), Image.LANCZOS))
    for k in BODY:
        a = plain(load(k, sex)); ba.append(np.median(lin(a[int(.14 * W):int(.19 * W), int(.02 * W):int(.7 * W)].reshape(-1, 3)), 0)); B.append(Image.fromarray((a * 255).astype('u1')).resize((1024, 1024), Image.LANCZOS))
    for n, L in (('skin', H), ('body', B)):
        w, h = L[0].size; im = Image.new('RGB', (w * len(L), h)); [im.paste(q, (i * w, 0)) for i, q in enumerate(L)]; im.save(f'{out}/{n}_{t}.webp', quality=92, method=5)
    for n, q in (('SKIN', ha), ('BODY', ba)): print(f'"{n}_{t}": [' + ', '.join('Vector3(%.3f, %.3f, %.3f)' % tuple(v) for v in q) + '],')
