"""滩鳗 ny_eel：一人多长的泥鳗，泥条盘成的身子贴着地走，抬着头。背鳍是一排碎瓷与贝片，身上横抹着几道颜料。"""
from mud import *
import units
N = 12; L0 = 2.55; SF = .86     # 节数、全长、SF 是锚点（着地的胸口）到鼻尖的弧长
def rad(s):  # s 从颈口 0 到尾尖 1
    return float(np.interp(s, [0, .10, .28, .50, .72, .90, 1.], [.112, .128, .168, .160, .118, .066, .026]))
G = 160; SS = np.linspace(0, L0, G+1); DS = L0/G
def spine(anchor, yaw, pitch, z=None):
    """由每处的偏航、俯仰积分出背线：锚点在弧长 SF 处。s 自头向尾。z 贴地处按粗细抬高。"""
    T = np.stack([np.cos(pitch)*np.cos(yaw), np.cos(pitch)*np.sin(yaw), np.sin(pitch)], 1); k = int(round(SF/DS)); P = np.zeros((G+1, 3)); P[k] = anchor
    for i in range(k-1, -1, -1): P[i] = P[i+1]+(T[i]+T[i+1])/2*DS
    for i in range(k+1, G+1): P[i] = P[i-1]-(T[i]+T[i-1])/2*DS
    g = np.array([rad(max(0, (s-.05)/(L0-.05))) for s in SS])*.94; m = np.arange(G+1) >= k; P[m, 2] = np.maximum(P[m, 2]*0+g[m]+(z[m] if z is not None else 0), 0); d = P[k, 2]-(anchor[2]); P[:k, 2] += d
    return P, T
def frame(P, T, s, roll=0.):
    x = s/DS; i = min(G-1, int(x)); u = x-i; p = P[i]*(1-u)+P[i+1]*u; j0, j1 = max(0, i-2), min(G, i+3); t = Vector(P[j0]-P[j1]).normalized(); y = Vector((0, 0, 1)).cross(t).normalized(); z = t.cross(y); return Matrix.Translation(p) @ Matrix((t, y, z)).transposed().to_4x4() @ Matrix.Rotation(roll, 4, 'X')
def neck(lift, tuck=0., head=0.):
    """颈的俯仰：自胸口起逐渐抬到 lift，再收平，头另加 head。"""
    u = np.clip(SS/SF, 0, 1); q = lift*np.sin(PI*np.clip(1.10-u, 0, 1)**.85)**1.0*1.0; return np.where(SS < SF, q+tuck*np.sin(TAU*np.clip(1-u, 0, 1))*.5+head*np.clip(1-u*4.5, 0, 1), 0.)
CUT = [.13]+[.13+(L0-.13)*((i+1)/N)**.93 for i in range(N)]
class ERig: miss = {}
def build():
    m = MudModel('ny_eel'); m.k = 1.08; AN = np.array([.28, 0, .15]); base = dict(lift=1.38, tuck=0., head=-.80)
    yw0 = .55*np.sin(TAU*(SS-SF)/2.1)*np.clip((SS-SF)/.5, 0, 1); P0, T0 = spine(AN, yw0, neck(**base)); F0 = {}
    hd = m.part('skull'); H0 = frame(P0, T0, .13); F0['skull'] = H0; tl = lambda q: tuple(H0 @ V3(q))
    # 头：扁阔的铲头，两侧拇指按出的眼窝；上唇压着下颌
    c = Clay(.05, 11, .010, 9); [c.ell(H0 @ V3(p), r, H0.to_euler()) for p, r in (((.03, 0, .01), (.15, .125, .115)), ((.15, 0, .015), (.14, .115, .075)), ((.25, 0, .005), (.085, .088, .048)))]
    for y in (1, -1): c.ell(H0 @ V3((.115, y*.075, .070)), (.055, .042, .040), H0.to_euler())
    c.box(H0 @ V3((.24, 0, -.085)), (.20, .2, .060), .01, H0.to_euler(), .025, 's')
    for y in (1, -1): p = H0 @ V3((.135, y*.112, .070)); c.dent(p, .034, .042); c.dent(H0 @ V3((.315, y*.030, .028)), .014, .016)
    c.prints(5, (.036, .048), (.014, .022), lambda p, n: (H0.inverted() @ V3(p)).x < .08, 1.5, 4); hd.clay(c.mesh(820, .011), MAIN, [(lambda p: (lambda q: min(q.z-.052-.02*sin(q.y*40), .22-q.x))(H0.inverted() @ p), SECOND, 1.)])
    jw = m.part('skull_jaw'); c = Clay(.04, 12, .008, 9); [c.ell(H0 @ V3(p), r, H0.to_euler()) for p, r in (((.06, 0, -.055), (.10, .092, .048)), ((.18, 0, -.058), (.12, .080, .034)), ((.26, 0, -.052), (.060, .058, .026)))]; jw.clay(c.mesh(230, .012), CLAY)
    JP = V3((.03, 0, -.045))
    for i, (x, y, k) in enumerate(((.30, .030, 1), (.30, -.034, 1), (.245, .068, 1), (.24, -.070, 1), (.17, .088, .8), (.17, -.088, .8))): hd.add(tf(lathe([(.015*k, .012), (.012*k, -.018), (0, -.050*k)], segs=5, sub=1, squash=.6), H0 @ Matrix.Translation((x, y, -.020)) @ Matrix.Rotation(.25, 4, 'Y')), SECOND)
    for i, (x, y) in enumerate(((.275, .052), (.27, -.054), (.21, .076), (.205, -.076))): jw.add(tf(lathe([(.013, -.012), (.010, .014), (0, .042)], segs=5, sub=1, squash=.6), H0 @ Matrix.Translation((x, y, -.040))), SECOND)
    for y in (1, -1): hd.add(tf(tube([(.24, y*.08, -.015), (.29, y*.15, -.05), (.27, y*.20, -.13), (.20, y*.215, -.19)], [.014, .011, .009, .004], segs=5, sub=2), H0), CLAY)   # 须
    # 身子：每节两端圆、互相套住，节缝正是盘泥条的缝
    names = []; g = np.random.default_rng(5); ns = noisef(4, 6.)
    for i in range(N):
        a, b = CUT[i], CUT[i+1]; n = f'seg{i}'; names.append(n); p = m.part(n); F0[n] = frame(P0, T0, (a+b)/2); pts = [P0[min(G, int(round(x/DS)))] for x in np.linspace(a, b, 4)]; rs = [rad((x-.05)/(L0-.05)) for x in np.linspace(a, b, 4)]; c = Clay(.03, 20+i, .010, 8); c.chain(pts, [r*1.0 for r in rs]); mid = (a+b)/2; M = F0[n]; r = rad((mid-.05)/(L0-.05)); I = M.inverted()
        c.ell(M @ V3((0, 0, .02)), (min(.10, r*.8), r*1.03, r*1.03), M.to_euler()); c.coils(P0[int(a/DS)], P0[min(G, int(b/DS))], (b-a)/2., .012*min(1, r/.11), i, .25)
        if i < 9: c.prints(5, (.034, .050), (.013, .022), lambda x, nn: nn[2] > -.3, 1.4, i+3)
        if r > .09: c.ell(M @ V3((0, 0, r*.62)), ((b-a)*.55, .05, .055), M.to_euler())
        w_ = [.052, .040, .060, .046, .058, .040, .052, .046, .040, .034, .05, .05][i]; tris = [230, 250, 270, 280, 280, 270, 250, 220, 190, 150, 120, 90][i]
        stripe = lambda q, I=I, w_=w_, r=r, i=i: (lambda v: min(w_*(1+.35*sin(v.y*14+i*2.1))-abs(v.x+.025*sin(v.y*19+i*1.7)), v.z+r*(.35*sin(i*2.4)+.05)+(.5*v.y if i%4==1 else -.5*v.y)))(I @ q); belly = lambda q, I=I, r=r: -(I @ q).z-r*.45+.012*ns(q*2)
        p.clay(c.mesh(tris, .013), MAIN, [(belly, SECOND if i < 5 else CLAY, 0.)]+([(stripe, SECOND, 1.)] if i % 2 == 1 or i in (0,) else []), .013)
        # 背鳍
        for k in range(3 if i < 9 else 1):
            x = (k-1)*(b-a)*.30 if i < 9 else 0; h = r*(.62+.35*sin(PI*min(1, (i+1.5)/8)))*g.uniform(.8, 1.15); Q = M @ Matrix.Translation((x, g.uniform(-.008, .008), r*.98)) @ Matrix.Rotation(-.50, 4, 'Y') @ Matrix.Rotation(PI/2+g.uniform(-.25, .25), 4, 'Z')
            if i in (1, 4, 7) and k == 1: p.add(tf(xf(mussel(h*2.1, h*.75, h*.35, 6, 5), rot=(0, -PI/2, 0)), M @ Matrix.Translation((x+.02, .012, r*.85)) @ Matrix.Rotation(-.45, 4, 'Y') @ Matrix.Rotation(PI/2, 4, 'Z')), SECOND)
            else: p.add(tf(shard(h*.70, i*3+k, .016, .4), Q), SECOND)
    # 颈上的染布，胸口两片蚌壳当胸鳍
    c = Clay(.02, 1, 0.); c.chain([P0[int(x/DS)] for x in (.16, .28, .40)], [.128, .135, .145]); q = F0['seg0']; s0 = m.parts[2]
    s0.add(band(c, q @ Matrix.Rotation(PI/2, 4, 'Y'), .085, .022, 24, seed=3, wav=.008, far=.4), CLOTH, 1.); k = q @ V3((-.01, .02, -.155)); s0.add(xf(lump(.034, 3, .3, 1), k), CLOTH, 1.)
    fn = []
    for y in (1, -1):
        n = 'finL' if y > 0 else 'finR'; M = F0['seg3']; pv = M @ V3((.02, y*.13, -.02)); f = m.part(n, pv); fn.append((n, pv, y)); f.add(tf(mussel(.36, .125, .050, 8, 7), M @ Matrix.Translation((.02, y*.13, -.02)) @ Matrix.Rotation(y*(PI/2+.65), 4, 'Z') @ Matrix.Rotation(.28, 4, 'Y')), SECOND)
    tr = m.part('treadmill'); tr.add(mesh([(-.01, 0, -.06), (.01, .004, -.06), (.01, -.004, -.06)], [(0, 1, 2)]), CLAY)
    def pose(anchor, yaw, pitch, jaw=0., z=None, flap=0., x=0., roll=0., hy=0., sq=0.):
        P, T = spine(np.asarray(anchor, float), yaw, pitch, z); W = {}
        def F(s, r=0.): return frame(P, T, s, r)
        H = F(.13) @ Matrix.Rotation(hy, 4, 'Z') @ Matrix.Rotation(roll, 4, 'X'); W['skull'] = H @ F0['skull'].inverted(); W['skull_jaw'] = H @ Matrix.Translation(JP) @ Matrix.Rotation(jaw, 4, 'Y') @ Matrix.Translation(-JP) @ F0['skull'].inverted()
        for i, n in enumerate(names):
            k = 1+sq*sin(PI*min(1, (i+2)/7.)); W[n] = F((CUT[i]+CUT[i+1])/2) @ Matrix.Diagonal((1, k, 2-k, 1)) @ F0[n].inverted()
        for n, pv, y in fn: W[n] = W['seg3'] @ Matrix.Translation(pv) @ F0['seg3'].to_3x3().to_4x4() @ Matrix.Rotation(y*flap, 4, 'X') @ F0['seg3'].to_3x3().to_4x4().inverted() @ Matrix.Translation(-pv)
        W['treadmill'] = Matrix.Translation((x, 0, 0)); return W
    env = lambda a, b: a+(b-a)*np.clip((SS-SF*.7)/(L0-SF), 0, 1)
    def idle(t):    # 身子盘着缓缓蠕动，头左右嗅，偶尔张一下嘴
        a = TAU*t; y = env(.10, .95)*np.sin(TAU*(SS-SF)/1.75+.35*sin(a)+.4)*np.clip((SS-SF*.7)/.4, 0, 1)+.22*np.sin(a)*np.clip(1-SS/SF, 0, 1)*1.2; k = bell(t*4, 2.6, .5)
        return pose(AN+np.array([-.02+.012*sin(a), .02*sin(a), 0]), y, neck(1.38+.05*sin(a*2)+.10*k, .10*sin(a), -.80-.10*sin(a*2)-.15*k), jaw=.05+.03*sin(2*a)+.40*k, flap=.10*sin(2*a), roll=.05*sin(a), hy=.18*sin(a+.8), sq=.03*sin(2*a))
    V = 5.4/m.k; T_ = .45; LM = V*T_
    def walk(t):    # 全身循着同一条蛇线走：每一点都踩着前一点的路，横向不打滑
        ph = TAU*t; A = env(.20, .85); y = A*np.sin(TAU*(SS)/LM*1.10+ph+.6)*1.; return pose(AN+np.array([0, .10*sin(ph+TAU*SF/LM-.9), 0]), y, neck(1.12+.05*sin(2*ph), .12*sin(2*ph), -.60-.05*sin(2*ph)), jaw=.06+.05*sin(ph), flap=.25+.22*sin(2*ph), x=.5-t*V*T_, roll=.14*sin(ph), hy=-.10*sin(ph+.4), sq=.05*sin(2*ph))
    AT = 1.0
    def attack(t):  # 颈弓成弹簧，猛地弹直咬出去，甩头撕扯，再缩回
        s = t*AT; lf, tk, hh, ax, jw_ = key(s, [(0, (1.38, 0, -.80, 0, .05)), (.12, (1.55, 1.45, -1.15, -.20, .30), 'o'), (.20, (.58, -.35, -.58, .34, .95), 'x'), (.27, (.52, -.30, -.50, .40, .0), 'o'), (.42, (.46, -.1, -.32, .36, .06)), (.66, (.85, .3, -.50, .08, .05)), (AT, (1.38, 0, -.80, 0, .05))])
        sh = .55*sin((s-.27)*TAU*5.5)*max(0, 1-(s-.27)/.30) if s > .27 else 0.; y = env(.10, .95)*np.sin(TAU*(SS-SF)/(1.75+.9*max(0, ax))+.4)*np.clip((SS-SF*.7)/.4, 0, 1)*(1-.55*max(0, ax/.4))+sh*np.clip(1-SS/SF, 0, 1)**1.5
        return pose(AN+np.array([ax-.02, 0, 0]), y, neck(lf, tk, hh), jaw=jw_, flap=key(s, [(0, 0), (.12, .7), (.2, .05), (.5, .2), (AT, 0)]), hy=sh*.6, roll=sh*.6, sq=key(s, [(0, 0), (.12, .12), (.2, -.10), (.4, .05), (AT, 0)]))
    def idle_(t): return idle(t)
    m.clip('idle', 4., idle_); m.clip('walk', T_, walk); m.clip('attack', AT, attack, False, {'hit': .2}); return m, None
if __name__ == '__main__': reset(); m, rig = build(); finish(m, rig, 0, [('walk', [0, .1, .2, .3]), ('attack', [.1, .16, .2, .27]), ('idle', [1., 2.6, 3.4])], 2.0, .45)
