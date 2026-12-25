import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import mh, rig
bpy.ops.wm.read_factory_settings(use_empty=True)
out = sys.argv[-1]; x = 0
sc = bpy.context.scene
for sex in ('male', 'female'):
    arm, H, T = rig.ual_rig(); h = mh.Human(sex, H, T); rig.fit(arm, h.heads)
    print(sex, 'scale', h.scale, 'height', h.v[sorted(h.groups['body'])][:, 2].max())
    ob = rig.mesh('body_' + sex, h, [(f, u) for g, f, u in h.faces if g in ('body', 'helper-l-eye', 'helper-r-eye')], arm)
    bpy.ops.import_scene.gltf(filepath=mh.UAL)
    act = {a.name: a for a in bpy.data.actions}
    for o in list(bpy.context.selected_objects): bpy.data.objects.remove(o)
    for i, (an, fr) in enumerate((('A_TPose', 1), ('Walk_Loop', 8), ('Sword_Attack', 14), ('Death01', 50))):
        a2 = arm.copy(); a2.data = arm.data; bpy.context.collection.objects.link(a2); o2 = ob.copy(); o2.data = ob.data.copy(); bpy.context.collection.objects.link(o2)
        o2.parent = a2; o2.modifiers[0].object = a2; a2.location.x = x; x += 1.5
        o2.data.shape_keys.key_blocks['壮'].value = [0, 1, 0, 0][i]; o2.data.shape_keys.key_blocks['渊'].value = [0, 0, 1, 0][i]
        a = next(v for k, v in act.items() if an in k); a2.animation_data_create(); a2.animation_data.action = a
        if a.slots: a2.animation_data.action_slot = a.slots[0]
        sc.frame_set(fr); bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o2.evaluated_get(dg)); s = bpy.data.objects.new('S', m); s.matrix_world = o2.matrix_world.copy(); bpy.context.collection.objects.link(s)
        o2.hide_render = True
    ob.hide_render = True
cam = bpy.data.objects.new('C', bpy.data.cameras.new('C')); sc.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 13; cam.location = (x / 2 - .75, -10, 1.1); cam.rotation_euler = (math.pi / 2, 0, 0); sc.camera = cam
l = bpy.data.objects.new('L', bpy.data.lights.new('L', 'SUN')); l.data.energy = 3; l.rotation_euler = (.8, .3, .3); sc.collection.objects.link(l)
sc.world = bpy.data.worlds.new('W'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[1].default_value = .4 if 'Background' in sc.world.node_tree.nodes else 0
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.render.resolution_x = 2000; sc.render.resolution_y = 420; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
