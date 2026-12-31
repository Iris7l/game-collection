import sys; sys.path.insert(0,'/home/user/sun-violation/tools')
from common import *
import json
OUT='/home/user/sun-violation/assets/models/'
H=lambda h: tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
ORG=H('f2701d');ORD=H('c24d14');CRM=H('f3e6c8');TEAL=H('1f8f94');TEALD=H('14656b');CHR=H('c9d2dc');CHD=H('7d8794');BLK=H('23252e');DK=H('3a3e4c');WHT=H('f5f3ee');PNK=H('f58aa6');RED=H('e23434');YEL=H('ffc31f');YED=H('d99a0e');GLS=H('9fdcf0');GRN=H('4f8f3a');GRD=H('356b2b');STL=H('8c97a5');MINT=H('8fd8b8');MIND=H('57ab8d');PUR=H('7a3fb0');NAV=H('24367c');NAVD=H('182455');SIL=H('dfe6ee');CYA=H('5fe6ff');GLD=H('e0ae3c');GUN=H('545c6c');GUND=H('3a4150');LIME=H('9cf03a');BRN=H('6b4a33');RST=H('a4552b')
class Part:
    def __init__(s): s.V=[];s.F=[];s.C=[];s.S=[]
    def add(s,V,F,col,smooth=False,M=None):
        b=len(s.V)
        V=[Vector(v) for v in V]
        if M is not None: V=[M@v for v in V]; 
        neg= M is not None and M.determinant()<0
        s.V+= [tuple(v) for v in V]
        for i,f in enumerate(F):
            f=[b+k for k in f]; s.F.append(f[::-1] if neg else f); s.C.append(col(i) if callable(col) else col); s.S.append(smooth)
        return s
    def merge(s,p,M=Matrix()): 
        b=len(s.V); neg=M.determinant()<0
        s.V+=[tuple(M@Vector(v)) for v in p.V]; s.F+=[[b+k for k in (f[::-1] if neg else f)] for f in p.F]; s.C+=p.C; s.S+=p.S; return s
    def mirror(s): 
        q=Part(); q.V=list(s.V);q.F=list(s.F);q.C=list(s.C);q.S=list(s.S); return s.merge(q,Matrix.Scale(-1,4,(1,0,0)))
    def export(s,name,ang=38):
        reset(); me=bpy.data.meshes.new(name); me.from_pydata(s.V,[],s.F); ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        cs=[]; 
        for p,c in zip(me.polygons,s.C): cs+= [(*c[:3],1)]*p.loop_total
        ca.data.foreach_set('color',np.array(cs,'f').ravel()); me.polygons.foreach_set('use_smooth',s.S); me.set_sharp_from_angle(angle=math.radians(ang))
        ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); finish(ob,OUT+name+'.glb'); print(name,len(s.F),flush=True)
def T(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1):
    S=Matrix.Diagonal((*( (s,s,s) if not hasattr(s,'__len__') else s),1))
    return Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rz),4,'Z')@Matrix.Rotation(math.radians(ry),4,'Y')@Matrix.Rotation(math.radians(rx),4,'X')@S
def box(p,x,y,z,sx,sy,sz,col,b=.12,M=Matrix()):
    """bevelled box, half sizes"""
    b=b*min(sx,sy,sz)*2 if b<1 else b; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2)
    for v in bm.verts: v.co=(v.co.x*sx,v.co.y*sy,v.co.z*sz)
    if b>0: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,.48*2*min(sx,sy,sz)),segments=1,profile=.7,affect='EDGES')
    bm.verts.index_update(); V=[v.co.copy() for v in bm.verts];F=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
    p.add(V,F,col,False,M@T(x,y,z))
def ell(p,x,y,z,rx,ry,rz,col,n=14,m=9,pw=1,M=Matrix()):
    V=[];F=[]
    sp=lambda a,e:math.copysign(abs(a)**e,a)
    for i in range(m+1):
        t=math.pi*i/m
        for j in range(n):
            a=2*math.pi*j/n; V.append((rx*sp(math.sin(t),pw)*sp(math.cos(a),pw),ry*sp(math.sin(t),pw)*sp(math.sin(a),pw),rz*sp(math.cos(t),pw)))
    for i in range(m):
        for j in range(n):
            k=(j+1)%n; q=[i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k]
            if i==0: q=[q[1],q[2],q[0]]
            elif i==m-1: q=[q[0],q[1],q[3]]
            F.append(q)
    p.add(V,F,col,True,M@T(x,y,z))
def lathe(p,prof,col,n=16,M=Matrix(),cap=True):
    """prof: list of (r, y); axis Y. col: colour or list per segment"""
    V=[];F=[];C=[]
    for r,y in prof:
        for j in range(n): a=2*math.pi*j/n; V.append((r*math.cos(a),y,r*math.sin(a)))
    for i in range(len(prof)-1):
        up=1
        for j in range(n):
            k=(j+1)%n; F.append([i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k]); C.append(col[i] if isinstance(col,list) else col)
    if cap:
        F.append([j for j in range(n)]); C.append(C[0]); F.append([(len(prof)-1)*n+j for j in range(n)][::-1]); C.append(C[-2])
    # orient: ensure outward using signed volume
    vol=sum(Vector(V[f[0]]).dot(Vector(V[f[i]]).cross(Vector(V[f[i+1]]))) for f in F for i in range(1,len(f)-1))
    if vol<0: F=[f[::-1] for f in F]
    p.add(V,F,lambda i:C[i],True,M)
def loft(p,secs,col,n=20,M=Matrix()):
    """secs: (y, hw, hh, zc, power) ; col(i_section, angle 0..1)"""
    V=[];F=[];C=[]
    sp=lambda a,e:math.copysign(abs(a)**e,a)
    for y,w,h,z,pw in secs:
        for j in range(n): a=2*math.pi*(j+.5)/n; V.append((w*sp(math.cos(a),pw),y,z+h*sp(math.sin(a),pw)))
    for i in range(len(secs)-1):
        for j in range(n):
            k=(j+1)%n; F.append([i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k]); C.append(col(i,(j+1)/n) if callable(col) else col)
    F.append(list(range(n))); C.append(C[0]); F.append([(len(secs)-1)*n+j for j in range(n)][::-1]); C.append(C[-2])
    vol=sum(Vector(V[f[0]]).dot(Vector(V[f[i]]).cross(Vector(V[f[i+1]]))) for f in F for i in range(1,len(f)-1))
    if vol<0: F=[f[::-1] for f in F]
    p.add(V,F,lambda i:C[i],True,M)
def wing(p,pts,th,z,col,tip=None,M=Matrix(),dz=0):
    """pts: outline of (x,y) CCW ; extruded with thickness; tip colour for faces x>tipx"""
    n=len(pts); V=[(x,y,z+th*.5*(1-.6*min(1,abs(x)/3.5))+dz*x) for x,y in pts]+[(x,y,z-th*.5*(1-.6*min(1,abs(x)/3.5))+dz*x) for x,y in pts]
    F=[list(range(n)),list(range(n,2*n))[::-1]]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    p.add(V,F,col,False,M)
def tube(p,path,r,col,n=8,M=Matrix()):
    V=[];F=[];pa=[Vector(q) for q in path]; rr=r if hasattr(r,'__len__') else [r]*len(pa)
    for i,q in enumerate(pa):
        d=(pa[min(i+1,len(pa)-1)]-pa[max(i-1,0)]).normalized(); u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized(); w=d.cross(u)
        for j in range(n): a=2*math.pi*j/n; V.append(q+(u*math.cos(a)+w*math.sin(a))*rr[i])
    for i in range(len(pa)-1):
        for j in range(n): k=(j+1)%n; F.append([i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j])
    F.append(list(range(n))[::-1]); F.append([(len(pa)-1)*n+j for j in range(n)])
    vol=sum(V[f[0]].dot(V[f[i]].cross(V[f[i+1]])) for f in F for i in range(1,len(f)-1))
    if vol<0: F=[f[::-1] for f in F]
    p.add(V,F,col,True,M)
def ring(p,R,r,col,M=Matrix(),n=20,m=8,arc=1):
    V=[];F=[];N=n if arc==1 else n+1
    for i in range(N):
        a=2*math.pi*arc*i/n
        for j in range(m): b=2*math.pi*j/m; V.append(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)))
    for i in range(n):
        for j in range(m): F.append([i*m+j,((i+1)%N)*m+j,((i+1)%N)*m+(j+1)%m,i*m+(j+1)%m])
    if arc!=1: F.append(list(range(m))[::-1]); F.append([n*m+j for j in range(m)])
    p.add(V,F,col,True,M)
def lib(p,name,M=Matrix(),recol=None):
    me0=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=OUT+name+'.glb'); o=[x for x in bpy.data.objects if x not in me0 and x.type=='MESH'][0]
    me=o.data; ca=me.color_attributes[0]; b=len(p.V); mw=M@o.matrix_world
    p.V+=[tuple(mw@v.co) for v in me.vertices]; neg=M.determinant()<0
    for f in me.polygons:
        vs=[b+i for i in f.vertices]; p.F.append(vs[::-1] if neg else vs); c=tuple(ca.data[f.loop_indices[0] if ca.domain=='CORNER' else f.vertices[0]].color[:3]); p.C.append(recol(c) if recol else c); p.S.append(False)
def nac(p,x,y,z,r,l,c1,c2,fan=True,M=Matrix()):
    """jet nacelle; intake at +y end"""
    lathe(p,[(r*.62,l*.5),(r*.92,l*.5),(r*1.0,l*.42),(r*1.03,l*.3),(r*1.04,l*.28),(r*1.02,0),(r*.86,-l*.32),(r*.66,-l*.5),(r*.45,-l*.46)],[CHR,CHR,CHR,c1,c1,c2,CHD,BLK],16,M@T(x,y,z))
    if fan:
        lathe(p,[(r*.7,l*.40),(r*.7,l*.36)],BLK,12,M@T(x,y,z)); lathe(p,[(.01,l*.62),(r*.18,l*.5),(r*.24,l*.4)],[RED if c1!=RED else YEL,CHR],10,M@T(x,y,z))
        for i in range(6): box(p,r*.42,0,0,r*.24,.02,r*.07,CHD,0,M@T(x,y+l*.43,z)@Matrix.Rotation(i*math.pi/3,4,'Y')@Matrix.Rotation(.5,4,'X'))
def hazard(a=YEL,b=BLK,n=2): return lambda i:(a if (i//n)%2 else b)
def stripes(p,x0,x1,y,z,sy,sz,c1,c2,n,M=Matrix()):
    w=(x1-x0)/n
    for i in range(n): box(p,x0+w*(i+.5),y,z,w*.5,sy,sz,c1 if i%2 else c2,0,M)
