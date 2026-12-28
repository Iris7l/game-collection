from parts import *
# ───────────── 柴棚（龛，2x2） ─────────────
@reg
def js_house():
    m = ready('js_house'); m.warp = .025; b = m.part('body'); b.add(terrace(0, 0, 0, .18, 2, batter=.05, seed=2, out=sup(.96, .96, 5, 36)), mud(.7, .5, 1, 2), 0, .05)
    cord(b, (-.30, 0, .18), PI/2, .85, .92, 1.45, .088, 3, sides=5)
    for y in (-.80, .80): b.add(stack(5, .15, .245, int(9+y*5), (-.72, y, .17), 9, 'fill'), CLAY); b.add(beam((.62, y, .16), (.60, y, 1.52), .062, 6), WOOD); b.add(beam((-.80, y, 1.36), (.74, y, 1.50), .05, 5), WOOD); b.add(beam((.60, y, 1.08), (.34, y, 1.46), .035, 5), WOOD)
    gable(b, 2.02, .98, 1.98, 1.40, (-.02, 0, 0), 0, 11, 4, .088, 4, (2,), .07)
    # 灶与龛：小泥灶里有火，墙头供一只小罐
    f = m.part('fire', (.66, -.36, .34), 'body'); s = Surf([(.25, .17), (.28, .28), (.25, .48), (.14, .62), (.11, .66)], 5, .015, seed=3, sub=5); s.trans = Matrix.Translation((.64, -.38, 0)); b.add(s.body(18, 3), ash(.3, .8, 2, 4)); b.add(at(vault(.22, .24, .06, .1, .30, 6, .02), (.64, -.38, .2)), CLAY); f.add(at(archface(.2, .22, .275), (.64, -.38, .2)), EMBER); f.add(at(lathe([(.10, 0), (0, .03)], 9, 1), (.64, -.38, .655)), EMBER)
    b.add(pot('jar', .15, 10, 3, (.66, .22, .18)), ash(.4, .8, 3, 2)); b.add(pot('lidded', .13, 10, 4, (.74, .50, .18)), MAIN)
    lan = m.part('lantern', (.72, .40, 1.44), 'body'); lan.add(beam((.72, .40, 1.44), (.72, .40, 1.28), .012, 4), IRON); lan.add(xf(lathe([(.03, .16), (.085, .13), (.095, .07), (.07, .0), (0, 0)][::-1], 9, 1), (.72, .40, 1.13)), CLOTH, 1.); lan.add(xf(lathe([(0, .0), (.05, .01), (.05, -.015), (0, -.02)][::-1], 7, 1), (.72, .40, 1.13)), EMBER)
    m.anchors = {'smoke': [(.64, -.38, .75)], 'fire': [(.9, -.38, .3)]}
    m.clip('idle', 4., lambda t: {'fire': dict(scale=flick(t, .03)), 'lantern': dict(rot=(.10*S(TAU*t), .07*S(TAU*t+1.2), 0))}); return m
@rreg
def js_house_ruin():
    def ex(m, b, f):
        a, c = logs(.7, .32, 1.2, .088, 3); b.add(at(a, (-.25, 0, .18), PI/2), IRON); b.add(at(c, (-.25, 0, .18), PI/2), WOOD, 0, .4)
        b.add(stack(2, .15, .245, 5, (-.72, -.8, .17), 9, 'fill'), CLAY); b.add(stack(1, .15, .245, 6, (-.72, .8, .17), 9, 'fill'), CLAY); charred(b, [((.62, .8, .16), (.6, .8, .7)), ((-.5, -.7, .5), (.6, -.2, .22)), ((.1, .8, .24), (.7, -.7, .3))]); tiles(b, 34, .85, .2, 4); f.add(xf(coals(.3, .4, .12, 9, .05, 3), (-.2, .1, .42)), EMBER)
    return gruin('js_house_ruin', .96, .96, .18, 2, ex, n=16)
# ───────────── 泥场（采集点，3x3） ─────────────
def vat(part, x, y, r, z, seed, wet=SECOND, h=.30):
    part.add(at(lathe([(r*.98, 0), (r*1.04, h*.3), (r*1.0, h*.8), (r*1.08, h*.95), (r*1.05, h*1.08), (r*.92, h*1.05), (r*.88, h*.55), (r*.86, h*.5)][:], 24, 1, wobble=.025, seed=seed), (x, y, z)), ash(.25, .8, 1.5, seed))
    part.add(at(grid(np.array([[(r*.9*k*C(a), r*.9*k*S(a), h*.72+.02*S(k*22+a*1)) for a in np.linspace(0, TAU, 24, endpoint=False)] for k in (1, .82, .64, .46, .28, .1)]), True, cap1=True), (x, y, z)), wet, 0, -.12)
@reg
def js_depot():
    m = ready('js_depot'); b = m.part('body'); b.add(terrace(0, 0, 0, .20, 2, batter=.06, seed=3, out=sup(1.46, 1.46, 5, 44)), mud(.7, .5, .9, 3), 0, .05)
    vat(b, .62, .60, .60, .19, 1); vat(b, .82, -.66, .44, .19, 2, CLAY); 
    # 泥山：一锹锹翻上来的湿泥
    h = grid(np.array([[((.74*(1-k)**.8)*C(a)*(1+.07*S(3*a+k*5))-.62, (.74*(1-k)**.8)*S(a)*(1+.06*S(5*a+k*9))-.58, .19+.95*k**.9*(1+.05*S(4*a+k*14))) for a in np.linspace(0, TAU, 26, endpoint=False)] for k in np.linspace(0, .93, 9)]), True, cap1=True); b.add(rough(h, .035, 4, 3), CLAY, 0, -.05)
    rng = np.random.default_rng(3); b.add(join([blk((.26, .20, .15), .035, (-.62+rng.uniform(-.55, .55), -.58+rng.uniform(-.5, .5), .45+rng.uniform(0, .35)), tuple(rng.uniform(-.5, .5, 3)), jit=.02, seed=i) for i in range(8)]), CLAY)
    b.add(beam((-.30, -.98, .5), (-.05, -1.28, 1.25), .026, 5), WOOD); b.add(xf(slab((.03, .2, .26), .01, taper=.7), (-.32, -.94, .45), (.4, 0, .6)), IRON)
    # 晾泥棚：队伍色苎布棚，下面是切好的泥砖
    for x, y, z in ((-1.28, .18, 1.75), (-1.28, 1.28, 1.75), (-.16, .18, 1.38), (-.16, 1.28, 1.38)): b.add(beam((x, y, .16), (x*.99, y, z), .045, 6), WOOD)
    b.add(beam((-1.28, .1, 1.72), (-1.28, 1.36, 1.72), .035, 5), WOOD); b.add(beam((-.16, .1, 1.36), (-.16, 1.36, 1.36), .035, 5), WOOD); awning(b, 1.36, 1.30, .38, 0, 0, (-1.36, .73, 1.78), 1., 2)
    for k in range(9): b.add(blk((.30, .24, .19), .03, (-1.0+.36*(k % 3), .55+.33*(k//3 % 3), .30), jit=.012, seed=k), [CLAY, SECOND][k % 3 == 1])
    for k in range(4): b.add(blk((.30, .24, .19), .03, (-1.0+.36*(k % 2), .60+.33*(k//2), .49), (0, 0, .1), jit=.012, seed=k), CLAY)
    # 三脚架吊泥筐
    top = (.62, .60, 2.05)
    for a in (.4, 2.5, 4.6): b.add(beam((.62+.78*C(a), .60+.70*S(a), .18), (top[0]-.06*C(a), top[1]-.06*S(a), 2.18), .04, 6), WOOD)
    b.add(xf(lathe([(.08, -.06), (.09, 0), (.08, .06)], 8, 1), top), CLOTH); hk = m.part('basket', top, 'body'); hk.add(beam((.62, .60, 2.0), (.62, .60, 1.40), .014, 4), CLOTH); hk.add(xf(lathe([(.13, 0), (.20, .10), (.225, .24), (.20, .24), (.17, .14)], 13, 1, wobble=.03), (.62, .60, 1.02)), WOOD, 0, .3); hk.add(xf(lathe([(.19, 0), (.13, .10), (0, .14)], 11, 1, wobble=.06), (.62, .60, 1.20)), CLAY)
    for a in (0, 2.1, 4.2): hk.add(beam((.62+.2*C(a), .6+.2*S(a), 1.25), (.62, .6, 1.44), .01, 4), CLOTH)
    # 矮矮一圈旧匣钵挡泥
    for i, (x, y, n) in enumerate(((-1.24, -.15, 2), (-1.26, -.58, 3), (-1.22, -1.0, 2), (-.85, -1.25, 1), (.25, -1.24, 1), (1.24, .0, 1))): b.add(stack(n, .185, .21, i+3, (x, y, .19), 10, ('fill', 'lid')[i % 2]), [MAIN, SECOND, CLAY][i % 3])
    b.add(pot('basin', .23, 14, 3, (1.18, 1.18, .19)), MAIN); m.anchors = {'dropoff': [(1.6, 0, 0)]}
    m.clip('idle', 4., lambda t: {'basket': dict(rot=(.06*S(TAU*t), .05*S(TAU*t+1), .25*S(TAU*t)))}); return m
@rreg
def js_depot_ruin():
    def ex(m, b, f):
        s = Surf([(.60, .19), (.63, .3), (.60, .5)], 2, .03, seed=2); s.trans = Matrix.Translation((.62, .6, 0)); b.add(s.shell(torn(.7, .3, 2, .4), .07, 24, 3), ash(.3)); h = lathe([(1.0, 0), (.7, .18), (.3, .33), (0, .36)], 20, 1, wobble=.06); b.add(at(h, (-.5, -.45, .19)), CLAY, 0, -.05)
        charred(b, [((-1.28, 1.28, .16), (-1.2, 1.2, 1.0)), ((-.16, .18, .16), (-.2, .2, .6)), ((-.9, 1.1, .3), (.6, .5, .4)), ((1.2, -.6, .22), (.3, .1, .5))]); awning(b, 1.0, .9, .12, 0, .3, (-1.0, .7, .42), 1., 5); b.add(stack(2, .185, .21, 5, (-1.24, -.4, .19), 10, 'fill'), SECOND)
    return gruin('js_depot_ruin', 1.46, 1.46, .20, 3, ex, n=30)
# ───────────── 灰釉房（科技，3x3） ─────────────
@reg
def js_lab():
    m = ready('js_lab'); b = m.part('body'); b.add(terrace(0, 0, 0, .24, 2, batter=.06, seed=6, out=sup(1.46, 1.46, 5, 44)), mud(.72, .5, .9, 7), 0, .05); cx, cy = -.38, -.30
    s = Surf([(.86, .22), (.92, .4), (.93, .9), (.86, 1.45), (.80, 1.62)], 8, .028, .015, 18, .014, 5); s.trans = Matrix.Translation((cx, cy, 0)); b.add(s.body(40, 3), ash(.35, .75, .9, 3)); f = m.part('fire', (.4, -.3, .6), 'body'); mouth(b, f, (cx, cy, .23), 0, .62, .86, .6, 1.12, .13, 6, .4, 5, 9)
    # 圆锥筒瓦顶，中间透气的小罐楼
    roofset(b, mapv(cone(.34, 1.26, 2.52, 1.52, 1.25), T((cx, cy, 0))), 26, 5, .125, 3, (3,)); s2 = Surf([(.36, 2.42), (.40, 2.55), (.37, 2.78), (.33, 2.84)], 3, .02, seed=3); s2.trans = Matrix.Translation((cx, cy, 0)); b.add(s2.body(20, 3), CLAY)
    for a in np.arange(5)*TAU/5+.3: M = s2.frame(.55, a); q = blk((.03, .13, .16), 0); q.transform(M); f.add(q, EMBER)
    roofset(b, mapv(cone(.05, .56, 3.12, 2.80, 1.3), T((cx, cy, 0))), 12, 2, .12, 5, (1,), pan=True); b.add(pot('bottle', .20, 12, 3, (cx, cy, 3.06)), MAIN, 0)
    # 釉缸：四种灰釉，转桨慢慢搅
    vat(b, .98, .92, .40, .23, 4, SECOND, .52); vat(b, .20, 1.10, .32, .23, 5, MAIN, .46); vat(b, 1.08, .12, .27, .23, 6, CLAY, .40); vat(b, -.52, 1.10, .29, .23, 7, SECOND, .42)
    p = m.part('paddle', (.98, .92, .8), 'body'); p.add(beam((.98, .92, .62), (1.12, .80, 1.42), .025, 5), WOOD); p.add(xf(blk((.2, .04, .12), .01), (.98, .92, .62)), WOOD); p.add(tube([(1.04, .86, 1.05), (1.18, 1.0, 1.10), (1.24, 1.1, 1.0)], .018, 5, 2), WOOD)
    # 试片架：挂着一排排试釉的瓷片，会叮当作响
    for y in (-1.26, -.42): b.add(beam((1.12, y, .2), (1.12, y, 1.42), .035, 5), WOOD)
    r = m.part('chimes', (1.12, -.84, 1.38), 'body')
    for z in (1.38, .92): b.add(beam((1.12, -1.32, z), (1.12, -.36, z), .024, 5), WOOD)
    rng = np.random.default_rng(3)
    for zi, z in enumerate((1.38, .92)):
        for k in range(6): y = -1.18+k*.136; r.add(beam((1.12, y, z), (1.12, y, z-.08), .006, 3), CLOTH); r.add(blk((.025, .10, .21), .008, (1.12, y, z-.19), (0, 0, 0), .85, .006, k), [MAIN, SECOND, CLAY][(k+zi) % 3], 1. if (k*2+zi) % 5 == 0 else 0.)
    b.add(stack(3, .17, .2, 4, (-1.22, .62, .23), 10), MAIN); b.add(stack(2, .17, .2, 5, (-1.24, -1.18, .23), 10), SECOND); b.add(pot('bottle', .22, 12, 3, (.42, -1.22, .23)), SECOND); b.add(pot('jar', .2, 12, 4, (.78, -1.26, .23)), MAIN, lambda c: 1. if .33 < c.z < .42 else 0.); b.add(pot('lidded', .16, 11, 4, (.62, .52, .23)), CLAY)
    m.soot = [((cx+1.0, cy, 1.0), .35, .4)]; m.anchors = {'smoke': [(cx, cy, 3.3)], 'fire': [(cx+1.1, cy, .5)]}
    def idle(t, k=1): return {'fire': dict(scale=flick(t, .025*k)), 'paddle': dict(rot=(0, 0, TAU*t)), 'chimes': dict(rot=(0, .07*k*S(TAU*2*t), 0), loc=(0, .006*S(TAU*3*t), 0))}
    m.clip('idle', 5., idle); m.clip('produce', 2.4, lambda t: idle(t, 2)); return m
@rreg
def js_lab_ruin():
    def ex(m, b, f):
        s = Surf([(.86, .22), (.92, .4), (.93, .9), (.86, 1.45), (.80, 1.62)], 8, .028, .015, 18, .014, 5); s.trans = Matrix.Translation((-.38, -.3, 0)); b.add(s.shell(torn(.42, .16, 4, 0, .5), .12, 36, 3), ash(.35, .75, .9, 3)); sherds(b, s, 8, 1.3, 4, .26, .7, size=(.15, .25)); tiles(b, 34, 1.2, .26, 5)
        for x, y, r, sd in ((.98, .92, .40, 4), (.2, 1.1, .32, 5)): v = Surf([(r, .23), (r*1.05, .4), (r, .7)], 3, .02, seed=sd); v.trans = Matrix.Translation((x, y, 0)); b.add(v.shell(torn(.6, .3, sd, sd*1.), .05, 20, 3), ash(.3, .8, 1.5, sd)); b.add(at(lathe([(r*1.5, 0), (r*1.2, .015), (0, .03)], 16, 1, wobble=.12, seed=sd), (x+.1, y, .235)), SECOND, 0, -.1)
        charred(b, [((-.9, -.2, .3), (.2, -.1, .9)), ((1.12, -1.2, .2), (1.1, -1.1, .9))]); f.add(xf(coals(.45, .45, .16, 12, .05, 3), (-.38, -.3, .26)), EMBER)
    return gruin('js_lab_ruin', 1.46, 1.46, .24, 6, ex, n=24, smoke=(-.38, -.3, .8))
# ───────────── 瞭火台（塔，2x2） ─────────────
def tow_surf(): return Surf([(.78, .28), (.80, .5), (.70, 1.1), (.58, 1.8), (.52, 2.45), (.62, 2.75), (.74, 2.88)], 13, .026, .016, 14, .014, 6)
@reg
def js_tower():
    m = ready('js_tower'); m.warp = .025; b = m.part('body'); b.add(terrace(0, 0, 0, .30, 3, batter=.08, seed=8, out=sup(.96, .96, 5, 36)), mud(.7, .5, 1, 8), 0, .05); s = tow_surf(); b.add(s.body(34, 3), ash(.25, .8, .9, 6)); b.add(s.band(.10, .05, 18, per=2), CLAY); b.add(s.band(.55, .038, 14, per=2), IRON)
    for k in range(4): a = k*PI/2+PI/4; t = np.linspace(.01, .42, 6); b.add(tube([tuple(s.pt(x, a, .02+.10*(1-x/.44), 0)) for x in t], [.16, .15, .13, .11, .085, .05], 6, 1, .8), ash(.5, .6, 1.6, k))
    f = m.part('fire', (.7, 0, .7), 'body'); mouth(b, f, (0, 0, .28), 0, .40, .56, .55, .92, .10, 3, .5, 4, 9)
    for k, (t, a) in enumerate(((.42, 0), (.42, 2.1), (.42, -2.1), (.62, 1.1), (.62, -1.1))): c, e = fire_eye(s, t, a, .075, k); b.add(c, CLAY); f.add(e, EMBER)
    f.add(chalk(s, .3, .7, .5, .026, 4), EMBER)
    # 台面：木挑梁、匣钵垛口、四面垂下的队伍色流釉
    b.add(xf(lathe([(.60, 2.72), (.92, 2.86), (.95, 2.92), (.92, 2.97), (.3, 2.99), (0, 2.99)], 28, 1, wobble=.012), (0, 0, 0)), ash(.5, .8, 1.5, 3))
    for k in range(10): a = k*TAU/10; b.add(beam((.55*C(a), .55*S(a), 2.70), (.99*C(a), .99*S(a), 2.84), .036, 5), WOOD)
    lip = Surf([(.74, 2.60), (.90, 2.80), (.965, 2.90), (.93, 2.985), (.80, 3.0), (.60, 3.0)], 0, seed=3, sub=5, wobble=.01); b.add(lip.pour(.62, .035, 9, .5, 60, 6, 4, width=.14), MAIN, 1.)
    for k in range(9): a = (k+.5)*TAU/9; b.add(at(saggar(.125, .24, 9, False, k, True), (.80*C(a), .80*S(a), 2.98)), [CLAY, MAIN, SECOND][k % 3]) if abs((a+PI) % TAU-PI) > .5 else None
    b.add(lathe([(.36, 2.98), (.31, 3.03), (.25, 3.10), (.28, 3.18), (.35, 3.22), (.35, 3.27), (0, 3.27)], 22, 1, wobble=.02), MAIN); b.add(lathe([(.335, 3.18), (.39, 3.20), (.39, 3.25), (.34, 3.27)], 22, 1), IRON)
    # 炮：带长流的火罐。罐里烧着炭，短流就是炮口，整只罐在转盘上转
    TX = -.16; tu = m.part('turret', (0, 0, 3.27), 'body'); tu.add(lathe([(.30, 3.265), (.43, 3.28), (.45, 3.33), (.40, 3.37), (0, 3.38)], 22, 1, wobble=.02), CLAY)
    tu.add(at(lathe([(.22, 3.36), (.36, 3.42), (.49, 3.58), (.50, 3.74), (.43, 3.86), (.50, 3.95), (.48, 4.0), (.39, 3.96), (.36, 3.86), (0, 3.80)], 24, 1, wobble=.02), (TX, 0, 0)), ash(.35, .8, 1.8, 7)); tu.add(at(lathe([(.495, 3.60), (.525, 3.63), (.525, 3.69), (.495, 3.72)], 24, 1), (TX, 0, 0)), IRON)
    for sg in (-1, 1): tu.add(tube([(TX-.05, sg*.47, 3.60), (TX-.10, sg*.64, 3.72), (TX-.16, sg*.60, 3.90), (TX-.14, sg*.45, 3.93)], [.05, .055, .05, .045], 7, 3, .7), CLAY)
    tu.add(beam((TX-.45, .16, 3.42), (TX-.92, .24, 3.62), .034, 6), WOOD); tu.add(beam((TX-.45, -.16, 3.42), (TX-.92, -.24, 3.62), .034, 6), WOOD); tu.add(beam((TX-.88, .30, 3.60), (TX-.88, -.30, 3.60), .03, 6), WOOD)
    ga = m.part('barrel', (.2, 0, 3.66), 'turret'); BM = Matrix.Translation((.16, 0, 3.60)) @ Euler((0, PI/2-.16, 0)).to_matrix().to_4x4()
    def bl(pr, mat, tm=0., pool=0.): q = lathe(pr, 18, 1, wobble=.015); q.transform(BM); ga.add(q, mat, tm, pool)
    bl([(.24, -.02), (.235, .12), (.20, .28), (.175, .48), (.165, .62)], MAIN); bl([(.166, .60), (.20, .68), (.275, .80), (.29, .86), (.265, .89), (.18, .84), (.135, .70), (.12, .55)], MAIN, 1.); bl([(.135, .60), (.07, .635), (0, .64)], EMBER)
    for z, r in ((.14, .245), (.36, .20), (.60, .178)): bl([(r-.01, z-.035), (r+.022, z-.025), (r+.022, z+.025), (r-.01, z+.035)], IRON)
    for sg in (-1, 1): tu.add(tube([(.05, sg*.30, 3.38), (.30, sg*.24, 3.44), (.42, sg*.14, 3.52)], [.06, .055, .05], 6, 2), CLAY)
    f2 = m.part('topfire', (TX, 0, 3.84), 'turret'); f2.add(xf(coals(.30, .30, .12, 14, .055, 5), (TX, 0, 3.80)), EMBER); f2.add(xf(flame(.50, .14, 4, 4), (TX, 0, 3.84)), EMBER); tu.add(xf(coals(.33, .33, .09, 12, .06, 3), (TX, 0, 3.80)), IRON)
    m.soot = [((TX, 0, 4.05), .35, .35), ((1.05, 0, 3.75), .28, .5), ((.95, 0, .95), .3, .4)]; m.anchors = {'smoke': [dict(part='turret', pos=[TX, 0, 4.3])], 'muzzle': [dict(part='barrel', pos=[1.04, 0, 3.75])], 'fire': [dict(part='turret', pos=[TX, 0, 4.1])]}
    def base(t): return {'fire': dict(scale=flick(t, .03)), 'topfire': dict(scale=(1, 1, flick(t, .10))), 'turret': {}, 'barrel': {}}
    def idle(t): d = base(t); d['turret'] = dict(rot=(0, 0, .42*S(TAU*t)+.06*S(TAU*2*t))); d['barrel'] = dict(rot=(.0, .03*S(TAU*2*t+1), 0)); return d
    def att(t):   # 0.2 秒前摇：炮身后缩、炉火涨起；出火后猛退，再缓缓推回
        x = t*1.4; d = base(t)
        if x < .20: k = (x/.20)**1.5; o, r = -.05*k, .05*k; h = 1+.35*k
        else: y = x-.20; q = min(1, y/.05)*math.exp(-max(0, y-.05)/.22); o, r = -.24*q-.05*math.exp(-y/.1), -.20*q; h = 1+.7*math.exp(-y/.2)
        d['barrel'] = dict(loc=(o, 0, 0), rot=(0, r, 0)); d['turret'] = dict(loc=(o*.35, 0, 0), rot=(0, r*.25, 0)); d['topfire'] = dict(scale=(1, 1, h)); return d
    m.clip('idle', 6., idle); m.clip('attack', 1.4, att, False, {'hit': .2}); return m
@rreg
def js_tower_ruin():
    def ex(m, b, f):
        s = tow_surf(); b.add(s.shell(torn(.34, .14, 5, .6, .6), .13, 30, 3), ash(.25, .8, .9, 6)); sherds(b, s, 8, .95, 4, .32, .5, size=(.08, .14)); b.add(xf(lathe([(.18, 0), (.42, .12), (.52, .26), (.50, .30), (.36, .16), (0, .14)], 18, 1), (.55, .35, .42), (.6, .9, 0)), MAIN); b.add(stack(1, .13, .24, 3, (-.7, .6, .3), 9, 'fill'), SECOND); charred(b, [((-.6, -.7, .34), (.5, -.5, .5)), ((-.2, .8, .34), (.8, .1, .5))]); f.add(xf(coals(.4, .4, .15, 12, .05, 3), (0, 0, .5)), EMBER); sherds(b, s, 3, .9, 14, .34, .6, MAIN, (.09, .14), team=1.)
    return gruin('js_tower_ruin', .96, .96, .30, 8, ex, layers=3, n=18)
# ───────────── 火盆（1x1） ─────────────
@reg
def js_brazier():
    m = ready('js_brazier'); m.warp = .012; b = m.part('body'); b.add(terrace(0, 0, 0, .10, 1, batter=.03, seed=3, out=sup(.44, .44, 4, 22), rings=(.7,)), mud(.7, .5, 2, 2))
    for k in range(3): a = k*TAU/3+PI; c, s_ = C(a), S(a); b.add(tube([(.30*c, .30*s_, .52), (.40*c, .40*s_, .40), (.33*c, .33*s_, .22), (.36*c, .36*s_, .09)], [.08, .085, .055, .07], 7, 3), CLAY)
    b.add(lathe([(.10, .30), (.24, .33), (.36, .44), (.415, .58), (.405, .62), (.46, .665), (.455, .71), (.38, .70), (.33, .60), (0, .56)], 26, 1, wobble=.018), MAIN); b.add(lathe([(.405, .50), (.435, .515), (.44, .565), (.415, .58)], 26, 1), IRON); b.add(lathe([(.41, .612), (.475, .655), (.475, .72), (.375, .712), (.36, .68)], 26, 1, wobble=.018), MAIN, 1.)
    for sg in (-1, 1): b.add(tube([(-.09, sg*.43, .64), (-.07, sg*.50, .80), (.07, sg*.50, .80), (.09, sg*.43, .64)], [.03, .034, .034, .03], 6, 3), IRON)
    b.add(xf(coals(.30, .30, .10, 16, .055, 2), (0, 0, .61)), IRON); f = m.part('fire', (0, 0, .62), 'body'); f.add(lathe([(.33, .625), (.2, .66), (0, .67)], 14, 1), EMBER); f.add(xf(coals(.27, .27, .15, 16, .05, 5), (0, 0, .61)), EMBER)
    for i, (x, y, h, r) in enumerate(((.02, .02, .50, .10), (-.14, .08, .34, .075), (.12, -.12, .38, .08))): p = m.part(f'lick{i}', (x, y, .66), 'fire'); p.add(lathe_bend([(0, 0), (r*.8, h*.05), (r, h*.22), (r*.6, h*.55), (r*.2, h*.86), (0, h)], 7, (.05*(1-i), .05*(i-1)), (0, 0)), EMBER); p.geo[-1] = (xf(p.geo[-1][0], (x, y, .66)),)+p.geo[-1][1:]
    m.anchors = {'smoke': [(0, 0, 1.2)], 'fire': [(0, 0, .8)]}
    m.clip('idle', 2., lambda t: {**{f'lick{i}': dict(scale=(1, 1, 1+.28*S(TAU*(t*(2+i))+i*2)), rot=(.10*S(TAU*t*2+i), .12*S(TAU*t*(1+i)+i), 0)) for i in range(3)}, 'fire': dict(scale=flick(t, .02))}); return m
@rreg
def js_brazier_ruin():
    def ex(m, b, f):
        b.add(xf(lathe([(.10, -.2), (.24, -.17), (.36, -.06), (.415, .08), (.46, .16), (.455, .21), (.38, .20), (.33, .10), (0, .06)], 20, 1, arc=(0, 4.4)), (.05, 0, .32), (.9, .3, .4)), MAIN); f.add(xf(coals(.25, .3, .09, 10, .045, 3), (0, -.12, .11)), EMBER); b.add(tube([(-.3, .2, .16), (-.2, .3, .14), (-.05, .36, .16)], [.05, .06, .05], 6, 2), CLAY)
    return gruin('js_brazier_ruin', .44, .44, .10, 3, ex, layers=1, n=6, smoke=(0, 0, .5))
# ───────────── 夯土墙、转角、端头、窑门：接缝截面固定，首尾严丝合缝 ─────────────
WSEC = [(.40, 0), (.375, .03), (.365, .20), (.345, .21), (.36, .235), (.35, .42), (.33, .45), (.24, .47)]
def wall_run(b, x0, x1, seed=0, team=True, cols=True):
    """one run of wall along X between x0 and x1. The section is constant, so runs meet without a seam."""
    P = np.array([[(x, a, z) for a, z in WSEC]+[(x, -a, z) for a, z in WSEC[::-1]] for x in np.linspace(x0, x1, max(2, round((x1-x0)*4)+1))]); b.add(upright(grid(P, False)), mud(.7, .5, 1, 3), 0, .03); rng = np.random.default_rng(seed+5)
    n = max(1, round((x1-x0)*3)); w = (x1-x0)/n; H = .235
    core = np.array([[(x, .22, .4), (x, .22, 1.2), (x, -.22, 1.2), (x, -.22, .4)] for x in (x0, x1)]); b.add(upright(grid(core, False)), CLAY, 0, .1, .55)
    for r in range(3):
        for k in range(n):
            for sg in (-1, 1):
                q = rng.uniform(.97, 1.02); R = w*.49*q; h = H*.97; pr = [(R*.95, 0), (R, h*.08), (R*.955, h*.45), (R*.98, h*.80), (R*1.03, h*.88), (R*1.02, h), (R*.7, h)]; m_ = lathe(pr, 7, 1, arc=(0, PI)); m_ = xf(m_, (x0+w*(k+.5), sg*(.175+rng.uniform(-.012, .012)), .455+H*r), (0, 0, 0 if sg > 0 else PI)); b.add(fix_out(m_, sg), [MAIN, CLAY, SECOND, MAIN, CLAY][rng.integers(5)])
    for sg in (0, 1):
        pos = mapv(lambda u, v: (.02+.44*u, (v-.5)*(x1-x0), 1.43-.23*(1-(1-u)**1.25)), Matrix.Translation(((x0+x1)/2, 0, 0)) @ Euler((0, 0, PI/2+PI*sg)).to_matrix().to_4x4()); R_ = Roof(pos, max(1, round((x1-x0)*5)), 2, .092, seed+sg); b.add(R_.pan(.05), WOOD, 0, .2); b.add(R_.rolls(lambda j, c: c == 0), ash(.2, .7, 1.4, seed)); b.add(R_.rolls(lambda j, c: c == 1), MAIN, 1. if team else 0.)
    P = np.array([[(x, .085*C(a), 1.44+.075*S(a)) for a in np.linspace(-.2, PI+.2, 6)] for x in (x0, x1)]); b.add(upright(grid(P, False)), CLAY)
def tilt_(m, M): m.transform(M); return m
def fix_out(m, sg):
    b = bmesh.new(); b.from_mesh(m); b.normal_update(); t = sum(f.normal.y*f.calc_area() for f in b.faces)*sg
    if t < 0: bmesh.ops.reverse_faces(b, faces=b.faces[:])
    b.to_mesh(m); b.free(); return m
LAY = [(.0, .20, .39), (.20, .40, .345), (.40, .60, .33), (.60, .80, .345), (.80, .97, .325)]   # 每层夯土：底、顶、半宽；各格一致，层缝在格边对得上
@reg
def js_wall():
    """四向相接的墙格：层层夯土，四面各伸到格边，墙脊连成一线；当中立一根矮墩，单独一格是一座小墩台。"""
    m = ready('js_wall'); m.warp = 0.; b = m.part('body'); w = .5
    for k, (z0, z1, h) in enumerate(LAY):
        for q in (0, 1): b.add(at(blk((1.0, 2*h, z1-z0), .022, (0, 0, (z0+z1)/2)), (0, 0, 0), q*PI/2), mud(.62, .7, 1.8, 3) if k % 2 else ash(.45, .8, 1.7, 7), 0, .02)
        b.add(blk((.72-.012*k, .72-.012*k, z1-z0), .024, (0, 0, (z0+z1)/2), jit=.004, seed=k), [CLAY, MAIN, CLAY, SECOND, CLAY][k])
    TS = [(.32, .955), (.385, .965), (.40, 1.005), (.375, 1.045), (.29, 1.085), (.19, 1.125), (.09, 1.15), (0, 1.155)]
    for k in range(4):
        P = np.array([[(x, y, z) for y, z in TS]+[(x, -y, z) for y, z in TS[-2::-1]] for x in (.30, .5)]); b.add(at(upright(grid(P, False)), (0, 0, 0), k*PI/2), ash(.95, .5, 2., k), 0, .02); b.add(at(blk((.15, .5, .12), 0, (.424, 0, 1.0)), (0, 0, 0), k*PI/2), CLAY)
        b.add(at(xf(lathe([(.055, -.04), (.055, .05), (0, .055)], 7, 1), (.385, 0, 1.20), (0, PI/2, 0)), (0, 0, 0), k*PI/2), WOOD)
    b.add(blk((.66, .66, .30), .025, (0, 0, 1.16), jit=.006), ash(.4, .8, 2, 5)); b.add(blk((.78, .78, .075), .022, (0, 0, 1.335), jit=.006, seed=3), CLAY)
    o = sup(.355, .355, 7, 24); b.add(grid(np.array([np.c_[o*k, np.full(24, z)] for k, z in ((.90, 1.36), (1.0, 1.375), (1.0, 1.405), (.80, 1.445), (.58, 1.50), (.36, 1.575), (.22, 1.63))]), True, cap1=True), MAIN, 1.)
    b.add(lathe([(.11, 1.61), (.125, 1.64), (.07, 1.67), (.11, 1.73), (.08, 1.79), (0, 1.82)], 11, 1, wobble=.03), CLAY); still(m); return m
def js_wall_corner():
    """四面都能接墙的方墩：转角、丁字、十字都用它"""
    m = ready('js_wall_corner'); m.warp = 0.; b = m.part('body'); pier(b, 0, .495, .495, 1.62, 5); f = m.part('fire', (0, 0, 1.2), 'body')
    for k in range(4): a = k*PI/2; c = lathe([(.115, -.03), (.11, .03), (.085, .06), (.07, .02)], 10, 1); e = lathe([(.075, .015), (0, .03)], 8, 1); M = Matrix.Translation((.46*C(a), .46*S(a), 1.52-.10)) @ Euler((0, PI/2, a)).to_matrix().to_4x4(); c.transform(M); e.transform(M); b.add(c, CLAY); f.add(e, EMBER)
    m.anchors = {'fire': [(0, 0, 1.4)]}; m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, 1))}); return m
def js_wall_end():
    """端头：墙从 -X 一侧接入，到 +X 一侧收成墩子"""
    m = ready('js_wall_end'); m.warp = 0.; b = m.part('body'); wall_run(b, -.5, -.02, 7); pier(b, .16, .32, .44, 1.58, 9, False); b.add(pot('urn', .20, 14, 4, (.16, 0, 1.92)), CLAY); b.add(at(saggar(.14, .2, 10, True, 4), (.40, -.40, 0)), MAIN); still(m); return m
def wruin(id, run, extra=None):
    m = ready(id); m.warp = 0.; b = m.part('body'); f = m.part('fire', (0, 0, .4), 'body'); n = max(6, int((run[1]-run[0])*14)); xs = np.linspace(run[0], run[1], n+1); rng = np.random.default_rng(len(id)); h = np.concatenate([[.44], .30+.16*np.sin(np.arange(1, n)*1.3)+rng.uniform(-.09, .09, n-1), [.44]])
    P = []
    for x, q in zip(xs, h): P.append([(x, a, min(z, q)) for a, z in WSEC]+[(x, 0, q*.92)]+[(x, -a, min(z, q)) for a, z in WSEC[::-1]])
    b.add(upright(grid(np.array(P), False)), mud(.7, .5, 1, 3)); L = run[1]-run[0]
    for k in range(int(5*L)): b.add(xf(saggar(.155, .22, 8, False, k), (rng.uniform(run[0]+.1, run[1]-.1), rng.uniform(-.42, .42), .16+.2*rng.random()), tuple(rng.uniform(-1.4, 1.4, 3))), [MAIN, CLAY, SECOND][k % 3])
    o = BPart('t', (0, 0, 0), None); tiles(o, int(12*L), .42, .03, 3, 1.); 
    for g in o.geo: b.geo.append(tuple([xf(g[0], ((run[0]+run[1])/2, 0, 0), (0, 0, 0), (L, 1, 1))]+list(g[1:])))
    rubble(b, int(14*L), .45, 4, 0, (.04, .11), CLAY); f.add(xf(coals(.12, .12, .06, 4, .035, 3), (run[0]+L*.55, .12, .36)), EMBER)
    if extra: extra(b, f)
    m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, flick(t, .1)))}); return m
@rreg
def js_wall_ruin(): return wruin('js_wall_ruin', (-.5, .5))
def js_wall_corner_ruin(): return wruin('js_wall_corner_ruin', (-.46, .46), lambda b, f: b.add(terrace(.46, .46, 0, .62, 3, 6, .05, 22, 5, rough=.05), ash(.45, .75, 1.3, 5)))
def js_wall_end_ruin(): return wruin('js_wall_end_ruin', (-.5, .3), lambda b, f: b.add(terrace(.3, .42, 0, .55, 3, 6, .05, 20, 9, loc=(.16, 0), rough=.05), ash(.45, .75, 1.3, 9)))
@reg
def js_gate():
    """窑门：横跨 X 方向三格，沿 Y 方向通行；门扇是封窑的砖门板，烧铁箍"""
    m = ready('js_gate'); m.warp = 0.; b = m.part('body'); f = m.part('fire', (0, 0, 1.5), 'body')
    for sg in (-1, 1):
        b.add(terrace(.335, .49, 0, 2.42, 8, 6, .07, 26, 5+sg, loc=(sg*1.16, 0), rough=.012, rings=(.6,)), ash(.42, .75, 1.2, 5+sg)); b.add(terrace(.20, .56, 0, .9, 3, 5, .16, 18, 9+sg, loc=(sg*1.18, 0), rough=.012, rings=(.6,)), mud(.6, .6, 1.4, 2))
        for y in (-1, 1): M = Matrix.Translation((sg*1.16, y*.455, 1.62)) @ Euler((0, PI/2, y*PI/2)).to_matrix().to_4x4(); c = lathe([(.15, -.04), (.145, .04), (.11, .075), (.09, .02)], 10, 1); e = lathe([(.10, .015), (0, .03)], 8, 1); c.transform(M); e.transform(M); b.add(c, CLAY); f.add(e, EMBER)
        b.add(pot('lidded', .17, 12, 4, (sg*1.16, 0, 3.02)), MAIN)
    b.add(blk((1.95, .30, .26), .04, (0, 0, 2.50), jit=.012, seed=2), WOOD, 0, .1); b.add(blk((1.7, .16, .16), .03, (0, 0, 2.70), jit=.01, seed=3), WOOD)
    gable(b, 3.02, .62, 3.02, 2.62, (0, 0, 0), PI/2, 15, 3, .095, 6, (2,), .10); s = Surf([(.0, 0), (.1, .1)], 0)
    for k in range(5): b.add(at(lathe([(.055, 0), (.075, .05), (.06, .13), (0, .15)], 8, 1), (-.6+.3*k, .0, 3.08)), [CLAY, MAIN][k % 2])
    for sg, nm in ((-1, 'doorL'), (1, 'doorR')):
        d = m.part(nm, (sg*.815, 0, 0), 'body'); 
        for k in range(4): d.add(blk((.192, .075, 2.22-.05*abs(k-1.5)), .012, (sg*(.715-.2*k), 0, 1.20), jit=.006, seed=k+sg), WOOD, 0, .1)
        for z in (.42, 1.95):
            d.add(blk((.79, .12, .13), .02, (sg*.415, 0, z), jit=.004), IRON)
            for k in range(4):
                for y in (-1, 1): d.add(xf(lathe([(.04, 0), (.03, .03), (0, .04)], 6, 1), (sg*(.715-.2*k), y*.06, z), (-y*PI/2, 0, 0)), GOLD if 0 else IRON)
        for y in (-1, 1): d.add(xf(lathe([(.26, 0), (.27, .03), (.20, .06), (.10, .07), (.09, .11), (0, .12)], 16, 1, wobble=.02), (sg*.40, y*.04, 1.22), (-y*PI/2, 0, 0)), MAIN, 1.)
    m.anchors = {'fire': [(-1.16, .5, 1.62), (1.16, .5, 1.62)]}; op = 1.72
    pose = lambda a, t=0: {'doorL': dict(rot=(0, 0, -a)), 'doorR': dict(rot=(0, 0, a)), 'fire': dict(scale=(1, 1, 1))}
    e = lambda t: t*t*(3-2*t)
    m.clip('idle', 2., lambda t: pose(0)); m.clip('open', .7, lambda t: pose(op*(e(clip01(t/.8))+.05*S(PI*clip01((t-.8)/.2)))), False); m.clip('idle_open', 2., lambda t: pose(op+.012*S(TAU*t))); m.clip('close', .7, lambda t: pose(op*(1-e(clip01(t/.85)))), False); return m
@rreg
def js_gate_ruin():
    def ex(b, f):
        for sg, h in ((-1, 1.25), (1, .8)): b.add(terrace(.335, .49, 0, h, 4, 6, .07, 22, 5+sg, loc=(sg*1.16, 0), rough=.05, rings=(.6,)), ash(.42, .75, 1.2, 5+sg))
        charred(b, [((-1.1, .1, 1.2), (.35, .25, .1)), ((.9, -.2, .75), (.1, -.35, .1))], .10); 
        for k in range(3): b.add(blk((1.5, .18, .07), .012, (.1, -.25+.21*k, .10+.02*k), (.05, .04, .3+.05*k), jit=.01, seed=k), IRON)
    return wruin('js_gate_ruin', (-1.5, 1.5), ex)
