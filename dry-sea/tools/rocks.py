"""Poly Haven 扫描礁石（CC0）减面，去掉原贴图，改用本作统一石质。"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
reset(); D = '/home/user/dl/models/'
for i, a in enumerate(('namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'namaqualand_cliff_01')):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}{a}/{a}.gltf'); o = [x for x in bpy.data.objects if x not in before and x.type == 'MESH'][0]
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 2600 / len(o.data.polygons) if i < 3 else 5000 / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    vs = [v.co for v in o.data.vertices]; c = Vector(((min(v.x for v in vs) + max(v.x for v in vs)) / 2, (min(v.y for v in vs) + max(v.y for v in vs)) / 2, min(v.z for v in vs))); s = max(max(v.x for v in vs) - min(v.x for v in vs), max(v.y for v in vs) - min(v.y for v in vs))
    for v in o.data.vertices: v.co = (v.co - c) / s * 2
    o.data.materials.clear(); o.data.materials.append(mat('rock')); o.data.shade_smooth(); o.name = f'rock{i}'; o.parent = None; print(o.name, len(o.data.polygons), [round(x, 2) for x in o.dimensions])
export(sys.argv[1])
