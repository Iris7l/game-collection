"""动作库经 Blender 走一遍，骨骼朝向才与角色模型一致。anims.py 输出.glb"""
import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
rig = None
for f in ('UAL1', 'UAL2'):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/home/user/dl/ual/{f}.glb')
    for o in [o for o in bpy.data.objects if o not in old]:
        if o.type == 'ARMATURE' and rig is None: rig = o; rig.name = 'Rig'
        else: bpy.data.objects.remove(o)
rig.animation_data_create()
for t in list(rig.animation_data.nla_tracks): rig.animation_data.nla_tracks.remove(t)
rig.animation_data.action = None
for a in bpy.data.actions:
    n = a.name.replace('_Armature', '').split('|')[-1]; a.name = n; t = rig.animation_data.nla_tracks.new(); t.name = n; s = t.strips.new(n, int(a.frame_range[0]), a)
    if a.slots: s.action_slot = a.slots[0]
print(len(bpy.data.actions), sorted(a.name for a in bpy.data.actions)[:8])
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', export_animation_mode='NLA_TRACKS', export_optimize_animation_size=True, export_force_sampling=True, export_def_bones=False)
