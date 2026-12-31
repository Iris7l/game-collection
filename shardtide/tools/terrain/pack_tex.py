"""把 Poly Haven（CC0）素材与自制噪声合成八层地面图集：统一到低饱和调色板，限制明度起伏。
用法: python3 pack_tex.py <素材目录> <addon/tex>；37 号的材质就绪后，只要给出同样的 8 层即可替换。"""
import numpy as np, sys, glob
from PIL import Image
from scipy import ndimage as nd
S,O=sys.argv[1:3]; N=1024
def hexc(s): return np.array([int(s[i:i+2],16) for i in(0,2,4)])/255
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def blur(v,s): return nd.gaussian_filter(v,(s,s) if v.ndim==2 else (s,s,0),mode='wrap')
def ld(a,m):
    g=glob.glob(f'{S}/{a}_{m}.*')
    if not g: return None
    im=Image.open(g[0]); v=np.asarray(im).astype(float)/(65535 if im.mode.startswith('I') else 255)
    if v.shape[0]!=N: v=np.asarray(Image.open(g[0]).convert('RGB').resize((N,N),3)).astype(float)/255
    return v
def gray(v): return v if v.ndim==2 else v[...,0]
old=np.asarray(Image.open(f'{O}/../../tools/proc_albedo_h.png')).astype(float)/255
oldn=np.asarray(Image.open(f'{O}/../../tools/proc_normal_ro.png')).astype(float)/255
def tile(A,i): return A[(i//4)*N:(i//4+1)*N,(i%4)*N:(i%4+1)*N]
#    素材, 目标均色, 对比, 保留原色比例, 自制层, 自制高度占比, 法线倍率, 粗糙度基准
L=[('damp_beach_sand','988a72',1.0,.25,0,.72,1.0,.80),
   ('coast_sand_02','ab9b7e',.75,.35,1,.35,.9,.93),
   ('dry_ground_01','75695a',.8,.25,2,.30,1.0,.70),
   ('low_tide_rocks','8f8470',.85,.45,3,.30,1.0,.82),
   ('grass_ground','69693f',1.0,.55,4,.60,1.0,.94),
   ('dry_ground_rocks','8a7455',.9,.40,5,.15,1.0,.94),
   ('cliff_side','7a6d5c',1.05,.22,6,.0,1.25,.86),
   ('coast_sand_04','6a6955',.8,.35,7,.35,.9,.85)]
A=np.zeros((2*N,4*N,4)); B=A.copy()
for i,(a,col,con,keep,pi,pr,nk,rb) in enumerate(L):
    d=lin(ld(a,'Diffuse')[...,:3]); n=ld(a,'nor_gl')[...,:3]*2-1; r=gray(ld(a,'Rough')); ao=gray(ld(a,'AO')); h=gray(ld(a,'Displacement'))
    d=d/ (blur(d,90)+1e-4)*d.mean((0,1))                       # 去掉大块明暗，避免平铺感
    Y=d@[.2126,.7152,.0722]; Ym=Y.mean(); q=np.clip(Y/Ym,.25,2.6)**con; q/=q.mean()
    t=lin(hexc(col)); chroma=(d/(Y[...,None]+1e-4)); chroma/=chroma.mean((0,1)); 
    c=t*q[...,None]*(1+(chroma-1)*keep*1.6)
    h=(h-np.percentile(h,1))/(np.ptp(np.percentile(h,[1,99]))+1e-6); h=np.clip(h-blur(h,120)+.5,0,1)
    pa=tile(old,pi); pn=tile(oldn,pi); ph=pa[...,3]; pn=pn[...,:2]*2-1; pn[...,1]*=-1
    pc=lin(pa[...,:3]); py=pc@[.2126,.7152,.0722]; py/=blur(py,120)
    c*= (1+(np.clip(py,.3,2)-1)*min(1,pr*1.1))[...,None]
    H=h*(1-pr)+ph*pr; nx=n[...,0]*nk*(1-pr*.35)+pn[...,0]*pr*1.1; ny=n[...,1]*nk*(1-pr*.35)+pn[...,1]*pr*1.1
    l=np.sqrt(nx**2+ny**2+1); nx/=l; ny/=l
    R=np.clip(rb+(r-r.mean())*.6,.3,1); H=(H-H.min())/np.ptp(H)
    s=np.s_[(i//4)*N:(i//4+1)*N,(i%4)*N:(i%4+1)*N]
    A[s]=np.dstack([srgb(c),H]); B[s]=np.dstack([nx*.5+.5,ny*.5+.5,R,np.clip(ao,.2,1)*(1-.35*np.clip(.45-H,0,1))])
    Ls=116*np.cbrt(np.clip(c@[.2126,.7152,.0722],1e-5,1))-16; print(a,'L* %.1f ± %.1f'%(Ls.mean(),Ls.std()),'远看(16px平均) ±%.1f'%Ls.reshape(64,16,64,16).mean((1,3)).std())
Image.fromarray((np.clip(A,0,1)*255+.5).astype(np.uint8),'RGBA').save(f'{O}/ground_albedo_h.png')
Image.fromarray((np.clip(B,0,1)*255+.5).astype(np.uint8),'RGBA').save(f'{O}/ground_normal_ro.png')
# 印记图集 4x1，每格 128：R 足迹/车辙 G 弹坑剖面 B 焦痕
m=128; y,x=np.mgrid[0:m,0:m]/m*2-1+1/m; rg=np.random.default_rng(5); T=np.zeros((m,4*m,4)); T[...,3]=1
def nz(s): v=nd.gaussian_filter(rg.standard_normal((m,m)),s); return v/np.abs(v).max()
def ss(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
f=np.minimum(np.hypot((x-.25)/.55,y/.52),np.hypot((x+.45)/.38,y/.42)); T[:,:m,0]=1-ss(.35,1.0,f+.12*nz(5))
tr=(1-ss(.45,.95,np.abs(y)))*(.72+.28*np.cos(x*np.pi*4)); T[:,m:2*m,0]=tr
an=np.arctan2(y,x); rr=np.hypot(x,y)*(1+.10*np.cos(an*5+1)+.07*np.cos(an*9))+.10*nz(7); T[:,2*m:3*m,1]=1-ss(.10,.98,rr); T[:,2*m:3*m,2]=.55*(1-ss(.2,.98,rr+.2*nz(3)))
ray=.16*np.cos(an*13+2)+.12*np.cos(an*7)+.5*nz(4)*.5; T[:,3*m:,2]=(1-ss(.18,.95,np.hypot(x,y)+ray*np.hypot(x,y)))*(1-ss(.8,1,np.hypot(x,y)))
Image.fromarray((np.clip(T,0,1)*255).astype(np.uint8),'RGBA').save(f'{O}/stamps.png')
Image.fromarray((srgb(lin(A[...,:3]))*255).astype(np.uint8)).resize((1600,800)).save('/tmp/w50/pack.jpg')
