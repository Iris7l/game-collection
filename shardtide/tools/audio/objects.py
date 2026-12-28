"""器物与材料的构件：两阵营的胎体、沙、水、火、木、铁、弦。全部返回未归一的单声道波形，峰值约 1。"""
from core import *

def nrm(y, p=1.0): return y*(p/(np.max(np.abs(y))+1e-12))

# ---------- 瓷（汐庭）：薄壁、满釉、损耗小、明亮
def porcelain(r, f0, sec=.8, hard=.5, mute=0., wall=.9, rough=.2, bounces=0, gap=.011, click=.22, eta=.0013, split=.004, n=34):
    f, g = modes_vessel(r, f0, n, wall, split=split)
    g = g*np.exp(-((f/f0)/60)**2)
    d = damp(f, eta*(1+8*mute), 7+150*mute, .55+1.2*mute)*r.uniform(.8, 1.25, len(f))
    tc = 10**np.interp(hard, [0, 1], [np.log10(.0011), np.log10(.00009)])
    return strike(r, f, g, d, sec, tc, rough, bounces, gap, .42, click)

# ---------- 粗陶（烬山）：厚壁、有砂、损耗大、低哑；敲上去是“笃”而不是“叮”
def stoneware(r, f0, sec=.6, hard=.45, mute=0., wall=1.5, rough=.55, bounces=0, gap=.014, click=.3, eta=.0085, n=30, air=0.):
    f, g = modes_vessel(r, f0, n, wall, split=.009, jitter=.035)
    g = g*np.exp(-((f/f0)/34)**2)
    d = damp(f, eta*(1+3*mute), 22+130*mute, 2.6)*r.uniform(.75, 1.3, len(f))
    tc = 10**np.interp(hard, [0, 1], [np.log10(.0018), np.log10(.00016)])
    y = strike(r, f, g, d, sec, tc, rough, bounces, gap, .34, click, 1800)
    s = lp(bp(white(r, sec), 700, 5200, 1)*env_ad(sec, .0006, .010), 6000)          # 砂胎表面的磨擦颗粒
    y = y+.16*nrm(s)
    if air: y = y+air*udu(r, f0*.30, sec)[:len(y)]
    return nrm(y)

def udu(r, f0, sec=.7, bend=.18, decay=.11):
    """陶罐腹腔的亥姆霍兹共鸣：手掌离开罐口时音高上扬。"""
    t = tt(sec); f = f0*(1+bend*(1-np.exp(-t/.05))); p = TAU*np.cumsum(f)/SR
    y = (np.sin(p)+.22*np.sin(2.02*p+.4)+.07*np.sin(3.1*p))*np.exp(-t/decay)*np.clip(t/.004, 0, 1)
    b = sweep_bp(colored(r, sec, -1), f*1.0, 5)*np.exp(-t/(decay*.8)); return nrm(y+.35*nrm(b)*np.clip(t/.002, 0, 1))

def shard(r, size, glazed=True):
    """一块碎片落地或相碰。size 0 到 1，越大音越低越长。"""
    f0 = (5200 if glazed else 2700)*(size+.12)**-.62*r.uniform(.8, 1.25)*.62
    f0 = min(f0, 9500); f, g = modes_plate(r, f0, 16)
    eta = r.uniform(.0025, .006) if glazed else r.uniform(.011, .022)
    d = damp(f, eta, 18+30*(1-size), .7 if glazed else 3.)
    sec = float(np.clip(7/d.min(), .02, .4)); return nrm(strike(r, f, g, d, sec, r.uniform(.00007, .0002)*(1+2.2*size)*(1 if glazed else 1.8), .3, 0, click=.3))

def sand_thud(r, sec=.12, f=130, dec=.03):
    t = tt(sec); y = np.sin(TAU*np.cumsum(f*(1+.6*np.exp(-t/.012)))/SR)*np.exp(-t/dec)*np.clip(t/.0025, 0, 1)
    return nrm(y+.4*nrm(lp(white(r, sec), 380))*np.exp(-t/dec))

# ---------- 沙、泥、水
def sand_grain(lo=2200, hi=9000, wet=False):
    def g(r):
        f = np.exp(r.uniform(np.log(lo), np.log(hi))); d = r.uniform(.0004, .0016)*(1.7 if wet else 1); n = n_of(d*6)
        t = np.arange(n)/SR; return r.choice([-1, 1])*np.sin(TAU*f*t+r.uniform(0, 6))*np.exp(-t/d)
    return g
def sand_step(r, sec=.16, wet=0., weight=.3, press=.03):
    """踩沙：先压实（颗粒密集滑移），再蹬离（少量颗粒回落）。wet 越大高频越少、越黏。"""
    t = tt(sec); a1 = .012+.012*weight; t2 = press+r.uniform(.03, .05)*(1+weight)
    e = env_ad(sec, a1, .020+.018*weight)+.5*np.where(t > t2, env_ad(sec, .010, .022), 0)[np.maximum(np.arange(len(t))-n_of(t2), 0)]*(t > t2)
    hi = np.interp(wet, [0, 1], [8800, 3800]); lo = np.interp(wet, [0, 1], [1700, 620])
    y = grains(r, sec, 9500*e+40, sand_grain(lo, hi, wet > .5), (.05, 1), 3.)
    y = nrm(y)+.35*nrm(bp(white(r, sec), lo*.7, hi, 1)*e)
    y = nrm(y)+(.20+.75*weight)*sand_thud(r, sec, 150-70*weight, .018+.03*weight)
    if wet > .3:                                                                # 湿沙：脚底离开时的吮吸声
        fc = np.interp(t, [0, t2, t2+.05, sec], [420, 520, 1250, 1500]); s = sweep_bp(white(r, sec), fc, 5)
        y = nrm(y)+.38*wet*nrm(s*np.where((t > t2-.01) & (t < t2+.06), np.sin(np.pi*np.clip((t-t2+.01)/.07, 0, 1)), 0))
    return nrm(y)
def bubbles(r, sec, rate, rmin=1.2, rmax=7., power=2.):
    return grains(r, sec, rate, lambda q: bubble(q, np.exp(q.uniform(np.log(rmin), np.log(rmax))), q.uniform(.02, .25)), (.1, 1.), power)
def splash(r, sec=.5, size=.4, bright=1.):
    """水花：入水空腔拍击、水冠雾化、气泡群、回落水珠。"""
    t = tt(sec); k = .4+size
    slap = nrm(bp(white(r, sec), 240/k, 2400, 1)*env_ad(sec, .003, .022*k))
    crown = nrm(sweep_bp(white(r, sec), np.interp(t, [0, .05*k, sec], [1500, 4600*bright, 2600]), .7)*env_ad(sec, .014*k, .075*k))
    dens = seg([(0, 60), (.03*k, 420), (.16*k, 190), (sec, 8)], sec)
    b = nrm(bubbles(r, sec, dens*(.6+size), .9, 3.2+9*size))
    dr = grains(r, sec, seg([(0, 0), (.08*k, 10), (.2*k, 130*size+40), (sec, 6)], sec), lambda q: bubble(q, q.uniform(.45, 1.7), .1, .03), (.1, 1), 2.5)
    y = .75*slap+.55*crown+.62*b+.35*nrm(dr)
    if size > .5:
        th = np.sin(TAU*np.cumsum(np.interp(t, [0, .09, sec], [120, 62, 50]))/SR)*env_ad(sec, .008, .07*k); y = y+.6*size*th
    return nrm(y)

# ---------- 火
def crackle(r, sec, rate, lo=700, hi=7500, power=3.5):
    """木炭爆裂：极短的阶跃脉冲激励小腔体，振幅幂律分布，偶有连爆。"""
    def g(q):
        f = np.exp(q.uniform(np.log(lo), np.log(hi))); d = q.uniform(.0005, .004); n = n_of(min(.03, d*7)); t = np.arange(n)/SR
        c = np.sin(TAU*f*t)*np.exp(-t/d)+.7*q.standard_normal(n)*np.exp(-t/(d*.35)); return c*q.choice([-1, 1])
    k = zeros(sec); rt = np.broadcast_to(np.asarray(rate, float), (len(k),))
    mod = np.clip(slow(r, sec, 5, -.4, 2.0), .05, None); return grains(r, sec, rt*mod, g, (.03, 1), power)
def flame(r, sec, body=.6, flut=8.):
    """火舌：低频湍流受 1 到 15 赫兹扑动调制，外加气流嘶声。"""
    a = lp(np.abs(colored(r, sec, -.6)), flut, 2); a = np.clip(a/(np.mean(a)+1e-9), 0, 3)**1.6
    low = nrm(bp(colored(r, sec, -1.6), 45, 420, 1)*a); hiss = nrm(bp(white(r, sec), 1800, 9000, 1)*np.clip(slow(r, sec, 9, .1, 1), 0, 1)*(.4+.6*a))
    return nrm(body*low+.22*hiss)
def kiln_roar(r, sec, power=.5):
    """炉膛：燃烧噪声激励窑室与烟道的驻波，火力越大共鸣越强、越稳。"""
    n = colored(r, sec, -1.); y = zeros(sec)
    f0 = 44+16*power
    for k, (m, q, g) in enumerate([(1, 6, 1.), (2.03, 7, .8), (3.02, 8, .5), (4.9, 7, .32), (7.3, 6, .22), (11.2, 5, .12)]):
        y += g*nrm(sweep_bp(n, f0*m*(1+.035*(slow(r, sec, 2.2)-.5)), q*(.6+power)))*(1-.35*slow(r, sec, 5+k))
    a = lp(np.abs(colored(r, sec, -1)), 6+7*power, 2); a = a/np.mean(a)
    y = nrm(y)*(.55+.45*a)
    return nrm(nrm(y)+(.18+.30*power)*flame(r, sec, .7, 10)+(.05+.16*power)*nrm(bp(white(r, sec), 900, 3800, 1)*(.5+.5*a)))
def blast(r, sec=1.6, T=.010, f_pipe=58, power=1.):
    """炮口：弗里德兰德压力波，激励多节窑管的驻波，随后湍流排气。"""
    t = tt(sec); p = (1-t/T)*np.exp(-1.2*t/T)*np.clip(t/.0004, 0, 1)
    crack = nrm(hp(white(r, sec), 900, 1)*np.exp(-t/.0065))*.55
    pipe = zeros(sec)
    for m, g, d in [(1, 1, .16), (3.02, .55, .10), (4.96, .34, .07), (7.1, .2, .05), (9.2, .12, .035)]:
        f = f_pipe*m*r.uniform(.985, 1.015)*(1+.35*np.exp(-t/.03)); pipe += g*np.sin(TAU*np.cumsum(f)/SR+r.uniform(0, .5))*np.exp(-t/d)
    ex = nrm(sweep_bp(colored(r, sec, -.8), np.interp(t, [0, .05, .4, sec], [1900, 750, 260, 130]), .6)*env_ad(sec, .002, .13*power))
    return sat(.9*p+crack+.95*nrm(pipe)*np.clip(t/.003, 0, 1)+.75*ex, 1.7)

# ---------- 木、铁、弦、风
def wood(r, f0=420, sec=.25, hard=.4, dry=1.):
    f = f0*np.array([1, 2.57, 4.1, 5.05, 6.9, 8.6, 11.3])*(1+r.normal(0, .03, 7)); g = np.array([1, .7, .5, .42, .3, .2, .12])*r.uniform(.6, 1.2, 7)
    return nrm(strike(r, f, g, damp(f, .013*dry, 35, 4), sec, np.interp(hard, [0, 1], [.0016, .0003]), .4, 1, .016, .3, .25, 1500))
def iron(r, f0=1250, sec=.7, hard=.7, mute=0., n=20):
    """铁件：梁式模态，频率比稀疏，衰减长而冷。"""
    k = np.arange(1, n+1); f = f0*((k+.5)**2/2.25)*(1+r.normal(0, .02, n)); f = f[f < 19000]; f = np.concatenate([f, f*1.013+f0*r.uniform(.2, .7)]); f = f[f < 20000]
    g = r.uniform(.3, 1, len(f))/(1+.09*np.arange(len(f)))
    return nrm(strike(r, f, g, damp(f, .0011*(1+20*mute), 9+90*mute, .35), sec, np.interp(hard, [0, 1], [.0008, .00008]), .2, 1, .008, .4, .25))
def bronze(r, f0, sec=2.4, hard=.35, glow=1.):
    """钵与金声：m≥2 环向模态的薄壁金属钵，近简并对产生缓慢拍频，起音柔。"""
    ra = np.array([1, 2.71, 5.06, 7.95, 11.4, 15.3]); f = []; g = []
    for i, m in enumerate(ra):
        b = r.uniform(.25, .9)*(1+.5*i); f += [f0*m-b, f0*m+b]; a = [1, .62*glow, .36*glow, .2*glow, .1*glow, .05*glow][i]; g += [a, a*r.uniform(.5, .9)]
    f, g = np.array(f), np.array(g); ok = f < 18000; f, g = f[ok], g[ok]
    return nrm(strike(r, f, g, .9+.0009*np.pi*f+.10*(f/1000)**2, sec, np.interp(hard, [0, 1], [.0026, .0002]), .1, 0, click=.05))
def string_twang(r, f0=95, sec=.35):
    t = tt(sec); y = zeros(sec)
    for k in range(1, 26):
        fk = f0*k*np.sqrt(1+.0007*k*k)*(1+.25*np.exp(-t/.02)/k**.3); y += np.sin(np.pi*k*.37)/k**.75*np.sin(TAU*np.cumsum(fk)/SR+r.uniform(0, .4))*np.exp(-t/(.085/(1+.10*k)))
    return nrm(y*np.clip(t/.0006, 0, 1)+.15*bp(white(r, sec), 1200, 7000, 1)*np.exp(-t/.008))
def whoosh(r, sec=.28, f1=500, f2=1700, q=1.6, peak=.55, tone=0.):
    """挥动：气流带通中心随速度先升后降；tone 加入细杆的风鸣。"""
    t = tt(sec)/sec; v = np.where(t < peak, np.sin(np.pi/2*t/peak)**2, np.cos(np.pi/2*(t-peak)/(1-peak))**1.4)
    y = sweep_bp(white(r, sec), f1+(f2-f1)*v, q)*v**2.2; y = nrm(y)+.35*nrm(sweep_bp(white(r, sec), (f1+(f2-f1)*v)*2.7, 1.)*v**3)
    if tone: y = nrm(y)+tone*nrm(sweep_bp(white(r, sec), (f1+(f2-f1)*v)*1.15, 14)*v**2)
    return nrm(y)
def scrape(r, sec, f0, glazed=True, speed=None, rate=260):
    """陶瓷相磨：粗糙面逐个咬合，以抖动脉冲列激励胎体。"""
    v = np.ones(n_of(sec)) if speed is None else speed
    exc = grains(r, sec, rate*v+1, lambda q: hertz(q.uniform(.00010, .0004), q, .5)*q.choice([-1, 1]), (.05, 1), 2.)+.02*white(r, sec)*v
    f, g = modes_vessel(r, f0, 22, 1.2) if glazed else modes_plate(r, f0, 20)
    h = ring(f, g, damp(f, .006 if glazed else .02, 60, 2.), .15); return nrm(conv(exc, h)[:n_of(sec)])
def breath(r, sec, f0, q=9, slope=-.5):
    """吹奏大瓮口：气流噪声与腔体共鸣耦合。"""
    n = colored(r, sec, slope); y = sweep_bp(n, f0, q)
    return y

def fracture(r, tier, glazed=True, floor='sand'):
    """碎裂。tier 0 到 3：小兵、骑与支援、器械、巨器。
    三段：裂纹贯穿的爆音与母体的短促悲鸣；碎片初次迸散互撞；大片落沙、小片弹跳、细屑滚落。"""
    sec = [1.15, 1.6, 2.4, 3.6][tier]; N = [26, 44, 80, 150][tier]; spread = [.16, .24, .40, .62][tier]
    f_body = ([980, 640, 360, 205] if glazed else [520, 340, 205, 118])[tier]*r.uniform(.9, 1.1)
    y = zeros(sec); t = tt(sec)
    # 裂纹：主裂加二到四条次裂，间隔几毫秒，越大越散
    nc = r.integers(2, 4)+tier; ts = np.concatenate([[0], np.sort(r.uniform(.001, .012+.02*tier, nc))])
    for i, c in enumerate(ts):
        k = nrm(hp(white(r, .05), 1500 if glazed else 700, 1)*np.exp(-tt(.05)/r.uniform(.0012, .004)*(1 if glazed else .8)))
        add(y, k, c, (.85 if i == 0 else r.uniform(.25, .65)))
    # 母体：碎裂瞬间刚度骤失，模态迅速变低变闷
    body = porcelain(r, f_body, .5, .8, wall=1.1, eta=.0016) if glazed else stoneware(r, f_body, .5, .7, air=.4)
    tb = [.022, .034, .055, .085][tier]; add(y, body*np.exp(-tt(.5)/tb), .0004, .95)
    if tier >= 1: add(y, sand_thud(r, .5, [0, 105, 78, 56][tier], [0, .05, .085, .15][tier]), .004+.01*tier, [0, .5, .75, .95][tier])
    # 碎片：幂律大小，各有自己的飞行时间与弹跳
    s = np.sort(r.pareto(1.7, N)+.02)[::-1]; s = np.clip(s/s[0]*[.55, .75, 1., 1.][tier], .004, 1)
    gl = .0
    for i, a in enumerate(s):
        tf = .010+r.gamma(2.0, spread/3.2)*(.6+.6*(1-a)); v = r.uniform(.5, 1.); amp = (a**.55)*v*.62
        nb = int(r.integers(1, 3 if a > .5 else 6))
        w = shard(r, a, glazed)
        for b in range(nb):
            if tf > sec-.02: break
            soft = r.uniform() < (.45 if floor == 'sand' else .1)                     # 落沙的一次闷，磕到别片的一次亮
            add(y, lp(w, 1500) if soft else w, tf, amp*(.8 if soft else 1.)); 
            if soft and a > .25: add(y, sand_step(r, .07, .2, .3*a), tf, amp*.5)
            tf += .055*v*(.5+a)*r.uniform(.6, 1.3)+.008; v *= r.uniform(.42, .68); amp = (a**.55)*v*.62
    # 细屑
    du = seg([(0, 0), (.02, 1), (spread, .8), (sec*.7, .10), (sec, 0)], sec)
    y += [.20, .24, .28, .34][tier]*nrm(grains(r, sec, [220, 330, 520, 800][tier]*du+.5, lambda q: shard(q, q.uniform(.0, .02), glazed)[:900], (.04, 1), 3.))
    y += [.07, .10, .15, .2][tier]*nrm(bp(white(r, sec), 900, 6500, 1)*du**1.5)
    if tier >= 2:
        rb = grains(r, sec, [0, 0, 26, 40][tier]*du, lambda q: stoneware(q, q.uniform(150, 420), .16, .3, .3), (.1, 1), 2.); y += .4*nrm(rb)
        y += .28*nrm(lp(colored(r, sec, -1.2), 240)*du)
    return y
