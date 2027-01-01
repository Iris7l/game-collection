# AI shapes + hand-built plates -> engine meshes. COLOR = (patina, ao, region/8, headweight)  UV = (edge/emissive, legweight)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
import trimesh
RT=os.path.dirname(os.path.abspath(__file__))+"/../"
BODY,ENAM,BRASS,WHITE,BLACK,DARK=0,1,2,3,4,5
def load(n,nf=None):
    m=trimesh.load(RT+f"art/gen/{n}_shape.glb",force="mesh"); m.merge_vertices()
    if nf and len(m.faces)>nf:
        me=bpy.data.meshes.new("a");me.from_pydata(m.vertices.tolist(),[],m.faces.tolist());o=bpy.data.objects.new("a",me);bpy.context.scene.collection.objects.link(o)
        d=o.modifiers.new("d","DECIMATE");d.ratio=nf/len(m.faces);dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
        m=trimesh.Trimesh([v.co[:] for v in e.vertices],[t.vertices[:] for t in e.loop_triangles],process=False);bpy.data.objects.remove(o)
    return m
def corners(m,crease=42):
    """per-corner normals with crease"""
    F=m.faces;fn=m.face_normals;ar=m.area_faces;c=math.cos(math.radians(crease));vf=[[] for _ in m.vertices]
    for i,f in enumerate(F):
        for v in f: vf[v].append(i)
    N=np.zeros((len(F),3,3))
    for i,f in enumerate(F):
        for k,v in enumerate(f):
            a=np.array(vf[v]);w=(fn[a]@fn[i]>c);N[i,k]=(fn[a[w]]*ar[a[w]][:,None]).sum(0) if w.any() else fn[i]
    return (N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)).reshape(-1,3)
def occl(P,N,rays=26,dist=.5,ground=False):
    key=np.round(np.c_[P,N*2],2);uq,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();fst=np.zeros(len(uq),int);fst[inv]=np.arange(len(P))
    b=bvhtree.BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(i) for i in t) for t in np.arange(len(P)).reshape(-1,3)]);rg=np.random.default_rng(1);D=rg.normal(size=(rays,3));D/=np.linalg.norm(D,axis=1)[:,None];A=np.ones(len(uq))
    for k,i in enumerate(fst):
        n=N[i];o=Vector(P[i]+n*.012);oc=0
        for d in D:
            q=d+n*1.05;h=b.ray_cast(o,Vector(q/np.linalg.norm(q)),dist)[3]
            if h is not None: oc+=1-h/dist*.6
        A[k]=1-oc/rays
    return A[inv]
def nzv(P,f,s=0): return np.array([noise.noise(Vector((p[0]*f+s,p[1]*f,p[2]*f)))*.5+.5 for p in P])
def saveG(name,P,N,C,U): save(name,np.c_[P[:,0],-P[:,2],P[:,1]],np.c_[N[:,0],-N[:,2],N[:,1]],C,U)
def bake(P,N,reg,edge=None,leg=None,head=None,dist=.5,pat=1.,seed=0,rays=26):
    a=occl(P,N,rays,dist);n1=nzv(P,3.1,seed);n2=nzv(P,9.,seed+5)
    pt=np.clip((n1*.6+n2*.4-.50)*5.5,0,1)*.9+np.clip((.72-a)*1.9,0,1)*.75;pt=np.clip(pt*pat,0,1);pt=np.where(reg==BODY,pt,np.where((reg==BRASS)|(reg==ENAM),pt*.35,0))
    z=np.zeros(len(P));return np.c_[pt,a,reg/8.,z if head is None else head],np.c_[z if edge is None else edge,z if leg is None else leg]
class G(M):
    """godot axes, with region instead of colour"""
    def tri(s,V,F,reg,edge=None,smooth=False):
        V=np.array(V,float);T=V[np.array(F)];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;s.p.append((T.reshape(-1,3),np.repeat(n,3,0),np.full(len(T)*3,reg),np.zeros(len(T)*3) if edge is None else np.array(edge)[np.array(F)].ravel()))
        if smooth:
            f=np.array(F);vn=np.zeros_like(V);fa=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
            for k in range(3): np.add.at(vn,f[:,k],fa)
            vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-12;q=s.p[-1];s.p[-1]=(q[0],vn[f].reshape(-1,3))+q[2:]
    def plate(s,c,w,up,th=.010,ridge=.02,reg=BODY,ew=.8):
        """c: centre line points, w: half widths, up: plate normal per point"""
        n=len(c);V=[];E=[]
        for i in range(n):
            t=Vector(c[min(i+1,n-1)])-Vector(c[max(i-1,0)]);t.normalize();u=Vector(up[i]).normalized();sd=t.cross(u).normalized()
            for k,(a,h) in enumerate(((-1,0),(-.93,th),(0,th+ridge*min(1,w[i]*14)),(.93,th),(1,0),(.93,-th),(0,-th+ridge*.6*min(1,w[i]*14)),(-.93,-th))):
                V.append(Vector(c[i])+sd*w[i]*a+u*h);tp=i/(n-1);E.append(min(1,max((abs(a)>.9)*1.*ew,(tp-.86)*7)) if tp>.12 else 0)
        F=[]
        for i in range(n-1):
            for k in range(8):
                a=i*8+k;b=i*8+(k+1)%8;F+=[(a,b,a+8),(b,b+8,a+8)]
        F+=[(0,k+1,k) for k in range(1,7)]+[((n-1)*8,(n-1)*8+k,(n-1)*8+k+1) for k in range(1,7)]
        s.tri(V,F,reg,E)
    def sph(s,c,r,reg,sub=1,sc=(1,1,1)):
        m=trimesh.creation.icosphere(sub,1.);s.tri(m.vertices*r*np.array(sc)+np.array(c),m.faces,reg);P,N,R_,E=s.p[-1];d=(P-np.array(c))/np.array(sc)**2;s.p[-1]=(P,d/np.linalg.norm(d,axis=1)[:,None],R_,E)
    def tube(s,pts,rs,reg,n=8):
        V=[];k=len(pts)
        for i in range(k):
            t=(Vector(pts[min(i+1,k-1)])-Vector(pts[max(i-1,0)])).normalized();a=t.cross(Vector((.13,.97,.2))).normalized();b=t.cross(a)
            for j in range(n):q=j*math.tau/n;V.append(Vector(pts[i])+(a*math.cos(q)+b*math.sin(q))*rs[i])
        F=[]
        for i in range(k-1):
            for j in range(n):a=i*n+j;b=i*n+(j+1)%n;F+=[(a,a+n,b),(b,a+n,b+n)]
        s.tri(V,F,reg)
    def fin(s,name,**k):
        P=np.vstack([p[0] for p in s.p]);N=np.vstack([p[1] for p in s.p]);r=np.concatenate([p[2] for p in s.p]);e=np.concatenate([p[3] for p in s.p]);C,U=bake(P,N,r,e,**k);saveG(name,P,N,C,U)
SC=.62 # model units -> metres (length ~1.25 m)
def hero():
    m=load("hero_nowing");X,Y,Z=m.triangles_center.T
    tail=(X>.157-.476*np.clip(Y,-.3,1))&(Y>-.42)&(X>.05)&~((X<.33)&(Y<-.20)&(np.abs(Z)>.10));m.update_faces(~tail)
    cs=m.split(only_watertight=False);m=max(cs,key=lambda q:len(q.faces));X,Y,Z=m.triangles_center.T
    reg=np.full(len(X),BODY);reg[(np.abs(Z)<.034)&(Y>.70+.0*X)&(X<-.33)]=ENAM;reg[(np.abs(Z)<.034)&(Y>.60)&(X<-.80)&(Y>.62)]=ENAM
    reg[(X<-.77)&(Y<.50)&(Y>.19)&(np.abs(Z)<.05)&(X<-.80+.0*Y)]=ENAM;reg[(X<-.80)&(Y>.495)&(Y<.625)&(np.abs(Z)<.09)]=BRASS;reg[Y<-.70]=BRASS
    N=corners(m);P=m.triangles.reshape(-1,3);r=np.repeat(reg,3)
    g=G();g.p=[(P,N,r,np.zeros(len(P)))]
    for sd in(-1,1):
        g.sph((-.715,.603,sd*.098),.071,WHITE,2,(1,1,.62));g.sph((-.733,.604,sd*.128),.046,BLACK,2,(1,1,.45));g.sph((-.752,.622,sd*.146),.013,WHITE,1,(1,1,.5))
    P=np.vstack([p[0] for p in g.p]);N=np.vstack([p[1] for p in g.p]);r=np.concatenate([p[2] for p in g.p])
    head=np.clip((P[:,1]-.02+np.clip(-P[:,0]-.5,-1,.3)*.35)/.42,0,1);head=head*head*(3-2*head)*(P[:,0]<-.05);leg=np.clip((-.62-P[:,1])/.10,0,1)
    C,U=bake(P,N,r,None,leg,head);
    f=lambda v:np.c_[-v[:,2],v[:,1],v[:,0]]
    P=f(P);P[:,1]+=.955;saveG("hero_body",P*SC,f(N),C,U)
def wings():
    # right wing, root at origin, +x out, -z forward. inner hinge at x=.62, model units
    def lay(g,xs,L,W,zc,y0,dy,sweep,reg=BODY,ew=.8,rid=.02):
        for i,x in enumerate(xs):
            t=i/max(1,len(xs)-1);l=L(t);w=W(t);an=sweep(t);d=Vector((math.sin(an),0,math.cos(an)));cs=[];ws=[];up=[]
            for k in range(8):
                q=k/7;cs.append(Vector((x,y0+dy*i-.10*q*q*l,zc(t)))+d*l*q);ws.append(w*(.62+.55*math.sin(q*2.2))*(1 if q<.8 else math.sqrt(max(0,1-((q-.8)/.2)**2))*.98+.02));up.append((0,1,.15))
            g.plate(cs,ws,up,reg=reg,ew=ew,ridge=rid)
    a=G();lay(a,np.linspace(.10,.62,6),lambda t:.62+.08*t,lambda t:.075,lambda t:-.03,-.012,.004,lambda t:.04+.10*t);lay(a,np.linspace(.06,.62,6),lambda t:.36,lambda t:.075,lambda t:-.06,.022,.003,lambda t:.04+.06*t,rid=.018)
    lay(a,np.linspace(.03,.60,5),lambda t:.20,lambda t:.085,lambda t:-.09,.045,.002,lambda t:0,rid=.018)
    a.tube([(-.05,.02,-.06),(.12,.045,-.12),(.35,.05,-.13),(.64,.04,-.11)],[.075,.062,.05,.042],BRASS)
    for x in(.10,.24,.38,.52): a.sph((x,.085,-.05+.0*x),.014,BRASS)
    a.sph((.64,.035,-.10),.055,BRASS,1); a.p=[(p[0]*SC,)+p[1:] for p in a.p];a.fin("wing_in",dist=.25)
    b=G();lay(b,np.linspace(.02,.55,8),lambda t:.70+.20*math.sin(t*2.6),lambda t:.068-.012*t,lambda t:-.03+.0*t,-.012,.004,lambda t:.12+1.12*t**1.35);lay(b,np.linspace(.0,.46,6),lambda t:.38+.04*t,lambda t:.068,lambda t:-.06,.022,.003,lambda t:.10+.85*t**1.3,rid=.018)
    lay(b,np.linspace(.0,.42,5),lambda t:.21,lambda t:.075,lambda t:-.09,.042,.002,lambda t:.08+.5*t,rid=.018)
    b.tube([(0,.035,-.10),(.2,.04,-.115),(.42,.03,-.09),(.60,.012,-.03)],[.044,.038,.03,.012],BRASS)
    for x in(.08,.2,.32): b.sph((x,.078,-.05),.012,BRASS)
    b.p=[(p[0]*SC,)+p[1:] for p in b.p];b.fin("wing_out",dist=.25)
def plume():
    for nm,L,cu,W in(("plume_a",1.0,1.75,.105),("plume_b",.62,1.35,.075)):
        g=G();c=[];w=[];u=[];p=Vector((0,0,0));an=0
        for k in range(15):
            q=k/14;c.append(p.copy());w.append(W*(.30+1.05*math.sin(min(q*1.9,1.75))**1.0)*(1 if q<.80 else math.sqrt(max(0,1-((q-.8)/.2)**2))*.97+.03));an=cu*q**1.3;p=p+Vector((0,-math.sin(an),math.cos(an)))*L/14;u.append((1,0,0))
        g.plate(c,w,u,th=.010,ridge=.022,ew=1.);g.sph((.018,-.0,L*.10),.012,BRASS);g.sph((-.018,0,L*.10),.012,BRASS);g.p=[(q[0]*SC,)+q[1:] for q in g.p];g.fin(nm,dist=.2,pat=.8)
    g=G();g.tube([(0,.10,-.05),(0,.02,.03),(0,-.05,.10)],[.10,.115,.05],BRASS,14);g.sph((0,-.03,.09),.055,BRASS,2);g.p=[(q[0]*SC,)+q[1:] for q in g.p];g.fin("tail_hub",dist=.25)
def vane(n,nf,sc,yaw=0,name=None,y0=True,crease=35):
    m=load(n,nf);P=m.triangles.reshape(-1,3);N=corners(m,crease);c,s_=math.cos(yaw),math.sin(yaw);Rm=np.array([[c,0,s_],[0,1,0],[-s_,0,c]]);P=P@Rm.T;N=N@Rm.T;P=P-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min() if y0 else 0,(P[:,2].min()+P[:,2].max())/2]);C,U=bake(P,N,np.zeros(len(P)),seed=len(n)*3.,rays=20);saveG(name or n,P*sc,N,C,U)
def textured(n,sc,yaw=0,crease=50,name=None):
    """painted GLB -> mesh with UV + 1024 webp"""
    m=trimesh.load(RT+f"art/gen/{n}_tex.glb",force="mesh");uv=np.array(m.visual.uv)[m.faces.ravel()];im=m.visual.material.baseColorTexture.convert("RGB").resize((1024,1024));P=m.triangles.reshape(-1,3)
    w=trimesh.Trimesh(m.vertices,m.faces,process=False);w.merge_vertices(merge_tex=True,merge_norm=True);N=corners(w,crease)
    c,s_=math.cos(yaw),math.sin(yaw);Rm=np.array([[c,0,s_],[0,1,0],[-s_,0,c]]);P=P@Rm.T;N=N@Rm.T;P=P-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2]);C=np.ones((len(P),4));C[:,0]=.3;C[:,1]=occl(P,N,20,.4);U=np.c_[uv[:,0],1-uv[:,1]]
    saveG(name or n,P*sc,N,C,U);im.save(RT+f"game/assets/tex/{name or n}.webp",quality=88)
if __name__=="__main__":
    if sys.argv[1]=="tex":
        for a in(("v_pig",.62),("v_cod",.62),("n_gargoyle",.75),("n_scare",1.0)): textured(*a)
        sys.exit()
    w=sys.argv[1:]
    if "hero" in w: hero()
    if "wing" in w: wings()
    if "tail" in w: plume()
    if "vanes" in w:
        for a in(("v_pig",5000,.62),("v_cod",4500,.62),("n_gargoyle",6000,.75),("n_scare",5000,1.0),("w_horse",6000,1.,),("w_owl",6000,1.),("w_cat2",6000,1.),("p_puffin",1500,.28),("r_stone",2600,1.6),("b_wreck",12000,11.)): vane(*a)
