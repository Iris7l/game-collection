import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
# 现成模型：统一尺寸、底面归零、合并、去高光，颜色换到游戏的暖色调
import bpy,mathutils,colorsys
G=f'{EXT}/pp/glb/'
J={'scooter':('9RqkkBOPNtd','m',3.0),'snowman':('sf_snowman','z',2.5),'radio':('TPqvwkyWdV','m',.9),'umbrella':('2ezzoFQ14rV','m',1.9),'bonsai':('1BtyNc_gX5a','z',1.15),'clock':('31XZ7p2-c1q','m',.95)}
TINT={'scooter':{'blue':(.31,.62,.58)},'umbrella':{'blue':(.83,.2,.15)},'radio':{'grey':(.62,.24,.14)},'clock':{'grey':(.45,.2,.1)}}
def lin(c): return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
for n,(f,ax,s) in J.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=G+f+'.glb'); bpy.context.view_layer.update()
    ms=[o for o in bpy.data.objects if o.type=='MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.make_single_user(object=True,obdata=True); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); V=[v.co for v in o.data.vertices]
    lo=[min(v[k] for v in V) for k in range(3)]; hi=[max(v[k] for v in V) for k in range(3)]; d=[hi[k]-lo[k] for k in range(3)]; k=s/(d[2] if ax=='z' else max(d))
    for v in o.data.vertices: v.co=((v.co.x-(lo[0]+hi[0])/2)*k,(v.co.y-(lo[1]+hi[1])/2)*k,(v.co.z-lo[2])*k)
    for m in o.data.materials:
        if not m: continue
        b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']
        if not b: continue
        b=b[0]; c=b.inputs['Base Color']; b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.85; tex=bool(c.links)
        if not tex:
            r=list(c.default_value)[:3]; h,l,sa=colorsys.rgb_to_hls(*r); T=TINT.get(n,{})
            if .5<h<.72 and sa>.25 and 'blue' in T: c.default_value=(*lin(T['blue']),1)
            elif sa<.2 and .01<l<.12 and 'grey' in T: c.default_value=(*lin(T['grey']),1)
            elif l<.02: c.default_value=(.045,.03,.03,1)
        print('  ',m.name,tex,[round(x,2) for x in c.default_value[:3]])
    o.name=n
    for x in list(bpy.data.objects):
        if x!=o: bpy.data.objects.remove(x)
    print(n,'tris',sum(len(p.vertices)-2 for p in o.data.polygons),[round(x*k,2) for x in d])
    bpy.ops.export_scene.gltf(filepath=f'{ROOT}/project/assets/models/tp_{n}.glb',export_format='GLB',export_yup=True,export_animations=False)
