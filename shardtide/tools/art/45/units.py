"""45 号：柴工 js_worker、盾罐 js_jar、抛炭手 js_ember、瓦弩手 js_tile
python units.py <id|all> [export] [near] [act] [game]"""
from base import *
def rotz(a): return Matrix.Rotation(a, 4, 'Z')
def add_held(part, rig, key, geos):
    M = hold(rig.base[key])
    for g in geos: part.add(tf(g[0], M), *g[1:])
def zband(a, b, w=.015): return lambda c: max(0., min(1., (c.z-a)/w+.5, (b-c.z)/w+.5))
def rband(a, b): return lambda c: 1. if a <= math.hypot(c.x, c.y) <= b else 0.
def lump(r, seed=0, k=.28, segs=2):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=segs, radius=r)
    for v in b.verts: v.co *= 1+k*noise.noise(v.co*(1.9/r)+Vector((seed*7.3, seed*1.7, 0)))
    m = bpy.data.meshes.new('l'); b.to_mesh(m); b.free(); return m
def htile(w0, w1, L, d=.05, n=4, t=.014):
    """筒瓦：半圆筒的一片，局部 Z 是长向，外凸朝 +X，下端 z=0。"""
    V, F = [], []
    for z, w, dd in ((0, w0, d), (L, w1, d*.8)):
        for k, off in ((0, 0), (1, t)):
            for i in range(n+1):
                a = -PI/2+PI*i/n; V.append((max(-.02, (dd-off)*cos(a)), (w-off)*sin(a), z))
    m = n+1; o0, i0, o1, i1 = 0, m, 2*m, 3*m
    for i in range(n): F += [(o0+i, o0+i+1, o1+i+1, o1+i), (i0+i+1, i0+i, i1+i, i1+i+1), (o0+i+1, o0+i, i0+i, i0+i+1), (o1+i, o1+i+1, i1+i+1, i1+i)]
    F += [(o0, o1, i1, i0), (o0+n, i0+n, i1+n, o1+n)]; return mesh(V, F)
def eave(r=.1, t=.03):
    """瓦当：圆面、凸边、中心乳钉，朝 +Z。"""
    return lathe([(0, -t), (r*.92, -t), (r, -t*.5), (r, t*.45), (r*.86, t*.5), (r*.78, 0), (r*.36, 0), (r*.30, t*.55), (0, t*.7)], segs=14, sub=1)
def visor(r, z, h, half=.62):
    """口沿与盖之间的暗缝，算作面孔。"""
    return lathe([(r-.03, z-h/2), (r, z-h/2), (r+.002, z), (r, z+h/2), (r-.03, z+h/2)], segs=8, sub=1, arc=(-half, half))
def eave_s(r=.05, t=.02):
    return lathe([(r, -t), (r, t*.5), (r*.72, t*.5), (r*.62, -.0), (0, t*.2)], segs=8, sub=1)
def pulse(ph, c=0., k=2): return cos(2*PI*(ph*k-c))

# ================================================================ 盾罐
def js_jar():
    m = UModel('js_jar')
    rig = Rig(hip=(0, .15, .50), thigh=.255, shin=.235, ank=.09, sh=(0, .425, 1.05), up=.255, fore=.265, neck=(0, 0, 1.33), kneeout=.4, held={'L': 'V', 'R': 'W'},
        base=dict(fL=(.11, .17, 0, 0, .22), fR=(-.09, -.19, 0, 0, -.38), w=(.24, -.56, .80, .10, .0, .50, 0, 0), v=(.44, .21, .90, .16, 0, 1.33, 0, -.07), gpL=(0, 0, -.07), eL=(-.5, .8, -.5), eR=(-.55, -.6, -.6)))
    b = m.part('body', (0, 0, .5)); h = m.part('head', (0, 0, 1.33))
    throw(b, [(.0, .42), (.20, .41), (.245, .425), (.25, .47), (.235, .50), (.30, .56), (.395, .70), (.452, .88), (.452, 1.01), (.40, 1.14), (.30, 1.235), (.255, 1.27), (.262, 1.31), (.312, 1.345), (.318, 1.365), (.30, 1.38), (.255, 1.36), (.235, 1.30), (.0, 1.26)], 26, grooves=(.64, .70, .76), gd=.009, seed=3, wobble=.016, flow=('z', .845, 1, .10, 4, .05, 0), bands=[('z', 1.03, 1.155, 1)])
    b.add(thumb_band(.450, .985, .055, .030, 13, seed=2), MAIN)
    b.add(thumb_band(.322, .585, .045, .022, 9, slope=.7, seed=5), CLAY)
    for sg in (1, -1):   # 双耳压在肩上，成了护肩
        b.add(tube([(-.02, sg*.33, 1.20), (.0, sg*.45, 1.285), (.02, sg*.545, 1.25), (.02, sg*.565, 1.13), (.0, sg*.50, 1.02)], [.05, .046, .050, .046, .05], segs=6, sub=2, flat=.55), MAIN)
        for k in (-1, 1): b.add(xf(lump(.024, k+3, .1, 1), (.05*k, sg*.565, 1.19)), CLAY)
    h.add(lathe([(.0, 1.28), (.20, 1.28), (.215, 1.36), (.215, 1.46), (.0, 1.47)], segs=16, sub=1), CLAY); h.add(visor(.219, 1.415, .042, .75), IRON)
    throw(h, [(.0, 1.445), (.27, 1.45), (.325, 1.435), (.345, 1.45), (.338, 1.48), (.30, 1.51), (.21, 1.575), (.105, 1.615), (.062, 1.635), (.058, 1.66), (.092, 1.70), (.090, 1.735), (.050, 1.765), (.0, 1.77)], 22, seed=5, flow=('r', .305, -1, .022, 2), bands=[('r', .245, .115, -1)])
    limbs(m, rig, arm=(.088, .070), leg=(.112, .092), hand=(.066, .125),
        cuff=[(.052, .0), (.078, .02), (.072, .10), (.092, .20), (.100, .222), (.074, .23)], greave=[(.070, .0), (.098, .025), (.088, .11), (.104, .185), (.112, .205), (.080, .21)], foot=shoe(.33, .20, .13, .11))
    s = m.part('shield'); M = hold(rig.base['v'])
    throw(s, [(.0, -.018), (.30, -.022), (.415, -.05), (.440, -.045), (.448, -.02), (.435, .004), (.38, .022), (.25, .062), (.125, .098), (.062, .110), (.055, .135), (.098, .172), (.096, .200), (.05, .222), (.0, .224)], 26, seed=9, wobble=.01, flow=('r', .20, -1, .05, 6, .02, 0), bands=[('r', .372, .285, -1)], M=M)
    s.add(tf(thumb_band(.405, -.004, .034, .02, 13, seed=1), M), CLAY); s.add(tf(tube([(-.13, 0, -.02), (-.09, 0, -.075), (.09, 0, -.075), (.13, 0, -.02)], .024, segs=5, sub=1), M), WOOD)
    w = m.part('pestle'); add_held(w, rig, 'w', [
        (pot([(.0, -.175), (.045, -.17), (.058, -.14), (.034, -.095), (.030, .0), (.032, .12), (.046, .21), (.082, .31), (.106, .42), (.110, .52), (.092, .60), (.05, .635), (.0, .64)], segs=12, sub=2, seed=2, tol=.007), MAIN),
        (lathe([(.100, .355), (.110, .36), (.115, .385), (.110, .41), (.104, .415)], segs=12, sub=1), IRON), (lathe([(.106, .53), (.115, .535), (.112, .565), (.098, .575)], segs=12, sub=1), IRON), (lathe([(.036, -.07), (.043, -.06), (.043, .06), (.036, .07)], segs=8, sub=1), CLOTH)])
    def extra(S, J, W, R): W['shield'] = J['V'] @ R['V'].inverted(); W['pestle'] = J['W'] @ R['W'].inverted()
    rig.extra = extra; B = rig.base; st = rig.st
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0, tw=0): return B['w']+np.array([x, y, z, yw, ro, pi, tw, 0])
    def vd(x=0, y=0, z=0, yw=0, ro=0, pi=0, tw=0): return B['v']+np.array([x, y, z, yw, ro, pi, tw, 0])
    def idle(t):
        a = 2*PI*t/3.; k = bell(t, 1.95, .55); return st(b=(0, .014*sin(a), -.010-.010*cos(a)), br=(-.02*sin(a), .025+.012*cos(a), .02*sin(a)), h=(.03*sin(a), -.02, -.05*sin(a)+.38*bell(t, .75, .6)-.22*k), v=vd(0, 0, .012*cos(a-.7)+.035*k, .05*k, 0, -.05*k), w=vd()*0+wd(0, 0, .010*cos(a-.9), 0, 0, .05*sin(a)+.16*k))
    def wf(S, ph, c):
        S['v'] = vd(.01, 0, .02+.02*pulse(ph, .35), .06*cos(c), 0, .08+.05*pulse(ph, .45)); S['w'] = wd(-.10*cos(c), 0, .03+.02*pulse(ph, .3), 0, 0, -.18-.22*cos(c))
    K = [(0, 'lin', st()),
        (.12, 'io', st(b=(-.05, -.02, -.02), br=(.04, -.10, -.46), h=(0, .06, .38), w=(-.02, -.60, 1.20, -.15, -.18, -.95, 0, 0), v=vd(.05, -.03, .05, .34, 0, .05), fL=(.17, .17, .055, -.18, .15))),
        (.25, 'in', st(b=(.13, .02, -.055), br=(-.04, .24, .40), h=(0, -.16, -.32), w=(.40, -.28, .96, .0, .0, 1.62, 0, 0), v=vd(-.10, .11, -.07, .30, 0, -.10), fL=(.30, .18, 0, 0, .15), fR=(-.09, -.19, 0, .12, -.38), eR=(-.3, -.9, -.2))),
        (.36, 'out', st(b=(.15, .03, -.085), br=(-.05, .30, .52), h=(0, -.20, -.40), w=(.35, -.24, .80, .12, .0, 2.12, 0, 0), v=vd(-.12, .12, -.08, .34, 0, -.12), fL=(.30, .18, 0, 0, .15), fR=(-.09, -.19, .0, .20, -.38), eR=(-.3, -.9, -.2))),
        (.58, 'io', st(b=(.09, .02, -.05), br=(-.02, .16, .24), h=(0, -.10, -.18), w=(.33, -.44, .80, .10, 0, 1.25, 0, 0), v=vd(-.02, .02, .0, .1), fL=(.27, .18, 0, 0, .18))),
        (.76, 'io', st(b=(.03, 0, -.02), br=(0, .05, .06), h=(0, -.03, -.05), w=wd(.02, 0, 0, 0, 0, .10), fL=(.19, .175, .035, -.08, .2))), (1.0, 'back', st())]
    P = [(0, 'lin', st()), (.10, 'out', st(b=(-.02, 0, -.09), br=(0, .16, -.05), h=(0, -.05, .05), v=vd(.05, -.10, .20, -.12, 0, .12), w=wd(-.10, .02, -.02, 0, 0, -.35))),
        (.17, 'in', st(b=(-.10, 0, -.13), br=(.02, .06, -.02), h=(0, .10, .02), v=vd(-.04, -.10, .16, -.12, .06, -.10), w=wd(-.12, .02, -.04, 0, 0, -.5))), (.32, 'out', st(b=(-.03, 0, -.08), br=(0, .13, -.04), h=(0, -.04, .04), v=vd(.03, -.08, .17, -.10, 0, .08), w=wd(-.10, .02, -.02, 0, 0, -.3))), (.6, 'io', st())]
    add_clip(m, rig, 'idle', 3., idle, True); add_clip(m, rig, 'walk', .6, gait(rig, 3.0, .6, duty=.40, lift=.12, toe=.20, heel=.10, track=.15, yawf=.16, drop=.05, bob=.03, sway=.035, roll=.075, yaw=.12, lean=.10, fn=wf), True)
    add_clip(m, rig, 'attack', 1.0, Track(K, 1.0), False, {'hit': .25}); add_clip(m, rig, 'block', .6, Track(P, .6), False, {'impact': .1}); return m, rig, 3.0

# ================================================================ 柴工
def js_worker():
    m = UModel('js_worker'); m.k = 1.12
    rig = Rig(hip=(0, .115, .485), thigh=.235, shin=.225, ank=.085, sh=(0, .305, .99), up=.225, fore=.235, neck=(0, 0, 1.12), kneeout=.3, held={'L': 'W', 'R': 'W'},
        base=dict(fL=(.08, .13, 0, 0, .25), fR=(-.05, -.14, 0, 0, -.30), w=(.27, -.40, .80, .1, .06, .10, 0, 0), gL=0., hL=(.245, .20, .93), eL=(-.35, .9, -.45), eR=(-.5, -.75, -.5), ld=0.))
    b = m.part('body', (0, 0, .48)); h = m.part('head', (0, 0, 1.12))
    throw(b, [(.0, .405), (.155, .40), (.185, .41), (.188, .445), (.178, .47), (.235, .52), (.31, .64), (.342, .77), (.325, .90), (.255, 1.01), (.185, 1.06), (.172, 1.085), (.20, 1.115), (.212, 1.13), (.195, 1.142), (.15, 1.12), (.0, 1.09)], 22, grooves=(.555, .605, .655), gd=.009, seed=7, wobble=.020, flow=('z', .905, 1, .10, 9, .05, -.03))
    b.add(thumb_band(.34, .765, .05, .026, 13, seed=4), MAIN)
    # 背绳：队伍色布带绕肩
    for sg in (1, -1): b.add(tube([(-.30, sg*.15, .98), (-.12, sg*.20, 1.075), (.10, sg*.205, 1.06), (.27, sg*.17, .94), (.335, sg*.13, .78), (.30, sg*.10, .60)], [.045, .052, .052, .050, .046, .042], segs=5, sub=2, flat=.28), CLOTH, 0.)
    b.add(lathe([(.338, .705), (.352, .71), (.354, .735), (.340, .74)], segs=20, sub=1), CLOTH)
    # 头：捏成的小圆罐，裹着窑工的头巾
    h.add(pot([(.0, 1.08), (.10, 1.09), (.135, 1.13), (.160, 1.20), (.162, 1.28), (.13, 1.36), (.0, 1.40)], segs=18, sub=2, seed=3), CLAY); h.add(visor(.163, 1.235, .034, .6), IRON)
    h.add(pot([(.158, 1.265), (.182, 1.27), (.192, 1.30), (.182, 1.335), (.172, 1.345), (.178, 1.375), (.155, 1.42), (.10, 1.455), (.0, 1.465)], segs=20, sub=2, seed=12, wobble=.035), CLOTH, 1.)
    h.add(xf(lump(.050, 5, .3, 1), (-.185, .02, 1.33)), CLOTH, 1.)
    for y, z in ((.05, 1.16), (-.03, 1.13)): h.add(tube([(-.17, .02, 1.33), (-.25, .02+y*.6, 1.28), (-.285, .02+y, z)], [.026, .042, .030], segs=6, sub=2, flat=.25), CLOTH, 1.)
    limbs(m, rig, arm=(.064, .054), leg=(.082, .068), hand=(.050, .10), cuff=[(.042, .0), (.060, .02), (.054, .09), (.068, .175), (.074, .195), (.056, .20)], greave=[(.052, .0), (.074, .025), (.066, .10), (.078, .175), (.084, .195), (.060, .20)], foot=shoe(.26, .155, .105, .09))
    # 柴捆：斜背在后，粗细不一，断口发白
    bd = m.part('bundle', (-.33, 0, .95)); rng = np.random.default_rng(11); M = Matrix.Translation((-.41, 0, .985)) @ Matrix.Rotation(-.62, 4, 'X')
    spots = [(-.02, 0), (.085, .015), (-.10, .03), (.035, .095), (-.055, .105), (.03, -.095), (-.075, -.085), (.125, -.075), (.0, .185), (.10, .125), (-.13, -.02)]
    for i, (x, z) in enumerate(spots):
        r = rng.uniform(.036, .054); L0 = -rng.uniform(.40, .54); L1 = rng.uniform(.40, .56); bx = rng.uniform(-.03, .03); bz = rng.uniform(-.03, .03)
        bd.add(tf(tube([(x+bx, L0, z+bz), (x, 0, z), (x-bx, L1, z+bz*.5)], [r*.9, r, r*.82], segs=6, sub=2), M), WOOD)
        for yy, sx in ((L0-.004, 1), (L1+.004, -1)): bd.add(tf(tube([(x+bx*sx, yy-.006*sx, z+bz*(1 if sx > 0 else .5)), (x+bx*sx, yy+.004*sx, z+bz*(1 if sx > 0 else .5))], r*.66, segs=6, sub=1), M), CLOTH)
    for yy in (-.20, .20): bd.add(tf(xf(lathe([(.165, -.022), (.190, -.018), (.194, .0), (.190, .018), (.165, .022)], segs=14, sub=1, squash=1.12), (0, yy, .035), (PI/2, 0, 0)), M), CLOTH, 1.)
    for sg in (1, -1): bd.add(tube([(-.30, sg*.16, 1.12), (-.315, sg*.16, .85), (-.24, sg*.15, .58)], .020, segs=6, sub=2), WOOD)
    # 镐锄：一头阔刃，一头方锤
    tl = m.part('mattock'); add_held(tl, rig, 'w', [(tube([(0, 0, -.78), (.008, 0, -.4), (0, 0, 0), (0, 0, .36)], [.021, .023, .022, .026], segs=7, sub=2), WOOD),
        (slab((.10, .072, .085), .012, (0, 0, .30)), IRON), (loft([[(x, sy*w, .30+dz+sz*t) for sy, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for x, w, t, dz in ((.045, .030, .030, 0), (.13, .040, .020, -.004), (.23, .070, .011, -.028), (.29, .085, .004, -.058))]), IRON),
        (slab((.13, .064, .066), .012, (-.10, 0, .30)), IRON), (slab((.045, .088, .090), .012, (-.165, 0, .30)), IRON), (lathe([(.026, .20), (.034, .205), (.034, .245), (.026, .25)], segs=7, sub=1), CLOTH, 1.)])
    ld = m.part('load', (.36, 0, .80))   # 荆条托盘盛一堆湿泥
    ld.add(xf(lathe([(.0, -.035), (.15, -.035), (.205, .02), (.215, .055), (.20, .06), (.17, .03), (.0, .02)], segs=16, sub=1, squash=1.25), (.40, 0, .80)), WOOD)
    for i, (x, y, z, r) in enumerate(((.0, .02, .075, .115), (-.07, -.12, .06, .085), (.06, .13, .055, .085), (.07, -.07, .07, .075), (-.02, .05, .155, .075))): ld.add(xf(lump(r, i, .35, 2 if i in (0, 4) else 1), (.40+x, y, .80+z)), CLAY)
    def extra(S, J, W, R):
        l = S['lag']; pv = Vector((-.30, 0, .85)); W['bundle'] = J['B'] @ Matrix.Translation(pv) @ Euler((l[0], l[1], l[2])).to_matrix().to_4x4() @ Matrix.Translation(-pv); W['mattock'] = J['W'] @ R['W'].inverted()
        k = float(S['ld'][0]); k = 1. if k > .5 else .001; c = Vector((.40, 0, .80)) if k > .5 else Vector((0, 0, .75)); W['load'] = J['B'] @ Matrix.Translation(c) @ Matrix.Scale(k, 4) @ Matrix.Translation((-.40, 0, -.80))
    rig.extra = extra; B = rig.base; st = rig.st
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0): return B['w']+np.array([x, y, z, yw, ro, pi, 0, 0])
    def idle(t):
        a = 2*PI*t/3.2; k = bell(t, 1.0, .7); j = bell(t, 2.35, .45); return st(b=(0, .016*sin(a), -.008-.009*cos(a)+.018*j), br=(-.03*sin(a), .06+.012*cos(a)-.05*j, .03*sin(a)), h=(.03*sin(a), -.04+.16*j, .55*k-.10*sin(a)), hL=(.245+.0*k, .20, .93+.03*j), w=wd(0, 0, .0, 0, .02*sin(a), .02*sin(a)))
    def wf(S, ph, c): S['w'] = (.17-.12*cos(c), -.44, .80+.02*pulse(ph, .3), .05, .10, 1.05-.10*cos(c), 0, .10); S['w'] = np.array(S['w']); S['hL'] = np.array([.24, .20, .93+.012*pulse(ph, .3)])
    H = np.array([-.045, 0, .0])
    def cf(S, ph, c, z=None): z = .02*pulse(ph, .35) if z is None else z; S.update(ld=np.array([1.]), gR=np.array([0.]), gL=np.array([0.]), hL=np.array([.40, .235, .80+z*.3]), hR=np.array([.40, -.235, .80+z*.3]), eL=np.array([-.5, .8, -.6]), eR=np.array([-.5, -.8, -.6]), w=np.array([-.30, .12, .72, .0, -1.0, 0., 0, 0]))
    two = dict(gL=1., gR=1., eL=(-.2, .8, -.6), eR=(-.2, -.8, -.6)); up = dict(gpR=(0, 0, -.25), gpL=(0, 0, -.49)); FT = dict(fL=(.20, .15, 0, 0, .25), fR=(-.15, -.15, 0, 0, -.45))
    # 起镐：双手过顶，腰背先收后放
    def chop(T, th, tk, tw=0., hitz=.62, hp=2.05, rise=1.20, back=-.75, loop=True):
        r0 = st(b=(.0, 0, -.03), br=(0, .16, 0), h=(0, -.08, 0), w=(.27, -.02, .90, 0, 0, .95, tw, -.36), **two, **up, **FT)
        rs = st(b=(-.05, 0, -.01), br=(.02, -.15, -.22), h=(0, .06, .18), w=(.19, -.05, rise, .0, .12, back, tw, -.36), **two, **up, **FT)
        md = st(b=(.02, 0, -.02), br=(0, .06, -.05), h=(0, -.03, .05), w=(.27, -.03, rise-.04, 0, .05, .55, tw, -.36), **two, **up, **FT)
        ht = st(b=(.07, 0, -.10), br=(0, .42, .10), h=(0, -.20, -.08), w=(.25, -.10, hitz+.27, 0, 0, hp, tw, -.36), **two, **up, **FT)
        rb = st(b=(.06, 0, -.09), br=(0, .37, .08), h=(0, -.17, -.06), w=(.25, -.09, hitz+.32, 0, 0, hp-.16, tw, -.36), **two, **up, **FT)
        return r0, rs, md, ht, rb
    r0, rs, md, ht, rb = chop(1.2, .6, .2, hitz=.50, rise=1.13, back=-.60); pull = st(b=(.0, 0, -.07), br=(0, .28, 0), h=(0, -.14, 0), w=(.22, .0, .80, 0, 0, 1.75, 0, -.36), **two, **up, **FT)
    WK = [(0, 'lin', r0), (.38, 'io', rs), (.50, 'in', md), (.60, 'lin', ht), (.68, 'out', rb), (.80, 'io', ht), (1.02, 'io', pull), (1.2, 'io', r0)]
    r0, rs, md, ht, rb = chop(.8, .4, .2, PI, .80, 1.70, 1.14, -.25); BK = [(0, 'lin', r0), (.22, 'io', rs), (.32, 'in', md), (.40, 'lin', ht), (.48, 'out', rb), (.60, 'io', rb), (.8, 'io', r0)]
    r0, rs, md, ht, rb = chop(1., .2, .2, 0, .70, 1.80, 1.16, -.45); AK = [(0, 'lin', st()), (.11, 'io', rs), (.16, 'in', md), (.20, 'lin', ht), (.28, 'out', rb), (.50, 'io', r0), (.9, 'io', st())]
    add_clip(m, rig, 'idle', 3.2, idle, True); kw = dict(duty=.40, lift=.13, toe=.155, heel=.08, track=.12, yawf=.12, drop=.045, bob=.030, sway=.028, roll=.06, yaw=.12)
    add_clip(m, rig, 'walk', .5, gait(rig, 3.3/m.k, .5, lean=.16, fn=wf, **kw), True); add_clip(m, rig, 'carry', .5, gait(rig, 3.3/m.k, .5, lean=-.02, fn=cf, **{**kw, 'yaw': .06, 'drop': .06}), True)
    
    def ci(t): a = 2*PI*t/3.2; S = st(b=(0, .012*sin(a), -.03-.008*cos(a)), br=(-.02*sin(a), -.03+.012*cos(a), .02*sin(a)), h=(.02*sin(a), .02, .30*bell(t, 1.4, .7)-.08*sin(a))); cf(S, 0, 0, .010*cos(a-.7)); return S
    add_clip(m, rig, 'carry_idle', 3.2, ci, True)
    add_clip(m, rig, 'work', 1.2, Track(WK, 1.2, True), True, {'hit': .6}); add_clip(m, rig, 'build', .8, Track(BK, .8, True), True, {'hit': .4}); add_clip(m, rig, 'attack', .9, Track(AK, .9), False, {'hit': .2}); return m, rig, 3.3

# ================================================================ 抛炭手
def js_ember():
    m = UModel('js_ember'); LG = {'L': (.12, .20), 'R': (.12, -.20), 'M': (-.21, 0)}
    rig = Rig(hip=(0, .2, .56), thigh=.29, shin=.30, ank=.056, sh=(0, .375, .97), up=.26, fore=.27, neck=(0, 0, 1.10), legs=LG, poles={'L': (.8, .75, 0), 'R': (.8, -.75, 0), 'M': (-1, 0, 0)}, held={'R': 'W', 'L': 'W'},
        base=dict(fL=(.19, .29, 0, 0, 0), fR=(.19, -.29, 0, 0, 0), fM=(-.35, 0, 0, 0, 0), w=(.33, -.36, .90, .22, 0, .86, 0, 0), gL=0., gpR=(0, 0, 0), hL=(.24, .46, .70), eL=(-.5, .8, -.4), eR=(-.5, -.8, -.4), op=.0, coal=1.))
    b = m.part('body', (0, 0, .56)); h = m.part('head', (0, 0, 1.10))
    throw(b, [(.0, .475), (.17, .475), (.27, .51), (.335, .60), (.358, .72), (.348, .85), (.318, .95), (.322, 1.00), (.375, 1.045), (.385, 1.075), (.365, 1.09), (.325, 1.08), (.300, 1.02), (.295, .98)], 24, grooves=(.655,), seed=6, flow=('z', .745, 1, .06, 5, .03, .03), bands=[('z', .855, .975, 1)])
    b.add(thumb_band(.350, .825, .042, .024, 13, seed=8), CLAY)
    b.add(lathe([(.0, .99), (.30, .985)], segs=18, sub=1), EMBER)
    rng = np.random.default_rng(5)
    for i in range(9): a = 2*PI*i/9+.3; b.add(xf(lump(rng.uniform(.045, .065), i, .4, 1), (cos(a)*.245, sin(a)*.245, 1.0)), IRON if i % 3 == 0 else EMBER)
    for sg in (1, -1):    # 鼎的立耳，正好护住肩
        b.add(tube([(-.10, sg*.345, 1.05), (-.115, sg*.40, 1.19), (-.06, sg*.42, 1.27), (.06, sg*.42, 1.27), (.115, sg*.40, 1.19), (.10, sg*.345, 1.05)], .036, segs=6, sub=2), MAIN)
    # 火门：拱形泥条框，里头是炭火
    b.add(tube([(.335, -.10, .60), (.362, -.105, .70), (.352, -.07, .785), (.350, 0, .815), (.352, .07, .785), (.362, .105, .70), (.335, .10, .60)], .025, segs=6, sub=2), CLAY); b.add(tube([(.325, -.13, .595), (.36, 0, .59), (.325, .13, .595)], .026, segs=6, sub=2), CLAY)
    b.add(mesh([(.362, y, z) for y, z in ((-.085, .60), (.085, .60), (.098, .70), (.062, .775), (0, .80), (-.062, .775), (-.098, .70))], [tuple(range(7))]), EMBER)
    for y in (-.045, 0, .045): b.add(tube([(.372, y, .60), (.374, y, .79)], .009, segs=5, sub=1), IRON)
    # 头：博山炉盖，山峦三重，火光从山隙透出
    h.add(lathe([(.0, 1.02), (.15, 1.02), (.16, 1.12), (.17, 1.16), (.0, 1.17)], segs=14, sub=1), CLAY); h.add(pot([(.0, 1.145), (.235, 1.150), (.262, 1.165), (.262, 1.195), (.235, 1.21), (.0, 1.22)], segs=24, sub=1, seed=1), MAIN)
    h.add(lathe([(.205, 1.20), (.185, 1.33), (.125, 1.46), (.05, 1.58), (.0, 1.60)], segs=16, sub=1), EMBER)
    def peak(w, H, r, z, a, lean, seed):
        """一座山：叶形的厚瓦片，中脊凸起。"""
        n = 4; o = []; q = []
        for i in range(n):
            u = i/(n-1); ww = w*(1-u**1.7)+.004; zz = H*u
            o += [(0, -ww, zz), (.020*(1-u)+.012, -ww*.45, zz), (.045*(1-u)+.012, 0, zz), (.020*(1-u)+.012, ww*.45, zz), (0, ww, zz)]; q += [(-.022, 0, zz)]
        F = []
        for i in range(n-1):
            for j in range(4): F.append((i*5+j, i*5+j+1, (i+1)*5+j+1, (i+1)*5+j))
            F += [(i*5+4, 5*n+i, 5*n+i+1, (i+1)*5+4), (5*n+i, i*5, (i+1)*5, 5*n+i+1)]
        return tf(mesh(o+q, F), rotz(a) @ Matrix.Translation((r, 0, z)) @ Matrix.Rotation(-lean, 4, 'Y'))
    for i in range(8): a = 2*PI*(i+.5)/8; h.add(peak(.094, .215, .225, 1.185, a, .20, i), drip(1.33, .03, i, .03), 1.)
    for i in range(7): a = 2*PI*i/7; h.add(peak(.084, .215, .172, 1.325, a, .36, i), drip(1.47, .03, i, .03))
    for i in range(5): a = 2*PI*(i+.5)/5; h.add(peak(.066, .235, .092, 1.465, a, .30, i), SECOND)
    limbs3(m, rig, arm=(.062, .052), hand=(.052, .10), cuff=[(.042, .0), (.060, .02), (.054, .11), (.074, .215), (.082, .235), (.058, .24)])
    TA = m.part('tongA'); TB = m.part('tongB'); CO = m.part('coal'); M = hold(rig.base['w'])
    for p, s in ((TA, -1), (TB, 1)):   # 火钳：两条铁臂，在铆钉处交叉
        p.add(tf(tube([(0, s*.050, -.16), (0, s*.040, -.02), (0, s*.022, .12), (.0, 0, .20), (0, -s*.045, .32), (0, -s*.085, .46), (0, -s*.070, .56), (0, -s*.030, .60)], [.020, .019, .018, .022, .018, .017, .018, .022], segs=6, sub=2), M), IRON); p.add(tf(lathe([(0, -.022), (.030, -.02), (.030, .02), (0, .022)], segs=8, sub=1), M @ Matrix.Translation((s*.012, 0, .20)) @ Matrix.Rotation(PI/2, 4, 'Y')), IRON)
    TA.add(tf(lathe([(.026, -.06), (.034, -.05), (.034, .05), (.026, .06)], segs=7, sub=1), M @ Matrix.Translation((0, -.040, -.02))), CLOTH, 1.)
    CO.add(tf(lump(.082, 3, .45, 2), M @ Matrix.Translation((0, 0, .575))), EMBER)
    def extra(S, J, W, R):
        N = J['W']; I = R['W'].inverted(); rv = Vector((0, 0, .20)); o = float(S['op'][0]); k = float(S['coal'][0]); k = max(.001, k)
        for n, s in (('tongA', 1), ('tongB', -1)): W[n] = N @ Matrix.Translation(rv) @ Matrix.Rotation(-s*o/2, 4, 'X') @ Matrix.Translation(-rv) @ I
        c = Vector((0, 0, .575)); W['coal'] = N @ Matrix.Translation(c) @ Matrix.Scale(k, 4) @ Matrix.Translation(-c) @ I
    rig.extra = extra; B = rig.base; st = rig.st
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0): return B['w']+np.array([x, y, z, yw, ro, pi, 0, 0])
    def idle(t):
        a = 2*PI*t/2.8; k = bell(t, 1.9, .5); q = sin(2*PI*t/.35)*k; return st(b=(0, .012*sin(a), -.010-.010*cos(a)), br=(-.02*sin(a), .03+.01*cos(a), .03*sin(a)+.05*k), h=(.02*sin(a), .05*k, -.35*bell(t, .7, .6)+.10*k), w=wd(0, 0, .012*cos(a-.8)+.05*k+.012*q, .05*sin(a), 0, -.12*k), hL=(.24+.02*k, .46, .70+.012*cos(a-.8)))
    def wf(S, ph, c): S['w'] = wd(-.05*cos(c), 0, .02*pulse(ph, .3), 0, 0, -.10+.08*pulse(ph, .35)); S['hL'] = np.array([.16+.14*cos(c), .50, .74+.03*pulse(ph, .3)])
    K = [(0, 'lin', st()),
        (.15, 'io', st(b=(-.07, -.03, -.06), br=(.05, -.18, -.55), h=(0, .10, .45), w=(-.04, -.50, 1.20, -.10, -.20, -.95, 0, 0), hL=(.42, .36, 1.08), eL=(-.2, .9, -.5))),
        (.23, 'in', st(b=(.03, 0, -.03), br=(0, .06, -.05), h=(0, -.02, .05), w=(.18, -.46, 1.34, -.02, -.06, .10, 0, 0), hL=(.26, .50, .92), eL=(-.2, .9, -.5))),
        (.30, 'lin', st(b=(.11, .02, -.05), br=(-.02, .24, .42), h=(0, -.15, -.32), w=(.40, -.28, 1.16, .0, 0, 1.10, 0, 0), hL=(-.02, .60, .74), op=.10, eR=(-.2, -.9, -.2))),
        (.34, 'lin', st(b=(.125, .02, -.06), br=(-.02, .28, .52), h=(0, -.18, -.38), w=(.42, -.22, 1.02, .05, 0, 1.55, 0, 0), hL=(-.08, .62, .74), op=.60, coal=0., eR=(-.2, -.9, -.2))),
        (.46, 'out', st(b=(.13, .02, -.09), br=(-.03, .32, .60), h=(0, -.20, -.42), w=(.38, -.20, .82, .15, 0, 2.05, 0, 0), hL=(-.12, .62, .76), op=.52, coal=0., eR=(-.2, -.9, -.2))),
        (.70, 'io', st(b=(.0, .03, -.03), br=(-.05, .02, .10), h=(-.10, .05, -.35), w=(.24, -.66, 1.18, .0, -1.15, .55, 0, 0), op=.40, coal=0., eR=(-.3, -.6, -.7), hL=(.10, .52, .76))),
        (.88, 'io', st(b=(.0, .05, -.05), br=(-.12, .02, .02), h=(-.14, .08, -.55), w=(.10, -.70, 1.42, .0, -2.33, .0, 0, 0), op=.40, coal=0., eR=(-.2, -.9, .2), hL=(.12, .50, .72))),
        (.96, 'out', st(b=(.0, .06, -.07), br=(-.16, .03, .0), h=(-.16, .09, -.58), w=(.10, -.67, 1.38, .0, -2.33, .0, 0, 0), op=.0, coal=.0, eR=(-.2, -.9, .2), hL=(.12, .50, .72))),
        (1.00, 'lin', st(b=(.0, .05, -.05), br=(-.14, .03, .0), h=(-.15, .08, -.56), w=(.10, -.69, 1.41, .0, -2.25, .0, 0, 0), op=.0, coal=1., eR=(-.2, -.9, .2), hL=(.12, .50, .72))),
        (1.22, 'io', st(b=(-.01, 0, -.01), br=(0, -.02, -.06), h=(0, .04, -.10), w=(.22, -.60, 1.18, .10, -.90, .55, 0, 0), hL=(.20, .48, .74))), (1.5, 'io', st())]
    ft = {'L': (0., .13, .27, 0.), 'R': (.5, .13, -.27, 0.), 'M': (.25, -.24, 0., 0.)}
    add_clip(m, rig, 'idle', 2.8, idle, True); add_clip(m, rig, 'walk', .5, gait(rig, 3.2, .5, duty=.38, rr=.058, lift=.13, toe=0, heel=0, strike=0, push=0, drop=.05, bob=.028, sway=.02, roll=.05, yaw=.10, lean=.13, fn=wf, feet=ft), True)
    add_clip(m, rig, 'attack', 1.5, Track(K, 1.5), False, {'hit': .3, 'reload': 1.0}); return m, rig, 3.2
def limbs3(m, rig, arm, hand, cuff):
    """三足：鼎足肥肩细胫、马蹄形足端，胫与足合为一件。"""
    for n in 'LR':
        sh, el, ha, po = rig.rest['arm'+n]; a = m.part('arm'+n); f = m.part('fore'+n)
        a.add(joint(sh, arm[0]*1.35), MAIN); a.add(tube([sh, sh.lerp(el, .5), el], [arm[0], arm[0]*.92, arm[1]], segs=8, sub=2), CLAY); a.add(joint(el, arm[1]*1.12), CLAY)
        f.add(along(lathe(cuff, segs=10, sub=1), el, ha), MAIN, lambda c: 1. if (c-el).length > (ha-el).length*.55 else 0.); d = (ha-el).normalized(); f.add(along(fist(*hand), ha-d*hand[1]*.55, ha+d*.1), CLAY)
    for n in 'LRM':
        hp, kn, an, po = rig.rest['leg'+n]; l = m.part('leg'+n); s = m.part('shin'+n); L = (kn-hp).length; q = (an-kn).length
        l.add(along(pot([(.0, -.07), (.075, -.06), (.112, -.0), (.108, .08), (.082, .18), (.066, L-.02), (.05, L+.03), (.0, L+.045)], segs=12, sub=2), hp, kn, po), drip(rig.hip[2]-.05, .05, 3, .04))
        l.add(joint(hp.lerp(kn, .16)+po.normalized()*.085, .036), CLAY)
        s.add(along(pot([(.0, -.05), (.062, -.03), (.066, .03), (.046, .12), (.040, q-.10), (.048, q-.045), (.058, q-.010), (.055, q+.022), (.034, q+.046), (.0, q+.054)], segs=12, sub=2), kn, an, po), CLAY); s.add(along(lathe([(.046, .055), (.060, .062), (.060, .085), (.046, .092)], segs=10, sub=1), kn, an, po), MAIN)

# ================================================================ 瓦弩手
def js_tile():
    m = UModel('js_tile'); N1 = .02; N0 = .27; TIP = Vector((0, .60, .20)); XT = -.045
    rig = Rig(hip=(0, .12, .585), thigh=.285, shin=.265, ank=.09, sh=(0, .30, 1.13), up=.26, fore=.265, neck=(0, 0, 1.27), kneeout=.28, held={'L': 'W', 'R': 'W'},
        base=dict(fL=(.13, .14, 0, 0, .22), fR=(-.10, -.15, 0, 0, -.50), br=(0, 0, 0), w=(.28, -.03, .94, .28, .0, 1.28, 0, 0), gpR=(.05, 0, -.10), gpL=(.05, 0, .09), eL=(-.2, .8, -.7), eR=(-.4, -.8, -.5), dr=1., bs=1., bt=1.))
    b = m.part('body', (0, 0, .58)); h = m.part('head', (0, 0, 1.27))
    throw(b, [(.0, .52), (.17, .52), (.20, .55), (.225, .66), (.235, .82), (.262, 1.00), (.262, 1.10), (.20, 1.185), (.135, 1.225), (.130, 1.25), (.158, 1.275), (.145, 1.29), (.0, 1.27)], 16, seed=2, tol=.007, lo=SECOND)
    # 筒瓦甲：下裙十二片，胸甲十片，一片压一片
    for i in range(12): b.add(tf(htile(.082, .058, .31, .052, 4), rotz(2*PI*(i+.5)/12) @ Matrix.Translation((.268, 0, .555)) @ Matrix.Rotation(-.17, 4, 'Y')), SECOND if i % 3 == 0 else MAIN)
    for i in range(12): b.add(tf(eave_s(.052, .02), rotz(2*PI*(i+.5)/12) @ Matrix.Translation((.292, 0, .575)) @ Matrix.Rotation(PI/2-.1, 4, 'Y')), CLAY)
    for i in range(11): b.add(tf(htile(.084, .068, .27, .046, 4), rotz(2*PI*i/11) @ Matrix.Translation((.262, 0, .845)) @ Matrix.Rotation(-.04, 4, 'Y')), MAIN, 1. if i % 11 in (0, 1, 10, 5, 6) else 0.)
    b.add(lathe([(.292, .838), (.312, .842), (.314, .872), (.294, .878)], segs=22, sub=1), CLOTH); b.add(lathe([(.225, 1.115), (.262, 1.115), (.262, 1.135), (.20, 1.165), (.16, 1.18)], segs=20, sub=1), CLAY)
    for sg in (1, -1):    # 肩：一大片筒瓦外挑，末端是瓦当
        M = Matrix.Translation((0, sg*.17, 1.225)) @ rotz(sg*PI/2) @ Matrix.Rotation(PI/2+.42, 4, 'Y') @ Matrix.Rotation(PI, 4, 'Z')
        b.add(tf(htile(.150, .165, .265, .13, 6, .024), M), MAIN, 1.)
        b.add(tf(eave(.128, .026), Matrix.Translation((0, sg*.418, 1.105)) @ rotz(sg*PI/2) @ Matrix.Rotation(PI/2+.42, 4, 'Y')), SECOND)
        b.add(tf(htile(.115, .13, .20, .10, 5, .02), Matrix.Translation((0, sg*.15, 1.285)) @ rotz(sg*PI/2) @ Matrix.Rotation(PI/2+.42, 4, 'Y') @ Matrix.Rotation(PI, 4, 'Z')), SECOND)
    # 箭箙：腰后斜挂的竹节筒
    b.add(along(lathe([(.0, 0), (.062, .0), (.066, .03), (.060, .05), (.062, .30), (.070, .32), (.070, .345), (.056, .345), (.054, .28), (.0, .27)], segs=10, sub=1), (-.30, -.13, .60), (-.36, -.24, 1.0)), WOOD)
    for i in range(5): a = 2*PI*i/5; p = Vector((-.345+.028*cos(a), -.215+.028*sin(a), .92)); b.add(tube([p, p+Vector((-.02, -.035, .15))], .009, segs=4, sub=1), WOOD); b.add(tf(slab((.004, .040, .075), 0, (0, 0, 0)), Matrix.Translation(p+Vector((-.017, -.03, .12))) @ rotz(a)), CLOTH, 1.)
    # 头：攒尖瓦顶为盔
    h.add(pot([(.0, 1.23), (.095, 1.24), (.128, 1.29), (.146, 1.36), (.146, 1.45), (.0, 1.47)], segs=16, sub=2, seed=4), CLAY); h.add(visor(.150, 1.385, .036, .65), IRON)
    h.add(lathe([(.0, 1.43), (.20, 1.425), (.262, 1.415), (.272, 1.435), (.19, 1.50), (.11, 1.575), (.055, 1.65), (.0, 1.68)], segs=20, sub=1), MAIN, 1.)
    for i in range(10):
        a = 2*PI*(i+.5)/10; h.add(tf(tube([(.275, 0, 1.432), (.195, 0, 1.512), (.115, 0, 1.588), (.052, 0, 1.668)], [.036, .031, .024, .015], segs=6, sub=1), rotz(a)), SECOND if i % 2 else MAIN, 0.)
        h.add(tf(eave_s(.040, .014), rotz(a) @ Matrix.Translation((.288, 0, 1.425)) @ Matrix.Rotation(PI/2+.1, 4, 'Y')), SECOND)
    h.add(lathe([(.045, 1.655), (.070, 1.675), (.050, 1.70), (.036, 1.72), (.058, 1.765), (.050, 1.80), (.018, 1.84), (.0, 1.87)], segs=12, sub=1), SECOND)
    limbs(m, rig, arm=(.062, .052), leg=(.080, .066), hand=(.050, .10), cuff=[(.042, .0), (.060, .02), (.054, .11), (.070, .21), (.077, .232), (.056, .24)], greave=[(.050, .0), (.076, .025), (.066, .12), (.080, .215), (.087, .235), (.060, .24)], foot=shoe(.27, .15, .11, .09))
    X = m.part('crossbow'); M = hold(rig.base['w'])
    G = [(loft([[(x+dx, sy*w, z) for dx, sy in ((-t, -1), (-t, 1), (t, 1), (t, -1))] for z, x, w, t in ((-.40, .030, .034, .058), (-.33, .022, .034, .052), (-.20, .004, .030, .034), (.0, .0, .034, .036), (.22, .0, .032, .032), (.46, .0, .026, .026))]), WOOD),
        (slab((.075, .080, .10), .010, (-.0, 0, .0)), IRON), (tube([(.03, 0, -.02), (.085, 0, -.035), (.115, 0, -.075)], .011, segs=5, sub=2), IRON), (slab((.066, .074, .075), .010, (0, 0, .385)), IRON),
        (tube([(0, .60, .20), (0, .52, .265), (0, .32, .355), (0, .10, .40), (0, 0, .405), (0, -.10, .40), (0, -.32, .355), (0, -.52, .265), (0, -.60, .20)], [.015, .020, .029, .036, .038, .036, .029, .020, .015], segs=6, sub=2, flat=1.5), WOOD),
        (tube([(0, -.055, .43), (0, -.075, .52), (0, -.045, .585), (0, .045, .585), (0, .075, .52), (0, .055, .43)], .012, segs=6, sub=2), IRON)]
    for g in G: X.add(tf(g[0], M), g[1])
    for sg in (1, -1):
        X.add(tf(slab((.050, .055, .040), .008, (0, sg*.598, .205)), M), IRON); X.add(tf(tube([(0, sg*.13, .397), (0, sg*.24, .378)], .042, segs=7, sub=1), M), CLOTH, 1.)
    SL = {}
    for n, sg in (('strL', 1), ('strR', -1)):
        t = Vector((XT, sg*.60, .20)); k = Vector((XT, 0, N1)); p = m.part(n); p.add(tf(tube([t, k], .0085, segs=5, sub=1), M), CLOTH); SL[n] = (t, k)
    bo = m.part('bolt'); bo.add(tf(tube([(XT-.012, 0, .03), (XT-.012, 0, .50)], .0125, segs=6, sub=1), M), WOOD); bo.add(tf(xf(lathe([(.0, .0), (.026, .02), (.030, .045), (.0, .15)], segs=6, sub=1, squash=.6), (XT-.012, 0, .48)), M), IRON)
    for a in (0, 2.1, 4.2): bo.add(tf(slab((.036, .004, .085), 0, (.018, 0, 0)), M @ Matrix.Translation((XT-.012, 0, .085)) @ rotz(a+PI)), CLOTH, 1.)
    def seg(t, k0, k1):
        d0 = k0-t; d1 = k1-t; f0 = frameZ(t, k0); f1 = frameZ(t, k1); return Matrix.Translation(t) @ f1.to_4x4() @ Matrix.Diagonal((1, 1, d1.length/d0.length, 1)) @ f0.transposed().to_4x4() @ Matrix.Translation(-t)
    def extra(S, J, W, R):
        N = J['W']; I = R['W'].inverted(); W['crossbow'] = N @ I; d = float(S['dr'][0]); zn = N0+(N1-N0)*d
        for n, (t, k) in SL.items(): W[n] = N @ seg(t, k, Vector((XT, 0, zn))) @ I
        u = float(S['bt'][0]); k = 1. if S['bs'][0] > .5 else .001; c = Vector((XT, 0, .20)); ha = J['armR'][2]; T = N @ Matrix.Translation(c); pos = Vector(ha).lerp(T.translation, u); rot = T.to_quaternion(); rq = (J['B'] @ Matrix.Rotation(.5, 4, 'Y')).to_quaternion().slerp(rot, u)
        W['bolt'] = Matrix.Translation(pos) @ rq.to_matrix().to_4x4() @ Matrix.Scale(k, 4) @ Matrix.Translation(-c) @ I
    rig.extra = extra; B = rig.base; st = rig.st
    def wd(x=0, y=0, z=0, yw=0, ro=0, pi=0): return B['w']+np.array([x, y, z, yw, ro, pi, 0, 0])
    def idle(t):
        a = 2*PI*t/3.4; k = bell(t, 1.0, .7); j = bell(t, 2.4, .6); return st(b=(0, .014*sin(a), -.010-.009*cos(a)), br=(-.02*sin(a), .02+.012*cos(a), .03*sin(a)+.10*k), h=(.02*sin(a), .02+.12*j, .42*k-.10*j), w=wd(0, 0, .012*cos(a-.8)-.02*j, -.05*k, 0, .03*sin(a)+.10*j))
    def wf(S, ph, c): S['w'] = wd(-.01, .0, .015*pulse(ph, .35), .10+.06*cos(c), .05*cos(c), -.12+.04*pulse(ph, .4))
    fa = dict(fL=(.20, .13, 0, 0, .15), fR=(-.16, -.16, 0, 0, -.75)); ym = -.42
    aim = dict(b=(.02, 0, -.04), br=(.0, .06, ym), h=(.10, .02, .40), eL=(-.1, .7, -.8), eR=(-.3, -.9, -.1), **fa); wa = (.27, -.07, 1.20, -ym, 0, PI/2, 0, 0)
    shot = dict(bs=0., dr=0.); ZR = lambda z: dict(gpL=(XT-.01, .075, z), gpR=(XT-.01, -.075, z))
    fr = dict(fL=(.34, .08, 0, 0, .05), fR=(-.20, -.18, 0, 0, -.6)); lo = (.18, .02, 1.0, .06, 0, 2.66, 0, 0)
    K = [(0, 'lin', st()), (.14, 'out', st(**aim, w=wa)), (.27, 'io', st(**{**aim, 'b': (.03, 0, -.045)}, w=(.265, -.07, 1.205, -ym, 0, PI/2, 0, 0))), (.30, 'lin', st(**{**aim, 'b': (.03, 0, -.045)}, w=(.265, -.07, 1.205, -ym, 0, PI/2, 0, 0))),
        (.34, 'lin', st(**{**aim, 'b': (-.02, 0, -.05), 'br': (0, -.05, ym-.10), 'h': (.06, -.06, .42)}, w=(.19, -.08, 1.235, -ym+.02, 0, PI/2-.20, 0, 0), **shot)),
        (.52, 'out', st(**aim, w=(.26, -.07, 1.17, -ym, 0, PI/2+.02, 0, 0), **shot)),
        (.62, 'io', st(b=(.0, 0, -.05), br=(0, .16, -.20), h=(0, .10, .15), w=(.30, -.02, .98, .20, 0, 2.05, 0, 0), fL=(.32, .09, .06, -.15, .1), fR=(-.18, -.17, 0, 0, -.65), **shot)),
        (.80, 'io', st(b=(.05, .02, -.16), br=(0, .52, 0), h=(0, .16, 0), w=lo, **shot, **ZR(N0), **fr)),
        (.86, 'io', st(b=(.05, .02, -.18), br=(0, .56, 0), h=(0, .16, 0), w=lo, **shot, **ZR(N0), **fr)),
        (1.12, 'io', st(b=(-.03, .0, -.07), br=(0, .26, 0), h=(0, .14, 0), w=(.29, .02, .82, .06, 0, 2.60, 0, 0), dr=1., bs=0., **ZR(N1), **fr)),
        (1.30, 'io', st(b=(-.0, .0, -.05), br=(0, .10, -.18), h=(0, .10, -.30), w=(.30, .02, .90, .25, 0, 1.75, 0, 0), dr=1., bs=0., bt=0., gR=0., hR=(-.24, -.36, .98), eR=(-.8, -.5, .1), fL=(.30, .09, .04, -.1, .1), fR=(-.16, -.17, 0, 0, -.6))),
        (1.36, 'lin', st(b=(-.0, .0, -.05), br=(0, .10, -.16), h=(0, .10, -.28), w=(.30, .02, .91, .25, 0, 1.70, 0, 0), dr=1., bs=1., bt=0., gR=0., hR=(-.22, -.38, 1.04), eR=(-.8, -.5, .1), fL=(.25, .11, .03, -.1, .12), fR=(-.15, -.17, 0, 0, -.6))),
        (1.58, 'io', st(b=(0, 0, -.03), br=(0, .08, .0), h=(0, .12, .0), w=wd(0, 0, .02, 0, 0, .15), bs=1., bt=1., gR=1., gpR=(XT-.04, -.02, .14), eR=(-.4, -.8, -.3))), (1.66, 'io', st(b=(0, 0, -.02), br=(0, .06, .0), h=(0, .08, .0), w=wd(0, 0, .01, 0, 0, .08), gpR=(XT-.03, -.03, .06))), (1.85, 'io', st())]
    add_clip(m, rig, 'idle', 3.4, idle, True); add_clip(m, rig, 'walk', .6, gait(rig, 3.0, .6, duty=.40, lift=.14, toe=.165, heel=.085, track=.12, yawf=.10, drop=.045, bob=.026, sway=.022, roll=.045, yaw=.08, lean=.11, fn=wf), True)
    add_clip(m, rig, 'attack', 1.85, Track(K, 1.85), False, {'hit': .3, 'reload': 1.12}); return m, rig, 3.0

ALL = {'js_worker': js_worker, 'js_jar': js_jar, 'js_ember': js_ember, 'js_tile': js_tile}
ACT = {'js_worker': [('walk', [0, .15, .3, .45]), ('attack', [.1, .2, .3, .5]), ('work', [.38, .5, .6, 1.0]), ('carry', [0, .15, .3, .45]), ('build', [.22, .35, .4, .6])], 'js_jar': [('walk', [0, .15, .3, .45]), ('attack', [.12, .2, .25, .36]), ('attack', [.45, .6, .76, .9]), ('block', [.1, .17, .3, .5])],
       'js_ember': [('walk', [0, .15, .3, .45]), ('attack', [.15, .25, .3, .35]), ('attack', [.46, .7, .85, .95]), ('attack', [1.05, 1.22, 1.35, 1.5])], 'js_tile': [('walk', [0, .15, .3, .45]), ('attack', [.15, .3, .35, .52]), ('attack', [.62, .8, .95, 1.1]), ('attack', [1.25, 1.4, 1.55, 1.7])]}
if __name__ == '__main__':
    from PIL import Image
    ids = list(ALL) if sys.argv[1] == 'all' else sys.argv[1].split(','); reset(); MS = {}; os.makedirs('tools/art/45/img', exist_ok=True); I = 'tools/art/45/img/'
    for i in ids:
        m, rig, v = ALL[i](); m.build(); MS[i] = m; report(m, rig, v, [c for c in ('walk', 'carry') if c in m.clips]); 
        if i == 'js_ember': print('   滑步 后足', slip(m, rig, 'walk', v, 'M'))
        if 'export' in sys.argv: print('   export', m.export(OUT))
    if 'near' in sys.argv: sheet([(MS[i], 'idle', 0, 0) for i in ids], I+'_'.join(ids)+'_near.png', w=1500, h=640, samples=40, lens=70, gap=1.6, zc=.88, elev=24); sheet([(MS[i], 'idle', 0, 180) for i in ids], I+'_'.join(ids)+'_back.png', w=1500, h=560, samples=24, lens=70, gap=1.6, zc=.88, elev=35)
    if 'game' in sys.argv: sheet([(MS[i], 'idle', .4*k, 40*k-60) for k in range(3) for i in ids], I+'_'.join(ids)+'_game.png', w=1280, h=300, samples=32, elev=55, lens=72, gap=1.9)
    if 'act' in sys.argv:
        for i in ids:
            R = []
            for r, (c, ts) in enumerate(ACT[i]): p = f'{I}_{i}{r}.png'; sheet([(MS[i], c, t, 0) for t in ts], p, w=1000, h=400, samples=12, elev=28, lens=70, gap=1.75, zc=.85); R.append(Image.open(p).convert('RGB'))
            S = Image.new('RGB', (2000, 400*((len(R)+1)//2)))
            for r, im in enumerate(R): S.paste(im, (1000*(r % 2), 400*(r//2)))
            S.save(f'{I}act_{i}.png')
