# 界面美术：用矢量画出浮雕的高低，再打光、上铜色和旧痕，做成边框、按钮、徽章
import cairocffi as C,numpy as np,cv2,math,os
from PIL import Image
O='/home/claude/bag/www/a/ui/';R=np.random.RandomState(7);PI=math.pi
def surf(w,h):s=C.ImageSurface(C.FORMAT_A8,w,h);return s,C.Context(s)
def arr(s):s.flush();h,w=s.get_height(),s.get_width();return np.frombuffer(s.get_data(),np.uint8).reshape(h,s.get_stride())[:,:w].astype('f4')/255
def noise(w,h,o=((4,.5),(16,.3),(64,.2)),seed=1):
    r=np.random.RandomState(seed);a=np.zeros((h,w),'f4')
    for s,k in o:a+=k*cv2.resize(r.rand(h//s+3,w//s+3).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC)
    return a
def ramp(v,st):
    x=[s[0] for s in st];return np.stack([np.interp(v,x,[s[1][i] for s in st]) for i in range(3)],-1)
BRZ=[(0,(20,11,9)),(.22,(66,38,22)),(.45,(128,82,42)),(.68,(196,142,76)),(.86,(244,210,146)),(1,(255,246,216))]
STL=[(0,(12,12,16)),(.25,(38,38,46)),(.5,(78,78,88)),(.75,(138,136,142)),(1,(226,220,210))]
def relief(layers,w,h,ram=BRZ,bev=5,seed=1,k=2.6,wear=.5,chis=0):
    # layers: [(遮罩, 抬高)]，叠加成高度图
    H=np.zeros((h,w),'f4');M=np.zeros((h,w),'f4')
    for m,z in layers:
        d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);p=np.clip(d/bev,0,1);p=cv2.GaussianBlur(d/bev,(0,0),1.6) if chis else np.sqrt(1-(1-p)**2);H+=cv2.GaussianBlur(p*m,(0,0),.9)*z;M=np.maximum(M,m)
    n=noise(w,h,((3,.4),(9,.35),(40,.25)),seed);H+=(cv2.GaussianBlur(n,(0,0),1.6)-.5)*.05*M
    gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8
    N=np.stack([-gx*k*4,-gy*k*4,np.ones_like(H)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);L=np.array([-.42,-.68,.6]);L/=np.linalg.norm(L)
    dif=np.clip((N*L).sum(-1),0,1);hv=L+[0,0,1];hv/=np.linalg.norm(hv);sp=np.clip((N*hv).sum(-1),0,1)**38
    cav=np.clip((cv2.GaussianBlur(H,(0,0),6)-H)*1.6,0,1)
    env=.5+.5*np.sin(N[...,1]*4.2+N[...,0]*2.2+.6);v=np.clip(.05+dif*.42+env**2*.34+sp*.75-cav*.8+(n-.5)*.16*wear,0,1);c=ramp(v,ram)
    pat=np.clip((noise(w,h,((14,.6),(50,.4)),seed+5)-.52)*4,0,1)*np.clip(cav*2.2+.12,0,1)*wear;c=c*(1-pat[...,None]*.55)+np.array([42,92,84])*pat[...,None]*.55
    return c,M
def over(b,ba,c,a):
    o=a+ba*(1-a);return np.where(o[...,None]>1e-4,(c*a[...,None]+b*ba[...,None]*(1-a[...,None]))/np.maximum(o,1e-4)[...,None],0),o
def shadow(M,s,k,dy=2):
    q=np.zeros_like(M);q[dy:]=M[:-dy];return np.clip(cv2.GaussianBlur(q,(0,0),s)*k,0,1)
def save(n,c,a,sc=1,q=90):
    im=np.dstack([np.clip(c,0,255),np.clip(a,0,1)*255]).astype(np.uint8)
    if sc!=1:
        p=im.astype('f4');p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA);p[...,:3]/=np.maximum(p[...,3:],1)/255;im=np.clip(p,0,255).astype(np.uint8)
    Image.fromarray(im,'RGBA').save(O+n+'.webp',quality=q,method=5);print(n,im.shape[1],im.shape[0],os.path.getsize(O+n+'.webp')//1024,'KB')
