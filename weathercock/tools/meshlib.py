import bpy,bmesh,math,random,json,os,numpy as np
from mathutils import Vector,Matrix,noise,bvhtree
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../game/assets/mesh/");os.makedirs(OUT,exist_ok=True)
R=random.Random(4)
def hexc(h): h=h.lstrip('#');return tuple(int(h[i:i+2],16)/255 for i in(0,2,4))
def jit(c,a=.05):
    k=1+R.uniform(-a,a);return tuple(min(1,max(0,x*k)) for x in c)
class M:
    """collects parts. Blender axes: x right, y back, z up; exported to y-up"""
    def __init__(s): s.p=[]
    def add(s,bm,col,emis=0,sway=0,bevel=0,smooth=False,grad=None):
        if bevel:
            bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.5],offset=bevel,segments=1,affect='EDGES',clamp_overlap=True)
        bmesh.ops.triangulate(bm,faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.normal_update(); bm.verts.ensure_lookup_table()
        co=np.array([v.co[:] for v in bm.verts]);f=np.array([[v.index for v in fc.verts] for fc in bm.faces]); vn=np.array([v.normal[:] for v in bm.verts]); fn=np.array([fc.normal[:] for fc in bm.faces])
        P=co[f].reshape(-1,3); Nn=vn[f].reshape(-1,3) if smooth else np.repeat(fn,3,0)
        c=np.tile(np.array(col+(1,) if len(col)==3 else col,float),(len(P),1))
        if grad: # (z0,z1,col1)
            t=np.clip((P[:,2]-grad[0])/(grad[1]-grad[0]),0,1)[:,None]; c[:,:3]=c[:,:3]*(1-t)+np.array(grad[2])*t
        sw=np.array([sway(*q) for q in P]) if callable(sway) else np.full(len(P),sway,float)
        s.p.append((P,Nn,c,np.c_[np.full(len(P),emis,float),sw])); bm.free()
    def box(s,x,y,z,sx,sy,sz,col,rot=0,bevel=0,emis=0,rx=0,ry=0,sway=0,taper=None):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:
            if taper and v.co.z>0: v.co.x*=taper;v.co.y*=taper
            v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))
        bmesh.ops.transform(bm,matrix=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X'),verts=bm.verts); s.add(bm,col,emis,sway,bevel)
    def cyl(s,x,y,z,r,h,col,n=12,r2=None,rot=0,bevel=0,emis=0,rx=0,ry=0,smooth=False,sway=0,cap=True):
        bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=cap,segments=n,radius1=r,radius2=r if r2 is None else max(r2,.0001),depth=h)
        if r2==0: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001)
        bmesh.ops.transform(bm,matrix=Matrix.Translation((x,y,z+h/2))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X'),verts=bm.verts); s.add(bm,col,emis,sway,bevel,smooth)
    def rod(s,a,b,r,col,n=6,r2=None,**k):
        a=Vector(a);b=Vector(b);dv=b-a;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r2 or r,depth=dv.length)
        bmesh.ops.transform(bm,matrix=Matrix.Translation((a+b)/2)@dv.to_track_quat('Z','Y').to_matrix().to_4x4(),verts=bm.verts); s.add(bm,col,**k)
    def ball(s,x,y,z,r,col,sub=2,sc=(1,1,1),nz=0,nf=1.,seed=0,smooth=True,grad=None,emis=0,sway=0):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
        for v in bm.verts:
            n=v.co.normalized();k=1+nz*noise.noise(n*nf+Vector((seed,seed*1.7,3)));v.co=Vector((v.co.x*sc[0]*k+x,v.co.y*sc[1]*k+y,v.co.z*sc[2]*k+z))
        s.add(bm,col,emis,sway,0,smooth,grad)
    def poly(s,verts,faces,col,**k):
        bm=bmesh.new();vs=[bm.verts.new(v) for v in verts]
        for f in faces: bm.faces.new([vs[i] for i in f])
        s.add(bm,col,**k)
    def gable(s,x,y,z,w,l,rise,col,over=.35,t=.18,rot=0,shingle=True,colv=.07,wall=None):
        """roof ridge along y"""
        hw=w/2+over;sl=math.atan2(rise,w/2);L=math.hypot(hw,hw*math.tan(sl));n=max(3,int(L/.42)) if shingle else 1
        for sd in(-1,1):
            for i in range(n):
                a=(i+.5)/n;px=sd*hw*a;pz=rise-abs(px)*math.tan(sl)+t*.6+(.02*(i%2));
                c=Matrix.Rotation(rot,4,'Z')@Vector((px,0,pz)); s.box(x+c.x,y+c.y,z+c.z,L/n*1.13,l+over*2,t,jit(col,colv),rot=rot,ry=sd*(sl-.05))
        c=Matrix.Rotation(rot,4,'Z'); s.box(x,y,z+rise+t*1.1,.22,l+over*2+.06,.2,jit(tuple(k*.8 for k in col)),rot=rot)
        if wall:
            v=[(-w/2,-l/2,0),(w/2,-l/2,0),(0,-l/2,rise),(-w/2,l/2,0),(w/2,l/2,0),(0,l/2,rise)]; v=[tuple(c@Vector(q)+Vector((x,y,z))) for q in v]; s.poly(v,[(0,1,2),(5,4,3)],wall)
    def merge(s,o,x=0,y=0,z=0,rot=0,sc=1):
        c,q=math.cos(rot),math.sin(rot);m=np.array([[c,-q,0],[q,c,0],[0,0,1]])
        for P,N,C,U in o.p: s.p.append((P@m.T*sc+np.array([x,y,z]),N@m.T,C.copy(),U.copy()))
    def out(s,name,ao=.75,rays=22,dist=3.,ground=True):
        P=np.vstack([p[0] for p in s.p]);N=np.vstack([p[1] for p in s.p]);C=np.vstack([p[2] for p in s.p]);U=np.vstack([p[3] for p in s.p])
        if ao:
            key=np.round(np.c_[P,N*3],2);uq,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel()
            fst=np.zeros(len(uq),int);fst[inv]=np.arange(len(P)); T=np.arange(len(P)).reshape(-1,3)
            b=bvhtree.BVHTree.FromPolygons([Vector(p) for p in P],[tuple(int(i) for i in t) for t in T])
            rg=np.random.default_rng(1);D=rg.normal(size=(rays,3));D/=np.linalg.norm(D,axis=1)[:,None]; A=np.ones(len(uq))
            for k,i in enumerate(fst):
                n=N[i];o=Vector(P[i]+n*.10);oc=0
                for d_ in D:
                    q=d_+n*1.05;q=q/np.linalg.norm(q); hit=b.ray_cast(o,Vector(q),dist)[3]
                    if hit is not None: oc+=1-hit/dist*.6
                    elif ground and q[2]<0 and P[i][2]/-q[2]<dist: oc+=.3
                A[k]=1-ao*oc/rays
            C[:,:3]*=(A[inv]**.55)[:,None]
        save(name,P,N,C,U)
IDX={}
def save(name,P,N,C,U):
    P=np.c_[P[:,0],P[:,2],-P[:,1]];N=np.c_[N[:,0],N[:,2],-N[:,1]]
    V=np.c_[P,N,C,U].astype(np.float32);uq,inv=np.unique(np.round(V,4),axis=0,return_inverse=True);inv=inv.ravel().astype(np.int32)
    inv=inv.reshape(-1,3)[:,[0,2,1]].ravel() # godot is clockwise-front
    with open(OUT+name+".mesh.bin","wb") as f: np.array([len(uq),len(inv)],np.int32).tofile(f);uq.astype(np.float32).tofile(f);inv.tofile(f)
    print(f"{name}: v{len(uq)} t{len(inv)//3} size {np.ptp(P,axis=0).round(1)}")
