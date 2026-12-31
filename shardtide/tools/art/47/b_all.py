"""47 号：汐庭其余十一座建筑。每座先是一件器物，再是一间作坊。约定：主体靠 -X+Y，作业面朝 +X 与 -Y。"""
from xt_lib import *
def put(p, g, loc=(0, 0, 0), mat=MAIN, team=0., rot=(0, 0, 0), s=1.): p.add(xf(g, loc, rot, s), mat, team)
def puts(p, gs, loc=(0, 0, 0), rot=(0, 0, 0), s=1.): [p.add(xf(q[0], loc, rot, s), q[1], q[2] if len(q) > 2 else 0.) for q in gs]
def bead(r, z, w=.03, segs=30): return lathe([(r-.02, z-w*1.3), (r+w*.9, z-w*.7), (r+w, z+w*.5), (r-.02, z+w*1.3)], segs=segs, sub=1)
def prof(P, sub=4): pr = K._catmull(P, sub); return lambda z: float(np.interp(z, [p[1] for p in pr], [p[0] for p in pr]))
def lob(n, d, z0=-9, z1=99, a0=0.):
    """瓜棱：n 道凹槽。"""
    def f(a, t, r, z): k = min(1, max(0, (z-z0)*4))*min(1, max(0, (z1-z)*4)); return r*(1-d*k*(1-abs(C(n*(a-a0)/2))**.7)), z
    return f
def sector(n, z0, z1, a0=0., c=(0, 0), k=2): return lambda q: 1. if z0 < q.z < z1 and int((math.atan2(q.y-c[1], q.x-c[0])-a0)/(TAU/n)+.5+4*n) % k == 0 else 0.
def leaf(R_, z, rise, n=8, wave=.09, lobe=.05, th=.05, segs=None, seed=0):
    """荷叶盖：中央隆起，叶缘起伏外翻。"""
    def f(a, t, r, h): k = (r/R_)**3; return r*(1+lobe*k*C(n*a)), h+wave*k*C(n*a)-.018*(r/R_)*abs(S(n*a/2+.3))
    return rev([(0, z+rise), (R_*.16, z+rise*.95), (R_*.42, z+rise*.70), (R_*.70, z+rise*.30), (R_*.90, z+rise*.03), (R_, z+.02), (R_*1.0, z-th*.5), (R_*.93, z-th), (R_*.60, z+rise*.36-th), (R_*.12, z+rise*.7-th)], segs or n*5, 1, f)
def knob(p, z, r=.12, h=.3, loc=(0, 0), mat=SECOND, team=0.): put(p, lathe([(r*.9, 0), (r*.5, h*.16), (r*.42, h*.32), (r, h*.52), (r*.9, h*.70), (r*.30, h*.88), (0, h)], segs=12, sub=2), (loc[0], loc[1], z), mat, team)
def arch(p, r, w, h, loc, ang, porch=.35, mat=CLAY, back=EMBER, n=8, fr=SECOND):
    f, k = opening(0, 0, w, h, .2, n, .07); M = lambda g: xf(xf(g, (r, 0, 0)), loc, (0, 0, ang))
    if porch: p.add(M(box(porch/2, w/2+.09, [(0, 0), (0, h*.80), (-.05, h+.02), (-w*.28, h+.11)], .12, 3, 1)), mat) if False else p.add(xf(xf(box(porch/2, w/2+.09, [(0, 0), (0, h*.80), (-.05, h+.02), (-min(.12, w*.28), h+.10)], .12, 3, 1), (r-porch/2-.005, 0, 0)), loc, (0, 0, ang)), mat)
    p.add(M(f), fr); p.add(M(k), back)
def eye(p, r, z, a, loc=(0, 0, 0), s=1., back=EMBER, tilt=.15):
    d = (C(a), S(a), tilt); at = (loc[0]+C(a)*r, loc[1]+S(a)*r, loc[2]+z); p.add(rot_to(lathe([(.055*s, 0), (.10*s, .0), (.115*s, .035*s), (.09*s, .05*s), (.07*s, .015*s)], segs=9, sub=1), d, at), SECOND); p.add(rot_to(disc(.075*s, .014*s, 9, 1), d, at), back)
def petals(p, n, path, W, loc, mat=MAIN, team=0., a0=0., pick=None, cup_=.10, th=.04, cols=4, sub=2, tip=.45, root=.6, point=1.7):
    g = petal(path, W, tip, cup_, th, cols, sub, root, point); [p.add(xf(g, loc, (0, 0, a0+TAU*i/n)), mat, team) for i in range(n) if pick is None or pick(i)]
def arcslab(r0, r1, z0, z1, a0, a1, n=10, bev=.025):
    pr = [(r0, z0), (r1, z0), (r1, z1-bev), (r1-bev, z1), (r0, z1)]; c = len(pr); V = []; F = []
    for i in range(n+1): a = lerp(a0, a1, i/n); V += [(C(a)*r, S(a)*r, z) for r, z in pr]
    for i in range(n): F += [(i*c+j, i*c+(j+1) % c, (i+1)*c+(j+1) % c, (i+1)*c+j) for j in range(c)]
    F += [tuple(range(c)), tuple(n*c+j for j in range(c))[::-1]]; return clean(V, F)
def twist(g, k, r0=1.25):
    """随半径偏转：让浪头一齐朝一侧卷。"""
    g = g.copy()
    for v in g.vertices:
        q = max(0, math.hypot(v.co.x, v.co.y)-r0)*k; x, y = v.co.x, v.co.y; v.co.x, v.co.y = x*C(q)-y*S(q), x*S(q)+y*C(q)
    return g
def ax(a, k): return (C(a)*k, S(a)*k, 0)      # 绕水平轴 a 小角摆动
def colpost(p, x, y, z0, z1, r=.075, mat=MAIN):   # 瓶式柱
    h = z1-z0; put(p, lathe([(r*1.7, 0), (r*1.75, h*.02), (r*1.15, h*.05), (r*1.25, h*.22), (r*.85, h*.62), (r*.78, h*.88), (r*1.5, h*.97), (r*1.6, h)], segs=9, sub=1), (x, y, z0), mat)
def gen_ruin(id, tray, bodies, area, F, extra=None, seed=3, n=26, team=.8, char=None):
    m = Bld(id+'_ruin'); b = m.base; tray(b)
    for k, (P, h, loc, segs, rot, mt) in enumerate(bodies):
        for g, q in broken(P, h, segs, 2, .08, seed+k, .38, mat=mt): put(b, g, loc, q, 0., rot)
        if rot == (0, 0, 0): put(b, disc(P[1][0]*.86, .05, 18, 2), (loc[0], loc[1], loc[2]+P[0][1]), IRON)
    if extra: extra(b)
    scatter(b, n, area, seed+5, (.12, .32), F, team=team); rubble(b, 12, area, seed+9, F, (.08, .17)); m.clip('idle', 1., lambda t: {}); return m
def down(P): z = P[0][1]; return [(r, q-z) for r, q in P]

# ================= 瓷龛：盖罐人家 =================
class house:
    J = [(.50, .22), (.55, .27), (.70, .62), (.735, .98), (.62, 1.34), (.50, 1.50)]; c = (-.14, .14)
    tray = staticmethod(lambda b: base_tray(b, .94, .94, .20, .40, floor=CLAY, rimw=.07, m=4, e=3))
    def build():
        m = Bld('xt_house'); b = m.base; cx, cy = house.c; T = (cx, cy, 0); house.tray(b); r = prof(house.J)
        body(b, house.J, 40, lob(8, .05, .5, 1.3), T, (.66, .24, 8), seed=2, rows=4); put(b, bead(r(.42), .42, .025, 28), T, SECOND); put(b, bead(r(1.30), 1.30, .022, 28), T, SECOND)
        def f(a, t, q, z): k = max(0, (q-.35)/.6)**2; return q*(1+.035*k*C(8*a)), z+.05*k*C(8*a)
        put(b, rev([(.50, 1.40), (.86, 1.38), (.955, 1.42), (.94, 1.465), (.70, 1.58), (.42, 1.80), (.22, 2.04), (.13, 2.16)], 40, 1, f), T, MAIN, lambda q: 1. if .36 < math.hypot(q.x-cx, q.y-cy) < .80 and int(math.atan2(q.y-cy, q.x-cx)/(TAU/8)+.5+16) % 2 == 0 else 0.)
        put(b, lathe([(.955, 1.42), (.985, 1.45), (.95, 1.485), (.90, 1.47)], segs=32, sub=1), T, SECOND); petals(b, 6, [(.10, 2.12), (.24, 2.10), (.32, 2.20)], .12, T, SECOND, th=.02); knob(b, 2.12, .10, .34, (cx, cy), SECOND)
        ribs(b, [(.93, 1.455), (.70, 1.575), (.42, 1.795), (.24, 2.02)], 24, T, TAU/48, f, .026, MAIN, lambda i: 1. if int((i+.5)/3+.5) % 2 == 0 else 0.)
        stones(b, [(.64, .10), (.80, .22), (-.06, -.80), (.12, -.84)], .10, .20, .03, 1); puddles(b, 6, (.72, .72), .20, 3, lambda x, y: math.hypot(x-cx, y-cy) > .7, (.05, .11))
        arch(b, .735, .42, .72, (cx, cy, .22), 0, .3, back=EMBER); arch(b, .72, .30, .42, (cx, cy, .72), -PI/2, .22, back=EMBER); put(b, slab((.16, .46, .05), .012), (cx, cy-.79, .70), WOOD); put(b, cup(.05, .09), (cx+.10, cy-.80, .725), SECOND); put(b, vase(.24, .06, 8), (cx-.10, cy-.80, .725), CLAY)
        steps(b, .70, .20, .5, 1, cy, .13)
        # 偎在身旁的小罐
        q = (.54, -.55, .20); puts(b, [(lathe([(.20, 0), (.23, .05), (.30, .28), (.27, .50), (.19, .60)], segs=16, sub=2), SECOND), (lathe([(.17, .56), (.36, .575), (.38, .605), (.18, .72), (.06, .80), (.085, .87), (0, .90)], segs=18, sub=1), MAIN, lambda c: 1. if c.z-.20 > .60 and c.z-.20 < .79 else 0.)], q); eye(b, .285, .34, -.9, q, .8)
        put(b, tube([(.02, -.30, 1.02), (.22, -.44, 1.10), (.42, -.52, .92), (.50, -.54, .74)], [.05, .045, .04, .045], segs=7, sub=2), mat=CLAY)
        put(b, post(.80, .80, .2, 1.52, .025, 5), mat=WOOD); put(b, rope((.80, .80, 1.46), (.33, .62, 1.36), .05, .009), mat=CLOTH)
        w = m.part('wash', (.58, .72, 1.40), 'base'); put(w, cloth(.42, .22, .02, 4, k=1), (.68, .755, 1.40), CLOTH, 1., (0, 0, R(110))); put(w, cloth(.34, .17, .02, 4, k=1), (.46, .67, 1.37), CLOTH, 0., (0, 0, R(110)))
        l = m.part('lamp', (.66, cy-.42, 1.40), 'base'); lantern(l, (.66, cy-.42, 1.42), .14, .085)
        put(b, slab((.34, .16, .035), .01), (.62, -.05, .36), WOOD); [put(b, post(.62+x, -.05, .2, .35, .02, 4), mat=WOOD) for x in (-.12, .12)]; put(b, jar(.18, .08, 8), (.56, -.05, .375), CLAY); put(b, bowl(.06, .05, 8), (.72, -.05, .375), SECOND)
        ladder(b, (-.78, -.62, .20), (-.52, -.44, 1.36), .20, 6, .016); put(b, jar(.28, .13, 9), (-.72, -.30, .2), CLAY); put(b, meiping(.36, .10, 9), (-.30, -.80, .2), SECOND); [put(b, ingot(.17, .10, .08), (-.62+.19*(i % 2), .82-.0*i, .25+.085*(i//2)), CLAY) for i in range(4)]
        m.clip('idle', 4., lambda t: {'lamp': dict(rot=(.10*S(TAU*t), .07*C(TAU*t), 0)), 'wash': dict(rot=(.05*S(TAU*t), .10*S(TAU*t+.8)+.04*S(2*TAU*t), 0))})
        m.sockets = dict(smoke=[cx, cy, 2.45], spawn=[1.1, cy, 0]); return m
    def ruin(): return gen_ruin('xt_house', house.tray, [(down(house.J), .55, (-.14, .14, .2), 22, (0, 0, 0), MAIN), ([(.20, 0), (.23, .05), (.30, .28), (.27, .50)], .28, (.54, -.55, .2), 14, (0, 0, 0), SECOND)], (.80, .80), .20, seed=2, n=16)

# ================= 汲泥亭：淘泥的大洗与桔槔 =================
class depot:
    c = (.18, -.14); tray = staticmethod(lambda b: float_tray(b, 1.36, 1.36, .62, .45, (3, 3), m=4, e=3, floor=WOOD))
    B = [(.56, .62), (.60, .68), (.80, .86), (1.00, 1.10), (1.09, 1.24)]
    def build():
        m = Bld('xt_depot', True); b = m.base; cx, cy = depot.c; T = (cx, cy, 0); depot.tray(b)
        body(b, depot.B, 48, None, T, (.93, .17, 12), seed=4, rows=3); f = lambda a, t, r, z: (r, z+.02*C(9*a))
        put(b, rev([(1.08, 1.22), (1.17, 1.27), (1.15, 1.31), (1.03, 1.27), (.95, 1.14)], 36, 1, f, cap=False), T, SECOND, sector(18, 0, 9, 0, depot.c, 2))
        put(b, rev([(.97, 1.13), (.80, 1.17), (.55, 1.24), (.42, 1.40), (.22, 1.47), (0, 1.50)], 30, 2, lambda a, t, r, z: (r, z+.035*S(5*a+r*7)*(1-t)+.02*S(3*a+1)), cap=False), T, CLAY)
        for a, k in ((-1.0, .56), (-.2, .70), (.7, .55)): put(b, jar(.12, .14, 9), (cx+C(a)*k, cy+S(a)*k, 1.17), CLAY)      # 半埋的泥团
        # 荷叶亭盖，立在后半，前半露出泥面
        rx, ry = -.38, .40; cols = ((-1.12, .02), (-.98, 1.02), (.10, 1.12))
        for x, y in cols: colpost(b, x, y, .62, 2.50, .062, MAIN)
        put(b, tube([(-1.12, .02, 2.30), (-.98, 1.02, 2.34), (.10, 1.12, 2.30)], .032, segs=6, sub=3), mat=WOOD)
        put(b, leaf(.92, 2.52, .34, 7, .10, .07, segs=42), (rx, ry, 0), MAIN, lambda q: 1. if .36 < math.hypot(q.x-rx, q.y-ry) < .80 and int(math.atan2(q.y-ry, q.x-rx)/(TAU/7)+.5+14) % 7 != 4 else 0.)
        put(b, tube([(rx, ry, 2.84), (rx+.02, ry, 3.0), (rx+.10, ry+.03, 3.14), (rx+.22, ry+.04, 3.16)], [.05, .035, .03, .02], segs=7, sub=2), mat=CLAY)
        ribs(b, [(.90, 2.55), (.64, 2.64), (.37, 2.77), (.14, 2.85)], 14, (rx, ry, 0), 0., lambda a, t, r, h: (r*(1+.07*(r/.92)**3*C(7*a)), h+.10*(r/.92)**3*C(7*a)), .020, SECOND, 0., None, 4)
        [put(b, post(x, y, .62, z, .032, 5), mat=WOOD) for x, y, z in ((-1.18, -.30, 1.42), (-.42, -1.18, 1.42), (-1.18, -1.18, 1.30))]; net(b, (-1.18, -.30, 1.40), (-1.18, -1.18, 1.28), (-.62, -1.30, .72), (-1.30, -.36, .74), 6, 4, .10) if False else net(b, (-1.18, -1.18, 1.28), (-.42, -1.18, 1.40), (-.30, -1.27, .70), (-1.10, -1.29, .70), 6, 4, .10); awning(b, (-1.22, -1.22, 1.30), (-1.22, -.28, 1.44), .62, .20, (1, 0, 0), CLOTH, 1., 7, .06, .05); [put(b, beam((-1.18, y, z), (-.60, y, z-.20), .022, 4), mat=WOOD) for y, z in ((-1.18, 1.27), (-.32, 1.40))]; puddles(b, 7, (1.1, 1.1), .64, 5, lambda x, y: math.hypot(x-cx, y-cy) > 1.15, (.06, .13))
        # 桔槔：一头坠石，一头吊桶
        px, py = .98, .92; put(b, tube([(px, py, .62), (px, py, 1.5), (px, py, 2.30)], [.07, .055, .05], segs=7, sub=1), mat=WOOD); put(b, tube([(px-.10, py-.10, 2.48), (px, py, 2.26), (px+.10, py+.10, 2.48)], [.03, .045, .03], segs=5, sub=2), mat=WOOD)
        d = Vector((.10, -1, 0)).normalized(); s = m.part('sweep', (px, py, 2.40), 'base'); P0 = Vector((px, py, 2.40)); A = P0+d*1.62+Vector((0, 0, .34)); Bk = P0-d*.40-Vector((0, 0, .08)); s.add(tube([Bk, P0, A], [.05, .042, .022], segs=6, sub=2), WOOD); put(s, jar(.26, .13, 9), Bk-Vector((0, 0, .22)), CLAY); s.add(tube([Bk+Vector((0, 0, .05)), Bk-Vector((.12, 0, .10)), Bk-Vector((0, 0, .20))], .012, segs=4, sub=2), CLOTH)
        k = m.part('bucket', A, 'sweep'); k.add(beam(A, A-Vector((0, 0, .86)), .010, 4), CLOTH); k.add(tube([A+Vector((-.12, 0, -1.02)), A+Vector((0, 0, -.84)), A+Vector((.12, 0, -1.02))], .012, segs=4, sub=2), CLOTH); put(k, lathe([(.09, 0), (.10, .02), (.15, .20), (.165, .24), (.14, .24), (.08, .10), (0, .09)], segs=11, sub=1), A-Vector((0, 0, 1.24)), SECOND); k.add(xf(disc(.125, 0, 9, 1), A-Vector((0, 0, 1.05))), CLAY)
        # 卸泥跳板、泥砖、担子
        plank(b, (1.24, -.25, .66), (1.46, -.25, .10), .62, 3); plank(b, (-.45, -1.24, .66), (-.45, -1.46, .10), .62, 3)
        for i, (x, y, z) in enumerate([(x, y, z) for z, nn in ((0, 3), (1, 2)) for x in range(nn) for y in range(2)]): put(b, ingot(.24, .15, .11), (-1.08+.26*x+.13*z, -.98+.17*y, .675+.115*z), CLAY if i % 4 else SECOND, rot=(0, 0, .03*S(i*3)))
        for y in (0, .36): put(b, jar(.30, .14, 10), (1.05, -1.06+y*.9, .62), MAIN if y else CLAY)
        banner(b, (1.20, 1.20, .62), 2.1, .62, .30, (-1, 0)); put(b, slab((.05, .70, .03), .01), (-.98, .52, 1.32), WOOD); [put(b, bowl(.07, .06, 8), (-.98, .28+.16*i, 1.335), SECOND if i % 2 else CLAY) for i in range(4)]
        def idle(t):
            a = .5-.5*C(TAU*t); u = ease(a); return dict(sweep=dict(rot=(-.24*u*d.y*-1, 0, 0)), bucket=dict(rot=(.24*u*d.y*-1+.05*S(TAU*2*t), .05*S(TAU*t), 0)))
        m.clip('idle', 4., idle); m.clips_with_float(); m.sockets = dict(dropoff=[cx, cy, 1.45]); return m
    def ruin():
        def ex(b): colpost(b, -1.12, .02, .62, 1.35, .062); colpost(b, -.98, 1.02, .62, 1.05, .062); put(b, leaf(.92, 0, .34, 7, .10, .07, segs=42), (-.52, .62, 1.02), MAIN, 0., (R(-24), R(20), 0)); put(b, tube([(.98, .92, .62), (.98, .92, 1.1), (1.02, .92, 1.55)], [.07, .055, .02], segs=7, sub=1), mat=WOOD); put(b, lathe([(0, .30), (.3, .22), (.7, .02), (.72, 0)], segs=20, sub=2), (.18, -.14, .62), CLAY)
        return gen_ruin('xt_depot', depot.tray, [(down(depot.B), .40, (.18, -.14, .62), 28, (0, 0, 0), MAIN)], (1.15, 1.15), .62, ex, 7, 18)

# ================= 拉坯坊：大转盘上永远有一只未成的瓶 =================
class barracks:
    """窑身是一摞叠烧的大碗：三道外翻的口沿层层收小，檐台上晾着小坯，顶上一只杯形烟口。"""
    tray = staticmethod(lambda b: float_tray(b, 1.93, 1.43, .62, .5, (4, 3), floor=WOOD)); c = (-.78, .28)
    BW = ((1.10, .62, 1.02), (.86, 1.52, .72), (.62, 2.14, .60)); P = staticmethod(lambda R_, z, h: [(R_*.70, z), (R_*.73, z+h*.08), (R_*.80, z+h*.40), (R_*.89, z+h*.76), (R_, z+h)]); J = [(.77, .62), (.80, .70), (.88, 1.03), (.98, 1.40), (1.10, 1.64)]
    def build():
        m = Bld('xt_barracks', True); b = m.base; cx, cy = barracks.c; T = (cx, cy, 0); barracks.tray(b)
        for k, (R_, z, h) in enumerate(barracks.BW):
            Q = barracks.P(R_, z, h); zt = z+h; body(b, Q, 42-4*k, lob(12, .03, z+.1, zt-.1), T, (z+h*.40, h*.26, 11-k), [(z+h*.72, h*.30, 9-k, MAIN if k == 1 else SECOND, 1. if k == 1 else 0.)], seed=5+k, rows=3)
            f = lambda a, t, r, q, R_=R_, k=k: (r*(1+.022*C(12*a)*(r/R_)), q+.030*C(12*a)*ease((r/R_-.72)*4)); nx = barracks.BW[k+1][0]*.70 if k < 2 else .30
            put(b, rev([(R_-.01, zt-.02), (R_*1.08, zt+.035), (R_*1.10, zt+.075), (R_*1.05, zt+.09), (R_*.93, zt+.02), (R_*.84, zt-.08)], 40-4*k, 1, f, cap=False), T, SECOND if k != 1 else MAIN, 0. if k != 1 else 1.); put(b, wet(lathe([(R_*.85, zt-.075), (nx, zt-.09)], segs=30, sub=1), .66), T, MAIN)
        for i in range(11):   # 檐台上晾着的小坯
            a = TAU*i/11+.2; put(b, (vase(.26, .065, 7) if i % 3 else bowl(.085, .08, 8)), (cx+C(a)*.80, cy+S(a)*.80, 1.555), (CLAY, SECOND, CLAY, MAIN)[i % 4])
        put(b, rev([(.36, 2.62), (.34, 2.80), (.27, 3.02), (.27, 3.22), (.37, 3.42), (.44, 3.50)], 26, 2, None, cap=False), T, MAIN); pour(b, [(.36, 2.62), (.34, 2.80), (.27, 3.02), (.27, 3.22), (.37, 3.42), (.44, 3.50)], T, drips(3.18, .30, 6, 2), SECOND, 0., None, 28, None, .024, 3); put(b, lathe([(.44, 3.49), (.50, 3.53), (.49, 3.57), (.41, 3.53), (.24, 3.16)], segs=26, sub=1), T, SECOND); put(b, disc(.27, 3.18, 14, 1), T, EMBER); r = prof(barracks.J)
        puddles(b, 12, (1.6, 1.1), .64, 6, lambda x, y: math.hypot(x-cx, y-cy) > 1.0 and math.hypot(x-1.02, y+.42) > .7, (.07, .15))
        arch(b, 1.05, .66, .92, (cx, cy, .62), R(-90), .35); d = m.part('door', (cx, cy-1.10, .62), 'base'); put(d, slab((.60, .06, .62), .015), (cx, cy-1.09, .94), CLAY); [put(d, slab((.62, .04, .04), .006), (cx, cy-1.125, z), IRON) for z in (.76, 1.12)]
        for a in (R(-38), R(-142), R(180), R(140)): eye(b, r(1.22)+.01, 1.22, a, T, 1.0)
        # 大转盘
        wx, wy, wz = 1.02, -.42, 1.02; put(b, lathe([(.52, .62), (.56, .66), (.44, .78), (.34, .90), (.34, 1.0), (.20, 1.02)], segs=18, sub=1), (wx, wy, 0), CLAY); w = m.part('wheel', (wx, wy, wz), 'base')
        put(w, lathe([(.30, -.03), (.78, -.02), (.82, .02), (.82, .06), (.79, .085), (.70, .075), (.30, .08), (0, .08)], segs=28, sub=1), (wx, wy, wz), SECOND); put(w, bead(.52, .075, .014, 24), (wx, wy, wz), MAIN)
        for i in range(8): a = TAU*i/8; put(w, slab((.18, .22, .02), .0), (wx+C(a)*.67, wy+S(a)*.67, wz+.080), MAIN, 1., (0, 0, a))
        o = m.part('pot', (wx, wy, wz+.08), 'wheel'); put(o, lathe([(.20, 0), (.24, .02), (.33, .22), (.35, .42), (.25, .64), (.12, .80), (.085, 1.0), (.10, 1.14), (.19, 1.24), (.15, 1.23), (.06, 1.1), (0, 1.05)], segs=20, sub=2, ridges=.012, seed=3), (wx, wy, wz+.08), CLAY); [put(o, bead(q, z, .012, 18), (wx, wy, wz+.08), CLAY) for q, z in ((.33, .24), (.34, .47))]
        # 两只木臂持刮片修坯
        for sg, n in ((1, 'armA'), (-1, 'armB')):
            y = wy+sg*.86 if sg > 0 else wy-.84; x = wx+.35*sg; put(b, tube([(x, y, .62), (x, y, 1.1), (x, y, 1.62)], [.06, .05, .045], segs=6, sub=1), mat=WOOD); a = m.part(n, (x, y, 1.60), 'base'); e = Vector((wx+.05*sg, wy+.36*sg, 1.52)); a.add(tube([(x, y, 1.60), Vector((x, y, 1.72)).lerp(e, .5), e], [.045, .035, .025], segs=6, sub=2), WOOD); put(a, slab((.05, .16, .20), .02), e, SECOND, 0., (0, 0, -.5))
        # 晾坯架：长颈瓶与斗笠碗
        rack(b, (.95, 1.12, .62), 0., 1.75, .40, (.08, .60, 1.14), lambda k, i: 7 if i < 0 else ([(vase(.42, .085, 7, .3, .6), CLAY if (i*3+k) % 4 else SECOND)] if k != 1 else [(bowl(.125, .09, 8), CLAY if i % 3 else MAIN)]), 1.52, 5)
        awning(b, (.05, 1.38, 2.52), (1.85, 1.38, 2.52), .66, .20, (0, -1, 0), CLOTH, lambda q: 1. if int((q.x+4)/.36) % 3 else 0., 10, .06); [put(b, post(x, 1.36, .62, 2.52, .032, 5), mat=WOOD) for x in (.05, 1.85)]; [put(b, beam((x, 1.36, 1.95), (x, .80, 2.30), .022, 4), mat=WOOD) for x in (.05, 1.85)]
        # 揉泥台与日用
        put(b, slab((.52, .34, .06), .015), (-1.52, -1.12, .92), WOOD); [put(b, post(-1.52+x, -1.12+y, .62, .90, .03, 4), mat=WOOD) for x in (-.2, .2) for y in (-.12, .12)]; put(b, lathe([(.12, 0), (.15, .06), (.10, .15), (0, .18)], segs=10, sub=2), (-1.62, -1.12, .95), CLAY); put(b, ingot(.2, .13, .1), (-1.38, -1.12, 1.0), CLAY)
        put(b, lathe([(.15, 0), (.19, .12), (.22, .26), (.19, .26), (.1, .16), (0, .16)], segs=11, sub=1), (.02, -1.12, .62), MAIN); put(b, jar(.36, .17, 10), (-1.72, .98, .62), CLAY); put(b, jar(.28, .13, 10), (-1.74, -.55, .62), SECOND); banner(b, (1.76, -1.24, .62), 1.75, .62, .32, (-1, 0)); plank(b, (-.78, -1.32, .66), (-.78, -1.49, .22), .7, 2); lantern(b, (cx+.62, cy-1.02, 1.80), .16, .08)
        def wh(t, turns, h, sq=1.): return dict(wheel=dict(rot=(0, 0, TAU*turns*t)), pot=dict(scale=(sq, sq, h)))
        def idle(t): d = wh(t, 1, .80, 1.05); d['armA'] = dict(rot=(-.18+.03*S(TAU*t), 0, .10)); d['armB'] = dict(rot=(.18-.03*S(TAU*t), 0, .10)); return d
        def prod(t):
            u = ease(seg(t, .04, .72))-ease(seg(t, .90, 1.)); d = wh(t, 5, .30+.85*u, 1.35-.40*u); d['armA'] = dict(loc=(0, 0, -.45+.62*u), rot=(.10*S(TAU*5*t)-.10*u, 0, .1)); d['armB'] = dict(loc=(0, 0, -.45+.55*u), rot=(-.10*S(TAU*5*t)+.10*u, 0, .1)); d['door'] = dict(loc=(0, 0, .40*ease(seg(t, .72, .82))*(1-ease(seg(t, .92, 1.))))); return d
        m.clip('idle', 4., idle); m.clip('produce', 4., prod); m.clips_with_float(); m.sockets = dict(smoke=[cx, cy, 3.6], fire=[cx, cy-1.12, .95], spawn=[cx, -1.75, 0]); return m
    def ruin():
        def ex(b):
            put(b, lathe([(.52, .62), (.56, .66), (.44, .78), (.34, .90), (.34, 1.0), (.0, 1.02)], segs=18, sub=1), (1.02, -.42, 0), CLAY); put(b, lathe([(0, 0), (.78, -.02), (.82, .02), (.82, .06), (.79, .085), (0, .08)], segs=22, sub=1, arc=(0, 4.2)), (1.15, -.55, .82), SECOND, 0., (R(14), R(24), .5)); [put(b, post(x, 1.36, .62, z, .032, 5), mat=WOOD) for x, z in ((.05, 1.5), (1.85, 1.1))]; put(b, beam((.1, 1.0, .68), (1.4, 1.2, .74), .035, 5), mat=WOOD); f, k = opening(0, 0, .66, .92, .2, 8, .07); put(b, f, (-.78, -.75, .62), SECOND, 0., (0, 0, -PI/2))
            for g, q in broken(down(barracks.P(.86, 0, .72)), .6, 22, 2, .05, 5, .25): put(b, g, (.35, .55, .98), q, 0., (R(68), 0, R(70)))
        return gen_ruin('xt_barracks', barracks.tray, [(down(barracks.J), .72, (-.78, .28, .62), 30, (0, 0, 0), MAIN)], (1.7, 1.2), .62, ex, 5, 24)

# ================= 釉作坊：巨执壶浇釉，吊架浸坯 =================
class works:
    tray = staticmethod(lambda b: float_tray(b, 1.93, 1.93, .62, .6, (4, 4), floor=WOOD)); c = (-.60, .52)
    J = [(.66, .62), (.72, .70), (.98, 1.10), (1.19, 1.70), (1.12, 2.28), (.78, 2.76), (.44, 3.10), (.36, 3.55), (.40, 3.95), (.56, 4.20)]
    def build():
        vx0, vy0 = -.60+2.06*C(R(-45)), .52+2.06*S(R(-45)); m = Bld('xt_works', True); b = m.base; cx, cy = works.c; T = (cx, cy, 0); works.tray(b); r = prof(works.J)
        body(b, works.J, 60, lob(10, .07, .85, 2.75), T, (1.22, .36, 12), [(2.24, .72, 9, MAIN, 1., 2.88), (3.76, .30, 7, SECOND, 0., 4.2)], seed=6); puddles(b, 16, (1.7, 1.7), .64, 7, lambda x, y: math.hypot(x-cx, y-cy) > 1.15 and math.hypot(x-vx0, y-vy0) > .8, (.08, .22)); put(b, lathe([(.56, 4.19), (.66, 4.26), (.68, 4.52), (.72, 4.60), (.66, 4.62), (.58, 4.50), (.34, 4.22), (.30, 4.0)], segs=26, sub=1), T, SECOND); put(b, disc(.31, 4.02, 14, 1), T, EMBER)
        for z in (.84, 2.86, 3.60): put(b, bead(r(z), z, .032, 26), T, SECOND)
        # 长流与把手
        a = R(-45); D = Vector((C(a), S(a), 0)); O = Vector((cx, cy, 0)); L = lambda q, z: O+D*q+Vector((0, 0, z)); sp = [L(1.02, 1.55), L(1.42, 1.72), L(1.60, 2.30), L(1.58, 3.0), L(1.74, 3.42), L(1.98, 3.40)]
        put(b, tube(sp, [.27, .20, .145, .115, .10, .115], segs=10, sub=3), mat=MAIN); put(b, tube([L(1.93, 3.42), L(2.02, 3.385)], [.135, .135], segs=10, sub=1), mat=SECOND); put(b, beam(L(.36, 3.3), L(1.62, 3.12), .04, 6), mat=SECOND)
        put(b, tube([L(-.40, 3.86), L(-.86, 4.02), L(-1.26, 3.62), L(-1.34, 2.90), L(-1.10, 2.16)], [.11, .11, .10, .09, .11], segs=8, sub=3, flat=.55), mat=MAIN); put(b, tube([L(-.95, 4.02), L(-1.12, 4.20), L(-1.28, 4.12)], [.06, .05, .02], segs=6, sub=2), mat=SECOND)
        # 浸釉大盆
        vx, vy = L(2.06, 0).x, L(2.06, 0).y; put(b, rev([(.46, .62), (.50, .70), (.68, .90), (.80, 1.14), (.84, 1.24)], 32, 2, None, cap=False), (vx, vy, 0), CLAY); put(b, rev([(.80, 1.18), (.88, 1.24), (.87, 1.30), (.78, 1.27), (.70, 1.1)], 32, 1, lambda q, t, s, z: (s, z+.015*C(8*q)), cap=False), (vx, vy, 0), SECOND)
        g = m.part('glaze', (vx, vy, 1.14), 'base'); put(g, rev([(.75, 1.14), (.55, 1.16), (.40, 1.13), (.22, 1.17), (0, 1.14)], 24, 1, lambda q, t, s, z: (s, z+.012*S(3*q+s*12)), cap=False), (vx, vy, 0), MAIN); [put(g, bead(q, 1.15, .012, 20), (vx, vy, 0), SECOND) for q in (.30, .52)]
        st = m.part('stream', L(2.02, 3.36), 'base'); st.add(tube([L(2.00, 3.38), L(2.07, 3.0), L(2.08, 2.0), L(2.08, 1.12)], [.075, .055, .05, .085], segs=7, sub=2), SECOND)
        # 吊架与坯
        px, py = 1.62, .52; put(b, tube([(px, py, .62), (px, py, 1.8), (px, py, 2.85)], [.09, .07, .06], segs=7, sub=1), mat=WOOD); [put(b, beam((px+x, py+y, .64), (px, py, 1.30), .035, 5), mat=WOOD) for x, y in ((.22, .32), (-.30, .30), (.2, -.3))]
        j = m.part('jib', (px, py, 2.72), 'base'); tipp = Vector((vx+.34, vy+.02, 2.92)); j.add(tube([Vector((px, py, 2.72))-(tipp-Vector((px, py, 2.72)))*.32, (px, py, 2.72), tipp], [.05, .055, .03], segs=6, sub=2), WOOD); put(j, jar(.30, .16, 9), Vector((px, py, 2.42))-(tipp-Vector((px, py, 2.72)))*.30, IRON); j.add(rope((px, py, 3.02), tipp, 0, .012, 4, 1), CLOTH); j.add(post(px, py, 2.7, 3.06, .04, 5), WOOD)
        k = m.part('load', tipp, 'jib'); k.add(beam(tipp, tipp-Vector((0, 0, .62)), .012, 4), CLOTH); q = tipp-Vector((0, 0, 1.36)); puts(k, [(rev([(.13, .0), (.15, .03), (.27, .20), (.28, .34), (.16, .48), (.13, .53), (.20, .62), (.17, .71), (.07, .77), (.09, .80), (0, .80)], 18, 2, None), CLAY), (bead(.145, .52, .02, 14), CLOTH)], q)
        # 釉料缸、晾架、旗
        for i, (mt, tm) in enumerate(((SECOND, 0), (MAIN, 1.), (IRON, 0), (GOLD, 0), (MAIN, 0))): x = -1.62+.42*i; put(b, jar(.36, .18, 11), (x, -1.62, .62), CLAY if i % 2 else SECOND); put(b, disc(.135, 0, 10, 1), (x, -1.62, .93), mt, tm)
        rack(b, (-1.58, -.72, .62), PI/2, 1.25, .40, (.08, .62, 1.12), lambda k, i: (4, 5, 4)[k] if i < 0 else ([(meiping(.38, .115, 8), (SECOND, MAIN, CLAY)[(i+k) % 3])] if k != 1 else lidded(.32, .11, 8)), 1.40, 8)
        rack(b, (.75, 1.62, .62), 0, 1.5, .38, (.08, .66), lambda k, i: 4 if i < 0 else [(jar(.42, .165, 9), (CLAY, MAIN)[(i+k) % 2])], .82, 9)
        awning(b, (-.02, 1.90, 2.02), (1.50, 1.90, 2.02), .66, .24, (0, -1, 0), CLOTH, lambda c: 1. if int((c.x+4.02)/.304) % 2 else 0., 10); [put(b, post(x, 1.86, .62, 2.02, .032, 5), mat=WOOD) for x in (-.02, 1.50)]
        arch(b, 1.10, .60, .86, (cx, cy, .62), R(-100), .42); banner(b, (.62, -1.74, .62), 1.7, .60, .30, (1, 0)); plank(b, (-.72, -1.80, .66), (-.72, -1.98, .2), .8, 2); lantern(b, (cx+.75, cy-.95, 2.02), .16, .09); ladder(b, (-1.72, 1.40, .62), (-1.38, 1.08, 2.5), .26, 7)
        h0 = dict(scale=(1, 1, .001))
        def idle(t): return dict(stream=h0, glaze=dict(rot=(0, 0, TAU*t/1.)), load=dict(rot=(.05*S(TAU*t), .05*C(TAU*t), 0)))
        def prod(t):
            dn = ease(seg(t, .10, .28))-ease(seg(t, .52, .72)); v = ease(seg(t, .26, .32))*(1-ease(seg(t, .60, .68))); w = .55+.45*abs(S(TAU*4*t)) if v > .02 else 0; ry = Vector((tipp.x-px, tipp.y-py, 0)); n = ry.normalized(); th = .30*dn-.10
            d = dict(jib=dict(rot=(-n.y*-th*-1 if False else -n.y*th, n.x*th, 0)), load=dict(rot=(n.y*th+.05*S(TAU*2*t)*(1-dn), -n.x*th, 0)), glaze=dict(rot=(0, 0, TAU*2*t), loc=(0, 0, .02*S(TAU*6*t)*v))); d['stream'] = dict(scale=(.7+.3*w, .7+.3*w, 1.) if v > .02 else (1, 1, .001)); return d
        m.clip('idle', 4., idle); m.clip('produce', 4., prod); m.clips_with_float(); m.sockets = dict(smoke=[cx, cy, 4.65], fire=[cx-.2, cy-1.12, .95], spawn=[-.72, -2.25, 0], splash=[vx, vy, 1.2]); return m
    def ruin():
        def ex(b):
            a = R(-45); put(b, tube([(.55, -.35, .78), (.95, -.75, .74), (1.35, -.75, .80), (1.6, -.35, .74)], [.2, .145, .115, .10], segs=10, sub=3), mat=MAIN); put(b, tube([(1.62, .52, .62), (1.62, .52, 1.2), (1.58, .5, 1.7)], [.09, .07, .02], segs=7, sub=1), mat=WOOD); put(b, beam((.6, .9, .70), (1.7, 1.5, .78), .05, 6), mat=WOOD); [put(b, jar(.36, .18, 11), (x, -1.62, .62), CLAY) for x in (-1.62, -.78)]
            for g, q in broken(down(works.J[5:]), 1.35, 18, 2, .05, 5, .25): put(b, g, (.35, 1.25, 1.0), q, 0., (R(80), 0, R(100)))
        return gen_ruin('xt_works', works.tray, [(down(works.J[:6]), 1.0, (-.60, .52, .62), 34, (0, 0, 0), MAIN), ([(.46, 0), (.50, .08), (.68, .28), (.80, .52), (.84, .62)], .35, (.86, -.94, .62), 24, (0, 0, 0), CLAY)], (1.7, 1.7), .62, ex, 6, 28)

# ================= 调釉房：五管瓶与色盘 =================
class lab:
    tray = staticmethod(lambda b: base_tray(b, 1.43, 1.43, .28, .5, floor=CLAY, rimw=.09)); c = (-.26, .28)
    J = [(.58, .28), (.64, .36), (.90, .78), (.98, 1.18), (.88, 1.52), (.64, 1.72), (.62, 1.80), (.70, 2.0), (.66, 2.28), (.44, 2.52), (.36, 2.66), (.42, 2.80)]
    GL = ((MAIN, 1.), (GOLD, 0.), (SECOND, 0.), (MAIN, 0.), (IRON, 0.))
    def build():
        m = Bld('xt_lab'); b = m.base; cx, cy = lab.c; T = (cx, cy, 0); lab.tray(b); r = prof(lab.J)
        body(b, lab.J, 50, lob(10, .05, .5, 1.6), T, (.74, .24, 10), [(2.22, .30, 8, SECOND, 0., 2.62)], seed=7, rows=9); puddles(b, 14, (1.2, 1.2), .28, 8, lambda x, y: math.hypot(x-cx, y-cy) > 1.0, (.06, .16)); [put(b, bead(r(z), z, w, 30), T, SECOND) for z, w in ((.46, .03), (1.76, .035), (2.60, .028))]
        # 五管
        for i, (mt, tm) in enumerate(lab.GL):
            a = TAU*i/5+R(-54); P = [(cx+C(a)*q, cy+S(a)*q, z) for q, z in ((.80, 1.30), (.98, 1.66), (1.00, 2.10), (.98, 2.46))]; put(b, tube(P, [.17, .15, .125, .13], segs=8, sub=2), mat=MAIN)
            q = (P[-1][0], P[-1][1], 2.42); put(b, lathe([(.12, 0), (.20, .06), (.215, .10), (.18, .10), (.13, .03)], segs=12, sub=1), q, SECOND); put(b, disc(.155, .065, 10, 1), q, mt, tm)
        petals(b, 10, [(.60, 1.76), (.84, 1.72), (1.02, 1.60), (1.12, 1.64)], .27, T, SECOND, lambda q: 1. if q.z < 9 else 0., R(-54)+TAU/20, lambda i: i % 2 == 0)
        put(b, rev([(.30, 2.78), (.62, 2.76), (.68, 2.80), (.64, 2.85), (.38, 2.96), (.17, 3.18), (.10, 3.30)], 30, 1, lambda a, t, s, z: (s*(1+.03*C(10*a)), z)), T, MAIN, lambda q: 1. if .20 < math.hypot(q.x-cx, q.y-cy) < .60 else 0.); knob(b, 3.27, .10, .36, (cx, cy))
        ribs(b, [(.655, 2.825), (.38, 2.955), (.18, 3.17)], 20, T, 0., lambda a, t, s, z: (s*(1+.03*C(10*a)), z), .020, MAIN, 0., SECOND, 4)
        stones(b, [(-.26, -1.22), (.16, -.92), (.42, -.62), (1.06, -.26)], .12, .28, .03, 3)
        # 色盘：会转的调色转盘
        dx, dy = .88, -.86; put(b, lathe([(.24, .28), (.26, .34), (.12, .46), (.11, .70), (.2, .78)], segs=14, sub=2), (dx, dy, 0), CLAY); d = m.part('dial', (dx, dy, .80), 'base'); put(d, lathe([(0, 0), (.44, .0), (.48, .03), (.46, .06), (0, .05)], segs=26, sub=1), (dx, dy, .78), WOOD)
        for i in range(8): a = TAU*i/8; q = (dx+C(a)*.34, dy+S(a)*.34, .83); mt, tm = ((MAIN, 1.), (SECOND, 0), (IRON, 0), (GOLD, 0))[i % 4]; put(d, bowl(.105, .075, 9), q, SECOND if i % 2 else MAIN); put(d, disc(.082, .055, 8, 1), q, mt, tm)
        put(d, meiping(.26, .08, 9), (dx, dy, .83), SECOND)
        # 船形碾槽与碾轮
        qx, qy = -.55, -1.08; put(b, box(.52, .13, [(-.10, 0), (0, .16), (.04, .30), (-.02, .30), (-.06, .16)], .12, 3, 3), (qx, qy, .28), CLAY); put(b, flat(.47, .09, .20, .08, 2, 2), (qx, qy, .28), SECOND); k = m.part('roller', (qx, qy, .74), 'base'); put(k, lathe([(0, -.035), (.20, -.03), (.25, 0), (.20, .03), (0, .035)], segs=18, sub=1), (qx, qy, .74), SECOND, 0., (PI/2, 0, 0)); put(k, tube([(qx, qy-.24, .74), (qx, qy, .74), (qx, qy+.24, .74)], .03, segs=6, sub=1), mat=WOOD)
        rack(b, (1.18, .48, .28), PI/2, 1.25, .32, (.10, .52, .94), lambda k, i: 5 if i < 0 else (lidded(.28, .095, 7) if (i+k) % 2 else [(cup(.085, .15, 7), (SECOND, IRON, CLAY)[(i+k) % 3]), (disc(.07, .11, 6, 1), GOLD if i % 2 else MAIN)]), 1.16, 4)
        awning(b, (1.36, -.22, 1.92), (1.36, 1.18, 1.92), .62, .20, (-1, 0, 0), CLOTH, lambda q: 1. if int((q.y+4.02)/.28) % 3 else 0., 8, .08); [put(b, post(1.35, y, .28, 1.92, .03, 5), mat=WOOD) for y in (-.22, 1.18)]
        arch(b, .97, .50, .80, (cx, cy, .28), R(-90), .38); steps(b, 0, .28, .6, 1, 0, .16, SECOND, 0) if False else None; [eye(b, r(1.1), 1.1, a, T, .9) for a in (R(-20), R(-160), R(150))]
        [put(b, lidded(h, q, 9)[0][0], (x, y, .28), mt) or put(b, lidded(h, q, 9)[1][0], (x, y, .28), SECOND) for x, y, h, q, mt in ((-1.18, -.62, .46, .19, CLAY), (-1.22, -.18, .34, .14, MAIN), (.18, -1.18, .36, .15, MAIN))]; lantern(b, (cx+.62, cy-.92, 1.50), .14, .075); ladder(b, (-1.24, 1.10, .28), (-.98, .82, 1.7), .22, 6, .018)
        def f(t, w, s): x = .24*S(TAU*w*t); return dict(dial=dict(rot=(0, 0, TAU*s*t)), roller=dict(loc=(x, 0, .10*(x/.24)**2*.3), rot=(0, x/.25, 0)))
        m.clip('idle', 4., lambda t: f(t, 1, .5)); m.clip('produce', 4., lambda t: f(t, 3, 2)); m.sockets = dict(smoke=[cx, cy, 3.6], steam=[[round(cx+C(TAU*i/5+R(-54))*.98, 3), round(cy+S(TAU*i/5+R(-54))*.98, 3), 2.55] for i in range(5)]); return m
    def ruin():
        def ex(b):
            for i in (0, 2, 3): a = TAU*i/5+R(-54); put(b, tube([(0, 0, 0), (0, .05, .5), (0, .02, 1.0)], [.17, .14, .13], segs=8, sub=2), (-.1+C(a)*1.0, S(a)*1.0, .44), MAIN, 0., (R(86), 0, a))
            put(b, lathe([(.24, .28), (.26, .34), (.12, .46), (.11, .60), (0, .62)], segs=14, sub=2), (.88, -.86, 0), CLAY); put(b, lathe([(0, 0), (.44, .0), (.48, .03), (.46, .06), (0, .05)], segs=20, sub=1, arc=(0, 4.5)), (1.0, -.7, .42), WOOD, 0., (.4, .3, 0)); [put(b, post(1.35, y, .28, z, .03, 5), mat=WOOD) for y, z in ((-.22, 1.2), (1.18, .8))]
        return gen_ruin('xt_lab', lab.tray, [(down(lab.J[:6]), .75, (-.26, .28, .28), 28, (0, 0, 0), MAIN)], (1.2, 1.2), .28, ex, 8, 22)

# ================= 珠塔：高足莲盏，勺臂投珠 =================
class tower:
    tray = staticmethod(lambda b: float_tray(b, .94, .94, .56, .36, (2, 2), m=4, e=3))
    J = [(.52, .56), (.56, .62), (.60, .75), (.46, 1.16), (.30, 1.62), (.25, 2.15), (.27, 2.60), (.40, 2.92), (.44, 3.02)]
    def build():
        m = Bld('xt_tower', True); b = m.base; tower.tray(b); r = prof(tower.J); body(b, tower.J, 32, lob(8, .06, .7, 1.6), (0, 0, 0), (.86, .10, 8), [(2.36, .42, 6, SECOND, 0., 2.95)], seed=8, rows=9)
        for z, w in ((.92, .03), (1.62, .045), (2.12, .03), (2.60, .045)): put(b, bead(r(z), z, w, 20), mat=SECOND)
        petals(b, 8, [(.40, 1.02), (.56, .92), (.72, .72), (.80, .72)], .20, (0, 0, 0), SECOND, a0=TAU/16, th=.03)
        petals(b, 8, [(.34, 2.86), (.62, 2.90), (.84, 3.16), (.92, 3.46)], .33, (0, 0, 0), MAIN, 0., TAU/16, th=.045, tip=.5); petals(b, 8, [(.38, 2.94), (.64, 3.02), (.80, 3.26), (.86, 3.54)], .27, (0, 0, 0), SECOND, 1., 0., th=.04, tip=.5, sub=3); put(b, lathe([(0, 3.10), (.40, 3.10), (.66, 3.14), (.60, 3.02), (.30, 2.92)], segs=20, sub=1), mat=SECOND)
        ball = lathe([(0, -.115), (.08, -.08), (.115, 0), (.08, .08), (0, .115)], segs=10, sub=2); small = lathe([(0, -.10), (.087, -.05), (.087, .05), (0, .10)], segs=8, sub=1)
        for i in range(7): a = TAU*i/7+.2; put(b, small, (C(a)*.55, S(a)*.55, 3.22), (MAIN, SECOND)[i % 2])
        t = m.part('head_turret', (0, 0, 3.12), 'base'); put(t, lathe([(.30, 3.10), (.34, 3.13), (.32, 3.20), (.16, 3.26), (.13, 3.40), (0, 3.42)], segs=16, sub=1), mat=CLAY)
        for y in (-.19, .19): put(t, tube([(-.05, y*.8, 3.20), (-.04, y*1.2, 3.52), (.0, y, 3.86)], [.065, .05, .045], segs=7, sub=2), mat=MAIN)
        put(t, beam((0, -.26, 3.84), (0, .26, 3.84), .035, 6), mat=WOOD)
        a = m.part('head_arm', (0, 0, 3.84), 'head_turret'); put(a, tube([(.40, 0, 3.62), (.18, 0, 3.76), (0, 0, 3.86), (-.38, 0, 4.12), (-.66, 0, 4.42)], [.05, .05, .055, .04, .035], segs=7, sub=2), mat=MAIN); put(a, jar(.24, .13, 9), (.42, 0, 3.42), IRON); put(a, lathe([(.05, 0), (.13, .03), (.20, .12), (.225, .19), (.19, .19), (.12, .07), (0, .05)], segs=14, sub=1), (-.72, 0, 4.42), SECOND)
        pe = m.part('head_pearl', (-.72, 0, 4.59), 'head_arm'); put(pe, ball, (-.72, 0, 4.60), MAIN, 1.); tl = m.part('head_tail', (0, 0, 3.92), 'head_turret'); put(tl, cloth(.46, .26, .02, 4, k=1), (-.02, 0, 3.80), CLOTH, 1.) if False else put(tl, tube([(0, .24, 3.86), (-.16, .30, 3.80), (-.34, .30, 3.62), (-.50, .28, 3.60)], [.012, .07, .08, .02], segs=5, sub=2, flat=.2), mat=CLOTH, team=1.)
        ladder(b, (.72, .28, .56), (.34, .16, 2.92), .22, 10, .018); [put(b, jar(h, q, 9), (x, y, .56), mt) for x, y, h, q, mt in ((-.64, -.60, .34, .16, CLAY), (.62, -.62, .26, .13, SECOND), (-.68, .62, .28, .13, MAIN))]; [put(b, small, (.62+.1*C(i*2.1), -.62+.1*S(i*2.1), .75), (MAIN, SECOND, MAIN)[i]) for i in range(3)]
        put(b, slab((.36, .30, .05), .01), (-.60, 0, .74), WOOD); lantern(b, (-.42, -.34, 2.92), .2, .08); lantern(b, (.42, -.36, 2.92), .2, .08)
        def idle(t): a = TAU*t; return dict(head_turret=dict(rot=(0, 0, .22*S(a))), head_arm=dict(rot=(0, .05*S(2*a), 0)), head_tail=dict(rot=(.12*S(a), .10*S(2*a), 0)))
        def atk(t):
            s = t*1.2; k = -.34*ease(seg(s, 0, .13)) if s < .13 else lerp(-.34, 1.55, seg(s, .13, .21)**1.6) if s < .21 else 1.55+.12*S(seg(s, .21, .40)*PI*3)*(1-seg(s, .21, .40)) if s < .40 else lerp(1.55, 0, ease(seg(s, .45, 1.05)))
            return dict(head_arm=dict(rot=(0, k, 0)), head_pearl=dict(scale=1. if s < .20 else max(.001, ease(seg(s, 1.02, 1.18)))), head_turret=dict(loc=(-.02*S(seg(s, .2, .5)*PI), 0, 0), rot=(0, .06*S(seg(s, .18, .6)*PI), 0)), head_tail=dict(rot=(0, -.5*S(seg(s, .15, .8)*PI), 0)))
        m.clip('idle', 4., idle); m.clip('attack', 1.2, atk, False, {'hit': .2}); m.clips_with_float(); m.turret = 'head_turret'; m.sockets = dict(muzzle=dict(part='head_turret', pos=[.72, 0, 4.55]), smoke=[0, 0, 3.3]); return m
    def ruin():
        def ex(b):
            for g, q in broken(down(tower.J[4:]), 1.2, 18, 2, .05, 4, .2): put(b, g, (-.50, .50, .78), q, 0., (R(84), 0, R(35)))
            [put(b, petal([(0, 0), (.28, .04), (.50, .30), (.58, .58)], .30, .5, .10, .04, 4, 2, .6, 1.6), (x, y, .60), SECOND, tm, (0, 0, a)) for x, y, a, tm in ((.3, .35, .3, 1.), (.2, -.5, 5.3, 0.), (-.45, -.35, 3.6, 1.))]
        return gen_ruin('xt_tower', tower.tray, [(down(tower.J), .62, (0, 0, .56), 20, (0, 0, 0), MAIN)], (.75, .75), .56, ex, 4, 16)

# ================= 蓄水池：层叠承露盘 =================
class age2a:
    tray = staticmethod(lambda b: base_tray(b, 1.93, 1.93, .26, .7, floor=CLAY, rimw=.09))
    J = [(1.30, .26), (1.36, .32), (1.52, .66), (1.60, .96)]
    def build():
        m = Bld('xt_age2a'); b = m.base; age2a.tray(b); f = lambda a, t, r, z: (r*(1+.018*C(12*a)), z+.03*C(12*a)*max(0, min(1, (z-.8)*4)))
        body(b, age2a.J, 60, f, (0, 0, 0), (.62, .20, 16), seed=9, rows=3); put(b, rev([(1.59, .95), (1.79, 1.02), (1.80, 1.07), (1.58, 1.05), (1.47, .86)], 48, 1, f, cap=False), mat=SECOND, team=sector(24, .99, 9)); put(b, bead(1.42, .46, .035, 40), mat=SECOND)
        put(b, rev([(1.50, .88), (1.1, .885), (.6, .88), (.2, .88)], 32, 1, lambda a, t, r, z: (r, z+.010*S(4*a+r*9)), cap=False) if False else wet(rev([(1.50, .88), (1.1, .885), (.6, .88), (.2, .88)], 32, 1, lambda a, t, r, z: (r, z+.010*S(4*a+r*9)), cap=False), .75), mat=MAIN); [put(b, bead(q, .885, .012, 30), mat=SECOND) for q in (1.02, 1.28)]
        # 三层承露盘
        put(b, lathe([(.50, .80), (.52, .92), (.30, 1.10), (.20, 1.45), (.24, 1.70), (.34, 1.80)], segs=18, sub=2), mat=SECOND)
        def dish(R_, z, n, tm): put(b, rev([(.30*R_, z-.02), (.62*R_, z+.06), (.94*R_, z+.26), (R_*1.04, z+.36), (R_*1.0, z+.39), (R_*.88, z+.30)], n*4, 1, lambda a, t, r, h: (r*(1+.045*t*C(n*a)), h+.03*t*C(n*a)), cap=False), mat=MAIN, team=sector(n, z+.10, 9, 0) if tm else 0.); put(b, wet(disc(R_*.90, z+.31, n*2, 2), .73), mat=MAIN)
        dish(1.00, 1.74, 10, 1); put(b, lathe([(.20, 2.0), (.15, 2.2), (.13, 2.45), (.22, 2.62)], segs=14, sub=2), mat=SECOND); dish(.58, 2.58, 8, 1); put(b, lathe([(.10, 2.85), (.08, 3.0), (.09, 3.12), (.05, 3.16)], segs=10, sub=1), mat=SECOND)
        petals(b, 6, [(.05, 3.10), (.18, 3.14), (.25, 3.30), (.23, 3.50)], .13, (0, 0, 0), SECOND, th=.02); put(b, lathe([(.10, 3.16), (.13, 3.26), (.07, 3.42), (0, 3.52)], segs=10, sub=2), mat=MAIN, team=1.)
        # 垂落的水帘
        fa = m.part('fallA', (0, 0, 2.04), 'base'); fb = m.part('fallB', (0, 0, 2.92), 'base')
        for i in range(5): a = TAU*(i+.5)/5; put(fa, tube([(1.02, 0, 2.09), (1.12, 0, 1.92), (1.16, 0, 1.45), (1.17, 0, .88)], [.05, .075, .06, .085], segs=6, sub=2, flat=.45), (0, 0, 0), SECOND, 0., (0, 0, a))
        for i in range(4): a = TAU*(i+.5)/4+.3; put(fb, tube([(.58, 0, 2.93), (.66, 0, 2.78), (.69, 0, 2.40), (.69, 0, 2.05)], [.035, .05, .042, .06], segs=5, sub=2, flat=.45), (0, 0, 0), SECOND, 0., (0, 0, a))
        # 睡莲
        for k, (a, q, tm) in enumerate(((R(-60), 1.27, 1), (R(8), 1.24, 1), (R(165), 1.26, 0))):
            x, y = C(a)*q, S(a)*q; p = m.part(f'lily{k}', (x, y, .90), 'base'); put(p, lathe([(0, .0), (.19, .0), (.225, .025), (.18, .03), (0, .02)], segs=14, sub=1, arc=(.25, TAU-.25)), (x, y, .895), MAIN, 0., (0, 0, a*3)); petals(p, 6, [(.02, 0), (.10, .03), (.13, .13)], .06, (x, y, .93), SECOND, 1. if tm else 0., cols=2, th=.012); put(p, lathe([(.04, 0), (.05, .06), (0, .10)], segs=6, sub=1), (x, y, .93), GOLD)
        add_trough(b, [(1.62, .95, .52), (1.70, .30, .48), (1.72, -.40, .44), (1.70, -.95, .40)], .10, 5, SECOND); add_trough(b, [(-.70, 1.72, .56), (0, 1.76, .52), (.80, 1.72, .48)], .10, 5, SECOND); puddles(b, 7, (1.75, 1.75), .26, 3, lambda x, y: math.hypot(x, y) > 1.75, (.08, .16)); stones(b, [(.9, -1.72), (.5, -1.76), (.1, -1.74), (-.3, -1.76), (-.7, -1.72)], .15, .26, .04, 4)
        # 角上：水车、储水罐、闸口
        wx, wy = 1.42, -1.42; w = m.part('wheel', (wx, wy, .92), 'base'); [put(w, xf(g, (0, 0, 0), (0, 0, PI/4)), (wx, wy, .92), mt) for g, mt in wheel(.56, .20, 8, jar(.20, .085, 7), 5)]; D = Vector((C(PI/4), S(PI/4), 0)); N = Vector((-S(PI/4), C(PI/4), 0))
        for q in (-.21, .21): [b.add(beam(Vector((wx, wy, .26))+N*q+D*s, Vector((wx, wy, .97))+N*q, .035, 5), WOOD) for s in (-.24, .24)]
        for (x, y, h, q) in ((-1.50, -1.50, 1.05, .34), (-1.54, 1.50, .82, .30), (1.52, 1.50, 1.22, .32)):
            [put(b, g, (x, y, .26), (MAIN, SECOND)[k], 1. if k else 0.) for g, k in lidded(h, q, 14)]; L = math.hypot(x, y); add_trough(b, [(x/L*1.66, y/L*1.66, 1.02), (x/L*1.84, y/L*1.84, .98)], .10, 5, SECOND)
        steps(b, 1.62, .55, .66, 3, .12, .10); [put(b, jar(.26, .12, 9), (1.70, .62-.0*i, .26), CLAY) for i in range(1)]; put(b, tube([(1.60, -.62, .26), (1.60, -.62, 1.35)], .03, segs=5, sub=1), mat=WOOD); put(b, cloth(.55, .26, .02, 4), (1.60, -.78, 1.32), CLOTH, 1.); put(b, slab((.03, .36, .03), .0), (1.60, -.76, 1.33), WOOD)
        def idle(t): a = TAU*t; d = {f'lily{i}': dict(loc=(.03*S(a+i), .03*C(a+i*2), .012*S(2*a+i)), rot=(0, 0, .12*S(a+i*1.7))) for i in range(3)}; d['wheel'] = dict(rot=(0, 0, 0)); th = -TAU*t/8*2; E_ = (Matrix.Rotation(th, 3, N)).to_euler(); d['wheel'] = dict(rot=tuple(E_)); d['fallA'] = dict(rot=(0, 0, .03*S(a)), scale=(1+.03*S(3*a), 1+.03*S(3*a), 1+.0*S(a))); d['fallB'] = dict(scale=(1+.05*S(4*a), 1+.05*S(4*a), 1)); return d
        m.clip('idle', 4., idle); m.sockets = dict(splash=[0, 0, .9]); return m
    def ruin():
        def ex(b):
            put(b, lathe([(0, .33), (1.3, .33)], segs=28, sub=1), mat=MAIN); put(b, lathe([(.50, .33), (.52, .5), (.30, .75), (.22, 1.0), (.16, 1.12), (0, 1.0)], segs=16, sub=2), mat=SECOND)
            for g, q in broken([(.30, 0), (.62, .08), (.94, .28), (1.04, .38)], .32, 24, 1, .06, 3, .2): put(b, g, (.75, .55, .62), q, 0., (R(-38), R(28), 0))
        return gen_ruin('xt_age2a', age2a.tray, [(down(age2a.J), .45, (0, 0, .26), 40, (0, 0, 0), MAIN), ([(.2, 0), (.25, .1), (.34, .5), (.3, .8)], .45, (-1.5, -1.5, .26), 14, (0, 0, 0), MAIN), ([(.2, 0), (.24, .1), (.30, .4), (.26, .6)], .4, (1.52, 1.50, .26), 14, (0, 0, 0), MAIN)], (1.7, 1.7), .28, ex, 9, 26)

# ================= 听潮阁：螺号高悬，三层荷檐 =================
class age2b:
    tray = staticmethod(lambda b: base_tray(b, 1.93, 1.93, .30, .7, floor=CLAY, rimw=.10)); c = (-.22, .24)
    A = [(1.12, .30), (1.18, .38), (1.22, .80), (1.12, 1.30), (.92, 1.66)]; B = [(.62, 1.74), (.72, 1.94), (.80, 2.30), (.70, 2.66), (.52, 2.90)]
    def build():
        m = Bld('xt_age2b'); b = m.base; cx, cy = age2b.c; T = (cx, cy, 0); age2b.tray(b); ra = prof(age2b.A); rb = prof(age2b.B)
        body(b, age2b.A, 48, lob(8, .05, .5, 1.4), T, (.82, .28, 10), seed=10, rows=4); shallow(b, 1.79, 1.79, .30, .58, [(1.38, -1.36, .50), (1.38, -1.36, .62), (.52, -1.52, .36), (1.52, -.52, .36), (-1.60, 1.56, .36), (-1.30, -1.30, .30), (-1.30, -1.30, .17)], 1); stones(b, [(-.22, -1.20), (-.30, -1.52), (1.10, .28), (1.42, .36), (.75, -.75), (.98, -1.02)], .19, .29, .07, 2); put(b, rev(age2b.B, 32, 2, lob(8, .05), cap=False), T, SECOND); put(b, bead(ra(.46), .46, .035, 32), T, SECOND); put(b, bead(rb(2.05), 2.05, .025, 26), T, MAIN)
        def eave(R_, z, rise, n, k0): 
            put(b, leaf(R_, z, rise, n, .13, .06, segs=n*5), T, MAIN, lambda q: 1. if R_*.40 < math.hypot(q.x-cx, q.y-cy) < R_*.93 and int(math.atan2(q.y-cy, q.x-cx)/(TAU/n)+.5+2*n) % 2 == k0 else 0.)
            for i in range(n): a = TAU*i/n; put(b, tube([(R_*.45, 0, z+rise*.72), (R_*.80, 0, z+rise*.20), (R_*1.03, 0, z+.16), (R_*1.10, 0, z+.30)], [.04, .035, .035, .02], segs=5, sub=2), T, SECOND, 0., (0, 0, a))
            ribs(b, [(R_*.98, z+.02), (R_*.70, z+rise*.32), (R_*.42, z+rise*.72)], n*3, T, TAU/n/2, lambda a, t, r, h: (r*(1+.05*(r/R_)**3*C(n*a)), h+.13*(r/R_)**3*C(n*a)-.018*(r/R_)*abs(S(n*a/2+.3))), .024, MAIN, lambda i: 1. if int(.5+i/3+.51) % 2 == k0 else 0., None, 4, 1, .010)
        eave(1.50, 1.62, .42, 8, 0); eave(1.12, 2.88, .36, 8, 0)
        arch(b, 1.20, .58, .92, (cx, cy, .30), R(-90), .4); arch(b, 1.20, .58, .92, (cx, cy, .30), 0, .4); [eye(b, rb(2.36), 2.36, a, T, 1.25) for a in (R(-90), R(-30), R(30), R(150), R(-150))]
        put(b, lathe([(.40, 3.10), (.34, 3.22), (.26, 3.40), (.30, 3.56), (.44, 3.66), (.46, 3.72), (.30, 3.74), (0, 3.74)], segs=20, sub=1), T, SECOND)
        # 螺号
        ang = R(-40); pz = 4.40; h = m.part('conch', (cx, cy, 3.74), 'base'); M = lambda g: xf(xf(g, (0, 0, pz)), T, (0, 0, ang)); pts = []; rad = []; n = 26
        for i in range(n+1): t = i/n; th = R(112)+TAU*1.75*(1-t); q = .10+.36*t**1.15; pts.append((q*C(th), .36*(1-t)**1.2, q*S(th))); rad.append(.035+.215*t**1.35)
        e = Vector((S(R(112)), 0, -C(R(112)))); L = Vector(pts[-1]); pts += [tuple(L+e*.26)]; rad += [.27]
        h.add(M(tube(pts, rad, segs=10, sub=1)), MAIN); h.add(M(rot_to(rev([(.27, -.04), (.30, .12), (.42, .32), (.62, .46), (.66, .49), (.60, .48), (.40, .36), (.22, .10), (0, .02)], 30, 1, lambda a, t, r, z: (r*(1+.05*(r/.66)**2*C(10*a)), z), cap=False), e, L+e*.24)), SECOND, lambda c: 0.)
        h.add(M(rot_to(lathe([(.625, .455), (.69, .49), (.67, .515), (.60, .475)], segs=30, sub=1), e, L+e*.24)), MAIN, 1.); h.add(M(rot_to(lathe([(.283, .02), (.33, .05), (.33, .10), (.30, .13)], segs=16, sub=1), e, L+e*.24)), MAIN, 1.)
        for i in range(6): k = 8+i*3; d = Vector(pts[k]); u = Vector((d.x, 0, d.z)).normalized(); h.add(M(rot_to(lathe([(.05, 0), (.03, .06), (0, .14)], segs=6, sub=1), u, d+u*rad[k]*.9)), SECOND)
        h.add(M(tube([(0, 0, -.66), (-.02, .04, -.46), (-.04, .10, -.30)], [.14, .09, .11], segs=9, sub=2)), CLAY)
        # 埋地听瓮
        for k, (x, y, q) in enumerate(((1.38, -1.36, .36), (.52, -1.52, .25), (1.52, -.52, .25))):
            put(b, rev([(q*.7, 0), (q*.95, .12), (q*1.05, .34), (q*.80, .52), (q*.88, .58)], 18, 2, None, cap=False), (x, y, .30), CLAY if k else MAIN); put(b, lathe([(q*.90, .55), (q*.94, .59), (q*.6, .61), (0, .605)], segs=18, sub=1), (x, y, .30), CLOTH, 1. if k == 0 else 0.); put(b, bead(q*.90, .53, .018, 18), (x, y, .30), WOOD)
        put(b, slab((.30, .16, .04), .01), (1.02, -1.52, .52), WOOD); [put(b, post(1.02+s, -1.52, .3, .51, .02, 4), mat=WOOD) for s in (-.1, .1)]; banner(b, (-1.62, -1.56, .30), 2.3, .85, .40, (1, 0)); ladder(b, (1.10, 1.30, .30), (.55, .80, 1.75), .28, 7)
        for i, (x, y) in enumerate(((-1.60, 1.56), (1.58, 1.52))): [put(b, g, (x, y, .30), (CLAY, SECOND)[k]) for g, k in lidded(.62-.14*i, .25-.04*i, 11)]
        l = m.part('chimes', (cx, cy, 1.74), 'base')
        for i in range(8): a = TAU*(i+.5)/8; q = 1.36; x, y = cx+C(a)*q, cy+S(a)*q; put(l, beam((x, y, 1.66), (x, y, 1.42), .009, 4), mat=CLOTH); put(l, lathe([(.055, 0), (.062, .02), (.05, .09), (.02, .125), (0, .13)], segs=7, sub=1), (x, y, 1.30), SECOND)
        m.clip('idle', 6., lambda t: dict(conch=dict(rot=(0, 0, .42*ease(.5+.5*S(TAU*t))-.21)), chimes=dict(rot=(.012*S(TAU*2*t), .012*C(TAU*2*t), .03*S(TAU*t))))); m.sockets = dict(sound=[cx+.9, cy-.75, 4.9]); return m
    def ruin():
        def ex(b):
            put(b, leaf(1.12, 0, .36, 8, .13, .06, segs=40), (.85, -.75, .74), MAIN, 0., (R(20), R(32), 0)); 
            for g, q in broken(down(age2b.B), .6, 22, 2, .06, 5, .3, mat=SECOND): put(b, g, (.9, .95, .72), q, 0., (R(75), 0, R(120)))
            put(b, tube([(0, 0, 0), (.3, .1, .05), (.55, 0, .12), (.7, -.2, .2)], [.05, .11, .18, .26], segs=10, sub=3), (-1.5, -1.1, .48), MAIN)
        return gen_ruin('xt_age2b', age2b.tray, [(down(age2b.A), .95, (-.22, .24, .30), 32, (0, 0, 0), MAIN)], (1.65, 1.65), .30, ex, 10, 26)

# ================= 千釉斋：月轮博古架 =================
class age3a:
    tray = staticmethod(lambda b: base_tray(b, 1.93, 1.93, .30, .7, floor=SECOND, rimw=.10)); c = (-.52, .52); ang = R(-45)
    def build():
        m = Bld('xt_age3a'); b = m.base; cx, cy = age3a.c; A = age3a.ang; age3a.tray(b); T = (cx, cy, 0); M = lambda g: xf(g, T, (0, 0, A)); zc = 2.62
        cyc = ((MAIN, 0), (SECOND, 0), (IRON, 0), (GOLD, 0), (CLAY, 0), (MAIN, 1.), (SECOND, 0)); forms = [vase(.40, .12, 9), meiping(.38, .12, 9), jar(.28, .15, 9), vase(.36, .10, 9, .25, .75), lathe([(.06, 0), (.13, .10), (.10, .20), (.06, .24), (.10, .32), (.06, .40), (0, .42)], segs=9, sub=1), bowl(.15, .14, 10)]
        # 须弥座与月轮
        b.add(M(box(.52, 1.12, [(.10, .30), (.12, .42), (0, .50), (-.05, .66), (.02, .80), (.08, .86), (.04, .94)], .22, 4, 3)), MAIN); b.add(M(box(.52, 1.12, [(.085, .75), (.12, .88), (.06, .95)], .22, 4, 3, cap=False)), SECOND)
        Rr = 1.62; ring = lathe([(1.30, -.30), (1.42, -.36), (1.58, -.34), (Rr+.06, -.20), (Rr+.10, 0), (Rr+.06, .20), (1.58, .34), (1.42, .36), (1.30, .30), (1.26, 0), (1.30, -.30)], segs=48, sub=1); rg = xf(ring, (0, 0, zc), (0, PI/2, 0)); b.add(M(rg), MAIN, lambda q: 1. if q.z > zc-.1 and math.hypot(math.hypot((q.x-cx)*S(A)*-1+(q.y-cy)*C(A), 0), q.z-zc) > 1.57 else 0.)
        for x in (-.335, .335): b.add(M(xf(lathe([(1.36, -.02), (1.46, -.035), (1.56, -.02), (1.56, .02), (1.46, .035), (1.36, .02), (1.36, -.02)], segs=40, sub=1), (x, 0, zc), (0, PI/2, 0))), SECOND)
        for i in range(12):   # 轮面贴花团
            a = TAU*(i+.5)/12; b.add(M(rot_to(lathe([(.085, 0), (.07, .03), (.03, .035), (.04, .06), (0, .07)], segs=8, sub=1), (1, 0, 0), (.36, C(a)*1.46, zc+S(a)*1.46))), GOLD if i % 3 == 0 else MAIN)
        ti = m.part('turn', (cx+C(A)*.13, cy+S(A)*.13, zc-.12), 'base'); k = 0
        for z in (-.72, -.12, .48):
            w = math.sqrt(1.29**2-z*z); b.add(M(slab((.36, 2*w, .055), .012, (0, 0, zc+z))), WOOD)
            n = 5 if abs(z) < .3 else 4
            for i in range(n):
                y = (i-(n-1)/2)*(2*w-.24)/n; g = forms[(k*5+1) % 6]; mt, tm = cyc[k % 7]; hz = .034+z+zc; tgt = ti if (n == 5 and i == 2) else b; s = 1.08 if tgt is ti else .95; tgt.add(M(xf(g, (.13, y, hz), scale=s)), mt, tm); k += 1
            for i in range(1, n): y = (i-n/2)*(2*w-.24)/n; hh = min(.55, math.sqrt(max(0, 1.29**2-y*y))-z); b.add(M(slab((.32, .035, hh), .0, (0, y, zc+z+hh/2))), WOOD)
        for i, y in enumerate((-.55, 0, .55)): hz = zc-1.29+.10+.30*abs(y)**2; b.add(M(xf(forms[(i*2+2) % 6], (.10, y, hz-.04), scale=.8)), *cyc[(i*3+1) % 7])
        # 颈、口与双耳
        NK = [(.62, 4.10), (.40, 4.30), (.30, 4.48), (.28, 4.70), (.36, 4.88), (.54, 4.98)]; b.add(M(xf(rev(NK, 26, 2, None, cap=False), scale=(1, 1.12, 1))), MAIN); pour(b, NK, T, drips(4.62, .30, 6, 3), SECOND, 0., None, 30, None, .05, 4); b.add(M(xf(lathe([(.53, 4.97), (.60, 5.0), (.58, 5.05), (.46, 5.0), (.26, 4.8), (0, 4.7)], segs=26, sub=1), scale=(1, 1.12, 1))), SECOND, 0.)
        for sg in (1, -1): b.add(M(tube([(0, sg*.36, 4.84), (0, sg*.74, 4.86), (0, sg*.96, 4.56), (0, sg*.92, 4.10), (0, sg*.80, 3.98)], [.075, .07, .065, .06, .08], segs=7, sub=3, flat=.7)), SECOND); b.add(M(tube([(0, sg*.88, 4.76), (0, sg*1.10, 4.86), (0, sg*1.20, 4.70), (0, sg*1.10, 4.62)], [.05, .045, .035, .015], segs=6, sub=2)), MAIN, 1.)
        # 前庭：弧形三级陈台，釉色依次排开
        for j, (q, z1) in enumerate(((1.02, .72), (1.42, .56), (1.82, .42))):
            b.add(M(arcslab(q-.02, q+.40, .28, z1, R(-56+7*j), R(56-7*j), 14)), SECOND if j % 2 else MAIN); n = 7+j
            for i in range(n): a = R(lerp(-50+7*j, 50-7*j, i/(n-1))); g = forms[(i*2+j*3) % 6]; mt, tm = cyc[(i+j*2) % 7]; b.add(M(xf(g, (C(a)*(q+.20), S(a)*(q+.20), z1), scale=.74-.05*j)), mt, tm)
        fl = [M(xf(slab((.01, .01, .01), 0), (C(R(d))*2.42, S(R(d))*2.42, 0))) for d in range(-27, 28, 9)]; fl = [sum((v.co for v in g.vertices), Vector())/len(g.vertices) for g in fl]; a_, w_ = trough([(v.x, v.y, .37) for v in fl], .13, 5); b.add(a_, SECOND); b.add(wet(w_, .75), MAIN); stones(b, [(1.62, -1.62), (1.40, -1.66), (1.66, -1.38)], .15, .30, .04, 5, (CLAY, MAIN, CLAY)); puddles(b, 6, (1.7, 1.7), .30, 5, lambda x, y: x-y > 2.6, (.06, .12))
        # 两翼披檐与盖罐
        for sg in (1, -1): p0 = M(slab((.1, .1, .1), 0, (0, sg*1.62, 0))); q = sum((v.co for v in p0.vertices), Vector())/len(p0.vertices); [put(b, g, (q.x, q.y, .30), (MAIN, SECOND)[k], 1. if k else 0.) for g, k in lidded(1.15, .40, 18)]; eye(b, .39, .55, A, (q.x, q.y, .30), 1.2)
        put(b, jar(.72, .36, 14), (-1.46, 1.46, .30), CLAY); put(b, meiping(.62, .19, 10), (-1.64, .92, .30), SECOND); put(b, meiping(.52, .16, 10), (-.95, 1.68, .30), IRON); banner(b, (1.70, .92, .30), 2.1, .70, .34, (-1, 0)); banner(b, (-.92, -1.70, .30), 2.1, .70, .34, (0, 1))
        l = m.part('lamps', (cx, cy, zc+1.0), 'base'); 
        for sg in (1, -1): q = Vector((cx, cy, 0))+Vector((-S(A)*sg*1.12, C(A)*sg*1.12, 4.60)); lantern(l, q, .20, .10)
        m.clip('idle', 6., lambda t: dict(turn=dict(rot=(0, 0, TAU*t)), lamps=dict(rot=(.02*S(TAU*2*t), .02*C(TAU*2*t), 0)))); m.sockets = dict(glow=[cx, cy, zc]); return m
    def ruin():
        cx, cy = age3a.c; A = age3a.ang; M = lambda g: xf(g, (cx, cy, 0), (0, 0, A))
        def ex(b):
            b.add(M(box(.52, 1.12, [(.10, .30), (.12, .42), (0, .50), (-.05, .66), (.02, .80), (.08, .86), (.04, .94)], .22, 4, 3)), MAIN); P = [(1.30, -.30), (1.42, -.36), (1.58, -.34), (1.68, -.20), (1.72, 0), (1.68, .20), (1.58, .34), (1.42, .36), (1.30, .30), (1.26, 0), (1.30, -.30)]
            def cap(arc, *X): 
                g = lathe(P, segs=18, sub=1, arc=arc); q = bmesh.new(); q.from_mesh(g); bmesh.ops.holes_fill(q, edges=[e for e in q.edges if e.is_boundary], sides=20); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(g); q.free(); return xf(g, *X)
            b.add(M(cap((-1.25, 1.05), (0, 0, 2.62), (0, PI/2, 0))), MAIN); b.add(cap((.2, 1.5), (-.4, -1.9, .66), (0, 0, .3)), MAIN, 0.); [b.add(M(arcslab(q-.02, q+.40, .28, z1, R(-50), R(50), 12)), SECOND) for q, z1 in ((1.02, .66), (1.42, .50))]
        return gen_ruin('xt_age3a', age3a.tray, [([(.24, 0), (.29, .06), (.40, .5), (.35, .8)], .5, (.62, 1.66, .30), 16, (0, 0, 0), MAIN), ([(.24, 0), (.29, .06), (.40, .5), (.35, .8)], .42, (-1.66, -.62, .30), 16, (0, 0, 0), MAIN)], (1.65, 1.65), .32, ex, 11, 34)

# ================= 镇海坊：浪冠大樽 =================
class age3b:
    tray = staticmethod(lambda b: base_tray(b, 1.93, 1.93, .34, .55, floor=CLAY, rimw=.12))
    J = [(.90, .62), (1.02, .70), (1.12, 1.0), (1.12, 1.9), (1.20, 2.40), (1.34, 2.72)]
    def build():
        m = Bld('xt_age3b'); b = m.base; age3b.tray(b); r = prof(age3b.J)
        shallow(b, 1.78, 1.78, .34, .42, [(1.5, -1.5, .50), (1.5, 1.5, .50), (-1.5, -1.5, .50), (-1.5, 1.5, .50), (1.55, -.2, .30), (-1.6, .1, .32)], 2); stones(b, [(-.05, -1.45), (.05, -1.70), (-.32, -1.62)], .17, .33, .06, 3); body(b, age3b.J, 44, None, (0, 0, 0), (1.02, .22, 12), [(2.42, .34, 13)], seed=11); put(b, lathe([(0, .60), (.92, .62)], segs=24, sub=1), mat=CLAY)
        for z in (.98, 1.12, 1.96, 2.10): put(b, bead(r(z), z, .04, 28), mat=SECOND)
        for i in range(12): # 腹上浪纹贴花
            a = TAU*i/12; q = 1.15; P = [(-.24, 1.30), (-.10, 1.36), (.03, 1.52), (.14, 1.72), (.02, 1.80), (-.07, 1.70), (.0, 1.62)]; b.add(tube([(C(a+u/q)*q, S(a+u/q)*q, z) for u, z in P], [.025, .05, .05, .042, .034, .026, .015], segs=5, sub=2), SECOND)
        # 兽足
        for i in range(4): a = TAU*i/4+PI/4; put(b, tube([(.98, 0, 1.02), (1.26, 0, .92), (1.24, 0, .62), (1.36, 0, .40)], [.22, .24, .17, .20], segs=9, sub=2), (0, 0, 0), CLAY, 0., (0, 0, a)); [put(b, lathe([(0, -.05), (.06, 0), (.045, .09), (0, .12)], segs=6, sub=1), (0, 0, 0), SECOND, 0., (0, 0, 0)) if False else put(b, tube([(1.42, s, .44), (1.56, s*1.2, .42), (1.62, s*1.25, .35)], [.075, .06, .02], segs=6, sub=1), (0, 0, 0), SECOND, 0., (0, 0, a)) for s in (-.12, 0, .12)]
        # 浪冠：八道卷浪
        hook = petal([(1.22, 2.56), (1.36, 2.98), (1.56, 3.36), (1.80, 3.50), (1.98, 3.36), (1.97, 3.14), (1.84, 3.04), (1.74, 3.12)], .54, .30, .13, .08, 3, 2, .86, 1.25); sw = lambda g, k=.52: twist(g, k); sm0 = petal([(1.20, 2.60), (1.28, 2.92), (1.42, 3.16), (1.60, 3.18), (1.64, 3.06)], .32, .4, .08, .05, 4, 2, .8, 1.0); hook = sw(hook); sm = sw(sm0)
        for i in range(8):
            a = TAU*i/8; put(b, hook, (0, 0, 0), MAIN if i % 2 else SECOND, 1. if i % 2 == 0 else 0., (0, 0, a)); put(b, sm, (0, 0, 0), SECOND, 0., (0, 0, a+TAU/16))
            for y, q in ((-.17, .055), (0, .075), (.16, .05)): put(b, K.lathe([(0, -q), (q*.87, -q*.5), (q*.87, q*.5), (0, q)], segs=6, sub=1), (0, 0, 0), SECOND, 0., (0, 0, 0)) if False else b.add(xf(xf(K.lathe([(0, -q), (q*.87, -q*.5), (q*.87, q*.5), (0, q)], segs=6, sub=1), (1.97-abs(y)*.3, y, 3.20+abs(y)*.5)), rot=(0, 0, a+.40)), SECOND)      # 浪尖的沫
        put(b, lathe([(1.30, 2.70), (1.20, 2.74), (1.06, 2.50), (1.02, 2.34)], segs=36, sub=1), mat=SECOND)
        # 漩涡与镇海珠
        w = m.part('swirl', (0, 0, 2.50), 'base'); w.add(wet(rev([(1.10, 2.54), (.80, 2.48), (.50, 2.36), (.25, 2.20), (0, 2.12)], 30, 2, lambda a, t, q, z: (q, z+.03*S(3*a+q*7)), cap=False), .75), MAIN)
        for i in range(3):
            a0 = TAU*i/3; pts = [(C(a0+t*4.2)*lerp(1.02, .16, t), S(a0+t*4.2)*lerp(1.02, .16, t), float(np.interp(lerp(1.02, .16, t), [0, .25, .5, .8, 1.1], [2.12, 2.20, 2.36, 2.48, 2.54]))+.03) for t in [j/9 for j in range(10)]]; w.add(tube(pts, [.02]+[.045-.003*j for j in range(9)], segs=5, sub=2), SECOND)
        o = m.part('pearl', (0, 0, 3.55), 'base'); o.add(lathe([(0, 3.18), (.20, 3.25), (.34, 3.52), (.30, 3.78), (.12, 3.92), (0, 3.94)], segs=20, sub=2), SECOND); o.add(bead(.34, 3.55, .045, 20), MAIN, 1.); petals(o, 6, [(.05, 3.12), (.28, 3.18), (.42, 3.40)], .15, (0, 0, 0), MAIN, 1., th=.025); o.add(lathe([(.06, 3.90), (.05, 4.0), (.09, 4.06), (0, 4.24)], segs=8, sub=1), GOLD)
        # 四角水炮罐
        for i in range(4):
            a = TAU*i/4; x, y = C(a)*0, 0
        for i, (sx, sy) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
            x, y = sx*1.50, sy*1.50; a = math.atan2(sy, sx); put(b, rev([(.24, 0), (.27, .06), (.36, .40), (.34, .70), (.22, .90), (.20, 1.00), (.27, 1.08)], 20, 2, None, cap=False), (x, y, .34), MAIN if i % 2 else CLAY); put(b, lathe([(.26, 1.07), (.42, 1.06), (.44, 1.10), (.20, 1.24), (.07, 1.32), (.10, 1.42), (0, 1.48)], segs=20, sub=1), (x, y, .34), SECOND, 1.); put(b, tube([(.26, 0, .50), (.36, 0, .56), (.44, 0, .66)], [.11, .075, .085], segs=8, sub=1), (x, y, .34), SECOND, 0., (0, 0, a)) if False else None
            for d in ((a+R(45)), (a-R(45))): put(b, tube([(.28, 0, .48), (.37, 0, .54), (.42, 0, .62)], [.10, .07, .085], segs=7, sub=1), (x, y, .34), SECOND, 0., (0, 0, d))
        [put(b, post(x, y, .34, 1.35, .035, 5), mat=WOOD) for x, y in ((-.98, 1.74), (.92, 1.74))]; net(b, (-.98, 1.74, 1.33), (-.10, 1.74, 1.33), (-.05, 1.62, .42), (-1.0, 1.60, .42), 6, 5, .14)
        # 铁锚与链
        an = Vector((1.62, -.36, .34)); put(b, tube([(1.50, -.30, 1.42), (1.62, -.34, .80), (1.72, -.38, .42)], [.045, .055, .06], segs=6, sub=1), mat=IRON); put(b, tube([(1.68, -.78, .74), (1.76, -.62, .48), (1.74, -.38, .40), (1.74, -.12, .48), (1.62, .06, .74)], [.02, .06, .07, .06, .02], segs=6, sub=2), mat=IRON); put(b, beam((1.50, -.56, 1.26), (1.56, -.08, 1.26), .035, 5), mat=IRON)
        for i in range(7): q = Vector((1.48, -.28, 1.46)).lerp(Vector((1.16, .22, 2.04)), i/6)-Vector((0, 0, .22*S(PI*i/6))); put(b, lathe([(.05, -.015), (.075, 0), (.05, .015), (.035, 0), (.05, -.015)], segs=7, sub=1), q, IRON, 0., (PI/2*(i % 2)+.5, .5, .6))
        arch(b, 1.16, .52, .70, (0, 0, .40), R(-90), .3); steps(b, 0, .34, .5, 1, 0) if False else None; banner(b, (.72, -1.72, .34), 1.8, .66, .32, (-1, 0)); [put(b, bowl(.16, .13, 10), (-.55-.02*i, -1.66, .34+.07*i), (SECOND, MAIN)[i % 2]) for i in range(3)]; put(b, jar(.40, .19, 11), (-1.66, .12, .34), CLAY); ladder(b, (.18, 1.76, .34), (.12, 1.28, 2.6), .28, 9)
        m.clip('idle', 5., lambda t: dict(swirl=dict(rot=(0, 0, -TAU/3*t)), pearl=dict(loc=(0, 0, .07*S(TAU*t)), rot=(0, 0, TAU/6*t)))); m.sockets = dict(splash=[0, 0, 2.6], glow=[0, 0, 3.55]); return m
    def ruin():
        def ex(b):
            hook = petal([(0, 0), (.14, .39), (.30, .76), (.52, .94), (.68, .75), (.66, .66), (.56, .62)], .50, .28, .09, .07, 4, 3, .82, 1.1)
            for i, (x, y, a, rx) in enumerate(((1.0, -1.0, .4, -1.3), (-1.3, .9, 2.2, -1.2), (.4, 1.45, 4.0, -1.35))): put(b, hook, (x, y, .55), SECOND if i % 2 else MAIN, 1. if i == 1 else 0., (rx, 0, a))
            put(b, lathe([(0, 0), (.20, .07), (.34, .34), (.30, .60), (0, .76)], segs=16, sub=2), (.15, -.1, .72), SECOND, 0., (.5, .3, 0)); put(b, tube([(1.68, -.78, .54), (1.76, -.62, .44), (1.74, -.38, .40), (1.74, -.12, .44), (1.62, .06, .54)], [.02, .06, .07, .06, .02], segs=6, sub=2), mat=IRON)
        return gen_ruin('xt_age3b', age3b.tray, [(down(age3b.J), .85, (0, 0, .36), 38, (0, 0, 0), MAIN)]+[([(.24, 0), (.27, .06), (.36, .40), (.34, .70)], h, (x*1.5, y*1.5, .34), 15, (0, 0, 0), MAIN) for x, y, h in ((1, -1, .4), (1, 1, .5), (-1, -1, .3))], (1.6, 1.6), .34, ex, 12, 32)

# ================= 潮钟 =================
class bell:
    tray = staticmethod(lambda b: float_tray(b, .94, .94, .56, .36, (2, 2), m=4, e=3)); ang = R(-45)
    def build():
        m = Bld('xt_bell', True); b = m.base; bell.tray(b); A = bell.ang; M = lambda g: xf(g, (0, 0, 0), (0, 0, A)); u = Vector((-S(A), C(A), 0)); v = Vector((C(A), S(A), 0))
        put(b, lathe([(.66, .56), (.70, .60), (.60, .70), (.46, .74), (0, .75)], segs=28, sub=1), mat=MAIN); put(b, lathe([(.40, .742), (.34, .80), (.24, .80), (.2, .745)], segs=20, sub=1), mat=SECOND)
        # 提梁：两股泥条拧成的高拱
        P = [(0, -.84, .62), (0, -.90, 1.40), (0, -.78, 2.30), (0, -.42, 2.92), (0, 0, 3.10), (0, .42, 2.92), (0, .78, 2.30), (0, .90, 1.40), (0, .84, .62)]; b.add(M(tube(P, [.14, .10, .095, .095, .10, .095, .095, .10, .14], segs=9, sub=3)), MAIN)
        for sg in (1, -1): b.add(M(lathe([(.22, .56), (.24, .62), (.17, .74), (.13, .86)], segs=12, sub=1)) if False else xf(lathe([(.22, .56), (.24, .62), (.17, .76), (.12, .90)], segs=12, sub=1), u*sg*.84), SECOND); b.add(M(tube([(0, sg*.60, 2.72), (0, sg*.86, 2.92), (0, sg*1.02, 2.80), (0, sg*.94, 2.66)], [.075, .065, .045, .02], segs=6, sub=2)), SECOND)
        petals(b, 6, [(.06, 3.14), (.24, 3.14), (.34, 3.28)], .15, (0, 0, 0), SECOND, 1., A, th=.025); knob(b, 3.12, .13, .46, (0, 0), SECOND)
        # 钟
        k = m.part('bell', (0, 0, 2.94), 'base'); n = 8; J = [(.60, 1.24), (.56, 1.36), (.50, 1.70), (.47, 2.10), (.38, 2.40), (.20, 2.54), (0, 2.58)]
        k.add(rev(J, 40, 2, lambda a, t, r, z: (r*(1+.07*max(0, 1-(z-1.24)*3)), z+.06*max(0, 1-(z-1.24)*2.5)*C(n*a))), MAIN); pour(k, J, (0, 0, 0), drips(2.10, .34, 7, 4), MAIN, 1., 2.53, 40, None, .022, 4); k.add(bead(.505, 1.66, .03, 32), SECOND); k.add(bead(.475, 1.88, .025, 32), SECOND); k.add(rev([(.60, 1.24), (.645, 1.22), (.645, 1.27), (.58, 1.32)], 40, 1, lambda a, t, r, z: (r*1.04, z+.06*C(n*a)), cap=False), SECOND)
        k.add(tube([(0, -.10, 2.54), (0, -.12, 2.72), (0, 0, 2.86), (0, .12, 2.72), (0, .10, 2.54)], .04, segs=6, sub=2), SECOND) if False else k.add(M(tube([(0, -.12, 2.52), (0, -.14, 2.76), (0, 0, 2.98), (0, .14, 2.76), (0, .12, 2.52)], .042, segs=6, sub=2)), SECOND)
        for i in range(12): a = TAU*i/12; r_ = .492; k.add(rot_to(lathe([(.045, 0), (.03, .045), (0, .06)], segs=7, sub=1), (C(a), S(a), .1), (C(a)*r_, S(a)*r_, 1.77)), SECOND)
        c = v*.60+Vector((0, 0, 1.46)); k.add(rot_to(lathe([(.13, -.03), (.12, .03), (.07, .045), (0, .05)], segs=12, sub=1), v, v*.545+Vector((0, 0, 1.48))), GOLD)
        k.geo = [(xf(xf(g, (0, 0, -2.94)), (0, 0, 2.94), (0, 0, 0), (1.13, 1.13, 1.15)), mt, tm if not callable(tm) else 0.) for g, mt, tm in k.geo]
        shallow(b, .82, .82, .56, .24, [(.66, .66, .20), (-.66, -.60, .22), (.66, -.60, .16)], 1); b.add(wet(lathe([(.62, .748), (.30, .752), (0, .75)], segs=24, sub=1), .75), MAIN)
        # 撞木
        g = m.part('log', v*1.02+Vector((0, 0, 2.55)), 'base'); L0 = v*.70+Vector((0, 0, 1.48)); L1 = v*1.24+Vector((0, 0, 1.48)); g.add(tube([L0, L0.lerp(L1, .5), L1], [.075, .085, .08], segs=8, sub=1), WOOD); g.add(tube([L0+v*.03, L0+v*.10], .10, segs=8, sub=1), CLOTH, 1.); [g.add(beam(L0.lerp(L1, q)+Vector((0, 0, .06)), v*1.0+Vector((0, 0, 2.52)), .012, 4), CLOTH) for q in (.25, .85)]
        b.add(tube([Vector((0, 0, 3.02)), v*.5+Vector((0, 0, 2.98)), v*1.02+Vector((0, 0, 2.56))], [.055, .045, .035], segs=6, sub=2), WOOD)
        # 潮尺与浮标
        q = -v*1.02; b.add(xf(lathe([(.10, .56), (.11, .60), (.055, .68), (.05, 1.9), (.09, 1.98), (.0, 2.08)], segs=8, sub=1), q), SECOND); [b.add(xf(bead(.05, .84+.18*i, .018, 9), q), MAIN, 1. if i % 2 else 0.) for i in range(6)]; f = m.part('float', q+Vector((0, 0, 1.1)), 'base'); f.add(xf(lathe([(.055, -.09), (.13, -.03), (.13, .04), (.055, .10)], segs=11, sub=1), q+Vector((0, 0, 1.1))), MAIN, 1.)
        put(b, jar(.28, .13, 9), (.74, .10, .56), CLAY); put(b, meiping(.34, .10, 9), (-.10, -.76, .56), SECOND); [put(b, bowl(.09, .06, 8), (.30, .80, .56+.04*i), (SECOND, MAIN)[i % 2]) for i in range(3)]; lantern(b, u*.70+Vector((0, 0, 2.50)), .16, .08); lantern(b, -u*.70+Vector((0, 0, 2.50)), .16, .08)
        sw = lambda th: tuple(u*(th))        # 绕拱面内水平轴 u 摆
        def idle(t): a = TAU*t; return {'bell': dict(rot=sw(.035*S(a))), 'log': dict(rot=sw(.05*S(a+1))), 'float': dict(loc=(0, 0, .16*S(a)))}
        def rev_(t):
            s = t*2.4; bk = -.42*ease(seg(s, 0, .38)) if s < .38 else lerp(-.42, .13, seg(s, .38, .50)**2) if s < .50 else .13*math.exp(-(s-.5)*2.2)*C((s-.5)*7)*(1-seg(s, 2.0, 2.4)); q = 0 if s < .5 else .22*math.exp(-(s-.5)*1.5)*S((s-.5)*6.5)*(1-seg(s, 2.0, 2.4)); return {'log': dict(rot=sw(bk)), 'bell': dict(rot=sw(q)), 'float': dict(loc=(0, 0, .30*ease(seg(s, .5, .9))*(1-ease(seg(s, 1.6, 2.4)))))}
        m.clip('idle', 4., idle); m.clip('reveal', 2.4, rev_, False, {'hit': .5}); m.clips_with_float(); m.sockets = dict(sound=[0, 0, 1.8]); return m
    def ruin():
        def ex(b):
            put(b, tube([(0, -.84, .56), (0, -.90, 1.0), (0, -.84, 1.42)], [.14, .10, .09], segs=9, sub=3), (0, 0, 0), MAIN, 0., (0, 0, bell.ang)); put(b, tube([(0, .84, .56), (0, .88, .8), (0, .87, .98)], [.14, .10, .10], segs=9, sub=3), (0, 0, 0), MAIN, 0., (0, 0, bell.ang))
            for g, q in broken([(.62, 0), (.56, .12), (.50, .46), (.47, .86), (.38, 1.16), (.25, 1.28)], 1.05, 24, 2, .06, 6, .3): put(b, g, (-.12, .35, 1.02), q, 0., (R(98), 0, R(20)))
        return gen_ruin('xt_bell', bell.tray, [([(.66, 0), (.70, .05), (.60, .14), (.46, .18)], .12, (0, 0, .56), 22, (0, 0, 0), MAIN)], (.75, .75), .56, ex, 13, 15)
B = {k: globals()[k] for k in ('house', 'depot', 'barracks', 'works', 'lab', 'tower', 'age2a', 'age2b', 'age3a', 'age3b', 'bell')}
