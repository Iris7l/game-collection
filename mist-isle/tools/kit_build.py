import sys;sys.path.insert(0,'/home/user/mist-isle/tools')
from kitlib import *
A=[]
def new(n):
    k=K(n);A.append(k);return k
IRON=0x4d5259;
# ---------- timber tier
def planks(k,y,w=2,d=2,n=6,b='l',th=.09,t=1.):
    for i in range(n):k.box((-w/2+(i+.5)*w/n,y-th/2-R.uniform(0,.008),0),(w/n-.012,th,d-.01),b=b,ch=.014,t=t)
k=new('w_floor');planks(k,0)
for z in(-.75,0,.75):k.box((0,-.17,z),(2,.17,.16))
def legs(k,b='d'):
    for x in(-.86,.86):
        for z in(-.86,.86):k.cyl((x,-2.6,z),(x,-.1,z),.14,.13,7,b=b,cap=False)
k=new('w_base');planks(k,0)
for z in(-.9,.9):k.cyl((-1,-.2,z),(1,-.2,z),.13,n=8)
for x in(-.9,.9):k.cyl((x,-.26,-1),(x,-.26,1),.12,n=8)
legs(k)
for z in(-.9,.9):k.box((0,-.95,z),(2.1,.12,.07),r=(0,0,32 if z>0 else -32))
def logs(k,x0,x1,y0,y1,r=.15,b='l'):
    n=max(1,round((y1-y0)/(2*r)));h=(y1-y0)/n
    for i in range(n):k.cyl((x0,y0+(i+.5)*h,0),(x1,y0+(i+.5)*h,0),h/2*1.03,n=8,b=b,t=.98,cap=False)
def posts(k,h=3,r=.165):
    for x in(-1,1):k.cyl((x,0,0),(x,h,0),r,r*.96,8,b='d',ch=.15)
k=new('w_wall');logs(k,-1,1,0,3);posts(k)
k=new('w_half');logs(k,-1,1,0,1.2);posts(k,1.32);k.box((0,1.23,0),(2,.07,.3),b='l')
k=new('w_door');logs(k,-1,-.62,0,2.25);logs(k,.62,1,0,2.25);logs(k,-1,1,2.4,3);posts(k)
for x in(-.62,.62):k.box((x,1.15,0),(.16,2.3,.38))
k.box((0,2.33,0),(1.5,.17,.4))
k=new('w_window');logs(k,-1,1,0,.9);logs(k,-1,-.55,.9,2.1);logs(k,.55,1,.9,2.1);logs(k,-1,1,2.1,3);posts(k)
for x in(-.55,.55):k.box((x,1.5,0),(.12,1.3,.38))
for y in(.9,2.1):k.box((0,y,0),(1.3,.11,.42))
k.box((0,1.5,0),(.06,1.2,.08));k.box((0,1.5,0),(1.1,.06,.08))
for s in(-1,1):
    k.at((s*.58,1.5,.2),(0,-s*62,0))
    for i in range(3):k.box((s*(.1+.18*i),0,0),(.17,1.14,.045),b='l',ax=1,t=.9)
    for y in(-.38,.38):k.box((s*.27,y,.035),(.5,.09,.03))
    k.at()
def door(n,b,hw):
    k=new(n)
    for i in range(5):k.box((.11+.215*i,1.1,0),(.208,2.16,.07),b=b,ax=1,ch=.012)
    for y in(.35,1.1,1.85):
        k.box((.54,y,.045),(1.0,.12,.035),mat='metal' if hw else 'wood',b='d',t=IRON if hw else 1.)
        k.box((.54,y,-.045),(1.0,.12,.035),mat='metal' if hw else 'wood',b='d',t=IRON if hw else 1.)
    for z in(-.09,.09):k.at((.95,1.05,z)).lathe([(0,-.02),(.05,-.02),(.05,.02),(0,.02)],8,'metal',IRON).at()
door('w_leaf','l',False);door('s_leaf','d',True)
k=new('w_gable') # triangle: low at x=+1, high (1.5) at x=-1
for i in range(5):
    y=.15+.3*i;x=1-(y+.12)/.75
    if x>-1:k.cyl((-1,y,0),(x+.12,y,0),.155,n=8,b='l',cap=True)
k.box((0,.72,0),(2.46,.16,.3),r=(0,0,-36.87));k.cyl((-1,0,0),(-1,1.5,0),.15,n=8)
def stairs(n,mat):
    k=new(n);N=10
    for i in range(N):
        y=3*(i+1)/N;z=2-4*(i+.5)/N
        if mat=='wood':k.box((0,y-.05,z),(1.78,.09,.46),b='l',ch=.018)
        else:k.box((0,y/2,z),(1.9,y,.41),mat='ashlar',ch=.02)
    if mat=='wood':
        for x in(-.86,.86):k.box((x,1.42,0),(.12,.3,4.95),r=(36.87,0,0),ax=2)
        for x in(-.86,.86):
            k.cyl((x,0,-1.85),(x,2.75,-1.85),.09,n=7);k.box((x,2.45,0),(.07,.09,4.9),r=(36.87,0,0),ax=2,b='l')
            for z in(1.8,.6,-.6,-1.8):k.box((x,(2-z)*.75+.5,z),(.07,1.05,.07),ax=1)
stairs('w_stairs','wood');stairs('s_stairs','ashlar')
k=new('w_pillar');k.cyl((0,0,0),(0,3,0),.17,.15,9);
for a in range(4):k.at((0,2.62,0),(0,a*90,0)).box((.25,0,0),(.66,.1,.1),r=(0,0,45)).at()
k.box((0,.08,0),(.5,.16,.5))
k=new('w_fence')
for x in(-1,0,1):k.cyl((x,-.5,0),(x,1.12,0),.075,.06,7,jit=.06)
for y in(.42,.88):k.cyl((-1.05,y,.07),(1.05,y+R.uniform(-.04,.04),.07),.05,.045,6,b='l',jit=.05)
k=new('w_gate')
for x in(-1,1):k.cyl((x,-.5,0),(x,1.5,0),.1,n=7)
k=new('w_gateleaf')
for y in(.3,.7,1.1):k.box((.92,y,0),(1.76,.11,.055),b='l')
for x in(.12,1.72):k.box((x,.7,0),(.11,1.1,.07))
k.box((.92,.7,.04),(1.8,.1,.04),r=(0,0,25))
def spike(k,x,h,r,z=0,lean=0):
    k.cyl((x,-.7,z),(x+lean,h-.35,z),r,r*.95,7,b='l',cap=False,jit=.05);k.cyl((x+lean,h-.35,z),(x+lean,h,z),r*.95,.012,7,b='l',cap=False,t=1.15)
k=new('w_palisade')
for i in range(7):spike(k,-1+.145+i*.285,3+R.uniform(-.16,.2),.15,R.uniform(-.03,.03))
for y in(.8,2.1):k.cyl((-1.02,y,-.17),(1.02,y,-.17),.07,n=6)
k=new('w_spikes')
for i in range(6):
    k.at((-.85+i*.34,0,-.25),(38,R.uniform(-14,14),0));spike(k,0,1.75,.075);k.at()
k.cyl((-1.05,.45,.05),(1.05,.45,.05),.09,n=7);
for x in(-.7,.7):k.cyl((x,-.3,.35),(x,.55,0),.07,n=6)
# roofs
one=lambda v:(lambda z:v)
for pre,mat in(('r','thatch'),('t','tile')):
    k=new(pre+'_slope');k.slope(one(-1),one(1),mat,seed=1)
    for x in(-.6,.6):k.box((x,.66,0),(.1,.12,2.5),r=(36.87,0,0),ax=2)
    k=new(pre+'_peak')
    for a in(0,180):
        k.at((0,0,0),(0,a,0)).slope(one(-1),one(1),mat,z0=0,z1=1,seed=2+a,layers=2);
        for x in(-.7,.7):k.box((x,.29,.5),(.1,.12,1.2),r=(36.87,0,0),ax=2)
        k.at()
    if mat=='thatch':
        k.cyl((-1.03,.83,0),(1.03,.83,0),.15,n=8,mat='thatch',t=.85,jit=.06)
        for x in(-.75,-.25,.25,.75):
            for s in(-1,1):k.box((x,.84,s*.12),(.06,.05,.5),r=(s*48,0,0))
    else:k.cyl((-1.02,.8,0),(1.02,.8,0),.1,n=8,mat='tile',t=.8)
    k=new(pre+'_corner');k.slope(one(-1),lambda z:max(-.999,z),mat,seed=5);k.slope(one(-1),lambda z:max(-.999,z),mat,seed=5,swap=True)
    k.at((.0,.8,.0),(0,45,0)).box((0,0,.1),(.16,.13,3.35),r=(28,0,0),ax=2,mat='tile' if mat=='tile' else 'thatch',t=.8).at()
    k=new(pre+'_inner');k.slope(lambda z:min(z,.999),one(1),mat,seed=6,over=0);k.slope(lambda z:min(z,.999),one(1),mat,seed=6,swap=True,over=0)
# ---------- masonry tier
k=new('s_base');k.box((0,-.06,0),(2,.12,2),mat='ashlar',ch=.02);k.box((0,-1.36,0),(1.94,2.5,1.94),mat='brick',ch=.03)
k=new('s_floor')
planks(k,0,b='d',n=5)
for z in(-.75,0,.75):k.box((0,-.2,z),(2,.2,.2))
def sw(k,x0,x1,y0,y1,th=.3,mat='plaster'):
    if y1>=3:y1=2.96 # stays under the top beam, two faces in one plane flicker
    k.box(((x0+x1)/2,(y0+y1)/2,0),(x1-x0,y1-y0,th),mat=mat,ch=.008)
def tim(k,x0,y0,x1,y1,w=.17,d=.4):
    L=np.hypot(x1-x0,y1-y0);k.box(((x0+x1)/2,(y0+y1)/2,0),(L+.02,w,d),r=(0,0,np.degrees(np.arctan2(y1-y0,x1-x0))),ch=.022,ax=0)
def frame(k,door=False):
    for x in(-.96,.96):tim(k,x,0,x,2.95,.2,.415)
    tim(k,-1,2.91,1,2.91,.18,.42)
    if not door:tim(k,-1,1.0,1,1.0,.14,.42)
k=new('s_wall');sw(k,-1,1,0,1,.38,'brick');sw(k,-1,1,1,3);frame(k);tim(k,-.86,1.1,0,2.82,.14,.38);tim(k,.86,1.1,0,2.82,.14,.38)
k=new('s_half');sw(k,-1,1,0,1.1,.38,'brick');k.box((0,1.15,0),(2,.12,.46),mat='ashlar',ch=.025)
k=new('s_door');sw(k,-1,-.62,0,1,.38,'brick');sw(k,.62,1,0,1,.38,'brick');sw(k,-1,-.62,1,3);sw(k,.62,1,1,3);sw(k,-.62,.62,2.3,3);frame(k,True)
for x in(-.63,.63):tim(k,x,0,x,2.4,.16,.44)
tim(k,-.8,2.33,.8,2.33,.18,.46)
k=new('s_window');sw(k,-1,1,0,1,.38,'brick');sw(k,-1,-.55,1,3);sw(k,.55,1,1,3);sw(k,-.55,.55,2.2,3);frame(k)
for x in(-.56,.56):tim(k,x,1,x,2.9,.12,.4)
tim(k,-.6,2.2,.6,2.2,.12,.42);k.box((0,1.06,.05),(1.3,.1,.56))
k.box((0,1.6,0),(1.06,1.1,.03),mat='glass',t=0x9fc4c8,ch=.004)
for x in(-.27,0,.27):k.box((x,1.6,0),(.035,1.12,.06),b='d')
for y in(1.42,1.8):k.box((0,y,0),(1.08,.035,.06),b='d')
k=new('s_gable');k.prism([(-1,0),(1,0),(-1,1.5)],-.15,.15,'plaster');tim(k,-1,1.45,1,-.04,.18,.4);tim(k,-.94,0,-.94,1.45,.16,.4);tim(k,-1,.07,.95,.07,.14,.4);tim(k,-.3,.1,-.3,.9,.12,.38)
k=new('s_pillar');k.box((0,.12,0),(.62,.24,.62),mat='ashlar');k.box((0,1.5,0),(.44,2.6,.44),mat='ashlar',ch=.05);k.box((0,2.88,0),(.62,.24,.62),mat='ashlar')
k=new('s_wallhi') # full masonry curtain wall
sw(k,-1,1,-.6,2.85,.7,'brick');k.box((0,2.9,0),(2.02,.14,.84),mat='ashlar',ch=.03)
for x in(-.62,.38):k.box((x,3.2,-.2),(.56,.5,.4),mat='ashlar',ch=.04)
# ---------- furniture
def fire(k,y,r,n=6,col=0xff8a2a):pass
def ring(k,r,n,s,y=.08,t=0x8a8782):
    for i in range(n):a=i/n*6.283;k.rock((np.cos(a)*r,y,np.sin(a)*r),s*R.uniform(.85,1.2),t=t if t>2 else t,seed=i+3,sub=0 if s<.1 else 1,jit=.15)
STONE=0xffffff
def rk(k,p,s,sd,t=1.05,sub=1,jit=.18,sq=(1,.8,1)):k.rock(p,s,'rock',t,sd,sq,jit,sub)
k=new('f_campfire')
for i in range(9):a=i/9*6.283;rk(k,(np.cos(a)*.55,.08,np.sin(a)*.55),.16*R.uniform(.85,1.2),i)
for i in range(5):a=i/5*6.283+.3;k.cyl((np.cos(a)*.42,.05,np.sin(a)*.42),(np.cos(a)*-.06,.34,np.sin(a)*-.06),.06,.045,7,b='d',t=.75)
for i in range(6):k.rock((R.uniform(-.2,.2),.05,R.uniform(-.2,.2)),.09,'glow',0xff5a14,i,sub=0)
k=new('f_hearth') # cooking hearth with cauldron
for i in range(12):a=i/12*6.283;rk(k,(np.cos(a)*.62,.12,np.sin(a)*.62),.2*R.uniform(.9,1.15),i+20)
for s in(-1,1):
    for z in(-1,1):k.cyl((s*.78,0,z*.28),(s*.66,1.62,0),.045,.035,6)
k.cyl((-.85,1.56,0),(.85,1.56,0),.045,n=7)
k.at((0,.52,0)).lathe([(0,.02),(.2,.03),(.33,.16),(.36,.34),(.3,.5),(.34,.55),(.31,.56),(.27,.5),(.3,.36),(0,.36)],14,'metal',0x3a3d42).at()
k.at((0,.9,0)).lathe([(.29,0),(0,.015)],14,'flat',0xa8743c).at()
for s in(-1,1):k.cyl((s*.3,1.05,0),(0,1.52,0),.014,n=5,mat='metal',t=0x3a3d42,cap=False)
for i in range(5):a=i/5*6.283;k.cyl((np.cos(a)*.4,.06,np.sin(a)*.4),(0,.3,0),.06,.05,7,t=.75)
for i in range(6):k.rock((R.uniform(-.25,.25),.06,R.uniform(-.25,.25)),.1,'glow',0xff5a14,i,sub=0)
k=new('f_bench')
for i in range(4):k.box((0,.93,-.34+.225*i),(1.9,.09,.22),b='l',ch=.018)
for x in(-.8,.8):
    for z in(-.32,.32):k.box((x,.44,z),(.13,.9,.13))
    k.box((x,.25,0),(.09,.1,.7))
k.box((0,.25,0),(1.6,.1,.09));k.box((0,1.33,-.42),(1.8,.72,.05),b='d',ax=0)
for x in(-.85,.85):k.box((x,1.1,-.45),(.09,1.35,.09))
k.cyl((-.5,1.2,-.37),(-.5,1.55,-.37),.022,n=6,b='l');k.box((-.5,1.57,-.36),(.22,.09,.08),mat='metal',t=IRON)
k.box((-.1,1.36,-.37),(.5,.12,.015),mat='metal',t=0x9aa0a6);k.box((.2,1.36,-.37),(.14,.16,.04),b='l')
k.cyl((.55,1.2,-.36),(.55,1.6,-.36),.02,n=6,b='l');k.box((.62,1.53,-.36),(.16,.14,.03),mat='metal',t=0x9aa0a6)
k.box((.62,1.03,.05),(.42,.1,.3),b='l',r=(0,20,0));k.cyl((-.55,1.02,.1),(.0,1.02,.22),.05,n=7,b='l')
k.box((-.6,.36,0),(.5,.2,.5),b='l')
k=new('f_furnace')
k.lathe([(.78,-.1),(.82,.15),(.76,.9),(.55,1.5),(.36,1.9),(.33,2.35),(.38,2.4),(.38,2.5),(.24,2.5),(.24,2.1)],12,'brick',1.,rep=2)
for i in range(10):a=i/10*6.283;rk(k,(np.cos(a)*.84,.06,np.sin(a)*.84),.2*R.uniform(.9,1.2),i+40)
k.box((0,.52,.7),(.74,.8,.3),mat='ashlar',ch=.04);k.box((0,.45,.8),(.44,.46,.14),mat='flat',t=0x15100e);k.box((0,.32,.85),(.4,.16,.1),mat='glow',t=0xff6a1a)
k.box((0,.99,.78),(.92,.14,.42),mat='ashlar',ch=.03);k.box((.95,.3,.45),(.55,.5,.5),b='d')
for i in range(6):k.rock((.95+R.uniform(-.16,.16),.6,.45+R.uniform(-.14,.14)),.1,'flat',0x26262a,i,sub=0)
k=new('f_forge')
k.box((-.45,.42,0),(.95,.84,.95),mat='brick',ch=.03);k.box((-.45,.88,0),(1.08,.12,1.08),mat='ashlar',ch=.03);k.box((-.45,.95,0),(.7,.05,.7),mat='glow',t=0xff5a14)
for i in range(9):k.rock((-.45+R.uniform(-.3,.3),.97,R.uniform(-.3,.3)),.085,'flat',0x2a2422,i,sub=0)
k.at((-.45,.95,-.0)).lathe([(.62,.75),(.3,1.4),(.24,2.0)],4,'metal',0x3d4147,smooth=False).at()
for x in(-.9,0):
    k.box((x,1.35,-.47),(.08,.85,.08),mat='metal',t=IRON)
k.cyl((.65,0,.05),(.65,.52,.05),.26,.24,9,b='d',ch=.1)
k.box((.65,.6,.05),(.2,.18,.24),mat='metal',t=0x5a6068);k.box((.65,.75,.05),(.62,.15,.24),mat='metal',t=0x6d747c);k.cyl((.95,.77,.05),(1.2,.79,.05),.085,.015,7,mat='metal',t=0x6d747c)
k.box((.6,.86,.05),(.13,.09,.09),mat='metal',t=IRON);k.cyl((.6,.86,.08),(.6,.87,.42),.02,n=6,b='l')
def chest(n,b,met,w=1.05):
    k=new(n);k.box((0,.24,0),(w,.44,.62),b=b,ch=.02)
    k.at((0,.46,0),(0,0,0));
    P=[( .31*np.cos(a),.24*np.sin(a)) for a in np.linspace(0,np.pi,8)]
    k.at((0,.46,0),(0,90,0)).prism(P,-w/2,w/2,'wood',b=b);k.at()
    for x in(-w*.36,w*.36):
        k.box((x,.24,0),(.09,.47,.66),mat=met,b='d',t=IRON if met!='wood' else 1.)
        k.at((x,.46,0),(0,90,0)).prism([(p[0]*1.07,p[1]*1.09) for p in P],-.045,.045,met,t=IRON if met!='wood' else 1.);k.at()
    k.box((0,.46,.33),(.16,.2,.05),mat='metal',t=0xb08a4a if met!='wood' else IRON)
chest('f_chest','l','wood');chest('f_chest2','d','metal',1.3)
def pillow(k,p,s,c):k.at(p).lathe([(0,-.09),(.2,-.075),(.3,0),(.2,.075),(0,.09)],10,'flat',c).at()
k=new('f_bed')
for i in range(7):k.cyl((-.5,.1,-.85+i*.29),(.5,.1,-.85+i*.29),.08,n=6,cap=True)
k.box((0,.26,0),(.98,.2,1.85),mat='thatch',ch=.08)
k.grid(lambda u,v:((u-.5)*1.08,.385+.03*np.sin(u*9+v*5)-.16*max(0,abs(u-.5)*2-.86)/.14,-.3+v*1.25),10,8,'flat',0x7d5a3c,True)
k.at((0,.42,-.68),(0,0,0),(1.25,1,.8)).lathe([(0,-.07),(.2,-.06),(.28,0),(.2,.06),(0,.07)],10,'flat',0xc9b48c).at()
k=new('f_bed2')
for x in(-.62,.62):
    k.box((x,.34,0),(.1,.24,2.1));
    for z,h in((-1.05,1.15),(1.05,.72)):k.box((x,h/2,z),(.13,h,.13));k.at((x,h,z)).lathe([(0,.12),(.07,.07),(.05,0)][::-1],8,'flat',0x6b4226).at()
k.box((0,.72,-1.05),(1.2,.6,.07),b='l');k.box((0,.42,1.05),(1.2,.4,.07),b='l');k.box((0,.44,0),(1.16,.22,2.0),mat='flat',t=0xe4d9c0,ch=.07)
k.grid(lambda u,v:((u-.5)*1.36,.6+.02*np.sin(u*8+v*7)-.26*max(0,abs(u-.5)*2-.84)/.16,-.35+v*1.36),12,8,'flat',0x35607a,True)
k.grid(lambda u,v:((u-.5)*1.38,.625+.02*np.sin(u*8)-.2*max(0,abs(u-.5)*2-.84)/.16,-.42+v*.26),12,3,'flat',0xd9c48e,True)
for x in(-.3,.3):k.at((x,.63,-.72),(12,0,0),(.95,1,.75)).lathe([(0,-.09),(.2,-.075),(.29,0),(.2,.075),(0,.09)],10,'flat',0xf0e8d6).at()
k=new('f_table')
for i in range(5):k.box((0,.8,-.36+.18*i),(1.9,.07,.175),b='l',ch=.014)
for x in(-.72,.72):
    k.box((x,.4,0),(.12,.12,.8));
    for s in(-1,1):k.box((x,.39,s*.18),(.11,.85,.11),r=(s*22,0,0))
k.box((0,.4,0),(1.5,.09,.07))
k=new('f_chair');k.box((0,.46,0),(.5,.06,.48),b='l')
for x in(-.2,.2):
    k.box((x,.22,.19),(.07,.45,.07));k.box((x,.55,-.21),(.07,1.1,.07))
for y in(.72,.95):k.box((0,y,-.21),(.42,.12,.04),b='l')
k=new('f_benchseat');k.box((0,.44,0),(1.7,.08,.36),b='l')
for x in(-.65,.65):k.box((x,.2,0),(.1,.42,.32))
def rug(n,c1,c2,c3,shape):
    k=new(n)
    for i,(s,c) in enumerate(((1,c1),(.86,c2),(.76,c1),(.4,c3))):
        k.at((0,.012+.006*i,0));
        if shape:k.lathe([(s*1.05,-.01),(s*1.05,.004),(0,.004)],26,'flat',c)
        else:k.box((0,0,0),(1.9*s,.012,2.9*s if s==1 else 2.9-1.9*(1-s)),mat='flat',t=c,ch=.003)
    k.at()
rug('f_rug',0x8a3b2e,0xd9b36a,0x2f5568,False);rug('f_rug2',0x3f6d66,0xe0cc96,0xa8583a,True)
k=new('f_torch') # standing torch
k.cyl((0,-.4,0),(0,1.5,0),.06,.05,7);k.at((0,1.42,0)).lathe([(.05,0),(.13,.22),(.15,.24),(.1,.24)],8,'metal',IRON,False).at();k.rock((0,1.68,0),.1,'glow',0xff7a20,1,sub=0)
for a in range(3):k.at((0,0,0),(0,a*120,0)).box((.16,.12,0),(.4,.07,.07),r=(0,0,-38)).at()
k=new('f_walltorch');k.box((0,1.9,.05),(.13,.34,.05),b='d');k.cyl((0,1.8,.08),(0,2.12,.24),.035,.045,7,b='l');k.at((0,2.1,.23)).lathe([(.05,0),(.1,.12),(.07,.13)],8,'metal',IRON,False).at();k.rock((0,2.26,.24),.085,'glow',0xff7a20,2,sub=0)
def lantern(k,y):
    k.at((0,y,0)).lathe([(0,0),(.12,0),(.12,.04),(.1,.05)],6,'metal',IRON,False);k.lathe([(.09,.05),(.09,.27)],6,'glow',0xffc46a,False)
    for i in range(6):a=i/6*6.283;k.cyl((.1*np.cos(a),.04,.1*np.sin(a)),(.1*np.cos(a),.28,.1*np.sin(a)),.011,n=4,mat='metal',t=IRON,cap=False)
    k.lathe([(.14,.27),(.13,.3),(.03,.42),(.03,.46),(0,.46)],6,'metal',IRON,False).at()
k=new('f_lantern');k.cyl((0,-.4,0),(0,2.3,0),.07,.055,7,ch=.15);k.box((.22,2.18,0),(.62,.07,.07));k.box((.14,2.0,0),(.3,.05,.05),r=(0,0,45));k.M[0,3]=.44;lantern(k,1.62);k.at();k.cyl((.44,2.06,0),(.44,2.16,0),.012,n=4,mat='metal',t=IRON)
k=new('f_hanglamp');k.cyl((0,-.42,0),(0,0,0),.012,n=4,mat='metal',t=IRON);lantern(k,-.9)
k=new('f_shelf')
for x in(-.8,.8):k.box((x,.95,0),(.07,1.9,.42))
for y in(.12,.7,1.28,1.86):k.box((0,y,0),(1.6,.06,.4),b='l')
cs=[0x7a3a2e,0x3b5a6b,0xc7a25a,0x55683f,0x8a6a4a]
for i in range(7):k.box((-.62+.095*i,.86+R.uniform(0,.03),0),(.08,.28+R.uniform(-.04,.05),.24),mat='flat',t=cs[i%5],ch=.01,r=(0,0,-8 if i==6 else 0))
for x,y,c in((.25,1.31,0x9c5a3c),(.55,1.31,0x5d7a72),(.1,.15,0xb98d5c),(-.4,1.31,0xa87c44)):k.at((x,y,0)).lathe([(0,0),(.1,0),(.13,.12),(.09,.22),(.1,.25),(.07,.25)],10,'flat',c).at()
k.box((-.4,.3,0),(.5,.28,.3),b='l');k.rock((.55,.82,0),.11,'flat',0xd8d0b8,3)
k=new('f_rack') # drying rack
for x in(-.8,.8):
    for s in(-1,1):k.cyl((x,0,s*.42),(x,1.72,-s*.06),.05,.04,6)
k.cyl((-1,1.6,0),(1,1.6,0),.045,n=7);k.cyl((-.85,.7,.25),(.85,.7,.25),.035,n=6)
for i,c in enumerate((0xa3543c,0xc78a5a,0xa3543c,0xb8a07a,0x9a4a38)):k.at((-.6+i*.3,1.54,0),(0,R.uniform(-15,15),0)).prism([(-.09,-.55),(.08,-.62),(.11,-.1),(.05,0),(-.05,0),(-.11,-.12)],-.012,.012,'flat',c).at()
k=new('f_plot')
k.box((0,.05,0),(1.8,.26,1.8),mat='flat',t=0x4a3526,ch=.05)
for x in(-.93,.93):k.cyl((x,.12,-1),(x,.12,1),.09,n=7,b='l',jit=.04)
for z in(-.93,.93):k.cyl((-1,.14,z),(1,.14,z),.09,n=7,b='l',jit=.04)
for i in range(4):k.at((0,.17,-.66+i*.44),(0,0,90)).cyl((0,-.84,0),(0,.84,0),.1,n=6,mat='flat',t=0x5a4030).at()
def barrel(k,c=0x4d5259):
    P=[(.26,0),(.33,.22),(.35,.42),(.33,.62),(.26,.84)]
    k.lathe(P,14,'wood',1.,rep=4);k.at((0,.8,0)).lathe([(.265,0),(0,0)],14,'wood',.8,rep=1).at()
    for y,r in((.1,.302),(.28,.345),(.56,.345),(.74,.302)):k.at((0,y,0)).lathe([(r,-.03),(r+.012,-.03),(r+.012,.03),(r,.03)],14,'metal',c,False).at()
k=new('f_barrel');barrel(k)
k=new('f_banner');k.cyl((0,0,0),(0,2.7,0),.045,n=7);k.cyl((-.48,2.55,.05),(.48,2.55,.05),.03,n=6);k.box((0,.05,0),(.5,.1,.5))
def bn(u,v):
    y=2.52-v*1.55-(.22*(1-abs(u-.5)*2) if v>.99 else 0)*-1;return((u-.5)*.86,y,.07+.03*np.sin(v*6+u*3)*v)
k.grid(bn,8,9,'flat',0x2f5d73,True);
def bn2(u,v):p=bn(.22+u*.56,.12+v*.5);return(p[0],p[1],p[2]+.012)
k.at((0,1.72,.1)).prism([(.0,.34),(-.1,.1),(-.22,-.02),(-.13,-.22),(.13,-.22),(.22,-.02),(.1,.1)],-.006,.012,'flat',0xe9c878).at();k.at((0,1.72,.1)).box((0,-.3,0),(.42,.05,.02),mat='flat',t=0xe9c878,ch=.004).at()
k=new('f_ward') # mist ward
k.box((0,.12,0),(.8,.24,.8),mat='ashlar');k.lathe([(.3,.24),(.2,.5),(.18,1.3),(.3,1.5)],8,'ashlar',1.,False,rep=1);k.at((0,1.5,0)).lathe([(.3,0),(.4,.18),(.34,.2),(.2,.08),(0,.08)],8,'metal',0xb08a4a,False).at();k.rock((0,1.86,0),.2,'glow',0x7fe0d0,2,sub=0,sq=(.8,1.5,.8))
for a in range(4):k.at((0,1.5,0),(0,45+a*90,0)).box((.36,.3,0),(.035,.6,.05),mat='metal',t=0xb08a4a,r=(0,0,14)).at()
k=new('f_pot')
k.lathe([(0,0),(.2,0),(.29,.14),(.3,.3),(.33,.34),(.31,.37),(.27,.33),(0,.3)],12,'flat',0xa5643f)
for i in range(9):
    a=i*2.4;k.at((np.cos(a)*.1,.3,np.sin(a)*.1),(R.uniform(20,55),np.degrees(a),0)).prism([(0,0),(.06,.18),(.03,.36),(0,.42),(-.03,.36),(-.06,.18)],-.006,.006,'flat',0x5f8a3c).at()
for i in range(5):a=i*1.3;k.rock((np.cos(a)*.17,.6+R.uniform(-.04,.1),np.sin(a)*.17),.055,'flat',0xe8b8c8 if i%2 else 0xf2e6b8,i,sub=0)
k=new('f_trough');
for z in(-.26,.26):k.box((0,.33,z),(1.4,.34,.06),b='l')
for x in(-.68,.68):k.box((x,.28,0),(.07,.5,.52))
k.box((0,.2,0),(1.36,.06,.5));k.box((0,.38,0),(1.3,.12,.44),mat='thatch',ch=.04)
if __name__=='__main__':
    print(len(A),'build pieces')
