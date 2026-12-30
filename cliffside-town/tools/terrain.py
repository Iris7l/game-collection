# 悬崖：按格子算出岩体，再做成网格。格子规则写进 terrain.json，游戏和画面用同一份
# 用法：python3 tools/terrain.py   输出 src/terrain.json 和 assets/cliff.bin
import numpy as np, json, os, gzip
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W,H,D=3.0,2.6,3.0; NX,NY,NZ=62,20,8
PIL=[57,61,2,6,6]          # 孤峰：x0,x1,z0,z1，最高一格岩石的 y
FALLX=38
jit=np.random.default_rng(4).random((NY+1,NX))
OFF=([0,0,1,1,1,0,0,-1,-1,0,0,0]+[0,0,0,0,-1,-1,-1,1,1,0]+[0,0,0,0,0,1,1,1,-1,-1,0,0]+[0,1,1,0,0,0,-1,-1,0]+[0,1,1,0,0,-1,-1,-1,0,1,1,0])
def rd(x,y):               # 台地高低错开，不要连成一条直线
    if x<55 and y>=3 and not(25<=x<=32 and y>=11): y=max(3,y+OFF[x])
    return rd0(x,y)
def rd0(x,y):              # 这一格从山里伸出来几格岩石；y=-1 是地面以下
    if x>=57: return -5
    if x>=55: return -3 if y>=0 else [-1,-3][x-55]
    if x<12:               # 废窑坳、石刻壁
        if y<0: return 8 if x>3 else 7
        if y<3: return 5+(x in(2,3)) - (x in(7,8,9))
        if y<7: return 5-(x in(8,9,10))*2-(x<3)
        if y<9: return 4-(x in(6,7,8,9,10))*2
        if y<12: return 2+(x in(3,4))-(x in(9,10,11))
        if y<16: return 1+(x in(3,4,5))
        return 0+(x<4)
    if x<22:               # 竹林坡、野茶坡：一层层的台地
        if y<0: return 8
        if y<2: return 5 if x<20 else 4
        if y<4: return 4 if x<18 else 3
        if y<6: return 3
        if y<8: return 4 if x<15 else 2
        if y<10: return 3 if 13<=x<17 else 2
        if y<13: return 2 if x<18 else 1
        if y<16: return 1
        return 0+(x in(14,15))
    if x<34:               # 迎客崖、听风岩、云顶
        if y<0: return 8 if x<31 else 7
        if y<3: return 3-(x in(27,28,29))
        if y<6: return 2+(x in(22,23,24))
        if y<8: return 2-(x in(29,30))
        if y<12: return 1+(x in(22,23,28))
        if y<15: return 4 if 25<=x<=32 else 2
        return 0
    if x<43:               # 飞瀑涧：中间凹进去一道深谷
        i=x-34
        if y<0: return [6,5,3,2,1,2,3,5,6][i]
        if y<3: return [2,2,1,0,-1,0,1,2,2][i]
        if y<9: return [2,1,0,-1,-2,-1,0,1,1][i]
        if y<12: return [2,2,1,-1,-2,-1,1,2,2][i]
        if y<15: return [1,1,0,-1,-2,-1,0,1,1][i]
        return [0,0,0,-1,-1,-1,0,0,0][i]
    if y<0: return 8 if x<54 else 5
    if y<5: return 2+(x in(43,44))*2+(x==45)
    if y<9: return 1+(x in(43,44))*2+(x in(46,47,48))
    if y<13: return 2 if x in(43,44,47,48,49,50) else 1
    if y<16: return 1 if x in(48,49) else 0
    return 0
grid=[[rd(x,y) for x in range(NX)] for y in range(-1,NY)]
json.dump(dict(W=W,H=H,D=D,NX=NX,NY=NY,NZ=NZ,fall=FALLX,pil=PIL,rock=grid),open(HERE+'/src/terrain.json','w'))
if __name__=='__main__' and not os.environ.get('GRID'):
    s=.25
    X=np.arange(-26,NX*W+26,s,dtype=np.float32);Y=np.arange(-30,NY*H+17,s,dtype=np.float32);Z=np.arange(-14,NZ*D+3.5,s,dtype=np.float32)
    def noise(shape,freq,seed):
        r=np.random.default_rng(seed);n=[max(4,int(f)) for f in freq];g=r.random(n).astype(np.float32)*2-1
        c=np.meshgrid(*[np.linspace(0,n[i]-1,shape[i],dtype=np.float32) for i in range(len(n))],indexing='ij')
        return map_coordinates(g,c,order=3,mode='nearest').astype(np.float32)
    gy=Y/H;dep=np.zeros((len(Y),len(X)),np.float32);R=np.array(grid,np.float32)
    for j,yy in enumerate(gy):
        yi=int(np.floor(yy));row=R[max(-1,min(NY-1,yi))+1].copy()
        if yi<-1: row=R[0]-min(2.2,(-1-yy)*.33)
        if yi>=NY: row=row-(yy-NY)*.55
        wob=.62*np.sin(X*1.7+j*s*.55+7*np.sin(j*s*.21))*np.sin(j*s*.9+X*.4)+.45*np.sin(X*.9+j*s*1.7)
        dep[j]=row[np.clip(np.floor((X+wob)/W).astype(int),0,NX-1)]
    ox=np.maximum(0,np.maximum(-X,(X-55*W)*.55))
    n1=noise(dep.shape,(len(Y)*s/9,len(X)*s/7),1);n2=noise(dep.shape,(len(Y)*s/22,len(X)*s/2.2),2);n3=noise(dep.shape,(len(Y)*s/1.1,len(X)*s/14),3)
    face=dep*D-.12-np.clip(ox-1.5,0,99)**1.45*.19
    free=np.clip(ox/5,0,1)[None,:]+np.clip((-Y-3.2)/4,0,1)[:,None]+np.clip((Y-NY*H-.5)/3,0,1)[:,None];free=np.clip(free,0,1)
    face=gaussian_filter(face,(.38,1.05))
    def cracks(sx,sy,seed,amp,gr,w):
        q=np.random.default_rng(seed);xs=np.arange(X[0]-sx,X[-1]+sx,sx);ys=np.arange(Y[0]-sy,Y[-1]+sy,sy);P=np.stack(np.meshgrid(xs,ys),-1).reshape(-1,2)+(q.random((len(xs)*len(ys),2))-.5)*[sx*.95,sy*.95]
        a=q.random(len(P))*2-1;til=(q.random((len(P),2))-.5);xx,yy=np.meshgrid(X,Y);xx2=xx+.5*np.sin(yy*.8+seed)+.25*np.sin(yy*2.3);yy2=yy+.4*np.sin(xx*1.1+seed)
        d,i=cKDTree(P/[sx,sy]).query(np.stack([xx2/sx,yy2/sy],-1).reshape(-1,2),k=2,workers=-1);e=(d[:,1]-d[:,0]).reshape(xx.shape);i=i[:,0].reshape(xx.shape)
        pl=a[i]*amp+(xx-P[i,0])/sx*til[i,0]*amp*1.3+(yy-P[i,1])/sy*til[i,1]*amp*1.3
        return pl-gr*np.exp(-(e/w)**2)
    cr=(cracks(2.7,6.5,3,.55,.75,.1)+cracks(1.15,2.6,8,.24,.32,.13)+cracks(.6,.95,5,.09,.1,.2)).astype(np.float32);cr*=1+free*.9
    rough=n1*1.6*(.12+free*1.9)+n2*1.0*(.32+free*1.0)+n3*.34*(.5+free)
    face+=np.where(free>.05,rough+cr,np.clip(rough,-.5,.25)+np.minimum(cr,.55)-.18)
    top=NY*H+1.5+noise((len(X),),(13,),5)*7-np.clip(ox-3,0,99)**1.25*.75+7*np.exp(-((X-28*W)/26)**2)-np.clip((X-47*W)/3,0,9)**1.35*.9+4*np.sin(X*.11)*np.exp(-((X-9*W)/40)**2)
    den=(face[:,:,None]-Z[None,None,:]).astype(np.float32)
    den=np.minimum(den,(top[None,:,None]-Y[:,None,None])*.8)
    # 孤峰：单独一根石柱，越往下越粗
    cx,cz=(PIL[0]+PIL[1]+1)/2*W,(PIL[2]+PIL[3]+1)/2*D;hx=(PIL[1]-PIL[0]+1)/2*W-.12;hz=(PIL[3]-PIL[2]+1)/2*D-.12;yt=(PIL[4]+1)*H-.05
    xi=np.where((X>cx-24)&(X<cx+24))[0];xx=X[xi];pn=noise((len(Y),len(xi)),(len(Y)*s/5,len(xi)*s/5),17)
    grow=np.clip((-Y-1)/14,0,1)[:,None,None]*7
    qx=np.abs(xx-cx)[None,:,None]/(hx+grow);qz=np.abs(Z-cz)[None,None,:]/(hz+grow*.8)
    r=(qx**5+qz**5+1e-9)**(1/5);pd=(1-r)*hx*.9+(.5*np.sin(Y*.8)[:,None]*0+pn*.5)[:,:,None]*np.clip(1+(-Y/6),.25,2)[:,None,None]+np.minimum(cr[:,xi],.4)[:,:,None]*.6-.12
    pd=np.minimum(pd,(yt-Y)[:,None,None]);den[:,xi,:]=np.maximum(den[:,xi,:],pd.astype(np.float32))
    den=np.minimum(den,(Z+13)[None,None,:]);den=np.minimum(den,(Y+29)[:,None,None]);den=np.minimum(den,(X+25)[None,:,None]);den=np.minimum(den,(X[-1]-1-X)[None,:,None]);den=np.minimum(den,(Z[-1]-.6-Z)[None,None,:])
    nn=noise((len(Y)//3,len(X)//3,len(Z)//3),(len(Y)*s/2.6,len(X)*s/2.6,len(Z)*s/2.6),7)
    nn=zoom(nn,[len(Y)/nn.shape[0],len(X)/nn.shape[1],len(Z)/nn.shape[2]],order=1)[:len(Y),:len(X),:len(Z)]
    den+=np.minimum(nn*.55*(.35+free[:,:,None]),np.where(free[:,:,None]>.05,9,.12)).astype(np.float32)
    v,f,_,_=marching_cubes(den,0,spacing=(s,s,s));v=np.stack([v[:,1]+X[0],v[:,0]+Y[0],v[:,2]+Z[0]],1)
    solid=(den>0).astype(np.float32);ao=0
    for sg,w in((1.2,.3),(3.2,.4),(8,.3)):
        b=gaussian_filter(solid,sg);ao=ao+w*map_coordinates(b,[(v[:,1]-Y[0])/s,(v[:,0]-X[0])/s,(v[:,2]-Z[0])/s],order=1,mode='nearest')
    c=v[f].mean(1);keep=(c[:,1]>-22)&(c[:,2]>-11.4);f=f[keep]
    u,inv=np.unique(f,return_inverse=True);v=v[u].astype(np.float32);ao=np.asarray(ao)[u];f=inv.reshape(-1,3)
    print('原始',len(v),len(f));p,t=fs.simplify(v,f.astype(np.int64),target_count=300000);
    nm=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    if (nm[:,2]*np.linalg.norm(nm,axis=1)).sum()<0:t=t[:,::-1]
    # 顶点法线整体算好，分块后接缝处才不会断
    nm=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);vn=np.zeros_like(p)
    for k in range(3):np.add.at(vn,t[:,k],nm)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
    _,i=cKDTree(v).query(p,workers=-1);A=np.clip((ao[i]-.1)/.7*255,0,255).astype(np.uint8)
    out=b'';cx=p[t].mean(1)[:,0];K=8;ed=np.linspace(X[0],X[-1],K+1);parts=[]
    for k in range(K):
        q=t[(cx>=ed[k])&(cx<ed[k+1])];
        if not len(q):continue
        u,inv=np.unique(q,return_inverse=True);assert len(u)<65536,len(u);o=(ed[k]+ed[k+1])/2;P=np.round((p[u]-[o,10,0])*400);assert abs(P).max()<32767
        pad=lambda b:b+b'\0'*((4-len(b)%4)%4)
        parts.append(np.array([len(u),len(q)*3],np.uint32).tobytes()+np.array([o],np.float32).tobytes()+pad(P.astype(np.int16).tobytes())+pad(A[u].tobytes())+np.concatenate([np.round(vn[u]*127),np.zeros((len(u),1))],1).astype(np.int8).tobytes()+pad(inv.reshape(-1).astype(np.uint16).tobytes()))
    b=np.array([len(parts)],np.uint32).tobytes()+b''.join(parts)
    os.makedirs(HERE+'/assets',exist_ok=True);open(HERE+'/assets/cliff.bin','wb').write(b);print(len(p),len(t),len(b),len(gzip.compress(b)))
