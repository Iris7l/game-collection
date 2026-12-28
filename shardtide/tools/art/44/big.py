"""44 号：汐庭中大型单位——莲座、浮葫、海瓮。用法：python3 big.py <xt_lotus|xt_gourd|xt_urn> [--shots]
全部部件直接给世界矩阵（parent 为空），肢体用两段逆解，支撑期脚端以移速后退，所以不打滑。"""
import sys; sys.path[:0] = ['tools/art/43', 'tools/art/44']
from xt_lib import *
from xt_lib import _spline
from xt43 import drape, ring, pulse, Vc, check
from c44 import step
sin, cos = math.sin, math.cos
OUT = 'tools/art/out'; SHOT = 'tools/art/44/shots'
def Sc(p, k): k = (k,)*3 if not hasattr(k, '__len__') else k; return T(p) @ Matrix.Diagonal((*k, 1)) @ T(-Vector(p))
def ringing(s, s0, f, d, a): return 0. if s < s0 else a*math.exp(-d*(s-s0))*sin(TAU*f*(s-s0))
def lerp(a, b, t): return a+(b-a)*t
def num(x): return float(np.asarray(x))

# ==================== 莲座：含苞的莲花器，四条三弯腿；架设时花开见莲蓬 ====================
def lotus():
    m = Model('xt_lotus'); PB = (0, 0, .62); b = m.part('body', PB)
    pts = [(0, .365), (.085, .360, 1), (.112, .325, 1), (.146, .330, 1), (.146, .375), (.245, .435), (.330, .495), (.342, .545), (.290, .600), (.226, .640), (.214, .680), (.248, .735), (.352, .805), (.428, .880), (.452, .945), (.440, .962, 1), (.405, .950, 1), (.30, .88), (0, .85)]
    lo, up = glazed(pts, .445, .016, 40, .09, .007, 7, 4); b.add(lo, CLAY); b.add(up, MAIN)
    # 覆莲裙、束腰联珠、仰莲托
    b.add(petals(12, (.628, .600, .525, .430, .395), (.262, .335, .420, .478, .505), (.030, .078, .104, .070, .004), 0, thick=.014, nu=2, rib=.014, sub=2), SECOND)
    b.add(petals(12, (.640, .620, .570, .500), (.246, .300, .368, .410), (.022, .052, .064, .004), PI/12, thick=.012, nu=2, rib=.010, sub=2), MAIN)
    for z in (.655, .705): b.add(ring(z, .218, .016, .014, 32), GOLD)
    b.add(xf(throw([(.214, -.018), (.236, -.012), (.236, .012), (.214, .018)], 32, .001, wobble=0), (0, 0, .680)), CLOTH, 1.)
    b.add(petals(12, (.735, .790, .880, .985), (.268, .372, .462, .478), (.040, .092, .100, .004), 0, thick=.013, nu=2, rib=.012, sub=2), MAIN)
    # 六片大瓣：闭合为静置形
    ZV = [.880, .985, 1.110, 1.240, 1.370, 1.500, 1.640]; RV = [.385, .462, .492, .462, .368, .222, .040]; AV = [.42, .62, .71, .74, .74, .70, .30]; vv = np.linspace(0, 1, 7); H = []
    from scipy.interpolate import PchipInterpolator as PC
    fz, fr, fa = PC(vv, ZV), PC(vv, RV), PC(vv, AV)
    for i in range(6):
        a0 = i*PI/3; k = 1.0 if i % 2 == 0 else .935; ax = V3(cos(a0), sin(a0), 0); hp = ax*(.40)+V3(0, 0, .895); P = m.part(f'petal{i}', tuple(hp)); H.append((Vector(hp), a0))
        def fn(u, v, a0=a0, k=k):
            q = 2*u-1; ha = float(fa(v)); flat = .80; r = float(fr(v))*k; a = q*ha; lift = .018*(1-abs(q))**2+.010*max(0, 1-abs(abs(q)-.5)*6)*sin(PI*v)  # 中脊与两道侧脉
            # 横向曲率比器身略平，像真瓣一样挺
            cx = r*(flat*cos(a)+(1-flat)*1.0)+lift; cy = r*sin(a)*1.02; e = .022*abs(q)**4*sin(PI*v); return (cos(a0)*(cx+e)-sin(a0)*cy, sin(a0)*(cx+e)+cos(a0)*cy, float(fz(v))+.02*(1-abs(q))*v*v)
        P.add(drape(fn, 8, 9, .020), SECOND, lambda c: max(0., min(1., (c.z-1.395)/.045)))
    # 莲蓬炮
    PV = (0, 0, .93); pod = m.part('pod', PV)
    pod.add(throw([(0, .80), (.11, .815), (.165, .90), (.230, 1.030), (.268, 1.120, 1), (.262, 1.148, 1), (.225, 1.152), (.150, 1.140), (.120, 1.150, 1), (.106, 1.200), (.118, 1.262), (.142, 1.292, 1), (.134, 1.304, 1), (.092, 1.262), (.084, 1.16), (0, 1.12)], 28, .002, (1.10,)), MAIN, lambda c: 1. if 1.10 < c.z < 1.149 and math.hypot(c.x, c.y) > .21 else 0.)
    pod.add(throw([(.128, 1.286), (.146, 1.290), (.146, 1.306), (.130, 1.312), (.112, 1.304), (.112, 1.288)], 22, .001, wobble=0, cap=False), SECOND); pod.add(throw([(.086, 1.198), (0, 1.199)], 16, .001, wobble=0, cap=False), IRON)
    for i in range(8): a = TAU*i/8; pod.add(xf(throw([(0, -.4), (.8, -.3), (1, .1), (.7, .75), (0, 1)], 8, .05, wobble=0), (cos(a)*.187, sin(a)*.187, 1.146), scale=.030), CLAY)
    pod.add(petals(18, (.93, 1.02, 1.12, 1.165), (.215, .285, .335, .350), (.013, .011, .020, .005), .1, thick=.014, nu=2, rib=.004, sub=2), GOLD)
    # 三弯腿
    # 逆解的支点取足底，腿摆动时触地点不滑
    LG = {}; ANG = dict(FL=PI/4*.92, FR=-PI/4*.92, RL=PI-PI/4*.92, RR=PI+PI/4*.92); hx = lambda a, r, z: (cos(a)*r, sin(a)*r, z)
    for k, a in ANG.items():
        h, kn, an = hx(a, .27, .53), hx(a, .575, .665), hx(a, .650, .052); e = V3(cos(a), sin(a), 0); LG[k] = Limb2('thigh'+k, 'shin'+k, h, kn, hx(a, .650, .0), tuple(e+V3(0, 0, 1.2))); t = m.part('thigh'+k, h); sh = m.part('shin'+k, kn)
        t.add(limb(h, kn, [(0, -.12), (.062, -.02), (.082, .22), (.076, .55), (.058, .88), (.050, 1.05), (0, 1.16)], 12, up=(0, 0, 1)), MAIN)
        L = V3(*an)-V3(*kn); sh.add(limb(kn, an, [(0, -.10), (.062, -.06), (.080, .02), (.070, .16), (.048, .40), (.036, .70), (.038, .80)], 12, tol=.004), MAIN); sh.add(limb(kn, an, [(.038, .76), (.050, .785), (.042, .82), (.040, .87), (.060, .945), (.064, .99), (.050, 1.045), (.026, 1.075), (0, 1.082)], 12, tol=.004), CLAY)
        q = lambda s, o: V3(*kn)+L*s+e*o; sh.add(leaf([q(-.115, .010), q(-.03, .052), q(.12, .062), q(.30, .044), q(.44, .046)], [.012, .046, .050, .030, .003], tuple(e), .55, .012, 4, .010, 0, 2), SECOND)
        sh.add(tube([V3(*an)+e*.02+V3(0, 0, .012), V3(*an)+e*.085+V3(0, 0, .002), V3(*an)+e*.135+V3(0, 0, .040), V3(*an)+e*.115+V3(0, 0, .085), V3(*an)+e*.075+V3(0, 0, .075)], [.046, .036, .026, .021, .024], 7, 3), CLAY)  # 卷云足
    TR = Matrix.Identity(4)
    def pose(B, feet, op, pd, pk=(0, 0)):
        """op：六瓣张角（弧度）；pd=(升降, 俯仰, 后坐)；"""
        W = {'body': B}
        for k, a in ANG.items():
            x, y, z = feet[k]; e = B.to_3x3() @ Vector((cos(a), sin(a), 1.2)); LG[k].solve(B @ LG[k].S, (x, y, z), e, W)
        for i, (hp, a0) in enumerate(H): ax = Vector((-sin(a0), cos(a0), 0)); W[f'petal{i}'] = B @ T(hp) @ Matrix.Rotation(op[i], 4, ax) @ T(-hp)
        th = pd[1]; dr = Vector((sin(th), 0, cos(th))); W['pod'] = B @ T(Vector(PV)+Vector((0, 0, pd[0]))-dr*pd[2]) @ Rm(0, th, 0) @ T(-Vector(PV)); return to_pose(m, W)
    BB = lambda rx=0, ry=0, rz=0, loc=(0, 0, 0): about((0, 0, .55), rx, ry, rz, loc)
    ft = lambda g=0., dz=(0, 0, 0, 0): {k: (cos(a)*lerp(.650, 1.02, g), sin(a)*lerp(.650, 1.02, g), .004+dz[i]) for i, (k, a) in enumerate(ANG.items())}
    CL, SK, OPN = -.17, -.262, 1.42  # 收起时莲蓬下沉量、架设下沉量、全开角度
    def idle(t):
        a = TAU*t; br = .5+.5*sin(a); return pose(BB(.012*sin(a), .010*sin(a+1), .03*sin(a), (0, 0, -.015+.010*sin(a))), ft(), [.03+.05*br+.02*sin(a+i) for i in range(6)], (CL, 0, 0))
    v, Tw, du = 2.6, .58, .50
    def walk(t):
        a = TAU*t; f = {}
        for k, o in dict(FL=0, RR=.06, FR=.5, RL=.56).items():
            x, z, u = step(t+o, du, v*Tw*du, .16, .42); an = ANG[k]; f[k] = (cos(an)*.62*(.86 if k[0] == 'F' else .92)+x, sin(an)*.64, .006+z)
        s2 = sin(2*a+.5); B = BB(.035*sin(a), .045+.022*s2, .03*cos(a), (.0, .016*sin(a), -.055+.020*s2)); return pose(B, f, [.045+.035*sin(2*a+.8*i) for i in range(6)], (CL, 0, 0))
    def attack(t):  # 收起时的平射：前三瓣一张，莲蓬探头吐一枚小弹，花苞再合
        s = t*1.8; o = num(K(s, (0, 0), (.24, .62, 'back'), (.40, .74), (.46, 1.0, 'o'), (.95, .85), (1.5, 0), (1.8, 0))); sq = num(K(s, (0, 0), (.30, 1), (.40, 1), (.46, -.6, 'o'), (.75, .1), (1.3, 0), (1.8, 0))); rc = num(K(s, (0, 0), (.38, -.0), (.40, 0), (.46, .11, 'o'), (.9, 0), (1.8, 0)))
        B = BB(0, -.05*sq+.02+ringing(s, .44, 3.2, 5, -.10), 0, (-.03*max(0, -sq)-.045*max(0, -sq), 0, -.05*sq-.03)); w = [1.05, .72, .16, .10, .16, .72]; rp = ringing(s, .42, 5, 5, .10)
        return pose(B, ft(), [.04+o*w[i]+rp*w[i] for i in range(6)], (lerp(CL, .06, min(1, o*1.25)), 1.02*min(1, o*1.3), rc))
    # 架设的统一姿态：g 腿外撑与下沉，o 花瓣，p 莲蓬
    def dep(g, o, p, ex=(0, 0, 0), rc=0., tilt=.50, br=0.):
        B = BB(0, ex[1], 0, (ex[0], 0, SK*g+ex[2])); return B, [.04+(OPN+(.10 if i % 2 else 0))*o[i] for i in range(6)], (lerp(CL, .075, p)+br, tilt*p, rc)
    def deploy(t):
        s = t*1.5; g = num(K(s, (0, 0), (.16, -.12), (.52, 1.06, 'i'), (.62, .97), (.74, 1), (1.5, 1))); dl = [.0, .05, .10, .16, .10, .05]
        o = [num(K(s-dl[i], (0, 0), (.18, -.03), (.50, .10), (.84, 1.07, 'o3'), (1.0, .955), (1.2, 1))) for i in range(6)]; p = num(K(s, (0, 0), (.72, 0), (1.12, 1.08), (1.28, .97), (1.42, 1))); lf = [.10*pulse(s, .30+.05*i, .07) for i in range(4)]
        B, op, pd = dep(g, o, p, (0, ringing(s, .52, 4, 6, .03), 0)); return pose(B, ft(max(0, min(1, num(K(s, (0, 0), (.18, 0), (.44, 1), (1.5, 1))))), lf), op, pd)
    def undeploy(t):
        s = t*1.0; p = num(K(s, (0, 1), (.10, 1.05), (.34, 0), (1, 0))); g = num(K(s, (0, 1), (.42, 1.02), (.80, -.10), (1, 0))); dl = [.08, .04, .02, 0, .02, .04]; o = [num(K(s-dl[i], (0, 1), (.12, 1.05), (.48, .0, 'io'), (.56, .05), (.66, 0))) for i in range(6)]
        B, op, pd = dep(g, o, p); return pose(B, ft(num(K(s, (0, 1), (.46, 1), (.84, 0), (1, 0))), [.10*pulse(s, .60+.05*i, .07) for i in range(4)]), op, pd)
    def d_idle(t):
        a = TAU*t; B, op, pd = dep(1, [1+.035*sin(a-.35*i) for i in range(6)], 1, br=.008*sin(a)); return pose(B, ft(1), op, (pd[0], pd[1]+.02*sin(a), 0))
    def d_attack(t):  # 蓄势：花瓣内收、莲蓬下沉；一声迸出，花瓣被气浪压平，再缓缓扬回
        s = t*3.; o = num(K(s, (0, 1), (.52, .66), (.70, .60), (.78, 1.22, 'o3'), (1.00, 1.12), (1.5, .95), (2.1, 1.02), (2.6, 1), (3, 1))); rc = num(K(s, (0, 0), (.50, .07), (.695, .085), (.70, .0, 'l'), (.76, .20, 'o3'), (1.3, .02), (1.7, 0), (3, 0))); dz = num(K(s, (0, 0), (.6, -.015), (.70, -.02), (.77, -.055, 'o'), (1.2, .012), (1.7, 0), (3, 0)))
        B, op, pd = dep(1, [o+ringing(s, .78+.02*i, 3.2, 3.2, .055) for i in range(6)], 1, (-.05*pulse(s, .82, .12), -.05*pulse(s, .84, .14)+ringing(s, .9, 2.6, 4, .015), dz), rc); return pose(B, ft(1), op, pd)
    m.clip('idle', 3.2, idle); m.clip('walk', Tw, walk); m.clip('attack', 1.8, attack, False, {'hit': .4}); m.clip('deploy', 1.5, deploy, False, {'land': .52, 'open': .84}); m.clip('undeploy', 1.0, undeploy, False); m.clip('deployed_idle', 3.6, d_idle); m.clip('deployed_attack', 3.0, d_attack, False, {'hit': .7})
    m.info = dict(v=v, Tc=Tw, feet='shin'); m.sock = {'muzzle': ('pod', (0, 0, 1.31)), 'top': ('body', (0, 0, 1.55)), 'chest': ('body', (0, 0, .9))}; return m

# ==================== 浮葫：横卧的两节葫芦舟，瓷匙作桨，腹上开口作炮 ====================
def gourd():
    m = Model('xt_gourd'); C = (-.10, 0, .52); b = m.part('body', C); A0, A1 = V3(-.70, 0, .505), V3(.86, 0, .635); D = A1-A0; L = float(np.linalg.norm(D)); D /= L; UPA = np.cross(D, V3(0, 1, 0)); UPA = -UPA if UPA[2] < 0 else UPA
    pr = [(0, 0), (.075, -.004, 1), (.090, .010), (.250, .055), (.405, .185), (.468, .385), (.440, .580), (.320, .750), (.200, .865), (.166, .925), (.188, .985), (.270, 1.085), (.308, 1.210), (.276, 1.340), (.178, 1.455), (.085, 1.520), (.060, 1.560), (0, 1.565)]
    cut = 9; bigp, sml = pr[:cut+1], pr[cut:]
    def rib(a, z, r, k): env = sin(PI*min(1, max(0, z/.90)))**.7; c = abs(cos(5*a)); return r*(1+env*(.055*(c**.55)-.040)), z
    PL = lambda q: align(q, A0, A1, (0, 1, 0)); b.add(PL(throw(bigp, 50, .0045, mod=rib, wobble=.004)), MAIN); b.add(PL(throw([(.168, .915)]+sml, 32, .0022, wobble=.006)), SECOND)
    # 前节罩一层流到半腰的青釉，像葫芦的青蒂
    d = drip(0, .035, .1, 7, 5)
    def cap(a, z, r, k): zz = z if k > .25 else z+d(a)*(1-k/.25); return radius_at(pr[cut:], min(max(zz, .93), 1.55))+.008, zz
    b.add(PL(throw([(.300, 1.285), (.250, 1.375), (.178, 1.455), (.085, 1.520), (.060, 1.556), (0, 1.560)], 36, .002, mod=lambda a, z, r, k: cap(a, z, r, k) if r > .062 else (r+.006 if r > .01 else r, z+.004), wobble=0)), MAIN)
    # 蒂：弯起作船首，附一片葫芦叶与卷须
    st = [A1-D*.04, A1+D*.055+V3(0, 0, .03), A1+V3(.105, 0, .150), A1+V3(.105, 0, .290), A1+V3(.020, 0, .395), A1+V3(-.085, 0, .410), A1+V3(-.125, 0, .345)]; b.add(tube(st, [.066, .040, .029, .025, .024, .027, .036], 8, 3), WOOD); b.add(tube([st[2], st[2]+V3(.05, .06, .07), st[2]+V3(.10, .10, .02), st[2]+V3(.075, .13, -.05), st[2]+V3(.03, .11, -.02)], [.013, .011, .009, .008, .005], 5, 3), MAIN)
    lf = lambda g: drape(lambda u, v: tuple(A1+V3(.075-.50*v, g*(.03+.17*sin(PI*v*.55)), .100+.165*sin(PI*v*.62))+V3(.03*(2*u-1), g*(2*u-1)*.120*sin(PI*min(1, v**.75))*(1+.18*cos(v*16)), -.035*abs(2*u-1)+.012*cos((2*u-1)*6))), 6, 10, .013); b.add(lf(1), SECOND)
    # 圈足：横放时成了龙骨
    b.add(xf(throw([(.255, .115), (.232, .035, 1), (.205, .028, 1), (.200, .11)], 28, .002, squash=.62, wobble=0), (-.30, 0, 0)), CLAY); b.add(xf(throw([(.140, .13), (.120, .050, 1), (.098, .045, 1), (.09, .13)], 18, .003, squash=.7, wobble=0), (.44, 0, .165-.03)), CLAY)
    # 束腰的绸带：带身在此，结与带尾另为一件
    b.add(PL(throw([(.170, .868), (.222, .880), (.232, .925), (.214, .972), (.180, .985)], 28, .002, mod=lambda a, z, r, k: (r*(1+.03*cos(7*a+z*40)), z))), CLOTH, 1.)
    kp = A0+D*.925+UPA*.225; rb = m.part('ribbon', tuple(kp)); rb.add(xf(throw([(0, -.05), (.052, -.03), (.060, .01), (.040, .045), (0, .055)], 10, .003, wobble=.05), kp), CLOTH, 1.)
    for g in (1, -1):
        rb.add(drape(lambda u, v, g=g: tuple(kp+V3((2*u-1)*.062*(.45+.55*sin(PI*min(1, v*1.05)))-.02, g*(.02+.235*sin(PI*v)**.8), .015+.085*sin(TAU*v*.98)+.045*sin(PI*v))), 4, 12, .013), CLOTH, 1.)
        rb.add(drape(lambda u, v, g=g: tuple(kp+V3(-.05-.56*v+.025*sin(v*8+g), g*(.05+.15*v**.8)+(2*u-1)*.052*(1-.25*v), .03+.10*sin(PI*min(1, v*1.15))+.02*sin(v*9+g)-.10*v*v+(0.03*abs(2*u-1) if v > .95 else 0))), 3, 9, .012), CLOTH, 1.)
    # 鞍巾：搭在大腹上的织物，队伍色
    fb = lambda z: radius_at(pr[:cut+1], z)
    def sad(u, v, o): z = .385+(u-.5)*.36*(1-.12*abs(v)); a = v*1.38; r = fb(z)*1.018+o; return tuple(A0+D*z+UPA*r*cos(a)+V3(0, 1, 0)*r*sin(a))
    b.add(drape(lambda u, v: sad(u, 2*v-1, .012+.006*cos((2*v-1)*14)), 5, 18, .012), CLOTH, lambda c: 1.)
    for u_ in (.0, 1.): b.add(tube([sad(u_, q, .016) for q in np.linspace(-1, 1, 13)], .013, 5, 2), GOLD)
    for g in (1, -1):
        for u_ in (0., .5, 1.): q = V3(*sad(u_, g, .02)); b.add(xf(throw([(0, .03), (.016, .02), (.012, 0), (.026, -.02), (.030, -.085, 1), (0, -.08)], 7, .003, wobble=0), q), CLOTH, .0)
    # 腹口：喇叭口的炮，装在鞍巾正中
    SP = tuple(A0+D*.40+UPA*.40); sp = m.part('spout', SP); sd = V3(.80, 0, .60); sd /= np.linalg.norm(sd); al = lambda q: align(q, SP, V3(*SP)+sd, (0, 1, 0))
    sp.add(al(throw([(.195, -.02), (.190, .05), (.130, .120), (.092, .215), (.086, .320), (.108, .415), (.160, .482), (.180, .492, 1), (.176, .506, 1), (.140, .488), (.080, .400), (.066, .30), (0, .27)], 28, .003)), MAIN); sp.add(al(ring(.250, .090, .030, .016, 20)), GOLD); sp.add(al(throw([(.170, .482), (.190, .486), (.194, .500), (.176, .512), (.158, .502)], 28, .001, wobble=0, cap=False)), SECOND); sp.add(al(throw([(.074, .337), (0, .338)], 16, .001, wobble=0, cap=False)), IRON)
    sp.add(al(petals(9, (.035, .085, .150, .235), (.200, .168, .124, .104), (.050, .056, .040, .003), .2, thick=.012, nu=2, rib=.010, sub=2)), SECOND)
    sp.add(tube([V3(*SP)+sd*.33-V3(.05, 0, -.06), V3(*SP)+V3(.02, 0, .37), V3(*SP)+V3(-.16, 0, .34), V3(*SP)+V3(-.25, 0, .18), V3(*SP)+V3(-.20, 0, .03)], [.026, .024, .026, .026, .034], 8, 4, flat=.6), MAIN)
    # 尾端：葫芦脐与一圈小瓣
    b.add(PL(petals(8, (.10, .05, .015, .0), (.262, .200, .110, .070), (.004, .050, .040, .02), 0, thick=.012, nu=2, rib=.008, sub=2)), SECOND)
    # 四把瓷匙
    OP = {}; Lh = {}
    for k, x, y, z, out_ in (('FL', .43, .275, .60, .60), ('FR', .43, -.275, .60, .60), ('RL', -.34, .425, .60, .60), ('RR', -.34, -.425, .60, .60)):
        g = 1 if y > 0 else -1; P0 = V3(x, y, z); tip = V3(x, y+g*out_, 0.); OP[k] = (Vector(P0), Vector(tip)); dd = tip-P0; Lh[k] = float(np.linalg.norm(dd)); dd /= Lh[k]; nn = np.cross(dd, V3(1, 0, 0)); nn = nn if nn[2] > 0 else -nn; o = m.part('oar'+k, tuple(P0)); LL = Lh[k]
        b.add(xf(throw([(0, -.075), (.055, -.055), (.072, 0), (.055, .05), (0, .065)], 12, .003, wobble=0), P0-V3(0, g*.02, 0)), CLAY)
        o.add(tube([P0-dd*.16+nn*.03, P0, P0+dd*LL*.35+nn*.006, P0+dd*LL*.60], [.026, .024, .021, .027], 8, 2, flat=.75), MAIN); o.add(xf(throw([(0, -1), (.8, -.6), (1, 0), (.8, .6), (0, 1)], 8, .05, wobble=0), P0-dd*.17+nn*.032, scale=.036), SECOND)
        # 匙斗：凹面朝后，划水、蹬地都用它
        def bowl(u, v, P0=P0, dd=dd, nn=nn, LL=LL): q = 2*u-1; w = .118*sin(PI*min(1, .10+.90*v))**.62*(1 if v < .97 else .8); dp = .075*(1-q*q)*sin(PI*min(1, v*.95+.05)); return tuple(P0+dd*LL*(.56+.44*v)+nn*q*w+V3(1, 0, 0)*(dp-.015))
        o.add(drape(bowl, 6, 8, .015), SECOND)
    BB = lambda rx=0, ry=0, rz=0, loc=(0, 0, 0), sq=0.: about(C, rx, ry, rz, loc) @ T(C) @ Matrix.Diagonal((1+sq, 1-sq*.6, 1-sq*.6, 1)) @ T(-Vector(C))
    def oar(k, B, tx, tz, y=None, roll=0.):
        """匙尖落到 (tx, ?, tz)：匙长固定，横向由长度解出。"""
        P0, tip = OP[k]; g = 1 if P0.y > 0 else -1; q = B @ P0; dx, dz = tx-q.x, tz-q.z; dy = math.sqrt(max(.0009, Lh[k]**2-dx*dx-dz*dz)); return aim(P0, tuple(tip-P0), (1, 0, 0), q, (dx, g*dy, dz), (cos(roll), 0, sin(roll)))
    def pose(B, tg, rib_=(0, 0, 0), sp_=(0, 0, 1.)):
        W = {'body': B, 'ribbon': B @ about(tuple(kp), *rib_), 'spout': B @ T(-Vector(sd)*sp_[0]) @ about(SP, 0, sp_[1], 0) @ Sc(SP, sp_[2])}
        for k in OP: W['oar'+k] = oar(k, B, *tg[k])
        return to_pose(m, W)
    X = {k: OP[k][0].x for k in OP}
    def idle(t):  # 水上起伏；匙尖轻点，像在水面试探
        a = TAU*t; B = BB(.030*sin(a), .030*sin(a+1.1), .02*sin(a+.4), (0, 0, .045+.022*sin(a))); f = {k: (X[k]+.05*sin(a+o), .05+.05*sin(a+o+1)) for k, o in dict(FL=0, FR=.8, RL=2.2, RR=3).items()}
        return pose(B, f, (.03*sin(a), .05*sin(a+2), .03*sin(a+1)), (0, .03*sin(a+.5), 1))
    v, Tw, du = 3.6, .62, .36
    def walk(t):
        a = TAU*t; f = {}
        for k, o in dict(FL=0, FR=.04, RL=.5, RR=.54).items(): x, z, u = step(t+o, du, v*Tw*du, .34, .45); f[k] = (X[k]+x+.02, z)
        s2 = sin(2*a-.7); B = BB(.03*sin(a), -.035+.045*sin(2*a+.4), 0, (.045*s2, 0, .085+.022*sin(2*a-.2)), .012*s2); return pose(B, f, (.06*sin(a), -.10+.14*sin(2*a-1.4), .08*sin(a-1)), (.0, .03*sin(2*a-.9), 1))
    def attack(t):  # 鼓腹吸气、炮口下沉；一收腹，水矢喷出，舟身后挫，匙桨撑住
        s = t*1.4; q = num(K(s, (0, 0), (.17, -1, 'o'), (.235, -1), (.29, 1, 'o3'), (.45, .55), (.75, -.12), (1.0, .03), (1.4, 0))); p, n = max(q, 0), max(-q, 0)
        B = BB(ringing(s, .28, 3, 5, .03), -.17*p+.055*n, 0, (-.15*p+.045*n, 0, .045-.030*n+.035*p), -.045*n+.05*p*math.exp(-max(0, s-.29)*5)); f = {'FL': (X['FL']+.24*n+.16*p, .0+.02*(1-max(p, n))), 'RL': (X['RL']-.10*n-.24*p, .02*(1-max(p, n)))}; f['FR'], f['RR'] = f['FL'], f['RL']
        return pose(B, f, (0, -.12*n+.55*p, ringing(s, .3, 2.5, 3, .15)), (.10*p*math.exp(-max(0, s-.29)*3), .16*n-.12*p, 1-.10*n+.12*p*math.exp(-max(0, s-.29)*6)))
    m.clip('idle', 3.4, idle); m.clip('walk', Tw, walk); m.clip('attack', 1.4, attack, False, {'hit': .25}); m.info = dict(v=v, Tc=Tw, feet='oar'); m.sock = {'muzzle': ('spout', tuple(float(x) for x in V3(*SP)+sd*.50)), 'top': ('body', (0, 0, 1.35)), 'chest': ('body', (-.1, 0, .8))}; return m

# ==================== 海瓮：四足巨瓮，瓮口前倾如张口，腹中含一瓮海水 ====================
def urn():
    m = Model('xt_urn'); C = (0, 0, 1.40); th0 = .46; D = V3(sin(th0), 0, cos(th0)); A0 = V3(*C)-D*.98; b = m.part('body', C); PL = lambda q: align(q, A0, A0+D, (0, 1, 0)); at = lambda a, r, z: A0+D*z+r*(cos(a)*np.cross(V3(0, 1, 0), D)+sin(a)*V3(0, 1, 0))
    pr = [(0, .08), (.36, .070, 1), (.40, .0, 1), (.47, .008, 1), (.47, .085), (.640, .280), (.845, .600), (.945, .950), (.915, 1.240), (.760, 1.460), (.575, 1.590), (.500, 1.690), (.545, 1.800), (.655, 1.880, 1), (.690, 1.895, 1), (.694, 1.945, 1), (.640, 1.955, 1), (.560, 1.900), (.455, 1.790), (.430, 1.690), (.445, 1.640), (0, 1.635)]
    lo, up = glazed(pr[:20], .430, .060, 50, .24, .012, 7, 21, tol=.0045, cuts=(1.180, 1.335), wobble=.006); b.add(PL(lo), CLAY)
    zl = lambda c: float(np.dot(V3(*c)-A0, D)); ro = lambda c: float(np.linalg.norm(V3(*c)-A0-D*zl(c)))
    b.add(PL(up), MAIN, lambda c: 1. if 1.180 < zl(c) < 1.335 and ro(c) > .8 else 0.)
    for z in (1.170, 1.345): b.add(PL(ring(z, radius_at(pr[:14], z)+.004, .030, .020, 52)), SECOND)
    b.add(PL(ring(1.690, .500, .060, .040, 40)), CLOTH, 1.); b.add(PL(throw([(.690, 1.890), (.716, 1.900), (.720, 1.935), (.690, 1.952), (.640, 1.962), (.60, 1.935)], 44, .003, wobble=.006, cap=False)), SECOND)
    # 腹中的海水：螺旋的水面与一圈浪沫
    def wat(a, z, r, k): return r, z+.016*sin(2*a+r*14)*min(1, r*5)*(1 if r < .42 else 0)
    b.add(PL(throw([(.448, 1.700), (.410, 1.742, 1), (.345, 1.728), (.280, 1.762), (.210, 1.738), (.140, 1.772), (.070, 1.752), (0, 1.768)], 32, .004, mod=wat, wobble=0)), MAIN)
    def foam(a, z, r, k): w = 1-min(1, max(0, (r-.33)/.15)); q = .5+.5*sin(5*a+1.2*sin(2*a)); return r-(.085*q+.035*sin(3*a+1)+.014*sin(13*a))*w, z+(.014*q+.007*sin(13*a+2))*(1-abs(2*k-1))-.012*w
    b.add(PL(throw([(.500, 1.812), (.440, 1.796), (.390, 1.803), (.335, 1.785), (.305, 1.768), (.290, 1.735)], 65, .003, mod=foam, wobble=0, cap=False)), SECOND)  # 贴着器壁的一圈浪沫
    # 腹上两重浪尖贴花（仰莲的位置，刻成浪）
    pe = lambda zs, of: tuple(radius_at(pr[:14], z)+o for z, o in zip(zs, of)); Z1 = (.440, .570, .720, .860, .985); Z2 = (.330, .450, .590, .720)
    b.add(PL(petals(17, Z1, pe(Z1, (.016, .026, .028, .024, .010)), (.060, .142, .156, .095, .004), 0, thick=.022, nu=4, rib=.012, sub=2, camber=.085)), SECOND); b.add(PL(petals(17, Z2, pe(Z2, (.012, .018, .020, .008)), (.060, .120, .116, .004), PI/17, thick=.018, nu=2, rib=.014, sub=2, camber=.07)), MAIN)
    # 肩上四系，左右铺首衔环
    for a in (.62, -.62, PI-.62, PI+.62): b.add(tube([at(a, .80, 1.42), at(a, .90, 1.50), at(a, .83, 1.62), at(a, .69, 1.66), at(a, .58, 1.60)], [.055, .046, .042, .044, .055], 6, 3, flat=.65), SECOND)
    for g in (1, -1):
        a = g*PI/2; q = lambda r, z, o=0.: at(a+o, r, z); N = V3(0, g, 0); b.add(align(throw([(.165, -.03), (.170, .02), (.120, .060), (.060, .085), (.050, .120), (0, .140)], 18, .006, mod=lambda a_, z, r, k: (r*(1+.12*abs(sin(3*a_))*(1 if r > .1 else 0)), z), wobble=0), q(.930, 1.02), q(1.93, 1.02), (0, 0, 1)), SECOND)
        cc = q(1.055, .87); b.add(tube([cc+D*.135*cos(t_)+np.cross(N, D)*.135*sin(t_)+N*.02*cos(t_) for t_ in np.linspace(0, TAU, 13)], .024, 6, 1), GOLD)
    # 瓮背披巾：队伍色的大幅垂绦
    sp = tuple(at(PI, .60, 1.60)); sh_ = m.part('sash', sp)
    def dr(u, v): q = 2*u-1; zz = lerp(1.600, .52, v**.95); r = radius_at(pr[:14], zz)+.040+.016*cos(q*PI*3)*v+.05*v*v; w = (.34+.12*sin(PI*min(1, v*1.1)))*(1-.14*max(0, v-.8)*5*(1-abs(q))); return tuple(at(PI+q*w*(1.0 if v > .05 else .9)*.62/max(.62, r)*1.15, r, zz-.05*abs(q)*v))
    sh_.add(drape(dr, 9, 9, .020), CLOTH, 1.); 
    for u_ in (.04, .28, .5, .72, .96): q = V3(*dr(u_, 1.)); sh_.add(xf(throw([(0, .05), (.028, .035), (.022, .0), (.040, -.03), (.052, -.170, 1), (0, -.165)], 8, .003, wobble=0), q), GOLD if u_ == .5 else CLOTH)
    # 浪：平时缩在瓮里，攻击时涌出
    WV = tuple(at(0, 0, 1.70)); w = m.part('wave_weapon', WV); path = _spline([(0, -.05), (.16, .35), (.48, .66), (.92, .80), (1.32, .66), (1.50, .36), (1.36, .16)], 6); wd = np.interp(np.linspace(0, 1, len(path)), [0, .25, .6, .9, 1], [.36, .46, .80, .95, .90])
    def wf(u, v): i = v*(len(path)-1); j = int(min(i, len(path)-2)); f = i-j; x, z = path[j]*(1-f)+path[j+1]*f; q = 2*u-1; ww = float(np.interp(i, range(len(path)), wd)); return (WV[0]+x*(1-.14*q*q)-.05, q*ww, WV[2]+z*(1-.22*q*q)+.035*cos(q*13)*v)
    w.add(drape(wf, 13, 14, .075), MAIN)
    for v_ in (.62, .82): w.add(tube([V3(*wf(u, v_))+V3(-.03, 0, .035) for u in np.linspace(.02, .98, 15)], .030, 5, 1), SECOND)
    for i in range(12): u = (i+.5)/12; q = V3(*wf(u, 1.)); q2 = V3(*wf(u, .93)); y = (2*u-1); s_ = 1+.35*sin(i*2.4); w.add(tube([q2, q+V3(.04, y*.03, -.02), q+V3(.05, y*.10, -.13)*s_, q+V3(-.04, y*.13, -.20)*s_, q+V3(-.10, y*.11, -.14)*s_], [.070, .066, .048, .030, .012], 5, 2), SECOND)
    # 四足：兽蹄鼎足，膝有护叶
    LG = {}; F0 = {}
    for k, sx, g in (('FL', 1, 1), ('FR', 1, -1), ('RL', -1, 1), ('RR', -1, -1)):
        h = (sx*.44+.02, g*.50, 1.20); kn = (sx*.60+.02, g*.70, .640); an = (sx*.50, g*.71, .165); F0[k] = an; LG[k] = Limb2('thigh'+k, 'shin'+k, h, kn, an, (sx, g*.25, 0)); t = m.part('thigh'+k, h); s = m.part('shin'+k, kn); f = m.part('foot'+k, an)
        t.add(limb(h, kn, [(0, -.30), (.20, -.22), (.290, .0), (.285, .32), (.215, .68), (.165, .92), (.150, 1.06), (0, 1.16)], 16, tol=.007), MAIN); e = V3(sx, g*.35, 0); e /= np.linalg.norm(e); LT = V3(*kn)-V3(*h); LS = V3(*an)-V3(*kn)
        q = lambda s_, o: V3(*h)+LT*s_+(e+V3(0, g*.35, 0))*o; t.add(leaf([q(.18, .222), q(.38, .228), q(.66, .178), q(.90, .138), q(1.04, .150)], [.03, .125, .125, .070, .004], tuple(e+V3(0, g*.35, 0)), .50, .022, 4, .022, 0, 2), SECOND)
        s.add(limb(kn, an, [(0, -.22), (.135, -.12), (.172, .04), (.160, .28), (.118, .62), (.112, .80), (.140, .98), (.10, 1.08), (0, 1.10)], 14, tol=.006), CLAY); q2_ = lambda s_, o: V3(*kn)+LS*s_+e*o; s.add(leaf([q2_(-.26, .085), q2_(-.05, .125), q2_(.22, .125), q2_(.52, .085), q2_(.70, .095)], [.02, .115, .118, .070, .004], tuple(e), .60, .020, 4, .020, 0, 2), SECOND)
        s.add(align(ring(0, .118, .050, .026, 18), V3(*kn)+LS*.76, V3(*kn)+LS*1.76), GOLD)
        f.add(throw([(0, .001), (.170, .0, 1), (.196, .018), (.196, .060), (.160, .130), (.120, .185), (0, .200)], 18, .005, wobble=.01, center=(an[0]+.015, an[1])), CLAY)
        for dA in (-.62, 0, .62): c_ = V3(an[0]+.015, an[1], 0); dv = V3(cos(dA), sin(dA), 0); f.add(xf(throw([(0, .0), (.070, .0, 1), (.082, .030), (.066, .085), (0, .115)], 8, .007, squash=.80, wobble=0), c_+dv*.165, (0, 0, dA)), SECOND)
    def pose(B, feet, sash=(0, 0, 0), wave=(0.001, 0, 0, 0)):
        """wave=(大小, 前移, 上下, 俯仰)"""
        W = {'body': B, 'sash': B @ about(sp, *sash), 'wave_weapon': B @ T((wave[1], 0, wave[2])) @ about(WV, 0, wave[3], 0) @ Sc(WV, (max(wave[0], .001), max(wave[0], .001), max(wave[0], .001)))}
        for k in LG:
            x, y, z, p = feet[k]; sx = 1 if k[0] == 'F' else -1; g = 1 if k[1] == 'L' else -1; wv, _ = LG[k].solve(B @ LG[k].S, (x, y, z), (sx, g*.25, .0), W); W['foot'+k] = T(wv) @ Rm(0, p, 0) @ T(-LG[k].W)
        return to_pose(m, W)
    BB = lambda rx=0, ry=0, rz=0, loc=(0, 0, 0), br=0.: about((0, 0, 1.0), rx, ry, rz, loc) @ T(C) @ Matrix.Diagonal((1+br, 1+br, 1+br*.5, 1)) @ T(-Vector(C)); st = lambda **k_: {k: (F0[k][0]+k_.get(k, (0, 0, 0))[0], F0[k][1], F0[k][2]+k_.get(k, (0, 0, 0))[1], k_.get(k, (0, 0, 0))[2]) for k in F0}
    def idle(t):
        a = TAU*t; sh = num(K(t, (0, 0), (.55, 0), (.66, 1), (.76, 1), (.88, 0), (1, 0))); return pose(BB(.022*sin(a), .012*sin(2*a+.5)-.03*sh, .03*sin(a+.6), (0, .030*sin(a), -.055+.012*sin(2*a)-.02*sh), .006*sin(2*a)), st(FR=(.0, .0, 0)), (.03*sin(a+1), .05*sin(2*a), 0))
    v, Tw, du = 2.7, .78, .50
    def walk(t):  # 对角两足几乎同落，前足稍先，着地时瓮身一沉
        a = TAU*t; f = {}
        for k, o in dict(FL=0, RR=.92, FR=.5, RL=.42).items(): x, z, p = gait(t+o, v, Tw, du, .20, ft=.255, hl=.17, h=F0[k][2], off=0, toe=.62, strike=.12, kick=.30); f[k] = (F0[k][0]*(.90)+x, F0[k][1]*.95, z, p)
        s2 = sin(2*a-1.2); B = BB(.050*sin(a-.4), .035+.028*sin(2*a+.2), .035*cos(a), (0, .045*sin(a-.4), -.155+.034*s2)); return pose(B, f, (.06*sin(a-1), .12+.09*sin(2*a-1.6), 0))
    def strike(s, h, D_, big):  # h 命中时刻；big 力度
        q = num(K(s, (0, 0), (h*.62, -1, 'o'), (h*.80, -1), (h, 1, 'i'), (h+.10, 1.06, 'o'), (h+.45, .80), (h+1.0, .06), (h+1.25, -.05), (D_-.02, 0), (D_, 0))); p, n = max(q, 0), max(-q, 0); sh = ringing(s, h, 6, 7, .022*big)
        B = BB(ringing(s, h+.02, 3.0, 4, .02), (-.20*n+.30*p)*(.75+.25*big)+sh, 0, (-.15*n+.17*p, 0, -.055-.03*n-.155*p+sh), .015*n-.012*p); lf = num(K(s, (0, 0), (h*.35, 0), (h*.74, 1, 'o'), (h, 0, 'i'), (D_, 0)))*(.13+.17*max(0, big-1)*2); dx = num(K(s, (0, 0), (h*.35, 0), (h, 1), (h+.70, 1), (h+1.0, 0), (D_, 0))); bk = .07*pulse(s, h+.86, .07)
        f = st(FL=(.16*dx, lf+bk, -.35*lf), FR=(.16*dx, lf*.8+.07*pulse(s, h+.98, .07)*0+bk, -.3*lf), RL=(-.05*0, 0, 0), RR=(0, 0, 0))
        wv = num(K(s, (0, .001), (h*.70, .001), (h*.90, .22), (h+.10, 1.0, 'o3'), (h+.28, 1.06), (h+.62, .001, 'i'), (D_, .001)))*big; fx = num(K(s, (0, -.25), (h, -.10), (h+.12, .10, 'o'), (h+.62, .30), (D_, -.25))); fz = num(K(s, (0, -.35), (h*.8, -.30), (h+.05, .0, 'o'), (h+.25, -.02), (h+.62, -.75, 'i'), (D_, -.35))); return pose(B, f, (0, -.12*n+.50*p*math.exp(-max(0, s-h)*1.5)+ringing(s, h, 2.4, 3, .10), 0), (wv, fx, fz, num(K(s, (0, -.35), (h, -.15), (h+.30, .16), (h+.62, .45), (D_, -.35)))))
    m.clip('idle', 4.0, idle); m.clip('walk', Tw, walk); m.clip('attack', 2.4, lambda t: strike(t*2.4, .5, 2.4, 1.), False, {'hit': .5}); m.clip('surge', 2.4, lambda t: strike(t*2.4, .6, 2.4, 1.38), False, {'hit': .6})
    m.info = dict(v=v, Tc=Tw); m.sock = {'muzzle': ('body', tuple(float(x) for x in at(0, .1, 1.95))), 'top': ('body', (0, 0, 2.6)), 'chest': ('body', (0, 0, 1.4))}; return m

ALL = dict(xt_lotus=lotus, xt_gourd=gourd, xt_urn=urn)
def export(m):
    m.export(OUT); p = f'{OUT}/{m.id}.anim.json'; J = json.load(open(p)); J['sockets'] = {k: {'part': a, 'pos': [round(x, 3) for x in q]} for k, (a, q) in m.sock.items()}; J['walk_speed'] = m.info['v']; json.dump(J, open(p, 'w'), separators=(',', ':'))
if __name__ == '__main__':
    reset()
    for id in [x for x in sys.argv[1:] if x[0] != '-'] or list(ALL):
        Limb2.err = 0.; m = ALL[id](); m.build(); export(m); print(id, json.dumps(check(m), default=float), {c: v[0] for c, v in m.clips.items()}, flush=True)
        if '--shots' not in sys.argv: continue
        if id == 'xt_lotus':
            shots([(m, 'idle', 0, -35), (m, 'idle', 0, -100), (m, 'deployed_idle', 0, -35)], f'{SHOT}/{id}_a.png', 1500, 760, 24, 27, gap=2.0); shots([(m, c, t, -70) for c, t in (('attack', .20), ('attack', .25), ('attack', .45), ('walk', .1), ('walk', .35), ('deploy', .30), ('deploy', .42), ('deploy', .60), ('deployed_attack', .22), ('deployed_attack', .26))], f'{SHOT}/{id}_m.png', 2000, 520, 12, 24, gap=1.95)
        elif id == 'xt_gourd':
            shots([(m, 'idle', 0, -35), (m, 'idle', 0, -100), (m, 'idle', 0, 145)], f'{SHOT}/{id}_a.png', 1500, 720, 24, 28, gap=2.2); shots([(m, c, t, -60) for c, t in (('attack', .12), ('attack', .215), ('attack', .35), ('walk', .05), ('walk', .30), ('walk', .55), ('walk', .8))], f'{SHOT}/{id}_m.png', 2000, 480, 12, 24, gap=2.0)
        else:
            shots([(m, 'idle', 0, -35), (m, 'idle', 0, -100), (m, 'idle', 0, 145)], f'{SHOT}/{id}_a.png', 1500, 800, 24, 25, gap=3.0); shots([(m, c, t, -70) for c, t in (('attack', .15), ('attack', .21), ('attack', .30), ('attack', .42), ('surge', .15), ('surge', .30), ('walk', .05), ('walk', .30))], f'{SHOT}/{id}_m.png', 2000, 560, 12, 20, gap=3.3)
