# 2.1 新音效：从 Sonniss GDC 2026 录音包里切出来，和原来的叠加或者替换
import sys,glob,os; sys.path.insert(0,'/root/tl_game/tools')
from sfx import *
D='/root/son/dl/'
def R(k):
    p=[f for f in glob.glob(D+'*') if k in f]; assert len(p)==1,(k,p); y,s=sf.read(p[0],always_2d=True); y=y.mean(1); return librosa.resample(y,orig_sr=s,target_sr=SR) if s!=SR else y
def cut(y,a,d): return y[int(a*SR):int((a+d)*SR)]
def at(y,t): return np.concatenate([np.zeros(int(t*SR)),y])
def add(n,vs,a=.9,start=None):       # 接在已有的编号后面
    i=len(glob.glob(OUT+n+'_*.wav')) if start is None else start
    for y in vs: y=y-y.mean(); m=min(64,len(y)); y=y.copy(); y[-m:]*=np.linspace(1,0,m); sf.write(OUT+'%s_%d.wav'%(n,i),norm(y,a).astype(np.float32),SR,subtype='PCM_16'); i+=1
fw=R('powerful explosions'); bo=R('Booms_Vol2_075'); ex=R('Explosion Small Blast'); de=R('Woosh Debris'); ic=R('Impact Cut Sweep')
add('boom',[sat(mix(fade(ex,.95,2.2),thump(105,32,.4,1.1),.5*fade(cut(bo,.26,1.1),1.1,2.5)),2.),sat(mix(fade(trim(cut(fw,8.1,1.4)),1.1,2.),thump(120,34,.35,1.)*1.,.35*fade(ex,.5,4)),2.2)],start=2)
p4=R('4 x Punch'); cp=R('Combat Punch'); go=R('Gore Designed'); wo=R('Hit Blood Spill')
add('punch',[sat(mix(fade(trim(cut(p4,t,.45)),.34,4.),thump(150,55,.09,.4)),1.6) for t in(.16,1.14,3.18)],start=3)
sw=R('SWING IMPACTS Quick'); mh=R('METAL SWING HIT')
def hitpart(y): e=np.convolve(np.abs(y),np.ones(400)/400,'same'); i=int(np.argmax(e)); return y[max(0,i-500):]
seg=[hitpart(cut(sw,t,1.)) for t in(.03,3.02,6.06,9.05,12.07,15.05)]
add('hit_melee',[sat(mix(fade(s,.4,4.),.35*fade(trim(cut(p4,.16,.4)),.2,6)),1.6) for s in seg[:4]],start=3)
add('slam',[sat(mix(fade(seg[4],.45,3.5),thump(110,40,.16,.8)),1.8),sat(mix(fade(hitpart(R('Metal Hit Thud Thump')),.55,4),.5*fade(seg[5],.3,5)),2.)],start=2)
add('crunch',[sat(mix(fade(go,.6,3.),.5*fade(wo,.3,3),thump(130,48,.12,.6)),1.7),sat(mix(fade(cp,.5,3.5),.6*fade(wo,.3,3)),1.7)],start=2)
sc=R('SWING SCRAPE'); wh=[cut(sw,t,.34) for t in(.03,6.06,9.05,18.04)]
def swsh(y,d): i=int(np.argmax(np.abs(y))); z=y[max(0,i-int(d*SR)):i]; return z*np.hanning(len(z))**.35
add('swing',[swsh(cut(sw,t,1.),.2) for t in(3.02,12.07,15.05)],.75,start=3)
add('swing_big',[fade(sc,.6,2.2),mix(swsh(cut(ic,.09,1.6),.4),.6*fade(sc,.4,3))],.85,start=2)
arc=R('ArcDesign15'); el=R('Impact Electric'); bz=R('Buzz27')
add('zap',[sat(fade(arc,.5,3.),1.5),sat(mix(fade(el,.7,3.),.5*fade(arc,.3,4)),1.6)],start=3)
fi=R('Metal Old File'); pi=R('MetalPipe02'); ar=R('Arrow Hit')
add('clang',[fade(trim(fi),.4,3.),fade(trim(pi),.34,2.5),fade(trim(cut(mh,.3,2)),.7,4.)],start=2)
add('ignite',[fade(cut(R('Whoosh Fire'),.09,1.4),.75,2.4)],.7,start=1)
gl=R('Whoosh Glass'); add('glass',[mix(fade(trim(cut(gl,.5,1.8)),.8,3.),.5*fade(trim(load('glass_smash.wav')) if False else trim(cut(gl,.14,1.)),.4,4))],start=3)
ti=R('Tire Skids'); add('skid',[fade(cut(ti,t,.6)*np.hanning(int(.6*SR))**.3,.6,.4) for t in(6.,14.,21.)],.7,start=0)
bb=R('Cartoon Bubbles'); po=R('Interface Pop High'); cp2=R('Cartoon Pops')
add('pop',[fade(trim(po),.16,3.),fade(trim(cp2),.3,4)],.8,start=1)
add('bubble',[mix(cut(bb,.0,.6),.4*fade(at(trim(po),.02),.2,3))],.8,start=0)
add('coin',[fade(R('Ting Coins'),.7,1.5),fade(R('Coin Flip'),.5,2)],.8,start=0)
add('unlock',[mix(R('Accept Boing Crunch')[:int(.8*SR)],.6*at(fade(R('Ting Coins'),.6,2),.1))],.7,start=1)
add('hook',[mix(fade(cut(R('Tape Measure'),.16,.5),.4,2.),.6*at(fade(trim(cut(R('Carabiner On Rope'),2.65,.6)),.3,3),.12))],.85,start=0)
add('deploy',[mix(R('Tower Deploy')[:int(.85*SR)],.5*fade(trim(R('Deep Mechanism')),.15,3))],.8,start=0)
add('latch',[trim(R('Deep Mechanism'))[:int(.18*SR)],mix(fade(trim(R('Mechanism Counting')),.22,2),.5*trim(R('CUP HOLDER'))[:int(.2*SR)])],.75,start=0)
add('freeze',[fade(R('Skill Freeze'),1.4,1.4)],.85,start=0)
gc=R('Corrupted_Data'); add('rewind',[mix(fade(cut(gc,.4,.7),.7,1.),.6*norm(cut(R('Cartoon Pull'),.08,.7))[::-1])],.75,start=0)
add('magnet',[mix(norm(cut(bz,1.,.5))*np.hanning(int(.5*SR))**.5,.8*norm(fade(at(trim(fi),.28),.6,1.)))],.8,start=0)
add('bang',[],start=0)
add('drop',[fade(R('Fast 16'),1.4,1.2)],.85,start=0)
add('card',[fade(trim(R('Multiple Cards'),.2),.3,1.5)],.7,start=0)
add('cash',[mix(fade(R('Ting Coins'),.7,1.2),.7*fade(trim(R('Mechanism Counting')),.24,1.))],.8,start=0)
wm=R('Whistle Male'); add('whistle2',[cut(wm,.74,1.03)],.75,start=0)
add('crumple',[mix(fade(R('VelcroRip29'),.4,1.),.7*fade(wo,.3,2))],.8,start=0)
add('scan',[fade(R('Collect Scifi'),.3,1.)],.6,start=0)
add('door_car',[cut(R('Car Door Open'),1.84,.6)],.8,start=0)
# 罗克珊的发动机：从慢速行驶的录音里截一段平稳的，首尾交叉淡化成循环
v=R('Driving at Slow'); h=SR//2; e=np.array([np.sqrt((v[i:i+h]**2).mean()) for i in range(0,len(v)-h,h)]); k=min(range(len(e)-8),key=lambda i:e[i:i+8].std()/e[i:i+8].mean()); y=cut(v,k*.5,3.9); x=int(.5*SR); z=y[:-x].copy(); w=np.linspace(0,1,x); z[:x]=z[:x]*np.sqrt(w)+y[-x:]*np.sqrt(1-w); add('engine',[z],.7,start=0); print('engine from',k*.5)
import collections; c=collections.Counter(os.path.basename(f).rsplit('_',1)[0] for f in glob.glob(OUT+'*.wav')); print(sum(c.values()),len(c))
