"""捏匠 ny_shaper：瘦高个，四条胳膊不停地揉一团湿泥；腰里挂着水葫芦，脑后一个别着苇秆的发髻，身前身后垂着染过的长布。"""
from mud import *
def build():
    m = MudModel('ny_shaper'); hz = .74
    legs = {'L': ((0, .10, hz), (.09, .12, 0), .335, .325, (1, .28, 0), .20), 'R': ((0, -.10, hz), (-.07, -.13, 0), .335, .325, (1, -.28, 0), -.34)}
    arms = {'L': ((.03, .23, 1.50), .27, .27), 'R': ((.03, -.23, 1.48), .27, .27), 'l': ((.03, .19, 1.22), .24, .24), 'r': ((.03, -.19, 1.20), .24, .24)}; O = V3((.40, 0, 1.23))
    rig = MRig((0, 0, hz), legs, arms, (.05, 0, 1.62), ank=.08, feet=True, jh=(.5, .9),
        base=dict(hL=(.40, .10, 1.36), hR=(.38, -.12, 1.33), hl_=(0,), eL=(-.2, .9, .25), eR=(-.2, -.9, .25), el=(-.2, .9, -.5), er=(-.2, -.9, -.5), o=(*O, 0, 0), os=(1, 1, 1), pz=0., pp=(.4, 0, 1.2)))
    rig.base['hl'] = np.zeros(3); rig.base['hr'] = np.array([.37, -.12, 1.12]); rig.base['hl4'] = np.array([.37, .13, 1.12])
    # 头的位移通道也叫 hl，与左下手重名：左下手改走 hl4
    J0 = rig.joints
    def joints(S): T = dict(S); T['hl'] = S['hl4']; return J0(T)
    rig.joints = joints; rig.rest = rig.joints(rig.base); S0 = rig.solve
    b = m.part('body'); h = m.part('head')
    c = Clay(.07, 73, .013, 7); c.ell((0, 0, .82), (.165, .175, .15)).ell((.0, 0, 1.02), (.125, .135, .18)).ell((.0, 0, 1.24), (.135, .165, .17)).ell((.01, 0, 1.45), (.135, .215, .115)).cap((.02, 0, 1.52), (.06, 0, 1.68), .075, .062)
    c.coils((0, 0, .70), (.02, 0, 1.60), .075, .010, 12, .5); c.prints(16, (.036, .050), (.015, .024), None, 1.5, 8); ns = noisef(18, 7.); b.clay(c.mesh(1150, .015), MAIN, [(lambda p: .80+.05*ns(p)-p.z, CLAY, 0.), (lambda p: min(ns(p*1.3)-.42, p.z-.9), SECOND, 0.)])
    # 长布：前后各一幅，从肩上搭过，腰间一道绳束住
    def cloth(sgn, w0, w1, z1, seed):
        R, V, F = 13, [], []; Z = np.linspace(1.545, .50, R); K = 7
        for i, z in enumerate(Z):
            w = (w0+(w1-w0)*(i/(R-1))**.8)*(1-.22*math.exp(-((z-.93)/.09)**2))
            for k in range(K):
                y = w*(k/(K-1)*2-1); zz = z+(0 if i < R-1 else .05*sin(k*2.3+seed)); q = c.hit(np.array([(0, y, max(z, .80))]), np.array([(sgn, 0, 0)]), .8)[0]; q = max(q, .115-.3*max(0, abs(y)-.1)); x = sgn*(q+.034+.10*max(0, .82-z)+.024*sin(k*2.1+z*7+seed)*min(1, max(0, 1.2-z)*2)); V.append((x, y, zz))
        n = len(V); V += [(x-sgn*.014, y, z) for x, y, z in V]
        for i in range(R-1):
            for k in range(K-1): f = (i*K+k, i*K+k+1, (i+1)*K+k+1, (i+1)*K+k); F += [f, tuple(n+q for q in f[::-1])]
            for k in (0, K-1): F.append((i*K+k, (i+1)*K+k, n+(i+1)*K+k, n+i*K+k))
        for i in (0, R-1): F += [(i*K+k, i*K+k+1, n+i*K+k+1, n+i*K+k) for k in range(K-1)]
        return JK.flipfix(mesh(V, F))
    fr = cloth(1, .105, .125, .5, 1); bk = cloth(-1, .100, .135, .5, 3); st_ = lambda q: np.array([0. if .60 < v.co.z < .635 or .555 < v.co.z < .575 else 1. for v in q.vertices])
    hem = lambda p: max(.016-abs(p.z-.645-.008*sin(p.y*40)), .009-abs(p.z-.595-.006*sin(p.y*31)), .013-abs(p.z-1.20-.010*sin(p.y*37)), .009-abs(p.z-1.25-.006*sin(p.y*29)))
    b.clay(fr, CLOTH, [(hem, CLOTH, 0.)], 0, 1.); b.clay(bk, CLOTH, [(hem, CLOTH, 0.)], 0, 1.); b.add(band(c, Matrix.Translation((.01, 0, 1.545)), .06, .040, 28, seed=3, wav=.008), CLOTH, 1.); b.add(band(c, Matrix.Translation((0, 0, .925)), .040, .034, 28, seed=5), CLOTH); b.add(band(c, Matrix.Translation((0, 0, .965)) @ Matrix.Rotation(.12, 4, 'X'), .030, .034, 28, seed=6), CLOTH)
    # 头：长圆，后脑拖一个髻，横插一根苇
    c = Clay(.06, 81, .013, 9); c.ell((.085, 0, 1.79), (.125, .125, .165)).ell((.02, 0, 1.90), (.13, .12, .11)).ell((-.10, .01, 1.965), (.10, .095, .085)).ell((.12, 0, 1.70), (.075, .085, .06)); c.face((.085, 0, 1.835), (1, 0, .03), .028, .060, .034, .030, .088); c.prints(6, (.036, .048), (.013, .02), lambda p, n: p[0] < .06, 1.5, 5); c.dent((-.03, 0, 1.93), .03, .012, (1, 4, 1))
    h.clay(c.mesh(620, .012), MAIN, [(lambda p: -.055-.02*ns(p*2)-p.x+.25*(p.z-1.95), SECOND, 0.)]); h.add(reed((-.11, -.24, 1.93), (-.10, .27, 2.02), .012, 4), WOOD); h.add(band(c, Matrix.Translation((-.045, 0, 1.93)) @ Matrix.Rotation(-1.15, 4, 'Y'), .055, .018, 20, seed=5, wav=.006, far=.5), CLOTH, 1.)
    for s, y in ((0, .02), (1, -.02)): h.add(strip([(-.17, y, 1.90), (-.225, y*2, 1.82), (-.215, y*3, 1.68)], [.035, .055, .045], (1, 0, 0), .010, 0, s), CLOTH, 1.)
    for n in 'LRlr':
        sh, el, ha, po = rig.rest['arm'+n]; k = 1. if n in 'LR' else .9; m.part('arm'+n).clay(limb(sh, el, .062*k, .047*k, ord(n), .010, 2, 120)); m.part('fore'+n).clay(limb(el, ha, .047*k, .042*k, ord(n)+3, .012, 1, 190, hand=mitt(.052*k)), MAIN, [(lambda p, e=el, a=ha: (p-e).dot((a-e).normalized())-.165+.025*sin(p.x*37+p.z*29), CLAY, 0.)])
        if n in 'LR':
            hp, k_, an, po = rig.rest['leg'+n]; m.part('leg'+n).clay(limb(hp, k_, .080, .058, ord(n)+7, .012, 2, 150)); m.part('shin'+n).clay(limb(k_, an, .058, .050, ord(n)+9, .012, 2, 150), CLAY); m.part('foot'+n).add(tf(foot(.29, .16, .10, ord(n)), rig.rest['foot'+n]), CLAY)
    # 那团泥，和揪下来的一小块
    c = Clay(.05, 91, .016, 9); c.ell(O, (.125, .120, .115)).ell(O+V3((.05, .05, .04)), (.075, .07, .07)).ell(O+V3((-.03, -.07, -.03)), (.07, .065, .07)); c.prints(12, (.036, .052), (.020, .030), None, 1.3, 9); m.part('ball', O).clay(c.mesh(420, .013), CLAY)
    c = Clay(.03, 92, .012, 12); c.ell((.4, 0, 1.2), (.060, .050, .048)); m.part('dab', (.4, 0, 1.2)).clay(c.mesh(110, .013), CLAY)
    # 水葫芦
    GP = V3((-.02, .185, .93)); g = m.part('gourd', GP); g.add(xf(pot([(0, -.30), (.055, -.295), (.095, -.25), (.105, -.20), (.085, -.145), (.050, -.115), (.054, -.085), (.062, -.055), (.045, -.025), (.022, -.012), (.0, -.01)], segs=14, sub=2, seed=4, wobble=.03), (GP.x, GP.y+.055, GP.z-.0)), SECOND); g.add(tube([GP+V3((0, .055, -.02)), GP+V3((.005, .058, .025))], .018, segs=6, sub=1), WOOD)
    g.add(xf(lathe([(.050, -.128), (.064, -.120), (.064, -.106), (.050, -.10)], segs=12, sub=1), (GP.x, GP.y+.055, GP.z)), CLOTH, 1.); g.add(tube([GP+V3((0, .11, -.11)), GP+V3((0, .09, -.04)), GP+V3((0, .0, .01))], .010, segs=5, sub=2), CLOTH)
    def extra(S, J, W, R):
        j = S['j']; o = S['o']; B = J['B']; q = max(-.2, min(.2, j[2]*2.)); W['ball'] = B @ Matrix.Translation(o[:3]) @ Euler((o[3], o[4], 0)).to_matrix().to_4x4() @ Matrix.Diagonal((S['os'][0]*(1-q*.5), S['os'][1]*(1-q*.5), S['os'][2]*(1+q), 1)) @ Matrix.Translation(-O)
        W['gourd'] = about(GP, B, (-j[1]*6+.10-.8*float(S['br'][0]), j[0]*6+.0-.8*float(S['br'][1]), 0)); z = max(.001, float(S['pz'][0])); W['dab'] = B @ Matrix.Translation(S['pp']) @ Matrix.Scale(z, 4) @ Matrix.Translation((-.4, 0, -1.2))
    rig.extra = extra; st = rig.st; Ov = np.array(O)
    def knead(S, a, amp=1.):
        """四只手轮流往里按：上面两只交替压，下面两只托着转。泥团跟着扁、跟着滚。"""
        s, c_ = sin(a), cos(a); o = Ov+np.array([.012*s, .014*c_, .010*sin(2*a)])*amp; S['o'] = np.r_[o, .55*s*amp, a % TAU*0+.45*c_*amp]; S['os'] = np.array([1+.13*sin(2*a)*amp, 1-.13*sin(2*a)*amp, 1-.09*cos(2*a)*amp])
        S['hL'] = o+np.array([.01+.045*c_, .085-.05*max(0, s), .125-.055*max(0, s)]); S['hR'] = o+np.array([.01-.045*c_, -.085+.05*max(0, -s), .125-.055*max(0, -s)]); S['hl4'] = o+np.array([-.02-.05*s, .11+.02*c_, -.085+.03*max(0, -c_)]); S['hr'] = o+np.array([-.02+.05*s, -.11+.02*c_, -.085+.03*max(0, c_)]); return S
    def idle(t): a = TAU*t/3.6; k = bell(t, 2.6, .7); S = st(b=(0, .018*sin(a), -.014-.010*cos(a)), sq=.018*cos(2*a), br=(-.03*sin(a), .03+.015*cos(a), .04*sin(a)), h=(.05*sin(a)+.10*k, .16-.16*k, .05*sin(3*a)+.35*k)); return knead(S, 3*a)
    def wf(S, ph, c): knead(S, TAU*ph, .8); S['sq'] = np.array([.025*cos(2*(c-.4))]); S['h'] = S['h']+np.array([0, .10, 0])
    # 修补：揪一块、抹上去、再按两下
    U = dict(o=(.32, .05, 1.20, 0, 0), hL=(.33, .12, 1.32), hl4=(.30, .16, 1.10), hr=(.31, -.07, 1.09)); F = dict(fL=(.18, .13, 0, 0, .15), fR=(-.14, -.14, 0, 0, -.40))
    m0 = st(b=(0, 0, -.04), br=(0, .08, .06), h=(0, .10, .0), hR=(.36, -.07, 1.30), pp=(.38, -.02, 1.30), pz=0., **U, **F); m1 = st(b=(.01, 0, -.07), br=(0, .12, .10), h=(0, .16, .05), sq=-.04, hR=(.35, -.03, 1.27), pp=(.36, .0, 1.27), pz=.6, os=(1.15, 1.1, .82), **U, **F)
    m2 = st(b=(-.05, -.01, -.02), br=(.03, -.06, -.26), h=(0, .0, .20), sq=.05, hR=(.17, -.42, 1.56), pp=(.21, -.41, 1.62), pz=1.15, **U, **F); m3 = st(b=(.13, .0, -.10), br=(-.02, .28, .16), h=(0, -.16, -.10), sq=-.07, hR=(.47, -.14, 1.33), pp=(.54, -.13, 1.34), pz=1.2, **U, **F)
    m4 = st(b=(.13, .0, -.08), br=(0, .24, .12), h=(0, -.12, -.06), hR=(.44, -.18, 1.44), pp=(.55, -.13, 1.33), pz=.55, **U, **F); m5 = st(b=(.14, .0, -.11), br=(0, .30, .16), h=(0, -.14, -.08), sq=-.03, hR=(.47, -.11, 1.30), pp=(.55, -.12, 1.32), pz=.0, **U, **F)
    MK = [(0, 'lin', m0), (.22, 'io', m1), (.62, 'io', m2), (.80, 'in', m3), (1.0, 'out', m4), (1.16, 'io', m5), (1.34, 'io', m4 | dict(pz=m5['pz'])), (1.8, 'io', m0)]
    G = dict(fL=(.24, .15, 0, 0, .22), fR=(-.20, -.16, .03, .3, -.38)); dn = dict(o=(.34, .02, 1.10, 0, 0), hl4=(.30, .14, 1.03), hr=(.30, -.10, 1.03))
    g0 = st(b=(.04, 0, -.20), br=(0, .34, .05), h=(0, .04, 0), hL=(.44, .16, 1.16), hR=(.42, -.18, 1.24), **dn, **G); g1 = st(b=(.06, .01, -.24), br=(.02, .42, .14), h=(0, .02, -.04), sq=-.05, hL=(.36, .20, 1.30), hR=(.38, -.14, 1.10), **dn, **G); g2 = st(b=(.06, -.01, -.24), br=(-.02, .42, -.10), h=(0, .02, .04), sq=-.05, hL=(.38, .12, 1.10), hR=(.36, -.20, 1.30), **dn, **G)
    BK = [(0, 'lin', g0), (.2, 'io', g1), (.42, 'io', g0), (.6, 'io', g2), (.82, 'io', g1), (1.0, 'io', g0)]
    clip(m, rig, 'idle', 3.6, idle, True); clip(m, rig, 'walk', .6, gait(rig, 3.2, .6, duty=.36, lift=.15, toe=.15, heel=.07, track=.095, yawf=.10, drop=.055, bob=.032, sway=.028, roll=.055, yaw=.08, lean=.10, fn=wf), True, freq=2.8); clip(m, rig, 'mend', 1.8, Track(MK, 1.8, True), True, {'dip': .22, 'hit': .8}); clip(m, rig, 'build', 1.0, Track(BK, 1.0, True), True, {'hit': .2, 'hit2': .6}); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 3.2, [('walk', [0, .15, .3, .45]), ('mend', [.22, .62, .8, 1.0, 1.16]), ('build', [.2, .42, .6])], 1.5, 1.02)
