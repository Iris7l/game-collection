import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
"""Shared palette + primitive kit. Every mesh we make uses one gradient palette
texture, painted light-to-dark over each object's height: the same trick KayKit uses,
so our Chinese props sit next to KayKit's without a style break."""
import bpy, math, random
from mathutils import Vector, Matrix
from PIL import Image
OUT=f'{ROOT}/art_src/out/'; KK=f'{EXT}/kaykit/restaurant/addons/kaykit_restaurant_bits/Assets/gltf/'
KKMAP={(5,0):'F2B678 B06E3A',(4,3):'F2B678 B06E3A',(6,3):'F2B678 B06E3A',(5,3):'FFF3DC D8BC92',(7,3):'FFF3DC D8BC92',(2,1):'7CCBB4 2F7F78',(4,0):'FFFDF6 D3CFC8',(6,0):'BE744B 7A4128'}
C=dict(white='FFFBF2 D9D6D0',cream='FFF0D2 E2C08E',wood='D9935A 9A5631',wood2='B8693F 6E3A24',woodL='F0BE83 C98A50',dark='5A4A4A 2E2528',black='43404A 1F1D24',
 iron='6A6A74 34343E',steel='D5DCE2 8E99A5',red='EF4A3C A81F2A',red2='D43A34 7E1722',gold='FFD867 DE8F22',orange='FF9A3D DB5A1E',yellow='FFE27A F2AE2E',egg='FFD84F F5A324',
 eggw='FFF7E6 F2DDB8',tomato='FF5F45 CC2A22',green='7CC94E 2F8A45',greenD='3F9A55 1B5E40',leaf='A8DB55 4E9F3C',stem='F4FBE0 BFDf9A',meat='F58A7B C64A48',fat='FFE9DC F2BFA8',cooked='C9793F 7E3F20',
 shrimp='FF9B70 EE5B3C',shrimpR='B9C4C4 7E9096',noodle='FFE5A0 EDB75A',soup='F0B254 C67628',dough='FFF6E2 E8CFA6',rice='FFFFFA E6E2D6',bamboo='EBC27C B97F3E',bambooD='C28A48 855424',
 tile='7F8794 4A505E',brick='B5543F 7A3329',stone='B9B0A6 857C76',stone2='A69C94 776E6A',plaster='F6E6CC DDBE98',plaster2='EBD2AE C49C70',teal='4FB6A5 23746E',blue='6E9BD8 35588F',navy='4B5F86 27324E',
 purple='A27FC4 5D4386',pink='FFB3B0 E77C86',skin='FFD3B0 F0A57E',glow='FFF3C0 FFC25A',lantern='FF6A4A D62B2B',snow='FFFFFF DDE8F5',grey='9A9AA6 5E5E6C',leafO='F2A541 C9622B',scallion='8ED35B 3F9A3A')
N=list(C); COLS=8; ROWS=math.ceil(len(N)/COLS)
def hx(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))
def make_palette(path):
    im=Image.new('RGB',(COLS*32,ROWS*64)); px=im.load()
    for i,n in enumerate(N):
        a,b=[hx(x) for x in C[n].split()]; cx,cy=i%COLS,i//COLS
        for y in range(64):
            t=min(1,max(0,(y-6)/51)); c=tuple(round(a[k]+(b[k]-a[k])*t) for k in range(3))
            for x in range(32): px[cx*32+x,cy*64+y]=c
    kk=Image.open(KK+'restaurantbits_texture.png').convert('RGB'); kk=recolor(kk,8,4,KKMAP).resize((256,256),Image.LANCZOS)
    full=Image.new('RGB',(256,256+im.height)); full.paste(kk,(0,0)); full.paste(im,(0,256)); full.save(path)
def recolor(im,cols,rows,mp):
    """gradient-map whole palette cells to new colours, keeping KayKit's shading"""
    w,h=im.width//cols,im.height//rows; px=im.load()
    for (cx,cy),name in mp.items():
        a,b=[hx(x) for x in (C[name] if name in C else name).split()]; cell=im.crop((cx*w,cy*h,cx*w+w,cy*h+h)).convert('L'); lo,hi=cell.getextrema(); cp=cell.load()
        for y in range(h):
            for x in range(w):
                t=(cp[x,y]-lo)/max(1,hi-lo); px[cx*w+x,cy*h+y]=tuple(round(b[k]+(a[k]-b[k])*t) for k in range(3))
    return im
make_palette(OUT+'pal.png'); HT=256+ROWS*64
_m=None
def mat():
    global _m
    try: _m.name; return _m
    except Exception: pass
    _m=bpy.data.materials.new('pal'); _m.use_nodes=True; nt=_m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.75; b.inputs['Metallic'].default_value=0
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(OUT+'pal.png'); nt.links.new(t.outputs[0],b.inputs['Base Color']); return _m
def paint(o,col,lo=None,hi=None,smooth=True):
    me=o.data; i=N.index(col); cx,cy=i%COLS,i//COLS
    zs=[v.co.z for v in me.vertices]; lo=min(zs) if lo is None else lo; hi=max(zs) if hi is None else hi; d=max(hi-lo,1e-5)
    uv=me.uv_layers.active or me.uv_layers.new(name='UVMap'); uv.name='UVMap'
    for l in me.loops:
        z=me.vertices[l.vertex_index].co.z; t=min(1,max(0,(hi-z)/d))
        uv.data[l.index].uv=((cx+.5)/COLS, 1-(256+(cy+.1+.8*t)*64)/HT)
    me.materials.clear(); me.materials.append(mat())
    for p in me.polygons: p.use_smooth=smooth
    return o
def fin(o,col,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),smooth=True,bevel=0,seg=2):
    if bevel:
        m=o.modifiers.new('b','BEVEL'); m.width=bevel; m.segments=seg; m.limit_method='ANGLE'
        bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='b')
    o.data.transform(Matrix.LocRotScale(None,__import__('mathutils').Euler(rot),Vector(sc)))
    paint(o,col,smooth=smooth); o.data.transform(Matrix.Translation(loc)); o.location=(0,0,0); return o
def box(s,col,loc=(0,0,0),rot=(0,0,0),bevel=.04,seg=2,smooth=True):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.data.transform(Matrix.Diagonal((*s,1))); return fin(o,col,loc,rot,(1,1,1),smooth,min(bevel,min(s)*.45),seg)
def cyl(r,h,col,loc=(0,0,0),rot=(0,0,0),n=16,r2=None,bevel=.02,sc=(1,1,1)):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h); return fin(bpy.context.object,col,loc,rot,sc,True,bevel)
def ball(r,col,loc=(0,0,0),sc=(1,1,1),rot=(0,0,0),n=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n*2//3),radius=r); return fin(bpy.context.object,col,loc,rot,sc)
def tor(R,r,col,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),n=20,m=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=n,minor_segments=m); return fin(bpy.context.object,col,loc,rot,sc)
def mesh(vs,fs,col,smooth=True,**k):
    me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); return fin(o,col,smooth=smooth,**k)
def lathe(prof,col,n=18,rad=None,**k):
    """prof: [(r,z)..]; rad(angle,t)->radius multiplier for lobes and pleats"""
    vs=[];fs=[];L=len(prof)
    for j,(r,z) in enumerate(prof):
        for i in range(n):
            a=2*math.pi*i/n; m=rad(a,j/(L-1)) if rad else 1; vs.append((r*m*math.cos(a),r*m*math.sin(a),z))
    for j in range(L-1):
        for i in range(n): fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return mesh(vs,fs,col,**k)
def tube(pts,r,col,n=6,**k):
    vs=[];fs=[];pts=[Vector(p) for p in pts]; rs=r if isinstance(r,list) else [r]*len(pts); up=Vector((.13,.31,.94))
    for j,p in enumerate(pts):
        d=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized(); x=d.cross(up); x=(x if x.length>.05 else d.cross(Vector((1,0,0)))).normalized(); y=d.cross(x)
        for i in range(n): a=2*math.pi*i/n; vs.append(p+(x*math.cos(a)+y*math.sin(a))*rs[j])
    for j in range(len(pts)-1):
        for i in range(n): fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    fs+= [tuple(range(n))[::-1],tuple(range(len(vs)-n,len(vs)))]
    return mesh(vs,fs,col,**k)
def join(name,obs):
    obs=[o for o in obs if o]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    if len(obs)>1: bpy.ops.object.join()
    o=bpy.context.object; o.name=name; o.data.name=name; return o
def move(o,loc=(0,0,0),rz=0,s=1,rx=0,ry=0):
    o.data.transform(Matrix.Translation(loc)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Scale(s,4)); return o
def dup(o):
    c=o.copy(); c.data=o.data.copy(); bpy.context.scene.collection.objects.link(c); return c

_kk={}
def kk(name,loc=(0,0,0),rz=0,s=1):
    """KayKit restaurant piece, re-UV'd into the shared atlas"""
    if name not in _kk:
        b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=KK+name+'.gltf'); new=[o for o in bpy.data.objects if o not in b]
        ms=[o for o in new if o.type=='MESH']
        for o in ms:
            mw=o.matrix_world.copy(); o.parent=None; o.data.transform(mw); o.matrix_world=Matrix(); uv=o.data.uv_layers[0]; uv.name='UVMap'
            for l in uv.data: l.uv=(l.uv.x,1-(1-l.uv.y)*256/HT)
            o.data.materials.clear(); o.data.materials.append(mat())
            while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
            for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
        o=join('kk_'+name,ms)
        for x in new:
            try:
                if x.type!='MESH': bpy.data.objects.remove(x)
            except ReferenceError: pass
        o.hide_render=True; _kk[name]=o.data.copy(); _kk[name].use_fake_user=True; bpy.data.objects.remove(o)
    o=bpy.data.objects.new(name,_kk[name].copy()); bpy.context.scene.collection.objects.link(o); return move(o,loc,rz,s)
