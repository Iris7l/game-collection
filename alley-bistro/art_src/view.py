import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import bpy,sys,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; pat=a[1].split(','); cols=int(a[2])
bpy.ops.wm.open_mainfile(filepath=f'{ROOT}/art_src/out/props.blend'); sc=bpy.context.scene
obs=[o for o in bpy.data.objects if o.type=='MESH' and any(o.name.startswith(p) for p in pat)]
for o in bpy.data.objects:
    if o not in obs: o.hide_render=True
for i,o in enumerate(obs):
    o.hide_render=False; v=[Vector(c) for c in o.bound_box]; lo=Vector([min(p[k] for p in v) for k in range(3)]); hi=Vector([max(p[k] for p in v) for k in range(3)]); s=1/max(hi-lo); o.scale=(s,s,s); c=(lo+hi)/2
    o.location=((i%cols)*1.25-c.x*s,-(i//cols)*1.35-c.y*s,-lo.z*s)
rows=math.ceil(len(obs)/cols); W=cols*1.25; H=rows*1.35
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.45,.4,1)
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=3; l.data.angle=.2; l.rotation_euler=(.7,.3,.4); sc.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'
an=math.radians(48); ctr=Vector((W/2-.62,-(rows-1)*1.35/2,.3)); cam.rotation_euler=(an,0,0); cam.location=ctr+Vector((0,-math.sin(an)*30,math.cos(an)*30))
asp=1.7; cam.data.ortho_scale=max(W,(H*.8+.7)*asp); sc.render.engine='CYCLES'; sc.cycles.samples=16; sc.render.resolution_x=1700; sc.render.resolution_y=1000; sc.view_settings.view_transform='Standard'; sc.render.filepath=out; bpy.ops.render.render(write_still=True); print([o.name for o in obs])
