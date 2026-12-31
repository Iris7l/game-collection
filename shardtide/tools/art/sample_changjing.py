import sys; sys.path.insert(0,'tools/art')
from ceramic_kit import *
S=math.sin; PI=math.pi
def build():
    m=Model('changjing')
    b=m.part('body',(0,0,.55))
    b.add(lathe([(.10,.50),(.19,.56),(.27,.74),(.285,.92),(.22,1.10),(.11,1.24),(.075,1.40),(.07,1.52)],segs=22,wobble=.012,seed=1),MAIN,lambda c:1. if .80<c.z<.93 else 0.)
    b.add(lathe([(.287,.795),(.297,.80),(.297,.815),(.287,.82)],segs=22,sub=1),GOLD)
    b.add(lathe([(.13,1.18),(.20,1.16),(.205,1.18),(.14,1.215)],segs=20,sub=2),SECOND)
    h=m.part('head',(0,0,1.50),'body')
    h.add(lathe([(.05,1.48),(.115,1.53),(.13,1.62),(.10,1.70),(.05,1.73)],segs=18),MAIN)
    h.add(lathe([(.02,1.93),(.035,1.90),(.05,1.80),(.12,1.735),(.225,1.68),(.23,1.665),(.12,1.695),(.05,1.70)],segs=20,sub=2),SECOND,lambda c:1. if c.z>1.745 else 0.)
    for sgn,n in ((1,'armL'),(-1,'armR')):
        a=m.part(n,(0,sgn*.22,1.07),'body'); a.add(tube([(0,sgn*.20,1.07),(.05,sgn*.33,.98),(.16,sgn*.34,.86),(.25,sgn*.27,.86)],[.052,.05,.042,.045],segs=8,sub=3),MAIN)
    w=m.part('spear',(.25,-.27,.86),'armR')
    w.add(tube([(.25,-.27,.10),(.25,-.27,1.2),(.25,-.27,2.35)],.018,segs=6,sub=2),WOOD)
    w.add(xf(lathe([(.0,0),(.05,.06),(.055,.12),(.03,.26),(.0,.40)],segs=8,squash=.35),(.25,-.27,2.33)),SECOND)
    w.add(tube([(.25,-.27,2.28),(.17,-.27,2.24),(.06,-.27,2.10),(-.02,-.27,2.13)],[.012,.05,.055,.015],segs=6,flat=.25),CLOTH,1.)
    s=m.part('shield',(.25,.27,.86),'armL'); s.add(xf(lathe([(.0,.05),(.12,.045),(.20,.0),(.215,-.01),(.20,-.02),(.0,.02)],segs=20,sub=2),(.30,.30,.86),(0,PI/2,.25)),SECOND,lambda c:1. if (c.y-.30)**2+(c.z-.86)**2<.012 else 0.)
    for sgn,n in ((1,'legL'),(-1,'legR')):
        l=m.part(n,(0,sgn*.10,.55),'body'); l.add(lathe([(.075,.0),(.085,.02),(.07,.10),(.05,.28),(.065,.45),(.06,.58)],segs=12),CLAY); l.geo[-1]=(xf(l.geo[-1][0],(0,sgn*.10,0)),CLAY,0.); l.add(xf(slab((.20,.13,.07),.02),(.035,sgn*.10,.035)),CLAY)
    def walk(t):
        a=2*PI*t; return dict(body=dict(loc=(0,0,.025*abs(S(a))),rot=(.05*S(a),.06,.05*S(a))),legL=dict(rot=(0,-.55*S(a),0)),legR=dict(rot=(0,.55*S(a),0)),armL=dict(rot=(0,.12*S(a),0)),armR=dict(rot=(0,-.10*S(a),0)),head=dict(rot=(-.04*S(a),-.04,0)))
    def idle(t): a=2*PI*t; return dict(body=dict(loc=(0,0,.006*S(a))),head=dict(rot=(0,.02*S(a),.10*S(a))))
    def atk(t):
        k=-S(PI*t/.2/2) *.5 if t<.2 else (math.cos((t-.2)/.15*PI)*-.75+.25 if t<.35 else (1-(t-.35)/.65)**2); return dict(body=dict(loc=(.10*k,0,0),rot=(0,.16*k,.25*k)),armR=dict(rot=(0,-1.25,0),loc=(.28*k,0,.12)),armL=dict(rot=(0,0,-.2)))
    m.clip('idle',2.4,idle); m.clip('walk',.8,walk); m.clip('attack',1.0,atk,False,{'hit':.3}); return m
if __name__=='__main__':
    reset(); m=build(); m.build(); print('tris',m.export('/tmp/kit')); 
    preview([m],'/tmp/kit/walk.png',clip='walk',times=(0,.25,.5),w=1100,h=640,samples=16)
    preview([m],'/tmp/kit/atk.png',clip='attack',times=(.15,.33,.7),w=1100,h=560,samples=12)
