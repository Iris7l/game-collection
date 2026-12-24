import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import bpy,math,glob,os
for f in sorted(glob.glob(f'{ROOT}/project/assets/models/ch_*.glb')):
    n=os.path.basename(f)[3:-4]; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f)
    for o in list(bpy.data.objects):
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; arm.animation_data_clear(); arm.rotation_mode='XYZ'; arm.rotation_euler=(0,0,.32); arm.data.pose_position='REST'
    arm.data.pose_position='POSE'
    for b,a in (('upperarm.l',-1.15),('upperarm.r',1.15)):
        pb=arm.pose.bones.get(b)
        if pb: pb.rotation_mode='QUATERNION'
    dg=bpy.context.evaluated_depsgraph_get(); top=0
    for o in bpy.data.objects:
        if o.type=='MESH':
            e=o.evaluated_get(dg); top=max(top,max((e.matrix_world@v.co).z for v in e.data.vertices))
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.9,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=2.6; l.data.angle=.3; l.rotation_euler=(.8,.35,.4); sc.collection.objects.link(l)
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=1.75; cam.rotation_euler=(math.radians(84),0,0); cam.location=(0,-10,top-.8+1.05)
    sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=256; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
    sc.render.filepath=f'{ROOT}/project/assets/icons/p_{n}.png'; bpy.ops.render.render(write_still=True)
