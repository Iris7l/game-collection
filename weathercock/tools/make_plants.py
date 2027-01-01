import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
def leaves(m,c,r,n,col,col2,size=.32,sc=(1,1,1),sway=.6):
    P=[];N=[];C=[];U=[]
    for i in range(n):
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1)+.15)).normalized();p=Vector(c)+Vector((d.x*sc[0],d.y*sc[1],d.z*sc[2]))*r*R.uniform(.93,1.12)
        t=d.cross(Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))).normalized();b=(d.cross(t)+d*R.uniform(-.2,.9)).normalized();s=size*R.uniform(.7,1.4)
        q=[p-t*s*.45,p-b*s*.75,p+t*s*.45,p+b*s*.95];k=.5+.5*d.z;cc=[a*(1-k)+e*k for a,e in zip(col,col2)];cc=jit(cc,.1)
        for a,e,f in((0,1,2),(0,2,3),(2,1,0),(3,2,0)):
            for v in(a,e,f): P.append(q[v][:]);N.append(d[:]);C.append(list(cc)+[1]);U.append([0,sway])
    m.p.append((np.array(P),np.array(N),np.array(C),np.array(U)))
def crown(m,blobs,dark,lite,cards,size,sub=2,top=None):
    zs=[b[2]+b[3] for b in blobs];z0=min(b[2]-b[3] for b in blobs);z1=max(zs);cen=np.array([sum(b[k]*b[3] for b in blobs)/sum(b[3] for b in blobs) for k in range(3)])
    for i,b in enumerate(blobs):
        m.ball(*b[:3],b[3],dark,sub,nz=.34,nf=2.3,seed=i*3.1+b[0],sc=(1,1,.88),grad=(z0+.1*(z1-z0),z1,lite),sway=.5)
        P,N,C,U=m.p[-1];d=P-cen;d/=np.linalg.norm(d,axis=1)[:,None];N2=N*.45+d*.75;N2/=np.linalg.norm(N2,axis=1)[:,None];m.p[-1]=(P,N2,C,U)
        if cards: 
            k=(b[2]-z0)/(z1-z0);cc=[a*(1-k)+e*k for a,e in zip(dark,lite)];leaves(m,b[:3],b[3]*1.02,int(cards*b[3]**1.5),[x*.85 for x in cc],[min(1,x*1.18) for x in cc],size)
def pine(name,lod):
    m=M();BK=hexc('5b4436');m.cyl(0,0,-.4,.26,3.2,BK,6,r2=.16);tiers=6 if not lod else 3;seg=11 if not lod else 6;H=9.2
    for i in range(tiers):
        t=i/(tiers-1);z=1.5+t*(H-3.3);r=2.55*(1-t*.80);h=2.7 if not lod else 4.0;c0=hexc('34685a');c1=hexc('7ba872');k=t*.55
        V=[(0,0,z+h*(.95 if i==tiers-1 else .8))];
        for j in range(seg*2):
            a=j*math.pi/seg+i*.4;rr=r*(1 if j%2==0 else .66)*R.uniform(.9,1.1);V.append((rr*math.cos(a),rr*math.sin(a),z-(.55*r*.4 if j%2==0 else -.12)+R.uniform(-.08,.08)))
        V.append((0,0,z+.35));n=seg*2;F=[(0,1+j,1+(j+1)%n) for j in range(n)]+[(n+1,1+(j+1)%n,1+j) for j in range(n)]
        lo=tuple(a*(1-k)+b*k for a,b in zip(c0,c1));m.poly(V,F,lo,grad=(z-.3,z+h*.7,tuple(min(1,x*1.35+.03) for x in lo)),sway=lambda x,y,q:q*.05+math.hypot(x,y)*.12)
        P,N,C,U=m.p[-1];d=np.c_[P[:,0],P[:,1],np.full(len(P),.6)];d/=np.linalg.norm(d,axis=1)[:,None];N2=np.where((N[:,2]>0)[:,None],N*.6+d*.6,N);m.p[-1]=(P,N2/np.linalg.norm(N2,axis=1)[:,None],C,U)
    m.out(name,ao=.6 if not lod else .3,rays=14)
def broad(name,lod,bark,dark,lite,blobs,H,cards=24,size=.27,tr=.3):
    m=M();m.rod((0,0,-.4),(.1,0,H*.55),tr,bark,6 if not lod else 4,r2=tr*.6)
    if not lod:
        for b in blobs[1:5]: m.rod((.05,0,H*.38),(b[0]*.75,b[1]*.75,b[2]-.2),tr*.42,bark,5,r2=tr*.2)
    crown(m,blobs if not lod else blobs[:3],dark,lite,0 if lod else cards,size,sub=2 if not lod else 1);m.out(name,ao=.7 if not lod else .35,rays=12,dist=2.5)
for lod in(0,1):
    s="_far" if lod else ""
    pine("pine"+s,lod)
    broad("amber"+s,lod,hexc('6b4a3c'),hexc('c25a33'),hexc('f7b04a'),[(0,0,6.6,2.5),(1.9,.4,5.4,1.75),(-1.7,.9,5.5,1.7),(.2,-1.9,5.2,1.7),(-.3,1.7,6.2,1.6),(.6,.2,8.3,1.6)],8.5)
    broad("birch"+s,lod,hexc('e4ddcf'),hexc('b98a2c'),hexc('f4d35e'),[(0,0,6.4,1.45),(.35,.2,8.0,1.2),(-.3,-.2,4.9,1.2),(.1,.3,9.3,.8)],8.5,cards=34,size=.24,tr=.17)
    broad("oak"+s,lod,hexc('5f4a3b'),hexc('4d7a48'),hexc('a9c562'),[(0,0,5.6,2.9),(2.5,.3,4.7,2.1),(-2.4,.8,4.8,2.0),(.2,-2.4,4.6,2.0),(-.4,2.3,5.1,1.9)],7.5,cards=22,size=.30,tr=.45)
m=M();crown(m,[(0,0,.55,.85),(.7,.2,.42,.6),(-.6,.35,.4,.62)],hexc('3a6146'),hexc('86a657'),30,.26,sub=1);m.out("bush",rays=12)
m=M()
for i in range(3):
    m.ball(R.uniform(-.5,.5)*i,R.uniform(-.5,.5)*i,.25,1-.25*i,jit(hexc('7e8794'),.08),2,sc=(1.15,.9,.78),nz=.55,nf=1.5,seed=i*7+1,smooth=False,grad=(.1,1.0,hexc('a4abb3')))
m.out("rock",rays=16)
m=M()
for i in range(9):
    a=R.uniform(0,6.28);r=R.uniform(0,.35);x,y=r*math.cos(a),r*math.sin(a);h=R.uniform(1,1.9);l=R.uniform(-.2,.2);m.poly([(x-.03,y,0),(x+.03,y,0),(x+l,y+l*.5,h)],[(0,1,2)],hexc('6f8a4c'),sway=lambda a_,b_,z:z*.35);
    if i%3==0:m.rod((x+l*.9,y+l*.45,h*.86),(x+l*1.05,y+l*.52,h*1.08),.045,hexc('7a5236'),5,sway=.6)
m.out("reed",ao=0)
# grass tuft: 5 curved blades, uv.y=height 0..1 ; col white (tinted in shader)
P=[];N=[];C=[];U=[]
for i in range(6):
    a=i*1.05+R.uniform(-.3,.3);r=R.uniform(.02,.22);x,y=r*math.cos(a*2.3),r*math.sin(a*2.3);h=R.uniform(.55,1.0);w=.05;lx,ly=math.cos(a)*.32*h,math.sin(a)*.32*h;tx,ty=-math.sin(a)*w,math.cos(a)*w
    q=lambda t,s:(x+lx*t*t+tx*s*(1-t*.75),y+ly*t*t+ty*s*(1-t*.75),h*t);A,B,D,E,T=q(0,-1),q(0,1),q(.55,-1),q(.55,1),(x+lx,y+ly,h)
    for tri in((A,B,E),(A,E,D),(D,E,T)):
        for v in tri: P.append(v);N.append((0,0,1));C.append((1,1,1,1));U.append((R.random()*0+i/6,v[2]))
save("grass",np.array(P),np.array(N,float),np.array(C,float),np.array(U))
# tulip
m=M();m.poly([(-.015,0,0),(.015,0,0),(0,0,.5)],[(0,1,2)],hexc('5f8f4a'),sway=.4);m.poly([(-.12,.0,0),(.0,.02,0),(-.05,.03,.36)],[(0,1,2)],hexc('6da055'),sway=.2)
for k in range(5): a=k*1.257;b=a+.75;c=a-.75;m.poly([(0,0,.46),(.1*math.cos(c),.1*math.sin(c),.56),(.075*math.cos(a),.075*math.sin(a),.75),(.1*math.cos(b),.1*math.sin(b),.56)],[(0,1,2,3)],(1,1,1),sway=.6)
m.out("tulip",ao=0)
