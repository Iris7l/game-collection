import sys,os,math,time;sys.path.insert(0,os.path.dirname(__file__))
from kit import *
OUT=os.path.join(os.path.dirname(__file__),'../assets/models');os.makedirs(OUT,exist_ok=True)
R={}
def reg(n,**k):
    def d(f): R[n]=(f,k);return f
    return d
pi=math.pi
# ============ 民居 ============
def thatch_house(m,sd):
    w=[1.25,1.1,1.4][sd];m.box(0,0,-.2,w+.12,.05,1.0,C['mud'],EARTH)
    m.hall(0,-.2,w,.85,.05,.55,C['mud'],EARTH,C['wood'],front=['wdw','dw','pdw'][sd],back='pw',base=0)
    m.gable(0,-.2,w+.42,1.4,.52,.55,C['thatch'],0.0,0,THATCH,wall=(C['mud'],EARTH,w,.85),thick=.09)
    if sd==0:
        m.fence(-.95,.92,.0,.92);m.fence(.35,.92,.95,.92);m.fence(-.95,.92,-.95,.2);m.fence(.95,.92,.95,.2)
        for i in range(9): m.beam((.72+.0,.04+.06*(i//3),-.45+.07*(i%3)),(.92,.04+.06*(i//3),-.45+.07*(i%3)),.032,C['plank'],PLANK,5)
    if sd==1:
        m.box(-.72,0,.0,.36,.3,.5,C['plank'],PLANK);m.gable(-.72,.0,.5,.66,.3,.14,C['thatch'],0,0,THATCH,thick=.04)
        m.jar(.6,0,.62);m.jar(.78,0,.5,.07);m.fence(.2,.92,.95,.92);m.fence(.95,.92,.95,-.4)
    if sd==2:
        m.beam((-.85,0,.5),(-.85,.5,.5),.02,C['bamboo'],TIMBER);m.beam((-.1,0,.6),(-.1,.5,.6),.02,C['bamboo'],TIMBER);m.beam((-.85,.48,.5),(-.1,.48,.6),.013,C['bamboo'],TIMBER)
        for i in range(4): x=-.75+i*.17;m.quad((x,.2,.51+i*.022),(x+.13,.2,.53+i*.022),(x+.13,.48,.53+i*.022),(x,.48,.51+i*.022),[C['indigo'],C['white'],C['ochre'],C['teal']][i],CLOTH);m.quad((x+.13,.2,.53+i*.022),(x,.2,.51+i*.022),(x,.48,.51+i*.022),(x+.13,.48,.53+i*.022),[C['indigo'],C['white'],C['ochre'],C['teal']][i],CLOTH)
        for i in range(3): m.lathe(.55+.17*(i%2),0,.45+.17*(i//2)+.08*i,[(.1,0),(.12,.05),(.1,.06)],C['bamboo'],THATCH,8)
for i in range(3): reg(f'house1{"abc"[i]}')(lambda m,i=i:thatch_house(m,i))
def matou(m,x,z,d,y,h,steps=3):
    """马头墙"""
    for k in range(steps):
        dd=d*(1-.30*k);hh=h*(.34*k+.34)
        m.box(x,0,z,.075,y+hh,dd,C['plaster'],PLASTER,.4);m.gable(x,z,.2,dd+.10,y+hh,.06,C['tile'],0,.07,thick=.02,ends=False) if False else (m.push(x,0,z,ry=pi/2),m.gable(0,0,dd+.1,.2,y+hh,.07,C['tile'],.03,.085,thick=.02,ends=False),m.pop())
def tile_house(m,sd):
    w=1.55
    m.hall(0,-.25,w,1.0,0,.68,C['plaster'],PLASTER,C['wood'] if sd else C['red'],front=['wdw','wwd','dww'][sd],back='wpw')
    m.gable(0,-.25,w+(.1 if sd==1 else .34),1.5,.74,.52,wall=(C['plaster'],PLASTER,w,1.0))
    if sd==1:
        for q in(-1,1): matou(m,q*(w/2+.03),-.25,1.18,.74,.52)
        m.wallrun(-.93,.93,.18,.93);m.wallrun(-.93,.93,-.93,.3);m.wallrun(.62,.93,.93,.93);m.wallrun(.93,.93,.93,.3)
    if sd==0:
        m.box(-.62,0,.62,.5,.42,.5,C['plaster'],PLASTER);m.gable(-.62,.62,.66,.74,.42,.2);m.jar(.2,0,.66);m.jar(.4,0,.74,.07);m.lantern(.38,.6,.36,.04);m.wallrun(.0,.93,.93,.93,.3) if False else m.fence(.35,.93,.93,.93)
    if sd==2:
        m.awning(.1,.62,.27,1.3,.42,C['indigo']);m.box(.1,.04,.55,.9,.16,.22,C['plank'],PLANK)
        for i in range(4): m.lathe(-.22+.2*i,.2,.55,[(.06,0),(.08,.04),(.0,.07)],[C['ochre'],C['leaf'],C['crim'],C['white']][i],PLAIN,6)
        m.leaves(-.72,.55,.68,.2,.22,.2,16,.12,(.30,.47,.28));m.beam((-.72,0,.68),(-.72,.5,.68),.025,C['dark'],TIMBER)
for i in range(3): reg(f'house2{"abc"[i]}')(lambda m,i=i:tile_house(m,i))
def shop_house(m,sd):
    w,d=1.62,1.25;p=[C['red'],C['wood'],C['teal']][sd]
    y=m.hall(0,-.2,w,d,0,.62,C['plaster'],PLASTER,p,front=['odo','ood','doo'][sd],back='wpw')
    R=lambda a,b,z:[(-a,z+b),(a,z+b),(a,z-b),(-a,z-b)]
    m.skirt(R(w/2+.26,d/2+.26,-.2),R(w/2-.06,d/2-.06,-.2),y-.02,y+.20,.06,.03)
    y2=m.hall(0,-.2,w-.16,d-.16,y+.14,.52,C['plaster'],PLASTER,p,front='wwww' if sd!=1 else 'wdw',back='ww',base=0)
    if sd==1: m.xieshan(0,-.2,w+.28,d+.34,y2-.01,.6)
    else: m.gable(0,-.2,w+.24,d+.42,y2-.01,.5,wall=(C['plaster'],PLASTER,w-.16,d-.16))
    # 平座栏杆
    for i in range(12): x=-.72+i*.131;m.beam((x,y+.2,d/2-.14),(x,y+.36,d/2-.14),.010,p,TIMBER,3)
    m.beam((-.76,y+.36,d/2-.14),(.76,y+.36,d/2-.14),.018,p,TIMBER)
    m.lantern(-.62,.5,.62,.05);m.lantern(.62,.5,.62,.05);m.box(0,.0+.08,.36,.7,.18,.14,C['plank'],PLANK)
    m.flag(.88,0,.74,1.15,.17,.5,[C['crim'],C['ochre'],C['indigo']][sd]);m.box(0,y-.17,.55,.52,.13,.03,C['dark'],PLANK);m.box(0,y-.15,.567,.40,.09,.01,C['gold'],PLAIN)
    if sd==0:
        for i in range(3): m.jar(-.75+.17*i,0,.72,.07)
    if sd==2: m.awning(-.35,.6,.44,.8,.4,C['ochre'])
for i in range(3): reg(f'house3{"abc"[i]}')(lambda m,i=i:shop_house(m,i))
def mansion(m,sd):
    g=C['tileg'] if sd else C['tile'];m.box(0,0,0,1.96,.05,1.96,C['stone'],STONE)
    y=m.hall(0,-.42,1.5,.86,.05,.66,C['plaster'],PLASTER,C['red'],front='wdddw',back='wpw',base=.12)
    m.xieshan(0,-.42,2.0,1.36,y-.01,.66,g,.16)
    m.hall(-.72,.42,.36,.72,.05,.42,C['plaster'],PLASTER,C['red'],front='w',back='w',base=.04);m.push(-.72,0,.42,ry=pi/2);m.gable(0,0,.92,.6,.5,.2,g);m.pop()
    m.hall(.72,.42,.36,.72,.05,.42,C['plaster'],PLASTER,C['red'],front='w',back='w',base=.04);m.push(.72,0,.42,ry=pi/2);m.gable(0,0,.92,.6,.5,.2,g);m.pop()
    m.wallrun(-.95,.93,-.26,.93,.42,.05);m.wallrun(.26,.93,.95,.93,.42,.05)
    for q in(-1,1): m.box(q*.22,.05,.93,.06,.5,.08,C['red'],TIMBER);m.lantern(q*.36,.42,.99,.045)
    m.gable(0,.93,.72,.34,.54,.16,g,.05)
    if sd==0: m.rock(.18,.05,.35,.13,sy=1.6);m.beam((-.25,.05,.4),(-.2,.5,.38),.025,C['dark'],TIMBER);m.leaves(-.2,.62,.38,.26,.2,.26,26,.13,(.80,.42,.42))
    else:
        m.lathe(0,.05,.38,[(.27,0),(.27,.06),(.22,.06),(.22,.03),(0.001,.03)],C['stoned'],STONE,12);m.beam((.3,.05,.6),(.34,.6,.6),.022,C['dark'],TIMBER);m.leaves(.34,.7,.6,.2,.24,.2,22,.12,C['leaf'])
for i in range(2): reg(f'house4{"ab"[i]}')(lambda m,i=i:mansion(m,i))
# ============ 民生 ============
@reg('well')
def _(m):
    m.box(0,0,0,.92,.05,.92,C['stone'],STONE);m.lathe(0,.05,0,[(.27,0),(.27,.24),(.2,.24),(.2,.05),(0.001,.05)],C['stoned'],STONE,8,False)
    for q in(-1,1): m.beam((q*.36,.05,0),(q*.36,.72,0),.03,C['red'],TIMBER)
    m.beam((-.4,.6,0),(.4,.6,0),.03,C['wood'],TIMBER,6);m.beam((0,.3,0),(0,.6,0),.008,C['plank'],TIMBER,3);m.lathe(0,.24,0,[(.05,0),(.07,.1),(.0,.1)],C['wood'],PLANK,6);m.gable(0,0,1.05,.66,.7,.24,lift=.04);m.lathe(.32,.05,.32,[(.06,0),(.08,.11),(.0,.1)],C['wood'],PLANK,7)
@reg('shrine')
def _(m):
    m.box(0,0,0,1.9,.06,1.9,C['stone'],STONE);y=m.hall(0,-.3,1.0,.8,.06,.62,(.72,.30,.20),PLASTER,C['red'],front='wdw',back='ppp',base=.12);m.gable(0,-.3,1.5,1.36,y-.01,.55,C['tileg'],.12,wall=(C['red'],PLASTER,1.0,.8))
    m.lathe(0,.06,.55,[(.10,0),(.05,.06),(.12,.14),(.14,.26),(.11,.26),(.0,.24)],C['iron'],PLAIN,8);m.beam((0,.3,.55),(0,.42,.55),.007,C['crim'],PLAIN,3);m.beam((.04,.3,.55),(.05,.4,.55),.007,C['crim'],PLAIN,3)
    m.wallrun(-.94,.94,-.28,.94,.3,.0,(.72,.30,.20),C['tileg']);m.wallrun(.28,.94,.94,.94,.3,0,(.72,.30,.20),C['tileg']);m.beam((-.72,0,.4),(-.68,.9,.4),.05,C['dark'],TIMBER,6);m.leaves(-.68,1.1,.4,.42,.34,.42,70,.15,(.26,.44,.28));m.quad((-.66,.5,.46),(-.6,.5,.46),(-.6,.72,.46),(-.66,.72,.46),C['crim'],CLOTH)
@reg('market')
def _(m):
    m.box(0,0,0,2.94,.04,2.94,C['stone'],STONE);cs=[C['indigo'],C['ochre'],C['crim'],C['teal'],C['white'],C['ochre']]
    for k,(x,z,r) in enumerate([(-.95,-.95,0),(.0,-1.0,0),(.95,-.95,0),(-1.0,.35,pi/2),(1.0,.3,-pi/2),(-.1,.25,0)]):
        m.push(x,.04,z,ry=r);m.awning(0,.66,-.3,.82,.62,cs[k]);
        for q in(-1,1): m.beam((q*.38,0,-.3),(q*.38,.68,-.3),.016,C['wood'],TIMBER)
        m.box(0,0,.08,.7,.22,.3,C['plank'],PLANK)
        for i in range(8):
            c=[C['crim'],C['ochre'],C['leaf'],C['white'],C['jar'],C['teal']][(i+k)%6];x2=-.27+.18*(i%4);z2=.02+.13*(i//4)
            if k%3==1: m.jar(x2,.22,z2,.035,c)
            else: m.lathe(x2,.22,z2,[(.05,0),(.07,.03),(.03,.07),(.0,.08)],c,PLAIN,6)
        m.pop()
    for i in range(4): m.lathe(.5+.16*(i%2),.04,1.0+.18*(i//2),[(.08,0),(.1,.12),(.0,.13)],C['bamboo'],THATCH,7)
    m.flag(-1.3,0,1.25,1.5,.2,.7,C['crim']);m.flag(1.3,0,1.25,1.5,.2,.7,C['ochre'])
@reg('granary')
def _(m):
    m.box(0,0,0,2.9,.05,1.9,C['stone'],STONE)
    for x in(-.75,.75):
        for i in range(3):
            for j in range(2): m.box(x-.45+.45*i,.05,-.4+.62*j,.1,.12,.1,C['stoned'],STONE)
        m.box(x,.17,-.1,1.2,.62,1.0,C['plank'],PLANK);[m.box(x+q*.6,.17,-.1+z,.07,.62,.07,C['wood'],TIMBER,9) for q in(-1,0,1) for z in(-.5,.5)];m.box(x,.30,.42,.34,.42,.03,C['dark'],PLANK);m.gable(x,-.1,1.55,1.5,.78,.56,wall=(C['plank'],PLANK,1.2,1.0))
    for i in range(7): m.lathe(-1.15+.2*i+.05*(i%2),.05,.72+.1*(i%2),[(.08,0),(.10,.07),(.08,.15),(.02,.18)],(.82,.74,.55),CLOTH,7)
    m.box(.9,.05,.75,.3,.2,.24,C['plank'],PLANK)
@reg('clinic')
def _(m):
    y=m.hall(0,-.3,1.6,1.0,0,.66,C['plaster'],PLASTER,C['teal'],front='wdw',back='ww');m.gable(0,-.3,1.95,1.56,y-.01,.55,wall=(C['plaster'],PLASTER,1.6,1.0));m.flag(.82,0,.5,1.2,.18,.55,C['teal'])
    for i in range(3):
        for j in range(3): m.lathe(-.72+.24*i,0.12,.42+.2*j,[(.09,0),(.1,.02),(.0,.02)],[C['leaf'],C['ochre'],C['crim']][(i+j)%3],THATCH,8)
    m.box(-.48,.0,.62,.75,.12,.62,C['bamboo'],PLANK);m.jar(.35,0,.6);m.jar(.55,0,.72,.07)
@reg('teahouse')
def _(m):
    w=1.55;R=lambda a:[(-a,a),(a,a),(a,-a),(-a,-a)];y=0;m.box(0,0,0,1.92,.05,1.92,C['stone'],STONE)
    for k in range(3):
        ww=w-.2*k;y=m.hall(0,0,ww,ww,y if k else .05,.52-.03*k,C['plaster'],PLASTER,C['red'],front='wooow' if k==0 else 'wwww',back='wwww' if k else 'wdw',base=.06 if k==0 else 0);a=ww/2
        if k<2:
            m.skirt(R(a+.24),R(a-.12),y-.02,y+.16,.09,.04);y+=.10
            for q in(-1,1): m.beam((-a+.06,y+.18,q*(a-.03)),(a-.06,y+.18,q*(a-.03)),.014,C['red'],TIMBER);m.beam((q*(a-.03),y+.18,-a+.06),(q*(a-.03),y+.18,a-.06),.014,C['red'],TIMBER)
            for q in(-1,1): m.lantern(q*(a+.12),y-.12,a+.12,.045)
    m.xieshan(0,0,w-.4+.46,w-.4+.42,y-.01,.55,lift=.15);m.flag(.86,0,.86,1.3,.17,.6,C['leaf'])
@reg('stage')
def _(m):
    m.box(0,0,-.2,2.2,.36,1.45,C['stone'],STONE);y=m.hall(0,-.3,1.8,1.0,.36,.72,C['red'],TIMBER,C['red'],front='o',back='ppp',base=0)
    m.quad((-.85,.4,-.70),(.85,.4,-.70),(.85,1.0,-.70),(-.85,1.0,-.70),C['crim'],CLOTH,4,2);m.xieshan(0,-.3,2.5,1.65,y-.01,.78,C['tileg'],.24,.08)
    for x in(-.75,-.25,.25,.75): m.lantern(x,y-.16,.24,.05)
    for i in range(3):
        for j in range(4): m.box(-.9+.6*j,0,.72+.17*i-.05,.42,.1,.07,C['plank'],PLANK,9)
@reg('academy')
def _(m):
    m.box(0,0,0,3.94,.06,2.94,C['stone'],STONE);y=m.hall(0,-.75,2.4,1.0,.06,.78,C['plaster'],PLASTER,C['red'],front='wwdww',back='wpwpw',base=.16);m.xieshan(0,-.75,3.1,1.66,y-.01,.82,C['tile'],.2)
    for q in(-1,1): m.hall(q*1.55,.45,.6,1.3,.06,.5,C['plaster'],PLASTER,C['red'],front='w',back='w');m.push(q*1.55,0,.45,ry=pi/2);m.gable(0,0,1.65,.95,.62,.32);m.pop()
    m.wallrun(-1.95,1.42,-.4,1.42,.42);m.wallrun(.4,1.42,1.95,1.42,.42);[m.box(q*.36,0,1.42,.09,.66,.1,C['red'],TIMBER) for q in(-1,1)];m.gable(0,1.42,1.1,.46,.66,.22,lift=.08)
    for q in(-1,1): m.beam((q*.75,.06,.35),(q*.72,.85,.35),.045,C['dark'],TIMBER,6);m.leaves(q*.72,1.05,.35,.36,.3,.36,60,.14,(.22,.40,.30))
    m.lathe(0,.06,.3,[(.3,0),(.3,.08),(.24,.08),(.24,.04),(.0,.04)],C['stoned'],STONE,14)
@reg('temple')
def _(m):
    m.box(0,0,0,3.94,.06,3.94,C['stone'],STONE);y=m.hall(0,-.9,2.5,1.4,.06,.85,(.72,.30,.20),PLASTER,C['red'],front='wdddw',back='ppppp',base=.24);R=lambda a,b,z:[(-a,z+b),(a,z+b),(a,z-b),(-a,z-b)]
    m.skirt(R(1.62,1.07,-.9),R(1.05,.5,-.9),y-.02,y+.3,.17,.06,(.72,.52,.22));m.box(0,y+.22,-.9,2.1,.25,1.0,C['red'],TIMBER);m.xieshan(0,-.9,2.75,1.75,y+.44,.8,(.72,.52,.22),.22,.07)
    for q in(-1,1): m.box(q*1.5,.06,1.0,.6,.3,.6,C['stoned'],STONE);[m.beam((q*1.5+a*.22,.36,1.0+b*.22),(q*1.5+a*.22,.85,1.0+b*.22),.03,C['red'],TIMBER) for a in(-1,1) for b in(-1,1)];m.cuanjian(q*1.5,1.0,.52,4,.85,.4,(.72,.52,.22))
    m.lathe(1.5,.5,1.0,[(.12,0),(.11,.18),(.05,.24),(0,.25)],C['iron'],PLAIN,8);m.lathe(0,.06,.5,[(.2,0),(.12,.1),(.24,.2),(.26,.4),(.2,.4),(.0,.38)],C['iron'],PLAIN,10)
    m.wallrun(-1.95,1.92,-.5,1.92,.5,0,(.72,.30,.20));m.wallrun(.5,1.92,1.95,1.92,.5,0,(.72,.30,.20));[m.box(q*.46,0,1.92,.1,.8,.12,C['red'],TIMBER) for q in(-1,1)];m.gable(0,1.92,1.4,.56,.8,.28,(.72,.52,.22),.1)
@reg('firewatch')
def _(m):
    for a in(-1,1):
        for b in(-1,1): m.beam((a*.38,0,b*.38),(a*.26,1.9,b*.26),.035,C['wood'],TIMBER)
    for h in(.5,1.0,1.5):
        r=.38-.063*h
        for q in(-1,1): m.beam((-r,h,q*r),(r,h,q*r),.02,C['wood'],TIMBER);m.beam((q*r,h,-r),(q*r,h,r),.02,C['wood'],TIMBER)
        m.beam((-r,h-.45,r),(r,h,r),.014,C['wood'],TIMBER);m.beam((r,h-.45,-r),(-r,h,-r),.014,C['wood'],TIMBER)
    m.box(0,1.9,0,.72,.05,.72,C['plank'],PLANK,bottom=True)
    for q in(-1,1): m.beam((-.34,2.12,q*.34),(.34,2.12,q*.34),.014,C['red'],TIMBER);m.beam((q*.34,2.12,-.34),(q*.34,2.12,.34),.014,C['red'],TIMBER);[m.beam((q*.33,1.95,z*.33),(q*.33,2.5,z*.33),.022,C['red'],TIMBER) for z in(-1,1)]
    m.cuanjian(0,0,.6,4,2.5,.34);m.lathe(0,2.2,0,[(.08,0),(.07,.1),(0,.13)],C['gold'],PLAIN,8);m.lantern(.0,2.3,.36,.05)
# ============ 生产 ============
@reg('woodcutter')
def _(m):
    m.hall(-.25,-.35,1.1,.8,0,.52,C['plank'],PLANK,C['wood'],front='od',back='pp',base=0);m.gable(-.25,-.35,1.5,1.3,.5,.42,C['thatch'],0,0,THATCH,wall=(C['plank'],PLANK,1.1,.8),thick=.07)
    for k in range(3):
        for i in range(4-k): m.beam((-.85,.09+.15*k,.45+.17*i+.085*k),(.35,.09+.15*k,.45+.17*i+.085*k),.082,(.50,.36,.23),TIMBER,7)
    for q in(-1,1): m.beam((.7+q*.12,0,.2),(.7-q*.12,.42,.2),.022,C['wood'],TIMBER);m.beam((.7+q*.12,0,.7),(.7-q*.12,.42,.7),.022,C['wood'],TIMBER)
    m.beam((.7,.36,.0),(.7,.36,.92),.07,(.56,.4,.25),TIMBER,7);m.cyl(.7,0,-.4,.14,.2,(.56,.4,.25),TIMBER,8);m.beam((.7,.2,-.4),(.86,.46,-.4),.014,C['wood'],TIMBER)
@reg('charcoal')
def _(m):
    for x,z in((-.4,-.35),(.42,-.1)): m.lathe(x,0,z,[(.46,0),(.46,.12),(.38,.36),(.2,.54),(.1,.58),(.08,.52),(.0,.5)],(.42,.33,.25),EARTH,10);m.quad((x-.11,0,z+.468),(x+.11,0,z+.468),(x+.09,.2,z+.45),(x-.09,.2,z+.45),(1,.45,.12),FIRE)
    for i in range(12): m.beam((-.85+.02*i,.06+.09*(i//5),.55+.1*(i%5)),(-.15,.06+.09*(i//5),.55+.1*(i%5)),.045,(.42,.3,.2),TIMBER,5)
    for i in range(7): m.rock(.45+.13*(i%3),.0+.06*(i//3),.6+.13*(i//3),.09,(.16,.16,.17),.9,i)
    m.awning(-.45,.62,.42,1.0,.55,C['thatch'],.1);[m.beam((-.9+.9*q,0,.44),(-.9+.9*q,.62,.44),.018,C['wood'],TIMBER) for q in(0,1)]
@reg('claypit')
def _(m):
    m.lathe(-.2,0,-.15,[(.78,0),(.74,.1),(.6,.08),(.5,-.0+.03),(.0,.02)],(.70,.45,.29),EARTH,12)
    for i in range(5): m.rock(-.5+.27*i,0.02,.1*((i*7)%5)-.35,.13,(.72,.46,.3),.6,i,EARTH)
    m.awning(.45,.62,-.85,.85,.7,C['thatch'],.12);[m.beam((.05+.8*q,0,-.85),(.05+.8*q,.62,-.85),.018,C['wood'],TIMBER) for q in(0,1)]
    for i in range(18): m.box(.2+.2*(i%3),.07*(i//6),.55+.14*((i//3)%2),.17,.065,.11,(.72,.5,.34),EARTH,9)
    m.lathe(-.6,0,.75,[(.1,0),(.13,.12),(.0,.13)],C['bamboo'],THATCH,8);m.beam((-.35,0,.7),(-.2,.55,.6),.013,C['wood'],TIMBER)
@reg('brickkiln')
def _(m):
    m.lathe(-.15,0,-.25,[(.76,0),(.74,.3),(.64,.62),(.42,.86),(.26,.92),(.24,1.12),(.17,1.12),(.16,.9),(0,.88)],C['brick'],BRICK,14);m.box(-.15,0,.5,.5,.46,.2,C['brick'],BRICK);m.quad((-.3,0,.605),(0,0,.605),(-.03,.3,.605),(-.27,.3,.605),(1,.5,.14),FIRE)
    for k in range(4):
        for i in range(4): m.box(.72,.09*k,-.55+.2*i,.36,.085,.18,[(.50,.52,.52),(.60,.42,.32)][(i+k)%2],BRICK,9)
    for i in range(4):
        for j in range(3): m.quad((.45+.13*i,.02+.13*j,.75),(.56+.13*i,.02+.13*j,.75),(.56+.13*i,.13+.13*j,.68),(.45+.13*i,.13+.13*j,.68),C['tile'],TILE)
    m.box(.7,0,.66,.56,.42,.05,C['plank'],PLANK)
    for i in range(6): m.beam((-.9,.05+.08*(i//3),.7+.09*(i%3)),(-.42,.05+.08*(i//3),.7+.09*(i%3)),.04,C['wood'],TIMBER,5)
@reg('quarry')
def _(m):
    for i,(x,z,r,sy) in enumerate([(-.7,-.9,.75,1.5),(.35,-1.0,.7,1.2),(1.1,-.6,.5,1.0),(-1.15,-.1,.4,.9)]): m.rock(x,0,z,r,(.60,.62,.60),sy,i+3)
    for i in range(9): m.box(-.5+.38*(i%3),.17*(i//6),.35+.3*((i//3)%2),.34,.16,.26,(.70,.69,.64),STONE,9)
    m.beam((1.0,0,.9),(.55,1.35,.3),.035,C['wood'],TIMBER);m.beam((.2,0,.95),(.55,1.35,.3),.035,C['wood'],TIMBER);m.beam((.6,0,-.2),(.55,1.35,.3),.035,C['wood'],TIMBER);m.beam((.55,1.3,.3),(.55,.55,.3),.008,C['plank'],TIMBER,3);m.box(.55,.4,.3,.24,.16,.2,(.70,.69,.64),STONE,9)
    m.awning(-1.0,.6,.55,.8,.75,C['thatch'],.1);[m.beam((-1.38+.76*q,0,.56),(-1.38+.76*q,.6,.56),.018,C['wood'],TIMBER) for q in(0,1)]
@reg('fishery')
def _(m): # 前方(+Z)临水
    m.hall(-.2,-.75,1.3,.85,0,.55,C['plank'],PLANK,C['wood'],front='wd',back='pp',base=.05);m.gable(-.2,-.75,1.7,1.35,.57,.45,C['thatch'],0,0,THATCH,wall=(C['plank'],PLANK,1.3,.85),thick=.07)
    m.box(.1,.06,.75,.5,.04,1.45,C['plank'],PLANK,bottom=True);[m.beam((.1+q*.22,-.7,z),(.1+q*.22,.2,z),.03,C['wood'],TIMBER) for q in(-1,1) for z in(.4,.9,1.4)]
    for q in(0,1): m.beam((-.85+.0,0,.0+.55*q),(-.85,.6,.0+.55*q),.018,C['bamboo'],TIMBER)
    m.beam((-.85,.58,-.02),(-.85,.58,.58),.012,C['bamboo'],TIMBER)
    for i in range(6): m.lathe(-.85,.36,.03+.09*i,[(0,0),(.02,.06),(.018,.12),(.0,.2)],(.68,.70,.70),PLAIN,5)
    m.quad((.62,.1,-.1),(.62,.1,.5),(.5,.62,.5),(.5,.62,-.1),(.62,.58,.42),CLOTH,2,2);m.quad((.62,.1,.5),(.62,.1,-.1),(.5,.62,-.1),(.5,.62,.5),(.62,.58,.42),CLOTH,2,2);[m.beam((.64,0,z),(.48,.68,z),.016,C['bamboo'],TIMBER) for z in(-.12,.52)]
    m.jar(.75,0,-.5);m.lathe(-.35,.1,.3,[(.1,0),(.13,.1),(0,.09)],C['bamboo'],THATCH,8)
@reg('farmhouse')
def _(m):
    m.hall(-.15,-.35,1.35,.85,0,.56,C['mud'],EARTH,C['wood'],front='wdw',back='pw',base=.04);m.gable(-.15,-.35,1.8,1.42,.56,.55,C['thatch'],0,0,THATCH,wall=(C['mud'],EARTH,1.35,.85),thick=.09)
    m.box(.15,0,.55,1.4,.02,.7,(.80,.68,.46),EARTH)
    for x,z in((-.72,.55),(-.5,.82)): m.lathe(x,0,z,[(.17,0),(.2,.16),(.12,.38),(0,.52)],(.80,.65,.33),THATCH,9)
    m.cyl(.62,0,.55,.14,.13,C['stoned'],STONE,10);m.beam((.5,.17,.55),(.95,.2,.6),.02,C['wood'],TIMBER);m.fence(.2,.95,.95,.95);m.fence(.95,.95,.95,.0)
@reg('garden')
def _(m):
    m.hall(-.45,-.45,.75,.7,0,.45,C['mud'],EARTH,C['wood'],front='d',back='p',base=0);m.gable(-.45,-.45,1.1,1.1,.45,.38,C['thatch'],0,0,THATCH,wall=(C['mud'],EARTH,.75,.7),thick=.07)
    for i,(x,z,w,d) in enumerate([(.5,-.55,.75,.62),(.5,.25,.75,.62),(-.4,.55,.8,.62)]):
        for k in range(3):
            zz=z-d/2+.1+k*.2;m.box(x,0,zz,w,.05,.13,C['soil'],EARTH,.5)
            for q in range(6): m.leaves(x-w/2+.08+q*.125,.09,zz,.05,.05,.05,3,.05,[(.42,.62,.30),(.55,.68,.32),(.35,.52,.35)][i])
    m.fence(-.95,.95,.95,.95);m.fence(.95,.95,.95,-.95);m.lathe(.0,0,-.85,[(.1,0),(.13,.11),(0,.1)],C['bamboo'],THATCH,8)
@reg('mulberry')
def _(m):
    m.hall(-.4,-.45,.9,.75,0,.5,C['plaster'],PLASTER,C['wood'],front='dw',back='p',base=.04);m.gable(-.4,-.45,1.25,1.2,.52,.4,wall=(C['plaster'],PLASTER,.9,.75))
    for x,z in((.55,-.6),(.62,.05),(.45,.65),(-.15,.62),(-.7,.6)): m.beam((x,0,z),(x+.02,.3,z),.035,C['dark'],TIMBER,5);m.leaves(x,.48,z,.24,.2,.24,26,.12,(.40,.60,.30))
    for k in range(3): m.lathe(-.05,.1+.12*k,.0,[(.17,0),(.18,.03),(.0,.03)],C['bamboo'],THATCH,9)
@reg('teafarm')
def _(m):
    m.hall(-.45,-.5,.8,.65,0,.46,C['mud'],EARTH,C['wood'],front='wd',back='p',base=0);m.gable(-.45,-.5,1.15,1.05,.46,.36,wall=(C['mud'],EARTH,.8,.65))
    for k in range(4):
        z=-.6+.42*k;x0=.12 if z<-.05 else -.85
        n=int((.92-x0)/.17)
        for i in range(n): m.leaves(x0+.09+.17*i,.12,z+.05*math.sin(i*.6),.11,.1,.12,9,.075,(.26,.50,.30))
    m.lathe(-.15,0,-.02,[(.1,0),(.13,.13),(0,.14)],C['bamboo'],THATCH,8)
@reg('weaver')
def _(m):
    y=m.hall(-.45,-.25,1.75,1.05,0,.62,C['plaster'],PLASTER,C['indigo'],front='wwd',back='ww');m.gable(-.45,-.25,2.1,1.6,y-.01,.52,wall=(C['plaster'],PLASTER,1.75,1.05))
    for k in range(3):
        z=-.55+.55*k
        for q in(0,1): m.beam((.72+.62*q,0,z),(.72+.62*q,.82,z),.02,C['bamboo'],TIMBER)
        m.beam((.68,.82,z),(1.38,.82,z),.014,C['bamboo'],TIMBER);c=[C['crim'],C['teal'],C['ochre'],C['indigo'],C['pink'],C['white']]
        for i in range(2):
            x=.77+.3*i;cc=c[(k*2+i)%6];m.quad((x,.12,z+.01),(x+.25,.12,z+.01),(x+.25,.82,z+.01),(x,.82,z+.01),cc,CLOTH,1,3);m.quad((x+.25,.12,z-.01),(x,.12,z-.01),(x,.82,z-.01),(x+.25,.82,z-.01),cc,CLOTH,1,3)
    for i in range(3): m.lathe(-1.1+.42*i,0,.72,[(.15,0),(.16,.2),(.13,.2),(.0,.16)],[C['indigo'],C['crim'],C['ochre']][i],PLANK,9)
@reg('winery')
def _(m):
    y=m.hall(-.1,-.35,1.55,1.0,0,.62,C['plaster'],PLASTER,C['wood'],front='odw',back='ww');m.gable(-.1,-.35,1.9,1.56,y-.01,.54,wall=(C['plaster'],PLASTER,1.55,1.0))
    for i in range(9): m.jar(-.75+.24*(i%5)+.1*(i//5),0,.45+.24*(i//5),.10);m.lathe(-.75+.24*(i%5)+.1*(i//5),.2,.45+.24*(i//5),[(.06,0),(.04,.03),(0,.04)],C['crim'],CLOTH,6)
    m.flag(.82,0,.6,1.35,.2,.62,C['ochre'])
@reg('tearoast')
def _(m):
    y=m.hall(-.1,-.3,1.5,.95,0,.6,C['mud'],EARTH,C['wood'],front='dww',back='ww');m.gable(-.1,-.3,1.85,1.5,y-.01,.5,wall=(C['mud'],EARTH,1.5,.95));m.box(.5,.68,-.55,.2,.6,.2,C['brick'],BRICK)
    for i in range(6): m.lathe(-.7+.3*(i%3),.16,.5+.3*(i//3),[(.12,0),(.13,.025),(0,.02)],(.36,.42,.24),THATCH,9)
    m.box(-.4,0,.65,.95,.15,.66,C['bamboo'],PLANK);m.box(.55,0,.6,.34,.24,.34,C['brick'],BRICK);m.lathe(.55,.24,.6,[(.15,.0),(.17,.06),(.1,.02),(0,.0)],C['iron'],PLAIN,9)
@reg('dragonkiln')
def _(m): # 龙窑 2x4
    n=9
    for i in range(n):
        z0=1.55-i*.36;h=.02+i*.085;m.box(-.2,0,z0-.18,1.0,h+.12,.37,C['stoned'],STONE)
        pr=[(-.42,0),(-.40,.22),(-.26,.40),(0,.47),(.26,.40),(.40,.22),(.42,0)]
        for a,b in zip(pr[:-1],pr[1:]):
            y0=h+.1;y1=h+.1+.085;m.poly([(-.2+a[0],y0+a[1],z0),(-.2+a[0],y1+a[1],z0-.36),(-.2+b[0],y1+b[1],z0-.36),(-.2+b[0],y0+b[1],z0)][::-1],(.66,.42,.30),BRICK)
        if i%2: m.cyl(.12,h+.42,z0-.18,.05,.1,(.5,.32,.22),BRICK,6)
    m.poly([(-.62,.12,1.55),(.22,.12,1.55),(.2,.34,1.55),(.06,.52,1.55),(-.2,.59,1.55),(-.46,.52,1.55),(-.6,.34,1.55)],(.6,.4,.28),BRICK);m.quad((-.34,.12,1.56),(-.06,.12,1.56),(-.08,.38,1.56),(-.32,.38,1.56),(1,.5,.14),FIRE)
    m.box(-.2,.8,-1.75,.5,.9,.3,(.6,.4,.28),BRICK,taper=.8)
    for i in range(4): m.beam((.42 if i%2 else -.82,0,1.0-1.6*(i//2)),(.42 if i%2 else -.82,1.25+.3*(i//2),1.0-1.6*(i//2)),.03,C['wood'],TIMBER)
    m.push(-.2,0,.1,rx=.19);m.gable(0,0,1.5,2.2,1.32,.3);m.pop()
    for k in range(3):
        m.box(.72,.05+.2*k,.6,.36,.025,1.1,C['plank'],PLANK)
        for i in range(5): m.lathe(.72,.075+.2*k,.18+.21*i,[(.03,0),(.055,.05),(.05,.09),(.025,.12),(.03,.14),(0,.14)],[(.72,.84,.80),(.90,.93,.92),(.55,.72,.68)][(i+k)%3],PLAIN,7)
    [m.beam((.72+a*.17,0,.6+b*.54),(.72+a*.17,.6,.6+b*.54),.014,C['wood'],TIMBER) for a in(-1,1) for b in(-1,1)]
@reg('papermill')
def _(m): # 2x3
    y=m.hall(-.1,-.75,1.6,1.0,0,.6,C['plaster'],PLASTER,C['wood'],front='wod',back='ww');m.gable(-.1,-.75,1.95,1.55,y-.01,.5,wall=(C['plaster'],PLASTER,1.6,1.0))
    for i in range(2): m.box(-.45+.8*i,0,.25,.6,.24,.5,C['stoned'],STONE);m.quad((-.7+.8*i,.215+.03,.45),(-.2+.8*i,.245,.45),(-.2+.8*i,.245,.05),(-.7+.8*i,.245,.05),(.86,.84,.74),PLAIN)
    for k in range(3):
        z=.75+.28*k;m.quad((-.8,.02,z+.12),(.8,.02,z+.12),(.8,.52,z-.05),(-.8,.52,z-.05),C['bamboo'],PLANK,2,1);m.quad((.8,.02,z+.11),(-.8,.02,z+.11),(-.8,.52,z-.06),(.8,.52,z-.06),C['bamboo'],PLANK,2,1)
        for i in range(4): x=-.72+.38*i;m.quad((x,.08,z+.11),(x+.3,.08,z+.11),(x+.3,.46,z-.02),(x,.46,z-.02),C['white'],PLAIN)
@reg('bookshop')
def _(m):
    y=m.hall(0,-.25,1.6,1.05,0,.64,C['plaster'],PLASTER,C['dark'],front='wdw',back='ww');m.skirt([(-1.0,.55),(1.0,.55),(1.0,-1.05),(-1.0,-1.05)],[(-.7,.2),(.7,.2),(.7,-.7),(-.7,-.7)],y-.02,y+.2,.07);y=m.hall(0,-.25,1.35,.85,y+.12,.42,C['plaster'],PLASTER,C['dark'],front='wwww',back='ww',base=0);m.xieshan(0,-.25,1.8,1.3,y-.01,.5,lift=.12)
    m.box(-.5,0,.62,.7,.26,.26,C['dark'],PLANK)
    for i in range(6): m.box(-.77+.11*i,.26,.62,.08,.04+.02*(i%3),.13,[C['indigo'],C['white'],C['ochre']][i%3],PLAIN,9)
    m.flag(.84,0,.7,1.2,.17,.55,C['white'])
@reg('carpenter')
def _(m):
    m.hall(-.15,-.35,1.45,.95,0,.62,C['plank'],PLANK,C['wood'],front='ood',back='pp');m.gable(-.15,-.35,1.85,1.5,.68,.48,wall=(C['plank'],PLANK,1.45,.95))
    for i in range(5): m.box(.62,.0+.05*i,.55,.24,.045,.8,(.66,.49,.31),PLANK)
    m.box(-.35,.22,.62,.9,.05,.26,C['plank'],PLANK);[m.beam((-.35+q*.38,0,.62),(-.35+q*.38,.22,.62),.025,C['wood'],TIMBER) for q in(-1,1)];m.box(-.75,0,.35,.22,.22,.22,C['red'],TIMBER)
@reg('dock')
def _(m): # 3x4 +Z 临水
    m.box(0,0,-1.1,2.94,.08,1.75,C['stone'],STONE);y=m.hall(-.45,-1.2,1.7,1.0,.08,.66,C['plaster'],PLASTER,C['red'],front='wodw',back='www');m.gable(-.45,-1.2,2.05,1.56,y-.01,.54,wall=(C['plaster'],PLASTER,1.7,1.0))
    m.box(0,.0,.85,2.3,.07,2.2,C['plank'],PLANK,bottom=True)
    [m.beam((x,-.9,z),(x,.26,z),.045,C['wood'],TIMBER,6) for x in(-1.05,0,1.05) for z in(.3,1.1,1.88)]
    for i in range(6): m.box(.75+.26*(i%2),.08+.22*(i//4),-.75+.27*((i//2)%2),.24,.21,.24,C['plank'],PLANK,9)
    for i in range(5): m.lathe(-.85+.2*i,.07,.35+.06*(i%2),[(.08,0),(.10,.07),(.08,.15),(.02,.18)],(.82,.74,.55),CLOTH,7)
    m.beam((.95,.08,.2),(.95,1.3,.2),.04,C['wood'],TIMBER,6);m.beam((.95,1.25,.2),(.2,1.45,1.3),.028,C['wood'],TIMBER);m.beam((.2,1.45,1.3),(.2,.6,1.3),.008,C['plank'],TIMBER,3);m.box(.2,.42,1.3,.22,.18,.22,C['plank'],PLANK,9);m.flag(-1.3,0,-.3,1.5,.2,.7,C['crim']);m.lantern(1.2,.7,-.3,.055)
@reg('yamen')
def _(m): # 4x4 县衙
    m.box(0,0,0,3.94,.06,3.94,C['stone'],STONE);y=m.hall(0,-.95,2.3,1.2,.06,.82,C['plaster'],PLASTER,C['red'],front='wdddw',back='wpw',base=.2);m.xieshan(0,-.95,3.0,1.9,y-.01,.85,C['tile'],.2)
    for q in(-1,1): m.hall(q*1.5,.55,.66,1.5,.06,.52,C['plaster'],PLASTER,C['red'],front='w',back='w');m.push(q*1.5,0,.55,ry=pi/2);m.gable(0,0,1.85,1.0,.64,.34);m.pop()
    m.wallrun(-1.95,1.9,-.55,1.9,.5);m.wallrun(.55,1.9,1.95,1.9,.5);m.hall(0,1.75,1.1,.4,.06,.62,C['red'],TIMBER,C['red'],front='o',back='o',base=0);m.gable(0,1.75,1.5,.76,.67,.3,lift=.1)
    m.box(.9,.06,1.2,.05,.5,.05,C['red'],TIMBER);m.beam((.72,.5,1.2),(.72,.5,1.4),.13,C['crim'],CLOTH,10);m.flag(-.75,.06,1.5,1.6,.2,.75,C['crim']);m.flag(1.15,.06,1.55,1.6,.2,.75,C['crim'])
@reg('escort')
def _(m): m.hall(0,-.3,1.7,1.0,0,.66,C['plaster'],PLASTER,C['dark'],front='wddw',back='ww');m.gable(0,-.3,2.0,1.56,.73,.52,wall=(C['plaster'],PLASTER,1.7,1.0));[m.flag(q*.8,0,.7,1.4,.18,.7,C['crim']) for q in(-1,1)];[m.beam((-.4+.12*i,0,.5),(-.4+.12*i,.85,.42),.012,C['wood'],TIMBER) for i in range(6)];m.beam((-.5,.55,.45),(.3,.55,.45),.015,C['wood'],TIMBER)
# ============ 水利 / 小品 ============
@reg('wheel')
def _(m): # 水轮（单独转动，轴沿 X，圆心原点）
    n=16
    for q in(-.13,.13):
        for i in range(n):
            a,b=2*pi*i/n,2*pi*(i+1)/n;m.beam((q,.85*math.cos(a),.85*math.sin(a)),(q,.85*math.cos(b),.85*math.sin(b)),.022,C['wood'],TIMBER)
            if i%2==0: m.beam((q,0,0),(q,.85*math.cos(a),.85*math.sin(a)),.016,C['wood'],TIMBER)
    for i in range(n): a=2*pi*i/n;m.push(0,0,0,rx=a);m.box(0,.78,0,.26,.2,.02,C['plank'],PLANK,9);m.beam((-.16,.86,.03),(.1,.86,.1),.035,C['bamboo'],TIMBER,5);m.pop()
    m.beam((-.32,0,0),(.32,0,0),.05,C['wood'],TIMBER,8)
@reg('waterwheel')
def _(m): # 1x2 支架 水轮中心(0,.62,.35)
    for q in(-.3,.3): m.beam((q,-.5,.05),(q,.7,.35),.035,C['wood'],TIMBER);m.beam((q,-.5,.65),(q,.7,.35),.035,C['wood'],TIMBER)
    m.box(0,1.32,-.25,.2,.03,1.3,C['bamboo'],PLANK,bottom=True);[m.box(q*.1,1.35,-.25,.02,.07,1.3,C['bamboo'],PLANK) for q in(-1,1)];[m.beam((q*.14,0,-.8),(0,1.32,-.8),.02,C['bamboo'],TIMBER) for q in(-1,1)]
    m.box(0,0,-.75,.5,.14,.4,C['stone'],STONE)
@reg('pavilion')
def _(m):
    m.lathe(0,0,0,[(.86,0),(.86,.12),(.0,.12)],C['stone'],STONE,6,False);P=m.ngon(0,0,.62,6)
    for i,(x,z) in enumerate(P): m.beam((x,.12,z),(x,.95,z),.035,C['red'],TIMBER,6);x2,z2=P[(i+1)%6];i!=4 and (m.beam((x,.3,z),(x2,.3,z2),.03,C['red'],TIMBER));m.beam((x,.92,z),(x2,.92,z2),.03,C['red'],TIMBER)
    m.cuanjian(0,0,1.0,6,.94,.72,C['tileg'],.18,.08,off=0);m.cyl(0,.12,0,.14,.2,C['stoned'],STONE,8)
@reg('paifang')
def _(m): # 3x1
    for x in(-1.2,-.6,.6,1.2): h=1.35 if abs(x)<1 else 1.05;m.box(x,0,0,.12,h,.12,C['red'],TIMBER);m.box(x,0,0,.2,.2,.32,C['stone'],STONE)
    m.box(0,1.1,0,1.3,.2,.07,C['teal'],TIMBER);m.box(0,1.13,.04,.5,.14,.02,C['gold'],PLAIN);[m.box(q*.9,.82,0,.6,.15,.06,C['teal'],TIMBER) for q in(-1,1)];m.gable(0,0,1.6,.5,1.35,.28,C['tileg'],.13);[m.gable(q*.92,0,.72,.42,1.05,.2,C['tileg'],.1) for q in(-1,1)]
@reg('stonelamp')
def _(m): m.box(0,0,0,.3,.08,.3,C['stone'],STONE);m.cyl(0,.08,0,.05,.34,C['stone'],STONE,6);m.box(0,.42,0,.2,.16,.2,C['stone'],STONE);m.lathe(0,.43,0,[(.12,0),(.12,.13),(0,.13)],C['crim'],LANTERN,8);m.cuanjian(0,0,.22,4,.58,.16,C['stone'],.03,0,0)
@reg('rockery')
def _(m):
    for i,(x,z,r,sy) in enumerate([(0,0,.26,2.3),(.22,.12,.17,1.6),(-.2,.14,.16,1.3)]): m.rock(x,0,z,r,(.66,.70,.70),sy,i+20)
    m.leaves(.25,.12,-.2,.16,.12,.16,12,.09,(.35,.55,.32))
@reg('flowerbed')
def _(m):
    m.box(0,0,0,.9,.07,.9,C['stone'],STONE);m.box(0,.05,0,.76,.04,.76,C['soil'],EARTH)
    for i in range(9): m.leaves(-.26+.26*(i%3),.15,-.26+.26*(i//3),.13,.09,.13,8,.075,[(.86,.45,.48),(.93,.80,.55),(.40,.58,.32),(.78,.40,.62)][i%4])
@reg('lotuspond')
def _(m): # 2x2
    m.lathe(0,0,0,[(.96,0),(.96,.09),(.84,.09),(.82,.03),(.0,.03)],C['stoned'],STONE,14,False);m.lathe(0,.035,0,[(.82,.01),(0,.012)],(.28,.45,.44),PLAIN,14)
    for i in range(15): a=i*2.4;r=.18+.045*i;x,z=r*math.cos(a),r*math.sin(a);m.lathe(x,.06+.02*(i%4),z,[(.11,.01),(0,0)],(.30,.52,.33),PLAIN,8);i%4==0 and m.lathe(x+.06,.1,z,[(.02,0),(.06,.06),(.05,.12),(0,.08)],C['pink'],PLAIN,6)
@reg('dyke')
def _(m): # 1格土堤
    pr=[(-.5,0),(-.3,.36),(.3,.36),(.5,0)]
    for sx in(0,): 
        for a,b in zip(pr[:-1],pr[1:]): m.quad((-.5,a[1],-a[0]),(.5,a[1],-a[0]),(.5,b[1],-b[0]),(-.5,b[1],-b[0]),(.60,.50,.34) if a[1]!=b[1] else (.70,.60,.42),EARTH,2,2)
    for i in range(6): m.leaves(-.4+.16*i,.16,.38*(1 if i%2 else -1),.07,.05,.05,3,.07,(.42,.56,.32))
@reg('seawall')
def _(m):
    for k in range(4): m.box(0,.14*k,0,1.0,.145,1.0-.13*k,(.66,.65,.60),STONE,.34)
@reg('bridgeseg')
def _(m): # 1格木桥 桥面y=0
    m.box(0,-.06,0,1.0,.06,.86,C['plank'],PLANK,.25,True)
    for q in(-1,1): m.beam((-.5,.2,q*.41),(.5,.2,q*.41),.018,C['red'],TIMBER);[m.beam((x,-.02,q*.41),(x,.24,q*.41),.02,C['red'],TIMBER) for x in(-.5,0,.5)];m.beam((0,-1.1,q*.34),(0,-.05,q*.34),.045,C['wood'],TIMBER,6);m.box(0,-.12,q*.34,1.0,.07,.07,C['wood'],TIMBER)
# ============ 名胜（分段） ============
def hongqiao(m,part):
    """虹桥: 沿 X 跨 18 格, 宽 3; 拱高 2.6"""
    L=9.0;H=2.5;f=lambda x:H*(1-(x/L)**2)*.98+.12
    if part==0:
        for q in(-1,1): m.box(q*8.6,-1.2,0,1.5,1.62,3.3,C['stone'],STONE,.4);m.box(q*9.3,0,0,1.0,.24,3.0,C['stone'],STONE);[m.box(q*7.7,-1.2,z,.3,1.5,.3,C['stoned'],STONE) for z in(-1.2,1.2)]
    if part==1: # 编木拱骨
        K=[(-9,-6,-3,0,3,6,9),(-7.5,-4.5,-1.5,1.5,4.5,7.5)]
        for j in range(7):
            z=-1.2+.4*j;ks=K[j%2]
            for a,b in zip(ks[:-1],ks[1:]): m.beam((a,f(a)-.34,z),(b,f(b)-.34,z),.085,C['red'],TIMBER,6)
        for a in(-7.5,-6,-4.5,-3,-1.5,0,1.5,3,4.5,6,7.5): m.beam((a,f(a)-.22,-1.45),(a,f(a)-.22,1.45),.08,(.18,.42,.36),TIMBER,6)
    if part==2:
        n=36
        for i in range(n):
            a,b=-9+i*.5,-8.5+i*.5;m.quad((a,f(a)-.05,1.42),(b,f(b)-.05,1.42),(b,f(b)-.05,-1.42),(a,f(a)-.05,-1.42),C['plank'],PLANK,1,5);m.quad((a,f(a)-.12,-1.42),(b,f(b)-.12,-1.42),(b,f(b)-.12,1.42),(a,f(a)-.12,1.42),C['wood'],PLANK,1,3)
            for q in(-1,1): z=q*1.42;A=(a,f(a)-.16,z);B=(b,f(b)-.16,z);D=(b,f(b)-.02,z);E=(a,f(a)-.02,z);m.quad(*((A,B,D,E) if q>0 else (B,A,E,D)),C['red'],TIMBER)
    if part==3:
        n=36
        for q in(-1,1):
            for i in range(n+1): a=-9+i*.5;m.beam((a,f(a)-.05,q*1.36),(a,f(a)+.36,q*1.36),.028,C['red'],TIMBER);
            for i in range(n):
                a,b=-9+i*.5,-8.5+i*.5
                for h in(.34,.18): m.beam((a,f(a)+h,q*1.36),(b,f(b)+h,q*1.36),.022 if h<.3 else .03,(.20,.45,.38) if h<.3 else C['red'],TIMBER)
            for x in(-8.6,8.6): m.beam((x,.2,q*1.6),(x,3.0,q*1.6),.05,C['wood'],TIMBER,6);m.lathe(x,2.95,q*1.6,[(.1,0),(.14,.08),(.05,.16),(0,.3)],C['gold'],PLAIN,8);m.lantern(x,2.4,q*1.6+.16,.09)
        for i,x in enumerate((-5.5,-3.2,3.0,5.2)):
            z=(-1,1)[i%2]*.98;m.awning(x,f(x)+.72,z-.28,.8,.56,[C['indigo'],C['ochre'],C['white'],C['teal']][i],.08,False);[m.beam((x+q*.36,f(x),z+k),(x+q*.36,f(x)+.72,z+k),.014,C['wood'],TIMBER) for q in(-1,1) for k in(-.26,.26)];m.box(x,f(x)-.03,z,.6,.24,.3,C['plank'],PLANK)
for i in range(4): reg(f'w_bridge{i}',dist=1.2)(lambda m,i=i:hongqiao(m,i))
def pagoda(m,part):
    """八角七层宝塔 5x5: part0 台基 1 下三层 2 上四层 3 塔刹"""
    n=8;off=pi/8
    if part==0: m.box(0,0,0,4.9,.22,4.9,C['stone'],STONE);m.lathe(0,.22,0,[(2.0,0),(2.0,.25),(1.8,.25),(1.8,.4),(0,.4)],C['stoned'],STONE,8,False);[m.box(0+dx*2.0,.22,dz*2.0,.5 if dx==0 else .6,.12,.6 if dx==0 else .5,C['stone'],STONE) for dx,dz in((0,1),(1,0),(0,-1),(-1,0))];return
    y=.62;r=1.38
    for k in range(7):
        h=.92-.055*k
        if (part==1 and k<3) or (part==2 and k>=3):
            P=m.ngon(0,0,r,n,off)
            for i in range(n):
                a,b=P[i],P[(i+1)%n];A,B=v(a[0],y,a[1]),v(b[0],y,b[1]);U=v(0,h,0);m.quad(A,B,B+U,A+U,C['plaster'],PLASTER,2,2);q=(B-A)*.24;o=np.cross(B-A,(0,1,0));o=-o/np.linalg.norm(o)*.015;o=v(((A+B)/2)[0],0,((A+B)/2)[2]);o=o/np.linalg.norm(o)*.015
                if i%2==0: m.quad(A+q+o,B-q+o,B-q+o+U*.72,A+q+o+U*.72,C['red'],PLANK);m.quad(A+q*1.3+o*2+U*.3,B-q*1.3+o*2+U*.3,B-q*1.3+o*2+U*.66,A+q*1.3+o*2+U*.66,C['paper'],PAPER,uv01=True)
                else: m.quad(A+q+o+U*.3,B-q+o+U*.3,B-q+o+U*.74,A+q+o+U*.74,C['paper'],PAPER,uv01=True)
                m.beam(A,A+U,.05,C['red'],TIMBER,5);m.beam(A+U*.97,B+U*.97,.05,C['red'],TIMBER,4);m.beam(A+U*.86,B+U*.86,.03,(.18,.42,.36),TIMBER,4)
            m.skirt(m.ngon(0,0,r+.52,n,off),m.ngon(0,0,r-.10 if k<6 else .12,n,off),y+h-.02,y+h+(.30 if k<6 else .75),.14,.07,C['tile'],.1,.035)
            Q=m.ngon(0,0,r+.02,n,off)
            if k<6:
                for i in range(n): a,b=Q[i],Q[(i+1)%n];yy=y+h+.36;m.beam((a[0],yy+.12,a[1]),(b[0],yy+.12,b[1]),.02,C['red'],TIMBER)
                for (px,pz) in m.ngon(0,0,r+.56,n,off): m.lathe(px,y+h-.03,pz,[(.035,0),(.03,.06),(0,.08)],C['gold'],PLAIN,5)
        y+=h+.24;r-=.125
    if part==3: m.lathe(0,y+.40,0,[(.2,0),(.24,.1),(.1,.18),(.06,.3)],C['gold'],PLAIN,8);[m.lathe(0,y+.72+.15*i,0,[(.05,0),(.18-.018*i,.04),(.05,.09)],C['gold'],PLAIN,10) for i in range(6)];m.beam((0,y+.4,0),(0,y+2.0,0),.03,C['gold'],PLAIN,6);m.lathe(0,y+1.7,0,[(0,0),(.09,.08),(.05,.18),(0,.34)],C['gold'],PLAIN,8)
for i in range(4): reg(f'w_pagoda{i}',dist=1.0)(lambda m,i=i:pagoda(m,i))
def tower(m,part):
    """望海楼 6x6"""
    R=lambda a:[(-a,a),(a,a),(a,-a),(-a,-a)]
    if part==0:
        m.box(0,0,0,5.8,1.25,5.8,C['stone'],STONE,.5,taper=.92);
        for q in(-1,1):
            for i in range(15): t=-2.6+i*.371;m.box(t,1.25,q*2.6,.2,.2,.14,C['stone'],STONE,9);m.box(q*2.6,1.25,t,.14,.2,.2,C['stone'],STONE,9)
        for i in range(8): m.box(0,0,2.72+.16*(7-i)*.9,1.4,.155*(i+1),.16,C['stoned'],STONE,9)
        m.quad((-.5,0,2.905),(.5,0,2.905),(.5,0,2.9),(-.5,0,2.9),C['dark'],PLANK);return
    y=1.25
    for k in range(3):
        w=3.7-.62*k;h=.95-.05*k
        if part==1 and k==0 or part==2 and k==1 or part==3 and k==2:
            y2=m.hall(0,0,w,w,y,h,C['plaster'],PLASTER,C['red'],front='wddddw' if k==0 else 'wwwww',back='wwwww',base=.1 if k==0 else 0);a=w/2
            for q in(-1,1):
                for i in range(4): t=-a+w*(i+.5)/4;m.push(q*(a+.012),y+.35*h,t,ry=q*pi/2);m.quad((-.26,0,0),(.26,0,0),(.26,.5*h,0),(-.26,.5*h,0),C['paper'],PAPER,uv01=True);m.pop()
            g=C['tileg']
            if k<2:
                m.skirt(R(a+.55),R(a-.28),y2-.02,y2+.36,.24,.1,g,.1,.04);b=a+.02
                for q in(-1,1): m.beam((-b,y2+.52,q*b),(b,y2+.52,q*b),.028,C['red'],TIMBER);m.beam((q*b,y2+.52,-b),(q*b,y2+.52,b),.028,C['red'],TIMBER);[m.beam((-b+2*b*i/10,y2+.22,q*b),(-b+2*b*i/10,y2+.52,q*b),.018,C['red'],TIMBER) for i in range(11)];[m.lantern(q*(a+.4),y2-.16,z*(a+.4),.09) for z in(-1,1)]
            else: m.xieshan(0,0,w+1.1,w+.9,y2-.01,1.25,g,.3,.1)
        y+=h+(.1 if k==0 else 0)+.30
for i in range(4): reg(f'w_tower{i}',dist=1.0)(lambda m,i=i:tower(m,i))
def library(m,part):
    """藏书阁 6x6"""
    R=lambda a,b,z=0:[(-a,z+b),(a,z+b),(a,z-b),(-a,z-b)];g=(.20,.27,.36)
    if part==0:
        m.box(0,0,0,5.9,.35,5.9,C['stone'],STONE,.5);m.box(0,.35,-.5,5.1,.5,4.0,C['stone'],STONE,.5,taper=.97);[m.box(0,.35,1.55+.15*(3-i),1.6,.125*(i+1),.16,C['stoned'],STONE,9) for i in range(4)]
        for q in(-1,1):
            m.beam((q*2.85,.65,-2.8),(q*2.85,.65,2.8),.03,C['stone'],STONE);[m.box(q*2.85,.35,-2.8+.7*i,.09,.36,.09,C['stone'],STONE,9) for i in range(9)];m.lathe(q*1.9,.35,2.3,[(.34,0),(.34,.08),(.28,.08),(.28,.05),(0,.05)],C['stoned'],STONE,12);m.rock(q*2.3,.35,2.0,.2,(.66,.7,.7),2.0,5)
    if part==1:
        y=m.hall(0,-.5,4.4,2.6,.85,.95,C['plaster'],PLASTER,C['red'],front='wwdddww',back='wwpppww',base=.08);m.skirt(R(2.85,1.95,-.5),R(1.85,.95,-.5),y-.02,y+.42,.24,.1,g,.1,.04)
    if part==2:
        y=2.2;y=m.hall(0,-.5,3.7,1.95,y,.85,C['plaster'],PLASTER,C['red'],front='wwwwwww',back='wwwwwww',base=0)
        for q in(-1,1): m.beam((-1.95,2.45,-.5+q*1.08),(1.95,2.45,-.5+q*1.08),.03,C['red'],TIMBER);m.beam((q*1.95,2.45,-1.58),(q*1.95,2.45,.58),.03,C['red'],TIMBER)
        m.skirt(R(2.4,1.5,-.5),R(1.45,.6,-.5),y-.02,y+.38,.22,.09,g,.1,.04);y=m.hall(0,-.5,2.9,1.2,y+.25,.6,C['plaster'],PLASTER,C['red'],front='wwwww',back='wwwww',base=0);m.xieshan(0,-.5,4.0,2.3,y-.01,1.15,g,.28,.1)
    if part==3:
        for q in(-1,1):
            m.hall(q*2.35,1.2,.9,1.9,.35,.62,C['plaster'],PLASTER,C['red'],front='w',back='w',base=.05);m.push(q*2.35,0,1.2,ry=pi/2);m.gable(0,0,2.3,1.35,1.01,.45,g);m.pop();m.lantern(q*1.5,1.5,1.3,.1);m.lantern(q*.8,1.5,1.3,.1)
            m.beam((q*1.45,.35,2.5),(q*1.42,1.2,2.5),.05,C['dark'],TIMBER,6);m.leaves(q*1.42,1.45,2.5,.45,.4,.45,70,.16,(.20,.40,.32))
        m.box(0,1.62,.86,1.1,.26,.05,C['dark'],PLANK);m.box(0,1.66,.89,.9,.18,.02,C['gold'],PLAIN)
for i in range(4): reg(f'w_library{i}',dist=1.0)(lambda m,i=i:library(m,i))
def scaffold(m):
    for x in(-.5,.5):
        for z in(-.5,.5): m.beam((x,0,z),(x,1.0,z),.022,C['bamboo'],TIMBER)
    for z in(-.5,.5): m.beam((-.55,.5,z),(.55,.5,z),.018,C['bamboo'],TIMBER);m.beam((-.5,0,z),(.5,1,z),.014,C['bamboo'],TIMBER)
    for x in(-.5,.5): m.beam((x,.98,-.55),(x,.98,.55),.018,C['bamboo'],TIMBER)
    m.box(0,.5,.4,1.0,.025,.2,C['plank'],PLANK,bottom=True)
R['scaffold']=(scaffold,{})
# ============ 舟船 ============
def hull(m,L,W,H,col,n=9,sheer=.35):
    P=[]
    for i in range(n+1):
        t=i/n;x=-L/2+L*t;b=W/2*(1-abs(2*t-1)**2.6)*.9+W/2*.12*(1 if t<.5 else .7);y=H+sheer*H*abs(2*t-1)**2.2;P.append((x,b,y))
    for (x0,b0,y0),(x1,b1,y1) in zip(P[:-1],P[1:]):
        for q in(1,-1):
            A=[(x0,y0,q*b0),(x0,-.02,q*b0*.55),(x1,-.02,q*b1*.55),(x1,y1,q*b1)];m.poly(A if q>0 else A[::-1],col,PLANK);m.beam((x0,y0,q*b0),(x1,y1,q*b1),.02*W+.012,np.array(col)*.7,TIMBER,4)
        d=.72*H;m.poly([(x0,d+(y0-H),b0*.95),(x1,d+(y1-H),b1*.95),(x1,d+(y1-H),-b1*.95),(x0,d+(y0-H),-b0*.95)],C['plank'],PLANK)
    for k in(0,-1): x,b,y=P[k];A=[(x,y,b),(x,y,-b),(x,-.02,-b*.55),(x,-.02,b*.55)];m.poly(A if k==0 else A[::-1],col,PLANK)
def sail(m,x,y,z,w,h,col=(.80,.69,.47)):
    m.beam((x,.1,z),(x,y+h+.15,z),.035,C['wood'],TIMBER,6,r2=.02)
    n=7
    for i in range(n):
        a,b=y+h*i/n,y+h*(i+1)/n;wa,wb=w*(1-.10*i/n),w*(1-.10*(i+1)/n);bz=lambda u:.10*w*(1-u*u)
        for j in range(4):
            u0,u1=-1+j*.5,-.5+j*.5;f=lambda u,ww,yy:(x+.04+bz(u),yy,z+u*ww/2+ww*.12);Q=[f(u0,wa,a),f(u0,wb,b),f(u1,wb,b),f(u1,wa,a)];c=np.array(col)*(.92+.08*(i%2));m.poly(Q,c,THATCH);m.poly(Q[::-1],c*.85,THATCH)
        m.beam((x+.05,a,z-wa*.38),(x+.05,a,z+wa*.62),.013,C['bamboo'],TIMBER,3)
@reg('boat_cargo')
def _(m):
    hull(m,3.4,.95,.42,(.48,.33,.21));m.box(-.75,.32,0,1.15,.4,.66,C['plank'],PLANK);m.push(-.75,0,0);m.gable(0,0,1.4,.9,.72,.2,C['bamboo'],0,0,THATCH,thick=.03);m.pop();sail(m,.55,.75,0,1.25,1.9);sail(m,1.25,.7,0,.75,1.1)
    for i in range(6): m.lathe(.05+.2*(i%3),.33,-.2+.36*(i//3),[(.09,0),(.11,.08),(.08,.17),(.02,.2)],(.82,.74,.55),CLOTH,7)
    m.quad((-1.7,.0,.01),(-2.0,.0,.01),(-1.95,.55,.01),(-1.68,.55,.01),C['wood'],PLANK);m.quad((-2.0,.0,-.01),(-1.7,.0,-.01),(-1.68,.55,-.01),(-1.95,.55,-.01),C['wood'],PLANK);m.lantern(-1.45,.85,.3,.06)
@reg('boat_tribute')
def _(m):
    hull(m,4.4,1.2,.52,(.42,.20,.13));y=m.hall(-1.0,0,1.5,.8,.40,.5,C['red'],TIMBER,C['red'],front='www',back='www',base=0);m.xieshan(-1.0,0,1.85,1.15,y-.01,.42,C['tileg'],.1);sail(m,.75,.95,0,1.6,2.5,(.86,.50,.30));sail(m,1.7,.9,0,.95,1.5,(.86,.50,.30));m.flag(-1.95,.6,.2,1.3,.2,.6,C['crim']);[m.lantern(-1.8,.95,q*.45,.07) for q in(-1,1)]
@reg('boat_fish')
def _(m):
    hull(m,1.35,.42,.17,(.46,.33,.22),7,.6);pr=[(.17,0),(.15,.14),(0,.22),(-.15,.14),(-.17,0)]
    for a,b in zip(pr[:-1],pr[1:]): m.quad((-.32,.12+a[1],a[0]),(.22,.12+a[1],a[0]),(.22,.12+b[1],b[0]),(-.32,.12+b[1],b[0]),C['bamboo'],THATCH);m.quad((.22,.11+a[1],a[0]),(-.32,.11+a[1],a[0]),(-.32,.11+b[1],b[0]),(.22,.11+b[1],b[0]),C['bamboo'],THATCH)
    m.beam((-.5,.15,.1),(-1.0,.02,.3),.012,C['wood'],TIMBER)
@reg('boat_dragon')
def _(m):
    hull(m,3.6,.42,.2,(.70,.22,.12),14,.3);m.beam((1.7,.25,0),(2.05,.62,0),.07,C['gold'],PLAIN,6);m.lathe(2.12,.58,0,[(.02,0),(.1,.06),(.09,.14),(0,.2)],C['crim'],PLAIN,7);m.beam((2.1,.66,0),(2.35,.6,0),.05,C['gold'],PLAIN,5);[m.beam((2.08,.74,q*.05),(1.95,.92,q*.09),.015,C['gold'],PLAIN,4) for q in(-1,1)];m.beam((-1.7,.25,0),(-2.0,.55,0),.05,C['gold'],PLAIN,5);[m.beam((-1.2+.3*i,.24,q*.2),(-1.35+.3*i,.0,q*.62),.012,C['ochre'],TIMBER,3) for i in range(9) for q in(-1,1)];m.beam((0,.3,-.1),(0,.3,.1),.13,C['crim'],CLOTH,9)
# ============ 人物 / 牲畜  (UV.x = 部件: 0身 .25左腿 .5右腿 .75左臂 1右臂) ============
def person(m,kind):
    robe=C['white'];skin=(.87,.68,.52);hair=(.13,.11,.11);H=.30 # 总高约 .30
    st=len(m.UV);tag=lambda a,t:[m.UV.__setitem__(i,np.tile([t,0.],(len(m.UV[i]),1))) for i in range(a,len(m.UV))]
    long=kind in('woman','scholar','elder')
    a=len(m.UV);m.lathe(0,.085 if not long else .02,0,[(.052,0),(.044,.07 if not long else .13),(.038,.12 if not long else .185),(.02,.14 if not long else .205)],robe,CLOTH,8);m.cyl(0,.128 if not long else .13,0,.046,.012,(.3,.22,.18),PLAIN,8);tag(a,0)
    a=len(m.UV);m.lathe(0,.222,0,[(.0,0),(.027,.012),(.031,.03),(.024,.05),(.0,.058)],skin,SKIN,8);m.lathe(0,.243,-.004,[(.033,0),(.031,.02),(.018,.036),(0,.040)],hair,PLAIN,8)
    if kind in('man','porter','woman'): m.lathe(0,.279,-.006,[(.012,0),(.015,.01),(0,.022)],hair,PLAIN,6)
    if kind in('farmer','porter'): m.lathe(0,.258,0,[(.082,0),(.04,.026),(.0,.046)],(.80,.67,.40),THATCH,10);m.lathe(0,.257,0,[(0,.03),(.08,0)],(.55,.45,.27),THATCH,10)
    if kind=='scholar': m.box(0,.268,-.002,.05,.035,.05,(.14,.14,.16),CLOTH,9)
    if kind=='elder': m.lathe(0,.212,.026,[(.0,0),(.014,.016),(.0,.03)],(.9,.9,.88),PLAIN,5);m.beam((.07,0,.04),(.07,.22,.04),.006,C['wood'],TIMBER,4)
    tag(a,0)
    for k,q in((.25,-1),(.5,1)):
        a=len(m.UV);m.beam((q*.021,.0,0),(q*.021,.1,0),.016,(.32,.28,.26) if not long else robe,CLOTH,5);m.box(q*.021,0,.008,.026,.014,.045,(.16,.13,.12),PLAIN,9);tag(a,k)
    for k,q in((.75,-1),(1.0,1)):
        a=len(m.UV);m.beam((q*.043,.205,0),(q*.058,.128,.012),.016,robe,CLOTH,5,r2=.02 if long else .015);m.lathe(q*.059,.112,.014,[(0,0),(.011,.008),(0,.018)],skin,SKIN,5);tag(a,k)
    if kind=='porter':
        a=len(m.UV);m.beam((-.2,.212,0),(.2,.212,0),.007,C['bamboo'],TIMBER,4)
        for q in(-1,1): m.beam((q*.19,.21,0),(q*.19,.11,0),.003,C['wood'],TIMBER,3);m.lathe(q*.19,.05,0,[(.036,0),(.048,.05),(.02,.066),(0,.07)],(.74,.60,.36),THATCH,7)
        tag(a,0)
for k in('man','woman','farmer','porter','scholar','elder'): reg('p_'+k,rays=16,dist=.15)(lambda m,k=k:person(m,k))
def beast(m,k):
    if k=='ox':
        c=(.36,.28,.23);m.push(0,.2,0);m.beam((0,0,-.17),(0,.01,.15),.085,c,PLAIN,8,r2=.075);m.lathe(0,-.05,.2,[(0,0),(.05,.03),(.045,.09),(0,.12)],c,PLAIN,7);[m.beam((q*.03,.05,.21),(q*.1,.1,.19),.012,(.75,.7,.6),PLAIN,4,r2=.004) for q in(-1,1)];m.pop();[m.beam((q*.045,0,z),(q*.045,.16,z),.02,c,PLAIN,5) for q in(-1,1) for z in(-.14,.11)];m.beam((0,.22,-.17),(0,.08,-.2),.008,c,PLAIN,3)
    if k=='hen':
        c=(.72,.40,.20);m.lathe(0,.02,0,[(0,0),(.03,.012),(.034,.03),(.02,.05),(0,.055)],c,PLAIN,7);m.beam((0,.05,.022),(0,.085,.032),.013,c,PLAIN,5);m.beam((0,.082,.04),(0,.08,.058),.005,C['ochre'],PLAIN,3);m.box(0,.09,.03,.006,.016,.022,C['crim'],PLAIN,9);m.beam((0,.045,-.025),(0,.085,-.055),.013,(.2,.22,.2),PLAIN,4,r2=.003)
    if k=='duck': m.lathe(0,-.005,0,[(0,0),(.035,.012),(.038,.028),(.0,.045)],(.93,.91,.84),PLAIN,7);m.beam((0,.035,.028),(0,.075,.036),.012,(.93,.91,.84),PLAIN,5);m.beam((0,.073,.044),(0,.07,.068),.007,C['ochre'],PLAIN,3)
    if k=='crane': m.lathe(0,.12,0,[(0,0),(.035,.02),(.04,.045),(0,.075)],C['white'],PLAIN,7);m.beam((0,.17,.03),(0,.27,.05),.009,C['white'],PLAIN,4);m.beam((0,.27,.05),(0,.265,.1),.005,(.2,.2,.2),PLAIN,3);m.box(0,.274,.05,.012,.008,.014,C['crim'],PLAIN,9);[m.beam((q*.012,0,0),(q*.012,.13,0),.004,(.2,.2,.2),PLAIN,3) for q in(-1,1)];m.beam((0,.16,-.03),(0,.13,-.08),.02,(.15,.15,.16),PLAIN,4,r2=.004);
        
    if k=='gull':
        for q in(-1,1): m.poly([(0,0,.03),(q*.13,.02,.0),(q*.13,.02,-.03),(0,0,-.03)][::q],C['white'],PLAIN);m.poly([(0,-.002,.03),(q*.13,.018,.0),(q*.13,.018,-.03),(0,-.002,-.03)][::-q],C['white'],PLAIN)
        m.beam((0,0,-.05),(0,0,.06),.014,C['white'],PLAIN,5)
for k in('ox','hen','duck','crane','gull'): reg('a_'+k,rays=12,dist=.15)(lambda m,k=k:beast(m,k))
# ============ 草木山石 ============
def tree(m,k):
    r=m.r
    if k.startswith('broad'):
        s={'a':1,'b':.85,'c':1.15}[k[-1]];col={'a':(.27,.47,.31),'b':(.33,.52,.30),'c':(.20,.40,.33)}[k[-1]];m.beam((0,-.05,0),(.03,.42*s,.02),.05,(.33,.25,.19),TIMBER,5,r2=.035)
        for i in range(3): a=i*2.1+1;m.beam((.03,.38*s,.02),(.2*math.cos(a),.62*s,.2*math.sin(a)),.025,(.33,.25,.19),TIMBER,4,r2=.012)
        for i in range(4): a=i*1.75;q=.2*(i>0);m.leaves(q*math.cos(a),(.72+.10*(i==0)-.05*i*.5)*s,q*math.sin(a),.25*s,.19*s,.25*s,17,.155,col)
    if k.startswith('pine'):
        s=1 if k[-1]=='a' else 1.25;P=[(0,-.05,0),(.05,.4*s,.03),(-.04,.75*s,-.02),(.04,1.05*s,.02)];[m.beam(P[i],P[i+1],.05-.012*i,(.38,.26,.19),TIMBER,5,r2=.038-.012*i) for i in range(3)]
        for i,(h,q,rr) in enumerate([(.5,.2,.24),(.68,-.2,.25),(.86,.13,.22),(1.08,0,.24)]): a=i*2.2;x,z=q*math.cos(a),q*math.sin(a);m.beam((0,h*s-.08,0),(x,h*s,z),.018,(.38,.26,.19),TIMBER,3);m.leaves(x,h*s+.03,z,rr,.075,rr,15,.13,(.16,.37,.32))
    if k=='willow':
        m.beam((0,-.05,0),(.06,.55,.03),.06,(.36,.29,.2),TIMBER,5,r2=.04);m.leaves(.05,.85,.02,.3,.18,.3,22,.15,(.47,.63,.33))
        for i in range(26):
            a=i*.73;q=.2+.18*r.random();x,z=.05+q*math.cos(a),q*math.sin(a);h=.92-.3*r.random()*q;L=.4+.25*r.random();t=v(-math.sin(a),0,math.cos(a))*.045;o=v(math.cos(a),.2,math.sin(a));c=np.array((.50,.66,.34))*(.85+.3*r.random());p=v(x,h,z);b=v(x*1.12,h-L,z*1.12)
            m.poly([b-t,b+t,p+t,p-t],c,LEAF,uv=[(.05,.45),(.45,.45),(.45,.05),(.05,.05)],nrm=[o]*4)
    if k=='bamboo':
        for i in range(9): a=i*2.4;q=.05+.032*i;x,z=q*math.cos(a),q*math.sin(a);h=.75+.35*r.random();lx=.1*math.cos(a);m.beam((x,-.03,z),(x+lx,h,z+.1*math.sin(a)),.012,(.45,.58,.30),TIMBER,4,r2=.007,caps=False);m.leaves(x+lx*.8,h*.82,z+.08*math.sin(a),.12,.24,.12,8,.11,(.38,.58,.30))
    if k in('plum','peach'):
        P=[(0,-.05,0),(.09,.25,.02),(-.02,.46,.05),(.12,.62,.0)];[m.beam(P[i],P[i+1],.042-.01*i,(.26,.2,.17),TIMBER,5,r2=.032-.01*i) for i in range(3)];c=(.90,.60,.62) if k=='peach' else (.93,.86,.82)
        for (x,y,z) in((.12,.68,0),(-.16,.6,.1),(.24,.56,-.12),(-.03,.72,-.12)): m.beam((.02,.45,.03),(x,y,z),.014,(.26,.2,.17),TIMBER,3);m.leaves(x,y,z,.17,.12,.17,13,.115,c,.1)
    if k=='shrub': m.leaves(0,.08,0,.16,.1,.16,14,.1,(.33,.52,.31));
    if k=='reed':
        for i in range(12): a=i*2.4;q=.03+.015*i;x,z=q*math.cos(a),q*math.sin(a);h=.22+.16*r.random();w=.05;c=np.array((.56,.62,.34))*(.8+.4*r.random());dx,dz=.05*math.cos(a),.05*math.sin(a);t=(-math.sin(a)*w/3,math.cos(a)*w/3);m.poly([(x-t[0],0,z-t[1]),(x+t[0],0,z+t[1]),(x+dx,h,z+dz)],c,PLAIN,nrm=[(0,1,.2)]*3);m.poly([(x+t[0],0,z+t[1]),(x-t[0],0,z-t[1]),(x+dx,h,z+dz)],c,PLAIN,nrm=[(0,1,.2)]*3)
    if k=='stump': m.cyl(0,-.03,0,.055,.09,(.5,.37,.24),TIMBER,7)
    if k=='rock': m.rock(0,-.05,0,.2,(.60,.64,.62),1.1,4);m.rock(.2,-.03,.1,.12,(.58,.62,.62),.9,8)
    if k=='rice':
        for i in range(16): x,z=-.38+.25*(i%4),-.38+.25*(i//4);m.leaves(x,.06,z,.05,.07,.05,3,.085,(1,1,1),.06)
for k in('broada','broadb','broadc','pinea','pineb','willow','bamboo','plum','peach','shrub','reed','stump','rock','rice'): reg('t_'+k,rays=10,dist=.3)(lambda m,k=k:tree(m,k))
if __name__=='__main__':
    from multiprocessing import Pool
    want=[a for a in sys.argv[1:]] or list(R)
    def go(n):
        f,k=R[n];m=M(hash(n)%1000 if 0 else sum(map(ord,n)));f(m);return n,m.save(f'{OUT}/{n}.glb',**k)
    with Pool(4) as p:
        tot=0
        for n,t in p.imap_unordered(go,[n for n in R if any(n.startswith(w) for w in want)]): print(n,t,end=' | ');tot+=t
    print('\nTOTAL',tot)
