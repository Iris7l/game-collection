"""横舟：长约三百米的搁浅巨船。船首朝 -x，敞开的一侧朝 -y（城里）。龙骨在 z=0，由场景负责倾斜和掩埋。"""
import sys, math, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
reset(); L, D = 306., 40.; N, S = 102, 22      # 站位、断面分格
rnd = random.Random(5)
def beam_at(t):  # 半宽
    return 23 * min(1, (max(t, 0) / .22) ** .62) * (1 - .32 * max(0, (t - .8) / .2) ** 1.8)
def deck_z(t): return D * (1 + .26 * max(0, 1 - t / .3) ** 2 + .07 * max(0, (t - .8) / .2) ** 2)
def P(t, u, side):
    """u: 0 龙骨 → 1 船舷"""
    b, h = beam_at(t), deck_z(t); z = h * u; full = 1 - math.exp(-max(t, .004) * 13); full = min(full, 1 - .75 * max(0, (t - .86) / .14) ** 1.6)
    p = 1.5 + 5.5 * full; y = b * (1 - (1 - u) ** p) ** (1 / (1 + 1.6 * full)); y = y * (.35 + .65 * u) ** (1.25 * (1 - full)) if full < 1 else y
    rake = -26 * u ** 1.3 * max(0, 1 - t / .16); return Vector((t * L + rake, side * y, z))
def hole(t, u, side):
    if side < 0:   # 城这一侧被拆开的大口
        n = .035 * math.sin(t * 61) + .02 * math.sin(t * 143)
        if .27 + n * .6 < t < .70 + n and .07 < u < .93 + n: return True
    for ht, hu, w, h, sd in ((.115, .62, .022, .13, -1), (.80, .45, .03, .12, -1), (.30, .5, .035, .2, 1), (.55, .7, .05, .1, 1), (.72, .3, .03, .15, 1), (.9, .7, .012, .08, 1)):
        if sd == side and ((t - ht) / w) ** 2 + ((u - hu) / h) ** 2 < 1 + .5 * math.sin(t * 300 + u * 40): return True
    return False
k = Kit(5); ribs = Kit(6); ins = Kit(7); top = Kit(8)
nrm = lambda t, u, sd: ((P(t + .002, u, sd) - P(t - .002, u, sd)).cross(P(t, min(1, u + .01), sd) - P(t, u - .01, sd)) * sd).normalized()
for side in (-1, 1):
    for i in range(N):
        for j in range(S):
            t0, t1, u0, u1 = i / N, (i + 1) / N, j / S, (j + 1) / S; tm, um = (t0 + t1) / 2, (u0 + u1) / 2
            if hole(tm, um, side): continue
            edge = any(hole(tm + a / N, um + b / S, side) for a in (-1, 0, 1) for b in (-1, 0, 1))
            if edge and rnd.random() < .22: continue
            if j == S - 1 and rnd.random() < .16: continue
            off = (.035 if (i + j) % 2 else 0) + rnd.uniform(0, .03); q = [P(t0, u0, side), P(t1, u0, side), P(t1, u1, side), P(t0, u1, side)]; n = nrm(tm, max(.02, um), side)
            if n.length < .5: n = Vector((0, side, 0))
            q = [a + n * off for a in q]
            if edge and rnd.random() < .5: q[rnd.randrange(4)] += n * rnd.uniform(.2, 1.3)     # 翘起的钢板
            rust = min(1, .32 + .5 * (1 - um) + .3 * edge + rnd.uniform(-.13, .13)); c = (rust, .55 + .45 * min(1, um * 3), rnd.random())
            uv = [(a.x, a.z) for a in q]; o = [3, 2, 1, 0] if side > 0 else [0, 1, 2, 3]
            k.poly([q[a] for a in o], [uv[a] for a in o], 'hull', c)
    # 肋骨与纵桁
    for i in range(3, N, 3):
        t = i / N; opn = side < 0 and .25 < t < .72; m = 14 if opn else 8; w = 1.15 if opn else .5
        pts = []
        for j in range(m + 1):
            u = max(.012, j / m); p = P(t, u, side); pts.append((p - nrm(t, max(.02, min(.98, u)), side) * (w * .5 + .1), p))
        lim = rnd.uniform(.55, .95) if opn and rnd.random() < .28 else 1
        for (a, _), (b, _), jj in zip(pts, pts[1:], range(m)):
            if (jj + 1) / m > lim: break
            ribs.beam(a, b + (b - a) * .03, .34 if opn else .2, 'rust', d=w, col=(.75, .8, rnd.random()))
    for u in (.2, .42, .66, .9):
        for i in range(2, N - 2):
            if side < 0 and .27 < i / N < .7 and (u in (.42,) or rnd.random() < .3): continue
            a, b = P(i / N, u, side), P((i + 1) / N, u, side); n = nrm(i / N, u, side); ribs.beam(a - n * .5, b - n * .5, .3, 'rust')
# 舱内甲板：城一侧参差断开
for lv, (z, y0) in enumerate(((9.5, .74), (18, .62), (27, .5))):
    for i in range(int(.2 * N), int(.78 * N)):
        t = i / N; b1 = abs(P(t, z / deck_z(t), 1).y) - .3; cut = b1 * (y0 + .22 * math.sin(i * .7 + lv) + .1 * math.sin(i * 2.3)) if .26 < t < .72 else b1
        x0, x1 = t * L, (t + 1 / N) * L
        if rnd.random() < .05: continue
        ys = [-cut + (b1 + cut) * q / 6 for q in range(7)]
        for a, b in zip(ys, ys[1:]):
            if rnd.random() < .05: continue
            zz = z + rnd.uniform(-.03, .03); c = (rnd.uniform(.4, .8), .45, rnd.random())
            ins.quad((x0, a, zz), (x1, a, zz), (x1, b, zz), (x0, b, zz), 'plate', c); ins.quad((x0, b, zz - .18), (x1, b, zz - .18), (x1, a, zz - .18), (x0, a, zz - .18), 'plate', c)
        ins.beam((x0, -cut, z - .35), (x0, b1, z - .35), .22, 'rust', d=.5)
        if i % 3 == 0: 
            for y in (-cut * .75, 0, b1 * .6): ins.beam((x0, y, z - 9 if lv else 0), (x0, y, z), .34, 'rust')
        if .26 < t < .72 and rnd.random() < .75:   # 栏杆
            ins.beam((x0, -cut + .1, z + 1), (x1, -cut + .1, z + 1), .06, 'rust'); ins.beam((x0, -cut + .1, z), (x0, -cut + .1, z + 1.05), .06, 'rust')
        if .28 < t < .7 and i % 2 == 0 and rnd.random() < .62:  # 舱里搭的小屋
            w, d, h = rnd.uniform(3, 5.4), rnd.uniform(3, 5), rnd.uniform(2.4, 3.6); y = rnd.uniform(-cut * .55, b1 * .1); m = rnd.choice(('plank', 'corrugated', 'plate', 'painted'))
            ins.box(x0 + 1.5, y, z, w, d, h, m); ins.box(x0 + 1.5, y - .3, z + h, w + .6, d + 1, .12, 'corrugated', rx=-.1); ins.box(x0 + 1.5 + rnd.uniform(-.8, .8), y - d / 2 - .02, z + .1, .95, .08, 1.95, 'dark')
            if rnd.random() < .7: ins.box(x0 + 1.5 - w * .3, y - d / 2 - .03, z + 1.3, .6, .06, .5, 'glow')
        if .28 < t < .7 and rnd.random() < .13:
            yy = -cut - rnd.uniform(3, 6); ins.cloth((x0, -cut, z + 2.4), (x0 + 6, -cut, z + 2.6), (x0 + 6.4, yy, z + .6), (x0 - .4, yy, z + .3), rnd.choice(('canvas', 'canvas', 'canvas_teal')), sag=1.0, tear=.12)
        if .28 < t < .7 and rnd.random() < .1: ins.drape((x0, -cut - .05, z), (x0 + 3.4, -cut - .05, z), rnd.uniform(2, 5), rnd.choice(('canvas', 'canvas_teal', 'canvas')))
# 之字形楼梯，从地面到顶
for bx in (96, 150, 196):
    z = 0; dirn = 1
    for zt in (9.5, 18, 27):
        cut = 19
        while z < zt - .1:
            h = min(3.2, zt - z); x0 = bx + (0 if dirn > 0 else 5.5); x1 = bx + (5.5 if dirn > 0 else 0)
            for y in (-20.6, -19.2): ins.beam((x0, y, z), (x1, y, z + h), .1, 'rust', d=.24)
            for q in range(10): ins.box(x0 + (x1 - x0) * (q + .5) / 10, -19.9, z + h * (q + .5) / 10, .5, 1.4, .05, 'plank')
            ins.box(x1 + dirn * .8, -19.9, z + h - .1, 1.8, 1.6, .1, 'plank'); ins.beam((x0, -20.6, z + 1), (x1, -20.6, z + h + 1), .05, 'rust'); z += h; dirn = -dirn
        for x in (bx - 1.6, bx + 7.1): ins.beam((x, -20.7, max(0, zt - 9.5)), (x, -20.7, zt + 1), .16, 'plank')
# 上甲板
for i in range(1, N):
    t = i / N; b = beam_at(t) * .985; z = deck_z(t); z1 = deck_z(t + 1 / N); x0 = P(t, 1, 1).x; x1 = P(min(1, t + 1 / N), 1, 1).x; b2 = beam_at(min(1, t + 1 / N)) * .985; opn = .27 < t < .7
    for q in range(8):
        f0, f1 = q / 4 - 1, (q + 1) / 4 - 1
        if opn and q < 2 and rnd.random() < .5 or rnd.random() < .03: continue
        top.quad((x0, b * f0, z), (x1, b2 * f0, z1), (x1, b2 * f1, z1), (x0, b * f1, z), 'plate', (rnd.uniform(.3, .7), 1, rnd.random())); top.quad((x0, b * f1, z - .2), (x1, b2 * f1, z1 - .2), (x1, b2 * f0, z1 - .2), (x0, b * f0, z - .2), 'plate', (.7, .4, rnd.random()))
    for sd in (-1, 1):
        if rnd.random() < .86:
            for h in (.55, 1.1): top.beam((x0, sd * b, z + h), (x1, sd * b2, z1 + h), .07, 'rust')
        top.beam((x0, sd * b, z), (x0 + rnd.uniform(-.1, .1), sd * b, z + 1.15), .09, 'rust')
    if i % 3 == 0: top.beam((x0, -b, z - .5), (x0, b, z - .5), .3, 'rust', d=.8)
def cabin(x, y, z, w, d, floors, seed):
    r = random.Random(seed)
    for f in range(floors):
        ww, dd = w - f * 2.2, d - f * 2.4; zz = z + f * 3.1; top.box(x, y, zz, ww, dd, 2.95, 'painted', col=(r.uniform(.25, .5), 1, r.random())); top.box(x, y, zz + 2.95, ww + 1.4, dd + 1.4, .15, 'plate')
        for sd in (-1, 1):
            for q in range(int(ww / 2)):
                wx = x - ww / 2 + 1 + q * 2; top.box(wx, y + sd * (dd / 2 + .02), zz + 1.25, .95, .1, .85, 'glow' if r.random() < .22 else 'dark'); top.box(wx, y + sd * (dd / 2 + .05), zz + 1.13, 1.15, .14, .1, 'rust')
        for q in range(int(dd / 2)):
            for sd in (-1, 1): top.box(x + sd * (ww / 2 + .02), y - dd / 2 + 1 + q * 2, zz + 1.25, .1, .95, .85, 'dark')
        for sd in (-1, 1):
            for h in (.55, 1.05): top.beam((x - ww / 2 - .6, y + sd * (dd / 2 + .6), zz + 3.1 + h), (x + ww / 2 + .6, y + sd * (dd / 2 + .6), zz + 3.1 + h), .05, 'rust')
for x, y, w, d, f, s in ((44, 0, 20, 15, 2, 1), (78, 4, 15, 13, 1, 2), (118, 5, 18, 15, 2, 3), (165, 4, 14, 14, 1, 4), (228, 0, 34, 24, 4, 5), (272, 0, 16, 18, 2, 6)): cabin(x, y, deck_z(x / L) - .05, w, d, f, s)
# 大烟囱、小烟囱
def funnel(x, y, z, r, h, tilt=.0, n=28):
    top.push(top.at(x, y, z, ry=tilt)); top.tube([(0, 0, 0), (0, 0, h * .33), (0, 0, h * .66), (0, 0, h)], r, 'hull', n=n, col=(.55, 1, .3)); top.tube([(0, 0, h), (0, 0, h * .8)], r * .93, 'dark', n=n)
    for q in (.2, .55, .86, .985): top.tube([(0, 0, h * q), (0, 0, h * q + .35)], r * 1.045, 'rust', n=n)
    for q in range(int(h / .5)): top.box(r + .12, 0, q * .5, .05, .5, .05, 'rust')
    top.pop()
funnel(203, 0, deck_z(.66), 5.2, 23, .1); 
for i, (x, y) in enumerate(((70, 5), (74, 7), (122, 9), (128, 6), (150, 6), (168, 8), (182, 5))): funnel(x, y, deck_z(x / L) + (0 if i % 2 else 2), .85 + .2 * (i % 3), 8 + 2.5 * (i % 3), .03 * (i % 3 - 1), 14)
# 桅杆
for x, h, tl in ((250, 34, .12), (290, 24, .22), (26, 17, -.1)):
    z = deck_z(x / L); top.push(top.at(x, 0, z, ry=tl)); top.tube([(0, 0, 0), (0, 0, h * .5), (0, 0, h)], .42, 'rust', n=10, r1=.16)
    for q, w in ((.55, 8), (.75, 6)): top.beam((0, -w, h * q), (0, w, h * q), .2, 'rust')
    top.tube([(0, 0, h * .62), (0, 0, h * .62 + 1.1)], 1.5, 'plank', n=10); top.drape((0, -5, h * .75), (0, 4, h * .75), h * .24, 'canvas', rag=.6)
    for sd in (-1, 1):
        for dx in (-9, 9): top.beam((0, 0, h * .92), (dx, sd * 12, 0), .05, 'rope')
    top.pop()
# 锚链：从船首垂到地面
def chain(p, q, sag, r=.95):
    p, q = Vector(p), Vector(q); n = int((q - p).length / (r * 1.75)); pt = lambda f: p.lerp(q, f) - Vector((0, 0, sag * 4 * f * (1 - f)))
    for i in range(n):
        a, b = pt(i / n), pt((i + 1) / n); m = Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Rotation(math.pi / 2 * (i % 2), 4, 'X'); top.push(m)
        e = r * 1.25; g = r * .55; loop = [(e * math.copysign(min(1, abs(math.cos(w)) ** .6), math.cos(w)), g * math.copysign(min(1, abs(math.sin(w)) ** .8), math.sin(w)), 0) for w in [math.tau * h / 14 for h in range(15)]]; top.tube(loop, r * .24, 'rust', n=7, col=(.7, 1, .4)); top.pop()
chain((8, -8, 36), (-24, -34, 1.5), 3)
for K, n in ((k, 'hull'), (ribs, 'ribs'), (ins, 'inside'), (top, 'top')): K.obj('ship_' + n)
print('面数', {o.name: len(o.data.polygons) for o in bpy.data.objects}); export(sys.argv[1])
