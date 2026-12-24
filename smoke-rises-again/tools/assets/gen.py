import sys,os
sys.argv=[sys.argv[0]]+sys.argv[1:]
from pack import *
import sdf
from sdf import E,C
STONE=np.array([.62,.6,.575])
HS=dict(
 shop=dict(w=6.8,d=5.2,h=2.55,rh=2.7,roof='#c9603f',wall='#f6ead2',ridge='x',door=(-1.6,'#4f7a5c'),wins=((1.3,1.15),),side=((0,1),),back=((-1.7,1),(1.7,1)),awn=(('#d9583f','#fbf0dc'),-.2,3.1,1.35),dormer=(0,),sign=(-2.95,'bag','#d9583f'),seed=2,shut='#5f8f7a'),
 smith=dict(w=6.4,d=5,h=2.5,rh=2.5,roof='#5b6472',wall='#cfc4b2',stone=True,ridge='x',door=(1.7,'#5d4a3f'),wins=((-1.3,1),),side=((0,1),),back=((0,1),),ch=(-.3,-.05),sign=(3.0,'anvil','#4a4e58'),seed=3,shut='#7a4b3a',wood='d',wcol=(1.5,1.4,1.3)),
 luo=dict(w=5.6,d=6,h=2.5,rh=3.3,roof='#8a9a4c',wall='#d9a86a',planks=True,ridge='z',door=(0,'#9a4a34'),wins=((-1.75,.9),(1.75,.9)),side=((1.2,1),(-1.3,1)),back=((0,1),),ch=(.3,-.2),porch=True,seed=4,sign=(-2.6,'saw','#c9cdd2'),shut='#b5552f'),
 clinic=dict(w=6,d=5,h=2.6,rh=2.6,roof='#4d8f8c',wall='#fbf6ea',ridge='x',door=(0,'#3f7d86'),wins=((-1.9,1),(1.9,1)),side=((0,1),),back=((-1.5,1),(1.5,1)),dormer=(-1.5,1.5),sign=(1.05,'cross','#d9483b'),seed=5,shut='#8fc4b8',ch=(-.32,-.2)),
 museum=dict(w=8.6,d=6.2,h=3.1,rh=3.2,roof='#6a5a94',wall='#efe2cf',ridge='x',door=(0,'#5a3f6b'),wins=((-2.9,1.2),(2.9,1.2)),side=((-1.4,1.1),(1.4,1.1)),back=((-2.7,1),(0,1),(2.7,1)),dormer=(-2.4,0,2.4),seed=6,shut=None,ch=(.36,-.15),sign=(-1.35,'star','#f0b740')),
 jiang=dict(w=4.8,d=4.4,h=2.2,rh=2.3,roof='#7f97a8',wall='#a9c3c9',planks=True,ridge='z',door=(0,'#d98a3d'),wins=((-1.55,.8),(1.55,.8)),side=((0,1),),back=((0,1),),ch=(-.3,-.2),porch=True,seed=7,shut='#f4efe2'),
 bai=dict(w=5.6,d=4.8,h=2.5,rh=2.8,roof='#d98aa0',wall='#fdf3e4',ridge='z',door=(0,'#7fa06a'),wins=((-1.75,1),(1.75,1)),side=((-1,1),(1.1,1)),back=((0,1),),awn=(('#f2b3c0','#fffaf0'),-2.7,2.7,1.0),seed=8,shut='#a9c98c',sign=(2.75,'flower','#e27a92')),
 qi=dict(w=4.6,d=4.4,h=2.2,rh=2.6,roof='#a2683f',wall='#c9a67a',planks=True,ridge='z',door=(-.4,'#4d6b7a'),wins=((1.35,.9),),side=((0,1),),back=((0,1),),ch=(.3,-.2),seed=9,shut='#e0a53a',wood='d',wcol=(1.5,1.35,1.2)),
 post=dict(w=5.8,d=4.8,h=2.6,rh=2.4,roof='#3f7357',wall='#f3dfb4',ridge='x',door=(1.2,'#b5452f'),wins=((-1.2,1.1),),side=((0,1),),back=((-1.4,1),(1.4,1)),awn=(('#3f7357','#f6ead2'),-2.5,.1,1.1),seed=10,shut='#3f7357',sign=(2.6,'letter','#c43c2e'),ch=(-.32,-.2)),
 school=dict(w=8.2,d=5.4,h=2.8,rh=3.0,roof='#b5463a',wall='#f7e9c8',ridge='x',door=(0,'#3f6a8a'),wins=((-3.05,1),(-1.75,1),(1.75,1),(3.05,1)),side=((-1.2,1),(1.2,1)),back=((-2.6,1),(0,1),(2.6,1)),seed=11,shut=None,ch=(.38,-.2),sign=(-1.0,'book','#3f6a8a')))
def tower_roof(m,c,r,h,col,g,rows=8,ruin=False,z0=.0):
    for i in range(rows):
        t=i/rows;a0=r*t**.8;y=c[1]+h*(1-t);n=max(6,round(2*math.pi*(a0+r*.12)/.42));t1=(i+1.3)/rows;a1=r*t1**.8;y1=c[1]+h*(1-t1)
        for k in range(n):
            an=(k+.5*(i%2))/n*2*math.pi;D=np.array([math.sin(an),0,math.cos(an)]);X=np.array([math.cos(an),0,-math.sin(an)]);p0=np.array(c)*[1,0,1]+D*a0+[0,y,0];p1=np.array(c)*[1,0,1]+D*a1+[0,y1,0];Y=p1-p0;L=np.linalg.norm(Y);Y/=L;Z=np.cross(Y,X);Z=Z if Z[1]>0 else -Z
            shingle(m,p0+Z*.06,X,Y-Z*.1,Z,2*math.pi*(a0*.4+a1*.6)/n*1.02,L*1.05,.07,H(col)*g.uniform(.86,1.12))
def job_houses1():houses(list(HS)[:3])
def job_houses2():houses(list(HS)[3:5])
def job_houses3():houses(list(HS)[5:8])
def job_houses4():houses(list(HS)[8:])
def houses(names):
    for n in names:
        for r in ((False,True) if n not in('shop','jiang') else (False,)):
            m,mt=house(**HS[n],ruin=r)
            g=random.Random(9)
            if n=='smith' and not r:
                for x,z in((-3.4,2.2),(-6.0,2.2),(-6.0,-1.6),(-3.4,-1.6)):beam(m,(x,0,z),(x,2.6,z),.24,.24,'d',(1.5,1.4,1.3),.04)
                for s in(-1,1):
                    for i in range(5):
                        for k in range(7):Y=np.array([0,-.42,s*.9]);Z=np.array([0,.9,s*.42]);shingle(m,np.array([-6.25+k*.47,3.55,.3])+Y*(.48*i)+Z*.05,np.array([1.,0,0]),Y-Z*.1,Z,.47,.62,.075,H('#5b6472')*g.uniform(.86,1.12))
                for y in range(6):
                    for q in range(7):
                        a=q/7*2*math.pi;R=1.0-.09*y
                        if y<3 and abs(((a-math.pi/2+math.pi)%(2*math.pi))-math.pi)<.5:continue
                        box(m,(-4.8+R*math.cos(a),.2+y*.38,-.5+R*math.sin(a)),(.42,.37,.85),ry(-a),'white',STONE*g.uniform(.75,1.05),.08)
                ball(m,(-4.8,.35,-.1),(.6,.25,.6),(1,.5,.16),10,kind=GLOW);cyl(m,(-4.8,2.3,-.5),(-4.8,4.6,-.5),.34,.26,9,col=STONE*.85);mt['forge']=[-4.8,.6,.4];mt['smoke2']=[-4.8,4.7,-.5]
            if n=='school' and not r:
                y=2.8+.42+3.0
                for a in(-1,1):
                    for b in(-1,1):beam(m,(a*.45,y-.6,b*.45),(a*.45,y+1.1,b*.45),.14,.14,'l')
                tower_roof(m,(0,y+1.0,0),.95,.95,'#b5463a',g,5);cyl(m,(0,y+.35,0),(0,y+.75,0),.3,.14,12,col=H('#d9a83a'));ball(m,(0,y+.33,0),.07,H('#8a6a2a'),7)
            if n=='museum' and not r:
                for x in(-1.25,1.25):cyl(m,(x,.3,3.9),(x,2.9,3.9),.2,.17,12,col=(.93,.9,.84))
                box(m,(0,3.05,3.6),(3.2,.28,1.3),mat='l');
                for i in range(4):
                    for k in range(7):Y=np.array([0,-.35,.94]);Z=np.array([0,.94,.35]);shingle(m,np.array([-1.55+k*.52,3.75,3.0])+Y*(.38*i)+Z*.05,np.array([1.,0,0]),Y-Z*.1,Z,.51,.5,.075,H('#6a5a94')*g.uniform(.86,1.12))
            put(n+('_r' if r else ''),m,True,mt)
def job_misc():
    g=random.Random(4)
    # barn + coop
    for n,o in dict(barn=dict(w=7,d=8,h=3.1,rh=3.6,roof='#7d6b62',wall='#c2503a',planks=True,ridge='z',door=(-9,'#8c4a35'),wins=(),side=((-2,1),(2,1)),back=(),ch=None,seed=21,shut=None),coop=dict(w=4.2,d=3.6,h=1.7,rh=2.0,roof='#c98a3d',wall='#e8c27a',planks=True,ridge='x',door=(-9,'#8c4a35'),wins=(),side=((0,.7),),back=(),ch=None,seed=22,shut=None)).items():
        o=dict(o);m0,_=house(**{**o,'door':(0,'#8c4a35'),'round_door':False});m=m0;z=o['d']/2
        if n=='barn':
            for s in(-1,1):
                for i in range(5):box(m,(s*(.17+i*.3),1.55,z+.16),(.29,2.5,.09),mat='l',col=np.array(H('#c2503a'))*1.25*g.uniform(.9,1.1),b=.02)
                for a,b in(((s*.05,.4),(s*1.5,.4)),((s*.05,2.75),(s*1.5,2.75)),((s*.05,.4),(s*1.5,2.75)),((s*.05,2.75),(s*1.5,.4))):beam(m,(a[0],a[1],z+.24),(b[0],b[1],z+.24),.14,.06,'l',(1.35,1.3,1.2))
        else:
            box(m,(1.25,.9,z+.1),(.62,.8,.06),col=(.16,.12,.1),b=.02);box(m,(1.25,.32,z+.65),(.6,.07,1.25),rx(.42),'l');[box(m,(1.25,.16+.14*i,z+1.02-.27*i),(.6,.05,.07),rx(.42),'l') for i in range(4)]
        put(n,m,True)
    # windmill tower + blades
    m=M()
    for y in range(4):
        R=1.95-.12*y;k=14
        for i in range(k):a=(i+.5*(y%2))/k*6.283;box(m,(R*math.sin(a),.22+y*.42,R*math.cos(a)),(.86,.43,.4),ry(a),'white',STONE*g.uniform(.8,1.1),.08)
    cyl(m,(0,0,0),(0,1.8,0),1.75,1.5,16,col=STONE*.7);cyl(m,(0,1.7,0),(0,5.6,0),1.62,1.15,16,mat='Plaster',col=np.array(H('#f6ead2'))*1.32,uvs=(3,.3))
    for i in range(6):a=i/6*6.283+.52;beam(m,(1.62*math.sin(a),1.7,1.62*math.cos(a)),(1.17*math.sin(a),5.6,1.17*math.cos(a)),.17,.14,'l')
    for y,r in((3.6,1.42),(5.55,1.2)):
        for i in range(16):a=i/16*6.283;box(m,(r*math.sin(a),y,r*math.cos(a)),(2*math.pi*r/16*1.05,.18,.14),ry(a),'l',b=.03)
    tower_roof(m,(0,5.55,0),1.75,2.2,'#c9603f',g,9);
    for i in range(5):box(m,(-.42+i*.21,1.05,1.98),(.2,1.75,.1),mat='l',col=np.array(H('#4f7a5c'))*1.4*g.uniform(.9,1.1),b=.02)
    for a in(-1,1):box(m,(a*.6,1.0,1.98),(.16,1.95,.2),mat='l',b=.03)
    box(m,(0,2.02,1.98),(1.4,.18,.24),mat='l',b=.03);box(m,(0,.12,2.4),(1.5,.24,.7),col=STONE)
    for a in(1.2,-1.2,3.14):p=np.array([1.38*math.sin(a),3.2,1.38*math.cos(a)]);box(m,p,(.55,.7,.12),ry(a),kind=GLASS,b=.02);[box(m,p+np.array([0,q*.4,0]),(.75,.1,.2),ry(a),'l') for q in(-1,1)]
    cyl(m,(0,5.5,.6),(0,5.5,1.75),.14,n=8,mat='WoodTrim');put('mill',m,True,dict(hub=[0,5.5,1.8]))
    m=M();ball(m,(0,0,0),.2,(.55,.4,.3),8)
    for i in range(4):
        R=rz(i*math.pi/2);q=M();beam(q,(0,.1,0),(0,3.3,0),.13,.13,'l');[beam(q,(-.05,.7+k*.42,.03),(.85,.7+k*.42,.03),.05,.05,'l') for k in range(7)];beam(q,(.84,.68,.03),(.84,3.25,.03),.05,.05,'l');poly(q,[(.08,.72,.0),(.82,.72,.0),(.82,3.2,.0),(.08,3.2,.0)],(0,0,1),'white',(.98,.93,.8),two=True);m.merge(q,R)
    put('mill_b',m,False)
    # lighthouse
    m=M();
    for i in range(12):a=i/12*6.283;ball(m,(1.9*math.sin(a),.2,1.9*math.cos(a)),(.7,.6,.7),STONE*g.uniform(.65,.95),8,jit=.12,rng=g)
    y=.3;R=1.45
    for i in range(7):cyl(m,(0,y,0),(0,y+1.05,0),R,R-.09,18,col=H('#f7f1e4') if i%2==0 else H('#cf4a3c'),cap=False);y+=1.05;R-=.09
    cyl(m,(0,y,0),(0,y+.22,0),1.15,1.15,18,col=(.32,.3,.34))
    for i in range(12):a=i/12*6.283;beam(m,(1.08*math.sin(a),y+.2,1.08*math.cos(a)),(1.08*math.sin(a),y+.75,1.08*math.cos(a)),.05,.05,'white',(.32,.3,.34))
    for i in range(12):a,b=i/12*6.283,(i+1)/12*6.283;beam(m,(1.08*math.sin(a),y+.75,1.08*math.cos(a)),(1.08*math.sin(b),y+.75,1.08*math.cos(b)),.05,.05,'white',(.32,.3,.34))
    cyl(m,(0,y+.2,0),(0,y+1.25,0),.6,.6,12,col=(1,.9,.6),kind=GLOW);tower_roof(m,(0,y+1.2,0),.95,.9,'#cf4a3c',g,5)
    for i in range(5):box(m,(-.36+i*.18,1.0,1.42),(.17,1.5,.1),mat='l',col=np.array(H('#3f6a8a'))*1.4,b=.02)
    box(m,(0,1.85,1.4),(1.2,.18,.24),col=STONE);put('lighthouse',m,True,dict(lamp=[0,y+.8,0]))
    # well
    m=M()
    for y in range(3):
        for i in range(10):a=(i+.5*(y%2))/10*6.283;box(m,(.72*math.sin(a),.16+y*.28,.72*math.cos(a)),(.47,.28,.3),ry(a),'white',STONE*g.uniform(.78,1.1),.07)
    cyl(m,(0,.0,0),(0,.62,0),.6,n=14,col=(.2,.38,.48))
    for s in(-1,1):beam(m,(s*.78,.2,0),(s*.78,2.0,0),.15,.15,'l')
    beam(m,(-.8,1.6,0),(.8,1.6,0),.11,.11,'d');cyl(m,(0,1.55,0),(0,1.0,0),.02,n=5,col=(.8,.7,.5));cyl(m,(0,.75,0),(0,1.02,0),.14,.18,9,mat='WoodTrim')
    for s in(-1,1):
        for r in range(3):
            for k in range(5):Y=np.array([0,-.62,s*.78]);Z=np.array([0,.78,s*.62]);shingle(m,np.array([-.95+k*.475,2.45,0])+Y*(.36*r)+Z*.04,np.array([1.,0,0]),Y-Z*.1,Z,.46,.48,.07,H('#4f8fa8')*g.uniform(.86,1.12))
    put('well',m,True)
    # fences, gate, signs
    m=M()
    for x in(-.5,.5):beam(m,(x,0,0),(x,.82,0),.14,.14,'l',b_:=(1,1,1),.04)
    for y in(.32,.62):beam(m,(-.5,y,.0),(.5,y+.02,.0),.1,.07,'l')
    put('fence',m,True,aod=.3)
    m=M();beam(m,(0,0,0),(0,.82,0),.14,.14,'l',bv=.04);put('fencepost',m,True,aod=.3)
    m=M()
    for x in(-.5,-.17,.17,.5):box(m,(x*1.0,.4,0),(.3,.8+.06*math.cos(x*9),.07),mat='white',col=(.96,.94,.88),b=.03)
    for y in(.22,.6):box(m,(0,y,-.05),(1.0,.09,.05),mat='white',col=(.9,.88,.82),b=.02)
    put('fence_w',m,True,aod=.3)
    m=M()
    for i in range(4):
        x=-.5
        while x<.5:q=min(g.uniform(.24,.4),.5-x+.02);box(m,(x+q/2,.1+i*.19,0),(q*.98,.2,.3),ry(g.uniform(-.06,.06)),'white',STONE*g.uniform(.78,1.1),.05);x+=q
    put('fence_s',m,True,aod=.3)
    m=M();beam(m,(0,0,0),(0,1.5,0),.13,.13,'l');box(m,(0,1.25,.08),(1.1,.5,.09),rz(.03),'l',(1.15,1.1,1),.03);put('sign',m,True,aod=.4)
    m=M()   # notice board
    for x in(-.95,.95):beam(m,(x,0,0),(x,2.1,0),.17,.17,'l')
    box(m,(0,1.25,0),(1.9,1.15,.1),mat='d',col=(1.4,1.3,1.2));[box(m,(-.62+i*.42,1.3+.12*(i%2),.08),(.34,.44,.02),rz(g.uniform(-.12,.12)),'white',H(c),.005) for i,c in enumerate(('#fff6de','#f7dfe0','#e4efd8','#fff6de'))]
    for s in(-1,1):
        for k in range(5):Y=np.array([0,-.5,s*.86]);Z=np.array([0,.86,s*.5]);shingle(m,np.array([-.98+k*.49,2.42,0])+Y*.02+Z*.04,np.array([1.,0,0]),Y-Z*.1,Z,.48,.52,.07,H('#c9603f')*g.uniform(.86,1.12))
    put('board',m,True,aod=.4)
    m=M();beam(m,(0,0,0),(0,2.3,0),.11,.11,'d',(1.5,1.4,1.3));beam(m,(0,2.2,0),(.5,2.2,0),.07,.07,'d',(1.5,1.4,1.3));cyl(m,(.45,2.17,0),(.45,2.05,0),.01,n=4,col=(.2,.2,.2));ball(m,(.45,1.85,0),(.19,.2,.19),H('#ffb45a'),10,kind=GLOW);[cyl(m,(.45,y,0),(.45,y+.05,0),.1,n=8,col=(.35,.2,.15)) for y in(1.63,2.02)];put('lamp',m,True,dict(lamp=[.45,1.85,0]),aod=.4)
    # string lantern (festival)
    m=M();ball(m,(0,0,0),(.2,.21,.2),H('#e8452f'),10,kind=GLOW);[cyl(m,(0,y,0),(0,y+.04,0),.09,n=8,col=(.85,.65,.25)) for y in(-.22,.18)];cyl(m,(0,-.42,0),(0,-.2,0),.025,.01,n=5,col=(.9,.3,.2));put('redlantern',m,False)
    # mailbox, bin, scarecrow, sprinkler, beehive, jar, keg, furnace, press, loom, dock, bridge, minecart, ladder, elevator, statue
    m=M();beam(m,(0,0,0),(0,.8,0),.12,.12,'l');box(m,(0,1.0,0),(.34,.3,.5),col=H('#c8493a'),b=.06);cyl(m,(0,1.13,-.25),(0,1.13,.25),.17,n=12,col=H('#c8493a'));box(m,(.2,1.12,.05),(.03,.26,.06),col=H('#f0c040'),b=.01);put('mailbox',m,True,aod=.3)
    m=M()
    for i in range(5):
        for z in(-.42,.42):box(m,(-.6+i*.3,.4,z),(.29,.75,.08),mat='l',col=np.array([1,1,1])*g.uniform(.9,1.1),b=.02)
    for i in range(3):
        for x in(-.76,.76):box(m,(x,.4,-.28+i*.28),(.08,.75,.27),mat='l',col=np.array([1,1,1])*g.uniform(.9,1.1),b=.02)
    for y in(.15,.68):[box(m,(0,y,z),(1.64,.1,.05),mat='d',col=(1.4,1.3,1.2),b=.02) for z in(-.48,.48)]
    box(m,(0,.8,0),(1.7,.09,1.05),mat='l',col=(1.1,1.05,1),b=.03);box(m,(0,.86,0),(.4,.05,.12),mat='d');put('bin',m,True,aod=.3)
    m=M();beam(m,(0,0,0),(0,1.55,0),.09,.09,'l');beam(m,(-.62,1.05,0),(.62,1.05,0),.07,.07,'l');cyl(m,(0,.5,0),(0,1.18,0),.27,.17,9,col=H('#4f7a9a'));[cyl(m,(s*.14,1.05,0),(s*.56,1.03,0),.1,.12,8,col=H('#4f7a9a')) for s in(-1,1)];[ball(m,(s*.62,1.03,0),.09,H('#e8c76a'),6) for s in(-1,1)];ball(m,(0,1.42,0),(.2,.21,.2),H('#f0d79a'),11);cyl(m,(0,1.52,0),(0,1.56,0),.4,.38,14,col=H('#c9953f'));cyl(m,(0,1.55,0),(0,1.82,0),.21,.1,12,col=H('#c9953f'));[ball(m,(s*.075,1.44,.18),.025,(.15,.1,.1),6) for s in(-1,1)];box(m,(0,1.34,.19),(.13,.015,.02),col=(.4,.15,.1),b=.004);box(m,(.09,.75,.23),(.16,.16,.03),rz(.2),col=H('#e2a93d'),b=.01);put('scarecrow',m,True,aod=.3)
    for n,c in(('sprink1','#c9793f'),('sprink2','#b9c2cc'),('sprink3','#eebf45')):
        m=M();cyl(m,(0,0,0),(0,.1,0),.2,.16,10,col=H(c)*.8);cyl(m,(0,.1,0),(0,.34,0),.05,n=8,col=H(c));ball(m,(0,.38,0),(.12,.08,.12),H(c)*1.1,9);[beam(m,(0,.36,0),(.2*math.cos(a),.42,.2*math.sin(a)),.04,.04,'white',H(c)) for a in(0,2.09,4.19)];put(n,m,True,aod=.25)
    m=M()
    for y in range(3):box(m,(0,.35+y*.26,0),(.62,.25,.52),mat='white',col=H(('#f2d9a0','#ecc98a','#f2d9a0')[y]),b=.04)
    box(m,(0,1.1,0),(.74,.09,.64),mat='l',b=.03);box(m,(0,.3,.27),(.24,.05,.03),col=(.2,.15,.1),b=.01);[beam(m,(x,0,z),(x,.26,z),.08,.08,'d') for x in(-.24,.24) for z in(-.18,.18)];put('hive',m,True,aod=.3)
    m=M();cyl(m,(0,0,0),(0,.12,0),.24,.33,12,col=H('#8a5a3c'));cyl(m,(0,.12,0),(0,.48,0),.33,.33,12,col=H('#9a6646'));cyl(m,(0,.48,0),(0,.6,0),.33,.22,12,col=H('#8a5a3c'));cyl(m,(0,.6,0),(0,.68,0),.26,.24,12,col=H('#d9c39a'));box(m,(0,.34,.33),(.2,.2,.02),rz(.78),col=H('#d9483b'),b=.005);put('jar',m,True,aod=.3)
    m=M();cyl(m,(0,.42,-.38),(0,.42,.38),.34,.34,14,mat='WoodTrim',uvs=(1,1));[cyl(m,(0,.42,z-.03),(0,.42,z+.03),.36,.36,14,col=(.36,.35,.38)) for z in(-.28,0,.28)];[beam(m,(-.32,.07,z),(.32,.07,z),.12,.1,'d',(1.4,1.3,1.2)) for z in(-.25,.25)];cyl(m,(0,.3,.38),(0,.3,.52),.03,n=6,col=H('#d9a83a'));put('keg',m,True,aod=.3)
    m=M()
    for y in range(4):
        for i in range(8):
            a=(i+.5*(y%2))/8*6.283;R=.42-.03*y
            if y in(0,1) and math.cos(a)>.75:continue
            box(m,(R*math.sin(a),.16+y*.28,R*math.cos(a)),(.36,.27,.24),ry(a),'white',STONE*g.uniform(.72,1.02),.05)
    ball(m,(0,.22,.12),(.24,.16,.22),(1,.5,.15),9,kind=GLOW);cyl(m,(0,1.1,0),(0,1.5,0),.17,.14,8,col=STONE*.7);put('furnace',m,True,dict(smoke2=[0,1.55,0]),aod=.3)
    m=M();[beam(m,(s*.32,0,0),(s*.32,1.05,0),.1,.12,'l') for s in(-1,1)];beam(m,(-.36,1.02,0),(.36,1.02,0),.12,.14,'l');cyl(m,(0,.62,0),(0,1.2,0),.04,n=8,col=(.6,.6,.64));cyl(m,(0,.52,0),(0,.62,0),.24,.24,12,mat='WoodTrim');cyl(m,(0,.24,0),(0,.5,0),.23,.23,14,col=H('#f3cf62'));box(m,(0,.16,0),(.78,.12,.58),mat='l',b=.03);beam(m,(-.22,1.22,0),(.22,1.22,0),.05,.05,'d');put('press',m,True,aod=.3)
    m=M();[beam(m,(s*.42,0,-.2),(s*.42,1.3,-.2),.09,.09,'l') for s in(-1,1)];[beam(m,(s*.42,0,.35),(s*.42,.62,.35),.09,.09,'l') for s in(-1,1)];[beam(m,(s*.42,.58,-.2),(s*.42,.58,.38),.08,.08,'l') for s in(-1,1)];beam(m,(-.42,1.25,-.2),(.42,1.25,-.2),.1,.1,'d');beam(m,(-.42,.6,.36),(.42,.6,.36),.1,.1,'d');[poly(m,[(-.34+i*.085,.62,.34),(-.27+i*.085,.62,.34),(-.27+i*.085,1.22,-.18),(-.34+i*.085,1.22,-.18)],(0,.6,.8),'white',H('#4a6d9a' if i%2 else '#f3ead6'),two=True) for i in range(8)];put('loom',m,True,aod=.3)
    # dock 2x1 module, bridge 3 wide x 8 long arched
    m=M();[box(m,(-1+.17+i*.333,-.06,0),(.32,.1,1.02),mat='l',col=np.array([1,1,1])*g.uniform(.86,1.08),b=.02) for i in range(6)];put('dock',m,False)
    m=M();cyl(m,(0,-1.6,0),(0,.35,0),.13,.12,9,mat='WoodTrim');cyl(m,(0,.22,0),(0,.3,0),.15,n=9,col=(.75,.66,.48));put('dockpost',m,False)
    m=M();n=22
    for i in range(n):
        t=(i+.5)/n;x=-4+8*t;y=.75*math.sin(math.pi*t);a=math.atan2(.75*math.pi*math.cos(math.pi*t),8);box(m,(x,y,0),(8/n*.97,.12,2.7),rz(a),'l',np.array([1,1,1])*g.uniform(.86,1.1),.025)
    for s in(-1,1):
        pts=[(-4+8*t,.75*math.sin(math.pi*t),s*1.32) for t in np.linspace(0,1,9)]
        for i in range(9):p=np.array(pts[i]);beam(m,p-(0,.15,0),p+(0,.92,0),.15,.15,'l',(.95,.9,.9),.035);ball(m,p+(0,.95,0),.1,H('#b5764a'),7)
        for i in range(8):
            for h in(.45,.82):beam(m,np.array(pts[i])+(0,h,0),np.array(pts[i+1])+(0,h,0),.09,.09,'l',(.95,.9,.9))
            beam(m,np.array(pts[i])-(0,.16,0),np.array(pts[i+1])-(0,.16,0),.2,.2,'d',(1.3,1.2,1.1))
    put('bridge',m,True)
    # mine entrance, ladder, cart, rail
    m=M();
    for s in(-1,1):beam(m,(s*1.1,0,0),(s*1.0,2.3,0),.32,.32,'l',(.9,.85,.8),.05);
    beam(m,(-1.5,2.4,0),(1.5,2.4,0),.36,.36,'l',(.9,.85,.8),.05);box(m,(0,1.15,-.35),(2.0,2.4,.3),col=(.06,.05,.07),b=.01);
    for i in range(26):
        a=math.pi*(i/25);r=g.uniform(1.75,2.5);ball(m,(r*1.05*math.cos(a),r*1.15*math.sin(a)-.1,-.5+g.uniform(-.4,.15)),(g.uniform(.5,.95),g.uniform(.5,.9),g.uniform(.5,.8)),STONE*g.uniform(.72,1.0),7,jit=.16,rng=g,mat='white')
    ball(m,(.0,2.05,.28),(.13,.16,.13),(1,.75,.35),8,kind=GLOW);put('mine',m,True)
    m=M();[beam(m,(s*.25,0,0),(s*.25,1.1,-.12),.08,.08,'l') for s in(-1,1)];[beam(m,(-.25,.2+.25*i,-.02*i),(.25,.2+.25*i,-.02*i),.06,.06,'l') for i in range(4)];cyl(m,(0,.02,0),(0,.05,0),.55,n=14,col=(.08,.07,.09));[box(m,(.58*math.cos(a),.06,.58*math.sin(a)),(.26,.16,.26),ry(a),col=STONE*g.uniform(.6,.9),b=.05) for a in np.linspace(0,6.283,13)[:-1]];put('ladder',m,True,aod=.3)
    m=M();box(m,(0,.52,0),(.72,.5,.98),mat='l',b=.04);[box(m,(0,y,0),(.78,.07,1.04),col=(.36,.35,.38),b=.02) for y in(.3,.72)];[cyl(m,(s*.4,.17,z),(s*.3,.17,z),.17,n=12,col=(.3,.3,.33)) for s in(-1,1) for z in(-.3,.3)];[ball(m,(g.uniform(-.2,.2),.78,g.uniform(-.3,.3)),.17,STONE*g.uniform(.6,.9),6,jit=.2,rng=g) for i in range(5)];put('cart',m,True,aod=.3)
    # goose statue fountain (town centre)
    m=M();[box(m,(1.75*math.sin(a),.25,1.75*math.cos(a)),(.98,.5,.42),ry(a),col=STONE*g.uniform(.95,1.15),b=.07) for a in np.linspace(0,6.283,13)[:-1]];cyl(m,(0,.02,0),(0,.34,0),1.6,n=20,col=(.35,.62,.72));cyl(m,(0,.1,0),(0,1.1,0),.5,.36,12,col=STONE*1.1);cyl(m,(0,1.05,0),(0,1.2,0),.62,.62,14,col=STONE*1.15)
    an=np.load('pk/sdfanim.npy',allow_pickle=True).item()
    for k in('goose.body','goose.wingL','goose.wingR'):
        q=an[k];t=M();t.add((q['v']+q['pivot'])*1.7,q['n'],np.zeros((len(q['v']),2)),q['f'],'white',STONE*1.25);R=rx(-.35);m.merge(t,R,(0,1.75,0))
    cyl(m,(0,1.2,0),(0,1.7,0),.09,n=8,col=STONE);pass
    # campfire, haystack, picnic, snowman, xmas etc
    m=M();[ball(m,(.42*math.cos(a),.08,.42*math.sin(a)),.13,STONE*g.uniform(.7,1),7,jit=.1,rng=g) for a in np.linspace(0,6.283,10)[:-1]];[cyl(m,(.28*math.cos(a),.05,.28*math.sin(a)),(-.05*math.cos(a),.36,-.05*math.sin(a)),.06,n=7,mat='WoodTrim') for a in(0,1.57,3.14,4.71)];put('campfire',m,True,aod=.3)
    m=M();cyl(m,(0,0,0),(0,.75,0),.8,.72,16,col=H('#e3b85a'));ball(m,(0,.72,0),(.74,.35,.74),H('#ebc468'),14);put('hay',m,True,aod=.4)
    m=M();ball(m,(0,.42,0),.46,(.97,.98,1),14);ball(m,(0,1.05,0),.33,(.97,.98,1),12);ball(m,(0,1.5,0),.24,(.97,.98,1),12);[ball(m,(s*.09,1.55,.21),.028,(.1,.1,.1),6) for s in(-1,1)];cyl(m,(0,1.48,.22),(0,1.46,.45),.04,.005,7,col=(1,.5,.15));cyl(m,(0,1.68,0),(0,1.71,0),.33,n=12,col=(.7,.2,.18));cyl(m,(0,1.7,0),(0,1.95,0),.2,.19,12,col=(.7,.2,.18));put('snowman',m,True,aod=.3)
    m=M();cyl(m,(0,0,0),(0,.34,0),.42,.4,11,mat='Bark_NormalTree',cap=False,uvs=(2,.5));cyl(m,(0,.33,0),(0,.345,0),.4,n=11,col=H('#e0b98a'));put('stump',m,True,aod=.3)
    m=M();cyl(m,(-.9,.22,0),(.9,.22,0),.24,.22,10,mat='Bark_NormalTree',uvs=(1.5,.5),cap=False);[cyl(m,(s*.9,.22,0),(s*.905,.22,0),.22,n=10,col=H('#e0b98a')) for s in(-1,1)];put('log',m,True,aod=.3)
    # mine rocks with ore
    for n,c in(('ore_cu','#d9713a'),('ore_fe','#a8b8cc'),('ore_au','#f2c23a'),('ore_co','#24222a'),('ore_am','#9a52d9'),('ore_ja','#3fae6a'),('ore_ru','#d93650'),('ore_no',None)):
        q=random.Random(7);m=M();ball(m,(0,.3,0),(.42,.4,.4),STONE*.86,9,jit=.14,rng=q);ball(m,(.26,.18,.12),(.24,.22,.22),STONE*.78,7,jit=.14,rng=q)
        if c:
            for i in range(9):
                a=q.uniform(0,6.28);b=q.uniform(.2,1.25);d=np.array([math.cos(a)*math.cos(b),math.sin(b),math.sin(a)*math.cos(b)]);p=np.array([0,.3,0])+d*np.array([.42,.4,.4])*.92;box(m,p,(.17,.17,.17),ry(a)@rx(q.uniform(0,3)),'white',H(c)*q.uniform(.95,1.25),.03,kind=0)
        put(n,m,True,aod=.3)
    m=M();[cyl(m,(q*.12,0,(q%2)*.1),(q*.17,.35+.14*(q%3),(q%2)*.14),.07,.0,6,col=H('#8fd6e8')*g.uniform(.85,1.1),kind=GLOW) for q in(-2,-1,0,1,2)];put('crystal',m,False)
def decim(m,n):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    a=m.arr();P=a['p'];key=np.unique(np.round(P*2e4).astype(np.int64),axis=0,return_inverse=True)[1].ravel();F=key[a['f']];K=key.max()+1
    g=coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(K,K));_,lb=connected_components(g,False);fl=lb[F[:,0]];ids,ct=np.unique(fl,return_counts=True);r=M()
    ar=np.array([np.linalg.norm(np.cross(P[a['f'][fl==c]][:,1]-P[a['f'][fl==c]][:,0],P[a['f'][fl==c]][:,2]-P[a['f'][fl==c]][:,0]),axis=1).sum()**.62 for c in ids]);ar/=ar.sum()
    for c,k,w in zip(ids,ct,ar):
        f=a['f'][fl==c];u,inv=np.unique(f,return_inverse=True);f=inv.reshape(-1,3);v=P[u];clear();me=bpy.data.meshes.new('t');me.from_pydata([tuple(x) for x in v],[],[tuple(int(i) for i in q) for q in f])
        import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);b.to_mesh(me);b.free()
        o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,max(36,n*w)/len(me.polygons));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
        kd=kdtree.KDTree(len(v));[kd.insert(Vector(x),i) for i,x in enumerate(v)];kd.balance();vp=np.array([x.co for x in e.vertices]);ix=u[np.array([kd.find(Vector(x))[1] for x in vp])]
        r.add(vp,a['n'][ix],a['u'][ix],np.array([t.vertices for t in e.loop_triangles]),'white',a['c'][ix],a['k'][ix])
    return r
def job_animals():
    an=np.load('pk/sdfanim.npy',allow_pickle=True).item();T={'body':1000,'head':1700,'tail':160,'eyes':150}
    for k,q in an.items():
        p=k.split('.')[1];m=M();m.add(q['v'],q['n'],np.zeros((len(q['v']),2)),q['f'],'white',q['c'],GLOW if p=='eyes' else 0);t=T.get(p,130);put(k,decim(m,t),False,dict(pivot=[float(x) for x in q['pivot']]))
CP={}
def sd(P,paint=(),n=26,t=300):
    q=sdf.mesh(P,paint,n);m=M();m.add(q['v'],q['n'],np.zeros((len(q['v']),2)),q['f'],'white',q['c'],0);return decim(m,t)
def job_crops():
    CR='../dl/sf/crops.glb'
    def part(n,up=True):
        if n not in CP:
            m=load(CR,flt='^'+re.escape(n)+'_Plants',kind=CROP);p=np.concatenate(m.p);lo,hi=p.min(0),p.max(0);CP[n]=M().merge(m,np.eye(3),(-(lo[0]+hi[0])/2,-lo[1],-(lo[2]+hi[2])/2))
        return CP[n]
    FR='../dl/sf/fruits.glb'
    def fruit(n,h):return fit(load(FR,flt=n),h=h)
    def rad(m,leaf,n,sc,tilt,r=.03,y=0,col=None,g=random.Random(1),off=0):
        for i in range(n):
            a=off+i/n*6.283+g.uniform(-.25,.25);R=ry(a)@rx(tilt+g.uniform(-.12,.12));m.merge(leaf,R,(math.sin(a)*r,y,math.cos(a)*r),sc*g.uniform(.85,1.12),col=np.array(col if col else (1,1,1))*g.uniform(.9,1.1))
    G='#5c9a3a'
    def stem(m,h,r=.022,col='#5f9340',x=0,z=0,lean=0):cyl(m,(x,0,z),(x+lean,h,z),r,r*.7,6,col=H(col),kind=CROP)
    def sprout(col=None):
        m=M();lf=part('Peas_singleLeaf');stem(m,.1,.014);[m.merge(lf,ry(a)@rx(.95),(0,.09,0),.36,col=col) for a in(0,3.14)];return m
    def save_(n,s,m):put(f'c_{n}{s}',m,False,sway=lambda a:np.clip(a['p'][:,1]*1.1,0,1)*(a['k']==CROP)*.9+np.clip(a['p'][:,1]*.8,0,1)*(a['k']!=CROP)*.6)
    for n in('sprout',):save_(n,'',sprout())
    def root(n,leaf,k,sc,tilt,top,col=None):
        for s,f in((2,.55),(3,.82),(4,1.)):
            m=M();rad(m,part(leaf),max(4,round(k*(.6+.4*f))),sc*f,tilt,col=col,g=random.Random(s),r=.04)
            if s==4 and top:m.merge(top(),t=(0,0,0))
            save_(n,s,m)
    def topball(c,r,y):
        def F():m=M();ball(m,(0,y,0),r,H(c),10);return m
        return F
    root('potato','Potato_leaf',7,.62,.55,lambda:M().merge(part('Potato_low'),ry(.4),(.13,-.03,.12),.85).merge(part('Potato_low'),ry(1.9),(-.15,-.04,.05),.8))
    root('carrot','Carrot_leaf',7,.62,.38,lambda:M().merge(part('Carrot_low'),t=(0,-.42,0),sc=.95))
    root('radish','Pumpkin_leaf',7,.62,.45,lambda:sd([C((0,-.1,0),(0,.13,0),.1,.105,'#fbf8ee'),E((0,.2,0),(.07,.05,.07),'#b9d48a',.05)]),(1.1,1.12,.9))
    root('sweetp','Tomato_leaf',8,.55,.95,lambda:sd([E((.12,.02,.1),(.17,.075,.085),'#a64a86',rot=(0,.6,.1))]).merge(sd([E((-.14,.01,.0),(.15,.07,.07),'#a64a86',rot=(0,-.5,0))])),(.95,.85,1.05))
    root('onion','Onion_leaf',9,.62,.22,lambda:sd([C((0,-.05,0),(0,.16,0),.045,.035,'#f4f3e4')]),(1.05,1.1,1.0))
    def head(n,leaf,k,sc,tilts,core,col):
        for s,f in((2,.5),(3,.78),(4,1.)):
            m=M()
            for j,t in enumerate(tilts):rad(m,part(leaf),k,sc*f*(1-.12*j),t,r=.05*f,g=random.Random(s+j),col=[c*(1+.1*j) for c in col],off=j*.4)
            if core and s>=3:m.merge(core(),sc=.55 if s==3 else 1)
            save_(n,s,m)
    head('bokchoy','Pumpkin_leaf',6,.68,(.7,.42,.15),lambda:sd([C((0,0,0),(0,.2,0),.12,.07,'#eef3dc')]),(1.0,1.05,.95))
    head('cabbage','Pumpkin_leaf',7,.72,(1.05,.72,.42),lambda:sd([E((0,.24,0),(.17,.26,.17),'#dcebaa')],[((0,.02,0),(.2,.2,.2),'#fbf9ea',.6)]),(1.25,1.2,1.0))
    head('spinach','Peas_singleLeaf',9,.95,(.85,.5,.2),None,(.85,.95,.85))
    def bush(n,h,leafsc,fr,pos,col=None,stake=False,regrow=True,flower=None,wide=1.,lf='Tomato_leaf'):
        for s,f in((2,.45),(3,.8),(4,1.)):
            m=M();g=random.Random(3);H1=h*f;stem(m,H1,.024*f+.006)
            if stake and s>2:cyl(m,(.05,0,-.03),(.05,h*1.12,-.03),.02,n=6,col=H('#c49a5a'))
            L=3 if s==2 else 5
            for i in range(L):rad(m,part(lf),4 if s>2 else 3,leafsc*f*(1.1-.1*i)*wide,.95-.1*i,y=H1*(.12+.84*i/L),g=random.Random(i*7+s),off=i*.8,col=col,r=.02)
            if s==3 and flower:[ball(m,(p[0]*.8,p[1]*.85,p[2]*.8),.035,H(flower),6) for p in pos]
            if s==4:
                for p in pos:m.merge(fr(),ry(g.uniform(0,6)),p)
            save_(n,s,m)
    P3=[(.17,.22,.1),(-.16,.34,.09),(.05,.46,-.17),(-.08,.18,-.15),(.12,.58,.11),(-.13,.6,-.06)]
    bush('tomato',.85,.5,lambda:M().merge(part('Tomato_low'),sc=.8),P3,stake=True,flower='#f3d84a')
    pep=sd([C((0,.03,0),(.0,-.17,.02),.04,.014,'#e0342a'),E((0,.05,0),(.03,.02,.03),'#5c9a3a',.02)],t=90)
    bush('pepper',.62,.42,lambda:pep,[(p[0],p[1]*.85+.1,p[2]) for p in P3],flower='#ffffff')
    egg=sd([C((0,.02,0),(0,-.16,0),.045,.08,'#57307f'),E((0,.06,0),(.055,.03,.055),'#6da045',.02)],t=130)
    bush('eggplant',.68,.52,lambda:egg,[(.18,.28,.1),(-.17,.34,.08),(.02,.42,-.18),(-.1,.55,.13)],col=(.95,.95,1),flower='#b78be0')
    def bb():m=M();[ball(m,q,.042,H('#4a5fb5'),7) for q in((0,0,0),(.06,-.02,.02),(.01,-.05,.05),(.05,.03,-.04))];return m
    bush('blueberry',.62,.46,bb,[(.2,.3,.08),(-.18,.38,.1),(.04,.5,-.16),(-.1,.24,-.16),(.1,.55,.12),(-.15,.52,-.05),(.0,.33,.22)],wide=1.15,lf='Potato_leaf',flower='#f3eef8')
    st=sd([E((0,0,0),(.055,.06,.055),'#e23b3f'),E((0,-.045,0),(.03,.04,.03),'#e23b3f',.05)],t=90)
    def sb():m=M().merge(st);[box(m,(.03*math.cos(a),.055,.03*math.sin(a)),(.05,.01,.022),ry(-a),col=H('#5c9a3a'),b=.004) for a in(0,1.26,2.5,3.77,5)];return m
    for s,f in((2,.5),(3,.8),(4,1.)):
        m=M();[rad(m,part('Tomato_leaf'),6,.42*f,t,g=random.Random(s+int(t*9)),r=.03,off=t) for t in(1.1,.6,.2)]
        if s==3:[ball(m,(.18*math.sin(a),.15,.18*math.cos(a)),.035,(1,1,1),6) for a in(0,2,4)]
        if s==4:[m.merge(sb(),t=(.22*math.sin(a),.08+.05*(i%2),.22*math.cos(a)),sc=1.25) for i,a in enumerate((.2,1.3,2.5,3.6,4.8,5.6))]
        save_('strawberry',s,m)
    for s,f in((2,.45),(3,.8),(4,1.)):   # pea on sticks
        m=M();h=.85*f
        if s>2:[cyl(m,(x,0,0),(0,1.0,0),.015,n=5,col=H('#c49a5a')) for x in(-.2,.2)]
        for x in((-.15,.15) if s>2 else (0,)):stem(m,h,.016,x=x,lean=-x*.8);[m.merge(part('Peas_stick'),ry(i*2.1+x*9)@rx(.5),(x*(1-i*.2),h*i/4,0),.42*f) for i in range(4)]
        if s==4:[m.merge(part('Peas_low'),ry(a),(.17*math.sin(a),y,.17*math.cos(a)),.6) for a,y in((0,.3),(1.5,.45),(3,.35),(4.4,.52),(5.4,.22))]
        if s==3:[ball(m,(.12*math.sin(a),y,.12*math.cos(a)),.03,(1,.94,.98),6) for a,y in((0,.5),(2,.6),(4,.4))]
        save_('pea',s,m)
    def tall(n,h,leaf,k,sc,fr,col=None):
        for s,f in((2,.4),(3,.75),(4,1.)):
            m=M();H1=h*f;stem(m,H1,.03*f+.008)
            for i in range(round(k*f)+1):a=i*2.4;m.merge(part(leaf),ry(a)@rx(.75-.03*i),(0,H1*(.05+.8*i/(k*f+1)),0),sc*f,col=col)
            if s==4:fr(m,H1)
            save_(n,s,m)
    tall('corn',1.3,'Corn_leaf_small',8,.95,lambda m,h:(m.merge(part('Corn_low'),rz(-.45),(.05,h*.42,.02),.72),m.merge(part('Corn_low'),rz(.45),(-.05,h*.6,.0),.68),[m.merge(part('Wheat_spike'),ry(a)@rx(.3),(0,h*.96,0),.2) for a in(0,2,4)]))
    def grain(n,leafc,spc,h):
        for s,f in((2,.4),(3,.8),(4,1.)):
            m=M();g=random.Random(2)
            for i in range(9):
                x,z=g.uniform(-.24,.24),g.uniform(-.24,.24);yaw=g.uniform(0,6.3);R=ry(yaw)@rx(g.uniform(-.12,.12))
                if s<4:[m.merge(part('Corn_leaf_small'),ry(yaw+q*2)@rx(.25),(x,0,z),h*f*1.1*g.uniform(.8,1.1)*np.array(.9),col=(.95,1.05,.8)) for q in range(2)]
                if s==4:m.merge(part('Wheat_spike'),R,(x,0,z),h*g.uniform(.66,.8),col=spc);m.merge(part('Corn_leaf_small'),ry(yaw)@rx(.4),(x,0,z),h*.6,col=leafc)
            save_(n,s,m)
    grain('wheat',(1.7,1.3,.8),(1.15,1.05,.95),.95);grain('rice',(1.3,1.25,.7),(1.05,1.12,.62),.85)
    def vine(n,fr,col=None):
        for s,f in((2,.5),(3,.85),(4,1.)):
            m=M();g=random.Random(6)
            for i in range(4 if s==2 else 7):
                a=i*.95;r=(.08+.05*i)*f;p=np.array([math.sin(a)*r,0,math.cos(a)*r]);h=(.16+.1*(i%3))*f;cyl(m,p,p*1.25+(0,h,0),.014,n=5,col=H('#6b9a45'),kind=CROP);m.merge(part('Pumpkin_leaf'),ry(a)@rx(1.25),p*1.2+(0,h,0),.52*f*g.uniform(.85,1.1),col=col)
            if s==3:[ball(m,(.2*math.sin(a),.14,.2*math.cos(a)),(.05,.035,.05),H('#f6c63a'),7) for a in(.6,3.4)]
            if s==4:fr(m)
            save_(n,s,m)
    vine('pumpkin',lambda m:m.merge(part('Pumpkin_low'),t=(0,.02,.05),sc=1.05));wm=fruit('Watermelon_1|Waterm.*_1',.34);vine('melon',lambda m:m.merge(wm,ry(.5),(0,0,.06)),(1.05,1.1,.95))
    save_('giant_pumpkin','',M().merge(part('Pumpkin_low'),sc=4.6));save_('giant_melon','',M().merge(wm,ry(.4),sc=4.4))
    def cb(m):m.merge(sd([E((0,.7,0),(.62,.68,.62),'#d3e59a')],[((0,.1,0),(.8,.6,.8),'#fbf9ea',.6)],30,700));[rad(m,part('Pumpkin_leaf'),9,1.7,t,r=.3,g=random.Random(int(t*9)),col=(1.25,1.2,1.0),off=t) for t in(1.0,.6,.3)]
    m=M();cb(m);save_('giant_cabbage','',m)
    # flowers
    def petals(n,r,L,w,col,tilt,y=0,th=.012):
        m=M()
        for i in range(n):a=i/n*6.283;R=ry(a)@rx(-tilt);q=M();ball(q,(0,0,L/2),(w,th,L/2),H(col)*(1-.06*(i%2)),6,kind=CROP);m.merge(q,R,(math.sin(a)*r,y,math.cos(a)*r))
        return m
    def flower(n,h,fl,lf,k,sc,col=None,heads=((0,0,1.),)):
        for s,f in((2,.4),(3,.8),(4,1.)):
            m=M()
            for x,z,q in heads:
                H1=h*f*q;stem(m,H1,.02,x=x,z=z);[m.merge(part(lf),ry(i*2.4+x*9)@rx(.6),(x,H1*.08*i,z),sc*f,col=col) for i in range(k)]
                if s==3:ball(m,(x,H1+.03,z),(.045,.06,.045),H('#8bb04f'),7,kind=CROP)
                if s==4:m.merge(fl(),rx(.0),(x,H1,z),q)
            save_(n,s,m)
    tl=sd([E((.045*math.sin(a),.09,.045*math.cos(a)),(.05,.1,.05),'#ee7f9e',.015,(.12*math.cos(a),0,-.12*math.sin(a))) for a in(0,2.09,4.19)]+[E((.05*math.sin(a),.085,.05*math.cos(a)),(.045,.095,.045),'#e86a90',.015) for a in(1.05,3.14,5.24)],t=220)
    flower('tulip',.5,lambda:tl,'Peas_singleLeaf',3,.75,heads=((0,0,1.),(.17,.08,.86),(-.15,.1,.8)))
    def chr_():m=M();[m.merge(petals(14-2*i,.01,.15-.03*i,.024,'#f4bf35',.12+.38*i,y=.012*i)) for i in range(4)];ball(m,(0,.045,0),.03,H('#d99a22'),7);return m
    _ch=decim(chr_(),420);chr2=lambda:_ch
    flower('chrys',.5,chr2,'Tomato_leaf',4,.5,heads=((0,0,1.),(.18,.05,.85),(-.13,.14,.8),(.02,-.18,.72)))
    def sun():m=M();[m.merge(petals(16,.1,.16,.034,c,t,y=.0)) for c,t in(('#f7b928',.1),('#ffd04a',.35))];ball(m,(0,.015,0),(.13,.05,.13),H('#6b4426'),12);return M().merge(m,rx(.75),(0,.04,.03))
    flower('sunflower',1.35,sun,'Pumpkin_leaf',6,.42)
    def snow_():m=M();[m.merge(petals(9-i,.02,.19-.035*i,.045,c,.25+.35*i,y=.01*i)) for i,c in enumerate(('#8fb6e8','#b5d1f5','#e2effc'))];ball(m,(0,.05,0),.04,H('#f4d36a'),8,kind=GLOW);return m
    flower('snowlotus',.2,snow_,'Pumpkin_leaf',5,.42,(.85,1.0,1.15))
    gp=fit(load(FR,flt='Grape',dec=.07),h=.3)
    for s,f in((2,.45),(3,.85),(4,1.)):
        m=M();[beam(m,(x,0,0),(x,1.15,0),.06,.06,'l') for x in(-.4,.4)];[beam(m,(-.42,y,0),(.42,y,0),.04,.04,'l') for y in(.6,1.1)]
        stem(m,.95*f,.03,'#7a5636');[m.merge(part('Tomato_leaf'),ry(i*1.9)@rx(1.0),(math.sin(i*2.3)*.36*f,(.35+.1*(i%7))*f*1.25,.03*(i%3)),.46,col=(.95,1.05,.8)) for i in range(round(14*f))]
        if s==4:[m.merge(gp,ry(i),(x,y,.09)) for i,(x,y) in enumerate(((-.25,.5),(.05,.62),(.28,.45)))]
        save_('grape',s,m)
    for k,h,n in(('apple','Apple',.17),('orange','Orange_1|Orange_2|Orange',.16),('cherry','Cherr',.17)):
        m=load(FR,flt=h);a=fit(m,h=n);put('f_'+k,a,False)
    m=load(FR,flt='Apple');put('f_peach',M().merge(fit(m,h=.17),col=(1.0,1.5,1.4)),False)
    # herbs/forage in world
    for n,l,k,sc,t,c in(('f_herb','Carrot_leaf',7,.32,.7,(1.1,1.1,.9)),('f_dand','Tomato_leaf',7,.3,1.15,None)):
        m=M();rad(m,part(l),k,sc,t,col=c)
        if n=='f_dand':
            for x,z in((0,0),(.1,.05)):stem(m,.26,.01,x=x,z=z);m.merge(petals(12,.0,.07,.014,'#f8cf2d',.25),t=(x,.26,z));m.merge(petals(9,.0,.05,.012,'#ffdd55',.7),t=(x,.265,z))
        else:[ball(m,(.05*math.sin(a),.3,.05*math.cos(a)),.025,(1,1,1),5) for a in(0,2,4)]
        put(n,m,False,sway=.4)
    m=M();
    for i in range(5):cyl(m,(0,i*.075,0),(0,i*.075+.13,0),.1-.016*i,.075-.017*i,9,col=H('#8a5f3a')*(1-.06*i)*(1.1 if i%2 else 1))
    put('f_bamboo',m,False)
    m=M();ball(m,(0,.03,0),(.13,.04,.11),H('#f3c9a5'),12);[beam(m,(0,.05,-.09),(.11*math.sin(a),.055,.1*math.cos(a)),.018,.02,'white',H('#e0987a')) for a in np.linspace(-1,1,5)];put('f_shell',m,False)
    m=M();[ball(m,(0,.07-.0*i,.1-.055*i),(.085-.013*i,.08-.013*i,.05),H('#e8c79a')*(1-.12*(i%2)),9) for i in range(6)];put('f_conch',m,False)
    q=random.Random(1);m=M();[cyl(m,(0,0,0),(.12*math.cos(a),.24+.05*(i%2),.12*math.sin(a)),.03,.02,6,col=H('#ee7f86')) for i,a in enumerate(np.linspace(0,6.28,6)[:-1])];[ball(m,(.12*math.cos(a),.25+.05*(i%2),.12*math.sin(a)),.03,H('#f7a7a5'),6) for i,a in enumerate(np.linspace(0,6.28,6)[:-1])];put('f_coral',m,False)
    m=M();rad(m,part('Tomato_leaf'),8,.42,.7);[ball(m,(.16*math.sin(a),.16+.05*(i%3),.16*math.cos(a)),.045,H('#d9344f'),7,jit=.12) for i,a in enumerate(np.linspace(0,6.2,8))];put('f_berry',m,False,sway=.3)
    m=M();[ball(m,p,(.055,.045,.055),H('#6e3b22'),8) for p in((0,.04,0),(.1,.04,.03),(.04,.04,.1),(.05,.1,.04))];put('f_chest',m,False)
    m=M();[ball(m,(0,.04+.035*i,0),(.075-.009*i,.04,.075-.009*i),H('#8a5a36')*(1-.15*(i%2)),8,jit=.05) for i in range(6)];put('f_cone',m,False)
    m=M();cyl(m,(0,0,0),(.05,.5,0),.025,.012,6,col=H('#5d4034'));cyl(m,(.02,.2,0),(-.16,.42,.05),.016,.008,5,col=H('#5d4034'));[m.merge(petals(5,.0,.05,.022,'#f6a9ba',.3),rx(.6),p) for p in((.05,.5,.02),(.04,.36,.03),(-.15,.42,.06),(-.08,.32,.04),(.03,.24,.03))];put('f_plum',m,False)
    for k in('Pumpkin_low','Tomato_low','Corn_low','Carrot_low','Potato_low'):pass
def job_found():
    D='../dl/sf/'
    for n,f,kw,ft in(('fountain','fountain',{},dict(w=4.0)),('scarecrow2','scarecrow',{},dict(h=1.85)),('hive2','hive',{},dict(h=1.15)),('haypack','haypack',{},dict(w=6))):
        try:m=fit(load(D+f+'.glb',**kw),**ft);print(n,set(m.l),sum(len(x) for x in m.f));put(n,m,True)
        except Exception as e:print('ERR',n,repr(e)[:200])
if __name__=='__main__':
    j=sys.argv[1];globals()['job_'+j]();save(j)
