# 听不到声音，用数字判断一首曲子：速度稳不稳、有没有断层、低频够不够、开头是不是马上进节奏、段落有没有变化、循环接缝
import sys,os,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
def dec(p,sr=22050):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def f(p):
    sr=22050; y=dec(p); d=len(y)/sr; n=2048;h=512; F=np.lib.stride_tricks.sliding_window_view(y,n)[::h]*np.hanning(n); S=np.abs(np.fft.rfft(F)).astype(np.float32); fr=sr/h; fq=np.fft.rfftfreq(n,1/sr)
    L=np.log1p(S*10); o=np.maximum(0,np.diff(L,axis=0)).mean(1); o=np.clip(o-np.convolve(o,np.ones(20)/20,'same'),0,None)
    bp=np.arange(75,185,.5)
    def tempo(o):
        ac=np.correlate(o,o,'full')[len(o)-1:]; sc=[sum(np.interp(fr*60/b*k,np.arange(len(ac)),ac)/k**.25 for k in(1,2,4,8)) for b in bp]; return bp[int(np.argmax(sc))],max(sc)/(ac[0]+1e-9)/2.9
    b,c=tempo(o); w=int(fr*15); bs=[tempo(o[i:i+w])[0] for i in range(0,len(o)-w,w)]; st=np.mean([min(abs(x/b-r) for r in(.5,1,2,.75,1.5,.667))<.03 for x in bs])
    P=S**2; T=P.sum()+1e-9; lo=P[:,fq<120].sum()/T; hi=P[:,fq>4000].sum()/T
    e=np.sqrt((y[:len(y)//sr*sr].reshape(-1,sr)**2).mean(1)); m=np.median(e)
    ins=e[:4].mean()/m; hole=int((e[2:-2]<m*.12).sum())
    q=np.array([np.log1p(S[int(i*fr):int((i+8)*fr)].mean(0)) for i in range(0,int(d)-8,8)]); q=q/np.linalg.norm(q,axis=1,keepdims=True); var=1-(q@q.T)[np.triu_indices(len(q),1)].mean()
    cr=20*np.log10(np.abs(y).max()/(np.sqrt((y**2).mean())+1e-9)); cf=(fq*S.mean(0)).sum()/S.mean(0).sum()
    return dict(n=os.path.basename(p)[:26],d=round(d),bpm=float(b),beat=round(float(c),2),steady=round(float(st),2),lo=round(float(lo),2),hi=round(float(hi)*100,1),start=round(float(ins),2),hole=hole,var=round(float(var)*100,1),crest=round(float(cr),1),bright=int(cf),on=round(float(o.mean()*100),2))
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex: R=list(ex.map(f,sys.argv[1:]))
    print(*R[0].keys(),sep='\t'); [print(*r.values(),sep='\t') for r in R]
