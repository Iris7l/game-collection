"""泥丘 ny_mound：一座会走的小泥山。背上长着芦苇，插着浮木、旧船板和一根挂着染布的断桅；两条长臂垂到地上，拄着拳走；半山腰有一张没开完的小脸。"""
from mud import *
def build():
    m = MudModel('ny_mound'); m.ao = 1.6; hz = 1.0
    # 前面两只是垂地的胳膊（拄拳），后面两只是短腿
    legs = {'AL': ((.18, .98, 2.02), (.62, 1.22, 0), 1.02, 1.12, (-.35, 1., .25), .1), 'AR': ((.18, -.98, 1.98), (.62, -1.22, 0), 1.02, 1.12, (-.35, -1., .25), -.1), 'L': ((-.28, .46, 1.02), (-.20, .54, 0), .52, .52, (1, .3, 0), .15), 'R': ((-.28, -.46, 1.02), (-.20, -.54, 0), .52, .52, (1, -.3, 0), -.2)}
    rig = MRig((-.2, 0, hz), legs, {}, (.72, 0, 1.75), ank=.14, feet=True, sqk=.8, jh=(.3, .5))
    b = m.part('body'); c = Clay(.26, 63, .035, 2.6); c.pg = 11.; c.ell((-.10, 0, 1.18), (.82, .88, .62)).ell((-.12, 0, 1.70), (.80, .92, .62)).ell((-.22, .05, 2.22), (.66, .74, .55)).ell((-.32, .04, 2.70), (.42, .46, .40)).ell((.12, .80, 1.98), (.42, .42, .36)).ell((.12, -.80, 1.93), (.42, .42, .38)).ell((.42, 0, 1.25), (.48, .60, .46)).ell((-.55, .1, 1.5), (.45, .55, .6))
    # 往下塌的泥褶与挂着的泥舌
    for i, (a, z, L, r) in enumerate(((.55, 1.22, .42, .115), (.95, 1.05, .38, .10), (-.35, 1.10, .46, .12), (-.85, 1.18, .40, .105), (-1.5, 1.05, .40, .11), (1.6, 1.10, .44, .11), (2.3, 1.05, .40, .12), (-2.4, 1.08, .42, .12), (3.1, 1.0, .40, .12))):
        x, y = -.05+.86*cos(a), .92*sin(a); c.cap((x*.93, y*.93, z), (x*.97, y*.97, z-L), r*1.25, r*.72, .12)
    c.coils((-.1, 0, .55), (-.25, 0, 3.0), .34, .032, 3, .55); FD = V3((1, .02, .02))
    c.ell((.20, .02, 2.38), (.33, .37, .36), None, .16); c.cap((.42, -.25, 2.62), (.42, .27, 2.64), .075, .075, .12); c.face((.15, .02, 2.42), FD, .092, .195, .125, .060, .235)
    c.strokes((-.1, 0, 1.6), (.75, .8, .3), (.2, 0, 1), .060, .34, 3, .034).strokes((-.2, 0, 2.2), (-.9, -.5, .3), (0, .4, 1), .060, .36, 3, .034)
    c.prints(38, (.085, .135), (.030, .052), lambda p, n: p[2] > .8 and not (p[0] > .20 and abs(p[1]) < .36 and 2.05 < p[2] < 2.8), 1.4, 5); ns = noisef(23, 2.6)
    # 颜料：两肩各一个大手印似的团，背脊一道
    def hand_(p):
        r = -1.
        for sg in (1, -1):
            u = p.y*sg-.86; v = p.x-.10; q = .36-math.hypot(u*1.15, v)-.03*sin(math.atan2(v, u)*5+sg); r = max(r, min(q, p.z-1.86))
        return r
    spine_ = lambda p: min(.105*(1+.3*sin(p.z*9))-abs(p.y-.10-.05*sin(p.z*7)), -.42-p.x+.9*(p.z-2.2)*0, p.z-1.25, 2.72-p.z)
    b.clay(c.mesh(4300, .042), MAIN, [(lambda p: min(ns(p)-.72, p.z-1.5, .05-p.x), SECOND, 0.), (lambda p: 1.02+.10*ns(p*1.5)-p.z, CLAY, 0.), (hand_, SECOND, 1.), (spine_, SECOND, 1.)], .03)
    g = np.random.default_rng(4); W_ = lambda m_, mt=WOOD, t=0., pt=b: pt.add(m_, mt, t)
    # 旧船板：带钉眼，斜插在背上
    for i, (p, d, L, w, tw) in enumerate((((-.62, .42, 2.10), (-.62, .42, 1.0), 1.55, .22, .5), ((-.78, .02, 1.85), (-.95, .0, .8), 1.40, .25, .1), ((-.62, -.42, 2.0), (-.60, -.62, .95), 1.35, .21, -.5))):
        k = Clay(.0, i, .010, 9); k.box((0, 0, L*.5), (.032, w*.5, L*.5), .02); k.box((.0, w*.32, L), (.1, w*.30, .10+.04*i), .0, (.5, 0, 0), .01, 's'); [k.dent((.034, y, z), .030, .030) for z in (.52, .86*L) for y in (w*.26, -w*.26)]; k.dsp.append(lambda P, w=w: .010*np.abs(np.sin(P[:, 1]*PI/(w*.28)))**.3-.006)
        M = Matrix.Translation(V3(p)-V3(d).normalized()*.18) @ frameZ((0, 0, 0), d, (-1, 0, .3)).to_4x4() @ Matrix.Rotation(tw, 4, 'Z'); W_(tf(k.mesh(260, .022), M))
    # 浮木树根，横穿过肩
    k = Clay(.05, 9, .014, 7); k.chain([(.10, -1.05, 2.42), (-.05, -.55, 2.44), (-.20, .0, 2.30)], [.050, .085, .095]); k.chain([(.02, -.80, 2.42), (.20, -.98, 2.62), (.24, -1.02, 2.80)], [.060, .042, .026]); k.chain([(.08, -1.0, 2.42), (.02, -1.28, 2.50), (-.02, -1.42, 2.44)], [.05, .038, .024]); W_(k.mesh(420, .022))
    # 断桅与一面染过的旧布
    MP = V3((-.30, .12, 2.72)); MD = V3((-.13, .10, 1.)).normalized(); mt = Clay(.03, 5, .010, 7); mt.chain([MP-MD*.4, MP+MD*.25, MP+MD*.80], [.062, .055, .046]); mt.cap(MP+MD*.56-V3((0, .39, .02)), MP+MD*.58+V3((0, .46, .06)), .034, .028, .02); W_(mt.mesh(240, .02)); W_(band(mt, Matrix.Translation(MP+MD*.57), .10, .022, 14, seed=2, far=.3), CLOTH)
    fl = m.part('banner', MP+MD*.57+V3((0, .02, .02))); V, F = [], []; R_, K_ = 9, 8
    for i in range(R_):
        u = i/(R_-1)
        for q in range(K_): v = q/(K_-1); y = -.36+.80*v; V.append((MP.x+MD.x*.57-.055-.46*u**1.1-.05*sin(v*7+u*3)*u, MP.y+.06+y*(1-.10*u), MP.z+.555+.03*v-(1.10+.12*sin(q*2.6))*u+.05*u*sin(v*5)))
    o = np.array([(-.25, y, max(1.2, z)) for x, y, z in V]); hb = c.hit(o, np.tile([-1., 0, 0], (len(V), 1)), 1.4); V = [(min(x, -.25-h-.05 if h > .05 else x), y, z) for (x, y, z), h in zip(V, hb)]
    for _ in range(2): X = np.array([v[0] for v in V]).reshape(R_, K_); X2 = X.copy(); X2[1:-1] = np.minimum(X[1:-1], (X[:-2]+X[2:])/2); X2[:, 1:-1] = np.minimum(X2[:, 1:-1], (X2[:, :-2]+X2[:, 2:])/2); V = [(float(x), y, z) for x, (_x, y, z) in zip(X2.ravel(), V)]
    n = len(V); V += [(x-.018, y, z) for x, y, z in V]; F = []
    for i in range(R_-1):
        for q in range(K_-1): f = (i*K_+q, i*K_+q+1, (i+1)*K_+q+1, (i+1)*K_+q); F += [f, tuple(n+x for x in f[::-1])]
        for q in (0, K_-1): F.append((i*K_+q, (i+1)*K_+q, n+(i+1)*K_+q, n+i*K_+q))
    for i in (0, R_-1): F += [(i*K_+q, i*K_+q+1, n+i*K_+q+1, n+i*K_+q) for q in range(K_-1)]
    fl.add(JK.flipfix(mesh(V, F)), CLOTH, 1.)
    # 芦苇：两丛，各自随风、随步子摆
    for t, (p0, cnt) in enumerate((((-.30, .42, 2.62), 6), ((-.35, -.48, 2.46), 7))):
        rp = m.part(f'reeds{t}', p0)
        for i in range(cnt):
            a = g.uniform(0, 6.28); r = g.uniform(.02, .16); q = c.on((p0[0]+r*cos(a), p0[1]+r*sin(a), 1.7), (0, 0, 1)).translation; L = g.uniform(.55, .95); d = V3((-.16+.20*cos(a), (.12 if t == 0 else -.16)+.22*sin(a), 1.)); e = q+d*L; bd = (d.x*.10, d.y*.12, 0)
            rp.add(reed(q-d*.08, e, .015, 3, bd, 5), WOOD)
            if i % 2 == 0: ax = (e-(q+d*L*.6)).normalized(); rp.add(along(lathe([(0, -.02), (.034, .0), (.040, .05), (.040, .16), (.026, .20), (.006, .21), (.005, .27), (0, .28)], segs=7, sub=1), e-ax*.02, e+ax*.2), CLAY)
            for s in range(2): f = g.uniform(-1, 1, 2); z = q+d*L*(.18+.25*s); rp.add(leaf([z, z+V3((f[0]*.12, f[1]*.12, .26)), z+V3((f[0]*.34, f[1]*.34, .34)), z+V3((f[0]*.50, f[1]*.50, .20))], .060, (f[0], f[1], .6), .010), WOOD)
    # 绳与挂在胸前的布条
    M = Matrix.Translation((-.08, 0, 1.50)) @ Matrix.Rotation(.13, 4, 'X') @ Matrix.Rotation(-.10, 4, 'Y'); b.add(band(c, M, .070, .060, 60, seed=6, wav=.03, far=1.7), CLOTH)
    for i, (a, L) in enumerate(((-.42, .42), (.50, .40), (.95, .46), (-.95, .48), (1.9, .42), (2.6, .5), (-2.0, .46), (-2.75, .42), (3.14, .5))):
        o = M @ V3((0, 0, 0)); d = (M.to_3x3() @ V3((cos(a), sin(a), 0))).normalized(); r = c.hit(np.array(o)[None], np.array(d)[None], 1.7)[0]+.055; p = o+d*r; h2 = V3((d.x, d.y, 0)); b.add(strip([p+V3((0, 0, .03)), p+h2*.05-V3((0, 0, L*.5)), p+h2*.03-V3((0, 0, L))], [.17, .19, .12], tuple(d), .018, 0, i), CLOTH, 1. if i % 4 != 3 else 0.)
    for i, (p, d, L) in enumerate((((0, 0, 1.6), (.70, -.75, .25), .50), ((-.2, 0, 1.9), (.45, .85, .45), .40), ((-.1, 0, 1.5), (-.6, .85, .1), .46), ((0, 0, 1.3), (.95, .35, -.1), .30))): b.add(tf(mussel(L, L*.42, L*.22, 9, 8), c.on(p, d, .045) @ Matrix.Rotation(i*1.9+.5, 4, 'Z') @ Matrix.Translation((-L*.45, 0, 0))), SECOND)
    for i, (p, d) in enumerate((((-.1, 0, 1.6), (.9, .28, .15)), ((0, 0, 1.5), (.6, .9, .4)), ((-.3, 0, 2.3), (-.1, -.9, .6)), ((0, 0, 1.4), (-.9, -.6, .2)))): b.add(tf(snail(.13, 2.5, .8, 9, 10, 2.1), c.on(p, d, .03) @ Matrix.Rotation(i*2., 4, 'Z')), SECOND)
    # 胳膊与腿
    for n in legs:
        hp, k_, an, po = rig.rest['leg'+n]; f = n[0] == 'A'; sd = len(n)*3+ord(n[-1]); u = Clay(.12, sd, .026, 4); u.pg = 9.
        if f: u.chain([hp, V3(hp).lerp(k_, .55)+V3((0, 0, .02)), k_], [.34, .29, .235]); u.coils(hp, k_, .24, .026, sd); u.prints(7, (.08, .12), (.030, .048), seed=sd)
        else: u.cap(hp, k_, .34, .29); u.prints(3, (.08, .11), (.028, .04), seed=sd)
        m.part('leg'+n).clay(u.mesh(520 if f else 260, .034), MAIN, [(lambda p, q=k_: p.z-q.z-.32+.05*ns(p*3), SECOND, 0.)] if 0 else ())
        l = Clay(.12, sd+1, .024, 4.5); l.pg = 9.; l.floor = .0
        if f: l.chain([k_, V3(k_).lerp(an, .5), an+V3((0, 0, .11))], [.245, .27, .225]); l.coils(k_, an, .25, .024, sd+1); l.prints(7, (.08, .12), (.030, .048), seed=sd+1)
        else: l.cap(k_, an+V3((0, 0, .11)), .29, .22); l.prints(2, (.08, .1), (.025, .036), seed=sd+1)
        pt = m.part('shin'+n); pt.clay(l.mesh(520 if f else 240, .034), MAIN, ([(lambda p, e=k_, a=an: .105*(1+.2*sin(p.x*13+p.y*11))-abs((p-e).dot((a-e).normalized())-.46), SECOND, 1.)] if f else [])+[(lambda p, z=an.z+.24: z+.07*sin(p.x*13+p.y*17)-p.z, CLAY, 0.)], .025)
        o = Clay(.08, sd+2, .018, 5); FM = rig.rest['foot'+n]
        if f:   # 拄在地上的拳：四个指节
            o.ell((0, 0, .20), (.27, .29, .21)); s = 1 if n == 'AL' else -1; [o.ell((.20-.02*abs(i-1.5), -.215+.145*i, .13), (.115, .092, .125), None, .035) for i in range(4)]; o.cap((.05, -s*.27, .20), (.24, -s*.30, .13), .10, .075, .05); o.prints(3, (.07, .09), (.022, .034), lambda p, q: q[2] > .4, seed=sd)
        else: o.ell((.04, 0, .15), (.31, .27, .17)); [o.ell((.30-.05*abs(i-1), -.15+.15*i, .085), (.115, .095, .095), None, .03) for i in range(3)]
        o.floor = 0.; m.part('foot'+n).clay(tf(o.mesh(480 if f else 300, .028), FM), CLAY)
    # 下巴下的泥滴
    DP = V3((.72, .16, 1.0)); dr = m.part('drip', DP); k = Clay(.05, 3, .01, 6); [k.cap(DP+V3((x, y, .10)), DP+V3((x, y, -L)), .070, .036) or k.ell(DP+V3((x, y, -L)), .058) for x, y, L in ((0, 0, .22), (-.03, -.30, .16), (-.08, .26, .15))]; dr.clay(k.mesh(260, .022), MAIN)
    def extra(S, J, W, R):
        j = S['j']; B = J['B']; w = S.get('wind', np.array([0., 0.]))
        for t in (0, 1): W[f'reeds{t}'] = about(m.P(f'reeds{t}').pivot, B, (-j[1]*2.6+j[3]*.9+.05*float(w[0])*(1-2*t*.3), j[0]*2.6+j[4]*.9+.05*float(w[1]), 0))
        W['banner'] = about(fl.pivot, B, (-j[1]*1.5+j[3]*.8, -.10+j[0]*3.0+j[4]*1.2-j[2]*1.5+.10*float(w[1]), .10*float(w[0]))); q = max(-.3, min(.5, -j[2]*5)); W['drip'] = about(DP, B, (-j[1]*3, j[0]*3, 0), (1-q*.4, 1-q*.4, 1+q))
    m.P = lambda n: next(p for p in m.parts if p.name == n); rig.base['wind'] = np.zeros(2); rig.extra = extra; st = rig.st; G = V3
    def idle(t):    # 沉沉地呼吸，偶尔把一只拳挪个地方
        a = TAU*t/4.4; k = bell(t, 3.0, .6); return st(b=(0, .035*sin(a), -.03-.035*cos(2*a)), sq=.022*cos(2*a), br=(-.022*sin(a), .012*cos(2*a), .03*sin(a)), wind=(sin(a), cos(a+.7)), fAR=(.62+.05*k*0, -1.22, .16*k, .1*k, -.1))
    v, T = 2.0, .95; fg = {'AL': (0., .46, 1.18, .1), 'R': (.03, -.20, -.52, -.15), 'AR': (.5, .46, -1.18, -.1), 'L': (.53, -.20, .52, .15)}
    def wf(S, ph, c):
        for n in fg: S['f'+n][3] *= .25
        S['sq'] = np.array([.030*cos(2*(c-.5))]); S['wind'] = np.array([.4*sin(c), .3])
    ax = dict(fL=(-.10, .62, 0, 0, .15), fR=(-.28, -.60, 0, 0, -.40))
    K = [(0, 'lin', st()), (.32, 'io', st(b=(-.16, -.10, -.02), sq=.02, br=(.10, -.10, -.62), fAR=(-.10, -1.95, 1.05, .2, -1.1), fAL=(.80, 1.12, 0, 0, .1), **ax)), (.44, 'in', st(b=(-.02, -.02, -.10), br=(.03, .06, -.15), fAR=(1.05, -1.62, .62, .1, -.6), fAL=(.80, 1.12, 0, 0, .1), **ax)),
        (.55, 'lin', st(b=(.22, .06, -.16), sq=-.03, br=(-.08, .14, .42), fAR=(1.90, -.42, .42, 0, .35), fAL=(.80, 1.12, 0, 0, .1), **ax)), (.68, 'out', st(b=(.24, .12, -.15), br=(-.10, .12, .78), fAR=(1.72, .62, .40, 0, 1.0), fAL=(.80, 1.12, 0, 0, .1), **ax)),
        (1.0, 'io', st(b=(.14, .08, -.10), br=(-.05, .08, .52), fAR=(1.42, .30, .42, 0, .7), fAL=(.80, 1.12, 0, 0, .1), **ax)), (1.42, 'io', st(b=(.04, .02, -.05), sq=.02, br=(.02, .02, .06), fAR=(.95, -.95, .34, 0, .0), fAL=(.80, 1.12, 0, 0, .1), **ax)), (1.62, 'in', st(b=(.0, 0, -.06), sq=-.02, br=(0, .02, .0), fAR=(.62, -1.22, 0, 0, -.1), fAL=(.72, 1.18, .10, 0, .1), fL=(-.15, .58, .07, 0, .15), fR=(-.30, -.58, .05, 0, -.3))), (2.2, 'io', st())]
    clip(m, rig, 'idle', 4.4, idle, True, freq=1.7); clip(m, rig, 'walk', T, gait(rig, v, T, duty=.56, lift=.34, toe=0, heel=0, strike=0, push=0, drop=.07, bob=.060, sway=.09, roll=.085, yaw=.09, lean=.05, fn=wf, feet=fg), True, freq=1.9, amp=.9); clip(m, rig, 'attack', 2.2, Track(K, 2.2), False, {'hit': .55}, freq=1.9, amp=.5); return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 2.0, [('walk', [0, .24, .48, .72]), ('attack', [.32, .44, .55, .68, 1.4])], 3.7, 1.7, ('AL', 'R'))
