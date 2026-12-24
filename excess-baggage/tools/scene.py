# blender: 头像与主视觉。 scene.py port|key|keyp
import bpy,sys,math,numpy as np,mathutils,json
B='/home/claude/bag/';mode=sys.argv[1];V=mathutils.Vector
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=6;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;BG=W.node_tree.nodes['Background']
M={}
def mat(n,col=(.5,.5,.5),rough=.6,metal=0,tex=None,em=0,coat=0,rep=None,bump=None):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat
    if em:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=em
    if tex:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(B+tex)
        if rep:
            c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(rep,rep,rep);t.links.new(c.outputs['Object'],mp.inputs['Vector']);t.links.new(mp.outputs[0],i.inputs['Vector']);i.projection='BOX';i.projection_blend=.2
            mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;mx.inputs[6].default_value=(*col,1);t.links.new(i.outputs[0],mx.inputs[7]);t.links.new(mx.outputs[2],b.inputs['Base Color'])
            bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;bp.inputs['Distance'].default_value=.02;t.links.new(i.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
        else:t.links.new(i.outputs[0],b.inputs['Base Color'])
    M[n]=m;return m
def npz(f,t,loc=(0,0,0),rot=(0,0,0),s=1):
    d=np.load(f'{B}out/obj/{f}.npz');v=d['v'];v=np.c_[v[:,0],-v[:,2],v[:,1]];n=np.c_[d['n'][:,0],-d['n'][:,2],d['n'][:,1]]
    me=bpy.data.meshes.new(f);me.from_pydata(v.tolist(),[],d['f'].tolist());uv=me.uv_layers.new();u=d['u'][d['f'].ravel()].copy();u[:,1]=u[:,1];uv.data.foreach_set('uv',np.c_[u[:,0],u[:,1]].astype('f4').ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.normals_split_custom_set_from_vertices(n.tolist())
    me.materials.append(mat('t_'+t,tex=f'out/raw/{t}.png',rough=.48,coat=.15));o=bpy.data.objects.new(f,me);S.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];o.scale=(s,)*3;return o
def box(sz,loc,m,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=[math.radians(a) for a in rot]);o=bpy.context.object;o.scale=sz;bpy.ops.object.transform_apply(scale=True,location=False,rotation=False)
    if bev:k=o.modifiers.new('b','BEVEL');k.width=bev;k.segments=4;k.limit_method='NONE';[setattr(p,'use_smooth',True) for p in o.data.polygons]
    o.data.materials.append(m);return o
def light(k,loc,e,col,size,at=(0,0,0)):
    l=bpy.data.lights.new('l',k);l.energy=e;l.color=col
    if k=='AREA':l.size=size
    elif k!='SUN':l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(at)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,at,lens,w,h):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(at)-V(loc)).to_track_quat('-Z','Y').to_euler();S.camera=o;S.render.resolution_x=w;S.render.resolution_y=h;return c
CH=dict(bear='c1',raccoon='c1',panda='c2',croc='c2',fox='c3',hen='c3',penguin='c4',owl='c4',badger='c5',walrus='c5')
if mode=='port':
    BG.inputs[0].default_value=(.35,.32,.3,1);BG.inputs[1].default_value=1.2;S.cycles.samples=40;S.render.film_transparent=True
    light('AREA',(-1.4,-2,1.4),190,(1,.88,.72),1.2,(0,0,.2));light('AREA',(1.8,-.6,.6),80,(.55,.78,1),.8,(0,0,.2));light('AREA',(.4,1.6,1.2),80,(1,.75,.5),.8,(0,0,.3))
    Z=dict(bear=.2,raccoon=.17,panda=.18,croc=.2,fox=.2,hen=.22,penguin=.16,owl=.14,badger=.18,walrus=.2)
    for c,t in CH.items():
        o=npz('ch_'+c,t,rot=(0,0,-14));cam((0,-4,Z[c]+.1),(0,0,Z[c]),190,320,320);S.render.filepath=B+f'out/render/p_{c}.png';bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o)
        # 全身
    S.cycles.samples=32
    for c,t in CH.items():
        o=npz('ch_'+c,t,rot=(0,0,-10));cam((0,-5,.35),(0,0,-.01),128,420,520);S.render.filepath=B+f'out/render/f_{c}.png';bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o)
else:
    P=mode=='keyp';S.cycles.samples=56;BG.inputs[0].default_value=(.1,.14,.25,1);BG.inputs[1].default_value=.5
    wood=mat('wood',(1,1,1),.42,tex='www/a/walnut.webp',rep=.5,coat=.3);green=mat('green',(.05,.22,.18),.85);brass=mat('brass',(.85,.58,.24),.25,1);carpet=mat('carpet',(.32,.05,.05),.95);cream=mat('cream',(.85,.74,.52),.7)
    leather=mat('leather',(.42,.17,.06),.45,tex='www/a/leather.webp',rep=1.2,coat=.2);lining=mat('lining',(.5,.12,.1),.9,tex='www/a/lining.webp',rep=1.6)
    box((12,12,.1),(0,-2,-.05),carpet,bev=0);box((12,.2,1.15),(0,2.6,.55),wood,bev=.01);box((12,.12,.06),(0,2.48,1.14),brass,bev=.02);box((12,.2,3),(0,2.68,3.3),mat('wall',(.09,.2,.17),.8),bev=0)
    for x in(-3.1,0,3.1):
        # 窗：夜空、月亮、远山
        box((2.3,.12,1.75),(x,2.52,2.15),wood,bev=.05);box((2.05,.14,1.5),(x,2.5,2.15),brass,bev=.05);sk=mat('sky',(.022,.05,.13),1,em=1);box((1.95,.16,1.4),(x,2.49,2.15),sk,bev=.03)
        r=np.random.RandomState(int(x*7+50))
        for k in range(26):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=6,ring_count=4,radius=r.uniform(.004,.011),location=(x+r.uniform(-.9,.9),2.4,2.15+r.uniform(-.2,.62)));bpy.context.object.data.materials.append(mat('st',(1,.93,.75),em=9))
        for k in range(5):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(x-.9+k*.45,2.42,1.38+.0));o=bpy.context.object;o.scale=(.42,.012,r.uniform(.22,.45));o.data.materials.append(mat('hill',(.012,.03,.07),1))
        for s in(-1,1):
            for k in range(4):box((.09,.09,1.75),(x+s*(1.12-.0+k*.075),2.38-.03*(k%2),2.1),mat('cur',(.42,.05,.05),.9),bev=.04)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.2,location=(.45,2.41,2.55));bpy.context.object.scale=(1,.06,1);bpy.context.object.data.materials.append(mat('moon',(1,.93,.74),em=5))
    box((12,.7,.05),(0,2.25,3.35),brass,bev=.01)
    for x in(-1.55,1.55):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(x,2.3,2.75));bpy.context.object.data.materials.append(mat('lamp',(1,.66,.3),em=16));light('POINT',(x,2.05,2.7),60,(1,.62,.3),.15)
    # 打开的行李箱
    def suitcase(x,y,s,rot):
        G=[]
        def b(sz,l,m,bev=.03,r=(0,0,0)):o=box([a*s for a in sz],[0,0,0],m,r,bev*s);o.location=(l[0]*s,l[1]*s,l[2]*s);G.append(o)
        b((2.6,1.5,.08),(0,0,.04),leather)
        for a in(-1,1):b((2.6,.1,.55),(0,a*.72,.28),leather);b((.1,1.5,.55),(a*1.27,0,.28),leather)
        b((2.42,1.36,.02),(0,0,.1),lining)
        for a in(-1,1):
            for c in(-1,1):b((.2,.2,.18),(a*1.24,c*.69,.1),brass,.05);b((.17,.17,.12),(a*1.25,c*.7,.5),brass,.05)
        b((2.6,.1,1.02),(0,.94,.98),leather,.05,(-24,0,0));b((2.36,.04,.86),(0,.87,.97),lining,.02,(-24,0,0));b((.5,.07,.09),(0,-.84,.32),mat('dl',(.12,.05,.02),.5),.04)
        for a in(-.75,.75):b((.16,.05,.2),(a,-.78,.42),brass,.02)
        e=bpy.data.objects.new('e',None);S.collection.objects.link(e)
        for o in G:o.parent=e
        e.location=(x,y,0);e.rotation_euler=(0,0,math.radians(rot));return e
    sy=-.95;suitcase(0,sy,.9 if not P else .8,0)
    k=.9 if not P else .8
    for f,x,y,z,s,r in(('a4',-.85,-.1,.5,.95,(30,20,30)),('e3',-.35,.12,.72,.85,(0,-8,170)),('g0',.32,.1,.68,.75,(0,0,0)),('b0',.05,-.35,.52,.6,(0,0,40)),('k2',.88,.05,.75,.95,(10,-30,-30)),('l0',-.45,-.42,.45,.7,(20,0,30)),('f3',1.02,-.3,.62,.7,(20,30,20)),('i0',.5,-.45,.42,.33,(20,30,20)),('n1',-1.0,.35,.8,.75,(0,-12,10)),('m1',.62,.4,1.0,.85,(0,18,-90)),('b2',.25,-.5,.42,.4,(0,60,20)),('j0',-.05,.38,.95,.55,(0,0,20)),('e1',-.72,-.45,.55,.6,(-40,0,20))):
        d=np.load(f'{B}out/obj/{f}.npz')['v'];m=np.ptp(d,axis=0).max();npz(f,f[0],(x*k,sy+y*k,z*k*.92),r,s/m*.78*k)
    L=[('walrus',0,1.25,2.3,0),('badger',-1.12,1.15,1.98,8),('owl',1.12,1.15,1.95,-8),('croc',-2.2,.7,1.8,18),('fox',2.15,.7,1.78,-18),('panda',-1.72,-.15,1.28,22),('hen',1.8,-.15,1.3,-22),('bear',-2.75,-.1,1.52,28),('raccoon',2.75,-.1,1.36,-28),('penguin',-2.15,-1.1,1.0,30)]
    if P:L=[('walrus',0,1.5,2.1,0),('badger',-1.15,1.35,1.7,8),('owl',1.15,1.35,1.7,-8),('croc',-1.7,.75,1.75,20),('fox',1.7,.75,1.75,-20),('panda',-.72,.55,1.28,10),('hen',.75,.55,1.28,-10),('bear',-1.62,-.35,1.42,28),('raccoon',1.62,-.35,1.3,-28),('penguin',-1.35,-1.35,.95,24)]
    for c,x,y,h,r in L:npz('ch_'+c,CH[c],(x,y,h/2),(0,0,r),h)
    for f,x,y,s,r in(('g5',1.95,-1.45,.5,0),('a5',1.45,-1.75,.34,-20),('k0',2.6,-1.35,.45,20),('i1',-1.5,-1.75,.5,20),('f4',.0,-2.0,.5,0)) if not P else (('g5',1.35,-1.55,.42,0),('a5',.85,-1.75,.32,-20)):
        d=np.load(f'{B}out/obj/{f}.npz')['v'];m=np.ptp(d,axis=0);npz(f,f[0],(x,y,m[1]/m.max()*s/2),(0,0,r),s/m.max())
    light('AREA',(-3,-5,4.2),420,(1,.8,.56),2.5,(0,0,.8));light('AREA',(4,-3.5,2.6),150,(.55,.72,1),2,(0,0,.8));light('AREA',(0,.4,4.6),190,(1,.72,.42),3,(0,0,.5));light('POINT',(0,sy,.95),18,(1,.7,.35),.2)
    c=cam((0,-8.1,2.2),(0,0,1.32),42,1920,1080) if not P else cam((0,-9.6,2.5),(0,0,1.75),58,1000,1500)
    c.dof.use_dof=True;c.dof.focus_distance=7.6 if not P else 9.4;c.dof.aperture_fstop=1.6
    if len(sys.argv)>2:S.render.resolution_percentage=int(sys.argv[2]);S.cycles.samples=16
    S.render.filepath=B+f'out/render/{mode}.png';bpy.ops.render.render(write_still=True)
