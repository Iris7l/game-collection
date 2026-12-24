import sys;sys.path.insert(0,'/home/user/mist-isle/tools')
from kitlib import *
A=[]
def new(n):
    k=K(n);A.append(k);return k
IRON=0x4d5259
pi=np.pi
# ---------- beacon tower (烽台)
k=new('beacon')
k.lathe([(2.9,-1.5),(2.9,.35),(2.6,.4),(2.6,.75),(2.3,.8)],8,'ashlar',1.,False)
k.lathe([(2.15,.6),(1.75,5.0),(2.05,5.25),(2.3,5.35),(2.3,5.75),(0,5.75)],8,'brick',1.,False,rep=6)
k.lathe([(2.36,5.3),(2.42,5.36),(2.42,5.6),(2.3,5.7)],8,'ashlar',1.,False)
for i in range(8):
    a=(i+.5)/8*2*pi;k.at((np.cos(a)*2.05,5.98,np.sin(a)*2.05),(0,-np.degrees(a),0)).box((0,0,0),(.4,.55,.85),mat='ashlar',ch=.04).at()
k.at((0,5.75,0)).lathe([(.55,0),(.4,.5),(.5,.75),(1.15,1.2),(1.2,1.35),(1.05,1.35),(.6,1.0),(0,.95)],12,'metal',0x6b5236).at()
for i in range(7):a=i/7*2*pi;k.cyl((np.cos(a)*.75,6.8,np.sin(a)*.75),(-np.cos(a)*.1,7.5,-np.sin(a)*.1),.09,.07,7,t=.7)
k.box((0,1.35,2.0),(1.5,2.4,.5),mat='ashlar',ch=.05);k.box((0,1.2,2.2),(1.0,2.0,.2),b='d',ax=1)
for y in(.7,1.7):k.box((0,y,2.32),(1.0,.12,.04),mat='metal',t=IRON)
k.box((0,.16,3.0),(1.9,.3,.9),mat='ashlar',ch=.04)
k.box((1.55,.9,2.35),(.95,.3,.7),mat='ashlar',r=(0,30,0),ch=.04);k.box((1.55,.4,2.35),(.6,.8,.45),mat='ashlar',r=(0,30,0),ch=.04) # offering slab
# ---------- lighthouse
k=new('lighthouse')
k.lathe([(5.2,-3),(5.2,.5),(4.7,.6),(4.7,1.1),(4.2,1.2)],10,'ashlar',1.,False)
k.lathe([(3.7,1.0),(3.1,6),(2.75,11),(2.55,15)],16,'plaster',(1.05,1.03,1.0),True,rep=8)
for y,r in((5.6,3.22),(10.4,2.86)):k.at((0,y,0)).lathe([(r-.05,0),(r+.07,.05),(r+.03,.75),(r-.1,.8)],16,'tile',(1.1,.75,.7),True).at()
k.lathe([(2.6,14.6),(3.3,15.2),(3.4,15.5),(3.4,15.75),(0,15.75)],16,'ashlar',1.,False)
for i in range(16):
    a=i/16*2*pi;k.cyl((np.cos(a)*3.25,15.75,np.sin(a)*3.25),(np.cos(a)*3.25,16.7,np.sin(a)*3.25),.035,n=5,mat='metal',t=IRON,cap=False)
    b=(i+1)/16*2*pi
    for y in(16.25,16.7):k.cyl((np.cos(a)*3.25,y,np.sin(a)*3.25),(np.cos(b)*3.25,y,np.sin(b)*3.25),.035,n=5,mat='metal',t=IRON,cap=False)
k.lathe([(1.9,15.75),(1.9,16.5),(1.75,16.55)],8,'ashlar',1.,False)
for i in range(8):a=i/8*2*pi;k.cyl((np.cos(a)*1.75,16.5,np.sin(a)*1.75),(np.cos(a)*1.75,18.6,np.sin(a)*1.75),.07,n=6,mat='metal',t=IRON,cap=False)
k.lathe([(1.68,16.5),(1.68,18.6)],8,'glass',0xa9d0d4,False)
k.lathe([(2.3,18.5),(2.35,18.7),(1.5,19.7),(.35,20.4),(.12,20.6),(.12,21.4),(0,21.5)],8,'tile',(1.,.72,.68),False)
k.lathe([(.5,16.5),(.35,17.1),(.7,17.35),(0,17.4)],10,'metal',0xb08a4a)
k.box((0,2.3,3.55),(2.1,3.0,.7),mat='ashlar',ch=.05);k.box((0,2.1,3.85),(1.4,2.4,.2),b='d',ax=1)
for y in(1.5,2.8):k.box((0,y,3.97),(1.4,.14,.04),mat='metal',t=IRON)
for i in range(3):k.box((0,.9-.3*i,4.5+.45*i),(3.-.0*i,.32,.7),mat='ashlar',ch=.04)
for y,a in((7.8,0),(12.6,0),(9.5,180),(4.5,120)):
    r=np.radians(a);R0=3.0-(y-6)*.075+.02;k.at((np.sin(r)*R0,y,np.cos(r)*R0),(0,a,0)).box((0,0,0),(.8,1.2,.3),mat='ashlar',ch=.04).box((0,0,.1),(.5,.9,.16),mat='flat',t=0x1c2830).at()
# ---------- wreck
k=new('wreck');rib=[]
def hull(z,f):# f angle param 0 keel..1 gunwale
    w=2.3*(1-abs(z/6.2)**2.4)+.05;a=f*1.45;return np.array([w*np.sin(a)**.8 if a>0 else 0,-.2+2.7*(1-np.cos(a))**.9*(1+.25*(z/6)**2),z])
for z in np.arange(-5.4,5.5,.9):
    for s in(-1,1):
        fm=1.12 if (s>0 or z<0) else R.uniform(.3,.8);P=[hull(z,f*fm)*np.array([s,1,1]) for f in np.linspace(0,1,6)]
        for i in range(5):k.cyl(P[i],P[i+1],.13,.12,6,cap=i==4)
k.cyl((0,-.25,-6),(0,-.25,6),.2,n=8);k.cyl((0,-.25,6),(0,3.6,7.6),.18,.12,8);k.cyl((0,-.25,-6),(0,2.9,-6.6),.16,n=8)
for s in(-1,1):
    for j in range(8):
        f0=.12+j*.12
        for c in range(6):
            if R.random()<(.18+.09*j if s<0 else .1+.05*j):continue
            z0=-5.4+c*1.8;a=hull(z0,f0)*[s,1,1];b=hull(z0+1.78,f0)*[s,1,1];a2=hull(z0,f0+.115)*[s,1,1];m=(a+b)/2;d=b-a;L=np.linalg.norm(d);up=nrm(a2-a);w=np.linalg.norm(a2-a)
            X=nrm(d);Y=nrm(up-X*(up@X));Z=np.cross(X,Y);k.M=np.eye(4);k.M[:3,:3]=np.c_[X,Y,Z];k.M[:3,3]=m+Y*w/2;k.box((0,0,.1*(1 if Z[0]*s>0 else -1)),(L,w*.96,.06),b='d' if R.random()<.7 else 'l',t=.85);k.at()
k.at((0,1.2,-3.6))
for i in range(9):
    if i in(3,7):continue
    k.box((0,0,-1.6+i*.36),(3.1,.07,.34),b='l',t=.85)
k.at();k.cyl((.3,-.2,1),(2.9,5.4,1.8),.2,.15,9,b='l',t=.9);k.cyl((.6,3.9,.6),(3.3,3.2,3.0),.08,n=7)
def sail(u,v):return(1.0+u*2.2,3.75-v*1.9*(1-.4*u)-.75*u*.4,.8+u*2.0+.25*np.sin(v*3+u*2))
k.grid(sail,6,6,'flat',0xcfc3a4,True)
# ---------- ruins
def rubble(k,n,s,y=.05,sz=.3):
    for i in range(n):k.box((R.uniform(-s,s),y,R.uniform(-s,s)),(sz*R.uniform(.7,1.4),sz*.7,sz*R.uniform(.6,1.1)),mat='ashlar',r=(R.uniform(-20,20),R.uniform(0,90),R.uniform(-20,20)),ch=.05)
k=new('ruin_wall')
for i,h in enumerate((2.9,3.3,2.5,1.7,1.0,.5)):k.box((-2.5+i,h/2-.4,0),(1.0,h+.8,.62),mat='brick',ch=.05)
k.box((-2.0,3.0,0),(1.3,.18,.7),mat='ashlar',ch=.05,r=(0,0,8))
for i in range(6):k.at((-1+i*.7,0,R.choice((-.8,.8)))).box((0,.1,0),(.42,.3,.34),mat='ashlar',r=(R.uniform(-15,15),R.uniform(0,90),R.uniform(-15,15)),ch=.05).at()
k=new('ruin_arch')
for s in(-1,1):k.box((s*1.5,1.25,0),(.75,3.3,.75),mat='ashlar',ch=.06);k.box((s*1.5,.0,0),(1.05,.6,1.05),mat='ashlar',ch=.06);k.box((s*1.5,2.95,0),(.95,.2,.95),mat='ashlar',ch=.04)
for i in range(9):
    a=(i+.5)/9*pi
    if i in(6,):continue
    k.at((np.cos(a)*1.55,3.0+np.sin(a)*1.55,0),(0,0,np.degrees(a))).box((0,0,0),(.62,.52,.7),mat='ashlar',ch=.05).at()
k=new('ruin_column');
for i in range(4):k.at((R.uniform(-.03,.03),.25+i*.72,R.uniform(-.03,.03)),(0,R.uniform(0,60),0)).lathe([(0,-.36),(.4,-.36),(.42,-.32),(.4,.32),(.38,.36),(0,.36)],10,'ashlar',1.,False,rep=1).at()
k.box((0,-.2,0),(1.1,.4,1.1),mat='ashlar',ch=.05)
k.at((1.3,.32,.5),(90,40,0)).lathe([(0,-.36),(.4,-.36),(.42,-.32),(.4,.32),(.38,.36),(0,.36)],10,'ashlar',1.,False,rep=1).at()
k=new('ruin_floor')
for i in range(5):
    for j in range(5):
        if R.random()<.22:continue
        k.box((-3.2+i*1.6,-.08+R.uniform(-.05,.05),-3.2+j*1.6),(1.52,.26,1.52),mat='ashlar',r=(R.uniform(-3,3),0,R.uniform(-3,3)),ch=.05)
k=new('stele')
k.box((0,.15,0),(1.5,.5,.9),mat='ashlar',ch=.05);k.prism([(-.5,.35),(.5,.35),(.47,2.2),(.25,2.55),(-.25,2.55),(-.47,2.2)],-.14,.14,'ashlar')
for i in range(3):
    for j in range(5):k.box((-.24+i*.24,2.1-j*.3,.145),(.12,.16,.015),mat='flat',t=0x2f3432,ch=.003,r=(0,0,R.uniform(-5,5)))
k=new('signpost');k.cyl((0,-.4,0),(0,2.2,0),.08,.065,7,ch=.2)
k.at((0,1.85,.05),(0,0,3)).prism([(-.55,-.14),(.5,-.14),(.7,0),(.5,.14),(-.55,.14)],-.03,.03,'wood',b='l').at();k.at((0,1.45,.05),(0,0,-4)).prism([(.5,-.13),(.5,.13),(-.45,.13),(-.64,0),(-.45,-.13)],-.03,.03,'wood',b='l').at()
k=new('altar') # fog heart pedestal at points of interest
k.lathe([(1.5,-.5),(1.5,.15),(1.25,.2),(1.25,.45),(.55,.5),(.42,.9),(.62,1.1),(.62,1.2),(0,1.2)],8,'ashlar',1.,False)
k=new('hut_ruin') # collapsed cabin corner
for i in range(7):k.cyl((-2,.15+.3*i,-1.6),(2-.35*i*(i>2),.15+.3*i,-1.6),.155,n=7,b='d',t=.8)
for i in range(5):k.cyl((-2,.15+.3*i,-1.6),(-2,.15+.3*i,1.6-.4*i),.155,n=7,b='d',t=.8)
for x,z,h in((-2,-1.6,2.6),(2,-1.6,1.9),(-2,1.6,1.5),(2,1.6,.8)):k.cyl((x,-.4,z),(x,h,z),.16,n=8,t=.75)
k.cyl((-1.6,2.3,-1.4),(1.8,.2,1.2),.12,n=7,t=.8);k.cyl((-.4,2.0,-1.5),(2.2,.15,.2),.1,n=7,t=.8)
k.at((.3,.9,-.4),(18,30,-24)).box((0,0,0),(1.9,.2,1.6),mat='thatch',ch=.08,t=.7).at();planks=None
for i in range(6):k.box((-1.6+i*.62,.02,0),(.56,.08,3.0-.3*(i%3)),b='d',t=.75)
k=new('dock')
for i in range(14):k.box((0,.0+R.uniform(-.015,.015),-3.9+i*.6),(2.0,.09,.56),b='l' if i%4 else 'd',r=(0,R.uniform(-1.5,1.5),0))
for z in(-3.6,-1.2,1.2,3.6):
    for x in(-.95,.95):k.cyl((x,-3.2,z),(x,.55 if abs(z)>3 else .2,z),.13,.12,8,ch=.1)
    k.box((0,-.15,z),(2.1,.16,.16))
k=new('boat')
def bh(u,v):
    z=(u-.5)*3.6;w=.72*(1-abs(z/1.95)**2.3)+.02;a=(v-.5)*2.7;return(w*np.sin(a),.62*(1-np.cos(a))+.16*(z/1.8)**2,z)
k.grid(lambda u,v:bh(u,v),14,10,'wood',1.);k.grid(lambda u,v:np.array(bh(u,1-v))*[.95,1,.98]+[0,.035,0],14,10,'wood',.8)
for s in(-1,1):
    P=[np.array(bh(u,.5+s*.5)) for u in np.linspace(0,1,9)]
    for i in range(8):k.cyl(P[i],P[i+1],.04,n=6,b='l')
for z in(-.7,.5):k.box((0,.42,z),(1.2,.06,.3),b='l')
# ---------- resources
k=new('ore')
for p,s,sd in(((0,.35,0),.85,1),((.75,.2,.35),.55,2),((-.7,.15,.3),.5,3),((.1,.2,-.7),.55,4)):k.rock(p,s,'rock',.8,sd,(1,.95,1),.2,1)
q=random.Random(4)
for i in range(16):
    a=q.uniform(0,6.28);e=q.uniform(.15,1.2);d=np.array([np.cos(a)*np.cos(e),np.sin(e),np.sin(a)*np.cos(e)]);p=np.array([0,.35,0])+d*.84
    if i>10:p=np.array([.75,.2,.35])+d*.55
    k.rock(p,q.uniform(.1,.19),'metal',(1,1,1),i,(1,1,1),.25,0)
k=new('stump');k.cyl((0,-.3,0),(0,.42,0),.42,.3,10,b='d',jit=.05,ch=.05)
for i in range(5):a=i/5*6.28+.2;k.cyl((np.cos(a)*.25,.12,np.sin(a)*.25),(np.cos(a)*.7,-.15,np.sin(a)*.7),.13,.05,6,cap=False)
k=new('log');k.cyl((-1.5,.24,0),(1.5,.24,0),.25,.21,10,b='d',jit=.04,ch=.05);k.cyl((.4,.35,0),(.62,.75,.12),.07,.05,6);k.cyl((-.7,.35,.05),(-.85,.55,.42),.07,.05,6)
k=new('pk_branch');k.cyl((-.5,.05,0),(.35,.07,.05),.04,.03,6,b='d');k.cyl((.1,.06,.02),(.4,.12,-.22),.025,.015,5);k.cyl((-.2,.06,0),(-.05,.09,.25),.022,.012,5);k.cyl((-.42,.05,.24),(.36,.06,.38),.035,.025,6,b='l')
k=new('pk_stone');k.rock((0,.09,0),.17,'rock',1.05,1,(1,.75,1),.15);k.rock((.24,.06,.12),.1,'rock',1.,2,(1,.8,1),.15)
k=new('pk_flint')
for i,(x,z,a) in enumerate(((0,0,20),(.16,.1,80),(-.1,.14,-40))):k.at((x,.05,z),(78,a,0)).prism([(-.07,-.1),(.06,-.09),(.09,.03),(.0,.14),(-.08,.05)],-.02,.02,'flat',0x3f4650,bev=.35).at()
k=new('berries') # overlay for bush
q=random.Random(9)
for i in range(26):
    a=q.uniform(0,6.28);e=q.uniform(-.1,1.2);k.rock((np.cos(a)*np.cos(e)*.92,.45+np.sin(e)*.78,np.sin(a)*np.cos(e)*.92),.065,'flat',0xc22d3c,i,sub=0,jit=.02)
k=new('nest');
for i in range(12):a=i/12*6.28;k.cyl((np.cos(a)*.3,.06,np.sin(a)*.3),(np.cos(a+1.1)*.3,.1,np.sin(a+1.1)*.3),.035,.03,5,b='l',cap=False)
for i in range(3):a=i*2.1;k.at((np.cos(a)*.1,.13,np.sin(a)*.1)).rock((0,0,0),.075,'flat',0xe8e2d0,i,(1,1.3,1),.0,1,False).at()
k=new('mistheart') # fog knot that must be broken in raids / camps
k.rock((0,1.1,0),.62,'glow',0x7a6cff,3,(1,1.35,1),.25,1)
for i in range(7):a=i/7*6.28;k.cyl((np.cos(a)*.95,-.2,np.sin(a)*.95),(np.cos(a+.5)*.42,1.5+.5*(i%2),np.sin(a+.5)*.42),.12,.03,6,b='d',t=.55,bow=-.12,seg=3)
k=new('crystal')
for i in range(6):
    a=i/6*6.28;l=R.uniform(.5,1.2);d=np.array([np.cos(a)*.5,1,np.sin(a)*.5])*(1 if i else 0)+np.array([0,1 if not i else 0,0]);d=nrm(d);b=np.array([np.cos(a)*.18,0,np.sin(a)*.18])*(1 if i else 0)
    k.cyl(b-d*.2,b+d*l*.75,.12,.11,6,'glow',cap=False,t=0x8fdcff);k.cyl(b+d*l*.75,b+d*l,.11,.005,6,'glow',cap=False,t=0xc9f2ff)
# crops
G1,G2=0x6fa03c,0x4f8a34
def leaf(k,p,yaw,pit,L,w,c):k.at(p,(pit,yaw,0)).prism([(0,0),(w,.45*L),(w*.6,.8*L),(0,L),(-w*.6,.8*L),(-w,.45*L)],-.004,.004,'flat',c).at()
k=new('crop_sprout')
for i in range(3):leaf(k,(0,0,0),i*120+10,35,.2,.045,0x86b84a)
k=new('crop_carrot');k.cyl((0,-.05,0),(0,.1,0),.05,.07,8,'flat',t=0xe07b2a)
for i in range(8):leaf(k,(0,.09,0),i*137,14+R.uniform(0,30),.42,.05,G1 if i%2 else G2)
k=new('crop_wheat')
for i in range(7):
    a=i*2.4;r=.03+.02*i;x,z=np.cos(a)*r,np.sin(a)*r;tx,tz=x*2.4,z*2.4;k.cyl((x,0,z),(tx,.75,tz),.01,.008,4,'flat',cap=False,t=0xc7a548);k.cyl((tx,.72,tz),(tx*1.15,.98,tz*1.15),.034,.012,5,'flat',cap=False,t=0xe3bf5a)
for i in range(4):leaf(k,(0,0,0),i*90,26,.5,.025,0xb9a548)
k=new('crop_pumpkin')
def pk(k,s,c=0xe0812a):
    V=lambda u,v:(np.sin(v*pi)*s*(1+.1*np.cos(u*8*2*pi))*np.cos(-u*2*pi),s*.78*(1-np.cos(v*pi))/1*.95,np.sin(v*pi)*s*(1+.1*np.cos(u*8*2*pi))*np.sin(-u*2*pi))
    k.grid(V,32,9,'flat',c);k.cyl((0,s*1.42,0),(.04,s*1.75,.02),.05*s*3,.03,6,'flat',t=0x6b7a3a)
pk(k,.24)
for i in range(5):leaf(k,(0,.02,0),i*72,62,.5,.16,G2)
k=new('crop_flax')
for i in range(8):
    a=i*2.4;r=.05+.012*i;x,z=np.cos(a)*r,np.sin(a)*r;k.cyl((x,0,z),(x*2,.72+.03*(i%3),z*2),.008,.006,4,'flat',cap=False,t=G1);k.rock((x*2,.74+.03*(i%3),z*2),.04,'flat',0x7a9be0,i,sub=0)
    leaf(k,(x*1.4,.3,z*1.4),i*50,40,.16,.02,G1)
