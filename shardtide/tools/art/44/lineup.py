"""汐庭八个单位的合影与游戏距离对照。python3 lineup.py <near|game|both> 输出到 shots/"""
import sys; sys.path[:0] = ['tools/art/43', 'tools/art/44']
import xt43, big, ewer; from xt_lib import *; reset(); md = sys.argv[1]; L = []
for f in (xt43.worker, xt43.spear, xt43.sling, ewer.build, xt43.heron, big.lotus, big.gourd, big.urn): m = f(); m.build(); L.append(m)
L.insert(6, L[5])
def put(items, path, w, h, elev, look, dist, lens, samples):
    """items=[(m, clip, t, x, y, 朝向)]：自由站位"""
    sc = bpy.context.scene; ms = []
    from mathutils import Matrix as M_
    mat = None
    class Fake: pass
    out = []
    for m, c, t, x, y, a in items:
        me = m.pose_mesh(c, t); me.transform(M_.Translation((x, y, 0)) @ M_.Rotation(math.radians(a), 4, 'Z')); q = Fake(); q.pose_mesh = (lambda c_, t_, me=me: me); out.append((q, 'x', 0, 0))
    shots(out, path, w, h, samples, elev, lens=lens, dist=dist, gap=1e-9, look=look)
W, S, G, E, H, LO, LD, GO, U = L
if md in ('game', 'both'):
    it = [(W, 'work', .2, 0, -9.2, -40), (S, 'idle', 0, 0, -7.6, -40), (S, 'attack', .17, 0, -6, -70), (G, 'idle', 0, 0, -4.4, -40), (G, 'attack', .1, 0, -3, -70), (E, 'idle', 0, 0, -1.5, -40), (H, 'walk', .1, 0, .4, -40), (LO, 'idle', 0, 0, 2.5, -40), (LD, 'deployed_idle', 0, 0, 4.7, -40), (GO, 'idle', 0, 0, 7.0, -40), (U, 'idle', 0, 0, 9.8, -40)]
    put(it, 'tools/art/44/shots/game.png', 960, 190, 55, (0, .6, .7), 46, 70, 40)
    from PIL import Image; im = Image.open('tools/art/44/shots/game.png'); im.resize((1920, 380), 1).save('tools/art/44/shots/game2x.png')
if md in ('near', 'both'):
    it = [(W, 'idle', 0, 1.7, -4.5, -25), (S, 'idle', 0, 1.7, -3.0, -25), (G, 'idle', 0, 1.7, -1.4, -25), (E, 'idle', 0, 1.7, .25, -30), (H, 'idle', 0, .6, 2.0, -35), (LO, 'idle', 0, 1.9, 4.0, -35), (GO, 'idle', 0, -2.2, -3.4, -30), (LD, 'deployed_idle', 0, -2.4, -.5, -30), (U, 'idle', 0, -2.6, 3.5, -30)]
    put(it, 'tools/art/43-合影.png', 1800, 960, 33, (-.3, -.15, .85), 20., 60, 36)
