"""八个单位的合影：上为近景，下为游戏距离（俯视 55 度），再下为黑色剪影。python group.py <输出.png>"""
import sys; sys.path[:0] = ['tools/art/45', 'tools/art/46', 'tools/art']
import importlib, math, bpy
import base as B, units as U
from mathutils import Vector
from PIL import Image
B.reset(); M = {}
for i in U.ALL: M[i] = U.ALL[i]()[0]
import mason; M['js_mason'] = mason.js_mason()[0]
for n in ('rhino', 'dragon', 'walker'): M['js_'+n] = importlib.import_module(n).build()
for m in M.values(): m.build()
def shot(items, path, w, h, samples, elev, mid, fill, lens=70, sil=False):
    sc = bpy.context.scene; hide = [o for o in sc.objects]; objs = []
    for o in hide: o.hide_render = True
    if sil:
        mat = bpy.data.materials.new('k'); mat.use_nodes = True; T = mat.node_tree; e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); T.links.new(e.outputs[0], next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
    else: mat = B.preview_material('jinshan')
    for i, clip, t, x, y, yaw in items:
        m = M[i]; me = m.pose_mesh(clip, t/m.clips[clip][0]); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = (x, y, 0); o.rotation_euler = (0, 0, math.radians(yaw)); objs.append(o)
    pm = B.mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.30, .25, .19, 1); bs.inputs['Roughness'].default_value = .6
    if sil: bs.inputs['Emission Color'].default_value = (.7, .7, .7, 1); bs.inputs['Emission Strength'].default_value = 1
    pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    d = fill*lens/36; e = math.radians(elev); mid = Vector(mid); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((math.cos(e)*d, 0, math.sin(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False
    return Image.open(path).convert('RGB')
near = [('js_dragon', 'deployed_idle', .4, -2.6, -3.9, -28), ('js_walker', 'idle', .6, -2.9, .1, -25), ('js_rhino', 'idle', .5, -2.0, 3.6, -38),
    ('js_worker', 'idle', .2, .9, -4.0, -25), ('js_jar', 'idle', 0, 1.5, -2.05, -22), ('js_ember', 'idle', 0, 1.7, -.05, -28), ('js_tile', 'idle', 0, 1.5, 2.0, -28), ('js_mason', 'idle', 0, .9, 4.0, -20)]
ids = ['js_worker', 'js_jar', 'js_ember', 'js_tile', 'js_mason', 'js_rhino', 'js_dragon', 'js_walker']; ys = [-9.2, -7.3, -5.4, -3.4, -1.4, 1.0, 4.4, 8.0]
row = lambda x, yaw, c='idle': [(i, 'walk' if c == 'walk' else ('deployed_idle' if i == 'js_dragon' and c == 'dep' else 'idle'), .1, x, y, yaw) for i, y in zip(ids, ys)]
P = '/tmp/grp_'; a = shot(near, P+'a.png', 1600, 860, 36, 27, (-1.0, 0, .95), 11.6); b = shot(row(-2.2, -30, 'walk')+row(2.0, 75, 'dep'), P+'b.png', 1600, 560, 24, 55, (0, 0, .6), 21.5); c = shot(row(0, -30, 'walk'), P+'c.png', 1600, 230, 8, 55, (0, 0, .6), 21.5, sil=True)
S = Image.new('RGB', (1600, 1650)); S.paste(a, (0, 0)); S.paste(b, (0, 860)); S.paste(c, (0, 1420)); S.save(sys.argv[1])
