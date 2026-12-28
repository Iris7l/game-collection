"""巨型陶俑残件五种：头、手、胸甲、足、马首。都是空心的大陶俑，断口露出厚胎。"""
from kit49 import *
def groove(P, d, pl, w, depth): return np.maximum(d, -np.maximum(np.abs(pl)-w, -(d+depth)))
def tilt(m, rot, at, cut=-.12):
    m = m.copy(); m.transform(Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4()); return clip_z(m, cut) if cut is not None else m
def split_add(p, m, mat, tone=0., team=0.): p.add(m, mat, team, tone)

def head_f(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; Q = P.copy(); Q[..., 1] = np.abs(y); W = P+.03*np.stack([vnoise(P, 2., 5), vnoise(P, 2., 6), vnoise(P, 2., 7)], -1)
    d = ell(P, (-.08, 0, .20), (.80, .68, .84)); d = su(d, ell(P, (.10, 0, -.30), (.62, .55, .66)), .22); d = su(d, sph(P, (.54, 0, -.76), .15), .22)
    d = su(d, ell(Q, (.44, .33, -.20), (.22, .2, .2)), .2); d = ss(d, ell(Q, (.86, .27, .015), (.20, .20, .115)), .10)
    d = su(d, poly(Q, [(.76, .06, .13), (.73, .24, .215), (.58, .43, .16), (.44, .52, .06)], [.045, .06, .05, .02]), .07)
    eye = ell(Q, (.575, .27, .005), (.14, .175, .10)); d = su(d, eye, .02)
    d = su(d, poly(Q, [(.70, .10, -.02), (.725, .19, .065), (.70, .30, .085), (.60, .43, .035)], [.012, .026, .028, .012]), .02)
    d = su(d, poly(Q, [(.70, .10, -.03), (.70, .22, -.065), (.655, .33, -.055), (.60, .43, .01)], [.012, .02, .02, .010]), .02)
    d = su(d, cap(P, (.72, 0, .16), (.90, 0, -.20), .05, .085), .08); d = su(d, ell(Q, (.80, .085, -.215), (.09, .055, .055)), .045)
    d = ss(d, sph(Q, (.845, .05, -.285), .026), .03)
    d = su(d, poly(Q, [(.80, 0, -.435), (.785, .07, -.415), (.70, .20, -.455)], [.040, .040, .012]), .035); d = su(d, poly(Q, [(.785, 0, -.535), (.765, .09, -.525), (.69, .18, -.475)], [.052, .045, .012]), .035)
    d = groove(P, d, (z+.482-.10*np.abs(y)**1.5+.02*np.cos(y*22)) + 9*(np.abs(y) > .21), .011, .05)
    d = su(d, poly(Q, [(.83, .02, -.345), (.79, .13, -.365), (.68, .27, -.44), (.585, .36, -.415)], [.03, .042, .032, .010]), .02)
    d = su(d, ell(P, (.70, 0, -.70), (.035, .05, .10)), .04)
    ear = ell(Q, (-.05, .72, -.02), (.15, .075, .25)); ear = su(ear, sph(Q, (.02, .70, -.24), .065), .05); ear = ss(ear, ell(Q, (.0, .80, .02), (.085, .06, .15)), .03); d = su(d, ear, .03)
    # 束发：发际线以上抬高一层并梳出沟纹
    hl = z-(.44-.55*np.clip(.30-x, 0, 1.2)*.75); ang = np.arctan2(y-.12, x+.1); hair = ell(P, (-.10, 0, .22), (.845, .735, .895)); hair = hair+.013*np.cos(ang*46+vnoise(P, 2.5, 3)*1.2)
    hair = np.maximum(hair, -hl*.9); d = np.minimum(d, hair)
    band = np.abs(ell(P, (-.10, 0, .22), (.875, .765, .925)))-.022; band = np.maximum(band, np.abs(hl-.045)*.8-.05); d = np.minimum(d, band)
    K = loc(P, (-.12, .20, 1.10), (-.18, -.15, 0)); a = np.arctan2(K[..., 1], K[..., 0]); r = np.hypot(K[..., 0], K[..., 1])
    knot = ell(K, (0, 0, .13), (.27, .27, .24)); knot = knot+.022*np.cos(a*7+K[..., 2]*16); knot = np.minimum(knot, tor(K, (0, 0, -.045), .235, .05)); d = su(d, knot, .03)
    d = su(d, cap(K, (-.36, .0, .07), (.36, .0, .09), .032, .024), .01)   # 发簪
    neck = np.maximum(np.hypot(x+.10, y)-(.40+.05*np.clip(-1.-z, 0, 1)), np.maximum(z+.4, -(z+1.45+.10*vnoise(P*A(1, 1, .3), 3.3, 8)))); d = su(d, neck, .10)
    scarf = tor(P*A(1, 1, 1.), (-.09, 0, -1.03), .43, .085)+.012*np.cos(np.arctan2(y, x+.1)*24+z*25); d = np.minimum(d, scarf); d = np.maximum(d, -np.maximum(np.hypot(x+.10, y)-.30, z+1.15))
    return d
def head_full(P):
    d = head_f(P); q = P-A(-.05, -.80, .42); H = np.maximum.reduce([q@A(.55, .3, .78)-.33, q@A(-.7, .1, .55)-.36, q@A(.80, .2, -.5)-.30, q@A(-.5, .3, -.8)-.34, q@A(.1, .9, .1)-.42])+.03*vnoise(P, 5., 4)
    cav = np.maximum(d+.095, H-.22); d = np.maximum(d, -cav); d = np.maximum(d, -H)
    w = .05*vnoise(P, 3.1, 12)+.03*vnoise(P, 9., 13)
    d = groove(P, d, P@A(.15, .88, .35)-.17+w+9*(P[..., 2] < .28), .010, .05); d = groove(P, d, P@A(-.2, .55, -.8)-.52+w, .009, .04); d = groove(P, d, P@A(.5, -.62, .45)-.62-w+9*(P[..., 0] < .05), .008, .04)
    return d+.006*vnoise(P, 9., 21)+.004*vnoise(P, 23., 22)
def head_mat(co, no):
    P = np.array([tuple(co)]); x, y, z = co; 
    if -1.13 < z < -.93 and math.hypot(x+.09, y) > .40: return SECOND
    hl = z-(.44-.55*min(max(.30-x, 0), 1.2)*.75)
    if abs(hl-.045)*.8 < .055 and ell(P, (-.10, 0, .22), (.86, .75, .91))[0] > -.004: return SECOND
    if head_f(P)[0] < -.03: return CLAY
    return MAIN

def relic_head(q=1.):
    m = Model49('relic_head'); p = m.part('head'); g = sdf_mesh(head_full, (-1.05, -1., -1.6), (1.1, 1., 1.65), .022/q, int(11500*q)); g.name = 'headsrc'
    mats = {}; fl = [head_mat(f.center, f.normal) for f in g.polygons]; R = Euler((-.22, -.62, .15)).to_matrix().to_4x4(); T = Matrix.Translation((-.25, 0, 1.02)) @ R @ Matrix.Scale(1.18, 4)
    g2 = g.copy(); g2.transform(T); inv = T.inverted()
    b = bmesh.new(); b.from_mesh(g2); b.free()
    p.add(g2, lambda c, n: head_mat(inv @ c, n), 0., lambda c: .16*n1(c, 1.1, 3)+.10*n1(c, 4., 4)+.28*(1-sstep(.0, .75, c.z))-.05)
    p.add(sand_skirt(.7, 1.75, .42, 5, fx=1.15), CLAY, 0., .12); s = shard(.42, 7, .10)
    for i, (at, rot, k) in enumerate([((.9, -1.45, .10), (.25, .1, .4), 1.), ((.35, -1.75, .06), (2.9, .2, 1.2), .7), ((1.45, .9, .05), (.2, -.2, 2.), .55)]):
        for g_, mt in zip(shard_parts(shard(.40, 7+i, .10)), (MAIN, CLAY, CLAY)): p.add(place(g_, at, rot, k), mt)
    m.meta = dict(pal='neutral', role='relic', footprint=[3, 3], blocks=True); return m
REL = dict(relic_head=relic_head)
