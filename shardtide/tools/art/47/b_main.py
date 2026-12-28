from xt_lib import *
ID = 'xt_main'
CX, CY = -.22, .22
BODY = [(1.12, .30), (1.20, .42), (1.46, .85), (1.70, 1.45), (1.74, 2.0), (1.56, 2.62), (1.14, 3.2), (.70, 3.72), (.45, 4.3), (.37, 4.95), (.39, 5.6), (.52, 6.15), (.80, 6.55), (1.06, 6.74)]
def rad(z): pr = K._catmull(BODY, 4); return float(np.interp(z, [p[1] for p in pr], [p[0] for p in pr]))
def wave_curl(R0, z0, a, s=.34):
    """贴花：一朵卷浪，泥条盘成，贴在器腹。"""
    P = []
    for i in range(9): t = i/8; q = .15+t*1.55*PI; k = s*(1-.62*t); P.append((-s*1.0+ (1-t)*0 + k*C(PI-q)*1.0+s*.55, k*S(q)*.95))
    P = [(-s*1.5, -s*.42), (-s*.95, -s*.25)]+P; pts = []
    for u, v in P: b = a+u/R0; r = rad(z0+v)+.012; pts.append((C(b)*r, S(b)*r, z0+v))
    return tube(pts, [.018, .032]+[.040-.0022*i for i in range(9)], segs=5, sub=1)
def build():
    m = Bld(ID); b = m.base; T = lambda g: xf(g, (CX, CY, 0))
    base_tray(b, 2.42, 2.42, .36, 1.05, floor=CLAY, m=5, e=5, rimw=.12)
    b.add(T(disc(2.02, .372, 32, 2)), SECOND)                                        # 环窑一圈月白的水磨地
    # —— 窑身：一只长颈大瓶 ——
    n = 8
    def fol(a, t, r, z): k = max(0, (z-6.0)/.74); return r*(1+.09*k*C(n*a)), z+.07*k*C(n*a)
    body(b, BODY, 48, fol, (CX, CY, 0), (1.30, .50, 13), [(5.86, .85, 8)], seed=3, rows=9); b.add(T(rev([(1.06, 6.74), (1.02, 6.76), (.78, 6.62)], 32, 1, fol, cap=False)), SECOND)
    puddles(b, 12, (2.1, 2.1), .36, 4, lambda x, y: math.hypot(x-CX, y-CY) > 2.05, (.08, .18))
    b.add(T(rev([(1.05, 6.735), (1.085, 6.78), (1.03, 6.80), (.80, 6.64)], 40, 1, fol, cap=False)), SECOND)
    b.add(T(rev([(.80, 6.64), (.52, 6.3), (.36, 6.0), (.33, 5.8)], 40, 1, lambda a, t, r, z: (r*(1+.09*max(0, (z-6)/.74)*C(n*a)), z+.07*max(0, (z-6)/.74)*C(n*a)), cap=False)), CLAY); b.add(T(disc(.35, 5.92, 16, 1)), EMBER)
    for z, w in ((.98, .035), (2.98, .03), (4.62, .028), (5.72, .026)): r = rad(z); b.add(T(lathe([(r-.02, z-w*1.3), (r+.03, z-w*.7), (r+.035, z+w*.5), (r-.02, z+w*1.3)], segs=28, sub=1)), SECOND)
    for i in range(9):
        a = TAU*i/9+.62
        if i % 2 == 0 and abs(math.remainder(a, TAU)) > .5: b.add(T(wave_curl(1.72, 1.62, a, .30)), SECOND)
    # 火眼：腹上一圈观火孔
    for i in range(8):
        a = TAU*(i+.5)/8; r = rad(2.36)
        g = lathe([(.055, 0), (.10, .0), (.115, .03), (.095, .05), (.07, .015)], segs=9, sub=1); d = (C(a), S(a), .28); b.add(T(rot_to(g, d, (C(a)*(r-.01), S(a)*(r-.01), 2.36))), SECOND); b.add(T(rot_to(disc(.075, .012, 9, 1), d, (C(a)*r, S(a)*r, 2.36))), EMBER)
    # 肩部莲瓣檐：八片队色、八片青釉，尖端上翘
    low = petal([(1.30, 2.98), (1.62, 2.80), (1.92, 2.62), (2.12, 2.60), (2.24, 2.68)], .46, .42, .11, .05, 3, 2, .62, 2.0); up = petal([(1.22, 3.10), (1.52, 2.96), (1.80, 2.78), (1.99, 2.76), (2.10, 2.86)], .46, .42, .11, .05, 3, 2, .62, 2.0)
    for i in range(8): b.add(T(xf(low, rot=(0, 0, TAU*(i+.5)/8))), MAIN)
    for i in range(8): b.add(T(xf(up, rot=(0, 0, TAU*i/8))), SECOND, lambda c: 1.)
    # 双耳：自肩及颈
    for a in (R(-48), R(132)):
        d = Vector((C(a), S(a), 0)); P = [(rad(3.05)-.06, 3.05), (1.62, 3.55), (1.60, 4.35), (1.12, 5.05), (.62, 5.32), (.36, 5.28)]
        b.add(T(tube([d*r+Vector((0, 0, z)) for r, z in P], [.17, .13, .115, .10, .10, .12], segs=8, sub=3, flat=.62)), MAIN)
        b.add(T(tube([d*r+Vector((0, 0, z)) for r, z in [(1.50, 4.62), (1.68, 4.86), (1.60, 5.10), (1.46, 5.02)]], [.07, .055, .04, .02], segs=6, sub=2)), SECOND)
    # 颈间莲座：六瓣，会随火势开合
    for i in range(6):
        a = TAU*(i+.5)/6; p = m.part(f'petal{i}', (CX+C(a)*.46, CY+S(a)*.46, 4.16), 'base'); g = petal([(.44, 4.14), (.72, 4.10), (.98, 4.22), (1.16, 4.44), (1.22, 4.66)], .37, .5, .10, .045, 4, 2, .6, 1.6); p.add(T(xf(g, rot=(0, 0, a))), SECOND); g2 = petal([(.50, 4.17), (.74, 4.135), (.95, 4.245), (1.09, 4.42)], .17, .5, .04, .02, 2, 2, .5, 1.5); p.add(T(xf(g2, (0, 0, .012), (0, 0, a))), MAIN, 1.)
    # 窑门：双层券口，火从里面透出来
    r = rad(1.0)
    f, k = opening(0, 0, .98, 1.30, .3, 8, .11); tilt = lambda g, x: T(xf(g, (x, 0, .38), (0, .10, 0)))
    b.add(T(xf(box(.34, .66, [(0, 0), (0, 1.25), (-.10, 1.52), (-.3, 1.62)], .30, 4, 1), (1.36, 0, .36))), CLAY)
    b.add(tilt(f, 1.72), SECOND); b.add(tilt(k, 1.70), EMBER)
    d = m.part('door', (CX+1.74, CY, .38), 'base'); d.add(T(xf(slab((.07, .86, .86), .02), (1.77, 0, .75))), CLAY); d.add(T(xf(slab((.05, .20, .10), .01), (1.82, 0, .72))), IRON)
    [d.add(T(xf(slab((.04, .90, .05), .008), (1.81, 0, z))), IRON) for z in (.56, 1.10)]
    steps(b, 2.02-.22, .36, 1.05, 2, CY, .2)
    # —— 水：水车提水入高罐，沿水槽绕到窑后 ——
    wx, wy = 1.52, -1.82
    w = m.part('wheel', (wx, wy, 1.02), 'base'); [w.add(xf(g, (wx, wy, 1.02)), mt) for g, mt in wheel(.74, .30, 8, spokes=5)]
    for y in (-.30, .30): b.add(beam((wx-.34, wy+y, .3), (wx, wy+y, 1.06), .045, 5), WOOD); b.add(beam((wx+.34, wy+y, .3), (wx, wy+y, 1.06), .045, 5), WOOD)
    b.add(xf(box(.80, .30, [(-.02, .10), (0, .30), (.03, .47), (-.05, .47), (-.08, .32)], .22, 3, 3, cap=False), (wx, wy, .12)), SECOND); b.add(wet(xf(flat(.74, .24, .40, .18, 3, 3), (wx, wy, .12)), .75), MAIN)
    add_trough(b, [(1.42, -1.38, 1.92), (.6, -1.62, 1.80), (-.35, -1.80, 1.70), (-1.15, -1.72, 1.60)], .125, 6, SECOND, [(1.0, -1.52, 1.78, .3), (.05, -1.74, 1.68, .3)])
    # 角上三只蓄水的盖罐，由弯流与窑身相连
    for (x, y, h, rr_, col) in ((-1.62, -1.62, 1.62, .56, 0), (-1.98, -.72, .95, .34, 1), (-.92, -2.02, .80, .27, 1)):
        for q, mt in ((lathe([(rr_*.66, .34), (rr_*.74, .40), (rr_, .34+h*.42), (rr_*.90, .34+h*.70), (rr_*.62, .34+h*.80)], segs=18, sub=2), MAIN if col == 0 else CLAY), (lathe([(rr_*.70, .34+h*.77), (rr_*.86, .34+h*.80), (rr_*.80, .34+h*.84), (rr_*.42, .34+h*.94), (rr_*.12, .34+h*.97), (rr_*.17, .34+h*1.04), (0, .34+h*1.08)], segs=18, sub=1), SECOND)): b.add(xf(q, (x, y, 0)), mt, 1. if (mt == SECOND and col == 0) else 0.)
    b.add(tube([(-1.40, -1.30, 1.42), (-1.30, -.95, 1.78), (-1.12, -.62, 1.86), (-1.02, -.42, 1.72)], [.11, .09, .08, .10], segs=8, sub=2), MAIN)
    stones(b, [(2.12, .30), (2.14, -.42), (1.98, -.86), (.95, -2.12), (.45, -2.16), (.05, -2.10)], .16, .36, .04, 6); wa, ww = trough([(-2.06, .10, .44), (-2.10, .75, .43), (-2.04, 1.35, .42), (-1.72, 1.86, .41)], .13, 5); b.add(wa, SECOND); b.add(wet(ww, .75), MAIN)
    # —— 晾坯架与日用 ——
    def it(k, i):
        if i < 0: return (4, 4, 4)[k]
        return [(vase(.34, .085, 8), CLAY if (i+k) % 3 else SECOND)] if k != 1 else [(bowl(.11, .10, 8), SECOND if i % 2 else CLAY)]
    rack(b, (1.62, 1.86, .36), R(-14), 1.25, .36, (.10, .56, 1.02), it, 1.12, 3)
    for i in range(4): b.add(xf(bowl(.15-.004*i, .11, 9), (2.10, 1.30, .37+.055*i), (0, 0, i)), SECOND if i % 2 else MAIN)
    b.add(xf(jar(.34, .17, 10), (2.08, .98, .36)), CLAY); ladder(b, (-1.55, 1.98, .34), (-1.10, 1.42, 2.55), .28, 7)
    banner(b, (2.08, -1.02, .34), 2.35, .82, .40, (0, -1)); [b.add(xf(ingot(.24, .15, .11), (-1.9+.27*(i % 3), 1.92-.02*(i//3), .42+.115*(i//3)), (0, 0, .05*i)), SECOND) for i in range(5)]
    wh = lambda t, k: dict(rot=(0, -TAU*k*t/1., 0))
    def idle(t):
        a = TAU*t; d = {f'petal{i}': dict(rot=tuple(Vector((-S(TAU*(i+.5)/6), C(TAU*(i+.5)/6), 0))*(-.05-.05*S(a+i*.35)))) for i in range(6)}
        d['wheel'] = wh(t, 1/8*2); return d
    def prod(t):
        a = TAU*t; o = .5-.5*C(a); d = {f'petal{i}': dict(rot=tuple(Vector((-S(TAU*(i+.5)/6), C(TAU*(i+.5)/6), 0))*(.10+.24*ease(o)))) for i in range(6)}
        d['wheel'] = wh(t, 4/8); d['door'] = dict(loc=(0, 0, .52+.03*S(a*4))); return d
    m.clip('idle', 4., idle); m.clip('produce', 3.2, prod); m.sockets = dict(smoke=[CX, CY, 6.7], fire=[CX+1.9, CY, .9], spawn=[2.6, CY, 0], steam=[CX, CY, 4.5]); return m
def ruin():
    m = Bld(ID+'_ruin'); b = m.base; T = lambda g, *a: xf(g, (CX, CY, 0), *a)
    base_tray(b, 2.42, 2.42, .36, 1.05, floor=CLAY, m=5, e=5, rimw=.12)
    for g, k in broken(BODY[:7], 1.75, 36, 2, .13, 5, .34): b.add(T(g), k)
    b.add(T(disc(1.45, .50, 24, 2)), IRON)
    f, k = opening(0, 0, .98, 1.30, .3, 8, .11); b.add(T(xf(f, (1.72, 0, .38), (0, .10, 0))), SECOND); b.add(T(xf(box(.34, .66, [(0, 0), (0, .9), (-.12, 1.25)], .30, 4, 1), (1.36, 0, .36))), CLAY)
    nk = broken([(p[0], p[1]-3.7) for p in BODY[7:]], 2.6, 22, 2, .07, 9, .25)
    for g, k in nk: b.add(xf(g, (-.9, -1.25, .62), (R(84), R(8), R(38))), k)
    low = petal([(1.30, 2.98), (1.62, 2.80), (1.92, 2.62), (2.12, 2.60), (2.24, 2.68)], .46, .42, .11, .05, 4, 2, .62, 2.0); low = xf(low, (-1.7, 0, -2.7))
    for i, (x, y, a) in enumerate(((1.5, 1.4, .4), (1.75, -.6, 2.), (-1.7, 1.5, 4.), (.3, -1.95, 5.2), (-1.8, .2, 1.))): b.add(xf(low, (x, y, .48), (.25*(-1)**i, .2, a)), SECOND, 1. if i % 2 else 0.)
    for (x, y, h, rr_, s) in ((-1.62, -1.62, .8, .56, 2), (-1.98, -.72, .5, .34, 3)):
        for g, k in broken([(rr_*.66, 0), (rr_*.74, .06), (rr_, h), (rr_*.9, h*1.6), (rr_*.62, h*1.9)], h, 16, 2, .05, s, .4): b.add(xf(g, (x, y, .34)), k)
    for y in (-.30, .30): b.add(beam((1.18, -1.82+y, .3), (1.5, -1.82+y, .95), .045, 5), WOOD)
    [b.add(xf(g, (1.35, -1.72, .52), (R(78), .1, 0)), mt) for g, mt in wheel(.74, .30, 5, spokes=5)[:9]]
    scatter(b, 34, (2.15, 2.15), 11, (.14, .40), .37, team=.8); rubble(b, 16, (2.0, 2.0), 4, .36, (.10, .2))
    m.clip('idle', 1., lambda t: {}); return m
