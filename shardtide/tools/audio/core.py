"""62 号 · 陶瓷与火的物理建模合成基础库（numpy / scipy，48 kHz 单声道）。
思路：器物 = 一组带阻尼的壳体模态；敲击 = 赫兹接触力脉冲（硬、快则短而亮）；
碎裂 = 母体模态骤断 + 幂律分布的碎片各自弹跳；火与水 = 有统计结构的颗粒 + 湍流噪声。"""
import numpy as np
from scipy import signal
SR = 48000
TAU = 2*np.pi

def n_of(sec): return max(1, int(round(sec*SR)))
def zeros(sec): return np.zeros(n_of(sec))
def tt(sec): return np.arange(n_of(sec))/SR
def db(x): return 10**(x/20)

def add(dst, src, at=0.0, gain=1.0):
    """把 src 叠加到 dst 的 at 秒处，超出部分自动截去。"""
    i = int(round(at*SR))
    if i < 0: src = src[-i:]; i = 0
    n = min(len(src), len(dst)-i)
    if n > 0: dst[i:i+n] += src[:n]*gain
    return dst

def conv(a, b): return signal.fftconvolve(a, b)

# ---------------------------------------------------------------- 滤波
def bp(x, lo, hi, order=2):
    lo = max(lo, 15); hi = min(hi, SR*.49)
    return signal.sosfilt(signal.butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, min(f, SR*.49), 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'high', fs=SR, output='sos'), x)
def tilt(x, f0, dboct):
    """以 f0 为支点的倾斜滤波，单位分贝每倍频程；零相位频域实现。"""
    n = len(x); N = 2**int(np.ceil(np.log2(n+2048)))
    X = np.fft.rfft(x, N); f = np.maximum(np.fft.rfftfreq(N, 1/SR), 20)
    X *= 10**(np.log2(f/f0)*dboct/20)
    return np.fft.irfft(X, N)[:n]

# ---------------------------------------------------------------- 噪声
def white(r, sec): return r.standard_normal(n_of(sec))
def colored(r, sec, slope):
    """功率谱约为 f^slope 的噪声。slope = -1 粉红，-2 棕。"""
    n = n_of(sec); N = 2**int(np.ceil(np.log2(n+1)))
    X = np.fft.rfft(r.standard_normal(N)); f = np.maximum(np.fft.rfftfreq(N, 1/SR), 20)
    x = np.fft.irfft(X*(f/1000)**(slope/2), N)[:n]
    return x/ (np.std(x)+1e-12)
def slow(r, sec, rate, lo=0., hi=1., smooth=3):
    """缓慢随机曲线（三次插值），rate 为每秒控制点数。"""
    n = n_of(sec); m = int(sec*rate)+4
    from scipy.interpolate import PchipInterpolator
    p = PchipInterpolator(np.arange(m)/rate, r.uniform(lo, hi, m))
    return p(np.arange(n)/SR)
def sweep_bp(x, fc, q):
    """中心频率随时间变化的带通：状态变量滤波器逐样本运行（用 numba 不可得时的分块近似，块长 64，带重叠）。"""
    n = len(x); fc = np.broadcast_to(np.asarray(fc, float), (n,)); q = np.broadcast_to(np.asarray(q, float), (n,))
    B = 128; w = np.hanning(2*B+1)[:-1]; out = np.zeros(n+2*B); xp = np.concatenate([np.zeros(B), x, np.zeros(2*B)])
    pre = 1024
    xpp = np.concatenate([np.zeros(pre), xp])
    for s in range(0, n+B, B):
        c = min(max(s, 0), n-1); f = float(np.clip(fc[c], 20, SR*.45)); Q = float(max(q[c], .3))
        b, a = signal.iirpeak(f, Q, fs=SR)
        seg = signal.lfilter(b, a, xpp[s:s+pre+2*B])[pre:]
        out[s:s+2*B] += seg[:len(out[s:s+2*B])]*w[:len(out[s:s+2*B])]
    return out[B:B+n]

# ---------------------------------------------------------------- 激励
def hertz(tc, r=None, rough=.0):
    """赫兹接触力：sin^1.5 脉冲，tc 秒。rough 加入接触面粗糙造成的力抖动。面积归一。"""
    n = max(3, int(tc*SR*8)); t = np.linspace(0, np.pi, n)       # 八倍过采样后抽取，避免极短脉冲失真
    f = np.sin(t)**1.5
    if r is not None and rough > 0: f *= np.clip(1+rough*signal.lfilter([.35], [1, -.65], r.standard_normal(n)), 0, None)
    f = np.concatenate([np.zeros(40), f, np.zeros(40)])
    f = signal.resample_poly(f, 1, 8, window=('kaiser', 7.0)) if n > 24 else signal.resample_poly(np.pad(f, 64), 1, 8)
    return f/ (np.sum(np.abs(f))+1e-12)

# ---------------------------------------------------------------- 模态
def modes_vessel(r, f0, n=36, wall=1.0, open_mouth=True, split=.004, jitter=.02):
    """敞口壳体（碗、瓶、罐）的弯曲模态比。环向数 m≥2：m(m²-1)/√(m²+1)，叠加轴向族；
    每个环向模态因不圆与把手裂成一对，产生瓷器特有的轻微拍频。wall 越大壁越厚，轴向族越密。"""
    fs, ph = [], []
    base = 2*3/np.sqrt(5)
    for ax in range(0, 5):
        for m in range(2, 14):
            f = m*(m*m-1)/np.sqrt(m*m+1)/base
            f = np.sqrt(f**2 + (ax*(1.55+.35*wall))**2*(1+.10*m))
            g = 1/(1+.55*ax)/(m-1)**.35
            s = split*r.uniform(.3, 1.7)
            j = 1+r.normal(0, jitter)
            fs += [f*j*(1-s), f*j*(1+s)]; ph += [g*r.uniform(.45, 1), g*r.uniform(.15, .8)]
    fs = np.array(fs)*f0; ph = np.array(ph)
    k = np.argsort(fs)[:n*2]; fs = fs[k]; ph = ph[k]
    ok = fs < 20500
    return fs[ok], ph[ok]*r.choice([-1, 1], ok.sum())

def modes_plate(r, f0, n=28, aspect=None, jitter=.05):
    """不规则陶片：自由边薄板模态（近似 (m²+n²a²)），破片形状不规则故抖动较大。"""
    a = aspect or r.uniform(.55, 1.0)
    L = sorted((m*m+(k*a)**2+.6*m*k*a) for m in range(0, 9) for k in range(0, 9) if m+k >= 2)
    L = np.array(L[:n]); L = L/L[0]
    fs = f0*L*(1+r.normal(0, jitter, len(L))); g = r.uniform(.25, 1, len(L))*r.choice([-1, 1], len(L))/(1+.10*np.arange(len(L)))
    ok = fs < 20500
    return fs[ok], g[ok]

def damp(fs, eta, a0=0., f2=0.):
    """每秒衰减率：材料损耗 π·η·f + 支撑损耗 a0 + 高频空气与釉层损耗 f2·f²(kHz)。"""
    return np.pi*eta*fs + a0 + f2*(fs/1000)**2

def ring(fs, gs, ds, sec, sub=None, r=None):
    """求模态脉冲响应之和。sub 可为包络（衰减率的时变倍数，用于手捂、裂缝、入水）。"""
    n = n_of(sec); t = np.arange(n)/SR; y = np.zeros(n)
    for f, g, d in zip(fs, gs, ds):
        m = min(n, int(9.5/d*SR)+8)
        y[:m] += g*np.exp(-d*t[:m])*np.sin(TAU*f*t[:m])
    return y

def strike(r, fs, gs, ds, sec, tc, rough=.25, bounces=0, gap=.012, rest=.45, click=.25, clickhp=3000):
    """用接触力激励一组模态。bounces 为微弹跳次数，click 为器身被瞬时加速产生的直达声。"""
    h = ring(fs, gs, ds, sec)
    frc = zeros(sec); t0 = .0012; a = 1.; g = gap
    for i in range(bounces+1):
        add(frc, hertz(tc*r.uniform(.85, 1.2)*(1+.25*i), r, rough), t0, a)
        t0 += g*r.uniform(.8, 1.2); a *= rest*r.uniform(.7, 1.2); g *= rest**.5
    y = conv(frc, h)[:len(h)]
    y /= np.max(np.abs(y))+1e-12
    if click > 0:
        d = np.diff(np.diff(frc, prepend=0), prepend=0); d = hp(d, clickhp, 1); d /= np.max(np.abs(d))+1e-12
        y = y+click*d
    return y

# ---------------------------------------------------------------- 包络与颗粒
def env_ad(sec, att, dec, curve=1.0):
    t = tt(sec); a = np.clip(t/max(att, 1e-5), 0, 1); a = .5-.5*np.cos(np.pi*a)
    return a*np.exp(-np.maximum(t-att, 0)/dec)**curve
def seg(points, sec):
    """分段包络 [(t, v)…]，余弦缓动。"""
    t = tt(sec); p = np.array(points, float); y = np.interp(t, p[:, 0], p[:, 1])
    k = max(3, int(.004*SR)); w = np.hanning(k); return np.convolve(np.pad(y, k, 'edge'), w/w.sum(), 'same')[k:-k]

def grains(r, sec, rate, grain, amp=(.2, 1.), power=2.0):
    """泊松颗粒流。rate 可为常数或每样本数组（次每秒）；grain(r) 返回一个波形；振幅按幂律分布（多小少大）。"""
    out = zeros(sec); n = len(out); rt = np.broadcast_to(np.asarray(rate, float), (n,))
    cum = np.cumsum(rt)/SR; k = r.poisson(cum[-1]); u = np.sort(r.uniform(0, cum[-1], k))
    pos = np.searchsorted(cum, u)
    for p in pos:
        a = amp[0]+(amp[1]-amp[0])*r.uniform()**power
        g = grain(r); m = min(len(g), n-p)
        if m > 0: out[p:p+m] += a*g[:m]
    return out

def bubble(r, radius_mm, rise=.1, sec=None, damp_k=1.):
    """气泡（Minnaert）：f = 3260/r(mm) Hz；接近水面时音高上扬。"""
    f = 3260./radius_mm; d = (.13*f+.0072*f**1.5)*damp_k*.35
    sec = sec or min(.35, 6./d); t = tt(sec)
    ff = f*(1+rise*d*t*.35)
    return np.sin(TAU*np.cumsum(ff)/SR)*np.exp(-d*t)*np.clip(t/.0006, 0, 1)

# ---------------------------------------------------------------- 空间与母带
_ir = {}
def beach(y, wet=.12, seed=5, size=1.0, dark=5500):
    """开阔滩涂的早期反射：地面一次反射加稀疏散射，尾巴很短。只给器物一点空气，不替代游戏里的混响总线。"""
    key = (seed, size, dark)
    if key not in _ir:
        r = np.random.default_rng(seed); L = .55*size; h = zeros(L)
        for i in range(46):
            t = .0035+L*.92*r.uniform()**1.7; h[int(t*SR)] += r.choice([-1, 1])*np.exp(-t/(.10*size))*r.uniform(.3, 1)
        t = tt(L); h += r.standard_normal(len(h))*np.exp(-t/(.085*size))*.045*np.clip(t/.02, 0, 1)
        h = lp(h, dark, 1); _ir[key] = h/np.sqrt(np.sum(h*h))
    h = _ir[key]; o = conv(y, h); o[:len(y)] *= 1
    out = np.concatenate([y, np.zeros(len(h)-1)]); return out + wet*o*(np.std(y)/(np.std(o[:len(y)])+1e-12))**.0

def sat(y, drive=1.0): return np.tanh(y*drive)/np.tanh(drive)
def fade(y, a=.0004, b=.02):
    y = y.copy(); na, nb = n_of(a), min(len(y), n_of(b))
    y[:na] *= .5-.5*np.cos(np.pi*np.arange(na)/na); y[-nb:] *= .5+.5*np.cos(np.pi*np.arange(nb)/nb); return y

def kweight(y):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]
    b2, a2 = [1., -2., 1.], [1, -1.99004745483398, .99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, y))
def loud(y, win=.4):
    """K 加权滑窗最大响度（LUFS 口径，默认 400 毫秒瞬时窗，短声补零）。"""
    z = kweight(np.pad(y, (0, n_of(win)))); c = np.concatenate([[0], np.cumsum(z*z)]); w = n_of(win)
    m = (c[w:]-c[:-w])/w; return -.691+10*np.log10(m.max()+1e-14)
def true_peak(y):
    return 20*np.log10(np.max(np.abs(signal.resample_poly(y, 4, 1)))+1e-12)

def limiter(y, ceil=-1.0, look=.0015, rel=.05):
    """前视峰值限幅，保住瞬态形状。"""
    c = db(ceil); up = np.abs(signal.resample_poly(y, 4, 1)).reshape(-1, 4).max(1)[:len(y)]
    g = np.minimum(1, c/np.maximum(up, 1e-9)); L = n_of(look)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(g, 2*L+1); a = np.exp(-1/(rel*SR)); o = np.empty_like(g); s = 1.
    # 释放段：一阶回升（分贝域近似），攻击段瞬时
    k = 16; gg = g[:len(g)//k*k].reshape(-1, k).min(1); ss = np.empty_like(gg); ak = a**k
    for i, v in enumerate(gg): s = v if v < s else v+(s-v)*ak; ss[i] = s
    o = np.repeat(ss, k); o = np.concatenate([o, np.full(len(g)-len(o), ss[-1] if len(ss) else 1.)])
    w = np.hanning(L+2)[1:-1]; o = np.minimum(np.convolve(np.pad(o, L, 'edge'), w/w.sum(), 'same')[L:-L], 1)
    y = y*o; p = np.max(np.abs(signal.resample_poly(y, 4, 1))); return y*min(1, c/p)

def master(y, target, hpf=35, maxcrest=None, tail_db=-62, ceil=-1.0, lead=.0008, is_loop=False, maxgr=7.):
    """去直流与次声、修剪起音前静默与尾巴、响度归一、限幅。返回 (波形, 实测响度, 压限量)。"""
    y = np.asarray(y, float); y = y-np.mean(y)
    if is_loop:
        Y = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1/SR); Y *= 1/np.sqrt(1+(hpf/np.maximum(f, .1))**4); y = np.fft.irfft(Y, len(y))
        g = db(target-loud(np.tile(y, 2) if len(y) < SR else y)); y = y*g; p = true_peak(y)
        if p > ceil: y = sat(y*db(0), .01) if False else y*db(ceil-p)
        return y, loud(y), 0.
    y = signal.sosfilt(signal.butter(2, hpf, 'high', fs=SR, output='sos'), y)
    a = np.abs(y); pk = a.max()
    st = max(0, int(np.argmax(a > pk*db(-46)))-n_of(lead)); y = y[st:]
    e = np.sqrt(signal.fftconvolve(y*y, np.ones(480)/480, 'same').clip(0)); ix = np.nonzero(e > e.max()*db(tail_db))[0]
    y = y[:min(len(y), ix[-1]+n_of(.02))]
    y = fade(y, .0004, min(.06, len(y)/SR*.25))
    g = target-loud(y); p = true_peak(y)+g; gr = max(0, p-ceil)
    if gr > maxgr: g -= gr-maxgr; gr = maxgr
    y = y*db(g)
    if gr > 0: y = limiter(y, ceil)
    if gr > 0 and gr < maxgr:                                    # 限幅后补偿一次响度
        d = target-loud(y)
        if d > .3: y = limiter(y*db(min(d, 3)), ceil)
    return fade(y, .0003, .01), loud(y), gr

def loopify(y, xf):
    """等功率交叉淡化做无缝循环（噪声类素材）。"""
    n = n_of(xf); t = np.arange(n)/n; head, tail = y[:n], y[-n:]
    o = y[:-n].copy(); o[:n] = head*np.sin(t*np.pi/2)+tail*np.cos(t*np.pi/2); return o
