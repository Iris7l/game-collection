"""泥蟹 ny_crab：宽而低的一只大蟹。左螯比自己的身子还大，高高举着；背壳上长着藤壶、苔穗，抹着三道颜料。"""
from mud import *
def build():
    m = MudModel('ny_crab'); m.k = .88; hz = .52; legs = {}
    for k, sg in (('L', 1), ('R', -1)):
        for i, (x, a) in enumerate(((.26, .52), (.02, .04), (-.24, -.50))):
            d = V3((sin(a), sg*cos(a), 0)); hp = V3((x, sg*.50, .46)); ft = V3((x, sg*.52, 0))+d*.50; legs[f'{k}{i+1}'] = (tuple(hp), tuple(ft), .33, .50, tuple(d*.35+V3((0, 0, 1))), 0)
    rig = MRig((0, 0, hz), legs, {'L': ((.36, .42, .56), .34, .30), 'R': ((.38, -.40, .52), .25, .23)}, (.42, 0, .66), sqk=1.0, jh=(.5, .8),
        base=dict(hL=(.62, .72, .86), hR=(.80, -.30, .44), eL=(.0, 1., -.25), eR=(.1, -1., .3), cl=(0, 0, 0), op=.32, cr=(0, 0, 0), or_=.35))
    b = m.part('body'); c = Clay(.09, 33, .016, 5); c.ell((-.02, 0, .56), (.50, .64, .235)).ell((-.08, 0, .67), (.38, .47, .19)).ell((.30, 0, .53), (.24, .42, .15)).ell((-.38, 0, .55), (.18, .36, .13)).ell((0, 0, .42), (.38, .46, .14))
    for sg in (1, -1): c.ell((.14, sg*.52, .57), (.20, .15, .11)); c.cap((.36, sg*.27, .62), (.43, sg*.30, .64), .06, .045); c.cap((-.10, sg*.60, .55), (-.16, sg*.70, .575), .075, .035, .05); c.cap((.16, sg*.60, .56), (.17, sg*.71, .585), .07, .03, .05)
    c.dent((.50, 0, .53), .075, .03, (1, 2.2, .8)); c.strokes((0, 0, .6), (-.62, -.32, .7), (1, .4, 0), .034, .16, 3, .018); c.prints(24, (.055, .080), (.018, .032), lambda p, n: n[2] > .1, 1.45, 5); ns = noisef(3, 4.5)
    # 壳面颜料：三道指抹的弧，从前沿拖到后沿
    def paint(p):
        if p.z < .56: return -.05
        r = -1.
        for y0, w, x0, x1 in ((.02, .074, -.46, .34), (.25, .064, -.42, .30), (-.235, .066, -.44, .26), (.45, .045, -.22, .16), (-.43, .042, -.24, .12)): r = max(r, min(w*(1+.25*sin(p.x*13+y0*30))-abs(p.y-y0*(1+.55*(.2-p.x))-.012*sin(p.x*21)), p.x-x0+.03*sin(p.y*50), x1-p.x+.04*sin(p.y*60)))
        return r
    rim = lambda p: .505+.03*ns(p)-p.z
    b.clay(c.mesh(2100, .019), MAIN, [(lambda p: min(ns(p*1.4)-.72, p.z-.60), SECOND, 0., (MAIN,)), (rim, CLAY, 0.), (paint, SECOND, 1.)], .012)
    g = np.random.default_rng(12)   # 藤壶、碎贝、苔穗
    for i, (x, y, r) in enumerate(((-.27, .36, .062), (-.18, .44, .045), (-.32, .26, .040), (-.36, -.12, .055), (.12, -.42, .058), (.03, -.47, .042), (.18, -.36, .036), (-.10, -.36, .040), (.10, .40, .044), (-.42, .08, .040))): b.add(tf(barnacle(r, i), c.on((x, y, .5), (0, 0, 1)) @ Matrix.Rotation(i, 4, 'Z')), SECOND)
    b.add(tf(mussel(.26, .11, .055, 8, 7), c.on((-.18, -.42, .5), (0, -.35, 1), .02) @ Matrix.Rotation(2.3, 4, 'Z') @ Matrix.Translation((-.12, 0, 0))), SECOND)
    ms = m.part('moss', (-.36, 0, .72))
    for i in range(15):
        y = -.36+.72*(i+.5)/15+g.uniform(-.02, .02); x0 = g.uniform(-.34, -.20)-.25*y*y; L = g.uniform(.20, .34); P = []
        for u in (0, .35, .7): q = c.on((x0-L*u, y+.03*sin(i+u*4), .5), (-.25-.5*u, 0, 1)).translation; P.append(q+V3((0, 0, .008)))
        P.append(P[-1]+V3((-.10, g.uniform(-.03, .03), -.13))); ms.add(strip(P, [.034, .075, .070, .026], (-.4, 0, 1), .012, .004, i), WOOD)
    # 眼柄
    h = m.part('head'); c2 = Clay(.03, 5, .008, 10)
    for sg in (1, -1): c2.chain([(.40, sg*.13, .60), (.47, sg*.145, .74), (.49, sg*.16, .84)], [.050, .036, .040]); c2.ell((.50, sg*.16, .87), (.062, .062, .058))
    c2.box((.44, 0, .60), (.07, .15, .05), .03)
    for sg in (1, -1): c2.dent((.558, sg*.168, .885), .034, .036)
    h.clay(c2.mesh(420, .013), MAIN, [(lambda p: p.z-.895, SECOND, 1.)])
    for sg in (1, -1): h.add(tube([(.50, sg*.05, .55), (.64, sg*.09, .62), (.74, sg*.16, .56)], [.014, .010, .004], segs=5, sub=2), CLAY)
    # 六条步足：尖头的泥锥
    for n in legs:
        hp, kn, an, po = rig.rest['leg'+n]; u = Clay(.05, ord(n[0])+int(n[1]), .012, 9); u.cap(hp, kn, .105, .078); u.ell(kn, (.088,)*3); u.coils(hp, kn, .10, .010, int(n[1])); u.prints(2, (.036, .05), (.014, .022), seed=int(n[1])); m.part('leg'+n).clay(u.mesh(190, .016))
        l = Clay(.05, ord(n[0])+7*int(n[1]), .010, 9); md = V3(kn).lerp(an, .45)+V3((0, 0, .02)); l.chain([kn, md, an+V3((0, 0, .02))], [.080, .070, .024]); l.floor = 0.; l.prints(2, (.034, .046), (.012, .02), lambda p, nn: p[2] > .2, seed=3); m.part('shin'+n).clay(l.mesh(180, .014), MAIN, [(lambda p, z=.20+.05*sin(int(n[1])*2): z+.02*sin(p.x*60+p.y*40)-p.z, CLAY, 0.)])
    # 螯：掌与定指连成一体，动指另成一件
    for n, s, bigs in (('L', 1.30, 1), ('R', .52, 0)):
        sh, el, ha, po = rig.rest['arm'+n]; k = 1. if bigs else .72; u = Clay(.05, 50+bigs, .012, 9); u.cap(sh, el, .125*k, .115*k); u.prints(3, (.04, .055), (.014, .022)); m.part('arm'+n).clay(u.mesh(220, .017)); f = Clay(.05, 52+bigs, .012, 9); f.cap(el, ha, .110*k, .10*k); f.ell(ha, (.115*k,)*3); f.prints(2, (.04, .05), (.012, .02)); m.part('fore'+n).clay(f.mesh(200, .017), MAIN, [(lambda p, e=el, a=ha, k=k: .035-abs((p-e).dot((a-e).normalized())-.15*k), SECOND, 1.)] if bigs else ())
        # 掌的局部框架：X 指尖方向，Z 上（动指一侧）
        ax = V3((.72, -.10, .70)) if bigs else V3((.92, .35, .12)); ax.normalize(); y = V3((0, 0, 1)).cross(ax).normalized(); z = ax.cross(y); M = Matrix.Translation(ha) @ Matrix((ax, y, z)).transposed().to_4x4() @ Matrix.Scale(s, 4); K = lambda q, M=M: tuple(M @ V3(q)); E = M.to_euler()
        p = Clay(.07*s, 60+bigs, .016*s, 6); p.ell(K((.22, 0, -.01)), (.26*s, .155*s, .215*s), E).ell(K((.10, 0, .0)), (.16*s, .13*s, .17*s), E); p.chain([K((.34, 0, -.10)), K((.52, 0, -.12)), K((.70, 0, -.045))], [.125*s, .088*s, .036*s]); [p.ell(K((x, 0, zz)), .038*s, k=.02*s) for x, zz in ((.47, -.025), (.55, -.025), (.62, -.010))]
        p.prints(12 if bigs else 4, (.05*s+.01, .075*s+.01), (.02*s+.004, .034*s+.004), None, 1.45, 7); fl = M.inverted()
        pt = lambda q, fl=fl: (lambda v: min(.052*(1+.2*sin(v.z*30))-abs(v.x-.20-.10*v.z-.01*sin(v.z*40)), .6))(fl @ q)
        pt2 = lambda q, fl=fl: (lambda v: .030*(1+.25*sin(v.z*30))-abs(v.x-.335-.08*v.z))(fl @ q)
        cp = m.part('claw'+n, ha); cp.clay(p.mesh(900 if bigs else 300, .017*s**.6), MAIN, ([(lambda q, fl=fl: (lambda v: v.x-.56-.03*sin(v.y*40))(fl @ q), SECOND, 0.)] if 1 else [])+([(pt, SECOND, 1.), (pt2, SECOND, 1.)] if bigs else []), .012)
        if bigs: [cp.add(tf(barnacle(r, i), p.on(K((x, 0, 0)), M.to_3x3() @ V3((.1, yy, zz)))), SECOND) for i, (x, yy, zz, r) in enumerate(((.12, .8, .6, .05), (.20, .9, .25, .038), (.06, .75, .9, .034)))]
        HG = V3(K((.30, 0, .10))); t = Clay(.05*s, 70+bigs, .012*s, 8); t.chain([K((.29, 0, .10)), K((.44, 0, .205)), K((.60, 0, .175)), K((.72, 0, .06))], [.092*s, .088*s, .064*s, .026*s]); [t.ell(K((x, 0, zz)), .032*s, k=.02*s) for x, zz in ((.50, .10), (.58, .085))]; t.prints(4 if bigs else 2, (.04*s+.008, .055*s+.008), (.014*s+.004, .02*s+.004))
        tp = m.part('pinch'+n, HG); tp.clay(t.mesh(320 if bigs else 130, .015*s**.6), MAIN, [(lambda q, fl=fl: (fl @ q).x-.58, SECOND, 0.)]); setattr(rig, 'M'+n, (ha.copy(), HG, V3(y)))
    def extra(S, J, W, R):
        for n, ch, o in (('L', 'cl', 'op'), ('R', 'cr', 'or_')):
            ha0, HG, y = getattr(rig, 'M'+n); ha = J['arm'+n][2]; B3 = J['B'].to_3x3().normalized().to_4x4(); C_ = Matrix.Translation(ha) @ B3 @ Euler(S[ch]).to_matrix().to_4x4() @ Matrix.Translation(-ha0); W['claw'+n] = C_; W['pinch'+n] = C_ @ Matrix.Translation(HG) @ Matrix.Rotation(-float(S[o][0]), 4, y) @ Matrix.Translation(-HG)
        j = S['j']; W['moss'] = about(ms.pivot, J['B'], (-j[1]*5+j[3], j[0]*6+j[4]+j[2]*2, 0))
    rig.extra = extra; st = rig.st; B0 = rig.base; feet0 = {n: V3(l[1]) for n, l in legs.items()}
    def ft(d=None): return {'f'+n: (*(feet0[n]+V3((d or {}).get(n, (0, 0, 0)))), 0, 0) for n in legs}
    def idle(t):
        a = TAU*t/3.6; k = bell(t, 1.5, .35)+bell(t, 1.95, .2)*.8; g = bell(t, 2.9, .4); u = sin(PI*min(1, max(0, (t-2.6)/.5)))
        return st(b=(.012*sin(a), .018*sin(a), -.012-.014*cos(a)), sq=.02*cos(2*a), br=(.02*sin(a), .012*cos(a), .025*sin(a)), h=(.05*sin(a), .06*sin(2*a), .10*sin(a)), hL=(.62+.01*sin(a), .72, .86+.02*cos(a-.6)+.04*k), cl=(.03*sin(a), -.08*k+.03*cos(a), .06*sin(a)), op=.32-.30*k, hR=(.80-.10*g, -.30+.08*g, .44+.10*g), cr=(0, -.25*g, .3*g), or_=.35-.3*bell(t, 2.9, .15), **ft({'R2': (0, 0, .07*u)}))
    PH = dict(L1=0., R2=.04, L3=.08, R1=.5, L2=.54, R3=.58)
    def wf(S, ph, c): S['hL'] = np.array([.60, .72, .88+.025*pulse(ph, .3)]); S['cl'] = np.array([.05*cos(c), .05*pulse(ph, .4), .04*cos(c)]); S['op'] = np.array([.22+.06*pulse(ph, .2)]); S['hR'] = np.array([.76+.03*cos(c), -.32, .46+.02*pulse(ph, .5)]); S['sq'] = np.array([.03*cos(2*(c-.4))]); S['h'] = np.array([.06*cos(c), .05*pulse(ph, .3), 0])
    fg = {n: (PH[n], feet0[n].x, feet0[n].y*.98, 0.) for n in legs}
    K = [(0, 'lin', st()), (.20, 'io', st(b=(-.16, .02, -.06), br=(.08, -.16, .34), sq=-.05, hL=(.28, .74, 1.02), cl=(.1, -.45, .35), op=.75, h=(0, .1, -.2), hR=(.66, -.38, .50))), (.35, 'in', st(b=(.19, -.02, -.05), br=(-.05, .14, -.34), sq=.06, hL=(.88, .36, .66), cl=(-.1, .68, -.18), op=.55, eL=(-.2, 1., .3), h=(0, -.1, .15), hR=(.62, -.42, .52))),
        (.42, 'out', st(b=(.20, -.02, -.07), br=(-.05, .16, -.40), hL=(.88, .33, .62), cl=(-.1, .74, -.22), op=-.06, eL=(-.2, 1., .3), hR=(.60, -.42, .52))), (.66, 'io', st(b=(.17, -.02, -.06), br=(-.04, .12, -.34), hL=(.86, .36, .60), cl=(-.05, .60, -.18), op=-.06, eL=(-.2, 1., .3), hR=(.62, -.40, .52))), (1.05, 'io', st(b=(.05, 0, -.02), br=(0, .02, -.05), hL=(.66, .66, .82), cl=(0, .1, 0), op=.2)), (1.4, 'io', st())]
    def atk(t):
        S = Track(K, 1.4)(t); u = min(1, max(0, (t-.18)/.16)); v = min(1, max(0, (t-.80)/.30)); q = smst(u)-smst(v); lf = .10*(sin(PI*u)+sin(PI*v)); S.update({k: np.array(x, float) for k, x in ft({'L1': (.20*q, .02*q, lf), 'R1': (.18*q, 0, lf*.8)}).items()}); return S
    m.reach = 0; clip(m, rig, 'idle', 3.6, idle, True); clip(m, rig, 'walk', .5, gait(rig, 2.9/m.k, .5, duty=.46, lift=.13, toe=0, heel=0, strike=0, push=0, drop=.03, bob=.022, sway=.03, roll=.05, yaw=.05, lean=.02, fn=wf, feet=fg), True, freq=3., amp=.8); clip(m, rig, 'attack', 1.4, atk, False, {'hit': .35}, amp=.6); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 0, [('walk', [0, .12, .25, .37]), ('attack', [.2, .3, .35, .45])], 2.3, .5); print({q: B45.slip(m, rig, 'walk', 2.9, q) for q in ('L1', 'R2')})
