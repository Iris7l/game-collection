"""环境音(Freesound CC0 预览) + 合成拨弦/木鱼 -> ogg vorbis"""
import urllib.request,json,subprocess,os,sys,numpy as np,wave
from concurrent.futures import ThreadPoolExecutor
A=os.path.join(os.path.dirname(__file__),'../assets/audio');T=sys.argv[1];os.makedirs(T,exist_ok=True)
S=dict(amb_river=(819768,0,40,-26),amb_rain=(595717,0,22,-24),amb_market=(139981,0,23,-27),amb_birds=(614404,0,45,-27),amb_night=(380021,0,45,-28),sfx_thunder=(750667,0,9,-18),sfx_rooster=(294464,0,3,-22),
 sfx_hen=(823065,0,4,-24),sfx_boat=(438354,0,6,-22),sfx_bell=(390203,0,9,-18),sfx_coin=(213979,0,1.8,-20),sfx_scroll=(753282,0,5,-20),amb_wheel=(724849,0,30,-26),sfx_dig=(707536,0,2.2,-20),sfx_saw=(658876,1,4,-24),sfx_firecracker=(126565,0,5,-20),sfx_wood=(245922,0,1.2,-18),amb_wind=None)
def go(k):
    if S[k] is None: return
    i,a,d,l=S[k];j=json.load(urllib.request.urlopen(f'https://freesound.org/apiv2/sounds/{i}/?fields=id,name,username,license,previews'))
    f=f'{T}/{k}.mp3';urllib.request.urlretrieve(j['previews']['preview-hq-mp3'],f);amb=k.startswith('amb')
    ch=2 if amb else 1
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ss',str(a),'-t',str(d),'-ar','44100','-ac',str(ch),'-f','f32le','-']);y=np.frombuffer(raw,'<f4').reshape(-1,ch).copy()
    if amb:
        n=int(2.5*44100);t=np.linspace(0,1,n)[:,None];h=y[:n]*np.sqrt(t)+y[-n:]*np.sqrt(1-t);y=np.concatenate([h,y[n:-n]])
    else:
        e=np.abs(y).max(1);st=max(0,int(np.argmax(e>e.max()*.04))-400);y=y[st:];n=min(len(y),22050);y[-n:]*=np.linspace(1,0,n)[:,None]
    rms=np.sqrt((y**2).mean());y*=10**((l+3)/20)/max(rms,1e-6);y=np.tanh(y*.9)/.9*.95
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','44100','-ac',str(ch),'-i','-','-c:a','libvorbis','-q:a','3',f'{A}/{k}.ogg'],input=y.astype('<f4').tobytes(),check=True)
    return f"{k}: \"{j['name']}\" by {j['username']} (freesound {i}) {j['license']}"
with ThreadPoolExecutor(6) as ex: cr=[c for c in ex.map(go,S) if c]
open(os.path.join(A,'credits_sfx.txt'),'w').write('\n'.join(cr));print('\n'.join(cr))
sr=44100
def out(n,x,g=.7):
    x=x/np.abs(x).max()*g;w=wave.open(f'{T}/{n}.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((x*32767).astype('<i2').tobytes());w.close();subprocess.run(['ffmpeg','-y','-v','error','-i',f'{T}/{n}.wav','-c:a','libvorbis','-q:a','4',f'{A}/{n}.ogg'],check=True)
def pluck(f,d=2.6,br=.5,seed=0): # Karplus-Strong 双弦
    r=np.random.default_rng(seed);y=np.zeros(int(sr*d))
    for det,amp in((1,1),(1.002,.5)):
        N=sr/(f*det);n=int(N);b=r.uniform(-1,1,n);k=int(n*.13);b=b-np.roll(b,k);b=np.convolve(b,np.ones(3)/3,'same')*br+b*(1-br);z=np.zeros(len(y));z[:n]=b;fr=N-n;g=.9965**(220/f)
        # 分块递推
        i=n+1
        while i<len(z):
            e=min(i+n-1,len(z));s=np.arange(i,e);z[i:e]=g*((1-fr)*(.5*z[s-n]+.5*z[s-n-1])+fr*(.5*z[s-n-1]+.5*z[np.maximum(s-n-2,0)]));i=e
        y+=amp*z
    y*=np.minimum(1,np.arange(len(y))/40);y*=np.exp(-np.arange(len(y))/sr*1.1);h=np.zeros(len(y));
    for dl,a in((.031,.18),(.047,.14),(.071,.1),(.113,.07)): q=int(dl*sr);h[q:]+=y[:-q]*a
    return y+h
for i,m in enumerate([50,52,54,57,59,62,64,66,69,71,74,76]): out(f'pluck{i}',pluck(440*2**((m-69)/12),seed=i),.55)
def block(f,d=.16,n=0): t=np.arange(int(sr*d))/sr;r=np.random.default_rng(1);return (np.sin(6.283*f*t)+.5*np.sin(6.283*f*2.7*t)*np.exp(-t*60))*np.exp(-t*38)+n*r.normal(size=len(t))*np.exp(-t*260)
out('ui_click',block(880,n=.3),.4);out('ui_hover',block(1320,.08),.15);out('ui_open',np.concatenate([block(660,.07),block(990)]),.35);out('ui_err',np.concatenate([block(220,.1,.2),block(196,.18,.2)]),.45)
def chord(ns,gap,d=3.2):
    L=int(sr*(d+gap*len(ns)));y=np.zeros(L)
    for i,m in enumerate(ns): p=pluck(440*2**((m-69)/12),d,seed=40+i);s=int(i*gap*sr);y[s:s+len(p)]+=p
    return y
out('jingle_up',chord([62,66,69,74,78,81],.085),.6);out('jingle_done',chord([50,57,62,66,69,74,78,81,86],.11,4),.65);out('jingle_bad',chord([57,53,50],.22),.55);out('jingle_card',chord([69,74,76],.06),.5)
t=np.arange(int(sr*.9))/sr;out('sfx_drum',np.sin(6.283*(70+60*np.exp(-t*18))*t)*np.exp(-t*5.5)+.15*np.random.default_rng(3).normal(size=len(t))*np.exp(-t*60),.7)
r=np.random.default_rng(9).normal(size=sr*30);F=np.fft.rfft(r);fr=np.fft.rfftfreq(len(r),1/sr);F*=1/(1+(fr/420)**2)*(fr>60);w=np.fft.irfft(F);tt=np.arange(len(w))/sr;out('amb_wind',w*(.55+.45*np.sin(6.283*tt/15)*np.sin(6.283*tt/10)),.3)
