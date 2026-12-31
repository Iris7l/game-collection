import sys,os,subprocess,numpy as np,glob
from concurrent.futures import ThreadPoolExecutor
def dec(p,ss=0,t=None,sr=22050):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32)
def f(p):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout or 0)
    if d<40: return
    y=dec(p,min(d*.35,60),30); n=1024;h=256; F=np.lib.stride_tricks.sliding_window_view(y,n)[::h]*np.hanning(n); S=np.abs(np.fft.rfft(F)); L=np.log1p(S*10); o=np.maximum(0,np.diff(L,axis=0)).mean(1); o-=np.convolve(o,np.ones(40)/40,'same')
    ac=np.correlate(o,o,'full')[len(o)-1:]; fr=22050/h; bp=np.arange(70,190,.5); sc=[sum(ac[int(round(fr*60/b*k))]/k**.3 for k in(1,2,4)) for b in bp]; bpm=bp[int(np.argmax(sc))]
    P=(S**2).sum(0); fq=np.fft.rfftfreq(n,1/22050); T=P.sum()+1e-9
    return (os.path.basename(p)[:44],p.split('/')[3][:20],int(d),bpm,round(float(np.sqrt((y**2).mean())),3),round(float(np.clip(o,0,None).mean()*100),2),round(float(P[fq<150].sum()/T),2),round(float(P[fq>3000].sum()/T*100),1),round(max(sc)/ac[0]/3,2))
if __name__=='__main__':
    fs=[p for e in('mp3','ogg') for r in('/root/oga','/root/oga_m') for p in glob.glob(r+'/**/*.'+e,recursive=True) if os.path.getsize(p)>600000 and 'sfx' not in p]
    with ThreadPoolExecutor(4) as ex: R=[r for r in ex.map(f,fs) if r]
    for r in sorted(R,key=lambda r:-r[5]*(r[4]+.05)*(r[8]+.3)): print(*r,sep=' | ')
