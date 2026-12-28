# 自作配乐：纯 numpy 合成。筝（拨弦）、箫、瓷磬、低弦、鼓。每首一个曲式，旋律先写骨干音再加花。
import numpy as np, subprocess, sys
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
SR=44100; rng=np.random.default_rng(11)
def hz(m): return 440*2**((m-69)/12)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
cache={}
def pluck(m,d=3.,br=.5,seed=0):   # 筝与阮：带音头的拨弦，两根微差的弦，琴箱共鸣
    k=('p',m,round(d,2),br)
    if k in cache: return cache[k]
    n=int(SR*d); out=np.zeros(n); f=hz(m)
    for det,g in((1,1),(1.0016,.55)):
        N=SR/(f*det); L=int(N-.5); fr=N-.5-L; ex=rng.uniform(-1,1,L); ex=lp(np.tile(ex,3),900+9000*br)[L:2*L]; pos=int(L*.17); ex=ex-np.roll(ex,pos)
        g0=.5**(1/(f*(.35+90/ f*1.6))); x=np.zeros(n); x[:L]=ex; ap=(1-fr)/(1+fr); b=np.zeros(L+3); 
        a=np.zeros(L+3); a[0]=1; c=.5*g0; # 环路：低通×分数延迟
        a2=np.convolve([1,ap],np.r_[1,np.zeros(L+1)]); fb=np.convolve([ap,1],[c,c]); a2=np.r_[a2,np.zeros(max(0,L+len(fb)-len(a2)))]; a2[L:L+len(fb)]-=fb; y=lfilter([1,ap],a2,x); out+=g*y
    t=np.arange(n)/SR; body=bp(out,180,420)*.5; out=out+body; out*=np.exp(-t*.5); out[-2000:]*=np.linspace(1,0,2000); out/=np.abs(out).max()+1e-9; cache[k]=out; return out
def xiao(m,d,vib=1,slide=0):      # 箫：气声、渐入的颤音、起音时的滑
    n=int(SR*(d+.25)); t=np.arange(n)/SR; f=hz(m)*2**((slide*np.exp(-t*9)+.16*vib*np.sin(2*np.pi*4.9*t+rng.random())*np.clip((t-.35)*1.6,0,1)*.7)/12); ph=2*np.pi*np.cumsum(f)/SR; e=np.clip(t/.09,0,1)**1.2*np.clip((d+.2-t)/.22,0,1); trem=1+.10*np.sin(2*np.pi*4.9*t)*np.clip((t-.3)*2,0,1); y=np.sin(ph)+.32*np.sin(2*ph+.4)+.16*np.sin(3*ph)+.05*np.sin(4*ph); nz=bp(rng.normal(size=n),hz(m)*.9,min(hz(m)*3.2,9000))*.16*(1+2.4*np.exp(-t*16)); return (y*trem*.62+nz)*e
def chime(m,d=3.5):               # 瓷磬
    n=int(SR*d); t=np.arange(n)/SR; f=hz(m); y=sum(a*np.sin(2*np.pi*f*r*t+q)*np.exp(-t*k) for r,a,k,q in((1,1,1.5,0),(2.76,.5,3.1,1),(5.4,.28,5.2,2),(8.93,.14,8.5,.3),(1.004,.5,1.7,.6))); y+=bp(rng.normal(size=n),3000,9000)*np.exp(-t*160)*.5; return y/2.2
def strings(ms,d,br=1100,at=.7):  # 低弦群：多把琴微差、弓噪
    n=int(SR*(d+.9)); t=np.arange(n)/SR; o=np.zeros(n)
    for m in ms:
        for k in range(5):
            f=hz(m)*(1+rng.normal()*.0016); ph=2*np.pi*np.cumsum(f*(1+.0022*np.sin(2*np.pi*(4.6+rng.random())*t+rng.random()*6)))/SR; H=max(3,min(22,int(5500/f))); o+=sum(np.sin(h*ph+rng.random()*6)/h**1.15 for h in range(1,H))*.2
    o=lp(o,br*(1),2)+hp(lp(rng.normal(size=n),2600),900)*.012; e=np.clip(t/at,0,1)**1.4*np.clip((d+.8-t)/.8,0,1); return o*e/len(ms)**.6
def drum(kind):
    if kind in cache: return cache[kind]
    if kind=='big': n=int(SR*1.8);t=np.arange(n)/SR; f=54+62*np.exp(-t*28); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.4)+.35*np.sin(2*np.pi*np.cumsum(f*1.59)/SR)*np.exp(-t*7)+lp(rng.normal(size=n),900)*np.exp(-t*38)*1.3
    elif kind=='mid': n=int(SR*.9);t=np.arange(n)/SR; f=112+70*np.exp(-t*34); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7.5)+.4*np.sin(2*np.pi*np.cumsum(f*1.6)/SR)*np.exp(-t*12)+bp(rng.normal(size=n),300,2600)*np.exp(-t*46)*.9
    elif kind=='rim': n=int(SR*.25);t=np.arange(n)/SR; y=np.sin(2*np.pi*820*t)*np.exp(-t*60)+.6*np.sin(2*np.pi*1340*t)*np.exp(-t*75)+bp(rng.normal(size=n),1500,6000)*np.exp(-t*110)*.7
    elif kind=='pot': n=int(SR*.6);t=np.arange(n)/SR; f=196*(1+.10*np.exp(-t*30)); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11)+bp(rng.normal(size=n),700,3000)*np.exp(-t*85)*.7
    elif kind=='cup': n=int(SR*.5);t=np.arange(n)/SR; y=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((2093,1,14),(4870,.6,22),(7400,.3,34)))
    else: n=int(SR*2.6);t=np.arange(n)/SR; y=hp(sum(np.sin(2*np.pi*f*t+f) for f in(311,467,713,1021,1583,2207,3121,4409))*.12+rng.normal(size=n)*.35,300)*np.exp(-t*2.1)*np.clip(t/.02,0,1)
    y=y/np.abs(y).max(); cache[kind]=y; return y
class Mix:
    def __init__(s,sec): s.n=int(SR*sec); s.d=np.zeros((2,s.n+SR*6)); s.w=np.zeros((2,s.n+SR*6))
    def put(s,y,t,g=1,pan=0,wet=.3):
        i=int(t*SR)
        if i<0 or i>=s.n: return
        y=y[:s.d.shape[1]-i]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
        for c,k in((0,l),(1,r)): s.d[c,i:i+len(y)]+=y*g*k; s.w[c,i:i+len(y)]+=y*g*k*wet
    def out(s,name,loop=True,rt=2.6,lufs=-18):
        n=int(SR*rt*1.3);t=np.arange(n)/SR; o=[]
        for c in range(2): ir=rng.normal(size=n)*10**(-3*t/rt); ir=lp(ir,5200)*np.clip(t/.012,0,1); ir[:int(SR*.004)]=0; ir/=np.sqrt((ir**2).sum()); o.append(s.d[c]+fftconvolve(s.w[c],ir)[:s.d.shape[1]]*1.0)
        x=np.array(o)
        if loop: tail=x[:,s.n:].copy(); x=x[:,:s.n]; x[:,:tail.shape[1]]+=tail     # 尾音叠回开头，循环无缝
        else: x[:,-SR:]*=np.linspace(1,0,SR)
        x=np.array([hp(c,32) for c in x]); x/=np.sqrt((x**2).mean())*1.0; x=np.tanh(x*.30)/.30*.12; f=f'/tmp/{name}.wav'
        import wave; w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x.T,-1,1)*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'volume=0dB,alimiter=limit=0.9','-c:a','libvorbis','-q:a','5',f'game/audio/music/{name}.ogg'],check=True); print(name,round(s.n/SR,1))
# 五声音阶：以主音 + 级数取音
def scale(root,mode): st={'gong':[0,2,4,7,9],'yu':[0,3,5,7,10],'shang':[0,2,5,7,10]}[mode]; return lambda d: root+12*(d//5)+st[d%5]
def arp(M,S,t,beat,pat,g,pan=0,br=.5,w=.35,d=2.6):
    for i,p in enumerate(pat):
        if p is None: continue
        M.put(pluck(S(p),d,br),t+i*beat+rng.normal()*.006,g*(.82+.3*rng.random()),pan+rng.normal()*.08,w)
def tune(M,S,t,beat,notes,g,pan=.1,w=.55,inst=xiao):
    for d,l in notes:
        if d is not None:
            k=d if isinstance(d,int) else d[0]; sl=0 if isinstance(d,int) else d[1]; M.put(xiao(S(k),l*beat*.96,1,sl),t,g,pan,w)
        t+=l*beat
    return t
def title():
    b=60/66; M=Mix(b*4*20); S=scale(62,'yu'); P=[[-10,-7],[-9,-6],[-8,-5],[-10,-6],[-10,-7],[-7,-5],[-9,-7],[-10,-7]]
    for bar in range(20):
        t=bar*4*b; c=P[bar%8]; M.put(strings([S(c[0]),S(c[1])]+([S(c[0]+5)] if bar>7 else []),4*b,700+40*min(bar,12)),t,.055+.0025*min(bar,14)-(.02 if bar>16 else 0),-.15,.5); a=c[0]+10
        arp(M,S,t,b/2,[a,a+2,a+4,a+5,a+7,a+5,a+4,a+2],.10 if bar<4 else .13,-.35)
        if bar%2==0: M.put(chime(S(c[0]+17)),t+b*1.0,.045,.5,.9)
        if bar>=8 and bar<18: M.put(drum('big'),t,.24,0,.45); M.put(drum('mid'),t+2.5*b,.09,.2,.5); M.put(drum('mid'),t+3*b,.12,-.2,.5)
    A=[(0,3),(2,1),(3,2),(2,1),(1,1),((0,-.6),3),(-1,1),(0,3),(None,1)]; B=[(5,2.5),(4,.5),(3,1),(2,2),(3,1),(4,1),((3,-.7),4),(2,1),(1,1),(2,1),(0,2),(None,1)]
    t=tune(M,S,4*b*2,b,A,.13); t=tune(M,S,4*b*8,b,A,.15); t=tune(M,S,4*b*12,b,B,.16); tune(M,scale(50,'yu'),4*b*12,b,[(0,4),(3,4),(2,4),(0,4)],.05,-.3); M.out('title')
def calm(name,root,mode,bpm,cs,mel,js,seed):
    global rng; rng=np.random.default_rng(seed); b=60/bpm; bars=24; M=Mix(b*4*bars); S=scale(root,mode)
    for bar in range(bars):
        t=bar*4*b; c=cs[bar%len(cs)]; sec=bar//8
        M.put(strings([S(c-10),S(c-7)] if js else [S(c-5),S(c-3)],4*b,520 if js else 800),t,.05 if js else .034,-.2,.5); a=c+(-5 if js else 0)
        if js:
            arp(M,S,t,b/2,[a,None,a+2,a+1,None,a+3,a+2,None] if bar%2==0 else [a,None,a+3,None,a+2,a+4,None,a+1],.15,-.3,.28,.25,2.0); M.put(drum('big'),t,.20,0,.35)
            for q,k,g in((1.5,'mid',.07),(2,'pot',.07),(3,'mid',.10),(3.5,'pot',.05)): M.put(drum(k),t+q*b,g*(1 if sec else .7),.25,.35)
            if bar%4==3: M.put(drum('rim'),t+3.75*b,.05,.4,.4)
            if bar%8==0: M.put(chime(S(c)),t,.05,.4,.9)
        else:
            pat=[a,a+3,a+5,a+4,a+7,a+5,a+4,a+3] if bar%2==0 else [a,a+2,a+4,a+5,a+4,a+7,a+5,a+2]; arp(M,S,t,b/2,pat,.12,-.35,.6,.35); 
            if sec: arp(M,S,t+b/4,b,[a+10,None,a+9,a+7],.05,.4,.8,.5,1.8); M.put(drum('pot'),t+2*b,.035,.2,.4); M.put(drum('cup'),t+3.5*b,.012,.5,.6)
            if bar%4==0: M.put(chime(S(c+10)),t+b,.035,.55,.9)
    for s,(st,ns) in enumerate(mel): tune(M,S if not js else scale(root-12 if s==2 else root,mode),st*4*b,b,ns,.085 if js else .095)
    M.out(name)
def udu(m,d=.7,bend=.25):         # 陶腔：手掌离开罐口，音高上扬
    n=int(SR*d); t=np.arange(n)/SR; f=hz(m)*(1+bend*(1-np.exp(-t/.05))); p=2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.2*np.sin(2.02*p+.4)+bp(rng.normal(size=n),hz(m)*.8,hz(m)*4)*.25*np.exp(-t*30))*np.exp(-t/(.16+.1*(m<45)))*np.clip(t/.004,0,1)
def reed(m,d,vib=1,slide=0):      # 芦管：鼻音重，起音下滑
    n=int(SR*(d+.18)); t=np.arange(n)/SR; f=hz(m)*2**(((slide-.5)*np.exp(-t*16)+.13*vib*np.sin(2*np.pi*5.3*t)*np.clip((t-.3)*2,0,1))/12); p=2*np.pi*np.cumsum(f)/SR; y=np.sin(p)+.12*np.sin(2*p)+.46*np.sin(3*p)+.2*np.sin(5*p)+.08*np.sin(7*p); y=lp(y,3600); return (y*.55+bp(rng.normal(size=n),hz(m)*1.5,hz(m)*4)*.05)*np.clip(t/.05,0,1)*np.clip((d+.15-t)/.18,0,1)
def drip():                       # 水滴
    n=int(SR*.25); t=np.arange(n)/SR; f=rng.uniform(700,1700)*(1+1.6*t); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*26)*np.clip(t/.001,0,1)
def marsh(name,root,mode,bpm,cs,mel,seed,swing=.12):
    global rng; rng=np.random.default_rng(seed); b=60/bpm; bars=24; M=Mix(b*4*bars); S=scale(root,mode)
    for bar in range(bars):
        t=bar*4*b; c=cs[bar%len(cs)]; sec=bar//8; M.put(strings([S(c-10),S(c-8)],4*b,430),t,.045,-.15,.5)
        for q,d,g in((0,-10,.24),(1.5+swing,-10,.13),(2,-7,.15),(2.5+swing,-5,.09),(3,-10,.16),(3.5+swing,-8,.10)):
            if q in(0,2,3) or sec or rng.random()<.6: M.put(udu(S(c+d)-(12 if q==0 else 0)),t+q*b+rng.normal()*.006,g,rng.uniform(-.25,.25),.3)
        for i in range(8):
            if rng.random()<(.5 if sec else .3): M.put(drum('rim'),t+(i/2+(swing if i%2 else 0))*b,.018+.012*rng.random(),.4,.35)
        for _ in range(3): M.put(drip(),t+rng.uniform(0,4)*b,rng.uniform(.012,.035),rng.uniform(-.8,.8),1.)
        if sec: a=c-5; arp(M,S,t,b/2,[a,None,a+2,None,a+3,a+2,None,a] if bar%2 else [a,None,None,a+3,None,a+2,a+4,None],.085,-.35,.2,.3,1.6)
        if bar%8==0: M.put(drum('big'),t,.2,0,.6); M.put(drum('gong'),t,.02,.2,.8)
        if bar%4==3: [M.put(drum('pot'),t+(3+i/4)*b,.05+.015*i,.2,.3) for i in range(4)]
    for s,(st,ns) in enumerate(mel): tune(M,S,st*4*b,b,ns,.075,.12,.6,reed if s%2==0 else xiao)
    M.out(name)
def battle(name,root,bpm,seed,six=False):
    global rng; rng=np.random.default_rng(seed); b=60/bpm; bars=32; M=Mix(b*4*bars); S=scale(root,'yu'); cs=[0,0,3,2,0,0,4,3] if not six else [0,2,0,-1,3,2,4,0]
    for bar in range(bars):
        t=bar*4*b; c=cs[bar%8]; hot=(bar//8)%4; hv=[.8,1,1.1,.9][hot]
        for i in range(8):   # 低弦顿弓
            m=S(c-10+(0 if i%4 else -5 if False else 0)+([0,0,2,0,0,3,2,0][i] if hot else 0)); y=strings([m,m+12],b*.32,1500,.03)[:int(SR*b*.62)]; y[-900:]*=np.linspace(1,0,900); M.put(y,t+i*b/2,.085*hv*(1.25 if i%4==0 else .85),-.25+(.1*(i%2)),.22)
        pats=[(0,'big',.34),(1.5,'big',.2),(2,'mid',.2),(2.75,'mid',.12),(3,'big',.26),(3.5,'mid',.16)] if not six else [(0,'big',.36),(.66,'mid',.13),(1.33,'mid',.16),(2,'big',.3),(2.66,'mid',.15),(3.33,'mid',.2)]
        for q,k,g in pats: M.put(drum(k),t+q*b,g*hv,rng.normal()*.15,.3)
        for i in range(16):
            if hot and rng.random()<.55: M.put(drum('rim'),t+i*b/4,.028+.02*(i%4==0),.35,.25)
        if bar%8==7:
            for i in range(12): M.put(drum('mid'),t+2*b+i*b/6,.06+.014*i,-.3+.05*i,.3)
        if bar%8==0: M.put(drum('gong'),t,.10,.1,.6)
        if hot in(1,2,3): a=c+5; arp(M,S,t,b/4,[a,a,a+2,a,a+3,a,a+2,a+4,a+5,a+4,a+2,a+4,a+3,a+2,a,a+2],.075*hv,.35,.85,.2,1.0)
    A=[(5,3),(4,.5),(3,.5),(4,2),(2,2),(3,3),(2,.5),(1,.5),(0,3),(None,1)]; B=[(7,2),(5,2),(8,1.5),(7,.5),(5,2),(4,1),(5,1),(3,2),(4,1),(2,1),(0,2)]
    for st,q,g in((8,A,.10),(12,A,.10),(16,B,.12),(20,B,.12)):
        tt=st*4*b
        for d,l in q:
            if d is not None: m=S(d-5); M.put(strings([m,m+12],l*b*.8,2300,.08),tt,g*.75,.15,.45); M.put(xiao(S(d),l*b*.9),tt,g*.6,.2,.5)
            tt+=l*b
    M.out(name,rt=1.9)
def ending(name,win):
    global rng; rng=np.random.default_rng(5); b=60/(76 if win else 54); M=Mix(b*4*(8 if win else 6)); S=scale(62 if win else 57,'gong' if win else 'yu'); cs=[0,3,2,0,-2,3,0,0]
    for bar in range(8 if win else 6):
        t=bar*4*b; c=cs[bar]; M.put(strings([S(c-10),S(c-7),S(c-5)] if win else [S(c-10),S(c-7)],4*b,1500 if win and bar<5 else 600),t,(.085 if bar<5 else .04) if win else .05,0,.6)
        if win and bar<5: M.put(drum('big'),t,.32,0,.5); [M.put(drum('mid'),t+q*b,.15,.2,.4) for q in(2,3,3.5)]
        if win: arp(M,S,t,b/2,[c,c+2,c+4,c+5,c+7,c+5,c+4,c+2],.12,-.3)
        else: M.put(drum('big'),t,.14,0,.8); arp(M,S,t,b,[c,c+2,None,c+4],.08,-.3,.3)
        if bar%2==0: M.put(chime(S(c+10)),t+b,.05,.5,.9)
    if win: M.put(drum('gong'),0,.16,0,.7)
    tune(M,S,0 if win else 4*b,b,[(5,2),(4,1),(5,1),(7,3),(5,1),(4,2),(3,1),(2,1),(5,4),(3,2),(2,1),(1,1),(0,5)] if win else [(2,3),(1,1),((0,-.6),4),(-1,2),(1,2),(0,5)],.14); M.out(name,False,3.2)
J={'title':title,'xt1':lambda:calm('xt1',62,'gong',84,[0,2,3,1,0,3,2,0],[(2,[(5,2),(4,1),(2,1),(3,3),(None,1),(2,1),(3,1),(5,2),(4,3),(None,1)]),(10,[(7,2),(5,1),(4,1),(5,4),(3,2),(4,1),(2,1),(0,3),(None,1)]),(18,[(5,1.5),(7,.5),(8,2),(7,1),(5,1),(4,2),(2,2),(3,1),(2,1),(0,4)])],False,21),
'xt2':lambda:calm('xt2',67,'gong',92,[0,-1,2,0,3,2,-1,0],[(4,[(4,1),(5,1),(7,2),(5,1),(4,1),(2,2),(3,2),(5,1),(4,1),(2,4)]),(12,[(2,1),(3,1),(5,3),(4,1),(3,2),(2,1),(0,1),(2,5)]),(19,[(7,3),(5,1),(4,2),(3,1),(2,1),(0,4)])],False,33),
'js1':lambda:calm('js1',57,'yu',78,[0,0,2,-1,0,3,2,0],[(4,[(0,2),(2,1),(3,1),(2,3),(None,1),(0,1),(-1,1),(0,4)]),(12,[(3,2),(4,1),(5,1),(3,4),(2,2),(1,1),(0,1),(-1,3),(None,1)]),(18,[(5,2),(4,2),(3,2),(2,1),(1,1),(0,6)])],True,44),
'js2':lambda:calm('js2',52,'shang',70,[0,2,0,-2,3,2,0,0],[(4,[(2,3),(3,1),(4,2),(3,2),(2,1),(0,1),(1,4)]),(11,[(5,2),(4,1),(3,1),(4,4),(2,2),(1,2),(0,4)]),(18,[(0,2),(2,2),(3,3),(2,1),(0,5)])],True,55),
'ny1':lambda:marsh('ny1',55,'yu',86,[0,0,-1,0,2,3,-1,0],[(3,[(5,2),(4,.5),(3,.5),(2,1),(3,3),(None,1),(2,1),(0,1),(1,1),(0,4),(None,1)]),(10,[(3,1.5),(4,.5),(5,3),(None,1),(4,1),(2,1),(3,1),(0,5)]),(17,[(7,2),(5,1),(4,1),(5,2),(3,2),(2,1),(1,1),(0,5)])],91),
'ny2':lambda:marsh('ny2',50,'shang',96,[0,2,0,3,0,-1,2,0],[(4,[(2,1),(3,1),(5,2),(4,1),(3,1),(2,3),(None,1),(0,1),(2,1),(1,4)]),(12,[(5,1),(5,.5),(4,.5),(7,3),(None,1),(5,1),(4,1),(2,1),(3,4)]),(19,[(5,3),(3,1),(4,2),(2,2),(0,5)])],97,.16),
'battle1':lambda:battle('battle1',62,126,66),'battle2':lambda:battle('battle2',57,138,77,True),'victory':lambda:ending('victory',True),'defeat':lambda:ending('defeat',False)}
for k in sys.argv[1:]: J[k]()
