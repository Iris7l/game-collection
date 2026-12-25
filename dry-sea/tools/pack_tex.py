"""把 CC0 贴图统一成枯海的色调，打包成贴图阵列：albedo+高度 / 法线xy+粗糙+遮蔽。"""
from PIL import Image
import numpy as np, sys
SRC = '/home/user/dl/tex/'; OUT = sys.argv[1] if len(sys.argv) > 1 else 'game/tex'
def rd(a, k, n, g=False):
    im = Image.open(f'{SRC}{a}/{k}.jpg').convert('L' if g else 'RGB').resize((n, n), Image.LANCZOS); return np.asarray(im, 'f4') / 255
def tone(d, mean, sat, con=1.0):
    """拉到指定平均色，压饱和度，外来贴图因此像同一片海床"""
    l = d.mean(-1, keepdims=True); d = l + (d - l) * sat; m = d.reshape(-1, 3).mean(0); return np.clip((d - m) * con + np.array(mean), 0.01, 1)
def pack(name, rows, n=1024):
    A, N = [], []
    for a, mean, sat, con in rows:
        d = tone(rd(a, 'd', n), mean, sat, con); h = rd(a, 'h', n, True); h = (h - h.min()) / max(1e-3, h.max() - h.min()); no = rd(a, 'n', n); arm = rd(a, 'arm', n)
        A.append(np.dstack([d, h])); N.append(np.dstack([no[..., :2], arm[..., 1], arm[..., 0]]))
    for s, X in (('a', A), ('n', N)):
        Image.fromarray((np.vstack(X) * 255).astype('u1')).save(f'{OUT}/{name}_{s}.webp', quality=93, exact=True)
        open(f'{OUT}/{name}_{s}.webp.import', 'w').write(f'[remap]\n\nimporter="2d_array_texture"\ntype="CompressedTexture2DArray"\n\n[deps]\n\nsource_file="res://tex/{name}_{s}.webp"\n\n[params]\n\ncompress/mode=2\ncompress/high_quality=false\ncompress/channel_pack=1\nmipmaps/generate=true\nmipmaps/limit=-1\nslices/horizontal=1\nslices/vertical={len(rows)}\n')
pack('ground', [('mud_cracked_dry_03', (.70, .675, .62), .35, .75), ('coast_sand_01', (.56, .49, .39), .7, .9), ('coral_gravel', (.60, .55, .47), .55, 1.), ('cliff_side', (.47, .43, .37), .5, 1.05), ('coral_mud_01', (.30, .285, .25), .6, 1.), ('dry_ground_rocks', (.50, .44, .355), .6, .9)])
pack('build', [('rusty_painted_metal', (.40, .40, .385), .55, .9), ('rusty_metal_02', (.33, .20, .115), .8, 1.), ('rust_coarse_01', (.34, .215, .13), .8, 1.), ('rusty_corrugated_iron', (.36, .27, .21), .8, 1.),
               ('old_planks_02', (.33, .275, .21), .7, 1.), ('rusty_metal_sheet', (.29, .235, .185), .7, 1.), ('dark_wooden_planks', (.17, .13, .10), .7, 1.), ('coral_mud_01', (.56, .52, .46), .5, .8)])
G = (.5, .5, .5)
pack('wear', [('rough_linen', G, .15, .9), ('hessian_230', G, .15, .9), ('brown_leather', G, .25, 1.2), ('rusty_painted_metal', G, .8, 1.1), ('riet_01', G, .3, 1.), ('waffle_pique_cotton', G, .1, 1.)], 512)
