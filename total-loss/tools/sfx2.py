# 2.0 新音效：消音枪用真实录音，其余是合成加录音分层
import sys; sys.path.insert(0,'/root/tl_game/tools')
from sfx import *
import glob
T=lambda d:np.arange(int(d*SR))/SR
R=np.random.default_rng(5)
def saw(f,d): t=T(d); p=np.cumsum(np.full(len(t),f) if np.isscalar(f) else f)/SR; return 2*(p%1)-1
def env(y,a=.005,k=6.): t=np.arange(len(y))/SR; return y*np.minimum(1,t/a)*np.exp(-k*t)
sl=sorted(glob.glob('/root/oga_x/silencers/**/*.wav',recursive=True)); 
def raw(p): y,s=sf.read(p,always_2d=True); y=y.mean(1); return librosa.resample(y,orig_sr=s,target_sr=SR) if s!=SR else y
S3=[raw(p) for p in sl[:3]]+[raw(glob.glob('/root/oga/hollywood*/*.wav')[0])]
save('silenced',[sat(mix(fade(norm(trim(y)),.35,4),thump(150,60,.08,.4)),1.5) for y in S3[:3]])
save('crossbow',[sat(mix(env(np.sin(2*np.pi*(190*p)*T(.35))*(1+.6*np.sin(2*np.pi*38*T(.35))),.002,14),.7*noise(.06,50,5000,900),.35*fade(filt(R.normal(size=int(.3*SR)),900,4000),.3,6)),1.5) for p in(1,1.09)])
save('gl',[sat(mix(thump(210,48,.28,1.3),.5*noise(.18,22,1800,120),.3*fade(norm(trim(load('metal_button_press1.wav'))),.1,5)),2.2)])
save('flame',[norm(filt(R.normal(size=int(.32*SR)),180+80*i,1600+300*i)*np.hanning(int(.32*SR))**.6)*(1+.5*np.sin(2*np.pi*(23+4*i)*T(.32))) for i in range(3)])
t=T(.6); save('rail',[sat(mix(env(saw(900*np.exp(-t*7)+70,.6),.001,6),env(np.sin(2*np.pi*np.cumsum(2600*np.exp(-t*5)+200)/SR),.001,7)*.6,thump(140,36,.3,1.2),.4*noise(.3,12,9000,2500)),2.4)])
save('harpoon',[sat(mix(thump(180,60,.12,.8),fade(filt(R.normal(size=int(.35*SR)),700,5000),.35,5)*.35,.5*fade(norm(trim(load('bfh1_metal_hit_03.ogg'))),.3,5)),1.8)])
save('soda',[norm(filt(R.normal(size=int(.12*SR)),1500+i*300,9000)*np.hanning(int(.12*SR))**.5) for i in range(3)],.6)
save('tommy',gun(['P_16P.wav','C_28P.wav','P_22P.wav'],.3,(120,44),.7,2.6,.9))
save('confetti',[sat(mix(thump(170,40,.2,1.),noise(.12,30,7000,600),.5*fade(filt(R.normal(size=int(.7*SR)),3000,9000)*(R.random(int(.7*SR))>.97),.7,2)*6),1.7)])
save('tray',[sat(mix(.8*env(sum(np.sin(2*np.pi*f*p*T(.5))/(i+1) for i,f in enumerate((1180,1870,2950,4210))),.001,11),.3*noise(.05,60,8000,2000)),1.2) for p in(1,1.12)])
e=lambda f:filt(saw(f*(1+.03*np.sin(2*np.pi*31*T(.3))),.3),120,3800)+.5*filt(R.normal(size=int(.3*SR)),800,5000)*(.5+.5*np.sign(np.sin(2*np.pi*f*T(.3))))
save('saw',[norm(sat(e(f),2.5)*np.hanning(int(.3*SR))**.3) for f in(96,112,104)],.75)
save('swing_big',[norm(fade(filt(R.normal(size=int(.4*SR)),160+60*i,1500)*np.hanning(int(.4*SR))**1.5,.4,.5)) for i in range(2)])
z=[p for p in glob.glob('/root/oga/spell-sounds/electricspell*.ogg')]
save('zap',[sat(fade(norm(trim(load(os.path.basename(p)))),.5,3),1.6) for p in z]+[sat(env(saw(140,.3)*(R.random(int(.3*SR))>.6),.001,9),2)])
t=T(1.); save('flash',[sat(mix(noise(.25,20,9000,400),thump(200,50,.15,1.),.35*env(np.sin(2*np.pi*3900*t),.004,3.5)),1.8)])
save('wrench',[sat(sum(np.pad(fade(norm(trim(load(n))),.12,5),(int(i*.085*SR),0))[:int(.5*SR)] if len(np.pad(fade(norm(trim(load(n))),.12,5),(int(i*.085*SR),0)))>=int(.5*SR) else np.pad(np.pad(fade(norm(trim(load(n))),.12,5),(int(i*.085*SR),0)),(0,int(.5*SR)))[:int(.5*SR)] for i,n in enumerate(['metal_01.ogg','metal_03.ogg','metal_05.ogg'])),1.3)])
t=T(.45); save('whistle',[norm((np.sin(2*np.pi*np.cumsum(2350+90*np.sin(2*np.pi*34*t))/SR)+.5*np.sin(2*np.pi*np.cumsum(2790+90*np.sin(2*np.pi*34*t))/SR)+.15*R.normal(size=len(t)))*np.minimum(1,t/.02)*np.minimum(1,(.45-t)/.05))],.7)
t=T(.7); save('reel',[norm(sum(np.pad(env(np.sin(2*np.pi*(880+i*110)*T(.07)),.001,30),(int(i*.07*SR),0),)[:int(.7*SR)] if len(np.pad(env(np.sin(2*np.pi*(880+i*110)*T(.07)),.001,30),(int(i*.07*SR),0)))>=int(.7*SR) else np.pad(env(np.sin(2*np.pi*(880+i*110)*T(.07)),.001,30),(int(i*.07*SR),int(.7*SR)))[:int(.7*SR)] for i in range(9)))])
t=T(.5); save('skid',[norm(filt(R.normal(size=len(t))*(1+.8*np.sin(2*np.pi*np.cumsum(780+60*np.sin(2*np.pi*9*t))/SR)),600,3200)*np.hanning(len(t))**.5) for _ in range(2)],.6)
print('ok')
