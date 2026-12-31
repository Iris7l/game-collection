"""合影：13 座建筑与 xt_main、js_main 同比例。group.py [out az el w h]"""
import sys; sys.path.insert(0, 'tools/art/51')
from nylib import *
reset(); IT = []
def load(id, pal, loc):
    bpy.ops.import_scene.gltf(filepath=f'{OUT}/{id}.glb'); o = [q for q in bpy.context.selected_objects if q.type == 'MESH'][0]; me = o.data.copy(); me.transform(o.matrix_world); a = me.color_attributes[0]; a.name = 'Col'; bpy.data.objects.remove(o); IT.append((me, pal, loc))
rows = [[('xt_main', 'xt'), ('ny_main', 'ny'), ('js_main', 'js'), ('ny_works', 'ny'), ('ny_barracks', 'ny')], [('ny_age2a', 'ny'), ('ny_age2b', 'ny'), ('ny_age3a', 'ny'), ('ny_age3b', 'ny'), ('ny_lab', 'ny')], [('ny_depot', 'ny'), ('ny_tower', 'ny'), ('ny_house', 'ny'), ('ny_pool', 'ny'), ('ny_burrow', 'ny'), ]]
for r, L in enumerate(rows):
    for k, (i, p) in enumerate(L): load(i, p, ((k-(len(L)-1)/2)*(6.3 if r == 0 else 5.5 if r == 1 else 4.6), (6.6, .4, -4.6)[r], 0))
a = sys.argv[1:]; scene(IT, a[0] if a else f'{IMG}/group.png', -90, 55 if len(a) < 2 else float(a[1]), 1400, 800, 24, (0, 1.9, .8), ortho=30 if len(a) < 3 else float(a[2]))
