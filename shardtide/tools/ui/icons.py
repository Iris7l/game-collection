"""python3 icons.py OUT SIZE [ids...]   |   python3 icons.py OUT SIZE --glb DIR   (re-render from final game models)"""
import sys, os, math, time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, figs, numpy as np
from mathutils import Vector
OUT,SZ=sys.argv[1],int(sys.argv[2]); ids=sys.argv[3:]; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); figs.materials(); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('SPP',40)); sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=SZ; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; e=w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load('tools/dl/umhlanga_sunrise.hdr'); w.node_tree.links.new(e.outputs[0],w.node_tree.nodes['Background'].inputs[0]); w.node_tree.nodes['Background'].inputs[1].default_value=.30
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'
def light(d,e,s,c): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=c; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); return o,Vector(d).normalized(),e
rig=[light((.7,-1.2,1.5),105,1.6,(1,.86,.68)),light((-1.2,.9,.9),120,1.2,(.62,.82,1)),light((.9,1.2,.3),22,2.5,(.75,.9,1))]
ZOOM={'xt_spear':.74,'xt_heron':.92}
def shot(objs,name):
    P=np.array([o.matrix_world@v.co for o in objs for v in o.data.vertices]); c=(P.min(0)+P.max(0))/2; big=name[3:] in ''.join(figs.BUILD) or name.startswith('r_')
    az,el=(-.72,.42) if name in figs.UNITS else (-.62,.52); d=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el))); q=(-d).to_track_quat('-Z','Y'); M=np.array(q.to_matrix()); s=(P-c)@M; lo,hi=s.min(0),s.max(0); ext=max(hi[0]-lo[0],hi[1]-lo[1]); cc=Vector(c)+q@Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,0)); cam.location=cc+d*20; cam.rotation_euler=q.to_euler(); cam.data.ortho_scale=ext*1.08*ZOOM.get(name,1)
    for o,dd,e in rig: o.location=cc+dd*ext*1.5; o.rotation_euler=(-dd).to_track_quat('-Z','Y').to_euler(); o.data.energy=e*(ext/2.2)**2; o.data.size=ext*.8
    sc.render.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
if ids and ids[0]=='--glb':
    d=ids[1]
    for fn in sorted(os.listdir(d)):
        if fn.endswith('.glb'):
            bpy.ops.import_scene.gltf(filepath=f'{d}/{fn}'); ob=[o for o in bpy.context.selected_objects if o.type=='MESH']; bpy.context.view_layer.update()
            pal=['W' if fn.startswith('zz') else ('G' if fn.startswith('xt') else 'I'),'W' if fn.startswith('xt') else 'A','C','K','O','R','E','T']
            for o in ob:
                a=o.data.color_attributes[0] if o.data.color_attributes else None; o.data.materials.clear(); [o.data.materials.append(figs.MATS[p]) for p in pal]
                if a:
                    for p in o.data.polygons:
                        k=a.data[p.loop_start if a.domain=='CORNER' else p.vertices[0]].color[2]; p.material_index=min(7,int(round(k*8)))
            shot(ob,fn[:-4]); [bpy.data.objects.remove(o) for o in list(sc.objects) if o not in [cam]+[r[0] for r in rig]]
else:
    for i in ids or figs.UNITS+figs.BUILD+figs.MISC:
        t=time.time(); ob=figs.make(i); bpy.context.view_layer.update(); shot(ob,i); [bpy.data.objects.remove(o) for o in ob]; print('ICON',i,round(time.time()-t,1),flush=True)
