"""行窑：馒头窑生了六条鼎足。圆拱窑身箍着泥箍，窑顶淋队伍色的釉；后背一根盘筑的烟囱，仰起来就是喷火的炮；前脸窑门放下来便是出兵的坡道。"""
from jk import *
NV = Vector; SPD = 2.1; WT = .8; DUTY = .57; FC = .135
def dome_r(z):
    P = [(.90, 1.02), (.945, 1.22), (.93, 1.45), (.845, 1.72), (.68, 1.96), (.46, 2.13), (.22, 2.22), (0, 2.24)]
    for (r0, a), (r1, b) in zip(P, P[1:]):
        if a <= z <= b: return r0+(r1-r0)*(z-a)/(b-a)
    return .9 if z < 1.02 else 0.
def wave(a, seed, n=11, lo=.03, hi=.24, w=.17):
    """釉垂：一圈长短不一的流挂。"""
    rng = np.random.default_rng(seed); c = 2*PI*(np.arange(n)+rng.uniform(.15, .85, n))/n; h = rng.uniform(lo, hi, n); return max(h[i]*math.exp(-(abs((a-c[i]+PI) % (2*PI)-PI)/w)**2.2) for i in range(n))
def arch(x0, x1, w, h, t, z0, n=10):
    """拱券：贴在窑脸上的厚泥圈。"""
    def path(o): 
        W = w+o; top = z0+h; r = [(-W, z0)]; r += [(-W*C(PI*i/n), top-w+W*S(PI*i/n)) for i in range(n+1)]; r.append((W, z0)); return r
    I, Q = path(0), path(t); V = []; F = []
    for x, P in ((x1, Q), (x1+.012, path(t*.45)), (x1, I), (x0, I), (x0, Q)): V += [(x, y, z) for y, z in P]
    k = len(I)
    for j in range(5):
        for i in range(k-1): a, b = j*k, ((j+1) % 5)*k; F.append((a+i, a+i+1, b+i+1, b+i))
    F += [tuple(j*k for j in range(5)), tuple(j*k+k-1 for j in range(5))]; return flipfix(mesh(V, F))
def plate(x0, x1, w, h, z0, n=10):
    P = [(-w, z0)]+[(-w*C(PI*i/n), z0+h-w+w*S(PI*i/n)) for i in range(n+1)]+[(w, z0)]; k = len(P); V = [(x0, y, z) for y, z in P]+[(x1, y, z) for y, z in P]
    return flipfix(mesh(V, [tuple(range(k)), tuple(range(k, 2*k))]+[(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)]))
LEG = {}
for n, x in (('1', .60), ('2', 0.), ('3', -.60)):
    for k, s in ((1, 'L'), (-1, 'R')): LEG[s+n] = (NV((x, k*(.80 if x == 0 else .66), .90)), NV((x*1.32, k*(1.20 if x == 0 else 1.02), 1.13)), NV((x*1.60, k*(1.37 if x == 0 else 1.08), FC)))
POLE = {n: NV((H.x*.35, math.copysign(.55, H.y), 1.)) for n, (H, K, F) in LEG.items()}
def build():
    m = GModel('js_walker'); m.restpole = None
    b = m.part('body', (0, 0, 1.0))
    # 窑床：厚泥台，边上一圈指压泥条
    b.glaze(hand(lathe([(0, .74), (.50, .735), (.76, .765), (.93, .83), (1.0, .90), (1.005, .975), (.96, 1.02), (.88, 1.035), (0, 1.04)], segs=36, sub=1, wobble=.01, seed=2), .010, 3), CLAY, [(lambda c: c.z-.985, SECOND, 0.)])
    b.glaze(pinched(.985, .935, .050, 30, .42, segs=60, sect=5, seed=5), MAIN)
    # 窑身
    rows = []; Z = np.linspace(1.03, 1.95, 13)
    prof = [(.86, 1.02)]+[(dome_r(z)+.007*(1 if i % 2 else -1), z) for i, z in enumerate(Z)]+[(.55, 2.075), (.40, 2.165), (.22, 2.215), (0, 2.235)]
    shell = hand(lathe(prof, segs=36, sub=1, wobble=.010, seed=8), .014, 2.6, 3); shell = dents(shell, [(.93*C(a), .93*S(a), 1.30+.05*S(a*7)) for a in np.linspace(.9, 5.4, 14)], .06, .014)
    ang = lambda c: math.atan2(c.y, c.x)
    b.glaze(shell, MAIN, [(lambda c: c.z-(1.86-wave(ang(c), 4, 10, .06, .46, .24)), SECOND, 0.), (lambda c: c.z-(1.99-wave(ang(c), 9, 8, .02, .34, .30)), SECOND, 1.)], fine=.022)
    b.glaze(pinched(.955, 1.235, .036, 30, .4, segs=60, sect=5, seed=1), MAIN); b.glaze(pinched(.905, 1.60, .032, 28, .4, segs=56, sect=5, seed=3), MAIN, [(lambda c: wave(ang(c), 4, 10, .06, .46, .24)-.27, SECOND, 0.)])
    for a in (.72, 1.45, 2.25, -.72, -1.45, -2.25): b.add(tube([(C(a)*(dome_r(z)+.012), S(a)*(dome_r(z)+.012), z) for z in (1.04, 1.24, 1.42, 1.60)], [.050, .046, .042, .036], segs=6, sub=2), CLAY)   # 立筋
    b.glaze(lathe([(0, 2.19), (.215, 2.20), (.235, 2.225), (.215, 2.255), (.12, 2.295), (.055, 2.31), (.05, 2.335), (.078, 2.365), (.06, 2.40), (0, 2.41)], segs=18, sub=1, wobble=.02), MAIN)
    for a in (1.05, -1.05, 1.85, -1.85):   # 观火孔
        q = NV((C(a)*.925, S(a)*.925, 1.44)); M = Matrix.Translation(q) @ NV((0, 0, 1)).rotation_difference(NV((C(a), S(a), .12))).to_matrix().to_4x4()
        for g, mt in ((lathe([(.060, -.03), (.100, -.01), (.106, .025), (.084, .052), (.062, .045), (.056, .0)], segs=11, sub=1), CLAY), (lathe([(.064, .004), (.05, .020), (0, .026)], segs=8, sub=1), EMBER)): g = g.copy(); g.transform(M); b.add(g, mt)
    # 窑脸
    b.glaze(arch(.74, 1.03, .30, .66, .115, 1.03), CLAY, [(lambda c: c.z-1.66+.03*S(c.y*31), SECOND, 0.)]); b.add(plate(.80, .925, .31, .66, 1.03), IRON); b.add(slab((.34, .78, .085), .02, (.96, 0, 1.015)), CLAY)
    rng = np.random.default_rng(4)
    for i in range(12): y = rng.uniform(-.22, .22); b.add(xf(lathe([(0, -.05), (.052, -.01), (.04, .035), (0, .05)], segs=6, sub=1), (.945+rng.uniform(-.01, .035), y, 1.085+.085*(i % 3)+rng.uniform(0, .02))), IRON if i % 5 == 0 else EMBER)
    b.add(plate(.925, .932, .22, .36, 1.05), EMBER)
    # 两侧搭着的匣钵与柴
    for k in (1, -1):
        for j, (r, z) in enumerate(((.125, 1.04), (.118, 1.20))): b.add(xf(lathe([(0, 0), (r, 0), (r*1.02, .13), (r*1.08, .14), (r*1.08, .165), (r*.8, .165), (0, .15)], segs=12, sub=1, wobble=.02, seed=j), (-.70+.01*j, k*.66, z-.02), (0, 0, j)), SECOND if j else CLAY)
    for i, (y, z) in enumerate(((-.20, .0), (-.07, .01), (.07, .0), (.20, .01), (-.13, .12), (.0, .13), (.13, .12), (-.05, .235), (.07, .235))): pass
    for i, (x, z) in enumerate(((-1.03, .94), (-1.14, .95), (-1.075, 1.055), (-.97, 1.05), (-1.02, 1.16))):
        r = .056+.008*S(i*5); b.add(tube([(x, -.46+.05*S(i*3), z), (x-.01, 0, z+.01), (x, .46+.05*C(i*4), z)], [r*.9, r, r*.9], segs=6, sub=1), WOOD)
        for k in (1, -1): b.add(xf(lathe([(0, 0), (r*.72, 0), (0, .006)], segs=6, sub=1), (x, k*.46+(.05*C(i*4) if k > 0 else .05*S(i*3))+.002*k, z), (-PI/2*k, 0, 0)), CLOTH)
    for y in (-.25, .25): b.add(tube([(-.90, y, .90), (-1.08, y, .865), (-1.22, y, .93), (-1.17, y, 1.10), (-1.04, y, 1.235), (-.90, y, 1.18)], .022, segs=5, sub=2), IRON)
    # 烟囱：盘筑的一圈圈泥条
    SP = NV((-.50, 0, 1.72)); st = m.part('stack', SP, 'body'); pr = [(.235, -.22), (.262, -.02)]
    for i in range(8): z = .02+.118*i; r = .238-.0085*i; pr += [(r+.014, z), (r+.016, z+.055), (r-.010, z+.098)]
    pr += [(.180, .97), (.215, 1.01), (.245, 1.06), (.243, 1.115), (.205, 1.13), (.150, 1.08), (.135, .92), (0, .90)]
    tl = lambda c: (c.z-SP.z); g = lathe(pr, segs=20, sub=1, wobble=.014, seed=6); g = xf(g, tuple(SP), (0, -.10, 0))
    st.glaze(hand(g, .008, 4, 1), MAIN, [(lambda c: tl(c)-(.80-wave(math.atan2(c.y, c.x+.55), 12, 6, .02, .30, .30)), SECOND, 0.), (lambda c: min(tl(c)-.985, 1.10-tl(c)), SECOND, 1.)])
    st.glaze(xf(pinched(.262, 0, .036, 14, .4, segs=28, sect=5, seed=7), tuple(SP+NV((0, 0, .02))), (0, -.10, 0)), CLAY)
    st.add(xf(lathe([(0, .93), (.140, .93), (.10, .985), (0, 1.0)], segs=10, sub=1), tuple(SP), (0, -.10, 0)), EMBER)
    CP = SP+Matrix.Rotation(-.10, 3, 'Y') @ NV((0, 0, .98)); co = m.part('blaze', CP, 'stack')   # 喷出的火团与火舌
    co.add(join(*[tube([tuple(CP+NV((x, y, 0))), tuple(CP+NV((x*1.3, y*1.3, .16*k))), tuple(CP+NV((x*.7-.03, y*.7, .33*k))), tuple(CP+NV((x*.3-.08, y*.3, .50*k)))], [.055, .080*k, .05*k, .004], segs=7, sub=2) for x, y, k in ((0, 0, 1.), (.055, .045, .72), (-.05, .05, .78), (.0, -.065, .66))]), EMBER)
    # 窑门：铁箍泥板，下缘为轴，放倒成坡道
    DP = NV((1.055, 0, 1.03)); dr = m.part('door', DP, 'body')
    dr.glaze(plate(1.03, 1.085, .30, .655, 1.035), CLAY, [(lambda c: c.z-1.50+.04*S(c.y*24), SECOND, 0.)])
    for z in (1.17, 1.42): dr.add(slab((.020, .56, .055), .006, (1.092, 0, z)), IRON); [dr.add(xf(lathe([(.026, -.01), (.022, .014), (0, .022)], segs=6, sub=1), (1.102, y, z), (0, PI/2, 0)), GOLD) for y in (-.2, 0, .2)]
    dr.add(tube([(1.09, -.075, 1.29), (1.135, -.06, 1.27), (1.145, 0, 1.255), (1.135, .06, 1.27), (1.09, .075, 1.29)], .016, segs=6, sub=2), IRON); dr.add(tube([(1.055, -.36, 1.04), (1.055, .36, 1.04)], .040, segs=8, sub=1), IRON)
    # 六足
    for n, (H, K, F) in LEG.items():
        k = 1 if n[0] == 'L' else -1; u = m.part('up'+n, H, 'body'); l = m.part('lo'+n, K, 'up'+n); mid = (H+K)/2+NV((0, .02*k, .05)); d = (K-H).normalized()
        g = tube([tuple(H-d*.12), tuple(H), tuple(mid), tuple(K), tuple(K+d*.05)], [.17, .215, .185, .160, .11], segs=12, sub=2); u.glaze(hand(g, .008, 5, ord(n[1])), MAIN, [(lambda c, z=(H.z+K.z)/2: c.z-z-.115+.02*S(c.x*30+c.y*17), SECOND, 0.)])
        q = NV((0, 0, 1)).rotation_difference(d); R = lambda mm, p: (mm.transform(Matrix.Translation(p) @ q.to_matrix().to_4x4()), mm)[1]
        u.add(R(pinched(.195, 0, .034, 11, .4, segs=22, sect=5, seed=ord(n[1])), H+d*.17), CLAY)
        leg = lathe([(0, 0), (.085, .008), (.150, .045), (.176, .10), (.160, .155), (.118, .22), (.092, .32), (.090, .46), (.106, .64), (.132, .82), (.150, .95), (.150, 1.05), (.120, 1.14), (.06, 1.185), (0, 1.20)], segs=13, sub=1, wobble=.02, seed=ord(n[1])+k)
        leg = warp(leg, lambda v, F=F, K=K: NV((lerp(F.x, K.x, sm((v.z-.05)/1.0))+v.x, lerp(F.y, K.y, sm((v.z-.05)/1.0))+v.y, v.z)))
        l.glaze(leg, MAIN, [(lambda c, F=F: .30+.05*S(math.atan2(c.y-F.y, c.x-F.x)*3+F.x*4)-c.z, CLAY, 0.), (lambda c, K=K: c.z-1.02+wave(math.atan2(c.y-K.y, c.x-K.x), 5, 4, .02, .24, .55)-.10, SECOND, 0.)])
        fa = math.atan2(F.y*.55, F.x+.35)
        for i in (-1, 0, 1): l.add(xf(lathe([(0, -.03), (.050, -.016), (.054, .014), (.032, .042), (0, .05)], segs=7, sub=1), (F.x+.150*C(fa+i*.66), F.y+.150*S(fa+i*.66), .060), (0, 1.0, fa+i*.66)), SECOND)
        l.add(xf(pinched(.098, 0, .022, 8, .35, segs=16, sect=5, seed=2), (lerp(F.x, K.x, sm(.33)), lerp(F.y, K.y, sm(.33)), .385)), IRON)
    N = list(LEG)
    def plant(p, off=None):
        for n in N:
            H, K, F = LEG[n]; o = (off or {}).get(n, (0, 0, 0)); m.leg(p, 'up'+n, 'lo'+n, F, (F.x+o[0], F.y+o[1], F.z+o[2]), POLE[n])
        return p
    bl = lambda t, k=1.: (.55+.05*S(t*2*PI*4), .55+.05*S(t*2*PI*5+1), k*(.55+.10*S(t*2*PI*3)+.05*S(t*2*PI*7)))
    def idle(t):
        a = 2*PI*t; q = S(a); return plant(dict(body=dict(loc=(.010*S(a), .022*S(a), -.030-.018*C(a*2)), rot=(.016*S(a-.4), .010*S(a*2), .012*S(a))), stack=dict(rot=(.012*S(a-1), .014*S(a*2-.8), 0), scale=(1+.012*S(2*a), 1+.012*S(2*a), 1-.010*S(2*a))), blaze=dict(scale=bl(t, 1+.25*S(2*a))), door=dict(rot=(0, .012+.012*S(2*a+1), 0))))
    PH = dict(L1=0., R2=.04, L3=.02, R1=.50, L2=.54, R3=.52); TR = SPD*WT*DUTY*.82
    def walk(t):
        a = 2*PI*t; off = {}
        for n in N: dx, dz, u = step(t+PH[n], DUTY, TR, .26 if n[1] != '2' else .23, .85); off[n] = (dx, .05*S(PI*max(0, u))*(1 if n[0] == 'L' else -1), dz)
        j = C(2*a-.9); return plant(dict(body=dict(loc=(.012*S(2*a), .030*S(a-.6), -.055-.030*j), rot=(.034*S(a-.6), .016+.014*S(2*a-.6), .020*S(a-.2))), stack=dict(rot=(-.040*S(a-1.4), -.05+.040*S(2*a-1.9), 0)), blaze=dict(rot=(0, -.45, 0), scale=(.6, .6, .75+.12*S(2*a))), door=dict(rot=(0, .02+.02*S(2*a-2), 0))), off)
    AT = 1.3; HI = .4
    def attack(t):   # 蹲身吸气，烟囱后仰，猛地前倾喷出火团
        s = t*AT; q = key(s, [(0, 0), (.30, 1, 's'), (.40, -.35, 'x'), (.50, -.55, 'o'), (.80, .12), (1.05, 0), (AT, 0)]); rc = key(s, [(0, 0), (.38, 0), (.47, 1, 'o'), (.90, .0), (AT, 0)]); j = ring_out(s, HI, 5, 5.5)
        return plant(dict(body=dict(loc=(.07*q-.17*rc, .010*j, -.03-.13*max(q, 0)-.055*rc), rot=(.012*j, .055*q-.075*rc, .010*j)), stack=dict(rot=(.02*j, key(s, [(0, 0), (.30, -.26), (.40, .62, 'x'), (.50, .48, 'o'), (.85, .10), (AT, 0)]), 0), scale=(1+.09*max(q, 0)+.10*math.exp(-((s-.36)/.05)**2), 1+.09*max(q, 0)+.10*math.exp(-((s-.36)/.05)**2), 1-.08*max(q, 0)+.10*rc)),
            blaze=dict(scale=tuple(x*k for x, k in zip(bl(t*2), (key(s, [(0, 1), (.30, .7), (.41, 3.0, 'x'), (.62, 1.6), (.95, 1), (AT, 1)]),)*2+(key(s, [(0, 1), (.30, .4), (.42, 3.4, 'x'), (.62, 1.8), (.95, 1), (AT, 1)]),)))), door=dict(rot=(0, .10*abs(j)+.02, 0))))
    PT = 4.0
    def crouch(k): return -.03-.42*k
    def produce(t):  # 蹲伏烧制；窑火渐旺，窑门放倒成坡，停一停，再合上
        s = t*PT; a = 2*PI*t; o = key(s, [(0, 0), (1.55, 0), (2.02, 1.03, 'i'), (2.12, .97, 'o'), (2.22, 1.), (3.05, 1.), (3.55, .0, 's'), (PT, 0)]); j = ring_out(s, 2.02, 6, 5)+.6*ring_out(s, 3.55, 7, 7); heat = key(s, [(0, .2), (1.5, 1.), (2.1, 1.), (3.2, .3), (PT, .2)])
        return plant(dict(body=dict(loc=(0, .006*S(a*6)*heat, crouch(1)-.022*abs(j)+.012*S(a*2)), rot=(0, .03*o+.010*j, 0)), stack=dict(rot=(0, .012*S(a*3)-.02*j, 0), scale=(1+.03*heat+.012*S(a*4), 1+.03*heat+.012*S(a*4), 1-.02*heat)), blaze=dict(scale=tuple(x*(1+.9*heat) for x in bl(t*2))), door=dict(rot=(0, 2.16*o, 0))))
    m.clip('idle', 3.6, idle); m.clip('walk', WT, walk); m.clip('attack', AT, attack, False, {'hit': HI}); m.clip('produce', PT, produce, True, {'open': 2.02, 'close': 3.55})
    def dep(t): p = produce(0.); q = key(t, [(0, 0), (.15, -.06), (.78, 1.06, 'i'), (1, 1, 'o')]); return plant(dict(body=dict(loc=(0, 0, crouch(q)), rot=(0, .03*S(PI*t), 0)), stack=dict(rot=(0, .05*S(PI*t*2), 0)), blaze=dict(scale=bl(t, 1)), door=dict(rot=(0, .02, 0))))
    m.clip('deploy', 1.0, dep, False, {'lock': .78})
    m.speeds = {'walk': SPD}; m.feet = ['lo'+n for n in N]; m.act = []; return m
