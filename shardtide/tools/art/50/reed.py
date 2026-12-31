"""吹管手 ny_reed：瘦长身子，顶着一只大螺壳，壳上抹了颜料；两手托一支长芦管，吹之前两腮鼓得滚圆。"""
from mud import *
def build():
    m = MudModel('ny_reed'); hz = .58
    legs = {'L': ((0, .115, hz), (.10, .13, 0), .27, .245, (1, .30, 0), .20), 'R': ((0, -.115, hz), (-.08, -.14, 0), .27, .245, (1, -.30, 0), -.42)}
    rig = MRig((0, 0, hz), legs, {'L': ((.02, .245, 1.09), .275, .28), 'R': ((.02, -.245, 1.07), .275, .28)}, (.03, 0, 1.19), ank=.085, feet=True, held={'L': 'W', 'R': 'W'},
        base=dict(w=(.30, -.10, .86, .55, .0, .85, 0, .30), gpR=(0, 0, .16), gpL=(0, 0, .56), eL=(-.2, .9, -.5), eR=(-.5, -.8, -.4), ch=0.))
    b = m.part('body'); h = m.part('head')
    c = Clay(.07, 53, .013, 7); c.ell((0, 0, .66), (.195, .205, .16)).ell((.01, 0, .86), (.165, .175, .20)).ell((.01, 0, 1.05), (.165, .235, .12)).cap((.02, 0, 1.10), (.05, 0, 1.24), .085, .075); c.coils((0, 0, .52), (0, 0, 1.18), .085, .009, 9, .5); c.prints(13, (.040, .054), (.015, .024), lambda p, n: p[2] < 1.12, 1.5, 8); ns = noisef(8, 7.)
    b.clay(c.mesh(900, .015), MAIN, [(lambda p: .60+.05*ns(p)-p.z, CLAY, 0.)])
    # 披肩：一圈宽布，下缘撕成布条
    M = Matrix.Translation((.01, 0, 1.055)); b.add(band(c, M, .17, .030, 36, seed=4, wav=.012, off=.006), CLOTH, 1.); b.add(band(c, Matrix.Translation((.01, 0, 1.155)), .045, .034, 26, seed=5, wav=.008), CLOTH)
    g = np.random.default_rng(6)
    for i in range(9):
        a = TAU*(i+.5)/9+.1; r = c.hit(np.array([(.01, 0, .99)]), np.array([(cos(a), sin(a), 0)]))[0]+.030; p = V3((.01+cos(a)*r, sin(a)*r, 1.0)); L = g.uniform(.13, .22); b.add(strip([p, p+V3((cos(a)*.03, sin(a)*.03, -L*.5)), p+V3((cos(a)*.035, sin(a)*.035, -L))], [.095, .085, .05], (cos(a), sin(a), 0), .012, 0, i), CLOTH, 1. if i % 3 else 0.)
    b.add(band(c, Matrix.Translation((0, 0, .665)), .05, .024, 28, seed=7), CLOTH); pu = c.on((0, 0, .64), (-.35, -.9, 0)); k = Clay(.03, 4, .008, 12); q = pu.translation; k.ell(q+V3((-.01, -.03, -.05)), (.075, .065, .085)).ell(q+V3((-.005, -.02, .035)), (.045, .04, .03)); b.clay(k.mesh(130, .014), CLOTH)
    for i in range(3): b.add(xf(lump(.026, i, .2, 1), q+V3((-.03+.03*i, -.05, .045))), CLAY)   # 袋口露着几粒泥丸
    # 头：圆，前面嘟起的嘴
    c = Clay(.045, 61, .012, 9); c.ell((.055, 0, 1.36), (.155, .160, .155)).ell((.04, 0, 1.235), (.11, .12, .07)).cap((.18, 0, 1.305), (.235, 0, 1.300), .045, .036, .05); c.face((.055, 0, 1.375), (1, 0, .0), .031, .064, .034, .0, 0); c.dent((.27, 0, 1.30), .024, .022); c.prints(4, (.036, .048), (.012, .02), lambda p, n: p[0] < .06, 1.6, 5)
    h.clay(c.mesh(520, .012), MAIN, [(lambda p: 1.245+.02*ns(p*2)-p.z, CLAY, 0.)])
    ck = m.part('head_cheeks', (.12, 0, 1.31))
    for sg in (1, -1): k = Clay(.03, 7+sg, .006, 12); k.ell((.115, sg*.085, 1.305), (.070, .062, .062)); ck.add(k.mesh(90, .013), MAIN)
    # 螺壳帽：斜扣着，缝里一道颜料绕上去
    HM = Matrix.Translation((.015, 0, 1.335)) @ Matrix.Rotation(-.42, 4, 'Y') @ Matrix.Rotation(.16, 4, 'X') @ Matrix.Rotation(4.5, 4, 'Z'); sn = snail(.30, 3., .62, 12, 14, 1.85, 1.10); nv = len(sn.vertices); tm = np.array([1. if i % 12 in (2, 3) else 0. for i in range(nv)])
    a = sn.attributes.new('pl', 'FLOAT', 'POINT'); [setattr(a.data[i], 'value', .16*(1 if (i//12) % 2 else -1)) for i in range(nv)]
    h.add(tf(sn, HM), SECOND, tm)
    for sg in (1, -1): h.add(tube([(.05, sg*.17, 1.44), (.08, sg*.165, 1.32), (.09, sg*.09, 1.215), (.095, 0, 1.195)], .013, segs=5, sub=2), CLOTH)
    for n in 'LR':
        sh, el, ha, po = rig.rest['arm'+n]; m.part('arm'+n).clay(limb(sh, el, .066, .054, ord(n), .010, 2, 140)); m.part('fore'+n).clay(limb(el, ha, .054, .048, ord(n)+3, .012, 2, 210, hand=mitt(.056)), MAIN, [(lambda p, e=el, a=ha: (p-e).dot((a-e).normalized())-.185+.025*sin(p.x*37+p.z*29), CLAY, 0.)])
        hp, k_, an, po = rig.rest['leg'+n]; m.part('leg'+n).clay(limb(hp, k_, .092, .066, ord(n)+7, .012, 2, 150)); q = limb(k_, an, .066, .056, ord(n)+9, .010, 2, 150); m.part('shin'+n).clay(q, CLAY)
        for i in range(3): u = .34+.16*i; m.P = None; m.parts[-1].add(along(lathe([(.058, -.018), (.076, -.012), (.076, .012), (.058, .018)], segs=9, sub=1, wobble=.04, seed=i), k_.lerp(an, u), an, po), CLOTH)
        m.part('foot'+n).add(tf(foot(.29, .165, .105, ord(n)), rig.rest['foot'+n]), CLAY)
    # 长芦管：五节，口上缠布，中段绑一片贝当准星
    W0 = hold(rig.base['w']); pp = m.part('pipe'); pp.add(tf(reed((0, 0, -.12), (0, 0, 1.34), .030, 6, segs=8), W0), WOOD); pp.add(tf(lathe([(.030, 1.27), (.046, 1.28), (.050, 1.34), (.040, 1.36), (.026, 1.355), (.022, 1.30), (0, 1.29)], segs=9, sub=1), W0), CLAY); pp.add(tf(lathe([(.028, -.13), (.040, -.12), (.036, -.07), (.028, -.06)], segs=8, sub=1), W0), CLAY)
    for z, w, t in ((.36, .05, 1.), (1.12, .06, 1.), (.80, .03, 0.)): pp.add(tf(lathe([(.030, z-w), (.044, z-w*.8), (.046, z+w*.7), (.030, z+w)], segs=8, sub=1, wobble=.05), W0), CLOTH, t)
    pp.add(tf(strip([(.03, 0, 1.12), (.06, .01, 1.03), (.075, .02, .90)], [.05, .07, .05], (1, 0, 0), .010), W0), CLOTH, 1.)
    def extra(S, J, W, R): W['pipe'] = J['W'] @ R['W'].inverted(); q = float(S['ch'][0]); W['head_cheeks'] = about((.10, 0, 1.31), W['head'], (0, 0, 0), (1+.35*q, 1+.75*q, 1+.45*q))
    rig.extra = extra; st = rig.st; Bw = rig.base['w']
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0, tw=0): return Bw+np.array([x, y, z, yw, ro, pi, tw, 0])
    def idle(t):
        a = TAU*t/3.4; k = bell(t, 1.2, .8); g = bell(t, 2.6, .5); return st(b=(0, .016*sin(a), -.010-.010*cos(a)), sq=.018*cos(2*a), br=(-.03*sin(a), .02+.012*cos(a), .03*sin(a)), h=(.04*sin(a)+.08*g, .02, -.50*k+.25*g), ch=.35*bell(t, 1.9, .35), w=wd(0, 0, .012*cos(a-.7), .03*sin(a), 0, .03*sin(a-.5)))
    def wf(S, ph, c): S['w'] = wd(.0, .02*cos(c), .02*pulse(ph, .3), .05*cos(c), 0, .04*pulse(ph, .4)); S['sq'] = np.array([.03*cos(2*(c-.4))])
    # 管尾含进嘴里：握点随头走
    aim = lambda x=0., z=0., p=0.: dict(w=(.285+x, .0, 1.300+z, 0, 0, PI/2-.10+p, 0, -.10), gpR=(0, 0, -.04), gpL=(0, 0, .09), eL=(.1, .8, -.9), eR=(.0, -.9, -.8)); F = dict(fL=(.19, .14, 0, 0, .10), fR=(-.15, -.15, 0, 0, -.55))
    K = [(0, 'lin', st()), (.17, 'io', st(b=(-.05, 0, -.02), sq=.05, br=(0, -.10, -.10), h=(0, .02, .08), ch=.6, **aim(-.0, .0, -.05), **F)), (.29, 'io', st(b=(-.07, 0, -.02), sq=.09, br=(0, -.16, -.10), h=(0, .10, .08), ch=1.25, **aim(-.0, .015, -.04), **F)),
        (.35, 'in', st(b=(.07, 0, -.06), sq=-.07, br=(0, .12, .06), h=(0, -.10, -.05), ch=.05, **aim(.02, .0, -.16), **F)), (.45, 'out', st(b=(.08, 0, -.05), sq=-.02, br=(0, .14, .06), h=(0, -.12, -.05), ch=-.25, **aim(.02, -.01, -.20), **F)), (.80, 'io', st(b=(.03, 0, -.03), br=(0, .05, .02), h=(0, -.03, 0), ch=0., **aim(.0, .0, -.06), **F)),
        (1.12, 'io', st(b=(0, 0, -.02), br=(.0, .08, .12), h=(.0, .20, -.25), w=wd(.02, 0, -.02, .0, 0, -.35), ch=.1)), (1.5, 'io', st())]
    clip(m, rig, 'idle', 3.4, idle, True); clip(m, rig, 'walk', .5, gait(rig, 3.3, .5, duty=.38, lift=.14, toe=.15, heel=.07, track=.115, yawf=.12, drop=.05, bob=.030, sway=.03, roll=.07, yaw=.10, lean=.12, fn=wf), True, freq=3.); clip(m, rig, 'attack', 1.5, Track(K, 1.5), False, {'hit': .35}); m.muz = W0 @ V3((0, 0, 1.36)); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 3.3, [('walk', [0, .1, .2, .35]), ('attack', [.17, .29, .35, .45, 1.1])], 1.5, .90, anch=dict(muzzle=[dict(part='pipe', pos=[round(x, 4) for x in m.muz])]))
