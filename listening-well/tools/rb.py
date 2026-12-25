# 房间烘焙：python rb.py 房间名 [分辨率] [采样]
import bpy,bmesh,sys,math,json,os,random,time
from mathutils import Vector,Matrix,noise
import numpy as np
D=4.0;RH=3.6;FL=.34
argv=sys.argv[1:]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(.10,.16,.27,1);b.inputs[1].default_value=.16
MATS={}
def texmat(n,scale=.5,tint=(1,1,1),bump=1,rough=.9,box=True,val=1,sat=1):
    k=('t',n,scale,tint,val,sat,box)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links
    p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=rough
    tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,)*3
    L.new(tc.outputs['Object' if box else 'UV'],mp.inputs[0])
    def im(f,cs):
        t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(f'pt/{n}/{f}.jpg'),check_existing=True);t.image.colorspace_settings.name=cs
        if box:t.projection='BOX';t.projection_blend=.3
        L.new(mp.outputs[0],t.inputs[0]);return t
    t=im('d','sRGB');hs=N.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=sat;hs.inputs['Value'].default_value=val;L.new(t.outputs[0],hs.inputs['Color'])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(hs.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*tint,1);L.new(mx.outputs[2],p.inputs['Base Color'])
    if os.path.exists(f'pt/{n}/h.jpg') and bump:
        h=im('h','Non-Color');b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.9*bump;b.inputs['Distance'].default_value=.05/scale*.5;L.new(h.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    MATS[k]=m;return m
def flat(c,rough=.8,emit=0,name='f'):
    k=('f',c,emit)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
    if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
    MATS[k]=m;return m
def imgmat(path,key):
    k=('i',path)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new(key);m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(path));nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=.95;MATS[k]=m;return m
def ob(name,verts,faces,mat,uv=None):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(mat)
    l=me.uv_layers.new(name='UVMap')
    if uv:
        for p in me.polygons:
            for li in p.loop_indices:l.data[li].uv=uv[me.loops[li].vertex_index]
    return o
def outline(w,n,seed,b=1.43,ex=5.0,inset=.36):
    """洞口轮廓，(x,z) 列表"""
    a=w/2-inset;cz=.32+b;pts=[]
    for i in range(n):
        t=2*math.pi*i/n;c,s=math.cos(t),math.sin(t);e=ex if s>0 else 16;r=(abs(c)**e+abs(s)**e)**(-1/e)
        # 沿矩形近似均匀采样
        x=c*r;z=s*r;d=noise.noise(Vector((x*a*.7+seed*9.1,z*1.3+seed,3.3)))*.16+noise.noise(Vector((x*a*2.3+seed,z*3+seed*3,7)))*.06
        k=1+ (d if z>-.8 else d*.3)/max(a,1)*1.0
        px=x*(a+(d if abs(x)>.9 else 0)*.8);pz=cz+z*(b+(d if z>.5 else 0));pz=max(pz,FL)
        pts.append((w/2+px,pz))
    return pts
def resamp(p,n):
    L=[0]
    for i in range(len(p)):
        q=p[(i+1)%len(p)];L.append(L[-1]+math.dist(p[i],q))
    out=[];j=0
    for i in range(n):
        d=L[-1]*i/n
        while L[j+1]<d:j+=1
        f=(d-L[j])/max(1e-6,L[j+1]-L[j]);a=p[j];b=p[(j+1)%len(p)];out.append((a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))
    return out
def cave(w,seed,wall='clay_plaster',wscale=.45,tint=(1.35,1.12,.88),floor='dirt_floor',ftint=(.8,.66,.5),val=1,depth=D,rough=1.0):
    n=int(72*w/4+60);P=resamp(outline(w,1200,seed),n);M=22;V=[];F=[];cx=w/2;cz=FL
    for j in range(M+1):
        t=j/M;y=t*depth
        for i,(x,z) in enumerate(P):
            k=1.0 if t<.55 else (1-((t-.55)/.45)**4*.16)
            X=cx+(x-cx)*(1-(1-k)*(1.2/ w*4));Z=FL+(z-FL)*k
            if j>1 and z>FL+.02:
                v=Vector((X*.8,y*.8,Z*.8+seed));d=noise.noise(v)*.14*rough+noise.noise(v*3.1)*.045*rough
                X+=d*(1 if x>cx else -1)*min(1,abs(x-cx)/(w/2)*1.2);Z+=d
            V.append((X,y,max(Z,FL)))
    for j in range(M):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n;F.append((a,b,b+n,a+n))
    # 后墙
    R=10;base=M*n;st=len(V);prev=[base+i for i in range(n)]
    for r in range(1,R):
        f=1-r/R;cur=[]
        for i in range(n):
            x,y,z=V[base+i];X=cx+(x-cx)*f;Z=1.7+(z-1.7)*f;d=noise.noise(Vector((X*.9,Z*.9,seed*2)))*.12+noise.noise(Vector((X*3,Z*3,seed)))*.03
            V.append((X,depth+.1*math.sin(f*3)+d*rough,Z));cur.append(len(V)-1)
        for i in range(n):F.append((prev[i],prev[(i+1)%n],cur[(i+1)%n],cur[i]))
        prev=cur
    V.append((cx,depth,1.7))
    for i in range(n):F.append((prev[i],prev[(i+1)%n],len(V)-1))
    light_fill(w);o=ob('shell',V,F,texmat(wall,wscale,tint,val=val*1.12,sat=.62));me=o.data;me.materials.append(texmat(floor,.5,ftint,val=1.0,sat=.7))
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    c=sum((f.normal.y*f.calc_area() for f in bm.faces if f.calc_center_median().y>depth-.2));
    if c>0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    for f in bm.faces:
        f.smooth=True
        if f.normal.z>.8 and f.calc_center_median().z<FL+.05:f.material_index=1
    bm.to_mesh(me);bm.free();return P
def light_fill(w):
    l=bpy.data.lights.new('fill','AREA');l.energy=26*w/4;l.color=(1,.84,.68);l.shape='RECTANGLE';l.size=w*.8;l.size_y=1.2;o=bpy.data.objects.new('fill',l);bpy.context.collection.objects.link(o);o.location=(w/2,-1.6,3.1);o.rotation_euler=(math.radians(62),0,0)
CACHE={}
def load(n,maxt=2600):
    if (n,maxt) in CACHE:return CACHE[(n,maxt)]
    key=(n,maxt);part=None
    if '#' in n:n,part=n.split('#');part=[int(i) for i in part.split(',')]
    pre=set(bpy.data.objects);f=f'ph/{n}/m.gltf'
    if not os.path.exists(f):f=f'ext/{n}.glb'
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));new=[o for o in bpy.data.objects if o not in pre];[bpy.data.objects.remove(o) for o in new if o.name.startswith('Icosphere')];new=[o for o in bpy.data.objects if o not in pre];ms=sorted([o for o in new if o.type=='MESH'],key=lambda o:o.name)
    if part is not None:
        keep=[ms[i] for i in part]
        for o in ms:
            if o not in keep:bpy.data.objects.remove(o);new.remove(o) if False else None
        new=[o for o in bpy.data.objects if o not in pre];ms=keep
    for o in new:
        if o.type!='MESH':continue
        mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
    for o in new:
        if o.type!='MESH':bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;bpy.ops.object.make_single_user(object=True,obdata=True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    me=o.data;me.uv_layers[0].name='UVMap'
    while len(me.uv_layers)>1:me.uv_layers.remove(me.uv_layers[-1])
    t=sum(len(p.vertices)-2 for p in me.polygons)
    if me.shape_keys:o.shape_key_clear()
    if t>maxt:
        m=o.modifiers.new('d','DECIMATE');m.ratio=maxt/t;bpy.ops.object.modifier_apply(modifier='d')
    for m in me.materials:
        if m and m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type=='BSDF_PRINCIPLED':
                    s=nd.inputs['Metallic']
                    for l in list(s.links):m.node_tree.links.remove(l)
                    s.default_value=0
    co=np.array([v.co for v in me.vertices]);lo,hi=co.min(0),co.max(0);me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    o['dim']=list((hi-lo).astype(float));o.hide_render=True;[c.objects.unlink(o) for c in list(o.users_collection)];CACHE[key]=o;return o
INST=[]
def P(n,x,y,z=0,r=0,s=1.0,h=None,w=None,rx=0,ry=0,maxt=2600,tint=None):
    b=load(n,maxt);o=b.copy();o.data=b.data.copy();bpy.context.collection.objects.link(o);o.hide_render=False;d=b['dim']
    if h:s=h/d[2]
    if w:s=w/d[0]
    o.scale=(s,)*3;o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(r));o.location=(x,y,FL+z)
    if tint:
        for i,m in enumerate(o.data.materials):
            m=m.copy();o.data.materials[i]=m;nt=m.node_tree;p=[q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'][0];l=p.inputs['Base Color'].links
            if l:
                f=l[0].from_socket;mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;nt.links.new(f,mx.inputs[6]);mx.inputs[7].default_value=(*tint,1);nt.links.new(mx.outputs[2],p.inputs['Base Color'])
    return o
def box(x,y,z,w,d,h,mat,bev=.02,r=0,rx=0,ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(w,d,h);o.location=(x,y,FL+z+h/2);o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(r));bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=2;bpy.ops.object.modifier_apply(modifier='b')
    o.data.materials.clear();o.data.materials.append(mat);o.data.uv_layers[0].name='UVMap';return o
def cyl(x,y,z,rad,h,mat,seg=20,r2=None,rx=0,ry=0,rz=0,bev=0):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=rad,radius2=rad if r2 is None else r2,depth=h);o=bpy.context.object;o.location=(x,y,FL+z+(h/2 if not rx and not ry else 0));o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz))
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=2;m.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b')
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    o.data.materials.clear();o.data.materials.append(mat);o.data.uv_layers[0].name='UVMap';return o
def blob(x,y,z,sx,sy,sz,mat,seed=0,amp=.15,sub=3,flat_bottom=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object
    for v in o.data.vertices:
        c=v.co;d=1+noise.noise(c*1.7+Vector((seed,seed*2,0)))*amp*2;v.co=Vector((c.x*d*sx,c.y*d*sy,max(c.z*d*sz,-.02 if flat_bottom else -9)))
    for p in o.data.polygons:p.use_smooth=True
    o.location=(x,y,FL+z);o.data.materials.clear();o.data.materials.append(mat)
    if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
    o.data.uv_layers[0].name='UVMap';return o
def lathe(x,y,z,prof,mat,seg=24):
    V=[];F=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,h in prof:V.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(seg):
        for j in range(n-1):a=i*n+j;b=((i+1)%seg)*n+j;F.append((a,b,b+1,a+1))
    o=ob('lathe',V,F,mat);o.location=(x,y,FL+z)
    for p in o.data.polygons:p.use_smooth=True
    return o
def cloth(x,y,z,w,d,mat,seed=0,amp=.05,h=.06,nx=26,ny=18,r=0,sag=0):
    V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny;X=(u-.5)*w;Y=(v-.5)*d;e=min(u,1-u,v,1-v)*8;Z=h*min(1,e)+noise.noise(Vector((X*3+seed,Y*3,seed)))*amp*min(1,e*1.5)-sag*math.sin(u*math.pi)
            V.append((X,Y,Z))
    for j in range(ny):
        for i in range(nx):a=j*(nx+1)+i;F.append((a,a+1,a+nx+2,a+nx+1))
    o=ob('cloth',V,F,mat);o.location=(x,y,FL+z);o.rotation_euler=(0,0,math.radians(r))
    for p in o.data.polygons:p.use_smooth=True
    return o
def panel(x,y,z,w,h,mat,r=0):
    o=ob('panel',[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[(0,1,2,3)],mat,uv=[(0,0),(1,0),(1,1),(0,1)]);o.location=(x,y,FL+z);o.rotation_euler=(0,0,math.radians(r));return o
META={}
def light(x,y,z,p=45,c=(1,.68,.38),r=.07,flame=1):
    l=bpy.data.lights.new('l','POINT');l.energy=p*2.1;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=(x,y,FL+z)
    META.setdefault('lamps',[]).append([round(x,2),round(FL+z,2),round(-y,2),flame])
def fabric(c1,c2=None,sc=9,rot=0):
    c2=c2 or tuple(v*.6 for v in c1);k=('fab',c1,c2,sc,rot)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new('fab');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(rot));L.new(tc.outputs['Object'],mp.inputs[0])
    w=N.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=sc*.3;w.inputs['Distortion'].default_value=.4;L.new(mp.outputs[0],w.inputs[0]);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1);r.color_ramp.elements[0].position=.55;r.color_ramp.elements[1].position=.7;L.new(w.outputs[1],r.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=60;b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.3;b.inputs['Distance'].default_value=.02;L.new(n.outputs[0],b.inputs['Height']);p=N['Principled BSDF'];L.new(b.outputs[0],p.inputs['Normal']);L.new(r.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.95;MATS[k]=m;return m
reset()
RED=(.42,.07,.045);BLUE=(.05,.16,.30);GREEN=(.07,.24,.19);OCH=(.55,.33,.10);CREAM=(.62,.52,.38);DARK=(.05,.04,.035)
WOOD=lambda v=1:texmat('wood_planks_dirt',.8,(1.15*v,.9*v,.68*v))
OLD=lambda v=1:texmat('weathered_planks',.8,(2.3*v,1.75*v,1.3*v))
CLAY=lambda v=1:texmat('clay_plaster',.7,(1.25*v,1.0*v,.78*v))
ROCK=lambda v=1:texmat('cliff_side',.35,(1.1*v,.9*v,.72*v))
IRON=flat((.06,.055,.05),.5);STRAW=flat((.62,.43,.16),.95,name='straw')
def bed(x,y,r=0,c1=RED,c2=CREAM,seed=0,w=.95,d=1.95,z=.42,frame=True):
    if frame:
        box(x,y,0,w,d,z-.06,OLD(.8),.03,r)
    cloth(x,y,z-.06,w*.98,d*.97,fabric(CREAM,(.5,.4,.28),3),seed,.015,.05,12,16,r)
    a=math.radians(r);f=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a))
    q=f(0,-.2);cloth(q[0],q[1],z-.02,w*1.04,d*.68,fabric(c1,c2),seed+3,.05,.07,18,18,r)
    q=f(0,d/2-.24);blob(q[0],q[1],z+.02,w*.33,.17,.11,fabric(CREAM,CREAM),seed,.08,3)
def sack(x,y,z=0,s=1,c=(.45,.34,.2),seed=0,lie=False):
    if lie:return blob(x,y,z+.12*s,.36*s,.24*s,.17*s,fabric(c,tuple(v*.8 for v in c),30),seed,.07,3,False)
    blob(x,y,z,.24*s,.22*s,.62*s,fabric(c,tuple(v*.8 for v in c),30),seed,.09,3);cyl(x,y,z+.58*s,.06*s,.13*s,fabric(c),10,r2=.10*s)
def shelf(x,y,z,w,d=.28,t=.05,m=None):
    box(x,y,z,w,d,t,m or OLD(),.01)
    for u in(-w*.38,w*.38):box(x+u,y+d*.2,z-.2,.05,.05,.2,m or OLD(),.005)
def rug(x,y,w,d,c1,c2,seed=0):cloth(x,y,.005,w,d,fabric(c1,c2,5),seed,.006,.012,16,10)
def scroll(x,z,w,h,mat,y=3.86):
    panel(x,y,z,w,h,mat);cyl(x,y-.01,z+h,.022,w+.12,OLD(.7),8,ry=90);cyl(x,y-.01,z,.022,w+.12,OLD(.7),8,ry=90)
def ember(x,y,z,w=.3,d=.12,flame=1.0):
    for i in range(3):cyl(x+(i-1)*w*.28,y,z+.05,.035,d*2,flat((.03,.02,.015)),8,rx=90,rz=i*23-20)
    box(x,y,z,w,d,.03,flat((1,.22,.03),emit=2.2),0)
    META.setdefault('fire',[]).append([round(x,2),round(FL+z,2),round(-y,2),flame])
def lamp(x,y,z,kind='hang',p=45,hang=None):
    """油灯：hang 吊灯 / table 桌灯 / wall 壁灯"""
    if kind=='hang':
        P('Lantern_01',x,y,z-.2,h=.42);cyl(x,y,z+.2,.008,2.9-z-.1 if 2.9-z>.2 else .1,flat((.05,.04,.03)),6);light(x,y,z-.02,p)
    elif kind=='table':P('vintage_oil_lamp',x,y,z,h=.42);light(x,y-.09,z+.34,p)
    elif kind=='diya':P('brass_diya_lantern',x,y,z,h=.2);light(x,y-.05,z+.24,p)
    elif kind=='candle':cyl(x,y,z,.03,.14,flat((.8,.72,.55)),10);light(x,y,z+.21,p)
def doorway(w,side,d0=.75,d1=1.95,h=2.0):
    """与邻室相通的木门框"""
    wd=texmat('weathered_planks',.8,(1.3,.95,.7));x=.42 if side<0 else w-.42
    for d in(d0,d1):box(x,d,0,.16,.14,h,wd,.015)
    box(x,(d0+d1)/2,h,.2,d1-d0+.4,.16,wd,.015);box(x+side*.05,(d0+d1)/2,0,.04,d1-d0,h,flat((.012,.010,.010)),0)
def finish(name,w,out,res=2048,spp=64,cull=-.25,resy=None):
    t0=time.time();sc=bpy.context.scene;bpy.ops.object.select_all(action='DESELECT');ms=[o for o in bpy.context.collection.objects if o.type=='MESH' and not o.hide_render]
    for o in ms:
        o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.make_single_user(object=True,obdata=True);
    # 对象坐标纹理改为世界坐标：先应用变换
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for o in ms:
        for l in list(o.data.uv_layers)[1:]:o.data.uv_layers.remove(l)
    bpy.ops.object.join();o=bpy.context.view_layer.objects.active;me=o.data
    bm=bmesh.new();bm.from_mesh(me);bad=[f for f in bm.faces if f.normal.y>-cull and f.calc_center_median().z>0]  # 朝里的面看不到
    bmesh.ops.delete(bm,geom=bad,context='FACES')
    bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);bm.free();tris=len(me.polygons)
    lm=me.uv_layers.new(name='lm');me.uv_layers.active=lm;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,area_weight=0,correct_aspect=True,scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=.0012,margin_method='FRACTION',shape_method='CONCAVE' if tris<30000 else 'AABB');bpy.ops.object.mode_set(mode='OBJECT')
    for u in me.uv_layers:u.active_render=(u.name=='UVMap')
    RY=resy or res;L=int(os.environ.get('LR','2'));t1=time.time()
    nds=[]
    for m in me.materials:
        nd=m.node_tree.nodes.new('ShaderNodeTexImage');m.node_tree.nodes.active=nd;nds.append(nd)
    sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=4;sc.cycles.sample_clamp_indirect=3;sc.cycles.use_adaptive_sampling=False;sc.cycles.use_fast_gi=False
    b=sc.render.bake;b.margin=8;b.use_clear=True
    def go(typ,W,H,sp,**k):
        im=bpy.data.images.new(typ,W,H,float_buffer=True)
        for nd in nds:nd.image=im
        for a,v in k.items():setattr(b,a,v)
        sc.cycles.samples=sp;bpy.ops.object.bake(type=typ);a=np.empty(W*H*4,dtype=np.float32);im.pixels.foreach_get(a);return a.reshape(H,W,4)[::-1,:,:3].astype(np.float16)
    col=go('DIFFUSE',res,RY,3,use_pass_direct=False,use_pass_indirect=False,use_pass_color=True)
    irr=go('DIFFUSE',res//L,RY//L,spp,use_pass_direct=True,use_pass_indirect=True,use_pass_color=False)
    em=go('EMIT',res//L,RY//L,2);t2=time.time()
    np.savez(f'{out}/{name}.npz',col=col,irr=irr,em=em)
    me.uv_layers.remove(me.uv_layers['UVMap']);me.materials.clear();m=bpy.data.materials.new('b');me.materials.append(m)
    for p in me.polygons:p.material_index=0
    o.name=name;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(f'{out}/{name}.glb'),use_selection=True,export_normals=False,export_materials='NONE',export_apply=True)
    META.update(w=w,tris=tris);json.dump(META,open(f'{out}/{name}.json','w'))
    print(f'## {name} tris={tris} prep={t1-t0:.0f}s bake={t2-t1:.0f}s')
def preview(name,w,path,rw=900):
    """渲染小样，看构图"""
    sc=bpy.context.scene;c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(w/2,-14,2.4);o.rotation_euler=(math.radians(88),0,0);c.lens=36*14/(w+.6);sc.camera=o
    sc.render.resolution_x=rw;sc.render.resolution_y=int(rw*4.2/(w+.6));sc.cycles.samples=int(os.environ.get('SP','24'));sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.6;sc.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True)
