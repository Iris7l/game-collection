import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=B+'/art-source/';O=B+'/img/';os.makedirs(O,exist_ok=True)
L=lambda n:Image.open(A+n+'.webp').convert('RGBA')
def clean(i,t=26):
    a=np.array(i);al=a[...,3];al[al<t]=0;a[...,3]=al;return Image.fromarray(a)
def comps(i,dil=14,mina=1500):
    a=np.array(i)[...,3]>40;lab,n=nd.label(nd.binary_dilation(a,iterations=dil));R=[]
    for k,s in enumerate(nd.find_objects(lab)):
        m=(lab[s]==k+1)&a[s]
        if m.sum()<mina:continue
        ys,xs=np.where(m);R.append((s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1,lab==k+1))
    return R
def cut(i,c):
    a=np.array(i);a[...,3]=np.where(c[4],a[...,3],0);return Image.fromarray(a).crop(c[:4])
def fit(i,w=None,h=None):
    k=min((w or 9e9)/i.width,(h or 9e9)/i.height);return i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS)
def lift(i,g=.78,k=1.12):
    a=np.array(i).astype(float);c=a[...,:3]/255;c=np.clip(c**g*k,0,1);m=c.mean(2,keepdims=True);c=np.clip(m+(c-m)*1.12,0,1);a[...,:3]=c*255;return Image.fromarray(a.astype('uint8'),'RGBA')
def save(i,n,q=88):
    if n[:2]=='h_':i=lift(i,.74,1.16)
    elif n[:2] in('e_','b_'):i=lift(i,.8,1.1)
    _save(i,n,q)
def _save(i,n,q=88):i.save(O+n+'.webp',quality=q,method=6,alpha_quality=92)
CW,CH=300,270
def hero(k,run,pose):
    at=Image.new('RGBA',(CW*8,CH*2));meta={}
    for row,(nm) in enumerate((run,pose)):
        im=clean(L(nm));W,H=im.size;cs=comps(im)
        cs=sorted(cs,key=lambda c:-((c[2]-c[0])*(c[3]-c[1])))[:8]
        cs=sorted(cs,key=lambda c:((c[1]+c[3])/2>H/2,(c[0]+c[2])/2));assert len(cs)==8,(k,nm,len(cs))
        ref=cs[0][3]-cs[0][1];s=212/ref
        if row==0:s=205/ref
        for j,c in enumerate(cs):
            g=[q for q in cs if (q[1]>H/2)==(c[1]>H/2)];base=max(q[3] for q in g)
            sp=cut(im,c);a=np.array(sp)[...,3]>60;top=a[:max(4,int(a.shape[0]*.28))];hx=np.where(top)[1].mean();
            if row==1 and j in(2,3,4,5):base=c[3]
            if row==0 and k!='xiang':base=c[3]+(9/s if j in(3,7) else 0)
            hx=np.where(a)[1].mean() if row==1 and j in(4,) else hx
            if row==0:hx-=a.shape[0]*.06
            sp=sp.resize((round(sp.width*s),round(sp.height*s)),Image.LANCZOS)
            at.alpha_composite(sp.crop((max(0,int(hx*s-CW/2)),0,sp.width,sp.height)),(j*CW+max(0,int(CW/2-hx*s)),row*CH+max(0,CH-8-sp.height-round((base-c[3])*s)))) if True else 0
    save(at,'h_'+k,90)
def mapq():
    M=dict(moth=('ea',0,1),spit=('ea',1,1),ram=('ea',2,0),lob=('ea',3,1),lamp=('eb',0,1),shd=('eb',1,1),blink=('eb',2,1),cond=('eb',3,1))
    J={}
    for k,(f,n,fl) in M.items():
        im=clean(L(f));cs=sorted(sorted(comps(im,8),key=lambda c:-c[4].sum())[:4],key=lambda c:c[0]);s=cut(im,cs[n])
        if not fl:s=s.transpose(Image.FLIP_LEFT_RIGHT)
        s=fit(s,h=230);save(s,'e_'+k);J[k]=s.size
    s=clean(L('mote'));s=s.crop(s.getbbox()).transpose(Image.FLIP_LEFT_RIGHT);s=fit(s,h=230);save(s,'e_mote')
    for f,o,h,fl in(('bell','b_bell',560,0),('phon','b_phon',560,1),('jing','b_jing',680,1)):
        s=clean(L(f));s=s.crop(s.getbbox());s=s.transpose(Image.FLIP_LEFT_RIGHT) if fl else s;save(fit(s,h=h),o)
def icons():
    at=Image.new('RGBA',(8*112,8*112))
    for q in range(4):
        im=clean(L('ic%d'%(q+1)));W,H=im.size
        cs=comps(im,5,500);
        for r in range(4):
            for c in range(4):
                M=np.zeros((H,W),bool)
                for x in cs:
                    cx,cy=(x[0]+x[2])/2,(x[1]+x[3])/2
                    if int(cx*4/W)==c and int(cy*4/H)==r:M|=x[4]
                a=np.array(im);a[...,3]=np.where(M,a[...,3],0);s=Image.fromarray(a);s=fit(s.crop(s.getbbox()),104,104)
                n=q*16+r*4+c;at.alpha_composite(s,((n%8)*112+(112-s.width)//2,(n//8)*112+(112-s.height)//2))
    save(at,'icons',90)
def tiles():
    for f in(1,2,3):
        im=clean(L('tiles%d'%f));cs=sorted(sorted(comps(im,4),key=lambda c:-c[4].sum())[:3],key=lambda c:c[1]);out=[cut(im,c) for c in cs]
        for n,s in zip(('w','g','s'),out):
            s=fit(s,w=1100 if n!='s' else 300);save(s,'t%d%s'%(f,n));print(f,n,s.size)
def bgs():
    for f in(1,2,3):Image.open(A+'bg%d.webp'%f).convert('RGB').save(O+'bg%d.webp'%f,quality=84,method=6)
def props():
    im=clean(L('props'));W,H=im.size;cs=comps(im,6,700)
    for r in range(2):
        for c in range(4):
            M=np.zeros((H,W),bool)
            for x in cs:
                if int((x[0]+x[2])/2*4/W)==c and int((x[1]+x[3])/2*2/H)==r:M|=x[4]
            a=np.array(im);a[...,3]=np.where(M,a[...,3],0);s=Image.fromarray(a);save(s.crop(s.getbbox()),'p%d'%(r*4+c+1))
    im=clean(L('door'));cs=sorted(sorted(comps(im,8),key=lambda c:-c[4].sum())[:3],key=lambda c:c[0])
    save(cut(im,cs[0]),'door');save(cut(im,cs[1]),'stall')
    s=clean(L('logo'));s=s.crop(s.getbbox());save(fit(s,w=1000),'logo')
def ports():
    for k,n in(('xiang','hero_ref'),('tang','r_tang'),('qian','r_qian'),('lei','r_lei'),('wu','r_wu')):
        a=np.array(Image.open(A+n+'.webp').convert('RGB')).astype(int);H,W=a.shape[:2]
        # 背景是渐变灰：低饱和且逐像素平滑，从边缘漫水
        sat=a.max(2)-a.min(2);lum=a.mean(2);g=nd.gaussian_gradient_magnitude(lum,1.2)
        ok=(sat<13)&(lum>138)&(g<7);ok[:6]=ok[:,:6]=ok[:,-6:]=ok[-6:]=True;lab,_=nd.label(ok);ed=set(np.unique(np.r_[lab[0],lab[:,0],lab[:,-1],lab[-1]]))-{0}
        bgm=np.isin(lab,list(ed));bgm=nd.binary_closing(bgm,iterations=2)
        szs=nd.sum(ok,lab,range(1,lab.max()+1))
        fgm=nd.binary_fill_holes(~bgm);
        # 腿间和手臂间的封闭背景
        inner=(lab>0)&~bgm
        for i,z in enumerate(szs):
            if z>900 and (i+1) not in ed:
                m=lab==i+1
                if lum[m].std()<6 and sat[m].mean()<6 and lum[m].mean()>165:fgm&=~nd.binary_dilation(m,iterations=1)
        l2,n2=nd.label(fgm);z=nd.sum(fgm,l2,range(1,n2+1));fgm=l2==(1+int(np.argmax(z)))
        al=nd.gaussian_filter(nd.binary_erosion(fgm,iterations=2).astype(float),1.1)
        o=np.dstack([a,(al*255)]).astype('uint8');s=Image.fromarray(o,'RGBA');s=s.crop(s.getbbox());save(fit(s,h=760),'f_'+k,86)
if __name__=='__main__':
    for x in sys.argv[1:]:
        if x.startswith('hero'):_,k,r,p=x.split(':');hero(k,r,p)
        else:globals()[x]()
