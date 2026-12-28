import sys, importlib, time; sys.path[:0] = ['tools/art/46', 'tools/art']
from jk import *
def go(name, *shots, out='tools/art/out', export=True):
    reset(); m = importlib.import_module(name).build(); t0 = time.time(); m.build()
    if export:
        m.export(out, m.speeds); A = ANCH(m)
        if A: json.dump(A, open(f'{out}/{m.id}.anchors.json', 'w'))
    report(m)
    for c, v in m.speeds.items(): print(' slip', c, slip(m, c, v, m.feet) if m.feet else '-')
    for c in m.clips:
        if c not in m.speeds and m.feet: print(' static', c, {k: v[3] for k, v in slip(m, c, 0, m.feet).items()})
    print('ikmiss', round(getattr(m, 'miss', 0), 4), 'build s', round(time.time()-t0, 1)); return m
def ANCH(m):   # 炮口、火、烟的位置（建模坐标，静止姿态）
    q = lambda part, v: [dict(part=part, pos=[round(float(x), 4) for x in v])]
    if m.id == 'js_dragon':
        import dragon as d; return dict(muzzle=q('kC', d.O+d.AX*1.44), fire=q('kA', d.O+d.AX*-1.46), smoke=q('kA', d.O+d.RT @ Vector((-1.10, 0, .47))+Vector((-.09, 0, .45))))
    if m.id == 'js_walker': P = m.P('blaze').pivot; return dict(muzzle=q('stack', P+Vector((0, 0, .15))), fire=q('stack', P+Vector((0, 0, .05))), smoke=q('stack', P+Vector((0, 0, .2))))
def shots(m, which):
    I = 'tools/art/46/img/'; os.makedirs(I, exist_ok=True); n = m.id; big = max(max(abs(c) for c in v.co) for v in m.obj.data.vertices)
    if 'n' in which: preview([m], I+n+'_near.png', 'jinshan', clip='idle', times=(0,), w=1100, h=900, samples=40, elev=22, dist=big*4.1)
    if 't' in which: preview([m], I+n+'_top.png', 'jinshan', clip='idle', times=(0,), w=900, h=800, samples=24, elev=55, dist=big*4.4)
    if 'w' in which: preview([m], I+n+'_walk.png', 'jinshan', clip='walk', times=(0, .25, .5, .75), w=1700, h=480, samples=12, elev=24)
    if 'a' in which:
        for c in m.clips:
            if c in ('idle', 'walk'): continue
            sec, _, loop, ev = m.clips[c]; h = ev.get('hit'); ts = (0, .25, .5, .75) if loop else ((h*.55/sec, h/sec, (h+.12)/sec, .7) if h and h > .1 else (.1, .3, .5, .72, .95))
            preview([m], I+f'{n}_{c}.png', 'jinshan', clip=c, times=ts, w=1700, h=520, samples=12, elev=16)
    if 'g' in which: preview([m], I+n+'_game.png', 'jinshan', clip='walk', times=(0, .3, .6), w=1280, h=720, samples=16, game=True)
SH = {'js_dragon': [('walk', (0, .3, .6)), ('deploy', (.42, .9, 1.8)), ('attack', (.7, .85, 1.2)), ('deployed_attack', (.7, .85, 1.2))], 'js_walker': [('walk', (0, .2, .4)), ('walk', (.55, .7, .1)), ('attack', (.30, .42, .6)), ('produce', (0, 2.3, 3.3))]}
def sheets(m, which):
    """45 号 sheet 的出图：近景一张，动作拼一张"""
    sys.path.insert(0, 'tools/art/45'); from base import sheet; from PIL import Image; I = 'tools/art/46/img/'; n = m.id; g = 3.4
    if 'N' in which: sheet([(m, 'idle', 0, 0), (m, 'idle', 0, 165)], I+n+'_near.png', w=1400, h=700, samples=28, lens=70, gap=3.7, zc=1.0, elev=28, fill=7.6)
    if 'A' in which:
        R = []
        for r, (c, ts) in enumerate(SH[n]): p = f'{I}_{n}{r}.png'; sheet([(m, c, t, -10) for t in ts], p, w=900, h=360, samples=10, lens=70, gap=g, zc=1.15, elev=26, fill=10.2); R.append(Image.open(p).convert('RGB'))
        S_ = Image.new('RGB', (1800, 720)); [S_.paste(im, (900*(i % 2), 360*(i//2))) for i, im in enumerate(R)]; S_.save(I+n+'_act.png')
if __name__ == '__main__':
    m = go(sys.argv[1]); w = sys.argv[2] if len(sys.argv) > 2 else 'nt'; shots(m, w); sheets(m, w)
