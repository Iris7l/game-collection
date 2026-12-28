"""run.py <id...> [-n 不出图] [-r 也做残基] [-x 不导出] [-c clip t]   造型、导出、出图。"""
import sys, time, importlib; sys.path.insert(0, 'tools/art/51')
from nylib import *
for f in ('n1_main', 'n2_low', 'n3_age', 'n4_ruin'):
    try: importlib.import_module(f)
    except ModuleNotFoundError as e:
        if e.name != f: raise
def go(id, img=True, export=True, clip=None, t=0.):
    t0 = time.time(); reset(); m = {**REG, **RUIN}[id](); m.build()
    if export: m.export(OUT)
    V = np.array([v.co for v in m.obj.data.vertices]); print(f'{id}: tris {m.tris} parts {len(m.parts)} h {V[:, 2].max():.2f} x {V[:, 0].min():.2f}..{V[:, 0].max():.2f} y {V[:, 1].min():.2f}..{V[:, 1].max():.2f} team {team55(m)*100:.1f}/{team55(m, -45)*100:.1f}% clips {list(m.clips)} t {time.time()-t0:.0f}s', flush=True)
    if img: views(m, vs=((-50, 25, 1.0), (-90, 55, 1.0), (-90, 55, .33)) if id in REG else ((-60, 40, 1.),), path=f'{IMG}/{id}'+(f'_{clip}' if clip else ''), clip=clip, t=t)
    print(f'  done {time.time()-t0:.0f}s', flush=True); return m
if __name__ == '__main__':
    a = sys.argv[1:]; clip = None; t = 0.
    if '-c' in a: k = a.index('-c'); clip, t = a[k+1], float(a[k+2]); del a[k:k+3]
    ids = [x for x in a if x[0] != '-']
    if ids == ['all']: ids = list(REG)
    if ids == ['ruins']: ids = list(RUIN)
    for i in ids: go(i, '-n' not in a, '-x' not in a, clip, t)
