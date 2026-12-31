"""陶犀：横卧的贮酒大罐。圈足在尾，罐口朝天，颈肩拉长成头；两道附加堆纹勒住鞍部，队伍色是从罐口淋下来的一层釉。"""
from jk import *
NV = Vector
def spine(x):  # 背线：臀圆、腰微塌、肩峰隆起
    return .055*math.exp(-((x-.20)/.24)**2)-.035*math.exp(-((x+.16)/.22)**2)+.02*math.exp(-((x+.55)/.2)**2)
def bodywarp(v):
    x, y, z = v.x, v.y, v.z; k = (z+.46)/.92; belly = max(0, -z)
    z2 = z*1.0+spine(x)*max(0, z/.45+.25); y2 = y*(1.03-.10*max(0, z/.46)**2+.06*math.exp(-((z+.12)/.2)**2))
    if z < 0: z2 = z*.90
    return NV((x, y2, z2+.80))
PROF = [(0, -.79), (.15, -.785), (.165, -.835), (.215, -.838), (.225, -.80), (.31, -.735), (.395, -.61), (.445, -.44), (.455, -.26), (.445, -.08), (.452, .10), (.435, .26), (.375, .40), (.29, .50), (.18, .57), (0, .60)]
def rad(x):
    for (r0, a), (r1, b) in zip(PROF, PROF[1:]):
        if a <= x <= b: return r0+(r1-r0)*(x-a)/max(1e-6, b-a)
    return .3
def along(m, warpit=True):
    m = xf(m, rot=(0, PI/2, 0)); m = warp(m, bodywarp) if warpit else m; return flipfix(m)
def drip(u, seed=0, n=7, lo=.05, hi=.19):
    rng = np.random.default_rng(seed); c = np.linspace(-.42, .24, n)+rng.uniform(-.02, .02, n); h = rng.uniform(lo, hi, n); w = rng.uniform(.030, .046, n)
    return max(h[i]*math.exp(-((u-c[i])/w[i])**4) for i in range(n))
HF = dict(FL=((.23, .29, .75), (.335, .32, .41), (.25, .33, 0)), FR=((.23, -.29, .75), (.335, -.32, .41), (.25, -.33, 0)), BL=((-.50, .28, .75), (-.385, .32, .42), (-.50, .325, 0)), BR=((-.50, -.28, .75), (-.385, -.32, .42), (-.50, -.325, 0)))
def build():
    m = GModel('js_rhino'); m.restpole = None
    b = m.part('body', (-.1, 0, .72))
    prof = [(r, z) for r, z in ck._catmull(PROF, 3)]; prof = [(r*(1+.010*S(z*62)*(1 if abs(z+.1) < .55 else 0)), z) for r, z in prof]
    shell = hand(along(lathe(prof, segs=34, sub=1, wobble=.008, seed=3)), .010, 3.2, 2); shell = dents(shell, [(-.62, .30*k, 1.04-.09*i) for k in (1, -1) for i in range(3)]+[(.36, .27*k, 1.02-.09*i) for k in (1, -1) for i in range(3)], .05, .014)
    X0, X1 = -.405, .175
    sad = lambda c: min(c.x-X0, X1-c.x, c.z-(.985-drip(c.x+(.0 if c.y > 0 else .05), 5 if c.y > 0 else 9)-.02*S(c.x*9)))
    ash = lambda c: min(c.z-(1.10+.05*S(c.x*17+c.y*9)-.10*abs(S(c.x*23+c.y*4))), max(X0-c.x, c.x-X1)+.01)
    raw = lambda c: .60+.018*S(c.x*14+c.y*6)-c.z
    b.glaze(shell, MAIN, [(ash, SECOND, 0.), (raw, CLAY, 0.), (sad, SECOND, 1.)])
    for x, n in ((X0, 26), (X1, 26)):
        r = along(pinched(rad(x)+.002, x, .036, n, .42, segs=n*3, sect=6, seed=int(x*100) % 7)); b.glaze(r, MAIN, [(lambda c: c.z-1.13, SECOND, 0.)])
    # 罐口：短颈翻唇
    neck = xf(lathe([(.150, -.05), (.140, .0), (.128, .045), (.150, .085), (.158, .098), (.146, .104), (.112, .082), (.105, .02), (0, .01)], segs=22, sub=2, wobble=.01), (-.115, 0, 1.225)); b.glaze(neck, MAIN, [(lambda c: c.z-1.285, SECOND, 0.)])
    # 臀部圈足里伸出尾
    t = m.part('tail', (-.80, 0, .92), 'body'); t.add(tube([(-.78, 0, .92), (-.89, 0, .90), (-.945, 0, .76), (-.93, 0, .60)], [.045, .036, .026, .020], segs=7, sub=3), MAIN); t.add(tube([(-.93, 0, .62), (-.93, 0, .55), (-.92, 0, .45)], [.024, .042, .008], segs=7, sub=2), CLOTH)
    ld = m.part('lid', (-.115, 0, 1.325), 'body')
    ld.glaze(xf(lathe([(.0, .0), (.10, .0), (.150, .008), (.156, .022), (.125, .048), (.06, .075), (0, .082)], segs=22, sub=2, wobble=.01), (-.115, 0, 1.322)), SECOND, [(lambda c: math.hypot(c.x+.115, c.y)-.105-.012*S(math.atan2(c.y, c.x+.115)*5), MAIN, 0.)])
    ld.add(tube([(-.185, 0, 1.385), (-.165, 0, 1.45), (-.115, 0, 1.475), (-.065, 0, 1.45), (-.045, 0, 1.385)], [.020, .022, .025, .022, .020], segs=7, sub=2), IRON)
    # 头：罐颈拉长，额平、吻厚、上唇微钩
    h = m.part('head', (.44, 0, .88), 'body')
    sk = tube([(.36, 0, .87), (.50, 0, .87), (.64, 0, .81), (.77, 0, .735), (.88, 0, .665), (.975, 0, .60), (1.01, 0, .555)], [.265, .262, .222, .172, .148, .138, .085], segs=20, sub=3)
    def hw(v):
        x, y, z = v; ax = lerp(.88, .60, sm((x-.42)/.55)); d = z-ax; y *= lerp(.98, .80, sm((x-.5)/.3))
        if d > 0: z = ax+d*lerp(1., .82, sm((x-.55)/.25))
        y *= 1+.16*math.exp(-((x-.665)/.05)**2-((d-.08)/.07)**2)      # 眉骨
        if x > .82 and d < 0: y *= 1-.18*min(1, -d/.12)
        if x > .93: z -= .03*sm((x-.93)/.08)
        return NV((x, y, z))
    head = hand(flipfix(warp(sk, hw)), .008, 5, 4)
    head = dents(head, [(.985, .062*k, .60) for k in (1, -1)], .024, .022)
    h.glaze(head, MAIN, [(lambda c: c.z-(.985-.62*(c.x-.42)+.03*S(c.x*30)*S(c.y*14)), SECOND, 0.), (lambda c: lerp(.70, .515, sm((c.x-.5)/.5))-c.z+.008*S(c.x*40), CLAY, 0.)])
    for k in (1, -1):   # 嘴缝（刻线）与眼：剔出眼窝，嵌铁珠
        h.add(tube([(.80, .117*k, .612), (.88, .116*k, .590), (.95, .098*k, .563), (.995, .058*k, .535)], [.004, .009, .009, .004], segs=5, sub=2), IRON)
        h.add(xf(lathe([(.0, -.02), (.030, -.012), (.026, .010), (0, .018)], segs=10, sub=2), (.690, .163*k, .800), (-PI/2*k*.9, 0, 0)), IRON)
        h.add(tube([(.635, .158*k, .800), (.665, .176*k, .832), (.705, .172*k, .826), (.735, .150*k, .790)], [.008, .017, .016, .007], segs=6, sub=3), MAIN)
    collar = pinched(.268, 0, .030, 18, .4, segs=54, seed=4); h.glaze(xf(collar, (.475, 0, .872), (0, PI/2+.18, 0)), MAIN, [(lambda c: c.z-1.06, SECOND, 0.)])
    horn = lathe([(.082, -.03), (.092, .0), (.080, .03), (.076, .06), (.070, .10), (.066, .16), (.055, .26), (.040, .37), (.022, .47), (0, .53)], segs=14, sub=2, wobble=.02, seed=8)
    def bend(v): u = max(0, v.z); return NV((.900+v.x*1.12+.42*u-.62*u*u, v.y*.9, .690+u*.93))
    h.glaze(flipfix(warp(horn, bend)), SECOND, [(lambda c: .755+.018*S(math.atan2(c.y, c.x-.92)*3)-c.z, MAIN, 0.), (lambda c: c.z-1.045, IRON, 0.)])
    h2 = lathe([(.060, -.03), (.064, 0), (.052, .05), (.032, .13), (0, .20)], segs=12, sub=2, wobble=.02, seed=5)
    h.glaze(flipfix(warp(h2, lambda v: NV((.745+v.x+.12*v.z, v.y*.85, .795+v.z)))), SECOND, [(lambda c: .835-c.z, MAIN, 0.)])
    for k, n in ((1, 'earL'), (-1, 'earR')):   # 耳：壶流般的卷片
        e = m.part(n, (.555, .135*k, 1.005), 'head'); ear = lathe([(.018, -.02), (.034, .03), (.050, .09), (.044, .14), (.012, .20)], segs=10, sub=2, squash=.45, arc=(-.35*PI, 1.35*PI)); 
        ear = join(ear, xf(ear, scale=(.80, .72, .96))); e.add(xf(ear, (.555, .135*k, .995), (-.50*k, -.18, .35*k-PI/2*0)), MAIN)
    # 腿：鼎足。上段连着贴塑的肩甲、臀甲
    for n, (H, K, F) in HF.items():
        k = 1 if n[1] == 'L' else -1; fr = n[0] == 'F'; u = m.part('up'+n, H, 'body'); l = m.part('lo'+n, K, 'up'+n)
        r0, rz = (.215, .27) if fr else (.245, .29)
        pl = lathe([(0, .092), (r0*.45, .086), (r0*.80, .062), (r0*.98, .022), (r0*1.02, -.004), (r0*.93, -.03)], segs=20, sub=2, wobble=.03, seed=ord(n[0]))
        pl = warp(pl, lambda v: NV((v.x*(1-.18*max(0, -v.y/r0)), v.y*rz/r0, v.z-.55*(v.y*v.y)-.12*v.x*v.x)))
        cx, cz = (.235, .79) if fr else (-.52, .80)
        pl = flipfix(xf(pl, (cx, k*(.408 if fr else .412), cz), (PI/2*k, 0, 0) if k < 0 else (PI/2, 0, PI)))
        u.glaze(pl, MAIN, [(lambda c, cz=cz: c.z-cz-.13+.03*S(c.x*26), SECOND, 0.)])
        pts = []
        for i in range(7):
            a = PI*(.12+.76*i/6); x = cx+C(a)*r0*.80; z = cz+S(a)*rz*.80; pts.append((NV((x, k*.472, z)), NV((0, k, .25))))
        if True: u.add(studs(pts, .021, .75, 6), IRON)
        u.add(tube([(H[0], H[1]*1.02, H[2]-.02), (lerp(H[0], K[0], .5)+.01, lerp(H[1], K[1], .5)+.02*k, .575), K], [.175 if fr else .195, .150, .118], segs=12, sub=3), MAIN)
        leg = lathe([(.0, .0), (.105, .0), (.142, .012), (.150, .045), (.132, .085), (.108, .135), (.098, .22), (.106, .32), (.116, .40), (.095, .47), (0, .50)], segs=14, sub=2, wobble=.02, seed=ord(n[1]))
        leg = warp(leg, lambda v, F=F, K=K: NV((lerp(F[0], K[0], sm(v.z/.41))+v.x, lerp(F[1], K[1], sm(v.z/.41))+v.y, v.z)))
        l.glaze(leg, MAIN, [(lambda c: .175+.02*S(math.atan2(c.y-F[1], c.x-F[0])*3+K[0]*9)-c.z, CLAY, 0.)])
        for i in (-1, 0, 1):   # 三趾：拇指按出的泥饼
            l.add(xf(lathe([(.0, -.02), (.042, -.012), (.044, .012), (.026, .032), (0, .038)], segs=8, sub=1), (F[0]+.128*C(i*.62), F[1]+.128*S(i*.62), .040), (0, .95, i*.62)), SECOND)
    N = ('FL', 'FR', 'BL', 'BR')
    def plant(p, off=None, hip=None):
        off = off or {}
        for n in N:
            H, K, F = HF[n]; o = off.get(n, (0, 0, 0)); h_ = (hip or {}).get(n)
            if h_: p['up'+n] = dict(loc=h_)
            m.leg(p, 'up'+n, 'lo'+n, F, (F[0]+o[0], F[1]+o[1], F[2]+o[2]), (1, 0, .0))
        return p
    def idle(t):
        a = 2*PI*t; br = S(a*2); sn = key(t, [(0, 0), (.30, 0), (.42, 1), (.62, 1), (.76, 0), (1, 0)]); sh = S(a)
        fl = sum(math.exp(-((t-c)/.022)**2) for c in (.17, .23)); fr = sum(math.exp(-((t-c)/.022)**2) for c in (.56, .62, .87))
        p = dict(body=dict(loc=(.012*sh, .014*S(a), -.018+.010*br), rot=(.018*S(a), .010*br, 0)), head=dict(rot=(.03*S(a+1), .05*sn+.025*S(a*2+.8)+.05, .16*S(a)*(1-sn)+.10*sn), loc=(0, 0, -.01)),
                 lid=dict(loc=(0, 0, .004+.004*S(a*2+.5)), rot=(.010*S(a*2), .012*S(a*3), 0)), earL=dict(rot=(.12*S(a), .1*S(a), .55*fl)), earR=dict(rot=(.12*S(a+2), 0, -.55*fr)), tail=dict(rot=(0, -.10+.08*S(a*2), .38*S(a*2+.7))))
        return plant(p)
    def gait(phases, duty, T, spd, lift, base, sway=(0., 0.)):
        tr = spd*T*duty; off = {}; hip = {}
        for n in N:
            dx, dz, u = step(phases[n], duty, tr, lift[n[0]]); off[n] = (dx-(0 if n[0] == 'F' else -.02), 0, dz); hip[n] = (dx*.26, 0, .03*S(PI*u) if u >= 0 else 0)
        return off, hip
    WT = .45
    def walk(t):
        a = 2*PI*t; ph = dict(FL=t, BR=t+.03, FR=t+.5, BL=t+.53); off, hip = gait(ph, .34, WT, 4.4, dict(F=.17, B=.15), 0)
        bob = C(2*a-1.07); p = dict(body=dict(loc=(0, .018*S(a-.5), -.050-.030*bob), rot=(.05*S(a-.5), .035*S(2*a-.3)+.02, .035*S(a-.5))), head=dict(rot=(-.04*S(a-.5), .10-.075*S(2*a-1.4), -.03*S(a))),
                 lid=dict(loc=(0, 0, .014+.014*S(2*a-2.6)), rot=(.07*S(a-1.5), .05*S(2*a), 0)), tail=dict(rot=(0, -.45+.18*S(2*a), .30*S(a))), earL=dict(rot=(0, -.25+.16*S(2*a-2), 0)), earR=dict(rot=(0, -.25+.16*S(2*a-2), 0)))
        return plant(p, off, hip)
    CT, CS = .40, 7.5
    def charge(t):
        a = 2*PI*t; ph = dict(BL=t+.02, BR=t+.92, FL=t+.52, FR=t+.42); off, hip = gait(ph, .205, CT, CS, dict(F=.22, B=.20), 0)
        p = dict(body=dict(loc=(.02*S(a), 0, -.045+.055*S(a-1.1)), rot=(0, .055+.115*S(a+.15), 0)), head=dict(rot=(0, .46-.13*S(a-.35), .02*S(a)), loc=(.03, 0, -.03)), lid=dict(loc=(-.012, 0, .020+.020*S(a-2)), rot=(.03*S(a), -.10-.08*S(a-1.5), 0)),
                 tail=dict(rot=(0, 1.05+.22*S(a), .12*S(a))), earL=dict(rot=(0, -.75, .2)), earR=dict(rot=(0, -.75, -.2)))
        return plant(p, off, hip)
    def ears(x): return dict(earL=dict(rot=(0, -x, .2*x)), earR=dict(rot=(0, -x, -.2*x)))
    def attack(t):
        s = t*1.2; bx, bz, br = key(s, [(0, (0, -.01, .0)), (.17, (-.11, -.075, .07), 'o'), (.30, (.16, -.035, -.055), 'x'), (.40, (.185, .0, -.13), 'o'), (.62, (.05, -.03, .015)), (.95, (0, -.018, 0)), (1.2, (0, -.01, 0))])
        hr, hz = key(s, [(0, (.05, 0)), (.17, (.62, -.03), 'o'), (.30, (.02, .0), 'x'), (.40, (-.44, .04), 'o'), (.66, (.10, 0)), (1.2, (.05, 0))]); ro = key(s, [(0, 0), (.17, .10), (.30, -.05, 'x'), (.42, -.14, 'o'), (.8, 0), (1.2, 0)])
        j = ring_out(s, .30, 5.5, 6, 1); p = dict(body=dict(loc=(bx, 0, bz), rot=(ro*.5+.02*j, br, 0)), head=dict(rot=(ro*1.6, hr, -ro), loc=(0, 0, hz)), lid=dict(loc=(0, 0, .004+abs(j)*.035), rot=(.10*j, .14*j, 0)), tail=dict(rot=(0, key(s, [(0, -.05), (.17, -.3), (.36, .75, 'o'), (.8, .1), (1.2, -.05)]), .3*j)), **ears(key(s, [(0, 0), (.15, .7), (.6, .7), (1., 0)])))
        st = key(s, [(0, 0), (.18, 0), (.29, 1, 'i'), (.62, 1), (.80, 0), (1.2, 0)]); lf = S(PI*key(s, [(0, 0), (.18, 0), (.29, 1, 'l'), (.62, 1), (.80, 2, 'l'), (1.2, 2)]))
        return plant(p, dict(FR=(.17*st, 0, abs(lf)*.09)))
    PW = 1.0
    def windup(t):
        s = t*PW; q1, q2 = (s-.14)/.30, (s-.46)/.30; dx = dz = 0.
        for q in (q1, q2):
            if 0 < q < 1: dx += key(q, [(0, 0), (.35, .20, 'o'), (.45, .20), (.85, -.24, 'i'), (1, 0)]); dz += key(q, [(0, 0), (.28, .20, 'o'), (.45, .0, 'i'), (.82, 0), (.92, .05), (1, 0)])
        cr = key(s, [(0, 0), (.16, .6), (.76, .75), (1., 1., 'o')]); j = S(s*PI*2/.30)*(0 if s < .14 or s > .78 else 1)
        p = dict(body=dict(loc=(-.02-.15*cr, .035*key(s, [(0, 0), (.14, 1), (.72, 1), (.85, 0)]), -.02-.085*cr), rot=(.05*key(s, [(0, 0), (.14, 1), (.72, 1), (.85, 0)]), .055*cr+.012*j, 0)), head=dict(rot=(.03*j, .05+.52*cr+.05*j, -.05*key(s, [(0, 0), (.14, 1), (.72, 1), (.85, 0)])), loc=(0, 0, -.03*cr)),
                 lid=dict(loc=(0, 0, .004+.012*abs(j)), rot=(.04*j, .03*j, 0)), tail=dict(rot=(0, .1+.8*cr, .35*S(s*14))), **ears(.75*cr))
        return plant(p, dict(FR=(dx, 0, dz)))
    HT = .8
    def hit(t):
        s = t*HT; bx, bz, br = key(s, [(0, (.02, -.05, .05)), (.05, (.13, -.09, .16), 'i'), (.16, (.10, .02, -.20), 'o'), (.36, (.02, -.06, .04)), (.55, (0, -.01, -.01)), (.8, (0, -.01, 0))]); hr = key(s, [(0, .46), (.05, .30, 'i'), (.17, -.52, 'o'), (.40, .16), (.6, .03), (.8, .05)]); j = ring_out(s, .05, 6, 5)
        p = dict(body=dict(loc=(bx, 0, bz), rot=(.05*j, br, 0)), head=dict(rot=(.12*j, hr, .06*j)), lid=dict(loc=(0, 0, .004+.10*S(PI*min(1, max(0, (s-.05)/.24)))+.015*abs(j)), rot=(.2*j, .28*j, 0)), tail=dict(rot=(0, key(s, [(0, 1.), (.3, -.2), (.8, -.05)]), .4*j)), **ears(key(s, [(0, .75), (.3, .4), (.7, 0)])))
        f = key(s, [(0, .0), (.05, .0), (.16, 1, 'o'), (.33, 0, 'i'), (.8, 0)]); return plant(p, dict(FL=(.16*f, 0, .16*f), FR=(.20*f, 0, .13*f)))
    m.clip('idle', 3.2, idle); m.clip('walk', WT, walk); m.clip('attack', 1.2, attack, False, {'hit': .3})
    m.clip('charge_windup', PW, windup, False, {'paw1': .30, 'paw2': .60, 'go': 1.0}); m.clip('charge', CT, charge); m.clip('charge_hit', HT, hit, False, {'hit': .05})
    m.speeds = {'walk': 4.4, 'charge': CS}; m.feet = ['loFL', 'loFR', 'loBL', 'loBR']; m.act = [('attack', .17), ('attack', .30), ('charge_windup', .30), ('charge', .1)]; return m
