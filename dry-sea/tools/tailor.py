"""裁缝：把裁大的衣片放在垂下手臂的身体上做布料模拟，让它自己垂落、堆褶，再按骨架换算回 T 姿势。"""
import bpy, numpy as np, math, os, hashlib
from mathutils import Matrix, Quaternion, Vector
SC = bpy.context.scene
class Tailor:
    def __init__(s, arm, h, order, cache=None):
        s.arm, s.h, s.OR, s.cache = arm, h, order, cache; s.col = {}; s.zp = h.heads['pelvis'][2]; s.zk = h.heads['calf_l'][2]
        SC.gravity = (0, 0, -9.81); SC.frame_start = 1; SC.frame_end = 70
    def _pose(s, ang, t0=1, t1=24):   # 手臂从平举放到垂下，肘略弯，腿略分
        for pb in s.arm.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.keyframe_insert('rotation_quaternion', frame=t0)
        turns = {'upperarm_l': (('Y', ang),), 'upperarm_r': (('Y', -ang),), 'lowerarm_l': (('X', -.0), ('Z', -.22)), 'lowerarm_r': (('Z', .22),), 'thigh_l': (('Y', -.03),), 'thigh_r': (('Y', .03),)}
        for b, ts in turns.items():
            pb = s.arm.pose.bones[b]; R = pb.bone.matrix_local.to_3x3(); Q = Matrix.Identity(3)
            for ax, a in ts: Q = Matrix.Rotation(a, 3, ax) @ Q
            pb.rotation_quaternion = (R.inverted() @ Q @ R).to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=t1)
    def _mesh(s, name, v, f, w):
        me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(), [], [list(map(int, q)) for q in f]); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
        for i, b in enumerate(s.OR):
            nz = np.nonzero(w[:, i] > .001)[0]
            if len(nz): g = ob.vertex_groups.new(name=b); [g.add([int(j)], float(w[j, i]), 'REPLACE') for j in nz]
        m = ob.modifiers.new('A', 'ARMATURE'); m.object = s.arm; return ob
    def body(s, pad, hip=0):
        key = (pad, hip)
        if key not in s.col:
            bf = [q for g, q, _ in s.h.faces if g == 'body']; u = sorted({i for q in bf for i in q}); ix = {a: i for i, a in enumerate(u)}; v = s.h.v[u].copy(); f = [[ix[i] for i in q] for q in bf]
            if pad or hip:   # 里面还穿着别的：人台加厚，胯以下再加一层裤子
                n = np.zeros_like(v); q = np.array([x[:4] if len(x) > 3 else [*x, x[2]] for x in f]); c = np.cross(v[q[:, 2]] - v[q[:, 0]], v[q[:, 3]] - v[q[:, 1]]); [np.add.at(n, q[:, i], c) for i in range(4)]; v += n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9) * (pad + hip * np.clip((s.zp + .06 - v[:, 2]) / .06, 0, 1) + (.022 * np.clip((s.zk + .16 - v[:, 2]) / .08, 0, 1) if hip else 0))[:, None]
            w = s.h.w[u]
            if hip:   # 髋外套一圈凸的裙撑，布从臀尖直接垂下来，不会陷进沟里
                from scipy.spatial import ConvexHull
                R = []; Z = np.linspace(s.zp + .13, s.zp - .13, 14); N = 72; n0 = len(v); tor = np.abs(v[:, 0]) < .26
                for z in Z:
                    q = v[tor & (np.abs(v[:, 2] - z) < .012)][:, :2]; q = q[ConvexHull(q).vertices]; e = np.roll(q, -1, 0) - q; c = np.array([0, s.h.heads['pelvis'][1]])
                    for a in range(N):
                        d = np.array([np.sin(a / N * 2 * np.pi), -np.cos(a / N * 2 * np.pi)]); k = q - c; den = d[0] * e[:, 1] - d[1] * e[:, 0]; den = np.where(np.abs(den) < 1e-9, 1e-9, den); t = (k[:, 0] * e[:, 1] - k[:, 1] * e[:, 0]) / den; m = (k[:, 0] * d[1] - k[:, 1] * d[0]) / den; ok = (t > 0) & (m >= -1e-6) & (m <= 1 + 1e-6); g = t[ok].max() + .001; R.append((*(c + d * g), z))
                v = np.vstack([v, R]); f = f + [[n0 + a * N + b, n0 + (a + 1) * N + b, n0 + (a + 1) * N + (b + 1) % N, n0 + a * N + (b + 1) % N] for a in range(len(Z) - 1) for b in range(N)]; w = np.vstack([w, np.tile(np.eye(len(s.OR))[s.OR.index('pelvis')], (len(R), 1))])
            ob = s._mesh('人台', v, f, w); ob.modifiers.new('C', 'COLLISION'); ob.collision.thickness_outer = .003; ob.collision.cloth_friction = 12; ob.collision.damping = .6; s.col[key] = ob
        for p, o in s.col.items(): o.collision.use = p == key
    def drape(s, v, f, w, pin, grow=.08, pad=0.0, ang=1.12, bend=.25, mass=.25, stiff=12, gap=.005, frames=62, selfc=False, hip=0):
        """v 裁好的衣片（T 姿势），pin 每点钉住的程度，grow 布料比起始形状大多少。返回换算回 T 姿势的位置"""
        key = hashlib.md5(b''.join(np.asarray(x, 'f8').round(6).tobytes() for x in (v, np.array([y for q in f for y in q]), pin)) + repr((grow, pad, ang, bend, mass, stiff, gap, frames, selfc, hip, 7)).encode()).hexdigest(); fn = s.cache and os.path.join(s.cache, key + '.npy')
        if fn and os.path.exists(fn): return np.load(fn)
        s.arm.animation_data_clear(); s._pose(ang); s.body(pad, hip); ob = s._mesh('布', v, f, w); g = ob.vertex_groups.new(name='钉'); [g.add([i], float(x), 'REPLACE') for i, x in enumerate(pin) if x > 0]
        m = ob.modifiers.new('布', 'CLOTH'); c = m.settings; c.quality = 7; c.mass = mass; c.tension_stiffness = c.compression_stiffness = stiff; c.shear_stiffness = stiff * .4; c.bending_stiffness = bend; c.tension_damping = c.compression_damping = 8; c.shear_damping = 5; c.bending_damping = .8; c.air_damping = 2.0
        c.vertex_group_mass = '钉'; c.pin_stiffness = 1; c.shrink_min = -grow; k = m.collision_settings; k.use_collision = True; k.distance_min = gap; k.collision_quality = 3; k.friction = 8; k.use_self_collision = selfc; k.self_distance_min = .004; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
        for t in range(1, frames + 1): SC.frame_set(t); (bpy.context.evaluated_depsgraph_get())
        e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); o = np.array([p.co for p in e.data.vertices]); assert len(o) == len(v) and np.isfinite(o).all()
        B = np.array([np.array(s.arm.pose.bones[b].matrix @ s.arm.pose.bones[b].bone.matrix_local.inverted()) for b in s.OR]); M = np.einsum('vb,bij->vij', w / w.sum(1, keepdims=True), B); r = np.linalg.solve(M[:, :3, :3], (o - M[:, :3, 3])[..., None])[..., 0]
        bpy.data.objects.remove(ob); SC.frame_set(1); s.posed = o
        if fn: os.makedirs(s.cache, exist_ok=True); np.save(fn, r)
        return r
    def close(s):
        s.arm.animation_data_clear()
        for pb in s.arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0)
        for o in s.col.values(): bpy.data.objects.remove(o)
        s.col = {}; bpy.context.view_layer.update()
