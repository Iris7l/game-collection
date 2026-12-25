import numpy as np,random,math,os
from PIL import Image,ImageDraw,ImageFilter
O=os.path.join(os.path.dirname(__file__),'../assets/img/');rng=np.random.default_rng(4)
def tn(n,octs,b=4,p=.5,seed=0):
    r=np.random.default_rng(seed);y=np.zeros((n,n));a=1;s=0
    for o in range(octs):
        k=b*2**o
        if k>n:break
        g=r.random((k,k));xs=np.arange(n)*k/n;i=xs.astype(int);f=xs-i;f=f*f*(3-2*f);j=(i+1)%k
        A=g[np.ix_(i,i)]*(1-f)[None]+g[np.ix_(i,j)]*f[None];B=g[np.ix_(j,i)]*(1-f)[None]+g[np.ix_(j,j)]*f[None];y+=a*(A*(1-f)[:,None]+B*f[:,None]);s+=a;a*=p
    y/=s;return (y-y.min())/(y.max()-y.min())
im=np.stack([tn(512,6,4,.5,1),tn(512,4,32,.6,2),tn(512,7,8,.55,3)],-1);Image.fromarray((im*255).astype('u1')).save(O+'noise.png')
# 绢底
n=1024;x=np.arange(n);w=.5+.5*np.sin(x*2*np.pi/4);t=rng.normal(size=(n,n));th=np.repeat(rng.random((n//4,1)),4,0);tv=np.repeat(rng.random((1,n//4)),4,1)
s=.5+.10*(w[None]-.5)+.10*(w[:,None]-.5)+.12*(th-.5)+.12*(tv-.5)+.03*t+.30*(tn(n,5,4,.5,7)-.5);Image.fromarray((np.clip(s,0,1)*255).astype('u1')).save(O+'silk.png')
# 点叶图集 4 格：圆点叶/介字点/针叶/阔叶
def leafcell(k,S=512):
    im=Image.new('L',(S,S),0);sh=Image.new('L',(S,S),128);d=ImageDraw.Draw(im);e=ImageDraw.Draw(sh);R=random.Random(k)
    for i in range([85,70,75,60][k]):
        a=R.random()*6.283;r=S*.40*math.sqrt(R.random());x,y=S/2+r*math.cos(a),S/2+r*math.sin(a);v=int(110+130*R.random()*(1-.35*y/S))
        an=a+R.uniform(-.7,.7) if k!=1 else R.uniform(.9,2.2);L=S*[.052,.07,.085,.075][k]*R.uniform(.7,1.2);W=L*[.62,.34,.16,.42][k];pts=[]
        for q in range(14):
            t=q/13*6.283;px=L*math.cos(t);py=W*math.sin(t)*(1-.25*math.cos(t));pts.append((x+px*math.cos(an)-py*math.sin(an),y+px*math.sin(an)+py*math.cos(an)))
        d.polygon(pts,fill=255);e.polygon(pts,fill=v);e.line([(x-L*.8*math.cos(an),y-L*.8*math.sin(an)),(x+L*.8*math.cos(an),y+L*.8*math.sin(an))],fill=max(0,v-60),width=3)
    return im,sh
A=Image.new('RGBA',(1024,1024))
for k in range(4):
    a,s=leafcell(k);s=np.array(s);al=np.array(a);c=np.stack([s,s,s,al],-1);A.paste(Image.fromarray(c),((k%2)*512,(k//2)*512))
A.resize((512,512),Image.LANCZOS).save(O+'leaf.png')
# 图标
k=Image.open(O+'key.webp').convert('RGB').crop((640,250,1240,850)).resize((256,256),Image.LANCZOS);k.save(O+'icon.png')
