# 给 Sketchfab 的 Forest Spirit 绑一套与 Universal Animation Library 同名的骨骼
import bpy,sys
from mathutils import Vector
src,out=sys.argv[1],sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src);bpy.context.view_layer.update()
o=[x for x in bpy.data.objects if x.type=='MESH' and len(x.data.vertices)>500][0]
m=o.matrix_world.copy();o.parent=None;o.data.transform(m);o.matrix_world.identity()
S=2.55/200.88;o.data.transform(__import__('mathutils').Matrix.Translation((0,0,96.8*S))@__import__('mathutils').Matrix.Scale(S,4))
for x in list(bpy.data.objects):
    if x is not o:bpy.data.objects.remove(x)
bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0005);bpy.ops.object.mode_set(mode='OBJECT')
d=o.modifiers.new('d','DECIMATE');d.ratio=.36;bpy.ops.object.modifier_apply(modifier='d')
P=lambda x,y,z:Vector((x*S,y*S,(z+96.8)*S))
B={'root':(None,P(-1,10,-96),P(-1,10,-86)),
'pelvis':('root',P(-1,13,-10),P(-1,13,2)),'spine_01':('pelvis',P(-1,13,2),P(-1,11,14)),'spine_02':('spine_01',P(-1,11,14),P(-1,8,27)),'spine_03':('spine_02',P(-1,8,27),P(-1,1,42)),
'neck_01':('spine_03',P(-1,1,42),P(-1,-20,69)),'Head':('neck_01',P(-1,-20,69),P(-1,-32,88)),
'clavicle_l':('spine_03',P(3,5,33),P(17,5,31)),'upperarm_l':('clavicle_l',P(17.5,5,30),P(27.5,4,1.5)),'lowerarm_l':('upperarm_l',P(27.5,4,1.5),P(28.5,-1,-24)),'hand_l':('lowerarm_l',P(28.5,-1,-24),P(28.5,-2,-38)),
'clavicle_r':('spine_03',P(-5,5,33),P(-18,5,31)),'upperarm_r':('clavicle_r',P(-18.5,5,30),P(-25.5,4,1.5)),'lowerarm_r':('upperarm_r',P(-25.5,4,1.5),P(-26,-1,-24)),'hand_r':('lowerarm_r',P(-26,-1,-24),P(-26,-2,-38)),
'thigh_l':('pelvis',P(9,13,-15),P(16.4,13,-50)),'calf_l':('thigh_l',P(16.4,13,-50),P(16.4,19,-80)),'foot_l':('calf_l',P(16.4,19,-80),P(16.4,11,-94)),
'thigh_r':('pelvis',P(-11,12,-15),P(-15.3,8,-50)),'calf_r':('thigh_r',P(-15.3,8,-50),P(-12.5,7,-80)),'foot_r':('calf_r',P(-12.5,7,-80),P(-12.5,-1,-94))}
a=bpy.data.armatures.new('rig');ao=bpy.data.objects.new('rig',a);bpy.context.scene.collection.objects.link(ao)
bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
for n,(p,h,t) in B.items():
    b=a.edit_bones.new(n);b.head,b.tail=h,t
    if p:b.parent=a.edit_bones[p]
    if n=='root':b.use_deform=False
bpy.ops.object.mode_set(mode='OBJECT')
o.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
G={g.name:g for g in o.vertex_groups}
def dist(p,a,b):
    ab=b-a;t=max(0,min(1,(p-a).dot(ab)/ab.length_squared));return (a+ab*t-p).length
bad=0
for v in o.data.vertices:
    z=v.co.z/S-96.8;ax=abs(v.co.x/S+1)
    tot=sum(g.weight for g in v.groups)
    if z>66 and (ax>16 or z>78):
        for g in G.values():g.remove([v.index])
        G['Head'].add([v.index],1,'REPLACE')
    elif tot<.2:
        bad+=1;n=min((k for k in B if k!='root'),key=lambda k:dist(v.co,B[k][1],B[k][2]));G[n].add([v.index],1,'REPLACE')
print('tris',len(o.data.polygons),'fallback verts',bad)
bpy.ops.object.shade_smooth()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False)
