import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import bpy,math
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; x=0
for n,k in (('luckycat',2),('sleepcat',2),('jars',1.5),('tree',.5),('trike',.7)):
    bpy.ops.import_scene.gltf(filepath=f'{ROOT}/project/assets/models/tp_{n}.glb'); o=bpy.context.selected_objects[0]; o.location=(x,0,0); o.scale=(k,k,k); x+=3.2
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.65,.6,1)
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=2.6; l.rotation_euler=(.8,.3,.4); sc.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=17; cam.rotation_euler=(math.radians(70),0,0); cam.location=(6.4,-18.8,8)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.render.resolution_x=1500; sc.render.resolution_y=420; sc.view_settings.view_transform='Standard'; sc.render.filepath=f'{TMP}/shots/tp.png'; bpy.ops.render.render(write_still=True)
