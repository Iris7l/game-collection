# 机关匣 · 部件与城砖建模（Blender/bpy）: 输出 assets/kit/kit.glb 与 assets/icons/*.png
import bpy,bmesh,math,sys,os,random
from mathutils import Vector as V,Matrix as M,Euler
from mathutils.bvhtree import BVHTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
random.seed(4)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
P=dict(wood='#b9773f',dwood='#7d4a2a',lwood='#dcab6b',brass='#dba540',copper='#c4713f',iron='#59626e',diron='#3a414b',steel='#a7b2bd',stone='#97a3b2',stone2='#7f8b9b',stone3='#aeb8c4',roof='#c8463b',roof2='#a83730',cream='#efdcb4',red='#c93f35',teal='#2c8c91',rope='#cfae78',black='#2a2b30',ember='#ff8a2a',white='#f1ece0',yellow='#eebc3f',glass='#7fd0e6',sand='#dbc08c',plaster='#eadfc8',green='#5f9a4a',blue='#3f6fb5')
WOOD,METAL,STONE,CLOTH,PAINT,GLOW=range(6)
# 坐标：Blender 内用 Godot 轴 (x,y=上,z=前为 -z)，导出前整体旋转
class K:
    def __init__(s,name): s.name=name; s.parts=[]
    def _fin(s,bm,col,kind,bev,seg,smooth):
        if bev: 
            ed=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.5]
            bmesh.ops.bevel(bm,geom=ed,offset=bev,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
        me=bpy.data.meshes.new('t'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        s.parts.append((me,lin(P[col]) if isinstance(col,str) else col,kind,smooth)); return s
    def _x(s,bm,p,r,sc=(1,1,1)):
        m=M.Translation(V(p))@Euler([math.radians(a) for a in r]).to_matrix().to_4x4()@M.Diagonal((*sc,1)); bm.transform(m)
    def box(s,p,z,col,kind=WOOD,r=(0,0,0),bev=.045,seg=1):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bm.transform(M.Diagonal((*z,1))); 
        if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(z)*.45),segments=seg,profile=.6,affect='EDGES')
        s._x(bm,p,r); return s._fin(bm,col,kind,0,1,False)
    def cyl(s,p,rad,h,col,kind=WOOD,r=(0,0,0),n=16,r2=None,bev=.03,seg=1): # 轴向 y
        bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=rad,radius2=rad if r2 is None else r2,depth=h); bm.transform(M.Rotation(-math.pi/2,4,'X'))
        if bev:
            bm.normal_update(); ed=[e for e in bm.edges if e.calc_face_angle(0)>.9]
            bmesh.ops.bevel(bm,geom=ed,offset=min(bev,h*.4,rad*.4),segments=seg,profile=.6,affect='EDGES')
        s._x(bm,p,r); return s._fin(bm,col,kind,0,1,True)
    def sph(s,p,rad,col,kind=WOOD,sc=(1,1,1),n=16,r=(0,0,0)):
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n*5//8,radius=rad); bm.transform(M.Rotation(-math.pi/2,4,'X')); s._x(bm,p,r,sc); return s._fin(bm,col,kind,0,1,True)
    def ring(s,p,R,t,col,kind=METAL,r=(0,0,0),n=20,h=None): # 环，轴 y；t 粗细
        bm=bmesh.new(); h=h or t; vs=[]
        for i in range(n):
            a=2*math.pi*i/n; c,q=math.cos(a),math.sin(a)
            vs.append([bm.verts.new(((R+dx)*c,dy,(R+dx)*q)) for dx,dy in((-t/2,-h/2),(t/2,-h/2),(t/2,h/2),(-t/2,h/2))])
        for i in range(n):
            A,B=vs[i],vs[(i+1)%n]
            for k in range(4): bm.faces.new((A[k],A[(k+1)%4],B[(k+1)%4],B[k]))
        s._x(bm,p,r); return s._fin(bm,col,kind,min(t,h)*.18,1,True)
    def poly(s,pts,depth,col,kind=WOOD,p=(0,0,0),r=(0,0,0),bev=.03): # xy 轮廓沿 z 挤出
        bm=bmesh.new(); f=[bm.verts.new((x,y,-depth/2)) for x,y in pts]; g=[bm.verts.new((x,y,depth/2)) for x,y in pts]; n=len(pts)
        bm.faces.new(f); bm.faces.new(g[::-1])
        for i in range(n): bm.faces.new((f[i],g[i],g[(i+1)%n],f[(i+1)%n]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.3],offset=bev,segments=1,affect='EDGES',clamp_overlap=True)
        s._x(bm,p,r); return s._fin(bm,col,kind,0,1,False)
    def gear(s,p,R,h,teeth,col='brass',r=(0,0,0),kind=METAL):
        pts=[]
        for i in range(teeth):
            for d,rr in((-.3,R*.8),(-.18,R),(.18,R),(.3,R*.8)):
                a=2*math.pi*(i+d)/teeth; pts.append((rr*math.cos(a),rr*math.sin(a)))
        R0=(M.Rotation(math.radians(r[2]),4,'Z')@M.Rotation(math.radians(r[1]),4,'Y')@M.Rotation(math.radians(r[0]),4,'X')@M.Rotation(math.pi/2,4,'X')).to_euler()
        return s.poly(pts,h,col,kind,p,[math.degrees(a) for a in R0],.012)
    def rivets(s,pts,rad=.045,col='brass',n=8):
        for p in pts: s.sph(p,rad,col,METAL,n=n)
        return s
    def build(s):
        obs=[]
        for me,col,kind,sm in s.parts:
            ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); uv=me.uv_layers.new(name='UV')
            for l in me.loops: ca.data[l.index].color=(*col,1); uv.data[l.index].uv=(kind/8+.0625,0)
            if sm:
                for f in me.polygons: f.use_smooth=True
                me.set_sharp_from_angle(angle=.7)
            else:
                for f in me.polygons: f.use_smooth=True
                me.set_sharp_from_angle(angle=1.0) 
            o=bpy.data.objects.new('t',me); S.collection.objects.link(o); obs.append(o)
            if not sm:
                w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=100
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active=obs[0]
        bpy.ops.object.convert(target='MESH'); 
        if len(obs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=s.name; o.data.name=s.name
        # 顶点 AO：半球射线
        me=o.data; bm=bmesh.new(); bm.from_mesh(me); bvh=BVHTree.FromBMesh(bm); bm.free()
        cn=[l.normal.copy() for l in me.corner_normals] if False else [V(x.vector) for x in me.corner_normals]
        rnd=[V((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized() for _ in range(40)]
        cache={}; uv=me.uv_layers[0].data
        for l in me.loops:
            n=cn[l.index]; co=me.vertices[l.vertex_index].co; k=(l.vertex_index,round(n.x,1),round(n.y,1),round(n.z,1))
            if k not in cache:
                h=0;t=0
                for d in rnd:
                    c=d.dot(n)
                    if c<0: d=-d; c=-c
                    t+=c; q=bvh.ray_cast(co+n*.012,d,.55)
                    if q[0] is not None: h+=c*(1-q[3]/.55)
                cache[k]=1-h/t
            uv[l.index].uv=(uv[l.index].uv.x,cache[k])
        return o
kit={}
def kk(n): k=K(n); kit[n]=k; return k
def frame(k,c='wood',c2='dwood',t=.16): # 立方框
    h=.5-t/2
    for a in(-h,h):
        for b in(-h,h):
            k.box((a,0,b),(t,1,t),c2); k.box((0,a,b),(1-2*t,t,t),c); k.box((a,b,0),(t,t,1-2*t),c)
    return k
def bolts(y=.5,d=.32,col='brass'): return [(a*d,y,b*d) for a in(-1,1) for b in(-1,1)]
# ---------- 机关部件（1 单位=1 格，底座朝 -y，前方 -z） ----------
k=kk('core'); k.box((0,0,0),(.9,.9,.9),'teal',PAINT,bev=.09,seg=2)
for a in(-1,1):
    k.box((a*.44,0,0),(.12,1,1),'brass',METAL,bev=.03) if False else None
for x in(-.43,.43):
    for z in(-.43,.43): k.box((x,0,z),(.15,1,.15),'brass',METAL,bev=.03)
    for y in(-.43,.43): k.box((x,y,0),(.15,.15,.75),'brass',METAL,bev=.03); k.box((0,y,x),(.75,.15,.15),'brass',METAL,bev=.03)
for s in(-1,1):
    k.gear((s*.47,0,0),.27,.07,10,'brass',(0,0,90)); k.sph((s*.51,0,0),.09,'red',PAINT)
k.cyl((0,0,-.46),.24,.08,'brass',METAL,(90,0,0)); k.cyl((0,0,-.49),.18,.06,'cream',PAINT,(90,0,0)); k.box((0,.05,-.525),(.03,.14,.02),'black',METAL,bev=0); k.box((.04,-.02,-.525),(.1,.03,.02),'red',PAINT,bev=0)
k.cyl((0,.58,0),.06,.3,'brass',METAL); k.poly([(-.3,-.1),(-.06,-.05),(.06,-.05),(.3,-.1),(.34,.06),(.24,.16),(.08,.07),(-.08,.07),(-.24,.16),(-.34,.06)],.07,'brass',METAL,(0,.76,0))
k=kk('wood'); k.box((0,0,0),(.98,.98,.98),'wood',bev=.06,seg=1)
for s in(-1,1): k.box((s*.33,0,0),(.2,1,1),'dwood',bev=.03)
k.rivets([(s*.33,y,z) for s in(-1,1) for y,z in((.5,.3),(.5,-.3),(-.5,.3),(-.5,-.3),(.3,.5),(-.3,.5),(.3,-.5),(-.3,-.5))],.04)
k=kk('beam'); k.box((0,1,0),(.62,2.98,.62),'lwood',bev=.06)
for y in(-.3,1,2.3): k.box((0,y,0),(.72,.2,.72),'iron',METAL,bev=.03)
k.rivets([(s*.36,y,0) for s in(-1,1) for y in(-.3,1,2.3)]+[(0,y,s*.36) for s in(-1,1) for y in(-.3,1,2.3)],.05)
k=kk('frame'); frame(k)
k.rivets([(a*.42,b*.42,c*.5) for a in(-1,1) for b in(-1,1) for c in(-1,1)],.045)
k=kk('plank'); 
for i in range(3): k.box((-.33+.33*i,-.38,0),(.31,.2,.98),['wood','lwood','wood'][i],bev=.03)
for z in(-.3,.3): k.box((0,-.26,z),(.98,.07,.14),'iron',METAL,bev=.02)
k.rivets([(x,-.22,z) for x in(-.33,0,.33) for z in(-.3,.3)],.035)
k=kk('iron'); k.box((0,0,0),(1,1,1),'iron',METAL,bev=.07,seg=1)
for s in(-1,1):
    k.box((0,0,s*.49),(.66,.66,.06),'diron',METAL,bev=.02); k.box((s*.49,0,0),(.06,.66,.66),'diron',METAL,bev=.02); k.box((0,s*.49,0),(.66,.06,.66),'diron',METAL,bev=.02)
k.rivets([(a*.41,b*.41,c*.5) for a in(-1,1) for b in(-1,1) for c in(-1,1)]+[(c*.5,a*.41,b*.41) for a in(-1,1) for b in(-1,1) for c in(-1,1)],.045,'steel')
k=kk('wedge'); k.poly([(-.49,-.49),(.49,-.49),(-.49,.49)],.98,'iron',METAL,(0,0,0),(0,-90,0),.04); k.poly([(-.4,-.38),(.3,-.42),(-.42,.3)],1.0,'red',PAINT,(0,0,0),(0,-90,0),.02)
k=kk('wheel_base'); k.cyl((0,-.42,0),.2,.16,'iron',METAL); k.cyl((0,-.2,0),.09,.4,'steel',METAL)
def wheel(n,R,w,sp,rim):
    k=kk(n); k.ring((0,0,0),R-.09,.18,'dwood',WOOD,h=w,n=24); k.ring((0,0,0),R-.005,.05,rim,METAL,h=w+.03,n=24)
    for i in range(sp): 
        a=180/sp*i; k.box((0,0,0),(2*R-.24,w*.5,.12),'wood',r=(0,a,0),bev=.02)
    k.cyl((0,0,0),R*.27,w+.12,'dwood',n=14); k.cyl((0,0,0),R*.17,w+.2,'brass',METAL,n=12)
wheel('wheel',.62,.34,4,'iron'); wheel('bigwheel',1.12,.44,5,'brass')
k=kk('caster'); k.cyl((0,-.4,0),.3,.2,'iron',METAL); k.cyl((0,-.28,0),.36,.12,'brass',METAL); k.sph((0,.02,0),.38,'steel',METAL,n=18)
k=kk('rotor_base'); k.cyl((0,-.36,0),.48,.26,'iron',METAL,n=20); k.rivets([(math.cos(a)*.38,-.22,math.sin(a)*.38) for a in[i*math.pi/3 for i in range(6)]],.05)
k=kk('rotor'); k.gear((0,-.13,0),.52,.14,12); k.cyl((0,.2,0),.38,.56,'teal',PAINT,n=18); k.cyl((0,.44,0),.44,.1,'brass',METAL,n=18)
k=kk('hinge_base'); k.box((0,-.38,0),(.94,.22,.94),'iron',METAL)
for s in(-1,1): k.poly([(-.22,-.3),(.22,-.3),(.17,.1),(0,.2),(-.17,.1)],.14,'iron',METAL,(s*.34,0,0),(0,90,0))
k.cyl((0,0,0),.12,.92,'brass',METAL,(0,0,90))
k=kk('hinge'); k.box((0,.2,0),(.48,.62,.4),'teal',PAINT); k.box((0,.44,0),(.9,.12,.9),'brass',METAL); k.cyl((0,0,0),.24,.5,'brass',METAL,(0,0,90))
k=kk('piston_base'); k.box((0,-.4,0),(.92,.18,.92),'iron',METAL); k.cyl((0,.05,0),.34,.8,'teal',PAINT,n=18); k.cyl((0,.42,0),.4,.12,'brass',METAL,n=18); k.cyl((0,-.25,0),.4,.12,'brass',METAL,n=18)
k=kk('piston'); k.cyl((0,-.1,0),.17,.95,'steel',METAL,n=14); k.box((0,.42,0),(.86,.16,.86),'brass',METAL)
k=kk('spring_base'); k.box((0,-.42,0),(.86,.16,.86),'iron',METAL); k.cyl((0,-.1,0),.15,.6,'steel',METAL,n=12)
k=kk('spring'); 
for i in range(5): k.ring((0,-.3+.15*i,0),.31,.07,'copper',METAL,(6,0,4),n=16)
k.box((0,.42,0),(.86,.16,.86),'brass',METAL)
k=kk('chain_base'); k.box((0,-.42,0),(.6,.16,.6),'iron',METAL); k.ring((0,-.22,0),.17,.09,'iron',METAL,(90,0,0),n=12)
k=kk('chain'); k.ring((0,.05,0),.2,.09,'steel',METAL,(90,90,0),n=12); k.ring((0,.3,0),.17,.09,'iron',METAL,(90,0,0),n=12); k.box((0,.45,0),(.5,.1,.5),'iron',METAL)
k=kk('decoupler_base'); k.box((0,-.28,0),(.96,.42,.96),'iron',METAL); k.box((0,-.05,0),(1,.08,1),'yellow',PAINT,bev=.02)
k=kk('decoupler'); k.box((0,.28,0),(.96,.42,.96),'red',PAINT); 
for a in range(4): k.box((0,.1,0),(1.02,.1,.16),'yellow',PAINT,(0,45*a,0) if a%2 else (0,90*(a//2),0),bev=.02) if a%2==0 else None
k=kk('prop_base'); k.cyl((0,-.36,0),.36,.28,'iron',METAL,n=16); k.cyl((0,-.08,0),.2,.4,'brass',METAL,n=14)
k=kk('prop'); k.cyl((0,.24,0),.17,.3,'red',PAINT,n=14,r2=.05)
for i in range(3):
    a=i*120; ra=math.radians(a); k.box((math.cos(ra)*.68,.2,-math.sin(ra)*.68),(1.15,.05,.3),'lwood',r=(20,a,0),bev=.02); k.box((math.cos(ra)*1.2,.2,-math.sin(ra)*1.2),(.12,.055,.31),'red',PAINT,(20,a,0),bev=.02)
k=kk('wing'); k.box((0,-.4,0),(.2,.2,.98),'dwood',bev=.03); 
for z in(-.38,0,.38): k.box((0,.5,z),(.07,1.9,.07),'dwood',bev=.02)
k.box((0,.55,0),(.05,1.86,.94),'cream',CLOTH,bev=.015); k.box((0,1.46,0),(.09,.1,.98),'red',PAINT,bev=.02)
k=kk('sail'); k.cyl((0,.95,0),.08,2.9,'dwood',n=10); k.cyl((0,-.42,0),.2,.16,'iron',METAL)
for y in(.3,2.25): k.cyl((0,y,0),.055,1.9,'dwood',WOOD,(0,0,90),n=8)
bm=bmesh.new(); n=8; g=[[bm.verts.new((-.9+1.8*i/n,.32+1.9*j/n,-.38*math.sin(math.pi*i/n)**.7*math.sin(math.pi*j/n)**.7-.05)) for i in range(n+1)] for j in range(n+1)]
for j in range(n):
    for i in range(n): bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
r=bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.03); k._fin(bm,'cream',CLOTH,0,1,True)
k.box((0,1.3,-.44),(.1,.7,.03),'red',CLOTH,bev=0); k.box((0,1.3,-.44),(.7,.1,.03),'red',CLOTH,bev=0)
k=kk('balloon'); k.sph((0,1.55,0),1.0,'red',CLOTH,(1,1.1,1),n=20); k.sph((0,1.55,0),1.012,'cream',CLOTH,(.5,1.09,1.0),n=20); k.sph((0,1.55,0),1.01,'red',CLOTH,(1,1.095,.52),n=20) if False else None
k.cyl((0,.42,0),.3,.2,'dwood',n=12,r2=.36)
for a in range(4): 
    x,z=math.cos(a*math.pi/2+.78)*.22,math.sin(a*math.pi/2+.78)*.22; k.cyl((x,0,z),.025,.8,'rope',CLOTH,n=6,bev=0)
k.box((0,-.42,0),(.6,.16,.6),'dwood')
k=kk('barrel'); 
for i in range(1): 
    k.cyl((0,-.25,0),.36,.5,'wood',n=14,r2=.46,bev=.02); k.cyl((0,.25,0),.46,.5,'wood',n=14,r2=.36,bev=.02)
for y in(-.3,.3): k.ring((0,y,0),.43,.05,'iron',METAL,n=14,h=.1)
k.ring((0,0,0),.465,.05,'brass',METAL,n=14,h=.12)
k=kk('rocket'); k.cyl((0,.35,0),.24,1.35,'red',PAINT,n=14); k.cyl((0,1.2,0),.27,.42,'yellow',PAINT,n=14,r2=.02); k.ring((0,.1,0),.245,.04,'yellow',PAINT,n=14,h=.12); k.ring((0,.7,0),.245,.04,'yellow',PAINT,n=14,h=.12); k.cyl((0,-.38,0),.2,.22,'iron',METAL,n=12,r2=.14)
for a in range(4): k.box((math.cos(a*math.pi/2)*.32,-.1,math.sin(a*math.pi/2)*.32),(.26,.5,.05),'teal',PAINT,(0,-90*a,0),bev=.015)
k=kk('cannon'); k.box((0,-.38,0),(.86,.22,.96),'dwood',bev=.05)
for s in(-1,1): k.poly([(-.42,-.28),(.42,-.28),(.3,.06),(.05,.16),(-.36,-.05)],.12,'wood',WOOD,(s*.36,0,0),(0,90,0))
k.cyl((0,.06,-.12),.25,1.2,'brass',METAL,(-90,0,0),n=16,r2=.19); k.ring((0,.06,-.72),.19,.11,'brass',METAL,(90,0,0),n=16,h=.14); k.cyl((0,.06,-.74),.13,.08,'black',METAL,(90,0,0),n=12); k.ring((0,.06,-.1),.24,.07,'copper',METAL,(90,0,0),n=16,h=.1); k.sph((0,.06,.5),.12,'brass',METAL); k.cyl((0,.06,.05),.07,.86,'iron',METAL,(0,0,90),n=10)
k=kk('repeater'); k.box((0,-.36,0),(.7,.26,.9),'dwood'); k.box((0,-.05,.05),(.24,.36,1.0),'wood'); k.box((0,.2,.1),(.3,.34,.42),'teal',PAINT)
k.poly([(-.62,.12),(-.3,-.06),(0,-.12),(.3,-.06),(.62,.12),(.6,.2),(.28,.06),(0,.0),(-.28,.06),(-.6,.2)],.1,'steel',METAL,(0,.0,-.4),(-90,0,0),.015); k.cyl((0,.0,-.2),.03,.95,'lwood',WOOD,(90,0,0),n=6,bev=0); k.cyl((0,.0,-.72),.07,.18,'steel',METAL,(-90,0,0),n=6,r2=.0,bev=0)
k=kk('bomb'); k.sph((0,0,0),.44,'black',METAL,n=18); k.cyl((0,.42,0),.15,.16,'brass',METAL,n=12); k.cyl((.04,.55,0),.035,.2,'rope',CLOTH,(0,0,-20),n=6,bev=0); k.sph((.08,.66,0),.06,'ember',GLOW,n=8); k.ring((0,0,0),.44,.05,'red',PAINT,n=18,h=.14); k.box((0,-.44,0),(.5,.1,.5),'iron',METAL)
k=kk('flamer'); k.box((0,-.36,0),(.8,.26,.8),'iron',METAL); k.cyl((0,-.02,.2),.28,.5,'copper',METAL,(90,0,0),n=16); k.cyl((0,-.02,-.22),.14,.5,'brass',METAL,(-90,0,0),n=12,r2=.22); k.cyl((0,-.02,-.47),.17,.04,'ember',GLOW,(90,0,0),n=12,bev=0); k.cyl((0,.28,.2),.07,.3,'brass',METAL,n=8); k.sph((0,.45,.2),.1,'red',PAINT,n=10)
k=kk('saw_base'); k.box((0,-.38,0),(.6,.22,.6),'iron',METAL); k.cyl((0,-.05,0),.12,.6,'steel',METAL)
k=kk('saw'); pts=[]
for i in range(18):
    a=2*math.pi*i/18; pts+=[(.82*math.cos(a),.82*math.sin(a)),(1.0*math.cos(a+.05),1.0*math.sin(a+.05))]
k.poly(pts,.07,'steel',METAL,(0,.1,0),(90,0,0),0); k.cyl((0,.1,0),.36,.13,'red',PAINT,n=18); k.cyl((0,.1,0),.14,.24,'brass',METAL,n=12)
k=kk('spike'); k.box((0,-.36,0),(.8,.28,.8),'iron',METAL); k.cyl((0,.0,0),.24,.5,'dwood',n=12); k.cyl((0,.78,0),.3,1.2,'steel',METAL,n=8,r2=.02,bev=.0); k.ring((0,.2,0),.27,.09,'brass',METAL,n=14,h=.1)
k=kk('weight'); k.box((0,0,0),(.94,.94,.94),'diron',METAL,bev=.2,seg=2); k.ring((0,0,0),.6,.12,'brass',METAL,n=20,h=.18)
for v in((0,1,0),(1,0,0),(-1,0,0),(0,0,1),(0,0,-1)):
    r=(0,0,0) if v[1] else ((0,0,-90*v[0]) if v[0] else (90*v[2],0,0)); k.cyl([c*.56 for c in v],.17,.3,'steel',METAL,r,n=8,r2=.03,bev=0)
k=kk('grabber'); k.box((0,-.36,0),(.8,.28,.8),'iron',METAL); k.cyl((0,-.05,0),.26,.4,'teal',PAINT,n=14)
for a in range(4):
    b=a*90; R0=M.Rotation(math.radians(b),4,'Y')
    for p,z,rr in((V((.34,.12,0)),(.34,.14,.16),35),(V((.47,.38,0)),(.13,.42,.16),0),(V((.38,.62,0)),(.13,.26,.14),40)):
        q=R0@p; e=(R0@M.Rotation(math.radians(rr),4,'Z')).to_euler(); k.box(q,z,'brass',METAL,[math.degrees(x) for x in e],bev=.025)
k=kk('gyro'); k.box((0,-.4,0),(.86,.18,.86),'iron',METAL); 
for r in((0,0,0),(90,0,0),(0,0,90)): k.ring((0,.06,0),.4,.05,'brass',METAL,r,n=20,h=.07)
k.gear((0,.06,0),.27,.12,14,'copper'); k.sph((0,.06,0),.13,'teal',PAINT,n=12); 
k=kk('bellows'); k.box((0,-.4,0),(.8,.18,.9),'dwood'); 
for i in range(4): k.box((0,.02,.36-.17*i),(.78-.06*(i%2)*2,.7-.12*(i%2),.12),'red' if i%2==0 else 'roof2',CLOTH,bev=.04)
k.box((0,.02,.46),(.84,.8,.1),'wood'); k.box((0,.02,-.26),(.7,.62,.1),'wood'); k.cyl((0,.02,-.42),.2,.3,'brass',METAL,(-90,0,0),n=12,r2=.12)
k=kk('ram'); k.box((0,-.3,0),(.9,.4,.9),'dwood',bev=.06); k.cyl((0,.35,0),.4,1.0,'wood',n=14); k.ring((0,.05,0),.41,.06,'iron',METAL,n=14,h=.12); k.cyl((0,.95,0),.44,.34,'iron',METAL,n=12,r2=.3,bev=.06); k.ring((0,.62,0),.41,.06,'brass',METAL,n=14,h=.12)
k=kk('trigger'); k.box((0,-.36,0),(.6,.28,.6),'iron',METAL); k.cyl((0,.2,0),.05,.9,'steel',METAL,n=8); k.cyl((0,.62,0),.26,.12,'red',PAINT,n=14); k.gear((0,-.18,0),.24,.08,10)
# ---------- 城砖 ----------
def stone(n,L,c,extra=None,H=1,W=1):
    k=kk(n); k.box(((L-1)/2,(H-1)/2,0),(L-.02,H-.02,W-.02),c,STONE,bev=.07); return k
k=stone('stone',1,'stone'); k.box((-.18,.2,.485),(.36,.2,.06),'stone3',STONE,bev=.03); k.box((.2,-.22,-.485),(.36,.2,.06),'stone3',STONE,bev=.03); k.box((.485,.12,-.15),(.06,.2,.36),'stone2',STONE,bev=.03)
k=stone('stoneb',1,'stone2'); k.box((.18,-.1,.485),(.4,.22,.06),'stone',STONE,bev=.03); k.box((-.485,-.2,.1),(.06,.22,.4),'stone',STONE,bev=.03)
k=stone('stone2',2,'stone'); k.box((.2,.18,.485),(.5,.22,.06),'stone3',STONE,bev=.03); k.box((.9,-.2,.485),(.36,.2,.06),'stone2',STONE,bev=.03); k.box((.6,.2,-.485),(.5,.22,.06),'stone3',STONE,bev=.03)
k=kk('battle'); k.box((0,-.25,0),(.98,.48,.98),'stone',STONE,bev=.06); k.box((-.24,.24,0),(.46,.56,.94),'stone3',STONE,bev=.06)
k=kk('window'); k.box((0,-.4,0),(.98,.18,.98),'stone3',STONE,bev=.05); k.box((0,.4,0),(.98,.18,.98),'stone3',STONE,bev=.05)
for s in(-1,1): k.box((s*.35,0,0),(.28,.66,.94),'stone',STONE,bev=.05)
k.box((0,0,0),(.44,.66,.3),'black',METAL,bev=0); 
for z in(-.2,.2): k.box((0,0,z),(.05,.66,.05),'dwood',bev=0); k.box((0,0,z),(.44,.05,.05),'dwood',bev=0)
k=kk('pillar'); k.cyl((0,0,0),.36,.9,'stone3',STONE,n=12); k.box((0,-.42,0),(.9,.16,.9),'stone2',STONE,bev=.04); k.box((0,.42,0),(.9,.16,.9),'stone2',STONE,bev=.04)
k=kk('plaster'); k.box((0,0,0),(.94,.98,.94),'plaster',STONE,bev=.03)
for a in(-.42,.42):
    for b in(-.42,.42): k.box((a,0,b),(.18,1,.18),'dwood',bev=.03)
for y in(-.42,.42): k.box((0,y,0),(1,.15,.99),'dwood',bev=.03)
k=kk('plasterw'); k.box((0,0,0),(.94,.98,.94),'plaster',STONE,bev=.03)
for a in(-.42,.42):
    for b in(-.42,.42): k.box((a,0,b),(.18,1,.18),'dwood',bev=.03)
for y in(-.42,.42): k.box((0,y,0),(1,.15,.99),'dwood',bev=.03)
for s in(-1,1):
    for r in((0,0,0),(0,90,0)):
        v=Euler((0,math.radians(r[1]),0)).to_matrix()@V((0,.02,s*.475)); k.box(v,(.42,.5,.05),'yellow',GLOW,r,bev=0); k.box(v,(.05,.5,.08),'dwood',r=r,bev=0); k.box(v,(.42,.05,.08),'dwood',r=r,bev=0)
k=kk('timber'); k.box((0,0,0),(.4,1,.4),'dwood',bev=.05)
for y in(-.38,.38): k.box((0,y,0),(.48,.12,.48),'iron',METAL,bev=.02)
k=kk('floor'); 
for i in range(3): k.box((-.33+.33*i,.36,0),(.32,.24,.99),['wood','lwood','wood'][i],bev=.03)
k.box((0,.18,0),(.98,.14,.2),'dwood',bev=.03)
k=kk('floorl'); 
for i in range(3): k.box((-.33+.33*i,.36,1),(.32,.24,2.99),['wood','lwood','wood'][i],bev=.03)
for z in(0,1,2): k.box((0,.18,z),(.98,.14,.2),'dwood',bev=.03)
def roofw(k,x0=0,L=1): # 斜面朝 -z 降
    k.poly([(-.5,-.5),(.5,-.5),(.5,.5)],L-.02,'roof2',PAINT,(x0,0,0),(0,-90,0),.02)
    for i in range(4):
        t=-.375+.25*i; k.box((x0,t+.075,-t*-1*1.0+0 if False else t),(L+.02,.09,.36),'roof',PAINT,(-45,0,0),bev=.025)
k=kk('roof'); k.poly([(-.5,-.5),(.5,-.5),(.5,.5)],.98,'roof2',PAINT,(0,0,0),(0,-90,0),.02)
for i in range(4):
    t=-.38+.25*i
    for x in(-.33,0,.33): k.box((x,t+.05,t-.05),(.32,.07,.4),'roof',PAINT,(-38,0,0),bev=.025)
k=kk('ridge'); k.poly([(-.5,-.5),(.5,-.5),(0,0)],.98,'roof2',PAINT,(0,0,0),(0,90,0),.02)
for s in(-1,1):
    for i in range(2):
        for x in(-.33,0,.33): k.box((x,-.36+.25*i+.03,s*(.4-.25*i)),(.32,.07,.38),'roof',PAINT,(s*38,0,0),bev=.02)
k.cyl((0,.02,0),.1,1.02,'dwood',WOOD,(0,0,90),n=8)
k=kk('cone'); k.cyl((0,-.4,0),1.75,.2,'dwood',n=12,bev=.05)
for i in range(4): 
    r1=1.72-.42*i; k.cyl((0,-.05+.62*i,0),r1,.7,'roof' if i%2==0 else 'roof2',PAINT,n=12,r2=r1-.48,bev=.03)
k.cyl((0,2.4,0),.09,.7,'brass',METAL,n=8); k.sph((0,2.8,0),.15,'brass',METAL,n=10)
k=kk('gate'); k.box((0,.95,0),(2.0,2.9,.22),'dwood',bev=.03)
for x in(-.72,-.24,.24,.72): k.box((x,.95,0),(.4,2.86,.28),'wood',bev=.03)
for y in(0,1.0,2.0): k.box((0,y,0),(1.96,.2,.36),'iron',METAL,bev=.03)
k.rivets([(x,y,s*.18) for x in(-.72,-.24,.24,.72) for y in(0,1,2) for s in(-1,1)],.06)
k=kk('flag'); k.cyl((0,.6,0),.055,2.2,'lwood',n=8); k.sph((0,1.74,0),.1,'brass',METAL,n=10)
bm=bmesh.new(); n=6; g=[[bm.verts.new((.04+1.1*i/n,1.6-.7*j+(0 if j==0 else (.0)),.12*math.sin(i*1.3))) for i in range(n+1)] for j in range(2)]
for i in range(n): bm.faces.new((g[0][i],g[1][i],g[1][i+1],g[0][i+1]))
bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.03); k._fin(bm,'red',CLOTH,0,1,True)
k=kk('crate'); k.box((0,0,0),(.9,.9,.9),'lwood',bev=.02); frame(k,'wood','wood',.15); 
k=kk('tnt'); k.cyl((0,-.24,0),.34,.5,'red',PAINT,n=14,r2=.43,bev=.02); k.cyl((0,.24,0),.43,.5,'red',PAINT,n=14,r2=.34,bev=.02)
for y in(-.3,.3): k.ring((0,y,0),.41,.05,'iron',METAL,n=14,h=.1)
k.ring((0,0,0),.43,.05,'cream',PAINT,n=14,h=.22); k.cyl((0,.56,0),.04,.16,'rope',CLOTH,n=6,bev=0); k.sph((0,.66,0),.06,'ember',GLOW,n=8)
k=kk('brazier'); k.cyl((0,-.3,0),.12,.5,'iron',METAL,n=10); k.cyl((0,-.46,0),.34,.1,'iron',METAL,n=12); k.cyl((0,.08,0),.2,.32,'iron',METAL,n=12,r2=.46); k.ring((0,.24,0),.44,.07,'brass',METAL,n=14); k.sph((0,.18,0),.34,'dwood',WOOD,(1,.45,1),n=8)
k=kk('turret'); k.box((0,-.36,0),(.9,.28,.9),'stone2',STONE); k.cyl((0,-.1,0),.3,.3,'dwood',n=12); k.cyl((0,.12,-.2),.17,1.1,'iron',METAL,(-90,0,0),n=12); k.ring((0,.12,-.74),.16,.1,'iron',METAL,(90,0,0),n=12,h=.12); k.cyl((0,.12,-.76),.1,.06,'black',METAL,(90,0,0),n=10)
k=kk('crown'); k.ring((0,-.2,0),.4,.1,'brass',METAL,n=20,h=.36)
for i in range(8):
    a=i*math.pi/4; k.cyl((math.cos(a)*.4,.14,math.sin(a)*.4),.11,.36,'brass',METAL,n=6,r2=.01,bev=0); k.sph((math.cos(a)*.4,.34,math.sin(a)*.4),.06,['red','teal'][i%2],PAINT,n=8)
k.sph((0,-.1,0),.34,'red',CLOTH,(1,.9,1),n=14)
k=kk('egg'); k.sph((0,0,0),.4,'cream',PAINT,(1,1.25,1),n=18); k.ring((0,0,0),.4,.03,'teal',PAINT,n=18,h=.14); k.ring((0,.2,0),.37,.03,'red',PAINT,n=18,h=.06); k.ring((0,-.2,0),.37,.03,'red',PAINT,n=18,h=.06)
k=kk('ball'); k.sph((0,0,0),.24,'diron',METAL,n=12)
k=kk('bolt'); k.cyl((0,0,.1),.035,.9,'lwood',WOOD,(90,0,0),n=6,bev=0); k.cyl((0,0,-.42),.08,.2,'steel',METAL,(-90,0,0),n=6,r2=0,bev=0); k.box((0,0,.45),(.2,.02,.18),'red',CLOTH,bev=0); k.box((0,0,.45),(.02,.2,.18),'red',CLOTH,bev=0)
k=kk('rubble'); k.box((0,0,0),(.3,.24,.27),'stone',STONE,(10,20,5),bev=.05)
k=kk('splinter'); k.box((0,0,0),(.09,.5,.12),'lwood',WOOD,(8,0,6),bev=.02)
k=kk('ring'); k.ring((0,0,0),2.0,.26,'brass',METAL,(90,0,0),n=32,h=.3); 
for i in range(8): a=i*math.pi/4; k.sph((2*math.cos(a),2*math.sin(a),0),.24,'red' if i%2 else 'teal',PAINT,n=10)
k=kk('gearprop'); k.gear((0,0,0),1.6,.3,18,'brass'); k.ring((0,.0,0),.9,.2,'copper',METAL,n=24,h=.36); k.cyl((0,0,0),.3,.5,'iron',METAL)
if __name__=='__main__':
    obs={n:k.build() for n,k in kit.items()}
    tot=0
    m=bpy.data.materials.new('toy'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; nt.links.new(a.outputs[0],b.inputs[0]); b.inputs['Roughness'].default_value=.45
    for o in obs.values():
        o.data.materials.clear(); o.data.materials.append(m); o.data.transform(M.Rotation(math.pi/2,4,'X')); tot+=sum(len(p.vertices)-2 for p in o.data.polygons)
        o.data.color_attributes.active_color_index=0; o.data.color_attributes.render_color_index=0
    print('objects',len(obs),'tris',tot)
    bpy.ops.export_scene.gltf(filepath=ROOT+'/assets/kit/kit.glb',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True,export_animations=False)
    if '--sheet' in sys.argv or '--icons' in sys.argv:
        w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.92,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
        for e,r in((3.2,(.7,.25,.5)),(1,(1.1,-.3,-1.6))):
            l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=.15; q=bpy.data.objects.new('s',l); q.rotation_euler=r; S.collection.objects.link(q)
        cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
        S.render.engine='CYCLES'; S.cycles.use_denoising=True; S.view_settings.view_transform='Standard'
        d=V((.62,-1,.72)).normalized(); co.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        if '--sheet' in sys.argv:
            c=11
            for i,o in enumerate(obs.values()):
                s=1.6/max(o.dimensions); o.scale=(s,)*3; p=co.rotation_euler.to_matrix()@V(((i%c)*2,-(i//c)*2,0)); ctr=sum((V(x) for x in o.bound_box),V())/8; o.location=p-ctr*s
            rows=math.ceil(len(obs)/c); co.location=co.rotation_euler.to_matrix()@V((c-1,-(rows-1),0))+d*50; cam.ortho_scale=c*2; S.render.resolution_x=1760; S.render.resolution_y=int(1760*rows/c); S.cycles.samples=16; S.render.filepath='/opt/assets/sheets/kit.png'; bpy.ops.render.render(write_still=True)
        else:
            S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=128; S.cycles.samples=24
            groups={}
            for n in obs:
                b=n[:-5] if n.endswith('_base') else n
                groups.setdefault(b,[]).append(obs[n])
            for o in obs.values(): o.hide_render=True
            for n,os_ in groups.items():
                pts=[V(x) for o in os_ for x in o.bound_box]; lo=V(map(min,zip(*pts))); hi=V(map(max,zip(*pts))); Rm=co.rotation_euler.to_matrix().transposed(); q=[Rm@x for x in pts]
                xs=[a.x for a in q]; ys=[a.y for a in q]; cam.ortho_scale=max(max(xs)-min(xs),max(ys)-min(ys))*1.08
                c=co.rotation_euler.to_matrix()@V(((max(xs)+min(xs))/2,(max(ys)+min(ys))/2,0)); co.location=c+d*30
                for o in os_: o.hide_render=False
                S.render.filepath=ROOT+f'/assets/icons/{n}.png'; bpy.ops.render.render(write_still=True)
                for o in os_: o.hide_render=True
