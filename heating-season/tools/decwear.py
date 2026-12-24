import json,numpy as np,glob
from PIL import Image,ImageFilter
K=json.load(open('build/dec/kinds.json'));rs=np.random.RandomState(3)
def fb(h,w,base=4,oct=6,seed=0):
    r=np.random.RandomState(seed);o=np.zeros((h,w));a=1
    for i in range(oct):
        n=base*2**i;o+=a*np.asarray(Image.fromarray((r.rand(max(2,int(n*h/max(h,w))+2),max(2,int(n*w/max(h,w))+2))*255).astype('u1')).resize((w,h),3))/255;a*=.55
    return (o-o.min())/(o.max()-o.min())
st=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def save(n,rgb,a): Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype('u1')).save(f'dist/t/dec_{n}.webp',quality=86)
for i,(n,k) in enumerate(K.items()):
    im=np.asarray(Image.open(f'build/dec/{n}.png').convert('RGBA')).astype(float);h,w=im.shape[:2];f=fb(h,w,6,6,i);g=fb(h,w,3,5,i+50);rgb=im[...,:3];a=im[...,3]/255
    if k=='worn': a=a*st(.30,.46,f)*(.72+.28*g);rgb=rgb*(.8+.4*g[...,None])
    else:
        rgb=rgb*(.62+.42*g[...,None])*np.array([1,.97,.9]);s=st(.62,.75,f)[...,None];rgb=rgb*(1-s*.45*np.array([.5,.8,1]))
        y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y))/max(h,w)
        if not n.startswith('bed'): a=a*(e+f*.03>.013)
    save(n,rgb,a)
N=512;y,x=np.mgrid[0:N,0:N]/N-.5;r=np.hypot(x,y)
def F(s,b=4): return fb(N,N,b,6,s)
c=lambda q:np.ones((N,N,1))*np.array(q)
f=F(1);save('stain1',c([58,10,8])*(.6+.6*F(2)[...,None]),st(.36,.18,r+(f-.5)*.42)*(.75+.25*F(3)))                      # old blood pool
f=F(4,3);d=np.clip(1-np.abs(x)*2.2,0,1);save('stain2',c([70,52,30]),st(.45,.75,f*.6+d*.5+(-y)*.25)*.75*st(.5,.36,np.abs(x))*st(.5,.40,np.abs(y))) # leak running down
f=F(6,4);save('stain3',c([45,38,28]),st(.45,.2,r+(f-.5)*.5)*.65)
f=F(8,10);save('mold',c([24,32,22]),st(.42,.70,F(9,5)*.6+f*.5)*st(.5,.2,r+(F(5)-.5)*.3)*.9)
# drag marks
f=np.asarray(Image.fromarray((np.random.RandomState(4).rand(90,3)*255).astype('u1')).resize((N,N),3))/255.;save('drag',c([62,12,9]),st(.45,.75,f*.7+F(7,8)*.4)*st(.5,.3,np.abs(x))*st(.5,.30,np.abs(y))*.85)
# hand print
a=np.zeros((N,N));cy,cx=.12,0
a=np.maximum(a,st(.17,.13,np.hypot((x-cx)*1.05,y-cy)))
for ang,l,ro in((-38,.23,.040),(-15,.36,.034),(0,.39,.036),(15,.36,.034),(62,.26,.042)):
    t=np.deg2rad(ang);ux,uy=np.sin(t),-np.cos(t);px,py=x-cx,y-cy;s=np.clip(px*ux+py*uy,.08,l);a=np.maximum(a,st(ro,ro*.6,np.hypot(px-ux*s,py-uy*s)))
sm=np.asarray(Image.fromarray((np.random.RandomState(9).rand(3,80)*255).astype('u1')).resize((N,N),3))/255.;a=np.maximum(a*(.45+.75*F(12,14)),st(.6,.8,sm)*st(-.0,.2,y)*st(.17,.1,np.abs(x))*.7)
save('hand',c([66,10,8]),a*st(.2,.45,F(13,9)+.1))
# faded family photo (drawn silhouettes)
P=np.full((192,256,3),[196,180,150.]);yy,xx=np.mgrid[0:192,0:256]
for cx,hh,rr in((92,70,17),(160,80,16),(126,112,12)): P[(np.hypot(xx-cx,yy-hh)<rr)|(np.hypot((xx-cx)*.62,(yy-hh-rr*3.1))<rr*1.7)]=[78,66,54]
P=np.asarray(Image.fromarray(P.astype('u1')).filter(ImageFilter.GaussianBlur(2.2))).astype(float);P[:8]=P[-8:]=[226,220,204];P[:,:8]=P[:,-8:]=[226,220,204];save('photo',P*(.8+.25*fb(192,256,5,5,3)[...,None]),np.ones((192,256)))
