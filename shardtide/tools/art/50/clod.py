"""泥丁 ny_clod：一把泥捏成的矮壮小人。没有脖子，头是从肩上捏出来的一个疙瘩；左肩嵌着一片河蚌，手里一截浮木。"""
from mud import *
def build():
    m = MudModel('ny_clod'); hz = .43
    legs = {'L': ((0, .155, hz), (.05, .17, 0), .205, .175, (1, .35, 0), .22), 'R': ((0, -.155, hz), (-.05, -.18, 0), .205, .175, (1, -.35, 0), -.30)}
    rig = MRig((0, 0, hz), legs, {'L': ((.0, .37, .98), .25, .26), 'R': ((.0, -.35, .95), .25, .26)}, (0, 0, 1.06), ank=.09, feet=True, held={'R': 'W'},
        base=dict(hL=(.20, .53, .56), eL=(-.55, .8, .1), eR=(-.6, -.7, -.2), w=(.25, -.50, .60, .15, 0, .62, 0, 0)))
    b = m.part('body'); h = m.part('head')
    c = Clay(.09, 3, .014, 6); c.ell((0, 0, .60), (.315, .335, .235)).ell((.015, .01, .86), (.275, .355, .24)).ell((0, .20, .99), (.19, .20, .15)).ell((0, -.20, .96), (.18, .19, .14)).ell((.06, 0, .58), (.30, .28, .19)).ell((-.03, 0, 1.06), (.17, .19, .12))
    c.coils((0, 0, .36), (0, 0, 1.10), .115, .010, 5, .5); c.strokes((0, 0, .80), (-1, .35, 0), (0, .5, 1), .030, .15).strokes((0, 0, .64), (.9, -.45, 0), (0, 1, .2), .028, .12); c.prints(20, (.048, .070), (.018, .030), lambda p, n: p[2] < 1.08 and p[2] > .45, 1.5, 2)
    sash = lambda a: .0
    S = Matrix.Translation((0, 0, .80)) @ Matrix.Rotation(.66, 4, 'X') @ Matrix.Rotation(-.10, 4, 'Y'); ns = noisef(4, 6.)
    b.clay(c.mesh(1750), MAIN, [(lambda p: p.z-1.03-.17*ns(p)+.10*abs(p.y), SECOND, 0.), (lambda p: .47+.05*ns(p)-p.z, CLAY, 0.)])
    b.add(band(c, S, .125, .020, 40, seed=3, wav=.016), CLOTH, 1.); b.add(band(c, Matrix.Translation((0, 0, .545)), .035, .024, 36, seed=5, wav=.012), CLOTH)
    # 结在胯侧，两条布尾随身子甩
    kn = c.on((0, 0, .545), (.55, -.80, 0)); b.add(xf(lump(.050, 3, .3, 1), kn.translation), CLOTH, 1.)
    tl = m.part('tails', kn.translation); q = kn.translation; tl.add(strip([q, q+V3((.05, -.03, -.09)), q+V3((.045, -.035, -.22))], [.05, .085, .075], (.55, -.8, 0), .012), CLOTH, 1.); tl.add(strip([q, q+V3((-.02, -.055, -.07)), q+V3((-.035, -.065, -.17))], [.05, .07, .065], (-.1, -1, 0), .012, 0, 4), CLOTH, 1.)
    # 左肩的河蚌
    P = c.on((0, .24, .98), (.0, .62, .78), .03); b.add(tf(mussel(.36, .165, .085), P @ Matrix.Rotation(1.35, 4, 'Z') @ Matrix.Translation((-.17, 0, 0))), SECOND)
    for i, (p, d, r) in enumerate((((0, 0, .75), (-.9, .25, .1), .055), ((0, 0, .92), (-.8, -.5, .2), .045), ((0, 0, .66), (.75, .62, 0), .04))): b.add(tf(shard(r, i+2), c.on(p, d, .035) @ Matrix.Rotation(i*1.3, 4, 'Z')), SECOND)
    # 头：一个疙瘩，顶上揪出歪歪的小尖；眼是两个拇指窝
    c = Clay(.06, 11, .016, 8); c.ell((.03, 0, 1.22), (.205, .205, .20)).ell((-.01, 0, 1.07), (.19, .20, .11)).chain([(-.02, .01, 1.36), (-.08, .03, 1.46), (-.17, .07, 1.50)], [.095, .062, .040]).ell((.05, 0, 1.13), (.18, .17, .10))
    c.face((0, 0, 1.235), (1, 0, .04), .040, .080, .042, .048, .092); c.prints(8, (.045, .060), (.016, .026), lambda p, n: p[0] < .10 and p[2] < 1.40, 1.5, 7)
    nh = noisef(9, 11.); h.clay(c.mesh(620, .013), MAIN, [(lambda p: p.z-1.355+.05*nh(p)-.10*max(0, p.x), SECOND, 1.)])
    for n in 'LR':
        sh, el, ha, po = rig.rest['arm'+n]; m.part('arm'+n).clay(limb(sh, el, .108, .088, ord(n), .02, 3, 200), MAIN, [(lambda p, s=sh, e=el: .028-abs((p-s).dot((e-s).normalized())-.13-.012*sin(p.x*40)), SECOND, 1.)] if n == 'R' else ()); m.part('fore'+n).clay(limb(el, ha, .086, .078, ord(n)+3, .02, 3, 260, hand=mitt(.085)), MAIN, [(lambda p, e=el, a=ha: (p-e).dot((a-e).normalized())-.19+.03*sin(p.x*37+p.z*29), CLAY, 0.)])
        hp, kn_, an, po = rig.rest['leg'+n]; m.part('leg'+n).clay(limb(hp, kn_, .135, .105, ord(n)+7, .01, 2, 170)); m.part('shin'+n).clay(limb(kn_, an, .105, .088, ord(n)+9, .01, 2, 150), CLAY); m.part('foot'+n).add(tf(foot(.32, .22, .13, ord(n)), rig.rest['foot'+n]), CLAY)
    # 浮木短棒：水磨圆的一截枝干，一头粗，留着断杈
    W0 = hold(rig.base['w']); k = Clay(.03, 5, .008, 12); k.chain([(0, 0, -.16), (.012, 0, .05), (-.012, .01, .26), (.02, -.01, .46), (.005, 0, .62)], [.036, .034, .046, .076, .070]); k.cap((.0, 0, .40), (.115, .03, .50), .036, .026, .03).cap((.01, 0, .54), (-.085, -.045, .60), .034, .026, .03); k.coils((0, 0, -.2), (0, 0, .7), .21, .004, 3, 1.3); k.dent((.06, -.02, .56), .035, .02)
    cl = m.part('club'); cl.add(tf(k.mesh(420, .013), W0), WOOD); cl.add(tf(band(k, Matrix.Translation((0, 0, .245)), .085, .014, 12, seed=2, wav=.006, far=.2), W0), CLOTH, 1.)
    def extra(S, J, W, R): W['club'] = J['W'] @ R['W'].inverted(); j = S['j']; W['tails'] = about(tl.pivot, J['B'], (j[3]*1.5-j[1]*7+.25*float(S['br'][0]), j[4]*1.5+j[0]*7-j[2]*3, 0), (1, 1, 1-j[2]*1.5))
    rig.extra = extra; st = rig.st; Bw = rig.base['w']
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0, tw=0): return Bw+np.array([x, y, z, yw, ro, pi, tw, 0])
    def idle(t):
        a = TAU*t/3.; k = bell(t, 2.1, .5); g = bell(t, 1.0, .6); return st(b=(0, .022*sin(a), -.012-.012*cos(a)-.02*k), sq=.020*cos(2*a)-.05*k+.03*bell(t, 2.45, .3), br=(-.04*sin(a), .03+.015*cos(a), .03*sin(a)), h=(.05*sin(a), .02-.10*k, -.35*g+.18*k), w=wd(0, 0, .015*cos(a-.8)+.05*k, 0, 0, .06*sin(a)-.55*k), hL=(.20+.02*k, .53, .56+.018*cos(a-.6)))
    def wf(S, ph, c): S['w'] = wd(-.12*cos(c), 0, .04+.02*pulse(ph, .3), 0, 0, -.25-.25*cos(c)); S['hL'] = np.array([.16+.20*cos(c), .50, .60+.05*pulse(ph, .3)]); S['sq'] = np.array([.045*cos(2*(c-.4))])
    A = dict(fL=(.20, .18, 0, 0, .15), fR=(-.06, -.19, .045, .25, -.35))
    K = [(0, 'lin', st()), (.13, 'io', st(b=(-.07, -.03, .0), sq=.10, br=(.10, -.20, -.50), h=(0, .10, .40), w=(-.04, -.46, 1.22, -.1, -.15, -.85, 0, 0), hL=(.42, .34, .92), eL=(-.2, .9, -.3), fL=(.13, .18, .06, -.2, .15))),
        (.25, 'in', st(b=(.15, .03, -.12), sq=-.15, br=(-.06, .34, .42), h=(0, -.16, -.30), w=(.37, -.20, .72, .05, 0, 1.72, 0, 0), hL=(-.10, .60, .62), eR=(-.3, -.9, -.1), **A)),
        (.36, 'out', st(b=(.16, .03, -.10), sq=.04, br=(-.06, .38, .50), h=(0, -.20, -.34), w=(.36, -.14, .62, .15, 0, 2.05, 0, 0), hL=(-.12, .60, .64), eR=(-.3, -.9, -.1), **A)),
        (.62, 'io', st(b=(.09, .01, -.05), br=(-.02, .16, .18), h=(0, -.08, -.12), w=(.36, -.36, .62, .15, 0, 1.25, 0, 0), hL=(.10, .56, .58), **A)), (.85, 'io', st(b=(.02, 0, -.01), sq=.02, br=(0, .04, .03), w=wd(.02, 0, .02, 0, 0, .1), fL=(.10, .175, .035, -.1, .2))), (1.1, 'io', st())]
    clip(m, rig, 'idle', 3., idle, True); clip(m, rig, 'walk', .4, gait(rig, 3.5, .4, duty=.37, lift=.13, toe=.17, heel=.08, track=.165, yawf=.18, drop=.05, bob=.032, sway=.045, roll=.12, yaw=.16, lean=.14, x0=0., fn=wf), True, freq=3.0); clip(m, rig, 'attack', 1.1, Track(K, 1.1), False, {'hit': .25}); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 3.5, [('walk', [0, .1, .15, .2, .3]), ('attack', [.12, .2, .25, .35, .6])], 1.5, .72)
