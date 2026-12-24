# CMU BVH segments -> canonical per-bone world rotations (y-up, facing +Z), 24 fps, for load-time retargeting
import sys,os,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bvh import *
MAP=[('Hips','Hips'),('Spine','LowerBack'),('Spine1','Spine'),('Spine2','Spine1'),('Neck','Neck1'),('Head','Head')]+[(s+a,s+a) for s in('Left','Right') for a in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot')]
FPS=24
# name: file,t0,t1,speed,loop(0 none,1 cycle,2 pingpong),reverse
C=dict(
 idle=('120_22',.1,1.5,.5,2,0), idle_f=('137_33',3.0,7.5,.8,2,0), stand=('137_33',12.5,16.5,.8,2,0),
 walk_a=('104_41',3.4,10.6,1,1,0), walk_b=('120_22',5.0,9.4,1,1,0), walk_c=('91_25',4.0,9.8,1,1,0), walk_d=('77_22',5.4,11.4,.9,1,0),
 stalk=('104_02',1.0,5.6,1,1,0), stomp=('104_03',4.0,9.5,1,1,0),
 atk_a=('02_07',6.5,8.6,1.15,0,0), atk_b=('02_05',5.1,6.4,1.0,0,0), lunge=('144_17',4.0,6.0,1.2,0,0), roar=('56_03',10.0,12.6,1.0,0,0), swat=('76_05',.4,1.9,1.1,0,0),
 fall_b=('90_18',.45,2.3,1.1,0,0), fall_f=('140_01',.3,4.3,2.4,0,1), up_b=('140_08',.3,5.6,1.7,0,0), up_f=('140_01',.3,5.2,1.6,0,0),
 crawl=('133_01',4.2,8.0,1,1,0), lie=('140_08',.0,.4,.2,2,0))
def m2q(M):
    q=np.zeros((len(M),4));
    for i,m in enumerate(M):
        w,v=np.linalg.eigh(np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[1,0]+m[0,1],m[1,1]-m[0,0]-m[2,2],0,0],[m[2,0]+m[0,2],m[2,1]+m[1,2],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m.trace()]])/3)
        q[i]=v[:,-1]
        if i and q[i]@q[i-1]<0:q[i]*=-1
    return q
out={'fps':FPS,'bones':[a for a,b in MAP],'clips':{}};blob=[]
for name,(f,t0,t1,sp,loop,rev) in C.items():
    J,D,ft=load(f'assets_raw/cmu/{f}.bvh');ix={j['n']:i for i,j in enumerate(J)}
    n=int((t1-t0)/sp*FPS)+1;fr=np.clip(((t0+np.arange(n)*sp/FPS)/ft).astype(int),1,len(D)-1)
    if rev: fr=fr[::-1]
    R,P=fk(J,D[fr]);rest,restP=fk(J,D[:1]*0)
    if name=='idle': rd={a:None for a,_ in MAP}
    hipH=P[ix['Hips'],0,1]*0+restP[ix['Hips'],0,1]-min(restP[:,0,1])
    hips=P[ix['Hips']]
    # yaw
    fz=R[ix['Hips']][:,:,2];
    ref=n-1 if rev else 0
    if loop==1: v=hips[-1]-hips[0];yaw=np.arctan2(v[0],v[2])
    else:
        k=ref if name not in('up_b','up_f','lie') else n-1
        if name=='lie': R0,P0=fk(J,D[[int(5.2/ft)]]);fz=R0[ix['Hips']][:,:,2];k=0
        yaw=np.arctan2(fz[k,0],fz[k,2])
    Y=rot('Y',np.array([-yaw]))[0]
    Q=np.stack([m2q(Y@R[ix[b]]) for a,b in MAP]) # B,n,4
    p=(hips@Y.T)/hipH; floor=min(P[ix[e]][:,1].min() for e in('LeftFoot_end' if 'LeftFoot_end' in ix else 'LeftToeBase','RightToeBase'))/hipH
    speed=0
    if loop==1:
        # best loop: minimise pose distance
        best=None
        X=np.concatenate([Q.transpose(1,0,2).reshape(n,-1)],1)
        mn=int((1.5 if name=='walk_d' else .8)*FPS)
        for i in range(0,n-mn):
            for j in range(i+mn,n-2):
                def df(a,b): 
                    d=np.abs((Q[:,a]*Q[:,b]).sum(1));return (1-d).sum()
                e=df(i,j)+df(i+1,j+1)-0.0008*(j-i)
                if best is None or e<best[0]: best=(e,i,j)
        e,i,j=best;speed=float((p[j,2]-p[i,2])/((j-i)/FPS));L=j-i
        Q=Q[:,i:j+1].copy();p=p[i:j+1].copy()
        t=np.linspace(0,1,L+1)
        p[:,2]-=t*(p[-1,2]-p[0,2]);p[:,0]-=t*(p[-1,0]-p[0,0]);p[:,1]-=t*(p[-1,1]-p[0,1])
        B=min(6,L//4)
        for k in range(B):
            w=(k+1)/(B+1);a=L-B+1+k
            for b in range(len(MAP)):
                q0=Q[b,0]*np.sign(Q[b,0]@Q[b,a] or 1);q=(1-w*.999)*Q[b,a]+w*.999*q0;Q[b,a]=q/np.linalg.norm(q)
        print(name,'loop',round(e,3),'frames',L,'speed(hipH/s)',round(speed,2))
    p[:,0]-=p[ref if ref<len(p) else 0,0];p[:,2]-=p[ref if ref<len(p) else 0,2];p[:,1]-=floor if name not in('up_b','lie','up_f','fall_f','fall_b') else 0
    if name in('up_b','up_f','fall_f','fall_b','lie'):
        # ground these by the lowest joint over time
        p[:,1]-= P[:,:,1].min()/hipH
    if loop==2: Q=np.concatenate([Q,Q[:,-2::-1]],1);p=np.concatenate([p,p[-2::-1]])
    n=len(p)
    a=np.concatenate([(np.transpose(Q,(1,0,2)).reshape(n,-1)*32767),np.clip(p,-7.9,7.9)*4096],1).round().astype('<i2')
    out['clips'][name]=dict(o=sum(len(x) for x in blob)//2,n=n,loop=int(loop>0),speed=speed);blob.append(a.tobytes())
J,D,ft=load('assets_raw/cmu/120_22.bvh');ix={j['n']:i for i,j in enumerate(J)}
def off(c): 
    v=J[ix[c]]['o'];return (v/np.linalg.norm(v)).round(4).tolist()
out['dirs']={}
for s in('Left','Right'):
    out['dirs'].update({s+'Arm':off(s+'ForeArm'),s+'ForeArm':off(s+'Hand'),s+'UpLeg':off(s+'Leg'),s+'Leg':off(s+'Foot'),s+'Foot':off(s+'ToeBase')})
print(out['dirs']);print([j['n'] for j in J])
os.makedirs('dist/a',exist_ok=True);open('dist/a/anim.bin','wb').write(b''.join(blob));json.dump(out,open('src_anim.json','w'));print(sum(map(len,blob)))
for k,v in out['clips'].items(): print(k,v)
