import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
import pk; from pk import *
P=f'{EXT}/kaykit/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/'
KEEP=['Idle','Walking_A','Running_A','PickUp','Interact','Use_Item','Sit_Chair_Idle','Cheer','1H_Melee_Attack_Chop','Hit_A','Spellcasting','Unarmed_Idle']
pi=math.pi; TW,TH=256,256+pk.HT   # atlas: character's own recoloured palette on top, shared palette below
B='upperarm'
def beg(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); pk._kk.clear()
def load(n,parts):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=P+'Characters/gltf/'+n+'.glb'); new=[o for o in bpy.data.objects if o not in b]; rig=[o for o in new if o.type=='ARMATURE'][0]; ms=[]
    for o in new:
        if o.type=='MESH' and any(o.name.split('.')[0]==n+'_'+p for p in parts): ms.append(o)
        elif o.type=='MESH': bpy.data.objects.remove(o)
    return rig,ms
def dropparts(o,test):
    import bmesh
    bm=bmesh.new(); bm.from_mesh(o.data); uv=bm.loops.layers.uv[0]
    # islands by position (glTF splits vertices at seams)
    key={}; par={}
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for v in bm.verts: key[v]=tuple(round(c,4) for c in v.co); par.setdefault(key[v],key[v])
    for e in bm.edges: a,b=f(key[e.verts[0]]),f(key[e.verts[1]]); par[a]=b
    isl={}
    for fc in bm.faces: isl.setdefault(f(key[fc.verts[0]]),[]).append(fc)
    kill=[]
    for fs in isl.values():
        l=fs[0].loops[0][uv].uv; cell=(int(l.x*8),int((1-l.y)*4)); vs=[v.co for g in fs for v in g.verts]; c=sum((v for v in vs),Vector())/len(vs)
        if test(cell,c,len(fs)): kill+=fs
    bmesh.ops.delete(bm,geom=kill,context='FACES'); bm.to_mesh(o.data); bm.free()
SKIN={(0,0):'FFD8B8 F2AC86',(7,2):'FFD8B8 F2AC86',(6,3):'FFD8B8 F28E7E',(5,2):'FFD8B8 F2AC86'}
def build(name,body,head,cb,ch,extras,scale=1,legs=None,drop=True):
    """body/head = KayKit character to take the parts from; cb/ch = cell recolours for each"""
    beg(name); rig,ms=load(body,['Body','ArmLeft','ArmRight','LegLeft','LegRight']+(['Head'] if head==body else []))
    tex=[(body,cb,ms)]
    if head!=body:
        r2,m2=load(head,['Head']); 
        for o in m2:
            o.parent=rig
            for m in o.modifiers:
                if m.type=='ARMATURE': m.object=rig
        bpy.data.objects.remove(r2); tex.append((head,ch,m2)); ms=ms+m2
    for o in list(ms):
        if drop and '_Body' in o.name: dropparts(o,lambda c,p,n:n<90 and p.y<-.2)   # belt buckle
        if '_Head' in o.name: dropparts(o,lambda c,p,n:n==24)                           # rogue's earring
    im=Image.new('RGB',(256,512+pk.HT)) ; 
    for k,(n,mp,objs) in enumerate(tex):
        t=Image.open(P+f'Textures/{n.lower()}_texture.png').convert('RGB'); t=pk.recolor(t,8,4,{**{c:v for c,v in SKIN.items() if not(c==(7,2) and n!='Mage' and n!='Barbarian') and not(c==(5,2) and n!='Rogue') and not (c==(6,3))},**mp}).resize((256,256),Image.LANCZOS); im.paste(t,(0,256*k))
        for o in objs:
            uv=o.data.uv_layers[0]; uv.name='UVMap'
            for l in uv.data: l.uv=(l.uv.x,1-(256*k+(1-l.uv.y)*256)/im.height)
    im.paste(Image.open(OUT+'pal.png'),(0,512)); tp=OUT+f'ch_{name}.png'; im.save(tp)
    ex=[]
    for bone,o in extras():
        for l in o.data.uv_layers['UVMap'].data: l.uv=(l.uv.x,1-(512+(1-l.uv.y)*pk.HT)/im.height)
        g=o.vertex_groups.new(name=bone); g.add(list(range(len(o.data.vertices))),1,'REPLACE'); ex.append(o)
    mt=bpy.data.materials.new('ch_'+name); mt.use_nodes=True; nt=mt.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tp); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8
    for o in ms:
        o.data.transform(o.matrix_world); o.matrix_world=Matrix()
        while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    o=join('Mesh',ms[:1]+ms[1:]+ex); o.data.materials.clear(); o.data.materials.append(mt)
    for p in o.data.polygons: p.material_index=0
    o.parent=rig; rig.name='Rig'
    if not any(m.type=='ARMATURE' for m in o.modifiers): o.modifiers.new('a','ARMATURE').object=rig
    for t in list(rig.animation_data.nla_tracks): 
        if t.name.split('.')[0] not in KEEP: rig.animation_data.nla_tracks.remove(t)
    for a in list(bpy.data.actions):
        if a.name.split('_Rig')[0].split('.')[0] not in KEEP: bpy.data.actions.remove(a)
    rig.scale=(scale,)*3
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{ROOT}/project/assets/models/ch_{name}.glb',use_selection=True,export_animations=(name=='chef'),export_animation_mode='ACTIONS',export_def_bones=False,export_optimize_animation_size=True)
    print('CHAR',name,len(o.data.polygons),[a.name for a in bpy.data.actions][:3])
# ---- accessories; head bone sits at z=1.24, crown about z=2.2, face towards -y
def apron(col,trim=None):
    def bib():
        vs=[];fs=[];n=9; rows=[(1.06,.285,.62),(.92,.335,.8),(.75,.385,1.0),(.58,.405,1.05),(.44,.41,1.05),(.36,.405,1.02)]
        for z,r,w in rows:
            for i in range(n): a=-pi/2+(i/(n-1)-.5)*2*w; vs.append((r*1.08*math.cos(a),r*.97*math.sin(a)-.0,z))
        for j in range(len(rows)-1):
            for i in range(n-1): fs.append((j*n+i,(j+1)*n+i,(j+1)*n+i+1,j*n+i+1))
        o=mesh(vs,fs,col); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.035; m.offset=1; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='s'); paint(o,col); return o
    e=[('chest',bib()),('hips',tor(.43,.028,trim or col,(0,.0,.63),(0,0,0),(1,.92,1),n=20,m=6)),('hips',box((.26,.05,.14),trim or col,(0,-.43,.5),bevel=.02))]
    return e
def chefhat():
    return [('head',cyl(.5,.2,'white',(0,.03,2.16),n=18,bevel=.03)),('head',lathe([(.47,0),(.6,.12),(.64,.27),(.52,.42),(.25,.48),(.001,.49)],'white',n=18,rad=lambda a,t:1+.05*math.cos(6*a),loc=(0,.03,2.22)))]
def cap(col,brim=True,z=1.98,r=.54): 
    e=[('head',lathe([(r,0),(r*1.02,.12),(r*.86,.29),(r*.45,.39),(.001,.41)],col,n=18,loc=(0,.02,z)))]
    if brim: e.append(('head',cyl(.36,.05,col,(0,-.44,z+.02),(.12,0,0),n=16,sc=(1.05,.85,1))))
    return e
def glasses(col='black'): return [('head',tor(.13,.022,col,(x,-.475,1.61),(pi/2,0,0),n=14,m=5)) for x in (-.2,.2)]+[('head',tube([(-.07,-.5,1.62),(0,-.52,1.64),(.07,-.5,1.62)],.018,col))]+[('head',tube([(s*.33,-.46,1.62),(s*.5,-.1,1.62)],.018,col)) for s in (-1,1)]
def bunh(col,pos,r=.2): return [('head',ball(r,col,p,n=12)) for p in pos]
def tie(col): return [('chest',cyl(.055,.36,col,(0,-.36,.86),(.12,0,0),n=4,r2=.035,bevel=0)),('chest',ball(.06,col,(0,-.33,1.05),n=6))]
def scarf(col): return [('chest',tor(.3,.095,col,(0,-.01,1.17),n=18,m=7)),('chest',box((.16,.07,.36),col,(.14,-.35,1.0),(.1,0,.1),bevel=.03))]
W='FFFDF6 DCD3C6'; HB='4E3A36 241A1C'; HN='6B4636 3A231D'; HG='E6E2DC A9A39D'
TR='56566A 2C2C3C'; SH='4A4048 251F28'
# rogue cells: (0,1) tunic (1,1) scarf (5,2) sleeve cuff/glove (5,0) straps (6,0) belt (7,1) pants/boots (3,2) boots (3,0) metal
def rg(tunic,scf,trouser,shoe,glove='FFD8B8 F2AC86',belt=None,hair=HB): return {(0,1):tunic,(1,1):scf,(5,2):glove,(5,0):tunic,(6,0):belt or tunic,(7,1):trouser,(3,2):shoe,(3,0):tunic,(1,0):hair}
def mg(coat,trim,shoe,trouser=TR,hair=HB): return {(0,1):coat,(4,0):trim,(5,0):coat,(7,1):trouser,(3,0):trim,(2,2):coat,(0,2):coat,(3,2):shoe,(1,0):hair,(1,1):coat}
def kn(suit,shirt,shoe,trouser,hair=HB): return {(3,0):suit,(7,0):suit,(7,1):trouser,(6,0):suit,(0,1):suit,(1,1):shirt,(4,0):shirt,(1,0):hair}
def br(coat,trim,shoe,trouser,hair=HG): return {(6,0):coat,(1,1):coat,(0,1):coat,(2,1):trim,(7,1):trouser,(7,0):trim,(3,0):trim,(3,2):shoe,(1,0):hair}
H=lambda c:{(1,0):c}
build('chef','Mage','Rogue',mg(W,'F4EDE0 CFC4B4',SH),H(HB),lambda:chefhat()+apron('red','red2')+scarf('red')[:1])
build('helper','Rogue','Rogue',rg('FFD97A F0A83C',W,'6C86B8 3D5282',SH,hair=HN),{},lambda:apron('teal','greenD')+bunh('dark',[(0,.22,2.25)],.22)+[('head',tor(.14,.05,'red',(0,.2,2.12),n=12,m=6))])
build('aunt','Mage','Mage',mg('C98BC0 7E4C86','F7D9A8 D9A868',SH,hair=HN),{},lambda:[('head',ball(.2,'dark',(.47*math.cos(a)*(1 if k else .62),.05+.45*math.sin(a)*(1 if k else .62),2.02+.24*(1-k)),n=9)) for k,m in ((1,9),(0,5)) for a in [2*pi*i/m+.35 for i in range(m)] if not(k and math.sin(a)<-.75)]+scarf('gold')[:1])
build('uncle','Barbarian','Barbarian',br('5E7299 34456B','4C5E84 2D3B5C',SH,TR),{},lambda:cap('navy')+scarf('grey')[:1])
build('student','Rogue','Rogue',rg('F7FAFF C9D3E4','F0503F B3242C','5B86CF 345A9C',W,hair=HB,belt='5B86CF 345A9C'),{},lambda:[('chest',box((.52,.2,.52),'yellow',(0,.42,.88),bevel=.08)),('chest',box((.36,.08,.22),'orange',(0,.54,.78),bevel=.04))],scale=.9)
build('office','Knight','Knight',kn('6E7486 3F4454',W,SH,'4E5364 2C303E',HB),{},lambda:glasses()+tie('red2')+[('chest',box((.3,.05,.3),'white',(0,-.325,.98),(.16,0,pi/4*0),bevel=.02))])
build('gourmet','Knight','Barbarian',kn('9C3F56 5E1F36','FFE9B8 E0B768',SH,'4A3348 2A1B2C'),{(1,0):HB,**{}},lambda:[('head',lathe([(.001,.3),(.42,.27),(.6,.14),(.56,.03),(.4,0)],'purple',n=18,loc=(.06,.03,2.04),rot=(0,.14,0))),('head',ball(.05,'purple',(.1,.03,2.37),n=7))]+scarf('gold'))
build('rider','Knight','Knight',kn('FFD24D F09A22','43404A 24222B',SH,TR,HB),{},lambda:[('head',lathe([(.58,-.12),(.62,.05),(.58,.28),(.38,.46),(.001,.52)],'yellow',n=20,loc=(0,.04,1.9))),('head',box((.7,.12,.05),'dark',(0,-.52,1.86),(.2,0,0),bevel=.02)),('head',tor(.6,.03,'dark',(0,.04,1.93),n=20,m=5))])
build('worker','Barbarian','Knight',br('5B7FA8 33506F','FF9A3D D9601E','8A6A4C 55402E','5A5550 34302E'),H(HN),lambda:cap('orange',True,1.98,.56)+[('chest',tor(.36,.05,'yellow',(0,0,.83),(0,0,0),(1,.95,1),n=18,m=5))])
build('kid','Mage','Rogue',mg('F2574A B02A34','FFF3DC E2C79C',SH,'6A4A6E 3F2A48'),H(HB),lambda:bunh('dark',[(-.38,.05,2.16),(.38,.05,2.16)],.2)+[('head',tor(.11,.045,'red',(s*.33,.05,2.05),(0,s*.6,0),n=10,m=6)) for s in (-1,1)]+scarf('gold')[:1],scale=.72)
build('granny','Mage','Mage',mg('8F6A9E 57396B','EADCC4 BFA884',SH,hair=HG),{},lambda:bunh('cream',[(0,.42,2.0)],.24)+glasses('gold')+[('chest',tor(.36,.09,'pink',(0,0,1.1),n=18,m=6))],scale=.9)
