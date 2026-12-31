from nylib import *
from n1_main import bvh_of, down, rot_shell, rope
from n2_low import D, on, sticks, basket, hang_over, slab_wood, pad, coilarch
def terr(R, z0, z1, seed, cx=0., cy=0., segs=56, groove=.04, sq=1., inn=.86, wz=.10):
    """一层塘埂连外坡：外坡手抹，内沿留出水面。R(a)"""
    Rf = R if callable(R) else (lambda a: R*(1+.05*S(2*a+seed)+.035*S(3*a+2*seed)+.02*S(7*a+seed))); A = np.linspace(0, TAU, segs, endpoint=False); P = []; H = z1-z0
    for r, h in ((1.03, -.03), (1.02, .12), (.985, .45), (.95, .80), (.925, 1.0), (.90, 1.04), (.875, 1.0), (inn, .72), (inn-.01, .3)):
        row = []
        for a in A: f = max(0, C(19*a+1.3*S(3*a+seed)))**2*S(PI*min(1, max(0, h)/1.02)); q = Rf(a)*(r-.55*groove*f); x, y = cx+q*C(a), cy+q*S(a)*sq; row.append((x, y, z0+H*h+(.035*n1((x, y, h), 1.6, seed)+wz*.25*S(3*a+seed)+wz*.2*S(5*a))*(h > .3)))
        P.append(row)
    return upright(grid(np.array(P), True)), (lambda s: (cx+Rf(TAU*s)*inn*1.01*C(TAU*s), cy+Rf(TAU*s)*inn*1.01*S(TAU*s)*sq))
def fall(b, pts, w=.22, mat=SECOND, n=9, seed=0):
    """从上一层豁口淌下来的泥水：一层贴着塘壁的稀泥，竖着几道流痕，越往下越宽，落处摊开。"""
    p = [np.array(q, float) for q in pts]; f = spline(pts); d = p[-1]-p[0]; s_ = np.array([-d[1], d[0], 0]); s_ /= np.linalg.norm(s_)+1e-9; o = np.array([d[0], d[1], 0]); o /= np.linalg.norm(o)+1e-9; P = []
    for j, t in enumerate(np.linspace(0, 1, 13)):
        q = np.array(f(min(.999, t))); ww = w*(.62+.55*t+.30*max(0, t-.8)*5); P.append([q+s_*ww*k*(1+.05*S(j*1.7+k*4))+(o*.6+np.array([0, 0, .5]))*(.055*(1-abs(k)**4)+.016*S(k*9+seed)-.045*(abs(k) > .98)) for k in np.linspace(-1, 1, n)])
    b.add(upright(grid(np.array(P), False)), mat, 0, .40, 1.2); e = p[-1]; b.add(xf(lathe([(w*1.6, -.01), (w*1.35, .018), (w*.7, .028), (0, .03)], 16, 1, wobble=.08, seed=seed), tuple(e)), mat, 0, .42, 1.2)
# ───────────── 养水塘 4x4 ─────────────
@reg
def ny_age2a():
    m = ready('ny_age2a'); b = m.part('base'); L = ((1.90, 0., .48, .0, .0, .955, 3), (1.30, .30, .92, -.40, .38, .90, 6), (.78, .78, 1.42, -.72, .74, .86, 9)); zs = []
    for k, (r, z0, z1, cx, cy, inn, sd) in enumerate(L):
        R = (lambda a, r=r, sd=sd: r*(1+.10*S(2*a+sd)+.065*S(3*a+2*sd)+.02*S(7*a))) if k else (lambda a: 1.98/max(abs(C(a))**3.4+abs(S(a))**3.4, .2)**(1/3.4)*(1+.012*S(5*a)+.01*S(9*a))*.985); g_, p_ = terr(R, z0, z1, sd, cx, cy, 64-8*k, .06, 1., inn-.05); b.add(g_, dry(g_, -.04, .8, 1.7, sd, .6), 0, .04); zp = z1-.13; pond(b, p_, zp, 0, SECOND, 46-6*k, (0, .5, .8, 1.), sd, (cx, cy)); zs.append(zp)
    # 泥条压边，三层豁口落水
    for k, (r, cx, cy, sd) in enumerate(((1.30*.925, -.40, .38, 6), (.78*.925, -.72, .74, 9))): b.add(coilwall(lambda s, r=r, cx=cx, cy=cy, sd=sd: (cx+r*(1+.10*S(2*TAU*s+sd)+.065*S(3*TAU*s+2*sd)+.02*S(7*TAU*s))*C(TAU*s), cy+r*(1+.10*S(2*TAU*s+sd)+.065*S(3*TAU*s+2*sd)+.02*S(7*TAU*s))*S(TAU*s)), 1, .075, segs=48, seed=sd, z0=L[k+1][2]-.02), MAIN)
    def edge(k, a): r, z0, z1, cx, cy, inn, sd = L[k]; q = r*(1+.10*S(2*a+sd)+.065*S(3*a+2*sd)+.02*S(7*a)); return cx, cy, q, z1
    fp = []
    for k, a in ((2, -.95), (1, -.55), (1, -1.75)):
        cx, cy, q, z1 = edge(k, a); f_ = lambda rr_, z_: (cx+q*rr_*C(a), cy+q*rr_*S(a), z_); fall(b, [f_(.80, zs[k]+.02), f_(.90, z1+.06), f_(1.0, z1-.08), f_(1.035, (z1+zs[k-1])/2), f_(1.06, zs[k-1]+.10), f_(1.12, zs[k-1]+.02)], .17 if k == 2 else (.20 if a > -1 else .12), seed=k); fp.append(f_(1.16, zs[k-1]))
    fall(b, [(1.36, -1.50, zs[0]+.03), (1.46, -1.60, .55), (1.58, -1.70, .34), (1.68, -1.78, .16), (1.78, -1.86, .03)], .18, seed=5)
    ripple(b, *fp[0], .26, seg=(-2.4, .9)); ripple(b, *fp[1], .32, seg=(-2., 1.2)); ripple(b, *fp[1], .46, seg=(-1.8, 1.0)); ripple(b, *fp[2], .24)
    # 荷叶状的苇：大叶子撑在水面上，一半染成部族的颜色
    g = rng_(6); lv = m.part('leaves', (0, 0, zs[0]), 'base'); 
    def leaf(p, x, y, z, r, h, a, t): p.add(tube([(x, y, z-.05), (x+.02, y, z+h)], .022, 4, 1), WOOD); q = lathe([(r, .05), (r*.80, .035), (r*.45, -.015), (0, -.045)], 14, 1, wobble=.05, seed=int(r*1000)); [setattr(v, 'co', v.co+Vector((0, 0, .05*S(5*math.atan2(v.co.y, v.co.x))*(v.co.xy.length/r)**2))) for v in q.vertices]; p.add(xf(q, (x+.02, y, z+h+.02), (g.uniform(-.22, .22), g.uniform(-.22, .22), a)), CLOTH, t, 0, 1.08)
    for i, (x, y, r, h, t) in enumerate(((1.42, .30, .30, .42, 1), (1.18, .78, .25, .28, 0), (1.52, .90, .27, .55, 1), (-.62, -1.32, .29, .40, 1), (-1.05, -1.46, .24, .26, 0), (-.18, -1.52, .25, .30, 1), (-1.45, -1.16, .27, .50, 1), (.55, 1.55, .24, .30, 1))): leaf(lv, x, y, zs[0], r, h, i, float(t))
    for i, (x, y, r, h, t) in enumerate(((.62, .42, .24, .34, 1), (-1.00, -.34, .24, .30, 1), (.50, .86, .20, .22, 0), (-.52, -.52, .20, .20, 0))): leaf(lv, x, y, zs[1], r, h, i, float(t))
    for i, (x, y, r, a, t) in enumerate(((1.50, -.42, .20, 0, 1), (1.16, -.10, .16, 2, 0), (-1.55, -.42, .19, 1, 0), (.10, -1.30, .18, 3, 0), (-1.62, .35, .2, 2, 1))): b.add(xf(pad(r), (x, y, zs[0]+.02), (0, 0, a)), CLOTH, float(t))
    # 塘顶一大丛苇，中间立着半人高的无脸守塘人，手捧水瓢
    p_ = person(1.12, 61, 'reach', .16, tris=900); b.add(xf(p_, (-.72, .72, zs[2]-.20), (0, 0, D(-52))), dry(p_, .55, .5, 3, 2, .5), 0, .0); b.add(xf(lathe([(.10, 0), (.17, .10), (.19, .12), (.12, .05), (0, .03)], 12, 1), (-.46, .40, zs[2]+.36)), SECOND)
    r1 = m.part('reedA', (-.95, 1.10, zs[2]), 'base'); reeds(r1, -.98, 1.06, zs[2], 18, 1.45, .22, 3, .4, CLOTH, .3, .05); r2 = m.part('reedB', (1.55, 1.55, zs[0]), 'base'); reeds(r2, 1.52, 1.52, zs[0], 15, 1.25, .20, 5, .4, CLOTH, .3, .05); r3 = m.part('reedC', (-1.62, -1.62, .3), 'base'); reeds(r3, -1.66, -1.62, zs[0], 11, 1.0, .16, 8, .4, CLOTH, .3, .05)
    b.add(slab_wood(.95, .30, zs[0]+.16, (0, 0), 2, 3).copy() if 0 else xf(slab_wood(1.0, .32, 0, (0, 0), 2, 3), (1.62, -.95, zs[0]+.20), (0, 0, .15)), WOOD); f1 = flag(m, b, -1.72, 1.62, .35, 2.0, .62, .50, D(-30), 4); sh = bvh_of([terr(lambda a: 1.98/max(abs(C(a))**3.4+abs(S(a))**3.4, .2)**(1/3.4)*.985, 0, .5, 3)[0]]); on(b, sh, g, 26, lambda g: (lambda a: ((1.92*C(a)*1.05, 1.92*S(a)*1.05, 5), (0, 0, -1)))(g.uniform(0, TAU)), 4, (.06, .11))
    bu = Bubbles(m, 'base', [(1.15, -.55, zs[0], .11), (-.25, -1.18, zs[0], .09), (.05, .10, zs[1], .09)], seed=7)
    m.anchors = {'smoke': [(.3, -.3, zs[1]+.1)], 'splash': [(.75, -.8, zs[0])], 'flag': [(-1.72, 1.62, 2.2)]}
    def idle(t): d = dict(reedA=sway(t, .05), reedB=sway(t, .05, 2), reedC=sway(t, .06, 4), flag=fl(t), leaves=dict(loc=(.02*S(TAU*t), .015*S(TAU*t+1), .012*S(TAU*2*t)))); d.update(bu(t)); return d
    m.clip('idle', 5., idle); return m
# ───────────── 暗渠 4x4 ─────────────
@reg
def ny_age2b():
    m = ready('ny_age2b'); b = m.part('base'); az = D(-55); d = Vector((C(az), S(az), 0)); M = Matrix.Translation((-.34, .42, 0)) @ Euler((0, 0, az)).to_matrix().to_4x4()
    # 大泥丘，正面被渠口切开
    sq_ = lambda a: 1.97/max(abs(C(a))**3.2+abs(S(a))**3.2, .2)**(1/3.2)*(1+.015*S(5*a)+.01*S(9*a)); fl_ = heap(sq_, [(1.0, -.03), (.985, .06), (.94, .15), (.84, .20), (.5, .21), (.1, .21)], 56, 3, .035, 23); b.add(fl_, dry(fl_, -.02, .6, 1.5, 4, .3), 0, .05)
    H = [xf(lathe([(1.42, 0), (1.38, .30), (1.20, .85), (.98, 1.35), (.66, 1.78), (.30, 1.98), (0, 2.0)], 26, 2, wobble=.05, seed=4), (-.22, 0, .1), (0, 0, 0), (.95, 1.08, 1)), tilt(slab((1.3, 1.95, 1.75), .1), Matrix.Translation((.55, 0, .92)))]; q = clay(H, .075, 5, 4200, 5, .06, 1.2, .32, .05, [((.3, 1, .2), 2.2, .06)])
    for v in q.vertices:   # 掏渠道
        l = v.co; w = .56; h = 1.28; e = (abs(l.y)/w)**3+(max(0, l.z-.1)/h)**3
        if e < 1 and l.x > .1: v.co.x = min(l.x, .10+.35*e)
    hd = tilt(q, M); b.add(hd, dry(hd, -.05, .8, 1.5, 6, .65), 0, .04); bv = bvh_of([hd])
    b.add(tilt(recalc(mesh([(.62, .58*C(a), .12+1.28*max(0, S(a))**.75) for a in np.linspace(0, PI, 13)], [tuple(range(13))])), M), IRON, 0, .2, .10)
    b.add(tilt(coilarch(.60, 1.30, 1.30, .13, 4, 3, .10), M), MAIN, 0, .02)
    # 旧船板钉的渠口：竖板、横梁、半提的闸
    for sg in (-1, 1):
        b.add(tilt(drift([(1.42, sg*1.02, .05), (1.46, sg*.98, 1.98)], .12, 5+sg), M), WOOD); [b.add(tilt(xf(slab((.07, .24, 1.05+.12*S(i*3+sg)), .015), (1.34+.03*i, sg*(1.02+.23*i), .60), (.03*sg, .05*S(i+sg), 0)), M), WOOD, 0, 0, 1-.1*(i % 2)) for i in range(1, 4)]
    b.add(tilt(drift([(1.46, -1.30, 1.80), (1.50, 0, 1.92), (1.46, 1.30, 1.84)], .125, 9), M), WOOD); b.add(tilt(drift([(1.40, -1.12, 2.04), (1.42, 1.16, 2.02)], .075, 10), M), WOOD)
    gt = m.part('gate', tuple(M @ Vector((1.40, 0, 1.4))), 'base'); [gt.add(tilt(xf(slab((.05, .25, .62+.05*(i % 2)), .012), (1.40, -.39+.26*i, 1.40), (0, 0, 0)), M), WOOD, 0, 0, .9+.12*(i % 2)) for i in range(4)]; [gt.add(tilt(xf(slab((.05, 1.06, .09), .012), (1.445, 0, z_)), M), WOOD) for z_ in (1.22, 1.58)]; [gt.add(tilt(tube([(1.42, y, 1.70), (1.42, y, 2.02)], .025, 4, 1), M), CLOTH) for y in (-.32, .32)]
    # 渠水：黑洞里出来的一道水，流到坪前的浅塘
    C0 = [(.55, .30), (1.2, .29), (1.7, .28), (2.1, .27)]; P = [[tuple(M @ Vector((x, y*(.52+.06*S(x*4)), z_))) for y in np.linspace(-1, 1, 5)] for x, z_ in C0]; b.add(upright(grid(np.array(P), False)), SECOND, 0, .44, 1.15); c_ = M @ Vector((1.95, 0, 0)); lp = loop(.80, .62, 2.1, c_.x-.05, c_.y+.0, .3, .05, 4); pond(b, lp, .285, 0, SECOND, 36, seed=4)
    b.add(coilwall(lp, 1, .11, segs=48, seed=6, z0=.17, slump=lambda s: 1.-.75*math.exp(-((((TAU*s+.3)-(az+PI)+PI) % TAU-PI)/.55)**2)), MAIN)
    for sg in (-1, 1): b.add(coilwall(lambda s, sg=sg: tuple((M @ Vector((lerp(1.30, 1.72, s), sg*(.68+.10*s), 0))).xy), 2, .10, segs=8, closed=False, seed=8+sg, z0=.17), MAIN)
    for i in range(5): u = i/4; q0 = M @ Vector((1.62+.02*S(i), lerp(-.80, .80, u), .50)); 
    b.add(tilt(xf(slab_wood(1.9, .36, 0, (0, 0), 2, 6), (1.60, 0, .47), (0, 0, PI/2)), M), WOOD)
    # 丘背：压着两大领染席，长苇，插浮木
    def cov(x0, x1, y0, y1, sd, st):
        def f(u, v): p = M @ Vector((lerp(x0, x1, v), lerp(y0, y1, u)+.06*S(v*6+sd), 0)); return (p.x, p.y, (down(bv, p.x, p.y, 9, .3))+.02)
        drape(b, f, 7, 11, .06, 1., .014, sd, tfn=lambda u, v: 0. if any(a < v < b_ for a, b_ in st) else 1.)
    cov(.55, -1.20, .30, 1.02, 3, ((.30, .40), (.62, .72))); cov(.60, -.95, -1.10, -.46, 5, ((.34, .46),))
    for x, y, h, sd in ((-.35, -.10, .8, 3), (-.62, .12, 1.0, 4)): p = M @ Vector((x, y, 0)); b.add(drift([(p.x, p.y, 1.75), (p.x-.12*(sd-3.4), p.y+.10, 1.95+h)], .07, sd), WOOD); rags(b, p.x-.12*(sd-3.4), p.y+.10, 1.85+h, 4, .40, sd, .075) if sd == 4 else None
    r1 = m.part('reedA', (-1.62, 1.55, .2), 'base'); reeds(r1, -1.60, 1.55, .18, 15, 1.45, .20, 3); r2 = m.part('reedB', (1.62, .92, .2), 'base'); reeds(r2, 1.62, .95, .18, 13, 1.2, .20, 5); p = M @ Vector((-.15, .15, 0)); r3 = m.part('reedC', (p.x, p.y, 2.0), 'base'); reeds(r3, p.x+.1, p.y-.1, down(bv, p.x+.1, p.y-.1)-.04, 13, .75, .22, 7, .2)
    on(b, bv, rng_(6), 34, lambda g: (tuple(M @ Vector((g.normal(.6, .25), g.choice((-1, 1))*g.uniform(1.0, 1.5), 5))), (0, 0, -1)), 3, (.07, .13)); basket(b, -1.55, -.95, .19, .2, .24, CLAY, 3); b.add(xf(person(1.0, 71, 'one', .16), (-1.12, -1.40, .19), (0, 0, D(-10))), MAIN); shells(b, spread(14, .26, 3, (-.62, -1.62), .2), 6, (.06, .11)); f1 = flag(m, b, 1.66, -.20, .15, 1.9, .56, .44, D(80), 5); f2 = flag(m, b, -.72, -1.10, .15, 1.7, .5, .40, D(200), 7, 'flag2')
    bu = Bubbles(m, 'base', [(c_.x+.35, c_.y+.1, .285, .11), (c_.x-.45, c_.y-.12, .285, .09), (*(M @ Vector((1.0, .15, 0))).xy, .29, .10)], seed=9); ripple(b, c_.x, c_.y-.05, .285, .30); ripple(b, c_.x, c_.y-.05, .285, .46, seg=(-2.6, .4))
    m.anchors = {'smoke': [tuple(M @ Vector((1.2, 0, .6)))], 'splash': [(c_.x, c_.y, .3)]}
    def idle(t): d = dict(gate=dict(loc=(0, 0, .035*S(TAU*t)), rot=(.01*S(TAU*2*t), 0, 0)), reedA=sway(t, .05), reedB=sway(t, .05, 2), reedC=sway(t, .06, 4), flag=fl(t), flag2=fl(t, 1, 2)); d.update(bu(t)); return d
    m.clip('idle', 5., idle); return m
# ───────────── 淤田 4x4 ─────────────
def hand(h=1.9, seed=3, open_=.5, tris=2400, fist=False):
    """从地里伸出来的泥手：腕、掌、四指一拇。掌心朝 +X。"""
    k = h/1.9; M = [lathe([(.40, -.1), (.34, .2), (.27, .55), (.26, .78)], 12, 2, wobble=.05, seed=seed), ball(.36, (.02, 0, 1.02), (.62, 1.06, 1.0), 12)]
    for i, (y, l) in enumerate(((-.27, .56), (-.09, .70), (.10, .66), (.27, .50))): c = open_*(.35+.12*S(i*2+seed)); M.append(tube([(.0, y, 1.20), (.02+c*.25, y*1.20, 1.20+l*.45), (.05+c*.95, y*1.32, 1.20+l*(.95-c*.25))], [.125, .11, .085], 8, 3)); M.append(ball(.092, (.05+c*.95, y*1.32, 1.20+l*(.95-c*.25)), n=8))
    M.append(tube([(.06, .26, .88), (.20, .50, 1.06), (.32, .56, 1.30)], [.14, .125, .10], 8, 3)); M = [xf(q, scale=k) for q in M]; return clay(M, .042*max(.7, k**.7), 3, tris, seed, .018*k, 2.4, .26*k, .022*k)
R3b = lambda a: 1.46*(1+.10*S(2*a+2.6)+.07*S(3*a+.4)+.03*S(5*a))
R3c = lambda a: 1.0*(1+.12*S(2*a+1.2)+.08*S(3*a+2)+.03*S(5*a))
def face(r=.5, seed=3):
    """半埋的泥脸：眉、颊、鼻梁按得出来，眼口都没有开。朝 +Z，额在 +X。"""
    q = clay([ball(r, (0, 0, 0), (1.12, .80, .50), 18), tube([(r*.42, 0, r*.42), (r*.12, 0, r*.58), (-r*.10, 0, r*.66)], [r*.10, r*.13, r*.17], 8, 2), tube([(r*.36, -r*.46, r*.28), (r*.46, 0, r*.46), (r*.36, r*.46, r*.28)], r*.14, 7, 2), tube([(-r*.44, -r*.22, r*.36), (-r*.46, 0, r*.43), (-r*.44, r*.22, r*.36)], r*.085, 6, 2)]+[ball(r*.22, (-r*.10, sg*r*.42, r*.24), n=8) for sg in (-1, 1)], r*.062, 2, 1300, seed, r*.02, 3)
    for v in q.vertices:
        for sg in (-1, 1): e = math.hypot((v.co.x-r*.17)/(r*.17), (v.co.y-sg*r*.31)/(r*.21)); v.co.z -= r*.17*math.exp(-e*e)*(v.co.z > 0)
    return q
@reg
def ny_age3a():
    m = ready('ny_age3a'); b = m.part('base')
    sq_ = lambda a: 1.97/max(abs(C(a))**3.4+abs(S(a))**3.4, .2)**(1/3.4)*(1+.012*S(5*a)+.01*S(9*a))
    # 层层淤起的田：四级台，每级都是一道塌软的泥唇，里面一垄垄
    L = ((sq_, 0, .42, 0, 0, 3), (R3b, .30, .80, -.26, .28, 5), (R3c, .70, 1.16, -.46, .50, 7)); hz = []
    for k, (R, z0, z1, cx, cy, sd) in enumerate(L):
        g_, p_ = terr(R, z0, z1, sd, cx, cy, 64-8*k, .065, 1., .87); b.add(g_, dry(g_, .02, .8, 1.6, sd, .6), 0, .04); zf = z1-.10; hz.append(zf); A = [p_(s) for s in np.linspace(0, 1, 48, endpoint=False)]; P = []
        for q in (1., .90, .80, .70, .60, .50, .40, .30, .20, .08): P.append([(cx+(x-cx)*q, cy+(y-cy)*q, zf+(.055 if round(q*10) % 2 == 0 else -.045)*(1+.3*S(6*TAU*i/48+q*9))*(q < 1)) for i, (x, y) in enumerate(A)])
        b.add(upright(grid(np.array(P), True, cap1=True)), CLAY if k != 1 else MAIN, 0, .06, 1.05)
        # 垄沟里的积水
        for (a0, a1, q) in (((-2.2, -1.1, .90), (-.6, .5, .90)) if k == 0 else ((-1.9, -.9, .90), (-.4, .6, .90))): b.add(upright(grid(np.array([[(cx+(p_(a/TAU)[0]-cx)*(q+w), cy+(p_(a/TAU)[1]-cy)*(q+w), zf+.012) for a in np.linspace(a0, a1, 14)] for w in (-.045, .045)]), False)), SECOND, 0, .44, 1.2)
    # 田里半埋的手与脸：一只大手举向天，手里攥着染席
    hM = Matrix.Translation((-.62, .66, .86)) @ Euler((0, .06, D(-58))).to_matrix().to_4x4() @ Matrix.Scale(1.22, 4); q = tilt(hand(1.9, 3, .55, 2800), hM); hp = m.part('hand', (-.62, .66, .9), 'base'); hp.add(q, dry(q, .16, .75, 1.6, 4, .4, (1.0, 3.2)), 0, .0); wr = [tuple(hM @ Vector((.33*C(a), .33*S(a), .60+.03*S(2*a)))) for a in np.linspace(0, TAU, 16)]; hp.add(tube(wr, .075, 6, 1), CLOTH, 1.); w0 = hM @ Vector((0, 0, .60)); rags(hp, w0.x, w0.y, w0.z+.02, 7, .62, 5, .36, 1., .10)
    b.add(tilt(heap(.72, [(1.0, 0), (.9, .10), (.65, .24), (.45, .30)], 24, 4, .04, 11, .03), Matrix.Translation((-.62, .66, hz[2]-.02))), MAIN, 0, .03)
    for i, (x, y, z_, rz, ry, r) in enumerate(((.34, -.66, hz[1]+.06, 2.2, .55, .50), (1.36, .55, hz[0]+.08, 2.6, .60, .44), (-1.18, -1.42, hz[0]+.08, 1.35, .60, .44))): q = tilt(face(r, 3+i), Matrix.Translation((x, y, z_)) @ Euler((0, 0, rz)).to_matrix().to_4x4() @ Euler((0, -ry, 0)).to_matrix().to_4x4()); b.add(q, dry(q, .95, .4, 2, 3+i, .2), 0, .0)
    for i, (x, y, z_, rz, h, o) in enumerate(((1.42, -.72, hz[0], -.6, .92, .7), (-.15, -1.52, hz[0], -1.5, .80, .5), (.62, 1.50, hz[0], .4, .78, .8), (.52, .22, hz[1], -.6, .72, .6), (-1.32, -.48, hz[1], -2.2, .66, .6))): q = xf(hand(h, 7+i, o, 950), (x, y, z_-.05), (0, .15, rz)); b.add(q, dry(q, .55, .6, 2.4, i, .3, (z_-.1, z_+h*.8)), 0, .02)
    # 田埂的染席、苇、旗、板
    hang_over(b, lambda s: (-.26+R3b(TAU*s)*.90*C(TAU*s), .28+R3b(TAU*s)*.90*S(TAU*s)), .84, .42, 4, .70, .80, 7, .20, -.14, lambda u, v: 0. if .40 < u < .56 else 1., (-.26, .28)); hang_over(b, lambda s: (-.46+R3c(TAU*s)*.90*C(TAU*s), .50+R3c(TAU*s)*.90*S(TAU*s)), 1.20, .40, 6, .92, 1.04, 6, .18, -.14, lambda u, v: 0. if .40 < v < .54 else 1., (-.46, .50))
    r1 = m.part('reedA', (-1.62, 1.62, .4), 'base'); reeds(r1, -1.62, 1.62, .36, 15, 1.4, .20, 3); r2 = m.part('reedB', (1.62, -1.55, .4), 'base'); reeds(r2, 1.62, -1.58, .34, 13, 1.15, .18, 5); r3 = m.part('reedC', (1.0, .5, .7), 'base'); reeds(r3, .92, .72, hz[1]-.02, 10, .85, .14, 7); sticks(b, [((1.72, 1.45, .3), (1.80, 1.52, 1.35)), ((-1.72, -.10, .3), (-1.86, -.12, 1.2))], 3, .07); f1 = flag(m, b, .98, -1.76, .3, 1.75, .56, .46, D(15), 4)
    sh = bvh_of([terr(sq_, 0, .42, 3)[0]]); on(b, sh, rng_(3), 22, lambda g: (lambda a: ((sq_(a)*.95*C(a), sq_(a)*.95*S(a), 5), (0, 0, -1)))(g.uniform(0, TAU)), 4, (.06, .11))
    m.anchors = {'smoke': [(.2, -.3, 1.0)]}
    m.clip('idle', 5., lambda t: dict(hand=dict(rot=(.018*S(TAU*t), .022*S(TAU*t+1), .03*S(TAU*t+2))), reedA=sway(t, .05), reedB=sway(t, .05, 2), reedC=sway(t, .05, 3), flag=fl(t))); return m
# ───────────── 沉渊口 4x4 ─────────────
@reg
def ny_age3b():
    m = ready('ny_age3b'); b = m.part('base'); sq_ = lambda a: 1.98/max(abs(C(a))**3.6+abs(S(a))**3.6, .2)**(1/3.6)*(1+.012*S(5*a)+.01*S(9*a)); Rr = 1.56; rng = rng_(3)
    # 外坡与翻卷的坑沿
    A = np.linspace(0, TAU, 72, endpoint=False); P = []
    for u, z in ((0, -.03), (.03, .10), (.12, .34), (.26, .62), (.45, .84), (.68, .95), (.88, .93), (1.0, .82)):
        row = []
        for a in A: f = max(0, C(23*a+4*u+1.2*S(3*a)))**2*S(PI*min(1, u*1.1+.05)); r = lerp(sq_(a), Rr*(1+.03*S(3*a)), u)-.05*f; row.append((r*C(a), r*S(a), z*(1+.10*S(2*a+1)+.05*S(7*a+u*3))+.03*n1((r*C(a), r*S(a), z), 1.8, 2)*(z > .05)))
        P.append(row)
    o = upright(grid(np.array(P), True)); b.add(o, dry(o, -.02, .8, 1.6, 3, .6), 0, .04)
    # 漩涡：对数螺旋的泥臂绕着往下沉，越近中心越陡，正中一口黑洞
    sw = m.part('swirl', (0, 0, .5), 'base'); N = 100; Rn = 17; arms = 5
    def zf(r): t = r/(Rr*1.03); return -.22+1.06*t**.62 if t > 0 else -.22
    P = []; mid = []
    for j in range(Rn):
        t = 1.0*(.15**(j/(Rn-1))); r = Rr*1.03*t; row = []
        for a_ in np.linspace(0, TAU, N, endpoint=False): a = a_-2.1*math.log(t+.05); ph = arms*a_; w = (.5+.5*S(ph)); w = w**1.6; row.append((r*C(a), r*S(a), zf(r)+(w-.4)*.20*min(1, (1-t)*6+.08)*min(1, t*3.2)))
        P.append(row)
    P = np.array(P); q = upright(grid(P, True)); V = np.array([v.co for v in q.vertices]); 
    def mt(c):   # 沟里是浅色的稀泥，臂脊是深泥
        r = math.hypot(c.x, c.y); t = r/(Rr*1.03); a = math.atan2(c.y, c.x); return clip01((.42-(.5+.5*S(arms*(a+2.1*math.log(t+.05))))**1.6)*7+.5)*(1 if t < .97 else 0)
    sw.add(q, mt, 0, .26, 1.1); b.add(lathe([(Rr*.20, .22), (Rr*.12, -.0), (0, -.02)][::-1], 20, 1), IRON, 0, .2, .10); b.add(lathe([(0, .055), (Rr*.17, .06)], 20, 1), IRON, 0, .2, .05)
    for i in range(7): a = rng.uniform(0, TAU); t = rng.uniform(.38, .85); r = Rr*t; c_ = zf(r)+.10; sw.add(xf(drift([(-.22, 0, 0), (.24, .05, .02)], .045, i, 5, .03, False), (r*C(a), r*S(a), c_), (rng.uniform(-.2, .2), .25, a+PI/2+.45)) if i % 2 else xf(shell(.12), (r*C(a), r*S(a), c_), (.2, .3, a)), WOOD if i % 2 else SECOND, 0, .05, 1.1)
    # 四角浮木大桩，朝外斜立，苇绳横牵，挂着染席
    tops = []
    for i, (sx, sy, h) in enumerate(((1, -1, 2.35), (1, 1, 2.75), (-1, 1, 3.05), (-1, -1, 2.55))):
        x, y = sx*1.46, sy*1.46; t = (sx*1.70, sy*1.70, h); b.add(drift([(x, y, .1), (x*1.03+.04, y*1.02, h*.4), (x*1.10-.03, y*1.10, h*.72), t], .20, 21+i, 9, .13), WOOD); b.add(xf(join([tube([(0, 0, -.05), (l_*.45*C(q_), l_*.45*S(q_), l_*.5), (l_*.55*C(q_), l_*.55*S(q_), l_)], [.095, .07, .035], 6, 1) for q_, l_ in ((i*1.7, .50), (i*1.7+2.4, .26))]), (t[0], t[1], t[2]-.05)), WOOD); tops.append(np.array(t)); hp_ = heap(.50, [(1.22, -.36), (1.08, -.20), (.92, .02), (.74, .20), (.50, .34), (.3, .38)], 22, i, .03, 9, .03); b.add(xf(hp_, (x*1.02, y*1.02, .34)), MAIN, 0, .04)
        for z_ in (h*.55, h*.62): b.add(tube([(x*1.06+.20*C(q_), y*1.06+.20*S(q_), z_+.03*S(q_)) for q_ in np.linspace(0, TAU, 11)], .035, 5, 1), CLOTH)
        for k in range(3):   # 每桩一领长幡，贴着桩垂下
            pass
        a = math.atan2(-1, .15*sx)
        fn = lambda u, v, x=x, y=y, h=h, a=a, i=i: (x*1.08+.20*C(a)+(u-.5)*.66*-S(a)+.05*C(a)*S(v*4+i), y*1.08+.20*S(a)+(u-.5)*.66*C(a)+.05*S(a)*S(v*4+i), h*.88-v*(1.05+.10*S(u*7+i)))
        p_ = m.part(f'ban{i}', (x*1.08, y*1.08, h*.88), 'base'); drape(p_, fn, 5, 8, .02, 1., .012, i, tfn=lambda u, v: 0. if .60 < v < .72 else 1.); p_.add(tube([(x*1.08+.22*C(a)+s_*.40*-S(a), y*1.08+.22*S(a)+s_*.40*C(a), h*.87) for s_ in (-1, 0, 1)], .035, 5, 1), WOOD)
    for i in range(4): A_, B_ = tops[i]*np.array([.98, .98, .93]), tops[(i+1) % 4]*np.array([.98, .98, .93]); b.add(rope(tuple(A_), tuple(B_), .42, .024), CLOTH); [b.add(rot_shell(.10, tuple(A_+(B_-A_)*u-np.array([0, 0, .42*4*u*(1-u)*1.0+.12])), (C(i*PI/2), S(i*PI/2), .3)), SECOND, 0, .05, 1.15) for u in (.3, .5, .7)]
    bo = bvh_of([o])
    for a0, a1, sd in ((-2.05, -1.35, 3), (-.62, .02, 4), (2.75, 3.35, 5), (.95, 1.5, 6)):   # 坑沿上搭着的染席，从沿上一直铺到坡脚
        def ff(u, v, a0=a0, a1=a1): a = lerp(a0, a1, u)+.03*S(v*7); r = lerp(1.50, sq_(a)*.985, v); x, y = r*C(a), r*S(a); return (x, y, down(bo, x, y, 9, .5)+.015)
        drape(b, ff, 7, 8, .045, 1., .013, sd, tfn=lambda u, v: 0. if .36 < u < .50 else 1.)
    on(b, bo, rng, 34, lambda g: (lambda a, r: ((r*C(a), r*S(a), 5), (0, 0, -1)))(g.uniform(0, TAU), g.uniform(1.55, 1.95)), 4, (.07, .13)); r1 = m.part('reedA', (-.2, 1.85, .4), 'base'); reeds(r1, -.1, 1.80, .42, 12, 1.1, .18, 3); r2 = m.part('reedB', (.3, -1.85, .3), 'base'); reeds(r2, .35, -1.84, .32, 9, .8, .14, 5); b.add(xf(slab_wood(.95, .42, 0, (0, 0), 3, 4), (1.72, 0, .80), (0, .38, 0)), WOOD)
    m.anchors = {'smoke': [(0, 0, .5)], 'splash': [(0, 0, .4)]}
    m.clip('idle', 6., lambda t: dict(swirl=dict(rot=(0, 0, TAU/arms*t*1.0)), reedA=sway(t, .05), reedB=sway(t, .05, 2), **{f'ban{i}': dict(rot=(.05*S(TAU*t+i), .05*S(TAU*t+i+1), .02*S(TAU*2*t+i))) for i in range(4)})); return m
