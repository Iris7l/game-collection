"""世界图：从高度图、地貌和道路画出界面里用的那张图。python3 mapimg.py"""
import json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as gf, zoom
H = np.load('/tmp/claude-0/s/054929613457/scratchpad/w/H.npy')[:-1:4, :-1:4].astype('f4'); N = len(H)   # 8 米一格
T = np.asarray(Image.open('../game/tex/world_t.webp').convert('RGB').resize((N, N), 3)).astype('f4') / 127
bio = np.asarray(Image.open('../game/data/world_bio.bin').convert('L').resize((N, N), 0))
PAL = np.array([(.78, .74, .65), (.88, .90, .92), (.66, .50, .38), (.42, .47, .50), (.55, .54, .48), (.80, .66, .56), (.66, .58, .48), (.84, .70, .46), (.74, .68, .40), (.52, .51, .50), (.86, .82, .76), (.62, .63, .46)], 'f4')
C = np.dstack([gf(PAL[bio][..., i], 16) for i in range(3)]) * .8 + .2 * np.clip(T, 0, 1.3) * .6
gy, gx = np.gradient(H, 8.0); sh = np.clip(.5 - (gx + gy) * 1.5, .12, 1.0); deep = np.clip((-H - 2) / 25, 0, 1)[..., None]
C = C * (.55 + .62 * sh[..., None]); C = C * (1 - deep) + np.array((.10, .16, .18)) * deep
step = 12.0; c = np.abs(((H / step) % 1) - .5); C *= 1 - .10 * (c > .47)[..., None]
im = Image.fromarray((np.clip(C, 0, 1) * 255).astype('u1')).resize((N * 2, N * 2), 3); d = ImageDraw.Draw(im, 'RGBA'); w = json.load(open('../game/data/world.json')); f = lambda p: ((p[0] + 4096) / 4, (p[1] + 4096) / 4)
for r in w['roads'].values(): d.line([f(p) for p in r], fill=(70, 52, 36, 120), width=3, joint='curve')
im.save('../game/tex/map.webp', quality=82); im.resize((900, 900)).save('/tmp/claude-0/s/054929613457/scratchpad/w/map.jpg'); print(im.size)
