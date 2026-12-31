"""占位材质与通用噪声（全部可平铺，纯 numpy 自制，CC0）。
输出 addon/tex: ground_albedo_h.png / ground_normal_ro.png（4x2 图集，导入为 2D 数组）, noise.png, water.png, wave_n.png"""
import numpy as np, sys, os
from PIL import Image, ImageDraw
from scipy import ndimage as nd
OUT=sys.argv[1]; N=1024
rng=np.random.default_rng(7)
def fft_noise(n,beta,lo=0,hi=1e9,aniso=(1,1),seed=0):
    r=np.random.default_rng(seed); w=np.fft.fft2(r.standard_normal((n,n)))
    fy=np.fft.fftfreq(n)[:,None]*n*aniso[1]; fx=np.fft.fftfreq(n)[None]*n*aniso[0]
    f=np.hypot(fx,fy); f[0,0]=1; a=f**(-beta/2)*(f>=lo)*(f<=hi); a[0,0]=0
    v=np.fft.ifft2(w*a).real; return v/v.std()
def n01(v,k=2.2): return np.clip(v/(2*k)+.5,0,1)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(v,s): return nd.gaussian_filter(v,s,mode='wrap')
def warp(v,dx,dy):
    n=v.shape[0]; y,x=np.mgrid[0:n,0:n].astype(float); return nd.map_coordinates(v,[(y+dy)%n,(x+dx)%n],order=1,mode='grid-wrap')
def worley(n,cnt,seed,k=2):
    from scipy.spatial import cKDTree
    r=np.random.default_rng(seed); p=r.random((cnt,2))*n
    P=np.concatenate([p+np.array([i,j])*n for i in(-1,0,1) for j in(-1,0,1)])
    y,x=np.mgrid[0:n,0:n]; d,i=cKDTree(P).query(np.c_[y.ravel(),x.ravel()],k=k)
    return d.reshape(n,n,k)/ (n/np.sqrt(cnt)), (i%cnt).reshape(n,n,k)
def normal(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    l=1/np.sqrt(dx*dx+dy*dy+1); return -dx*l*.5+.5, -dy*l*.5+.5
def hexc(s): return np.array([int(s[i:i+2],16) for i in(0,2,4)])/255
def ramp(t,*cs):
    cs=[hexc(c) for c in cs]; t=np.clip(t,0,1)*(len(cs)-1); i=np.minimum(t.astype(int),len(cs)-2); f=(t-i)[...,None]; C=np.array(cs); return C[i]*(1-f)+C[i+1]*f
yy,xx=np.mgrid[0:N,0:N]/N
fine=fft_noise(N,.6,40,seed=1); mid=fft_noise(N,2.2,4,seed=2); low=fft_noise(N,3,1,12,seed=3)
def ripples(k,amp,seed,sharp=.62):
    a=fft_noise(N,3.2,1,14,seed=seed)*amp; b=fft_noise(N,3.2,1,10,seed=seed+50)*.5
    ph=(yy*k+a+ .0*xx)%1; r=np.where(ph<sharp,ph/sharp,(1-ph)/(1-sharp)); r=blur(r,2.2)
    # 断续与分叉
    ph2=(yy*k+a+.5+b*.35)%1; r2=np.where(ph2<sharp,ph2/sharp,(1-ph2)/(1-sharp)); m=smooth(-.4,.7,fft_noise(N,3,1,9,seed=seed+9))
    return r*(1-m)+blur(r2,2.2)*m
M=[]
def add(h,col,rough,ns,ao=None):
    h=(h-h.min())/(np.ptp(h)+1e-9); nx,ny=normal(h,ns)
    if ao is None: ao=np.clip(1-(blur(h,10)-h)*1.8,.35,1)
    M.append((np.dstack([np.clip(col,0,1),h]),np.dstack([nx,ny,np.clip(rough,0,1),ao])))
# 0 波纹湿沙
r=ripples(17,.42,11); h=r*.8+n01(mid)*.35+fine*.012
add(h,ramp(.30+.26*r+.10*n01(mid)+.035*fine,'6f6350','8d7e67','a39279'),.78+.05*fine*.3,9)
# 1 干沙
r=ripples(9,.9,21,.7)*.25; h=n01(mid)*.7+r+fine*.02
sp=(np.random.default_rng(4).random((N,N))>.9975).astype(float); sp=blur(sp,1.0)*6
add(h+sp*.05,ramp(.38+.22*n01(mid)+.09*r+.05*fine-sp*.12,'8d7d63','a8977a','bdab8c'),.93+0*h,7)
# 2 泥滩
d,_=worley(N,900,5); holes=np.exp(-(d[...,0]*7)**2)
d2,_=worley(N,130,6); lum=1-d2[...,0]
h=n01(mid)*.8+lum*.25-holes*.25+blur(fine,1.2)*.03
add(h,ramp(.30+.35*n01(mid)+.07*lum-.35*holes+.03*fine,'4f4839','655b49','7a6e58'),.62+.1*n01(mid),9)
# 3 碎贝砾石
d,i=worley(N,3600,8); tone=np.random.default_rng(9).random(3600)[i[...,0]]
edge=d[...,1]-d[...,0]; peb=smooth(0.02,.35,edge)*np.sqrt(np.clip(1-d[...,0]**2*.9,0,1))
big,bi=worley(N,420,10); bt=np.random.default_rng(3).random(420)[bi[...,0]]; bp=smooth(.03,.2,big[...,1]-big[...,0])*np.sqrt(np.clip(1-(big[...,0]*1.5)**2,0,1))*(bt>.55)
h=np.maximum(peb*.6,bp*1.0)+n01(mid)*.25
shell=((tone>.93)&(bp<.1))*peb
c=ramp(.25+.5*np.where(bp>.15,bt,tone)*peb+.15*peb,'574e40','83776483'[:6],'a2957e'); c=c*(1-shell[...,None]*.6)+hexc('d2c7b4')*shell[...,None]*.6
add(h,c,.84-.1*peb,7)
# 4 台地草（逐叶描画）
S=N; im=Image.new('L',(S,S),70); hm=Image.new('L',(S,S),30); D=ImageDraw.Draw(im); H=ImageDraw.Draw(hm); r=np.random.default_rng(12)
flow=fft_noise(N,3,1,8,seed=31); dens=n01(fft_noise(N,2.6,2,30,seed=32))
for k in range(52000):
    x,y=r.random(2)*S; 
    if r.random()>.35+dens[int(y),int(x)]: continue
    a=flow[int(y),int(x)]*1.1+r.normal(0,.75); L=r.uniform(12,34); bend=r.normal(0,.35)
    pts=[(x,y)]; 
    for s in range(3): a+=bend*.4; pts.append((pts[-1][0]+np.cos(a)*L/3,pts[-1][1]+np.sin(a)*L/3))
    z=k/52000; t=int(70+110*z+r.normal(0,22)); g=int(40+200*z)
    for ox in(-S,0,S):
        for oy in(-S,0,S):
            q=[(px+ox,py+oy) for px,py in pts]
            if max(p[0] for p in q)<0 or min(p[0] for p in q)>S or max(p[1] for p in q)<0 or min(p[1] for p in q)>S: continue
            D.line(q,fill=t,width=2 if L<24 else 3); H.line(q,fill=g,width=2 if L<24 else 3)
b=blur(np.asarray(im)/255.,.7); h=blur(np.asarray(hm)/255.,.8)
dry=smooth(-.3,1.6,fft_noise(N,2.6,2,20,seed=33))
c=ramp((b-.2)*1.25,'3c3f2c','5e6146','7f7f5c'); c=c*(1-.55*dry[...,None])+ramp((b-.2)*1.25,'4e4531','7a6e4f','9a8d68')*.55*dry[...,None]
add(h,c,.93+0*h,6)
# 5 台地土
d,_=worley(N,260,14); crack=1-smooth(.0,.05,d[...,1]-d[...,0]+.02*fine)
d3,i3=worley(N,1500,15); pt=np.random.default_rng(16).random(1500)[i3[...,0]]; pb=np.sqrt(np.clip(1-(d3[...,0]*2.4)**2,0,1))*(pt>.72)
h=n01(mid)*.8+pb*.3-crack*.12+fine*.02
add(h,ramp(.3+.36*n01(mid)+.18*pb-.18*crack+.05*fine,'5a4b3a','7b6950','95836a'),.94-.05*pb,8)
# 6 岩壁（横向层理，v 为竖直）
wv=fft_noise(N,3,1,10,seed=41); st=fft_noise(N,1.6,3,90,aniso=(9,1),seed=42); d,i=worley(N,150,43); 
blk=np.random.default_rng(44).random(150)[i[...,0]]; ck=1-smooth(0,.07,d[...,1]-d[...,0]+.015*mid)
st=warp(st,wv*4,wv*14); led=np.tanh(st*1.6)
h=.5+.2*led+.28*blk+.12*mid*.6-.4*ck+.02*fine
add(h,ramp(.34+.14*led+.18*blk+.06*mid-.25*ck+.03*fine,'4b453d','6e665a','8e8474'),.88+.04*led,10)
# 7 深海床
r=ripples(8,.8,51); h=r*.5+n01(mid)*.6; al=smooth(.4,1.4,fft_noise(N,2.4,3,40,seed=52))
c=ramp(.3+.2*r+.25*n01(mid)+.03*fine,'4a4c44','62645a','787869')*(1-.45*al[...,None])+hexc('353c2f')*.45*al[...,None]
add(h,c,.8+0*h,8)
for k,name in enumerate(['ground_albedo_h','ground_normal_ro']):
    A=np.zeros((N*2,N*4,4)); 
    for i in range(8): A[(i//4)*N:(i//4+1)*N,(i%4)*N:(i%4+1)*N]=M[i][k]
    Image.fromarray((A*255+.5).astype(np.uint8),'RGBA').save(f'{OUT}/{name}.png')
# 噪声：R 低频 G 中频 B 高频颗粒 A 岭状
n=512
A=np.dstack([n01(fft_noise(n,3.0,1,14,seed=61),2.4),n01(fft_noise(n,2.2,3,80,seed=62),2.4),n01(fft_noise(n,1.0,14,200,seed=63),2.6),1-np.clip(np.abs(fft_noise(n,2.6,2,40,seed=64))*.6,0,1)])
Image.fromarray((A*255).astype(np.uint8),'RGBA').save(f'{OUT}/noise.png')
# 水：R 泡沫花边 G 焦散 B 云 A 细泡
n=1024
def fnw(s,b,lo,hi): return fft_noise(n,b,lo,hi,seed=s)
def lace(cnt,seed,w):
    d,_=worley(n,cnt,seed); e=d[...,1]-d[...,0]; wx,wy=fnw(seed+1,3,2,24)*9,fnw(seed+2,3,2,24)*9; e=warp(e,wx,wy); return np.exp(-(e/w)**1.3)
lc=np.maximum(lace(90,71,.13)*.95,lace(420,75,.16)*.75); lc=np.clip(lc*(.55+.6*n01(fnw(76,2.4,3,40))),0,1)
def caus(seed):
    d,_=worley(n,60,seed); f=warp(d[...,0],fnw(seed+1,3,2,16)*16,fnw(seed+2,3,2,16)*16); return f
c=np.minimum(caus(81),caus(85)); 
e=lace(80,91,.10); e2=lace(110,95,.10); c=np.clip(blur(e*.7+e2*.6,1.5),0,1)**1.4
cl=smooth(-.5,1.5,fnw(98,3.1,1,60)+.25*fnw(99,2,8,120))
bb,_=worley(n,9000,101); bub=np.clip(1-np.abs(bb[...,0]-.42)*5,0,1)*.5+smooth(-.5,1.2,fnw(102,1.2,20,300))*.6
Image.fromarray((np.dstack([lc,c,cl,np.clip(bub,0,1)])*255).astype(np.uint8),'RGBA').save(f'{OUT}/water.png')
# 波面法线：方向谱合成
w=np.fft.fft2(np.random.default_rng(111).standard_normal((512,512))); fy=np.fft.fftfreq(512)[:,None]*512; fx=np.fft.fftfreq(512)[None]*512
f=np.hypot(fx,fy); f[0,0]=1; dirw=(np.abs(fx*.82+fy*.57)/f)**2*.85+.15
h=np.fft.ifft2(w*dirw*f**-1.9*(f>3)*np.exp(-(f/70)**2)).real; h/=h.std()
dx=np.roll(h,-1,1)-np.roll(h,1,1); dy=np.roll(h,-1,0)-np.roll(h,1,0); s=1/ (3.2*np.hypot(dx,dy).std()+1e-9)
Image.fromarray((np.dstack([np.clip(dx*s*.5+.5,0,1),np.clip(dy*s*.5+.5,0,1),n01(h,2.8)])*255).astype(np.uint8),'RGB').save(f'{OUT}/wave_n.png')
# 预览
P=Image.open(f'{OUT}/ground_albedo_h.png').convert('RGB').resize((1400,700)); Q=Image.new('RGB',(1400,1050)); Q.paste(P,(0,0))
W=Image.open(f'{OUT}/water.png').split()
for i in range(3): Q.paste(W[i].resize((350,350)).convert('RGB'),(i*350,700))
Q.paste(Image.open(f'{OUT}/wave_n.png').resize((350,350)),(1050,700)); Q.save(sys.argv[2])
