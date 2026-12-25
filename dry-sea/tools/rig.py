import bpy, sys, os
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(__file__))
import mh

def ual_rig():
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=mh.UAL)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == 'ARMATURE')
    for o in new:
        if o is not arm: bpy.data.objects.remove(o)
    arm.animation_data_clear()
    for a in list(bpy.data.actions): bpy.data.actions.remove(a)
    H = {b.name: np.array(b.head_local) for b in arm.data.bones}; T = {b.name: np.array(b.tail_local) for b in arm.data.bones}
    return arm, H, T

def fit(arm, heads):
    """骨头挪到底模关节处，朝向保持动作库原样，动作才能直接套用。"""
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones; M = {b.name: b.matrix.copy() for b in eb}
    for b in eb: b.use_connect = False
    pos = {b.name: Vector(heads[b.name]) if b.name in heads else None for b in eb}
    for b in eb:
        p = pos[b.name]
        if p is None:
            p = M[b.name].translation if b.parent is None else pos[b.parent.name] + (M[b.name].translation - M[b.parent.name].translation)
            pos[b.name] = p
        m = M[b.name].copy(); m.translation = p; b.matrix = m
    bpy.ops.object.mode_set(mode='OBJECT')

def mesh(name, h, faces, arm, extra=None, uv=True):
    """faces: [(顶点序号, uv 序号)]。返回带权重和形变的网格物体。"""
    used = sorted({i for f, _ in faces for i in f}); ix = {a: i for i, a in enumerate(used)}
    me = bpy.data.meshes.new(name); me.from_pydata(h.v[used].tolist(), [], [[ix[i] for i in f] for f, _ in faces])
    if uv:
        l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.concatenate([h.vt[u].ravel() for _, u in faces]))
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for bi, b in enumerate(mh.ORDER):
        w = h.w[used, bi]; nz = np.nonzero(w > .004)[0]
        if len(nz):
            g = ob.vertex_groups.new(name=b)
            for i in nz: g.add([int(i)], float(w[i]), 'REPLACE')
    ob.shape_key_add(name='Basis')
    for k, d in h.keys.items():
        s = ob.shape_key_add(name=k); s.value = 0; s.data.foreach_set('co', (h.v[used] + d[used]).ravel())
    me.shade_smooth(); ob.parent = arm; m = ob.modifiers.new('A', 'ARMATURE'); m.object = arm
    ob['src'] = used
    return ob
