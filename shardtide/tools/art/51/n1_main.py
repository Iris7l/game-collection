from nylib import *
def bvh_of(ms):
    V, F = [], []
    for m in ms: o = len(V); V += [v.co.copy() for v in m.vertices]; F += [tuple(o+i for i in f.vertices) for f in m.polygons]
    return BVHTree.FromPolygons(V, F)
def down(bv, x, y, z0=9., miss=None): q = bv.ray_cast(Vector((x, y, z0)), Vector((0, 0, -1))); return q[0].z if q[0] else miss
def dent(m, c, d, r, depth):
    """拇指按下去的一个浅窝。"""
    c, d = Vector(c), Vector(d).normalized(); m = m.copy()
    for v in m.vertices: q = v.co-c; k = (q-d*q.dot(d)).length/r; v.co -= d*depth*math.exp(-k**2*1.6)*(1 if q.dot(d) > -.1 else 0)
    return m
def shawl(p, bv, c, R, r0, n=16, rows=5, seed=0, z0=9., droop=.18, team=1., hem=.10, gap=.0, stripe=None):
    """披在肩上的苇席，一条条垂下来。R(a) 下摆半径。"""
    g = rng_(seed); 
    for i in range(n):
        a0 = TAU*(i+.02)/n; a1 = TAU*(i+.98)/n
        if g.random() < gap: continue
        jl = 1+g.uniform(-hem, hem)
        def f(u, v, a0=a0, a1=a1, jl=jl):
            a = lerp(a0, a1, u); r = lerp(r0, R(a)*jl, v); x, y = c[0]+r*C(a), c[1]+r*S(a); z = down(bv, x, y, z0); 
            if z is None or z < c[2]-1.4:
                k = r
                while k > r0:
                    k -= .05; z = down(bv, c[0]+k*C(a), c[1]+k*S(a), z0)
                    if z is not None and z > c[2]-1.4: break
                z = (z if z is not None else c[2]-.6)-droop*(1+3*(r-k)); x, y = c[0]+(k+.06)*C(a), c[1]+(k+.06)*S(a)
            return (x, y, z+.02)
        t = team if (stripe is None or i % stripe[0] in stripe[1]) else 0.; drape(p, f, 2, rows, .03, t, .010, seed+i)
def giant(tris=7500, seed=3):
    """塘里起身的泥像：一座盘条垒起来的泥山长出了肩膀，头陷在肩里，手撑进泥中；脸上只有一道拇指抹过的浅窝。朝 +X。"""
    T_ = [xf(lathe([(1.62, -.1), (1.46, .30), (1.22, .75), (1.12, 1.3), (1.16, 1.9), (1.20, 2.4), (1.02, 2.95), (.72, 3.40), (.40, 3.70), (0, 3.80)], 24, 2, wobble=.05, seed=seed), (0, 0, 0), (0, .09, .4), (.90, 1.08, 1))]
    for sg, zz in ((-1, 0.), (1, .16)):
        T_.append(ball(.62, (.22, sg*1.16, 2.66+zz), (1, .95, .92), 12)); T_.append(tube([(.22, sg*1.12, 2.78+zz), (.42, sg*1.66, 2.10+zz), (.66, sg*1.70, 1.40), (1.12, sg*1.42, .80), (1.46, sg*1.14, .20)], [.50, .44, .43, .43, .46], 10, 3)); T_.append(ball(.44, (1.56, sg*1.04, .34), (1.25, 1.05, .62), 12))
        for f in range(3): T_.append(tube([(1.66, sg*1.04+(f-1)*.24, .46), (2.02, sg*1.0+(f-1)*.30, .40), (2.20, sg*.98+(f-1)*.33, .20)], [.16, .15, .10], 7, 2))
    T_ += [tube([(-.55, .5, 3.0), (-.75, .75, 3.25), (-.70, .8, 3.45)], [.34, .24, .10], 7, 2), tube([(-.35, -.7, 3.0), (-.45, -.95, 3.2)], [.32, .16], 7, 1)]
    b = clay(T_, .066, 5, tris, seed, .05, 1.2, .36, .075)
    h = [xf(lathe([(.98, 0), (.84, .40), (.68, .85), (.66, 1.30), (.52, 1.72), (.24, 2.0), (0, 2.08)], 20, 2, wobble=.04, seed=5), (.18, 0, 2.92), (0, .17, 0), (1, 1.02, 1))]
    h = clay(h, .055, 4, 2000, seed+1, .035, 1.5, .33, .045); return b, facet(h)
FC, FD = Vector((.84, .0, 4.34)), Vector((1, 0, .50)).normalized(); FA, FB = .58, .45
def facet(m):
    """脸：一把抹平的椭圆面，什么也没有开。"""
    m = m.copy(); up = Vector((0, 0, 1)); up = (up-FD*up.dot(FD)).normalized(); sd = up.cross(FD)
    for v in m.vertices:
        q = v.co-FC; e = math.sqrt((q.dot(up)/FA)**2+(q.dot(sd)/FB)**2); d = q.dot(FD)
        if d > -.55 and e < 1.45: k = ease((1.18-e)/.22); v.co += FD*(-d*k-.03*k*(1-e*e)*(e < 1)+(.055*math.exp(-((e-1.16)/.12)**2)))
    return m
def face_plate():
    up = Vector((0, 0, 1)); up = (up-FD*up.dot(FD)).normalized(); sd = up.cross(FD); m = lathe([(.0, -.02), (.30, -.015), (.66, .0), (.90, .045), (.99, .05), (1.03, .0), (1.0, -.10)][::-1], 28, 1, wobble=.02, seed=2)
    m.transform(Matrix(((up.x*FA, sd.x*FB, FD.x, FC.x), (up.y*FA, sd.y*FB, FD.y, FC.y), (up.z*FA, sd.z*FB, FD.z, FC.z), (0, 0, 0, 1)))); return m
@reg
def ny_main():
    m = ready('ny_main'); b = m.part('base'); Z = .56
    # 垒土：一圈厚塘埂，外坡手抹，内壁盘条；朝 +X 一侧塌开成水口
    o = lambda a: 2.44*(1+.018*S(5*a+1)+.014*S(9*a))/max(abs(C(a))**4+abs(S(a))**4, .2)**.25*.985
    gap = lambda a: math.exp(-(((a+.12+PI) % TAU-PI)/.30)**2)
    def bank():
        A = np.linspace(0, TAU, 72, endpoint=False); P = []
        for r, z in ((1.0, -.04), (.995, .05), (.975, .22), (.945, .42), (.915, .60), (.885, .72), (.845, .775), (.80, .74), (.775, .62), (.765, .40), (.76, .2)):
            row = []
            for a in A:
                k = 1-.62*gap(a)*(z > .2); f = max(0, C(21*a+1.5*S(3*a)))**2*S(PI*min(1, z/.8)); q = o(a)*(r-.034*f); h = z*k*(1+.10*S(3*a+2)+.06*S(7*a)); row.append((q*C(a), q*S(a), h+.03*n1((q*C(a), q*S(a), h), 1.6, 2)*(z > .03)))
            P.append(row)
        return upright(grid(np.array(P), True))
    bk = bank(); b.add(bk, dry(bk, .02, .75, 1.7, 2, .6), 0, .03)
    rim = lambda s: (lambda a: (o(a)*.80*C(a), o(a)*.80*S(a)))(TAU*s); b.add(coilwall(rim, 2, .105, segs=72, seed=4, z0=.58, slump=lambda s: .35+.65*(1-gap(TAU*s))), MAIN)
    path = lambda s: (lambda a: (o(a)*.785*C(a), o(a)*.785*S(a)))(TAU*s); pond(b, path, Z, 0, SECOND, 48, seed=2)
    # 水口：溢出来的泥水顺坡淌下
    b.add(upright(grid(np.array([[(x, y0*(1+.3*S(i*1.9)), z) for y0 in (-.34, -.12, .12, .34)] for i, (x, z) in enumerate(((1.75, Z), (2.0, Z+.005), (2.18, .46), (2.32, .30), (2.42, .10), (2.50, .03)))]), False)), SECOND, 0, .42, 1.2)
    # 泥像
    az = math.radians(-67); GM = Matrix.Translation((-.42, .42, .18)) @ Euler((0, 0, az)).to_matrix().to_4x4(); G, H0 = giant(); H = tilt(H0, GM); G = tilt(G, GM); GI = GM.inverted(); pv = tuple(GM @ Vector((.40, 0, 3.45)))
    g = m.part('giant', (-.42, .42, .5), 'base'); h = m.part('head', pv, 'giant'); g.add(G, dry(G, .05, .9, 1.5, 5, .55, (.4, 3.6)), 0, .02); h.add(H, dry(H, -.10, .7, 1.6, 6, .5), 0, .0); h.add(tilt(recalc(face_plate()), GM), SECOND, 0, -.02, 1.15)
    bv = bvh_of([G]); c = GM @ Vector((-.05, .55, 3.0))
    # 两肩与背上披着两层苇席，胸前敞着；背上插着浮木，肩头长了苇
    c0 = GM @ Vector((-.02, 0, 3.0)); gg = rng_(21)
    for lay, (r0, r1, n_, tm) in enumerate(((.98, 1.86, 19, 1.), (.72, 1.30, 15, 1.))):
        for i in range(n_):
            a = TAU*(i+.5)/n_; q_ = (a+PI) % TAU-PI
            if abs(q_) < (.92 if lay == 0 else .85): continue
            w = TAU/n_*.47; jl = gg.uniform(.90, 1.08); sq = lambda b_: 1/math.sqrt((C(b_)/.84)**2+(S(b_)/1.02)**2)
            def f(u, v, a=a, w=w, jl=jl, lay=lay):
                b_ = lerp(a-w, a+w, u); r = lerp(r0, r1*jl, v)*sq(b_); p_ = GM @ Vector((-.02+r*C(b_), r*S(b_), 0)); z = None; k = r
                while z is None or z < 1.7:
                    z = down(bv, *(GM @ Vector((-.02+k*C(b_), k*S(b_), 0))).xy); k -= .05
                    if k < .3: z = 2.6; break
                k0 = GM @ Vector((-.02+r0*C(b_)*.8, r0*S(b_)*.9, 0)); zc = down(bv, k0.x, k0.y, 9., 3.0); return (p_.x, p_.y, max(z+.075+.05*lay-.9*max(0, r-k-.05), zc-(1.15 if lay == 0 else .7)*v-.05))
            drape(g, f, 4, 8, .05, 1. if (i+lay) % 4 else 0., .012, i+lay*40)
    for (x, y, z, dx, dy, dz, r) in ((-.62, -.35, 2.9, -.55, -.35, 1.15, .085), (-.72, .15, 2.8, -.75, .10, 1.35, .10), (-.45, -.95, 2.6, -.35, -.75, .75, .07)): p0 = GM @ Vector((x, y, z)); p1 = GM @ Vector((x+dx, y+dy, z+dz)); g.add(drift([tuple(p0), tuple(p1)], r, int(r*999)), WOOD)
    pass
    for (x, y, n_, h_, sd) in ((-.35, -.95, 12, .75, 3), (-.55, .45, 9, .6, 5)): q = GM @ Vector((x, y, 0)); reeds(g, q.x, q.y, down(bv, q.x, q.y)-.04, n_, h_, .24, sd, .2, CLOTH, .7, .05)
    gg = rng_(3)
    for i in range(26):   # 右臂与腰侧长了一片藤壶似的贝
        a, z = gg.normal(-1.15, .16), gg.normal(1.55, .42); o0 = GM @ Vector((4*C(a), 4*S(a), z)); d0 = (GM.to_3x3() @ Vector((-C(a), -S(a), 0))); q = bv.ray_cast(o0, d0)
        if q[0]: g.add(rot_shell(gg.uniform(.07, .15), tuple(q[0]+q[1]*.01), tuple(q[1])), SECOND if i % 4 else IRON, 0, .05, 1.1)
    top = GM @ Vector((.50, 0, 4.93)); reeds(h, top.x, top.y, top.z, 14, .55, .24, 4, .15, CLOTH, .9, .055)
    # 塘里的小泥人，才露出半身
    for i, (x, y, s_, a) in enumerate(((1.50, .95, 1.15, -.4), (.35, 1.62, 1.0, .6), (-1.45, -.55, 1.1, -1.3))): p_ = person(s_, 11+i, 'none' if i == 1 else 'one', base=False); b.add(xf(p_, (x, y, Z-.26*s_), (0, 0, a)), dry(p_, .1, .4, 3, i, .6) if 0 else MAIN)
    for x, y, r in ((.35, -.95, .3), (1.50, .95, .38), (.35, 1.62, .34), (-1.45, -.55, .36), (1.0, -.2, .22)): ripple(b, x, y, Z, r)
    # 苇席棚：西北两座拱棚，东北一片斜棚
    hut(b, (-1.62, -1.70, .50), math.radians(-32), 1.05, 1.15, .95, 3, 3, (.12, .62)); hut(b, (1.62, 1.72, .50), math.radians(-52), 1.0, 1.05, .90, 5, 3, (.15, .60)); hut(b, (-1.78, 1.80, .50), math.radians(-45), .95, .95, 1.0, 7, 3, (.2, .7))
    for x, y, z0, z1, s_ in ((2.12, .72, .3, 1.55, 1), (2.10, -.80, .3, 1.35, 2), (-2.18, -.55, .4, 1.5, 3), (-.35, -2.16, .4, 1.25, 4), (.62, -2.16, .4, 1.45, 5)):
        b.add(drift([(x, y, z0), (x*1.02, y*1.01, z1)], .085, s_), WOOD)
        if s_ in (2, 5): rags(b, x*1.015, y*1.01, z1-.22, 4, .34, s_, .085)
    b.add(rope((2.14, .72, 1.40), (2.14, -.80, 1.22), .22), CLOTH); b.add(rope((-.36, -2.18, 1.15), (.63, -2.18, 1.30), .2), CLOTH)
    [b.add(rot_shell(.085, (lerp(-.36, .63, u), -2.19, 1.17+.12*u-.8*u*(1-u)-.09), (0, -1, .2)), SECOND, 0, .05, 1.15) for u in (.2, .4, .6, .8)]
    # 埂上的贝片
    pts = []; g_ = rng_(8); bb = bvh_of([bk])
    for i in range(46): a = g_.uniform(0, TAU); r = o(a)*g_.uniform(.84, .985); x, y = r*C(a), r*S(a); z = down(bb, x, y); pts.append((x, y, z)) if z else 0
    shells(b, pts, 5, (.06, .12)); splats(b, [(2.3, -.55, .02), (2.42, .4, .02)], 3, (.10, .16))
    reeds(b, -.55, 2.10, .60, 11, 1.15, .22, 6); r1 = m.part('reedA', (2.02, -1.72, .55), 'base'); reeds(r1, 2.02, -1.72, .58, 13, 1.25, .24, 7); r2 = m.part('reedB', (-2.05, .55, .6), 'base'); reeds(r2, -2.08, .55, .62, 9, 1.0, .18, 8)
    f1 = flag(m, b, 2.18, 1.18, .45, 2.3, .72, .60, math.radians(-60), 3)
    bu = Bubbles(m, 'base', [(1.05, -.75, Z, .15), (.72, -1.35, Z, .11), (-.85, -1.25, Z, .13), (1.55, .15, Z, .10), (.95, 1.15, Z, .13), (-1.40, .1, Z, .10)], seed=4)
    m.anchors = {'smoke': [(.75, -1.0, Z+.1), (-.9, -1.1, Z+.1)], 'spawn': [(2.7, 0, 0)], 'flag': [(2.18, 1.18, 2.6)], 'splash': [(.8, -1.0, Z)]}
    def idle(t, k=1.):
        d = dict(giant=dict(loc=(0, 0, .015*k*S(TAU*t)), rot=(.010*k*S(TAU*t+.6), .010*k*S(TAU*t), 0)), head=dict(rot=(.035*k*S(TAU*t+1), .030*k*S(TAU*t+2.2), .06*S(TAU*t))), flag=fl(t), reedA=sway(t, .05), reedB=sway(t, .05, 2)); d.update(bu(t, 1 if k == 1 else 2)); return d
    def prod(t):
        d = idle(t, 1.); q = S(PI*((t*2) % 1))**2; d['giant'] = dict(loc=(0, 0, .09*q), rot=(.02*S(TAU*t*2), -.03*q, .025*S(TAU*t*2))); d['head'] = dict(rot=(.05*S(TAU*t*2+1), .10*q, .08*S(TAU*t))); d.update(bu(t, 3)); return d
    m.clip('idle', 5., idle); m.clip('produce', 3.2, prod); return m
def rot_shell(r, at_, d):
    q = Vector((0, 0, 1)).rotation_difference(Vector(d).normalized()); m = shell(r); m.transform(Matrix.Translation(at_) @ q.to_matrix().to_4x4()); return m
def rope(a, b, sag=.12, r=.018): return tube([a, tuple((np.array(a)+np.array(b))/2-np.array([0, 0, sag])), b], r, 4, 3)
@reg
def ny_house():
    m = ready('ny_house'); b = m.part('base'); hp = heap(.96, [(1.0, -.03), (.98, .06), (.92, .15), (.80, .21), (.4, .22), (.1, .22)], 40, 3, .025); b.add(hp, dry(hp, .1, .5, 1.3, 1, .5), 0, .04)
    hut(b, (-.10, .14, .17), math.radians(-28), 1.18, 1.42, 1.32, 4, 4, (.34, .62), .30, 16)
    M = Matrix.Translation((-.10, .14, .17)) @ Euler((0, 0, math.radians(-28))).to_matrix().to_4x4()
    # 门：两道苇捆立柱，半卷的席帘，门里暗着
    mt = m.part('mat', tuple(M @ Vector((.76, 0, .95))), 'base'); mat_on(mt, weave(.62, .44, 6, 5, .012, .02, 0, 3), M @ Matrix.Translation((.80, .06, .80)) @ Euler((0, PI/2-.12, 0)).to_matrix().to_4x4() @ Euler((0, 0, 0)).to_matrix().to_4x4(), 1.)
    b.add(tilt(tube([(.80, -.40, 1.06), (.82, 0, 1.12), (.80, .40, 1.06)], [.06, .07, .06], 7, 2), M), CLOTH); b.add(tilt(recalc(mesh([(.70, C(q)*.40, .02+S(q)*.92) for q in np.linspace(0, PI, 9)], [tuple(range(9))])), M), IRON, 0, .2, .35)
    for sg in (-1, 1): bundle(b, tuple(M @ Vector((.74, sg*.44, 0))), tuple(M @ Vector((.74, sg*.36, 1.12))), .085, 3, 5+sg, CLOTH)
    # 屋脊压着两根浮木，屋顶苇穗翘出
    b.add(tilt(drift([(-.80, .05, 1.34), (.82, -.03, 1.36)], .055, 6), M), WOOD); b.add(tilt(join([blade(x, y, 1.30, .36, a, .6, .045) for x, y, a in ((-.74, 0, 2.6), (-.72, .1, 3.3), (-.74, -.1, 3.9), (.72, 0, .1), (.72, .1, .6))]), M), CLOTH)
    # 门前：水洼、踏石、蚌壳、陶土盆
    pond(b, loop(.30, .20, 2, .62, -.62, seed=2), .235, 0, SECOND, 16, (0, .6, 1.), 3); b.add(coilwall(loop(.34, .24, 2, .62, -.62, seed=2), 1, .055, segs=24, seed=2, z0=.19), MAIN)
    shells(b, spread(13, .30, 4, (-.30, -.70), .22)+spread(6, .14, 6, (.80, .30), .22), 5, (.05, .095)); p_ = lathe([(.10, 0), (.15, .06), (.19, .19), (.165, .20), (.13, .10), (0, .07)], 12, 2, wobble=.05, seed=4); b.add(xf(p_, (.12, -.80, .20)), CLAY); b.add(xf(p_, (-.66, -.52, .20), (0, 0, 1), 1.2), MAIN)
    b.add(drift([(.80, .62, .1), (.84, .66, 1.15)], .055, 3), WOOD); q = m.part('rag', (.84, .66, 1.05), 'base'); rags(q, .84, .66, 1.02, 4, .36, 3, .06); r = m.part('reed', (-.78, .70, .2), 'base'); reeds(r, -.76, .72, .20, 10, 1.05, .14, 6)
    m.anchors = {'smoke': [tuple(M @ Vector((-.3, 0, 1.45)))], 'spawn': [(1.1, -.4, 0)]}
    m.clip('idle', 4., lambda t: dict(mat=dict(rot=(.02*S(TAU*t), .06*S(TAU*t+.5), 0)), rag=dict(rot=(.05*S(TAU*t), .06*S(TAU*2*t), .1*S(TAU*t))), reed=sway(t, .06))); return m
