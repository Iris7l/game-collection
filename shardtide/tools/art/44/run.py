"""用法: heavy python3 run.py <ewer|lotus|gourd|urn> <标签> [sheet ...]  出图到 shots/"""
import sys; from c44 import *; import importlib
name, tag = sys.argv[1], sys.argv[2]; want = sys.argv[3:]; reset(); M = importlib.import_module(name); m = M.build(); m.build(); finish(m, M.SOCK, M.SPEED)
if hasattr(M, 'measure'): print(M.measure(m))
print('team', team_share(m)); print('seam', {k: seam(m, k) for k, v in m.clips.items() if v[2]}); print('leg overreach', {k: round(l.err, 3) for k, l in getattr(m, 'legs', {}).items()})
H = max(v.co.z for v in m.obj.data.vertices); R = max(math.hypot(v.co.x, v.co.y) for v in m.obj.data.vertices)
for w in want:
    if w == 'near': preview([m], f'{SHOT}/{name}_{tag}_near.png', clip='idle', times=(0,), w=900, h=900, samples=32, elev=22, dist=H*3.3, lens=60)
    elif w == 'top': preview([m], f'{SHOT}/{name}_{tag}_top.png', clip='idle', times=(0,), w=900, h=700, samples=24, elev=55, dist=max(H, R*1.4)*3.6, lens=60)
    elif w == 'game': preview([m], f'{SHOT}/{name}_{tag}_game.png', clip='walk', times=(0, .25, .5, .75), w=1280, h=420, samples=32, game=True, gap=max(1.6, R*2.6), lens=72)
    else:
        c, *ts = w.split(':'); ts = [float(x) for x in ts[0].split(',')]; g = R*2.05; n = len(ts); d = max(g*n*50/36*1.02, H*2.2); preview([m], f'{SHOT}/{name}_{tag}_{c}.png', clip=c, times=ts, w=1400, h=int(min(800, 1400*(H*1.5)/(g*n))), samples=16, elev=24, dist=d, gap=g)
