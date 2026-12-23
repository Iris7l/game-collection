# 立绘：打光渲染半身像，再揉成手绘的笔触
import bpy,sys,math,numpy as np,cv2,json
from mathutils import Vector
C=json.loads(sys.argv[1]);W,H,SP=[int(v) for v in sys.argv[2].split(',')]
hexc=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))
for n,o in C.items():
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'out/prop/p_{n}.glb')
    ms=[q for q in bpy.data.objects if q.type=='MESH'];P=np.concatenate([np.array([(q.matrix_world@v.co)[:] for v in q.data.vertices]) for q in ms]);lo,hi=P.min(0),P.max(0);h=hi[2]-lo[2];c=(lo+hi)/2
    for q in ms:
        for m in q.data.materials:
            nt=m.node_tree;b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.55;b.inputs['Metallic'].default_value=0
            for l in list(nt.links):
                if l.to_node==b and l.to_socket.name in('Roughness','Metallic'):nt.links.remove(l)
            t=next((l.from_node for l in nt.links if l.to_node==b and l.to_socket.name=='Base Color'),None)
            # 亮而鲜艳的地方自己发光
            if t and o.get('em'):
                r=nt.nodes.new('ShaderNodeSeparateColor');r.mode='HSV';nt.links.new(t.outputs[0],r.inputs[0]);k=nt.nodes.new('ShaderNodeMath');k.operation='MULTIPLY';nt.links.new(r.outputs[1],k.inputs[0]);nt.links.new(r.outputs[2],k.inputs[1]);g=nt.nodes.new('ShaderNodeMapRange');g.inputs[1].default_value=o.get('th',.62);g.inputs[2].default_value=.95;g.inputs[4].default_value=o['em'];nt.links.new(k.outputs[0],g.inputs[0]);nt.links.new(t.outputs[0],b.inputs['Emission Color']);nt.links.new(g.outputs[0],b.inputs['Emission Strength'])
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SP;s.cycles.use_denoising=True;s.render.resolution_x=W;s.render.resolution_y=H;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.36,.46,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    z=lo[2]+h*o.get('z',.60);sp=h*o.get('s',.82);a=math.radians(o.get('a',-18));T=Vector((c[0],c[1]+o.get('x',0)*h,z));d=6*h
    bpy.ops.object.camera_add(location=T+Vector((d*math.cos(a),d*math.sin(a),h*.35)));cam=bpy.context.object;cam.rotation_euler=(T-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=36*d/(sp*max(W/H,1)) if W>=H else 36*d/sp;cam.data.sensor_width=36;cam.data.clip_end=100*h;s.camera=cam
    if H>W:cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36
    def L(v,e,col,sz):
        bpy.ops.object.light_add(type='AREA',location=T+Vector(v)*h);l=bpy.context.object;l.data.energy=e*h*h;l.data.color=col;l.data.size=sz*h;l.rotation_euler=(T-l.location).to_track_quat('-Z','Y').to_euler()
    L((1.5,-1.2,1.3),70,(1,.86,.68),.7);L((-1.1,1.3,.7),95,hexc(o['c']),.5);L((-1.2,-1.2,.9),70,hexc(o['c']),.5);L((.9,1.2,-.6),14,hexc(o['c']),1.)
    s.render.filepath=f'/tmp/port_{n}.png';s.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
    im=cv2.imread(f'/tmp/port_{n}.png',-1);A=im[...,3];r=im[...,:3]
    bg=np.full_like(r,30);r2=np.where(A[...,None]>0,r,bg).astype(np.uint8)
    # 各向异性的克制涂抹：油画感
    p=cv2.xphoto.oilPainting(r2,4,1) if hasattr(cv2,'xphoto') else cv2.edgePreservingFilter(r2,flags=1,sigma_s=9,sigma_r=.22)
    p=cv2.addWeighted(p,.75,r2,.25,0);bl=cv2.GaussianBlur(p,(0,0),2);p=cv2.addWeighted(p,1.55,bl,-.55,0)
    f=p.astype('f4')/255;f=np.clip(f*1.12,0,1);f=f*(1-.28)+(f*f*(3-2*f))*.28;y=f.mean(-1,keepdims=True);f=np.clip(y+(f-y)*1.12,0,1)
    q=np.dstack([f*(A[...,None]/255.),A/255.]).astype('f4');q=cv2.resize(q,(640,800),interpolation=cv2.INTER_AREA);q[...,:3]/=np.maximum(q[...,3:],1/255);cv2.imwrite(f'out/port/{n}.png',(np.clip(q,0,1)*255).astype(np.uint8));print(n,h)
