# trims, normalises and shrinks the raw recordings into dist/s; footsteps are cut into single steps
import os,glob,json,subprocess,re,sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
R='assets_raw/snd/';O='dist/s/';os.makedirs(O,exist_ok=True);SR=44100
def rd(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(b,np.float32).copy()
def wr(a,n,br='64k',st=0): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,O+n+'.mp3'],input=a.astype(np.float32).tobytes(),check=True)
def env(a,w=441): return np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'))
def trim(a,mx,th=.03):
    e=env(a);k=np.where(e>e.max()*th)[0]
    if len(k): a=a[max(0,k[0]-300):k[-1]+2000]
    return a[:int(mx*SR)]
def fade(a,o=.08):
    n=min(len(a)//2,int(o*SR));a[-n:]*=np.linspace(1,0,n);a[:120]*=np.linspace(0,1,120);return a
def norm(a,rms,pk=.95):
    e=env(a,4410).max()+1e-6;a=a*(rms/e);p=np.abs(a).max();return a*pk/p if p>pk else a
LOOP={'amb':22,'fire_loop':10,'steam_loop':8,'alarm':8,'drain':16,'projector':10,'radio':12,'shiver':8,'breath_f':8}
LEN={'shot':3.2,'explosion':6,'metal_groan':5,'boss_roar':4,'z_idle':4,'z_groan':3.5,'z_alert':3,'z_die':3,'z_attack':2,'z_bone':2.2,'chime':8,'stinger':7,'pipe_bang':3.5,'steam':5,'valve':3.2,'coal':3,'match':3,'fire_whoosh':4,'intercom':2.5,'door':3,'hurt_f':1.5,'die_f':3,'ice_crack':3}
man={};
def loopy(a):
    n=int(.6*SR)
    if len(a)<3*n: return a
    h=a[:n].copy();t=a[-n:].copy();a=a[:-n];k=np.linspace(0,1,n);a[:n]=h*np.sqrt(k)+t*np.sqrt(1-k);return a
def job(f):
    b=os.path.basename(f)[:-4];n,i=b.rsplit('_',1);a=rd(f)
    if n.startswith('step_'):
        e=env(a,900);m=e.max();out=[];p=0;gap=int(.22*SR)
        while p<len(a):
            k=np.where(e[p:]>m*.28)[0]
            if not len(k):break
            s=p+k[0];seg=a[max(0,s-500):s+int(.34*SR)];
            if len(seg)>4000: out.append(fade(norm(trim(seg,.34,.05),.22),.1))
            p=s+gap
        return n,out[:4]
    lp=next((v for k,v in LOOP.items() if n.startswith(k)),0)
    if lp:
        s=int(min(len(a)*.1,2*SR));return n,[(loopy(norm(a[s:s+int(lp*SR)],.16)),b)]
    mx=next((v for k,v in LEN.items() if n.startswith(k)),2.2);big=n.startswith(('shot','explosion','door_metal','boss','stinger'))
    return n,[(fade(norm(trim(a,mx),.5 if big else .26),.25),b)]
with ThreadPoolExecutor(8) as X: res=list(X.map(job,sorted(glob.glob(R+'*.mp3'))))
G={};todo=[]
for n,o in res:
    n={'step_c1':'step_c','step_c2':'step_c'}.get(n,n)
    for a in o:
        if isinstance(a,tuple):a=a[0]
        k=G.get(n,0)
        if n.startswith('step_') and k>=8: continue
        G[n]=k+1;todo.append((a,f'{n}_{k}'))
with ThreadPoolExecutor(8) as X: list(X.map(lambda t:wr(*t),todo))
for f in glob.glob('assets_raw/mus/*.mp3'): subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-b:a','96k',O+'m_'+os.path.basename(f)])
for f in glob.glob('assets_raw/vo/*.mp3'): subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','loudnorm=I=-18:TP=-2','-ac','1','-ar','44100','-b:a','80k',O+'v_'+os.path.basename(f)])
json.dump(G,open('src/sndman.json','w'));print(G);print(sum(os.path.getsize(f) for f in glob.glob(O+'*'))/1e6,len(os.listdir(O)))
