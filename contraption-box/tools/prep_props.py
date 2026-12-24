# KayKit 摆件合并为一个 props.glb；Poly Haven 桌面物件减面+缩贴图为 desk/*.glb
import bpy,sys,os,glob
from mathutils import Vector as V
mode=sys.argv[1]; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(f):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); return [o for o in bpy.data.objects if o not in b]
def join(new,name):
    bpy.context.view_layer.update(); ms=[o for o in new if o.type=='MESH']
    for o in ms:
        if o.data.users>1: o.data=o.data.copy()
        m=o.matrix_world.copy(); o.parent=None; o.matrix_world=m
    for o in new:
        if o.type!='MESH': bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o=bpy.context.view_layer.objects.active; o.name=o.data.name=name; return o
if mode=='props':
    reset(); R='/opt/assets/kaykit/KayKit-Medieval-Hexagon-Pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf'
    L='building_castle_red building_home_A_red building_home_B_red building_windmill_red building_church_red building_market_red building_well_red building_tavern_red building_blacksmith_red building_tower_A_red building_home_A_blue building_home_B_blue building_watermill_blue tree_single_A tree_single_B trees_A_medium trees_B_medium rock_single_A rock_single_B rock_single_C rock_single_D rock_single_E mountain_A_grass mountain_B cloud_big cloud_small tent wheelbarrow target sack fence_wood_straight fence_stone_straight waterlily_A waterplant_A bucket_arrows weaponrack flag_blue resource_lumber resource_stone'.split()
    for n in L:
        f=glob.glob(R+'/**/'+n+'.gltf',recursive=True)
        if not f: print('MISSING',n); continue
        join(imp(f[0]),n)
    m0=None
    for m in list(bpy.data.materials):
        if m0 is None: m0=m; continue
        m.user_remap(m0)
    print(len(bpy.data.images),[tuple(i.size) for i in bpy.data.images][:3])
    bpy.ops.export_scene.gltf(filepath=ROOT+'/assets/props/props.glb',export_animations=False,export_yup=True)
else:
    T=dict(bench_vice_01=3000,book_encyclopedia_set_01=5000,cross_pein_hammer=2200,desk_lamp_arm_01=7000,hand_plane_no4=4500,handsaw_wood=2500,jug_01=3000,mantel_clock_01=5000,measuring_tape_01=2900,metal_toolbox=5000,pocket_watch=5000,rubber_duck_toy=4300,screwdriver=2000,standing_picture_frame_01=1700,stationery_supplies=4500,vintage_hand_drill=5000,vintage_oil_lamp=5000,wooden_bowl_01=3000,wooden_crate_01=4000,wine_barrel_01=3500,round_spectacles=4000,magnifying_glass_01=4000,binder_notebook=4000,brass_goblets=5000,potted_plant_01=14000,dutch_ship_medium=16000)
    for n in sys.argv[2:]:
        reset(); o=join(imp(f'/opt/assets/ph/{n}/{n}.gltf'),n); t=sum(len(p.vertices)-2 for p in o.data.polygons)
        if t>T[n]*1.1: d=o.modifiers.new('d','DECIMATE'); d.ratio=T[n]/t; bpy.ops.object.modifier_apply(modifier='d')
        for i in bpy.data.images:
            if i.size[0]>512: i.scale(512,512)
        bpy.ops.export_scene.gltf(filepath=ROOT+f'/assets/desk/{n}.glb',export_animations=False,export_image_format='JPEG',export_jpeg_quality=85)
        print(n,t,'->',sum(len(p.vertices)-2 for p in o.data.polygons),os.path.getsize(ROOT+f'/assets/desk/{n}.glb')//1024,'KB')
