# 生成材质：绿呢桌面(含金线花边与胡桃木框)、皮革、内衬锦缎、绗缝、胡桃木
import numpy as np,cv2,cairocffi as C,math
rng=np.random.default_rng(3)
def noise(h,w,s,oct=4,wrap=True):
    o=np.zeros((h,w),np.float32);a=1
    for i in range(oct):
        n=rng.random((min(h,max(2,int(h/s))),min(w,max(2,int(w/s))))).astype(np.float32)
        n=np.pad(n,2,mode='wrap')
        k=cv2.resize(n,None,fx=w/(n.shape[1]-4),fy=h/(n.shape[0]-4),interpolation=cv2.INTER_CUBIC);y=int(2*h/(n.shape[0]-4));x=int(2*w/(n.shape[1]-4));o+=a*k[y:y+h,x:x+w];a*=.5;s/=2
    return (o-o.min())/(o.max()-o.min())
def nrm(h,k):
    h=np.pad(h,1,mode='wrap');dx=(h[1:-1,2:]-h[1:-1,:-2])*k;dy=(h[2:,1:-1]-h[:-2,1:-1])*k;n=np.dstack([-dx,dy,np.ones_like(dx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def rgb(*c):return np.array(c,np.float32)
def save(n,a,q=88):cv2.imwrite(f'www/a/{n}.webp',cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,q])
def wood(h,w,seed=0,dark=1.):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);n=noise(h,w,h/2,3);n2=noise(h,w,h/6,3)
    r=(y/h*7+n*3.2+n2*.5+np.sin(x/w*2*np.pi)*.12);ring=np.abs((r%1)-.5)*2
    f=cv2.GaussianBlur(rng.random((h,w)).astype(np.float32),(0,0),sigmaX=26,sigmaY=.7);f=(f-f.min())/(f.max()-f.min())
    t=np.clip(ring*.5+f*.55+n2*.15-.1,0,1)[...,None];c=rgb(58,30,17)*(1-t)+rgb(140,84,46)*t
    pores=(cv2.GaussianBlur((rng.random((h,w))>.985).astype(np.float32),(0,0),sigmaX=9,sigmaY=.6)>.055);c[pores]*=.72
    return c*dark,t[...,0]
# 皮革 512
def cells(h,w,n):
    p=rng.random((n,2))*[w,h];q=np.concatenate([p+[dx*w,dy*h] for dx in(-1,0,1) for dy in(-1,0,1)])
    from scipy.spatial import cKDTree
    y,x=np.mgrid[0:h,0:w];d,_=cKDTree(q).query(np.c_[x.ravel(),y.ravel()],k=2);return (d[:,1]-d[:,0]).reshape(h,w).astype(np.float32)
c=cells(512,512,2600);hgt=np.clip(c/7,0,1)**.6;big=noise(512,512,170,3)
save('leather_n',nrm(cv2.GaussianBlur(hgt,(0,0),.8),2.2),90)
save('leather',(np.full((512,512,3),215.)*(.72+.2*hgt[...,None]+.2*big[...,None])),82)
w,_=wood(512,1024);save('walnut',w,86)
# 内衬锦缎 1 格一循环，256
def surf(w,h):s=C.ImageSurface(C.FORMAT_ARGB32,w,h);return s,C.Context(s)
def arr(s):
    b=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(s.get_height(),s.get_width(),4).astype(np.float32);return b[...,[2,1,0]],b[...,3]/255
def orn(c,x,y,r):
    c.save();c.translate(x,y)
    for i in range(4):
        c.rotate(math.pi/2);c.move_to(0,-r*.12);c.curve_to(r*.42,-r*.25,r*.3,-r*.7,0,-r);c.curve_to(-r*.3,-r*.7,-r*.42,-r*.25,0,-r*.12);c.fill()
        c.save();c.rotate(math.pi/4);c.arc(0,-r*.55,r*.09,0,7);c.fill();c.set_line_width(r*.05);c.move_to(0,-r*.15);c.line_to(0,-r*.45);c.stroke();c.restore()
    c.restore()
s,x=surf(256,256);x.set_source_rgba(1,1,1,1);orn(x,128,128,58)
for a in(0,256):
    for b in(0,256):orn(x,a,b,44)
_,al=arr(s);th=noise(256,256,2.2,2);weave=(np.sin(np.arange(256)*np.pi*2/4)[None]*.5+.5)*.5+(np.sin(np.arange(256)*np.pi*2/4)[:,None]*.5+.5)*.5
base=205+18*weave[...,None]-14*th[...,None];save('lining',np.repeat(base,3,2)*(1+.13*al[...,None]),86)
# 绗缝皮（未开放的格子）
y,xx=np.mgrid[0:256,0:256]/256.;q=np.abs(np.sin((xx+y)*np.pi))*np.abs(np.sin((xx-y)*np.pi));q=q**.45
save('quilt_n',nrm(q.astype(np.float32),26),88);save('quilt',np.repeat((140+95*q)[...,None],3,2),86)
# 桌面 2400x1500 → 世界 40x25
W,H=2400,1500;f=cv2.resize(noise(H//2,W//2,3,3,False),(W,H));f2=noise(H,W,500,4,False);fb=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),1.1);fb=(fb-fb.mean())/fb.std()
t=np.clip(.5+.09*fb+.22*(f2-.5)+.1*(f-.5),0,1)[...,None];T=rgb(14,58,50)*(1-t)+rgb(36,104,86)*t
wd,_=wood(H,W);M=120
s,x=surf(W,H);G=(.86,.68,.36)
def rr(x,a,b,w,h,r):
    x.new_sub_path();x.arc(a+w-r,b+r,r,-math.pi/2,0);x.arc(a+w-r,b+h-r,r,0,math.pi/2);x.arc(a+r,b+h-r,r,math.pi/2,math.pi);x.arc(a+r,b+r,r,math.pi,1.5*math.pi);x.close_path()
x.set_source_rgba(*G,.62)
for o,l in((M+34,5),(M+48,1.6),(M+84,1.6)):x.set_line_width(l);rr(x,o,o,W-2*o,H-2*o,26);x.stroke()
# 花边：连续卷草
o=M+66
def run(x0,y0,dx,dy,n,st):
    for i in range(n):
        px,py=x0+dx*st*i,y0+dy*st*i;x.save();x.translate(px,py);x.rotate(math.atan2(dy,dx));x.set_line_width(1.8);k=1 if i%2 else -1
        x.move_to(-st/2,0);x.curve_to(-st/4,-9*k,st/4,-9*k,st/2,0);x.stroke();x.arc(0,3*k,2.6,0,7);x.fill();x.restore()
run(o+60,o,1,0,int((W-2*o-120)/24)+1,24);run(o+60,H-o,1,0,int((W-2*o-120)/24)+1,24);run(o,o+60,0,1,int((H-2*o-120)/24)+1,24);run(W-o,o+60,0,1,int((H-2*o-120)/24)+1,24)
for a in(o+8,W-o-8):
    for b in(o+8,H-o-8):orn(x,a,b,34)
col,al=arr(s);al=al*(.8+.2*np.clip(fb*.5+.5,0,1));T=T*(1-al[...,None])+rgb(205,165,92)*al[...,None]*(.85+.1*fb[...,None])
# 木框与压条阴影
yy,xg=np.mgrid[0:H,0:W];d=np.minimum(np.minimum(xg,W-1-xg),np.minimum(yy,H-1-yy)).astype(np.float32)
fr=d<M;T[fr]=wd[fr]*(.8+.35*np.clip(np.sin(d[fr]/M*np.pi),0,1))[:,None]
br=(d>=M-9)&(d<M+3);T[br]=rgb(196,150,78)*(.55+.6*np.sin((d[br]-M+9)/12*np.pi))[:,None]
sh=np.clip((d-M)/60,0,1);T*=np.where(fr|br,1,.5+.5*sh**.6)[...,None]
save('table',T,84);import os;print({f:os.path.getsize('www/a/'+f)//1024 for f in os.listdir('www/a')})
