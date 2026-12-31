import sys; sys.path.insert(0,'/home/user/sun-violation/tools')
from common import *
import json
RAW='/tmp/claude-0/s/011964732488/scratchpad/raw/pp/'; OUT='/home/user/sun-violation/assets/models/'
ROT=json.load(open('/home/user/sun-violation/tools/rot.json')) if os.path.exists('/home/user/sun-violation/tools/rot.json') else {}
names=sys.argv[1:] or sorted(f[:-4] for f in os.listdir(RAW) if f.endswith('.glb'))
for k in names:
  try:
    reset(); bpy.ops.import_scene.gltf(filepath=RAW+k+'.glb')
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.polygons)]
    V=[];F=[];C=[]
    dg=bpy.context.evaluated_depsgraph_get(); cache={}
    for o in obs:
        if 'Icosphere' in o.name and len(o.data.polygons)<100 and o.parent is None and len(obs)>1: continue
        ev=o.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles(); mw=o.matrix_world; flip=mw.determinant()<0
        base=len(V); V+= [tuple(mw@v.co) for v in me.vertices]
        uvl=me.uv_layers.active; cal=me.color_attributes.active_color if len(me.color_attributes) else None
        for t in me.loop_triangles:
            m=o.material_slots[t.material_index].material if len(o.material_slots) else None
            col=np.array([.6,.6,.6]); 
            if m and m.use_nodes:
                bs=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED']
                if bs:
                    inp=bs[0].inputs['Base Color']; col=np.array(inp.default_value[:3])
                    im=[n for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
                    if inp.is_linked and im and uvl:
                        I=im[0].image
                        if I.name not in cache:
                            a=np.array(I.pixels[:],dtype='f').reshape(I.size[1],I.size[0],-1)[:,:,:3]; cache[I.name]=a
                        a=cache[I.name]; uv=np.mean([uvl.data[l].uv[:] for l in t.loops],0)
                        px=a[int((uv[1]%1)*(a.shape[0]-1)),int((uv[0]%1)*(a.shape[1]-1))]
                        col=np.array(srgb2lin(px)) if I.colorspace_settings.name=='sRGB' else px
                    elif inp.is_linked and not im and cal: col=np.array(cal.data[t.loops[0] if cal.domain=='CORNER' else t.vertices[0]].color[:3])
            f=[base+i for i in t.vertices]; F.append(f[::-1] if flip else f); C.append(col)
        ev.to_mesh_clear()
    V=np.array(V); C=np.array(C)
    lo,hi=V.min(0),V.max(0); V=(V-(lo+hi)/2)/ (hi-lo).max()
    r=ROT.get(k,[0,0,0]); R=np.array(Matrix.Rotation(math.radians(r[2]),3,'Z')@Matrix.Rotation(math.radians(r[1]),3,'Y')@Matrix.Rotation(math.radians(r[0]),3,'X')); V=V@R.T
    reset(); me=bpy.data.meshes.new(k); me.from_pydata([tuple(v) for v in V],[],F); 
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    # unify palette: sRGB, saturation up, lift blacks, compress whites
    s=lin2srgb(C); g=s.mean(1,keepdims=True); s=g+(s-g)*1.22; s=np.clip(s*0.88+0.045,0.03,0.95)
    s=np.repeat(s,3,0); ca.data.foreach_set('color',np.concatenate([s,np.ones((len(s),1))],1).astype('f').ravel())
    ob=bpy.data.objects.new(k,me); bpy.context.scene.collection.objects.link(ob); me.update()
    bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    n0=len(F)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm,dist=1e-5,edges=bm.edges); bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    lim=5000
    if n0>lim:
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bm.to_mesh(me); bm.free()
        md=ob.modifiers.new('d','DECIMATE'); md.ratio=lim/n0; bpy.ops.object.modifier_apply(modifier='d')
    finish(ob,OUT+k+'.glb'); print('OK',k,n0,len(me.polygons),flush=True)
  except Exception as e: print('ERR',k,repr(e)[:200],flush=True)
