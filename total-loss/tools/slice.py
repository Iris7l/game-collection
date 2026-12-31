# 看一段录音里有几下：python3 -I slice.py 目录  → 每个文件列出各下的起点、长度、峰值、亮度
import sys,os,numpy as np,subprocess
SR=44100
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
def cuts(x,gap=.09,thr=-38):
    h=441; n=len(x)//h; e=np.array([np.abs(x[i*h:(i+1)*h]).max() for i in range(n)]); pk=e.max() if n else 1; on=e>pk*10**(thr/20); o=[];i=0; g=int(gap*100)
    while i<n:
        if on[i]:
            j=i; q=0
            while j<n and q<g: q=0 if on[j] else q+1; j+=1
            o.append((i/100,(j-q-i)/100,float(e[i:j].max()))); i=j
        else: i+=1
    return [c for c in o if c[1]>=.03]
def bright(x):
    f=np.abs(np.fft.rfft(x*np.hanning(len(x)))) ; fr=np.fft.rfftfreq(len(x),1/SR); return float((f*fr).sum()/(f.sum()+1e-9))
if __name__=='__main__':
    for f in sorted(os.listdir(sys.argv[1])):
        x=load(os.path.join(sys.argv[1],f)); c=cuts(x); print(f[:62],'%.1fs'%(len(x)/SR),len(c),'|',' '.join('%.2f+%.2f@%.2f'%q for q in c[:9]),'| %d Hz'%bright(x[:SR*4]))
