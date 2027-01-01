import subprocess,numpy as np,wave
from scipy.signal import butter,sosfilt
SR=44100;rg=np.random.default_rng(3)
def t(d): return np.arange(int(SR*d))/SR
def lp(x,f): return sosfilt(butter(2,f/(SR/2),output="sos"),x)
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],"band",output="sos"),x)
def out(n,x,p=.7):
    x=x/np.abs(x).max()*p;w=wave.open(f"/tmp/{n}.wav","wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close();subprocess.run(f"ffmpeg -y -loglevel error -i /tmp/{n}.wav -c:a libvorbis -q:a 4 game/assets/snd/{n}.ogg",shell=True)
def ring(fs,d,dec): return sum(np.sin(2*np.pi*f*t(d)+i)*np.exp(-t(d)*(dec+i*1.6))/(1+i*.6) for i,f in enumerate(fs))
def put(L,*xs):
    y=np.zeros(int(L*SR))
    for o,x in xs: i=int(o*SR);k=min(len(x),len(y)-i);y[i:i+k]+=x[:k]
    return y
def loop(x,k): k=int(k*SR);y=x[k:].copy();y[-k:]=y[-k:]*np.linspace(1,0,k)**.5+x[:k]*np.linspace(0,1,k)**.5;return y
N=lambda d:rg.normal(size=len(t(d)))
q=t(.42);out("flap",bp(N(.42),180,1100)*np.exp(-((q-.09)/.06)**2)+.35*bp(N(.42),1800,4200)*np.exp(-((q-.12)/.03)**2)+put(.42,(.1,.10*ring([1310,2140,3370],.3,16))),.75)
out("tin",ring([1760,2790,4430,5230],.5,13)+.3*N(.5)*np.exp(-t(.5)*90),.5);out("tick",ring([1250,2510],.12,42),.35);out("ok",put(.4,(0,ring([880,1760],.2,16)),(.08,ring([1318,2640],.3,12))),.4)
q=t(.9);out("dash",bp(N(.9),300,2600)*np.exp(-((q-.13)/.13)**2)+.6*lp(N(.9),300)*np.exp(-q*5),.85)
q=t(3.);out("skim",loop(bp(N(3.),900,5200)*(.75+.25*np.sin(2*np.pi*7*q)),.5),.5);out("rush",loop(lp(N(4.),650),.8),.7)
q=t(2.6);out("pipe",sum(np.sin(2*np.pi*196*h*q+.02*np.sin(2*np.pi*5*q))*a for h,a in((1,1),(2,.55),(3,.3),(4,.22),(6,.1),(8,.06)))*np.minimum(1,q*14)*np.exp(-np.maximum(0,q-1.2)*2.6)+.05*bp(N(2.6),400,3000)*np.exp(-q*8),.7)
q=t(.9);out("fire",lp(N(.9),1400)*np.minimum(1,q*9)*np.exp(-q*4),.7);out("pin",put(.7,*[(i*.055,ring([1046*r,2093*r],.4,11)) for i,r in enumerate((1,1.25,1.5,2))]),.45)
out("step",lp(N(.12),900)*np.exp(-t(.12)*45)+.12*ring([2100,3300],.12,50),.35)
