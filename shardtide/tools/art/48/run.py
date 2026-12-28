import sys, time, importlib
from parts import *
import parts
for f in ('b1', 'b2', 'b3', 'b4'):
    try: importlib.import_module(f)
    except ModuleNotFoundError as e:
        if e.name != f: raise
ALL = {**REG, **RUIN}
def go(id, img=True, w=900, h=720, samples=14, clip=None, times=(0,), elev=40, game=False, lens=50, export=True, tag='', dist=None):
    t0 = time.time(); reset(); m = ALL[id](); m.build(); tris = m.tris
    if export: m.export()
    z = max(v.co.z for v in m.obj.data.vertices); xs = [abs(v.co.x) for v in m.obj.data.vertices]; ys = [abs(v.co.y) for v in m.obj.data.vertices]
    print(f'{id}: tris {tris} parts {len(m.parts)} h {z:.2f} ext {max(xs):.2f},{max(ys):.2f} team {topview_team(m, 120)*100:.1f}% t {time.time()-t0:.0f}s', flush=True)
    if img: shot(m, id+tag, clip, times, w, h, samples, elev, dist or max(z*1.25, max(xs)*2.0, max(ys)*2)*lens/36*1.45, lens=lens)
    return m
def sheet(ids, path, cols, w=360, h=320, label=False):
    from PIL import Image
    im = Image.new('RGB', (cols*w, -(-len(ids)//cols)*h))
    for k, i in enumerate(ids): im.paste(Image.open(f'{IMG}/{i}.png').convert('RGB').resize((w, h)), (k % cols*w, k//cols*h))
    im.save(path)
if __name__ == '__main__':
    for id in sys.argv[1:]:
        if id == '-n': continue
        go(id, '-n' not in sys.argv)
