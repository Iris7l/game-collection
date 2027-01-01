"""外面几个势力的房屋与器物。礁盟住珊瑚块砌的圆屋，渊下人住罩网的矮屋，守潮会砌石，沿岸行支大帐，贝村拿贝壳盖顶，草甸上是草顶圆屋。
用法 town2.py 输出.glb 件表.json"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from house import *
reset()
T = math.tau
def lathe(k, prof, m, n=16, rib=0, rag=0, seed=1, col=None, x=0, y=0, squash=1):
    """旋成的屋顶：rib 为棱的深浅，rag 为下沿的参差"""
    r = random.Random(seed); e = [r.uniform(-rag, rag) for _ in range(n)]; L = 0
    def P(i, j): R, z = prof[i]; w = 1 + rib * (1 if j % 2 else -1) * min(1, R / max(p[0] for p in prof)); a = j % n * T / n; return (x + math.cos(a) * R * w, y + math.sin(a) * R * w * squash, z + (e[j % n] if i == 0 else 0))
    for i in range(len(prof) - 1):
        d = math.dist(prof[i], prof[i + 1])
        for j in range(n):
            w = max(prof[i][0], prof[i + 1][0]) * T / n; c = col or (r.uniform(.3, .7), 1, r.random())
            if prof[i + 1][0] < 1e-3: k.poly((P(i, j), P(i, j + 1), P(i + 1, j)), [(j * w, L), (j * w + w, L), (j * w + w / 2, L + d)], m, c)
            else: k.poly((P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)), [(j * w, L), (j * w + w, L), (j * w + w, L + d), (j * w, L + d)], m, c)
            q = k.f[-1]; k.poly([k.v[t] for t in q[::-1]], k.uv[-1][::-1], m, (c[0], .5, c[2])) if i < 2 else None
        L += d
def blocks(b, L, h, m, seed):
    """乱石墙面：一层层错缝的石块"""
    r = random.Random(seed); z = 0
    while z < h - .05:
        hh = min(r.uniform(.45, .72), h - z); x = 0
        while x < L - .01:
            w = min(r.uniform(.7, 1.6), L - x); y = r.uniform(-.07, .0) - .12; c = (r.uniform(.3, .7), 1, r.random()); g = .02; o = (r.uniform(0, 9), r.uniform(0, 9)); A = [(x + g, y, z), (x + w - g, y, z), (x + w - g, y, z + hh - g), (x + g, y, z + hh - g)]; Bk = [(p[0], .1, p[2]) for p in A]; b.quad(*A, m, c, o); x += w
            for i in range(4): j = (i + 1) % 4; b.quad(A[j], A[i], Bk[i], Bk[j], m, (c[0], .45, c[2]), o)
        z += hh
class H(B):
    def skin(s, L, h, m):
        if m in ('reef', 'slate', 'lime'): blocks(s, L, h, m, s.r2.random())
        elif m == 'canvas_wall':
            c = s.kindc; s.drape((0, 0, h), (L, 0, h), h * 1.02, c, n=max(3, int(L * 1.6)), k=5, rag=.04)
        else: super().skin(L, h, m)
    def round(s, r, h, m, n=8, door=1.4, win=(2, 6), post='plank', m2='darkwood'):
        s.w = s.d = 2 * r; s.h = h; R = r / math.cos(math.pi / n); a0 = -math.pi / 2 - math.pi / n; P = [(R * math.cos(a0 + i * T / n), R * math.sin(a0 + i * T / n)) for i in range(n)]; L = 2 * r * math.tan(math.pi / n)
        for i in range(n): s.wall(P[i], P[(i + 1) % n], h, m, [(L / 2, door, 0, 2.15)] if i == 0 else [(L / 2, .8, 1.15, 1.85)] if i in win else [], m2=m2)
        s.doors.append([0, -r, door]); s.poly([(p[0], p[1], .05) for p in P], [p for p in P], 'darkwood', (.5, .7, .5)); return P
ST = {'礁': dict(m='reef', roof='dome'), '渊': dict(m='plate', roof='net'), '贝': dict(m='lime', roof='shell'), '草': dict(m='plank', roof='thatch')}
def cap(b, r, h, kind, seed):
    k = b.roofk; o = r + .55
    if kind == 'dome': lathe(k, [(r + .25, h - .1), (r + .15, h + .35), (r * .93, h + r * .28), (r * .72, h + r * .52), (r * .42, h + r * .68), (.35, h + r * .74)], 'reef', 20, .02, .06, seed); k.tube([(0, 0, h + r * .7), (0, 0, h + r * .74 + .5)], .42, 'reef', n=10, r1=.3); [k.tube([(math.cos(a) * r * .8, math.sin(a) * r * .8, h + r * .42), (math.cos(a) * r * .95, math.sin(a) * r * .95, h + r * .42 + .7), (math.cos(a + .2) * r * 1.0, math.sin(a + .2) * r * 1.0, h + r * .42 + 1.2)], .09, 'reef', n=6, r1=.03) for a in (.6, 1.9, 3.3, 5.0)]
    elif kind == 'net':
        lathe(k, [(o + .3, h - .55), (r + .1, h + .1), (r * .6, h + 1.0), (r * .2, h + 1.75), (0, h + 1.95)], 'canvas_teal', 16, .03, .22, seed); [k.beam((math.cos(a) * (o + .1), math.sin(a) * (o + .1), h - .3), (0, 0, h + 2.4), .06, 'plank') for a in [i * T / 8 + .2 for i in range(8)]]
        for i in range(9): a = i * T / 9 + .3; q = .72 + .2 * (i % 2); x, y, z = math.cos(a) * r * q, math.sin(a) * r * q, h + .55 + .5 * (1 - i % 2); lathe(k, [(0.02, z - .16), (.13, z - .08), (.17, z + .05), (.12, z + .17), (0, z + .22)], 'glow_sea' if i % 4 == 0 else 'painted', 8, 0, 0, i, x=x, y=y)
    elif kind == 'shell':   # 一整扇大贝壳扣在墙上，棱从后面的铰口散开
        n = 26; P = lambda i, j: (lambda u, v: Vector(((u * 2 - 1) * (r + .75) * math.sin(math.pi * min(1, .16 + v * .52)) ** .8, r * .95 + .5 - v * (2 * r + 1.4), h - .1 + (1.45 * math.sin(math.pi * min(1, v * .80 + .06)) * (1 - (u * 2 - 1) ** 2 * .62)) + (.10 if i % 2 else -.10) * min(1, v * 2.2) - .25 * abs(u * 2 - 1) ** 3)))(i / n, j / 9)
        for i in range(n):
            for j in range(9): c = (.4 + .2 * (i % 2), 1, .3 + .4 * ((j * 7) % 3) / 3); q = (P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)); uv = [(i * .4, j + 1), (i * .4 + .4, j + 1), (i * .4 + .4, j), (i * .4, j)]; k.poly(q, uv, 'shell', c); k.poly(q[::-1], uv[::-1], 'shell', (.5, .45, .5))
        [k.beam((-r, q, h - .05), (r, q, h - .05), .14, 'plank') for q in (-r * .5, r * .2, r * .7)]
    else:
        for i in range(3): z = h - .45 + i * .82; q = 1 - i * .30; lathe(k, [(o * q + .25, z), (o * q + .02, z + .22), (o * (q - .34) + .05, z + 1.02)], 'thatch', 22, .025, .13, seed + i)
        k.tube([(0, 0, h + 1.75), (0, 0, h + 2.55)], .22, 'rope', n=8, r1=.06)
def shop(b, kind):
    r = b.w / 2; s = {'礁': 'canvas_red', '渊': 'canvas_teal', '贝': 'canvas_white', '草': 'canvas'}[kind]; b.push(b.at(0, 0)); b.lamp(1.15, 2.35, -r - .02); b.pop(); b.cloth((-1.3, -r, 2.75), (1.3, -r, 2.75), (1.5, -r - 1.7, 2.25), (-1.5, -r - 1.7, 2.25), s, sag=.25); [b.beam((x, -r - 1.7, 0), (x, -r - 1.7, 2.3), .09, 'plank') for x in (-1.5, 1.5)]
def furn(b, l): [b.fu(*q) for q in l]
def houses(K, sd):
    m, rf = ST[K]['m'], ST[K]['roof']; h = 2.6 if K != '渊' else 2.35
    def mk(n, r, k, win=(2, 6), hh=h, door=1.4): b = H(K + n, sd + len(INFO)); b.round(r, hh, m, k, door, win); return b
    def end(b, st=None): cap(b, b.w / 2, b.h, rf, sd + len(b.name)); shop(b, K) if st else b.lamp(1.1, 2.3, -b.w / 2 - .02); b.done()
    b = mk('旅店', 6.6, 12, (2, 4, 8, 10), h + .3, 1.6); furn(b, [('counter', 2.6, 3.6, -.55), ('shelf', 1.2, 5.6, 0), ('stove', 0, .4, 0), ('table', -2.6, -2.4), ('table', 2.9, -2.2, 1), ('table', 4.2, .6, .4), ('bed', -4.9, .9, 0), ('bed', -4.3, 3.1, -.7), ('bed', -2.7, 4.6, -.3), ('bed', -1.2, 4.9, 0), ('barrel', 5.2, 2.4)]); b.chimney(.2, .6, 3.4 if K == '草' else 3.9 if K == '礁' else 1.7); end(b, 1)
    b = mk('医馆', 4.7, 10, (3, 7)); furn(b, [('bed', -3, .9), ('bed', -1.9, 2.4, -.4), ('bed', -.4, 3.1), ('counter', 2.4, .9, -.6), ('shelf', 2.6, 3, -.7)]); b.sign(-1.9, 'white'); end(b, 1)
    b = mk('铁匠', 4.6, 10, (2, 8)); furn(b, [('forge', 0, 3.1), ('anvil', -1.3, 1), ('anvil', 1.4, .4), ('counter', 2.8, -1.2, -1.2), ('shelf', -3.1, 1.4, 1.2), ('barrel', -3.3, -.8)]); b.chimney(0, 3.4, 1.9); end(b, 1)
    b = mk('杂货', 4.0, 9, (3, 6)); furn(b, [('counter', .9, .9, 0), ('shelf', .3, 3.2), ('shelf', -2.4, 1.9, .9), ('sack', 2.7, .6), ('crate', -2.6, -.7)]); b.sign(-1.8, 'red'); end(b, 1)
    b = mk('屋0', 3.5, 8, (2, 6)); furn(b, [('bed', 1.9, .9), ('stove', -.2, 2.6), ('table', -1, -.5), ('crate', -2.4, .9)]); b.chimney(.05, 2.7, 1.7); end(b)
    b = mk('屋1', 3.0, 8, (3,)); furn(b, [('bed', -1.5, .7), ('stove', .8, 2.1), ('table', .7, -.7), ('barrel', 2.1, .6)]); end(b)
houses('礁', 200); houses('渊', 240); houses('贝', 280); houses('草', 320)
# —— 守潮会：条石墙、平顶女墙、门口垂着刻潮痕的布
def stonehouse(n, sd, w, d, h, fur, win=(), back=(), side=(), shopm=None, tall=0):
    b = H('石' + n, sd); x, y = w / 2, d / 2; hole = lambda L, ps: [(L / 2 + p, .5, .9, 2.0) for p in ps]; b.w, b.d, b.h = w, d, h
    b.wall((-x, -y), (x, -y), h, 'slate', [(w / 2, 1.4, 0, 2.2)] + hole(w, win)); b.wall((x, y), (-x, y), h, 'slate', hole(w, back)); b.wall((x, -y), (x, y), h, 'slate', hole(d, side)); b.wall((-x, y), (-x, -y), h, 'slate', hole(d, side)); b.doors.append([0, -y, 1.4]); b.box(0, 0, .015, w - .1, d - .1, .04, 'slate', col=(.5, .7, .5))
    R = b.roofk; R.box(0, 0, h, w + .5, d + .5, .22, 'slate'); q = random.Random(sd)
    for sx, sy, L, rz in ((0, -y, w, 0), (0, y, w, 0), (-x, 0, d, 1.571), (x, 0, d, 1.571)):
        for i in range(int(L / 1.1)): a = -L / 2 + .55 + i * 1.1; R.box(sx + (a if not rz else 0), sy + (a if rz else 0), h + .22, .72, .34, q.uniform(.45, .62) + (.3 if i % 3 == 0 else 0), 'slate', rz=rz)
    if tall: R.box(0, y * .2, h + .2, w * .5, d * .5, tall, 'slate'); R.box(0, y * .2, h + .2 + tall, w * .56, d * .56, .2, 'slate')
    furn(b, fur); b.lamp(1.2, 2.5); [b.drape((s - .45, -y - .16, h - .15), (s + .45, -y - .16, h - .15), h * .62, 'canvas_blue', n=5, k=6, rag=.12) for s in (-w / 2 + .8, w / 2 - .8)]
    if shopm: b.sign(-2.2, shopm)
    b.done()
stonehouse('旅店', 400, 13, 10, 3.2, [('counter', 3.8, 2.4), ('shelf', 3.8, 4.4), ('stove', 1, 4.3), ('table', -1.8, -1), ('table', 2.4, -2.4, 1), ('bed', -5.7, 3.4), ('bed', -4.3, 3.4), ('bed', -2.9, 3.4), ('bed', -1.5, 3.4)], (-4, 4), (0,), (0,), 'teal')
stonehouse('医馆', 401, 9.5, 8, 3, [('bed', -3.8, 2.3), ('bed', -2.3, 2.3), ('bed', -.8, 2.3), ('counter', 2.8, 1.2), ('shelf', 2.8, 3.5)], (-3, 3), (), (0,), 'white'); stonehouse('铁匠', 402, 9, 8, 3.2, [('forge', -2.4, 2.8), ('anvil', -1.6, .4), ('anvil', .6, 1.6), ('counter', 2.8, -.6, -1.2), ('shelf', 3, 3.4)], (-3,), (0,), (1,), 'red')
stonehouse('杂货', 403, 8, 7, 3, [('counter', 1.4, .8), ('shelf', 1, 3), ('shelf', -2.6, 3), ('sack', 3, -2)], (2.6,), (0,), (), 'red'); stonehouse('屋0', 404, 7, 6, 2.9, [('bed', 2.6, 1.6), ('stove', -2.4, 2.3), ('table', .2, -.4), ('crate', -2.7, -.6)], (2.2,), (0,), (0,)); stonehouse('屋1', 405, 6, 6.4, 3.1, [('bed', -2.1, 1.7), ('stove', 1.8, 2.4), ('table', .4, -.6)], (-2,), (), (1,), tall=1.8)
stonehouse('牢房', 406, 13, 8, 3.3, [('cage', -4.9, 2.3), ('cage', -2.2, 2.3), ('cage', .5, 2.3), ('desk', 4.2, 1.6), ('bed', 5.7, 2.4)], (4.6,), (), ()); stonehouse('营房', 407, 13, 7, 3, [('bed', -5.6 + i * 1.6, 2.1) for i in range(7)] + [('table', -3, -1.4)], (-4, 4), (0,), (0,))
def tidetower(b):   # 观潮塔：四十米，每一道凹槽是一年的潮位
    q = random.Random(9); z = 0
    for lv, (w, h) in enumerate(((15, 7), (12, 8), (9.4, 8.5), (7, 9), (5, 6))):
        b.push(b.at(0, 0, z)); [(b.push(b.at(0, 0, 0, a)), b.push(b.at(-w / 2, -w / 2)), blocks(b, w, h, 'slate', q.random()), b.pop(), b.pop()) for a in (0, 1.5708, 3.14159, 4.71239)]; b.box(0, 0, h - .02, w + .9, w + .9, .4, 'slate')
        for a in range(4):
            b.push(b.at(0, 0, 0, a * 1.5708)); [b.box(0, -w / 2 - .06, k * .9 + .7, w * (.3 + .5 * q.random()), .12, .07, 'salt') for k in range(int(h / .9) - 1)]; b.box(0, -w / 2 - .12, h * .45, .8, .2, 2.2, 'dark') if lv else None; b.drape((-w * .36, -w / 2 - .3, h - .1), (-w * .36 + 1.5, -w / 2 - .3, h - .1), h * .8, 'canvas_blue', rag=.2) if a % 2 == 0 else None; b.pop()
        b.pop(); z += h + .38
    b.tube([(0, 0, z), (0, 0, z + 2.6)], 1.3, 'glow_sea', n=12, r1=1.1); [b.beam((math.cos(a) * 1.9, math.sin(a) * 1.9, z), (0, 0, z + 5), .2, 'rust') for a in (0, 1.57, 3.14, 4.71)]; b.tube([(0, 0, z + 2.6), (0, 0, z + 2.9)], 1.9, 'rust', n=12, cap=True); b.box(0, -7.8, 0, 3.2, .7, 3.4, 'dark'); b.solid(0, 0, 0, 15.6, 15.6, 20); b.spot('lamp', 0, 0, z + 1)
prop('观潮塔', 420, tidetower)
def seg_wall(n, sd, m, h, th):
    b = B(n, sd); b.push(b.at(-4, 0, -.8)); blocks(b, 8, h + .8, m, sd); b.pop(); b.push(b.at(4, th, -.8, math.pi)); blocks(b, 8, h + .8, m, sd + 1); b.pop(); b.box(0, th / 2, h - .06, 8.1, th + .1, .16, m); [b.box(q * 4.02, th / 2, -.8, .1, th - .1, h + .8, m) for q in (-1, 1)]; [b.box(-3.4 + i * 1.7, .05, h + .1, .9, .4, .55 + .2 * (i % 2), m) for i in range(5)]; b.solid(0, th / 2, 0, 8.1, th + .3, h); b.done()
seg_wall('石墙', 421, 'slate', 3.4, 1.0); seg_wall('礁墙', 422, 'reef', 2.5, 1.2)
def gate(n, sd, m, h):
    b = B(n, sd)
    for s in (-1, 1): [(b.push(b.at(s * 4.4, 0, -.6, a)), b.push(b.at(-1.4, -1.4)), blocks(b, 2.8, h + .6, m, sd + a), b.pop(), b.pop()) for a in (0, 1.5708, 3.14159, 4.71239)]; b.box(s * 4.4, 0, h - .05, 3.3, 3.3, .3, m); b.solid(s * 4.4, 0, 0, 3, 3, h); b.drape((s * 4.4 - .8, -1.6, h - .4), (s * 4.4 + .8, -1.6, h - .4), h * .5, 'canvas_blue' if m == 'slate' else 'canvas_red', rag=.2); b.spot('lamp', s * 2.7, -1.6, 3); b.box(s * 2.75, -1.55, 2.85, .24, .24, .34, 'glow'); b.box(s * 2.75, -1.55, 3.2, .34, .34, .06, 'rust')
    b.box(0, 0, h - 1.3, 6.2, 1.3, 1.1, m); b.done()
gate('石门', 423, 'slate', 6); gate('礁门', 424, 'reef', 5.2)
# —— 礁盟的塔：几层收分的珊瑚鼓，外面绕一道楼梯
def reeftower(b):
    prof = [(6.5, -.5), (6.2, 4.6), (6.5, 4.8), (5.0, 5.0), (4.7, 9.6), (5.0, 9.8), (3.6, 10), (3.3, 14.4), (3.7, 14.7), (3.0, 15.4), (1.6, 17), (0, 17.6)]; lathe(b, prof, 'reef', 24, .025, 0, 3)
    for z, r, n in ((1.2, 6.45, 9), (6.2, 4.95, 7), (11.2, 3.6, 6)): [b.box(math.cos(a) * r, math.sin(a) * r, z, .3, .8, 1.5, 'dark', rz=a) for a in [i * T / n + .4 for i in range(n)]]
    for i in range(44): a = -1.2 + i * .17; q = 6.9 - .2 * (i > 26); b.box(math.cos(a) * q, math.sin(a) * q, i * .11 - .2 if i < 44 else 4, 1.5, 1.1, .25, 'reef', rz=a)
    for i in range(14): a = i * 1.9; r, z = (6.1, 5) if i % 3 == 0 else (4.7, 10) if i % 3 == 1 else (3.3, 15); p = Vector((math.cos(a) * r, math.sin(a) * r, z)); d = Vector((math.cos(a), math.sin(a), 1.3)); b.tube([p, p + d * .9, p + d * 1.5 + Vector((0, 0, .5))], .22, 'reef', n=7, r1=.06); b.tube([p + d * .8, p + d * 1.2 + Vector((-d.y, d.x, .3)) * .7], .12, 'reef', n=6, r1=.04)
    [b.drape((math.cos(a) * 6.75, math.sin(a) * 6.75, 4.7), (math.cos(a + .28) * 6.75, math.sin(a + .28) * 6.75, 4.7), 3.6, 'canvas_red', rag=.25) for a in (.9, 2.3, 3.9, 5.2)]; b.solid(0, 0, 0, 12.6, 12.6, 14); b.solid(0, 0, 0, 12.6, 12.6, 14, .785)
prop('礁塔', 430, reeftower)
# —— 渊下：灯架，绳上挂着玻璃浮子
def lampframe(b):
    b.tube([(0, 0, -.3), (.05, 0, 2.4), (.5, 0, 3.7), (1.2, 0, 4.1)], .11, 'plank', n=7, r1=.06)
    for x, z, r in ((1.2, 3.2, .3), (.6, 3.0, .2), (-.5, 2.2, .24)): b.beam((x, 0, z + r), (x if x > 0 else 0, 0, z + r + .7), .02, 'rope'); lathe(b, [(.02, z - r), (r * .75, z - r * .6), (r, z), (r * .75, z + r * .6), (.02, z + r)], 'glow_sea', 10); [lathe(b, [(r * 1.02, z + q), (r * 1.02, z + q + .03)], 'rope', 10) for q in (-.02,)]
    b.solid(0, 0, 0, .3, .3, 3); b.spot('lamp', 1.2, 0, 3.2)
prop('灯架', 440, lampframe)
def hall(b):   # 沉灯堂：倒扣的潜水钟
    b.w = b.d = 10; b.h = 5; lathe(b, [(5.6, -.4), (5.5, 1.2), (5.2, 3.6), (4.4, 5.6), (3.0, 7.0), (1.2, 7.7), (0, 7.8)], 'painted', 26, 0, 0, 5); [b.tube([(math.cos(a) * r, math.sin(a) * r, z) for a in [i * T / 26 for i in range(27)]], .16, 'rust', n=6) for r, z in ((5.6, .1), (5.35, 3.0), (4.5, 5.55))]
    for i in range(8): a = i * T / 8 + .39; p = (math.cos(a) * 5.35, math.sin(a) * 5.35, 2.1); d = Vector((math.cos(a), math.sin(a), 0)); b.tube([Vector(p) - d * .1, Vector(p) + d * .25], .72, 'rust', n=14); b.tube([Vector(p) - d * .1, Vector(p) + d * .20], .56, 'glow_sea', n=14, cap=True)
    b.tube([(0, 0, 7.6), (0, 0, 9.6)], .3, 'rust', n=8); [b.beam((0, 0, 9.4), (math.cos(a) * 9, math.sin(a) * 9, 0), .07, 'rope') for a in (.4, 1.9, 3.5, 5)]; b.solid(0, 0, 0, 10, 10, 6); b.solid(0, 0, 0, 10, 10, 6, .785)
prop('沉灯堂', 441, hall)
# —— 沿岸行：大帐，柱子撑起的布顶，四面垂帘
def bigtent(n, sd, w, d, col, fur, h=2.7, peak=2.2):
    b = H('帐' + n, sd); b.kindc = col; x, y = w / 2, d / 2; b.w, b.d, b.h = w, d, h; b.wall((-x, -y), (x, -y), h, 'canvas_wall', [(w / 2, 2.2, 0, 2.3)]); b.wall((x, y), (-x, y), h, 'canvas_wall'); b.wall((x, -y), (x, y), h, 'canvas_wall'); b.wall((-x, y), (-x, -y), h, 'canvas_wall'); b.doors.append([0, -y, 2.2]); R = b.roofk; k = 2 if w > 9 else 1; s = w / k
    for i in range(k):
        cx = -x + s * (i + .5); top = (cx, 0, h + peak); q = [(-x + s * i - (.6 if i == 0 else 0), -y - .7, h - .25), (-x + s * (i + 1) + (.6 if i == k - 1 else 0), -y - .7, h - .25), (-x + s * (i + 1) + (.6 if i == k - 1 else 0), y + .7, h - .25), (-x + s * i - (.6 if i == 0 else 0), y + .7, h - .25)]
        for a, c in ((0, 1), (1, 2), (2, 3), (3, 0)):
            m = 9; A, C, P0 = Vector(q[a]), Vector(q[c]), Vector(top); f = lambda u, v: A.lerp(C, u).lerp(P0, v) - Vector((0, 0, .55 * math.sin(math.pi * v) * (.7 + .3 * math.sin(u * 9)) + .12 * math.sin(u * T * 2) * (1 - v)))
            for ii in range(m):
                for jj in range(m): stripe = col if (ii // 2) % 2 or col == 'canvas' else 'canvas_white'; pt = (f(ii / m, jj / m), f((ii + 1) / m, jj / m), f((ii + 1) / m, (jj + 1) / m), f(ii / m, (jj + 1) / m)); R.poly(pt, [(ii * .6, jj * .6), (ii * .6 + .6, jj * .6), (ii * .6 + .6, jj * .6 + .6), (ii * .6, jj * .6 + .6)], stripe, (.5, 1, .5))
        b.beam((cx, 0, 0), (cx, 0, h + peak + .7), .17, 'plank'); b.solid(cx, 0, 0, .3, .3, 3)
    for px in (-x, 0, x):
        for py in (-y, y):
            if px or py > 0: b.beam((px, py, 0), (px, py, h + .1), .13, 'plank'); R.beam((px * 1.03, py * 1.05, h - .2), (px * 1.35 + (0 if px else 0), py * 1.45, 0), .03, 'rope')
    b.box(0, 0, .02, w - .4, d - .4, .04, 'canvas_red' if col != 'canvas_red' else 'canvas_teal'); furn(b, fur); b.lamp(1.4, 2.5); b.done()
bigtent('旅店', 450, 15, 10, 'canvas_teal', [('counter', 5, 2.4), ('shelf', 5, 4.2), ('table', -1.4, -2), ('table', 2.0, -2.2, 1), ('table', -5, -2.2), ('bed', -6.4, 3.3), ('bed', -5, 3.3), ('bed', -2.6, 3.3), ('bed', -1.2, 3.3), ('stove', 1.6, 3.8)]); bigtent('医馆', 451, 9, 8, 'canvas_white', [('bed', -3.4, 2.2), ('bed', -2, 2.2), ('bed', 1, 2.4), ('counter', 2.9, .6), ('shelf', 2.9, 3.2)])
bigtent('铁匠', 452, 9, 8, 'canvas', [('forge', -2.6, 2.6), ('anvil', -2, .2), ('anvil', 1.2, 2), ('counter', 2.9, -.8, -1.2), ('barrel', 3.4, 3)]); bigtent('杂货', 453, 11, 8, 'canvas_red', [('counter', 2.8, .6), ('counter', -2.8, .6), ('shelf', 2.8, 3.2), ('shelf', -2.8, 3.2), ('sack', 4.6, -2), ('crate', -4.6, -2), ('crate', -4.6, -1)])
bigtent('屋0', 454, 7, 6, 'canvas', [('bed', 2.4, 1.5), ('table', -1.6, -.6), ('crate', -2.6, 1.9), ('stove', -1, 2.2)], 2.4, 1.6); bigtent('屋1', 455, 6.4, 6, 'canvas_red', [('bed', -2.2, 1.4), ('table', 1.4, -.4), ('sack', 2.2, 2)], 2.4, 1.6)
def ribarch(b):   # 肋门：船肋对插成的拱
    for i in range(4):
        y = -3 + i * 2; [b.tube([(s * 4.6, y, -.6), (s * 4.9, y, 2.4), (s * 4.0, y, 5.4), (s * 2.0, y, 7.6), (0, y, 8.5)], .34, 'rust', n=7, r1=.2) for s in (-1, 1)]; b.solid(-4.8, y, 0, .7, .7, 3); b.solid(4.8, y, 0, .7, .7, 3)
    b.tube([(0, -3.6, 8.5), (0, 3.6, 8.5)], .25, 'rust', n=7); [b.beam((s * 4.0, -3, 5.4), (s * 4.0, 3, 5.4), .16, 'plank') for s in (-1, 1)]; [b.drape((-1.8 + i * 1.3, -3.1, 7.4), (-.9 + i * 1.3, -3.1, 7.4), 2.2, c, rag=.3) for i, c in enumerate(('canvas_teal', 'canvas_red', 'canvas_white'))]; b.spot('lamp', 0, -3, 4.8); b.beam((0, -3, 8.3), (0, -3, 5.1), .02, 'rope'); b.box(0, -3, 4.7, .3, .3, .4, 'glow')
prop('肋门', 456, ribarch); prop('肋拱', 457, lambda b: [(b.tube([(s * 7.5, 0, -1), (s * 8, 0, 4), (s * 6.6, 0, 9), (s * 3.6, 0, 12.6), (s * (.4 if s > 0 else 1.4), 0, 14 + s * .5)], .62, 'rust', n=9, r1=.28), b.solid(s * 7.8, 0, 0, 1.4, 1.4, 4)) for s in (-1, 1)])
# —— 押工社：绞盘、木栅、硫窑
def winch(b):
    b.tube([(0, 0, 0), (0, 0, 3.2)], .3, 'plank', n=10, cap=True); b.tube([(0, 0, .5), (0, 0, 1.5)], .75, 'plank', n=14, cap=True); [b.beam((0, 0, 1.9), (math.cos(a) * 3.2, math.sin(a) * 3.2, 1.2), .13, 'plank') for a in (0, 1.57, 3.14, 4.71)]; [b.beam((s * 5, 0, 0), (0, 0, 7.5), .22, 'rust') for s in (-1, 1)]; [b.beam((0, s * 4.5, 0), (0, 0, 7.5), .22, 'rust') for s in (-1, 1)]; b.beam((0, 0, 7.4), (0, 0, 3.2), .05, 'rope'); b.solid(0, 0, 0, 1.6, 1.6, 3); [b.spot('work', math.cos(a) * 3.2, math.sin(a) * 3.2, a) for a in (0, 1.57, 3.14, 4.71)]
prop('绞盘', 460, winch)
def fence(b):
    x = -4
    while x < 4: h = b.r.uniform(2.1, 2.9); b.tube([(x + .12, b.r.uniform(-.05, .05), -.5), (x + .12, 0, h - .25), (x + .12, 0, h)], .11, 'plank', n=6, r1=.09); x += .27
    [b.beam((-4, .14, z), (4, .14, z), .1, 'plank') for z in (.6, 1.8)]; [b.tube([(q / 3 - 4, .1 + .16 * math.sin(q * 1.9), 2.15 + .16 * math.cos(q * 1.9)) for q in range(25)], .015, 'rust', n=4)]; b.solid(0, .05, 0, 8.1, .5, 2.6)
prop('木栅', 461, fence)
def kiln(m):
    def fn(b): lathe(b, [(2.6, -.3), (2.5, 1.6), (2.0, 3.2), (1.3, 4.4), (1.1, 4.8), (.85, 4.8)], 'plaster', 16, .02, 0, 2); lathe(b, [(2.62, 1.5), (2.62, 1.66)], 'rust', 16); b.box(0, -2.35, .2, 1.1, .5, 1.1, 'glow'); b.box(0, -2.5, 1.3, 1.6, .5, .3, 'stone'); [lathe(b, [(r, -.05), (r * .55, r * .4), (0, r * .6)], m, 12, .08, .05, i, x=x, y=y) for i, (x, y, r) in enumerate(((3.8, .4, 1.3), (3.4, -1.7, .8), (-3.7, -.4, 1.1)))]; b.solid(0, 0, 0, 4.8, 4.8, 4); b.spot('smoke', 0, 0, 4.9); b.spot('work', 0, -3.6, math.pi); b.spot('work', 3.2, -2.9, .8)
    return fn
prop('硫窑', 462, kiln('sulfur')); prop('灰窑', 463, kiln('lime'))
def pit(b): [lathe(b, [(q, -.05), (q * .6, q * .34), (0, q * .5)], 'sulfur', 11, .1, .06, i, x=x, y=y) for i, (x, y, q) in enumerate(((0, 0, 1.2), (1.6, .8, .8), (-1.3, 1, .7), (.4, -1.4, .6)))]; b.solid(0, 0, 0, 2, 2, .6)
prop('硫堆', 464, pit)
# —— 旧港：码头、龙门吊、空仓、伸在半空的栈桥
def quay(b): b.push(b.at(-6, -.2, -5)); blocks(b, 12, 5.0, 'stone', 7); b.pop(); b.box(0, 2, -.4, 12, 4.6, .42, 'slate'); [lathe(b, [(.34, 0), (.24, .3), (.24, .6), (.42, .7), (.42, .85), (0, .9)], 'rust', 10, x=x, y=.7) for x in (-4, 0, 4)]; [b.solid(x, .7, 0, .8, .8, .9) for x in (-4, 0, 4)]
prop('码头墙', 470, quay)
def gantry(b):
    for x in (-7, 7):
        for y in (-3, 3): b.beam((x, y * 1.25, 0), (x, y, 17), .75, 'rust'); b.solid(x, y * 1.25, 0, 1.2, 1.2, 6); b.box(x, y * 1.25, 0, 1.6, 2.2, .9, 'rust')
        for z in (3, 8, 13): b.beam((x, -3.6, z), (x, 3.6, z + 4), .3, 'rust'); b.beam((x, 3.6, z), (x, -3.6, z + 4), .3, 'rust')
        b.beam((x, -3, 16.5), (x, 3, 16.5), .6, 'rust')
    for y in (-3, 3): b.beam((-9, y, 17.2), (27, y, 17.2), .8, 'rust', d=1.3); [b.beam((q, y, 17.6), (q + 3, y, 20 if (q // 3) % 2 else 17.6), .16, 'rust') for q in range(-9, 24, 3)]
    [b.beam((q, -3, 17.4), (q, 3, 17.4), .3, 'rust') for q in range(-9, 28, 4)]; b.beam((0, 0, 17), (0, 0, 26), .7, 'rust'); [b.beam((0, 0, 26), (q, 0, 18), .16, 'rust') for q in (26, 14, -9)]; b.box(15, 0, 15.2, 3, 3.4, 2.2, 'painted'); [b.beam((q, 0, 15.2), (q, 0, 7), .06, 'rope') for q in (14.4, 15.6)]; b.box(15, 0, 6, 1.8, .6, 1.1, 'rust'); b.box(-5, 0, 14, 3, 3, 2.6, 'painted')
prop('龙门吊', 471, gantry)
def depot(b): b.w, b.d, b.h = 22, 12, 6; b.wall((-11, -6), (11, -6), 6, 'plaster', [(5, 3.4, 0, 3.6), (16, 3.4, 0, 3.6), (10.5, 1.2, 3.2, 4.6)]); b.wall((11, 6), (3, 6), 6, 'plaster'); b.wall((-2, 6), (-11, 6), 4.4, 'plaster'); b.wall((11, -6), (11, 6), 6, 'plaster', [(6, 1.4, 3, 4.6)]); b.wall((-11, 6), (-11, -6), 5, 'plaster', [(4, 1.4, 2.6, 4)]); [(b.beam((x, -6, 6), (x, 0, 8.6), .28, 'plank'), b.beam((x, 6, 6), (x, 0, 8.6), .28, 'plank'), b.beam((x, -6, 6), (x, 6, 6), .2, 'plank')) for x in (3, 7, 11)]; b.roofk.push(b.roofk.at(6.5, -3, 7.2, rx=.41)); [b.roofk.box(-4 + i, 0, 0, 1.02, 6.7, .04, 'corrugated') for i in range(9) if i not in (3, 6)]; b.roofk.pop(); furn(b, [('crate', 8, 3), ('crate', 8.9, 3.2), ('barrel', 7, 4), ('sack', -8, 3), ('crate', -7, 3.6)]); [b.box(b.r.uniform(-9, 2), b.r.uniform(-4, 8), -.1, b.r.uniform(.5, 1.6), b.r.uniform(.4, 1.2), b.r.uniform(.3, .8), 'plaster', rz=b.r.uniform(0, 3), rx=b.r.uniform(-.4, .4)) for _ in range(12)]
prop('空仓', 472, depot); INFO['空仓']['size'] = [0, 0, 0]
def pier(b):
    for i in range(52):
        if b.r.random() < .88 - i * .004: b.box(b.r.uniform(-.1, .1), -i * .52, .0, 4.4 + b.r.uniform(-.4, .3), .46, .12, 'plank', rz=b.r.uniform(-.03, .03))
    for s in (-1, 1): b.beam((s * 1.9, 0, -.2), (s * 1.9, -27, -.2), .3, 'plank'); [b.beam((s * 1.9, -q, -.2), (s * 2.6, -q, -26 - (q % 5)), .4, 'plank') for q in range(4, 28, 6)]; [b.beam((s * 1.9, -q, 0), (s * 1.9, -q, 1.1), .1, 'plank') for q in range(2, 26, 4)]
    [b.beam((-2.4, -q, -9), (2.4, -q, -14), .2, 'plank') for q in range(4, 28, 6)]
prop('栈桥', 473, pier)
# —— 野外的大件
def anchor(b): b.push(b.at(0, 0, .4, 0, .55, .25)); b.tube([(0, 0, -1), (0, 0, 8)], .42, 'rust', n=9, r1=.32); b.beam((-2.4, 0, 7), (2.4, 0, 7), .42, 'rust'); b.tube([(math.sin(a) * .8, 0, 8.7 + math.cos(a) * .8) for a in [i * T / 12 for i in range(13)]], .16, 'rust', n=6); [(b.tube([(0, 0, -1), (s * 1.6, 0, -.7), (s * 2.9, 0, .3), (s * 3.5, 0, 1.9)], .42, 'rust', n=8, r1=.24), b.push(b.at(s * 3.3, 0, 1.5, 0, 0, s * -.35)), b.box(0, 0, -.7, .25, 1.5, 1.5, 'rust'), b.pop()) for s in (-1, 1)]; b.pop(); b.solid(0, -1.5, 0, 3, 6, 3)
prop('巨锚', 480, anchor)
def bell(b): b.push(b.at(0, 0, -.7, 0, .22, .12)); lathe(b, [(3.4, 0), (3.1, .5), (2.6, 1.4), (2.2, 3.0), (1.9, 4.4), (1.2, 5.3), (0, 5.6)], 'bronze', 28, 0, 0, 4); [lathe(b, [(r, z), (r + .09, z + .08), (r, z + .18)], 'bronze', 28) for r, z in ((3.0, .75), (2.35, 2.4), (1.98, 4.1))]; b.tube([(-.6, 0, 5.4), (-.5, 0, 6.3), (.5, 0, 6.3), (.6, 0, 5.4)], .2, 'bronze', n=7); b.pop(); b.solid(0, 0, 0, 5.4, 5.4, 4)
prop('大钟', 481, bell)
def tank(b): lathe(b, [(6, -.6), (6, 2.8), (6, 5.6), (6, 7.6), (5.4, 8.1), (0, 8.7)], 'hull', 30, 0, 0, 6); [b.tube([(math.cos(i * T / 30) * 6.05, math.sin(i * T / 30) * 6.05, z) for i in range(31)], .12, 'rust', n=5) for z in (.2, 2.8, 5.4, 7.6)]; [b.box(math.cos(i * .16 + .4) * 6.4, math.sin(i * .16 + .4) * 6.4, i * .28, .8, .9, .06, 'rust', rz=i * .16 + .4) for i in range(28)]; b.box(0, -5.95, .2, 1.6, .3, 2.0, 'dark'); b.solid(0, 0, 0, 11, 11, 8); b.solid(0, 0, 0, 11, 11, 8, .785)
prop('油罐', 482, tank)
def masts(b): [(b.push(b.at(x, y, -.5, 0, t1, t2)), b.tube([(0, 0, 0), (0, 0, h * .5), (0, 0, h)], .36, 'plank', n=8, r1=.16), b.beam((-h * .2, 0, h * .66), (h * .2, 0, h * .66), .17, 'plank'), b.drape((-h * .18, -.1, h * .65), (h * .1, -.1, h * .65), h * .3, 'canvas', rag=.7), b.pop(), b.solid(x, y, 0, .8, .8, 4)) for x, y, h, t1, t2 in ((0, 0, 17, .1, .08), (5, 2, 12, -.2, .15), (-5, 1.5, 14, .05, -.22))]
prop('断桅', 483, masts)
def chest(b): b.box(0, 0, 0, 1.1, .7, .55, 'darkwood'); b.push(b.at(0, .1, .55, 0, .25)); b.box(0, 0, 0, 1.14, .72, .12, 'plank'); b.pop(); [b.box(x, 0, 0, .08, .74, .6, 'rust') for x in (-.4, .4)]; b.solid(0, 0, 0, 1.1, .7, .6)
prop('旧货箱', 484, chest)
def nod(b): [lathe(b, [(r * .8, -.05), (r, r * .5), (r * .7, r * 1.1), (0, r * 1.35)], 'nodule', 9, .08, 0, i, x=math.cos(i * 2.4) * i * .13, y=math.sin(i * 2.4) * i * .13) for i, r in enumerate((.7, .5, .42, .55, .35, .3, .45, .28, .35, .25, .3, .22))]; b.solid(0, 0, 0, 2, 2, .8)
prop('黑豆矿', 485, nod)
def hay(b): lathe(b, [(1.5, -.05), (1.75, .7), (1.3, 1.7), (0, 2.5)], 'thatch', 16, .05, .05, 3); b.solid(0, 0, 0, 2.6, 2.6, 2)
prop('草垛', 486, hay)
def rail(b): [b.tube([(x, 0, -.3), (x + b.r.uniform(-.05, .05), 0, 1.25)], .08, 'plank', n=6) for x in (-3, -1, 1, 3)]; [b.beam((-3.2, 0, z), (3.2, 0, z + b.r.uniform(-.08, .08)), .08, 'plank') for z in (.5, 1.0)]; b.solid(0, 0, 0, 6.6, .3, 1.2)
prop('畜栏', 487, rail)
# —— 残船
def hulk(n, sd, L, W, D, bite, roll, cabin=True, gap=()):
    """一段船壳：bite 处烂穿，gap 之间整段缺失。龙骨在 z=0，船首朝 -x"""
    b = B(n, sd); r = random.Random(sd); NS = int(L / 3); M = 12; b.push(b.at(-L / 2, 0, -.6, 0, roll))
    hw = lambda t: W / 2 * min(1, (max(t, 0) / .26) ** .6) * (1 - .35 * max(0, (t - .82) / .18) ** 1.8); dz = lambda t: D * (1 + .28 * max(0, 1 - t / .3) ** 2)
    def P(t, u, s): z = dz(t) * u; f = 1 - math.exp(-max(t, .01) * 12); y = hw(t) * (1 - (1 - u) ** (1.5 + 5 * f)) ** (1 / (1 + 1.5 * f)); return Vector((t * L - 7 * u * max(0, 1 - t / .16) * D / 14, s * y, z))
    def hole(t, u, s): return any(a < t < c for a, c in gap) or any(q == s and ((t - ht) / w) ** 2 + ((u - hu) / h) ** 2 < 1 + .5 * math.sin(t * 90 + u * 23) for ht, hu, w, h, q in bite)
    for s in (-1, 1):
        for i in range(NS):
            for j in range(M):
                t, u = (i + .5) / NS, (j + .5) / M
                if hole(t, u, s) or (j == M - 1 and r.random() < .2): continue
                q = [P(i / NS, j / M, s), P((i + 1) / NS, j / M, s), P((i + 1) / NS, (j + 1) / M, s), P(i / NS, (j + 1) / M, s)]; o = Vector((0, s * r.uniform(0, .05), 0)); q = [p + o for p in q]; ed = any(hole(t + a / NS, u + c / M, s) for a in (-1, 0, 1) for c in (-1, 0, 1)); q[r.randrange(4)] += Vector((0, s, 0)) * (r.uniform(.2, 1) if ed and r.random() < .5 else 0); uv = [(p.x, p.z) for p in q]; k = [3, 2, 1, 0] if s > 0 else [0, 1, 2, 3]; c = (min(1, .35 + .5 * (1 - u) + .3 * ed + r.uniform(-.12, .12)), .6 + .4 * u, r.random()); b.poly([q[a] for a in k], [uv[a] for a in k], 'hull', c); b.poly([q[a] - o * 2 for a in k[::-1]], [uv[a] for a in k[::-1]], 'rust', (.8, .5, c[2]))
        for i in range(1, NS):
            if any(a < i / NS < c for a, c in gap) and r.random() < .35: continue
            pts = [P(i / NS, max(.02, j / 7), s) * 1 - Vector((0, s * .3, 0)) for j in range(8)]; [b.beam(x, y, .2, 'rust', d=.45) for x, y in zip(pts, pts[1:])] if i % 2 else None
    for i in range(1, NS - 1):
        t = i / NS
        if any(a < t < c for a, c in gap): continue
        a, c = hw(t) * .97, hw((i + 1) / NS) * .97; z, z1 = dz(t) - .5, dz((i + 1) / NS) - .5
        for q in range(4):
            if r.random() < .12: continue
            f0, f1 = q / 2 - 1, (q + 1) / 2 - 1; Q = ((t * L, a * f0, z), (t * L + L / NS, c * f0, z1), (t * L + L / NS, c * f1, z1), (t * L, a * f1, z)); b.quad(*Q, 'plate', (r.uniform(.4, .8), 1, r.random())); b.quad(*Q[::-1], 'plate', (.7, .4, .5))
        b.beam((t * L, -a, z + 1.5), (t * L + L / NS, -c, z1 + 1.5), .07, 'rust'); b.beam((t * L, a, z + 1.5), (t * L + L / NS, c, z1 + 1.5), .07, 'rust')
    if cabin:
        x = L * .78; z = dz(.78) - .5; w = W * .62
        for f in range(1 + int(D / 7)): b.box(x, 0, z + f * 2.9, W * .9 - f * 1.6, w - f * 1.2, 2.8, 'painted'); [b.box(x - W * .45 + f * .8 - .02, -w / 2 + 1 + q * 1.8, z + f * 2.9 + 1.2, .1, .9, .85, 'dark') for q in range(int(w / 1.8))]; [b.box(x - W * .3 + q * 1.9, sd_ * (w / 2 - f * .6 + .02), z + f * 2.9 + 1.2, .9, .1, .85, 'dark') for q in range(int(W * .7 / 1.9)) for sd_ in (-1, 1)]
        b.tube([(x + W * .2, 0, z), (x + W * .28, 0, z + D * .9)], W * .09, 'hull', n=14, r1=W * .085); b.tube([(L * .4, 0, dz(.4) - .5), (L * .4 - 1.5, 0, dz(.4) + D * 1.1)], .3, 'rust', n=8, r1=.12)
    M_ = b.M.copy(); b.pop(); st = [t / 10 + .05 for t in range(10)]
    for t in st:
        if any(a < t < c for a, c in gap): continue
        p = M_ @ Vector((t * L, 0, 0)); b.solid(p.x, p.y - math.sin(roll) * D * .4, 0, L / 10 + .1, hw(t) * 1.75, D)
    b.done()
hulk('残船甲', 490, 34, 10, 6.5, [(.42, .35, .07, .3, -1), (.7, .5, .05, .25, 1)], .42); hulk('残船乙', 491, 74, 17, 12, [(.33, .4, .06, .35, 1), (.6, .3, .05, .3, -1), (.85, .6, .04, .2, -1)], -.2, gap=((.45, .56),)); hulk('残船丙', 492, 128, 26, 20, [(.2, .5, .03, .25, -1), (.36, .3, .06, .3, -1), (.52, .5, .05, .35, 1), (.7, .4, .05, .3, -1)], .12)
json.dump(INFO, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); print('件数', len(INFO), '面数', sum(len(o.data.polygons) for o in bpy.data.objects)); export(sys.argv[1])
