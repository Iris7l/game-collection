import numpy as np, sys, json
sys.path.insert(0,'tools')
import types
m=types.ModuleType('rl'); m.lin2srgb=lambda x:x; sys.modules['rl']=m
from px import quant,PALA
from PIL import Image
N=128; rng=np.random.default_rng(7)
Y,X=np.mgrid[0:N,0:N].astype(float)
def hexc(h): return np.array([int(h[i:i+2],16) for i in(0,2,4)],float)/255
def vnoise(cells,seed,cy=None):
    cy=cy or cells; g=np.random.default_rng(seed).random((cy,cells)); x=X/N*cells; y=Y/N*cy; xi,yi=x.astype(int),y.astype(int); fx,fy=x-xi,y-yi; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy)
    a=g[yi%cy,xi%cells];b=g[yi%cy,(xi+1)%cells];c=g[(yi+1)%cy,xi%cells];d=g[(yi+1)%cy,(xi+1)%cells]; return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def fbm(c,seed,o=4,cy=None): 
    r=0;a=.5
    for i in range(o): r=r+a*vnoise(c*2**i,seed+i,(cy or c)*2**i); a/=2
    return r/(1-.5**o)
def voro(n,seed,sx=1,jit=.85,warp=0):
    r=np.random.default_rng(seed); ny=n; nx=int(n*sx); px=(np.arange(nx)[None]+.5+(r.random((ny,nx))-.5)*jit)/nx*N; py=(np.arange(ny)[:,None]+.5+(r.random((ny,nx))-.5)*jit)/ny*N
    xx=X+warp*(fbm(8,seed+50)-.5)*2; yy=Y+warp*(fbm(8,seed+60)-.5)*2
    P=np.stack([px.ravel(),py.ravel()],1); d=[]
    dx=(xx[...,None]-P[:,0]+N/2)%N-N/2; dy=(yy[...,None]-P[:,1]+N/2)%N-N/2; D=np.hypot(dx*(sx**.0),dy); idx=np.argsort(D,-1)[...,:2]; f1=np.take_along_axis(D,idx[...,:1],-1)[...,0]; f2=np.take_along_axis(D,idx[...,1:2],-1)[...,0]
    i=idx[...,0]; return f1,f2-f1,i,np.take_along_axis(dx,idx[...,:1],-1)[...,0],np.take_along_axis(dy,idx[...,:1],-1)[...,0]
def normal(h,k=1.5):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.dstack([-gx,gy,np.ones_like(h)]); return n/np.linalg.norm(n,axis=-1,keepdims=True)
LD=np.array([-.45,.7,.55]); LD/=np.linalg.norm(LD)
def ramp(v,cols):
    c=np.stack([hexc(x) for x in cols]); v=np.clip(v,0,.999)*len(cols); b=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
    i=np.clip((v+b[Y.astype(int)%4,X.astype(int)%4]*.32).astype(int),0,len(cols)-1); return c[i]
out={}
def put(name,h,base,cols,k=1.5,em=None,lit=.55):
    n=normal(h,k); l=np.clip(n@LD,0,1)-LD[2]; v=base+lit*l; out[name]=(ramp(v,cols),n,em if em is not None else np.zeros((N,N)))
def stones(name,n,seed,cols,gap=1.6,k=1.2,dome=1.0,warp=3,crack=None,em=None,sx=1,var=.22,b0=.5):
    f1,e,i,dx,dy=voro(n,seed,sx,warp=warp); s=np.clip(e/gap/2.2,0,1); h=s*2.2*dome-(f1/(N/n))**2*1.2*dome+fbm(16,seed+9)*.9
    r=np.random.default_rng(seed+1).random(n*int(n*sx)); base=b0+(r[i]-.5)*var*2+(fbm(12,seed+3)-.5)*.35; base=np.where(e<gap,.06,base); put(name,h,base,cols,k,em=(np.where(e<gap*.9,1.,0) if em else None))
    if em: c,nn,m=out[name]; c=np.where((m>0)[...,None],ramp(.3+.6*fbm(8,seed+77),em),c); out[name]=(c,nn,m)
DIRT=['3f251b','4d2e20','5e3a26','714630','855633','976540']; STONE=['332f4c','3f3b5a','4b4769','5a5779','6b6889','7e7c9d','9190ac']
# --- materials
h=fbm(10,1)*3+fbm(32,2)*1.2; f1,e,i,_,_=voro(11,3,warp=3); peb=(np.random.default_rng(1).random(121)[i]>.72)&(f1<3.4); put('dirt',h+np.where(peb,2-f1*.4,0),.46+(fbm(10,1)-.5)*.75+np.where(peb,.28,0),DIRT,1.0)
stones('stone',9,11,STONE,1.4)
stones('gravel',18,12,['332f4c','4b4769','5e3a26','6b6889','7e7c9d','ac7a48'],1.0)
w=np.sin((Y+6*np.sin(X/N*2*np.pi*2)+10*fbm(4,21))/N*2*np.pi*13); put('sand',w*.7+fbm(32,22)*.6,.55+w*.08+(fbm(8,23)-.5)*.4,['ac7a48','bd8f58','cfa468','dcb880','e8cd97','f3dfb0'],.8)
f1,e,i,_,_=voro(6,24,1.0,warp=5); lay=np.sin((Y+8*fbm(4,25))/N*2*np.pi*8); put('sandstone',lay*1.0+fbm(16,26),.5+lay*.18+(fbm(8,27)-.5)*.3,['855633','9a693d','ac7a48','bd8f58','cfa468','dcb880'],1.0)
put('snow',fbm(6,31)*5+fbm(24,32),.68+(fbm(6,31)-.5)*.5,['7fa3c9','97bfdc','bcd3e8','d6e4f2','e8eff8','fdfdff'],.8)
stones('ice',6,33,['1c4a9a','2c6ac8','3d85de','5a9eec','80b9f6','a8d3fb','deefff'],1.0,warp=6,dome=.5,b0=.55); c,n,m=out['ice']; f1,e,i,_,_=voro(6,33,1,warp=6); c=np.where((e<1.0)[...,None],hexc('c8e2fd'),c); out['ice']=(c,n,m)
h=fbm(8,41)*4+fbm(32,42); put('mud',h,.45+(fbm(8,41)-.5)*.7,['1e1a2c','2a2338','382d44','473850','57455c'],1.0)
stones('fungrock',8,43,['15303a','1c4048','245252','2f6660','3f7d70','58987f'],1.5)
stones('deepstone',8,51,['15131f','1b1929','242136','2e2a44','3a3554','4b4769'],1.5)
stones('basalt',7,53,['0f0d18','1a1524','261c2c','342534','45303c'],1.5,em=['82323f','b04a45','d9704f','f0a063','fbd08a'],b0=.45)
def facets(name,n,seed,cols,b0=.5):
    f1,e,i,dx,dy=voro(n,seed,1,warp=1); r=np.random.default_rng(seed+2); a=r.random(n*n)*6.283; t=r.random(n*n)*.9; nx=np.cos(a)[i]*t[i]; ny=np.sin(a)[i]*t[i]; nn=np.dstack([nx,ny,np.ones_like(nx)]); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); l=nn@LD; v=b0+(l-.5)*.9+(fbm(16,seed)-.5)*.15; v=np.where(e<.8,v+.25,v); out[name]=(ramp(v,cols),nn,np.zeros((N,N)))
facets('crystalrock',12,61,['23123d','321a54','41206a','552a84','6a35a0','8248b4'])
facets('obsidian',9,63,['0b0a14','15131f','1f1b33','2b2548','41366a'],.42)
def bricks(name,bw,bh,seed,cols,gap=1,var=.3,k=1.1,off=True,em=None,b0=.55):
    row=(Y//bh).astype(int); xo=X+(row%2)*(bw//2 if off else 0); col=((xo%N)//bw).astype(int); r=np.random.default_rng(seed).random((N//bh,N//bw)); lx=(xo%bw); ly=Y%bh; edge=np.minimum(np.minimum(lx,bw-1-lx),np.minimum(ly,bh-1-ly)); g=(lx<gap)|(ly<gap); h=np.minimum(edge,2)*1.0+fbm(16,seed)*.8; base=b0+(r[row,col]-.5)*var+(fbm(16,seed+3)-.5)*.35; base=np.where(ly==gap,base+.16,base); put(name,h,np.where(g,.05,base),cols,k)
bricks('stonebrick',16,8,71,STONE); bricks('ruinbrick',32,16,73,['1c2438','26304a','33405c','435370','576a88','7085a0'],1); bricks('tile',16,16,75,['332f4c','4b4769','6b6889','8886a6','a9a8c0','c8c8d8'],1,off=False); bricks('snowbrick',16,8,77,['7fa3c9','97bfdc','bcd3e8','d6e4f2','e8eff8','fdfdff']); bricks('lampbrick',16,8,79,['5e3a26','855633','ac7a48','cfa468','e8cd97','fff0bf'])
def planks(name,seed,cols,ph=8):
    row=(Y//ph).astype(int); r=np.random.default_rng(seed).random(N//ph); o=(np.random.default_rng(seed+1).random(N//ph)*48).astype(int); ly=Y%ph; seam=((X+o[row])%48)<1; g=fbm(4,seed+2,4,32); grain=np.sin((ly+g*9)*2.2+r[row]*9)*.5; base=.55+(r[row]-.5)*.3+grain*.16; base=np.where(ly==1,base+.15,base); base=np.where((ly<1)|seam,.04,base); put(name,np.minimum(ly,ph-1-ly).clip(0,1.5)+grain*.3,base,cols,.9)
planks('wood',81,['3f251b','5e3a26','714630','855633','9a693d','ac7a48','c08f58']); planks('palewood',83,['4b4769','6b6072','8a7c80','a89a94','c4b8a8','dcd2c0']); planks('darkwood',85,['1a1020','2a1a26','3a2430','4b303a','5e3e46'])
put('clay',fbm(8,91)*3,.5+(fbm(8,91)-.5)*.7,['6e3438','82403f','984f48','b06454','c67c64'],.8)
g=((X+Y)%32<2)|((X+Y+9)%32<1); e=(X%16<1)|(Y%16<1)|(X%16>14)|(Y%16>14); out['glass']=(np.where(e[...,None],hexc('97dbea'),np.where(g[...,None],hexc('d6f6f5'),hexc('54b1d4'))),np.dstack([X*0,X*0,X*0+1]),np.zeros((N,N)))
# ores
def ore(name,base,cols,seed,em=0,size=2.6,dens=.42,sharp=False):
    c,n,m=[a.copy() for a in out[base]]; f1,e,i,dx,dy=voro(20,seed,1,jit=.95); r=np.random.default_rng(seed+5); clus=fbm(8,seed+8)
    k=20; big=r.random(k*k)*1.6+size*.75; on=(clus>.5-.1*dens)&(np.random.default_rng(seed+6).random(k*k)[i]<.62); rad=big[i]; d=(np.maximum(np.abs(dx),np.abs(dy))*.55+np.hypot(dx,dy)*.45) if sharp else np.hypot(dx,dy*1.1)
    ins=on&(d<rad); rim=on&(d<rad+1)&~ins; nz=np.sqrt(np.clip(1-(d/(rad+.6))**2,.05,1)); nn=np.dstack([dx/(rad+.6),-dy/(rad+.6),nz]); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); l=nn@LD
    v=np.clip(.1+l*.95,0,1); c=np.where(ins[...,None],ramp(v,cols),np.where(rim[...,None],c*.35,c)); n=np.where(ins[...,None],nn,n); m=np.where(ins,em,m); out[name]=(c,n,m)
ore('coal','stone',['0b0a14','15131f','221f33','332f4c','6b6889'],101)
ore('copper','stone',['562339','8a4a32','b8683f','d98a55','f0a063','fbd08a'],102); ore('iron','stone',['5e3a26','8b6a5c','b39a8c','d0beb0','e8dccf','fdf9f0'],103)
ore('frostsilver','ice',['1c4a9a','4f86cc','97bbea','c8e4f0','ffffff'],104,.25,sharp=True); ore('gold_','stone',['855633','b98434','e0b040','fbd08a','fff0bf'],105)
ore('glowcap','fungrock',['1f7a6a','2fae88','5fe0a8','b0ffd0','f0fff0'],106,.9); ore('amethyst','crystalrock',['6a35a0','9b58cc','cb8be6','efc4f5','ffffff'],107,.55,3.0,sharp=True)
ore('emberite','basalt',['b04a45','d9704f','f0a063','fbd08a','fff0bf'],108,1.0,3.0); ore('dawnstone','deepstone',['b98434','e0b040','fbd08a','fff0bf','ffffff'],109,.9,3.0,sharp=True)
ore('ruby','stone',['7a1b4b','b92f63','e65c86','f8a0b0','fff0f4'],110,.2,2.4,.2,True); ore('sapphire','stone',['143259','1e5487','2f80b3','54b1d4','d6f6f5'],111,.2,2.4,.2,True); ore('emerald','stone',['17332d','245240','38a060','78d880','e0ffd8'],112,.2,2.4,.2,True)
ORDER=['dirt','stone','gravel','sand','sandstone','snow','ice','mud','fungrock','deepstone','basalt','crystalrock','obsidian','stonebrick','ruinbrick','tile','snowbrick','lampbrick','wood','palewood','darkwood','clay','glass','coal','copper','iron','frostsilver','gold_','glowcap','amethyst','emberite','dawnstone','ruby','sapphire','emerald']
C=8; R=5; A=np.zeros((R*N,C*N,4)); B=np.zeros((R*N,C*N,3))
for j,nm in enumerate(ORDER):
    c,n,m=out[nm]; c=quant(np.clip(c,0,1),.35); y,x=j//C*N,j%C*N; A[y:y+N,x:x+N,:3]=c; A[y:y+N,x:x+N,3]=1-m*.5; B[y:y+N,x:x+N]=n*.5+.5
Image.fromarray((A*255).round().astype('u1')).save('gen/terrain.png'); Image.fromarray((B*255).astype('u1')).save('gen/terrain_n.png'); json.dump(ORDER,open('gen/terrain.json','w'))
v=Image.fromarray((A[...,:3]*255).astype('u1')); v.save('out/terrain.png'); print(len(ORDER))
