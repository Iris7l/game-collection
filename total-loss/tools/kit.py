# 小型建模工具：用 bmesh 拼零件，导出分节角色和道具
import bpy, bmesh, math, random
from mathutils import Matrix, Vector, Euler
MATS={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def mat(name,hexc,rough=.5,metal=0.,emit=0.):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    c=[int(hexc[i:i+2],16)/255 for i in(0,2,4)]; c=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emit
    MATS[name]=m; return m
class P:
    """一节零件：origin 是关节位置，之后的几何都用世界坐标给出"""
    def __init__(s,name,origin=(0,0,0),parent=None):
        s.name=name;s.o=Vector(origin);s.parent=parent;s.bm=bmesh.new();s.mats=[]
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s,tmp,m,at=(0,0,0),rot=(0,0,0),sc=(1,1,1),pick=None,smooth=True):
        M=Matrix.Translation(Vector(at)-s.o)@Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()@Matrix.Diagonal((*sc,1))
        idx=s.mi(m)
        for f in tmp.faces:
            f.material_index=idx if pick is None else s.mi(pick(f.calc_center_median()) or m); f.smooth=smooth
        tmp.transform(M)
        if M.determinant()<0: bmesh.ops.reverse_faces(tmp,faces=tmp.faces)
        me=bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free(); s.bm.from_mesh(me); bpy.data.meshes.remove(me); return s
    def box(s,m,size,at=(0,0,0),rot=(0,0,0),r=.02,seg=2,taper=None,pick=None):
        b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=size,verts=b.verts)
        if taper:
            for v in b.verts:
                if v.co.z>0: v.co.x*=taper[0]; v.co.y*=taper[1]
        r=min(r,min(size)*.49)
        if r>0: bmesh.ops.bevel(b,geom=b.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES')
        return s.add(b,m,at,rot,pick=pick)
    def cyl(s,m,r1,r2,h,at=(0,0,0),rot=(0,0,0),n=20,bev=.0,sc=(1,1,1),pick=None):
        b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,cap_tris=pick is not None,segments=n,radius1=r1,radius2=r2,depth=h)
        if bev>0:
            e=[e for e in b.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)]
            bmesh.ops.bevel(b,geom=e,offset=min(bev,h*.49),segments=2,profile=.5,affect='EDGES')
        return s.add(b,m,at,rot,sc,pick)
    def sph(s,m,r,at=(0,0,0),sc=(1,1,1),rot=(0,0,0),u=24,v=14,pick=None):
        b=bmesh.new(); bmesh.ops.create_uvsphere(b,u_segments=u,v_segments=v,radius=r); return s.add(b,m,at,rot,sc,pick)
    def cap(s,m,r,a,b2,r2=None,n=14):
        a=Vector(a);b2=Vector(b2);d=b2-a;L=d.length;r2=r2 or r
        b=bmesh.new(); prof=[]
        for i in range(5): t=math.pi/2*(1-i/4); prof.append((r*math.cos(t),-r*math.sin(t)))
        for i in range(5): t=math.pi/2*i/4; prof.append((r2*math.cos(t),L+r2*math.sin(t)))
        s._lathe(b,prof,n); q=Vector((0,0,1)).rotation_difference(d.normalized() if L else Vector((0,0,1)))
        b.transform(q.to_matrix().to_4x4()); return s.add(b,m,a)
    def _lathe(s,b,prof,n):
        rings=[]
        for(x,z) in prof:
            rings.append([b.verts.new((0,0,z))] if x<1e-5 else [b.verts.new((x*math.cos(2*math.pi*k/n),x*math.sin(2*math.pi*k/n),z)) for k in range(n)])
        for A,B in zip(rings,rings[1:]):
            for k in range(n):
                k2=(k+1)%n
                if len(A)==1 and len(B)==1: continue
                if len(A)==1: b.faces.new((A[0],B[k2],B[k]))
                elif len(B)==1: b.faces.new((A[k],A[k2],B[0]))
                else: b.faces.new((A[k],A[k2],B[k2],B[k]))
    def lathe(s,m,prof,at=(0,0,0),rot=(0,0,0),sc=(1,1,1),n=24,pick=None):
        b=bmesh.new(); s._lathe(b,prof,n); bmesh.ops.recalc_face_normals(b,faces=b.faces); return s.add(b,m,at,rot,sc,pick)
    def tor(s,m,R,r,at=(0,0,0),rot=(0,0,0),sc=(1,1,1),n=24,k=8):
        return s.lathe(m,[(R+r*math.cos(2*math.pi*i/k),r*math.sin(2*math.pi*i/k)) for i in range(k+1)],at,rot,sc,n)
    def poly(s,m,pts,h,at=(0,0,0),rot=(0,0,0),r=.0):
        b=bmesh.new(); vs=[b.verts.new((x,y,0)) for x,y in pts]; f=b.faces.new(vs)
        g=bmesh.ops.extrude_face_region(b,geom=[f]); bmesh.ops.translate(b,vec=(0,0,h),verts=[v for v in g['geom'] if isinstance(v,bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
        if r>0: bmesh.ops.bevel(b,geom=[e for e in b.edges if e.calc_face_angle(0)>.5],offset=r,segments=1,affect='EDGES')
        return s.add(b,m,at,rot,smooth=False)
    def done(s,col=None):
        bmesh.ops.remove_doubles(s.bm,verts=s.bm.verts,dist=1e-5)
        me=bpy.data.meshes.new(s.name); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        me.set_sharp_from_angle(angle=math.radians(42))
        o=bpy.data.objects.new(s.name,me); bpy.context.scene.collection.objects.link(o); s.obj=o; return o
def build(parts,path=None):
    by={p.name:p for p in parts}
    for p in parts: p.done()
    for p in parts:
        if p.parent: p.obj.parent=by[p.parent].obj; p.obj.location=p.o-by[p.parent].o
        else: p.obj.location=p.o
    if path: export(path)
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_animations=False,export_apply=False,export_texcoords=False)
