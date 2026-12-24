import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
import bpy,math,sys
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=f'{ROOT}/art_src/out/props.blend'); sc=bpy.context.scene; D=bpy.data.objects
for o in D: o.hide_render=True
def P(n,z=0,s=1): return (n,z,s)
pl=lambda f:[P('plate'),P(f,.05,1.05)]
J=dict(tomato_egg=pl('f_tomato_egg'),greens_d=pl('f_greens'),pepper_pork=pl('f_pepper_pork'),shrimp_egg=pl('f_shrimp_egg'),egg_rice=pl('f_egg_rice'),shrimp_rice=pl('f_shrimp_rice'),
 noodles_green=[P('bowl'),P('f_noodles_green',.2)],tomato_egg_noodle=[P('bowl'),P('f_noodles',.17),P('f_tomato_egg',.3,.78)],pork_noodle=[P('bowl'),P('f_noodles',.17),P('f_pepper_pork',.3,.78)],
 tomato_egg_rice=[P('plate'),P('f_rice',.05,1.1),P('f_tomato_egg',.2,.85)],pork_rice=[P('plate'),P('f_rice',.05,1.1),P('f_pepper_pork',.2,.85)],xlb=[P('steam_tray'),P('f_xlb',.05,1.05)],shrimp_dump=[P('steam_tray'),P('f_shrimp_dump',.05,1.02)])
for k in 'tomato tomato_c egg greens greens_c pepper pepper_c meat meat_c shrimp noodle dough rice tea plate plate_dirty wok pot steamer lantern table coin st_board st_sink st_dishwasher st_rice st_tea chili st_stove stool shoe cleaver tipjar bench board_sign'.split(): J['i_'+k]=[P(k)]
J['i_steamer']=[P('steamer'),P('steamer_lid',.5)]
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.93,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=D.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=2.6; l.data.angle=.3; l.rotation_euler=(.6,.35,.5); sc.collection.objects.link(l)
cam=D.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=144; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
an=math.radians(52); ud=Vector((0,math.cos(an),math.sin(an))); rt=Vector((1,0,0)); bk=Vector((0,-math.sin(an),math.cos(an))); cam.rotation_euler=(an,0,0)
part=int(sys.argv[-1])
if part==9: J={k:v for k,v in J.items() if k in('i_shoe','i_cleaver','i_tipjar','i_bench','i_board_sign')}
ALL9=part==9
for i,(k,ps) in enumerate(J.items()):
    if not ALL9 and i%3!=part: continue
    us=[];rs=[]
    for n,z,s in ps:
        o=D[n]; o.hide_render=False; o.scale=(s,)*3; o.location=(0,0,z)
        for v in o.data.vertices: p=v.co*s+Vector((0,0,z)); us.append(p.dot(ud)); rs.append(p.x)
    cu,cr=(min(us)+max(us))/2,(min(rs)+max(rs))/2; cam.data.ortho_scale=max(max(us)-min(us),max(rs)-min(rs))*1.06; cam.location=ud*cu+rt*cr+bk*20
    sc.render.filepath=f'{ROOT}/project/assets/icons/{k}.png'; bpy.ops.render.render(write_still=True)
    for n,_,_ in ps: D[n].hide_render=True
