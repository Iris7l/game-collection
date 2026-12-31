import sys,subprocess,numpy as np
def dec(p,sr=44100): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
E=[20,45,90,180,350,700,1400,2800,5600,11000,20000]
for p in sys.argv[1:]:
    y=dec(p)[:44100*120]; n=8192; F=np.lib.stride_tricks.sliding_window_view(y,n)[::n]*np.hanning(n); P=(np.abs(np.fft.rfft(F))**2).mean(0); f=np.fft.rfftfreq(n,1/44100); b=[10*np.log10(P[(f>=a)&(f<c)].sum()+1e-9) for a,c in zip(E,E[1:])]; t=10*np.log10(P.sum()); print(p.split('/')[-1][:12].ljust(12),' '.join('%5.1f'%(x-t) for x in b))
