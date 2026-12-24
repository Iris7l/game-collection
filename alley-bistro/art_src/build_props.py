import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
bpy.ops.wm.read_factory_settings(use_empty=True)
from pk import *
R=random.Random(7); pi=math.pi; ALL=[]
def reg(name,*obs): o=join(name,list(obs)); ALL.append(o); return o
def on(name,loc=(0,0,0),rz=0,s=1): 
    return move(dup(bpy.data.objects[name]),loc,rz,s)
# ---------- raw ingredients (about .8 wide, base at z=0)
reg('tomato',kk('food_ingredient_tomato'))
reg('tomato_c',*[move(kk('food_ingredient_tomato_slice'),(x,y,z),rz,.62) for x,y,z,rz in [(-.2,-.08,0,0),(.2,-.1,.02,1),(0,.18,.03,2),(.02,-.02,.1,.6)]])
def egg(loc,rot=(0,0,0),col='E'): 
    return lathe([(0.001,-.2),(.09,-.185),(.155,-.12),(.175,-.03),(.155,.08),(.1,.17),(.045,.215),(.001,.225)],'cream',n=12,loc=loc,rot=rot)
reg('egg',egg((-.17,-.05,.17),(1.35,.2,.3)),egg((.18,-.1,.17),(1.4,0,-.5)),egg((.02,.2,.17),(1.5,.3,1.2)))
def bok(loc=(0,0,0),rz=0,s=1):
    p=[]
    for i in range(6):
        a=i*pi/3; dx,dy=math.cos(a),math.sin(a)
        p.append(tube([(dx*.03,dy*.03,0),(dx*.12,dy*.12,.12),(dx*.12,dy*.12,.34),(dx*.17,dy*.17,.46)],[.07,.1,.07,.04],'stem'))
        p.append(ball(.17,'green' if i%2 else 'leaf',loc=(dx*.2,dy*.2,.58),sc=(1,.38,1.35),rot=(0,.35,a),n=10))
    p.append(ball(.13,'leaf',loc=(0,0,.6),sc=(.8,.8,1.4),n=8)); return move(join('b',p),loc,rz,s,rx=0)
reg('greens',move(bok(),(-.12,.3,.17),0,.95,rx=pi/2),move(bok(),(.2,.28,.17),.25,.9,rx=pi/2))
def bits(cols,n,rad,z,size,flat=.35,seed=1,L=2.2):
    r=random.Random(seed); out=[]
    for i in range(n):
        a=r.random()*2*pi; d=rad*math.sqrt(r.random()); h=z+(1-(d/rad)**2)*rad*.42
        out.append(box((size*L,size,size*flat),cols[i%len(cols)],(d*math.cos(a),d*math.sin(a),h),(r.uniform(-.5,.5),r.uniform(-.5,.5),r.random()*pi),bevel=size*.2,seg=1))
    return out
reg('greens_c',*bits(['leaf','stem','green'],22,.34,.05,.13,.5,3,1.7))
def lob(k): return lambda a,t:1+.09*math.cos(k*a)*(1-abs(t-.5))
def pep(col='green',loc=(0,0,0),rot=(0,0,0),s=1):
    b=lathe([(.001,.03),(.12,0),(.2,.1),(.25,.28),(.27,.45),(.2,.55),(.08,.53),(.001,.5)],col,n=16,rad=lob(4)); st=tube([(0,0,.5),(.01,0,.6),(.05,0,.67)],[.045,.035,.04],'greenD'); o=join('p',[b,st]); return move(o,loc,rot[2],s,rx=rot[0],ry=rot[1])
reg('pepper',pep(loc=(-.16,0,0)),pep('greenD',(.24,.0,.2),(1.35,0,1.0),.85))
def strips(cols,n,rad,seed,w=.06,z=.04):
    r=random.Random(seed); out=[]
    for i in range(n):
        a=r.random()*2*pi; d=rad*math.sqrt(r.random()); h=z+(1-(d/rad)**2)*rad*.45; t=r.random()*pi; l=r.uniform(.13,.2); c=(d*math.cos(a),d*math.sin(a),h); u=(math.cos(t)*l,math.sin(t)*l)
        out.append(tube([(c[0]-u[0],c[1]-u[1],h-.03),(c[0]+.03,c[1],h+.03),(c[0]+u[0],c[1]+u[1],h-.02)],w*.62,cols[i%len(cols)],n=5))
    return out
reg('pepper_c',*strips(['green','greenD','leaf'],22,.32,5,.07))
def pork(loc=(0,0,0),rz=0,s=1): return move(join('pk',[box((.78,.5,.09),'cooked',(0,0,.045),bevel=.03),box((.78,.5,.09),'fat',(0,0,.13),bevel=.03),box((.78,.5,.12),'meat',(0,0,.23),bevel=.03),box((.78,.5,.06),'fat',(0,0,.31),bevel=.025),box((.78,.5,.12),'meat',(0,0,.4),bevel=.05)]),loc,rz,s)
reg('meat',move(pork(),(0,-.2,.24),0,1,rx=-1.2))
reg('meat_c',*strips(['meat','meat','fat'],22,.32,8,.075))
def shr(col='shrimpR',loc=(0,0,0),rz=0,s=1,rx=0,tail='orange'):
    pts=[];rs=[]
    for i in range(9): a=-.5+i*.52; pts.append((.17*math.cos(a),.17*math.sin(a),0)); rs.append(.105*(1-i/12)*(1.08 if i%2 else .92))
    p=[tube(pts,rs,col,n=8)]; e=pts[-1]
    for k in (-1,1): p.append(ball(.07,tail,loc=(e[0]-.03+.0*k,e[1]-.07,k*.03),sc=(.55,1.2,.35),rot=(0,0,k*.4),n=8))
    return move(join('s',p),loc,rz,s,rx=rx)
reg('shrimp',shr(loc=(-.2,-.08,.1)),shr(loc=(.2,-.1,.1),rz=2.2),shr(loc=(0,.2,.12),rz=4.1),shr(loc=(.02,-.02,.22),rz=1))
def nest(col,rad,z,n=7,seed=2,r0=.034,flat=.5):
    r=random.Random(seed); out=[]
    for i in range(n):
        rr=rad*[1,.62,.86,.3,.7,.45,.55,.2,.35][i%9]*r.uniform(.92,1.05); ph=r.random()*6; pts=[(rr*(1+.1*math.sin(3*a+ph))*math.cos(a)+r.uniform(-.0,.0),rr*(1+.1*math.cos(2*a+ph))*math.sin(a),z+i*r0*.85*flat+.03*math.sin(4*a+ph)) for a in [k*2*pi/18+ph for k in range(20)]]
        out.append(tube(pts,r0,col,n=5))
    return out
reg('noodle',*nest('cream',.36,.05,8,3,.045,.8))
reg('dough',ball(.3,'dough',(0,0,.2),(1.15,1,.72),n=16),ball(.13,'dough',(.33,-.2,.1),(1,1,.75)),ball(.13,'dough',(-.3,-.26,.1),(1,1,.75)))
def mound(col,r,h,z=0,n=18,seed=1,bump=.05): 
    q=random.Random(seed); ph=[q.random()*6 for _ in range(4)]
    return lathe([(r,0),(r*.95,h*.35),(r*.75,h*.7),(r*.42,h*.94),(.001,h)],col,n=n,rad=lambda a,t:1+bump*(math.sin(5*a+ph[0]+t*4)+math.sin(8*a+ph[1]-t*3))*.6,loc=(0,0,z))
def grains(col,n,r,h,z,seed,s=.035):
    q=random.Random(seed); o=[]
    for i in range(n):
        a=q.random()*2*pi; t=q.random()**.6; d=r*t*.95; zz=z+h*(1-t**2.4); o.append(box((s*1.9,s,s),col[i%len(col)],(d*math.cos(a),d*math.sin(a),zz+.005),(q.random(),q.random(),q.random()*3),bevel=s*.3,seg=1))
    return o
reg('rice',mound('rice',.38,.3,seed=3),*grains(['rice','eggw'],26,.36,.3,0,4,.05))
# ---------- cooked food, sized to sit in plate/bowl/wok (r about .36)
def curds(cols,n,rad,seed,s=.11,z=.03):
    q=random.Random(seed); o=[]
    for i in range(n):
        a=q.random()*2*pi; d=rad*math.sqrt(q.random()); o.append(ball(s*q.uniform(.8,1.25),cols[i%len(cols)],(d*math.cos(a),d*math.sin(a),z+(1-(d/rad)**2)*rad*.45),(1.25,.95,.62),(q.uniform(-.4,.4),q.uniform(-.4,.4),q.random()*3),n=8))
    return o
def scal(n,rad,h,z,seed):
    q=random.Random(seed); o=[]
    for i in range(n): a=q.random()*2*pi; d=rad*math.sqrt(q.random())*.9; o.append(cyl(.03,.025,'scallion',(d*math.cos(a),d*math.sin(a),z+h*(1-(d/rad)**2)+.05),(q.uniform(-.5,.5),q.uniform(-.5,.5),0),n=6,bevel=0))
    return o
def tw(cols,n,rad,seed,z=.05):  # tomato wedges
    q=random.Random(seed); o=[]
    for i in range(n):
        a=i*2*pi/n+q.random()*.5; d=rad*q.uniform(.35,.8); o.append(ball(.12,cols[0],(d*math.cos(a),d*math.sin(a),z+.13*(1-d/rad)+.06),(1.35,.62,.62),(q.uniform(-.4,.4),.3,a+q.random()),n=9))
    return o
reg('f_tomato_egg',*curds(['egg','egg','yellow'],13,.32,1,.12),*tw(['tomato'],8,.36,2,.08),*scal(7,.3,.16,.08,3))
reg('f_greens',*[move(bok(),(.02,-.22+.02*i,.17+.03*i),(-.55+.55*i),.42,rx=pi/2) for i in range(3)],*[move(bok(),(.02*math.cos(a),.02*math.sin(a),.09+.02*(i%2)),a+pi/2,.52,rx=pi/2) for i,a in enumerate([.3,1.3,2.35,3.4,4.45,5.5])],*[ball(.03,'cream',(R.uniform(-.15,.15),R.uniform(-.15,.15),.21),n=6) for _ in range(6)])
reg('f_pepper_pork',*strips(['green','cooked','greenD','cooked','leaf'],34,.34,9,.075),*strips(['red'],4,.25,11,.05,.1))
reg('f_shrimp_egg',*curds(['egg','yellow','egg'],15,.34,6,.12),*[shr('shrimp',(.2*math.cos(a),.2*math.sin(a),.2),a+1,.72) for a in (0,1.3,2.5,3.8,5)],shr('shrimp',(0,0,.27),.5,.75),*scal(6,.28,.18,.1,8))
reg('f_noodles',cyl(.38,.05,'soup',(0,0,.03),n=20,bevel=0),*nest('noodle',.29,.07,9,5,.038,.75),*scal(6,.24,.1,.1,2))
reg('f_noodles_green',cyl(.38,.05,'soup',(0,0,.03),n=20,bevel=0),*nest('noodle',.29,.07,9,5,.038,.75),*[move(bok(),(.12+.09*i,.2-.03*i,.16),2.4+.25*i,.5,rx=pi/2) for i in range(3)],*scal(8,.26,.1,.1,4))
reg('f_rice',mound('rice',.35,.24,seed=3),*grains(['rice','eggw'],24,.33,.24,0,4,.045))
def bun(loc,s=1,col='dough',k=9): 
    return move(lathe([(.001,0),(.15,0),(.2,.05),(.2,.13),(.15,.2),(.075,.245),(.035,.275),(.02,.29),(.001,.28)],col,n=27,rad=lambda a,t:1+(.09*math.cos(k*a+t*3) if .3<t<.95 else 0)),loc,R.random()*3,s)
XL=[(-.17,-.13),(.17,-.13),(0,.17)]
reg('f_xlb',*[bun((x*1.02,y*1.02,.03),1.0) for x,y in XL+[(0,-.02)]][:3],*[box((.16,.06,.015),'scallion',(0,-.02,.05),(0,0,1),bevel=.0)])
def har(loc,rz,s=1):  # shrimp dumpling: half-moon with pleats
    vs=lathe([(.001,0),(.17,0),(.2,.05),(.17,.12),(.08,.18),(.001,.19)],'pink',n=20,rad=lambda a,t:1+(.06*math.cos(10*a) if t>.4 else 0),sc=(1,.72,1)); r=tube([(-.17,0,.12),(-.08,.02,.19),(0,.02,.21),(.08,.02,.19),(.17,0,.12)],[.03,.045,.05,.045,.03],'eggw',n=6); return move(join('h',[vs,r]),loc,rz,s)
reg('f_shrimp_dump',*[har((.19*math.cos(a),.19*math.sin(a),.03),a+.6) for a in (.5,2.07,3.64,5.2)])
reg('f_egg_rice',mound('egg',.36,.22,seed=5,bump=.07),*grains(['yellow','rice','egg'],60,.35,.22,0,6,.05),*scal(10,.32,.2,.02,5))
reg('f_shrimp_rice',mound('egg',.36,.22,seed=5,bump=.07),*grains(['yellow','rice','egg'],50,.35,.22,0,7,.05),*[shr('shrimp',(.17*math.cos(a),.17*math.sin(a),.22),a+1,.68) for a in (0,1.6,3.1,4.7)],shr('shrimp',(0,0,.28),.5,.7),*scal(8,.32,.2,.02,6))
reg('f_burnt',*curds(['black','dark','iron'],16,.33,21,.12))
# tableware: blue-rim porcelain
def plate(z=0,food=False,s=1):
    return move(join('pl',[lathe([(.001,.03),(.3,.03),(.46,.1),(.5,.12),(.51,.105),(.33,0),(.001,0)],'white',n=24),tor(.485,.018,'blue',(0,0,.115),n=24,m=5)]),(0,0,z),0,s)
reg('plate',plate())
def dirtyp(z=0): return join('d',[plate(z),*[ball(.05,c,(x,y,z+.045),(1.5,1,.35),n=7) for c,x,y in (('soup',-.1,.05),('cooked',.12,-.08),('soup',.06,.14))]])
reg('plate_dirty',dirtyp())
reg('bowl',lathe([(.001,.05),(.2,.05),(.36,.2),(.45,.36),(.48,.36),(.4,.18),(.24,.02),(.24,0),(.001,0)],'white',n=24),tor(.465,.02,'red2',(0,0,.36),n=24,m=5))
reg('steam_tray',lathe([(.001,.05),(.42,.05),(.42,.17),(.47,.17),(.47,0),(.001,0)],'bamboo',n=20),tor(.47,.02,'bambooD',(0,0,.13),n=20,m=5),tor(.47,.02,'bambooD',(0,0,.04),n=20,m=5))
def cup(loc=(0,0,0),s=1): return move(join('c',[lathe([(.001,.03),(.12,.03),(.17,.3),(.2,.3),(.15,0),(.001,0)],'teal',n=14),cyl(.165,.02,'soup',(0,0,.25),n=14,bevel=0)]),loc,0,s)
reg('tea',cup(s=1.35))
# ---------- cookware
def wokm(): return [lathe([(.001,.03),(.25,.05),(.5,.17),(.68,.35),(.72,.36),(.7,.3),(.52,.11),(.27,0),(.001,-.02)],'iron',n=24),tube([(.66,0,.34),(.86,0,.42),(1.18,0,.5)],[.05,.05,.06],'wood2',n=8),tor(.09,.03,'iron',(-.76,0,.36),(0,0,0),n=10,m=6)]
reg('wok',*wokm())
reg('pot',lathe([(.001,.06),(.5,.06),(.5,.62),(.56,.64),(.56,.7),(.5,.7),(.46,.62),(.46,.1),(.001,.1)],'steel',n=24),cyl(.47,.03,'soup',(0,0,.5),n=20,bevel=0),*[tor(.1,.03,'wood2',(x,0,.52),(pi/2,0,0),n=10,m=6) for x in (-.6,.6)])
def tier(z): return [lathe([(.001,.03),(.56,.03),(.56,.24),(.62,.24),(.62,0),(.001,0)],'bamboo',n=24,loc=(0,0,z)),tor(.62,.022,'bambooD',(0,0,z+.19),n=24,m=5),tor(.62,.022,'bambooD',(0,0,z+.05),n=24,m=5)]
reg('steamer',*tier(0),*tier(.26))
reg('steamer_lid',lathe([(.63,0),(.63,.08),(.45,.17),(.2,.22),(.001,.23)],'bamboo',n=24),tor(.62,.025,'bambooD',(0,0,.03),n=24,m=5),*[tube([(math.cos(a)*.55,math.sin(a)*.55,.12),(0,0,.235),(-math.cos(a)*.55,-math.sin(a)*.55,.12)],.018,'bambooD',n=4) for a in (0,pi/3,2*pi/3)],tube([(-.12,0,.22),(-.07,0,.32),(.07,0,.32),(.12,0,.22)],.03,'bambooD'))
# ---------- stations (2x2 footprint, top at z=1)
def base(): return kk('kitchencounter_straight_B')
reg('st_counter',base())
reg('st_board',base(),box((1.35,.95,.1),'woodL',(0,-.05,1.05),bevel=.05),kk('knife',(.92,-.1,1.03),0,.01))
bpy.data.objects.remove(ALL.pop()); reg('st_board',base(),box((1.3,.95,.1),'woodL',(-.1,-.05,1.05),bevel=.05),box((.13,.03,.5),'steel',(.78,.1,1.03),(pi/2,0,0),bevel=.01),box((.1,.09,.3),'wood2',(.78,-.28,1.06),(pi/2,0,0),bevel=.03))
def stove():
    b=[kk('stove_single')]; return b
reg('st_stove',*stove())
def crate(name,fill): reg('st_'+name,kk('crate',(0,0,0)),*fill)
def scatter(item,s,z=.45,n=(3,2),sx=.52,sy=.62,seed=1,top=True):
    q=random.Random(seed); o=[]
    for lvl in range(2 if top else 1):
        for i in range(n[0]):
            for j in range(n[1]): o.append(on(item,((i-(n[0]-1)/2)*sx*(1-.3*lvl)+q.uniform(-.05,.05),(j-(n[1]-1)/2)*sy*(1-.4*lvl)+q.uniform(-.05,.05),z+lvl*.22+q.uniform(-.03,.03)),q.random()*6,s))
    return o
crate('tomato',scatter('tomato',.72,seed=1))
crate('egg',[box((1.6,1.6,.5),'yellow',(0,0,.3),bevel=.02)]+[egg((-.55+i*.37,-.55+j*.37,.72)) for i in range(4) for j in range(4)])
crate('greens',[move(bok(),(-.55+.37*i,-.3+.55*j,.55+.08*(i%2)),R.uniform(-.3,.3),1.0,rx=.95) for i in range(4) for j in range(2)])
crate('pepper',[pep('green' if (i+j)%2 else 'greenD',(-.5+.5*i,-.4+.75*j,.4+.1*((i+j)%2)),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.random()*6),.95) for i in range(3) for j in range(2)]+[pep('green',(0,0,.62),(1,0,1),.9)])
crate('meat',[box((1.6,1.6,.5),'snow',(0,0,.3),bevel=.02),*[move(pork(),(x,y,.68),rz,.95,rx=-1.2) for x,y,rz in ((-.4,.2,.08),(.42,.2,-.1),(-.4,-.55,-.05),(.42,-.55,.12))]])
crate('shrimp',[box((1.6,1.6,.5),'snow',(0,0,.32),bevel=.02)]+[shr(loc=(R.uniform(-.55,.55),R.uniform(-.55,.55),.62+.02*i%.1),rz=R.random()*6,s=1.25,rx=R.uniform(-.2,.2)) for i in range(12)])
crate('noodle',[on('noodle',(-.42+.84*i,-.4+.8*j,.5),i+j,1.05) for i in range(2) for j in range(2)]+[on('noodle',(0,0,.72),.4,1.05)])
crate('dough',[box((1.6,1.6,.4),'cream',(0,0,.3),bevel=.02),*[ball(.33,'dough',(-.4+.8*i,-.38+.76*j,.62),(1,1,.75),n=14) for i in range(2) for j in range(2)]])
reg('st_rice',base(),lathe([(.001,0),(.55,0),(.66,.12),(.68,.5),(.62,.6),(.001,.62)],'red',n=22,loc=(0,0,1)),lathe([(.63,0),(.56,.12),(.3,.2),(.001,.22)],'white',n=22,loc=(0,.0,1.6)),cyl(.09,.1,'red2',(0,0,1.85),n=12),box((.4,.06,.26),'cream',(0,-.66,1.28),(-.05,0,0)),ball(.045,'orange',(0,-.7,1.28)))
reg('st_plates',base(),box((1.5,1.1,.08),'wood',(0,0,1.04)))
reg('st_sink',kk('kitchencounter_sink'))
reg('st_trash',cyl(.6,1.05,'teal',(0,0,.55),n=20,r2=.7,bevel=.03),tor(.7,.06,'greenD',(0,0,1.07),n=20,m=6),cyl(.62,.04,'black',(0,0,1.05),n=20,bevel=0),tor(.63,.03,'greenD',(0,0,.35),n=20,m=5))
reg('st_tea',base(),box((1.6,1.2,.07),'red2',(0,0,1.035)),lathe([(.001,0),(.3,0),(.42,.12),(.44,.3),(.32,.48),(.16,.54),(.001,.55)],'teal',n=20,loc=(-.3,.1,1.07)),ball(.07,'gold',(-.3,.1,1.66)),tube([(.06,.1,1.25),(.24,.1,1.36),(.33,.1,1.56)],[.08,.055,.045],'teal',n=8),tube([(-.62,.1,1.5),(-.88,.1,1.46),(-.9,.1,1.24),(-.68,.1,1.18)],.04,'gold',n=6),cup((.45,-.25,1.07),.9),cup((.62,.25,1.07),.9),cup((.12,-.38,1.07),.9))
reg('st_dishwasher',base(),box((1.5,1.3,1.0),'steel',(0,.05,1.5),bevel=.08),box((1.2,.06,.62),'navy',(0,-.6,1.45),bevel=.03),box((1.0,.05,.42),'blue',(0,-.62,1.45),bevel=.03),*[ball(.05,c,(x,-.62,1.88)) for c,x in (('red',-.5),('green',-.35))])
# ---------- dining + shop
def tbl(): return [cyl(.92,.12,'wood',(0,0,.94),n=8,bevel=.04),cyl(.86,.03,'woodL',(0,0,1.01),n=8,bevel=0),cyl(.12,.85,'wood2',(0,0,.45),n=10),*[box((.6,.12,.1),'wood2',(.3*math.cos(a),.3*math.sin(a),.06),(0,0,a),bevel=.03) for a in (0,pi/2,pi,3*pi/2)],cyl(.06,.24,'bamboo',(.02,.62,1.13),n=10),*[tube([(.02+.02*i,.62,1.15),(.02+.05*i,.62+.02*i,1.45)],.012,'red2',n=4) for i in (-1,0,1)]]
reg('table',*tbl())
reg('stool',cyl(.4,.12,'red',(0,0,.56),n=14,bevel=.04),cyl(.34,.06,'wood2',(0,0,.48),n=14),*[tube([(.2*math.cos(a),.2*math.sin(a),.48),(.32*math.cos(a),.32*math.sin(a),0)],.05,'wood2',n=6) for a in (.8,2.37,3.94,5.5)])
def lan(s=1,col='lantern'): return join('l',[lathe([(.18,-.34),(.36,-.24),(.45,0),(.36,.24),(.18,.34)],col,n=16,rad=lambda a,t:1+.035*math.cos(8*a)),cyl(.2,.08,'gold',(0,0,.37),n=14),cyl(.2,.08,'gold',(0,0,-.37),n=14),tube([(0,0,.4),(0,0,.62)],.018,'dark',n=4),tube([(0,0,-.4),(0,0,-.55)],.02,'red2',n=4),cyl(.07,.3,'red2',(0,0,-.68),n=8,r2=.03,bevel=0)])
reg('lantern',lan())
reg('hood',kk('extractorhood'))
# floor tiles
F=[]
for i in range(11):
    for j in range(3): F.append(box((1.96,1.96,.1),'cream' if (i+j)%2 else 'brick',(i*2,-j*2,-.05),bevel=.03,seg=1))
reg('floor_kitchen',box((22,6,.1),'dark',(10,-2,-.09),bevel=0),*F)
F=[]; q=random.Random(3)
for r in range(11):
    x=-1; y=-5.45-r*.727
    while x<21:
        l=min(q.choice([2.4,3.2,4]),21-x); F.append(box((l-.04,.69,.1),q.choice(['wood','wood','woodL','bambooD']),(x+l/2,y,-.05),bevel=.02,seg=1)); x+=l
reg('floor_dining',box((22,8,.08),'dark',(10,-9,-.1),bevel=0),*F)
F=[]
for r in range(9):
    x=-16+(r%2)*.9
    while x<36:
        l=q.uniform(1.4,2.4); F.append(box((l-.07,1.12,.16),q.choice(['stone','stone','stone2']),(x+l/2,-14.4-r*1.2,-.3),(q.uniform(-.01,.01),0,0),bevel=.05,seg=1)); x+=l
reg('street',box((56,12,.1),'grey',(10,-19,-.42),bevel=0),*F)
reg('step',box((23,.7,.24),'stone',(10,-13.35,-.17),bevel=.05),box((23,.7,.24),'stone2',(10,-13.85,-.27),bevel=.05))
# back wall with a tiled eave, beams, shelf
W=[box((23,.4,1.3),'brick',(10,1.35,.65),bevel=.02),box((23,.36,3.4),'plaster',(10,1.36,2.6),bevel=.02),box((23,.5,.18),'wood2',(10,1.3,1.35)),box((23.4,.6,.3),'wood2',(10,1.3,4.35))]
for x in (-1.2,3.1,6.9,13.1,16.9,21.2): W.append(box((.36,.62,4.5),'wood2',(x,1.3,2.2),bevel=.05))
def eave(x0,x1,y,z,dep=1.9,ang=.42):
    o=[box((x1-x0,dep,.12),'tile',((x0+x1)/2,y,z),(ang,0,0),bevel=.02)]; n=int((x1-x0)/.52)
    for i in range(n+1):
        x=x0+.1+i*(x1-x0-.2)/n; o.append(cyl(.13,dep+.05,'tile',(x,y,z+.1),(pi/2+ang,0,0),n=8,bevel=0)); o.append(cyl(.15,.08,'grey',(x,y-dep/2*math.cos(ang)-.02,z+.09-dep/2*math.sin(ang)),(pi/2+ang,0,0),n=8,bevel=0))
    return o
W+=eave(-1.9,21.9,.75,4.75)+[box((23.9,.34,.4),'tile',(10,1.7,5.3),bevel=.08)]
reg('wall_back',*W)
S=[box((.36,14.6,1.0),'brick',(0,-5.9,.5),bevel=.02),box((.46,14.6,.16),'wood2',(0,-5.9,1.05),bevel=.03)]+[box((.5,.5,1.5),'wood2',(0,y,.75),bevel=.05) for y in (-13.1,)]
reg('wall_side',*S)
reg('window',box((2.6,.2,1.9),'wood2',(0,0,0),bevel=.05),box((2.3,.22,1.6),'glow',(0,-.01,0),bevel=.0),*[box((.08,.28,1.6),'wood2',(x,0,0),bevel=0) for x in (-.77,-.38,0,.38,.77)],*[box((2.3,.28,.08),'wood2',(0,0,z),bevel=0) for z in (-.4,.0,.4)])
reg('shelf',box((3.0,.6,.1),'wood2',(0,0,0)),*[box((.1,.5,.4),'wood2',(x,.02,-.2)) for x in (-1.2,1.2)],*[lathe([(.001,0),(.2,0),(.27,.2),(.24,.42),(.15,.5),(.15,.56),(.001,.56)],c,n=14,loc=(x,0,.05)) for c,x in (('cooked',-1.1),('blue',-.45),('greenD',.2))],*[cyl(.19,.05,'red2',(x,0,.63),n=12) for x in (-1.1,-.45,.2)],lathe([(.001,0),(.13,0),(.13,.4),(.05,.55),(.05,.75),(.001,.75)],'dark',n=10,loc=(.8,0,.05)),lathe([(.001,0),(.13,0),(.13,.4),(.05,.55),(.05,.75),(.001,.75)],'orange',n=10,loc=(1.15,0,.05)))
reg('chili',*[tube([(0,0,-.1*i),(.12*(-1)**i,-.05,-.1*i-.1),(.16*(-1)**i,-.07,-.1*i-.3)],[.055,.05,.01],'red' if i%3 else 'red2',n=5) for i in range(12)],tube([(0,0,.2),(0,0,-1.2)],.02,'woodL',n=4))
reg('garlic',*[ball(.13,'eggw',(.13*(-1)**i,0,-.16*i),(1,1,.95),n=8) for i in range(7)],tube([(0,0,.2),(0,0,-1.1)],.02,'woodL',n=4))
reg('board_sign',box((6.2,.24,1.5),'wood2',(0,0,0),bevel=.08),box((5.8,.28,1.15),'dark',(0,0,0),bevel=.05))
reg('lamp',cyl(.16,.3,'dark',(0,0,.15),n=8),cyl(.07,4,'dark',(0,0,2.1),n=8),tube([(0,0,3.9),(.0,-.3,4.3),(0,-.9,4.35)],.06,'dark',n=6),lathe([(.12,.32),(.42,.1),(.45,0),(.38,.02),(.001,.1)],'greenD',n=14,loc=(0,-.95,4.0)),ball(.2,'glow',(0,-.95,4.02),n=10))
# neighbours across the alley: white walls, grey tiles, lit lattice windows
def house(name,w,h,wall='plaster2',door=True,seed=1):
    q=random.Random(seed); o=[box((w,3,h),wall,(0,0,h/2),bevel=.04),box((w+.06,3.06,.9),'stone2',(0,0,.45),bevel=.03)]+eave(-w/2-.4,w/2+.4,-1.35,h+.15,1.8,.45)+[box((w+.9,.34,.36),'tile',(0,-.5,h+.6),bevel=.08)]
    n=int(w//2.4)
    for i in range(n):
        x=(i-(n-1)/2)*2.4
        for z in ([1.95] if h<4.4 else [1.95,h-1.15]):
            if door and i==n//2 and z<2.5: o+=[box((1.3,.16,2.3),'wood2',(x,-1.52,1.15)),box((.55,.2,2.0),'red2',(x-.3,-1.54,1.08)),box((.55,.2,2.0),'red2',(x+.3,-1.54,1.08)),*[ball(.06,'gold',(x+k,-1.66,1.1)) for k in (-.1,.1)]]
            else:
                lit=q.random()<.7; o+=[box((1.3,.14,1.15),'wood2',(x,-1.52,z)),box((1.1,.16,.95),'glow' if lit else 'navy',(x,-1.53,z),bevel=0),*[box((.05,.2,.95),'wood2',(x+k,-1.53,z),bevel=0) for k in (-.27,0,.27)],box((1.1,.2,.05),'wood2',(x,-1.53,z),bevel=0)]
    reg(name,*o)
house('house_a',7.4,3.8,'plaster',True,1); house('house_b',5,5.6,'plaster2',True,2); house('house_c',7.4,5.2,'brick',False,5)
reg('snowpile',ball(.6,'snow',(0,0,0),(1.6,1,.45)),ball(.4,'snow',(.7,.1,0),(1.2,1,.5)))
# 商店图标用的小物件
def _shoe(x,rz):
    return [move(ball(.42,'navy',(0,0,.2),(.72,1.35,.62)),(x,0,0),rz),move(box((.56,1.16,.1),'eggw',(0,0,.03),bevel=.05),(x,0,0),rz),move(ball(.26,'dark',(0,-.16,.36),(.8,1.15,.45)),(x,0,0),rz)]
reg('shoe',*_shoe(-.36,.1),*_shoe(.36,-.1))
reg('cleaver',box((.95,.07,.62),'steel',(.1,0,.5),bevel=.03),box((.95,.03,.1),'white',(.1,0,.2),bevel=.01),cyl(.085,.62,'wood2',(-.68,0,.7),(0,math.pi/2,0),n=10))
reg('tipjar',lathe([(.05,0),(.42,.02),(.5,.2),(.5,.6),(.34,.8),(.36,.92)],'teal',n=18),box((.4,.02,.4),'red',(0,-.5,.36),bevel=.01),*[cyl(.15,.05,'gold',(math.cos(i*1.9)*.14,math.sin(i*1.9)*.14,.86+i*.055),(i*.35,.25,0),n=12) for i in range(5)])
reg('pot_plant',lathe([(.001,0),(.28,0),(.38,.5),(.42,.52),(.42,.6),(.34,.6),(.001,.5)],'brick',n=14),*[ball(.2,'greenD' if i%2 else 'green',(.2*math.cos(i*1.05),.2*math.sin(i*1.05),.78+.16*(i%3)),n=8) for i in range(7)],*[ball(.07,'orange',(.3*math.cos(i*1.3),.3*math.sin(i*1.3),.8+.13*(i%4)),n=7) for i in range(8)])
reg('coin',cyl(.22,.05,'gold',(0,0,0),(pi/2,0,0),n=16,bevel=.015),box((.1,.07,.1),'orange',(0,0,0),bevel=0))
reg('bench',box((2.2,.5,.12),'wood',(0,0,.6)),*[box((.12,.4,.56),'wood2',(x,0,.28)) for x in (-.85,.85)])
for n in ('food_ingredient_carrot',): pass
bpy.ops.object.select_all(action='DESELECT')
tot=0
for o in ALL: o.select_set(True); tot+=len(o.data.polygons)
print('OBJ',len(ALL),'POLYS',tot,{o.name:len(o.data.polygons) for o in ALL if len(o.data.polygons)>2500})
bpy.ops.export_scene.gltf(filepath=f'{ROOT}/project/assets/models/props.glb',use_selection=True,export_apply=True,export_animations=False,export_image_format='AUTO')
bpy.ops.wm.save_as_mainfile(filepath=f'{ROOT}/art_src/out/props.blend')
