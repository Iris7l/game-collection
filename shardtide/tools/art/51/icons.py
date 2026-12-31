"""python3 tools/art/51/icons.py [id ...]  由最终模型渲染图标（160x160 透明底），机位、灯光、天光与 view/Ui/tools/icons.py 一致，只换成生泥的材质。
不带参数=13 座建筑。单位：python3 tools/art/51/icons.py ny_worker ny_clod ny_reed ny_eel ny_crab ny_shaper ny_toad ny_mound"""
import sys, os, math; sys.dont_write_bytecode = True; sys.path.insert(0, 'tools/ui')
import bpy, figs, numpy as np
from mathutils import Vector
OUT = os.environ.get('ICON_OUT', 'game/ui/icons'); SRC = 'tools/art/out'; SS = 2
BLD = ['ny_'+n for n in ('main', 'house', 'depot', 'barracks', 'works', 'lab', 'tower', 'age2a', 'age2b', 'age3a', 'age3b', 'pool', 'burrow')]; ids = sys.argv[1:] or BLD
bpy.ops.wm.read_factory_settings(use_empty=True); figs.materials(); sc = bpy.context.scene
M = [figs.glaze('ny_mud', (.190, .225, .200), (.105, .130, .115), (.030, .038, .034), rough=.38, speck=1), figs.glaze('ny_dry', (.72, .61, .44), (.54, .44, .30), (.22, .17, .11), rough=.62), figs.simple('ny_red', (.30, .125, .065), .55), figs.simple('ny_dark', (.045, .045, .055), .35), figs.MATS['O'], figs.simple('ny_wood', (.36, .22, .105), .8), figs.MATS['E'], figs.simple('ny_straw', (.60, .45, .23), .85), figs.simple('ny_linen', (.62, .60, .52), .9), figs.glaze('ny_slip', (.40, .44, .27), (.27, .32, .18), (.09, .12, .07), rough=.05), figs.MATS['D']]
for m in M[:2]: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value = .22 if m is M[0] else 0.; b.inputs['Coat Roughness'].default_value = .25
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('SPP', 32)); sc.cycles.use_denoising = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 160*SS; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; e = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load('tools/dl/umhlanga_sunrise.hdr'); w.node_tree.links.new(e.outputs[0], w.node_tree.nodes['Background'].inputs[0]); w.node_tree.nodes['Background'].inputs[1].default_value = .30
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
def light(d, e, s, c): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); return o, Vector(d).normalized(), e
rig = [light((.7, -1.2, 1.5), 105, 1.6, (1, .86, .68)), light((-1.2, .9, .9), 120, 1.2, (.62, .82, 1)), light((.9, 1.2, .3), 22, 2.5, (.75, .9, 1))]
from PIL import Image
for name in ids:
    f = f'{SRC}/{name}.glb'
    if not os.path.exists(f): print('缺少', f); continue
    bpy.ops.import_scene.gltf(filepath=f); ob = [o for o in bpy.context.selected_objects if o.type == 'MESH']; bpy.context.view_layer.update()
    for o in ob:
        a = o.data.color_attributes[0]; o.data.materials.clear(); [o.data.materials.append(m) for m in M]; cc = a.domain == 'CORNER'
        for p in o.data.polygons:
            q = [a.data[i].color for i in (p.loop_indices if cc else p.vertices)]; k = min(7, int(round(q[0][2]*8))); tm = sum(c[1] for c in q)/len(q); pl = sum(c[3] for c in q)/len(q); ao = sum(c[0] for c in q)/len(q); p.material_index = 8 if tm > .5 else 10 if (k == 3 and ao < .30) else 9 if (k == 1 and pl > .82) else k
    P = np.array([o.matrix_world @ v.co for o in ob for v in o.data.vertices]); c = (P.min(0)+P.max(0))/2; az, el = (-.62, .52) if name in BLD else (-.72, .42); el = {'ny_age3b': .90, 'ny_pool': .62, 'ny_age2a': .60}.get(name, el); d = Vector((math.cos(az)*math.cos(el), math.sin(az)*math.cos(el), math.sin(el))); q = (-d).to_track_quat('-Z', 'Y'); R = np.array(q.to_matrix()); s = (P-c) @ R; lo, hi = s.min(0), s.max(0); ext = max(hi[0]-lo[0], hi[1]-lo[1]); cc = Vector(c)+q @ Vector(((lo[0]+hi[0])/2, (lo[1]+hi[1])/2, 0)); cam.location = cc+d*20; cam.rotation_euler = q.to_euler(); cam.data.ortho_scale = ext*1.08
    for o, dd, en in rig: o.location = cc+dd*ext*1.5; o.rotation_euler = (-dd).to_track_quat('-Z', 'Y').to_euler(); o.data.energy = en*(ext/2.2)**2; o.data.size = ext*.8
    t = f'/tmp/icon_{name}.png'; sc.render.filepath = t; bpy.ops.render.render(write_still=True); im = Image.open(t).convert('RGBA'); a = np.asarray(im).astype('f4')/255; a[..., :3] *= a[..., 3:]; a = a.reshape(160, SS, 160, SS, 4).mean((1, 3)); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); Image.fromarray((a.clip(0, 1)*255+.5).astype('u1'), 'RGBA').save(f'{OUT}/{name}.png'); os.remove(t); print('ICON', name, flush=True)
    [bpy.data.objects.remove(o) for o in list(sc.objects) if o not in [cam]+[r[0] for r in rig]]
