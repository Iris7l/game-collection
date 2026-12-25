# glb：取洞口轮廓写进 meta；webp 合成；交给 gltf-transform 简化
import sys,json,os,struct,math,numpy as np,subprocess
from comp import comp
def acc(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);n={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
    return np.frombuffer(b,dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],count=a['count']*n,offset=o).reshape(-1,n)
def outline(n,w):
    d=open(f'bk/{n}.glb','rb').read();l=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+l]);b=d[28+l:]
    P=np.concatenate([acc(g,b,p['attributes']['POSITION']) for m in g['meshes'] for p in m['primitives']])
    q=P[np.abs(P[:,2])<1e-4][:,:2];q=np.unique(np.round(q,3),axis=0);c=np.array([w/2,1.75])
    a=np.arctan2((q[:,1]-c[1])/1.5,(q[:,0]-c[0])/(w/2));o=np.argsort(a);return [[round(float(x),2),round(float(y),2)] for x,y in q[o]]
M='bk/pack.json';J=json.load(open(M)) if os.path.exists(M) else {}
for n in sys.argv[1:]:
    if n in J and os.path.exists(f'../site/a/r/{n}.glb'):continue
    m=json.load(open(f'bk/{n}.json'))
    if n not in('shaft','house','door','sandgate'):m['out']=outline(n,m['w'])
    im,_=comp(n);im.save(f'../site/a/r/{n}.webp',quality=84,method=6)
    r=min(1,16000*max(1,m['w']/8)/m['tris'])
    t=subprocess.run(['node','nt/opt.mjs',f'bk/{n}.glb',f'../site/a/r/{n}.glb',str(r),'0.004'],check=True,capture_output=True,text=True).stdout.strip();r=t
    J[n]=m;json.dump(J,open(M,'w'));open('../site/js/meta.js','w').write('export const META='+json.dumps(J,separators=(',',':'))+';\n');print(n,m['tris'],r,os.path.getsize(f'../site/a/r/{n}.glb')//1024,os.path.getsize(f'../site/a/r/{n}.webp')//1024,len(m.get('out',[])),flush=True)
