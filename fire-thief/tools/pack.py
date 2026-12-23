# 人物、物件压缩打包
import subprocess,os,glob,json
from PIL import Image
G='';W=G+'assets/';cli=G+'node_modules/.bin/gltf-transform'
run=lambda *a:subprocess.run([cli,*a],stdout=-3,stderr=-3,check=True)
big=('hero','b1','b2','b3')
for p in sorted(glob.glob(G+'out/char/*.glb')):
    n=os.path.basename(p)[:-4];d=W+f'm/{n}.glb'
    if not os.path.exists(d) or os.path.getmtime(p)>os.path.getmtime(d):run('weld',p,'/tmp/x.glb');run('quantize','/tmp/x.glb',d)
RIG=['orb','bug','turret','urn','gate','brazier','table','pillar1','pillar2','pillar3']
import bpy
for n in RIG:
    s=G+f'out/prop/p_{n}.glb';d=W+f'm/{n}.glb'
    if os.path.exists(d) and os.path.getmtime(s)<os.path.getmtime(d):continue
    # 去掉贴图，摆正：底在 0，正面朝 +z，高 1
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=s);ms=[o for o in bpy.data.objects if o.type=='MESH'];bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.object;mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
    from mathutils import Matrix
    V=[v.co for v in o.data.vertices];lo=[min(v[i] for v in V) for i in range(3)];hi=[max(v[i] for v in V) for i in range(3)];h=hi[2]-lo[2]
    o.data.transform(Matrix.Rotation(-1.5707963,4,'Z')@Matrix.Scale(1/h,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    o.data.materials.clear();m=bpy.data.materials.new('tp');o.data.materials.append(m)
    for q in o.data.polygons:q.material_index=0
    for x in list(bpy.data.objects):
        if x!=o:bpy.data.objects.remove(x)
    bpy.ops.export_scene.gltf(filepath='/tmp/y.glb',export_format='GLB',export_yup=True,export_animations=False,export_attributes=False);run('weld','/tmp/y.glb','/tmp/x.glb');run('quantize','/tmp/x.glb',d)
for p in glob.glob(G+'out/tex/x_*.jpg'):
    n=os.path.basename(p)[2:-4];s=1024 if n in big or n in('husk','gun','monk','shield','blade','brute','gate') else 768;d=W+f't/x_{n}.webp'
    if not os.path.exists(d) or os.path.getmtime(p)>os.path.getmtime(d):Image.open(p).resize((s,s),Image.LANCZOS).save(d,quality=84,method=5)
print({r:sum(os.path.getsize(x) for x in glob.glob(W+r+'/*'))//1024 for r in('m','t')})
