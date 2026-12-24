import bpy,sys,os,json,math,numpy as np
from PIL import Image
for ch,tri in(('man',2600),('woman',2600)):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'assets_raw/chr/d/{ch}.glb')
    o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices));bpy.context.view_layer.objects.active=o;o.select_set(True)
    for m in list(o.modifiers): o.modifiers.remove(m)
    M=o.matrix_world.copy();o.parent=None;o.matrix_world=M;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('d','DECIMATE');m.ratio=tri/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
    me=o.data;me.calc_loop_triangles();L=len(me.loops);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(L,'i4');me.loops.foreach_get('vertex_index',vi)
    nr=np.empty(L*3,'f4');me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);uv=np.empty(L*2,'f4');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    tl=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tl)
    co*=1.68/(co[:,2].max()-co[:,2].min());co[:,2]-=co[:,2].mean()
    rot=lambda v:np.stack([-v[:,2],v[:,1],v[:,0]],1) # x->z, z->-x
    co=rot(co);nr=rot(nr);co[:,2]-=np.percentile(co[:,2],1)
    rec=np.concatenate([co[vi[tl]],nr[tl].round(2),uv[tl].round(5)],1);u,inv=np.unique(rec,axis=0,return_inverse=True)
    pos=u[:,[0,2,1]]*[1,1,-1];nn=u[:,[3,5,4]]*[1,1,-1];uu=u[:,6:8].copy();uu[:,1]=1-uu[:,1]
    np.savez(f'build/lib/sleep_{ch}.npz',meta=json.dumps(dict(parts=[dict(mat='chr_'+ch,alpha='OPAQUE',ds=False,col=[1,1,1,1],r=1,m=1,d=1,n=1,rm=1)],lo=pos.min(0).round(3).tolist(),hi=pos.max(0).round(3).tolist())),p0=pos.astype('f4'),n0=nn.astype('f4'),u0=uu.astype('f4'),i0=inv.astype('u4').ravel())
    print(ch,pos.min(0),pos.max(0),len(pos))
