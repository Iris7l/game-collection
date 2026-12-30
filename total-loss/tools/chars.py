import sys,math,os; sys.path.insert(0,'/root/tl_game/tools')
from kit import *
OUT='/root/tl_game/game/models/chars/'; os.makedirs(OUT,exist_ok=True)
def rig(sw=.27,sh=1.24,hip=.125,hz=.76,neck=1.36,al=.27,fl=.26):
    J={'pelvis':((0,0,hz),None),'torso':((0,0,hz+.06),'pelvis'),'head':((0,0,neck),'torso')}
    for s,x in(('L',-1),('R',1)):
        J['armU_'+s]=((x*sw,0,sh),'torso'); J['armL_'+s]=((x*(sw+.02),0,sh-al),'armU_'+s)
        J['legU_'+s]=((x*hip,0,hz),'pelvis'); J['legL_'+s]=((x*hip,0,hz*.52),'legU_'+s)
    D={k:P(k,o,p) for k,(o,p) in J.items()}; D['J']=J; D['al']=al; D['fl']=fl; D['hz']=hz; return D
def parts(D): return [v for v in D.values() if isinstance(v,P)]
def limbs(D,up,lo,hand,leg,shin,shoe,ra=.066,rl=.082,joint=None,cuff=None,hr=.082):
    J=D['J']
    for s,x in(('L',-1),('R',1)):
        a=J['armU_'+s][0]; e=J['armL_'+s][0]; h=(e[0],0,e[2]-D['fl'])
        D['armU_'+s].cap(up,ra*1.12,a,(e[0],0,e[2]+.03),ra)
        D['armL_'+s].cap(lo,ra,(e[0],0,e[2]-.02),(h[0],0,h[2]+.05),ra*.85).sph(hand,hr,(h[0],0,h[2]-.02),(1,1.05,1.15),u=14,v=10).cap(hand,hr*.36,(h[0]-x*.05,.04,h[2]),(h[0]-x*.075,.085,h[2]-.02),n=8)
        if joint: D['armU_'+s].sph(joint,ra*1.3,a,u=16,v=10); D['armL_'+s].sph(joint,ra*1.12,e,u=14,v=10)
        if cuff: D['armL_'+s].cyl(cuff,ra*1.05,ra*1.05,.035,(h[0],0,h[2]+.06),n=14,bev=.008)
        t=J['legU_'+s][0]; k=J['legL_'+s][0]
        D['legU_'+s].cap(leg,rl*1.12,(t[0],0,t[2]-.03),(k[0],0,k[2]+.02),rl)
        D['legL_'+s].cap(shin,rl*.96,(k[0],0,k[2]-.01),(k[0],0,.13),rl*.82)
        if joint: D['legL_'+s].sph(joint,rl*1.12,k,u=14,v=10)
        D['legL_'+s].sph(shoe,.092,(k[0],.055,.065),(.92,1.62,.72),u=16,v=10).box(shoe,(.155,.29,.035),(k[0],.055,.0175),r=.015)
def white(): return mat('white','F4F1E8',.45)
def quad(center,r,a,b,axis='z'):
    def f(c):
        d=c-Vector(center); 
        if axis=='z': return (a if d.x*d.y>0 else b) if d.z>0 and math.hypot(d.x,d.y)<r else None
        return (a if d.y*d.z>0 else b) if abs(d.x)>0 and math.hypot(d.y,d.z)<r else None
    return f
def disc(p,at,rot,r,a,b,ring=None,n=32,h=.012):
    # 十字对开的测试标记
    def pk(c): 
        return a if c.x*c.y>0 else b
    p.cyl(a,r,r,h,at,rot,n=n,pick=pk)
    if ring: p.tor(ring,r,h*.8,at,rot,n=n,k=6)
def dent(name='dent',hat=None,y='FFC21A',g='2B2D3A'):
    reset(); Y=mat('body',y,.35); G=mat('joint',g,.5); W=white(); R=mat('shoe','E8263C',.4); K=mat('black','15161E',.4); O=mat('stripe','FF7A1A',.4)
    D=rig(); limbs(D,Y,Y,W,Y,G,R,joint=G,cuff=K)
    for s,x in(('L',-1),('R',1)):
        disc(D['armU_'+s],(x*.375,0,1.245),(0,90,0),.062,K,W); a=D['J']['legL_'+s][0]
        disc(D['legL_'+s],(a[0],.1,a[2]),(90,0,0),.05,K,W)
        D['legL_'+s].box(W,(.165,.3,.03),(a[0],.055,.03),r=.012)
    D['pelvis'].sph(G,.17,(0,0,.77),(1.12,.86,.75)).tor(Y,.155,.03,(0,0,.86),sc=(1.05,.85,1))
    t=D['torso']; t.box(Y,(.44,.27,.36),(0,0,1.12),r=.11,seg=4,taper=None).box(Y,(.36,.24,.2),(0,0,.95),r=.09,seg=4)
    for z in(.93,.99): t.tor(G,.165,.014,(0,0,z),sc=(1.1,.74,1),k=6)
    disc(t,(0,.142,1.14),(90,0,0),.085,K,W,G); t.box(K,(.2,.02,.07),(0,-.138,1.2),r=.008).box(W,(.17,.02,.045),(0,-.142,1.2),r=.004)
    t.cyl(G,.075,.07,.1,(0,0,1.33),n=16)
    # 背后的数据线包
    t.box(G,(.2,.08,.17),(0,-.165,1.06),r=.025).cyl(R,.022,.022,.03,(-.05,-.212,1.09),(90,0,0),n=10).cyl(W,.022,.022,.03,(.05,-.212,1.09),(90,0,0),n=10)
    h=D['head']; c=(0,0,1.56); 
    def pk(q):
        d=q-Vector((0,0,0)); r=math.hypot(d.x,d.y)
        if d.z>0 and r<.125: return K if d.x*d.y>0 else W
        if d.z>0 and r<.142: return K
        return None
    h.sph(Y,.205,c,(1,1.08,1.05),u=32,v=22,pick=pk)
    h.sph(Y,.12,(0,.1,1.47),(1.05,1,.8),u=18,v=12)                  # 下巴
    h.box(K,(.27,.06,.06),(0,.185,1.575),r=.025,seg=3)              # 眼罩式眼缝
    E=mat('eye','FFFFFF',.3,emit=2.5)
    ey=P('eyes',(0,.2,1.577),'head'); D['eyes']=ey       # 眼睛单独一块，好做眯眼、瞪大、撞晕
    for x in(-1,1): ey.sph(E,.029,(x*.064,.208,1.577),(1.2,.35,.95),u=14,v=10); disc(h,(x*.206,.0,1.55),(0,90,0),.075,K,W,None)
    h.box(G,(.1,.02,.014),(0,.205,1.475),r=.005)                    # 嘴
    h.box(G,(.055,.03,.012),(.09,.165,1.67),(20,0,-35),r=.004).box(G,(.04,.03,.012),(.075,.17,1.655),(20,0,30),r=.004)  # 裂纹
    if hat: hat(h)
    build(parts(D),OUT+name+'.glb')
SKIN={'w':'F3D9C4','p':'F2B8A0','b':'8C5A3C','g':'D9DCE8'}
def suit(name,coat,shirt,tie,hair,skin='F1D3BE',style=0,shoe='1B1B24',pants=None,gloves=None):
    reset(); C=mat('coat',coat,.55); S=mat('shirt',shirt,.5); T=mat('tie',tie,.4); H=mat('hair',hair,.3); K=mat('shoe',shoe,.25); F=mat('skin',skin,.18); J=mat('joint','8A8494',.3,.4)
    PT=mat('pants',pants,.55) if pants else C; GL=mat('glove',gloves,.4) if gloves else F
    D=rig(); limbs(D,C,C,GL,PT,PT,K,cuff=S)
    D['pelvis'].sph(PT,.17,(0,0,.77),(1.12,.88,.75)).tor(K,.165,.018,(0,0,.85),sc=(1.05,.85,1))
    t=D['torso']; t.box(C,(.48,.27,.34),(0,0,1.13),r=.11,seg=4).box(C,(.38,.25,.22),(0,0,.95),r=.09,seg=4)
    for x in(-1,1): t.sph(C,.1,(x*.23,0,1.24),(1.1,1.05,.8),u=16,v=10)
    t.poly(S,[(-.09,1.3),(.09,1.3),(0,1.02)],.012,(0,.128,0),(90,0,0)); t.poly(T,[(-.022,1.27),(.022,1.27),(.035,1.08),(0,1.03),(-.035,1.08)],.01,(0,.146,0),(90,0,0))
    for x in(-1,1): t.box(C,(.045,.02,.27),(x*.065,.137,1.16),(0,x*17,0),r=.008)
    t.cyl(J,.062,.058,.12,(0,0,1.34),n=16)
    h=D['head']; h.sph(F,.185,(0,.0,1.545),(1,1.07,1.12),u=26,v=16).sph(F,.1,(0,.085,1.45),(1,1,.8),u=16,v=10).cap(F,.018,(0,.195,1.56),(0,.215,1.515),.024,n=8)
    Kk=mat('black','15161E',.4)
    for x in(-1,1): h.box(Kk,(.05,.015,.012),(x*.065,.186,1.6),(0,x*-12,0),r=.004).sph(Kk,.017,(x*.065,.187,1.562),(1.2,.5,.8),u=10,v=6)
    if style==0:   # 油头
        h.sph(H,.198,(0,-.025,1.58),(1.02,1.04,.98),u=22,v=14,pick=None).box(H,(.24,.12,.06),(0,.12,1.71),(-18,0,0),r=.028,seg=3)
    elif style==1: # 礼帽
        h.cyl(H,.3,.3,.02,(0,.01,1.66),n=28,bev=.006).lathe(H,[(0,.15),(.12,.155),(.165,.14),(.18,0)],(0,0,1.665),sc=(1,1.12,1)).tor(T,.182,.016,(0,0,1.69),sc=(1,1.12,1),k=6)
    elif style==2: # 鸭舌帽
        h.sph(H,.205,(0,-.01,1.59),(1,1.03,.88),u=22,v=14).box(H,(.27,.17,.018),(0,.21,1.625),(-6,0,0),r=.03,seg=3).sph(T,.02,(0,-.01,1.775),u=8,v=6)
    elif style==3: # 蓬松卷发
        for i in range(12):
            a=i*2.4; r=.13*math.sqrt(i/12+.05)*1.25; h.sph(H,.085,(r*math.cos(a),-.03+r*math.sin(a),1.69-.25*r),u=12,v=8)
    elif style==4: # 贝雷
        h.sph(H,.215,(.03,-.01,1.68),(1.05,1.05,.38),u=22,v=10).cyl(T,.19,.19,.03,(0,0,1.64),n=22,bev=.006)
    build(parts(D),OUT+name+'.glb')
def sketch():
    reset(); A=mat('wood','E2A15A',.45); B=mat('wood2','B8703A',.5); R=mat('band','D8323C',.5); K=mat('black','15161E',.4)
    D=rig(sw=.24); limbs(D,A,A,A,A,A,B,joint=B,ra=.055,rl=.068)
    D['pelvis'].sph(A,.15,(0,0,.77),(1.1,.85,.8)); t=D['torso']; t.sph(A,.21,(0,0,1.14),(1.02,.72,1),u=22,v=14).sph(B,.09,(0,0,.9)).cyl(B,.05,.05,.1,(0,0,1.36),n=14)
    h=D['head']; h.sph(A,.175,(0,0,1.555),(.92,1.0,1.28),u=24,v=16)
    for s in(1,): h.tor(R,.168,.022,(0,0,1.61),sc=(.95,1.03,1.4),k=6).box(R,(.05,.13,.02),(.03,-.21,1.6),(0,0,18),r=.006).box(R,(.05,.12,.02),(-.03,-.2,1.58),(0,0,-16),r=.006)
    for x in(-1,1): h.box(K,(.06,.02,.018),(x*.06,.172,1.56),(0,x*-20,0),r=.004)
    build(parts(D),OUT+'sketch.glb')
def cop():
    reset(); B=mat('coat','2F6BFF',.5); N=mat('navy','18224A',.45); F=mat('skin','F6C39B',.25); G=mat('gold','FFC83A',.25,.6); K=mat('black','15161E',.3); W=white()
    D=rig(sw=.29); limbs(D,B,B,K,N,N,K,cuff=N); D['pelvis'].sph(N,.17,(0,0,.77),(1.15,.9,.75)).tor(K,.17,.026,(0,0,.86),sc=(1.05,.85,1))
    t=D['torso']; t.box(N,(.5,.3,.4),(0,0,1.1),r=.1,seg=4)
    for x in(-1,1): t.sph(N,.105,(x*.26,0,1.24),(1.1,1.05,.75),u=16,v=10)
    t.poly(G,[(.05*math.sin(i*math.pi/5)*(1 if i%2==0 else .5),.05*math.cos(i*math.pi/5)*(1 if i%2==0 else .5)) for i in range(10)],.02,(-.11,.165,1.17),(90,0,0))
    S=mat('spring','B9C0CC',.25,.8)
    for i in range(4): t.tor(S,.05,.012,(0,0,1.315+i*.022),k=6,n=16)
    h=D['head']; h.sph(F,.27,(0,0,1.66),(1.03,1.0,1),u=28,v=18).sph(F,.05,(0,.28,1.64),(1.1,1,1),u=12,v=8)
    for x in(-1,1): h.sph(W,.05,(x*.09,.235,1.71),(1,.6,1.1),u=12,v=8).sph(K,.022,(x*.085,.265,1.71),(1,.6,1),u=8,v=6)
    h.box(K,(.17,.04,.035),(0,.262,1.585),r=.015,seg=3)
    h.cyl(B,.285,.30,.09,(0,-.01,1.83),n=28,bev=.02).cyl(B,.33,.31,.07,(0,-.02,1.9),n=28,bev=.03).box(K,(.36,.2,.02),(0,.27,1.8),(-14,0,0),r=.05,seg=3).tor(G,.29,.014,(0,-.01,1.81),k=6)
    h.poly(G,[(.06*math.sin(i*math.pi/5)*(1 if i%2==0 else .5),.06*math.cos(i*math.pi/5)*(1 if i%2==0 else .5)) for i in range(10)],.03,(0,.31,1.875),(80,0,0))
    build(parts(D),OUT+'cop.glb')
def chuck():
    reset(); B=mat('bun','F0A03C',.4); S=mat('sesame','FFF0C8',.4); L=mat('lettuce','5BD24A',.5); M=mat('meat','6E3420',.6); C=mat('cheese','FFD21F',.35); T=mat('tomato','F23B2F',.35); W=white(); K=mat('black','15161E',.4); O=mat('overall','E3262F',.5)
    D=rig(sw=.42,sh=1.3,hip=.2,hz=.7,neck=1.5,al=.3,fl=.28); limbs(D,W,W,W,O,O,mat('shoe','FFD21F',.35),ra=.11,rl=.14,hr=.14,cuff=O)
    D['pelvis'].sph(O,.32,(0,0,.74),(1.1,.95,.75)); t=D['torso']; t.sph(O,.41,(0,0,1.08),(1.05,.9,.98),u=26,v=16).sph(W,.385,(0,.0,1.2),(1.06,.9,.82),u=24,v=14)
    for x in(-1,1): t.box(O,(.09,.04,.4),(x*.17,.32,1.2),(12,0,0),r=.018).sph(C,.04,(x*.17,.38,1.1),(1,.5,1),u=12,v=8)
    disc(t,(0,.385,1.02),(82,0,0),.1,C,O,W)
    h=D['head']; h.cyl(B,.40,.42,.14,(0,0,1.56),n=30,bev=.05).cyl(M,.44,.44,.09,(0,0,1.66),n=30,bev=.03)
    h.box(C,(.68,.68,.022),(0,0,1.71),(0,0,20),r=.008).cyl(T,.4,.4,.05,(0,0,1.745),n=26,bev=.02)
    n=36; h.lathe(L,[(0,.03),(.36,.035),(.46,.0),(.47,-.02),(.36,.0),(0,0)],(0,0,1.78),n=26)
    h.lathe(B,[(0,.3),(.14,.285),(.27,.235),(.37,.14),(.415,.05),(.41,0),(0,0)],(0,0,1.8),n=32)
    for i in range(22):
        a=i*2.399; r=.34*math.sqrt((i+.5)/22); z=1.8+.3*math.sqrt(max(0,1-(r/.43)**2)); h.sph(S,.03,(r*math.cos(a),r*math.sin(a),z-.008),(1,.62,.45),(0,0,math.degrees(a)),u=8,v=6)
    for x in(-1,1): h.sph(W,.085,(x*.14,.36,1.86),(1,.55,1.2),u=14,v=10).sph(K,.04,(x*.125,.405,1.86),(1,.55,1.2),u=10,v=8)
    h.box(K,(.4,.05,.05),(0,.42,1.61),r=.02,seg=3).box(W,(.33,.05,.022),(0,.425,1.625),r=.005)
    build(parts(D),OUT+'chuck.glb')
def nut():
    reset(); R=mat('coat','E32636',.45); B=mat('pants','2A3BD0',.45); K=mat('black','17171F',.55); W=white(); G=mat('gold','FFC83A',.25,.6); F=mat('skin','F7C7A3',.35)
    D=rig(); limbs(D,R,R,W,B,K,K,cuff=G); D['pelvis'].cyl(R,.21,.18,.16,(0,0,.8),n=20,bev=.02)
    t=D['torso']; t.box(R,(.44,.28,.42),(0,0,1.09),r=.07,seg=3)
    for x in(-1,1): t.cyl(G,.11,.09,.04,(x*.25,0,1.31),n=16,bev=.01); t.box(W,(.03,.02,.4),(x*.05,.14,1.1),(0,x*14,0),r=.004)
    for z in(.98,1.08,1.18): t.sph(G,.022,(0,.145,z),u=8,v=6)
    t.box(K,(.46,.3,.045),(0,0,.92),r=.012).box(G,(.07,.32,.055),(0,0,.92),r=.008)
    h=D['head']; h.cyl(F,.165,.165,.3,(0,0,1.5),n=20,bev=.03).box(W,(.17,.05,.11),(0,.155,1.42),r=.012).box(K,(.1,.052,.018),(0,.157,1.445),r=.002)
    for i in range(3): h.box(K,(.003,.055,.05),(-.04+i*.04,.158,1.41),r=0)
    for x in(-1,1): h.sph(W,.03,(x*.06,.16,1.57),(1,.5,1),u=10,v=6).sph(K,.015,(x*.06,.176,1.57),u=8,v=6).cap(K,.016,(0,.175,1.49),(x*.09,.165,1.51),.008,n=8)
    h.sph(F,.028,(0,.18,1.52),u=8,v=6).sph(W,.17,(0,-.05,1.46),(1.05,.75,.7),u=16,v=10)
    h.lathe(K,[(0,.36),(.1,.355),(.175,.31),(.205,.2),(.19,.02),(.17,0),(0,0)],(0,0,1.62),n=22).cap(mat('plume','FF4FA0',.5),.03,(.13,0,1.72),(.17,-.02,2.05),.055,n=10).tor(G,.18,.012,(0,0,1.65),k=6)
    build(parts(D),OUT+'nut.glb')
def dog():
    reset(); A=mat('balloon','FF3FA4',.08); B=mat('balloon2','FF7AC4',.08); 
    ps=[]; b=P('torso',(0,0,.42)); b.cap(A,.115,(0,-.22,.42),(0,.2,.42),.12,n=16).sph(B,.03,(0,-.33,.44),u=8,v=6); ps.append(b)
    h=P('head',(0,.27,.5),'torso'); h.sph(A,.09,(0,.27,.55),(.9,.9,1.2),u=16,v=10).cap(A,.085,(0,.36,.66),(0,.52,.63),.075,n=14).sph(B,.02,(0,.61,.63),u=8,v=6)
    for x in(-1,1): h.sph(A,.085,(x*.1,.3,.8),(.75,.75,1.5),(0,x*18,0),u=14,v=10)
    ps.append(h)
    for n,x,y in(('legU_L',-1,.17),('legU_R',1,.17),('legL_L',-1,-.2),('legL_R',1,-.2)):
        l=P(n,(x*.09,y,.36),'torso'); l.cap(A,.065,(x*.1,y,.3),(x*.115,y,.08),.075,n=12); ps.append(l)
    t=P('tail',(0,-.3,.5),'torso'); t.cap(A,.04,(0,-.32,.52),(0,-.42,.78),.055,n=12).sph(B,.02,(0,-.44,.84),u=8,v=6); ps.append(t)
    build(ps,OUT+'dog.glb')
def vent():
    suit('vent','4A2A8C','F4F1E8','FFC83A','1B1B24',skin='F1D3BE',style=0)
def pup():
    reset(); C=mat('coat','18C7B8',.5); W=white(); F=mat('skin','F7C7A3',.3); H=mat('hair','E8542A',.4); K=mat('black','15161E',.4); R=mat('tie','E8263C',.4)
    D=rig(sw=.17,sh=.62,hip=.08,hz=.36,neck=.68,al=.15,fl=.14); limbs(D,C,C,W,K,K,R,ra=.042,rl=.05,hr=.055)
    D['pelvis'].sph(K,.1,(0,0,.37)); D['torso'].box(C,(.27,.18,.3),(0,0,.53),r=.06,seg=3).box(R,(.13,.03,.05),(0,.1,.63),r=.012)
    h=D['head']; h.sph(F,.165,(0,0,.83),(1,1,1.1),u=22,v=14).sph(H,.17,(0,-.025,.875),(1.03,1.02,.9),u=20,v=12)
    for x in(-1,1): h.sph(W,.045,(x*.06,.145,.86),(1,.5,1.1),u=10,v=8).sph(K,.02,(x*.06,.168,.86),u=8,v=6).box(K,(.012,.03,.09),(x*.05,.15,.73),r=0).sph(R,.03,(x*.11,.12,.79),(1,.5,1),u=8,v=6)
    h.box(K,(.1,.03,.02),(0,.158,.765),r=.004); build(parts(D),OUT+'pup.glb')
def monkey():
    reset(); B=mat('fur','8A4B2A',.7); F=mat('skin','F2C79A',.4); R=mat('vest','E8263C',.4); G=mat('gold','FFCF3A',.15,.8); W=white(); K=mat('black','15161E',.4); Y=mat('stripe','FFE14A',.4)
    D=rig(sw=.22,sh=.72,hip=.11,hz=.34,neck=.8,al=.17,fl=.15); limbs(D,B,B,B,Y,Y,R,ra=.05,rl=.075,hr=.05)
    J=D['J']
    for s,x in(('L',-1),('R',1)):
        e=J['armL_'+s][0]; D['armL_'+s].lathe(G,[(0,.05),(.05,.045),(.07,.015),(.19,0),(.19,-.008),(0,0)],(e[0]-x*.03,.0,e[2]-.19),(0,-90*x,0),n=22)
    D['pelvis'].sph(Y,.17,(0,0,.36),(1.05,1,.8)); D['torso'].sph(R,.2,(0,0,.6),(1,.9,1.05),u=20,v=12).sph(Y,.11,(0,.13,.58),(1,.5,1.3),u=14,v=8)
    h=D['head']; h.sph(B,.2,(0,0,.97),(1.05,1,1),u=22,v=14).sph(F,.12,(0,.12,.92),(1.15,.85,.85),u=16,v=10)
    for x in(-1,1): h.sph(F,.075,(x*.21,0,.99),(.5,1,1),u=12,v=8).sph(W,.055,(x*.07,.17,1.02),(1,.5,1),u=12,v=8).sph(R,.02,(x*.07,.2,1.02),u=8,v=6)
    h.box(W,(.15,.03,.05),(0,.215,.885),r=.01).cyl(R,.12,.085,.13,(0,0,1.2),n=18,bev=.012).cap(G,.012,(0,0,1.27),(.1,0,1.24),n=6).tor(G,.12,.012,(0,0,1.145),k=6)
    build(parts(D),OUT+'monkey.glb')
if __name__=='__main__':
    dent()
    suit('suit_a','E6E1F0','2B2D3A','E8263C','2B2D3A',style=0)               # 浅色西装 黑发
    suit('suit_b','19C2B0','FFFFFF','FF4FA0','FFD84A',style=0,skin='E9B48E')   # 青绿西装 金发
    suit('suit_c','8E3BE0','FFE14A','2B2D3A','F4F1E8',style=1)               # 紫西装 白礼帽
    suit('suit_d','FF6A3D','2B2D3A','FFFFFF','2B2D3A',style=3,skin='9A6240')  # 橙西装 卷发
    suit('guard','3E4C6E','AEB8D0','FFC83A','1E2740',style=2,shoe='15161E')    # 保安
    sketch();cop();chuck();nut();dog();vent();pup();monkey()
    # 头目
    def boss_suit(name,coat,shirt,tie,hair,extra,**k):
        global build
        b0=build
        def b1(ps,path=None):
            extra({p.name:p for p in ps}); b0(ps,path)
        build=b1
        try: suit(name,coat,shirt,tie,hair,**k)
        finally: build=b0
    def fender(q):
        W=white(); K=mat('black','15161E',.4); R=mat('bump','E8263C',.25); Y=mat('trim','FFC21A',.3); S=mat('chrome','C9CEDA',.15,.9); A=mat('lens','5FF0FF',.1,emit=1.2)
        for s in('legU_L','legU_R','legL_L','legL_R'): pass
        p=q['pelvis']; p.lathe(K,[(0,.02),(.98,.02),(1.02,.12),(1.02,.3),(.94,.36),(0,.36)],(0,0,0),n=36).lathe(R,[(0,.36),(.86,.36),(.84,.62),(.74,.74),(.6,.76),(.58,.5),(0,.5)],(0,0,0),(0,0,0),(1,1.02,1),n=32).tor(S,1.0,.05,(0,0,.21),n=36)
        p.box(Y,(.34,.06,.34),(0,.9,.55),(12,0,0),r=.02); [p.cyl(mat('eye','FFFFFF',.3,emit=2.5),.12,.12,.06,(x*.42,.84,.56),(90,0,0),n=16) for x in(-1,1)]; p.cap(S,.025,(0,-.85,.6),(0,-.85,2.3),n=8).sph(mat('spark','FFD21A',.3,emit=2.),.08,(0,-.85,2.34),u=10,v=6); p.tor(K,.17,.025,(0,.42,.95),(60,0,0),n=18)
        h=q['head']; [h.tor(S,.075,.018,(x*.085,.19,1.565),(90,0,0),n=14,k=6).cyl(A,.065,.065,.02,(x*.085,.195,1.565),(90,0,0),n=14) for x in(-1,1)]
        for i in range(9): a=math.radians(-20+i*27.5); h.cap(W,.05,(.13*math.cos(a),.13*math.sin(a)-.06,1.6),(.3*math.cos(a),.26*math.sin(a)-.08,1.72),.02,n=6)
    boss_suit('fender','F4F1E8','35C0D0','E8263C','F4F1E8',fender,style=0,skin='F2C8A8',gloves='E8263C')
    def goldcar(q):
        old=(MATS.get('bump'),); mat('bump','FFC83A',.12,.9); mat('trim','F4F1E8',.3); fender(q); para(q)
    def skip(q):
        H=mat('hatw','FFFFFF',.4); G=mat('gold','FFC83A',.2,.8); R=mat('band','E8263C',.4); D2=mat('must','F0B040',.5)
        h=q['head']; h.sph(H,.3,(0,0,1.7),(1.35,1.1,.16),u=28,v=10); [h.sph(H,.13,(x*.33,0,1.76),(.5,2.,.9),u=14,v=8) for x in(-1,1)]; h.sph(H,.2,(0,0,1.8),(1,1.12,.85),u=20,v=12).tor(R,.195,.025,(0,0,1.74),sc=(1,1.12,1),k=6); [h.cap(D2,.03,(0,.2,1.49),(x*.13,.17,1.45),.02,n=8) for x in(-1,1)]
        t=q['torso']; t.poly(G,[(.07*math.sin(i*math.pi/5)*(1 if i%2==0 else .5),.07*math.cos(i*math.pi/5)*(1 if i%2==0 else .5)) for i in range(10)],.02,(-.14,.15,1.15),(90,0,0)); q['pelvis'].box(G,(.13,.05,.09),(0,.15,.85),r=.02)
        for s in('L','R'):
            for i in range(5): q['armU_'+s].box(H,(.012,.02,.1),((-1 if s=='L' else 1)*.36,-.05+i*.025,1.05-i*.01),r=0)
    boss_suit('skip','E89A3C','FFFFFF','E8263C','F0B040',skip,style=0,skin='F0B48A',shoe='8A3A20')
    def appl(q):
        G=mat('sequin','FF4FB0',.05,.7,.15); Y=mat('gold','FFD23F',.1,.8); K=mat('black','15161E',.4); L=mat('lamp','FFE9A0',.3,emit=2.2)
        t=q['torso']
        import random; random.seed(4)
        for i in range(60): a=random.uniform(0,6.28); z=random.uniform(.92,1.27); t.box(random.choice([G,Y]),(.035,.035,.02),(.235*math.cos(a),.145*math.sin(a),z),(90,0,math.degrees(a)+90),r=0)
        h=q['head']; h.box(Y,(.62,.09,.26),(0,-.02,1.95),r=.03).box(K,(.54,.1,.18),(0,-.02,1.95),r=.01); [h.sph(L,.025,(-.27+i*.09,.035,z),u=6,v=5) for i in range(7) for z in(1.85,2.05)]; [h.box(L,(.05,.02,.1),(-.18+i*.09,.04,1.95),(0,0,0),r=0) for i in range(5)]
        h.sph(mat('hairp','FF4FB0',.3),.215,(0,-.03,1.62),(1.05,1.05,1),u=22,v=14).box(white(),(.15,.04,.045),(0,.185,1.47),r=.012)
    boss_suit('applause','8E3BE0','FFFFFF','FFD23F','FF4FB0',appl,style=0,skin='F4CDB0')
    def para(q):
        K=mat('black','15161E',.4); G=mat('gold2','FFC83A',.1,.95); W=mat('white','F4F1E8',.35); h=q['head']; h.sph(G,.2,(0,0,1.55),(1,1.05,1.12),u=26,v=16)
        for x in(-1,1):
            h.sph(K,.052,(x*.078,.172,1.578),(1.12,.5,.95),u=18,v=12).sph(W,.043,(x*.078,.187,1.576),(1.12,.5,.9),u=18,v=12).sph(K,.02,(x*.072,.208,1.572),(1,.5,1.1),u=12,v=8)
            h.box(G,(.12,.05,.035),(x*.078,.197,1.607),(0,x*-10,0),r=.012).box(K,(.125,.045,.034),(x*.08,.2,1.64),(0,x*-17,0),r=.012)
        h.box(K,(.17,.035,.066),(.006,.185,1.452),(0,-5,0),r=.02,seg=3).box(W,(.145,.036,.036),(.006,.189,1.455),(0,-5,0),r=.012); [h.box(K,(.006,.04,.036),(.006+k*.036,.19,1.455),(0,-5,0),r=0) for k in(-1,0,1)]
        [h.box(G,(.05,.05,.16),(.17*math.cos(i*math.pi/3.5),.17*math.sin(i*math.pi/3.5),1.79),(0,0,math.degrees(i*math.pi/3.5)),r=.01) for i in range(7)]; h.tor(G,.18,.03,(0,0,1.72),n=20,k=6)
    boss_suit('paragon','F4F1E8','1B1B26','FFC83A','FFC83A',para,style=0,skin='FFC83A',shoe='FFC83A',gloves='FFC83A',pants='F4F1E8')
    boss_suit('paracar','F4F1E8','1B1B26','FFC83A','FFC83A',goldcar,style=0,skin='FFC83A',gloves='FFC83A',pants='F4F1E8')
