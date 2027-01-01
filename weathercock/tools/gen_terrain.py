"""World bake: height, biome, detail maps + scatter + site table. x east, z south, metres."""
import numpy as np, json, os
from numba import njit
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates, zoom
N=1025; S=1600.0; H=S/2; cell=S/(N-1)
OUT=os.path.join(os.path.dirname(__file__),"../game/data/"); rng=np.random.default_rng(7)
ax=np.linspace(-H,H,N); X,Z=np.meshgrid(ax,ax)
def vnoise(freq,seed):
    r=np.random.default_rng(seed); n=int(np.ceil(S*freq))+4; g=r.random((n,n))
    return map_coordinates(g,[(Z+H)*freq+1,(X+H)*freq+1],order=3,mode="wrap")*2-1
def fbm(freq,oct,seed,gain=.5,ridge=False):
    a=1;t=0;s=0
    for o in range(oct):
        v=vnoise(freq*2**o,seed+o*13); v=(1-abs(v))*2-1 if ridge else v
        t+=v*a;s+=a;a*=gain
    return t/s
def g(x,z,rx,rz=None,p=2): rz=rz or rx; return np.exp(-(((X-x)/rx)**2+((Z-z)/rz)**2)**(p/2))
def sm(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
wx=fbm(1/200,5,3,.55)*105; wz=fbm(1/200,5,33,.55)*105
def d(x,z,r): return np.hypot(X+wx-x,Z+wz-z)-r
# --- land mask: smooth union of discs
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
L=d(0,250,170)
for x,z,r in [(-400,120,200),(-300,240,120),(400,170,210),(300,60,150),(0,-60,230),(0,-400,270),(-400,-310,185),(-230,-200,170),(420,-290,210),(230,-190,170),(150,250,140)]: L=smin(L,d(x,z,r),90)
bay=np.hypot((X-40)/1.5,Z-470)-95; L=np.maximum(L,-bay)              # harbour
cove=np.hypot(X+585,(Z+330)/1.2)-88; L=np.maximum(L,-(cove+wx*.2))    # organ cove
for x,z,r in [(165,640,34),(-265,600,30),(-120,690,24),(360,560,30),(560,520,26),(-560,470,34),(690,-60,28),(-690,-60,26),(620,-560,30),(-250,-700,28),(280,-705,26)]: L=np.minimum(L,np.hypot(X+wx*.25-x,Z+wz*.25-z)-r)
land=sm(16,-26,L)
# --- regions
down=g(-420,120,210,190,3); pold=g(430,180,215,190,4); pipe=g(-420,-330,200,200,4); wood=g(420,-300,215,190,3); town=g(15,320,190,130,3); peak=g(0,-430,250,230,2.4)
h=6+fbm(1/160,5,50)*7+8*sm(0,-160,L)
h=h*(1-down)+down*(26+20*fbm(1/190,3,70)+3*fbm(1/60,3,71))
h+=46*g(-470,40,120,85)+30*g(-560,190,90)+24*g(-330,250,80)
h=h*(1-pold)+pold*(4.2+fbm(1/90,3,90)*1.1)
h=h*(1-pipe)+pipe*(58+10*fbm(1/120,4,110)); 
h=h*(1-wood)+wood*(34+20*fbm(1/120,4,130)+4*fbm(1/40,3,131)); h+=34*g(520,-380,90)
r=np.hypot(X-0,(Z+440)*1.05); rd=fbm(1/150,5,150,.42,True)
mount=330*np.clip(1-r/300,0,1)**1.55
h=h+mount*(1+.42*rd*sm(20,110,r))+34*peak*rd*sm(20,90,r)+20*g(-70,-140,190,120,3)
h+=70*g(-150,-330,75)*(1+.5*rd)+62*g(165,-370,80)*(1+.5*rd)
h+=14*g(-10,292,46,40)                                                # church hill
# tarn + river
def seg(pts):
    dm=np.full(X.shape,1e9)
    for (a,b),(c,e) in zip(pts[:-1],pts[1:]):
        t=np.clip(((X-a)*(c-a)+(Z-b)*(e-b))/((c-a)**2+(e-b)**2),0,1); dm=np.minimum(dm,np.hypot(X-a-t*(c-a),Z-b-t*(e-b)))
    return dm
def spline(p,n=14):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,e=q[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    return np.vstack([o,p[-1]])
river=spline([(-60,-130),(-30,-60),(30,10),(60,90),(120,160),(150,240),(110,330),(75,400),(60,470)])
rk=seg(river); tar=np.hypot((X+75)/1.35,Z+150)
base=h.copy()
h=np.where(land>0,h,h); h=h*land-(1-land)*(14+10*sm(20,120,L))
cl=sm(-8,-30,L)*pipe; h=np.where(pipe>.25,h*(.15+.85*sm(-4,-20,L)) + (1-sm(-4,-20,L))*np.minimum(h,0)*.85,h)
@njit(cache=True)
def erode(h,n,seed,cell):
    np.random.seed(seed); M=h.shape[0]
    for _ in range(n):
        x=np.random.random()*(M-4)+1; y=np.random.random()*(M-4)+1; dx=dy=0.; sp=1.; w=1.; sed=0.
        for _s in range(48):
            i=int(y);j=int(x); 
            if i<2 or j<2 or i>M-4 or j>M-4: break
            fx=x-j;fy=y-i
            a=h[i,j];b=h[i,j+1];c=h[i+1,j];e=h[i+1,j+1]
            gx=(b-a)*(1-fy)+(e-c)*fy; gy=(c-a)*(1-fx)+(e-b)*fx; hh=a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+e*fx*fy
            if hh<-1.: break
            dx=dx*.06-gx*.94; dy=dy*.06-gy*.94; l=(dx*dx+dy*dy)**.5
            if l<1e-6: break
            dx/=l;dy/=l; x2=x+dx;y2=y+dy; i2=int(y2);j2=int(x2); fx2=x2-j2;fy2=y2-i2
            h2=h[i2,j2]*(1-fx2)*(1-fy2)+h[i2,j2+1]*fx2*(1-fy2)+h[i2+1,j2]*(1-fx2)*fy2+h[i2+1,j2+1]*fx2*fy2
            dh=h2-hh; cap=max(-dh/cell,.02)*sp*w*5.
            if sed>cap or dh>0:
                dep=min(dh,sed) if dh>0 else (sed-cap)*.3
                sed-=dep; h[i,j]+=dep*(1-fx)*(1-fy);h[i,j+1]+=dep*fx*(1-fy);h[i+1,j]+=dep*(1-fx)*fy;h[i+1,j+1]+=dep*fx*fy
            else:
                er=min((cap-sed)*.28,-dh)
                for yy in range(-1,3):
                    for xx in range(-1,3):
                        ww=max(0.,2.4-((xx-fx)**2+(yy-fy)**2)**.5)/20.; h[i+yy,j+xx]-=er*ww*1.0
                sed+=er
            sp=min((max(sp*sp-dh*2.,0.))**.5,8.); w*=.985; x=x2;y=y2
    return h
h0=h.copy(); h=erode(h.copy(),420000,5,cell); k=np.clip(.45+peak*.6,0,1); h=h0*(1-k)+gaussian_filter(h,1.0)*k
# river/tarn carve after erosion
def hat(x,z): return float(map_coordinates(h,[[(z+H)/cell],[(x+H)/cell]],order=1)[0])
rl=map_coordinates(gaussian_filter(h,3),[(river[:,1]+H)/cell,(river[:,0]+H)/cell],order=1)-1.2
rl[0]=22.4; rl=np.minimum.accumulate(np.minimum(rl,22.4)); rl=gaussian_filter(rl,4,mode="nearest"); rl[-14:]=np.minimum(rl[-14:],np.linspace(rl[-14],-.6,14))
from scipy.spatial import cKDTree
_,ix=cKDTree(river).query(np.c_[X.ravel(),Z.ravel()]); rl2=gaussian_filter(rl[ix].reshape(X.shape),3)
rw=sm(34,7,rk)*(land>.3); h=h*(1-rw)+rw*np.minimum(h,rl2-1.5+np.clip(rk-5,0,99)*.42)
tw=sm(78,44,tar); h=h*(1-tw)+tw*(23.6-7.5*sm(56,14,tar))
# --- sites (flattened pads) name:(x,z,radius,height or None)
SITES={"steeple":(-10,290,20,None),"plaza":(20,340,24,None),"quay":(40,384,16,1.9),"mill1":(300,140,13,7),"mill2":(455,60,13,8),"mill3":(560,235,13,8),"catmound":(425,185,34,13),"organ":(-470,-318,26,None),"stones":(-560,190,22,None),"horse":(-395,112,0,None),"owltree":(430,-300,22,None),"observatory":(0,-440,17,331),"lighthouse":(165,640,18,8),"camp":(-75,-88,12,25.0),"farm":(-255,275,24,None),"barn":(250,265,20,6.5),"grove":(275,-150,12,None),"wreck":(-265,600,14,1.2),"pass":(-105,-300,12,None),"ledge":(118,-372,10,None),"isle_w":(-560,470,14,10),"isle_e":(560,520,12,9)}
sj={}
for n,(x,z,rad,y) in SITES.items():
    y=hat(x,z) if y is None else y
    if rad:
        dd=np.hypot(X-x,Z-z); w=sm(rad*1.9,rad*.8,dd); h=h*(1-w)+w*y
    sj[n]=[x,round(float(y),2),z]
# canals in polder
can=np.zeros_like(h)
for pts in ([(250,205),(620,215)],[(360,30),(352,330)],[(520,20),(505,340)]): can=np.maximum(can,sm(9.5,3.0,seg(pts)))
can*=(pold>.35)*(np.hypot(X-425,Z-185)>60); h=np.where(can>0,h*(1-can)+can*(-1.6),h)
# paths
P=[[(-10,300),(10,325),(20,340),(40,380)],[(20,340),(-60,325),(-150,290),(-255,275),(-340,220),(-440,205),(-560,190)],[(20,340),(90,310),(135,285),(200,255),(250,265),(280,200),(300,140),(380,110),(455,60)],[(250,265),(400,255),(560,235)],[(-10,285),(-20,200),(-45,90),(-90,0),(-110,-60),(-75,-88)],[(-75,-88),(-190,-140),(-300,-220),(-400,-290),(-470,-318)],[(-75,-88),(40,-100),(160,-130),(275,-150),(350,-230),(430,-300)],[(-110,-60),(-150,-190),(-130,-260),(-105,-300),(-60,-330),(20,-350),(118,-372)]]
pm=np.zeros_like(h); hs=gaussian_filter(h,3.2)
for p in P:
    q=seg(spline(p)); w=sm(5.5,2.2,q); pm=np.maximum(pm,sm(3.6,1.6,q+fbm(1/14,2,5)*.9)); h=h*(1-w)+w*hs
pm*=(h>.6)
# chalk horse canvas: tilt a clean plane into the slope
hx,hz=-395,112; hm=g(hx,hz,95,66,6); pl=34+(-(X-hx)*.20-(Z-hz)*.34); h=h*(1-hm)+hm*pl; sj["horse"]=[hx,34,hz]
h=np.where(L>30,np.minimum(h,-3-np.clip(L-30,0,80)*.2),h)
# --- maps
gy,gx=np.gradient(h,cell); slope=np.hypot(gx,gy)
ao=np.zeros_like(h)
for s,w in((3,.5),(9,.7),(26,1.0)): ao+=np.clip((gaussian_filter(h,s)-h)/(s*cell*.55),-1,1)*w
ao=np.clip(.82-ao*.42,0,1)
b=lambda a:(np.clip(a,0,1)*255).astype(np.uint8)
biome=np.dstack([b(down),b(pold),b(wood),b(np.clip(peak*1.1,0,1))])
gd=(1-sm(.55,.95,slope))*(1-pm)*sm(.9,2.4,h)*(1-sm(120,190,h+fbm(1/40,3,8)*25))*(1-can)
gd*=1-sm(24,14,np.hypot(X-20,Z-345))*.8
detail=np.dstack([b(ao),b(pm),b(gd),b(pipe)])
h.astype(np.float32).tofile(OUT+"height.bin")
sgx,sgy=gaussian_filter(gx,.9),gaussian_filter(gy,.9); nl=np.sqrt(sgx**2+sgy**2+1); np.dstack([b(-sgx/nl*.5+.5),b(1/nl),b(-sgy/nl*.5+.5),b(np.clip((gaussian_filter(h,2.2)-h)*.35+.5,0,1))]).tofile(OUT+"normal.bin"); biome.tofile(OUT+"biome.bin"); detail.tofile(OUT+"detail.bin")
# --- chalk horse strokes (Uffington spirit), local metres: x right, y up the slope
strokes={"back":[(-62,-2),(-48,8),(-30,13),(-8,12),(14,13),(30,19),(42,26)],"neck":[(42,26),(52,27),(59,21),(66,17)],"jaw":[(42,20),(50,19),(57,15)],"belly":[(-34,2),(-14,3),(6,2),(24,7),(36,15)],"fore":[(26,8),(38,-1),(52,-6),(48,-16)],"fore2":[(12,2),(22,-9),(18,-22),(30,-27)],"hind":[(-28,3),(-38,-9),(-30,-20),(-42,-28)],"hind2":[(-44,7),(-56,-6),(-68,-10),(-66,-22)],"ear":[(38,26),(38,33)]}
st={k:[[round(float(a),2),round(float(c),2)] for a,c in spline(v,8)] for k,v in strokes.items()}
# --- scatter: x,y,z,rot,scale,tint per kind
hq=lambda x,z:map_coordinates(h,[(z+H)/cell,(x+H)/cell],order=1); mq=lambda m,x,z:map_coordinates(m,[(z+H)/cell,(x+H)/cell],order=1)
def scatter(n,dens,mind,smin_,smax,seed,sink=.15):
    r=np.random.default_rng(seed); x=r.uniform(-H+20,H-20,n); z=r.uniform(-H+20,H-20,n); keep=r.random(n)<mq(dens,x,z); x=x[keep];z=z[keep]
    grid={};o=[]
    for a,c in zip(x,z):
        k=(int(a//mind),int(c//mind)); 
        if any((a-q[0])**2+(c-q[1])**2<mind*mind for i in(-1,0,1) for j in(-1,0,1) for q in grid.get((k[0]+i,k[1]+j),())): continue
        grid.setdefault(k,[]).append((a,c)); o.append((a,c))
    o=np.array(o); s=r.uniform(smin_,smax,len(o)); y=hq(o[:,0],o[:,1])-sink*s
    return np.c_[o[:,0],y,o[:,1],r.uniform(0,6.283,len(o)),s,r.random(len(o))].astype(np.float32)
clear=np.ones_like(h)
for n,(x,z,rad,_) in SITES.items(): clear*=sm(rad*.9+4,rad*1.3+9,np.hypot(X-x,Z-z))
clear*=(1-sm(7,2.5,np.minimum(rk,99)))*(1-sm(.05,.3,pm))*(h>2.2)*(1-sm(.75,1.05,slope))*(1-hm)*(1-can)
townclear=1-np.clip(town*1.3,0,1)*.93; cl1=sm(-.05,.35,fbm(1/85,3,200)); cl2=sm(.05,.4,fbm(1/60,3,210))
wd=wood*sm(-.35,.1,fbm(1/70,2,222))
low=1-sm(105,165,h)
SC={"pine":scatter(90000,clear*townclear*low*np.clip(cl1*(1-down)*(1-pold)*(1-wood)*(1-pipe)*1.0+peak*.8*sm(-.2,.2,cl1),0,1),5.5,.75,1.5,1),
"amber":scatter(70000,clear*np.clip(wd*1.0,0,1),6.0,.8,1.7,2),
"birch":scatter(40000,clear*np.clip(wd*.35+cl2*.4*(1-pipe)*(1-pold)*low*townclear,0,1),5.5,.8,1.35,3),
"oak":scatter(30000,clear*np.clip(cl2*.5*down+.2*(1-wood)*(1-peak)*(1-pipe)*(1-pold)*cl2+town*.10,0,1),11,.8,1.4,4),
"bush":scatter(50000,clear*np.clip(cl2*.5+wd*.2,0,1)*low,4,.6,1.5,5),
"rock":scatter(9000,(h>-1.5)*np.clip(sm(.5,1.1,slope)*.35+peak*.18+pipe*.10+.02,0,1)*(1-pm)*(1-hm),8,.5,2.6,6,.35),
"reed":scatter(60000,(h>-.7)*(h<1.0)*(1-pipe)*(rk<30)*.9+(tar<66)*(tar>47)*.8+(rk<9)*(rk>5)*.35*(h>1),2.2,.7,1.3,7,0.)}
for k,v in SC.items(): v.tofile(OUT+f"sc_{k}.bin"); print(k,len(v))
json.dump({"n":N,"size":S,"sites":sj,"strokes":st,"river":[[round(float(a),1),round(float(q),2),round(float(c),1)] for (a,c),q in zip(river,rl)],"scatter":{k:len(v) for k,v in SC.items()}},open(OUT+"world.json","w"))
print("h",h.min(),h.max(),"land%",(h>0).mean(),sj)
from PIL import Image
sh=np.clip((-gx*.6-gy*.5+1)/1.6,0,1.2); col=np.where((h>0)[...,None],np.array([120,160,90])*(1-wood[...,None]*.0),np.array([50,90,130])); col=np.where((wood>.5)[...,None]&(h>0)[...,None],np.array([200,130,60]),col);col=np.where((pold>.5)[...,None]&(h>0)[...,None],np.array([200,120,150]),col); col=np.where((h>170)[...,None],[235,240,250],col); col=np.where((slope>.95)[...,None]&(h>0)[...,None],[120,120,130],col); col=np.where((pm>.5)[...,None],[220,200,160],col)
im=(col*sh[...,None]*ao[...,None]).clip(0,255).astype(np.uint8)
for v,c in((SC["pine"],(20,70,50)),(SC["amber"],(160,70,20)),(SC["birch"],(190,170,60)),(SC["oak"],(50,100,40)),(SC["rock"],(90,90,100))):
    im[((v[:,2]+H)/cell).astype(int),((v[:,0]+H)/cell).astype(int)]=c
Image.fromarray(im).save("/tmp/terrain.png")
