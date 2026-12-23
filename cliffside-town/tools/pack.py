import bpy,numpy as np,sys
from scipy.spatial import cKDTree
d=np.load('/tmp/terr.npz');v,f,ao=d['v'],d['f'],d['ao']
bpy.ops.wm.read_factory_settings(use_empty=True)
m=bpy.data.meshes.new('t');m.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('t',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
k=o.modifiers.new('d','DECIMATE');k.ratio=126000/len(f)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
n=len(e.vertices);p=np.zeros(n*3,np.float32);e.vertices.foreach_get('co',p);p=p.reshape(-1,3);t=np.zeros(len(e.loop_triangles)*3,np.int32);e.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3)
# 去掉背面和底面
c=p[t].mean(1);keep=(c[:,2]>-11.4)&(c[:,1]>-28.5);t=t[keep];u,inv=np.unique(t,return_inverse=True);p=p[u];t=inv.reshape(-1,3)
nm=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);
_,i=cKDTree(v).query(p);a=ao[i]
# 法线方向检查：岩石前面应朝 +z
if (nm[:,2]*np.linalg.norm(nm,axis=1)).sum()<0:t=t[:,::-1]
q=np.round(p*400).astype(np.int16) if abs(p).max()*400<32767 else None
assert q is not None and len(p)<65536,(abs(p).max(),len(p))
A=np.clip((a-.1)/.7*255,0,255).astype(np.uint8)
with open('/home/claude/cliff/assets/cliff.bin','wb') as g:
    g.write(np.array([len(p),len(t)*3],np.uint32).tobytes());g.write(q.tobytes());g.write(b'\0'*((4-(len(q.tobytes())%4))%4));g.write(A.tobytes());g.write(b'\0'*((4-len(A)%4)%4));g.write(t.astype(np.uint16).tobytes())
print(len(p),len(t))
