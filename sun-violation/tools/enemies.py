from kit import *
def jets(p,x,y,z,r=.13,l=.42,c1=GUN,c2=GUND):
    h=Part(); nac(h,x,y,z,r,l,c1,c2,False,T(0,0,0,0,0,180) if False else Matrix()); p.merge(h.mirror())
LIV=NAV # authority livery: navy + white + yellow
def flip(p): 
    q=Part(); q.merge(p,T(0,0,0,0,0,180)); return q
def car(name,src,L,out,recol=None,wings=True,extra=None):
    reset(); p=Part(); lib(p,src,T(0,0,0,0,0,0,L),recol)
    V=np.array(p.V); w=V[:,0].max(); zb=V[:,2].min(); hl=V[:,1].max()
    h=Part()
    if wings:
        # note: front is -Y
        wing(h,[(w*.8,-hl*.15),(w*.8,hl*.45),(w+.42,hl*.62),(w+.5,hl*.35)],.09,zb*.35,YEL); wing(h,[(w+.3,hl*.27),(w+.28,hl*.57),(w+.44,hl*.64),(w+.52,hl*.35)],.10,zb*.35,NAV)
        lathe(h,[(.07,.2),(.12,.16),(.13,-.1),(.1,-.2)],[CHD,GUN,CHR],10,T(w*.72,hl+.02,zb*.4))
    p.merge(h.mirror())
    if extra: extra(p,w,zb,hl)
    p.export(out)
def mix(c,t,f): return tuple(a*(1-f)+b*f for a,b in zip(c,t))
def blue_to(target):
    def g(c):
        m=max(c);n=min(c)
        if m-n>.18 and c[2]>=c[0]: 
            l=sum(c)/3; return tuple(min(1,x*(.55+l)) for x in target)
        return c
    return g
def yel_to(target):
    def g(c):
        if c[0]>.6 and c[1]>.4 and c[2]<.5: l=sum(c)/3; return tuple(min(1,x*(.5+l)) for x in target)
        return c
    return g
def tow_extra(p,w,zb,hl):
    # crane at the back (+y)
    tube(p,[(0,hl*.45,.1),(0,hl*.95,.62)],.06,BLK,8); tube(p,[(0,hl*.95,.62),(0,hl*1.02,.25)],.02,CHR,6); ring(p,.1,.035,CHR,T(0,hl*1.02,.16,0,90),12,6,.75)
    for k in range(4): box(p,0,hl*(.5+.1*k),.17+.105*k,.065,.05,.05,YEL if k%2 else BLK,0)
    for s in(-1,1): ell(p,s*w*.45,-hl*.05,.36,.07,.07,.06,ORG,8,6)
if __name__=='__main__':
    car('police','police',1.7,'e_police',blue_to(NAV))
    car('pickup','pickup',1.9,'e_tow',blue_to(YEL),True,tow_extra)
    car('ambulance','ambulance',1.9,'e_medic')
    car('bus','bus',3.6,'e_bus',yel_to(H('f2b21b')))
    car('dozer','dozer',2.1,'e_dozer')
    car('dump','dump',2.4,'e_dump',yel_to(H('ff8a2a')))
    # tidy upright props: tilt so the face reads from above
    for src,L,out,rx in [('cone',1.0,'e_cone',0),('barrel',1.1,'e_barrel',0),('signal',1.5,'e_signal',0)]:
        reset(); p=Part(); lib(p,src,T(0,0,0,0,0,0,L)); 
        if src!='cone':
            h=Part(); zb=np.array(p.V)[:,2].min(); 
        else: 
            for k in range(3): box(p,.26,0,0,.24,.05,.015,CHR,.1,T(0,0,.56,0,0,k*120)); 
            tube(p,[(0,0,.4),(0,0,.58)],.03,CHD,6)
            ell(p,-.09,-.17,.22,.07,.05,.09,WHT,8,6);ell(p,.09,-.17,.22,.07,.05,.09,WHT,8,6);ell(p,-.08,-.215,.21,.03,.02,.045,BLK,6,5);ell(p,.08,-.215,.21,.03,.02,.045,BLK,6,5)
        p.export(out)
    # speed-camera sniper drone
    reset(); p=Part(); lib(p,'camera',T(0,0,0,0,0,0,1.3)); h=Part(); lathe(h,[(.22,.04),(.25,0),(.22,-.04)],[YEL,NAV],14,T(.6,.1,.1,90)); tube(h,[(.1,.05,.05),(.6,.1,.08)],.04,CHD,6)
    for k in range(3): box(h,.12,0,0,.11,.025,.01,CHR,0,T(.6,.1,.16,0,0,k*120))
    p.merge(h.mirror()); lathe(p,[(.12,0),(.13,-.06),(.08,-.08)],[RED,H('ff8080')],12,T(0,-.62,.05)); p.export('e_camera')
    # heli recolour (front -Y)
    reset(); p=Part(); lib(p,'heli',T(0,0,0,0,0,0,2.1),lambda c: c if max(c)-min(c)>.12 or max(c)<.5 else c); box(p,0,-.05,.05,.02,.02,.02,YEL,0); p.export('e_heli')
    # parking-meter mine, built from scratch in the CC0/CC-BY reference style
    p=Part(); ell(p,0,0,.1,.42,.30,.46,STL,16,10,.85); lathe(p,[(.30,0),(.31,.05),(.27,.07)],[CHR,H('fff7e0')],20,T(0,-.24,.18,0,0,180)); box(p,0,-.33,.27,.02,.02,.1,RED,0); box(p,.05,-.33,.2,.06,.02,.018,RED,0); box(p,0,-.30,-.16,.13,.03,.05,DK,.2); box(p,0,-.32,-.16,.09,.03,.014,BLK,0)
    lathe(p,[(.09,.3),(.09,-.0),(.2,-.05),(.2,-.12)],[CHD,CHD,DK],12,T(0,0,-.52,90)); h=Part(); wing(h,[(.35,.0),(.75,.15),(.72,.3),(.35,.22)],.07,.05,YEL); p.merge(h.mirror()); p.export('e_meter')
    # wheel clamp shuriken
    p=Part()
    for k in range(3): 
        M=T(0,0,0,0,0,k*120); box(p,0,.42,0,.09,.3,.07,YEL,.2,M); box(p,.16,.68,0,.2,.08,.07,RED,.2,M); 
    lathe(p,[(.22,.09),(.25,.0),(.22,-.09)],[CHR,CHD],14,T(0,0,0,90)); lathe(p,[(.1,.11),(.1,-.1)],RED,10,T(0,0,0,90)); p.export('e_clamp')
    # bouncing tyre
    reset(); p=Part(); lib(p,'tireB',T(0,0,0,0,0,0,1.0)); lathe(p,[(.22,.04),(.22,-.04)],CHR,12,T(0,0,0,90)); p.export('e_tire')
