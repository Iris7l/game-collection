import numpy as np, soundfile as sf, librosa, os, glob, subprocess, scipy.signal as ss, sys
X='/root/oga_x/'; OUT='/root/tl_game/game/audio/sfx/'; os.makedirs(OUT,exist_ok=True); SR=44100
def find(n):
    r=[p for p in glob.glob(X+'**/'+n,recursive=True) if '/._' not in p]; 
    if not r: r=glob.glob('/root/oga/**/'+n,recursive=True)
    assert r,n; return sorted(r)[0]
def load(n):
    p=find(n)
    try: y,s=sf.read(p,always_2d=True)
    except Exception: y,s=librosa.load(p,sr=None,mono=False); y=np.atleast_2d(y).T
    y=y.mean(1); return librosa.resample(y,orig_sr=s,target_sr=SR) if s!=SR else y
def trim(y,th=.08,pre=.002):
    e=np.abs(y); i=np.argmax(e>th*e.max()); return y[max(0,i-int(pre*SR)):]
def fade(y,d,k=3.): n=min(len(y),int(d*SR)); y=y[:n].copy(); t=np.linspace(0,1,n); return y*np.exp(-k*t)*(1-t**4)
def filt(y,lo=None,hi=None):
    if lo: y=ss.sosfilt(ss.butter(2,lo,'hp',fs=SR,output='sos'),y)
    if hi: y=ss.sosfilt(ss.butter(2,hi,'lp',fs=SR,output='sos'),y)
    return y
def sat(y,g=1.5): y=y/(np.abs(y).max()+1e-9); return np.tanh(y*g)/np.tanh(g)
def pit(y,r): return librosa.resample(y,orig_sr=SR,target_sr=int(SR/r))
def norm(y,a=.9): return y/(np.abs(y).max()+1e-9)*a
def mix(*L):
    n=max(len(y) for y in L); o=np.zeros(n)
    for y in L: o[:len(y)]+=y
    return o
def thump(f0=120,f1=42,d=.16,g=1.): t=np.arange(int(d*SR))/SR; f=f1+(f0-f1)*np.exp(-t*38); return g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*18)
def noise(d,k=20,hi=8000,lo=200): t=np.arange(int(d*SR))/SR; return filt(np.random.default_rng(1).normal(size=len(t)),lo,hi)*np.exp(-t*k)
def save(n,vs,a=.9):
    for i,y in enumerate(vs): sf.write(OUT+'%s_%d.wav'%(n,i),norm(y,a).astype(np.float32),SR,subtype='PCM_16')
def gun(files,d,th=(130,45),g=.5,s=2.2,p=1.,hi=None): return [sat(mix(fade(filt(norm(pit(trim(load(f)),p)),50,hi),d,4.),thump(*th,d=.14,g=g)),s) for f in files]
if __name__=='__main__':
    save('pistol',gun(['A_34P.wav','A_42P.wav'],.5)); save('revolver',gun(['V_22P.wav','V_27P.wav'],.75,(110,38),.8,2.6,.92)); save('smg',gun(['P_16P.wav','P_18P.wav','P_22P.wav'],.3,(150,60),.35))
    save('rifle',gun(['C_27P.wav','C_28P.wav','C_31P.wav'],.42,(140,50),.45)); save('lmg',gun(['D_24P.wav','D_32P.wav'],.36,(120,45),.6,2.6)); save('shotgun',[mix(y,np.concatenate([np.zeros(int(.26*SR)),.35*norm(fade(trim(load('Rack.mp3')),.35,1.))])) for y in gun(['M_21P.wav','M_26P.wav'],.8,(100,34),1.,3.)])
    save('sawn',gun(['N_26P.wav','N_30P.wav'],.9,(90,30),1.2,3.4,.9)); save('nutrifle',gun(['K_17P.wav','K_22P.wav'],1.1,(100,32),1.,3.))
    save('nail',[sat(mix(fade(norm(load('metal_button_press1.wav')),.12,5),.8*noise(.07,60,9000,1500)),1.6),sat(mix(fade(norm(trim(load('tools_04.ogg'))),.12,5),.8*noise(.06,60,9000,1500)),1.6)])
    save('flare',[sat(mix(thump(160,50,.2,.9),noise(.7,6,3500,300)*.8),1.5)]); save('tshirt',[sat(mix(thump(180,38,.3,1.2),noise(.35,14,2200,120)),1.8)]); save('puff',[sat(mix(thump(120,40,.2,.8),noise(.4,10,3000,150)),1.4)])
    H=lambda k:trim(load('hit%02d.mp3.flac'%k)); save('punch',[sat(mix(fade(norm(H(k)),.3,3),thump(140,50,.12,.5)),1.8) for k in(4,11,19)]); save('hit_melee',[sat(mix(fade(norm(H(k)),.35,3),.6*fade(norm(trim(load(w))),.25,4),thump(120,45,.14,.6)),2.) for k,w in((7,'wood_hit_01.ogg'),(23,'wood_hit_05.ogg'),(30,'wood_breaking_01.ogg'))])
    pl=['bfh1_wood_falling_01.ogg','bfh1_wood_falling_02.ogg','wood_falling_03.ogg','wood_falling_05.ogg']; save('kill',[sat(mix(.8*fade(norm(trim(load(a))),.65,2.2),.6*fade(norm(trim(load(b))),.3,4),.5*noise(.12,30,2500,200)),1.6) for a,b in zip(pl,['bfh1_hit_01.ogg','bfh1_hit_04.ogg','bfh1_hit_07.ogg','bfh1_hit_10.ogg'])])
    save('crunch',[sat(mix(fade(norm(trim(load(a))),.7,2.5),thump(110,34,.24,1.2),.6*fade(norm(H(k)),.3,3)),2.4) for a,k in(('bfh1_wood_breaking_01.ogg',33),('bfh1_wood_breaking_03.ogg',28))]); save('slam',[sat(mix(fade(norm(trim(load(a))),.5,3),thump(130,40,.2,1.)),2.) for a in('bfh1_hit_05.ogg','bfh1_hit_12.ogg')])
    save('glass',[sat(fade(norm(trim(load('bfh1_glass_breaking_0%d.ogg'%k))),1.2,2.),1.5) for k in(1,3,5)]); save('dry',[sat(mix(fade(norm(trim(load('bfh1_rock_breaking_0%d.ogg'%k))),.9,2.2),thump(100,34,.25,1.1),.5*fade(norm(trim(load('bfh1_wood_breaking_02.ogg'))),.4,3)),2.2) for k in(1,3)])
    save('door',[fade(norm(trim(load('qubodup-DoorOpen0%d.ogg'%k))),.5,2) for k in(1,4)],.6); save('door_kick',[sat(mix(fade(norm(trim(load(a))),.5,2.5),thump(120,40,.2,.9)),2.2) for a in('wood_slam_01.ogg','wood_slam_03.ogg')])
    save('dash',[mix(fade(norm(load('swish-%d.wav'%k)),.35,2),.5*noise(.22,14,1800,200)) for k in(3,7)],.8); save('swing',[fade(norm(load('swish-%d.wav'%k)),.3,2) for k in(1,5,9)],.7); save('bump',[sat(mix(fade(norm(H(16)),.3,3),thump(90,35,.2,1.)),1.8)])
    save('impact',[fade(norm(trim(load(a))),.14,5) for a in('metal_hit_02.ogg','metal_hit_04.ogg','wood_hit_03.ogg','bfh1_rock_hit_01.ogg')],.6); save('impact_soft',[sat(fade(norm(H(k)),.2,4),1.5) for k in(2,9)]); save('clang',[fade(norm(trim(load(a))),.7,3) for a in('bfh1_metal_hit_01.ogg','bfh1_metal_hit_04.ogg')])
    save('bonk',[mix(fade(norm(trim(load('spring_0%d.ogg'%k))),.6,2.),.8*thump(200,80,.15,.8)) for k in(1,4)]); save('ric',[fade(norm(load('synth_laser_05.ogg')),.2,3)],.5); save('clink',[fade(norm(trim(load(a))),.35,3) for a in('metal_falling_01.ogg','metal_falling_02.ogg')],.6)
    save('take',[mix(fade(norm(trim(load('gunreload1.wav'))),.35,1.5))],.8); save('empty',[fade(norm(trim(load('metal_button_press2.wav'))),.12,3)],.7); save('stomp',[sat(mix(fade(norm(trim(load('bfh1_wood_breaking_04.ogg'))),.6,2.5),thump(100,32,.25,1.3)),2.4)])
    save('boom',[sat(mix(fade(norm(trim(load(a))),1.8,2.2),thump(80,24,.6,1.5),.7*noise(.8,6,1800,60)),2.8) for a in('explosion.ogg','retro_explosion_03.ogg')]); save('pop',[sat(mix(noise(.09,50,9000,500),thump(420,120,.08,.9)),2.)]); save('airbag',[sat(mix(thump(140,40,.25,1.2),noise(.9,5,5000,400)),1.8)])
    save('cymbal',[mix(fade(norm(trim(load('gong_01.ogg'))),.8,3),.8*fade(norm(noise(.8,7,16000,4000)),.8,1))]); t=np.arange(int(.5*SR))/SR; save('jack',[np.concatenate([ (np.sin(2*np.pi*f*t[:4400])+.3*np.sin(6*np.pi*f*t[:4400]))*np.exp(-t[:4400]*14) for f in(784,784,988,1175,1568)])],.6)
    save('die',[sat(mix(fade(norm(trim(load('bfh1_metal_falling_01.ogg'))),1.4,1.6),fade(norm(H(33)),.4,2),thump(110,28,.5,1.4),.8*fade(norm(trim(load('bfh1_glass_breaking_02.ogg'))),.8,3)),2.6)]); save('ignite',[noise(.5,7,4000,300)],.6); save('spot',[fade(norm(load('synth_beep_02.ogg')),.14,2)],.4); save('bite',[sat(fade(norm(pit(H(5),1.5)),.18,3),2)])
    w=lambda a,b,d:np.sin(2*np.pi*np.cumsum(np.linspace(a,b,int(d*SR)))/SR)*np.linspace(1,0,int(d*SR)); save('slow_in',[mix(w(420,60,.5),.4*noise(.5,6,900,60))],.6); save('slow_out',[w(60,420,.28)],.5)
    save('ui_move',[fade(norm(trim(load('switch_01.ogg'))),.08,3)],.5); save('ui_ok',[mix(fade(norm(trim(load('key_open_01.ogg'))),.25,2),.6*thump(240,90,.1,.8))],.8); save('ui_back',[fade(norm(trim(load('switch_02.ogg'))),.15,3)],.6); save('stamp',[sat(mix(fade(norm(trim(load('slam_03.ogg'))),.5,3),thump(100,36,.2,1.2)),2.4)]); save('paper',[fade(norm(trim(load('paper_0%d.ogg'%k))),.4,2) for k in(1,3)],.5); save('unlock',[norm(load('power_up_03.ogg'))],.6); save('tick',[fade(norm(trim(load('synth_beep_01.ogg'))),.05,2)],.35)
    save('step',[fade(filt(norm(trim(load('sfx100v2_footstep_0%d.ogg'%k))),120,3500),.12,3) for k in(1,2)],.35)
    save('car_crash',[sat(mix(fade(norm(trim(load('bfh1_metal_falling_05.ogg'))),2.,1.4),fade(norm(trim(load('bfh1_glass_breaking_06.ogg'))),1.4,2),fade(norm(trim(load('bfh1_rock_breaking_02.ogg'))),1.4,2),thump(70,22,.7,1.8)),2.8)])
    print(len(os.listdir(OUT)))
