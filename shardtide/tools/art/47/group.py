"""合影、游戏距离、剪影。用法 group.py family|game|black|az<角度>"""
import sys; sys.path.insert(0, 'tools/art/47')
from xt_lib import *
import b_main, b_all
O = ['main', 'house', 'depot', 'barracks', 'works', 'lab', 'tower', 'age2a', 'age2b', 'age3a', 'age3b', 'bell']; what = sys.argv[1]; reset(); K.BVHTree = K.BVHTree; L = []
if what == 'black':      # 剪影不需要 AO
    K.BVHTree = type('B', (), {'FromPolygons': staticmethod(lambda *a, **k: type('Q', (), {'ray_cast': lambda s, *a: (None,)*4})())})
for k in O: m = (b_main if k == 'main' else b_all.B[k]).build(); m.build(); m.obj.hide_render = True; L.append(m)
I = 'tools/art/47/img/'; D = dict(zip(O, L)); G = [D[k] for k in ('main', 'works', 'age2b', 'age3a', 'barracks', 'age3b', 'age2a', 'lab', 'house', 'depot', 'tower', 'bell')]
if what == 'family': shot(G, I+'family.png', az=-50, elev=45, w=1800, h=1240, samples=22, cols=4, gap=6.5, dist=43, lens=50, center=(0, 0, 1.4))
elif what == 'game': shot(L, I+'game.png', az=-90, elev=55, w=1600, h=900, samples=24, cols=6, gap=6.2, dist=52, lens=50, center=(0, 0, .6))
elif what == 'black': shot(L, I+'black.png', az=-90, elev=55, w=1600, h=500, cols=12, gap=5.4, black=True, dist=95, center=(0, 0, 1))
else: shot(L, I+what+'.png', az=int(what[2:]), elev=50, w=1600, h=1000, samples=24, cols=4, gap=5.6, dist=40, center=(0, 0, 1))
