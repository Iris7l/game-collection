import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
# Tripo 模型：统一尺寸、底面归零、合并、贴图缩到 512，配色往暖调靠
import bpy,sys,mathutils,numpy as np
SZ={'luckycat':('z',1.1),'sleepcat':('m',1.25),'tree':('z',6.2),'jars':('z',1.5),'trike':('m',4.2)}
for n,(ax,s) in SZ.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{EXT}/tripo/{n}_d.glb')
    ms=[o for o in bpy.data.objects if o.type=='MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    v=np.array([p.co[:] for p in o.data.vertices]); lo,hi=v.min(0),v.max(0); d=hi-lo; k=s/(d[2] if ax=='z' else d[:2].max())
    for p in o.data.vertices: p.co=((p.co.x-(lo[0]+hi[0])/2)*k,(p.co.y-(lo[1]+hi[1])/2)*k,(p.co.z-lo[2])*k)
    o.name=n
    for x in list(bpy.data.objects):
        if x!=o: bpy.data.objects.remove(x)
    for im in bpy.data.images:
        if im.size[0]>512: im.scale(512,512)
    for m in o.data.materials:
        b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]
        for q in ('Metallic','Roughness','Normal'):
            for l in list(b.inputs[q].links): m.node_tree.links.remove(l)
        b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.85
    print(n,'tris',sum(len(f.vertices)-2 for f in o.data.polygons),'size',[round(float(x)*k,2) for x in d])
    bpy.ops.export_scene.gltf(filepath=f'{ROOT}/project/assets/models/tp_{n}.glb',export_format='GLB',export_image_format='JPEG',export_yup=True)
