from shot import *
import numpy as np,cv2,math,random
L=[('shelf',0,None,0),('fireplace',0,None,0),('chest',-.3,None,0),('angel',-.2,None,0),('demon',-.3,None,0),('hanami',.8,'slash',.16),('hizuki',.5,None,0),('akari',.3,None,0),('mino',-.6,None,0),('spider',-.6,None,0),('isla',-.3,None,0),('whelp',-.9,None,0)]
with sync_playwright() as p:
    b,pg=page(p,1000,1000);pg.goto('http://localhost:8123/ink.html');pg.wait_for_function("document.title=='done'")
    for n,y,m,t in L: pg.evaluate("a=>go(...a)",[n,y,m,t]);pg.locator('#c').screenshot(path=f'/tmp/ink_{n}.png')
    b.close()
rs=np.random.default_rng(5);random.seed(5)
def ink(n,h):
    im=cv2.imread(f'/tmp/ink_{n}.png');im=cv2.resize(im,(h,h),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
    mask=(cv2.GaussianBlur((g<250).astype(np.float32),(0,0),1.2));g=cv2.createCLAHE(2.5,(6,6)).apply(g.astype(np.uint8)).astype(np.float32)
    blur=cv2.GaussianBlur(255-g,(0,0),h/90);dodge=np.clip(g*255/(256-blur+1),0,255);line=np.clip((255-dodge)/255*1.9,0,1)**.8
    e=cv2.Canny(cv2.GaussianBlur(g,(0,0),1).astype(np.uint8),30,90);e=cv2.GaussianBlur(e.astype(np.float32),(0,0),.8)/255
    Y,X=np.mgrid[0:h,0:h];tone=1-cv2.GaussianBlur(g,(0,0),2)/255;ha=(np.sin((X+Y)*1.35)*.5+.5);hb=(np.sin((X-Y)*1.35)*.5+.5);hat=np.where(tone>.42,ha*.5,0)+np.where(tone>.62,hb*.5,0)
    sil=cv2.morphologyEx((mask>.5).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)).astype(np.float32)
    return np.clip(np.maximum(line*.85,e*.9)+hat*.55+cv2.GaussianBlur(sil,(0,0),.7)*.9,0,1)*mask
W,H=2000,940
def nz(s,a):
    q=rs.normal(size=(int(H/s)+2,int(W/s)+2)).astype(np.float32);return cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)*a
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
base=np.stack([np.full((H,W),v,np.float32) for v in(158,206,232)],2)   # BGR
t=nz(1,2.6)+nz(3,2.4)+nz(40,6)+nz(160,9)+nz(420,8);base+=t[...,None]*np.array([1.15,1,.8])
d=np.minimum(np.minimum(X,W-X),np.minimum(Y,H-Y))+nz(22,9)+nz(70,14);k=np.clip(1-d/170,0,1)**1.7;base*=(1-k[...,None]*np.array([.62,.5,.36]))
for _ in range(5):   # 茶渍
    cx,cy,r=random.randint(200,W-200),random.randint(120,H-120),random.randint(50,95);q=np.hypot(X-cx,Y-cy)+nz(30,3);ring=np.exp(-((q-r)/5)**2)*.16+(q<r)*.035;base*=(1-ring[...,None]*np.array([1.3,1,.7]))
I=np.zeros((H,W),np.float32)
def put(n,h,cx,cy,a):
    q=ink(n,h)*a;x0,y0=int(cx-h/2),int(cy-h/2);sx,sy=max(0,-x0),max(0,-y0);ex,ey=min(h,W-x0),min(h,H-y0);I[y0+sy:y0+ey,x0+sx:x0+ex]=np.maximum(I[y0+sy:y0+ey,x0+sx:x0+ex],q[sy:ey,sx:ex])
for a in[('shelf',560,470,250,.34),('hizuki',330,95,300,.34),('akari',330,215,770,.36),('hanami',330,90,650,.40),('chest',330,985,760,.44),('spider',300,620,770,.34),('angel',430,1000,235,.38),('mino',360,1330,760,.36),('demon',430,1400,240,.42),('fireplace',520,1700,690,.40),('whelp',330,1750,200,.36)]: put(*a)
# 边框与罗盘
M=np.zeros((H,W),np.uint8);c=lambda *a,**k:cv2.rectangle(M,*a,**k)
for o,th in((46,3),(56,1)): c((o,o),(W-o,H-o),255,th,cv2.LINE_AA)
for x,y,sx,sy in((46,46,1,1),(W-46,46,-1,1),(46,H-46,1,-1),(W-46,H-46,-1,-1)):
    for r in(26,38,50): cv2.ellipse(M,(x,y),(r,r),0,0 if sx*sy>0 else 90,90 if sx*sy>0 else 180,255,2,cv2.LINE_AA) if sy>0 else cv2.ellipse(M,(x,y),(r,r),0,270 if sx>0 else 180,360 if sx>0 else 270,255,2,cv2.LINE_AA)
    cv2.circle(M,(x+sx*13,y+sy*13),4,255,-1,cv2.LINE_AA)
def comp(cx,cy,R):
    for r,th in((R,2),(R*.86,1),(R*.3,1)): cv2.circle(M,(cx,cy),int(r),255,th,cv2.LINE_AA)
    for i in range(32): a=i*math.pi/16;cv2.line(M,(int(cx+math.cos(a)*R*.86),int(cy+math.sin(a)*R*.86)),(int(cx+math.cos(a)*R),int(cy+math.sin(a)*R)),255,1,cv2.LINE_AA)
    for i in range(8):
        a=i*math.pi/4;l=R*(.98 if i%2==0 else .62);tip=(cx+math.cos(a)*l,cy+math.sin(a)*l)
        for s in(-1,1):
            b=(cx+math.cos(a+s*.39)*R*.2,cy+math.sin(a+s*.39)*R*.2);P=np.array([tip,b,(cx,cy)],np.int32);(cv2.fillPoly if s>0 else cv2.polylines)(M,[P],*( (255,cv2.LINE_AA) if s>0 else (True,255,1,cv2.LINE_AA)))
comp(1090,505,58)
I=np.maximum(I,M.astype(np.float32)/255*.62)*(1+nz(5,.1));I=np.clip(I,0,1)
inkc=np.array([28,44,74],np.float32);out=base*(1-I[...,None])+inkc*I[...,None]
cv2.imwrite('web/art/bg/map.webp',np.clip(out,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
import os;print(os.path.getsize('web/art/bg/map.webp')//1000,'KB')
