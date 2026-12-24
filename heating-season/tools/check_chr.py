import bpy,sys,math,os
from mathutils import Vector
names=['man','woman','nurse','crawl','father','boss']
for n in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'assets_raw/chr/d/{n}.glb')
    ms=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>100]
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
    pts=[o.matrix_world@v.co for o in ms for v in o.data.vertices]
    lo=[min(p[i] for p in pts) for i in range(3)];hi=[max(p[i] for p in pts) for i in range(3)]
    print('##',n,[round(b-a,2) for a,b in zip(lo,hi)],'z0',round(lo[2],2),'bones',len(arm[0].data.bones) if arm else 0)
    if n=='man': print([b.name for b in arm[0].data.bones])
    c=Vector([(a+b)/2 for a,b in zip(lo,hi)]);H=hi[2]-lo[2]
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True
    S.render.resolution_x=700;S.render.resolution_y=800
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.12,.14,.17,1)
    for (x,y,z,e) in((-2,-3,3,160),(3,-1,2,60),(0,3,3,120)):
        l=bpy.data.lights.new('l','AREA');l.energy=e*H*H/3;l.size=1;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=c+Vector((x,y,z))*H/1.8;o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler()
    cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;cd.type='ORTHO';cd.ortho_scale=max(H,hi[0]-lo[0])*1.1
    for k,d in enumerate([(0.35,-3,0.3),(0.3,3,0.3)]):
        co.location=c+Vector(d)*H;co.rotation_euler=(c-co.location).to_track_quat('-Z','Y').to_euler()
        S.render.filepath=os.path.abspath(f'shots/chr_{n}_{k}.png');bpy.ops.render.render(write_still=True)
