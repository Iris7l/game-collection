import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import bpy,math,glob
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
for i,f in enumerate(sorted(glob.glob(f'{ROOT}/project/assets/models/ch_*.glb'))):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f)
    for o in [o for o in bpy.data.objects if o not in b]:
        if o.type=='ARMATURE':
            o.animation_data_clear(); o.location=((i%6)*2.2,-(i//6)*.01,-(i//6)*2.9); o.data.pose_position='REST'; o.rotation_mode='XYZ'; o.rotation_euler=(0,0,.35)
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.65,.6,1)
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=2.6; l.rotation_euler=(.8,.3,.4); sc.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=13.2; cam.rotation_euler=(math.radians(85),0,0); cam.location=(5.5,-20,-.3+1.75)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.render.resolution_x=1700; sc.render.resolution_y=780; sc.view_settings.view_transform='Standard'; sc.render.filepath=f'{TMP}/shots/c.png'; bpy.ops.render.render(write_still=True)
