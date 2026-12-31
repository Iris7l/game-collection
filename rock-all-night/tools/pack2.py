"""把整张素材图裁成游戏图片：python3 tools/pack2.py enemies bosses icons tiles props bgs logo（缺图的跳过）
素材放在 art-source/：e1 e2 e3 b1 b2 b3 ic1..ic4 tiles props shop logo bg1..bg3"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=B+'/art-source/';O=B+'/img/'
def L(n):
    for e in('.png','.webp'):
        if os.path.exists(A+n+e):
            i=Image.open(A+n+e).convert('RGBA');a=np.array(i);a[a[...,3]<24]=0;return Image.fromarray(a)
def grid(im,R,C,dil=3):
    """按连通块归格：每块归到它中心所在的格子"""
    a=np.array(im);H,W=a.shape[:2];m=a[...,3]>40;lab,n=nd.label(nd.binary_dilation(m,iterations=dil));G={}
    sz=nd.sum(m,lab,range(1,n+1));cm=nd.center_of_mass(m,lab,range(1,n+1))
    big=[i for i in range(n) if sz[i]>W*H/(R*C)*.02]
    # 行列分界：用大块中心聚类，比等分稳
    def cen(v,k):
        v=np.sort(v);
        if len(v)<k:return (np.arange(k)+.5)
        g=np.sort(np.argsort(np.diff(v))[::-1][:k-1]);return np.array([p.mean() for p in np.split(v,g+1)])
    ys=cen(np.array([cm[i][0] for i in big]),R);xs=cen(np.array([cm[i][1] for i in big]),C)
    for i in range(n):
        if sz[i]<30:continue
        r=int(np.argmin(abs(ys-cm[i][0])));c=int(np.argmin(abs(xs-cm[i][1])));G.setdefault((r,c),[]).append(i+1)
    out={}
    for k,ls in G.items():
        b=a.copy();b[...,3]=np.where(np.isin(lab,ls),b[...,3],0);q=Image.fromarray(b);out[k]=q.crop(q.getbbox())
    return out
def lift(i,g):
    a=np.array(i).astype(float);c=(a[...,:3]/255)**g;m=c.mean(2,keepdims=True);a[...,:3]=np.clip(m+(c-m)*1.1,0,1)*255;return Image.fromarray(a.astype('uint8'),'RGBA')
def rim(i,col=(226,206,255),al=.6,n=2):
    a=np.array(i);m=nd.binary_dilation(a[...,3]>90,iterations=n).astype(float);m=nd.gaussian_filter(m,.8);b=np.zeros_like(a);b[...,:3]=col;b[...,3]=(m*al*255).clip(0,255);o=Image.fromarray(b);o.alpha_composite(i);return o
def strip(fr,name,W,H,ih,base,mid,flip=False,g=.74):
    k=ih/fr[0].height;at=Image.new('RGBA',(W*len(fr),H))
    for i,s in enumerate(fr):
        q=min(k,(W-6)/s.width,(H-6)/s.height);s=s.resize((max(1,round(s.width*q)),max(1,round(s.height*q))),Image.LANCZOS)
        if flip:s=s.transpose(Image.FLIP_LEFT_RIGHT)
        y=(H-s.height)//2 if mid else base-s.height;at.alpha_composite(s,(i*W+(W-s.width)//2,max(0,y)))
    at=rim(lift(at,g));at.save(O+name+'.webp',quality=90,method=6);print(name,at.size)
def enemies():
    for f,ks in(('e1',['mote','moth','spit']),('e2',['ram','lob','shd']),('e3',['lamp','blink','cond','fan'])):
        im=L(f)
        if not im:continue
        g=grid(im,len(ks),4)
        for r,k in enumerate(ks):strip([g[(r,c)] for c in range(4)],'e_'+k,340,280,200,265,k in('moth','lamp','blink','cond','fan'))
def bosses():
    for f,k in(('b1','bell'),('b2','phon'),('b3','jing')):
        im=L(f)
        if im:
            g=grid(im,1,3,5);L3=[g[(0,c)] for c in range(3)]
            if k=='bell':L3=[q.crop((0,round(q.height*.15),q.width,q.height)) for q in L3]
            strip(L3,'b_'+k,640,600,460,530,1,g=.88)
def icons():
    at=Image.open(O+'icons.webp').convert('RGBA') if os.path.exists(O+'icons.webp') else Image.new('RGBA',(896,896))
    for q in range(4):
        im=L('ic%d'%(q+1))
        if not im:continue
        for(r,c),s in grid(im,4,4).items():
            n=q*16+r*4+c;k=104/max(s.size);s=s.resize((max(1,round(s.width*k)),max(1,round(s.height*k))),Image.LANCZOS);cell=Image.new('RGBA',(112,112));cell.alpha_composite(s,((112-s.width)//2,(112-s.height)//2));at.paste(cell,((n%8)*112,(n//8)*112))
    at.save(O+'icons.webp',quality=92,method=6)
def tiles():
    im=L('tiles')
    if not im:return
    g=grid(im,6,1)
    for f in range(3):
        for j,n in((0,'w'),(1,'g')):
            s=g[(f*2+j,0)];k=1100/s.width;s=s.resize((1100,round(s.height*k)),Image.LANCZOS);s.save(O+f't{f+1}{n}.webp',quality=90,method=6);print(f,n,s.size)
            if n=='g':t=Image.new('RGBA',(300,s.height));t.paste(s.crop((0,0,150,s.height)),(0,0));t.paste(s.crop((950,0,1100,s.height)),(150,0));t.save(O+f't{f+1}s.webp',quality=90)
def props():
    im=L('props')
    if im:
        for(r,c),s in grid(im,3,4).items():
            n=r*4+c+1;k=min(1,420/max(s.size));s=s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS);s.save(O+('door' if n==12 else 'p%d'%n)+'.webp',quality=90,method=6)
    im=L('shop')
    if im:s=im.crop(im.getbbox());k=min(1,700/s.width);s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS).save(O+'stall.webp',quality=90,method=6)
def bgs():
    for f in(1,2,3):
        im=L('bg%d'%f)
        if im:im.convert('RGB').save(O+'bg%d.webp'%f,quality=86,method=6)
def logo():
    im=L('logo')
    if im:s=im.crop(im.getbbox());k=1000/s.width;s.resize((1000,round(s.height*k)),Image.LANCZOS).save(O+'logo.webp',quality=92,method=6)
if __name__=='__main__':
    for x in sys.argv[1:] or['enemies','bosses','icons','tiles','props','bgs','logo']:globals()[x]()
