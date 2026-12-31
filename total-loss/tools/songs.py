# 《全损》原创配乐。每首：和弦走向、低音型、旋律动机都是手写的，再按段落编排。
# 用法 songs.py 名字… ；导出 名字.ogg（整首）和 名字_1..4.ogg（鼓、低音、和声、旋律）
import sys,os; sys.path.insert(0,'/root/tl_game/tools')
from synth import *
import soundfile as sf
OUT='/root/am/own/'; os.makedirs(OUT,exist_ok=True)
SC={'min':[0,2,3,5,7,8,10],'phr':[0,1,3,5,7,8,10],'hmin':[0,2,3,5,7,8,11],'dor':[0,2,3,5,7,9,10],'blues':[0,3,5,6,7,10,12]}
def deg(root,sc,d): s=SC[sc]; return root+s[d%7]+12*(d//7)
def chord(root,sc,d,ext=3): return [deg(root,sc,d+2*i) for i in range(ext)]
def tones(root,sc,d):
    c=chord(root,sc,d,4)
    if sc=='hmin' and d%7==0: c[3]=c[0]+12     # 主和弦不要大七度，太刺耳
    return c
def snap(m,root,sc):      # 低音走出调就挪到最近的音
    pc=[x%12 for x in SC[sc]]
    for k in(0,-1,1,-2,2):
        if (m+k-root)%12 in pc: return m+k
def tk(p): return [None if c=='.' else c for c in p if c!=' ']
class Song:
    """sec: [(段名, 小节数, 轨道开关字符串)]  开关：k鼓点 h镲 c拍手 p打击 b低音 a琶音 s铺底 t刺音 l主旋律 L高八度主旋律 r上升音效 f过门 x开头重击"""
    def __init__(s,name,bpm,root,sc,prog,sec,bassp,arp=None,mel=None,mel2=None,stab=None,style={}):
        s.__dict__.update(locals()); s.tr=Track(bpm,sum(q[1] for q in sec),style.get('swing',0.))
    def run(s):
        t=s.tr; st=s.style; b0=0; prev=[None]; root=s.root; g=st.get('g',{})
        K=kick(**st.get('kick',{})); SN=snare(**st.get('snare',{})); CL=clap(); H=[hat() for _ in range(6)]; OH=[hat(op=True) for _ in range(3)]; CR=crash(); TM=[tom(f) for f in(190,140,98)]
        kp=st.get('kp','x...x...x...x...'); cp=st.get('cp','....x.......x...'); hp_=st.get('hp','..x...x...x...x.'); h2=st.get('h2','x.x.x.x.x.x.x.x.'); pc=st.get('pc','')
        for name,bars,on in s.sec:
            for b in range(bars):
                B=(b0+b)*16; d=s.prog[(b0+b)%len(s.prog)] if not isinstance(s.prog,dict) else s.prog.get(name,s.prog['*'])[(b)%len(s.prog.get(name,s.prog['*']))]; last=b==bars-1
                fill='f' in on and last
                for i in range(16):
                    if 'k' in on and kp[(b%(len(kp)//16))*16+i]=='x' and not(fill and i>=12): t.put('kick',B+i,K,1.)
                    if 'c' in on and cp[(b%(len(cp)//16))*16+i]=='x': t.put('perc',B+i,SN,.62); t.put('perc',B+i,CL,.45)
                    if 'h' in on:
                        if hp_[i]=='x': t.put('perc',B+i,OH[(b+i)%3],.24,.15)
                        if h2[i]=='x': t.put('perc',B+i,H[(b*3+i)%6],.23*(1. if i%4==0 else .62),-.2+.05*(i%5))
                    if 'p' in on and pc and pc[(b%(len(pc)//16))*16+i] in '123': t.put('perc',B+i,TM[int(pc[(b%(len(pc)//16))*16+i])-1],.5,[-.4,.1,.45][int(pc[(b%(len(pc)//16))*16+i])-1])
                    if fill and i>=10: t.put('perc',B+i,TM[(i-10)//2] if i%2==0 else SN,.5 if i%2==0 else .22+.05*(i-10),[-.4,0,.4][(i-10)//2])
                if 'x' in on and b==0: t.put('fx',B,CR,.42); t.put('fx',B,down(),.4)
                if 'r' in on and b==max(0,bars-4): t.put('fx',B,rise(min(4,bars)*16*t.st),.34)
                if 'b' in on: s.bassbar(B,b,d,prev)
                if 'a' in on and s.arp:
                    ar=s.arp[b%len(s.arp)]; ch=tones(root+24,s.sc,d)
                    for i,c in enumerate(ar.replace(' ','')):
                        if c!='.': k=int(c); t.put('chord',B+i,pluck(ch[k%4]+12*(k//4),t.st*.9,st.get('acut',800)+1500*(b/bars),st.get('aenv',4200),.08,st.get('akind',0)),.26,.5*np.sin(i*1.1+b))
                if 's' in on and (b%st.get('sl',1)==0):
                    for j,m in enumerate(tones(root+12 if root<34 else root,s.sc,d)): t.put('chord',B,supers(m+(12 if j==0 else 0),16*st.get('sl',1)*t.st*.98,st.get('scut',1900),1200,.06,.35,5),.17)
                if 't' in on and s.stab:
                    for i,c in enumerate(tk(s.stab[b%len(s.stab)])):
                        if c:
                            for m in chord(root+24,s.sc,d,3): t.put('chord',B+i,supers(m,t.st*(1.6 if c=='x' else 3.4),1500,5200,.003,.08,7,.014,.13,.2),.27)
                for key,M,oc in(('l',s.mel,0),('m',s.mel2,0),('L',s.mel,12)):
                    if key in on and M:
                        bar=M[b%len(M)]
                        for (i,dd,ln) in bar: 
                            nt=deg(root+24+oc+st.get('loct',12),s.sc,dd); 
                            if st.get('lead')=='bell': y=bell(nt,ln*t.st)
                            elif st.get('lead')=='org': y=orgn(nt,ln*t.st*.9)
                            else: y=lead(nt,ln*t.st*.94,None if ln<2 else deg(root+24+oc+st.get('loct',12),s.sc,dd-1),st.get('lcut',2400),kind=st.get('lkind',0),dr=st.get('ldr',2.))
                            t.put('lead',B+i,y,.34 if key!='m' else .28,-.08)
            b0+=bars
        return s.mixd()
    def bassbar(s,B,b,d,prev):
        st=s.style; t=s.tr; pat=s.bassp[b%len(s.bassp)].replace(' ',''); r=deg(s.root,s.sc,d); r=r-12 if r>s.root+9 else r; i=0; prog=(b%8)/8
        while i<16:
            c=pat[i]
            if c=='.': i+=1; continue
            n=1
            while i+n<16 and pat[i+n]=='-': n+=1
            acc=c.isupper(); u={'o':0,'u':12,'f':7,'s':10,'t':3,'d':-2,'q':5,'c':1}[c.lower()]; m=snap(r+u,s.root,s.sc)
            if st.get('bass')=='acid': y=acid(m+st.get('boct',0),n*t.st*.86,acc,prev[0] if st.get('sld') and i%3==0 else None,st.get('bcut',420)*(1+1.5*prog),st.get('bres',.8))
            else: y=bass(m,n*t.st*st.get('bg',.82),st.get('bass','saw'),st.get('bcut',420)*(1+.6*prog),st.get('benv',2600)*(1.5 if acc else .8),st.get('bdec',.13),st.get('bres',.32),st.get('bdr',3.),st.get('bsub',.55),st.get('bdirt',1.7),1.)
            prev[0]=m; t.put('bass',B+i,y,.44*(1.15 if acc else .95)); i+=n
    def mixd(s):
        t=s.tr; st=s.style; g={'kick':1.,'perc':1.,'bass':1.,'chord':1.,'lead':1.,'fx':1.}; g.update(st.get('g',{})); B=t.B; e8=t.st*st.get('dly',3)
        dr=B['kick']*.8*g['kick']+verb(B['perc'],st.get('rm',.7),st.get('rv',.16))*g['perc']+verb(B['fx'],2.4,.4)*g['fx']
        ba=t.duck(hp(B['bass'],32),st.get('duck',.8),st.get('rel',.17)); bw=hp(ba,160); ba=ba+.18*chorus(np.stack([bw[:,0],bw[:,1]],1),.003,.4)-.0*bw; ba=drv(ba*1.15,1.35)*g['bass']
        c=B['chord']; c=chorus(c,.003,.35) if st.get('ch',True) else c; c=t.duck(verb(echo(c,e8,.38,.22),2.2,.3),st.get('duck',.8)*.85,.24)*g['chord']; c=hp(c,180)
        l=t.duck(verb(echo(B['lead'],e8,.45,.32),2.,.24),.3,.18)*g['lead']; l=hp(l,260)
        ST=[t.wrap(x) for x in(dr,ba,c,l)]; m=sum(ST); G=comp(m,.45,2.2); gain=(np.abs(G).max(1)+1e-9)/(np.abs(m).max(1)+1e-9); f=drv(G*st.get('push',1.05),1.1); f=peak(peak(f,62,1.2,.8),9500,3.4,.6); f=limit(f/np.sqrt((f**2).mean())*10**(-14.2/20))
        w=int(.01*SR); ev=lambda z:np.repeat(np.maximum.reduceat(np.abs(z).max(1),np.arange(0,len(z),w)),w)[:len(z)]+1e-3
        gt=ss.sosfiltfilt(ss.butter(1,25,fs=SR,output='sos'),ev(f)/ev(m)); q=[ST[0]+ST[1],ST[2],ST[3]]; s.stems=[peak(x*gt[:,None],9500,3.,.6) for x in q]; k=.97/max(.97,np.abs(sum(s.stems)).max()*.93); s.stems=[limit(x*k,.95) for x in s.stems]; s.full=f; return s
    def save(s,stems=True):
        p=OUT+s.name; sf.write(p+'.wav',s.full.astype(np.float32),SR,subtype='PCM_16')
        for i,x in enumerate(s.stems): sf.write(p+'_%d.wav'%(i+1),x.astype(np.float32),SR,subtype='PCM_16')
        print(s.name,'%.1f 秒'%(len(s.full)/SR),s.bpm,flush=True)
