import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
# 音效：Freesound CC0 素材裁切 + numpy 合成；统一单声道 44.1k、峰值、首尾淡化
import numpy as np,subprocess as sp,os
S=f'{TMP}/sfx/'; O=f'{ROOT}/project/assets/audio/'; R=44100; rng=np.random.default_rng(3)
def ld(n): return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',S+n+'.mp3','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,np.float32).copy()
def sv(n,x,pk=.8,q=4,rms=None):
    if rms: x=np.tanh(x*rms/(np.sqrt((x**2).mean())+1e-9))
    else: x=x/(abs(x).max()+1e-9)*pk
    p=sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(R),'-i','-','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],input=x.astype(np.float32).tobytes(),capture_output=True); print(n,round(len(x)/R,2),p.stderr.decode()[:80])
def fade(x,a=.003,b=.03):
    x=x.copy();i=int(a*R);j=min(int(b*R),len(x)); x[:i]*=np.linspace(0,1,i); x[-j:]*=np.linspace(1,0,j)**1.5; return x
def env(x,w=.01): k=int(w*R); return np.sqrt(np.convolve(x**2,np.ones(k)/k,'same'))
def onset(x,ln,pre=.012,rank=0,skip=.1):
    e=env(x);h=int(.01*R);d=e[::h];r=np.log(d[1:]+1e-4)-np.log(d[:-1]+1e-4); sc=d[1:]*np.clip(np.convolve(r,np.ones(3),'same'),0,None); sc[:int(skip*100)]=0; sc[-int(ln*100)-1:]=0
    for _ in range(rank+1): i=int(np.argmax(sc)); sc[max(0,i-20):i+20]=0
    a=max(0,int(i*h-pre*R)); return x[a:a+int(ln*R)]
def steady(x,ln):                     # 起伏最小的一段，首尾交叉淡化成循环
    n=int(ln*R);f=int(.6*R);e=env(x,.05)[::R//10];w=int(ln*10)+6; b=min(range(0,max(1,len(e)-w)),key=lambda i:e[i:i+w].std()/(e[i:i+w].mean()+1e-5)+(9 if e[i:i+w].mean()<.25*np.median(e) else 0)); s=x[b*R//10:b*R//10+n+f]
    y=s[:n].copy(); t=np.linspace(0,np.pi/2,f)[:len(s)-n]; y[:len(t)]=y[:len(t)]*np.sin(t)+s[n:n+len(t)]*np.cos(t); return y
def T(d): return np.arange(int(d*R))/R
def bell(f,d=1.0,dec=5,par=((1,1),(2.76,.35),(5.4,.12))): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*dec*(m**.5)) for m,a in par)
def mix(*p):
    n=max(int(o*R)+len(x) for o,x in p); y=np.zeros(n)
    for o,x in p: i=int(o*R); y[i:i+len(x)]+=x
    return y
def hp(x,k=20): return x-np.convolve(x,np.ones(k)/k,'same')
def lp(x,k=20): return np.convolve(x,np.ones(k)/k,'same')
marimba=((1,1),(3.93,.25),(9.2,.06))
sv('wok',steady(ld('wok_1'),6),rms=.13); sv('boil',steady(ld('boil_2'),6),rms=.12); sv('amb',steady(ld('amb_1'),18),rms=.09,q=3); sv('rain',steady(hp(ld('rain_1'),300),9),rms=.09,q=3)
sv('wash',steady(ld('wash_1'),1.4)*np.hanning(int(1.4*R))**.4,.6)
c=ld('chop_3'); sv('chop',fade(onset(c,.16)),.85)
z=ld('wok_1'); z=steady(z,1.3); t=T(1.3)[:len(z)]; n=hp(rng.normal(size=len(t)),9)*.25*np.exp(-t*3.2); sv('sizzle',fade(z/abs(z).max()*np.exp(-t*2)+n,.01,.3),.7)
sv('plop',fade(ld('pop_0')),.8); sv('pick',fade(ld('pop_1')),.55); sv('click',fade(onset(ld('click_0'),.12)),.6); sv('put',fade(onset(ld('plate_0'),.3,rank=0)),.6)
sv('plate',fade(onset(ld('plate_2'),.4)),.65); sv('pour',fade(ld('pour_0')[int(.6*R):int(2*R)],.1,.4),.6); sv('trash',fade(ld('trash_1')),.7); sv('yum',fade(ld('slurp_0')),.6)
sv('coin',fade(mix((0,bell(1568,.5,9)),(.06,bell(2093,.6,8)))),.5); sv('cash',fade(ld('cash_1')),.7); sv('bell',fade(ld('bell_0')[:int(2.4*R)],.003,.9),.55)
sv('gong',fade(ld('gong_2')[:int(3.2*R)],.003,1.4),.7); sv('firework',fade(ld('firework_0'),.003,1),.8); sv('whoosh',fade(onset(ld('whoosh_1'),.45,pre=.1,skip=0),.04,.1),.6)
w=ld('whoosh_1'); w=onset(w,.4,pre=.12,skip=0); sv('toss',fade(mix((0,w/abs(w).max()*.8),(.2,bell(410,.35,16,((1,1),(2.3,.8),(3.7,.6),(5.1,.4)))*.45),(.2,hp(rng.normal(size=int(.4*R)),8)*np.exp(-T(.4)*9)*.35)),.02),.75)
sv('good',fade(mix(*[(i*.075,bell(f,.9,6,marimba)*.8+bell(f*2,.9,7)*.3) for i,f in enumerate((784,988,1175,1568))])),.65); sv('ok',fade(mix((0,bell(659,.4,9,marimba)),(.08,bell(784,.5,9,marimba)))),.55)
sv('ding',fade(bell(1319,1.4,3.4)),.55); sv('order',fade(mix((0,bell(880,.4,8,marimba)),(.1,bell(1175,.5,8,marimba)))),.55); sv('pop',fade(np.sin(2*np.pi*np.cumsum(300+900*T(.1)/.1)/R)*np.exp(-T(.1)*22)),.5)
sv('no',fade(mix((0,bell(196,.16,20,((1,1),(2,.5)))),(.11,bell(165,.22,16,((1,1),(2,.5)))))),.6); sv('tick',fade(bell(1800,.06,60)),.35)
sv('warn',fade(mix((0,bell(988,.14,14)),(.15,bell(988,.2,14)))),.5); sv('sad',fade(mix(*[(i*.19,bell(f,.7,5,((1,1),(2,.3),(3,.1)))) for i,f in enumerate((440,392,330))])),.55)
t=T(1.1); b=lp(rng.normal(size=len(t)),14)*np.minimum(t*9,1)*np.exp(-t*3); fr=steady(ld('fire_0'),1.1); sv('burn',fade(b/abs(b).max()+fr/abs(fr).max()*np.exp(-t*2)*.6,.02,.3),.7)
for n in('bgm_service','bgm_home'): sp.run(['ffmpeg','-v','error','-y','-i',f'{ROOT}/audio_src/{n}.ogg','-af','loudnorm=I=-17:TP=-1.5','-ar','44100','-c:a','libvorbis','-q:a','4',O+n+'.ogg'])
