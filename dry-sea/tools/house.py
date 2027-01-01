"""房屋工具：墙、屋顶、家具、碰撞盒与可用位置。town.py 和 town2.py 共用。"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
INFO = {}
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
        for q in range(n + 1):
            if m == 'slate' or any(abs(L * q / n - c) < w / 2 + .05 and z1 > .5 for c, w, z0, z1 in holes): continue
            s.box(L * q / n, -.06, 0, .15, .16, h + .06, 'rust' if m not in ('plaster', 'reef', 'lime', 'canvas_wall') else 'plank')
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
def prop(name, seed, fn): b = B(name, seed); fn(b); b.done()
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
