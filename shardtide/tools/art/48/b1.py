from parts import *
# ───────────── 馒头窑（主窑，5x5） ─────────────
def main_surf(): return Surf([(1.60, .52), (1.72, .75), (1.79, 1.15), (1.70, 1.75), (1.42, 2.35), (.98, 2.85), (.55, 3.12), (.40, 3.20)], 12, .035, .022, 26, .014, 3, 1.0)
@reg
def js_main():
    m = ready('js_main'); m.warp = .045; b = m.part('body'); cx = -.12
    o = sup(2.44, 2.44, 5, 56); b.add(terrace(0, 0, 0, .34, 3, batter=.10, seed=1, out=o), mud(.75, .5, .9, 1), 0, .05)
    b.add(terrace(1.98, 2.12, .34, .60, 2, 3.4, .06, 48, 2, loc=(-.34, 0), rings=(.93, .8)), mud(.62, .6, 1., 2), 0, .02)
    s = main_surf(); s.trans = Matrix.Translation((cx, 0, 0)); fire = m.part('fire', (1.55, 0, .75), 'body')
    b.add(s.body(52, 3), ash(.16, .75, .75, 3)); b.add(s.pour(.62, .03, 11, .17, 72, 4, 4), ash(1.4, .5, 1.2, 4), 0, .02); b.add(s.pour(.745, .05, 9, .16, 72, 5, 7, width=.12), MAIN, 1., 0)
    b.add(s.band(.165, .062, 26, per=2), CLAY); b.add(s.band(.40, .05, 26, per=2), CLAY)
    # 六道泥肋：把窑身箍成一只坐着的馒头
    for k, a in enumerate((.95, 1.75, 2.45, -2.45, -1.75, -.95)):
        t = np.linspace(.02, .40, 7); pts = [tuple(s.pt(x, a, .02+.10*(1-x/.42), 0)) for x in t]; b.add(tube(pts, [.20, .185, .17, .15, .13, .105, .07], 7, 1, .75), ash(.5, .6, 1.6, k), 0, .03)
    # 窑口：大拱、券石、封门砖
    mouth(b, fire, (cx, 0, .56), 0, 1.12, 1.42, 1.0, 2.08, .25, 5, .34, 7, 17)
    b.add(blk((.55, 2.0, .16), .03, (1.86, 0, .60), jit=.02, seed=3), CLAY); 
    for sg in (-1, 1): b.add(terrace(.26, .24, .5, 1.42, 4, 5, .07, 18, 8+sg, loc=(1.80, sg*.98), rings=(.6,)), mud(.5, .7, 1.6, sg+4)); b.add(at(saggar(.23, .2, 12, True, 3+sg), (1.80, sg*.98, 1.40)), MAIN); 
    b.add(tube([(1.92, -.92, 1.66), (1.99, -.55, 2.14), (2.0, 0, 2.30), (1.99, .55, 2.14), (1.92, .92, 1.66)], [.085, .10, .115, .10, .085], 7, 3, .8), CLAY, 0)
    b.add(at(lathe([(0, .10), (.17, .09), (.24, .03), (.25, -.02), (.2, -.05)][::-1], 14, 1), (0, 0, 0)).copy() if 0 else xf(lathe([(.26, -.04), (.27, .02), (.20, .07), (.13, .06), (0, .11)], 14, 1), (2.07, 0, 2.30), (0, PI/2, 0)), MAIN, lambda c: 1. if (c.y**2+(c.z-2.3)**2) < .19**2 else 0.)
    # 双烟囱：后背并立，一高一低，根部有烟道
    f2 = m.part('stackfire', (-1.75, .1, 5.0), 'body')
    b.add(terrace(.62, 1.22, .5, 1.55, 4, 4, .10, 34, 21, loc=(-1.72, 0), rings=(.6,)), mud(.4, .7, 1.1, 9), 0, .04)
    a1 = stackchim(b, -1.78, .56, 1.4, 5.15, .50, .30, 4, 11, 'team', f2, tm=0); a2 = stackchim(b, -1.78, -.60, 1.4, 4.05, .45, .28, 5, 8, 'team', f2, tm=0)
    for z in (2.6, 3.75): b.add(at(blk((.90-.10*z+.12, .90-.10*z+.12, .07), .015, (-1.78, .56, z)), (0, 0, 0)), IRON)
    b.add(at(blk((.70, .70, .07), .015, (-1.78, -.60, 2.7)), (0, 0, 0)), IRON); b.add(beam((-1.78, -.35, 3.1), (-1.78, .3, 3.15), .055, 6), WOOD)
    # 顶上的天眼与窑盖
    cap = m.part('cap', (cx, 0, 3.24), 'body'); cap.add(at(lathe([(.50, .0), (.54, .05), (.40, .15), (.2, .24), (.10, .27), (.15, .36), (.10, .43), (0, .45)], 16, 1, wobble=.02), (cx, 0, 3.26)), MAIN, 0); fire.add(at(lathe([(.40, 0), (.2, .05), (0, .06)], 12, 1), (cx, 0, 3.2)), EMBER)
    b.add(at(lathe([(.42, -.05), (.52, 0), (.52, .07), (.42, .08), (.38, 0)], 18, 1, wobble=.02), (cx, 0, 3.18)), CLAY)
    # 看火孔与火裂
    for k, (t, a) in enumerate(((.30, .72), (.30, -.72), (.285, 1.45), (.285, -1.45), (.29, 2.1), (.29, -2.1))): c, e = fire_eye(s, t, a, .105, k); b.add(c, CLAY); fire.add(e, EMBER)
    for k, (t, a, L) in enumerate(((.47, .55, .75), (.50, -.95, .6), (.22, 1.2, .5), (.46, 1.9, .5))): fire.add(chalk(s, t, a, L, .034, 10+k), EMBER)
    # 匣钵墙：两翼层层码起的旧匣钵，像山脚的挡土墙
    rng = np.random.default_rng(2)
    for sg in (-1, 1):
        for i in range(5):
            x = 1.30-i*.44; n = (2, 3, 4, 4, 3)[i] if sg > 0 else (2, 2, 3, 2, 2)[i]; b.add(stack(n, .205, .24, 11*i+sg+3, (x, sg*(2.15-.02*i), .33), 9, ('lid', 'fill')[i % 2]), [MAIN, SECOND, CLAY][(i+(sg > 0)) % 3], 0, .05)
    cord(b, (.05, -1.98, .36), 0, .34, .62, .5, .075, 5) if 0 else None
    cord(b, (1.62, 1.62, .34), .32, .95, .72, .62, .085, 6); cord(b, (1.72, -1.66, .34), -.25, .8, .5, .6, .085, 7)
    stairs(b, (2.12, 0, 0), 0, 2, 1.25, .17, .17, 3)
    for q in ((1.15, -2.06, .30, 'jar'), (2.12, .98, .2, 'jar'), (2.14, -1.0, .17, 'lidded')): b.add(pot(q[3], q[2], 12, 3, (q[0], q[1], .33)), ash(.4, .9, 3, 4), 0)
    fl = banner(m, b, (2.02, 1.22, .3), 2.75, .70, 1.25, 3, 1.25); 
    m.soot = [((2.2, 0, 1.9), .55, .55), ((-1.78, .56, 5.3), .5, .5), ((-1.78, -.6, 4.2), .5, .5), ((cx, 0, 3.3), .45, .35)]
    m.anchors = {'smoke': [a1, a2, (cx, 0, 3.7)], 'fire': [(1.95, 0, .9)], 'spawn': [(2.7, 0, 0)], 'flag': [(2.0, 1.2, 2.9)]}
    def idle(t, k=1., lift=0.):
        q = flick(t, .035*k); return {'fire': dict(scale=(q, q, q*1.0)), 'stackfire': dict(scale=(1, 1, .6+.4*k*flick(t, .4, 1))), 'cap': dict(loc=(0, 0, lift), rot=(.02*k*S(TAU*t*2), .015*k*S(TAU*t*3), 0)), 'flag': dict(rot=(.05*S(TAU*t), .03*S(TAU*t+1), .22*S(TAU*t)+.08*S(TAU*2*t+1)))}
    m.clip('idle', 4., idle); m.clip('produce', 2., lambda t: idle(t, 2.2, .07+.05*abs(S(TAU*t*2))**.6)); return m
@rreg
def js_main_ruin():
    m = ready('js_main_ruin'); b = m.part('body'); f = m.part('fire', (0, 0, .5), 'body'); o = sup(2.44, 2.44, 5, 48); b.add(terrace(0, 0, 0, .34, 3, batter=.10, seed=1, out=o, rough=.05), mud(.75, .5, .9, 1), 0, .05)
    s = main_surf(); s.trans = Matrix.Translation((-.12, 0, 0)); b.add(s.shell(torn(.34, .12, 3, 0., .5), .22, 56, 3), ash(.3, .8, .8, 3)); b.add(at(lathe([(1.5, 0), (1.0, .16), (.5, .22), (0, .25)], 24, 1, wobble=.05), (-.12, 0, .4)), IRON, 0, .1)
    for y, h in ((.56, 2.2), (-.6, 1.5)): b.add(terrace(.50, .50, .3, h, 5, 5, .14, 18, 4, loc=(-1.78, y), rough=.06, rings=(.6,)), ash(.25, .8, 1.1, 4)); rubble(b, 5, .3, int(h*10), h) if 0 else None
    b.add(at(voussoirs(1.12, 1.42, .28, 0, .22, 17, 5), (1.95, 0, .45)) if 0 else xf(vault(1.12, 1.42, .25, 0, .6), (1.3, 0, .34)), MAIN); rubble(b, 46, 2.2, 4, .34, (.07, .19), CLAY); rubble(b, 16, 1.2, 5, .45, (.1, .2), MAIN); sherds(b, s, 15, 2.2, 6, .34, 1.2, size=(.08, .15)); sherds(b, s, 5, 2.0, 16, .36, 1.0, MAIN, (.08, .13), team=1.)
    f.add(xf(coals(.9, .9, .25, 22, .07, 3), (-.12, 0, .52)), EMBER); 
    for i in range(3): b.add(beam((-.6+i*.7, -1.6+i*.5, .5), (.6+i*.4, -.4+i*.7, .95-i*.1), .07, 6), IRON)
    m.anchors = {'smoke': [(-.12, 0, 1.0)]}; m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, flick(t, .12)))}); return m
# ───────────── 罐窑（4x3）：窑身就是一只带盖双耳大罐 ─────────────
def bar_surf(): s = Surf([(.98, .34), (1.05, .45), (1.27, .95), (1.36, 1.45), (1.26, 1.95), (1.0, 2.32), (.76, 2.50), (.74, 2.64), (.88, 2.80)], 11, .032, .018, 22, .014, 8); s.trans = Matrix.Translation((-.36, 0, 0)); return s
@reg
def js_barracks():
    m = ready('js_barracks'); b = m.part('body'); cx = -.36; o = sup(1.95, 1.45, 5, 48); b.add(terrace(0, 0, 0, .36, 3, batter=.09, seed=4, out=o), mud(.72, .5, .9, 5), 0, .05)
    s = bar_surf(); f = m.part('fire', (1.0, 0, .6), 'body'); b.add(s.body(56, 4), ash(.2, .7, .8, 9)); b.add(s.pour(.52, .03, 9, .16, 72, 6, 3, top=.83), ash(1.5, .5, 1, 4)); b.add(s.pour(.63, .045, 8, .13, 72, 6, 5, top=.82), MAIN, 1.); b.add(s.band(.845, .055, 26), CLAY)
    b.add(at(lathe([(.86, 2.76), (.93, 2.82), (.90, 2.88), (.78, 2.86), (.66, 2.6)], 28, 1, wobble=.014), (cx, 0, 0)), CLAY)
    for sg in (-1, 1):   # 双耳
        b.add(tube([(cx, sg*1.22, 1.62), (cx, sg*1.50, 1.80), (cx, sg*1.47, 2.22), (cx, sg*1.08, 2.36), (cx, sg*.84, 2.30)], [.15, .13, .12, .13, .15], 8, 4, .65), CLAY); b.add(xf(lathe([(.17, -.02), (.16, .05), (.07, .08), (0, .06)], 10, 1), (cx, sg*1.27, 1.52), (-sg*PI/2, 0, 0)), CLAY)
    mouth(b, f, (cx, 0, .36), 0, .88, 1.12, .75, 1.72, .19, 12, .36, 6, 13)
    f.add(at(lathe([(.72, 0), (.4, .06), (0, .08)], 18, 1), (cx, 0, 2.70)), EMBER)
    lid = m.part('lid', (cx, 0, 2.84), 'body'); lid.add(at(lathe([(.70, .0), (.99, .02), (1.02, .08), (.86, .20), (.55, .34), (.26, .42), (.17, .44), (.15, .52), (.25, .62), (.22, .71), (0, .75)], 28, 1, wobble=.014, ridges=.004), (cx, 0, 2.86)), ash(.35, .8, 1.3, 7), lambda c: 1. if .60 < math.hypot(c.x-cx, c.y) < .93 and c.z > 2.9 else 0.); lid.add(at(lathe([(.68, .01), (0, .03)][::-1], 16, 1), (cx, 0, 2.85)), IRON)
    a = stackchim(b, -1.55, 0, .3, 3.55, .36, .23, 6, 9, True, f); b.add(beam((-1.2, 0, 1.5), (-1.5, 0, 1.55), .22, 8), CLAY)
    for k, (t, an) in enumerate(((.34, .85), (.34, -.85), (.32, 1.7), (.32, -1.7))): c, e = fire_eye(s, t, an, .09, k); b.add(c, CLAY); f.add(e, EMBER)
    for k, (t, an, L) in enumerate(((.45, .6, .55), (.22, -1.15, .45))): f.add(chalk(s, t, an, L, .03, 30+k), EMBER)
    # 门前：待烧的罐胎与釜盖盾
    for k, (x, y, sc) in enumerate(((1.52, 1.05, .27), (1.08, 1.16, .27), (1.52, -1.08, .27), (1.76, .72, .2))): b.add(pot('lidded' if k % 2 else 'jar', sc, 13, k, (x, y, .35)), CLAY if k < 2 else ash(.5, .8, 2, k), 0); 
    for k in range(3): b.add(xf(lathe([(.30, 0), (.31, .03), (.2, .09), (.07, .12), (.08, .17), (0, .18)], 14, 1), (1.12-.13*k, -1.17+.03*k, .60), (0, 1.15, -.5)), [MAIN, SECOND, MAIN][k], lambda c: 0.)
    b.add(stack(3, .2, .23, 5, (-1.45, 1.12, .35), 10), SECOND); b.add(stack(2, .2, .23, 6, (-1.05, 1.2, .35), 10, 'fill'), CLAY); b.add(stack(4, .2, .23, 7, (-1.5, -1.1, .35), 10), MAIN)
    be = m.part('bellows', (1.1, -.78, .45), 'body'); be.add(blk((.5, .26, .16), .03, (1.2, -.70, .46), jit=.01), WOOD); be.add(beam((1.42, -.70, .5), (1.72, -.70, .56), .03, 5), WOOD)
    stairs(b, (1.62, 0, 0), 0, 2, 1.0, .16, .18, 3)
    m.soot = [((1.35, 0, 1.55), .45, .5), ((cx, 0, 2.95), .6, .25), ((-1.55, 0, 3.7), .4, .5)]; m.anchors = {'smoke': [a, (cx, 0, 3.0)], 'fire': [(1.4, 0, .7)], 'spawn': [(2.2, 0, 0)]}
    def idle(t): q = flick(t, .035); return {'fire': dict(scale=(q, q, q)), 'lid': dict(rot=(.006*S(TAU*t), .006*S(TAU*t+1), 0)), 'bellows': dict(loc=(.05*S(TAU*t), 0, 0))}
    def prod(t):
        h = max(0, S(TAU*t*2))**.7; q = flick(t, .07); return {'fire': dict(scale=(q, q, q)), 'lid': dict(loc=(0, 0, .02+.16*h), rot=(.05*S(TAU*t*2+.6), .06*S(TAU*t*3), 0)), 'bellows': dict(loc=(.16*S(TAU*t*2), 0, 0))}
    m.clip('idle', 3., idle); m.clip('produce', 1.6, prod); return m
@rreg
def js_barracks_ruin():
    m = ready('js_barracks_ruin'); b = m.part('body'); f = m.part('fire', (0, 0, .5), 'body'); b.add(terrace(0, 0, 0, .36, 3, batter=.09, seed=4, out=sup(1.95, 1.45, 5, 40), rough=.05), mud(.72, .5, .9, 5), 0, .05); s = bar_surf()
    b.add(s.shell(torn(.36, .13, 8, .1, .5), .17, 48, 3), ash(.25, .8, .8, 9)); b.add(at(lathe([(1.0, 0), (.6, .16), (0, .22)], 20, 1, wobble=.05), (-.36, 0, .4)), IRON); b.add(terrace(.36, .36, .3, 1.5, 4, 5, .1, 16, 4, loc=(-1.55, 0), rough=.05, rings=(.6,)), ash(.25, .8, 1.1, 4))
    b.add(xf(lathe([(.70, .0), (.99, .02), (1.02, .08), (.86, .20), (.55, .34), (.26, .42), (.17, .44), (.15, .52), (.25, .62), (.22, .71), (0, .75)], 24, 1, wobble=.02), (.95, .62, .62), (.35, .75, .3)), ash(.35, .8, 1.3, 7), lambda c: 0.)
    rubble(b, 30, 1.75, 8, .36, (.06, .17), CLAY, sq=.75); sherds(b, s, 12, 1.75, 5, .36, .9, sq=.75, size=(.1, .18)); sherds(b, s, 4, 1.6, 15, .38, .9, MAIN, (.1, .16), sq=.75, team=1.); f.add(xf(coals(.7, .7, .22, 16, .06, 3), (-.36, 0, .5)), EMBER)
    m.anchors = {'smoke': [(-.36, 0, .9)]}; m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, flick(t, .12)))}); return m
# ───────────── 龙窑（4x4）：盘山而上的长窑 ─────────────
DP = spline([(1.42, -1.02, .32), (.45, -1.28, .52), (-.72, -1.18, .80), (-1.30, -.30, 1.15), (-.98, .78, 1.52), (.02, 1.12, 1.85)]); DN = 8
def dsec(s_, off=0., n=11, rib=.05, a0=0., a1=PI, foot=-.25):
    x = (s_*DN) % 1.; bul = abs(S(PI*s_*DN))**.5; r = (.50-.09*s_)*(1+.12*bul-.05)+off; h = r*1.18; q = np.linspace(a0, a1, n); P = [(-r*C(a), h*S(a)) for a in q]
    if foot is not None: P = [(-r*.98, foot)]+P+[(r*.98, foot)]
    return P
@reg
def js_works():
    m = ready('js_works'); b = m.part('body'); b.add(terrace(0, 0, 0, .30, 2, batter=.08, seed=14, out=sup(1.95, 1.95, 4.6, 52)), mud(.72, .5, .9, 5), 0, .05)
    # 山坡：随窑身爬高的夯土垄，三层土纹
    def bank(s_):
        z = DP(max(0, min(1, s_)))[2]-.05; k = [(-.62-.16*z, -z+.2), (-.60-.10*z, -z*.66+.05), (-.64-.05*z, -z*.6+.05), (-.58-.04*z, -z*.3), (-.61, -z*.24), (-.56, .06), (-.30, .10)]; return k+[(-a, c) for a, c in k[::-1]]
    b.add(sweep(DP, bank, np.linspace(-.06, 1.0, 34), cap=True), mud(.62, .6, .9, 6), 0, .04)
    ss = np.unique(np.concatenate([np.linspace(0, 1, DN*5+1), [(i+e)/DN for i in range(1, DN) for e in (-.015, .015)]])); b.add(sweep(DP, dsec, ss, cap=True), ash(.28, .8, .9, 5))
    f = m.part('fire', (1.6, -1.0, .5), 'body'); eyes = [m.part(f'eye{i}', tuple(np.array(DP((i+.5)/DN))+np.array([0, 0, .3])), 'body') for i in range(DN)]
    def frame(s_): p = np.array(DP(s_)); d = np.array(DP(s_+.01))-np.array(DP(s_-.01)); return p, math.atan2(d[1], d[0])
    for i in range(DN):
        sm = (i+.5)/DN; p, az = frame(sm); r = (.50-.09*sm)*1.07; ts = np.linspace((i+.08)/DN, (i+.92)/DN, 9); amp = lambda s_: math.sqrt(max(0, 1-abs((s_-sm)*DN/.43)**3))
        # 每一节背上浇一片釉：队伍色与落灰相间，像龙鳞
        b.add(sweep(DP, lambda s_: dsec(s_, .035, 9, a0=PI/2-.18-1.12*amp(s_), a1=PI/2+.18+1.12*amp(s_), foot=None), ts), MAIN if i % 2 == 0 else ash(1.4, .5, 1.2, i), 1. if i % 2 == 0 else 0.)
        for sg in (1, -1):   # 投柴孔，左右各一
            M = Matrix.Translation(Vector(p)) @ Euler((0, 0, az+sg*PI/2)).to_matrix().to_4x4() @ Matrix.Translation((r*.90, 0, .30)); c = lathe([(.155, -.05), (.15, .03), (.12, .08), (.10, .075), (.09, .0)], 10, 1, wobble=.04, seed=i); e = lathe([(.10, .02), (.05, .04), (0, .05)], 9, 1); R = M @ Euler((0, PI/2-.35, 0)).to_matrix().to_4x4(); c.transform(R); e.transform(R); b.add(c, CLAY); eyes[i].add(e, EMBER)
        if i: p2, az2 = frame(i/DN); eyes[i].add(sweep(DP, lambda s_: dsec(s_, .016, 9, a0=.5, a1=PI-.5, foot=None), [i/DN-.0045, i/DN, i/DN+.0045]), EMBER)
        b.add(at(saggar(.10, .12, 8, False, i, True), tuple(p+np.array([0, 0, r*1.18+.02]))), IRON if i % 2 else CLAY)
    p0, az0 = frame(0.); mouth(b, f, tuple(p0+np.array([0, 0, -.02])), az0+PI, .74, .84, -.35, .32, .17, 7, .42, 5, 11); 
    # 尾部烟囱：龙首昂起
    pe = np.array(DP(1.)); a = stackchim(b, pe[0]+.34, pe[1]-.02, 1.8, 3.75, .37, .24, 8, 7, 'team', f); b.add(terrace(.66, .70, .25, 1.95, 5, 3.4, .22, 24, 8, loc=(pe[0]+.26, pe[1]), rings=(.6,)), mud(.5, .7, 1.1, 9))
    # 院里：码柴、龙窑炮的陶节、小雨棚
    cord(b, (1.30, .98, .30), .2, 1.0, .62, .62, .085, 16)
    for k, (x, y, r, rz) in enumerate(((.30, -.08, .30, .5), (.72, .10, .27, .35))): b.add(xf(lathe([(r*.85, 0), (r, .05), (r*1.08, .2), (r*1.02, .36), (r*.9, .42), (r*.74, .42), (r*.7, .1), (0, .08)], 16, 1, wobble=.02, seed=k), (x, y, .30+r*1.02), (0, PI/2, rz)), ash(.35, .8, 1.5, k))
    b.add(stack(3, .19, .22, 3, (1.62, .30, .29), 10), MAIN); b.add(stack(2, .19, .22, 4, (1.62, -.10, .29), 10, 'fill'), SECOND); b.add(pot('urn', .3, 14, 3, (-.10, -.36, .28)), ash(.4, .8, 2, 3)); b.add(xf(pot('jar', .2, 12, 5), (.86, -.42, .29)), CLAY)
    for y in (-.45, .05): pass
    m.soot = [((1.75, -.95, 1.1), .4, .5), ((pe[0]+.34, pe[1], 3.9), .4, .5)]; m.anchors = {'smoke': [a], 'fire': [(1.85, -.95, .6)], 'spawn': [(2.3, .3, 0)]}
    def idle(t, k=.06): d = {f'eye{i}': dict(scale=1+k*S(TAU*(t-i/DN))) for i in range(DN)}; d['fire'] = dict(scale=flick(t, .035)); return d
    def prod(t):
        d = {'fire': dict(scale=flick(t, .07))}
        for i in range(DN): x = (t-i/DN*.8) % 1.; g = math.exp(-((x-.12)/.10)**2); d[f'eye{i}'] = dict(scale=1+.32*g)
        return d
    m.clip('idle', 4., idle); m.clip('produce', 2., prod); return m
@rreg
def js_works_ruin():
    m = ready('js_works_ruin'); b = m.part('body'); f = m.part('fire', (0, 0, .5), 'body'); b.add(terrace(0, 0, 0, .30, 2, batter=.08, seed=14, out=sup(1.95, 1.95, 4.6, 44), rough=.05), mud(.72, .5, .9, 5), 0, .05); rng = np.random.default_rng(4); jag = rng.uniform(0, .5, 60)
    def bank(s_): z = DP(max(0, min(1, s_)))[2]*.72-.05; k = [(-.66-.16*z, -z+.2), (-.62-.05*z, -z*.5), (-.60, .06), (-.30, .10)]; return k+[(-a, c) for a, c in k[::-1]]
    low = lambda s_: np.array(DP(s_))*np.array([1, 1, .72]); b.add(sweep(low, bank, np.linspace(-.1, 1.1, 24), cap=True), mud(.62, .6, .9, 6))
    for sg in (-1, 1):
        def side(s_, sg=sg): r = .47-.09*s_; h = .12+.55*abs(S(s_*21+sg))*(.5+.5*S(s_*47+2))+.1; q = [(r, -.1), (r*1.02, h*.6), (r*.9, h), (r*.66, h*.98), (r*.72, .0)]; return [(a*sg, c) for a, c in (q if sg > 0 else q)]
        b.add(recalc(sweep(low, side, np.linspace(0, 1, 34), cap=True)), ash(.28, .8, .9, 5))
    s = Surf([(.4, 0), (.5, .4), (.42, .9)], 5, .03, seed=2); sherds(b, s, 16, 1.7, 5, .32, .2, size=(.2, .4)); sherds(b, s, 5, 1.5, 6, .34, .2, MAIN, (.2, .35), team=1.); rubble(b, 34, 1.75, 8, .30, (.06, .17), CLAY); pe = np.array(DP(1.)); b.add(terrace(.42, .42, .3, 2.0, 5, 5, .1, 16, 4, loc=(pe[0]+.34, pe[1]), rough=.05, rings=(.6,)), ash(.25, .8, 1.1, 4))
    for i in range(5): q = low(.1+.18*i); f.add(xf(coals(.2, .2, .12, 6, .05, i), tuple(q+np.array([0, 0, .1]))), EMBER)
    m.anchors = {'smoke': [tuple(low(.5)+np.array([0, 0, .4]))]}; m.clip('idle', 3., lambda t: {'fire': dict(scale=(1, 1, flick(t, .1)))}); return m
