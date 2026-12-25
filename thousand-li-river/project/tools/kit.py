"""千里上河 模型套件：宋式木构生成器 -> GLB（顶点色RGB+AO, UV=世界尺度, UV2=材质号/随机）"""
import numpy as np, math, json, struct, random, os
PLAIN,TILE,PLASTER,TIMBER,PLANK,STONE,BRICK,THATCH,PAPER,CLOTH,LANTERN,LEAF,EARTH,FIRE,SKIN,GROUND=range(16)
C=dict(tile=(.245,.30,.335),tileg=(.13,.40,.36),plaster=(.93,.89,.79),red=(.50,.17,.10),wood=(.45,.31,.19),dark=(.26,.17,.11),
 plank=(.56,.41,.26),stone=(.64,.62,.56),stoned=(.47,.47,.44),brick=(.55,.52,.47),clay=(.68,.40,.25),thatch=(.70,.57,.33),mud=(.74,.60,.42),
 paper=(.96,.88,.68),gold=(.85,.63,.24),bamboo=(.58,.62,.33),soil=(.48,.37,.25),jar=(.38,.24,.16),white=(.95,.94,.9),teal=(.16,.44,.44),
 indigo=(.17,.25,.42),crim=(.70,.20,.14),ochre=(.80,.58,.25),pink=(.90,.62,.60),leaf=(.24,.44,.30),snow=(.95,.96,.97),iron=(.25,.26,.28))
def v(*a): return np.array(a,float)
class M:
    def __init__(s,seed=0): s.P=[];s.N=[];s.COL=[];s.UV=[];s.U2=[];s.I=[];s.n=0;s.T=[np.eye(4)];s.r=random.Random(seed);s.noao=False
    def push(s,x=0,y=0,z=0,ry=0,rx=0,rz=0,sc=1):
        c,q=math.cos,math.sin
        Ry=np.array([[c(ry),0,q(ry)],[0,1,0],[-q(ry),0,c(ry)]]);Rx=np.array([[1,0,0],[0,c(rx),-q(rx)],[0,q(rx),c(rx)]]);Rz=np.array([[c(rz),-q(rz),0],[q(rz),c(rz),0],[0,0,1]])
        m=np.eye(4);m[:3,:3]=Ry@Rx@Rz*(np.diag(sc) if isinstance(sc,(tuple,list)) else sc);m[:3,3]=(x,y,z);s.T.append(s.T[-1]@m);return s
    def pop(s): s.T.pop();return s
    def __enter__(s): return s
    def __exit__(s,*a): s.pop()
    def poly(s,pts,col,mat,uv=None,nrm=None,rnd=None):
        p=np.asarray(pts,float);p=p@s.T[-1][:3,:3].T+s.T[-1][:3,3]
        n=np.zeros(3)
        for i in range(1,len(p)-1): n+=np.cross(p[i]-p[0],p[i+1]-p[0])
        l=np.linalg.norm(n)
        if l<1e-10: return
        n/=l
        if uv is None:
            a=np.abs(n)
            if a[1]>.75: uv=p[:,[0,2]]
            else:
                t=np.cross((0,1,0),n);t/=np.linalg.norm(t)+1e-9;uv=np.stack([p@t,-p[:,1]],1)
        ns=np.tile(n,(len(p),1)) if nrm is None else np.asarray(nrm,float)@s.T[-1][:3,:3].T
        ns/=np.linalg.norm(ns,axis=1,keepdims=True)+1e-9
        col=np.asarray(col,float);col=np.tile(col,(len(p),1)) if col.ndim==1 else col
        r=s.r.random() if rnd is None else rnd
        s.P.append(p);s.N.append(ns);s.COL.append(col);s.UV.append(np.asarray(uv,float));s.U2.append(np.tile([mat/16+1/32,r],(len(p),1)))
        for i in range(1,len(p)-1): s.I.append((s.n,s.n+i,s.n+i+1))
        s.n+=len(p)
    def quad(s,a,b,c,d,col,mat,nu=1,nv=1,uv01=False,rnd=None):
        a,b,c,d=map(lambda q:np.asarray(q,float),(a,b,c,d));rnd=s.r.random() if rnd is None else rnd
        g=lambda i,j:(a*(1-i/nu)+b*i/nu)*(1-j/nv)+(d*(1-i/nu)+c*i/nu)*j/nv
        for i in range(nu):
            for j in range(nv):
                s.poly([g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],col,mat,uv=[(i/nu,1-j/nv),((i+1)/nu,1-j/nv),((i+1)/nu,1-(j+1)/nv),(i/nu,1-(j+1)/nv)] if uv01 else None,rnd=rnd)
    def box(s,x,y,z,w,h,d,col,mat,sub=.45,bottom=False,taper=1.0,top=True):
        # x,z 为中心, y 为底
        a,b=w/2,d/2;ta,tb=a*taper,b*taper;nu=max(1,round(w/sub));nd=max(1,round(d/sub));nh=max(1,round(h/sub));r=s.r.random()
        B=[v(x-a,y,z+b),v(x+a,y,z+b),v(x+a,y,z-b),v(x-a,y,z-b)];T=[v(x-ta,y+h,z+tb),v(x+ta,y+h,z+tb),v(x+ta,y+h,z-tb),v(x-ta,y+h,z-tb)]
        s.quad(B[0],B[1],T[1],T[0],col,mat,nu,nh,rnd=r);s.quad(B[1],B[2],T[2],T[1],col,mat,nd,nh,rnd=r);s.quad(B[2],B[3],T[3],T[2],col,mat,nu,nh,rnd=r);s.quad(B[3],B[0],T[0],T[3],col,mat,nd,nh,rnd=r)
        if top: s.quad(T[0],T[1],T[2],T[3],col,mat,nu,nd,rnd=r)
        if bottom: s.quad(B[3],B[2],B[1],B[0],col,mat,rnd=r)
    def beam(s,p,q,r,col,mat,n=4,r2=None,caps=True):
        p,q=np.asarray(p,float),np.asarray(q,float);d=q-p;L=np.linalg.norm(d);d/=L;up=v(0,1,0) if abs(d[1])<.9 else v(1,0,0)
        a=np.cross(up,d);a/=np.linalg.norm(a);b=np.cross(d,a);r2=r if r2 is None else r2;o=math.pi/n;rnd=s.r.random()
        A=[p+(a*math.cos(o+2*math.pi*i/n)+b*math.sin(o+2*math.pi*i/n))*r for i in range(n)];B=[q+(a*math.cos(o+2*math.pi*i/n)+b*math.sin(o+2*math.pi*i/n))*r2 for i in range(n)]
        for i in range(n):
            j=(i+1)%n;na=(A[i]-p)/r if n>5 else None
            if n>5: nb=(A[j]-p)/r;nr=[na,nb,nb,na]
            else: nr=None
            u=i/n*r*6.3;w=(i+1)/n*r*6.3
            s.poly([A[i],A[j],B[j],B[i]],col,mat,uv=[(u,0),(w,0),(w,L),(u,L)],nrm=nr,rnd=rnd)
        if caps: s.poly(B,col,mat,rnd=rnd);s.poly(A[::-1],col,mat,rnd=rnd)
    def cyl(s,x,y,z,r,h,col,mat,n=8,r2=None,caps=True): s.beam((x,y,z),(x,y+h,z),r,col,mat,n,r2,caps)
    def lathe(s,x,y,z,prof,col,mat,n=10,smooth=True):
        rnd=s.r.random()
        for k in range(len(prof)-1):
            (r0,y0),(r1,y1)=prof[k],prof[k+1];sl=v(y1-y0,-(r1-r0));sl/=np.linalg.norm(sl)+1e-9
            for i in range(n):
                a,b=2*math.pi*i/n,2*math.pi*(i+1)/n;ca,sa,cb,sb=math.cos(a),-math.sin(a),math.cos(b),-math.sin(b)
                pts=[(x+r0*ca,y+y0,z+r0*sa),(x+r0*cb,y+y0,z+r0*sb),(x+r1*cb,y+y1,z+r1*sb),(x+r1*ca,y+y1,z+r1*sa)]
                nn=[(ca*sl[0],sl[1],sa*sl[0]),(cb*sl[0],sl[1],sb*sl[0])];s.poly(pts if r0>1e-6 else [pts[0],pts[2],pts[3]],col,mat,nrm=([nn[0],nn[1],nn[1],nn[0]] if r0>1e-6 else [nn[0],nn[1],nn[0]]) if smooth else None,rnd=rnd)
    # ---- 屋面 ----
    def patch(s,o0,o1,i0,i1,lift=.0,col=C['tile'],mat=TILE,rows=.085,rowr=.022,thick=.05,nt=5,a=.42,flare=0.,under=True,edge=(1,1)):
        o0,o1,i0,i1=[np.asarray(q,float) for q in (o0,o1,i0,i1)];Lo=np.linalg.norm(o1-o0);Li=np.linalg.norm(i1-i0);H=((i0+i1)/2-(o0+o1)/2);out=-H.copy();out[1]=0;D=np.linalg.norm(out);out/=D+1e-9
        f=lambda t:a*t+(1-a)*t*t
        def P(sx,t):
            e=o0*(1-sx)+o1*sx;i=i0*(1-sx)+i1*sx;p=e*(1-t)+i*t;p[1]=e[1]+(i[1]-e[1])*f(t);k=(2*sx-1);ek=(max(0,k)*edge[1]+max(0,-k)*edge[0])**3
            p[1]+=lift*ek*(1-t)**2;p+=out*flare*ek*(1-t)**2+(o1-o0)/Lo*np.sign(k)*flare*ek*(1-t)**2;return p
        rnd=s.r.random();ns=max(2,int(Lo/.32));base=np.array(col)*.8
        for i in range(ns):
            for j in range(nt):
                q=[P(i/ns,j/nt),P((i+1)/ns,j/nt),P((i+1)/ns,(j+1)/nt),P(i/ns,(j+1)/nt)]
                if np.linalg.norm(q[2]-q[3])<1e-6:q=q[:3]
                uv=[((i+(k in(1,2)))/ns*Lo,(j+(k>=2))/nt*D) for k in range(len(q))];s.poly(q,base,mat,uv=uv,rnd=rnd)
            if under: s.poly([P(i/ns,0)+v(0,-thick,0),P(i/ns,.55)+v(0,-thick,0),P((i+1)/ns,.55)+v(0,-thick,0),P((i+1)/ns,0)+v(0,-thick,0)],np.array(C['dark'])*1.2,TIMBER)
            s.poly([P(i/ns,0)+v(0,-thick,0),P((i+1)/ns,0)+v(0,-thick,0),P((i+1)/ns,0),P(i/ns,0)],base*.9,mat,rnd=rnd)
        if rows:
            n=max(2,int(Lo/rows))
            for k in range(n):
                u=-Lo/2+(k+.5)*Lo/n;tm=1. if abs(u)<=Li/2+1e-6 else (Lo/2-abs(u))/((Lo-Li)/2)
                if tm<.08: continue
                m=max(2,int(nt*tm+.6));rc=np.array(col)*(1.0+.16*(s.r.random()-.5));side=(o1-o0)/Lo*rowr*1.05;pr=None
                for j in range(m+1):
                    t=tm*j/m;hw=(Lo*(1-t)+Li*t)/2;c=P(min(1,max(0,.5+u/(2*hw))) if hw>1e-6 else .5,t);cur=(c-side,c+v(0,rowr*1.25,0),c+side)
                    if pr is not None:
                        s.poly([pr[1],pr[2],cur[2],cur[1]],rc,mat,uv=[(0,0)]*4,rnd=rnd);s.poly([pr[0],pr[1],cur[1],cur[0]],rc,mat,uv=[(0,0)]*4,rnd=rnd)
                    else: s.poly(cur[::-1],rc*1.15,mat,uv=[(0,0)]*3,rnd=rnd)
                    pr=cur
        return P
    def ridge(s,pts,r,col,mat=TILE):
        for a,b in zip(pts[:-1],pts[1:]): s.beam(a,b,r,col,mat,4,caps=True)
    def gable(s,x,z,w,d,y,h,col=C['tile'],lift=.06,rows=.085,mat=TILE,wall=None,thick=.05,ridgec=None,ends=True):
        """人字顶，脊沿 X；w,d 含出檐"""
        a,b=w/2,d/2;rc=np.array(ridgec or col)*.82
        P1=s.patch((x-a,y,z+b),(x+a,y,z+b),(x-a,y+h,z),(x+a,y+h,z),lift,col,mat,rows,thick=thick);P2=s.patch((x+a,y,z-b),(x-a,y,z-b),(x+a,y+h,z),(x-a,y+h,z),lift,col,mat,rows,thick=thick)
        if mat==TILE:
            for P in(P1,P2):
                for q in(0,1): s.ridge([P(q,t/4)+v(0,.02,0) for t in range(5)],.028,rc)
            s.beam((x-a,y+h+.035,z),(x+a,y+h+.035,z),.05,rc,mat)
            if ends:
                for q in(-1,1): s.ridge([v(x+q*(a-.1),y+h+.05,z),v(x+q*(a+.02),y+h+.12,z),v(x+q*(a+.05),y+h+.21,z)],.034,rc)
        else: s.beam((x-a*1.01,y+h+.01,z),(x+a*1.01,y+h+.01,z),.06,np.array(col)*.85,mat,6)
        if wall: # 山墙三角
            wc,wm,iw,idp=wall
            for q in(-1,1):
                e=x+q*iw/2;zz=idp/2;yb=y-.02
                tri=[(e,yb,z+zz),(e,yb,z-zz),(e,y+h*.96*(1-zz/b*.12),z)];s.poly(tri if q>0 else tri[::-1],wc,wm)
        return P1
    def skirt(s,outer,inner,y0,y1,lift=.1,flare=.05,col=C['tile'],rows=.085,rr=.03,nt=4,a=.42,mat=TILE):
        n=len(outer);rc=np.array(col)*.82
        for i in range(n):
            j=(i+1)%n;P=s.patch((*[outer[i][0]],y0,outer[i][1]),(outer[j][0],y0,outer[j][1]),(inner[i][0],y1,inner[i][1]),(inner[j][0],y1,inner[j][1]),lift,col,mat,rows,nt=nt,a=a,flare=flare)
            if rr: s.ridge([P(0,t/4)+v(0,.02,0) for t in range(5)],rr,rc,mat)
    def xieshan(s,x,z,w,d,y,h,col=C['tile'],lift=.13,flare=.05,rows=.085,wc=None):
        """歇山顶"""
        a,b=w/2,d/2;k=.42;ia,ib=a-b*k*1.0,b*(1-k);R=lambda p,q:[(x-p,z+q),(x+p,z+q),(x+p,z-q),(x-p,z-q)]
        ym=y+h*.30;s.skirt(R(a,b),R(ia,ib),y,ym,lift,flare,col,rows);s.gable(x,z,ia*2+.06,ib*2,ym-.01,h*.70,col,0,rows,wall=(wc or C['red'],TIMBER,ia*2-.05,ib*2-.04))
    def ngon(s,x,z,r,n,off=0): return [(x+r*math.sin(-(2*math.pi*i/n+off)),z+r*math.cos(-(2*math.pi*i/n+off))) for i in range(n)][::-1]
    def cuanjian(s,x,z,r,n,y,h,col=C['tile'],lift=.1,flare=.05,rows=.085,off=None,finial=True):
        off=math.pi/n if off is None else off;o=s.ngon(x,z,r,n,off);i=s.ngon(x,z,.03,n,off);s.skirt(o,i,y,y+h,lift,flare,col,rows,a=.3)
        if finial: s.lathe(x,y+h-.02,z,[(.05,0),(.07,.05),(.03,.08),(.06,.13),(.05,.17),(0,.24)],C['gold'],PLAIN,8)
    # ---- 墙体构件 ----
    def hall(s,x,z,w,d,y,h,wall=C['plaster'],wm=PLASTER,post=C['red'],front='dw',bays=3,back='w',base=.08,side=None):
        """木构墙身: front 每开间一个字符 d门 w窗 o敞开 s板 p纯墙"""
        if base: s.box(x,y,z,w+.16,base,d+.16,C['stone'],STONE);y+=base
        a,b=w/2,d/2;t=.03
        opens='o' in front
        s.quad((x+a,y,z+b),(x+a,y,z-b),(x+a,y+h,z-b),(x+a,y+h,z+b),wall,wm,max(1,int(d/.4)),2);s.quad((x-a,y,z-b),(x-a,y,z+b),(x-a,y+h,z+b),(x-a,y+h,z-b),wall,wm,max(1,int(d/.4)),2)
        for zs,spec,sg in((z+b,front,1),(z-b,back,-1)):
            n=len(spec);bw=w/n
            for i,ch in enumerate(spec):
                x0=x+sg*(-a+i*bw);x1=x+sg*(-a+(i+1)*bw)
                if ch=='o': continue
                s.quad((x0,y,zs),(x1,y,zs),(x1,y+h,zs),(x0,y+h,zs),wall if ch in'pwd' else C['plank'],wm if ch in'pwd' else PLANK,2,2);zo=zs+sg*.012;m=bw*.14*sg
                if ch=='w': s.quad((x0+m,y+h*.36,zo),(x1-m,y+h*.36,zo),(x1-m,y+h*.86,zo),(x0+m,y+h*.86,zo),C['paper'],PAPER,uv01=True)
                if ch=='d':
                    s.quad((x0+m*.6,y,zo),(x1-m*.6,y,zo),(x1-m*.6,y+h*.88,zo),(x0+m*.6,y+h*.88,zo),post,PLANK);s.quad((x0+m*.9,y+h*.42,zo+sg*.006),(x1-m*.9,y+h*.42,zo+sg*.006),(x1-m*.9,y+h*.82,zo+sg*.006),(x0+m*.9,y+h*.82,zo+sg*.006),C['paper'],PAPER,uv01=True)
            for i in range(n+1): s.box(x+sg*(-a+i*bw),y,zs,.055,h,.055,post,TIMBER,9)
            s.box(x,y+h-.06,zs,w+.05,.06,.06,post,TIMBER,9)
            if spec!='o'*n: s.box(x,y+h*.0,zs,w,.05,.045,post,TIMBER,9)
        for q in(-1,1): s.box(x+q*a,y+h-.06,z,.06,.06,d,post,TIMBER,9)
        if opens: s.quad((x-a,y+.005,z+b),(x+a,y+.005,z+b),(x+a,y+.005,z-b),(x-a,y+.005,z-b),C['plank'],PLANK)
        return y+h
    def lantern(s,x,y,z,r=.055,col=C['crim']):
        s.beam((x,y+r*1.2,z),(x,y+r*2.4,z),.006,C['dark'],TIMBER,3,caps=False);s.lathe(x,y-r*1.2,z,[(r*.45,0),(r,r*.7),(r,r*1.7),(r*.45,r*2.4)],col,LANTERN,8);s.cyl(x,y+r*1.1,z,r*.5,r*.25,C['gold'],PLAIN,6);s.beam((x,y-r*1.2,z),(x,y-r*2.6,z),.012,C['gold'],CLOTH,3)
    def jar(s,x,y,z,r=.09,col=C['jar']): s.lathe(x,y,z,[(r*.6,0),(r,r*.9),(r*.85,r*1.6),(r*.5,r*1.9),(r*.6,r*2.05),(0.001,r*2.05)],col,PLAIN,8)
    def flag(s,x,y,z,h,w=.2,l=.5,col=C['crim'],text=False):
        s.beam((x,y,z),(x,y+h,z),.015,C['wood'],TIMBER,5);s.beam((x,y+h-.04,z),(x+w+.06,y+h-.04,z),.01,C['wood'],TIMBER,4)
        for a,b in((0,1),(1,0)): s.quad((x+.03+w*a,y+h-.06-l,z),(x+.03+w*b,y+h-.06-l,z),(x+.03+w*b,y+h-.06,z),(x+.03+w*a,y+h-.06,z),col,CLOTH,1,4)
    def fence(s,x0,z0,x1,z1,y=0,h=.24,col=C['bamboo'],step=.09):
        n=max(1,int(math.hypot(x1-x0,z1-z0)/step))
        for i in range(n+1): t=i/n;s.beam((x0+(x1-x0)*t,y,z0+(z1-z0)*t),(x0+(x1-x0)*t,y+h*(.9+.2*s.r.random()),z0+(z1-z0)*t),.012,col,TIMBER,3,caps=False)
        for k in(.35,.75): s.beam((x0,y+h*k,z0),(x1,y+h*k,z1),.011,col,TIMBER,3)
    def wallrun(s,x0,z0,x1,z1,h=.42,y=0,col=C['plaster'],cap=C['tile']):
        L=math.hypot(x1-x0,z1-z0);s.push((x0+x1)/2,y,(z0+z1)/2,ry=-math.atan2(z1-z0,x1-x0));s.box(0,0,0,L,h,.07,col,PLASTER);s.gable(0,0,L+.04,.2,h-.01,.09,cap,0,.085,thick=.02,ends=False);s.pop()
    def awning(s,x,y,z,w,d,col,drop=.12,posts=True):
        s.quad((x-w/2,y-drop,z+d),(x+w/2,y-drop,z+d),(x+w/2,y,z),(x-w/2,y,z),col,CLOTH,3,2);s.quad((x-w/2,y-.01,z),(x+w/2,y-.01,z),(x+w/2,y-drop-.01,z+d),(x-w/2,y-drop-.01,z+d),np.array(col)*.7,CLOTH,3,2)
        s.quad((x-w/2,y-drop-.06,z+d),(x+w/2,y-drop-.06,z+d),(x+w/2,y-drop,z+d),(x-w/2,y-drop,z+d),np.array(col)*.85,CLOTH,3)
        if posts:
            for q in(-1,1): s.beam((x+q*w*.47,0,z+d*.95),(x+q*w*.47,y-drop,z+d*.95),.014,C['wood'],TIMBER,4)
    def leaves(s,cx,cy,cz,rx,ry,rz,n,size,col,var=.16,droop=0,center=None):
        """点叶团：面片法线取自球面，得到蓬松的团块受光"""
        for _ in range(n):
            while 1:
                d=np.array([s.r.gauss(0,1) for _ in range(3)]);l=np.linalg.norm(d)
                if l>.1: d/=l;break
            if d[1]<-.45 and s.r.random()<.7: d[1]*=-1
            k=.72+.34*s.r.random();c=v(cx,cy,cz)+d*v(rx,ry,rz)*k;f=np.array([s.r.gauss(0,1) for _ in range(3)])+d*1.1;f/=np.linalg.norm(f)
            u=np.cross(f,(0,1,0) if abs(f[1])<.9 else (1,0,0));u/=np.linalg.norm(u);w=np.cross(f,u);an=s.r.random()*6.28;u,w=u*math.cos(an)+w*math.sin(an),w*math.cos(an)-u*math.sin(an)
            z=size*(.75+.5*s.r.random());cc=np.array(col)*(1+var*(s.r.random()*2-1))*(.72+.40*(d[1]*.5+.5));nn=d*v(1/rx,1/ry,1/rz)*min(rx,ry,rz)+v(0,.25,0);cell=s.r.randrange(4);u0,v0=(cell%2)*.5,(cell//2)*.5
            s.poly([c-u*z-w*z,c+u*z-w*z,c+u*z+w*z,c-u*z+w*z],cc,LEAF,uv=[(u0+.01,v0+.49),(u0+.49,v0+.49),(u0+.49,v0+.01),(u0+.01,v0+.01)],nrm=[nn]*4)
    def rock(s,x,y,z,r,col=C['stone'],sy=.7,seed=None,mat=STONE):
        R=random.Random(seed if seed is not None else s.r.random());n=7;prof=[(1,.0),(1.05,.35),(.75,.75),(.3,1.0)];off=[[.8+.4*R.random() for _ in range(n)] for _ in prof];rnd=R.random()
        pt=lambda k,i:v(x+r*prof[k][0]*off[k][i%n]*math.cos(-6.283*i/n),y+r*sy*prof[k][1]*(.85+.3*off[k][(i*3)%n]),z+r*prof[k][0]*off[k][i%n]*math.sin(-6.283*i/n))
        for k in range(3):
            for i in range(n): s.poly([pt(k,i),pt(k,i+1),pt(k+1,i+1)],col,mat,rnd=rnd);s.poly([pt(k,i),pt(k+1,i+1),pt(k+1,i)],col,mat,rnd=rnd)
        s.poly([pt(3,i) for i in range(n)],col,mat,rnd=rnd)
    # ---- 输出 ----
    def ao(s,rays=40,dist=.75,ground=True):
        import bpy
        from mathutils.bvhtree import BVHTree
        from mathutils import Vector
        P=np.concatenate(s.P);N=np.concatenate(s.N);U=np.concatenate(s.U2);T=[t for t in s.I if int(U[t[0]][0]*16)!=LEAF];tris=T
        verts=[Vector(p) for p in P]
        if ground: k=len(verts);verts+=[Vector(q) for q in((-9,-.01,-9),(-9,-.01,9),(9,-.01,9),(9,-.01,-9))];tris=T+[(k,k+1,k+2),(k,k+2,k+3)]
        bvh=BVHTree.FromPolygons(verts,tris);R=random.Random(5);dirs=[]
        for i in range(rays):
            z=(i+.5)/rays;ph=i*2.39996;r=math.sqrt(1-z*z);dirs.append((r*math.cos(ph),r*math.sin(ph),z))
        dirs=np.array(dirs);out=np.ones(len(P));cache={}
        # 每面内缩采样，避免贴面自遮
        cen=np.concatenate([np.tile(p.mean(0),(len(p),1)) for p in s.P])
        for i in range(len(P)):
            if int(U[i][0]*16)==LEAF: continue
            key=(tuple(np.round(P[i],2)),tuple(np.round(N[i],1)))
            if key in cache: out[i]=cache[key];continue
            n=N[i];t=np.cross(n,(0,1,0) if abs(n[1])<.9 else (1,0,0));t/=np.linalg.norm(t);b=np.cross(n,t);p=Vector(P[i]*.93+cen[i]*.07+n*.012);h=0;w=0
            for d in dirs:
                q=t*d[0]+b*d[1]+n*d[2];w+=d[2]+.2;r=bvh.ray_cast(p,Vector(q),dist)
                if r[0] is not None:h+=(d[2]+.2)*(1-r[3]/dist*.75)
            out[i]=cache[key]=1-h/w
        return np.clip(out,0,1)
    def save(s,path,ao=True,rays=40,dist=.75):
        P=np.concatenate(s.P).astype('f4');N=np.concatenate(s.N).astype('f4');COL=np.concatenate(s.COL);UV=np.concatenate(s.UV).astype('f4');U2=np.concatenate(s.U2).astype('f4');I=np.array(s.I,'u4').ravel()
        A=s.ao(rays,dist) if ao else np.ones(len(P));c=np.clip(np.concatenate([COL,A[:,None]],1),0,1);c=(c*255+.5).astype('u1')
        bufs=[(P,34962,5126,'VEC3'),(N,34962,5126,'VEC3'),(c,34962,5121,'VEC4'),(UV,34962,5126,'VEC2'),(U2,34962,5126,'VEC2'),(I,34963,5125,'SCALAR')];bv=[];ac=[];blob=b''
        for arr,tg,ct,ty in bufs:
            b=arr.tobytes();bv.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),target=tg));a=dict(bufferView=len(bv)-1,componentType=ct,count=len(arr),type=ty)
            if ct==5121:a['normalized']=True
            if arr is P:a['min']=P.min(0).tolist();a['max']=P.max(0).tolist()
            ac.append(a);blob+=b;blob+=b'\0'*(-len(blob)%4)
        nm=os.path.basename(path)[:-4];g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=nm)],materials=[dict(name='kit',doubleSided=False)],meshes=[dict(name=nm,primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2,TEXCOORD_0=3,TEXCOORD_1=4),indices=5,material=0)])],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(blob))])
        j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
        open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(blob))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x4E4942)+blob);return len(I)//3
