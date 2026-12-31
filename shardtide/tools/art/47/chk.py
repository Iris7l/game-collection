"""逐件检查朝向：每个小件自身单独打光线，背面命中多于正面的列出来。"""
import sys; sys.path.insert(0, 'tools/art/47')
from xt_lib import *
import b_main, b_all
for i in ['main', 'house', 'depot', 'barracks', 'works', 'lab', 'tower', 'age2a', 'age2b', 'age3a', 'age3b', 'bell']:
    m = (b_main if i == 'main' else b_all.B[i]).build(); m.orient(); bad = []
    for p in m.parts:
        for k, (g, mat, tm) in enumerate(p.geo):
            V = [v.co for v in g.vertices]; c = sum(V, Vector())/len(V); ext = max((v-c).length for v in V); bv = BVHTree.FromPolygons(V, [tuple(f.vertices) for f in g.polygons]); fr = bk = 0
            for az in range(0, 360, 45):
                f = Vector((-C(R(55))*C(R(az)), -C(R(55))*S(R(az)), -S(R(55)))); r = Vector((-S(R(az)), C(R(az)), 0)); u = r.cross(f)
                for a in range(-4, 5):
                    for b in range(-4, 5):
                        q = bv.ray_cast(c+r*a/4.6*ext+u*b/4.6*ext-f*9, f)
                        if q[0]: fr += q[1].dot(f) < 0; bk += q[1].dot(f) > 0
            if bk > fr*.9 and bk > 3: bad.append((p.name, k, mat, bk, fr, tuple(round(x, 2) for x in c)))
    print(i, len(bad), bad[:14], flush=True)
