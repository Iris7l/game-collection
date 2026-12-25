import json,subprocess,numpy as np
from scipy.signal import butter,sosfilt
O='dist/assets/snd/';SR=32000
def dec(i):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','quiet','-i',f'raw/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def enc(a,n,br):
    a=np.clip(a,-.97,.97);subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,O+n+'.mp3'],input=a.astype(np.float32).tobytes(),check=True);print(n,round(len(a)/SR,1),'s 峰值',round(float(np.abs(a).max()),2),'响度',round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1))
hp=lambda a,f:sosfilt(butter(2,f,'hp',fs=SR,output='sos'),a)
bp=lambda a,l,h:sosfilt(butter(3,[l,h],'bp',fs=SR,output='sos'),a)
def env(a,w=.12):
    n=int(w*SR);k=len(a)//n;return np.sqrt((a[:k*n].reshape(k,n)**2).mean(1)+1e-12),n
def fade(a,i=.05,o=.4):
    a=a.copy();x=int(i*SR);y=int(o*SR);a[:x]*=np.linspace(0,1,x);a[-y:]*=np.linspace(1,0,y)**1.5;return a
# 人群底噪：压掉高出平均的单个人声
def bed(i,cuts,n):
    a=hp(dec(i),110);parts=[]
    for s,e in cuts:parts.append(a[int(s*SR):int(e*SR)])
    x=3*SR;b=parts[0]
    for p in parts[1:]:
        w=np.linspace(0,np.pi/2,x);b=np.concatenate([b[:-x],b[-x:]*np.cos(w)+p[:x]*np.sin(w),p[x:]])
    v,m=env(bp(b,400,4500),.05);med=np.array([np.median(v[max(0,j-160):j+160])for j in range(len(v))]);r=v/med;g=np.minimum(1,1.7/r)**1.15;P=np.pad(g,3,'edge');g=np.array([P[j:j+7].min() for j in range(len(g))]);g=np.convolve(np.pad(g,2,'edge'),np.ones(5)/5,'valid')
    G=np.interp(np.arange(len(b)),np.arange(len(g))*m+m/2,g);c=b*G;v2,_=env(bp(c,400,4500),.05);print(i,'最突出 前',round(20*np.log10(r.max()),1),'dB 后',round(20*np.log10((v2/med[:len(v2)]).max()),1),'dB')
    slow,m=env(c,2.);q=np.interp(np.arange(len(c)),np.arange(len(slow))*m+m/2,slow);c=c/np.maximum(q,q.mean()*.4)*10**(-24/20);enc(c,n,'56k')
bed(478248,[(1,75)],'crowd1');bed(834339,[(1,39)],'crowd2');bed(405310,[(1,68),(80,136)],'crowd3')
# 尖叫：从现场录音里挑最热闹、彼此错开的几段
def shot(a,n,rms=-19,o=.7):a=fade(hp(a,160),.08,o);enc(a*10**(rms/20)/np.sqrt((a**2).mean()),n,'72k')
def pick(i,L,k,gap):
    a=dec(i);v,m=env(bp(a,900,4000),.25);w=int(L/.25);s=np.convolve(v,np.ones(w),'valid');out=[]
    for j in np.argsort(-s):
        if all(abs(j-q)*.25>gap for q in out):out.append(int(j))
        if len(out)==k:break
    print(i,[q*.25 for q in out],[round(20*np.log10(s[q]/np.median(s)),1)for q in out]);return[a[q*m:q*m+int(L*SR)]for q in out]
for j,p in enumerate(pick(406824,4.6,3,8)):shot(p,f'scream{j+2}')
a=dec(635383);shot(a[:int(5*SR)],'scream5',-21);shot(pick(9263,4.4,1,5)[0],'scream6')
# 三三两两的笑声和欢呼
for j,(i,s,e) in enumerate([(30043,0,9),(30045,0,9),(179990,0,9),(333404,0,4),(333405,0,5),(416703,2.2,7),(640855,.5,6),(403058,0,6)]):
    a=dec(i)[int(s*SR):int(e*SR)];on=np.where(np.abs(a)>.02)[0];a=a[on[0]:on[-1]];shot(a,f'voice{j+1}',-21,.6)
