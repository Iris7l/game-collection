# 三套 CC0 动作 → 统一骨架的紧凑动作包
import json,struct,glob,numpy as np
from scipy.spatial.transform import Rotation as R,Slerp
X='ext/'
BN=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[f'{b}_{s}' for s in'lr' for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot')]
U1=X+'ual2/Universal Animation Library[Standard]/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'
U2=X+'ual2/Universal Animation Library 2[Standard]/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'
K=X+'KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/Skeleton_Warrior.glb'
def ue(n):return {'head':'Head'}.get(n,n)
def kk(n):
    if n in('pelvis',):return 'hips'
    b,_,s=n.rpartition('_')
    return {'spine_01':'spine','spine_02':'spine','spine_03':'chest','neck_01':'chest','head':'head'}.get(n) or {'clavicle':'chest','upperarm':'upperarm.','lowerarm':'lowerarm.','hand':'hand.','thigh':'upperleg.','calf':'lowerleg.','foot':'foot.'}[b]+(s if b!='clavicle' else '')
class G:
    def __init__(s,f,mp):
        b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+l]);s.b=b[28+l:];s.mp=mp;N=s.j['nodes'];s.par={}
        for i,n in enumerate(N):
            for c in n.get('children',[]):s.par[c]=i
        s.ix={n.get('name'):i for i,n in enumerate(N)};s.N=N
        s.rot=[np.array(n.get('rotation',[0,0,0,1.])) for n in N];s.tr=[np.array(n.get('translation',[0,0,0.])) for n in N]
        # 绑定姿势以蒙皮的逆矩阵为准
        sk=s.j['skins'][0];ib=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);s.bind={j:np.linalg.inv(m) for j,m in zip(sk['joints'],ib)}
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);dt={5126:'<f4',5122:'<i2',5120:'i1',5123:'<u2'}[a['componentType']]
        x=np.frombuffer(s.b,dt,a['count']*c,o).astype('f8');return (x/32767 if dt=='<i2' else x/127 if dt=='i1' else x).reshape(-1,c)
    def ev(s,an,fps=30,t0=0,t1=None):
        A=next(a for a in s.j['animations'] if a['name']==an);T=max(s.j['accessors'][q['input']]['max'][0] for q in A['samplers']);t1=min(t1 or T,T);n=max(2,int(round((t1-t0)*fps))+1);t=np.linspace(t0,t1,n)
        rot={i:R.from_quat(np.repeat(r[None],n,0)) for i,r in enumerate(s.rot)};tr={i:np.repeat(r[None],n,0) for i,r in enumerate(s.tr)}
        for c in A['channels']:
            i=c['target'].get('node');q=A['samplers'][c['sampler']];tt=s.acc(q['input']).ravel();v=s.acc(q['output'])
            if q.get('interpolation')=='CUBICSPLINE':v=v.reshape(len(tt),3,-1)[:,1]
            if c['target']['path']=='rotation':
                if len(tt)<2:rot[i]=R.from_quat(np.repeat(v[:1],n,0));continue
                rot[i]=Slerp(tt,R.from_quat(v))(np.clip(t,tt[0],tt[-1]))
            elif c['target']['path']=='translation':tr[i]=np.stack([np.interp(t,tt,v[:,k]) for k in range(3)],1)
        g={};p={}
        def w(i):
            if i in g:return
            q=s.par.get(i)
            if q is None:g[i]=rot[i];p[i]=tr[i]
            else:w(q);g[i]=g[q]*rot[i];p[i]=p[q]+g[q].apply(tr[i])
        out=[]
        ids=[s.ix[s.mp(b)] for b in BN]
        for i in ids:w(i)
        Q=np.stack([(g[i]*R.from_matrix(s.bind[i][:3,:3]/np.cbrt(np.linalg.det(s.bind[i][:3,:3]))).inv()).as_quat() for i in ids],1)
        for b in range(Q.shape[1]):
            for f in range(1,n):
                if Q[f,b]@Q[f-1,b]<0:Q[f,b]*=-1
        P=lambda b:s.bind[s.ix[s.mp(b)]][:3,3];leg=np.linalg.norm(P('thigh_l')-P('calf_l'))+np.linalg.norm(P('calf_l')-P('foot_l'))
        r=(p[ids[0]]-P('pelvis')*[0,0,0])/leg
        return Q,r,(t1-t0)
    def rest(s):
        P=lambda b:s.bind[s.ix[s.mp(b)]][:3,3];d={}
        for a in'lr':
            for k,c in(('clavicle','upperarm'),('upperarm','lowerarm'),('lowerarm','hand'),('thigh','calf'),('calf','foot')):v=P(f'{c}_{a}')-P(f'{k}_{a}');d[f'{k}_{a}']=(v/np.linalg.norm(v)).round(4).tolist()
            # 手掌
            v=P(f'hand_{a}')-P(f'lowerarm_{a}')
            for c in(f'middle_01_{a}',f'handslot.{a}'):
                if c in s.ix and s.ix[c] in s.bind:v=s.bind[s.ix[c]][:3,3]-P(f'hand_{a}')
            d[f'hand_{a}']=(v/np.linalg.norm(v)).round(4).tolist()
        d['py']=float(P('pelvis')[1]/(np.linalg.norm(P('thigh_l')-P('calf_l'))+np.linalg.norm(P('calf_l')-P('foot_l'))));return d
A,B,C=G(U1,ue),G(U2,ue),G(K,kk)
L=dict(
 idle=(A,'Idle_Loop',1),run=(A,'Jog_Fwd_Loop',1),sprint=(A,'Sprint_Loop',1),walk=(A,'Walk_Loop',1),shoot=(A,'Pistol_Shoot'),aim=(A,'Pistol_Idle_Loop',1),hit=(A,'Hit_Chest'),die=(A,'Death01'),sidle=(A,'Sword_Idle',1),
 cast=(A,'Spell_Simple_Idle_Loop',1),castoff=(A,'Spell_Simple_Shoot'),crouch=(A,'Crouch_Fwd_Loop',1),roll=(A,'Roll'),punch=(A,'Punch_Cross'),fall=(A,'Jump_Loop',1),land=(A,'Jump_Land'),
 sa=(B,'Sword_Regular_A'),sar=(B,'Sword_Regular_A_Rec'),sb=(B,'Sword_Regular_B'),sbr=(B,'Sword_Regular_B_Rec'),sc=(B,'Sword_Regular_C'),sdash=(B,'Sword_Dash'),heavy=(B,'Sword_Heavy_Combo'),
 zidle=(B,'Zombie_Idle_Loop',1),zwalk=(B,'Zombie_Walk_Fwd_Loop',1),zatk=(B,'Zombie_Scratch'),shield=(B,'Idle_Shield_Loop',1),shdash=(B,'Shield_Dash'),lantern=(B,'Idle_Lantern_Loop',1),throw=(B,'OverhandThrow'),knock=(B,'Hit_Knockback'),slide=(B,'Slide_Loop',1),hook=(B,'Melee_Hook'),rise=(B,'LayToIdle'),
 chop2=(C,'2H_Melee_Attack_Chop'),spin2=(C,'2H_Melee_Attack_Spin'),slice2=(C,'2H_Melee_Attack_Slice'),jchop=(C,'1H_Melee_Attack_Jump_Chop'),raise_=(C,'Spellcast_Raise'),summon=(C,'Spellcast_Summon'),shoot2=(C,'2H_Ranged_Shoot'),aim2=(C,'2H_Ranged_Aiming',1),dual=(C,'Dualwield_Melee_Attack_Slice'),taunt=(C,'Taunt'),spawn=(C,'Spawn_Ground'),idle2=(C,'2H_Melee_Idle',1),dodge=(C,'Dodge_Forward'))
J={'bones':BN,'rest':[g.rest() for g in(A,B,C)],'clips':{}};buf=b''
for k,(g,n,*lp) in L.items():
    q,r,T=g.ev(n);q=(q*32767).round().astype('<i2');r=(r*8192).round().clip(-32767,32767).astype('<i2');J['clips'][k.strip('_')]=dict(o=len(buf),n=len(q),T=round(T,3),s=(A,B,C).index(g),l=1 if lp else 0);buf+=q.tobytes()+r.tobytes()
h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open('assets/anim.bin','wb').write(np.array([len(h)],'<u4').tobytes()+h+buf);print(len(J['clips']),(len(buf)+len(h))//1024,'KB')
for g in(A,B,C):print({k:v for k,v in g.rest().items() if k[-1]=='l'})
