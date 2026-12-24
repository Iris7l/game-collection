import bpy,glob,os,math,sys,numpy as np
from mathutils import Matrix,Vector
# name, folder, frame, yaw deg, target size (axis,metres), tri budget, saturation, value, texture px, lift
L=[('x_tent','tent_39',1,0,'h',2.2,3200,.8,.95,512),('x_cart','cart_28',1,0,'l',3.6,2600,.7,1.05,512),('x_well','well_24',1,0,'h',2.9,3800,.62,.92,512),('x_anchor','anchor_21',1,0,'h',2.1,1100,.9,1.1,256),
('x_duck','duck_27',12,0,'l',.52,1300,.85,.95,256),('x_koi','fish_26',12,-90,'l',.62,522,.8,.9,256),('x_crow','crow_23',1,0,'l',.5,700,1,1.2,128),('x_gull','gull_1',1,-90,'w',1.25,410,.9,1,256),('x_raven','crow_14',12,0,'w',1.05,626,1,1.6,0),
('x_fly','butterfly_0',1,0,'w',.13,420,.95,1,128),('x_crab','crab_0',1,0,'w',.26,624,.75,.95,0),('x_frog','frog_4',1,0,'l',.16,420,.55,.75,128),('x_rib','bones_14',1,0,'h',.62,900,.5,.92,128),('x_skull','bones_10',1,0,'h',.24,336,.5,1.15,0)]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
for n,d,fr,yaw,ax,sz,tb,sat,val,px in L:
    before=set(bpy.data.objects);bi=set(bpy.data.images)
    f=(glob.glob(f'new/raw/{d}/**/*.glb',recursive=True)+glob.glob(f'new/raw/{d}/**/*.gltf',recursive=True))[0];bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));S.frame_set(fr);dg=bpy.context.evaluated_depsgraph_get()
    new=[o for o in bpy.data.objects if o not in before];ms=[o for o in new if o.type=='MESH' and 'Icosphere' not in o.name];out=[]
    for o in ms:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);me.transform(o.matrix_world);q=bpy.data.objects.new(n+'_p',me);S.collection.objects.link(q);out.append(q)
    for o in new:bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for q in out:
        q.select_set(True)
        while len(q.data.uv_layers)>1:q.data.uv_layers.remove(q.data.uv_layers[-1])
        if q.data.uv_layers:q.data.uv_layers[0].name='UVMap'
    bpy.context.view_layer.objects.active=out[0]
    if len(out)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=n;m=o.data;m.name=n;m.transform(Matrix.Rotation(math.radians(yaw),4,'Z'))
    m.calc_loop_triangles();tri=len(m.loop_triangles)
    if tri>tb*1.05:
        w=o.modifiers.new('w','WELD');w.merge_threshold=max(o.dimensions)*1e-4;r=o.modifiers.new('d','DECIMATE');r.ratio=tb/tri;bpy.ops.object.convert(target='MESH');m=o.data
    v=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',v);v=v.reshape(-1,3);lo,hi=v.min(0),v.max(0);e=hi-lo;k=sz/{'h':e[2],'l':e[1],'w':e[0]}[ax];v-=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];v*=k;m.vertices.foreach_set('co',v.ravel())
    while m.color_attributes:m.color_attributes.remove(m.color_attributes[0])
    # reduce every material to a plain base colour, adjusted to the palette of the island
    def adj(a):
        g=a[...,:3]@np.array([.3,.59,.11]);c=(g[...,None]+(a[...,:3]-g[...,None])*sat)*val;return np.clip(c,0,1)
    for i,s in enumerate(o.material_slots):
        a=s.material;col=(1,1,1,1);im=None;alpha=False
        if a and a.use_nodes:
            b=next((x for x in a.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
            if b:
                col=tuple(b.inputs['Base Color'].default_value);alpha=b.inputs['Alpha'].is_linked;st=[l.from_node for l in b.inputs['Base Color'].links];seen=0
                while st and seen<20:
                    x=st.pop();seen+=1
                    if x.type=='TEX_IMAGE':im=x.image;break
                    st+=[l.from_node for q in x.inputs for l in q.links]
        nm=bpy.data.materials.new(f'{n}_{i}'+('_cut' if alpha else ''));nm.use_nodes=True;b=nm.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.9
        if im and px:
            W,H=im.size;z=np.empty(W*H*4,np.float32);im.pixels.foreach_get(z);z=z.reshape(H,W,4);z[...,:3]=adj(z);t=bpy.data.images.new(nm.name,W,H,alpha=True);t.pixels.foreach_set(z.ravel());t.scale(px,px);t.pack();x=nm.node_tree.nodes.new('ShaderNodeTexImage');x.image=t;nm.node_tree.links.new(x.outputs[0],b.inputs['Base Color'])
            if alpha:nm.node_tree.links.new(x.outputs[1],b.inputs['Alpha'])
        else:
            c=np.array(col[:3]);
            if im:
                W,H=im.size;z=np.empty(W*H*4,np.float32);im.pixels.foreach_get(z);t=bpy.data.images.new(nm.name,W,H);z=z.reshape(H,W,4);z[...,:3]=adj(z);t.pixels.foreach_set(z.ravel());t.pack();x=nm.node_tree.nodes.new('ShaderNodeTexImage');x.image=t;x.interpolation='Closest';nm.node_tree.links.new(x.outputs[0],b.inputs['Base Color'])
            else:b.inputs['Base Color'].default_value=(*adj(c[None])[0],1)
        s.material=nm
    m.calc_loop_triangles();print('PK',n,tri,'->',len(m.loop_triangles),'size',[round(float(x),2) for x in e*k],'mats',[(s.material.name) for s in o.material_slots])
os.makedirs('out',exist_ok=True);bpy.ops.export_scene.gltf(filepath='out/extra_raw.glb',export_format='GLB',export_apply=True,export_animations=False,export_normals=True)
# contact sheet: three-quarter and top views under one light
import bpy
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));l.data.energy=3.5;l.rotation_euler=(.7,.2,.9);S.collection.objects.link(l);w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.75,1);S.render.engine='CYCLES';S.cycles.samples=8;S.render.resolution_x=S.render.resolution_y=220;S.view_settings.view_transform='Standard';cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.clip_start=.001
O=[o for o in S.objects if o.type=='MESH']
for o in O:
    for q in O:q.hide_render=q is not o
    c=Vector((0,0,o.dimensions.z/2));r=o.dimensions.length/2
    for j,dr in enumerate((Vector((.8,-1,.6)),Vector((0,-.02,1)))):
        dr=dr.normalized();cam.location=c+dr*r*3;cam.rotation_euler=(-dr).to_track_quat('-Z','Y').to_euler();S.render.filepath=os.path.abspath(f'new/x_{o.name}_{j}.png');bpy.ops.render.render(write_still=True)
