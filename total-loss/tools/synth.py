# 自己写的合成器：给《全损》专门写曲子，按鼓、低音、和声、主旋律四轨分开导出，游戏里可以跟着打斗一层层加进来
import numpy as np, numba as nb, scipy.signal as ss
SR=44100
R=np.random.default_rng(7)
@nb.njit(cache=True,fastmath=True)
def osc(f,ph,kind,pw):                      # 抗混叠的锯齿和方波
    n=len(f); y=np.empty(n); p=ph
    for i in range(n):
        dt=f[i]/44100.; p+=dt
        if p>=1.: p-=1.
        def_b=0.
        if p<dt: t=p/dt; def_b=t+t-t*t-1.
        elif p>1.-dt: t=(p-1.)/dt; def_b=t*t+t+t+1.
        if kind==0: y[i]=2.*p-1.-def_b
        else:
            q=p+1.-pw
            if q>=1.: q-=1.
            b2=0.
            if q<dt: t=q/dt; b2=t+t-t*t-1.
            elif q>1.-dt: t=(q-1.)/dt; b2=t*t+t+t+1.
            y[i]=(2.*p-1.-def_b)-(2.*q-1.-b2)
    return y
@nb.njit(cache=True,fastmath=True)
def ladder(x,fc,res,drive):                  # 四级低通，带共振和过载
    s0=s1=s2=s3=0.; y=np.empty(len(x)); 
    for i in range(len(x)):
        f=fc[i]; f=20. if f<20. else (17000. if f>17000. else f); g=np.tan(np.pi*f/44100.); G=g/(1.+g)
        S=(G*G*G*s0+G*G*s1+G*s2+s3)/(1.+g); u=(x[i]*drive-4.*res*S)/(1.+4.*res*G*G*G*G); u=np.tanh(u)
        v=(u-s0)*G; a=v+s0; s0=a+v; v=(a-s1)*G; b=v+s1; s1=b+v; v=(b-s2)*G; c=v+s2; s2=c+v; v=(c-s3)*G; d=v+s3; s3=d+v; y[i]=d
    return y
def T(d): return np.arange(int(d*SR))/SR
def hz(m): return 440.*2**((np.asarray(m,float)-69)/12)
def adsr(n,a,d,s,r,gate):
    t=np.arange(n)/SR; e=np.where(t<a,t/max(a,1e-4),s+(1-s)*np.exp(-(t-a)/max(d,1e-3))); g=int(gate*SR)
    if g<n: e[g:]=e[min(g,n-1)]*np.exp(-(t[g:]-gate)/max(r,1e-3))
    return e
def hp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'hp',fs=SR,output='sos'),x,axis=0)
def lp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'lp',fs=SR,output='sos'),x,axis=0)
def bp(x,a,b,o=2): return ss.sosfilt(ss.butter(o,[a,b],'bp',fs=SR,output='sos'),x,axis=0)
def peak(x,f,g,q=1.):
    A=10**(g/40); w=2*np.pi*f/SR; al=np.sin(w)/2/q; b=np.array([1+al*A,-2*np.cos(w),1-al*A]); a=np.array([1+al/A,-2*np.cos(w),1-al/A]); return ss.lfilter(b/a[0],a/a[0],x,axis=0)
def drv(x,g): return np.tanh(x*g)/np.tanh(g)
def pan(x,p): return np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*1.414
# ---------- 乐器 ----------
def bass(m,gate,kind='saw',cut=500,env=2600,dec=.16,res=.35,dr=3.,sub=.6,dirt=1.6,acc=1.,slide=None,al=.0):
    n=int((gate+.12)*SR); f=np.full(n,hz(m)); 
    if slide is not None: k=int(.07*SR); f[:k]=np.geomspace(hz(slide),hz(m),k)
    if kind=='saw': x=.6*osc(f,.0,0,.5)+.5*osc(f*1.006,.37,0,.5)
    elif kind=='pulse': x=osc(f,.0,1,.38)*.8+.3*osc(f*.5,.2,1,.5)
    elif kind=='fm': t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph+(5.5*np.exp(-t*9)+.8)*np.sin(ph*1.)+1.2*np.exp(-t*14)*np.sin(ph*3.01))
    else: x=osc(f,.0,0,.5)
    t=np.arange(n)/SR; fc=cut+env*acc*np.exp(-t/dec); y=ladder(x,fc,res,dr); y=drv(y,dirt); y=y+sub*np.sin(2*np.pi*np.cumsum(f)/SR)*(1 if m>34 else .8)
    return y*adsr(n,.003,.25,.75,.03,gate)*(.8+.25*acc)
def acid(m,gate,acc,slide,cut,res=.82):
    n=int((gate+.06)*SR); f=np.full(n,hz(m)); 
    if slide is not None: k=int(.06*SR); f[:k]=np.geomspace(hz(slide),hz(m),k)
    t=np.arange(n)/SR; y=ladder(osc(f,0.,0,.5),cut*(1+ (3.2 if acc else 1.6)*np.exp(-t/(.09 if acc else .16))),res,2.2); return drv(y*(1.5 if acc else 1.),2.6)*adsr(n,.002,.3,.7,.02,gate)
def supers(m,gate,cut=3500,env=0.,a=.01,r=.25,v=7,det=.011,dec=.5,res=.12):
    n=int((gate+r*3)*SR); L=np.zeros(n);Q=np.zeros(n); f=np.full(n,hz(m))
    for i in range(v): d=(i-(v-1)/2)/((v-1)/2); y=osc(f*(1+det*d),R.random(),0,.5); p=d*.8; L+=y*np.cos((p+1)*np.pi/4); Q+=y*np.sin((p+1)*np.pi/4)
    t=np.arange(n)/SR; fc=cut+env*np.exp(-t/dec); e=adsr(n,a,.6,.75,r,gate); return np.stack([ladder(L*.3,fc,res,1.),ladder(Q*.3,fc,res,1.)],1)*e[:,None]
def pluck(m,gate,cut=900,env=5200,dec=.09,kind=0,res=.25,det=.004):
    n=int((gate+.25)*SR); f=np.full(n,hz(m)); x=.6*osc(f,0.,kind,.4)+.5*osc(f*(1+det),.3,kind,.5); t=np.arange(n)/SR; return ladder(x,cut+env*np.exp(-t/dec),res,1.4)*adsr(n,.002,.18,.25,.09,gate)
def lead(m,gate,frm=None,cut=2600,vib=.006,kind=0,dr=2.):
    n=int((gate+.18)*SR); t=np.arange(n)/SR; f=np.full(n,hz(m))
    if frm is not None: k=int(.05*SR); f[:k]=np.geomspace(hz(frm),hz(m),k)
    f=f*(1+vib*np.sin(2*np.pi*5.4*t)*np.clip((t-.12)*5,0,1)); x=.6*osc(f,0.,kind,.35)+.45*osc(f*1.007,.4,kind,.42)+.25*osc(f*.5,.1,1,.5); return drv(ladder(x,cut+2200*np.exp(-t/.2),.28,1.6),dr)*adsr(n,.006,.4,.8,.1,gate)
def bell(m,gate): n=int((gate+1.)*SR); t=np.arange(n)/SR; w=2*np.pi*hz(m)*t; return np.sin(w+2.4*np.exp(-t*5)*np.sin(w*3.5)+.8*np.exp(-t*9)*np.sin(w*7.1))*np.exp(-t*3.2)
def orgn(m,gate): n=int((gate+.06)*SR); t=np.arange(n)/SR; w=2*np.pi*hz(m); return drv(sum(a*np.sin(w*k*t) for k,a in((.5,.6),(1,1.),(1.5,.4),(2,.7),(3,.35),(4,.3),(6,.15)))*.3,1.8)*adsr(n,.004,.1,.9,.02,gate)
# ---------- 鼓 ----------
def kick(f0=165,f1=46,d=.36,click=.5,dr=2.2): t=T(d); f=f1+(f0-f1)*np.exp(-t*34)+260*np.exp(-t*190); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7.5); y=drv(y,dr); y+=click*hp(R.normal(size=len(t)),2500)*np.exp(-t*420)*.5; return y*np.minimum(1,(d-t)/.02)
def snare(f=190,d=.26,g=.8,gate=0.): 
    t=T(max(d,gate)); y=.8*np.sin(2*np.pi*np.cumsum(f+90*np.exp(-t*60))/SR)*np.exp(-t*19)+g*bp(R.normal(size=len(t)),900,9000)*np.exp(-t*(15 if gate==0 else 4.5)); 
    if gate>0: y*=np.where(t<gate*.92,1,np.maximum(0,1-(t-gate*.92)/(gate*.08)))
    return drv(y,1.8)
def clap(d=.3): t=T(d); e=sum(np.where(t>=o,np.exp(-(t-o)*(130 if i<3 else 17)),0) for i,o in enumerate((0,.011,.022,.031))); return drv(bp(R.normal(size=len(t)),850,6500)*e,1.4)
def hat(d=.045,op=False): 
    if op: d=.26
    t=T(d+.02); x=sum(np.sign(np.sin(2*np.pi*f*t)) for f in(2050,3070,3690,4530,5410,6680))*.16+.5*R.normal(size=len(t)); return hp(x,7200,4)*np.exp(-t*(9 if op else 62))
def tom(f): t=T(.4); return drv(np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*22)))/SR)*np.exp(-t*8)+.15*lp(R.normal(size=len(t)),3000)*np.exp(-t*30),1.8)
def crash(d=2.2): t=T(d); return hp(R.normal(size=len(t))+.4*sum(np.sign(np.sin(2*np.pi*f*t)) for f in(3170,4210,5870)),3500)*np.exp(-t*2.1)*.6
def rise(d): t=T(d); x=R.normal(size=len(t)); return ladder(x,200*(45**(t/d)),.5,1.)*(t/d)**2*1.4
def down(d=1.8): t=T(d); return np.sin(2*np.pi*np.cumsum(140*np.exp(-t*2.4)+30)/SR)*np.exp(-t*1.6)
# ---------- 效果 ----------
def verb(x,d=1.8,mix=.25,pre=.018,dark=5200):
    n=int(d*SR); t=np.arange(n)/SR; g=np.random.default_rng(3); ir=np.stack([lp(g.normal(size=n),dark),lp(g.normal(size=n),dark)],1)*np.exp(-t*6.2/d)[:,None]; ir=hp(ir,250); ir/=np.sqrt((ir**2).sum(0)); ir=np.concatenate([np.zeros((int(pre*SR),2)),ir]); return x+mix*np.stack([ss.fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
def echo(x,time,fb=.42,mix=.3,n=6): 
    o=x.copy(); w=hp(lp(x,4200),300); k=int(time*SR)
    for i in range(1,n+1):
        if i*k>=len(x): break
        o[i*k:]+=mix*fb**(i-1)*(w[:-i*k][:,::-1] if i%2 else w[:-i*k])
    return o
def chorus(x,d=.004,r=.6): 
    n=len(x); t=np.arange(n); o=[]
    for c in(0,1): i=t-(.012+d*np.sin(2*np.pi*r*t/SR+c*1.7))*SR; o.append(.7*x[:,c]+.6*np.interp(i,t,x[:,c]))
    return np.stack(o,1)
def comp(x,th=.35,ratio=3.,a=.004,r=.12):
    e=np.abs(x).max(1); return x*_env(e,th,ratio,np.exp(-1/(a*SR)),np.exp(-1/(r*SR)))[:,None]
@nb.njit(cache=True)
def _env(e,th,ratio,a,r):
    s=0.; g=np.empty(len(e))
    for i in range(len(e)): k=a if e[i]>s else r; s=k*s+(1-k)*e[i]; g[i]=1. if s<=th else (s/th)**(1./ratio-1.)
    return g
def limit(x,c=.89): 
    e=np.abs(x).max(1); w=int(.004*SR); from_=ss.convolve(np.maximum.reduceat(e,np.arange(0,len(e),w)),[1.],'same'); m=np.repeat(np.maximum(from_,np.maximum(np.r_[from_[1:],0],np.r_[0,from_[:-1]])),w)[:len(e)]; g=np.minimum(1,c/np.maximum(m,1e-6)); g=ss.sosfiltfilt(ss.butter(1,60,fs=SR,output='sos'),g); return np.clip(x*g[:,None],-c-.05,c+.05)
class Track:
    def __init__(s,bpm,bars,swing=0.): s.bpm=bpm; s.st=60/bpm/4; s.bars=bars; s.n=int(round(bars*16*s.st*SR)); s.sw=swing; s.B={k:np.zeros((s.n+SR*6,2)) for k in('kick','perc','bass','chord','lead','fx')}; s.k=[]
    def t(s,st): return (st+(s.sw if int(st)%2==1 and st==int(st) else 0))*s.st
    def put(s,b,st,y,g=1.,p=0.):
        i=int(round(s.t(st)*SR)); y=y if y.ndim==2 else pan(y,p); m=min(len(y),len(s.B[b])-i)
        if m>0: s.B[b][i:i+m]+=y[:m]*g
        if b=='kick': s.k.append(st)
    def duck(s,x,depth=.75,rel=.22):
        g=np.ones(len(x)); m=int(rel*SR); c=1-depth*(1-np.linspace(0,1,m)**1.6)
        for st in s.k: i=int(s.t(st)*SR); e=min(len(g),i+m); g[i:e]=np.minimum(g[i:e],c[:e-i])
        return x*g[:,None]
    def wrap(s,x): y=x[:s.n].copy(); t=x[s.n:]; y[:len(t)]+=t; return y
