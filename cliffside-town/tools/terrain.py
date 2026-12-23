# 悬崖：按格子算出岩体，再做成网格。格子规则写进 terrain.json，游戏和画面用同一份
import numpy as np, json, sys
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from skimage.measure import marching_cubes
W,H,D=3.0,2.6,3.0; NX,NY,NZ=16,12,5
rng=np.random.default_rng(11)
# R[y][x]：这一格从山里伸出来几格岩石（y=-1 是地面以下）
R={}
base=[2,2,2,1,1,2,2,1,1,1,2,2,1,1,2,2]
def rd(x,y):
    if y<0: return [5,5,5,5,4,4,4,3,3,3,2,2,2,3,3,2][x]
    if y<2: return [3,2,2,2,2,2,1,1,1,2,2,1,1,2,2,2][x]
    if y<5: return [2,2,1,1,1,1,1,1,1,1,1,1,1,1,2,2][x]
    if y<8: return [2,1,1,0,0,1,1,0,0,0,1,1,0,0,1,1][x]
    return [1,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1][x]
grid=[[rd(x,y) for x in range(NX)] for y in range(-1,NY)]
json.dump(dict(W=W,H=H,D=D,NX=NX,NY=NY,NZ=NZ,rock=grid),open('/home/claude/cliff/src/terrain.json','w'))
s=0.2
X=np.arange(-22,NX*W+22,s,dtype=np.float32);Y=np.arange(-30,NY*H+17,s,dtype=np.float32);Z=np.arange(-13,NZ*D+3,s,dtype=np.float32)
def noise(shape,freq,seed):# 平滑噪声，freq=每个轴的格数
    r=np.random.default_rng(seed);n=[max(4,int(f)) for f in freq];g=r.random(n).astype(np.float32)*2-1
    c=np.meshgrid(*[np.linspace(0,n[i]-1,shape[i],dtype=np.float32) for i in range(len(n))],indexing='ij')
    return map_coordinates(g,c,order=3,mode='nearest').astype(np.float32)
# 二维岩面深度图 (y,x)
gx=X/W-.5; gy=Y/H
dep=np.zeros((len(Y),len(X)),np.float32)
for j,yy in enumerate(gy):
    yi=int(np.floor(yy)); 
    row=np.array([rd(x,max(-1,min(NY-1,yi))) for x in range(NX)],np.float32)
    if yi<-1: row=row*0+np.array([rd(x,-1) for x in range(NX)],np.float32)-min(2.2,(-1-yy)*.33)
    if yi>=NY: row=row-(yy-NY)*.55
    wob=.62*np.sin(X*1.7+j*s*.55+7*np.sin(j*s*.21))*np.sin(j*s*.9+X*.4)+.45*np.sin(X*.9+j*s*1.7)
    dep[j]=row[np.clip(np.floor((X+wob)/W).astype(int),0,NX-1)]
out=np.maximum(0,np.maximum(-X,X-NX*W)) # 离开可建区以后，山往后退，也更随意
n1=noise(dep.shape,(len(Y)*s/9,len(X)*s/7),1);n2=noise(dep.shape,(len(Y)*s/22,len(X)*s/2.2),2);n3=noise(dep.shape,(len(Y)*s/1.1,len(X)*s/14),3)
face=dep*D-.12-np.clip(out-1.5,0,99)**1.45*.19
free=np.clip(out/5,0,1)[None,:]+np.clip((-Y-3.2)/4,0,1)[:,None]+np.clip((Y-NY*H-.5)/3,0,1)[:,None];free=np.clip(free,0,1)
face=gaussian_filter(face,(.45,1.3))
def cracks(sx,sy,seed,amp,gr,w):
    from scipy.spatial import cKDTree
    q=np.random.default_rng(seed);xs=np.arange(X[0]-sx,X[-1]+sx,sx);ys=np.arange(Y[0]-sy,Y[-1]+sy,sy);P=np.stack(np.meshgrid(xs,ys),-1).reshape(-1,2)+(q.random((len(xs)*len(ys),2))-.5)*[sx*.95,sy*.95]
    a=q.random(len(P))*2-1;til=(q.random((len(P),2))-.5);xx,yy=np.meshgrid(X,Y);xx2=xx+.5*np.sin(yy*.8+seed)+.25*np.sin(yy*2.3);yy2=yy+.4*np.sin(xx*1.1+seed)
    d,i=cKDTree(P/[sx,sy]).query(np.stack([xx2/sx,yy2/sy],-1).reshape(-1,2),k=2);e=(d[:,1]-d[:,0]).reshape(xx.shape);i=i[:,0].reshape(xx.shape)
    pl=a[i]*amp+(xx-P[i,0])/sx*til[i,0]*amp*1.3+(yy-P[i,1])/sy*til[i,1]*amp*1.3
    return pl-gr*np.exp(-(e/w)**2)
cr=(cracks(2.7,6.5,3,.55,.75,.1)+cracks(1.15,2.6,8,.24,.32,.13)+cracks(.55,.9,5,.09,.1,.2)).astype(np.float32);cr*=1+free*.9
rough=n1*1.6*(.12+free*1.9)+n2*1.0*(.32+free*1.0)+n3*.34*(.5+free)
face+=np.where(free>.05,rough+cr,np.clip(rough,-.5,.25)+np.minimum(cr,.55)-.18)
# 山顶轮廓
top=NY*H+1.5+noise((len(X),),(9,),5)*7-np.clip(out-3,0,99)**1.25*.75
den=(face[:,:,None]-Z[None,None,:]) # y,x,z
den=np.minimum(den,(top[None,:,None]-Y[:,None,None])*.8)
den=np.minimum(den,(Z+12)[None,None,:]);den=np.minimum(den,(Y+29)[:,None,None]);den=np.minimum(den,(X+21)[None,:,None]);den=np.minimum(den,(NX*W+21-X)[None,:,None])
nn=noise((len(Y)//3,len(X)//3,len(Z)//3),(len(Y)*s/2.6,len(X)*s/2.6,len(Z)*s/2.6),7)
nn=zoom(nn,[len(Y)/nn.shape[0],len(X)/nn.shape[1],len(Z)/nn.shape[2]],order=1)[:len(Y),:len(X),:len(Z)]
den+=np.minimum(nn*.55*(.35+free[:,:,None]),np.where(free[:,:,None]>.05,9,.12))
yl=(Y[:,None]/H);fl=np.where((Y>-.2)&(Y<NY*H),1,0)
v,f,_,_=marching_cubes(den,0,spacing=(s,s,s))
v=np.stack([v[:,1]+X[0],v[:,0]+Y[0],v[:,2]+Z[0]],1)
solid=(den>0).astype(np.float32);ao=0
for sg,w in((1.5,.3),(4,.4),(10,.3)):
    b=gaussian_filter(solid,sg);ao=ao+w*map_coordinates(b,[(v[:,1]-Y[0])/s,(v[:,0]-X[0])/s,(v[:,2]-Z[0])/s],order=1,mode='nearest')
np.savez('/tmp/terr.npz',v=v.astype(np.float32),f=f.astype(np.int32),ao=ao.astype(np.float32));print(v.shape,f.shape,ao.min(),ao.max())
