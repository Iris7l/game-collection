# original folk loop in D, 6/8, 64 bars; one stem per wind, all the same length so they can fade in and out together
import mido,subprocess,random,os,sys
SF="/usr/share/sounds/sf2/FluidR3_GM.sf2";OUT="game/assets/mus/";TPE=240;BPM=66;BAR=TPE*6//2*1  # eighth = TPE/2... dotted quarter beat
E8=TPE//3*1  # dotted quarter = TPE ticks, so an eighth is a third of it
BAR=TPE*2;NB=64
P=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
CH={"D":(2,[0,4,7]),"A":(9,[0,4,7]),"A/C#":(1,[0,3,8]),"Bm":(11,[0,3,7]),"G":(7,[0,4,7]),"F#m":(6,[0,3,7]),"D/F#":(6,[0,3,8]),"Em":(4,[0,3,7]),"Em7":(4,[0,3,7,10]),"G/A":(9,[0,5,10]),"Dsus":(2,[0,5,7])}
A="D|A/C#|Bm|G|D|A|G|A|D|A/C#|Bm|F#m|G|D/F#|Em7|D".split("|");B="Bm|F#m|G|D|Em|Bm|G|A|Bm|F#m|G|D|Em7|G/A|D|Dsus".split("|")
form=A+B+A+B
def n(s):
    k=P[s[0]]+(1 if '#' in s else 0);return 12*(int(s[-1])+1)+k
mA="A4 1 D5 2 E5 1 F#5 2|E5 3 C#5 1 A4 2|B4 1 D5 2 F#5 1 E5 2|D5 4 B4 2|A4 1 D5 2 E5 1 F#5 2|A5 3 F#5 1 E5 2|D5 1 E5 2 D5 1 B4 2|A4 6|A4 1 D5 2 E5 1 F#5 2|E5 3 F#5 1 A5 2|B5 3 A5 1 F#5 2|A5 3 F#5 1 C#5 2|B4 1 D5 2 G5 1 F#5 2|F#5 3 D5 1 A4 2|B4 2 G4 1 A4 2 C#5 1|D5 6"
mB="F#5 3 B5 3|A5 4 F#5 2|G5 3 F#5 1 D5 2|F#5 6|G5 3 B4 3|F#5 3 D5 3|B4 2 D5 1 G5 2 F#5 1|E5 6|F#5 3 B5 3|C#6 3 A5 3|B5 2 A5 1 G5 2 F#5 1|A5 4 F#5 2|G5 2 F#5 1 E5 2 D5 1|E5 3 A4 3|D5 6|r 6"
def mel(t):
    o=[]
    for bar in t.split("|"):
        q=bar.split();x=0;b=[]
        for i in range(0,len(q),2):
            if q[i]!='r': b.append((x,int(q[i+1]),n(q[i])))
            x+=int(q[i+1])
        o.append(b)
    return o
MEL=mel(mA)+mel(mB)+mel(mA)+mel(mB)
class T:
    def __init__(s): s.ev=[];s.prog={};s.r=random.Random(7)
    def inst(s,ch,p,vol=100,pan=64,rev=60): s.ev+=[(0,0,mido.Message('program_change',channel=ch,program=p)),(0,0,mido.Message('control_change',channel=ch,control=7,value=vol)),(0,0,mido.Message('control_change',channel=ch,control=10,value=pan)),(0,0,mido.Message('control_change',channel=ch,control=91,value=rev))]
    def note(s,ch,bar,x,d,k,v,hum=5):
        t=int(bar*BAR+x*E8+s.r.uniform(0,hum));s.ev+=[(t,2,mido.Message('note_on',channel=ch,note=int(k),velocity=max(1,min(127,int(v+s.r.uniform(-6,6)))))),(t+int(d*E8*.97),1,mido.Message('note_off',channel=ch,note=int(k),velocity=0))]
    def cc(s,ch,bar,x,c,v): s.ev.append((int(bar*BAR+x*E8),0,mido.Message('control_change',channel=ch,control=c,value=max(0,min(127,int(v))))))
    def swell(s,ch,bar,d,a,b):
        for i in range(7): s.cc(ch,bar,d*i/6,11,a+(b-a)*__import__('math').sin(i/6*3.1416))
    def save(s,name,q=4,gain=.7,bars=NB,bpm=BPM,rev=1):
        mf=mido.MidiFile(ticks_per_beat=TPE);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)));l=0
        for t,_,m in sorted(s.ev,key=lambda e:(e[0],e[1])): tr.append(m.copy(time=t-l));l=t
        mf.save(f"/tmp/{name}.mid");L=bars*2*60/bpm;w=f"/tmp/{name}.wav"
        subprocess.run(["fluidsynth","-ni","-g",str(gain),"-R","1","-o","synth.reverb.room-size=0.75","-o","synth.reverb.level=0.55","-o","synth.reverb.width=0.9","-r","44100","-F",w,SF,f"/tmp/{name}.mid"],capture_output=True)
        # wrap the reverb tail back to the start for a seamless loop
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",w,"-filter_complex",f"[0]apad=pad_dur=8,asplit[a][b];[a]atrim=0:{L},asetpts=N/SR/TB[x];[b]atrim={L}:{L+6},asetpts=N/SR/TB,apad=whole_dur={L}[y];[x][y]amix=2:normalize=0,highpass=f=35,alimiter=limit=.92","-ar","44100","-c:a","libvorbis","-q:a",str(q),OUT+name+".ogg"])
        print(name,round(L,2),os.path.getsize(OUT+name+".ogg")//1000,"KB")
def ch(i): r,iv=CH[form[i%NB]];return r,iv
def base():
    t=T();t.inst(0,10,92,58,80);t.inst(1,46,84,74,90);t.inst(2,89,40,64,90)
    for b in range(NB):
        r,iv=ch(b);sec=b//16
        for x,d,k in MEL[b]:
            if sec==1 and b%2 and b<30: continue
            t.note(0,b,x,d+1,k+12 if sec!=3 else k+12,62+(8 if x==0 else 0))
        root=36+r if r>4 else 48+r;pat=[root,root+12+iv[1]%12,root+12+iv[2]%12,root+24,root+12+iv[2]%12,root+12+iv[1]%12]
        for x,k in enumerate(pat):
            if sec in(0,) and x in(3,5): continue
            t.note(1,b,x,3,k,46+(12 if x==0 else 0))
        if b%2==0:
            for q in iv[:3]: t.note(2,b,0,12,60+(r+q)%12,40)
    t.save("m_base",4)
def west():
    t=T();t.inst(0,24,86,40,50);t.inst(1,40,70,84,70);t.inst(2,105,50,30,40)
    for b in range(NB):
        r,iv=ch(b);sec=b//16;root=40+(r-4)%12;tones=[root,root+7,root+12,root+12+iv[1],root+12+iv[2]]
        for x,k in enumerate([0,2,3,1,4,3]): t.note(0,b,x,2,tones[k] if k<5 else tones[2],58+(16 if x in(0,3) else 0))
        if sec%2==1 or b%16>=8:
            for x,d,k in MEL[b]:
                t.note(1,b,x,d,k if sec!=2 else k-12+ (0),66+(8 if x==0 else 0),9)
                if d>=3: t.swell(1,b,6,80,118)
        elif b%4 in(1,3): 
            for i,x in enumerate((3,4,5)): t.note(1,b,x,1,72+[(r+iv[j%3])%12 for j in range(3)][i]-0,54)
        if sec>=2 and b%2: 
            for x in(0,1,3,4): t.note(2,b,x,1,62+(r+iv[x%3])%12,44)
    t.save("m_west")
def south():
    t=T();t.inst(0,21,60,76,50);t.inst(1,71,78,46,60);t.inst(2,32,92,64,30);t.inst(3,45,60,60,60)
    for b in range(NB):
        r,iv=ch(b);sec=b//16;bs=28+(r-4)%12
        t.note(2,b,0,2.4,bs+12,84);t.note(2,b,3,2,bs+(7 if iv[-1]!=8 else 12)+ (0 if bs<36 else 0),66);
        if b%4==3: t.note(2,b,5,1,bs+10,58)
        for x in(1,2,4,5):
            for q in iv[:3]: t.note(0,b,x,.8,60+(r+q)%12,46+(8 if x in(1,4) else 0))
        for x,d,k in MEL[b]:
            if sec in(0,2):
                h=k-3 if (k-3-r)%12 in[(q)%12 for q in iv] else (k-4 if (k-4-r)%12 in iv else k-5 if (k-5-r)%12 in iv else k-7 if (k-7-r)%12 in iv else k-12); t.note(1,b,x,d,h,62)
            elif x==0: t.note(1,b,0,3,k-12,58);t.note(1,b,3,2.6,60+(r+iv[2])%12,54)
        if sec>0: t.note(3,b,0,1,48+r%12,60);t.note(3,b,3,1,48+(r+iv[-1])%12,52)
    t.save("m_south")
def north():
    t=T();t.inst(0,19,48,64,90);t.inst(1,42,86,38,80);t.inst(2,60,62,92,90);t.inst(3,48,54,64,90);t.inst(4,47,70,64,80)
    for b in range(NB):
        r,iv=ch(b);sec=b//16
        for q in iv[:3]: t.note(0,b,0,6,48+(r+q)%12,44,0)
        t.note(0,b,0,6,36+r%12,50,0);t.note(1,b,0,6,36+(r)%12 if b%2==0 else 48+(r+iv[2])%12,70);t.swell(1,b,6,74,120)
        if sec%2==1:
            m=MEL[b]
            if m: t.note(2,b,0,3,m[0][2]-12,64);t.note(2,b,3,3,m[-1][2]-12,58);t.swell(2,b,6,76,112)
        elif b%8==0:
            for i,k in enumerate((50,57,62)): t.note(2,b,i*2,2+(i==2)*6,k,66)
        for q in iv[:3]: t.note(3,b,0,6,60+(r+q)%12,36+ (12 if sec%2 else 0),0)
        if b%4==0: t.note(4,b,0,3,38 if r in(2,11,7) else 45,64)
        if b%16==15:
            for x in range(6): t.note(4,b,x,1,45,30+x*9)
    t.save("m_north")
def east():
    t=T();t.inst(0,8,76,50,90);t.inst(1,73,76,72,80);t.inst(2,11,40,64,90);t.inst(3,52,36,64,100)
    for b in range(NB):
        r,iv=ch(b);sec=b//16;ar=[72+(r+iv[i%3])%12+(12 if i>2 else 0) for i in(0,1,2,3,2,1)]
        for x,k in enumerate(ar):
            if (x+b)%2==0 or sec>1: t.note(0,b,x,2,k,44+(10 if x==0 else 0))
        if sec in(1,2) or b%8>3:
            for x,d,k in MEL[b]:
                t.note(1,b,x,d,k+(12 if k<74 else 0),60)
                if d>=4: t.note(1,b,x+d-1,.5,k+14 if k<74 else k+2,44)
        if b%2==0: t.note(2,b,0,8,60+(r+iv[2])%12,40)
        for q in iv[:3]: t.note(3,b,0,6,60+(r+q)%12,40,0)
    t.save("m_east")
def race():
    t=T();t.inst(9,0,84,64,30);t.inst(0,45,70,40,30);t.inst(1,48,66,80,40);t.inst(2,115,50,90,30)
    for b in range(NB):
        r,iv=ch(b)
        for x,k,v in((0,36,96),(2,54,50),(3,41,84),(5,54,48),(1,70,40),(4,70,44)): t.note(9,b,x,1,k,v)
        if b%4==3:
            for x in(3,4,5): t.note(9,b,x,1,(45,43,41)[x-3],80)
        for x in range(6): t.note(0,b,x,1,48+(r+iv[(0,2,1,0,2,1)[x]])%12,62+(16 if x in(0,3) else 0))
        for x in(0,3): t.note(1,b,x,.9,60+(r+iv[0])%12,66);t.note(1,b,x,.9,60+(r+iv[2])%12,62)
        for x in(2,5): t.note(2,b,x,1,72,50)
    t.save("m_race")
def storm():
    t=T();t.inst(0,48,86,64,90);t.inst(1,43,96,64,80);t.inst(2,14,70,64,100);t.inst(3,47,90,64,80);t.inst(4,60,74,80,90);t.inst(5,52,60,64,100)
    prog=["Bm","Bm","G","G","Em","Em","F#m","F#m","Bm","A/C#","D","G","Em","G","A","A"]*2
    for b,c in enumerate(prog):
        r,iv=CH[c]
        for x in range(6):
            t.note(0,b,x,.8,48+(r+iv[x%3])%12+12*(x%2),50+b);t.note(1,b,x,.8,36+(r if x<3 else r+iv[2])%12,58+b)
        for q in iv[:3]: t.note(5,b,0,6,60+(r+q)%12,50+b,0)
        t.note(3,b,0,2,35+(r%12 if r<8 else r-12),86);t.note(3,b,4,1,42,60)
        if b%4==0: t.note(2,b,0,12,47+r%12,60)
        if b>=8 and MEL[16+b%16]:
            for x,d,k in MEL[16+b%16]: t.note(4,b,x,d,k-12,74)
    t.save("m_storm",4,.7,32,76)
def sting(name,notes,progs,bars=3,bpm=80):
    t=T()
    for i,p in enumerate(progs): t.inst(i,p,100,64,100)
    for c,x,d,k,v in notes: t.note(c,0,x,d,k,v,0)
    t.save(name,5,.8,bars,bpm)
def stings():
    sting("j_feather",[(0,0,2,74,80),(0,1,2,78,84),(0,2,2,81,90),(0,3,8,86,96),(1,3,8,62,60),(1,3,8,69,60),(1,3,8,74,60)],[8,46],2,100)
    w=[(0,i,6,k,70+i*3) for i,k in enumerate((50,57,62,66,69,74,78,81,86))]+[(1,8,14,k,84) for k in(50,57,62,66,69,74)]+[(2,8,4,86,90),(2,12,2,85,84),(2,14,2,81,84),(2,16,8,83,88),(2,18,8,86,92)]+[(3,8,14,38,90)]
    sting("j_wind",w,[46,48,60,47],5,76)
    sting("j_clue",[(0,0,3,71,70),(0,1,3,74,72),(0,2,6,78,76),(1,0,8,59,50)],[11,48],2,80)
    sting("j_medal",[(0,0,1,69,90),(0,1,1,74,92),(0,2,1,78,94),(0,3,6,81,100),(1,3,6,62,80),(1,3,6,66,80),(1,3,6,69,80)],[56,48],2,110)
if __name__=="__main__":
    globals()[sys.argv[1]]()
