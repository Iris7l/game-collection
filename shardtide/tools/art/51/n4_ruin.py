"""泥裔的残址：不碎，只是塌、化、淌开；浮木歪着，席子半埋在泥里。"""
from nylib import *
from n1_main import bvh_of, down, rot_shell, rope, giant, face_plate, facet
from n2_low import D, on, sticks, basket, slab_wood, frog_head, toad_back, crab_back, toad_mouth
from n3_age import hand, face, terr, R3b
def base(id, hx, hy, h=.24, seed=0, p=3.2, blobs=()):
    """化开的一滩泥：外沿成舌状淌出，里面高高低低，几处积水。返回 (m, body, bvh)"""
    m = ready(id); b = m.part('base'); g = rng_(seed); P = []; A = np.linspace(0, TAU, 60, endpoint=False); o = sup(hx, hy, p, 60)
    for u, z in ((1.03, -.03), (1.01, .05), (.95, .13), (.86, .20), (.74, .24), (.58, .23), (.40, .24), (.22, .25), (.08, .26)):
        row = []
        for q, a in zip(o, A):
            f = max(0, C(17*a+1.4*S(3*a+seed)))**2*S(PI*min(1, (1.05-u)*3)); k = u*(1+.045*S(3*a+seed)*(u > .7)+.03*S(8*a+seed)*(u > .7))-.03*f; x, y = q*k; z2 = z*h/.24+(.05+.05*h)*n1((x, y, 0), 1.1, seed)*(u < .97)
            for bx, by, br, bh in blobs: z2 += bh*math.exp(-(((x-bx)**2+(y-by)**2)/br**2))*(u < 1.0)
            row.append((x, y, z2))
        P.append(row)
    q = upright(grid(np.array(P), True, cap1=True)); b.add(q, dry(q, -.05, .8, 1.6, seed, .55), 0, .05); return m, b, bvh_of([q])
def mats(b, bv, L, seed=0):
    """陷在泥里的席子：L=[(x,y,长,宽,转角,染否)]"""
    for i, (x, y, l, w, rz, t) in enumerate(L):
        def f(u, v): a, c = (u-.5)*l, (v-.5)*w; X, Y = x+a*C(rz)-c*S(rz), y+a*S(rz)+c*C(rz); z = down(bv, X, Y, 9, .0); return (X, Y, z+.02+.07*max(0, S(u*4+i))*max(0, S(v*5+i*2))-.05*(v > .85))
        drape(b, f, 6, 5, .025, 1. if t else 0., .012, seed+i)
def posts(b, L, seed=0):
    """断桩：L=[(x,y,z,高,歪,歪向,粗)]"""
    for i, (x, y, z, h, l, a, r) in enumerate(L):
        b.add(drift([(x, y, z-.1), (x+C(a)*l*.6, y+S(a)*l*.6, z+h*.6), (x+C(a)*l, y+S(a)*l, z+h)], r, seed+i, 7, r*.8), WOOD); e = (x+C(a)*l, y+S(a)*l, z+h); g = rng_(seed+i); b.add(join([tube([(e[0]+C(q)*r*.35, e[1]+S(q)*r*.35, e[2]-.03), (e[0]+C(q)*r*.6, e[1]+S(q)*r*.6, e[2]+g.uniform(.08, .20))], [r*.36, .008], 4, 1) for q in (g.uniform(0, 2), g.uniform(2, 4), g.uniform(4, 6))]), WOOD)
def fallen(b, bv, L, seed=0, r=.07):
    for i, (x, y, l, a) in enumerate(L):
        p = [(x+C(a)*l*k, y+S(a)*l*k) for k in (-.5, 0, .5)]; b.add(drift([(q[0], q[1], down(bv, *q, 9, .05)+r*.6) for q in p], r, seed+i, 7), WOOD)
def pudd(b, bv, L, seed=0):
    for i, (x, y, r) in enumerate(L): z = down(bv, x, y, 9, .2)+.03; b.add(coilwall(loop(r*1.05, r*.8, 2, x, y, i, .08, seed+i), 1, .05, segs=26, seed=i, z0=z-.06), MAIN); pond(b, loop(r, r*.76, 2, x, y, i, .08, seed+i), z, 0, SECOND, 22, (0, .6, 1.), seed+i, (x, y))
def end(m, smoke=(0, 0, .4), h=None): m.anchors = {'smoke': [smoke]}; m.clip('idle', 2., lambda t: {}); return m
def scat(b, bv, n, R, seed, sq=1.): shells(b, [(x, y, down(bv, x, y, 9, .1)) for x, y, _ in spread(n, R, seed, sq=sq)], seed, (.06, .12)); splats(b, [(x, y, down(bv, x, y, 9, .1)) for x, y, _ in spread(max(3, n//4), R, seed+7, sq=sq)], seed, (.10, .2))
def clump(b, bv, x, y, n, h, seed): reeds(b, x, y, down(bv, x, y, 9, .1), n, h, .16, seed, .3, CLOTH, .8, .05)
@rreg
def ny_main_ruin():
    m, b, bv = base('ny_main_ruin', 2.42, 2.42, .30, 3, 3.4, ((-.55, .55, .75, .62), (.9, -.4, .5, .15)))
    o = lambda a: 2.44/max(abs(C(a))**4+abs(S(a))**4, .2)**.25*.80; rim = lambda s: (o(TAU*s)*C(TAU*s), o(TAU*s)*S(TAU*s)); b.add(coilwall(rim, 3, .15, segs=66, seed=4, z0=.16, slump=lambda s: .30+.70*max(0, S(TAU*s*2+.8))*(.6+.4*S(TAU*s*5))), MAIN)
    pudd(b, bv, ((.75, -.75, .72), (1.35, .75, .34), (-1.35, -1.1, .40)), 2)
    # 塌下来的泥像：肩背还拱着，头滚在塘里，脸朝天
    G, H = giant(5200); M = Matrix.Translation((-.62, .55, -1.75)) @ Euler((.10, .30, D(-52))).to_matrix().to_4x4(); q = tilt(G, M); V = q.vertices
    for v in V: v.co.z = v.co.z if v.co.z > .2 else .2-(.2-v.co.z)*.1
    b.add(q, dry(q, -.05, .8, 1.5, 5, .5), 0, .03); HM = Matrix.Translation((1.05, -1.02, -.02)) @ Euler((.25, -1.05, D(-62))).to_matrix().to_4x4() @ Matrix.Translation((-.60, 0, -3.75)); h = tilt(H, HM); b.add(h, dry(h, -.10, .7, 1.6, 6, .5), 0, .02); b.add(tilt(recalc(face_plate()), HM), SECOND, 0, -.02, 1.15)
    posts(b, ((2.05, -.70, .3, .75, .25, .4, .085), (-1.95, -1.55, .3, .85, .35, 3.6, .09), (1.75, 1.65, .3, .95, .30, 1.2, .09), (-1.75, 1.75, .3, .6, .2, 2., .08)), 3); fallen(b, bv, ((-1.45, -.45, 1.3, 1.2), (.2, 1.72, 1.4, .2), (1.62, .1, 1.1, 1.9)), 5, .085)
    mats(b, bv, ((-1.45, -1.55, .95, .7, .5, 1), (1.45, 1.35, .9, .7, -.8, 1), (-.25, -1.72, .8, .55, .1, 1), (.35, 1.50, .7, .5, .4, 0), (-1.70, .70, .7, .55, 1.4, 1)), 3); scat(b, bv, 34, 2.05, 5); clump(b, bv, -1.95, .2, 11, .8, 3); clump(b, bv, .5, 1.95, 9, .7, 5); return end(m, (-.4, .4, 1.4))
@rreg
def ny_house_ruin():
    m, b, bv = base('ny_house_ruin', .95, .95, .20, 4, 2.6); M = Matrix.Translation((-.08, .12, .14)) @ Euler((0, 0, D(-28))).to_matrix().to_4x4()
    for i, (x, q1) in enumerate(((-.62, 2.5), (-.1, 1.5), (.55, .9))): b.add(tilt(tube([(x+.05*k, .58*C(q)*(1-.05*k), 1.05*max(0, S(q))**.85) for k, q in enumerate(np.linspace(.02, q1, 6))], [.075, .07, .07, .06, .055, .04], 7, 1), M), CLOTH if i % 2 else WOOD)
    gh = rng_(5); P = np.array([[(x+(gh.uniform(-.10, .10) if jx in (0, 6) else 0), .60*C(q), max(.05, .62*S(q)**.8*(1-.35*abs(x))+.06*S(x*9+q*5)+(.035 if i % 2 else -.012))) for i, q in enumerate(np.linspace(.1, PI-.1, 31))] for jx, x in enumerate(np.linspace(-.70, .45, 7))]); b.add(tilt(upright(grid(P, False)), M), CLOTH, 0, 0, .95)
    mats(b, bv, ((.42, -.52, .62, .5, .4, 1), (-.60, .55, .5, .4, 1.2, 1)), 3); posts(b, ((.72, .58, .15, .55, .15, .8, .055),), 2); pudd(b, bv, ((-.45, -.62, .24),), 4); scat(b, bv, 16, .8, 5); clump(b, bv, -.72, .30, 7, .6, 3); return end(m, (0, 0, .7))
@rreg
def ny_depot_ruin():
    m, b, bv = base('ny_depot_ruin', 1.42, 1.42, .26, 6, 3.2, ((-.2, .2, .62, .55),)); cx, cy = -.2, .2
    posts(b, tuple((cx+1.12*C(a), cy+1.12*S(a), .15, h, .12, a+.5, .07) for a, h in ((.6, .5), (1.2, .8), (1.75, .45), (2.4, .7), (3.1, .55), (3.7, .75), (4.3, .35), (5.6, .4))), 3); fallen(b, bv, ((.62, -.95, 1.25, -.6), (-.85, -.9, .9, .3), (1.0, .45, .9, 1.4)), 5, .06); mats(b, bv, ((-.55, .62, 1.1, .8, .4, 1), (.62, -.45, .6, .5, -.7, 1)), 3); pudd(b, bv, ((.98, -.35, .26), (-.35, -1.05, .28)), 4); scat(b, bv, 30, 1.2, 5); b.add(xf(slab_wood(1.1, .5, 0, (0, 0), 3, 5), (.80, -.80, .34), (.12, .18, -.75)), WOOD); return end(m, (cx, cy, .9))
@rreg
def ny_barracks_ruin():
    m, b, bv = base('ny_barracks_ruin', 1.92, 1.42, .24, 7, 3.6)
    posts(b, ((-1.62, 1.10, .15, .95, .2, 2., .085), (-.10, 1.12, .15, .55, .2, 1.4, .085), (1.42, 1.1, .15, 1.2, .25, .6, .085), (-1.62, .05, .15, .6, .3, 3.6, .085), (1.42, .02, .15, .8, .3, 5.2, .085)), 3); pos = lambda u, v: (lerp(-1.35, 1.05, v), lerp(.02, 1.15, u), .82-.50*u+.16*S(v*6)-.30*v*(1-u)); thatch(b, pos, 3, 26, .09, 3); fallen(b, bv, ((.2, .30, 2.6, .12), (.2, -.62, 2.9, -.05)), 5, .075)
    for i, (x, y, rz, tip) in enumerate(((-1.35, -.75, .5, 1.3), (-.65, -.95, 2., 1.45), (.10, -.80, -.6, .5), (.85, -.98, 1.2, 1.4), (1.45, -.55, 3., .3))): q = xf(person(.92, 60+i, ('down', 'reach', 'none', 'down', 'one')[i], .1, tris=460), (x, y, .24+.10*S(tip)), (0, tip, rz)); b.add(q, (MAIN, SECOND, CLAY, MAIN, SECOND)[i])
    mats(b, bv, ((-.95, .15, .9, .6, .2, 1), (1.45, -1.05, .7, .5, .3, 1), (.05, -1.18, .6, .4, 0, 1)), 3); pudd(b, bv, ((.62, -.30, .28), (-1.55, -.2, .22)), 4); scat(b, bv, 22, 1.6, 5, .75); return end(m, (0, .3, .8))
@rreg
def ny_works_ruin():
    m, b, bv = base('ny_works_ruin', 1.92, 1.92, .26, 8, 3.6); A, B = (-.72, .74), (.70, -.66)
    for (x, y), r, n, sd in ((A, .98, 4, 3), (B, .92, 3, 5)): b.add(coilwall(loop(r, r*.96, 2.2, x, y, seed=sd), n, .13, segs=48, seed=sd, z0=.10, slump=lambda s, sd=sd: .22+.70*max(0, S(TAU*s+sd))+.10*S(TAU*s*5)), MAIN); pond(b, loop(r*.95, r*.91, 2.2, x, y, seed=sd), .34, 0, SECOND, 32, seed=sd, c=(x, y))
    TM = Matrix.Translation((A[0], A[1], .24)) @ Euler((.25, -.05, D(-68))).to_matrix().to_4x4(); q = tilt(toad_back(), TM); b.add(q, dry(q, .0, .8, 2.2, 3, .5), 0, .05); _, cl = crab_back(); b.add(tilt(cl, Matrix.Translation((B[0]+.2, B[1]+.9, .10)) @ Euler((1.2, .2, .5)).to_matrix().to_4x4()), CLAY, 0, .05)
    posts(b, ((1.05, 1.60, .15, 1.15, .4, 2.6, .085), (-.05, 1.72, .15, .6, .2, 1., .085), (1.72, .45, .15, .55, .2, .3, .055), (-1.65, -1.62, .15, .9, .25, 3.9, .06)), 3); fallen(b, bv, ((1.25, 1.0, 2.0, 1.0), (-.95, -.85, 1.5, .4)), 5, .08); mats(b, bv, ((1.35, 1.15, .95, .8, .5, 1), (-1.25, -1.35, .7, .5, .6, 1)), 3); pudd(b, bv, ((-.35, -1.35, .28),), 4); scat(b, bv, 26, 1.7, 5); return end(m, (0, 0, .7))
@rreg
def ny_lab_ruin():
    m, b, bv = base('ny_lab_ruin', 1.42, 1.42, .24, 9, 2.8); cx, cy = -.22, .26; g = rng_(4)
    sl = lambda s: .20+.75*max(0, S(TAU*s-.6))+.08*S(TAU*s*5); lp = loop(1.02, 1.02, 2, cx, cy, wob=.02, seed=4); b.add(coilwall(lp, 5, .135, segs=48, seed=4, z0=.14, slump=sl), MAIN); O = {}
    for r_ in range(5):
        for i in range(24):
            s = (i+.5*(r_ % 2))/24; z = .22+.21*r_
            if z > .14+5*.236*sl(s)-.10: continue
            x, y = lp(s); d = Vector((x-cx, y-cy, 0)).normalized(); O.setdefault(IRON if r_ == 1 and i % 2 else SECOND, []).append(rot_shell(.13*g.uniform(.85, 1.1), (x+d.x*.20, y+d.y*.20, z), (d.x, d.y, .12)))
    for k, v in O.items(): b.add(join(v), k, 0, .05, 1.12)
    hp = heap(.62, [(1.0, 0), (.9, .12), (.6, .26), (.2, .34)], 26, 5, .04, 13, .05, loc=(cx+.05, cy, .20)); b.add(hp, dry(hp, .2, .6, 2, 3, .4), 0, .04); mats(b, bvh_of([hp]), ((cx-.05, cy+.05, .75, .55, .4, 1),), 3); mats(b, bv, ((.72, -.92, .7, .5, -.5, 1),), 7); posts(b, ((.62, -.62, .15, .75, .25, 5.4, .06), (cx+.6, cy+.6, .4, .8, .25, .7, .055)), 3); fallen(b, bv, ((.45, -1.1, 1.1, .3),), 5, .055); scat(b, bv, 40, 1.25, 5); pudd(b, bv, ((-.75, -.95, .24),), 3); return end(m, (cx, cy, .8))
@rreg
def ny_tower_ruin():
    m, b, bv = base('ny_tower_ruin', .94, .94, .22, 10, 3.0, ((0, 0, .42, .30),))
    posts(b, tuple((.40*C(a), .40*S(a), .35, h, .20, a+.4, .10) for a, h in ((.3, .95), (1.4, 1.35), (2.4, .7), (3.5, 1.15), (4.7, .5))), 3); b.add(tube([(.44*C(a), .44*S(a), .85+.03*a) for a in np.linspace(0, 5.2, 14)], .04, 5, 1), CLOTH); fallen(b, bv, ((-.45, -.70, 1.2, .3), (.75, .35, 1.1, 1.8)), 5, .08)
    HM = Matrix.Translation((.42, -.52, .26)) @ Euler((-.9, .35, D(-20))).to_matrix().to_4x4() @ Matrix.Scale(.92, 4); q, lip, gul, X = frog_head(); q = tilt(q, HM); b.add(q, dry(q, .0, .7, 2.4, 3, .5), 0, .03); b.add(tilt(lip, HM), CLAY); b.add(tilt(upright(gul), HM), IRON, 0, .2, .35); [b.add(tilt(ball(.12, (.06, sg*.39, .90), n=9), HM), SECOND) for sg in (-1, 1)]
    mats(b, bv, ((-.52, .45, .62, .45, .7, 1), (-.35, -.35, .5, .4, .2, 1)), 3); scat(b, bv, 12, .8, 5); return end(m, (0, 0, 1.2))
@rreg
def ny_age2a_ruin():
    m, b, bv = base('ny_age2a_ruin', 1.95, 1.95, .28, 11, 3.4, ((-.7, .7, .7, .50),))
    b.add(coilwall(loop(1.62, 1.62, 3, 0, 0, seed=3), 2, .15, segs=58, seed=3, z0=.14, slump=lambda s: .25+.7*max(0, S(TAU*s*2+2))), MAIN); b.add(coilwall(loop(1.12, 1.05, 2.2, -.42, .40, .0, .08, 6), 3, .13, segs=46, seed=5, z0=.22, slump=lambda s: .18+.75*max(0, S(TAU*s-.8))), MAIN); pudd(b, bv, ((.75, -.75, .62), (-.95, -1.05, .40), (1.25, .65, .34)), 2); g = rng_(2)
    for i, (x, y) in enumerate(((.5, -1.35), (1.45, -.25), (-1.45, -.6), (.2, .2))): q = lathe([(.27, .05), (.2, .03), (.12, -.01), (0, -.03)], 12, 1, wobble=.06, seed=i); b.add(xf(q, (x, y, down(bv, x, y, 9, .2)+.06), (g.uniform(-.4, .4), g.uniform(-.4, .4), i)), CLOTH, 1. if i != 3 else 0.)
    b.add(xf(person(1.0, 61, 'reach', .16), (-.55, .55, .55), (0, 1.1, D(-60))), MAIN); posts(b, ((-1.65, 1.6, .15, .9, .25, 2.4, .06), (1.6, 1.5, .15, .6, .2, .8, .07)), 3); mats(b, bv, ((-1.5, 1.05, .7, .5, .5, 1), (1.25, 1.35, .7, .5, -.4, 1)), 3); clump(b, bv, -1.1, 1.35, 13, .9, 3); clump(b, bv, 1.55, 1.1, 9, .7, 5); scat(b, bv, 24, 1.7, 5); return end(m, (-.4, .4, .9))
@rreg
def ny_age2b_ruin():
    m, b, bv = base('ny_age2b_ruin', 1.95, 1.95, .26, 12, 3.2); M = Matrix.Translation((-.34, .42, 0)) @ Euler((0, 0, D(-55))).to_matrix().to_4x4()
    q = clay([lathe([(1.30, 0), (1.22, .35), (.98, .75), (.60, 1.0), (0, 1.08)], 22, 2, wobble=.08, seed=4), ball(.42, (.85, .7, .30), n=10), ball(.38, (.9, -.75, .25), n=10)], .08, 5, 2200, 5, .08, 1.2, .3, .05)
    for v in q.vertices: k = math.exp(-((v.co.y/.42)**2))*(v.co.x > .1); v.co.z *= 1-.62*k*min(1, max(0, v.co.x)/.5)
    q = tilt(q, M); b.add(q, dry(q, .0, .8, 1.5, 6, .5), 0, .04); bh = bvh_of([q]); pp = [tuple((M @ Vector((x, y, z)))) for x, y, z in ((1.42, 1.0, .1), (1.42, -1.0, .1))]; posts(b, ((pp[0][0], pp[0][1], .15, 1.35, .3, .6, .12), (pp[1][0], pp[1][1], .15, .7, .25, 4., .12)), 3); b.add(tilt(drift([(1.55, -.95, .75), (1.62, .2, .55), (1.5, 1.2, .25)], .12, 5), M), WOOD)
    [b.add(tilt(xf(slab((.06, .25, .9), .012), (1.35+.12*i, -.5+.35*i, .30), (.5-.4*i, 1.0+.2*i, .3*i)), M), WOOD) for i in range(4)]; w = M @ Vector((1.95, 0, 0)); pudd(b, bv, ((w.x, w.y, .55), (-1.25, -.95, .30)), 2); mats(b, bh, ((-.75, .75, 1.1, .75, .5, 1), (.10, .85, .7, .5, -.3, 1)), 3); mats(b, bv, ((1.5, .9, .7, .5, .9, 1),), 8); scat(b, bv, 26, 1.7, 5); clump(b, bv, -1.6, 1.4, 11, .9, 3); return end(m, (-.3, .4, 1.2))
@rreg
def ny_age3a_ruin():
    m, b, bv = base('ny_age3a_ruin', 1.95, 1.95, .30, 13, 3.4, ((-.45, .45, .85, .45),))
    b.add(coilwall(lambda s: (-.26+R3b(TAU*s)*.9*C(TAU*s), .28+R3b(TAU*s)*.9*S(TAU*s)), 2, .14, segs=54, seed=5, z0=.22, slump=lambda s: .2+.75*max(0, S(TAU*s*2+1))), MAIN); HM = Matrix.Translation((-.95, .15, .52)) @ Euler((.2, 1.32, D(-32))).to_matrix().to_4x4() @ Matrix.Scale(1.12, 4) @ Matrix.Translation((0, 0, -.35)); q = tilt(hand(1.9, 3, .75, 2000), HM); b.add(q, dry(q, .25, .75, 1.6, 4, .4), 0, .0)
    b.add(tube([tuple(HM @ Vector((.33*C(a), .33*S(a), .60))) for a in np.linspace(0, TAU, 14)], .07, 6, 1), CLOTH, 1.); q = tilt(face(.48, 3), Matrix.Translation((1.05, -1.05, .34)) @ Euler((.35, .2, 2.4)).to_matrix().to_4x4()); b.add(q, SECOND, 0, .0); q = tilt(face(.42, 5), Matrix.Translation((.75, 1.15, .28)) @ Euler((-.5, .2, .8)).to_matrix().to_4x4()); b.add(q, SECOND, 0, .02)
    b.add(xf(hand(.75, 8, .7, 700), (-1.25, -1.25, .15), (.3, .3, -1.8)), MAIN); pudd(b, bv, ((.10, -1.45, .36), (1.45, .15, .34)), 2); mats(b, bv, ((-.25, 1.15, .9, .6, .3, 1), (-1.45, -.55, .7, .5, 1.2, 1), (1.55, .75, .55, .4, .2, 0)), 3); posts(b, ((1.7, 1.45, .15, .6, .2, .6, .07), (-1.72, 1.2, .15, .8, .3, 2.8, .07)), 3); clump(b, bv, -1.45, 1.55, 11, .9, 3); scat(b, bv, 24, 1.7, 5); return end(m, (-.4, .4, 1.))
@rreg
def ny_age3b_ruin():
    m, b, bv = base('ny_age3b_ruin', 1.95, 1.95, .30, 14, 3.6, ((0, 0, .75, -.24),))
    b.add(coilwall(loop(1.58, 1.58, 2.1, 0, 0, seed=3), 3, .17, segs=60, seed=3, z0=.12, slump=lambda s: .25+.70*max(0, S(TAU*s*2-.5))*(.7+.3*S(TAU*s*7))), MAIN); N = 100; P = []
    for j in range(9): t = .14**(j/8); r = 1.40*t; P.append([(r*C(a-1.8*math.log(t+.05)), r*S(a-1.8*math.log(t+.05)), .30-.12*(1-t)+(.5+.5*S(5*a))**1.6*.10*min(1, (1-t)*4+.1)) for a in np.linspace(0, TAU, 60, endpoint=False)])
    q = upright(grid(np.array(P), True)); b.add(q, lambda c: clip01((.36-(c.z-(.30-.12*(1-math.hypot(c.x, c.y)/1.4)))*10)*6+.5), 0, .24, 1.1); b.add(lathe([(.24, .22), (0, .225)], 16, 1), IRON, 0, .2, .1)
    posts(b, ((1.5, -1.5, .15, .95, .30, 5.6, .19), (1.5, 1.5, .15, 1.75, .35, .8, .19), (-1.5, 1.5, .15, 1.2, .45, 2.2, .20), (-1.5, -1.5, .15, .6, .25, 3.9, .19)), 3); b.add(drift([(-1.75, -.55, .62), (-.4, .25, .55), (.75, .95, .62)], .16, 5, 8), WOOD); b.add(drift([(.85, -1.72, .45), (1.72, -.55, .62)], .12, 7, 8), WOOD); mats(b, bvh_of([q]), ((-.55, -.75, .9, .6, .4, 1),), 3); mats(b, bv, ((1.72, .55, .6, .5, .2, 1), (-1.72, .75, .55, .5, .2, 1), (0, 1.75, .8, .4, 0, 1)), 5); scat(b, bv, 28, 1.75, 5); return end(m, (0, 0, .6))
@rreg
def ny_pool_ruin():
    m, b, bv = base('ny_pool_ruin', .95, .95, .20, 15, 2.8); b.add(coilwall(loop(.70, .62, 2.1, .02, -.02, .4, .07, 3), 2, .10, segs=40, seed=3, z0=.10, slump=lambda s: .2+.7*max(0, S(TAU*s*2+1))), MAIN); pudd(b, bv, ((.05, -.15, .32),), 3); b.add(xf(lathe([(.18, -.08), (.2, .05), (.18, .095), (0, .115)], 10, 1, wobble=.09), (-.45, .35, .22), (.18, .12, 0)), CLAY); fallen(b, bv, ((.55, .45, .9, 1.),), 5, .06); mats(b, bv, ((-.52, -.55, .55, .4, .6, 1),), 3); clump(b, bv, .45, .5, 9, .7, 3); scat(b, bv, 12, .75, 5); return end(m, (0, 0, .35))
@rreg
def ny_burrow_ruin():
    m, b, bv = base('ny_burrow_ruin', .95, .95, .22, 16, 2.8, ((-.1, .1, .45, .34),)); b.add(coilwall(loop(.40, .36, 2, .02, -.05, .3, .07, 4), 2, .12, segs=34, seed=4, z0=.32, slump=lambda s: .25+.7*max(0, S(TAU*s+1))), MAIN); b.add(lathe([(.34, .52), (0, .47)][::-1], 16, 1), IRON, 0, .2, .15) if 0 else pond(b, loop(.36, .32, 2, .02, -.05, .3, .07, 4), .53, 0, SECOND, 20, (0, .6, 1.), 3, (.02, -.05))
    posts(b, ((-.62, .60, .15, .85, .3, 2.6, .045), (.62, .66, .15, .5, .2, .8, .05)), 3); fallen(b, bv, ((.55, -.62, .9, .4),), 5, .05); mats(b, bv, ((-.55, -.35, .6, .45, .9, 1), (.55, .30, .45, .4, .3, 1)), 3); clump(b, bv, .35, .72, 8, .6, 3); scat(b, bv, 14, .75, 5); return end(m, (0, 0, .7))
