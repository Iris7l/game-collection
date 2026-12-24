# Tiny modelling library: chamfered boxes, logs, lathes, slabs with trim-sheet UVs and baked AO.
import numpy as np,json,struct,random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R=random.Random(7)
def lin(h):
    if not isinstance(h,int):return np.array(h,float)
    c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def rot(rx=0,ry=0,rz=0):
    a,b,c=np.radians([rx,ry,rz]);X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]])
    return Y@X@Z
BAND={'l':(.70,.985),'d':(.40,.67),'m':(.06,.2)}
END={'l':(.18,.225,.32,.36),'d':(.68,.225,.82,.36)}
SC={'brick':2.2,'ashlar':2.0,'plaster':2.4,'thatch':1.6,'tile':1.7,'rock':2.}
def nrm(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
class K:
    def __init__(s,name):s.n=name;s.m={};s.M=np.eye(4)
    def at(s,p=(0,0,0),r=(0,0,0),sc=1):
        s.M=np.eye(4);s.M[:3,:3]=rot(*r)*np.array(sc);s.M[:3,3]=p;return s
    def add(s,mat,P,N,U,I,c):
        P=np.asarray(P,float);N=np.asarray(N,float);U=np.asarray(U,float).copy();U[:,1]=1-U[:,1] # glTF v is down
        C=np.asarray(c,float);C=np.broadcast_to(C,(len(P),3)) if C.ndim<2 else C
        P=P@s.M[:3,:3].T+s.M[:3,3];N=nrm(N@np.linalg.inv(s.M[:3,:3]));I=np.asarray(I,int).reshape(-1,3)
        if np.linalg.det(s.M[:3,:3])<0:I=I[:,::-1]
        g=s.m.setdefault(mat,[[],[],[],[],[],0]);g[0].append(P);g[1].append(N);g[2].append(U);g[3].append(C);g[4].append(I+g[5]);g[5]+=len(P)
    def tint(s,t):
        if isinstance(t,(tuple,list,np.ndarray)):return np.array(t,float)
        if t>2:return lin(int(t))
        return np.ones(3)*t*R.uniform(.86,1.08)
    def box(s,c,d,mat='wood',b='d',r=(0,0,0),ch=.02,t=1.,ax=None):
        d=np.array(d,float)/2;c=np.array(c,float);h=min(ch,d.min()*.6);L=int(np.argmax(d)) if ax is None else ax;Rm=rot(*r)
        V=[];N=[];U=[];idx={};col=s.tint(t);o=[R.random(),R.random()]
        for a in range(3):
            o1,o2=[q for q in range(3) if q!=a]
            for sg in(-1,1):
                for s1 in(-1,1):
                    for s2 in(-1,1):
                        p=np.zeros(3);p[a]=sg*d[a];p[o1]=s1*(d[o1]-h);p[o2]=s2*(d[o2]-h);n=np.zeros(3);n[a]=sg
                        key=[0,0,0];key[a]=sg;key[o1]=s1;key[o2]=s2;idx[(a,tuple(key))]=len(V);V.append(Rm@p+c);N.append(Rm@n)
                        if mat=='wood':
                            if a==L and max(d)>min(d)*1.6 or (a==L):
                                e=END[b if b in END else 'd'];U.append((e[0]+(e[2]-e[0])*(s1+1)/2,e[1]+(e[3]-e[1])*(s2+1)/2))
                            else:
                                w=o1 if o2==L else o2;lo,hi=BAND[b];wd=min(d[w]*2/2.,hi-lo);v0=lo+(hi-lo-wd)*((o[1]+a*.37)%1);U.append((p[L]/2.2+o[0]+a*.31,v0+wd*(p[w]/d[w]*.5+.5)))
                        elif mat in SC:
                            q=Rm@p+c;k=SC[mat];U.append(((q[2] if a==0 else q[0])/k,(q[1] if a!=1 else q[2])/k))
                        else:U.append((0,0))
        I=[]
        def tri(i,j,k):
            n=np.cross(V[j]-V[i],V[k]-V[i]);
            if n@(N[i]+N[j]+N[k])<0:j,k=k,j
            I.append((i,j,k))
        def quad(q):tri(q[0],q[1],q[2]);tri(q[1],q[3],q[2])
        for a in range(3):
            o1,o2=[q for q in range(3) if q!=a]
            for sg in(-1,1):
                q=[]
                for s1 in(-1,1):
                    for s2 in(-1,1):
                        k=[0,0,0];k[a]=sg;k[o1]=s1;k[o2]=s2;q.append(idx[(a,tuple(k))])
                quad(q)
            # edges parallel to axis a
            for s1 in(-1,1):
                for s2 in(-1,1):
                    q=[]
                    for e in(o1,o2):
                        for sg in(-1,1):
                            k=[0,0,0];k[a]=sg;k[o1]=s1;k[o2]=s2;q.append(idx[(e,tuple(k))])
                    quad(q)
        for x in(-1,1):
            for y in(-1,1):
                for z in(-1,1):tri(*[idx[(a,(x,y,z))] for a in range(3)])
        s.add(mat,V,N,U,I,col);return s
    def cyl(s,p0,p1,r0,r1=None,n=8,mat='wood',b='d',cap=True,t=1.,seg=1,bow=0,ch=0,jit=0):
        p0,p1=np.array(p0,float),np.array(p1,float);r1=r0 if r1 is None else r1;ax=p1-p0;L=np.linalg.norm(ax);ax=ax/L
        u=nrm(np.cross(ax,[0,0,1.] if abs(ax[2])<.9 else [1.,0,0]));w=np.cross(ax,u);V=[];N=[];U=[];I=[];col=s.tint(t);o=[R.random(),R.random()]
        rings=[(i/seg,1) for i in range(seg+1)]
        if ch:rings=[(0,1-ch)]+[(ch*r0/L,1)]+rings[1:-1]+[(1-ch*r1/L,1),(1,1-ch)]
        ph=R.random()*6.28;J=[[1+R.uniform(-jit,jit) for _ in range(n)] for _ in rings]
        for ri,(f,k) in enumerate(rings):
            r=(r0+(r1-r0)*f)*k;c=p0+ax*L*f+np.array([0,1,0])*bow*4*f*(1-f)
            for i in range(n+1):
                a=ph+i/n*6.2832;d=u*np.cos(a)+w*np.sin(a);V.append(c+d*r*J[ri][i%n]);nn=d.copy()
                if ch and ri in(0,len(rings)-1):nn=d+ax*(1 if ri else -1)*.9
                N.append(nn)
                if mat=='wood':
                    lo,hi=BAND[b];wd=min(6.28*max(r0,r1)/2.2,hi-lo);v0=lo+(hi-lo-wd)*o[1];U.append((f*L/2.2+o[0],v0+wd*abs(1-2*i/n)))
                elif mat in SC:
                    k2=SC[mat];U.append((round(max(1,6.28*max(r0,r1)/k2))*i/n,(c[1] if abs(ax[1])>.5 else f*L)/k2))
                else:U.append((0,0))
        m=n+1
        for j in range(len(rings)-1):
            for i in range(n):a=j*m+i;I+=[(a,a+1,a+m),(a+1,a+m+1,a+m)]
        if cap:
            for ri,sg in((0,-1),(len(rings)-1,1)):
                c0=len(V);e=END[b if b in END else 'd'];r=np.linalg.norm(V[ri*m]-V[ri*m+n//2])/2
                for i in range(n):
                    a=ph+i/n*6.2832;V.append(V[ri*m+i]);N.append(ax*sg);cs,sn=np.cos(a),np.sin(a)
                    U.append((e[0]+(e[2]-e[0])*(cs*.5+.5),e[1]+(e[3]-e[1])*(sn*.5+.5)) if mat=='wood' else (cs*r/SC.get(mat,1),sn*r/SC.get(mat,1)))
                for i in range(1,n-1):I.append((c0,c0+i,c0+i+1) if sg>0 else (c0,c0+i+1,c0+i))
        s.add(mat,V,N,U,I,col);return s
    def lathe(s,prof,n=12,mat='flat',t=0x888888,smooth=True,rep=None,arc=6.2832):
        prof=np.array(prof,float);V=[];N=[];U=[];I=[];col=s.tint(t);ln=0
        for j in range(len(prof)-1):
            a,b=prof[j],prof[j+1];d=b-a;l=np.hypot(*d);nn=np.array([d[1],-d[0]])/max(l,1e-6)
            c0=len(V)
            for q,(r,y) in enumerate((a,b)):
                for i in range(n+1):
                    an=i/n*arc;cs,sn=np.cos(an),np.sin(an);V.append((r*cs,y,r*sn));N.append((nn[0]*cs,nn[1],nn[0]*sn));k=SC.get(mat,1);rp=rep or max(1,round(6.28*prof[:,0].max()/k))
                    if mat=='wood':U.append((i/n*rp,.42+.2*((ln+q*l)%1)))
                    else:U.append((rp*i/n,(ln+q*l)/k))
            ln+=l;m=n+1
            for i in range(n):p=c0+i;I+=[(p,p+m,p+1),(p+1,p+m,p+m+1)]
        N=np.array(N)
        if smooth:
            V=np.array(V);m=n+1
            for j in range(len(prof)-2):
                a=(j*2+1)*m;b=(j*2+2)*m
                q=N[a:a+m]+N[b:b+m]
                if (N[a]*N[b]).sum()>.35:N[a:a+m]=N[b:b+m]=nrm(q)
        s.add(mat,V,N,U,I,col);return s
    def rock(s,c,r,mat='rock',t=1.,seed=0,sq=(1,1,1),jit=.22,sub=1,flat=True):
        q=random.Random(seed*131+5);g=(1+5**.5)/2
        P=[np.array(p,float)/np.hypot(1,g) for p in[(-1,g,0),(1,g,0),(-1,-g,0),(1,-g,0),(0,-1,g),(0,1,g),(0,-1,-g),(0,1,-g),(g,0,-1),(g,0,1),(-g,0,-1),(-g,0,1)]]
        F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
        for _ in range(sub):
            e={};G=[]
            def md(a,b):
                k=(min(a,b),max(a,b))
                if k not in e:e[k]=len(P);P.append(nrm(P[a]+P[b]))
                return e[k]
            for a,b,d in F:x,y,z=md(a,b),md(b,d),md(d,a);G+=[(a,x,z),(b,y,x),(d,z,y),(x,y,z)]
            F=G
        P=[p*(1+q.uniform(-jit,jit)) for p in P];P=np.array(P)*np.array(sq)*r;Ro=rot(q.uniform(0,360),q.uniform(0,360),0) if jit>.1 and sq==(1,1,1) else np.eye(3);P=P@Ro.T+np.array(c,float)
        col=s.tint(t);V=[];N=[];U=[];I=[];C=[]
        if flat:
            for f in F:
                a,b,d=P[list(f)];n=nrm(np.cross(b-a,d-a));sh=q.uniform(.88,1.1);k=np.abs(n).argmax();o=[x for x in range(3) if x!=k]
                for p in(a,b,d):I.append(len(V));V.append(p);N.append(nrm(n+.35*nrm(p-np.array(c))));U.append(p[o]/SC.get(mat,2.));C.append(col*sh)
        else:
            V=P;N=nrm(P-np.array(c,float));U=P[:,:2]/2;I=F;C=col
        s.add(mat,V,N,U,I,C);return s
    def prism(s,poly,z0,z1,mat='flat',t=1.,b='d',bev=0,uvs=None):
        # polygon in local XY (CCW), extruded along Z; bev shrinks caps to give a bevelled blade look
        P=np.array(poly,float);n=len(P)
        if (P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1]).sum()<0:P=P[::-1]
        V=[];N=[];U=[];I=[];col=s.tint(t);cc=P.mean(0);Q=P if not bev else cc+(P-cc)*(1-bev)
        def uv(p):
            if mat=='wood':lo,hi=BAND[b];return (p[0]/2.2,lo+(hi-lo)*min(1,max(0,(p[1]/1.2)%1)))
            k=SC.get(mat,1);return (p[0]/k,p[1]/k)
        def ear(q):
            idx=list(range(n));T=[]
            cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            g=0
            while len(idx)>3 and g<500:
                g+=1
                for i in range(len(idx)):
                    a,b_,c=idx[i-1],idx[i],idx[(i+1)%len(idx)]
                    if cr(q[a],q[b_],q[c])<=1e-9:continue
                    if any(cr(q[a],q[b_],q[k])>1e-9 and cr(q[b_],q[c],q[k])>1e-9 and cr(q[c],q[a],q[k])>1e-9 for k in idx if k not in(a,b_,c)):continue
                    T.append((a,b_,c));idx.pop(i);break
                else:break
            T.append(tuple(idx[:3]));return T
        T=ear(P)
        for z,sg in((z1,1),(z0,-1)):
            c0=len(V)
            for p in Q:V.append((p[0],p[1],z));N.append((0,0,sg));U.append(uv(p))
            I+=[(c0+a,c0+b_,c0+c) if sg>0 else (c0+a,c0+c,c0+b_) for a,b_,c in T]
        for i in range(n):
            j=(i+1)%n;d=P[j]-P[i];nn=np.array([d[1],-d[0],0.])/max(1e-9,np.hypot(*d));
            zs=[(z1,Q),(z0,Q)] if not bev else [(z1,Q),((z0+z1)/2,P),(z0,Q)]
            for a in range(len(zs)-1):
                c0=len(V);nz=0 if not bev else (.8 if a==0 else -.8)
                for (z,q) in zs[a:a+2]:
                    for k in(i,j):V.append((q[k][0],q[k][1],z));N.append(nrm(nn+np.array([0,0,nz])));l=np.hypot(*d);U.append((uv(P[k])[0]+z/2.2,uv(P[k])[1]) if mat!='wood' else (0+(k==j and l or 0)/2.2,BAND[b][0]+min(.2,abs(z))))
                I+=[(c0,c0+2,c0+1),(c0+1,c0+2,c0+3)]
        s.add(mat,V,N,U,I,col);return s
    def slope(s,lo,hi,mat,z0=-1,z1=1,rise=.75,y0=0,layers=3,th=.17,swap=False,over=.2,seed=1,t=1.):
        # roof surface y=rise*(1-z)+y0 between x=lo(z)..hi(z); z1 is the eave
        q=random.Random(seed);sl=np.hypot(1,rise);nv=np.array([0,1/sl,rise/sl]);n=6
        ee=z1+over
        L=layers if mat=='thatch' else 1
        for k in range(L):
            a=z0+(ee-z0)*k/L;b=ee if k==L-1 else z0+(ee-z0)*(k+1)/L+.17
            tb=th if mat=='thatch' else .09;l0=tb*.35 if mat=='thatch' else 0
            V=[];N=[];U=[];I=[]
            def P(x,z,h,k=k):return np.array([x*(1+.003*k),rise*(1-z)+y0,z])+nv*h
            steps=1 if mat=='thatch' else 2
            for face in range(4):
                c0=len(V)
                for j in range(2):
                    for i in range(n+1):
                        f=i/n
                        z=(a if j==0 else b) if face<2 else (b if face==2 else a)
                        zz=min(z,z1) if z>z1 else z
                        x0,x1=lo(zz),hi(zz);x=x0+(x1-x0)*f;rg=(q.uniform(-.045,.045) if mat=='thatch' and 0<i<n else 0)
                        top=l0*(0 if j==0 else 1)+tb*(.55 if j==0 else 1)
                        if face==0:p=P(x,z+(rg if j else 0),top);nn=nv
                        elif face==1:p=P(x,z+(rg*.5 if j else 0),.007*(L-1-k));nn=-nv  # courses overlap, so each underside sits a little higher than the next
                        elif face==2:p=P(x,b,0 if j==0 else top);nn=np.array([0,-.35,1.]) # front
                        else:p=P(x,a,0 if j else tb*.55);nn=np.array([0,0,-1.])
                        V.append(p);N.append(nn);kk=SC[mat];U.append((x/kk,-(p[2]*sl)/kk if face<2 else (p[1]*.7)/kk))
                m=n+1
                for i in range(n):
                    A=c0+i
                    for tr in((A,A+m,A+1),(A+1,A+m,A+m+1)):
                        g=np.cross(V[tr[1]]-V[tr[0]],V[tr[2]]-V[tr[0]]);I.append(tr if g@N[tr[0]]>0 else tr[::-1])
            # sides
            for f in(0,1):
                c0=len(V)
                for z,h in((a,0),(a,tb*.55),(b,0),(b,l0+tb)):
                    zz=min(z,z1);V.append(P((lo if f==0 else hi)(zz),z,h));N.append((-1 if f==0 else 1,0,0));U.append((z/SC[mat],h/SC[mat]))
                for tr in((c0,c0+1,c0+2),(c0+1,c0+3,c0+2)):
                    g=np.cross(V[tr[1]]-V[tr[0]],V[tr[2]]-V[tr[0]]);I.append(tr if g@np.array(N[tr[0]])>0 else tr[::-1])
            V=np.array(V);N=np.array(N,float)
            if swap:V=V[:,[2,1,0]];N=N[:,[2,1,0]];I=[x[::-1] for x in I]
            sh=1-.1*(L-1-k)
            s.add(mat,V,N,U,I,np.ones(3)*t*sh)
        return s
    def grid(s,f,nu,nv,mat='flat',t=0x888888,two=False,uvk=1):
        # parametric surface f(u,v)->xyz
        V=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];V=np.array(V,float);I=[];m=nu+1
        for j in range(nv):
            for i in range(nu):a=j*m+i;I+=[(a,a+1,a+m),(a+1,a+m+1,a+m)]
        I=np.array(I);N=np.zeros_like(V);fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]])
        for k in range(3):np.add.at(N,I[:,k],fn)
        N=nrm(N);U=[(i/nu*uvk,j/nv*uvk) for j in range(nv+1) for i in range(nu+1)]
        if mat=='wood':U=[(u,.42+.22*v) for u,v in U]
        c=s.tint(t);s.add(mat,V,N,U,I,c)
        if two:s.add(mat,V-N*.004,-N,U,I[:,::-1],c)
        return s
    def ao(s,dist=.9,floor=True,strength=.75):
        P=[];F=[];o=0
        for g in s.m.values():
            p=np.concatenate(g[0]);i=np.concatenate(g[4]);P.append(p);F.append(i+o);o+=len(p)
        P=np.concatenate(P);F=np.concatenate(F);lo=P[:,1].min()
        bv=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(x) for x in f) for f in F]);q=random.Random(3)
        D=[nrm(np.array([q.gauss(0,1) for _ in range(3)])) for _ in range(22)]
        for m,g in s.m.items():
            p=np.concatenate(g[0]);n=np.concatenate(g[1]);c=np.concatenate(g[3]).copy();cache={}
            if m=='glow' or (m in('plaster','brick') and s.n[0]=='s'):continue
            for i in range(len(p)):
                k=tuple(np.round(np.r_[p[i],n[i]],2))
                if k not in cache:
                    h=0;w=0;og=p[i]+n[i]*.012
                    for d in D:
                        e=d if d@n[i]>0 else -d;cs=e@n[i];w+=cs;r=bv.ray_cast(Vector(og),Vector(e),dist)
                        if r[0] is not None:h+=cs*(1-r[3]/dist*.6)
                    cache[k]=1-strength*h/max(w,1e-6)
                c[i]*=cache[k]
            g[3]=[c]
        return s
def write(path,kits,texdir,texs):
    B=bytearray();bv=[];ac=[];J={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'textures':[],'images':[],'samplers':[{'wrapS':10497,'wrapT':10497}],'accessors':ac,'bufferViews':bv}
    def view(b,tg=None):
        while len(B)%4:B.append(0)
        bv.append({'buffer':0,'byteOffset':len(B),'byteLength':len(b),**({'target':tg} if tg else {})});B.extend(b);return len(bv)-1
    mi={}
    def mat(m):
        if m in mi:return mi[m]
        d={'name':m,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9}}
        if m in texs:J['images'].append({'bufferView':view(open(texdir+texs[m],'rb').read()),'mimeType':'image/png','name':m});J['textures'].append({'source':len(J['images'])-1,'sampler':0});d['pbrMetallicRoughness']['baseColorTexture']={'index':len(J['textures'])-1}
        if m=='metal':d['pbrMetallicRoughness'].update(metallicFactor=.55,roughnessFactor=.42)
        if m=='glow':d['emissiveFactor']=[1,1,1]
        J['materials'].append(d);mi[m]=len(J['materials'])-1;return mi[m]
    for k in kits:
        pr=[]
        for m,g in k.m.items():
            P,N,U,C=[np.concatenate(x).astype('<f4') for x in g[:4]];I=np.concatenate(g[4]).astype('<u2').ravel();at={}
            C4=(np.clip(np.c_[C,np.ones(len(C))],0,1)*255).round().astype('u1')
            for nm,a,ty,ct in(('POSITION',P,'VEC3',5126),('NORMAL',N,'VEC3',5126),('TEXCOORD_0',U,'VEC2',5126),('COLOR_0',C4,'VEC4',5121)):
                x={'bufferView':view(a.tobytes(),34962),'componentType':ct,'count':len(a),'type':ty}
                if ct==5121:x['normalized']=True
                if nm=='POSITION':x['min']=[float(v) for v in a.min(0)];x['max']=[float(v) for v in a.max(0)]
                ac.append(x);at[nm]=len(ac)-1
            ac.append({'bufferView':view(I.tobytes(),34963),'componentType':5123,'count':len(I),'type':'SCALAR'});pr.append({'attributes':at,'indices':len(ac)-1,'material':mat(m)})
        J['meshes'].append({'name':k.n,'primitives':pr});J['nodes'].append({'name':k.n,'mesh':len(J['meshes'])-1});J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
    while len(B)%4:B.append(0)
    J['buffers']=[{'byteLength':len(B)}];j=json.dumps(J).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
