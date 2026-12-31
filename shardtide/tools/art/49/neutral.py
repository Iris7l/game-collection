"""49 号：六件中立物。手法借 48 的 jslib/parts（泥条盘筑、扫掠、匣钵），石块、碎片、藤壶、淤沙借 kit49。
配色：默认 neutral。釉料矿的晶体涂在队伍色通道上，游戏里给它传青蓝（线性 .03,.36,.46）即可；没有传也还是深蓝灰的晶簇。"""
import sys; sys.path.insert(0, 'tools/art/48'); sys.path.insert(0, 'tools/art/49')
from parts import *
import kit49 as k9
TEAL = (.03, .36, .46); ORANGE = (.90, .35, .05)
NREG = {}
def nreg(f): NREG[f.__name__] = f; return f
def fresh(id, warp=.02): m = BModel(id); m.warp = warp; m.team = ORANGE; return m
def tilt(m, M): m = m.copy(); m.transform(M); return m
def Tm(loc=(0, 0, 0), rot=(0, 0, 0), s=1.): return Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(s, 4)
def field(R, f, rings=16, segs=48, seed=0):
    """贴地的极坐标起伏面：R(a) 外缘，f(x,y,r01,a)->z"""
    P = []
    for j in range(rings+1):
        u = 1-j/rings; P.append([(R(a)*u*C(a), R(a)*u*S(a), f(R(a)*u*C(a), R(a)*u*S(a), u, a)) for a in np.linspace(0, TAU, segs, endpoint=False)])
    return upright(grid(np.array(P), True))
def rocks(b, L, mat=MAIN, seed=0, tone=0.):
    for i, (x, y, z, s) in enumerate(L): s = s if hasattr(s, '__len__') else (s, s*.85, s*.7); b.add(xf(k9.rock(s, seed+i, 15, .10), (x, y, z), (0, 0, i*1.3)), mat[i % len(mat)] if isinstance(mat, list) else mat, 0, tone)
def sherd(b, x, y, z, r, seed, rot=(0, 0, 0), mats=(SECOND, MAIN), team=0.):
    q = k9.shard(r, seed, .035+.03*r); g = k9.shard_parts(q); M = Tm((x, y, z), rot)
    for h, mt, tm in zip(g, (mats[0], mats[1], CLAY), (team, 0, 0)): b.add(tilt(h, M), mt, tm)
def reeds(b, x, y, n, h, seed, r=.12):
    rng = np.random.default_rng(seed)
    for i in range(n): a = rng.uniform(0, TAU); q = rng.uniform(0, r); l = h*rng.uniform(.6, 1.1); d = rng.uniform(.05, .22)*l; x0, y0 = x+q*C(a), y+q*S(a); b.add(tube([(x0, y0, -.03), (x0+d*.3*C(a), y0+d*.3*S(a), l*.55), (x0+d*C(a), y0+d*S(a), l)], [.014, .011, .003], 4, 2, .5), WOOD, 0, .2)
def mated(m, fn):  # 逐顶点材质
    return m, fn
# ───────────── 高地泥坑：一圈新土，坑壁留着铲出的台阶，切好的泥砖码在边上 ─────────────
@nreg
def upland_pit():
    m = fresh('upland_pit', .02); b = m.part('body'); R = lambda a: 1.06+.05*S(a*3+1)+.035*S(a*7)
    gap = lambda a: math.exp(-(((a+PI) % TAU-PI)/.40)**2); rim = lambda a: (1+.20*S(a*2+.7)+.12*S(a*5+2)+.05*S(a*13))*(1-.70*gap(a)); A_ = np.linspace(0, TAU, 60, endpoint=False)
    def rows(L, spade=0.): return np.array([[(R(a)*(u+.018*S(a*4+j*2.1)-spade*abs(S(a*9+j*.7))**.6*(j % 2))*C(a), R(a)*(u+.018*S(a*4+j*2.1)-spade*abs(S(a*9+j*.7))**.6*(j % 2))*S(a), z*rim(a)+(.02*n1((u*C(a), u*S(a), 0), 5, 3) if z > .06 else 0)) for a in A_] for j, (u, z) in enumerate(L)])
    spoil = rows([(1.05, -.06), (1.02, .03), (.985, .10), (.955, .19), (.92, .29), (.885, .39), (.85, .47), (.815, .54), (.77, .57), (.735, .53)])
    for j in range(len(spoil)):   # 雨水在新土坡上冲出的细沟
        k = S(PI*min(1, j/8.))*.045; g = 1-k*np.abs(np.sin(A_*8.5+.8*np.sin(A_*3)+j*.12))**.5; spoil[j, :, 0] *= g; spoil[j, :, 1] *= g
    b.add(rough(rough(upright(grid(spoil, True)), .035, 7, 2), .02, 15, 5), lambda c: 2. if n1(c, 2.2, 6) < .55 else 1.8, 0, .05)
    b.add(upright(grid(rows([(.745, .54), (.715, .37), (.60, .355), (.565, .20), (.435, .185), (.40, .07), (.2, .055), (.02, .05)], .035), True, cap1=True)), MAIN, 0, .02)
    rg = np.random.default_rng(12)
    for i in range(54): a = rg.uniform(.45, TAU-.45); q = rg.uniform(.74, 1.06); s_ = rg.uniform(.03, .09); b.add(xf(k9.rock((s_*1.3, s_, s_*.8), 60+i, 10, .06), (q*C(a), q*S(a), max(.02, float(np.interp(q, [.77, .95, 1.03], [.56, .20, 0]))*rim(a))+s_*.3), (0, 0, i)), CLAY if i % 4 else MAIN, 0, rg.uniform(-.12, .15))
    rng = np.random.default_rng(3)
    # 切好的泥砖：白坯泥，四方四角，压着草绳
    for i, (x, y, zz, r) in enumerate(((-.42, .72, .50, .3), (-.72, .50, .50, .5), (-.57, .60, .72, .4), (-.10, .80, .46, .1), (.22, .30, .12, .8), (-.18, -.10, .13, .2))): b.add(xf(blk((.27, .20, .19), .025, jit=.014, seed=i), (x, y, zz), (0, 0, r)), MAIN, 0, .12)
    b.add(xf(coals(.30, .26, .24, 14, .10, 4), (.05, -.30, .07)), MAIN, 0, .1); b.add(xf(coals(.25, .2, .16, 9, .08, 8), (.92, .62, .0)), CLAY)
    # 三脚吊架与泥筐，剪影上一眼认得出是台地的坑
    ap = (-.05, .02, 1.86)
    for a in (1.25, 3.35, 5.40): b.add(beam((.88*C(a), .88*S(a), .22), (ap[0]-.05*C(a), ap[1]-.05*S(a), ap[2]+.12), .042, 6, 0, .032), WOOD)
    b.add(xf(lathe([(.075, -.07), (.085, 0), (.075, .07)], 8, 1), ap), CLOTH); hk = m.part('basket', ap, 'body'); hk.add(beam(ap, (ap[0], ap[1], 1.16), .012, 5), CLOTH)
    hk.add(at(lathe([(.13, .74), (.16, .78), (.21, .92), (.235, 1.0), (.215, 1.0), (.18, .92), (0, .90)], 12, 1, wobble=.03, ridges=.02), (ap[0], ap[1], 0)), CLOTH, 0, .1); hk.add(xf(coals(.14, .14, .13, 8, .055, 3), (ap[0], ap[1], .96)), MAIN)
    for k in range(3): a = k*TAU/3; hk.add(beam((ap[0]+.22*C(a), ap[1]+.22*S(a), .99), (ap[0], ap[1], 1.20), .009, 4), CLOTH)
    b.add(xf(blk((.95, .20, .045), .01), (.72, -.05, .19), (0, .26, .10)), WOOD); b.add(beam((.42, .55, .28), (.70, .78, 1.02), .02, 5), WOOD); b.add(xf(blk((.17, .20, .025), .006), (.38, .52, .18), (0, 1.05, .7)), IRON)
    rocks(b, [(-.92, -.42, .10, .15), (.55, -.86, .10, .12), (-.86, .10, .28, .10)], [CLAY, MAIN], 5); reeds(b, -.80, -.62, 9, .42, 3)
    m.anchors = {'work': [(.75, 0, .2)]}; m.clip('idle', 4., lambda t: {'basket': dict(rot=(.05*S(TAU*t), .04*S(TAU*t+1.2), 0))}); return m
# ───────────── 滩涂泥坑：摊开的湿泥塘，一汪发亮的泥浆，芦苇与贝壳 ─────────────
@nreg
def flat_pit():
    m = fresh('flat_pit', .015); b = m.part('body'); R = lambda a: 1.10+.07*S(a*2+2)+.05*S(a*5+1)
    def z(x, y, u, a):
        rim = .20*(1+.5*S(a*3+.4)+.3*S(a*5)); h = rim*S(min(1, (1-u)/.22)*PI/2)**1.5 if u > .64 else rim*max(0, (u-.44)/.20)**1.4 if u > .44 else 0
        return max(.03, h)+.03*max(0, n1((x, y, 0), 3.2, 4))*(u < .95)-.05*(u > .96)
    b.add(rough(field(R, z, 22, 60), .022, 9, 3), lambda c: 2. if c.z > .085 else 3., 0, -.05)
    pool = field(lambda a: .70+.06*S(a*2+2)+.03*S(a*5+1), lambda x, y, u, a: .075+.012*S(math.hypot(x-.12, y+.08)*30)*(1-u)-.05*(u > .95), 14, 40); b.add(pool, IRON, 0, -.10, 1.15)   # 泥浆借用 3 号材质：又黑又亮，游戏里 1 号釉会被落灰盖成土黄
    # 手挖的坑窝与泥泡，翻起的湿泥一坨坨塌下来
    for i, (x, y, r) in enumerate(((.12, -.08, .115), (-.28, .20, .08), (.30, .28, .065), (-.10, -.40, .07))): b.add(at(lathe([(r*1.5, -.02), (r*1.35, .035), (r, .055), (r*.72, .035), (r*.5, .10), (0, .13)] if i % 2 else [(r*1.4, -.01), (r*1.2, .05), (r*.8, .09), (0, .105)], 14, 1, wobble=.04, seed=i), (x, y, .07)), IRON, 0, -.1)
    rng = np.random.default_rng(6)
    for i in range(30): a = rng.uniform(.4, 5.9); q = rng.uniform(.70, 1.02); s_ = rng.uniform(.04, .095); b.add(xf(k9.rock((s_*1.5, s_*1.1, s_*.65), 20+i, 12, .16), (q*C(a), q*S(a), .10+.08*(q < .92)), (0, 0, i)), CLAY if i % 3 else IRON, 0, rng.uniform(-.2, .1))
    # 铲下来还没运走的湿泥块，一层压一层，边上往下塌
    for i in range(9): a = 2.05+.20*(i % 4)+.1*(i//4); b.add(rough(xf(blk((.30, .20, .10), .025, jit=.03, seed=i), (.80*C(a), .80*S(a), .22+.10*(i//4)), (rng.uniform(-.15, .15), rng.uniform(-.15, .15), a+rng.uniform(-.3, .3))), .02, 6, i), IRON if i % 3 == 0 else CLAY, 0, -.12)
    for i in range(4): b.add(tube([(.55+.12*i, .32+.05*i, .10), (.75+.12*i, .28+.03*i, .13), (1.0+.02*i, .20+.09*i, .06)], [.03, .035, .02], 5, 2, .6), CLAY, 0, -.1)
    reeds(b, -.86, .30, 16, 1.05, 4, .17); reeds(b, -.62, -.72, 12, .85, 5, .14); reeds(b, .25, .93, 9, .70, 6, .10)
    for i, (x, y) in enumerate(((.95, -.25), (.70, -.72), (.88, .42), (-.95, -.25))): b.add(xf(lathe([(0, 0), (.045, .012), (.075, .035), (.08, .05), (.05, .045), (0, .03)], 9, 1, flute=7, flute_d=.12), (x, y, .10), (.4, .2*i, i)), MAIN)
    b.add(xf(blk((1.15, .19, .045), .01), (.86, .06, .12), (.03, .03, .14)), WOOD); b.add(xf(blk((.75, .17, .045), .01), (.62, -.20, .10), (0, .02, -.45)), WOOD)
    b.add(at(lathe([(.14, 0), (.17, .04), (.22, .22), (.24, .30), (.215, .30), (.18, .2), (0, .19)], 12, 1, wobble=.03, ridges=.02), (.66, .66, .12)), CLOTH, 0, .1); b.add(xf(coals(.15, .15, .10, 8, .055, 3), (.66, .66, .34)), SECOND, 0, -.2); sherd(b, -.35, .78, .22, .18, 3, (.5, .4, 0), (MAIN, MAIN))
    bub = m.part('bubble', (.12, -.08, .10), 'body'); bub.add(xf(lathe([(.10, 0), (.09, .05), (.05, .085), (0, .095)], 12, 1), (.12, -.08, .12)), IRON, 0, -.1)
    m.anchors = {'work': [(.75, 0, .15)]}; m.clip('idle', 3., lambda t: {'bubble': dict(scale=(1, 1, .3+1.1*(t/.8)**2) if t < .8 else (1.25, 1.25, .15))}); return m
# ───────────── 釉料矿：岩窝里长出的青蓝釉晶，釉汁沿石头流下，在脚边结成一汪 ─────────────
def crystal(r, h, seed, n=6):
    rng = np.random.default_rng(seed); a = np.arange(n)*TAU/n+rng.uniform(-.16, .16, n); rr = r*rng.uniform(.82, 1.12, n); tip = np.array([rng.uniform(-.25, .25)*r, rng.uniform(-.25, .25)*r]); P = []
    for k, zz in ((.80, 0), (1.0, h*.30), (.92, h*.74)): P.append(np.c_[np.cos(a)*rr*k, np.sin(a)*rr*k, np.full(n, zz)+(rng.uniform(-.06, .06, n)*h if zz > h*.5 else 0)])
    P.append(np.c_[np.cos(a)*rr*.22+tip[0], np.sin(a)*rr*.22+tip[1], np.full(n, h)]); return grid(np.array(P), True, cap0=True, cap1=True)
@nreg
def glaze_node():
    m = fresh('glaze_node', .0); m.team = TEAL; b = m.part('body')
    rocks(b, [(-.30, .10, .16, (.58, .52, .42)), (.38, -.30, .10, (.44, .40, .32)), (.20, .48, .10, (.44, .36, .30)), (-.48, -.52, .08, (.38, .33, .26)), (-.66, .52, .05, (.28, .26, .22)), (.78, .14, .03, (.22, .2, .16)), (.05, -.80, .02, (.24, .18, .15)), (.62, .72, .0, (.18, .17, .14))], [CLAY, MAIN, CLAY, MAIN], 21)
    pool = field(lambda a: .52+.10*S(a*2+1)+.06*S(a*3), lambda x, y, u, a: .05*(1-u**6)+.004*S(math.hypot(x, y)*26), 7, 26); b.add(at(pool, (.52, .16, .0)), SECOND, 1., .15)
    L = [(-.24, .12, .30, .27, 1.72, .10, -.06), (-.52, .20, .24, .19, 1.22, -.42, -.10), (.06, .30, .22, .20, 1.28, .30, -.40), (.06, -.16, .24, .18, 1.12, .42, .30), (-.36, -.24, .22, .19, 1.20, -.22, .46), (.38, -.36, .18, .15, .86, .36, .30), (.52, -.12, .08, .12, .62, .70, .02), (.30, .56, .12, .15, .78, .25, -.55), (-.02, .62, .10, .11, .60, -.20, -.70), (-.62, -.50, .12, .13, .66, -.62, .50), (-.74, .44, .06, .11, .55, -.72, -.36), (.16, -.66, .06, .11, .52, .10, .75), (.02, .02, .36, .12, 1.02, .10, .10)]
    for i, (x, y, zz, r, h, tx, ty) in enumerate(L):   # tx 朝 +X 倾，ty 朝 -Y 倾
        b.add(tilt(crystal(r, h, 40+i, 6 if i % 4 else 5), Tm((x, y, zz-.05), (ty*.8, tx*.8, i*.7))), SECOND, 1., (.34-.16*(i % 3)) if i not in (3, 8, 9, 11) else .55)
        if i < 8: b.add(tilt(lathe([(r*1.55, -.06), (r*1.35, .05), (r*1.0, .12), (r*.8, .08)], 11, 1, wobble=.08, seed=i), Tm((x, y, zz-.02), (ty*.4, tx*.4, 0))), SECOND, 1., .02)
    rng = np.random.default_rng(3)
    for pts, r in ((((-.05, .02, .56), (.20, .06, .44), (.40, .12, .22), (.50, .16, .05)), .075), (((-.30, -.10, .55), (-.10, -.34, .42), (.04, -.55, .20), (.10, -.66, .02)), .055), (((.12, .50, .42), (.34, .56, .28), (.46, .46, .05)), .05)): b.add(tube(pts, [r*.7, r, r*1.05, r*1.35][:len(pts)], 7, 3, .6), SECOND, 1., .10)
    for i in range(9): a = rng.uniform(0, TAU); q = rng.uniform(.72, .98); b.add(tilt(crystal(.045, .15, 80+i, 5), Tm((q*C(a), q*S(a), .02), (rng.uniform(-1.2, 1.2), rng.uniform(-1.2, 1.2), 0))), SECOND, 1., .2)
    gl = m.part('glint', (-.24, .12, 1.2), 'body'); gl.add(tilt(crystal(.075, .40, 91, 6), Tm((.16, .10, .78), (-.18, .32, 0))), SECOND, 1., .4)
    m.anchors = {'work': [(.9, 0, .1)], 'glint': [(-.10, .05, 1.9), (.35, .35, 1.2)]}; m.clip('idle', 3., lambda t: {'glint': dict(scale=1+.03*S(TAU*t))}); return m
# ───────────── 沉船（3x2）：船尾还立着，船身散开，满舱的瓷器从肋骨间淌出来 ─────────────
@nreg
def wreck():
    m = fresh('wreck', .03); b = m.part('body'); HM = Tm((-.05, .05, -.10), (.30, .06, 0)); rng = np.random.default_rng(5)
    hw = lambda s: .80*(1-abs(s)**2.8)**.8+.03; hh = lambda s: .78+.42*s*s+(.32*max(0, -s-.45)); L = 1.62
    def hull(s, q, off=0.):   # q 0 龙骨 .. 1 船舷
        a = q*PI/2; w = hw(s)+off; h = hh(s); return (s*L, w*S(a)**.75, h*(1-C(a))**1.15+.02-off*.5)
    add = lambda g, mt, tm=0., p=0.: b.add(tilt(g, HM), mt, tm, p)
    add(tube([(-L*1.02, 0, 1.30), (-L*1.0, 0, .5), (-L*.86, 0, .08), (0, 0, -.02), (L*.80, 0, .06), (L*1.0, 0, .55), (L*1.12, 0, 1.20), (L*1.10, 0, 1.52)], [.075, .08, .085, .085, .085, .085, .07, .05], 7, 3), WOOD)
    for i, s in enumerate(np.linspace(-.86, .86, 13)):   # 肋骨
        for sg in (-1, 1):
            top = 1.06 if s < -.35 else rng.uniform(.72, 1.12) if sg > 0 else rng.uniform(.45, .95); P = []
            for q in np.linspace(.05, top, 6): x, y, zz = hull(s, min(q, 1.), -.03); P.append((x, sg*y, zz+(max(0, q-1)*1.6)))
            add(tube(P, [.055, .052, .048, .044, .040, .034], 5, 1), WOOD, 0, .4)
    # 船板：一条压一条，断口参差
    NQ = 7
    for sg in (-1, 1):
        for j in range(NQ):
            q0, q1 = .16+j*.84/NQ, .16+(j+1.12)*.84/NQ; lim = (.98, -.98); segs = [(-.97, rng.uniform(-.40, -.05) if j > 2 else rng.uniform(.1, .5))]
            if j < 4 or sg < 0: segs.append((rng.uniform(.15, .45) if j > 2 else rng.uniform(.55, .62), rng.uniform(.80, .96)))
            for s0, s1 in segs:
                if s1-s0 < .12: continue
                ss = np.linspace(s0, s1, max(3, int((s1-s0)*9))); A = [[(x, sg*y, z) for x, y, z in (hull(s, q0, .035+.0*j), hull(s, min(1, q1), .012), hull(s, min(1, q1), -.012), hull(s, q0, .008))] for s in ss]; g = grid(np.array(A), True, cap0=True, cap1=True); add(recalc(g), WOOD if (j*2+(sg > 0)+int(s0*9)) % 5 else MAIN, 0, rng.uniform(.10, .50))
        if True: P = [hull(s, 1., .03) for s in np.linspace(-.97, -.05 if sg > 0 else -.25, 7)]; add(tube([(x, sg*y, z+.03) for x, y, z in P], .05, 6, 1, .8), WOOD)
    # 尾楼
    for k in range(5): x = -1.44+.15*k; w = hw(x/L)*.96; add(blk((.135, 2*w, .045), .008, (x, 0, 1.06+.02*(k % 2)), jit=.008, seed=k), WOOD if k % 2 else MAIN, 0, .30)
    for k in range(4): add(blk((.06, 1.10-.10*abs(k-1.5), .21), .012, (-1.62+.0*k, 0, .52+.22*k), jit=.012, seed=9+k), WOOD, 0, .1)
    for sg in (-1, 1): add(tube([(-1.58, sg*.52, 1.05), (-1.62, sg*.54, 1.42)], .038, 6, 1), WOOD); add(tube([(-.92, sg*.60, 1.05), (-.92, sg*.60, 1.36)], .034, 6, 1), WOOD); add(tube([(-1.62, sg*.54, 1.40), (-.90, sg*.61, 1.35)], .032, 6, 1), WOOD)
    add(tube([(-1.62, -.56, 1.42), (-1.62, .56, 1.42)], .036, 6, 1), WOOD); add(blk((.05, .34, .85), .015, (-1.74, .05, .42), (0, 0, .25), jit=.01), WOOD)
    # 断桅与破帆
    mt = [(-.10, .02, .05), (.02, .30, .95), (.14, .62, 1.75)]; add(tube(mt, [.085, .078, .066], 8, 2), WOOD); add(tube([(.14, .62, 1.72), (.19, .68, 1.93)], [.05, .008], 5, 1), WOOD, 0, .4); sp = m.part('sail', tuple(HM @ Vector((.12, .55, 1.55))), 'body'); sp.add(tilt(beam((-.62, .50, 1.62), (.78, .56, 1.44), .035, 6), HM), WOOD); sp.add(tilt(xf(cloth(1.05, .92, 9, 8, .10, seed=5, tatter=.38, freq=1.6), (-.48, .52, 1.58), (.10, .13, .04)), HM), CLOTH, 0, .1)
    add(tube([(.05, .36, 1.05), (.55, .78, .62), (.95, 1.02, .22)], .014, 4, 2), CLOTH)
    # 满舱瓷器：整摞的碗、大罐，从豁口淌到沙上
    pots = [('jar', .24, .02, -.12, .22), ('urn', .23, .42, .10, .20), ('jar', .20, -.32, .22, .24), ('lidded', .20, .20, .28, .30), ('bottle', .19, .74, -.12, .20), ('jar', .19, -.38, -.22, .26), ('urn', .18, .98, .06, .24)]
    for i, (k, s, x, y, zz) in enumerate(pots): add(xf(pot(k, s, 14, i), (x, y, zz), (rng.uniform(-.4, .4), rng.uniform(-.4, .4), 0)), [SECOND, MAIN][i % 2] if i % 3 else ash(.5, 1, 3, i), 0, -.05)
    def bowls(x, y, zz, n, r, rot, mt):
        for k in range(n): b.add(tilt(lathe([(r*.35, 0), (r*.42, .03), (r*.85, r*.45), (r, r*.62), (r*.95, r*.62), (r*.78, r*.42), (0, r*.10)], 14, 1), Tm((x, y, zz), rot) @ Matrix.Translation((0, 0, k*r*.21))), mt if k % 3 else MAIN)
    bowls(.52, -.86, .05, 7, .15, (1.25, .2, .5), SECOND); bowls(.98, -.66, .03, 5, .14, (.10, .15, 0), SECOND); bowls(.10, -.90, .06, 6, .13, (-1.2, .3, 1.2), MAIN); bowls(1.28, .48, .02, 4, .15, (.1, -.1, 0), SECOND)
    for i, (k, s, x, y, rx, ry) in enumerate((('jar', .27, .78, -.98+.12, 1.2, .3), ('urn', .22, 1.38, -.38, .5, .9), ('bottle', .20, -.42, -.92, 1.45, .2), ('lidded', .19, 1.42, .05, .1, .2), ('jar', .18, -.85, -.88, .3, -.5))): b.add(xf(pot(k, s, 14, i+20), (x, y, .06), (rx, ry, i)), [SECOND, ash(.4, 1, 3, i), MAIN][i % 3])
    for i in range(16): a = rng.uniform(-2.6, .9); q = rng.uniform(.82, 1.05); sherd(b, 1.42*q*C(a), .92*q*S(a), .045, rng.uniform(.09, .17), 30+i, (rng.uniform(-.35, .35)+(PI if i % 3 == 0 else 0), rng.uniform(-.35, .35), rng.uniform(0, 6)), (SECOND, MAIN) if i % 2 else (MAIN, MAIN))
    b.add(k9.sand_skirt(.55, .98, .20, 4, 44, 1.52, 1.0, 5, amp=.10), CLAY, 0, .1); b.add(at(field(lambda a: 1., lambda x, y, u, a: .20+.03*S(x*6)*S(y*5), 5, 26), (0, 0, 0)).copy() if 0 else xf(field(lambda a: 1., lambda x, y, u, a: .19+.05*(1-u)+.02*S(x*7+1)*S(y*6), 5, 30), scale=(.86, .57, 1)), CLAY, 0, .1); rocks(b, [(-1.30, -.72, .02, .17), (-1.42, .78, .02, .14), (.55, .92, .02, .13)], MAIN, 8)
    b.add(k9.barnacles(k9.surf_points(join([g[0] for g in b.geo[1:18]]), 26, 3, lambda c, n: c.z < .9 and n.z < .6), 2, (.02, .045)), MAIN)
    m.anchors = {'work': [(.8, -1.0, .1)], 'smoke': []}; m.anchors.pop('smoke'); m.clip('idle', 4., lambda t: {'sail': dict(rot=(.03*S(TAU*t), .025*S(TAU*t+1), .035*S(TAU*2*t)))}); return m
# ───────────── 古灯塔（2x2，约 9 米）：五只大缸倒扣着叠成塔，石阶盘旋而上，塔顶的灯还会转 ─────────────
@nreg
def lighthouse():
    m = fresh('lighthouse', .035); b = m.part('body'); fire = m.part('windows', (0, 0, 3), 'body')
    b.add(terrace(.98, .98, 0, .34, 2, 3.0, .06, 36, 5, rough=.04), ash(.10, .5, 1.2, 4)); b.add(terrace(.90, .90, .34, .62, 1, 2.6, .05, 36, 6, rough=.02), MAIN); rocks(b, [(-.86, -.72, .08, .26), (.72, -.84, .05, .22), (-.92, .62, .05, .24), (.80, .80, .04, .20), (-.2, -.98, .02, .17)], [SECOND, MAIN, CLAY], 31)
    Z = [.60, 2.10, 3.45, 4.68, 5.78, 6.70]; Rr = [.80, .70, .61, .53, .46]; prof = lambda z: np.interp(z, [.6, 2.1, 3.45, 4.68, 5.78, 6.7], [.82, .72, .63, .55, .48, .42])
    for i in range(5):
        r, z0, z1 = Rr[i], Z[i], Z[i+1]; h = z1-z0; s = Surf([(r*1.03, z0), (r*1.06, z0+h*.10), (r*1.0, z0+h*.35), (r*.93, z0+h*.70), (r*.90, z0+h*.90), (r*.88, z1)], 7-i//2, .022, .012, 16, .010, 5+i); b.add(s.body(34 if i < 3 else 28, 3), [ash(.10, .8, .8, 8), MAIN, ash(-.25, .6, .9, 3), MAIN, MAIN][i], 0, .04)
        b.add(lathe([(r*1.02, z0-.03), (r*1.12, z0+.0), (r*1.15, z0+.06), (r*1.10, z0+.12), (r*1.02, z0+.14)], 32, 1, wobble=.012, seed=i), CLAY if i % 2 else SECOND)
        if i in (1, 3): b.add(s.pour(.70, .03, 7, .22, 48, 5, 3+i, width=.16), SECOND)
        for k, a in enumerate((.35+i*1.9, 3.3+i*1.9)):
            t = .55; M = s.frame(t, a); b.add(tilt(blk((.08, .24, .40), .03), M), CLAY); fire.add(tilt(blk((.03, .11, .27), 0, (.045, 0, 0)), M), EMBER)
        if i < 4: b.add(chalk(s, .2, 2.0+i*1.7, .85, .05, 70+i, 12, 1.3, .012), GOLD)   # 金缮：前人用金漆补过的裂缝
    # 盘旋石阶
    n = 50; turn = 2.6*TAU
    for k in range(n):
        u = k/(n-1); z = .72+u*5.80; a = -.55+u*turn; r = prof(z); b.add(blk((.30-.05*u, .30-.04*u, .085), .014, ((r+.09)*C(a), (r+.09)*S(a), z), (0, 0, a), jit=.008, seed=k), CLAY if k % 6 else SECOND, 0, .08)
        if k % 3 == 0: b.add(beam(((r-.02)*C(a), (r-.02)*S(a), z-.24), ((r+.18)*C(a), (r+.18)*S(a), z-.03), .032, 5), CLAY)
    for sg in (0,): b.add(tube([((prof(z)+.235-.03*u)*C(a), (prof(z)+.235-.03*u)*S(a), z+.36) for u in np.linspace(0, 1, 44) for z, a in ((.72+u*5.80, -.55+u*turn),)], .016, 4, 1), CLOTH)
    [b.add(beam(((prof(z)+.22-.03*u)*C(a), (prof(z)+.22-.03*u)*S(a), z), ((prof(z)+.235-.03*u)*C(a), (prof(z)+.235-.03*u)*S(a), z+.38), .015, 4), WOOD) for u in np.linspace(0, 1, 18) for z, a in ((.72+u*5.80, -.55+u*turn),)]
    # 门
    b.add(xf(vault(.44, .72, .10, .55, .95), (0, 0, .60)), CLAY); b.add(xf(voussoirs(.44, .72, .12, .93, .13, 9, 4), (0, 0, .60)), MAIN); fire.add(xf(archface(.43, .71, .70), (0, 0, .60)), EMBER); b.add(blk((.06, .40, .30), .01, (.80, 0, .76)), WOOD); stairs(b, (.86, 0, 0), 0, 3, .60, .09, .20, 4, MAIN)
    # 挑台与灯室
    for k in range(10): a = k*TAU/10; b.add(tube([(.42*C(a), .42*S(a), 6.36), (.56*C(a), .56*S(a), 6.50), (.74*C(a), .74*S(a), 6.68)], [.05, .05, .042], 5, 2), CLAY)
    b.add(lathe([(.40, 6.62), (.74, 6.70), (.80, 6.75), (.80, 6.83), (.74, 6.87), (.44, 6.86), (0, 6.86)], 32, 1, wobble=.012), MAIN); b.add(lathe([(.775, 6.70), (.835, 6.74), (.835, 6.82), (.79, 6.845)], 32, 1), MAIN, 1.)
    for k in range(12): a = k*TAU/12; b.add(beam((.73*C(a), .73*S(a), 6.85), (.73*C(a), .73*S(a), 7.14), .02, 5), IRON)
    b.add(lathe([(.715, 7.12), (.745, 7.12), (.745, 7.155), (.715, 7.155), (.715, 7.12)], 28, 1), IRON); b.add(lathe([(.46, 6.85), (.48, 6.90), (.45, 7.10), (.40, 7.16), (0, 7.17)], 24, 1), CLAY)
    for k in range(6): a = k*TAU/6+.26; b.add(tube([(.42*C(a), .42*S(a), 7.12), (.43*C(a), .43*S(a), 7.55), (.41*C(a), .41*S(a), 8.02)], [.05, .036, .05], 6, 2), MAIN)
    cap = Surf([(.62, 8.00), (.60, 8.08), (.52, 8.26), (.36, 8.46), (.18, 8.60), (.10, 8.64)], 5, .014, seed=4); b.add(cap.body(30, 3), MAIN); b.add(cap.pour(.10, .025, 9, .12, 48, 5, 3, width=.2), MAIN, 1.); b.add(lathe([(.30, 7.98), (.62, 7.96), (.67, 8.0), (.64, 8.05), (.5, 8.06)], 28, 1), CLAY); b.add(lathe([(.11, 8.62), (.13, 8.67), (.06, 8.72), (.10, 8.80), (.07, 8.87), (.02, 8.92), (0, 9.06)], 12, 1), GOLD)
    lamp = m.part('lamp', (0, 0, 7.5), 'body'); lamp.add(lathe([(.10, 7.14), (.07, 7.22), (.16, 7.32), (.20, 7.40), (.17, 7.41), (0, 7.36)], 14, 1), IRON); lamp.add(lathe([(0, 7.36), (.13, 7.42), (.17, 7.55), (.13, 7.72), (.05, 7.84), (0, 7.90)], 12, 1), EMBER)
    for f, mt in ((.0, GOLD),):   # 半圆铜镜，随灯转
        a = np.linspace(PI*.62, PI*1.38, 9); P = np.array([[(.30*C(x)*k, .30*S(x)*k, z) for x in a] for z, k in ((7.24, .86), (7.40, 1.), (7.62, 1.), (7.80, .86))]); g = grid(P, False); V = [tuple(v.co) for v in g.vertices]; F = [tuple(f_.vertices) for f_ in g.polygons]; o = len(V); lamp.add(mesh(V+[(x*1.06, y*1.06, z) for x, y, z in V], F+[tuple(o+i for i in f_)[::-1] for f_ in F]), mt)
    base = Surf([(.98, 0), (.95, .34), (.90, .6)], 0); b.add(k9.barnacles([((.99*C(a)*.98, .99*S(a)*.98, z), (C(a), S(a), .1)) for a, z in zip(np.random.default_rng(4).uniform(0, TAU, 26), np.random.default_rng(5).uniform(.05, .5, 26)) if abs((a+PI) % TAU-PI) > .5], 4, (.03, .06)), MAIN)
    m.soot = [((0, 0, 8.0), .5, .25)]; m.anchors = {'fire': [dict(part='lamp', pos=[0, 0, 7.6])], 'light': [dict(part='lamp', pos=[0, 0, 7.6])], 'smoke': [(0, 0, 9.1)]}
    m.clip('idle', 8., lambda t: {'lamp': dict(rot=(0, 0, TAU*t))}); return m
# ───────────── 沉窑（6x6）：盘着大烟囱沉进海床的远古龙窑 ─────────────
KP = spline([(2.12, -.98, 0), (1.25, -1.42, 0), (-.15, -1.72, 0), (-1.50, -1.15, 0), (-1.88, .35, 0), (-1.0, 1.62, 0), (.55, 1.88, 0), (1.95, 1.36, 0)]); KN = 17
def kr(s): return 1.10-.46*s
def kh(s): return float(np.interp(s, [0, .06, .13, .22, .30, .40, .50, .60, .68, .76, .86, .94, 1.0], [2.45, 2.50, 2.30, 1.45, 1.00, 1.55, 2.15, 1.85, 1.0, .55, .95, .62, -.05]))
def ksec(s, off=0., n=15, a0=-.25, a1=PI+.25, rib=1.):
    x = (s*KN) % 1.; bul = abs(S(PI*s*KN))**.55; r = kr(s)*(1+(.085*bul-.04)*rib)+off; h = r*1.12; zc = kh(s)-kr(s)*1.12; P = [(-r*C(a), max(-.18, zc+h*S(a))) for a in np.linspace(a0, a1, n)]; return [(-r*.95, -.18)]+P+[(r*.95, -.18)] if a0 == -.25 else P
def kframe(s): p = np.array(KP(s)); d = np.array(KP(s+.01))-np.array(KP(s-.01)); return p, math.atan2(d[1], d[0])
def kpt(s, a, off=0.):   # 窑背上 (s, a) 处的点与外法线框架，a 从右侧地面 0 到左侧 PI
    p, az = kframe(s); r = kr(s)*1.03+off; zc = kh(s)-kr(s)*1.12; sd = np.array([-S(az), C(az), 0]); q = p+sd*(-r*C(a))+np.array([0, 0, zc+r*1.12*S(a)]); n = sd*(-C(a))+np.array([0, 0, S(a)]); return q, Vector(n), az
@nreg
def sunken_kiln():
    m = fresh('sunken_kiln', .06); m.warp_f = .4; b = m.part('body'); glow = m.part('glow', (0, 0, .5), 'body'); G0, G1 = .425, .565; rng = np.random.default_rng(8)
    def rng_s(a, c): k = np.linspace(a, c, max(3, int((c-a)*KN*4)+1)); e = [i/KN+d for i in range(KN+1) for d in (-.006, 0, .006) if a < i/KN+d < c]; return np.unique(np.r_[k, e])
    skin = ash(-.02, .75, .55, 4)
    for a, c in ((.0, G0), (G1, 1.)): b.add(sweep(KP, ksec, rng_s(a, c)), skin, 0, .02)
    # 节与节之间箍一道泥条；隔节浇过的旧釉仍厚厚挂着
    for i in range(1, KN):
        s = i/KN
        if G0-.01 < s < G1+.01 or kh(s) < .3: continue
        A = np.linspace(.0, PI, 15); P = [tuple(kpt(s, a, .02)[0]) for a in A]; P = [p for p in P if p[2] > -.12]
        if len(P) > 3: b.add(tube(P, .085-.03*s, 6, 1), CLAY)
    for i in range(KN):
        sm = (i+.5)/KN
        if G0-.03 < sm < G1+.03 or i % 2 == 0 or kh(sm) < .5: continue
        amp = lambda s_: math.sqrt(max(0, 1-abs((s_-sm)*KN/.44)**3)); jag = lambda s_: .16*S(s_*160+i)+.10*S(s_*310)
        b.add(sweep(KP, lambda s_: ksec(s_, .035, 11, PI/2-.12-(1.0+jag(s_))*amp(s_), PI/2+.12+(1.0-jag(s_))*amp(s_)), np.linspace((i+.07)/KN, (i+.93)/KN, 11)), SECOND, 1. if i in (3, 13) else 0., -.05)
    # 背脊：一列望火筒，像龙的脊刺
    for i in range(1, KN):
        s = i/KN+.5/KN
        if G0-.04 < s < G1+.04 or kh(s) < .75: continue
        p, n, az = kpt(s, PI/2); k = 1.1-.5*s; b.add(at(lathe([(.17*k, -.10), (.19*k, .04), (.135*k, .12), (.12*k, .34*k), (.17*k, .44*k), (.15*k, .47*k), (.09*k, .42*k), (0, .30*k)], 12, 1, wobble=.03, seed=i), tuple(p)), CLAY if i % 2 else MAIN); glow.add(at(lathe([(.10*k, .40*k), (0, .42*k)], 8, 1), tuple(p)), EMBER) if i < 9 else None
        for sg in (0, 1):   # 两侧投柴孔
            q, nn, _ = kpt(s, .80 if not sg else PI-.80)
            if q[2] < .35: continue
            M = Matrix.Translation(Vector(q)) @ nn.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Euler((0, PI/2, 0)).to_matrix().to_4x4(); b.add(tilt(lathe([(.25*k, -.08), (.24*k, .05), (.19*k, .11), (.15*k, .10), (.14*k, .0)], 11, 1, wobble=.04, seed=i), M), CLAY); (glow if (i+sg) % 3 else b).add(tilt(lathe([(.15*k, .02), (0, .04)], 9, 1), M), EMBER if (i+sg) % 3 else IRON)
    # 塌开的窑顶：两侧残墙，里头匣钵林立，余火未尽
    for sg in (-1, 1):
        def side(s_, sg=sg):
            r = kr(s_)*1.03; zc = kh(s_)-kr(s_)*1.12; u = (s_-G0)/(G1-G0); e = 1.25-.72*S(PI*min(1, max(0, u)))**.6+.10*S(s_*230+sg)+.06*S(s_*610); A = np.linspace(-.2, max(.15, e), 6); o = [(r*.95, -.16)]+[(r*C(a), max(-.15, zc+r*1.12*S(a))) for a in A]; i_ = [((r-.17)*C(a), max(-.15, zc+(r-.17)*1.12*S(a))) for a in A[::-1]]+[((r-.17)*.95, -.16)]; return [(-x*sg, z) for x, z in o+i_]
        b.add(recalc(sweep(KP, side, np.linspace(G0, G1, 22), closed=True, cap=False)), ash(.05, .8, .8, 6))
    for s_, d in ((G0, 1), (G1, -1)):   # 断口：露胎的厚边与黑洞
        A = np.linspace(-.1, PI+.1, 15); O_ = [kpt(s_, a, .02)[0] for a in A]; I_ = [kpt(s_, a, -.20)[0] for a in A]; p, az = kframe(s_); t = np.array([C(az), S(az), 0])*d*.05; V = [tuple(x+t*rng.uniform(.3, 1.6)) for x in O_]+[tuple(x+t*rng.uniform(-.5, 1)) for x in I_]; k = len(A); b.add(recalc(mesh(V+[tuple(np.array(v)-t*3) for v in V], [(i, i+1, k+i+1, k+i) for i in range(k-1)]+[(2*k+i, 2*k+i+1, i+1, i) for i in range(k-1)]+[(k+i, k+i+1, 3*k+i+1, 3*k+i) for i in range(k-1)])), CLAY); b.add(recalc(mesh([tuple(x-t*2) for x in I_], [tuple(range(k))])), IRON)
    for i in range(15):
        s_ = G0+.012+(G1-G0-.024)*((i//3)+.5)/5; p, az = kframe(s_); y = (-.42, 0, .42)[i % 3]; q = p+np.array([-S(az), C(az), 0])*y; h = .23; zf = kh(s_)-1.62; b.add(stack(int(rng.integers(3, 6)), .175, h, i, (q[0], q[1], max(.25, zf+.25)), 10, ('lid', 'fill')[i % 2]), [CLAY, MAIN, SECOND][i % 3], 0, .04)
    for i in range(6): s_ = G0+.02+(G1-G0-.04)*i/5; p, az = kframe(s_); glow.add(xf(coals(.42, .42, .16, 9, .09, i), (p[0], p[1], .52)), EMBER)
    b.add(sweep(KP, lambda s_: [(-kr(s_)+.12, .30), (0, .50), (kr(s_)-.12, .30)], np.linspace(G0, G1, 8)), IRON)
    # 龙首：窑口就是龙口，券石是牙，封门砖把火关在里面
    p0, az0 = kframe(0.); hz = az0+PI; H = Tm((p0[0], p0[1], 0), (0, 0, hz)); HX = lambda g: tilt(g, H); w, h = 1.42, 1.62
    face = [(-1.12*C(a)*(1+.02*S(a*9)), 1.36+1.14*S(a)) if a > 0 else 0 for a in np.linspace(.001, PI-.001, 17)]; o = np.array([(-1.16, -.1)]+[f for f in face]+[(1.16, -.1)]); inn = np.array([(-w/2, -.1)]+[(-w/2*C(a) if 1 else 0, h-w/2+w/2*S(a)) for a in np.linspace(.001, PI-.001, 17)]+[(w/2, -.1)]); k = len(o)
    P = np.array([[(x, a, max(-.1, z)) for a, z in q] for x, q in ((-.62, o*1.0), (.10, o*1.02), (.22, o*.985), (.28, o*.90+inn*.10), (.22, inn*1.12), (.02, inn))]); P[:, :, 2] = np.maximum(P[:, :, 2], -.1); b.add(recalc(HX(grid(P, False))), ash(.0, .7, .8, 9), 0, .03)
    b.add(HX(voussoirs(w, h, .30, .30, .34, 15, 6, .88, .03)), lambda c: clip01(.0+.8*n1(c, 1.2, 3)), 0, .05)
    b.add(HX(vault(w*.98, h*.99, .1, -.7, .25)), IRON)
    for i, a in enumerate(np.linspace(.42, PI-.42, 7)): y, z = -w/2*C(a), h-w/2+w/2*S(a); b.add(HX(tilt(lathe([(.075, 0), (.06, .12), (.03, .22), (0, .27)], 7, 1), Tm((.36, y*.97, z*.985), (0, 0, 0)) @ Matrix.Rotation(a+PI/2, 4, 'X').inverted() @ Matrix.Rotation(0, 4, 'Z'))), SECOND if i % 2 else MAIN) if 0 else None
    for sg in (-1, 1):   # 眼、眉、角、须：全由泥条盘出
        e = Tm((.30, sg*.50, 1.98), (0, PI/2-.25, sg*.35)); b.add(HX(tilt(lathe([(.27, -.10), (.28, .04), (.22, .12), (.17, .10), (.16, .0)], 16, 1, wobble=.04), e)), CLAY); glow.add(HX(tilt(lathe([(.17, .02), (.10, .07), (0, .09)], 12, 1), e)), EMBER)
        b.add(HX(tube([(.36, sg*.12, 2.02), (.48, sg*.28, 2.26), (.44, sg*.58, 2.38), (.24, sg*.90, 2.22), (.05, sg*1.02, 2.0)], [.09, .13, .13, .10, .04], 7, 3)), MAIN); b.add(HX(tube([(.05, sg*.42, 2.40), (-.10, sg*.55, 2.78), (-.38, sg*.70, 3.10), (-.75, sg*.72, 3.22), (-1.02, sg*.62, 3.12)], [.17, .145, .115, .08, .02], 8, 3)), SECOND, 1.); b.add(HX(tube([(-.18, sg*.60, 2.86), (-.16, sg*.82, 3.02), (-.22, sg*.92, 3.22)], [.08, .06, .015], 6, 2)), SECOND, 1.)
        b.add(HX(tube([(.42, sg*.86, .95), (.62, sg*1.06, .78), (.66, sg*1.18, .45), (.50, sg*1.16, .12), (.66, sg*1.12, -.05)], [.11, .10, .085, .07, .05], 7, 3)), CLAY); b.add(HX(tube([(.25, sg*.96, 1.62), (.36, sg*1.14, 1.42), (.26, sg*1.24, 1.12), (.12, sg*1.20, .92)], [.12, .12, .09, .03], 7, 3)), MAIN)
    b.add(HX(tube([(.30, -.26, 1.90), (.50, -.16, 1.86), (.58, 0, 1.92), (.50, .16, 1.86), (.30, .26, 1.90)], [.10, .13, .14, .13, .10], 8, 3)), MAIN); b.add(HX(tilt(lathe([(.20, -.05), (.21, .03), (.16, .08), (.10, .06), (0, .10)], 14, 1), Tm((.30, 0, 2.30), (0, PI/2-.35, 0)))), GOLD)
    seal = m.part('seal', tuple(H @ Vector((.1, 0, 0))), 'body'); seal.add(HX(bricked(w*.97, h*.98, .06, .20, 8, 3, .045)), CLAY, 0, .06); seal.add(HX(blk((.10, 1.3, .13), .03, (.20, 0, .78), jit=.01)), IRON); seal.add(HX(tilt(lathe([(.24, 0), (.25, .05), (.18, .08), (.09, .07), (0, .11)], 16, 1), Tm((.17, 0, .80), (0, PI/2, 0)))), GOLD)
    glow.add(HX(archface(w*.97, h*.97, -.08)), EMBER); fl = m.part('flames', tuple(H @ Vector((-.1, 0, 0))), 'body'); fl.add(HX(xf(flame(1.15, .34, 5, 5), (.05, 0, .02))), EMBER); fl.add(HX(xf(coals(.45, .5, .25, 18, .11, 5), (.25, 0, .0))), EMBER)
    # 大烟囱：盘筑的高塔，顶已崩去，裂缝叫人用金漆补过
    CX, CY = -.02, .06; CPR = [(.80, -.1), (.84, .35), (.76, 1.3), (.63, 2.7), (.52, 4.0), (.46, 5.0), (.50, 5.45), (.58, 5.75), (.56, 5.95)]; ch = Surf(CPR, 24, .038, .02, 18, .02, 4, lean=(-.045, .03)); ch.trans = Matrix.Translation((CX, CY, 0)); A = np.linspace(0, TAU, 44, endpoint=False); T = ch.rows(3); T = T[T < .80]; b.add(grid(ch.pt(T[:, None], A[None, :]), True), ash(-.10, .75, .7, 12))
    cut = torn(.12, .05, 3, .4, .5); e_ = np.array([cut(x) for x in A]); t0_ = float(T[-1]); b.add(grid([ch.pt(t0_+e_*j/4, A) for j in range(5)]+[ch.pt(t0_+e_+.002, A, -.07, 0)]+[ch.pt(t0_+e_*(1-j/3), A, -.14, 0) for j in range(4)], True), ash(-.10, .75, .7, 12))
    for t, r in ((.12, .085), (.34, .07), (.56, .06), (.76, .055)): b.add(ch.band(t, r, 20, per=2), CLAY)
    b.add(ch.pour(.60, .035, 7, .12, 54, 6, 4, top=.74, width=.2), SECOND, 0, -.05)
    for k, (t, a, L) in enumerate(((.15, .2, 1.7), (.38, 1.0, 1.4), (.30, -1.5, 1.5), (.58, 2.6, 1.3), (.60, -.4, 1.2))): b.add(chalk(ch, t, a, L, .075, 90+k, 16, 1.25, .02), GOLD)
    for k, (t, a) in enumerate(((.24, .1), (.24, 1.6), (.24, -1.6), (.45, .8), (.45, -.9), (.45, 2.7), (.66, .1), (.66, 2.), (.66, -2.))): c, e = fire_eye(ch, t, a, .13, k); b.add(c, CLAY); glow.add(e, EMBER)
    tp = ch.pt(.90, 0, 0, 0); tc = (CX-.045*5.3, CY+.03*5.3); b.add(at(lathe([(.36, 4.98), (0, 5.0)], 14, 1), (tc[0], tc[1], 0)), IRON); tf = m.part('topfire', (tc[0], tc[1], 5.05), 'body'); tf.add(at(xf(flame(1.25, .30, 7, 5), (0, 0, 5.05)), (tc[0], tc[1], 0)), EMBER); tf.add(xf(coals(.30, .30, .15, 12, .09, 2), (tc[0], tc[1], 5.0)), EMBER)
    # 崩落的烟囱帽斜插在沙里，巨片散了一地
    b.add(tilt(lathe([(.46, -.35), (.47, 0), (.52, .22), (.62, .36), (.60, .46), (.50, .44), (.42, .2), (.37, -.30), (.46, -.35)], 26, 1, wobble=.02, arc=(0, 4.9)), Tm((1.98, .45, .26), (.55, .75, .8))), ash(.15, .8, 1, 3), 0, .03)
    big = Surf([(1.0, 0), (1.06, .5), (1.0, 1.0), (.9, 1.5)], 6, .03, .01, 18, .02, 5)
    for i, (x, y, z, r, s0) in enumerate(((2.10, -2.42, .10, (.2, .1, .4), .5), (.75, -2.62, .06, (.25, -.1, 2.0), .42), (-2.22, -2.15, .10, (.35, .15, 4.0), .5), (-2.25, 1.95, .12, (.7, .3, 1.0), .45), (1.30, .52, .10, (.3, .3, 3.0), .42), (.75, 2.55, .06, (.1, .3, 5.0), .4), (-.95, .72, .10, (.5, .4, 2.0), .35), (.62, -.55, .10, (.4, -.3, 1.0), .3))):
        g = big.shard(.25, .25+s0*.8, 0, s0*1.3, .12, seed=i); g.transform(Tm((x, y, z), r)); b.add(recalc(g), [skin, SECOND, MAIN][i % 3], 0, .02)
    for i, (k, s, x, y, z, r) in enumerate((('urn', .48, 2.30, 2.12, -.12, (.35, .5, 0)), ('jar', .34, 2.42, -.02, -.06, (.9, .3, 1)), ('jar', .46, -2.42, -1.35-.15, -.1, (.2, -.6, 0)), ('bottle', .34, 1.70, -2.55, .10, (1.4, .1, .6)), ('urn', .34, 1.10, .85, -.02, (.2, .2, 0)), ('lidded', .30, -2.62, 1.35, 0, (.1, .3, 0)))): b.add(xf(pot(k, s, 18, i), (x, y, z), r), [ash(.35, .9, 1.6, i), SECOND, MAIN][i % 3])
    for i in range(20): a = rng.uniform(0, TAU); q = rng.uniform(2.2, 2.75); sherd(b, q*C(a), q*S(a), .05, rng.uniform(.13, .26), 50+i, (rng.uniform(-.4, .4), rng.uniform(-.4, .4), rng.uniform(0, 6)), (SECOND, MAIN) if i % 2 else (MAIN, CLAY))
    b.add(stack(3, .22, .27, 5, (1.05, -.10, -.03), 12), CLAY); b.add(stack(2, .22, .27, 6, (1.42, .02, -.05), 12, 'fill'), MAIN); b.add(xf(saggar(.22, .27, 12, False, 5), (1.0, .42, .2), (1.4, 0, .4)), SECOND)
    # 淤沙沿窑身堆起
    def dune(s_, sg, k): r = kr(s_); wv = 1+.35*S(s_*21+k)+.2*S(s_*47); q = [(r*.80, .34*wv), (r*1.0, .26*wv), (r+.16*wv, .11*wv), (r+.34*wv, .02), (r+.42*wv, -.06)]; return [(a*sg, z) for a, z in (q if sg < 0 else q[::-1])]
    for sg in (-1, 1): b.add(sweep(KP, lambda s_: dune(s_, sg, sg), np.linspace(.02, .99, 48)), CLAY, 0, .12, 1.05)
    b.add(xf(k9.sand_skirt(.62, 1.22, .34, 6, 40, 1, 1, 5), (CX, CY, 0)), CLAY, 0, .12); rocks(b, [(-2.75, -.55, .02, .24), (-2.7, .55, .02, .17), (.0, 2.72, .02, .2), (1.6, 2.5, .02, .24), (-1.5, 2.55, .02, .26), (-1.0, -2.78, .02, .2)], [SECOND, MAIN], 61)
    bp = []
    for i in range(70): s_ = rng.uniform(.03, .97); a = rng.choice([rng.uniform(.1, .7), PI-rng.uniform(.1, .7)]); q, n, _ = kpt(s_, a, .03); (bp.append((tuple(q), tuple(n))) if .12 < q[2] < .95 and not G0 < s_ < G1 else None)
    b.add(k9.barnacles(bp, 4, (.05, .10)), MAIN)
    m.soot = [((p0[0], p0[1], 1.9), .7, .35), ((tc[0], tc[1], 5.9), .6, .4)]; mp = H @ Vector((.6, 0, .8)); m.anchors = {'smoke': [(tc[0], tc[1], 6.0)], 'fire': [tuple(mp)], 'spawn': [tuple(H @ Vector((1.2, 0, 0)))]}
    def pose(p, t):   # p 开窑进度：封门砖沉下去，炉火升起来，最后烟囱也着了
        e = p*p*(3-2*p); f = max(.02, clip01((p-.25)/.6)); g = max(.02, clip01((p-.6)/.4)); return {'glow': dict(scale=1+.010*S(TAU*t)), 'seal': dict(loc=(0, 0, -1.78*e), rot=(0, 0, 0)), 'flames': dict(scale=(f, f, f*(1+.12*S(TAU*3*t)))), 'topfire': dict(scale=(g, g, g*(1+.15*S(TAU*2*t+1))))}
    m.clip('idle', 4., lambda t: pose(0, t)); m.clip('open', 6., lambda t: pose(t, t*2), False, {'opened': 5.9}); m.clip('opened', 3., lambda t: pose(1, t)); return m
def contact(o, elev, dist, w, h, *its):
    """its: id@x,y,rot[,clip,t]"""
    reset(); M = {}; L = []
    for s in its:
        i, p = s.split('@'); p = p.split(','); x, y, r = map(float, p[:3])
        if i not in M: M[i] = NREG[i](); M[i].build(); M[i].meta = {}
        L.append(dict(m=M[i], at=(x, y), rot=r, pal='neutral', team=M[i].team, clip=p[3] if len(p) > 3 else 'idle', t=float(p[4]) if len(p) > 4 else .2))
    xs = [l['at'][0] for l in L]; ys = [l['at'][1] for l in L]; k9.render(L, o, tgt=((min(xs)+max(xs))/2, (min(ys)+max(ys))/2, 1.0), w=int(w), h=int(h), samples=16, elev=float(elev), dist=float(dist))
if __name__ == '__main__' and sys.argv[1] == 'contact': contact(*sys.argv[2:]); sys.exit()
if __name__ == '__main__':
    import time, os; IMG9 = 'tools/art/49/img'; os.makedirs(IMG9, exist_ok=True)
    for id in sys.argv[1:]:
        t0 = time.time(); reset(); k9._mats.clear(); m = NREG[id](); m.build(); m.meta = {}; m.export(); V = np.array([v.co for v in m.obj.data.vertices]); z = V[:, 2].max(); e = np.abs(V[:, :2]).max(0)
        J = json.load(open(f'{OUT}/{id}.anim.json')); J['palette'] = dict(name='neutral', team=m.team); json.dump(J, open(f'{OUT}/{id}.anim.json', 'w'), separators=(',', ':'))
        print(f'{id}: tris {m.tris} parts {len(m.parts)} h {z:.2f} ext {e[0]:.2f},{e[1]:.2f} t {time.time()-t0:.0f}s', flush=True)
        k9.render([dict(m=m, rot=-35, pal='neutral', team=m.team, clip='idle', t=.2)], f'{IMG9}/{id}.png', tgt=(0, 0, z*.42), w=900, h=720, samples=14, elev=40, dist=max(z*1.45, max(e)*2.1)*float(os.environ.get('ZOOM', 1.75)))
