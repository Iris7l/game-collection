# split.py 组名... : 减面 → 按连通与间距分出单件 → 平面旋正 → 存 out/obj/<组><序号>.npz
import sys,subprocess,numpy as np,trimesh,cv2,os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as CC
G='/home/claude/game/web/node_modules/.bin/gltf-transform'
def minrect(p):
    h=cv2.convexHull(p.astype(np.float32));(_,_),(w,hh),a=cv2.minAreaRect(h);return a
for n in sys.argv[1:]:
    f=f'out/raw/{n}.glb';s=f'out/raw/{n}_s.glb'
    subprocess.run([G,'weld',f,s],capture_output=True);subprocess.run([G,'simplify',s,s,'--ratio','0.27','--error','0.002'],capture_output=True)
    m=trimesh.load(s,process=False,force='scene');g=list(m.geometry.values())[0];T=m.graph.get(m.graph.nodes_geometry[0])[0]
    V=np.asarray(g.vertices)@T[:3,:3].T+T[:3,3];N=np.asarray(g.vertex_normals)@T[:3,:3].T;N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;U=np.asarray(g.visual.uv);F=np.asarray(g.faces)
    im=g.visual.material.baseColorTexture if hasattr(g.visual.material,'baseColorTexture') else g.visual.material.image
    im.convert('RGB').save(f'out/raw/{n}.png')
    # 位置相同的点视为同一点
    k,inv=np.unique(np.round(V,4),axis=0,return_inverse=True);inv=inv.ravel();FF=inv[F]
    r=np.concatenate([FF[:,[0,1]],FF[:,[1,2]]]);c,l=CC(coo_matrix((np.ones(len(r)),(r[:,0],r[:,1])),shape=(len(k),)*2),directed=False)
    # 组件间距小于阈值合并，阈值自适应到 6 件
    t=cKDTree(k);best=None
    for d in(.002,.004,.007,.01,.014,.02,.03,.04):
        p=np.array(list(t.query_pairs(d,output_type='ndarray')));e=l[p];c2,l2=CC(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(c,c)),directed=False)
        lab=l2[l];sz=np.bincount(lab);big=(sz>120).sum();best=(d,lab,sz,big)
        if big<=int(os.environ.get('K',6)):break
    d,lab,sz,big=best;ids=[i for i in np.argsort(-sz) if sz[i]>120]
    cen={i:k[lab==i].mean(0) for i in ids}
    ids.sort(key=lambda i:(-round(cen[i][1]/.25),cen[i][0]-cen[i][2]))
    print(n,'阈值',d,'件数',big,[int(sz[i]) for i in ids],'丢弃',int(sum(sz)-sum(sz[i] for i in ids)))
    for q,i in enumerate(ids):
        fm=lab[FF[:,0]]==i;u,iv=np.unique(F[fm],return_inverse=True);v=V[u];nn=N[u]
        a=minrect(v[:,[0,2]]);a=np.radians(a)
        c_,s_=np.cos(a),np.sin(a);R=np.array([[c_,0,s_],[0,1,0],[-s_,0,c_]]);v=v@R.T;nn=nn@R.T
        v-=(v.min(0)+v.max(0))/2;np.savez(f'out/obj/{n}{q}.npz',v=v,n=nn,u=U[u],f=iv.reshape(-1,3))
