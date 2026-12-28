"""拾泥人 ny_worker：弓着背的小个子，背一只苇编的篓，篓里衬着染过的布；手里是一片河蚌绑成的铲。"""
from mud import *
def build():
    m = MudModel('ny_worker'); hz = .42
    legs = {'L': ((0, .12, hz), (.07, .14, 0), .20, .175, (1, .35, 0), .25), 'R': ((0, -.12, hz), (-.05, -.15, 0), .20, .175, (1, -.35, 0), -.30)}
    rig = MRig((0, 0, hz), legs, {'L': ((.10, .25, .86), .215, .225), 'R': ((.10, -.25, .84), .215, .225)}, (.17, 0, .93), ank=.085, feet=True, held={'L': 'W', 'R': 'W'},
        base=dict(w=(.36, -.36, .72, .10, .05, .12, 0, 0), gL=0., hL=(.34, .20, .70), gpL=(0, 0, -.2), eL=(-.4, .9, -.35), eR=(-.5, -.8, -.4), ld=0., gz=0.))
    b = m.part('body'); h = m.part('head')
    c = Clay(.08, 23, .014, 7); c.ell((-.02, 0, .54), (.245, .245, .17)).ell((.02, 0, .70), (.235, .25, .19)).ell((.075, 0, .86), (.20, .275, .135)).ell((-.07, 0, .84), (.15, .20, .14)).ell((.10, 0, .60), (.17, .19, .13))
    c.coils((-.02, 0, .40), (.08, 0, .96), .10, .010, 8, .5); c.strokes((0, 0, .72), (.8, .6, 0), (0, .3, 1), .024, .11).prints(14, (.042, .058), (.016, .026), lambda p, n: p[2] > .45, 1.5, 4); ns = noisef(6, 7.)
    b.clay(c.mesh(1050, .015), MAIN, [(lambda p: p.z-.925-.09*ns(p), SECOND, 0.), (lambda p: .49+.05*ns(p)-p.z, CLAY, 0.)])
    b.add(band(c, Matrix.Translation((0, 0, .575)) @ Matrix.Rotation(.10, 4, 'Y'), .055, .020, 32, seed=2, wav=.012), CLOTH, 1.)   # 腰布
    for sg in (1, -1): b.add(tube([(-.20, sg*.13, .90), (-.06, sg*.145, .985), (.09, sg*.155, 1.00), (.215, sg*.165, .93), (.275, sg*.16, .80), (.23, sg*.17, .66), (.05, sg*.235, .60), (-.16, sg*.17, .62)], .021, segs=6, sub=3), CLOTH)
    # 头：低着，前探；后脑裹一角布巾
    c = Clay(.05, 31, .014, 9); c.ell((.255, 0, 1.03), (.155, .165, .15)).ell((.17, 0, .95), (.13, .14, .09)); c.face((.255, 0, 1.030), (1, 0, .02), .031, .070, .034, .030, .070); c.prints(5, (.038, .050), (.013, .02), lambda p, n: p[0] < .28, 1.6, 3)
    h.clay(c.mesh(520, .012), MAIN, [(lambda p: .925-p.z, CLAY, 0.)])
    hc = Matrix.Translation((.245, 0, 1.085)) @ Matrix.Rotation(-.42, 4, 'Y'); h.add(band(c, hc, .075, .020, 26, seed=6, wav=.008), CLOTH, 1.); kn = c.on((.24, 0, 1.06), (-1, .18, .02)); h.add(xf(lump(.040, 2, .3, 1), kn.translation), CLOTH, 1.)
    for s, y in ((0, .05), (1, -.035)): q = kn.translation; h.add(strip([q, q+V3((-.05, y*.5, .02)), q+V3((-.10, y, -.045))], [.03, .055, .05], (0, 0, 1), .010, 0, s), CLOTH, 1.)
    for n in 'LR':
        sh, el, ha, po = rig.rest['arm'+n]; m.part('arm'+n).clay(limb(sh, el, .080, .064, ord(n), .015, 2, 150)); m.part('fore'+n).clay(limb(el, ha, .064, .056, ord(n)+3, .015, 2, 220, hand=mitt(.064)), MAIN, [(lambda p, e=el, a=ha: (p-e).dot((a-e).normalized())-.155+.03*sin(p.x*37+p.z*29), CLAY, 0.)])
        hp, k_, an, po = rig.rest['leg'+n]; m.part('leg'+n).clay(limb(hp, k_, .105, .082, ord(n)+7, .01, 2, 150)); m.part('shin'+n).clay(limb(k_, an, .082, .070, ord(n)+9, .01, 2, 130), CLAY); m.part('foot'+n).add(tf(foot(.29, .19, .115, ord(n)), rig.rest['foot'+n]), CLAY)
    # 背篓
    BP = V3((-.20, 0, .80)); bk = m.part('basket', BP); BM = Matrix.Translation((-.36, 0, .585)) @ Matrix.Rotation(-.20, 4, 'Y')
    bk.add(tf(basket(0, .56, .165, .275, 11, 28, .015, 1.08), BM), WOOD); bk.add(tf(wattle(.268, .565, .026, 14, 1.08), BM), WOOD)
    bk.add(tf(lathe([(.0, .40), (.12, .405), (.20, .43), (.240, .50), (.255, .575), (.290, .590), (.306, .56), (.310, .525), (.292, .52)], segs=22, sub=1, wobble=.03, seed=4, squash=1.08), BM), CLOTH, 1.)
    k = Clay(.05, 77, .02, 9); k.ell(BM @ V3((.01, 0, .455)), (.245, .26, .085), BM.to_euler()).ell(BM @ V3((-.05, .06, .50)), (.09, .08, .05)); k.prints(4, (.045, .06), (.014, .024)); bk.clay(k.mesh(150, .018), CLAY)   # 篓底剩的泥
    for a in (.5, 1.9, 3.0, 4.3, 5.6): bk.add(tf(reed((cos(a)*.17, sin(a)*.18, -.03), (cos(a)*.302, sin(a)*.325, .67+.05*sin(a*7)), .013, 3), BM), WOOD)
    bk.add(tf(lathe([(.232, .20), (.252, .205), (.256, .235), (.240, .245)], segs=22, sub=1, squash=1.08), BM), CLOTH)
    # 两种货：一堆湿泥／一堆碎瓷与贝
    LP = BM @ V3((0, 0, .50)); ld = m.part('load', LP); c = Clay(.05, 41, .02, 8); [c.ell(BM @ V3(p), r) for p, r in (((0, 0, .54), (.235, .25, .11)), ((-.05, .05, .64), .14), ((.08, -.07, .62), .115), ((.02, .02, .74), .085))]; c.prints(9, (.05, .065), (.02, .03), None, 1.4, 2); ld.clay(c.mesh(420, .018), CLAY, [(lambda p: ns(p*2.)-.35, MAIN, 0.)])
    gl = m.part('shards', LP); gl.add(tf(lathe([(0, .50), (.20, .51), (.235, .545), (.14, .60), (0, .625)], segs=12, sub=1, wobble=.08), BM), SECOND); g = np.random.default_rng(3)
    for i in range(11): a = i*2.4; r = .05+.012*i; gl.add(tf(shard(g.uniform(.05, .085), i, .016), BM @ Matrix.Translation((r*cos(a), r*sin(a), .57+.05*(1-r/.2))) @ Matrix.Rotation(g.uniform(0, 6), 4, 'Z') @ Matrix.Rotation(g.uniform(-.7, .7), 4, 'Y')), SECOND if i % 3 else MAIN)
    gl.add(tf(mussel(.17, .08, .045, 7, 5), BM @ Matrix.Translation((-.10, .03, .66)) @ Matrix.Rotation(-.4, 4, 'Y')), SECOND)
    # 蚌铲
    W0 = hold(rig.base['w']); tl = m.part('tool'); k = Clay(.02, 9, .005, 14); k.chain([(0, 0, -.58), (.012, .004, -.25), (-.008, 0, .05), (.006, 0, .30), (0, 0, .42)], [.020, .024, .022, .025, .022]); k.cap((0, 0, -.12), (-.045, .02, -.06), .02, .012, .02)
    tl.add(tf(k.mesh(200, .012), W0), WOOD); tl.add(tf(mussel(.34, .135, .070, 9, 8), W0 @ Matrix.Translation((.018, 0, .345)) @ Matrix.Rotation(-PI/2, 4, 'Y') @ Matrix.Rotation(PI, 4, 'Z')  @ Matrix.Rotation(PI, 4, 'Z')), SECOND)
    for z in (.36, .395, .43): tl.add(tf(lathe([(.026, z-.016), (.040, z-.012), (.040, z+.012), (.026, z+.016)], segs=8, sub=1), W0), CLOTH)
    def extra(S, J, W, R):
        j = S['j']; W['tool'] = J['W'] @ R['W'].inverted(); B = about(BP, J['B'], (-j[1]*2.2+j[3]*.7, j[0]*2.2+j[4]*.7+j[2]*1.2, j[5]*.6)); W['basket'] = B
        for n, ch in (('load', 'ld'), ('shards', 'gz')): q = float(S[ch][0]); w = max(-.16, min(.16, j[2]*2.6)); W[n] = about(LP, B, (0, 0, 0), ((1-w*.5), (1-w*.5), 1+w)) if q > .5 else about(LP, B, (0, 0, 0), (.001,)*3, (0, 0, -.15))
    rig.extra = extra; st = rig.st; Bw = rig.base['w']
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0, tw=0): return Bw+np.array([x, y, z, yw, ro, pi, tw, 0])
    def idle(t):
        a = TAU*t/3.2; k = bell(t, 1.1, .7); g = bell(t, 2.4, .4); return st(b=(0, .016*sin(a), -.010-.010*cos(a)+.02*g), sq=.018*cos(2*a)+.05*g, br=(-.03*sin(a), .02+.012*cos(a)-.10*g, .03*sin(a)), h=(.10*k, .04+.05*k-.10*g, .55*k-.12*sin(a)), hL=(.34, .20-.05*g, .70+.012*cos(a-.7)+.06*g), w=wd(0, 0, 0, 0, .02*sin(a), .02*sin(a)))
    def wf(S, ph, c): S['w'] = np.array([.24-.13*cos(c), -.38, .70+.02*pulse(ph, .3), .05, .10, 1.10-.12*cos(c), 0, .02]); S['hL'] = np.array([.26+.16*cos(c), .30, .66+.03*pulse(ph, .3)]); S['sq'] = np.array([.03*cos(2*(c-.4))])
    def cf(S, ph, c, g=0): S.update(w=np.array([.36-.06*cos(c), -.33, .74+.02*pulse(ph, .3), .05, .04, .35-.06*cos(c), 0, -.02]), gL=np.array([0.]), hL=np.array([.265, .16, .80+.015*pulse(ph, .35)]), eL=np.array([-.2, .8, -.9]), ld=np.array([1.-g]), gz=np.array([float(g)])); S['sq'] = np.array([-.04+.03*cos(2*(c-.4))])
    two = dict(gL=1., gR=1., eL=(-.2, .9, -.3), eR=(-.3, -.9, -.3), gpL=(0, 0, .10), gpR=(0, 0, -.15)); FT = dict(fL=(.16, .16, 0, 0, .25), fR=(-.10, -.16, 0, 0, -.45))
    # 挖：蚌口朝下戳进泥里，压柄一撬，翻起来
    d0 = st(b=(0, 0, -.02), br=(0, .10, 0), w=(.40, .02, .74, 0, 0, 1.95, 0, 0), **two, **FT); d1 = st(b=(-.06, 0, .02), sq=.08, br=(.02, -.14, -.16), h=(0, -.02, .12), w=(.27, .0, 1.00, 0, 0, 1.65, 0, 0), **two, **FT)
    d2 = st(b=(.08, 0, -.12), sq=-.10, br=(0, .40, .06), h=(0, -.18, 0), w=(.33, .0, .72, 0, 0, 2.45, 0, 0), **two, **FT); d3 = st(b=(.04, 0, -.13), sq=-.06, br=(0, .32, .02), h=(0, -.12, .05), w=(.31, .02, .68, 0, 0, 2.10, 0, 0), **two, **FT); d4 = st(b=(-.02, 0, -.04), sq=.05, br=(.04, .02, .22), h=(0, .0, .10), w=(.36, .06, .82, .30, 0, 1.45, 0, 0), **two, **FT)
    WK = [(0, 'lin', d0), (.36, 'io', d1), (.60, 'in', d2), (.80, 'io', d3), (1.0, 'out', d4), (1.2, 'io', d0)]
    b0 = st(b=(.02, 0, -.05), br=(0, .16, 0), w=(.36, .0, .84, 0, 0, 1.45, 0, 0), **two, **FT); b1 = st(b=(-.02, 0, 0), sq=.05, br=(0, -.04, -.10), h=(0, -.04, .08), w=(.31, .0, 1.02, 0, 0, .80, 0, 0), **two, **FT); b2 = st(b=(.07, 0, -.08), sq=-.08, br=(0, .28, .05), h=(0, -.12, 0), w=(.37, .0, .80, 0, 0, 1.75, 0, 0), **two, **FT)
    BK = [(0, 'lin', b0), (.24, 'io', b1), (.40, 'in', b2), (.52, 'out', b0), (.62, 'io', b2), (.8, 'io', b0)]
    a1 = st(b=(-.05, 0, .0), sq=.08, br=(.05, -.16, -.40), h=(0, .02, .30), w=(.20, -.10, 1.06, -.2, 0, .05, 0, 0), **two, **FT); a2 = st(b=(.12, 0, -.08), sq=-.12, br=(-.03, .32, .32), h=(0, -.18, -.22), w=(.36, -.03, .82, .1, 0, 1.75, 0, 0), **two, **FT); a3 = st(b=(.11, 0, -.08), br=(-.03, .34, .40), h=(0, -.18, -.25), w=(.34, .0, .72, .15, 0, 2.05, 0, 0), **two, **FT)
    AK = [(0, 'lin', st()), (.11, 'io', a1), (.20, 'in', a2), (.28, 'out', a3), (.52, 'io', b0), (.95, 'io', st())]
    kw = dict(duty=.38, lift=.12, toe=.15, heel=.07, track=.13, yawf=.16, drop=.045, bob=.026, sway=.035, roll=.09, yaw=.12)
    ci = lambda g: (lambda t: (lambda S, a: (cf(S, 0, PI/2, g), S.update(b=np.array([0, .014*sin(a), -.03-.008*cos(a)]), br=np.array([-.02*sin(a), .10+.012*cos(a), .02*sin(a)]), h=np.array([.02*sin(a), -.06, .30*bell(t, 1.4, .7)-.08*sin(a)])), S)[2])(st(), TAU*t/3.2))
    clip(m, rig, 'idle', 3.2, idle, True); clip(m, rig, 'walk', .4, gait(rig, 3.3, .4, lean=.10, fn=wf, **kw), True, freq=3.)
    for g, n in ((0, 'carry'), (1, 'carry_glaze')): clip(m, rig, n, .4, gait(rig, 3.3, .4, lean=.20, fn=lambda S, ph, c, g=g: cf(S, ph, c, g), **{**kw, 'yaw': .07, 'drop': .055}), True, freq=3.); clip(m, rig, n+'_idle', 3.2, ci(g), True)
    clip(m, rig, 'work', 1.2, Track(WK, 1.2, True), True, {'hit': .6}); clip(m, rig, 'build', .8, Track(BK, .8, True), True, {'hit': .4}); clip(m, rig, 'attack', .95, Track(AK, .95), False, {'hit': .2}); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 3.3, [('walk', [0, .1, .2, .3]), ('carry', [0, .1, .2]), ('work', [.0, .36, .6, .8, 1.0]), ('attack', [.11, .2, .28, .5])], 1.4, .68)
