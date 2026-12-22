import sys,struct,json,io,ctypes,numpy as np,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
L=ctypes.CDLL('/home/claude/game/dec.so');L.dec.restype=ctypes.c_long
def run(f,name,tris,tex=2048):
    b=np.memmap(f,dtype=np.uint8,mode='r');n=struct.unpack('<I',bytes(b[12:16]))[0];j=json.loads(bytes(b[20:20+n]));base=20+n+8
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];o=base+v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);sz=np.dtype(dt).itemsize*c
        if st and st!=sz:return np.lib.stride_tricks.as_strided(b[o:],(a['count'],sz),(st,1)).copy().view(dt).reshape(-1,c)
        return np.array(np.frombuffer(b,dtype=dt,count=a['count']*c,offset=o)).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0];at=p['attributes'];P=acc(at['POSITION']).astype(np.float32);N=acc(at['NORMAL']).astype(np.float32);U=acc(at['TEXCOORD_0']).astype(np.float32);I=acc(p['indices']).astype(np.uint32).ravel()
    oP=np.empty_like(P);oN=np.empty_like(N);oU=np.empty_like(U);oI=np.empty_like(I);nv=ctypes.c_long();q=lambda a:a.ctypes.data_as(ctypes.c_void_p);cl=ctypes.c_long
    k=L.dec(q(P),q(N),q(U),cl(len(P)),q(I),cl(len(I)),cl(tris*3),q(oP),q(oN),q(oU),q(oI),ctypes.byref(nv));v=nv.value
    P,N,U,I=oP[:v].copy(),oN[:v].copy(),oU[:v].copy(),oI[:k].copy();N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    os.makedirs('assets/raw',exist_ok=True);np.savez(f'assets/raw/{name}.npz',P=P,N=N,U=U,I=I)
    m=j['materials'][p['material']];pb=m['pbrMetallicRoughness'];roles={'c':pb.get('baseColorTexture'),'o':pb.get('metallicRoughnessTexture'),'n':m.get('normalTexture'),'e':m.get('emissiveTexture')};got=[]
    for r,t in roles.items():
        if not t:continue
        im=j['images'][j['textures'][t['index']].get('source',j['textures'][t['index']].get('extensions',{}).get('EXT_texture_webp',{}).get('source'))];vv=j['bufferViews'][im['bufferView']];o=base+vv.get('byteOffset',0);T=Image.open(io.BytesIO(bytes(b[o:o+vv['byteLength']]))).convert('RGB');s=tex if r in'cn' else tex//2;T=T.resize((s,s),Image.LANCZOS) if T.width>s else T
        T.save(f'assets/raw/{name}_{r}.webp',quality=86 if r=='c' else 84);got.append(r)
    print(name,'tris',k//3,'verts',v,got,pb.get('metallicFactor'),pb.get('roughnessFactor'),flush=True)
if __name__=='__main__':
    U='/mnt/user-data/uploads/'
    for n,f,t in[('hanami','Design_Character_-_Hanami',70),('hizuki','fantasy_armored_warrior_3d_model',70),('akari','anime_girl_3d_model__2_',70),('puppet','horror_puppet_3d_model',60),('king','skeleton_knight_3d_model',55),('mino','minotaur_warrior_3d_model',45),('flame','hellfire_warrior_3d_model_Clone1',45),('necro','skeleton_mage_3d_model',45),('heavy','skeleton_warrior_3d_model',45),('deer','skeleton_warrior_3d_model__1_',45),('zombie','cybernetic_zombie_3d_model',45),('chain','chained_warrior_3d_model',50),('whelp','dragon_3d_model',45),('queen','fantasy_queen_3d_model',40)]: run(U+f+'.glb',n,t*1000)
