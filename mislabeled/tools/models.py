import bpy, math, sys
from mathutils import Vector
import os; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','kit.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
PAL=dict(main=(.86,.55,.22),trim=(.95,.86,.68),accent=(.80,.20,.13),dark=(.09,.09,.13),light=(.97,.93,.84),metal=(.62,.60,.58),wood=(.55,.31,.16),card=(.76,.54,.33),tape=(.88,.74,.50),glass=(.6,.85,.9),glow=(1,.85,.4),leaf=(.20,.47,.28),brass=(.83,.60,.22),red=(.80,.16,.12),blue=(.12,.33,.55),white=(.98,.97,.94),eye=(.05,.05,.07),honey=(.95,.62,.08),paper=(.95,.91,.80),brick=(.62,.25,.17),pink=(.92,.55,.5))
M={}
def mat(n):
    if n not in M:
        m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); c=PAL[n]
        b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value={'metal':.35,'brass':.3,'glass':.1,'eye':.15,'honey':.15}.get(n,.7); b.inputs['Metallic'].default_value={'metal':.6,'brass':.8}.get(n,0)
        M[n]=m
    return M[n]
cur=[]
def fin(o,m,bev=.03,seg=3,smooth=True):
    o.data.materials.clear(); o.data.materials.append(mat(m))
    bpy.context.view_layer.objects.active=o
    for x in S.objects: x.select_set(x==o)
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(40); b.harden_normals=False
    if smooth: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    cur.append(o); return o
# 坐标：Blender Z 向上；物体底面在 z=0，格子 1x1，-Y 为正面
def box(x,y,z,sx,sy,sz,m,bev=.03,rot=(0,0,0),seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+sz/2),rotation=rot); o=bpy.context.object; o.scale=(sx,sy,sz); return fin(o,m,bev,seg)
def cyl(x,y,z,r,h,m,bev=.02,v=28,rot=(0,0,0),r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=(x,y,z+h/2),rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2,depth=h,location=(x,y,z+h/2),rotation=rot)
    return fin(bpy.context.object,m,bev)
def sph(x,y,z,r,m,sc=(1,1,1),v=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=v,ring_count=v//2,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale=sc; return fin(o,m,0)
def tor(x,y,z,R,r,m,rot=(0,0,0),a=36,b=14,sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=a,minor_segments=b,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=sc; return fin(o,m,0)
def poly(pts,depth,m,bev=.04,z=0,y=0,seg=3): # XZ 平面多边形，沿 Y 挤出
    me=bpy.data.meshes.new('p'); n=len(pts); vs=[(p[0],y-depth/2,p[1]+z) for p in pts]+[(p[0],y+depth/2,p[1]+z) for p in pts]
    fs=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('p',me); S.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    for x in S.objects: x.select_set(x==o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    return fin(o,m,bev,seg)
def tube(pts,r,m,res=8):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_endpoint_u=True; s.order_u=3; s.resolution_u=res; c.use_fill_caps=True
    o=bpy.data.objects.new('t',c); S.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    for x in S.objects: x.select_set(x==o)
    bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object,m,0)
allm=[]
def done(name):
    global cur
    for x in S.objects: x.select_set(x in cur)
    bpy.context.view_layer.objects.active=cur[0]
    for o in cur:
        bpy.context.view_layer.objects.active=o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.objects.active=cur[0]
    if len(cur)>1: bpy.ops.object.join()
    o=bpy.context.object; o.name=name; o.data.name=name; S.cursor.location=(0,0,0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    allm.append(o); o.hide_set(True); cur=[]; return o

# ───── 主角：会走路的空白货签 ─────
w=.30; poly([(-w,.0),(w,.0),(w+.015,.50),(.15,.73),(-.15,.73),(-w-.015,.50)],.27,'white',.085,z=.13,seg=6); done('hero_body')
tor(0,-.128,.715,.062,.021,'red',rot=(math.pi/2,0,0)); cyl(0,-.131,.70,.045,.012,'dark',0,rot=(math.pi/2,0,0)); cur[-1].location=(0,-.131,.715); done('hero_ring')
tube([(0,-.13,.72),(.0,-.17,.86),(.05,-.05,.98),(.17,.03,.95),(.27,.06,.83)],.022,'red'); tube([(0,-.13,.72),(-.03,-.10,.90),(-.10,.02,.99),(-.20,.07,.90)],.022,'light'); sph(.275,.062,.81,.036,'red',(1,1,1.5)); sph(-.21,.072,.885,.036,'light',(1,1,1.4)); done('hero_twine')
sph(0,0,0,.042,'eye',(1,.5,1.55)); sph(.014,-.019,.026,.011,'white'); done('hero_eye')
cyl(0,0,-.13,.045,.13,'dark',.01); box(0,-.035,-.155,.125,.18,.055,'dark',.025); done('hero_leg')
tube([(0,0,0),(.05,0,-.05),(.07,-.02,-.14)],.032,'white'); sph(.07,-.02,-.155,.048,'white'); done('hero_arm')
# ───── 物体 ─────
box(0,0,0,.84,.84,.70,'card',.05,seg=4); box(0,0,.694,.86,.17,.012,'tape',.004); box(0,-.424,.42,.17,.012,.27,'tape',.004); box(0,.424,.42,.17,.012,.27,'tape',.004); done('obj_parcel')
box(0,0,.04,.86,.78,.62,'accent',.09,seg=5); 
for sx in(-.27,.27): box(sx,0,.03,.09,.81,.645,'wood',.015)
box(0,-.40,.33,.86,.012,.03,'dark',.004); tube([(-.13,-.40,.42),(-.11,-.48,.45),(.11,-.48,.45),(.13,-.40,.42)],.022,'wood')
for sx in(-.27,.27): box(sx,-.41,.30,.07,.03,.09,'brass',.01)
done('obj_suitcase')
cyl(0,0,0,.40,.70,'blue',.03,40); 
for z in(.0,.22,.45,.66): tor(0,0,z+.02,.405,.022,'metal',a=40)
cyl(0,0,.68,.35,.03,'metal',.008,40); done('obj_drum')
box(0,0,0,.84,.80,.56,'trim',.03); box(0,0,.52,.88,.84,.18,'main',.035); box(0,-.41,.20,.26,.02,.16,'white',.006); cyl(0,-.42,.36,.045,.02,'dark',0,rot=(math.pi/2,0,0)); done('obj_filebox')
box(0,0,.05,.84,.80,.66,'metal',.06,seg=4); box(0,-.40,.14,.66,.04,.48,'dark',.03); cyl(.08,-.44,.34,.10,.05,'brass',.012,rot=(math.pi/2,0,0)); box(-.18,-.45,.30,.04,.05,.18,'brass',.01)
for x in(-.32,.32):
    for y in(-.28,.28): cyl(x,y,0,.06,.06,'dark',.01)
done('obj_safe')
def door(n,riv):
    box(-.40,0,0,.14,.26,1.12,'wood' if not riv else 'metal',.03); box(.40,0,0,.14,.26,1.12,'wood' if not riv else 'metal',.03); box(0,0,1.02,.98,.30,.20,'wood' if not riv else 'metal',.04)
    box(0,0,0,.70,.10,1.03,'glow',0); box(0,0,0,.94,.44,.05,'dark',.015)
    box(0,-.02,1.24,.76,.16,.27,'red',.045); 
    if riv:
        for x in(-.40,.40):
            for z in(.18,.55,.92): sph(x,-.135,z,.035,'brass',(1,.5,1),12)
    done(n)
door('door_rivet',True); door('door_paper',False)
box(.31,0,0,.62,.05,1.0,'red',.02); 
for z in(.14,.56): box(.31,-.03,z,.44,.02,.32,'accent',.012)
sph(.54,-.06,.5,.045,'brass'); done('door_leaf')
# ───── 地形 ─────
box(0,0,-.22,.985,.985,.22,'main',.035); done('floor')
box(0,0,-.75,1.0,1.0,.55,'dark',0); done('under')
box(0,0,-.10,.98,.98,.10,'wood',.02); 
for i in range(4): box(-.36+i*.24,0,-.02,.21,.94,.035,'tape',.012)
box(0,0,.01,.9,.07,.02,'accent',.008,rot=(0,0,math.pi/4)); box(0,0,.01,.9,.07,.02,'accent',.008,rot=(0,0,-math.pi/4)); done('trap')
box(0,0,-.22,.985,.985,.20,'dark',.03); done('plate_base'); cyl(0,0,-.03,.37,.10,'brass',.03,40); tor(0,0,.065,.29,.018,'dark',a=40); cyl(0,0,.06,.12,.02,'accent',.006); done('plate')
box(0,0,-.22,.985,.985,.20,'dark',.03); done('gate_base')
for x in(-.33,0,.33): cyl(x,0,-.05,.115,.80,'accent',.05,24); tor(x,0,.55,.117,.022,'white'); tor(x,0,.38,.117,.022,'white')
done('gate')
box(-.46,0,0,.08,.16,1.0,'wood',.02); box(.46,0,0,.08,.16,1.0,'wood',.02); box(0,0,.93,1.0,.16,.08,'wood',.02); box(0,0,0,1.0,.16,.06,'wood',.02); box(0,0,.05,.86,.03,.89,'paper',0)
for i in(-1,1): box(i*.15,0,.05,.018,.05,.89,'tape',0)
done('dry')
box(0,0,-.02,.94,.94,.80,'glass',.10,seg=4); box(.15,.1,.74,.42,.36,.16,'glass',.07,rot=(0,0,.4)); done('ice')
# ───── 墙（每个部门两三种） ─────
box(0,0,0,.94,.90,1.12,'main',.03)
for z in(.06,.41,.76): box(0,-.45,z,.82,.04,.31,'trim',.025); box(0,-.485,z+.17,.24,.03,.045,'brass',.01); box(0,-.475,z+.06,.20,.012,.07,'white',.003)
done('wall_cabinet')
box(-.46,0,0,.05,.8,1.3,'wood',.01); box(.46,0,0,.05,.8,1.3,'wood',.01); box(0,.38,0,.92,.04,1.3,'wood',.005)
for z in(0,.43,.86,1.27): box(0,0,z,.92,.8,.05,'wood',.01)
box(-.2,-.05,.05,.36,.5,.28,'card',.025); box(.2,0,.05,.3,.5,.34,'accent',.03); box(.05,-.02,.48,.5,.5,.24,'trim',.025); box(-.18,0,.91,.4,.5,.30,'main',.03); box(.24,-.05,.91,.28,.4,.2,'card',.02); done('wall_shelf')
box(0,0,0,.92,.9,.62,'card',.045); box(0,-.455,.36,.16,.012,.25,'tape',.003); box(-.06,.03,.62,.7,.68,.46,'accent',.04); box(-.06,.03,1.075,.72,.13,.012,'tape',.003); box(.05,-.02,1.08,.4,.42,.26,'trim',.035,rot=(0,0,.35)); done('wall_parcels')
box(0,0,0,.98,.94,1.02,'main',.02); 
for i in range(6): box(-.39+i*.156,-.46,.08,.07,.05,.86,'accent',.012); box(-.39+i*.156,.46,.08,.07,.05,.86,'accent',.012)
box(0,0,1.0,.99,.96,.05,'trim',.015); done('wall_container')
for x,y in((-.26,-.2),(.24,.18)): cyl(x,y,0,.17,.62,'dark',.04); cyl(x,y,.58,.22,.12,'accent',.045)
tube([(-.26,-.2,.5),(0,-.1,.30),(.24,.18,.5)],.045,'tape'); done('wall_bollard')
box(0,0,0,.94,.94,.36,'wood',.04); box(0,0,.33,.86,.86,.05,'dark',0)
for x,y,z,r in((-.2,-.18,.62,.27),(.22,-.12,.58,.25),(0,.2,.70,.31),(.02,-.02,.86,.24)): sph(x,y,z,r,'leaf',(1,1,.95),14)
done('wall_hedge')
box(0,0,0,.94,.94,.10,'wood',.03); box(0,0,1.02,.94,.94,.08,'wood',.03)
for i in range(5):
    t=-.40+i*.20
    for s in(-.40,.40): cyl(t,s,.08,.022,.96,'brass',0,10); cyl(s,t,.08,.022,.96,'brass',0,10)
sph(0,0,.36,.24,'pink',(1,1,1.05)); sph(.02,-.13,.66,.16,'pink'); sph(-.04,-.27,.70,.022,'eye'); sph(.09,-.27,.70,.022,'eye'); cyl(.02,-.31,.63,.05,.12,'honey',.01,rot=(math.pi/2,0,0),r2=.01); done('wall_cage')
box(0,0,0,.95,.95,1.0,'brick',.02)
for z in(.18,.42,.66,.88): box(0,0,z,.965,.965,.022,'trim',0)
cyl(0,-.49,.56,.17,.06,'brass',.015,rot=(math.pi/2,0,0)); cyl(0,-.525,.56,.13,.02,'white',0,rot=(math.pi/2,0,0)); box(.03,-.54,.56,.02,.012,.11,'red',0,rot=(0,.6,0)); cyl(.2,.2,1.0,.14,.42,'dark',.02); cyl(.2,.2,1.38,.18,.08,'metal',.02); done('wall_boiler')
cyl(0,0,.05,.42,.98,'metal',.05,40); tor(0,0,.10,.425,.03,'brass'); tor(0,0,.95,.425,.03,'brass'); sph(0,0,1.0,.40,'metal',(1,1,.45)); cyl(0,0,1.14,.07,.2,'accent',.02); tube([(.3,-.25,.2),(.48,-.3,.4),(.48,-.3,.8),(.3,-.2,.98)],.045,'accent'); done('wall_tank')
cyl(0,0,0,.44,.62,'white',.03,36); cyl(0,0,.10,.447,.36,'accent',0,36); tor(0,0,.62,.42,.03,'metal'); cyl(0,0,.60,.40,.03,'honey',.01); cyl(.1,.05,.6,.05,.75,'wood',.02,rot=(.25,.2,0)); tube([(-.3,-.30,.62),(-.32,-.34,.45),(-.31,-.335,.28)],.05,'honey'); done('wall_glue')
box(0,0,0,.96,.96,.16,'light',.03); box(0,0,1.14,.96,.96,.14,'light',.03); cyl(0,0,.14,.36,1.02,'white',.02,20)
for i in range(10): a=i*math.pi/5; cyl(.35*math.cos(a),.35*math.sin(a),.16,.045,.98,'light',0,8)
box(0,0,1.26,.7,.7,.06,'brass',.015); done('wall_column')
box(0,0,0,.96,.96,.86,'accent',.05,seg=4); box(0,0,.84,.99,.99,.09,'brass',.03); 
for x in(-.24,.24): cyl(x,-.49,.45,.05,.03,'brass',.01,rot=(math.pi/2,0,0))
sph(0,0,1.0,.17,'brass',(1,1,.7)); cyl(0,0,1.09,.03,.07,'brass',.008); done('wall_counter')
# ───── 标签特效附件 ─────
cyl(0,0,.0,.17,.05,'dark',.02); cyl(0,0,.04,.20,.18,'dark',.05,r2=.13); tor(0,0,.28,.075,.026,'metal',rot=(math.pi/2,0,0)); done('fx_weight')
R=.50
for i in range(8):
    a0=i*math.pi/4; pts=[(R*math.cos(a0+t*math.pi/4/6),R*math.sin(a0+t*math.pi/4/6),0) for t in range(7)]
    tube(pts,.115,'red' if i%2 else 'white',3)
done('fx_ring')
tube([(0,0,0),(0,0,-.10),(0,-.02,-.18)],.04,'dark'); box(0,-.05,-.21,.13,.21,.07,'accent',.03); done('fx_leg')
sph(0,0,0,.115,'white'); sph(0,-.085,0,.055,'eye',(1,.6,1)); sph(.025,-.115,.025,.014,'white'); done('fx_eye')
for x,y,l in((-.40,-.3,.36),(-.15,-.43,.50),(.12,-.43,.30),(.38,-.38,.44),(.43,.0,.34),(.42,.3,.5),(-.43,.05,.5),(-.42,.33,.3),(.1,.43,.4),(-.2,.43,.3)): tube([(x*.8,y*.8,.73),(x*1.02,y*1.02,.70),(x*1.05,y*1.05,.70-l)],.05,'honey'); sph(x*1.05,y*1.05,.68-l,.066,'honey',(1,1,1.2),14)
cyl(0,0,.68,.42,.06,'honey',.028,36); done('fx_honey')
cyl(0,0,0,.28,.08,'dark',.02,32); cyl(0,.0,.06,.30,.10,'blue',.03,32,r2=.36); cyl(0,0,.15,.36,.04,'blue',.02,32); box(0,-.27,.02,.34,.22,.025,'dark',.01); sph(0,-.31,.13,.06,'brass',(1,.4,1)); done('fx_cap')
# ───── 场景道具 ─────
cyl(0,0,0,.30,.08,'dark',.02); cyl(0,0,.05,.045,1.75,'metal',.01,14); box(0,-.03,1.72,.62,.34,.56,'main',.12,seg=6); cyl(0,-.21,1.86,.165,.03,'dark',.01,36,rot=(math.pi/2,0,0)); cur[-1].location=(0,-.205,1.90)
for r in(.13,.085,.04): tor(0,-.225,1.90,r,.012,'brass',rot=(math.pi/2,0,0))
box(0,-.03,2.25,.36,.22,.07,'brass',.025); done('registrar')
sph(0,0,0,.075,'white',(1,.45,1)); sph(0,-.026,0,.036,'eye',(1,.5,1)); done('reg_eye')
cyl(0,0,0,.24,.05,'dark',.02); cyl(0,0,.04,.028,1.5,'brass',0,10); cyl(0,0,1.42,.30,.28,'accent',.02,28,r2=.15); sph(0,0,1.42,.12,'glow'); done('prop_lamp')
cyl(0,0,0,.27,.34,'trim',.03,24,r2=.33); cyl(0,0,.31,.29,.03,'dark',0)
for i in range(9):
    a=i*2.4; q=.5+.09*(i%4); tube([(0,0,.3),(.12*math.cos(a),.12*math.sin(a),.3+q*.7),(.42*math.cos(a),.42*math.sin(a),.3+q)],.03,'leaf'); sph(.40*math.cos(a),.40*math.sin(a),.3+q,.13,'leaf',(1.1,.6,.35),12)
done('prop_plant')
box(0,0,0,.50,.36,.10,'wood',.03); cyl(0,0,.08,.055,.34,'wood',.02); sph(0,0,.48,.12,'accent',(1,1,.9)); done('prop_stamp')
for i,(r,m) in enumerate(((.03,'white'),(-.08,'trim'),(.12,'white'),(-.04,'paper'),(.06,'white'),(.2,'trim'))): box(0,0,i*.06,.62,.46,.055,m,.006,rot=(0,0,r))
done('prop_papers')
cyl(0,0,0,.26,.06,'wood',.02); tube([(-.0,.0,.05),(0,.05,.16)],.03,'brass'); tor(0,0,.48,.35,.022,'brass',rot=(math.pi/2,.4,0)); sph(0,0,.48,.30,'blue',v=32); sph(.05,-.10,.55,.235,'leaf',(1,.95,.7)); done('prop_globe')
cyl(0,0,0,.05,1.9,'dark',.01,16); cyl(0,-.02,1.9,.36,.12,'brass',.03,40,rot=(math.pi/2,0,0)); cyl(0,-.09,1.9,.30,.03,'white',0,40,rot=(math.pi/2,0,0)); cyl(0,0,0,.24,.08,'dark',.02)
cur[1].location.z=1.95; cur[2].location.z=1.95; box(0,-.115,1.95,.03,.015,.20,'dark',0); box(.06,-.115,1.945,.14,.015,.03,'red',0); done('prop_clock')
tube([(0,0,0),(0,0,1.2),(0,.0,1.8),(.0,.5,2.0),(0,1.2,2.0)],.13,'glass',12); 
for z in(.1,.9,1.6): tor(0,0,z,.14,.03,'brass')
done('prop_tube')
box(0,0,0,.94,.94,.10,'dark',.02)
for i in range(4): cyl(0,-.36+i*.24,.06,.085,.92,'metal',.01,16,rot=(0,math.pi/2,0)); cur[-1].location=(0,-.36+i*.24,.15)
box(-.48,0,.08,.06,.98,.16,'accent',.015); box(.48,0,.08,.06,.98,.16,'accent',.015); done('prop_conveyor')
cyl(0,0,0,.06,.95,'honey',.0,6); cyl(0,0,.95,.06,.14,'tape',0,6,r2=.015); cyl(0,0,-.09,.06,.10,'pink',.015); done('prop_pencil')
for x in S.objects: x.hide_set(False); x.select_set(True)
print('objects',len(allm),'tris',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in allm))
import os; os.makedirs(os.path.dirname(OUT),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_texcoords=False)
print(os.path.getsize(OUT)/1e6,'MB')
# 目录渲染，供检查
if '--sheet' in sys.argv:
    n=0; vis=[o for o in allm]
    for i,o in enumerate(vis): o.location=((i%11)*1.6,-(i//11)*2.6,0)
    for o in allm:
        if o.name in('hero_eye','hero_leg','hero_arm','fx_eye','reg_eye','fx_leg'): o.location.z=.4
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.85,.80,.70,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
    bpy.ops.mesh.primitive_plane_add(size=80,location=(8,-5,-.8)); bpy.context.object.data.materials.append(mat('paper'))
    l=bpy.data.lights.new('s','SUN'); l.energy=3; l.angle=.1; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(.7,.3,.5); S.collection.objects.link(lo)
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=18.5; co=bpy.data.objects.new('c',c); co.rotation_euler=(math.radians(52),0,0); co.location=(8,-5-16,13); S.collection.objects.link(co); S.camera=co
    S.render.engine='CYCLES'; S.cycles.samples=24; S.cycles.use_denoising=True; S.render.resolution_x=1800; S.render.resolution_y=1250; S.render.filepath='/tmp/sheet.png'; S.view_settings.view_transform='Standard'; bpy.ops.render.render(write_still=True)
