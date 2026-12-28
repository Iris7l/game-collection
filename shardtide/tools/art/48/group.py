"""group.py 输出图 elev dist w h id@x,y,rot ... 一次建多座，同图渲染（近景合影与游戏距离都用它）"""
import sys; sys.path.insert(0, 'tools/art/49'); import run; from jslib import reset; import kit49
def main(o, elev, dist, w, h, *its):
    reset(); M = {}; L = []
    for s in its:
        i, p = s.split('@'); x, y, r = map(float, p.split(','))
        if i not in M: M[i] = run.ALL[i](); M[i].build(); M[i].meta = {}
        L.append(dict(m=M[i], at=(x, y), rot=r, pal='jinshan'))
    xs = [l['at'][0] for l in L]; ys = [l['at'][1] for l in L]
    kit49.render(L, o, tgt=((min(xs)+max(xs))/2, (min(ys)+max(ys))/2, .9), w=int(w), h=int(h), samples=16, elev=float(elev), dist=float(dist))
main(*sys.argv[1:])
