# renders a labelled contact sheet of raw props: check_props.py out.png srcdir name...
import bpy,sys,os,math,glob
from mathutils import Vector
out=sys.argv[1];src=sys.argv[2];names=sys.argv[3:]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=10;S.cycles.use_denoising=True;S.render.resolution_x=1600
cols=10;rows=math.ceil(len(names)/cols);S.render.resolution_y=int(1600/cols*rows*1.12)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.62,1)
for i,n in enumerate(names):
    f=glob.glob(f'{src}/{n}/*.gltf')
    if not f: print('missing',n);continue
    b=set(bpy.data.objects)
    try: bpy.ops.import_scene.gltf(filepath=f[0])
    except Exception as e: print('fail',n,e);continue
    new=[o for o in bpy.data.objects if o not in b]; ms=[o for o in new if o.type=='MESH']
    bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box]
    lo=Vector(min(p[k] for p in P) for k in range(3));hi=Vector(max(p[k] for p in P) for k in range(3));d=hi-lo
    print(f'{n}: {d.x:.2f}x{d.y:.2f}x{d.z:.2f} tris={sum(len(o.data.polygons) for o in ms)} mats={len({m.name for o in ms for m in o.data.materials if m})}')
    s=.8/max(d); R=bpy.data.objects.new('r',None);S.collection.objects.link(R)
    for o in new:
        if o.parent is None: o.parent=R
    R.scale=(s,)*3; cx=i%cols;cy=i//cols
    from mathutils import Matrix
    rot=Matrix.Rotation(math.radians(-30),4,'Z'); R.rotation_euler=(0,0,math.radians(-30)); c=(lo+hi)/2; R.location=Vector((cx,0,-cy*1.12))-(rot@(c*s))
    t=bpy.data.curves.new('t','FONT');t.body=n[:22];t.size=.075;to=bpy.data.objects.new('t',t);to.rotation_euler=(math.pi/2,0,0);to.location=(cx-.46,-1,-cy*1.12-.52);S.collection.objects.link(to)
C=bpy.data.cameras.new('c');C.type='ORTHO';C.ortho_scale=max(cols,rows*1.12);co=bpy.data.objects.new('c',C);co.location=((cols-1)/2,-20,-(rows-1)*.56-.03+4.0);co.rotation_euler=(math.radians(90-11.3),0,0);S.collection.objects.link(co);S.camera=co
L=bpy.data.lights.new('l','SUN');L.energy=2.5;lo=bpy.data.objects.new('l',L);lo.rotation_euler=(.8,.3,.4);S.collection.objects.link(lo)
S.render.filepath=out;bpy.ops.render.render(write_still=True)
