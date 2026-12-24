import sys; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
import bmesh
TI={'wood':(.62,.42,.24),'copper':(.78,.38,.18),'iron':(.55,.58,.66),'frost':(.3,.66,.9),'fungal':(.18,.72,.52),'crystal':(.55,.28,.9),'ember':(.85,.2,.08),'dawn':(.95,.72,.22)}
def mat(n,c,e=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e; return m
def poly(pts,th,m,bev=.03,z=0):
    bm=bmesh.new(); vs=[bm.verts.new((x,y,z-th/2)) for x,y in pts]; f=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,th),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); o=bpy.data.objects.new('p',me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=1; return o
def handle(y0,y1,m,r=.075):
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=y1-y0,location=(0,(y0+y1)/2,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(m)
def arc(R,a0,a1,w0,w1,n=14,cx=0,cy=0):
    o=[];i=[]
    for k in range(n+1):
        t=k/n; a=math.radians(a0+(a1-a0)*t); w=w0+(w1-w0)*abs(2*t-1)**1.3; o.append((cx+(R+w)*math.cos(a),cy+(R+w)*math.sin(a))); i.append((cx+(R-w)*math.cos(a),cy+(R-w)*math.sin(a)))
    return o+i[::-1]
def shot(n,W=32,span=2.15):
    k=3; c=bpy.context.scene.camera; s=bpy.context.scene; c.location=(0,0,50); c.rotation_euler=(0,0,math.radians(45)); c.data.ortho_scale=span; s.render.resolution_x=s.render.resolution_y=W*k; bpy.context.view_layer.update()
    cc,nn=pixelize(*render(),k=k,gain=1.2); Image.fromarray(cc).save(f'obj/{n}.png'); Image.fromarray(nn).save(f'obj/{n}_n.png'); print('@@',n)
for ti,(t,c) in enumerate(TI.items()):
    glow=.35 if t in('ember','dawn','crystal') else 0; hc=(.28,.15,.07) if ti<5 else (.12,.09,.16); lt=tuple(min(1,x*1.5+.08) for x in c)
    # camera rotated so +Y => up-left on screen; want up-right: use rotation -45
    def new():
        reset(6); return mat('h',hc),mat('m',c,glow*.3),mat('l',lt,glow),mat('g',(.5,.36,.12))
    def shoot(n):
        # rotate everything -90 so +Y points up-right
        for o in list(bpy.context.scene.objects):
            if o.type=='MESH' or o.type=='CURVE': o.matrix_world=Matrix.Rotation(-math.pi/2,4,'Z')@o.matrix_world
        shot(n)
    h,m,l,g=new(); handle(-1.05,.72,h); poly(arc(.95,35,145,.15,.03,cy=-.22),.2,m); poly(arc(1.03,38,142,.045,.01,cy=-.22),.24,l); poly([(-.14,.55),(.14,.55),(.14,.86),(-.14,.86)],.34,g if ti else m); shoot(f'i_pick_{t}')
    h,m,l,g=new(); handle(-1.05,.85,h); poly([(.05,.25),(.35,.12),(.72,-.05),(.82,.45),(.74,.95),(.35,.72),(.05,.62)],.18,m); poly([(.7,-.05),(.86,-.1),(.96,.45),(.86,1.0),(.72,.95),(.8,.45)],.12,l); poly([(-.22,.3),(.05,.3),(.05,.6),(-.22,.6)],.24,m); shoot(f'i_axe_{t}')
    h,m,l,g=new(); poly(arc(.98,-68,68,.1,.03,cx=-.55),.16,m if ti else h); poly(arc(1.05,-60,60,.03,.01,cx=-.55),.2,l)
    st=mat('s',(.85,.85,.8),.2); a_=math.radians(66); poly([(-.55+.95*math.cos(a_),-.95*math.sin(a_)),(-.55+.95*math.cos(a_)+.035,-.95*math.sin(a_)),(-.55+.95*math.cos(a_)+.035,.95*math.sin(a_)),(-.55+.95*math.cos(a_),.95*math.sin(a_))],.03,st,bev=.001); poly([(.33,-.16),(.52,-.16),(.52,.16),(.33,.16)],.24,g); shoot(f'i_bow_{t}')
    if t!='wood':
        h,m,l,g=new(); rk=mat('r',(.2,.2,.25)); import random; random.seed(ti)
        for (x,y,r) in((-.25,-.2,.5),(.35,-.15,.42),(.02,.28,.42)):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,0),rotation=(random.random()*3,random.random()*3,0)); bpy.context.object.data.materials.append(rk)
        for k in range(6):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.17+.07*random.random(),location=(random.uniform(-.5,.5),random.uniform(-.4,.5),.42),rotation=(random.random()*3,1,0)); bpy.context.object.data.materials.append(m if k%2 else l)
        s=bpy.context.scene; c0=s.camera; shot(f'i_ore_{t}')
reset(6); m=mat('b',(.9,.35,.15)); m2=mat('w',(.8,.75,.65)); r=mat('r',(.35,.28,.2)) # grapple
poly(arc(.45,200,340,.09,.02,cy=.35),.16,mat('i',(.55,.58,.66))); poly(arc(.45,-70,70,.05,.05,cx=-.3,cy=-.5),.12,r); handle(-.4,.5,mat('i2',(.45,.48,.55)))
shot('i_hook')
