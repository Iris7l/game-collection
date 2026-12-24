import sys;sys.path.insert(0,'/home/user/mist-isle/tools')
from kitlib import *
A=[]
def new(n):
    k=K(n);A.append(k);return k
W3=(1,1,1);pi=np.pi
# ---------- tools: grip at origin, business end +Y, edge toward +X ; 'metal' = tier colour
def haft(k,L,r=.022,g=.12,b='l'):
    k.cyl((0,-g,0),(0,L-g,0),r*1.08,r,8,b=b,ch=.2,seg=2);k.cyl((0,-.09,0),(0,.09,0),r*1.35,n=8,mat='flat',t=0x5a3a26)
k=new('t_axe');haft(k,.82)
k.at((0,.58,0)).prism([(-.07,-.05),(.03,-.055),(.12,-.12),(.2,-.15),(.235,0),(.2,.13),(.12,.08),(.03,.055),(-.07,.05)],-.03,.03,'metal',W3,bev=.3).at();k.cyl((0,.52,0),(0,.64,0),.034,n=8,mat='flat',t=0x5a3a26)
k=new('t_pick');haft(k,.86)
P=[(-.4,-.1),(-.2,-.015),(0,-.02),(.2,-.015),(.4,-.1),(.22,.045),(0,.065),(-.22,.045)];k.at((0,.64,0)).prism(P,-.028,.028,'metal',W3,bev=.22).at();k.cyl((0,.58,0),(0,.72,0),.035,n=8,mat='flat',t=0x5a3a26)
k=new('t_hammer');haft(k,.5,.02);k.box((0,.33,0),(.2,.095,.095),mat='metal',t=W3,ch=.018)
k=new('t_hoe');haft(k,1.15,.02,.3);k.box((.09,.82,0),(.2,.035,.03),mat='metal',t=W3);k.at((.17,.77,0)).box((0,0,0),(.022,.17,.2),mat='metal',t=W3,ch=.008).at()
k=new('t_knife');k.cyl((0,-.07,0),(0,.07,0),.018,n=7,mat='flat',t=0x5a3a26);k.at((0,.07,0)).prism([(-.018,0),(.025,0),(.03,.12),(-.005,.25),(-.018,.16)],-.008,.008,'metal',W3,bev=.35).at()
k=new('t_spear');haft(k,1.95,.02,.75);k.at((0,1.2,0)).prism([(-.02,-.06),(.02,-.06),(.055,.05),(0,.3),(-.055,.05)],-.016,.016,'metal',W3,bev=.45).at();k.cyl((0,1.08,0),(0,1.2,0),.028,n=8,mat='flat',t=0x5a3a26)
k=new('t_sword');k.cyl((0,-.13,0),(0,.07,0),.019,n=8,mat='flat',t=0x4a2f20,seg=2);k.at((0,-.155,0)).rock((0,0,0),.036,'metal',W3,1,(1,1,1),0,1,False).at();k.box((0,.085,0),(.24,.035,.045),mat='metal',t=W3,ch=.012)
k.prism([(-.034,.1),(.034,.1),(.03,.72),(0,.86),(-.03,.72)],-.012,.012,'metal',W3,bev=.5)
k=new('t_mace');haft(k,.62,.024);k.at((0,.48,0)).rock((0,0,0),.1,'metal',W3,2,(1,1.1,1),.12,1).at()
for i in range(6):a=i/6*6.28;k.cyl((np.cos(a)*.08,.48,np.sin(a)*.08),(np.cos(a)*.155,.48,np.sin(a)*.155),.028,.004,5,'metal',cap=False,t=W3)
k=new('t_bow');P=[(-.0+.17*(1-(y/.62)**2)-.17,y) for y in np.linspace(-.62,.62,13)]
P=[(x+.0 if abs(y)<.55 else x+.02,y) for x,y in P]
for i in range(12):k.cyl((P[i][0]+.0,P[i][1],0),(P[i+1][0]+.0,P[i+1][1],0),.012+.012*(1-abs(i-5.5)/6),.012+.012*(1-abs(i-4.5)/6),7,b='l',cap=i in(0,11))
k.cyl((0,-.09,0),(0,.09,0),.028,n=8,mat='flat',t=0x5a3a26)
for y in(-.5,.5):k.cyl((np.interp(y,[p[1] for p in P],[p[0] for p in P]),y-.03,0),(np.interp(y,[p[1] for p in P],[p[0] for p in P]),y+.03,0),.018,n=6,mat='metal',t=W3)
k=new('t_arrow');k.cyl((0,-.4,0),(0,.32,0),.008,n=6,b='l');k.at((0,.31,0)).prism([(-.02,0),(.02,0),(0,.09)],-.006,.006,'metal',W3,bev=.4).at()
for a in(0,120,240):k.at((0,-.3,0),(0,a,0)).prism([(.006,-.08),(.045,-.06),(.045,.04),(.006,.09)],-.002,.002,'flat',0xe6dfca).at()
k=new('t_torch');k.cyl((0,-.18,0),(0,.42,0),.02,.03,7,b='l');k.cyl((0,.36,0),(0,.5,0),.05,.056,8,'flat',t=0x4a3a28);k.rock((0,.56,0),.07,'glow',0xff7a20,2,(1,1.4,1),.15,0)
k=new('t_shield')
def sh(u,v):r=v*.36;a=-u*2*pi;return(r*np.cos(a),r*np.sin(a),.075*(1-v*v))
k.grid(sh,20,5,'wood',1.,uvk=1);k.grid(lambda u,v:sh(1-u,v)-np.array([0,0,.025]),20,5,'wood',.7)
k.at((0,0,.0),(90,0,0)).lathe([(.35,-.03),(.385,-.02),(.385,.02),(.35,.03)],20,'metal',W3).at();k.at((0,0,.07),(90,0,0)).lathe([(.1,0),(.085,.035),(.04,.06),(0,.065)],12,'metal',W3).at()
for i in range(4):a=i*pi/2+.78;k.at((np.cos(a)*.22,np.sin(a)*.22,.052),(0,0,np.degrees(a))).box((0,0,0),(.26,.04,.02),mat='metal',t=W3,r=(0,14,0)).at()
k=new('t_rod');k.cyl((0,-.25,0),(0,1.75,0),.018,.006,7,b='l',seg=4);k.cyl((0,-.2,0),(0,.05,0),.026,n=8,mat='flat',t=0x5a3a26);k.cyl((.05,.12,0),(-.05,.12,0),.05,n=10,mat='metal',t=W3)
# ---------- items
def stack(n,f):
    k=new(n);f(k)
def logs3(k):
    for x,y in((-.13,.12),(.13,.12),(0,.33)):k.cyl((x,y,-.38),(x+.01,y,.38),.125,n=9,b='d',ch=.08)
    k.at((0,.0,0)).cyl((-.27,.2,.1),(.27,.2,.1),.012,n=5,mat='flat',t=0xc7a86a).at()
stack('i_wood',logs3)
def pl(k):
    for i in range(4):k.box((-.0+(i%2)*.03,.05+i*.075,(i%2-.5)*.06),(.95,.07,.24),b='l',r=(0,(i%2)*9-4,0))
stack('i_plank',pl)
stack('i_stone',lambda k:[k.rock(p,s,'rock',1.1,i,(1,.8,1),.16) for i,(p,s) in enumerate((((-.18,.14,.05),.2),((.18,.13,.1),.18),((.02,.12,-.2),.17),((.0,.36,0),.17)))])
stack('i_flint',lambda k:[k.at((x,.13,z),(68,a,0)).prism([(-.11,-.16),(.1,-.14),(.15,.05),(.02,.23),(-.13,.08)],-.035,.035,'flat',c,bev=.35).at() for x,z,a,c in((-.12,.05,20,0x4c5560),(.16,0,-60,0x3c444e),(.02,-.18,120,0x5a6470))])
def fiber(k):
    for i in range(16):a=i*.9;k.cyl((np.cos(a)*.05,0,np.sin(a)*.05),(np.cos(a)*(.12+.012*i),.62,np.sin(a)*(.12+.012*i)),.016,.004,4,'flat',cap=False,t=[0x9db85a,0x7fa04a,0xb9c46a][i%3])
    k.cyl((0,.2,0),(0,.29,0),.105,n=10,mat='flat',t=0xc7a86a)
stack('i_fiber',fiber)
stack('i_resin',lambda k:[k.rock(p,s,'flat',c,i,(1,1.2,1),.12) for i,(p,s,c) in enumerate((((0,.16,0),.17,0xe89a2a),((.2,.1,.08),.1,0xf0b04a),((-.17,.09,.1),.09,0xd98620)))])
def hide(k,c,c2):
    k.at((0,.03,0),(-90,0,0)).prism([(-.12,.5),(.12,.5),(.2,.36),(.44,.42),(.34,.16),(.3,-.14),(.42,-.44),(.16,-.38),(0,-.58),(-.16,-.38),(-.42,-.44),(-.3,-.14),(-.34,.16),(-.44,.42),(-.2,.36)],-.02,.02,'flat',c).prism([(-.09,.42),(.09,.42),(.2,.1),(.16,-.26),(0,-.4),(-.16,-.26),(-.2,.1)],.02,.03,'flat',c2).at()
stack('i_hide',lambda k:hide(k,0x9a6a42,0x7d5232));stack('i_pelt',lambda k:hide(k,0x6b6a70,0x9b9ca4));stack('i_bearhide',lambda k:hide(k,0x4b3426,0x634632))
def leather(k):
    k.cyl((-.34,.13,0),(.34,.13,0),.13,n=14,mat='flat',t=0xa56b3a);k.cyl((-.345,.13,0),(.345,.13,0),.07,n=12,mat='flat',t=0x7a4a26);k.box((0,.02,.18),(.68,.025,.34),mat='flat',t=0xa56b3a)
    for x in(-.2,.2):k.cyl((x-.02,.13,0),(x+.02,.13,0),.14,n=14,mat='flat',t=0x5a3a26)
stack('i_leather',leather)
def cloth(k):
    for i,c in enumerate((0xd9cfb4,0xcbbf9f,0xe6dec6)):k.box((0,.05+.09*i,0),(.6-.03*i,.085,.44-.02*i),mat='flat',t=c,ch=.035)
    k.cyl((-.08,0,0),(-.08,.27,0),.001,n=3,mat='flat')
stack('i_cloth',cloth)
def orei(k,c):
    for i,(p,s) in enumerate((((-.1,.17,0),.22),((.19,.12,.1),.15),((.1,.1,-.18),.13))):k.rock(p,s,'rock',.85,i+7,(1,.85,1),.18)
    q=random.Random(5)
    for i in range(13):a=q.uniform(0,6.28);e=q.uniform(.1,1.4);d=np.array([np.cos(a)*np.cos(e),np.sin(e)*.85,np.sin(a)*np.cos(e)]);k.rock(np.array([-.1,.17,0])+d*.21,q.uniform(.035,.07),'metal',c,i,(1,1,1),.2,0)
CU,FE,AG=0xd07a45,0x8d8f96,0xdfe9f2
stack('i_cuore',lambda k:orei(k,CU));stack('i_feore',lambda k:orei(k,0xa85a3c));stack('i_agore',lambda k:orei(k,AG))
def ingot(k,c):
    for x,y,z,r in((-.13,0,0,0),(.13,0,0,0),(0,.115,0,90)):k.at((x,y,z),(0,r,0)).prism([(-.11,0),(.11,0),(.08,.11),(-.08,.11)],-.24,.24,'metal',c,bev=.08).at()
stack('i_cu',lambda k:ingot(k,CU));stack('i_fe',lambda k:ingot(k,0x9aa1aa));stack('i_ag',lambda k:ingot(k,AG))
stack('i_coal',lambda k:[k.rock(p,s,'metal',0x2a2a30,i,(1,.9,1),.2) for i,(p,s) in enumerate((((-.14,.13,.03),.17),((.16,.12,.05),.16),((.01,.11,-.17),.14),((.02,.31,0),.13)))])
stack('i_clay',lambda k:[k.rock(p,s,'flat',0xb06a48,i,(1,.75,1),.1) for i,(p,s) in enumerate((((-.1,.13,.0),.2),((.17,.1,.05),.15),((.03,.28,0),.13)))])
def meat(k,c,f,b=True):
    k.at((0,.18,0),(0,20,0));k.rock((0,0,0),.24,'flat',c,3,(1.25,.75,.9),.07,2,False);k.rock((-.03,.05,.06),.2,'flat',f,4,(1.1,.75,.8),.05,1,False)
    if b:k.cyl((.2,0,0),(.48,.05,0),.045,.04,8,'flat',t=0xf0e6d0);k.rock((.49,.09,.02),.06,'flat',0xf0e6d0,1,sub=1,jit=.05);k.rock((.5,.02,-.01),.055,'flat',0xf0e6d0,2,sub=1,jit=.05)
    k.at()
stack('i_meat',lambda k:meat(k,0xb8443e,0xd97a6a));stack('i_meatc',lambda k:meat(k,0x7a4022,0xa86234))
def berry(k):
    for i in range(12):a=i*2.4;r=.055*np.sqrt(i);k.rock((np.cos(a)*r,.09+.17*(1-r/.2)*.9,np.sin(a)*r),.085,'flat',0xc22d3c if i%3 else 0xd94a50,i,sub=1,jit=.03,flat=False)
    for a in(0,140,250):k.at((0,.05,0),(65,a,0)).prism([(0,0),(.1,.18),(0,.42),(-.1,.18)],-.006,.006,'flat',0x5a9440).at()
stack('i_berry',berry)
def mush(k):
    for x,z,s in((0,0,1),(.22,.08,.62),(-.18,.12,.5)):k.at((x,0,z),(0,0,-x*40),s).lathe([(0,0),(.07,0),(.055,.2),(.05,.24)],9,'flat',0xf0e6d0).lathe([(.05,.22),(.2,.2),(.21,.24),(.15,.35),(.06,.41),(0,.42)],12,'flat',0xc79a68).at()
stack('i_mush',mush)
def fish(k,c,c2):
    V=lambda u,v:((u-.5)*.8,.18+np.sin(v*2*pi)*.13*np.sin(np.pi*min(1,u*1.08))**.8,np.cos(v*2*pi)*.055*np.sin(np.pi*min(1,u*1.08))**.8);k.at((0,0,0),(0,0,0)).grid(V,12,10,'flat',c);k.grid(lambda u,v:np.array(V(u,.52+v*.46))*[1,1,1.05]-[0,.003,0],12,6,'flat',c2)
    k.prism([(.34,.18),(.52,.32),(.47,.18),(.52,.04)],-.01,.01,'flat',c);k.prism([(-.1,.29),(.02,.37),(.16,.29)],-.008,.008,'flat',c)
    for s in(-1,1):k.rock((-.29,.21,s*.04),.02,'flat',0x14181c,1,sub=1,jit=0)
stack('i_fish',lambda k:fish(k,0x5b8aa0,0xd8e2dc));stack('i_fishc',lambda k:fish(k,0x9a6030,0xd9a45a))
def carrot(k):
    for x,z,a in((-.08,0,14),(.1,.05,-12)):
        k.at((x,0,z),(0,0,a)).cyl((0,.02,0),(0,.46,0),.012,.075,10,'flat',t=0xe8822c,ch=.2)
        for i in range(5):k.at((x-np.sin(np.radians(a))*.46,.45,z),(18*(i>0),i*90,0)).prism([(0,0),(.03,.1),(0,.24),(-.03,.1)],-.005,.005,'flat',0x5f9a3c)
        k.at()
stack('i_carrot',carrot)
def wheat(k):
    for i in range(9):a=i*2.4;x,z=np.cos(a)*.03*np.sqrt(i),np.sin(a)*.03*np.sqrt(i);k.cyl((x*.5,0,z*.5),(x*2,.52,z*2),.01,.008,4,'flat',cap=False,t=0xd0ac4c);k.cyl((x*2,.48,z*2),(x*2.8,.8,z*2.8),.04,.01,6,'flat',cap=False,t=0xe8c25c)
    k.cyl((0,.2,0),(0,.27,0),.07,n=10,mat='flat',t=0xa86a3a)
stack('i_wheat',wheat)
from kit_world import pk
stack('i_pumpkin',lambda k:pk(k,.3))
def flax(k):
    for i in range(9):a=i*2.4;x,z=np.cos(a)*.02*i**.5,np.sin(a)*.02*i**.5;k.cyl((x,0,z),(x*4,.55,z*4),.009,.006,4,'flat',cap=False,t=0x7fa04a);k.rock((x*4,.58,z*4),.055,'flat',0x7a9be0,i,sub=0)
stack('i_flax',flax)
def sack(k,c,top):
    k.lathe([(0,0),(.2,.0),(.26,.1),(.24,.28),(.13,.38),(.1,.42),(.17,.5),(.12,.5),(.0,.42)],12,'flat',c).cyl((0,.38,0),(0,.42,0),.125,n=10,mat='flat',t=0x8a5a34);k.at((0,.18,.235)).rock((0,0,0),.08,'flat',top,1,(1,1,.35),.05,1).at()
for n,c in(('i_seedc',0xe8822c),('i_seedw',0xe8c25c),('i_seedp',0xd0662a),('i_seedf',0x7a9be0)):stack(n,lambda k:sack(k,0xc9b48c,c))
stack('i_flour',lambda k:sack(k,0xf0e8d6,0xffffff))
def bread(k):
    k.at((0,.13,0)).rock((0,0,0),.24,'flat',0xc4843e,2,(1.5,.62,.8),.03,2,False)
    for x in(-.18,0,.18):k.box((x,.125,0),(.045,.05,.24),mat='flat',t=0xeac98a,r=(0,28,0))
    k.at()
stack('i_bread',bread)
def bowl(k,c,bits):
    k.lathe([(0,.0),(.13,0),(.15,.03),(.27,.14),(.3,.24),(.275,.24),(.25,.17),(0,.17)],14,'wood',1.,rep=2);k.at((0,.205,0)).lathe([(.265,0),(0,.01)],14,'flat',c).at();q=random.Random(3)
    for i in range(9):a=i*2.4;r=.065*np.sqrt(i);k.rock((np.cos(a)*r,.215,np.sin(a)*r),.05,'flat',bits[i%len(bits)],i,(1,.7,1),.12,0)
stack('i_stew',lambda k:bowl(k,0x9a5a2c,(0xe8822c,0x7a4022,0xe9dcb0)));stack('i_soup',lambda k:bowl(k,0xe09a3a,(0xf2c56a,0x6f9a3c,0xe09a3a)));stack('i_fishsoup',lambda k:bowl(k,0xd8d2b0,(0xf0ece0,0x6f9a3c,0xe8822c)));stack('i_jam',lambda k:bowl(k,0xb02a3c,(0xd94a50,0xc22d3c,0x8a1c2c)))
def skew(k):
    for z,o in((-.09,0),(.09,.05)):
        k.cyl((-.5,.1,z),(.5,.12,z),.012,n=5,b='l')
        for i in range(5):k.box((-.3+i*.15+o,.11,z),(.12,.13,.12),mat='flat',t=(0x8a4a26,0xc79a68,0x9a5a2c)[i%3],ch=.03,r=(R.uniform(0,40),0,0))
stack('i_skewer',skew)
def pie(k):
    k.lathe([(0,0),(.25,0),(.33,.11),(.36,.12),(.33,.16),(.2,.2),(0,.22)],18,'flat',0xc98a42)
    for i in range(16):a=i/16*6.28;k.rock((np.cos(a)*.335,.135,np.sin(a)*.335),.05,'flat',0xdba45a,i,sub=0,jit=.05)
    for a in(0,60,120):k.box((0,.215,0),(.3,.02,.03),mat='flat',t=0x7a3a1c,r=(0,a,0),ch=.005)
stack('i_pie',pie)
def jar(k,c,lid=0x8a5a34):k.lathe([(0,0),(.16,0),(.2,.05),(.2,.22),(.13,.29),(.13,.33)],12,'flat',c);k.lathe([(.15,.32),(.15,.38),(0,.39)],12,'flat',lid);k.lathe([(.203,.1),(.203,.18)],12,'flat',0xf0e6d0)
stack('i_salve',lambda k:jar(k,0x5f8f5a));stack('i_tea',lambda k:(k.lathe([(0,0),(.11,0),(.15,.06),(.17,.2),(.15,.2),(.13,.16),(0,.16)],14,'flat',0x4f7a86),k.at((0,.18,0)).lathe([(.15,0),(0,0)],14,'flat',0xb98a3a).at()))
def fang(k):
    for x,a in((-.1,14),(.1,-10),(.0,0)):
        k.at((x,0,.05*(x==0)),(0,0,a))
        for i in range(4):r=[.07,.062,.047,.026,.004];k.cyl((.02*i*i*.4,.5-i*.12,0),(.02*(i+1)**2*.4,.38-i*.12,0),r[i],r[i+1],8,'flat',cap=i==0,t=0xf0e8d4 if i else 0xd6c6a0)
        k.at()
stack('i_fang',fang)
def feather(k):
    for z,a,c in((0,20,0xe8e2d0),(.05,-16,0x8a7a66)):k.at((0,.02,z),(-20,0,a)).prism([(-.01,0),(.01,0),(.07,.16),(.075,.42),(.0,.62),(-.055,.4),(-.05,.16)],-.004,.004,'flat',c).cyl((0,-.08,.004),(0,.58,.004),.007,n=4,mat='flat',t=0xb8ac90).at()
stack('i_feather',feather)
stack('i_core',lambda k:(k.rock((0,.25,0),.24,'rock',.75,5,(1,1.1,1),.2),[k.rock((np.cos(a)*.2,.27+.08*np.sin(a*3),np.sin(a)*.2),.075,'glow',0xffb04a,i,sub=0) for i,a in enumerate(np.linspace(0,5.5,7))]))
stack('i_wisp',lambda k:(k.rock((0,.28,0),.2,'glow',0x7fe0d0,2,(1,1.25,1),.18,1),[k.rock((.24*np.cos(i*1.7),.12+.09*i,.24*np.sin(i*1.7)),.045,'glow',0xb8f5ea,i,sub=0) for i in range(5)]))
def antler(k):
    P=[(0,0),(.05,.18),(.16,.32),(.32,.42),(.42,.58)]
    for i in range(4):k.cyl((*P[i],0),(*P[i+1],0),.045-.008*i,.037-.008*i,7,'flat',cap=i in(0,3),t=0xc7a878)
    for a,b in(((.05,.18),(-.08,.36)),((.16,.32),(.1,.54)),((.32,.42),(.27,.66))):k.cyl((*a,0),(*b,0),.03,.006,6,'flat',cap=False,t=0xdcc498)
stack('i_antler',antler)
def wick(k): # beacon ember
    k.lathe([(0,0),(.16,0),(.18,.06),(.08,.1),(.07,.2),(.17,.26),(.15,.29),(0,.27)],8,'metal',0xb08a4a,False);k.rock((0,.45,0),.13,'glow',0xffb347,1,(1,1.6,1),.12,1)
stack('i_ember',wick)
def nails(k):
    for i in range(6):k.at((-.12+.05*i,.03,(i%3-1)*.1),(90,i*37,0)).cyl((0,0,0),(0,.3,0),.014,.004,5,'metal',t=0x9aa1aa).cyl((0,-.015,0),(0,.01,0),.035,n=7,mat='metal',t=0x9aa1aa).at()
stack('i_nails',nails)
def letter(k):k.at((0,.02,0),(0,12,0)).box((0,0,0),(.42,.02,.56),mat='flat',t=0xe9dcb8,ch=.003);[k.box((-.02+.01*(i%2),.014,-.18+i*.065),(.3-.05*(i%3),.004,.012),mat='flat',t=0x4a3a2a,ch=.001) for i in range(6)];k.rock((.08,.02,.2),.045,'flat',0xa82a2a,1,(1,.4,1),.05,1);k.at()
stack('i_letter',letter)
def vest(k,c,c2,met):
    m='metal' if met else 'flat'
    V=lambda u,v:((.24+.05*np.cos(v*5.5))*np.sin(-u*2*pi),.05+v*.55,(.15+.02*np.cos(v*5))*np.cos(-u*2*pi));k.grid(V,20,8,m,c)
    for s in(-1,1):k.at((s*.27,.55,0),(0,0,-s*38)).lathe([(0,.1),(.1,.07),(.14,-.02),(.12,-.05)][::-1],10,m,c2).at()
    k.at((0,.2,0),(0,0,0),(1,1,.65)).lathe([(.27,-.03),(.29,-.02),(.29,.03),(.27,.04)],18,'flat',0x4a2f20).at();k.box((0,.2,.2),(.08,.075,.02),mat='metal',t=0xb08a4a)
stack('i_arm1',lambda k:vest(k,0x9a6a42,0x7d5232,False));stack('i_arm2',lambda k:vest(k,0xa5694a,0xd07a45,False));stack('i_arm3',lambda k:vest(k,0x7d858e,0x9aa1aa,True));stack('i_arm4',lambda k:vest(k,0x9fb4c6,0xdfe9f2,True))
def cape(k,c,c2):
    V=lambda u,v:((u-.5)*(.36+.3*v),.62-v*.6,.06*np.cos(u*14)*v+.05);k.grid(V,18,6,'flat',c,True)
    for i in range(8):k.rock((-.21+.06*i,.63,.05),.06,'flat',c2,i,sub=1,jit=.1)
    k.rock((0,.6,.12),.035,'metal',0xb08a4a,1,sub=1,jit=0)
stack('i_cape',lambda k:cape(k,0x5b5a66,0xb9b6b0));stack('i_cape2',lambda k:cape(k,0x4b3426,0x8a6a4a))
def salt(k):[k.rock((x,.1,z),.13,'glow',0xdff2ff,i,(1,1.2,1),.2,0) for i,(x,z) in enumerate(((-.1,0),(.12,.06),(0,-.14)))]
stack('i_salt',salt)
stack('i_egg',lambda k:[k.at((x,.13,z),(0,0,x*60)).rock((0,0,0),.12,'flat',c,i,(1,1.3,1),0,2,False).at() for i,(x,z,c) in enumerate(((-.12,0,0xf0e6d0),(.12,.03,0xe2cfae),(0,-.12,0xf5eee0)))])
stack('i_omelet',lambda k:(k.lathe([(0,0),(.3,0),(.36,.05),(.33,.06),(0,.03)],18,'wood',1.,rep=2),k.rock((0,.07,0),.24,'flat',0xf2c84a,1,(1.1,.25,.8),.08,2,False),[k.rock((-.1+.1*i,.12,.03*(i%2)),.045,'flat',0xc79a68 if i%2 else 0x6f9a3c,i,sub=0) for i in range(4)]))
def bag(k):k.box((0,.24,0),(.46,.46,.26),mat='flat',t=0x8a5a34,ch=.09);k.box((0,.38,.06),(.48,.22,.28),mat='flat',t=0x6b4226,ch=.07);k.box((0,.14,.17),(.3,.2,.1),mat='flat',t=0x7a4a2c,ch=.04);k.cyl((-.28,.52,0),(.28,.52,0),.08,n=10,mat='flat',t=0xc9b48c);k.box((0,.3,.21),(.07,.06,.02),mat='metal',t=0xb08a4a)
stack('i_bag',bag)
