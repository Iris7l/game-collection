# parts.py out.jpg file [filter] : render each mesh object of one file separately with label
import bpy,sys,mathutils,math,re,os
out,f=sys.argv[1:3];flt=sys.argv[3] if len(sys.argv)>3 else '.'
bpy.ops.wm.read_factory_settings(use_empty=True)
(bpy.ops.import_scene.gltf(filepath=f) if f.endswith(('glb','gltf')) else bpy.ops.wm.obj_import(filepath=f))
O=[o for o in bpy.data.objects if o.type=='MESH' and re.search(flt,o.name)]
sc=bpy.context.scene;n=len(O);C=math.ceil(math.sqrt(n*1.6));R=math.ceil(n/C)
for i,o in enumerate(O):
    mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
    bb=[mw@mathutils.Vector(c) for c in o.bound_box];mn=[min(b[k] for b in bb) for k in range(3)];mx=[max(b[k] for b in bb) for k in range(3)]
    s=.85/max(1e-6,max(mx[k]-mn[k] for k in range(3)));c=mathutils.Vector([(a+b)/2 for a,b in zip(mn,mx)])
    T=mathutils.Matrix.Translation((i%C,0,-(i//C)))@mathutils.Matrix.Rotation(.5,4,'X')@mathutils.Matrix.Rotation(.5,4,'Z')@mathutils.Matrix.Scale(s,4)@mathutils.Matrix.Translation(-c);o.matrix_world=T@mw
    t=bpy.data.curves.new('t','FONT');t.body=re.sub('_(low|0|Plants).*','',o.name)[:16];t.size=.1;to=bpy.data.objects.new('t',t);to.location=(i%C-.45,-1.2,-(i//C)-.49);to.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(to)
    print('##',o.name,len(o.data.polygons),[round(mx[k]-mn[k],2) for k in range(3)],[m.name for m in o.data.materials if m])
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(C,R*1.0)+.1;co=bpy.data.objects.new('c',cam);co.location=((C-1)/2,-20,-(R-1)/2);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
L=bpy.data.lights.new('s','SUN');L.energy=2.5;lo=bpy.data.objects.new('s',L);lo.rotation_euler=(.7,.3,.4);sc.collection.objects.link(lo)
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.view_settings.view_transform='Standard'
sc.render.resolution_x=1500;sc.render.resolution_y=int(1500*R/C);sc.render.filepath=os.path.abspath(out);sc.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)
