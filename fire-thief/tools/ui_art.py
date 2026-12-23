# 界面美术：用矢量画出浮雕的高低，再打光、上铜色和旧痕，做成边框、按钮、徽章
import cairocffi as C,numpy as np,cv2,math,os
from PIL import Image
O='assets/ui/';R=np.random.RandomState(7);PI=math.pi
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
def leaf(c,x,y,a,L,w,cur=.5):
    # 火舌形的叶子
    c.save();c.translate(x,y);c.rotate(a);c.move_to(0,-w*.5);c.curve_to(L*.35,-w*1.1,L*.7,-w*.6+cur*w,L,cur*w*2.2);c.curve_to(L*.66,w*.7+cur*w,L*.3,w*.9,0,w*.5);c.close_path();c.fill();c.restore()
def corner4(w,h,f):
    s,c=surf(w,h)
    for sx,sy in((1,1),(-1,1),(1,-1),(-1,-1)):
        c.save();c.translate(0 if sx>0 else w,0 if sy>0 else h);c.scale(sx,sy);f(c);c.restore()
    return arr(s)
def rect(w,h,i,t,cut=0):
    s,c=surf(w,h);c.set_line_width(t)
    def P(q,k):
        if not k:c.rectangle(q,q,w-2*q,h-2*q);return
        c.move_to(q+k,q);c.line_to(w-q-k,q);c.line_to(w-q,q+k);c.line_to(w-q,h-q-k);c.line_to(w-q-k,h-q);c.line_to(q+k,h-q);c.line_to(q,h-q-k);c.line_to(q,q+k);c.close_path()
    P(i+t/2,cut);c.stroke();return arr(s)
# ---- 皮革底：细纹加暗花 ----
def leather(w,h,seed=3):
    n=cv2.GaussianBlur(noise(w,h,((3,.3),(8,.4),(30,.3)),seed),(0,0),1.1);gx=cv2.Sobel(n,cv2.CV_32F,1,0)/4+cv2.Sobel(n,cv2.CV_32F,0,1)/4;v=np.clip(.30-gx*.9+(n-.5)*.18,0,1);return ramp(v,[(0,(8,6,9)),(.3,(25,18,24)),(.6,(44,32,38)),(1,(86,64,62))])
def tile():
    W=512;c=leather(W,W);pad=np.tile(c,(1,1,1));s,x=surf(W,W)
    def sun(X,Y):
        x.save();x.translate(X,Y);x.set_line_width(2.2)
        for r in(26,58):x.arc(0,0,r,0,7);x.stroke()
        for i in range(12):x.save();x.rotate(i*PI/6);x.move_to(-6,-64);x.curve_to(-2,-84,0,-92,0,-108);x.curve_to(0,-92,2,-84,6,-64);x.close_path();x.fill();x.restore()
        x.arc(0,0,9,0,7);x.fill();x.restore()
    for X in(0,256,512):
        for Y in(0,256,512):
            if (X//256+Y//256)%2==0:sun(X,Y)
    m=cv2.GaussianBlur(arr(s),(0,0),1);g=(np.roll(m,1,0)-np.roll(m,-1,0));c=c*(1-.16*m[...,None])+g[...,None]*np.array([26,18,14])
    # 边缘接缝抹平
    f=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/40,0,1);sh=np.roll(c,(W//2,W//2),(0,1));k=(f[None]*f[:,None])[...,None];c=c*k+sh*(1-k)
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(O+'leather.webp',quality=82,method=5)
tile()
# ---- 大边框（九宫格） ----
def frame(n,w,h,sc,seed,rich=1,ram=BRZ):
    A=rect(w,h,10,16);B=rect(w,h,34,5)
    def f1(c):
        c.move_to(0,0);c.line_to(118,0);c.line_to(118,14);c.curve_to(84,30,70,44,62,62);c.curve_to(44,70,30,84,14,118);c.line_to(0,118);c.close_path();c.fill()
        if rich:
            leaf(c,104,25,-.02,84,17,.12);leaf(c,96,42,.10,56,10,.3)
            c.save();c.scale(1,1);c.transform(C.Matrix(0,1,1,0,0,0));leaf(c,104,25,-.02,84,17,.12);leaf(c,96,42,.10,56,10,.3);c.restore()
    def f2(c):
        c.arc(48,48,30,0,7);c.fill()
        for i in range(5):
            a=PI/4+(i-2)*.36;c.save();c.translate(48,48);c.rotate(a);c.move_to(34,-6);c.curve_to(48,-5,58,-2,72-abs(i-2)*7,0);c.curve_to(58,2,48,5,34,6);c.close_path();c.fill();c.restore()
    def f3(c):c.arc(48,48,15,0,7);c.fill()
    L=[(A,1.0),(B,.7),(corner4(w,h,f1),.8),(corner4(w,h,f2),.8)];c,M=relief(L,w,h,ram,6,seed)
    g=corner4(w,h,f3);gc,_=relief([(g,1.4)],w,h,[(0,(40,4,2)),(.35,(150,30,10)),(.65,(240,96,24)),(1,(255,232,170))],13,seed+2,wear=0);c,M=over(c,M,gc,g)
    sh=shadow(M,7,.85,4);c,M=over(np.zeros_like(c),sh,c,M);save(n,c,M,sc)
frame('frame',760,760,.5,11)
def thin(n,w,h,sc,seed,ram=BRZ):
    A=rect(w,h,8,9,26);B=rect(w,h,24,3,24)
    def f(c):c.translate(30,30);c.rotate(PI/4);c.rectangle(-13,-13,26,26);c.fill()
    c,M=relief([(A,1),(B,.6),(corner4(w,h,f),.9)],w,h,ram,5,seed);sh=shadow(M,5,.7,3);c,M=over(np.zeros_like(c),sh,c,M);save(n,c,M,sc)
thin('thin',400,400,.5,21);thin('thin_s',400,400,.5,22,STL)
# ---- 顶饰：半轮太阳托着火 ----
def crest():
    w,h=560,270;s,c=surf(w,h);cx,cy=280,166
    for i in range(13):
        a=-PI+PI*i/12;l=(150 if i%2==0 else 118);c.save();c.translate(cx,cy);c.rotate(a);c.move_to(74,-11);c.curve_to(100,-9,120,-3,l,0);c.curve_to(120,3,100,9,74,11);c.close_path();c.fill();c.restore()
    ray=arr(s);s,c=surf(w,h);c.set_line_width(12);c.arc(cx,cy,74,0,7);c.stroke();ring=arr(s);s,c=surf(w,h);c.arc(cx,cy,62,0,7);c.fill();disk=arr(s)
    s,c=surf(w,h)
    for k in(1,-1):
        c.save();c.translate(cx,0);c.scale(k,1);leaf(c,80,cy+4,.0,190,26,-.05);leaf(c,76,cy+30,.16,120,17,.0);leaf(c,86,cy-22,-.2,92,14,-.2);c.restore()
    lf=arr(s);col,M=relief([(ray,.8),(lf,.9),(ring,1.1),(disk,.35)],w,h,BRZ,7,31)
    s,c=surf(w,h);c.save();c.translate(cx,cy+4);c.scale(.62,.62);c.move_to(0,70);c.curve_to(-62,60,-52,4,-22,-22);c.curve_to(-20,2,-4,0,-6,-18);c.curve_to(-10,-48,8,-64,16,-74);c.curve_to(14,-42,54,-10,50,26);c.curve_to(46,58,20,70,0,70);c.fill();c.restore();f=arr(s)
    gc,_=relief([(f,1.5)],w,h,[(0,(60,6,2)),(.35,(190,44,12)),(.65,(255,128,34)),(1,(255,240,184))],16,33,wear=0);gl=np.clip(cv2.GaussianBlur(f,(0,0),14)*.9,0,1)*disk;col=col+gl[...,None]*np.array([150,56,10]);col,M=over(col,M,gc,f)
    sh=shadow(M,6,.8,4);col,M=over(np.zeros_like(col),sh,col,M);save('crest',col,M,.5)
crest()
# ---- 按钮：两头尖的牌子 ----
def plaque(n,w,h,sc,fill,ram,seed,glow=0):
    def P(c,i):
        k=h/2-i;c.move_to(i+k*.62,i);c.line_to(w-i-k*.62,i);c.line_to(w-i,h/2);c.line_to(w-i-k*.62,h-i);c.line_to(i+k*.62,h-i);c.line_to(i,h/2);c.close_path()
    s,c=surf(w,h);P(c,10);c.fill();P(c,22);c.set_operator(C.OPERATOR_CLEAR);c.fill();b=arr(s)
    s,c=surf(w,h);P(c,29);c.set_line_width(3);c.stroke();b2=arr(s);s,c=surf(w,h);P(c,18);c.fill();inn=arr(s)
    s,c=surf(w,h)
    for x in(h*.5+16,w-h*.5-16):c.save();c.translate(x,h/2);c.rotate(PI/4);c.rectangle(-8,-8,16,16);c.fill();c.restore()
    d=arr(s);bc=leather(w,h,seed);y=np.linspace(0,1,h)[:,None];x=np.abs(np.linspace(-1,1,w))[None];g=np.clip(1-((y-.42)*2)**2,0,1)*(1-.45*x**2);f0,f1=np.array(fill[0]),np.array(fill[1]);bc=bc*.45+(f0*(1-g[...,None])+f1*g[...,None])*.8
    c_,M=relief([(b,1.1),(b2,.6),(d,.9)],w,h,ram,6,seed);col,A=over(bc,inn,c_,M);sh=shadow(A,6,.85,4);col,A=over(np.zeros_like(col),sh,col,A);save(n,col,A,sc)
plaque('btn',560,136,.5,((58,12,6),(196,74,20)),BRZ,41);plaque('btn_h',560,136,.5,((98,24,8),(248,132,40)),BRZ,41);plaque('btn2',560,136,.5,((14,11,16),(46,36,42)),BRZ,43);plaque('btn2_h',560,136,.5,((36,22,20),(104,66,42)),BRZ,43)
# ---- 徽章环、分隔花 ----
def medal(n,ram,seed,N=16):
    w=300;s,c=surf(w,w);c.set_line_width(15);c.arc(150,150,112,0,7);c.stroke();a=arr(s);s,c=surf(w,w);c.set_line_width(4);c.arc(150,150,95,0,7);c.stroke();b=arr(s);s,c=surf(w,w)
    for i in range(N):
        c.save();c.translate(150,150);c.rotate(i/N*2*PI);l=143 if i%4==0 else 132;c.move_to(116,-9);c.curve_to(126,-7,l-4,-2,l,0);c.curve_to(l-4,2,126,7,116,9);c.close_path();c.fill();c.restore()
    r=arr(s);s,c=surf(w,w);c.arc(150,150,108,0,7);c.fill();dk=arr(s);yy,xx=np.mgrid[0:w,0:w];d=np.hypot(xx-150,yy-150)/108;bc=leather(w,w,seed)*(1.15-.75*np.clip(d,0,1))[...,None]
    c_,M=relief([(r,.8),(a,1.1),(b,.6)],w,w,ram,6,seed);col,A=over(bc,dk,c_,M);sh=shadow(A,6,.8,4);col,A=over(np.zeros_like(col),sh,col,A);save(n,col,A,.5)
medal('medal',BRZ,51)
def divider():
    w,h=760,56;s,c=surf(w,h);cx=380
    for k in(1,-1):
        c.save();c.translate(cx,h/2);c.scale(k,1);c.move_to(34,-3);c.line_to(360,-.6);c.line_to(360,.6);c.line_to(34,3);c.close_path();c.fill();leaf(c,26,-1,-.06,100,11,-.1);leaf(c,26,1,.06,100,11,.1);c.restore()
    c.save();c.translate(cx,h/2);c.rotate(PI/4);c.rectangle(-13,-13,26,26);c.fill();c.restore();c_,M=relief([(arr(s),1)],w,h,BRZ,5,61);sh=shadow(M,3,.6,2);c_,M=over(np.zeros_like(c_),sh,c_,M);save('divider',c_,M,.5)
divider()
# ---- 血条框 ----
def bar(n,w,h,sc,seed,both=0):
    def P(c,i):
        k=h/2-i;c.move_to(i+(k*.6 if both else 0),i);c.line_to(w-i-k*.6,i);c.line_to(w-i,h/2);c.line_to(w-i-k*.6,h-i);c.line_to(i+(k*.6 if both else 0),h-i);
        if both:c.line_to(i,h/2)
        c.close_path()
    s,c=surf(w,h);P(c,6);c.fill();c.set_operator(C.OPERATOR_CLEAR);P(c,17);c.fill();b=arr(s);c_,M=relief([(b,1)],w,h,BRZ,5,seed);sh=shadow(M,4,.7,3);c_,M=over(np.zeros_like(c_),sh,c_,M);save(n,c_,M,sc)
bar('bar',720,64,.5,71);bar('bossbar',1240,60,.5,72,1)
# ---- 标题字 ----
def logo():
    from PIL import ImageDraw,ImageFont
    w,h=1160,560;f=ImageFont.truetype('ext/ma-shan-zheng.ttf',520);im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);d.text((30,10),'窃',font=f,fill=255);a=np.asarray(im,'f4')/255;im=Image.new('L',(w,h),0);ImageDraw.Draw(im).text((540,10),'火',font=f,fill=255);b=np.asarray(im,'f4')/255
    bx=np.where((a+b)>.5);print('字框',bx[1].min(),bx[1].max(),bx[0].min(),bx[0].max())
    out=lambda m,k:cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
    m=np.maximum(a,b);ed=out(m,17);col=np.zeros((h,w,3),'f4')+np.array([24,8,6]);A=cv2.GaussianBlur(ed,(0,0),1)
    G=[(0,(70,26,8)),(.3,(150,84,28)),(.55,(222,160,72)),(.8,(255,224,150)),(1,(255,252,228))];F=[(0,(90,8,4)),(.3,(190,40,10)),(.55,(248,104,22)),(.8,(255,190,80)),(1,(255,248,200))]
    c1,_=relief([(a,1.5)],w,h,G,24,81,wear=.5,chis=1,k=3.4);c2,_=relief([(b,1.5)],w,h,F,24,82,wear=.2,chis=1,k=3.4);y=np.linspace(1.12,.74,h)[:,None,None];col,A=over(col,A,c1*y,a);col,A=over(col,A,c2*np.linspace(1.18,.86,h)[:,None,None],b)
    gl=np.clip(cv2.GaussianBlur(ed,(0,0),30)*.55,0,1);g=np.zeros((h,w,3),'f4')+np.array([220,70,14]);col,A=over(g,gl*.8,col,A);save('logo',col,A,.6,92)
if os.path.exists('ext/ma-shan-zheng.ttf'):logo()
