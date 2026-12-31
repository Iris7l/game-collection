from nylib import *
from n1_main import bvh_of, down, rot_shell, rope, facet
D = math.radians
def on(b, bv, g, n, f, seed, r=(.06, .12), mats=(SECOND, SECOND, IRON, SECOND)):
    """贝片贴在曲面上：f(rng)->(起点, 方向)"""
    O = {}
    for i in range(n):
        o0, d0 = f(g); q = bv.ray_cast(Vector(o0), Vector(d0))
        if q[0]: O.setdefault(mats[i % len(mats)], []).append(rot_shell(g.uniform(*r), tuple(q[0]+q[1]*.012), tuple(q[1])))
    for k, v in O.items(): b.add(join(v), k, 0, .05, 1.12)
def sticks(b, pts, seed=0, r=.06): [b.add(drift([p, q], r*rng_(seed+i).uniform(.85, 1.2), seed+i), WOOD) for i, (p, q) in enumerate(pts)]
def basket(b, x, y, z, r=.17, h=.2, fill=CLAY, seed=0):
    pr = [(r*.72, 0), (r*.92, h*.4), (r*1.02, h*.8), (r*1.1, h), (r*.95, h*1.02), (r*.85, h*.7)]; b.add(xf(rev_b(pr, 14), (x, y, z)), CLOTH); b.add(xf(lathe([(r*.92, h*.80), (r*.6, h*1.05), (0, h*1.2)], 10, 1, wobble=.05, seed=seed), (x, y, z)), fill)
def rev_b(pr, n):  # 编筐：竖向起伏
    return upright2(grid(np.array([[(C(TAU*i/n)*q*(1.04 if (i+j) % 2 else .95), S(TAU*i/n)*q*(1.04 if (i+j) % 2 else .95), z) for i in range(n)] for j, (q, z) in enumerate(pr)]), True))
def upright2(m): return m
# ───────────── 泥垛 3x3 ─────────────
@reg
def ny_depot():
    m = ready('ny_depot', True); b, z = raft(m, 1.42, 1.42, .36, 2); cx, cy = -.22, .20
    H = heap(1.02, [(1.0, 0), (.99, .20), (.93, .55), (.80, .92), (.60, 1.22), (.36, 1.44), (.14, 1.54), (.02, 1.55)], 52, 4, .07, 17, .05, loc=(cx, cy, z-.02), twist=1.4); b.add(H, dry(H, -.12, .8, 1.6, 3, .7), 0, .05); bv = bvh_of([H])
    # 木桩围栏：高低错落，苇绳编两道；朝 +X-Y 角留出卸泥的豁口
    g = rng_(5); pts = []
    for i in range(17):
        a = D(-8)+D(300)*i/16+D(8); r = 1.12+g.uniform(-.03, .03); h = g.uniform(.62, 1.12); x, y = cx+r*C(a), cy+r*S(a); b.add(drift([(x*1.0, y, z-.08), (x+C(a)*.06, y+S(a)*.06, z+h)], .07, i+3, 6, .055, False), WOOD); pts.append((x+C(a)*.04, y+S(a)*.04, z+.0))
    for zz, sg in ((.30, 1), (.52, -1)): b.add(tube([(x+C(k*3.14)*.06*sg, y+C(k*3.14)*.06*sg, zz+z+.02*S(k*2)) for k, (x, y, _) in enumerate(pts)], .035, 5, 2), CLOTH)
    # 滑道：半爿老船木，自垛腰斜到地
    a0 = Vector((.38, -.36, z+1.02)); a1 = Vector((1.40, -1.32, z+.02)); d = (a1-a0); sd = Vector((-d.y, d.x, 0)).normalized(); P = []
    for t in np.linspace(0, 1, 7): c = a0+d*t+Vector((0, 0, -.10*S(PI*t))); P.append([tuple(c+sd*q+Vector((0, 0, w))) for q, w in ((-.30, .20), (-.27, .02), (0, -.03), (.27, .02), (.30, .20), (.35, .20), (.33, -.05), (0, -.10), (-.33, -.05), (-.35, .20))])
    b.add(recalc(grid(np.array(P), True)), WOOD, 0, .15); b.add(recalc(join([xf(ball(.18, (0, 0, 0), (1.3, 1, .55), 9), tuple(a0+d*t+Vector((0, 0, .06-.10*S(PI*t)))), (0, 0, i)) for i, t in enumerate((.18, .52, .80))])), MAIN, 0, .15); sticks(b, [((.72, -.98, z-.05), (.80, -.62, z+.72)), ((1.06, -.62, z-.05), (.78, -.72, z+.74))], 3, .05)
    # 半盖着垛顶的染席，四角压着石头
    M = lambda u, v: (cx+lerp(-.92, .34, u)-.06*v, cy+lerp(-.62, .80, v)+.12*S(u*3))
    def f(u, v): x, y = M(u, v); q = down(bv, x, y, 9, .8); return (x, y, q+.02)
    drape(b, f, 11, 11, .055, 1., .014, 3, tfn=lambda u, v: 0. if .36 < v < .50 else 1.)
    for u, v in ((.10, .10), (.90, .10)): x, y = M(u, v); b.add(xf(ball(.10, (0, 0, 0), (1.2, 1, .7), 7), (x, y, down(bv, x, y, 9, .8)+.10)), CLAY)
    shells(b, [(x, y, down(bv, x, y, 9, z)+.0) for x, y, _ in spread(26, .5, 9, (cx+.45, cy-.62))], 7, (.05, .10)); b.add(drift([(cx-.05, cy+.05, z+1.3), (cx-.02, cy+.02, z+2.15)], .05, 8), WOOD); q = m.part('rag', (cx-.02, cy+.02, z+2.05), 'base'); rags(q, cx-.02, cy+.02, z+2.02, 5, .46, 3, .055)
    shells(b, spread(26, .30, 4, (.42, -1.14), z)+[(x, y, z+.07) for x, y, _ in spread(12, .16, 6, (.42, -1.14), z)], 5, (.06, .12)); basket(b, -.20, -1.16, z, .19, .22, CLAY, 2); basket(b, -.68, -1.10, z, .17, .2, MAIN, 3); b.add(xf(ball(.15, (0, 0, 0), (1, 1, .7), 9), (1.16, .30, z+.06)), CLAY); b.add(xf(ball(.13, (0, 0, 0), (1, 1, .7), 9), (1.20, .58, z+.05)), MAIN); basket(b, 1.12, .95, z, .18, .22, CLAY, 5)
    r = m.part('reed', (-1.10, 1.14, z), 'base'); reeds(r, -1.12, 1.16, z, 10, 1.25, .13, 6)
    m.anchors = {'smoke': [(cx, cy, 2.0)], 'dropoff': [(cx, cy, 1.9)]}; m.clip('idle', 4., lambda t: dict(rag=dict(rot=(.05*S(TAU*t), .06*S(TAU*2*t), .12*S(TAU*t))), reed=sway(t, .06))); m.float_clips(); return m
# ───────────── 捏坯棚 4x3 ─────────────
@reg
def ny_barracks():
    m = ready('ny_barracks', True); b, z = raft(m, 1.92, 1.42, .36, 4)
    # 长棚：六根浮木，苇顶一头高一头低
    X = (-1.62, -.10, 1.42)
    for i, x in enumerate(X): sticks(b, [((x, 1.18, z-.06), (x+.03, 1.12, z+1.42)), ((x, .02, z-.06), (x-.02, .05, z+1.98))], 11*i+3, .085)
    b.add(drift([(-1.80, .05, z+1.95), (1.60, .04, z+1.99)], .07, 5), WOOD); b.add(drift([(-1.80, 1.13, z+1.40), (1.60, 1.13, z+1.42)], .07, 6), WOOD)
    pos = lambda u, v: (lerp(-1.86, 1.66, v), lerp(-.22, 1.40, u), z+2.12-.72*u+.05*S(v*7)-.06*S(PI*v)); thatch(b, pos, 4, 40, .10, 3); b.add(tube([(-1.92, -.20, z+2.17), (-.1, -.22, z+2.13), (1.72, -.20, z+2.19)], [.07, .085, .07], 7, 3), CLOTH); [drape(b, lambda u, v, x0=x0, x1=x1: tuple(np.array(pos(lerp(.10, .80, v)+.03*S(u*9), (lerp(x0, x1, u)+1.86)/3.52))+np.array([0, 0, .15])), 6, 8, .02, 1., .014, int(x1*9+30), tfn=lambda u, v: 0. if .44 < v < .56 else 1.) for x0, x1 in ((-1.45, -.62), (.30, 1.22))]; [b.add(tube([(x, -.32, z+2.09), (x, -.21, z+2.27), (x, -.09, z+2.10)], .02, 4, 2), WOOD) for x in (-1.5, -.6, .3, 1.2)]
    # 晾坯的长台：一排半成的泥人，越往右越完整
    b.add(slab_wood(3.30, .52, z+.36, (-.18, -.62), 4), WOOD); [b.add(coilwall(loop(.17, .20, 2, x, -.62, seed=i), 2, .07, segs=14, seed=i, z0=z), MAIN) for i, x in enumerate((-1.45, -.15, 1.15))]
    for i, (dn, arms) in enumerate(((.3, 'none'), (.5, 'none'), (1, 'none'), (1, 'down'), (1, 'reach'), (1, 'up'))):
        x = -1.55+i*.55; p_ = person((.86, .88, .95, 1.04, 1.08, 1.12)[i], 20+i, arms, .12, done=dn); b.add(xf(p_, (x, -.62, z+.37), (0, 0, D(-80+i*4))), (CLAY, MAIN, MAIN, dry(p_, .30, .5, 4, i, .5), dry(p_, .75, .5, 4, i, .4), SECOND)[i], 0, (.02, .02, .02, .0, .0, -.0)[i])
    # 近处的转台：一尊正在捏的大泥人，泥条还露着；旁边一团揉好的泥
    tp = m.part('turn', (1.28, -.98, z), 'base') if 0 else None
    b.add(xf(person(1.0, 33, 'one', .1), (1.62, .30, z), (0, 0, D(-50))), SECOND, 0, 0.); b.add(coilwall(loop(.36, .30, 2.4, -.86, .36, seed=3), 3, .065, segs=28, seed=5, z0=z), MAIN); pond(b, loop(.36, .30, 2.4, -.86, .36, seed=3), z+.25, 0, SECOND, 18, (0, .6, 1.), 2)
    [b.add(xf(person(1.12, 50+i, a_, .1), (x, y, z), (0, 0, D(-92+i*9))), (MAIN, CLAY, SECOND)[i], 0, .0) for i, (x, y, a_) in enumerate(((.28, .22, 'down'), (.74, .30, 'reach'), (-1.42, .30, 'up')))]
    k = m.part('knead', (-1.35, -1.18, z+.1), 'base'); k.add(xf(clay([ball(.24, (0, 0, .1), (1.2, .9, .7), 10), ball(.15, (.18, .05, .22), (1, 1, .7), 9)], .035, 3, 420, 4, .02, 5), (-1.35, -1.18, z)), MAIN, 0, .15)
    shells(b, spread(12, .22, 3, (-.75, -1.18), z), 6, (.05, .10)); basket(b, .10, -1.18, z, .17, .2, MAIN, 3); splats(b, [(.62, -1.15, z), (.95, -1.22, z), (-.35, -1.22, z)], 4, (.08, .15))
    # 染席幌子挂在 +X 端与台前
    f1 = flag(m, b, 1.72, -1.16, z, 2.35, .70, .72, D(168), 3); r = m.part('reed', (-1.74, -1.0, z), 'base'); reeds(r, -1.78, -.98, z, 9, 1.05, .11, 6)
    w = m.part('hang', (-1.86, .6, z+1.6), 'base'); [mat_on(w, weave(.40, .85, 4, 6, .012, .034, 0, 3+i), Matrix.Translation((-1.80, .36+.50*i, z+1.20-.12*i)) @ Euler((PI/2, 0, PI/2)).to_matrix().to_4x4(), 1. if i == 0 else 0.) for i in (0, 1)]
    m.anchors = {'smoke': [(-.45, 1.05, z+.4)], 'spawn': [(2.3, -.4, 0)]}
    def idle(t, k=1.): return dict(flag=fl(t), reed=sway(t, .06), hang=dict(rot=(.03*S(TAU*t), .05*S(TAU*t+1), 0)), knead=dict(scale=(1+.03*k*S(TAU*t*(1 if k == 1 else 4)), 1+.03*k*S(TAU*t*(1 if k == 1 else 4)), 1-.05*k*S(TAU*t*(1 if k == 1 else 4)))))
    m.clip('idle', 4., idle); m.clip('produce', 2.4, lambda t: idle(t, 4.)); m.float_clips(); return m
def slab_wood(L, W, z, c, n=4, seed=0):
    g = rng_(seed); o = []; w = W/n
    for i in range(n): o.append(xf(slab((L*g.uniform(.94, 1.03), w*.90, .06), .012), (c[0]+g.uniform(-.04, .04), c[1]-W/2+w*(i+.5), z-.03+g.uniform(-.01, .01)), (g.uniform(-.03, .03), 0, g.uniform(-.01, .01))))
    return join(o)
# ───────────── 沤泥池 4x4 ─────────────
def toad_back(seed=3):
    """蟾：只露出背、眼包与半张大嘴。朝 +X。"""
    M = [ball(.62, (-.08, 0, .10), (1.12, 1.05, .80), 16), ball(.42, (.46, 0, .16), (1.0, 1.18, .62), 14)]+[ball(.17, (.46, sg*.34, .46), (1, .9, 1), 9) for sg in (-1, 1)]+[ball(.26, (.12, sg*.66, .06), (1.25, .7, .8), 9) for sg in (-1, 1)]
    g = rng_(seed); M += [ball(g.uniform(.05, .09), (-.10+.5*C(a)*q, .5*S(a)*q, .60-.38*q*q), n=6) for a, q in [(g.uniform(0, TAU), g.uniform(.1, 1)) for _ in range(11)]]; q = clay(M, .045, 3, 1700, seed, .018, 3)
    return q
def toad_mouth():
    """一道宽嘴缝，下面鼓着浅色的喉囊。"""
    W = [(.50+.36*C(a)-.02, .50*S(a), .135+.035*S(a)**2) for a in np.linspace(-1.35, 1.35, 13)]; return tube(W, [.012]+[.030]*11+[.012], 5, 1, .8), clay([ball(.36, (.52, 0, -.10), (.98, 1.22, .62), 14)], .045, 2, 360, 3, .01, 4)
def crab_back(seed=4):
    M = [ball(.60, (0, 0, .02), (.82, 1.18, .62), 16)]+[ball(.09, (.40, sg*.20, .36), n=8) for sg in (-1, 1)]+[tube([(.36, sg*.20, .15), (.40, sg*.20, .36)], .05, 6, 1) for sg in (-1, 1)]; q = [clay(M, .045, 3, 1300, seed, .02, 3)]
    c = clay([tube([(.12, -.72, .0), (.36, -.92, .34), (.52, -.80, .62)], [.17, .17, .20], 9, 3), ball(.34, (.62, -.62, .86), (.78, .62, 1.05), 12), tube([(.62, -.66, 1.05), (.66, -.50, 1.36), (.62, -.24, 1.46)], [.20, .15, .05], 8, 2), tube([(.62, -.44, .92), (.64, -.22, 1.10), (.62, -.12, 1.30)], [.13, .11, .04], 8, 2)], .042, 2, 1100, 7, .015, 4); return q[0], c
@reg
def ny_works():
    m = ready('ny_works', True); b, z = raft(m, 1.92, 1.92, .36, 6)
    A, B = (-.72, .74), (.70, -.66)      # 两口池
    for (x, y), r, n, sd in ((A, .98, 5, 3), (B, .92, 4, 5)):
        lp = loop(r, r*.96, 2.2, x, y, seed=sd); w = coilwall(lp, n, .125, segs=58, seed=sd, z0=z-.03, slump=lambda s, sd=sd: .98+.10*S(TAU*s+sd)); b.add(w, dry(w, -.02, .8, 1.8, sd, .6), 0, .03); pond(b, loop(r*.995, r*.955, 2.2, x, y, seed=sd), z+.20*n-.16, 0, SECOND, 34, seed=sd, c=(x, y))
    hang_over(b, loop(.98, .94, 2.2, *A, seed=3), z+1.10, .52, 5, .66, .80, 7, .24, -.13, lambda u, v: 0. if .42 < u < .56 else 1., A)
    zA, zB = z+.84, z+.64
    t_ = m.part('toad', (A[0], A[1], zA-.1), 'base'); TM = Matrix.Translation((A[0]+.02, A[1]+.02, zA-.02)) @ Euler((0, -.16, D(-68))).to_matrix().to_4x4() @ Matrix.Scale(1.06, 4); q = tilt(toad_back(), TM); t_.add(q, dry(q, -.22, .7, 2.2, 3, .5), 0, .05); [t_.add(tilt(ball(.085, (.55, sg*.38, .50), n=8), TM), SECOND, 0, .1) for sg in (-1, 1)]; mm, th_ = toad_mouth(); t_.add(tilt(mm, TM), IRON, 0, .1, .5); t_.add(tilt(th_, TM), SECOND, 0, .02)
    for sg in (-1, 1): t_.add(tilt(clay([tube([(.30, sg*.60, .10), (.62, sg*.74, .20), (.86, sg*.62, .02)], [.15, .12, .11], 8, 2)]+[tube([(.84, sg*.62+(f-1)*.09, .06), (1.0, sg*.60+(f-1)*.13, .0)], [.055, .045], 5, 1) for f in range(3)], .035, 2, 360, 5, .008, 4), TM), MAIN, 0, .05)
    c_ = m.part('crab', (B[0], B[1], zB-.1), 'base'); CM = Matrix.Translation((B[0]-.10, B[1]-.02, zB-.10)) @ Euler((0, 0, D(-78))).to_matrix().to_4x4() @ Matrix.Scale(.98, 4); q, cl = crab_back(); c_.add(tilt(q, CM), CLAY, 0, .05); [c_.add(tilt(ball(.085, (.40, sg*.20, .40), n=8), CM), SECOND, 0, .1) for sg in (-1, 1)]; c_.add(tilt(clay([tube([(.10, .66, .0), (.40, .86, .20), (.60, .70, .30)], [.12, .11, .13], 8, 2), tube([(.6, .70, .3), (.74, .52, .40)], [.09, .03], 6, 1)], .035, 2, 260, 5), CM), CLAY, 0, .05); cw = m.part('claw', tuple(CM @ Vector((.12, -.72, 0))), 'crab'); cw.add(tilt(cl, CM), CLAY, 0, .05); bq = bvh_of([tilt(q, CM)]); on(c_, bq, rng_(4), 9, lambda g: ((B[0]-.1+g.uniform(-.4, .4), B[1]+g.uniform(-.3, .3), 5), (0, 0, -1)), 3, (.05, .10), (SECOND, SECOND, MAIN))
    # 搅泥的长杆：三根浮木搭的架子，杆从架顶斜插进池里
    top = Vector((.22, 1.30, z+2.10)); sticks(b, [((1.05, 1.62, z-.05), tuple(top+Vector((-.10, -.05, .10)))), ((-.02, 1.78, z-.05), tuple(top+Vector((.04, -.10, .15)))), ((.52, .52, z-.05), tuple(top+Vector((-.05, .12, .14))))], 7, .085); b.add(tube([tuple(top+Vector((.13*C(a), .13*S(a), .05*S(2*a)))) for a in np.linspace(0, TAU*1.9, 16)], .035, 5, 1), CLOTH)
    pl = m.part('pole', tuple(top), 'base'); e = Vector((A[0]+.36, A[1]-.52, zA-.10)); d = (top-e).normalized(); pl.add(drift([tuple(e), tuple(top+d*.95)], .065, 5, 7, .05), WOOD); pl.add(xf(slab((.34, .07, .30), .02), tuple(e), (0, .3, D(30))), WOOD); rags(pl, *tuple(top+d*.85), 4, .40, 5, .06)
    # 角上染席棚：晒着新揉的泥饼
    for x, y, h in ((.98, 1.40, 1.32), (1.80, 1.40, 1.14), (.98, .34, 1.20), (1.80, .34, 1.02)): b.add(drift([(x, y, z-.05), (x, y, z+h)], .05, int(x*10+y*7), 6), WOOD)
    ff = lambda u, v: (lerp(.86, 1.92, u), lerp(.22, 1.52, v), z+1.18-.18*u+.10*v-.14*S(PI*u)*S(PI*v)); drape(b, ff, 9, 9, .02, 1., .012, 4, tfn=lambda u, v: 0. if .44 < v < .56 else 1.); mat_on(b, weave(.74, .50, 8, 5, .012, .034, .02, 9), Matrix.Translation((-.55, -1.55, z+.05)) @ Euler((0, 0, .12)).to_matrix().to_4x4()) if 0 else None; [b.add(xf(ball(.15, (0, 0, 0), (1, 1, .55), 9), (1.46+.02*i, .55+.32*i, z+.05)), (MAIN, CLAY)[i % 2]) for i in range(2)]
    # 左前角：踏板、筐、贝
    b.add(slab_wood(.95, .55, z+.12, (-1.10, -.72), 3, 4), WOOD); basket(b, -1.40, -1.35, z, .22, .26, CLAY, 3); basket(b, -.92, -1.52, z, .18, .22, MAIN, 4); shells(b, spread(16, .28, 3, (-.42, -1.45), z), 6, (.06, .11)); b.add(xf(person(.92, 41, 'reach', .16), (-1.12, -.70, z+.12), (0, 0, D(62))), MAIN); splats(b, [(-.35, -.75, z), (1.62, -1.65, z), (-1.7, -.3, z)], 4, (.10, .18))
    f1 = flag(m, b, -1.72, -1.70, z, 2.0, .66, .50, D(20), 5); r = m.part('reed', (-1.70, 1.72, z), 'base'); reeds(r, -1.72, 1.72, z, 11, 1.3, .14, 6)
    bu = Bubbles(m, 'base', [(A[0]+.62, A[1]-.35, zA, .12), (A[0]-.62, A[1]-.35, zA, .10), (B[0]+.50, B[1]+.40, zB, .11), (B[0]-.55, B[1]-.30, zB, .09), (A[0]-.2, A[1]-.70, zA, .09)], seed=6); ripple(b, *A, zA, .76); ripple(b, B[0]-.08, B[1], zB, .72)
    m.anchors = {'smoke': [(A[0]+.3, A[1]-.4, zA+.1), (B[0], B[1]+.4, zB+.1)], 'spawn': [(2.3, -.5, 0)], 'splash': [(*A, zA)]}
    def idle(t): d = dict(flag=fl(t), reed=sway(t, .05), toad=dict(loc=(0, 0, .025*S(TAU*t)), scale=(1+.015*S(TAU*t), 1+.015*S(TAU*t), 1)), crab=dict(loc=(0, 0, .02*S(TAU*t+2))), claw=dict(rot=(.05*S(TAU*t), .04*S(TAU*t+1), 0)), pole=dict(rot=(.02*S(TAU*t), .02*C(TAU*t), 0))); d.update(bu(t)); return d
    def work(t): d = idle(t); d['pole'] = dict(rot=(.13*S(TAU*t*2), .13*C(TAU*t*2), 0)); d['toad'] = dict(loc=(0, 0, .09*abs(S(TAU*t))), rot=(0, 0, .06*S(TAU*t))); d['claw'] = dict(rot=(.16*S(TAU*t*2), .10*S(TAU*t), 0)); d.update(bu(t, 3)); return d
    m.clip('idle', 4., idle); m.clip('produce', 3.2, work); m.float_clips(); return m
def hang_over(b, lp, z0, dz_out, seed=0, s0=0., s1=.12, n=6, out=.16, inn=-.12, tfn=None, c=(0, 0)):
    """搭在矮墙头上的一领席：从里到外翻过墙头垂下来。"""
    def f(u, v):
        s_ = lerp(s0, s1, u); x, y = lp(s_); r = math.hypot(x-c[0], y-c[1]); d = ((x-c[0])/r, (y-c[1])/r); o, h = np.interp(v, (0, .3, .5, 1), (inn, -.02, .10, out)), np.interp(v, (0, .3, .5, 1), (-.10, .10, .08, -dz_out)); return (x+d[0]*o, y+d[1]*o, z0+h)
    drape(b, f, n, 7, .03, 1., .012, seed, tfn=tfn)
# ───────────── 贝灰房 3x3 ─────────────
@reg
def ny_lab():
    m = ready('ny_lab'); b = m.part('base'); cx, cy = -.22, .26; hp = heap(1.47, [(1.0, -.03), (.985, .07), (.93, .17), (.82, .235), (.5, .25), (.1, .25)], 50, 6, .04, 21); b.add(hp, dry(hp, .0, .6, 1.5, 2, .4), 0, .04); z = .23
    s = Surf([(1.10, .15), (1.08, .40), (1.02, .85), (.98, 1.25), (1.04, 1.52), (1.02, 1.62)], 6, .055, .02, 13, .03, 4, 1.0, trans=Matrix.Translation((cx, cy, 0))); w = s.body(48, 4); b.add(w, MAIN, 0, .02); bv = bvh_of([w])
    # 蚌壳嵌成的墙：一层层斜贴，深浅相间成波纹
    g = rng_(4); O = {}
    for r_ in range(6):
        n = 26
        for i in range(n):
            a = TAU*(i+.5*(r_ % 2))/n; t = .14+.137*r_+.03*S(4*a+1)
            if abs((a-D(-46)+PI) % TAU-PI) < .36 and t < .70: continue
            M = s.frame(min(.96, t), a); q = shell(.135*g.uniform(.86, 1.1)); q.transform(M @ Euler((0, PI/2, 0)).to_matrix().to_4x4() @ Matrix.Translation((0, 0, .055)) @ Euler((0, 0, g.uniform(-.3, .3)+PI)).to_matrix().to_4x4()); O.setdefault(IRON if (r_ in (1, 4)) and i % 2 else SECOND if (i+r_) % 9 else MAIN, []).append(q)
    for k, v in O.items(): b.add(join(v), k, 0, .05, 1.15)
    # 平顶：低低的泥盖，铺着染席晒贝，边沿一圈泥条
    rf = heap(1.10, [(1.0, 1.55), (1.02, 1.64), (.97, 1.74), (.80, 1.82), (.45, 1.90), (.05, 1.93)], 40, 3, .03, 15, .02, loc=(cx, cy, 0)); b.add(rf, dry(rf, .1, .6, 1.6, 4, .2), 0, .04); br = bvh_of([rf]); b.add(coilwall(loop(1.06, 1.06, 2, cx, cy, seed=3), 1, .085, segs=52, seed=2, z0=1.66), MAIN)
    dz = lambda x, y: down(br, x, y, 9, 1.7)
    for (u0, v0, u1, v1, rz, sd) in ((-.80, -.62, -.08, .30, .10, 1), (.02, -.74, .72, .02, -.12, 2), (-.30, .36, .50, .86, .06, 3)):
        def f(u, v): x, y = lerp(u0, u1, u), lerp(v0, v1, v); x, y = x*C(rz)-y*S(rz), x*S(rz)+y*C(rz); return (cx+x, cy+y, dz(cx+x, cy+y)+.03)
        drape(b, f, 7, 7, .03, 1., .013, sd); P = [f(g.uniform(.16, .84), g.uniform(.16, .84)) for _ in range(13)]; shells(b, [(x, y, q+.04) for x, y, q in P], sd, (.07, .12), (SECOND, SECOND, SECOND, IRON))
    b.add(drift([(cx+.62, cy+.45, 1.7), (cx+.64, cy+.50, 2.75)], .055, 4), WOOD); b.add(drift([(cx-.72, cy+.30, 1.7), (cx-.70, cy+.34, 2.62)], .055, 5), WOOD); b.add(rope((cx+.64, cy+.50, 2.66), (cx-.70, cy+.34, 2.54), .16), CLOTH); hs = m.part('string', (cx, cy+.42, 2.6), 'base')
    for i in range(9): u = (i+.7)/9.4; x, y, q = lerp(cx+.64, cx-.70, u), lerp(cy+.50, cy+.34, u), lerp(2.66, 2.54, u)-.16*4*u*(1-u); hs.add(tube([(x, y, q), (x, y, q-.10)], .010, 3, 1), CLOTH); hs.add(rot_shell(.10, (x, y-.02, q-.17), (0, -1, .1)), SECOND if i % 3 else IRON, 0, .05, 1.15)
    # 门洞朝 +X-Y，浮木门框，石臼与一堆白灰
    M = Matrix.Translation((cx, cy, z-.04)) @ Euler((0, 0, D(-46))).to_matrix().to_4x4(); b.add(tilt(recalc(mesh([(1.12, .29*C(q), .02+.92*max(0, S(q))**.7) for q in np.linspace(0, PI, 11)], [tuple(range(11))])), M), IRON, 0, .2, .3)
    b.add(tilt(coilarch(.36, .98, 1.13, .085, 3), M), MAIN, 0, .02); sticks(b, [(tuple(M @ Vector((1.16, -.46, .0))), tuple(M @ Vector((1.22, -.42, 1.22)))), (tuple(M @ Vector((1.16, .46, .0))), tuple(M @ Vector((1.22, .42, 1.26))))], 5, .055); b.add(tilt(drift([(1.20, -.62, 1.18), (1.22, .62, 1.22)], .06, 9), M), WOOD); mt = m.part('mat', tuple(M @ Vector((1.24, 0, 1.18))), 'base'); mat_on(mt, weave(.42, .50, 4, 5, .012, .034, 0, 5), M @ Matrix.Translation((1.27, .14, .96)) @ Euler((0, PI/2, 0)).to_matrix().to_4x4())
    wx, wy = .98, -1.02; b.add(xf(lathe([(.24, 0), (.27, .10), (.22, .20), (.33, .34), (.35, .40), (.29, .40), (.18, .30), (0, .27)], 18, 2, wobble=.04, seed=3), (wx, wy, .14)), CLAY); b.add(xf(lathe([(.26, .33), (.12, .40), (0, .42)], 12, 1), (wx, wy, .14)), SECOND, 0, .1); pe = m.part('pestle', (wx, wy, .95), 'base'); pe.add(drift([(wx, wy, .50), (wx+.10, wy+.08, 1.42)], .055, 3, 7, .04, False), WOOD)
    hp2 = heap(.40, [(1.0, 0), (.95, .06), (.70, .20), (.35, .34), (.04, .40)], 22, 8, .03, 11, .02, loc=(-.55, -1.02, z-.03)); b.add(hp2, SECOND, 0, .0); shells(b, spread(16, .30, 3, (.18, -1.18), z-.05), 6, (.06, .11)); basket(b, -1.10, -.72, z-.04, .19, .24, SECOND, 2)
    f1 = flag(m, b, 1.22, .92, .1, 2.0, .56, .46, D(-70), 4); r = m.part('reed', (-1.18, 1.12, .2), 'base'); reeds(r, -1.18, 1.10, .16, 11, 1.4, .14, 6)
    m.anchors = {'smoke': [(cx, cy, 2.05)]}
    def idle(t): return dict(flag=fl(t), reed=sway(t, .05), string=dict(rot=(.10*S(TAU*t), .02*S(TAU*2*t), 0)), mat=dict(rot=(.04*S(TAU*t), .05*S(TAU*t+1), 0)), pestle=dict(rot=(.10*S(TAU*t), .10*C(TAU*t), 0)))
    def work(t): d = idle(t); d['pestle'] = dict(loc=(0, 0, .22*abs(S(TAU*t*2))), rot=(.08*S(TAU*t), .06*C(TAU*t), 0)); return d
    m.clip('idle', 4., idle); m.clip('produce', 2., work); return m
def coilarch(r, h, x, w=.08, seed=0, rings_=2, foot=0.):
    """泥条券口（面向 +X），两道。"""
    o = []; 
    for k in range(rings_):
        q = r+w*.9*(k+.3); hh = h+w*.9*k; P = [(x-.05*k+.03, q*C(a), foot+max(0, S(a))**.7*hh) for a in np.linspace(0, PI, 15)]; o.append(tube(P, [w*1.25]+[w*(1+.12*S(i*2.3+seed+k)) for i in range(13)]+[w*1.25], 7, 1))
    return join(o)
# ───────────── 喷泥桩 2x2 ─────────────
def frog_head(seed=2):
    """泥蛙头：阔嘴朝前上方大张，喉囊鼓着，两眼高高鼓起。局部原点在颈下，朝 +X。"""
    M = [ball(.56, (-.16, 0, .40), (1.10, 1.12, .78), 16), ball(.32, (-.40, 0, .28), (1.1, 1.35, .8), 10)]+[ball(.23, (-.06, sg*.36, .80), n=12) for sg in (-1, 1)]+[tube([(-.10, sg*.44, .18), (.20, sg*.66, .02), (.40, sg*.56, -.24)], [.18, .15, .12], 8, 2) for sg in (-1, 1)]+[tube([(.38, sg*.56+(f-1)*.02, -.20), (.52, sg*.56+(f-1)*.13, -.30)], [.07, .05], 5, 1) for sg in (-1, 1) for f in range(3)]
    X = Matrix.Translation((.10, 0, .42)) @ Euler((0, D(52), 0)).to_matrix().to_4x4()
    def jaw(q, k): return Vector(((-.33 if C(q) < 0 else .40)*abs(C(q))**.85*k*(1 if C(q) else 1), .62*S(q)*k, 0))
    up = [jaw(q, 1.0)+Vector((0, 0, .32-.10*abs(S(q))**4)) for q in np.linspace(0, TAU, 27)]
    M += [tilt(grid(np.array([[tuple(jaw(q, k)+Vector((0, 0, zz-.10*k*abs(S(q))**4))) for q in np.linspace(0, TAU, 24, endpoint=False)] for k, zz in ((.72, -.22), (.95, .05), (1.06, .30), (.98, .37), (.5, .30))]), True, cap0=True, cap1=True), X)]
    q = clay(M, .042, 3, 2600, seed, .016, 2.5, .2, .014); XI = X.inverted()
    for v in q.vertices:   # 掏出口腔
        l = XI @ v.co; e = math.sqrt((l.x/(.33 if l.x < 0 else .40))**2+(l.y/.62)**2)
        if e < .92 and l.z > -.05: v.co = X @ Vector((l.x, l.y, min(l.z, .30-.42*(1-(e/.92)**2)**.6)))
    lip = tube([tuple(p_) for p_ in up], [.060+.012*S(i*2.1) for i in range(27)], 7, 1); inn = grid(np.array([[tuple(jaw(a, k)+Vector((0, 0, zz-.10*k*abs(S(a))**4))) for a in np.linspace(0, TAU, 24, endpoint=False)] for k, zz in ((.99, .335), (.90, .20), (.62, .05), (.2, -.03))]), True, cap1=True)
    return q, tilt(lip, X), tilt(inn, X), X
@reg
def ny_tower():
    m = ready('ny_tower', True); b, z = raft(m, .94, .94, .34, 8, .15); TX = -.02
    hp = heap(.70, [(1.0, 0), (.96, .14), (.80, .36), (.60, .55), (.42, .64), (.1, .66)], 34, 5, .05, 13, .04, loc=(TX, .02, z-.02)); b.add(hp, dry(hp, .0, .7, 2, 3, .5), 0, .04)
    g = rng_(3); topz = 3.36     # 一束高木桩，上收下放，苇绳扎三道
    for i in range(6): a = TAU*i/6+.3; r0 = .50+.05*(i % 2); r1 = .23; b.add(drift([(TX+r0*C(a), .02+r0*S(a), z+.05), (TX+.33*C(a+.10), .02+.33*S(a+.10), 1.75), (TX+r1*C(a+.22), .02+r1*S(a+.22), topz+(.0 if i % 3 else .10))], .105, i+2, 7, .085, i % 2 == 0), WOOD)
    b.add(drift([(TX, .02, .5), (TX, .02, topz)], .16, 3, 8, .15, False), WOOD)
    for zz, r in ((1.18, .50), (2.22, .385), (3.05, .335)): b.add(tube([(TX+r*C(a), .02+r*S(a), zz+.09*(a/(TAU*2.5)-.5)+.02*S(3*a)) for a in np.linspace(0, TAU*2.5, 34)], .042, 5, 1), CLOTH)
    def wrap(u, v): a = lerp(D(-150), D(60), u); r = lerp(.37, .43, v)+.02*S(u*9); return (TX+r*C(a), .02+r*S(a), lerp(2.86, 2.36, v))
    drape(b, wrap, 11, 5, .03, 1., .012, 4)
    # 平台：横木一圈压着苇捆，染席搭下来
    b.add(xf(clay([lathe([(.30, -.12), (.46, .0), (.58, .10), (.56, .20), (.3, .24), (0, .24)], 20, 1, wobble=.05)], .045, 2, 700, 3, .02, 3), (TX, .02, topz-.08)), MAIN, 0, .03)
    for i in range(7): a = TAU*i/7+.2; jl = g.uniform(.8, 1.2); drape(b, (lambda u, v, a=a, jl=jl: (TX+(lerp(.44, .66, min(1, v*2.2))+.03*S(v*4))*C(a+.30*(u-.5)*1.6), .02+(lerp(.44, .66, min(1, v*2.2))+.03*S(v*4))*S(a+.30*(u-.5)*1.6), topz+.17-.46*jl*max(0, v-.32)**1.0)), 3, 6, .022, 1. if i % 7 != 3 else 0., .010, i)
    tu = m.part('turret', (TX, .02, topz+.12), 'base'); HM = Matrix.Translation((TX, .02, topz+.14)) @ Euler((0, 0, D(-25))).to_matrix().to_4x4() @ Matrix.Scale(.98, 4); q, lip, gul, X = frog_head(); hd = tilt(q, HM); tu.add(hd, dry(hd, -.12, .7, 2.4, 3, .6), 0, .03); tu.add(tilt(lip, HM), CLAY, 0, .0); tu.add(tilt(upright(gul), HM), IRON, 0, .2, .35)
    [(tu.add(tilt(ball(.13, (.06, sg*.39, .90), n=10), HM), SECOND, 0, .05)) for sg in (-1, 1)]; th = m.part('throat', tuple(HM @ Vector((.16, 0, .12))), 'turret'); th.add(tilt(ball(.30, (.20, 0, .10), (.95, 1.15, .78), 14), HM), SECOND, 0, .12)
    bh = bvh_of([hd]); on(tu, bh, rng_(5), 12, lambda g: (tuple(HM @ Vector((g.uniform(-.5, .1), g.uniform(-.4, .4), 3))), (0, 0, -1)), 3, (.05, .10), (SECOND, SECOND, IRON)); e = HM @ Vector((-.30, .05, .80)); reeds(tu, e.x, e.y, e.z, 7, .42, .10, 3, 0., CLOTH, .8, .04)
    gl = m.part('spit', tuple(HM @ X @ Vector((0, 0, .1))), 'turret'); gl.add(tilt(ball(.25, (.02, 0, .13), (.95, 1.25, .8), 12), HM @ X), MAIN, 0, .40, 1.2)
    # 桩脚：备用的泥团、贝、苇
    b.add(xf(join([ball(.13, p, n=8) for p in ((0, 0, .1), (.22, .04, .1), (.10, .19, .1), (.11, .07, .29))]), (.42, -.78, z)), CLAY, 0, .05); shells(b, spread(9, .16, 3, (-.45, -.74), z), 6, (.05, .09)); r = m.part('reed', (-.74, .66, z), 'base'); reeds(r, -.72, .66, z, 9, 1.1, .11, 6); rags(b, TX-.02, .02, 1.70, 3, .4, 3, .46) if 0 else None
    sticks(b, [((.72, .62, z-.05), (.30, .26, 2.0)), ((-.66, -.40, z-.05), (-.26, -.16, 1.8))], 4, .06)
    mu = HM @ X @ Vector((0, 0, .45)); m.anchors = {'smoke': [tuple(HM @ Vector((0, 0, 1.1)))], 'muzzle': [dict(part='turret', pos=[round(float(x), 3) for x in mu])]}; ax = (HM.to_3x3() @ X.to_3x3() @ Vector((0, 0, 1))).normalized()
    def idle(t): return dict(turret=dict(rot=(0, 0, .40*S(TAU*t)+.06*S(TAU*2*t))), throat=dict(scale=1+.09*S(TAU*t*3)), spit=dict(scale=(1, 1, .7+.12*S(TAU*t*3))), reed=sway(t, .06))
    def att(t):   # 0.2 秒吸气鼓喉，然后一口喷出
        x = t*1.4
        if x < .20: k = (x/.20)**1.4; r, sc, sp = .10*k, 1+.38*k, .7+.5*k
        else: y = x-.20; q = math.exp(-y/.16); r, sc, sp = -.20*q+.0, 1-.24*q+.10*S(y*9)*math.exp(-y/.35), lerp(.7, .05, math.exp(-y/.35))
        return dict(turret=dict(rot=(-r*S(D(-25))*1., -r*C(D(-25)), 0), loc=tuple(-ax*.10*(max(0, -r)/.2))), throat=dict(scale=sc), spit=dict(scale=(1, 1, sp)), reed={})
    m.clip('idle', 6., idle); m.clip('attack', 1.4, att, False, {'hit': .2}); m.float_clips(); return m
# ───────────── 水洼 2x2 ─────────────
@reg
def ny_pool():
    m = ready('ny_pool', True); b, z = raft(m, .95, .95, .24, 9, .115); lp = loop(.70, .62, 2.1, .02, -.02, .4, .07, 3); w = coilwall(lp, 2, .10, segs=44, seed=3, z0=z-.04, slump=lambda s: .55+.45*S(TAU*s*1.5+1)**2); b.add(w, dry(w, .0, .8, 2.2, 3, .6), 0, .03); zp = z+.12; pond(b, loop(.70, .62, 2.1, .02, -.02, .4, .07, 3), zp, 0, SECOND, 36, seed=3)
    for i, (x, y, r) in enumerate(((-.40, -.36, .20), (-.08, -.10, .18), (.22, .16, .21))): b.add(xf(lathe([(r*.9, -.08), (r, .05), (r*.9, .095), (r*.5, .11), (0, .115)], 10, 1, wobble=.09, seed=i+2), (x, y, zp)), CLAY if i % 2 else MAIN, 0, -.02); ripple(b, x, y, zp, r*1.32)
    b.add(xf(lathe([(.24, 0), (.10, .012), (0, .015)], 9, 1), (.30, -.36, zp)), CLOTH, 0) if 0 else None
    for i, (x, y, r, a) in enumerate(((.40, -.22, .16, .3), (.20, -.42, .12, 2.), (-.40, .22, .14, 4.))): b.add(xf(pad(r), (x, y, zp+.02), (0, 0, a)), WOOD if i == 1 else CLOTH, 1. if i != 1 else 0.)
    r1 = m.part('reedA', (.46, .52, z), 'base'); reeds(r1, .46, .52, z+.02, 17, 1.35, .22, 3, .4, CLOTH, .32, .05); r2 = m.part('reedB', (-.66, .50, z), 'base'); reeds(r2, -.66, .52, z, 9, .85, .13, 5)
    shells(b, spread(9, .18, 3, (-.70, -.70), z), 6, (.05, .09)); f1 = flag(m, b, .78, -.70, z-.05, 1.35, .46, .40, D(165), 4, r=.03); b.add(drift([(-.98, .10, z+.10), (-.42, .74, z+.22)], .07, 4), WOOD); hang_over(b, lp, z+.17, .10, 3, .60, .74, 6, .22, -.10, c=(.02, -.02))
    bu = Bubbles(m, 'base', [(.02, -.44, zp, .085), (-.18, .28, zp, .07), (.50, .02, zp, .075)], seed=5); m.anchors = {'smoke': [(0, 0, zp+.1)], 'splash': [(0, 0, zp)]}
    def idle(t): d = dict(reedA=sway(t, .06), reedB=sway(t, .06, 2), flag=fl(t)); d.update(bu(t)); return d
    m.clip('idle', 4., idle); m.float_clips(); return m
def pad(r): return recalc(mesh([(0, 0, .0)]+[(r*C(a), r*S(a), .02+.012*S(3*a)) for a in np.linspace(.25, TAU-.25, 14)], [(0, i, i+1) for i in range(1, 14)]))
# ───────────── 潜口 2x2 ─────────────
@reg
def ny_burrow():
    m = ready('ny_burrow', True); b, z = raft(m, .95, .95, .26, 10, .12); az = D(-58); M = Matrix.Translation((-.06, .08, z-.02)) @ Euler((0, 0, az)).to_matrix().to_4x4()
    # 泥丘被什么东西从里头拱开：一圈翻卷的厚唇，洞口斜朝天
    H = [xf(lathe([(.82, -.05), (.80, .12), (.66, .40), (.46, .66), (.22, .80), (0, .84)], 20, 2, wobble=.06, seed=3), (-.12, 0, 0), (0, 0, 0), (1, 1.05, 1))]; X = Matrix.Translation((.26, 0, .44)) @ Euler((0, D(42), 0)).to_matrix().to_4x4()
    H += [tilt(lathe([(.62, -.42), (.60, -.1), (.52, .10), (.30, .12), (0, .1)], 18, 1), X)]; q = clay(H, .05, 4, 2400, 6, .04, 1.8, .17, .035, [((.3, 1, .2), 3.0, .05)]); XI = X.inverted()
    for v in q.vertices:
        l = XI @ v.co; e = math.hypot(l.x, l.y)/.40
        if e < 1.1 and l.z > -.35: v.co = X @ Vector((l.x, l.y, min(l.z, .10-.55*max(0, 1-(e/1.1)**4)**.7)))
    hd = tilt(q, M); b.add(hd, dry(hd, -.06, .8, 2.2, 3, .6), 0, .04)
    for k, (r, w, zz) in enumerate(((.42, .125, .14), (.53, .10, .06))): P = [tuple(X @ Vector((r*C(a)*(1+.05*S(3*a+k)), r*S(a)*1.02, zz+.03*S(2*a+k)))) for a in np.linspace(0, TAU, 25)]; b.add(tilt(tube(P, [w*(1+.15*S(i*1.7+k)) for i in range(25)], 8, 1), M), MAIN, 0, .02)
    b.add(tilt(lathe([(.41, .12), (.37, -.05), (.28, -.22), (0, -.28)][::-1], 22, 1), M @ X), IRON, 0, .2, .18); 
    # 洞口淌出来的湿泥与爪痕，压着的染席、骨架似的弯苇
    wp = M @ Vector((.93, .02, 0)); pond(b, loop(.33, .24, 2, wp.x, wp.y, .3, .10, 5), z+.105, 0, SECOND, 22, (0, .6, 1.), 4, (wp.x, wp.y)); b.add(coilwall(loop(.35, .26, 2, wp.x, wp.y, .3, .10, 5), 1, .055, segs=26, seed=4, z0=z+.02), MAIN)
    bh = bvh_of([hd]); fz = lambda x, y: down(bh, x, y, 9, z)
    def f(u, v): p = M @ Vector((lerp(-.10, -.92, v), lerp(-.40, .42, u), 0)); return (p.x, p.y, fz(p.x, p.y)+.02)
    drape(b, f, 7, 8, .05, 1., .013, 4, tfn=lambda u, v: 0. if .40 < v < .54 else 1.)
    on(b, bh, rng_(6), 20, lambda g: ((g.uniform(-.7, .5), g.uniform(-.6, .7), 5), (0, 0, -1)), 3, (.05, .10)); f1 = flag(m, b, -.62, .62, z+.05, 1.95, .62, .50, D(-35), 3, r=.04); f2 = flag(m, b, .74, .30, z-.02, 1.15, .36, .32, D(-60), 6, 'flag2', r=.03); r1 = m.part('reed', (.52, .70, z), 'base'); reeds(r1, .50, .70, z, 12, 1.0, .16, 5)
    shells(b, spread(10, .20, 3, (-.62, -.70), z), 6, (.05, .09)); sticks(b, [((-.80, -.30, z), (-.50, -.42, z+.62)), ((.30, .52, z+.3), (.62, .82, z+.95))], 3, .055)
    bu = Bubbles(m, 'base', [(*(M @ X @ Vector((.24, .06, -.02))), .06)], MAIN, 5, .4); m.anchors = {'smoke': [tuple(M @ X @ Vector((0, 0, .1)))], 'spawn': [tuple(M @ Vector((1.2, 0, 0)))]}
    def idle(t): d = dict(flag=fl(t), flag2=fl(t, 1., 2), reed=sway(t, .06)); d.update(bu(t)); return d
    m.clip('idle', 4., idle); m.float_clips(); return m
