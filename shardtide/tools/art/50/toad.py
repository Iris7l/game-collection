"""泥蟾 ny_toad：蹲着的一大坨泥。阔嘴朝天，喉囊鼓胀；背上全是泥疣和吸在上头的螺蛳，抹着染过的泥。"""
from mud import *
def build():
    m = MudModel('ny_toad'); m.k = 1.06; hz = .60
    legs = {'FL': ((.34, .46, .66), (.58, .62, 0), .36, .40, (-.6, .9, .4), .35), 'FR': ((.34, -.46, .66), (.58, -.62, 0), .36, .40, (-.6, -.9, .4), -.35), 'BL': ((-.44, .40, .46), (-.22, .72, 0), .50, .50, (.55, .5, .75), .45), 'BR': ((-.44, -.40, .46), (-.22, -.72, 0), .50, .50, (.55, -.5, .75), -.45)}
    rig = MRig((-.15, 0, hz), legs, {}, (.3, 0, 1.0), ank=.075, feet=True, sqk=1.3, base=dict(th=0., mo=0., glob=0.))
    b = m.part('body'); c = Clay(.11, 43, .020, 4.5); c.pg = 16.; c.ell((-.26, 0, .62), (.56, .60, .44)).ell((-.20, 0, .84), (.44, .48, .36)).ell((.20, 0, .84), (.40, .50, .36)).ell((.40, 0, 1.08), (.34, .47, .26), (0, -.45, 0)).ell((-.62, 0, .44), (.30, .40, .26)).ell((.18, 0, .52), (.38, .42, .30))
    MO = V3((.52, 0, 1.30)); UP = V3((.42, 0, 1.)).normalized(); tilt = math.atan2(.42, 1.)
    c.ring(MO-UP*.02, .27, .085, (0, tilt, 0), .06); c.ell(MO+UP*.02, (.225, .235, .20), (0, tilt, 0), .05, 's'); c.ell(MO-UP*.16, (.17, .18, .16), (0, tilt, 0), .05, 's')
    for sg in (1, -1): c.ell((.20, sg*.37, 1.30), (.155, .145, .15), None, .07); c.dent((.335, sg*.47, 1.345), .070, .070)
    g = np.random.default_rng(8); ns = noisef(13, 4.)
    X = []; 
    for i in range(70):    # 泥疣
        a = g.uniform(-.2, .2)+PI*g.choice((.5, 1., 1.5))+g.uniform(-.7, .7); el = g.uniform(.15, 1.3); d = V3((cos(a)*cos(el), sin(a)*cos(el), sin(el))); q = c.on((-.25, 0, .65), d).translation; r = g.uniform(.035, .075)
        if any((q-p).length < 1.25*(r+s) for p, s in X) or q.x > .28: continue
        X.append((q, r))
    for q, r in X[:26]: c.ell(q, (r, r, r*.9), None, .03)
    c.coils((-.25, 0, .15), (-.1, 0, 1.4), .19, .012, 3, .6); c.prints(24, (.065, .095), (.022, .038), lambda p, n: p[2] < 1.15 and p[2] > .3, 1.45, 5)
    BA = ((0., .075), (.36, .060), (-.36, .062), (.66, .045), (-.66, .045))
    def paint(p):
        if p.x > .16+.05*sin(p.y*17) or p.z < .55: return -.05
        a = math.atan2(p.y, p.z-.40); return max(w*(1+.28*sin(p.x*11+a0*9))-abs(a-a0*(1-.25*p.x)-.03*sin(p.x*17+a0*5))*.8 for a0, w in BA)
    b.clay(c.mesh(3000, .024), MAIN, [(lambda p: (MO-p).dot(UP) if False else .245-(p-MO+UP*.10).length+.02*ns(p*3), CLAY, 0.), (lambda p: min(ns(p*1.3)-.42, p.z-.60, .10-p.x), SECOND, 0., (MAIN,)), (lambda p: .34+.04*ns(p)-p.z, CLAY, 0.), (paint, SECOND, 1.)], .014)
    for i, (d, r) in enumerate((((-.6, .55, .8), .075), ((-.9, -.25, .55), .062), ((-.2, -.75, .75), .070), ((-.75, .1, 1.), .055), ((-.35, .85, .5), .058))): b.add(tf(snail(r*1.55, 2.4, .72, 8, 9, 2.1), c.on((-.25, 0, .65), d, .035) @ Matrix.Rotation(i*1.7, 4, 'Z')), SECOND)
    for i, d in enumerate(((-.5, -.5, .9), (-1, .5, .3), (.0, .8, .5), (-.1, -.9, .35), (-.9, -.6, .3), (-1, .15, .15))): b.add(tf(barnacle(.045+.01*(i % 3), i), c.on((-.25, 0, .65), d)), SECOND)
    # 嘴里含着的泥弹
    GL = MO-UP*.10; gb = m.part('glob', GL); k = Clay(.06, 7, .016, 8); k.ell(GL, .175).ell(GL+V3((.05, .06, .07)), .09); k.prints(6, (.05, .07), (.02, .03)); gb.clay(k.mesh(260, .018), CLAY)
    # 喉囊：撑薄的干泥，拉出一道道纹
    TP = V3((.50, 0, .84)); t = m.part('sac', TP); k = Clay(.06, 9, .012, 5); k.ell((.62, 0, .72), (.27, .355, .27)).ell((.52, 0, .84), (.24, .33, .20)); k.coils((.50, 0, .38), (.72, 0, 1.05), .085, .010, 4, .5); k.prints(5, (.05, .07), (.012, .02)); t.clay(k.mesh(560, .02), SECOND, [(lambda p: p.z-.885+.03*sin(p.y*23), MAIN, 0.)])
    b.add(band(c, Matrix.Translation((.20, 0, .80)) @ Matrix.Rotation(PI/2-.62, 4, 'Y'), .085, .034, 44, seed=4, wav=.014, far=1.2, off=.006), CLOTH, 1.)
    kn = c.on((.10, 0, .9), (-.15, .75, .9)).translation; b.add(xf(lump(.062, 3, .3, 1), kn), CLOTH, 1.); tl = m.part('tails', kn); [tl.add(strip([kn, kn+V3((-.08, y+.05, -.01)), kn+V3((-.18, y*2+.10, -.16))], [.06, .105, .085], (-.3, .6, .7), .014, 0, i), CLOTH, 1.) for i, y in enumerate((.02, -.04))]
    # 四足
    for n in legs:
        hp, k_, an, po = rig.rest['leg'+n]; f = n[0] == 'F'; sd = ord(n[1])+3*f; u = Clay(.07, sd, .016, 7)
        if f: u.cap(hp, k_, .175, .125); u.ell(hp, (.18,)*3)
        else: u.chain([hp, V3(hp).lerp(k_, .5)+V3((0, 0, .03)), k_], [.22, .245, .165])
        u.coils(hp, k_, .13, .013, sd); u.prints(6 if not f else 3, (.055, .075), (.020, .030), seed=sd); m.part('leg'+n).clay(u.mesh(280 if f else 420, .02), MAIN, [(lambda p, q=k_: min(p.z-q.z-.03+.03*sin(p.x*30), 9.), SECOND, 1.)] if not f else ())
        l = Clay(.06, sd+1, .013, 8); l.chain([k_, V3(k_).lerp(an, .5), an], [.125 if f else .160, .108 if f else .125, .092]); l.prints(3, (.045, .06), (.015, .025), seed=sd); m.part('shin'+n).clay(l.mesh(200, .018), MAIN, [(lambda p, q=an: q.z+.14+.03*sin(p.x*30+p.y*22)-p.z, CLAY, 0.)])
        L = .34 if f else .56; o = Clay(.045, sd+2, .008, 9); o.ell((.02, 0, .055), (.13, .12, .075)); o.floor = 0.
        for i, a in enumerate((-.62, 0, .62)): e = V3((cos(a)*L*.62, sin(a)*L*.62, .030)); o.cap((0, 0, .055), e, .068, .040); o.ell(e, (.058, .055, .038))
        m.part('foot'+n).clay(tf(o.mesh(300, .016), rig.rest['foot'+n]), CLAY)
    def extra(S, J, W, R):
        j = S['j']; B = J['B']; h = float(S['th'][0]); q = max(-.25, min(.25, j[2]*3)); W['sac'] = about(TP, B, (0, -j[4]*1.0+j[0]*3, j[1]*4), (1+.50*h-.3*q, 1+.34*h-.3*q, 1+.42*h+q), (.03*h, 0, -.02*h)); gq = float(S['glob'][0]); W['glob'] = about(GL, B, (0, .4*h, 0), (max(.001, 1-gq),)*3 if gq < 1 else (.001,)*3, tuple(UP*(.16*float(S['mo'][0])+.3*j[2])))
        W['tails'] = about(kn, B, (j[3]-j[1]*5, j[4]+j[0]*5-j[2]*3, 0))
    rig.extra = extra; st = rig.st
    def idle(t):    # 喉囊一鼓一鼓，偶尔挪一下前掌、吐个泡
        a = TAU*t/3.6; p = .5-.5*cos(3*a); k = bell(t, 2.7, .55); return st(b=(0, .014*sin(a), -.015-.012*cos(a)+.03*k), sq=.022*cos(2*a)-.03*k, br=(.018*sin(a), .012*cos(a)-.05*k, .03*sin(a)), th=.10+.32*p**1.5+.55*k, mo=.25*p+.8*k, fFL=(.58+.03*bell(t, 1.3, .3), .62, .05*bell(t, 1.3, .3), 0, .35))
    fg = {'FL': (0., .54, .60, .25), 'BR': (.06, -.24, -.70, -.35), 'FR': (.5, .54, -.60, -.25), 'BL': (.56, -.24, .70, .35)}
    def wf(S, ph, c):
        for n in fg: S['f'+n][3] *= .4
        S['th'] = np.array([.18+.16*cos(2*(c-1.))]); S['mo'] = np.array([.4+.3*cos(2*(c-.6))]); S['sq'] = np.array([.055*cos(2*(c-.5))]); S['br'] = S['br']+np.array([0, .045*sin(2*c), 0])
    A = 3.0; ft = dict(fFL=(.60, .66, 0, 0, .45), fFR=(.60, -.66, 0, 0, -.45))
    K = [(0, 'lin', st()), (.30, 'io', st(b=(-.08, 0, -.05), sq=-.06, br=(0, -.05, 0), th=1.0, mo=.2, **ft)), (.58, 'io', st(b=(-.12, 0, -.14), sq=-.17, br=(0, -.14, 0), th=1.75, mo=-.6, **ft)), (.70, 'in', st(b=(.06, 0, .04), sq=.17, br=(0, .10, 0), th=-.35, mo=1.6, glob=.25, **ft)),
        (.75, 'lin', st(b=(.02, 0, .0), sq=.08, br=(0, .02, 0), th=-.45, mo=2.4, glob=1., **ft)), (.90, 'out', st(b=(-.14, 0, -.12), sq=-.12, br=(0, -.13, 0), th=-.25, mo=-1., glob=1., **ft)), (1.25, 'io', st(b=(-.03, 0, .01), sq=.05, br=(0, .02, 0), th=.0, mo=-1., glob=1., **ft)), (1.55, 'io', st(b=(0, 0, -.03), sq=-.03, br=(0, .0, 0), th=.35, mo=-.8, glob=.9, **ft)), (2.1, 'io', st(b=(0, 0, .02), sq=.03, br=(0, -.03, 0), th=.15, mo=.1, glob=.3, **ft)), (2.45, 'io', st(b=(0, 0, -.01), sq=-.01, th=.4, mo=.4, glob=0., **ft)), (A, 'io', st(th=.10))]
    K[0] = (0, 'lin', st(th=.10)); clip(m, rig, 'idle', 3.6, idle, True); clip(m, rig, 'walk', .65, gait(rig, 2.3/m.k, .65, duty=.55, lift=.17, toe=0, heel=0, strike=0, push=0, drop=.04, bob=.045, sway=.05, roll=.09, yaw=.10, lean=.0, fn=wf, feet=fg), True, freq=2.4, amp=.9); clip(m, rig, 'attack', A, Track(K, A), False, {'hit': .7}, freq=2.6, amp=.7); m.muz = MO+UP*.10; return m, rig
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 2.3, [('walk', [0, .16, .32, .48]), ('attack', [.3, .58, .7, .78, .95]), ('idle', [0, .6, 2.7])], 2.4, .75, ('FL', 'BR'), dict(muzzle=[dict(part='body', pos=[round(x, 4) for x in m.muz])]))
