import sys, os; sys.path.insert(0, 'tools/art/47')
from xt_lib import *
import importlib, time
OUT = 'tools/art/out'; IMG = 'tools/art/47/img'
def main():
    a = sys.argv[1:]; what = [x[1:] for x in a if x[0] == '-']; ids = [x for x in a if x[0] != '-']
    for i in ids:
        t0 = time.time(); reset(); M = importlib.import_module('b_main') if i == 'main' else importlib.import_module('b_all').B[i]; m = M.build(); m.build(); m.tris = sum(len(p.vertices)-2 for p in m.obj.data.polygons); r = M.ruin() if hasattr(M, 'ruin') and 'nr' not in what else None
        if r: r.build(); r.tris = sum(len(p.vertices)-2 for p in r.obj.data.polygons)
        rep = report(m); rep['ruin'] = r.tris if r else 0; rep['ruin_back'] = round(r.backface, 4) if r else 0; print(json.dumps(rep, ensure_ascii=False), 'build %.1fs' % (time.time()-t0), flush=True)
        if 'x' in what:
            m.export(OUT); json.dump(rep, open(f'tools/art/47/rep_{i}.json', 'w'))
            f = f'{OUT}/{m.id}.anim.json'; J = json.load(open(f)); J['sockets'] = m.sockets; J['turret'] = getattr(m, 'turret', None); json.dump(J, open(f, 'w'), separators=(',', ':'))
            if r: r.export(OUT)
        W, H = 720, 620; im = []
        def go(k, *a, **q): shot(*a, f'{IMG}/{i}_{k}.png', w=W, h=H, samples=20, **q); im.append(f'{IMG}/{i}_{k}.png')
        if 'c' in what: go('a', [m], az=-40, elev=30); go('b', [m], az=-90, elev=55)
        if 'd' in what: go('d', [m], az=30, elev=40)
        if 'r' in what and r: go('r', [r], az=-60, elev=50)
        if 'p' in what: c = 'produce' if 'produce' in m.clips else next((k for k in ('attack', 'reveal') if k in m.clips), 'idle'); go('p', [m], az=-60, elev=42, clip=c, times=(.1, .35, .6, .85), cols=2)
        if im:
            from PIL import Image; S_ = Image.new('RGB', (W*len(im), H)); [S_.paste(Image.open(q).convert('RGB'), (W*k, 0)) for k, q in enumerate(im)]; S_.save(f'{IMG}/{i}_s.png')
        if 't' in what: print(m.geotris[:10], m.worst, r.worst if r else 0)
        print('done %.1fs' % (time.time()-t0), flush=True)
main()
