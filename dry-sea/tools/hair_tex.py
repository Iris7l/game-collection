"""头发、眉毛、虹膜贴图。hair_tex.py 素材目录(含 hair/ eyebrows/ eyelashes/ eyes/) 输出目录
hair.webp：竖排 9 层 1024²，RGB=去掉原色后的发丝明暗，A=透明。末两层：胡须丝、睫毛
eye.webp：横排 5 种虹膜 256²"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
S, O = sys.argv[1:3]; N = 1024
STY = ['short01', 'short02', 'short03', 'short04', 'bob02', 'long01', 'ponytail01']
def norm(im):
    a = np.asarray(im.convert('RGBA').resize((N, N), Image.LANCZOS), 'f') / 255; A = a[..., 3]; L = a[..., :3].mean(2)
    if A[:300].mean() > .9: A = np.where(L < .055, gaussian_filter((L > .06).astype('f'), 2), A)   # 辫子那张的底是黑的，没有透明
    w = gaussian_filter(A, 24) + 1e-4; m = gaussian_filter(L * A, 24) / w; f = gaussian_filter(L * A, .01)
    q = L / np.maximum(m, .02); q = np.clip(.5 * q ** 1.15, 0, 1)
    k = gaussian_filter(q * A, 6) / (gaussian_filter(A, 6) + 1e-3); q = np.where(A > .3, q, k)   # 边缘往外抹，缩小时不出黑边
    return q, A
def strands():   # 一排八束毛，上根下梢
    s = 2; im = Image.new('L', (N * s, N * s), 0); sh = Image.new('L', (N * s, N * s), 128); d = ImageDraw.Draw(im); e = ImageDraw.Draw(sh); r = np.random.default_rng(4); W = N * s // 8
    for c in range(8):
        for i in range(7):   # 每束几绺，根宽梢尖，长短不一
            x0 = c * W + W * (.12 + .76 * (i + r.uniform(.1, .9)) / 7); x1 = x0 + W * r.uniform(-.16, .16); y0 = N * s * r.uniform(0, .10); L = N * s * r.uniform(.50, .97); w0 = W * r.uniform(.045, .085); g = r.uniform(85, 190); b = r.uniform(-.05, .05) * W
            for k in range(60): t = k / 59; x = x0 + (x1 - x0) * t * t + b * np.sin(t * 3); y = y0 + (L - y0) * t; w = max(1.2, w0 * min(1, .5 + t * 4) * (1 - t ** 1.5)); y2 = y + (L - y0) / 59 + 2; d.rectangle([x - w, y, x + w, y2], 255); e.rectangle([x - w, y, x + w, y2], int(g)); e.rectangle([x - w * .35, y, x + w * .1, y2], int(min(255, g * 1.35)))
    return np.asarray(sh.resize((N, N), Image.LANCZOS), 'f') / 255, np.asarray(im.resize((N, N), Image.LANCZOS), 'f') / 255
R = [norm(Image.open(f'{S}/hair/{n}/{n}_diffuse.png')) for n in STY] + [strands()]
la = Image.open(f'{S}/eyelashes/eyelashes02/eyelashes02.png').convert('RGBA').resize((N, N), Image.LANCZOS); R.append((np.full((N, N), .12), np.asarray(la, 'f')[..., 3] / 255))
A = np.concatenate([np.dstack([q, q, q, a]) for q, a in R]); Image.fromarray((A * 255).clip(0, 255).astype('u1')).save(O + '/hair.webp', quality=82, alpha_quality=70, exact=True, method=5)
E = Image.new('RGB', (256 * 5, 256))
for i, n in enumerate(['brown', 'brownlight', 'grey', 'green', 'blue']):   # 右上那只眼睛的正中
    im = Image.open(f'{S}/eyes/materials/{n}_eye.png').convert('RGB'); E.paste(im.crop((718 - 130, 304 - 130, 718 + 130, 304 + 130)).resize((256, 256), Image.LANCZOS), (i * 256, 0))
E.save(O + '/eye.webp', quality=88)
print({f: os.path.getsize(f'{O}/{f}') // 1024 for f in ('hair.webp', 'eye.webp')})
