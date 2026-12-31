"""房屋与器物。每栋房子分「墙体」与「屋顶」两块，屋顶在有人进屋时隐去；同时导出碰撞盒、门和可用的位置。"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
reset(); INFO = {}
class B(Kit):
    """建筑内坐标：x 向右，y 向后，正面朝 -y。"""
    def __init__(s, name, seed): super().__init__(seed); s.name = name; s.roofk = Kit(seed + 1); s.boxes = []; s.spots = []; s.doors = []; s.r2 = random.Random(seed)
    def solid(s, x, y, z, w, d, h, rz=0): s.boxes.append([round(v, 3) for v in (x, y, z, w, d, h, rz)])
    def spot(s, t, x, y, rz=0): s.spots.append([t, round(x, 2), round(y, 2), round(rz, 3)])
    def skin(s, L, h, m):
        """局部面：沿 x 从 0 到 L，高 h，朝 -y 的一层拼板"""
        r = s.r2; x = 0
        if m == 'plank':
            while x < L - .01: w = min(r.uniform(.18, .32), L - x); hh = h * r.uniform(.965, 1.02); s.box(x + w / 2, r.uniform(-.02, .02), 0, w - .015, .05, hh, 'plank'); x += w
        elif m == 'corrugated':
            while x < L - .01: w = min(r.uniform(.8, 1.1), L - x); s.box(x + w / 2, r.uniform(-.025, .025), 0, w + .02, .03, h * r.uniform(.97, 1.03), 'corrugated', ry=r.uniform(-.008, .008)); x += w
        elif m == 'plaster': s.box(L / 2, 0, 0, L, .16, h, 'plaster', col=(.5, 1, .5))
        else:
            z = 0
            while z < h - .05:
                hh = min(r.uniform(.9, 1.4), h - z); x = 0
                while x < L - .01: w = min(r.uniform(1.0, 2.2), L - x); s.box(x + w / 2, r.uniform(-.03, .02), z, w - .012, .035, hh - .01, m if r.random() < .8 else ('painted' if m == 'plate' else 'plate')); x += w
                z += hh
            for q in range(int(L / .4)): s.box(q * .4 + .2, -.035, h * .5, .035, .03, .035, 'rust')
    def wall(s, a, b, h, m, holes=(), solid=True, m2='darkwood'):
        """holes: (中心位置, 宽, 底高, 顶高)。底高 0 即为门。"""
        a, b = Vector((*a, 0)), Vector((*b, 0)); L = (b - a).length; rz = math.atan2(b.y - a.y, b.x - a.x); s.push(s.at(a.x, a.y, 0, rz)); x = 0
        def part(x0, x1, z0, z1):
            if x1 - x0 < .02 or z1 - z0 < .02: return
            s.push(s.at(x0, 0, z0)); s.skin(x1 - x0, z1 - z0, m); s.pop(); s.box((x0 + x1) / 2, .09, z0, x1 - x0, .04, z1 - z0, m2)
            if z0 < .5 and solid: c = (s.M @ Vector(((x0 + x1) / 2, .04, 0))); s.solid(c.x, c.y, 0, x1 - x0, .24, h if z1 > h - .1 else z1, rz)
        for c, w, z0, z1 in sorted(holes):
            part(x, c - w / 2, 0, h); part(c - w / 2, c + w / 2, z1, h)
            if z0 > 0: part(c - w / 2, c + w / 2, 0, z0); s.box(c, -.03, z0 - .06, w + .24, .3, .07, 'plank'); [s.beam((c - w / 2 + w * q / 3, 0, z0), (c - w / 2 + w * q / 3, 0, z1), .035, 'rust') for q in (1, 2)]
            for q in (-1, 1): s.box(c + q * w / 2, 0, z0, .13, .26, z1 - z0, 'plank')
            s.box(c, 0, z1, w + .3, .28, .14, 'plank'); x = c + w / 2
        part(x, L, 0, h); n = max(1, int(L / 2.4))
        for q in range(n + 1): s.box(L * q / n, -.06, 0, .15, .16, h + .06, 'rust' if m != 'plaster' else 'plank')
        s.pop()
    def shell(s, w, d, h, m, door=(0, 1.3), win=(), back=(), left=(), right=(), roof='shed', rm='corrugated', pitch=.16):
        s.w, s.d, s.h = w, d, h; x, y = w / 2, d / 2; fh = [(w / 2 + door[0], door[1], 0, 2.15)] if door else []; hole = lambda L, ps: [(L / 2 + p, .9, 1.1, 1.85) for p in ps]
        s.wall((-x, -y), (x, -y), h, m, fh + hole(w, win)); s.wall((x, y), (-x, y), h, m, hole(w, back)); s.wall((x, -y), (x, y), h, m, hole(d, right)); s.wall((-x, y), (-x, -y), h, m, hole(d, left))
        if door: s.doors.append([door[0], -y, door[1]])
        for i in range(int(w / .5)): s.box(-x + .25 + i * .5, 0, .015, .485, d - .1, .04, 'darkwood', col=(.5, .7, s.r.random()))
        R = s.roofk; o = .55
        def sheet(x0, x1, y0, z0, y1, z1):
            q = x0
            while q < x1 - .01:
                ww = min(R.r.uniform(.85, 1.15), x1 - q); e = R.r.uniform(-.12, .12); L = math.hypot(y1 - y0, z1 - z0); a = math.atan2(z1 - z0, y1 - y0); R.push(R.at(q + ww / 2, y0, z0 + R.r.uniform(0, .04), rx=a)); R.box(0, L / 2 + e, 0, ww + .06, L, .035, rm if R.r.random() < .85 else 'plate', col=(.5, 1, R.r.random())); R.pop(); q += ww
        if roof == 'shed': sheet(-x - o, x + o, -y - o - .4, h - .05, y + o, h - .05 + (d + 2 * o + .4) * pitch); hh = h + d * pitch
        elif roof == 'gable':
            top = h + d * .32; sheet(-x - o, x + o, -y - o, h - .15, 0, top); R.push(R.at(0, 0, 0, math.pi)); sheet(-x - o, x + o, -y - o, h - .15, 0, top); R.pop(); R.box(0, 0, top - .02, w + 2 * o + .1, .3, .08, 'plate')
        else:
            R.box(0, 0, h, w + .5, d + .5, .16, 'plate')
            for a, b in (((-x, -y), (x, -y)), ((x, -y), (x, y)), ((x, y), (-x, y)), ((-x, y), (-x, -y))): [R.beam((*a, h + k), (*b, h + k), .05, 'rust') for k in (.6, 1.1)]; R.beam((*a, h), (*a, h + 1.15), .08, 'rust')
        if roof == 'shed':   # 山墙补缝
            for q in (-x, x): s.poly([(q, -y, h), (q, y, h), (q, y, h + (d + .4) * pitch + .05)], [(0, 0), (d, 0), (d, d * pitch)], 'plate')
            s.box(0, y, h - .05, w, .08, (d + .4) * pitch + .08, 'plate')
        if roof == 'gable':
            for q in (-x, x): s.poly([(q, -y, h - .1), (q, y, h - .1), (q, 0, h + d * .31)], [(0, 0), (d, 0), (d / 2, d * .3)], 'plank')
        for i in range(int(d / 2.2) + 1): R.beam((-x - .3, -y + i * 2.2, h - .12), (x + .3, -y + i * 2.2, h - .12), .14, 'plank')
    def awning(s, x0, x1, dep, z=2.5, m='canvas', post=True):
        y = -s.d / 2; s.cloth((x0, y, z + .35), (x1, y, z + .35), (x1, y - dep, z - .15), (x0, y - dep, z - .15), m, sag=.35, n=10)
        if post:
            for x in (x0, x1): s.beam((x, y - dep, 0), (x, y - dep, z - .1), .1, 'plank'); s.solid(x, y - dep, 0, .16, .16, 2)
    def chimney(s, x, y, h=2.2): s.roofk.tube([(x, y, s.h), (x, y, s.h + h)], .17, 'rust', n=10); s.roofk.tube([(x, y, s.h + h), (x, y, s.h + h + .12)], .26, 'rust', n=10); s.spot('smoke', x, y, s.h + h)
    def lamp(s, x, z=2.4, y=None):
        y = -s.d / 2 if y is None else y; s.beam((x, y, z), (x, y - .5, z + .12), .045, 'rust'); s.box(x, y - .5, z - .28, .2, .2, .05, 'rust'); s.box(x, y - .5, z - .22, .15, .15, .22, 'glow'); s.box(x, y - .5, z, .24, .24, .05, 'rust'); s.spot('lamp', x, y - .5, z - .1)
    def sign(s, x, kind):
        y = -s.d / 2 - .55; s.beam((x, y + .55, 2.95), (x, y - .5, 2.95), .06, 'rust'); s.box(x, y, 2.25, .06, .9, .6, 'plank'); s.box(x + .04, y, 2.35, .03, .5, .36, {'red': 'canvas_red', 'white': 'canvas_white'}.get(kind, 'canvas_teal'))
    # —— 家具
    def fu(s, t, x, y, rz=0):
        s.push(s.at(x, y, .05, rz)); P = lambda px, py: (lambda v: (v.x, v.y))(s.M @ Vector((px, py, 0))); sol = lambda w, d, h, ox=0, oy=0: s.solid(*P(ox, oy), 0, w, d, h, rz)
        if t == 'bed':
            s.box(0, 0, 0, .95, 2, .32, 'plank'); s.box(0, 0, .32, .88, 1.9, .12, 'canvas'); s.box(0, .75, .44, .6, .34, .1, 'canvas_white'); s.box(0, -.3, .43, .9, 1.2, .05, s.r.choice(('canvas_teal', 'canvas', 'canvas_red'))); sol(.95, 2, .5); s.spot('bed', *P(0, 0), rz)
        elif t == 'counter': s.box(0, 0, 0, 2.4, .6, 1.0, 'plank'); s.box(0, -.05, 1.0, 2.6, .8, .07, 'darkwood'); sol(2.5, .75, 1.1); s.spot('keeper', *P(0, .75), rz); s.spot('customer', *P(0, -.95), rz + math.pi); [s.tube([(q, 0, 1.07), (q, 0, 1.3)], .06, 'glow' if q == .3 else 'rust', n=8, cap=True) for q in (-.8, .3, .9) if not s.name.startswith('摊位')]
        elif t == 'table':
            s.tube([(0, 0, .72), (0, 0, .78)], .62, 'plank', n=14, cap=True); s.tube([(0, 0, 0), (0, 0, .72)], .1, 'rust'); sol(.9, .9, .8)
            for a in (0, 2.1, 4.2): q = (math.cos(a) * 1.0, math.sin(a) * 1.0); s.tube([(*q, 0), (*q, .44)], .2, 'rust', n=10, cap=True); s.spot('seat', *P(*q), rz + a + math.pi / 2)
            s.tube([(.2, .1, .78), (.2, .1, .9)], .05, 'rust', cap=True)
        elif t == 'shelf':
            s.box(0, 0, 0, 1.8, .45, .05, 'plank'); [s.box(q, 0, 0, .06, .45, 1.9, 'plank') for q in (-.9, .9)]; sol(1.8, .45, 1.9)
            for z in (.5, 1.0, 1.5):
                s.box(0, 0, z, 1.8, .45, .04, 'plank')
                for q in range(5): k = s.r.random(); x = -.7 + q * .34; s.box(x, 0, z + .04, .22, .26, .15 + .2 * s.r.random(), s.r.choice(('canvas', 'plate', 'plank', 'rust'))) if k < .7 else None
        elif t == 'stove': s.box(0, 0, 0, 1.0, .8, .85, 'plate'); s.box(0, -.41, .2, .5, .03, .35, 'glow'); s.tube([(.25, .2, .85), (.25, .2, 2.6)], .1, 'rust'); s.tube([(-.2, 0, .85), (-.2, 0, 1.1)], .2, 'rust', n=12, cap=True); sol(1, .8, .9); s.spot('cook', *P(0, -.9), rz + math.pi)
        elif t == 'anvil': s.tube([(0, 0, 0), (0, 0, .5)], .28, 'plank', n=10, cap=True); s.box(0, 0, .5, .7, .24, .1, 'rust'); s.box(0, 0, .6, .9, .2, .16, 'rust'); sol(.6, .5, .8); s.spot('smith', *P(0, -.75), rz + math.pi)
        elif t == 'forge': s.box(0, 0, 0, 1.8, 1.3, .85, 'plaster'); s.box(0, 0, .85, 1.3, .8, .08, 'glow'); s.box(0, .5, .85, 1.8, .3, 1.4, 'plaster'); s.tube([(0, .4, 2.1), (0, .4, 3.6)], .35, 'rust', n=10, r1=.22); sol(1.8, 1.3, 1.5)
        elif t == 'cage':
            sol(2.4, .12, 2.2, 0, 1.2); sol(.12, 2.4, 2.2, -1.2, 0); sol(.12, 2.4, 2.2, 1.2, 0); s.spot('cage', *P(0, .2), rz)
            for z in (0, 1.1, 2.2): [s.beam((-1.2 * a, -1.2 * b, z), (1.2 * c, 1.2 * d, z), .07, 'rust') for a, b, c, d in ((1, 1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, 1, 1))]
            for q in range(9): x = -1.2 + q * .3; s.beam((x, 1.2, 0), (x, 1.2, 2.2), .035, 'rust'); s.beam((x, -1.2, 0), (x, -1.2, 2.2), .035, 'rust') if q not in (3, 4, 5) else None; s.beam((-1.2, x, 0), (-1.2, x, 2.2), .035, 'rust'); s.beam((1.2, x, 0), (1.2, x, 2.2), .035, 'rust')
            s.box(0, .7, .02, 1.8, .7, .08, 'canvas')
        elif t == 'desk': s.box(0, 0, .74, 1.8, .85, .06, 'darkwood'); [s.box(q, 0, 0, .1, .75, .74, 'plank') for q in (-.8, .8)]; s.box(.3, 0, .8, .4, .3, .06, 'canvas_white'); sol(1.8, .85, .8); s.spot('keeper', *P(0, .8), rz); s.spot('customer', *P(0, -1.0), rz + math.pi)
        elif t == 'crate': h = s.r.uniform(.5, .8); s.box(0, 0, 0, h * 1.2, h, h, 'plank'); [s.box(0, 0, z, h * 1.24, h * 1.04, .07, 'darkwood') for z in (0, h - .06)]; sol(h * 1.2, h, h)
        elif t == 'barrel': s.tube([(0, 0, 0), (0, 0, .25), (0, 0, .65), (0, 0, .9)], .29, s.r.choice(('rust', 'painted', 'plank')), n=12, cap=True); [s.tube([(0, 0, z), (0, 0, z + .05)], .31, 'rust', n=12) for z in (.08, .42, .8)]; sol(.55, .55, .9)
        elif t == 'sack': [s.tube([(q * .4, 0, .02), (q * .4, 0, .16), (q * .4 + .03, 0, .38), (q * .4, 0, .52)], .24, 'canvas', n=9, r1=.12, cap=True) for q in range(2)]; sol(.9, .45, .5)
        s.pop()
    def done(s):
        s.obj(s.name)
        if s.roofk.f: s.roofk.obj(s.name + '_roof')
        INFO[s.name] = {'boxes': s.boxes, 'spots': s.spots, 'doors': s.doors, 'size': [getattr(s, 'w', 0), getattr(s, 'd', 0), getattr(s, 'h', 0)]}
def go(name, seed, *a, **k): b = B(name, seed); b.shell(*a, **k); return b
b = go('旅店', 1, 15, 10, 3.2, 'plank', door=(-3, 1.6), win=(1, 4.5), back=(-5, 0, 5), left=(0,), right=(-2, 2), roof='gable')
[b.fu(*x) for x in (('counter', 4.6, 2.6, 0), ('shelf', 4.6, 4.5, 0), ('stove', 1.6, 4.3, 0), ('table', -1.5, 0, 0), ('table', 2.2, -2.2, 1), ('table', -5.2, -2.4, .5), ('bed', -6.7, 3.6, 0), ('bed', -5.2, 3.6, 0), ('bed', -3.7, 3.6, 0), ('bed', -2.2, 3.6, 0), ('barrel', 6.8, -4.2), ('barrel', 6.1, -4.3), ('crate', 6.7, 1))]; b.awning(-5.5, 6, 3, m='canvas_teal'); b.chimney(1.8, 4.4); b.lamp(-1.5); b.lamp(-4.6); b.sign(-6.4, 'teal'); b.done()
b = go('医馆', 2, 10, 8, 3, 'plaster', win=(-3, 3), back=(-3, 3), left=(0,), right=(0,), roof='shed'); [b.fu(*x) for x in (('bed', -4, 2.4), ('bed', -2.4, 2.4), ('bed', -.8, 2.4), ('counter', 3, 1.6), ('shelf', 3, 3.6), ('table', 3, -2.2))]; b.awning(-2, 2, 2.2, m='canvas_white'); b.lamp(1.1); b.sign(-2.4, 'white'); b.done()
b = B('铁匠', 3); b.w, b.d, b.h = 11, 8, 3.3; x, y = 5.5, 4
b.wall((x, y), (-x, y), 3.3, 'plate'); b.wall((-x, y), (-x, -y), 3.3, 'plate', [(4, 1, 1.1, 1.9)]); b.wall((x, 0), (x, y), 3.3, 'plate')
[(b.box(px, -y, 0, .22, .22, 3.3, 'rust'), b.solid(px, -y, 0, .3, .3, 3)) for px in (-x, -1.8, 1.8, x)]; b.roofk.push(b.roofk.at(0, 0, 0)); [b.roofk.box(-x + .4 + i * 1.0, 0, 3.35 + (i % 2) * .03, 1.05, 10, .04, 'corrugated', rx=.07) for i in range(12)]; b.roofk.pop(); [b.roofk.beam((-x, q, 3.25), (x, q, 3.25), .16, 'rust') for q in (-4, 0, 4)]
[b.fu(*q) for q in (('forge', -3.4, 2.8), ('anvil', -1.4, .6), ('anvil', -3.8, -.6), ('counter', 3.4, -1.2), ('shelf', 3.4, 3.5), ('barrel', .4, 3.4), ('crate', 1.4, 3.3), ('barrel', -5, -3))]; b.chimney(-3.4, 3.2, 3); b.lamp(1.8, y=-4); b.sign(4.6, 'red'); b.done()
b = go('牢房', 4, 14, 8, 3.4, 'plate', door=(5, 1.4), back=(-4, 0), roof='flat'); [b.fu('cage', q, 2.4) for q in (-5.4, -2.8, -.2)]; b.fu('desk', 4.4, 1.8); b.fu('bed', 6.2, 2.6); b.fu('barrel', 6.3, -3.2); b.lamp(4); b.sign(6.2, 'red'); b.done()
b = go('招工处', 5, 7.5, 6, 2.9, 'corrugated', win=(-2.4,), roof='shed'); b.fu('desk', .6, 1.2); b.fu('shelf', 2.4, 2.6); b.fu('crate', -3, 2.2); b.awning(-3.4, 3.4, 2.6, m='canvas'); b.lamp(1.2); b.sign(3, 'teal'); b.done()
b = go('官署', 6, 15, 12, 4, 'painted', door=(0, 2.2), win=(-5, -2.8, 2.8, 5), back=(-4, 0, 4), left=(-3, 3), right=(-3, 3), roof='flat')
b.roofk.box(0, 1, 4.1, 9, 7, 2.9, 'painted'); b.roofk.box(0, 1, 7, 10, 8, .16, 'plate'); [b.roofk.box(q, -2.52, 5.2, 1, .06, .9, 'dark') for q in (-3, -1, 1, 3)]; b.roofk.tube([(0, 1, 7), (0, 1, 13)], .12, 'rust'); b.roofk.drape((0, 1, 12.6), (3.4, 1, 12.6), 1.9, 'canvas_white', rag=.3)
[b.fu(*q) for q in (('desk', 0, 3.4), ('desk', -4.8, 1.5, 1.57), ('shelf', -5.4, 5.5), ('shelf', 5.4, 5.5), ('shelf', 3, 5.5), ('crate', 6.4, 0), ('crate', 6.4, 1), ('table', 4.2, -2.6))]; b.lamp(-1.6, 2.7); b.lamp(1.6, 2.7); [b.drape((q - .6, -6.12, 3.6), (q + .6, -6.12, 3.6), 2.3, 'canvas_white', rag=.15) for q in (-6.6, 6.6)]; b.done()
b = go('杂货', 7, 9, 7, 3, 'plank', door=(-2, 1.4), win=(1.5,), back=(0,), roof='shed'); [b.fu(*q) for q in (('counter', 1.6, .8), ('shelf', 1, 3.1), ('shelf', 3.2, 3.1), ('shelf', -3, 3.1), ('sack', 3.6, -2.6), ('crate', -4, .6), ('barrel', -4, -1))]; b.awning(-4, 4, 2.6, m='canvas_red'); b.lamp(-.8); b.sign(-3.6, 'red'); b.done()
b = go('营房', 8, 14, 7, 3, 'painted', door=(0, 1.5), win=(-5, 5), back=(-5, 0, 5), roof='shed', rm='plate'); [b.fu('bed', -6 + i * 1.6, 2.3) for i in range(7)]; b.fu('table', -3.5, -1.6); b.fu('shelf', 6.6, 0, 1.57); b.lamp(1.4); b.done()
for i, (w, d, h, m, rf) in enumerate(((7, 6, 2.8, 'corrugated', 'shed'), (6, 6.5, 2.9, 'plank', 'gable'), (8, 5.5, 2.7, 'plate', 'shed'), (6.5, 6, 2.8, 'plaster', 'flat'))):
    b = go(f'民居{i}', 20 + i, w, d, h, m, door=(-1, 1.4), win=(1.6,), back=(0,), left=(0,) if i % 2 else (), roof=rf); b.fu('bed', w / 2 - .8, d / 2 - 1.4); b.fu('stove', -w / 2 + .9, d / 2 - .8); b.fu('table', .3, -.6); b.fu('crate', -w / 2 + .7, -.4); b.chimney(-w / 2 + 1.1, d / 2 - .6, 1.5)
    if i % 2 == 0: b.awning(-w / 2 + .3, w / 2 - .3, 2, 2.35, m=('canvas', 'canvas_teal')[i // 2])
    b.done()
# 摊位
def stone(b, x, y, z, r, m='stone'):   # 不规则石块
    g = random.Random(b.r.random()); sq = [g.uniform(.75, 1.25) for _ in range(3)]; n, k = 7, 5; tw = g.uniform(0, 6); P = [[None] * n for _ in range(k + 1)]; J = [[g.uniform(.82, 1.14) for _ in range(n)] for _ in range(k + 1)]; col = (g.random(), 1, g.random())
    for i in range(k + 1):
        for j in range(n): t = math.pi * i / k; a = math.tau * j / n + tw + i * .3; q = J[i][0 if i in (0, k) else j] * r; P[i][j] = (x + math.sin(t) * math.cos(a) * q * sq[0], y + math.sin(t) * math.sin(a) * q * sq[1], z + max(-.35 * r, math.cos(t) * q * sq[2] * .8))
    for i in range(k):
        for j in range(n): j2 = (j + 1) % n; b.poly((P[i + 1][j], P[i + 1][j2], P[i][j2], P[i][j]), [(j * r, -i * r), (j * r + r, -i * r), (j * r + r, -i * r + r), (j * r, -i * r + r)], m, col)
def turned(b, x, y, z, prof, m, n=12, cap=True):   # 旋出来的罐、盆、筐：[(半径, 高)]
    col = (b.r.uniform(.2, .6), 1, b.r.random())
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        for j in range(n): a, c = math.tau * j / n, math.tau * (j + 1) / n; w = max(r0, r1) * math.tau / n; b.poly([(x + math.cos(t) * q, y + math.sin(t) * q, z + h) for t, q, h in ((a, r0, z0), (c, r0, z0), (c, r1, z1), (a, r1, z1))], [(j * w, z0), (j * w + w, z0), (j * w + w, z1), (j * w, z1)], m, col)
def jar(b, x, y, z, h=.3, m='clay'): k = h / .3; turned(b, x, y, z, [(.05 * k, 0), (.095 * k, .06 * k), (.11 * k, .14 * k), (.085 * k, .23 * k), (.05 * k, .265 * k), (.062 * k, .30 * k), (.048 * k, .295 * k), (.04 * k, .20 * k)], m)
def basket(b, x, y, z, r=.2, fill='plant'):
    turned(b, x, y, z, [(r * .7, 0), (r, .13), (r * 1.06, .14), (r * .98, .13), (r * .9, .09)], 'rope'); q = b.r
    for i in range(16): a = q.uniform(0, 6.3); d = q.random() ** .5 * r * .72; stone(b, x + math.cos(a) * d, y + math.sin(a) * d, z + .11 + .05 * (1 - d / r), .045 if fill != 'plant' else .055, fill)
def fish(b, x, y, z, L=.34, hang=True):   # 晾干的鱼，头朝上挂着
    P = [(.004, 0), (.030, .05), (.044, .12), (.030, .22), (.010, .28), (.045, .34)]; col = (.5, 1, b.r.random()); w = b.r.uniform(0, 3); c, s_ = math.cos(w), math.sin(w)
    for (r0, t0), (r1, t1) in zip(P, P[1:]):
        for sg in (1, -1): A = [(x + c * r0, y + s_ * r0, z - t0), (x + c * r1, y + s_ * r1, z - t1), (x + sg * -s_ * .012, y + sg * c * .012, z - t1), (x + sg * -s_ * .012, y + sg * c * .012, z - t0)]; b.poly(A, [(0, t0), (0, t1), (r1, t1), (r0, t0)], 'hide', col); b.poly([(2 * x - p[0] + 2 * (sg * -s_ * .012) * (i > 1), 2 * y - p[1] + 2 * (sg * c * .012) * (i > 1), p[2]) for i, p in enumerate(A)][::-1], [(0, t0), (0, t1), (r1, t1), (r0, t0)], 'hide', col)
    b.beam((x, y, z), (x, y, z + .12), .008, 'rope')
def goods(b, i, top=1.07):
    q = b.r
    if i == 0:   # 陶罐与盐砖
        for k in range(7): jar(b, -1.25 + k * .23 + q.uniform(-.03, .03), .10 + q.uniform(-.12, .12), top, q.uniform(.20, .40))
        for z in range(3):
            for k in range(4 - z): b.box(.62 + k * .21 + z * .1, .08, top + z * .105, .19, .28, .1, 'salt', rz=q.uniform(-.06, .06))
        jar(b, -1.55, -.75, 0, .75); jar(b, -1.15, -.85, 0, .55); jar(b, 1.45, -.85, 0, .62)
    elif i == 1:   # 吃食
        [basket(b, x, .06, top, .20, f) for x, f in ((-1.15, 'plant'), (-.62, 'clay'), (-.1, 'salt'), (.45, 'plant'))]; turned(b, 1.0, .05, top, [(.12, 0), (.2, .07), (.19, .07), (.12, .03), (0, .03)], 'clay')
        b.beam((-1.95, -1.25, 2.02), (1.95, -1.25, 2.02), .035, 'rope'); [fish(b, -1.6 + k * .25, -1.25, 1.92, .34) for k in range(13) if q.random() < .85]; basket(b, -1.4, -.85, 0, .30, 'clay'); basket(b, 1.35, -.9, 0, .28, 'plant')
    else:   # 布匹与铁器
        for k in range(6): b.push(b.at(-1.1 + k * .20, .05, top + .065 + (k % 2) * .02, q.uniform(-.06, .06))); b.tube([(0, -.32, 0), (0, .32, 0)], .075, ('canvas', 'canvas_teal', 'canvas_red', 'canvas_white')[k % 4], n=10, cap=True); b.pop()
        for k in range(3): b.push(b.at(-1.0 + k * .20, .05, top + .20)); b.tube([(0, -.30, 0), (0, .30, 0)], .07, ('canvas_red', 'canvas', 'canvas_teal')[k], n=10, cap=True); b.pop()
        for k in range(5): x = .35 + k * .19; b.beam((x, -.2, top + .02), (x + .03, .16, top + .02), .035, 'plank'); b.box(x + .03, .24, top, .11, .16, .035, 'rust', rz=q.uniform(-.2, .2))
        [b.drape((-1.75 + k * .9, -1.3, 2.1), (-1.15 + k * .9, -1.3, 2.1), q.uniform(.55, .8), ('canvas_teal', 'canvas_white', 'canvas_red', 'canvas')[k], n=6, k=5, rag=.15) for k in (0, 3)]; basket(b, 1.4, -.85, 0, .28, 'rust')
for i, m in enumerate(('canvas', 'canvas_teal', 'canvas_red')):
    b = B(f'摊位{i}', 30 + i); b.d = 2.4; b.push(b.at(0, .2)); b.fu('counter', 0, 0); [b.r.random() for _ in range(9)]; keep = b.r.getstate(); goods(b, i); b.r.setstate(keep); b.pop()
    for x in (-1.9, 1.9): [(b.beam((x, y, 0), (x + b.r.uniform(-.1, .1), y, 2.3 + (y > 0) * .4), .09, 'plank'), b.solid(x, y, 0, .15, .15, 2)) for y in (-1.3, 1.5)]
    b.cloth((-2.1, -1.6, 2.3), (2.1, -1.6, 2.3), (2.1, 1.7, 2.75), (-2.1, 1.7, 2.75), m, sag=.4); b.fu('sack', -1.4, 1.4); b.fu('crate', 1.3, 1.5); b.done()
# 围墙、门、塔、零碎
b = B('围墙', 40); x = -4
while x < 3.99: w = min(b.r.uniform(.9, 1.7), 4 - x); h = b.r.uniform(3.1, 4.3); b.box(x + w / 2, b.r.uniform(-.06, .06), -.8, w + .05, .06, h + .8, b.r.choice(('hull', 'plate', 'hull', 'corrugated')), ry=b.r.uniform(-.02, .02)); x += w
[(b.beam((q, .3, -.8), (q, .3, 3.6), .2, 'rust'), b.beam((q, 1.9, -.3), (q, .3, 2.6), .14, 'rust')) for q in (-3, 0, 3)]; [b.beam((-4, .16, z), (4, .16, z), .14, 'rust') for z in (.8, 2.5)]; b.box(0, 1.05, 2.3, 8, 1.3, .08, 'plank'); b.solid(0, .1, 0, 8.1, .6, 3.6); b.done()
b = B('城门', 41)
for sx in (-1, 1):
    b.box(sx * 5, 0, -.8, 3, 3, 7.2, 'hull'); b.solid(sx * 5, 0, 0, 3, 3, 6); b.box(sx * 5, 0, 6.4, 4, 4, .15, 'plank'); [b.beam((sx * 5 + q, w, 6.5), (sx * 5 + q, w, 9), .12, 'rust') for q in (-1.9, 1.9) for w in (-1.9, 1.9)]; b.box(sx * 5, 0, 9, 4.6, 4.6, .08, 'corrugated', rx=.08); [b.beam((sx * 5 - 1.9, w, 7.4), (sx * 5 + 1.9, w, 7.4), .08, 'rust') for w in (-1.9, 1.9)]
    b.drape((sx * 5 - .8, -1.6, 5.6), (sx * 5 + .8, -1.6, 5.6), 3, 'canvas_white', rag=.2); b.spot('lamp', sx * 3.2, -1.8, 3.6); b.box(sx * 3.3, -1.7, 3.4, .25, .25, .35, 'glow'); b.box(sx * 3.3, -1.7, 3.75, .35, .35, .06, 'rust'); b.push(b.at(sx * 3.5, 1.6, 0, sx * 1.35)); b.box(-sx * 1.6, 0, .1, 3.2, .12, 4, 'hull'); b.solid(*(lambda v: (v.x, v.y))(b.M @ Vector((-sx * 1.6, 0, 0))), 0, 3.2, .2, 4, sx * 1.35); b.pop()
b.box(0, 0, 5.0, 7.4, .9, 1.1, 'hull'); b.beam((-3.5, -.5, 4.95), (3.5, -.5, 4.95), .25, 'rust'); b.done()
b = B('瞭望塔', 42); [(b.beam((x * 1.6, y * 1.6, -.5), (x * 1.1, y * 1.1, 7), .2, 'rust'), b.solid(x * 1.6, y * 1.6, 0, .3, .3, 3)) for x in (-1, 1) for y in (-1, 1)]; [b.beam((-1.5, y, z), (1.3, y, z + 2), .09, 'rust') for y in (-1.45, 1.45) for z in (.4, 2.8, 4.8)]; b.box(0, 0, 7, 3.4, 3.4, .14, 'plank'); [b.box(*q, 7.1, *w, 1.0, 'corrugated') for q, w in (((0, -1.7), (3.4, .05)), ((0, 1.7), (3.4, .05)), ((-1.7, 0), (.05, 3.4)))]; [b.beam((x, y, 7), (x, y, 9.4), .1, 'rust') for x in (-1.6, 1.6) for y in (-1.6, 1.6)]; b.box(0, 0, 9.4, 4.2, 4.2, .07, 'corrugated', rx=.1); [b.box(1.75, 0, q * .4, .06, .6, .05, 'rust') for q in range(18)]; b.done()
b = B('水塔', 43); [(b.beam((x * 1.7, y * 1.7, 0), (x * 1.2, y * 1.2, 4.6), .2, 'rust'), b.solid(x * 1.7, y * 1.7, 0, .3, .3, 3)) for x in (-1, 1) for y in (-1, 1)]; b.tube([(0, 0, 4.6), (0, 0, 6), (0, 0, 7.6)], 2, 'painted', n=20, cap=True); b.tube([(0, 0, 7.6), (0, 0, 8.6)], 2.1, 'rust', n=20, r1=.2); [b.tube([(0, 0, z), (0, 0, z + .12)], 2.06, 'rust', n=20) for z in (4.8, 6, 7.2)]; b.tube([(1.2, -1.2, 4.6), (1.2, -1.2, .8), (1.2, -1.8, .7)], .1, 'rust'); b.spot('water', 1.2, -2.2); b.done()
b = B('起重架', 44); [(b.beam((x * 2.4, y, 0), (0, y, 9), .24, 'rust'), b.solid(x * 2.4, y, 0, .4, .4, 3)) for x in (-1, 1) for y in (-1.2, 1.2)]; b.beam((0, -7, 9.4), (0, 3, 8.6), .35, 'rust'); b.beam((0, -6.6, 9.3), (0, -6.6, 2.6), .04, 'rope'); b.box(0, -6.6, 1.7, 1.6, 1.1, .9, 'plank'); [b.beam((-1.6 + .25 * z, y, z), (1.6 - .25 * z, y, z + 2), .1, 'rust') for z in (1, 3, 5) for y in (-1.2, 1.2)]; b.done()
def prop(name, seed, fn): b = B(name, seed); fn(b); b.done()
prop('货堆', 50, lambda b: [b.fu(*q) for q in (('crate', 0, 0, .1), ('crate', 1, .2, -.2), ('barrel', -.9, .3), ('sack', .3, -.95, .2), ('barrel', 1.6, .9))])
prop('桶堆', 51, lambda b: [b.fu('barrel', x, y) for x, y in ((0, 0), (.65, .1), (.3, .62), (-.5, .5))])
def scrap(b):
    for i in range(46): a = b.r.uniform(0, 6.3); q = b.r.random() ** .6 * 2.2; b.box(math.cos(a) * q, math.sin(a) * q, max(0, .9 - q * .42) * b.r.random() - .05, b.r.uniform(.4, 1.7), b.r.uniform(.2, .9), .05, b.r.choice(('hull', 'plate', 'rust', 'corrugated')), rz=b.r.uniform(0, 6), rx=b.r.uniform(-.7, .7), ry=b.r.uniform(-.7, .7))
    for i in range(9): a = b.r.uniform(0, 6.3); b.beam((math.cos(a) * 1.6, math.sin(a) * 1.6, 0), (math.cos(a + 2) * .9, math.sin(a + 2) * .9, b.r.uniform(.6, 1.6)), .1, 'rust')
    b.solid(0, 0, 0, 3, 3, 1)
prop('废铁堆', 52, scrap)
def rack(b):
    for x in (-2, 2): b.beam((x, -.8, 0), (x, 0, 2.2), .1, 'plank'); b.beam((x, .8, 0), (x, 0, 2.2), .1, 'plank')
    b.beam((-2.4, 0, 2.15), (2.4, 0, 2.15), .09, 'plank'); [b.drape((-2 + i * .8, .03, 2.12), (-1.35 + i * .8, .03, 2.12), b.r.uniform(.8, 1.5), b.r.choice(('canvas', 'canvas_teal', 'canvas_white', 'canvas_red')), n=5, k=5, rag=.4) for i in range(5)]; b.solid(-2, 0, 0, .3, 1.6, 2); b.solid(2, 0, 0, .3, 1.6, 2)
prop('晾架', 53, rack)
def sled(b):
    for y in (-.5, .5): b.tube([(-1.5, y, .12), (.9, y, .12), (1.4, y, .22), (1.7, y, .5)], .06, 'plank'); [b.beam((q, y, .12), (q, y, .42), .07, 'plank') for q in (-1.2, -.2, .8)]
    [b.box(-1.3 + i * .36, 0, .42, .3, 1.25, .05, 'plank') for i in range(7)]; [b.box(*q, .47, .85, .5, .4, 'canvas', rz=b.r.uniform(-.1, .1)) for q in ((-.8, -.3), (-.8, .3), (.15, -.28), (.15, .3))]; b.box(-.3, 0, .87, 1.1, .6, .36, 'canvas'); [b.tube([(q, -.6, .45), (q, -.4, 1.2), (q, .4, 1.2), (q, .6, .45)], .025, 'rope', n=5) for q in (-.8, 0)]; b.solid(0, 0, 0, 2.6, 1.2, 1)
prop('雪橇', 54, sled)
def lampost(b): b.beam((0, 0, 0), (.1, 0, 3.4), .11, 'rust'); b.beam((.1, 0, 3.3), (.1, -.9, 3.5), .07, 'rust'); b.d = 0; b.push(b.at(.1, -.4)); b.lamp(0, 3.4, 0); b.pop(); b.spots = [['lamp', .1, -.9, 3.2]]; b.solid(0, 0, 0, .25, .25, 3)
prop('灯柱', 55, lampost)
def fire(b):
    for i in range(11): a = i * math.tau / 11 + b.r.uniform(-.1, .1); stone(b, math.cos(a) * .56, math.sin(a) * .56, .06, b.r.uniform(.11, .17))
    turned(b, 0, 0, .0, [(.50, .0), (.36, .045), (.16, .07), (0, .075)], 'ash'); [stone(b, b.r.uniform(-.22, .22), b.r.uniform(-.22, .22), .07, .035, 'char') for _ in range(12)]
    for a in (0, 1.1, 2.3, 3.6, 4.9): b.tube([(math.cos(a) * .46, math.sin(a) * .46, .06), (math.cos(a) * .22, math.sin(a) * .22, .24), (-math.cos(a) * .05, -math.sin(a) * .05, .42)], .045, 'char', n=7, cap=True, r1=.028)
    [b.box(b.r.uniform(-.1, .1), b.r.uniform(-.1, .1), .07, .13, .05, .035, 'glow', rz=b.r.uniform(0, 3)) for _ in range(5)]; [b.tube([(.85, y, .05), (1.55, y + .06, .05)], .05, 'plank', n=7, cap=True) for y in (-.12, 0, .12)]; b.spots = [['fire', 0, 0, .3]]; b.solid(0, 0, 0, .9, .9, .3)
prop('营火', 56, fire)
def tent(b): b.cloth((-2.2, -2, .1), (2.2, -2, .1), (2.2, 0, 2.3), (-2.2, 0, 2.3), 'canvas', sag=.18); b.cloth((2.2, 2, .1), (-2.2, 2, .1), (-2.2, 0, 2.3), (2.2, 0, 2.3), 'canvas', sag=.18); [b.beam((x, 0, 0), (x, 0, 2.45), .1, 'plank') for x in (-2.2, 2.2)]; b.push(b.at(-.5, .3, 0, 1.57)); b.fu('bed', 0, 0); b.pop(); b.solid(0, -1.7, 0, 4.4, .5, 1); b.solid(0, 1.7, 0, 4.4, .5, 1)
prop('帐篷', 57, tent)
def bridge(b):
    H = 30
    for i in range(H * 4): b.box(-H + i * .5, 0, .2, .46, 3.6 + b.r.uniform(-.3, .3), .1, b.r.choice(('plank', 'plank', 'plate')), ry=b.r.uniform(-.02, .02))
    for y in (-1.6, 1.6): b.beam((-H, y, 0), (H, y, 0), .4, 'rust', d=.5); [b.beam((-H + 3 + i * 3, y, .3), (-H + 3 + i * 3, y, 1.4), .1, 'rust') for i in range(19)]; b.beam((-H + 3, y, 1.35), (H - 3, y, 1.35), .07, 'rust'); b.solid(0, y, .2, 2 * H - 8, .15, 1.2); [b.beam((q, y, 0), (q * .55, y * 1.3, -15), .4, 'rust') for q in (-14, 14)]
    b.solid(0, 0, 0, 2 * H, 3.6, .3)
prop('桥', 58, bridge)
def lighthouse(b):
    b.tube([(0, 0, -1), (0, 0, 5), (.2, 0, 11), (.7, 0, 17)], 4.2, 'plaster', n=24, r1=2.9); b.tube([(.7, 0, 17), (.72, 0, 17.4)], 3.9, 'plate', n=24, cap=True); [b.beam((.7 + 3.6 * math.cos(a), 3.6 * math.sin(a), 17.4), (.7 + 3.6 * math.cos(a), 3.6 * math.sin(a), 18.5), .08, 'rust') for a in [i * .4 for i in range(12)]]; b.tube([(.75, 0, 17.4), (.8, 0, 19.6)], 1.7, 'painted', n=10); b.solid(0, 0, 0, 7.4, 7.4, 12)
    for i in range(24): a = i * .8; q = b.r.uniform(4.5, 9); b.box(math.cos(a) * q, math.sin(a) * q, -.2, b.r.uniform(.5, 1.8), b.r.uniform(.4, 1.2), b.r.uniform(.3, 1), 'plaster', rz=a * 3, rx=b.r.uniform(-.4, .4))
prop('灯塔', 59, lighthouse)
def ruin(b): b.wall((-5, -4), (5, -4), 2.2, 'plaster', [(4, 1.6, 0, 2.1)]); b.wall((5, -4), (5, 1), 1.6, 'plaster'); b.wall((-5, 4), (-5, -4), 2.7, 'plaster', [(4, 1, 1.1, 1.9)]); [b.box(b.r.uniform(-4, 6), b.r.uniform(-3, 6), -.1, b.r.uniform(.4, 1.4), b.r.uniform(.4, 1), b.r.uniform(.2, .6), 'plaster', rz=b.r.uniform(0, 3), rx=b.r.uniform(-.4, .4)) for _ in range(16)]
prop('残屋', 60, ruin)
# —— 据点建筑 ——
def well(b):
    b.tube([(0, 0, -.3), (0, 0, .85)], 1.0, 'plaster', n=16); b.tube([(0, 0, .85), (0, 0, .95)], 1.1, 'plank', n=16, r1=1.1); b.tube([(0, 0, .5), (0, 0, .52)], .98, 'dark', n=16, cap=True)
    for x in (-1.25, 1.25): b.beam((x, 0, 0), (x, 0, 2.6), .16, 'plank'); b.solid(x, 0, 0, .3, .3, 2)
    b.tube([(-1.35, 0, 2.3), (1.35, 0, 2.3)], .15, 'plank', n=10, cap=True); b.beam((0, 0, 2.3), (0, 0, .9), .03, 'rope'); b.tube([(0, 0, .7), (0, 0, 1.0)], .2, 'rust', n=10); b.beam((1.45, 0, 2.3), (1.45, .4, 2.0), .05, 'rust'); b.box(0, 0, 2.75, 3.2, 1.8, .05, 'corrugated', rx=.1); b.solid(0, 0, 0, 1.9, 1.9, 1); b.spot('work', 1.6, -.6, 1.57); b.fu('barrel', -1.8, .8)
prop('卤井', 70, well)
def pans(b):
    for i in range(2):
        for j in range(2):
            x, y = -2.1 + i * 4.2, -1.6 + j * 3.2; b.box(x, y, .02, 3.8, 2.8, .10, 'saltpan')
            for q, w, d in (((x, y - 1.5), 4.2, .22), ((x, y + 1.5), 4.2, .22), ((x - 2.0, y), .22, 3.0), ((x + 2.0, y), .22, 3.0)): b.box(*q, 0, w, d, .26, 'plank')
    [b.tube([(q, w, .1), (q, w, .28), (q, w, .5)], .42, 'salt', n=10, r1=.03) for q, w in ((-4.7, -1), (-4.8, .2), (-4.6, 1.3))]; b.beam((4.6, -1, .1), (4.6, 1.2, .1), .05, 'plank'); b.spot('work', 0, -3.6, 0); b.spot('work', 4.8, 0, 1.57)
prop('盐池', 71, pans)
def beds(b):
    for i in range(4):
        x = -3 + i * 2.0; b.box(x, 0, 0, 1.4, 6, .26, 'plank'); b.box(x, 0, .22, 1.24, 5.8, .08, 'dirt')
        for q in range(44):
            px, py = x + b.r.uniform(-.55, .55), b.r.uniform(-2.8, 2.8); [b.tube([(px, py, .28), (px + b.r.uniform(-.08, .08), py + b.r.uniform(-.08, .08), .28 + b.r.uniform(.16, .34))], .022, 'plant', n=4, r1=.010) for _ in range(3)]
    b.spot('work', -2, 0, 0); b.spot('work', 2, 0, 0); b.fu('barrel', 4.4, -2)
prop('苗圃', 72, beds)
def shed(name, seed, w, d, h, fit, m='corrugated', wall='plank'):
    b = B(name, seed); b.w, b.d, b.h = w, d, h; x, y = w / 2, d / 2; b.wall((x, y), (-x, y), h, wall); b.wall((-x, y), (-x, -y * .2), h, wall); [(b.box(q, -y, 0, .18, .18, h, 'plank'), b.solid(q, -y, 0, .25, .25, 2.5)) for q in (-x, 0, x)]; b.box(x, y, 0, .18, .18, h, 'plank'); R = b.roofk; q = -x - .4
    while q < x + .3: R.box(q + .5, 0, h + .05 + R.r.uniform(0, .03), 1.04, d + 1.0, .035, m, rx=.07); q += 1.0
    [R.beam((-x - .2, k, h - .02), (x + .2, k, h - .02), .12, 'plank') for k in (-y, 0, y)]; fit(b); b.done()
shed('仓棚', 73, 7, 5, 2.8, lambda b: [b.fu('shelf', -2.4, 2.1), b.fu('shelf', -.4, 2.1), b.fu('shelf', 1.6, 2.1), b.fu('crate', -2.8, .3), b.fu('sack', -2.7, -.8), b.fu('barrel', 2.9, 1.9), b.spot('store', 0, .4, 0)])
shed('灶房', 74, 6, 5, 2.7, lambda b: [b.fu('stove', -1.6, 1.9), b.fu('table', 1.4, .2), b.fu('sack', 2.2, 2), b.fu('barrel', .2, 2.1), b.chimney(-1.35, 2.1, 1.6)])
def loom(b): b.fu('shelf', -1.6, 2.1); [b.beam((q, 0, 0), (q, 0, 1.8), .1, 'plank') for q in (.2, 1.8)]; [b.beam((.2, 0, z), (1.8, 0, z), .08, 'plank') for z in (.6, 1.75)]; b.drape((.3, .0, 1.72), (1.7, .0, 1.72), 1.1, 'canvas', rag=.02); b.solid(1, 0, 0, 1.8, .4, 1.8); b.spot('work', 1, -.8, math.pi); b.fu('sack', 2.2, 2)
shed('织棚', 75, 5.5, 5, 2.7, loom, m='canvas')
def ward(b): [b.fu('bed', q, 1.5) for q in (-2.4, -.9, .6)]; b.fu('shelf', 2.4, 2.2); b.spot('medic', 1.8, .4, 0)
shed('医棚', 76, 6.5, 5.5, 2.7, ward, m='canvas_white')
def smelter(b): b.tube([(0, 0, 0), (0, 0, 1.0), (0, 0, 2.0), (0, 0, 3.6)], 1.15, 'plaster', n=14, r1=.45); b.tube([(0, 0, 3.6), (0, 0, 3.75)], .5, 'rust', n=12); [b.tube([(0, 0, z), (0, 0, z + .08)], q, 'rust', n=14) for z, q in ((.9, 1.02), (2.1, .80))]; b.box(0, -1.05, .15, .6, .3, .55, 'glow'); b.box(0, -1.4, 0, .9, .7, .12, 'plate'); b.solid(0, 0, 0, 2.2, 2.2, 2); b.spot('work', 0, -2.2, math.pi); b.spot('smoke', 0, 0, 3.8); b.fu('crate', 1.8, .4); b.fu('crate', -1.9, .2)
prop('冶炉', 77, smelter)
def gate(b):
    for sx in (-1, 1): b.box(sx * 2.4, 0, -.6, 1.0, .9, 4.4, 'hull'); b.solid(sx * 2.4, 0, 0, 1.2, .9, 4); b.box(sx * 3.4, 0, -.6, 1.2, .1, 3.9, 'plate'); b.solid(sx * 3.4, 0, 0, 1.2, .5, 3.6)
    b.box(0, 0, 3.4, 5.4, .5, .4, 'rust')
prop('寨门', 78, gate)
def dummy(b): [(b.beam((x, 0, 0), (x, 0, 1.75), .14, 'plank'), b.beam((x - .5, 0, 1.35), (x + .5, 0, 1.35), .09, 'plank'), b.tube([(x, 0, .8), (x, 0, 1.2), (x, 0, 1.5)], .22, 'canvas', n=10, cap=True), b.tube([(x, 0, 1.6), (x, 0, 1.9)], .14, 'canvas', n=8, cap=True), b.solid(x, 0, 0, .5, .5, 1.5), b.spot('train', x, -1.1, math.pi)) for x in (-1.4, 1.4)]
prop('木桩', 79, dummy)
def cage(b): b.fu('cage', 0, 0)
prop('牢笼', 80, cage)
def stall(b): b.push(b.at(0, 0)); b.fu('counter', 0, 0); b.pop(); [(b.beam((x, y, 0), (x, y, 2.4), .09, 'plank')) for x in (-1.9, 1.9) for y in (-1.3, 1.5)]; b.cloth((-2.1, -1.6, 2.4), (2.1, -1.6, 2.4), (2.1, 1.7, 2.8), (-2.1, 1.7, 2.8), 'canvas_teal', sag=.4)
prop('货摊', 81, stall)
def tuft(b):
    for q in range(60): a = b.r.uniform(0, 6.3); d = b.r.random() ** .6 * 1.6; x, y = math.cos(a) * d, math.sin(a) * d; [b.tube([(x, y, -.05), (x + b.r.uniform(-.1, .1), y + b.r.uniform(-.1, .1), b.r.uniform(.12, .36))], .026, 'plant', n=4, r1=.012) for _ in range(3)]
prop('海蓬子丛', 82, tuft)
b = go('通铺屋', 83, 8.5, 6, 2.8, 'plank', door=(2.6, 1.4), win=(-1.5,), back=(-2, 2), roof='gable'); [b.fu('bed', -3.6 + i * 1.5, 1.8) for i in range(5)]; b.fu('stove', 3.5, 2.4); b.fu('table', -1.6, -1.4); b.chimney(3.75, 2.6, 1.5); b.lamp(3.6); b.done()
json.dump(INFO, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); print('件数', len(INFO), '面数', sum(len(o.data.polygons) for o in bpy.data.objects)); export(sys.argv[1])
