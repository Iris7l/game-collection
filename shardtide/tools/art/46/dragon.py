"""龙窑炮：一条斜卧的龙窑，一节套一节，拱背上淋灰挂釉，尾是火膛，头是炮口。架在滚木车上，行走时滚木无滑滚动；架设时前撑立起、驻锄入地、窑头抬高。"""
from jk import *
NV = Vector; T0 = .22; O = NV((0, 0, 1.13)); H = NV((-1.05, 0, .62)); DEP = .30; WT = .65; SPD = 2.0; LR = SPD*WT/(2*PI)
RT = Matrix.Rotation(-T0, 4, 'Y'); AX = NV((C(T0), 0, S(T0)))
def loc(c): return RT.inverted() @ (Vector(c)-O)
def K(m, axis=True):
    if axis: m = xf(m, rot=(0, PI/2, 0)); m = warp(m, lambda v: NV((v.x, v.y, v.z*(.84 if v.z < 0 else 1.03))))
    m = xf(m, tuple(O), (0, -T0, 0)); return flipfix(m)
def dripf(u, seed, n=5, w=.034, lo=.08, hi=.22):
    rng = np.random.default_rng(seed); c = (np.arange(n)+rng.uniform(.2, .8, n))/n; h = rng.uniform(lo, hi, n); return max(h[i]*math.exp(-abs((u-c[i])*.52/w)**2.4) for i in range(n))
def flame(L, r, seed=0):
    """火舌：三条弯起的火焰，朝 -X。"""
    out = []; rng = np.random.default_rng(seed)
    for i, (y, z, k) in enumerate(((0, .03, 1.), (.13, -.05, .70), (-.12, -.04, .78), (.02, .15, .62))):
        l = L*k; out.append(tube([(0, y, z), (-l*.35, y*1.15, z+.02), (-l*.72, y*.9, z+.10*l), (-l, y*.6, z+.26*l)], [r*k*.8, r*k, r*k*.52, .004], segs=7, sub=2))
    return join(*out)
def build():
    m = GModel('js_dragon')
    b = m.part('base', (0, 0, .45))
    for k in (1, -1):   # 两根长枕木，前端翘起；榫接横档；铁箍
        bm = tube([(-1.30, k*.50, .490), (-.6, k*.50, .485), (.4, k*.50, .485), (1.0, k*.50, .50), (1.36, k*.49, .60)], [.078, .085, .085, .082, .062], segs=8, sub=2); b.add(bm, WOOD)
        for x in (-1.16, -.12, .78): b.add(xf(lathe([(.086, -.035), (.100, -.03), (.100, .03), (.086, .035)], segs=10, sub=1), (x, k*.50, .487), (0, PI/2, 0)), IRON)
        for x in (-.95, -.32, .32, .95):  # 滚木的铁轴承
            b.add(tube([(x-.075, k*.63, .43), (x-.06, k*.63, .20), (x, k*.63, .135), (x+.06, k*.63, .20), (x+.075, k*.63, .43)], [.022, .026, .028, .026, .022], segs=5, sub=2), IRON)
            b.add(slab((.20, .20, .06), .012, (x, k*.58, .425)), WOOD)
        # 前鞍：两根斜柱托着窑腹
        b.add(tube([(.92, k*.50, .50), (.80, k*.42, .78), (.72, k*.34, 1.02)], [.072, .066, .060], segs=7, sub=2), WOOD); b.add(tube([(.50, k*.50, .50), (.60, k*.42, .78), (.68, k*.34, 1.00)], [.060, .056, .052], segs=7, sub=2), WOOD)
    for x in (-1.12, -.64, .0, .64, 1.14): b.add(tube([(x, -.56, .515), (x, 0, .505), (x, .56, .515)], .052, segs=6, sub=1), WOOD)
    b.add(tube([(.70, -.40, .98), (.70, -.2, .945), (.70, 0, .93), (.70, .2, .945), (.70, .40, .98)], .062, segs=7, sub=1), WOOD)
    b.glaze(hand(xf(slab((.62, .66, .24), .05, (0, 0, 0), taper=.82), (-.86, 0, .60), (0, -T0*.6, 0)), .012, 4), CLAY)  # 火膛下的泥座
    # 备用炮丸与柴
    for i, (x, y, z) in enumerate(((.08, .20, .61), (.30, .17, .61), (.19, -.03, .60), (.18, .13, .76))): b.glaze(hand(lathe([(0, -.105), (.075, -.075), (.106, 0), (.075, .075), (0, .105)], segs=10, sub=2), .006, 6, i), MAIN) if False else b.add(xf(lathe([(0, -.105), (.075, -.075), (.106, 0), (.075, .075), (0, .105)], segs=10, sub=2, wobble=.04, seed=i), (x, y-.05, z)), MAIN if i % 2 else SECOND)
    for i, x in enumerate((-.95, -.32, .32, .95)):  # 滚木：树皮、节疤、年轮断口
        l = m.part(f'log{i}', (x, 0, LR)); rng = np.random.default_rng(i+3); hl = .80
        g = lathe([(0, -hl), (LR*.90, -hl), (LR, -hl+.025), (LR, -hl*.45), (LR*.985, 0), (LR, hl*.45), (LR, hl-.025), (LR*.90, hl), (0, hl)], segs=16, sub=1); g = warp(g, lambda v: NV((v.x*(1-.05*(abs(S(4*math.atan2(v.y, v.x)))**6)), v.y*(1-.05*(abs(S(4*math.atan2(v.y, v.x)))**6)), v.z))); l.add(flipfix(xf(xf(g, rot=(0, 0, i*1.3)), (x, 0, LR), (PI/2, 0, 0))), WOOD)
        for k in (1, -1):
            l.add(flipfix(xf(lathe([(0, 0), (LR*.80, 0), (LR*.78, .012), (LR*.42, .010), (LR*.40, .018), (0, .020)], segs=14, sub=1), (x, k*hl, LR), (-PI/2*k, 0, 0))), CLOTH); l.add(xf(slab((LR*1.3, .012, .022), 0, (0, 0, 0)), (x, k*(hl+.018), LR), (0, i*.9+.4, 0)), IRON)
            l.add(flipfix(xf(lathe([(LR*.97, -.03), (LR*1.0, -.028), (LR*1.0, .028), (LR*.97, .03)], segs=16, sub=1), (x, k*.70, LR), (PI/2, 0, 0))), IRON)
        for q in range(3): a = rng.uniform(0, 6.28); y = rng.uniform(-.4, .4); l.add(xf(lathe([(.045, -.03), (.034, .012), (0, .016)], segs=6, sub=1), (x+C(a)*LR*.96, y, LR+S(a)*LR*.96), (0, PI/2-a, 0)), WOOD)
    # ---- 窑身
    A = m.part('kA', H, 'base'); sB = -.40; sC = .56
    B = m.part('kB', O+AX*sB, 'kA'); D = m.part('kC', O+AX*sC, 'kB')
    def sect(p, prof, s0, s1, R, seed, team=True, seg=20, sub=1):
        g = hand(K(lathe(prof, segs=seg, sub=sub, wobble=.010, seed=seed)), .009, 4, seed)
        def ash(c): q = loc(c); return q.z-(.36*R-dripf((q.x-s0)/(s1-s0) % 1, seed+(q.y > 0)*7, 3, .065, .06, .30))
        def raw(c): q = loc(c); return -.50*R+.02*S(q.x*21)-q.z
        L = [(ash, SECOND, 0.), (raw, CLAY, 0., None, 0)]
        if team:
            def tm(c): q = loc(c); u = (q.x-s0)/(s1-s0); return min(q.x-s0-.055, s1-.050-q.x, q.z-(.80*R-dripf(u % 1, seed+30+(q.y > 0)*5, 3, .060, .03, .24)))
            L.append((tm, SECOND, 1.))
        p.glaze(g, MAIN, L, fine=.010)
    def ring(p, s, r, n, t=.032, seed=1): p.glaze(K(xf(pinched(r, 0, t, n, .42, segs=n*2, sect=5, seed=seed), (0, 0, s))), MAIN, [(lambda c: loc(c).z-.62*r, SECOND, 0.)])
    def segp(s0, s1, r0, r1): rm = max(r0, r1); return [(r0*.86, s0+.02), (r0*1.03, s0-.025), (r0*1.105, s0-.005), (r0*1.11, s0+.035), (r0*1.045, s0+.075), (r0*1.035, s0+.14), (rm*1.055, (s0+s1)/2-.02), (rm*1.045, (s0+s1)/2+.06), (r1*1.01, s1-.09), (r1*.93, s1-.02), (r1*.86, s1+.03)]
    def hole(p, s, r, k):   # 投柴孔：泥圈里一汪火
        a = .30; q = NV((s, k*r*C(a), r*S(a)*1.03)); n = NV((0, k*C(a), S(a))); M = Matrix.Translation(O) @ RT @ Matrix.Translation(q) @ NV((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4()
        for g, mt in ((lathe([(.058, -.02), (.092, -.01), (.098, .020), (.080, .044), (.060, .040), (.054, .0)], segs=10, sub=1), CLAY), (lathe([(.062, .0), (.050, .014), (0, .020)], segs=8, sub=1), EMBER)): g = g.copy(); g.transform(M); p.add(g, mt)
    def fin(p, s, r, h):    # 脊瓦：背鳍
        g = xf(tube([(0, 0, -.05), (-.01, 0, h*.35), (-.055, 0, h*.75), (-.13, 0, h)], [.105, .10, .070, .014], segs=8, sub=2), scale=(1, .34, 1)); p.glaze(xf(xf(g, (s, 0, r*1.03)), tuple(O), (0, -T0, 0)), MAIN, [(lambda c: loc(c).z-r-h*.55, SECOND, 0.)])
    # 火膛节：尾口敞开，炭火与铁栅
    sect(A, [(.25, -1.22), (.265, -1.36), (.31, -1.425), (.37, -1.43), (.42, -1.38), (.49, -1.24), (.535, -1.06), (.525, -.93), (.47, -.86)], -1.43, -.88, .52, 1, team=False, sub=2)
    A.add(K(lathe([(0, -1.235), (.262, -1.235), (.262, -1.25), (0, -1.262)], segs=14, sub=1)), EMBER)
    for i in range(6): a = i*1.05; A.add(K(xf(lathe([(0, -.05), (.05, 0), (0, .05)], segs=5, sub=1), (.13*C(a), .15*S(a), -1.28))), IRON if i == 2 else EMBER)
    for y in (-.13, 0, .13): A.add(K(tube([(-.25, y, -1.385), (.25, y, -1.385)], .017, segs=5, sub=1)), IRON)
    A.glaze(K(xf(pinched(.375, 0, .036, 16, .4, segs=32, sect=6, seed=2), (0, 0, -1.415))), CLAY)
    sect(A, segp(-.88, -.40, .505, .49), -.88, -.40, .50, 2); ring(A, -.84, .565, 20, seed=3)
    # 尾上短烟囱，压住尾部的分量
    ch = xf(lathe([(.125, -.10), (.120, .10), (.108, .26), (.118, .36), (.150, .40), (.152, .435), (.122, .44), (.098, .38), (.092, .20), (0, .18)], segs=14, sub=1, wobble=.02), tuple(O+RT @ NV((-1.10, 0, .47))), (0, -.20, 0)); A.glaze(ch, MAIN, [(lambda c: c.z-1.66+.03*S(math.atan2(c.y, c.x+1.15)*4), SECOND, 0.)]); A.add(xf(lathe([(0, .20), (.092, .20), (.05, .235), (0, .24)], segs=8, sub=1), tuple(O+RT @ NV((-1.10, 0, .47))), (0, -.20, 0)), EMBER)
    sect(B, segp(-.40, .08, .49, .47), -.40, .08, .48, 3); sect(B, segp(.08, .56, .47, .445), .08, .56, .46, 4); ring(B, -.36, .545, 20, seed=4); ring(B, .12, .522, 19, seed=5)
    sect(D, [(.38, .58), (.462, .535), (.496, .555), (.498, .595), (.468, .635), (.455, .72), (.425, .88), (.375, 1.02), (.345, 1.13), (.362, 1.22), (.425, 1.31), (.468, 1.37), (.470, 1.42), (.425, 1.445), (.345, 1.42), (.285, 1.34), (.265, 1.15), (.255, .92), (0, .90)], .56, 1.05, .44, 5)
    ring(D, .60, .492, 18, seed=6); ring(D, 1.13, .350, 14, .028, seed=7); D.add(K(lathe([(0, .905), (.25, .905), (.20, .95), (0, .97)], segs=12, sub=1)), EMBER)
    for s in (-.64,): [hole(A, s, .535, k) for k in (1, -1)]; fin(A, s, .52, .17)
    for s in (-.16, .32): [hole(B, s, .505 if s < 0 else .485, k) for k in (1, -1)]; fin(B, s, .50 if s < 0 else .48, .19)
    fin(D, .80, .44, .21)
    for k in (1, -1):   # 炮口双耳，像龙的须鬣向后卷
        g = tube([(1.33, k*.40, .12), (1.30, k*.53, .24), (1.17, k*.58, .33), (1.03, k*.52, .31), (.99, k*.42, .20)], [.055, .058, .054, .046, .034], segs=7, sub=3); D.glaze(xf(g, tuple(O), (0, -T0, 0)), MAIN, [(lambda c: loc(c).z-.27, SECOND, 0.)])
        B.add(xf(tube([(.40, k*.42, 0), (.40, k*.63, 0)], .055, segs=8, sub=1), tuple(O), (0, -T0, 0)), IRON); B.add(xf(lathe([(.080, -.02), (.085, 0), (.07, .02), (0, .024)], segs=9, sub=1), tuple(O+RT @ NV((.40, k*.635, 0))), (-PI/2*k, 0, 0)), IRON)
    fl = m.part('flame', O+RT @ NV((-1.30, 0, 0)), 'kA'); fl.add(xf(flame(.62, .10), tuple(O+RT @ NV((-1.32, 0, -.02))), (0, -T0, 0)), EMBER)
    BP = O+AX*1.20; ba = m.part('ball', BP, 'kC'); ba.add(xf(lathe([(0, -.21), (.14, -.16), (.215, 0), (.14, .16), (0, .21)], segs=12, sub=2, wobble=.05), tuple(BP)), EMBER)
    # 前撑：竖起时顶住耳轴
    tr = O+RT @ NV((.40, 0, 0)); R1 = Matrix.Rotation(-DEP, 4, 'Y'); tg = H+R1 @ (tr-H); P0 = NV((.62, 0, .50)); pv = tg-P0; plen = pv.length; pang = math.atan2(-pv.x, pv.z); FOLD = -(PI/2-pang)+.02
    for k, n in ((1, 'propL'), (-1, 'propR')):
        p = m.part(n, (P0.x, k*.605, P0.z), 'base'); a, z = (P0.x, k*.605, P0.z), (tg.x, k*.605, tg.z); d = pv.normalized(); sd = NV((d.z, 0, -d.x))
        p.add(tube([a, tuple(Vector(a)+d*plen*.5), tuple(Vector(a)+d*(plen-.10))], [.058, .062, .052], segs=8, sub=2), WOOD); e = Vector(a)+d*(plen-.12)
        p.add(tube([tuple(e+sd*.095+d*.12), tuple(e+sd*.075), tuple(e-d*.02), tuple(e-sd*.075), tuple(e-sd*.095+d*.12)], [.022, .030, .034, .030, .022], segs=6, sub=2), IRON); p.add(xf(lathe([(.09, -.03), (.09, .03)], segs=9, sub=1), a, (PI/2, 0, 0)), IRON)
        q = Vector(a)+d*plen*.42; p.add(xf(lathe([(.062, -.05), (.072, -.045), (.072, .045), (.062, .05)], segs=8, sub=1), tuple(q), (0, -pang, 0)), CLOTH, 1.)
    sp = m.part('spade', (-1.20, 0, .46), 'base')
    for k in (1, -1): sp.add(tube([(-1.20, k*.36, .46), (-1.44, k*.34, .30), (-1.62, k*.30, .06)], [.045, .048, .040], segs=6, sub=2), WOOD)
    sp.add(xf(slab((.05, .84, .30), .014), (-1.645, 0, .07), (0, .42, 0)), IRON); sp.add(tube([(-1.20, -.52, .46), (-1.20, .52, .46)], .036, segs=6, sub=1), IRON)
    PF = .52
    # ---- 姿态
    def pose(d=0., bx=0., bz=0., br=(0, 0, 0), ks=(0, 0, 0), kr=((0, 0, 0),)*3, sc=(1, 1, 1), fs=(.6, .6, .6), ball=None, roll=0., raise_=0., prop=None, spade=None):
        """ks: 每节沿窑轴的位移；kr: 每节附加转角；sc: 每节鼓胀"""
        pr = d if prop is None else prop; sd = d if spade is None else spade; p = dict(base=dict(loc=(bx, 0, bz), rot=br)); ax = lambda s: tuple(AX*s)
        for n, s, r, q in zip(('kA', 'kB', 'kC'), ks, kr, sc): p[n] = dict(loc=ax(s), rot=r, scale=(1+(q-1)*.3, q, q))
        r = kr[0]; p['kA']['rot'] = (r[0], r[1]-DEP*d-raise_, r[2]); p['flame'] = dict(scale=tuple(max(.001, x) for x in fs))
        p['ball'] = dict(scale=.001) if ball is None else dict(loc=ax(ball), scale=1.)
        for n in ('propL', 'propR'): p[n] = dict(rot=(0, FOLD*(1-pr), 0))
        p['spade'] = dict(rot=(0, PF*(1-sd), 0))
        for i in range(4): p[f'log{i}'] = dict(loc=(bx, 0, 0), rot=(0, roll+bx/LR, 0))
        return p
    fk = lambda t, k=1., s=0: (k*(.62+.10*S(t*2*PI*3+s)+.05*S(t*2*PI*7+s*2)), .72+.07*S(t*2*PI*5+1), .72+.09*S(t*2*PI*4+2))
    def breathe(t, d, amp=1.):
        a = 2*PI*t; w = lambda ph: S(a-ph)*amp   # 一呼一吸从火膛传到炮口
        return pose(d, 0, 0, (0, 0, 0), (0, .010*w(.5), .012*w(1.0)), ((0, .008*w(0), 0), (0, -.010*w(.6), .012*w(.2)), (0, -.018*w(1.1), .022*w(.6))), (1+.016*w(0), 1+.014*w(.8), 1+.012*w(1.6)), fk(t, 1+.12*w(0)))
    m.clip('idle', 3.0, lambda t: breathe(t, 0)); m.clip('deployed_idle', 3.0, lambda t: breathe(t, 1, .8))
    def walk(t):   # 滚木滚，窑身一节一节跟着扭
        a = 2*PI*t; return pose(0, 0, .008*S(2*a)+.004*S(4*a+1), (.008*S(a), .009*S(2*a+.6), 0), (0, .008*S(2*a-.6), .010*S(2*a-1.2)), ((.010*S(a-.3), .010*S(2*a-.4), .010*S(a)), (.012*S(a-.9), .008*S(2*a-1), .024*S(a-.8)), (.014*S(a-1.5), .012*S(2*a-1.6), .032*S(a-1.6))), fs=(.78+.10*S(2*a), .75, .72+.08*S(4*a)), roll=a)
    m.clip('walk', WT, walk)
    AT = 2.6; HI = .8
    def attack(d):
        def f(t):
            s = t*AT; fr = 1-.45*d
            inh = key(s, [(0, 0), (.62, 1, 's'), (.78, 1.15, 'l'), (.84, -.35, 'x'), (1.05, .1), (1.4, 0), (AT, 0)]); sh = S(s*2*PI*11)*key(s, [(0, 0), (.35, 0), (.76, 1, 'i'), (.8, 0, 'l'), (AT, 0)])
            wave = lambda dl: math.exp(-((s-HI+.30-dl)/.12)**2)     # 火从尾往头涌，一节一节鼓起
            rc = lambda dl: key(s-dl, [(0, 0), (.80, 0), (.86, 1, 'o'), (1.02, .92), (1.75, -.04), (1.95, 0), (9, 0)])
            j = ring_out(s, HI+.03, 5.5, 5.5)
            cb = -.045*inh if s < HI else 0
            return pose(d, -.20*fr*key(s, [(0, 0), (.6, -.12), (.80, -.10), (.90, 1, 'o'), (1.25, .95), (2.0, 0), (AT, 0)]), .018*abs(j)*fr, (0, -.070*fr*key(s, [(0, 0), (.80, 0), (.89, 1, 'o'), (1.10, -.25), (1.28, .08), (1.45, 0), (AT, 0)]), .006*sh),
                (cb*.4-.05*rc(.05), cb-.075*rc(.025), cb*1.2-.13*rc(0)),
                ((0, .012*inh-.030*rc(.04)+.010*j, .004*sh), (0, .020*inh-.02*rc(.02), .008*sh), (0, .035*inh-.055*rc(0)+.02*j, .012*sh)),
                (1+.03*inh+.085*wave(0), 1+.02*inh+.085*wave(.12), 1+.015*inh+.085*wave(.24)),
                tuple(x*k for x, k in zip(fk(t*3), (key(s, [(0, 1), (.6, 1.6), (.78, 2.0), (.84, 3.1, 'x'), (1.1, 1.8), (1.6, .7), (AT, 1)]), key(s, [(0, 1), (.7, 1.35), (.84, 2.0, 'x'), (1.2, 1.2), (AT, 1)]), key(s, [(0, 1), (.7, 1.35), (.84, 2.0, 'x'), (1.2, 1.2), (AT, 1)])))),
                ball=key(s, [(0, -.25), (.45, -.25), (.80, .22, 'i'), (.85, .9, 'l')]) if .40 < s < .83 else None, raise_=.02*inh)
        return f
    m.clip('attack', AT, attack(0), False, {'hit': HI}); m.clip('deployed_attack', AT, attack(1), False, {'hit': HI})
    DT = 1.8
    def deploy(t):
        s = t*DT; j = ring_out(s, 1.28, 6, 6); k = ring_out(s, .42, 7, 7)
        up = key(s, [(0, 0), (.18, -.04), (1.02, 1.10, 's'), (1.28, 1.0, 'i'), (DT, 1.0)])
        return pose(1., -.02*k, .014*abs(k)+.010*abs(j), (0, .012*k-.012*j, 0), (0, .012*S(up*3), .014*j), ((0, .008*j+DEP*(1-up), 0), (0, .05*S(PI*min(1, max(0, up))), 0), (0, .07*S(PI*min(1, max(0, up)))+.02*j, 0)), fs=fk(t*2, 1+.5*S(PI*t)), prop=key(s, [(0, 0), (.45, 0), (1.05, .96), (1.28, 1.0, 'i'), (DT, 1)]), spade=key(s, [(0, 0), (.12, -.15), (.42, 1, 'i'), (DT, 1)]))
    m.clip('deploy', DT, deploy, False, {'spade': .42, 'lock': 1.28})
    m.speeds = {'walk': SPD}; m.feet = []; m.act = []; return m
