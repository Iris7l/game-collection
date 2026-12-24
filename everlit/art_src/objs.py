import sys,json,glob; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
FF='dl/sk/forest2.glb'; MV='dl/sk/medv.glb'; MU='dl/sk/mush.glb'; MI='dl/sk/mining.glb'
def kit(n):
    r=[x for x in glob.glob('dl/KayKit*/**/'+n+'.gl*',recursive=True)]+[x for x in glob.glob('dl/KayKit*/**/'+n+'.gltf.glb',recursive=True)]
    return r[0]
def tint(c,k=1.4,only=None):
    def f(p):
        L=p.mean(-1,keepdims=True); g=np.clip(L*np.array(c)*k,0,1)
        if only=='grey': mx,mn=p.max(-1),p.min(-1); s=(mx-mn)/np.maximum(mx,1e-4); return np.where((s<.3)[...,None],g,p)
        return g
    return f
# name:(file,nodes|None,height,yaw,elev,tint,glow)
O={}
def a(n,f,nodes=None,h=16,yaw=-90,el=8,t=None,g=None,gain=1.1,rot=None,W=None): O[n]=dict(f=f,nodes=nodes,h=h,yaw=yaw,el=el,t=t,g=g,gain=gain,rot=rot,W=W)
trees=[('oak_leaves.004_9','Object_22'),('oak_leaves.005_11','Object_26'),('oak_leaves.001_13','Object_30'),('oak_leaves.002_15','Object_34'),('oak_leaves.003_17','Object_38'),('oak_leaves_0','Object_58')]
for i,(l,o) in enumerate([trees[0],trees[1],trees[2],trees[3],trees[5]]): a(f'tree_oak{i}',FF,('T',l),[112,104,120,112,128][i],gain=1.25)
for i,l in enumerate(['spruce_leaves_25','spruce_leaves.001_27','spruce_leaves.002_29']): a(f'tree_spruce{i}',FF,('T',l),[120,136,128][i],gain=1.3)
for i,l in enumerate(['spruce_leaves_25','spruce_leaves.001_27','spruce_leaves.002_29']): a(f'tree_snow{i}',FF,('T',l),[120,136,128][i],gain=1.3,t='snow')
for i,l in enumerate(['birch_leaves.001_31','birch_leaves.002_33','birch_leaves_35']): a(f'tree_birch{i}',FF,('T',l),[112,104,112][i],gain=1.25)
for i in (1,2,5,8): a(f'tree_cactus{i}','dl/sk/cactus.glb',[f'cactus_{i}'],[56,48,64,44][(1,2,5,8).index(i)],gain=1.2)
for i,n in enumerate(['tree_dead_large','tree_dead_medium']): a(f'tree_dead{i}',kit(n),None,[104,88][i])
for i,n in enumerate(['Cylinder.003_3','Cylinder.005_5','Cylinder.007_6','Cylinder.009_8','Cylinder.010_9','Cylinder.012_12','Cylinder.024_14','Cylinder.001_1']):
    a(f'shroom{i}',MU,[n],[14,16,14,18,20,13,16,18][i],gain=1.2)
for i,n in enumerate(['Cylinder.009_8','Cylinder.010_9','Cylinder.012_12','Cylinder.007_6']): a(f'tree_shroom{i}',MU,[n],[120,136,104,112][i],gain=1.25)
for n,k,h in(('fern0','fern.001_3',9),('fern1','fern_5',11),('grass0','grassblade_59',12),('grass1','grassblade.001_58',14),('flower0','dandelion_flowers_64',12),('bush0','dark_bush_68',22),('bush1','dark_bush.006_66',16),('bush2','light_bush_x',0),('rock0','mossed_stone.004_49',14),('rock1','stone.005_50',16),('rock2','mossed_stone_63',20),('agaric','fly_agaric_2',16),('honey','honey_mushroom_37',14),('ceps','ceps_7',12),('stump','oak_stump.003_44',18),('log','log.003_53',12)):
    if h: a('d_'+n,FF,[k],h,gain=1.35)
a('d_grasssnow',FF,['grassblade_59'],12,t='snow',gain=1.3)
a('anvil',MV,['anvil'],15,yaw=-90,gain=1.5); a('altar',MV,['Altar01'],40,gain=1.3); a('furnace',MV,['Altar03'],34,yaw=-90,gain=1.35); a('sign',MV,['Cube.030'],26,yaw=-90,gain=1.2); a('stall',MV,['Plane.001'],64,yaw=-90,gain=1.2); a('tent',MV,['tent.003'],40,yaw=-70,gain=1.15); a('woodpile',MV,['tent.005'],24,yaw=-90,gain=1.2)
a('workbench',kit('table_medium'),None,17,yaw=-90); a('alchemy',kit('table_small_decorated_B'),None,30,yaw=-90); a('table',kit('table_medium_tablecloth'),None,17,yaw=-90); a('chair',kit('chair'),None,24,yaw=-150); a('bed',kit('bed_single_A'),None,20,yaw=-10,el=14)
a('chest',kit('chest'),None,17,yaw=-90,el=14); a('chestgold',kit('chest_gold'),None,18,yaw=-90,el=14); a('barrel',MI,['PP_Barrel_03'],20,gain=1.2); a('crate',MI,['PP_Crate_Wooden_03'],18,yaw=-70,gain=1.3)
a('lantern',MI,['PP_Lantern_02'],16,g=(2.2,1.3,.35)); a('lanternpost',kit('post_lantern'),None,46,yaw=-90); a('bookshelf',kit('shelf_A_big'),None,46,yaw=-90); a('bookcase',kit('shelf_B_large_decorated'),None,24,yaw=-90)
a('torch',kit('torch_lit'),None,15,yaw=-90); a('candle',kit('candle_triple'),None,12,yaw=-90); a('banner',kit('banner_patternA_red'),None,44,yaw=-90); a('bannerblue',kit('banner_patternA_blue'),None,44,yaw=-90)
a('pillar',kit('pillar_decorated'),None,64,yaw=-90); a('coffin',kit('coffin_decorated'),None,20,yaw=-10,el=16); a('grave',kit('gravestone'),None,22,yaw=-80); a('gravemark',kit('gravemarker_A'),None,24,yaw=-80); a('ribcage',kit('ribcage'),None,18,yaw=-60); a('skull',kit('skull_candle'),None,14,yaw=-120); a('shrine',kit('shrine_candles'),None,40,yaw=-90); a('pumpkin',kit('pumpkin_orange_jackolantern'),None,15,yaw=-100); a('crypt',kit('crypt'),None,96,yaw=-80)
a('sofa',kit('couch_pillows'),None,20,yaw=-90); a('lampstand',kit('lamp_standing'),None,40); a('cabinet',kit('cabinet_medium_decorated'),None,28,yaw=-90); a('rubble',kit('rubble_large'),None,14); a('keg',kit('keg_decorated'),None,26,yaw=-90)
CR='dl/sk/cryst.glb'
for n,c,g,h in(('crys_life',(1.6,.35,.5),(1.5,.15,.3),22),('crys_mana',(.4,.6,1.8),(.2,.5,1.8),22),('crys_big',(1.2,.6,1.8),(.6,.25,1.3),34),('crys_small',(.7,.8,1.9),(.3,.4,1.2),14),('crys_huge',(1.3,.6,1.7),(.6,.2,1.1),56)): a(n,CR,None,h,t=tint(c,2.2),g=g,gain=1.3)
# icons 32
TI={'wood':(1.0,.7,.42),'copper':(1.35,.78,.48),'iron':(.95,.98,1.08),'frost':(.6,1.0,1.35),'fungal':(.45,1.15,.95),'crystal':(1.05,.65,1.5),'ember':(1.5,.5,.25),'dawn':(1.5,1.2,.55)}
SW={'wood':'sword_1handed','copper':'sword_1handed','iron':'Skeleton_Blade','frost':'sword_2handed','fungal':'Skeleton_Blade','crystal':'sword_2handed_color','ember':'sword_2handed_color','dawn':'sword_2handed'}
STF={'wood':'wand','copper':'wand','iron':'staff','frost':'Skeleton_Staff','fungal':'staff','crystal':'Skeleton_Staff','ember':'staff','dawn':'Skeleton_Staff'}
for t,c in TI.items():
    a(f'i_sword_{t}',kit(SW[t]),None,32,yaw=-90,el=0,t=tint(c,1.5,'grey'),rot='diag',W=32,gain=1.15); a(f'i_bow_{t}',kit('crossbow_1handed' if t in('wood','copper','iron') else 'crossbow_2handed'),None,28,yaw=-60,el=35,t=tint(c,1.4),rot='fit',W=32); a(f'i_staff_{t}',kit(STF[t]),None,32,yaw=-90,el=0,t=tint(c,1.5),rot='diag',W=32,gain=1.15)
    a(f'i_pick_{t}',MI,['PP_Pickaxe'],32,yaw=-90,el=0,t=('mat','Iron',c),rot='diag',W=32,gain=1.2); a(f'i_axe_{t}',MI,['PP_Axe'],32,yaw=-90,el=0,t=('mat','Iron',c),rot='diag',W=32,gain=1.2)
    if t!='wood': a(f'i_bar_{t}','INGOT',None,20,yaw=-55,el=30,t=('col',c),rot='fit',W=32); a(f'i_ore_{t}',MI,['PP_Stone_Crystal'],22,yaw=-90,el=12,t=('mat','Gold',c),rot='fit',W=32,gain=1.2)
a('i_hammer',MI,['PP_Hammer'],32,yaw=-90,el=0,rot='diag',W=32,gain=1.3); a('i_axe2',kit('Skeleton_Axe'),None,32,yaw=-90,el=0,rot='diag',W=32); a('i_dagger',kit('dagger'),None,26,yaw=-90,el=0,rot='diag',W=32); a('i_arrow',kit('arrow'),None,26,yaw=-90,el=0,rot='diag',W=32,gain=1.3); a('i_shield',kit('shield_badge_color'),None,24,yaw=-90,rot='fit',W=32); a('i_shield2',kit('shield_spikes_color'),None,26,yaw=-90,rot='fit',W=32)
for n,c in(('gem_red','Red'),('gem_blue','Blue'),('gem_green','Green'),('gem_gold','Gold')): a('i_'+n,MI,['PP_Gemstone_'],18,yaw=-60,el=25,t=('pick',c),rot='fit',W=32,gain=1.2)
for n,k,c in(('p_heal','bottle_A_brown',(1.7,.3,.35)),('p_mana','bottle_A_brown',(.3,.55,1.9)),('p_speed','bottle_B_brown',(.5,1.5,.5)),('p_iron','bottle_B_brown',(1.3,1.0,.5)),('p_light','bottle_C_brown',(1.8,1.5,.6)),('p_might','bottle_C_brown',(1.6,.5,1.4))): a('i_'+n,kit(k),None,24,t=tint(c,1.9),rot='fit',W=32,gain=1.2)
a('i_coin',kit('coin'),None,16,yaw=-100,el=20,rot='fit',W=32); a('i_book',kit('spellbook_closed'),None,22,yaw=-70,el=35,rot='fit',W=32); a('i_key',kit('key'),None,24,yaw=-90,rot='diag',W=32); a('i_wood',FF,['log.003_53'],24,yaw=-60,el=20,rot='fit',W=32,gain=1.4); a('i_lantern',MI,['PP_Lantern_02'],26,g=(2.2,1.3,.35),rot='fit',W=32); a('i_food',kit('plate_food_A'),None,24,yaw=-80,el=30,rot='fit',W=32); a('i_bone',kit('bone_A'),None,24,rot='diag',W=32); a('i_scroll',MI,['PP_Paper_Roll'],22,yaw=-60,el=15,rot='fit',W=32,gain=1.2); a('i_smoke',kit('smokebomb'),None,18,rot='fit',W=32)
ns=sorted(O); i,k=int(sys.argv[2]),int(sys.argv[3]); ns=ns[i::k]
if len(sys.argv)>4: ns=[n for n in ns if any(q in n for q in sys.argv[4].split(','))]
ns.sort(key=lambda n:O[n]['f']); cur=None
for n in ns:
    j=O[n]
    if j['f']!=cur or j['t'] or j['g'] or j['rot']:
        s=reset(6); cur=None
        if j['f']=='INGOT':
            bpy.ops.mesh.primitive_cube_add(); o=bpy.context.object; o.scale=(1.1,.5,.32); 
            for v in o.data.vertices:
                if v.co.z>0: v.co.x*=.8; v.co.y*=.66
            m=o.modifiers.new('b','BEVEL'); m.width=.12; m.segments=2; mt=bpy.data.materials.new('Iron'); mt.use_nodes=True; o.data.materials.append(mt); new=[o]
        else: new=imp(j['f']); cur=j['f'] if not(j['t'] or j['g'] or j['rot']) else None
        for o in new:
            if o.type=='ARMATURE' and o.animation_data: o.animation_data.action=None
    ms=[o for o in new if o.type=='MESH']; sel=ms
    if j['nodes']:
        nd=j['nodes']
        def names(o): return [o.name]+([o.parent.name] if o.parent else [])
        if nd[0]=='T':
            lf=[o for o in ms if nd[1] in names(o)]; root=lf[0]; 
            c=np.mean(np.array([np.array(root.matrix_world@Vector(b)) for b in root.bound_box]),0)
            tr=min([o for o in ms if (o.name.startswith('Object_') and not any(x in (o.parent.name if o.parent else '') for x in('leaves','stone','bush','log','fern','grass','ceps','stump','agaric','mushroom','flower','chanter')))],key=lambda o:np.hypot(*(np.mean(np.array([np.array(o.matrix_world@Vector(b)) for b in o.bound_box]),0)-c)[:2])); sel=lf+[tr]
        else: sel=[o for o in ms if any(x.startswith(q) for q in nd for x in names(o))]
    if isinstance(j['t'],tuple) and j['t'][0]=='pick': sel=[o for o in sel if any(j['t'][1] in x for x in names(o))][:1]
    for o in ms: o.hide_render=o not in sel
    if not sel: print('@@MISS',n); continue
    mats={sl.material for o in sel for sl in o.material_slots if sl.material}
    fn=j['t']
    if callable(fn) or fn=='snow':
        done=set()
        for m in mats:
            for nd in (m.node_tree.nodes if m.node_tree else []):
                if nd.type=='TEX_IMAGE' and nd.image and nd.image.name not in done:
                    im=nd.image; done.add(im.name); x=np.empty(im.size[0]*im.size[1]*4,'f'); im.pixels.foreach_get(x); x=x.reshape(-1,4); q=x[:,:3]
                    if fn=='snow': L=q.mean(-1,keepdims=True); gr=q[:,1]>q[:,0]*1.02; x[:,:3]=np.where(gr[:,None],np.clip(L*np.array([1.7,2.0,2.3])*1.25,0,1),q)
                    else: x[:,:3]=fn(q)
                    im.pixels.foreach_set(x.ravel()); im.update()
                if nd.type=='BSDF_PRINCIPLED' and not nd.inputs['Base Color'].is_linked:
                    b=nd.inputs['Base Color']; q=np.array(b.default_value[:3])[None]
                    b.default_value=(*(fn(q)[0] if callable(fn) else q[0]),1)
    if isinstance(fn,tuple) and fn[0] in('mat','col'):
        for m in mats:
            if fn[0]=='col' or fn[1] in m.name:
                b=m.node_tree.nodes.get('Principled BSDF'); c=np.array(fn[-1])*.42
                for l in list(b.inputs['Base Color'].links): m.node_tree.links.remove(l)
                b.inputs['Base Color'].default_value=(*np.clip(c**1.6*1.4,0,1),1); b.inputs['Metallic'].default_value=0
    if j['g']:
        for m in mats:
            if n in('lantern','i_lantern') and 'Yellow' not in m.name and 'Light' not in m.name: continue
            b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Emission Color'].default_value=(*(np.array(j['g'])*.4),1); b.inputs['Emission Strength'].default_value=1 if 'crys' not in n else .35
    if j['rot']=='diag': # align longest axis into screen diagonal
        lo,hi=bbox(sel); d=hi-lo; ax=int(np.argmax(d)); up=[Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))][ax]; thin=int(np.argmin(d)); th=[Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))][thin]; oth=th.cross(up)
        flip=-1 if n.startswith(('i_pick','i_axe_','i_hammer')) else 1
        B=Matrix((up*flip,oth,th)).transposed(); T=Matrix((Vector((.7071,0,.7071)),Vector((-.7071,0,.7071)),Vector((0,-1,0)))).transposed(); R=(T@B.transposed()).to_4x4()
        root={}
        for o in new:
            if o.parent is None: root[o]=1
        for o in root: o.matrix_world=R@o.matrix_world
        bpy.context.view_layer.update()
    lo,hi=bbox(sel); c=(lo+hi)/2; k_=3; y=math.radians(j['yaw']); el=math.radians(j['el'])
    wx=abs(math.sin(y))*(hi-lo)[0]+abs(math.cos(y))*(hi-lo)[1]; hz=(hi-lo)[2]*math.cos(el)+math.sin(el)*(abs(math.cos(y))*(hi-lo)[0]+abs(math.sin(y))*(hi-lo)[1])
    if j['W']: W=H=j['W']; p=max(wx,hz)/(j['h']-2)
    else: p=hz/j['h']; H=int(math.ceil(j['h']+3)); W=int(math.ceil(wx/p+4)); W+=W%2
    cam_side(j['yaw'],j['el'],c,p/k_,W*k_,H*k_); cc,nn=pixelize(*render(),k=k_,gain=j['gain'])
    if not j['W']: # trim, keep bottom
        al=cc[...,3]>0; ys=np.where(al.any(1))[0]; xs=np.where(al.any(0))[0]; cc=cc[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; nn=nn[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    Image.fromarray(cc).save(f'obj/{n}.png'); Image.fromarray(nn).save(f'obj/{n}_n.png'); print('@@',n,cc.shape,flush=True)
