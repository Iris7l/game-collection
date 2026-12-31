import bpy, bmesh, numpy as np, math, os
from mathutils import Matrix, Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def srgb2lin(c): return tuple(((x/12.92) if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)
def lin2srgb(a): a=np.clip(a,0,1); return np.where(a<=0.0031308,a*12.92,1.055*a**(1/2.4)-0.055)
def finish(ob, path):
    """write Col + smooth-normal UV2 and export glb. Stored vertex colours are sRGB values (shader converts)."""
    me=ob.data
    n=len(me.loops); vi=np.zeros(n,int); me.loops.foreach_get('vertex_index',vi)
    co=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    fn=np.zeros(len(me.polygons)*3); me.polygons.foreach_get('normal',fn); fn=fn.reshape(-1,3)
    ar=np.zeros(len(me.polygons)); me.polygons.foreach_get('area',ar)
    key=np.round(co*2000).astype(int); uq,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
    acc=np.zeros((len(uq),3))
    ls=np.zeros(len(me.polygons),int); me.polygons.foreach_get('loop_total',ls); fi=np.repeat(np.arange(len(ls)),ls)
    np.add.at(acc,inv[vi],fn[fi]*(np.sqrt(ar[fi])[:,None]+1e-6))
    l=np.linalg.norm(acc,axis=1,keepdims=True); acc=np.where(l>1e-8,acc/np.maximum(l,1e-8),[0,0,1])
    N=acc[inv[vi]]; N=np.stack([N[:,0],N[:,2],-N[:,1]],1)   # to y-up
    s=np.abs(N).sum(1,keepdims=True); p=N/s; o=p[:,:2].copy()
    neg=p[:,2]<0; sg=np.where(p[:,:2]>=0,1,-1)
    o[neg]=((1-np.abs(p[:,[1,0]]))*sg)[neg]
    o=o*.5+.5
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    a=me.uv_layers.new(name='UVMap'); b=me.uv_layers.new(name='SN')
    b=me.uv_layers['SN']; b.data.foreach_set('uv',np.stack([o[:,0],1-o[:,1]],1).astype('f').ravel())
    me.materials.clear(); m=bpy.data.materials.new('m'); me.materials.append(m)
    me.polygons.foreach_set('material_index',np.zeros(len(me.polygons),int))
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob
    me.color_attributes.active_color=me.color_attributes['Col']
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False,export_normals=True,export_texcoords=True)
