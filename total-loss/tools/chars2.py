# 2.0 新角色：八种敌人、两个头目、零号
import sys; sys.path.insert(0,'/root/tl_game/tools')
import chars
from chars import *
def extra(name,fn,*a,**k):
    b0=chars.build
    def b1(ps,path=None): fn({p.name:p for p in ps}); b0(ps,path)
    chars.build=b1
    try: suit(name,*a,**k)
    finally: chars.build=b0
def Kk(): return mat('black','15161E',.4)
def fire(q):
    R=mat('helm','E8263C',.3); Y=mat('hi','E6FF3A',.4,emit=.25); S=mat('chrome','C9CEDA',.2,.8); T=mat('tank','E8263C',.25); K=Kk(); G=mat('vis','5FF0FF',.1,emit=.6)
    h=q['head']; h.sph(R,.235,(0,-.01,1.6),(1,1.08,.85),u=24,v=14).cyl(R,.32,.3,.03,(0,-.03,1.58),n=28,bev=.01).box(R,(.04,.44,.05),(0,-.02,1.79),r=.018).box(mat('gold','FFC83A',.25,.7),(.13,.03,.14),(0,.225,1.7),(-12,0,0),r=.02).box(G,(.3,.05,.13),(0,.19,1.53),r=.03,seg=3).box(K,(.12,.1,.09),(0,.2,1.43),r=.03)
    t=q['torso']; [t.box(Y,(.5,.29,.045),(0,0,z),r=.01) for z in(.97,1.09)]; [t.cyl(T,.095,.095,.42,(x*.11,-.24,1.12),n=16,bev=.03).cyl(S,.04,.04,.06,(x*.11,-.24,1.36),n=10) for x in(-1,1)]; t.box(K,(.34,.05,.06),(0,-.16,1.2),r=.01)
    for s in 'LR': q['armL_'+s].tor(Y,.075,.018,(q['armL_'+s].o.x,0,q['armL_'+s].o.z-.12),k=6,n=14); q['legL_'+s].tor(Y,.085,.02,(q['legL_'+s].o.x,0,.26),k=6,n=14)
def waiter(q):
    W=white(); P_=mat('apron','FFFFFF',.5); K=Kk(); O=mat('wheel','FFC21A',.3); M=mat('mint','5FF0C8',.4); H=mat('hairw','FF7A3A',.35)
    h=q['head']; h.sph(H,.2,(0,-.04,1.6),(1.08,1.05,1),u=22,v=14); [h.sph(H,.11,(x*.24,-.05,1.62),(1,1,1.5),u=14,v=10) for x in(-1,1)]; h.box(M,(.26,.12,.09),(0,.05,1.78),(-14,0,0),r=.03).box(W,(.27,.125,.03),(0,.05,1.8),(-14,0,0),r=.01)
    t=q['torso']; t.box(P_,(.3,.03,.3),(0,.14,1.05),r=.02).box(K,(.12,.04,.05),(0,.15,1.27),r=.015)
    q['pelvis'].lathe(M,[(.14,.16),(.3,.0),(.31,-.02),(.13,.12)],(0,0,.68),n=22).box(P_,(.26,.03,.16),(0,.24,.74),(28,0,0),r=.015)
    for s in 'LR':
        l=q['legL_'+s]; [l.cyl(O,.045,.045,.03,(l.o.x+x*.045,y,.035),(0,90,0),n=12) for x in(-1,1) for y in(-.04,.15)]
def tosser(q):
    B=mat('band','E8263C',.5); D_=mat('denim','3F6BD8',.6); K=Kk(); G=mat('glassb','3FD07A',.1,.2); R=mat('rag','FFF1D0',.6)
    h=q['head']; h.sph(B,.2,(0,-.01,1.6),(1.02,1.06,.95),u=20,v=12).box(B,(.3,.1,.12),(0,.14,1.46),r=.03).box(B,(.06,.14,.03),(.06,-.24,1.56),(20,0,20),r=.006).box(B,(.06,.12,.03),(-.05,-.23,1.53),(26,0,-14),r=.006)
    t=q['torso']; t.box(D_,(.5,.29,.36),(0,0,1.13),r=.1,seg=3).box(K,(.06,.31,.42),(.0,0,1.1),(0,28,0),r=.008)
    for i in range(4): t.cyl(G,.035,.035,.12,(-.14+i*.095,.17,.98+i*.06),n=10,bev=.01).cyl(R,.014,.02,.06,(-.14+i*.095,.17,1.07+i*.06),n=6)
def lineman(q):
    R=mat('jersey','2A5BE0',.5); W=white(); H=mat('helm','FFC21A',.2); K=Kk(); S=mat('cage','E9ECF2',.3,.6)
    t=q['torso']; t.sph(R,.36,(0,0,1.18),(1.15,.75,.62),u=22,v=12); [t.sph(R,.2,(x*.36,0,1.3),(1.1,1.05,.72),u=18,v=10) for x in(-1,1)]; [t.box(W,(.05,.02,.2),(x*.09+.0,.275,1.14),r=.005).box(W,(.12,.02,.045),(x*.09,.277,1.235),r=.004) for x in(-1,1)]; [t.box(W,(.05,.02,.2),(x*.09,-.27,1.14),r=.005) for x in(-1,1)]
    h=q['head']; h.sph(H,.25,(0,-.01,1.58),(1,1.1,1),u=26,v=16).box(W,(.05,.5,.02),(0,-.01,1.835),r=.008).box(K,(.3,.08,.16),(0,.21,1.52),r=.03); [h.cap(S,.013,(-.15,.24,z),(.15,.24,z),n=6) for z in(1.42,1.48,1.54)]; [h.cap(S,.013,(x*.05,.26,1.4),(x*.05,.255,1.58),n=6) for x in(-1,1)]
    for s in 'LR': q['armU_'+s].cap(W,.095,(q['armU_'+s].o.x,0,1.15),(q['armU_'+s].o.x,0,1.1),n=12); q['legU_'+s].sph(W,.12,(q['legU_'+s].o.x,.03,.62),(1,1,1.2),u=12,v=8)
def stunt(q):
    W=white(); R=mat('star','E8263C',.35); B=mat('blue','2A5BE0',.35); G=mat('gold','FFC83A',.2,.7); K=Kk(); V=mat('visor','2B1F55',.05,.6)
    h=q['head']; h.sph(W,.25,(0,0,1.57),(1,1.05,1.03),u=26,v=16).sph(V,.2,(0,.1,1.57),(1.05,.9,.72),u=20,v=12).box(R,(.07,.5,.02),(0,-.02,1.825),r=.006); [h.box(B,(.03,.48,.02),(x*.07,-.02,1.81),r=.005) for x in(-1,1)]
    t=q['torso']; t.box(R,(.09,.02,.4),(0,.14,1.1),(0,30,0),r=.005).box(B,(.09,.02,.4),(0,.142,1.1),(0,-30,0),r=.005); [t.poly(W,[(.04*math.sin(i*math.pi/5)*(1 if i%2==0 else .45),.04*math.cos(i*math.pi/5)*(1 if i%2==0 else .45)) for i in range(10)],.02,(x,.155,z),(90,0,0)) for x,z in((0,1.1),(-.12,1.22),(.12,1.22),(-.12,.98),(.12,.98))]
    t.box(W,(.16,.06,.12),(0,-.16,1.3),(30,0,0),r=.03); q['pelvis'].tor(G,.17,.03,(0,0,.86),sc=(1.05,.85,1),k=6)
    for s in 'LR': [q['armL_'+s].box(W,(.01,.02,.07),((-1 if s=='L' else 1)*.36,-.03+i*.03,.85),r=0) for i in range(3)]
def fixer(q):
    O=mat('over','FF8A2A',.5); C=mat('cap','2A5BE0',.45); W=white(); G=mat('lens','FFE27A',.1,emit=1.4); S=mat('chrome','C9CEDA',.2,.8); K=Kk()
    h=q['head']; h.sph(C,.205,(0,-.01,1.61),(1,1.05,.82),u=20,v=12).box(C,(.25,.16,.02),(0,.2,1.65),(-8,0,0),r=.03); [h.cyl(K,.065,.065,.05,(x*.075,.19,1.56),(90,0,0),n=14).cyl(G,.05,.05,.055,(x*.075,.193,1.56),(90,0,0),n=14) for x in(-1,1)]
    t=q['torso']; t.box(O,(.34,.29,.3),(0,.005,1.0),r=.05); [t.box(O,(.06,.3,.2),(x*.13,0,1.22),r=.012) for x in(-1,1)]; t.box(S,(.3,.16,.34),(0,-.22,1.1),r=.04).box(mat('red','E8263C',.4),(.31,.17,.07),(0,-.22,1.13),r=.01); [t.cap(S,.018,(x*.1,-.24,1.25),(x*.16,-.26,1.5),n=6).tor(S,.04,.015,(x*.16,-.26,1.54),(90,0,0),n=10,k=5) for x in(-1,1)]
    q['pelvis'].tor(K,.18,.035,(0,0,.86),sc=(1.05,.85,1),k=6).box(S,(.05,.05,.12),(.2,.02,.8),r=.01)
def rcbomb():
    reset(); R=mat('body','E8263C',.25); K=mat('tyre','15161E',.7); Y=mat('trim','FFC21A',.3); W=white(); L=mat('lamp','FF4030',.3,emit=2.5); S=mat('chrome','C9CEDA',.2,.8)
    a=P('torso',(0,0,0)); a.box(R,(.34,.6,.14),(0,0,.17),r=.05,seg=3).box(W,(.08,.61,.145),(0,0,.171),r=.03).box(K,(.26,.24,.12),(0,-.04,.27),r=.04); [a.cyl(K,.11,.11,.1,(x*.2,y,.11),(0,90,0),n=16,bev=.02).cyl(Y,.05,.05,.11,(x*.2,y,.11),(0,90,0),n=10) for x in(-1,1) for y in(-.2,.2)]
    [a.cyl(R,.045,.045,.28,(x*.095,-.04,.38),(90,0,0),n=12) for x in(-1,0,1)]; a.box(K,(.32,.05,.03),(0,-.04,.42),r=.01).cap(S,.007,(.12,-.25,.2),(.12,-.3,.75),n=5).box(Y,(.34,.04,.06),(0,.31,.14),r=.015)
    h=P('head',(0,-.04,.46),'torso'); h.sph(L,.05,(0,-.04,.46),u=10,v=8); build([a,h],OUT+'rcbomb.glb')
def turret():
    reset(); W=white(); K=mat('black','15161E',.4); S=mat('chrome','C9CEDA',.2,.8); Y=mat('trim','FFC21A',.35); R=mat('eye','FF2A3A',.3,emit=2.6); G=mat('grey','6A6F86',.5)
    a=P('torso',(0,0,0)); a.cyl(K,.36,.3,.08,(0,0,.04),n=24,bev=.02).cyl(G,.12,.1,.5,(0,0,.3),n=14); [a.cap(S,.035,(.3*math.cos(i*2.094+.5),.3*math.sin(i*2.094+.5),.06),(0,0,.42),n=8) for i in range(3)]; a.cyl(Y,.17,.17,.06,(0,0,.57),n=20,pick=lambda c: K if int((math.atan2(c.y,c.x)+3.2)*3.2)%2 else Y)
    h=P('head',(0,0,.62),'torso'); h.sph(W,.27,(0,0,.82),(1,1.05,.85),u=26,v=16).sph(K,.15,(0,.17,.84),(1,.8,1),u=18,v=12).sph(R,.075,(0,.27,.84),u=14,v=10); [h.box(G,(.12,.34,.18),(x*.31,.04,.8),r=.03).cap(K,.035,(x*.31,.15,.8),(x*.31,.48,.8),n=10).cap(K,.025,(x*.31,.4,.8),(x*.31,.55,.8),n=8) for x in(-1,1)]; h.box(Y,(.3,.06,.05),(0,-.24,.95),r=.015).cap(S,.01,(.1,-.15,1.0),(.14,-.2,1.3),n=5)
    build([a,h],OUT+'turret.glb')
def mascot():
    reset(); F=mat('fur','FF8A2A',.75); L=mat('belly','FFE2A8',.7); K=mat('black','15161E',.4); W=white(); R=mat('vest','E8263C',.45); Y=mat('tag','FFD21F',.35); P_=mat('nose','FF4FA0',.3)
    D=rig(sw=.52,sh=1.42,hip=.26,hz=.66,neck=1.66,al=.34,fl=.3); limbs(D,F,F,F,F,F,F,ra=.15,rl=.18,hr=.19)
    D['pelvis'].sph(F,.42,(0,0,.74),(1.1,1,.8)); t=D['torso']; t.sph(F,.55,(0,0,1.14),(1.02,.92,1),u=28,v=18).sph(L,.45,(0,.17,1.06),(.95,.85,.95),u=24,v=14); [t.box(R,(.3,.12,.62),(x*.4,.1,1.2),(0,0,x*-28),r=.05) for x in(-1,1)]
    t.cyl(Y,.17,.17,.03,(0,.56,1.12),(80,0,0),n=20,bev=.008).box(K,(.03,.05,.2),(0,.58,1.12),(80,0,32),r=.004); [t.cyl(K,.03,.03,.04,(x*.07,.585,1.12+x*.05),(80,0,0),n=10) for x in(-1,1)]
    h=D['head']; h.sph(F,.45,(0,0,1.98),(1.05,.98,.95),u=30,v=20).sph(L,.24,(0,.33,1.86),(1.15,.8,.85),u=20,v=14).sph(P_,.075,(0,.53,1.94),(1.2,.8,.8),u=14,v=10); [h.sph(F,.17,(x*.37,-.03,2.36),(1,.55,1),u=18,v=12).sph(P_,.11,(x*.37,.04,2.36),(1,.4,1),u=14,v=10).sph(W,.11,(x*.16,.36,2.1),(1,.6,1.15),u=16,v=12).sph(K,.05,(x*.14,.425,2.1),(1,.6,1.1),u=12,v=8) for x in(-1,1)]
    h.box(K,(.26,.05,.05),(0,.51,1.79),r=.02).cyl(R,.26,.24,.2,(0,-.02,2.48),n=24,bev=.02).cyl(R,.36,.36,.03,(0,-.02,2.38),n=26,bev=.01).cyl(Y,.262,.255,.06,(0,-.02,2.42),n=24).box(W,(.2,.03,.14),(0,.24,2.5),r=.01)
    build(parts(D),OUT+'mascot.glb')
def dealer(q):
    K=Kk(); G=mat('gold','FFC83A',.15,.85); R=mat('wheelr','E8263C',.35); W=white(); GR=mat('felt','18A05A',.6); V=mat('visor','2BFF9A',.1,.1,.5); H=mat('hairb','1B1B26',.3)
    h=q['head']; h.sph(H,.215,(0,-.03,1.62),(1.05,1.05,1),u=22,v=14).sph(H,.12,(0,-.12,1.86),(1,1,.9),u=16,v=10).cap(G,.012,(-.2,-.12,1.86),(.2,-.12,1.9),n=6).box(V,(.36,.2,.02),(0,.2,1.65),(-14,0,0),r=.05).tor(V,.2,.016,(0,0,1.64),sc=(1,1.08,1),k=6)
    t=q['torso']; t.box(GR,(.4,.29,.36),(0,.003,1.08),r=.08,seg=3).box(K,(.14,.03,.06),(0,.16,1.28),r=.02)
    # 背后的大轮盘
    N=18
    for i in range(N): a=2*math.pi*i/N; t.box([R,K][i%2] if i else GR,(.19,.05,.3),(.52*math.sin(a),-.24,1.35+.52*math.cos(a)),(0,math.degrees(a),0),r=0)
    t.tor(G,.7,.045,(0,-.24,1.35),(90,0,0),n=40,k=8).tor(G,.36,.03,(0,-.22,1.35),(90,0,0),n=30,k=6).cyl(G,.12,.08,.08,(0,-.2,1.35),(90,0,0),n=16); [t.cap(G,.018,(0,-.22,1.35),(.34*math.cos(a),-.22,1.35+.34*math.sin(a)),n=6) for a in(0,1.57,3.14,4.71)]
def zero():
    G=mat
    dent('zero',None,y='B9BECB',g='1B1C26')
def zeroX():
    b0=chars.build
    def b1(ps,path=None):
        q={p.name:p for p in ps}; R=mat('scar','E8263C',.35); K=Kk(); C=mat('cable','E8263C',.4); L=mat('glow','FF2A3A',.3,emit=2.8)
        q['head'].box(R,(.02,.05,.2),(-.08,.19,1.6),(0,14,0),r=.003).cap(K,.012,(0,-.1,1.74),(0,-.16,1.95),n=6).sph(L,.03,(0,-.16,1.97),u=10,v=8).box(L,(.2,.02,.03),(0,.222,1.577),r=.008)
        t=q['torso']; t.box(R,(.12,.02,.16),(0,.158,1.14),r=.004); [t.cap(C,.018,(x*.08,-.2,1.12),(x*.2,-.26,.8),n=6) for x in(-1,1)]; t.box(K,(.3,.1,.26),(0,-.2,1.12),r=.03)
        q['armL_R'].box(K,(.11,.12,.18),(q['armL_R'].o.x,0,q['armL_R'].o.z-.1),r=.02); b0(ps,path)
    chars.build=b1
    try: zero()
    finally: chars.build=b0
def tape(): pass
if __name__=='__main__':
    extra('fire',fire,'2B2D3A','2B2D3A','E6FF3A','2B2D3A',style=2,gloves='E8263C',shoe='15161E')
    extra('waiter',waiter,'5FF0C8','FFFFFF','FF4FA0','FF7A3A',style=0,skin='F2C8A8',pants='F2C8A8',shoe='E8263C')
    extra('tosser',tosser,'3F6BD8','2B2D3A','2B2D3A','2B2D3A',style=2,pants='2B2D3A',skin='D9A27A')
    extra('lineman',lineman,'2A5BE0','FFFFFF','FFFFFF','FFC21A',style=0,pants='FFFFFF',shoe='15161E',skin='8C5A3C')
    extra('stunt',stunt,'F4F1E8','F4F1E8','E8263C','F4F1E8',style=0,gloves='E8263C',shoe='E8263C')
    extra('fixer',fixer,'E9E2CF','FF8A2A','FF8A2A','2A5BE0',style=2,pants='FF8A2A',gloves='2B2D3A')
    extra('dealer',dealer,'F4F1E8','F4F1E8','15161E','1B1B26',style=0,pants='15161E',skin='C98A62')
    rcbomb(); turret(); mascot(); zeroX()
