# 把单件模型按最佳角度摆进格子并打包 www/a/items.bin + items.json + 贴图
import numpy as np,cv2,json,subprocess,sys
D=json.loads(subprocess.check_output(['node','-e',"import('/home/claude/bag/src/data.js').then(m=>{const o={};for(const k in m.ITEMS)o[k]=m.ITEMS[k].cells;console.log(JSON.stringify(o))})"]))
# id: 件, 视角0-4, 平面旋转, 俯仰, 放大
T=dict(sausage='a0 1 22 10 1.1',baguette='a1 4 90',egg='a2 0 -12 10',toaster='a3 1 0 28',pan='a4 4 0',duck='a5 0 0 22',
banana='b0 2 0 8 1.05',milk='b1 1 0 14',chili='b2 0 0 8',honey='b3 1 0 30 1.25',cheese='b5 4 180 0 1.05',soda='b4 0 0 20 1.05',
cake='c0 0 0 48',coffee='c1 0 0 38 1.3',kettle='c2 0 0 24',umbrella='c3 0 0 8',wrench='c4 1 0 0 1.35',scissors='c5 1 90 0 1.35',
pin='d0 1 48',hammer='d1 3 0 0 1.05',spatula='d2 1 62',glue='d3 0 0 12',golf='d4 1 0',anvil='d5 1 0 26',
tape='e0 0 0 18',lens='e1 0 40 0 1.1',battery='e2 3 0 18',clock='e3 3 0 14',torch='e4 1 8 12',dryer='e5 1 0 8 1.05',
radio='f0 3 0 22 1.35',fan='f1 3 0 12',bulb='f2 0 14 8',strip='f4 4 0 0 1.05',rocket='f3 0 0 0 1.15',glove='f5 0 0 14 1.05',
cactus='g0 0 0 22 1.12',sprout='g1 0 0 24',shroom='g2 0 0 16',flytrap='g3 0 0 18 1.3',sunflower='g4 3 0 0 1.35',melon='g5 0 14 34',
beanie='h0 0 0 14',scarf='h1 0 0 22',jacket='h2 0 0 8',boot='h3 0 0 10',pillow='h4 0 0 0',yarn='h5 0 0 14',
dice='i0 0 0 30',teddy='i1 3 0 10 1.3',sling='i2 3 0 0 1.3',mouse='i3 0 0 14',marble='i4 0 0 12',top='i5 0 0 22',
piggy='j0 0 0 22 1.35',vase='j1 0 0 16 1.25',pearl='j2 4 0 0 1.05',gold='j5 4 90 0 1.0',perfume='j3 3 0 10',watch='j4 0 0',
book='k0 3 0 14',camera='k1 3 0 14',trumpet='k2 3 -28 0 1.3',extin='k3 1 0 8 1.15',thermos='k4 0 0 16 1.05',dumbbell='k5 0 0 20',
hotdog='l0 4 0',friedegg='l2 4 0',pizza='l4 4 0',shake='l5 0 0 20 1.1',latte='l3 4 0 -18 1.35',sodarocket='l7 3 0 0 1.15',
storm='m0 3 0 8 1.1',spring='m1 3 -90 0 1.05',sledge='m2 2 0 0 1.25',spikeglove='m3 0 0 10 1.1',maneater='m4 0 0 14',shroomery='m5 0 0 30 1.25',
bomb='n1 0 0 14 1.15',dragon='n0 1 0 6 1.05',search='n2 0 0 14',boombox='n3 3 0 14',bigfan='n4 0 0 14',sweater='n5 0 0 8',
knight='o1 3 0 12',goldpig='o0 0 0 14',kintsugi='o2 3 0 14 1.2',cannon='o3 0 0 18 1.15',tiercake='o4 0 0 40',queen='o5 1 0 16')
Ry=lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
Rx=lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
Rz=lambda a:np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
V=[Ry(0),Ry(np.pi/2),Ry(np.pi),Ry(-np.pi/2),Rx(np.pi/2)]
def pose(o,v,roll,pitch):
    d=np.load(f'out/obj/{o}.npz');R=Rz(np.radians(roll))@Rx(np.radians(pitch))@V[v];p=d['v']@R.T;n=d['n']@R.T
    # 视平面 x,y → 世界 x,-z ；深度 → 高
    G=np.array([[1,0,0],[0,0,1],[0,-1,0]]);return p@G.T,n@G.T,d['u'],d['f']
def fit(p,w,h,s):
    p=p-(p.min(0)+p.max(0))/2;e=np.ptp(p,axis=0);k=min(w*.94/e[0],h*.94/e[2])*s;p=p*k;p[:,1]*=.82;p[:,1]-=p[:,1].min();return p
def item(id):
    o,v,*r=T[id].split();r=[float(x) for x in r]+[0,0,1][len(r):] if len(r)<3 else [float(x) for x in r]
    c=np.array(D[id]);w,h=c.max(0)+1;p,n,u,f=pose(o,int(v),r[0],r[1]);return fit(p,w,h,r[2]),n,u,f,o[0]
def sub(o,v,roll,pitch,w,h,at,s=1):
    p,n,u,f=pose(o,v,roll,pitch);p=fit(p,w,h,s)+np.array(at);return p,n,u,f,o[0]
C={'golddice':[sub('i0',0,0,30,1,1,(0,0,0))],
 'sunlamp':[sub('g4',3,0,0,1,2,(0,0,0),1.35),sub('f2',0,10,8,.62,.62,(0,.42,-.3))],
 'brick':[sub('h4',0,0,0,2,2,(0,0,0)),sub('d5',1,0,30,1.35,1.35,(0,.75,0))],
 'mice':[sub('i3',0,0,14,1,1,(-.5,0,-.5)),sub('i3',0,0,14,1,1,(.5,0,-.5)),sub('i3',0,0,14,1,1,(-.5,0,.5))],
 'hotpot':[sub('a4',4,0,0,2,2,(0,0,0)),sub('b2',0,-20,0,.8,.8,(-.32,.25,.05)),sub('b2',0,70,0,.8,.8,(.12,.25,.3)),sub('l0',4,20,0,.9,.9,(.02,.25,-.25)),sub('a2',0,20,0,.42,.42,(-.45,.2,.42))]}
buf=bytearray();J={};tot=0
def add(b):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(b);return o
def put(name,p,n,u,f):
    global tot
    lo,hi=p.min(0),p.max(0);q=np.round((p-lo)/(hi-lo+1e-9)*65535).astype(np.uint16);q=np.c_[q,np.zeros(len(q),np.uint16)]
    nn=np.c_[np.round(np.clip(n,-1,1)*127),np.zeros(len(n))].astype(np.int8);uv=np.round((u%1.0000001)*65535).astype(np.uint16);tot+=len(f)
    return dict(p=add(q.tobytes()),n=add(nn.tobytes()),u=add(uv.tobytes()),i=add(f.astype(np.uint16).tobytes()),nv=len(p),ni=int(f.size),lo=np.round(lo,4).tolist(),hi=np.round(hi,4).tolist())
for id in D:
    ps=C.get(id) or [item(id)];J[id]=[{**put(id,*x[:4]),'t':x[4]} for x in ps]
YAW=dict(bear=('c10',-45),raccoon=('c11',-45),panda=('c20',-45),croc=('c21',-45),fox=('c30',-60),hen=('c31',-30),penguin=('c40',-45),owl=('c41',-45),badger=('c50',-55),walrus=('c51',-50))
if len(sys.argv)>1:YAW.update(json.loads(sys.argv[1]))
K={}
for id,(o,y) in YAW.items():
    d=np.load(f'out/obj/{o}.npz');R=Ry(np.radians(y));p=d['v']@R.T;p-=[0,p[:,1].min(),0];p[:,[0,2]]-=(p[:,[0,2]].min(0)+p[:,[0,2]].max(0))/2;p/=np.ptp(p[:,1]);K[id]={**put(id,p,d['n']@R.T,d['u'],d['f']),'t':o[:2]};np.savez(f'out/obj/ch_{id}.npz',v=p-[0,.5,0],n=d['n']@R.T,u=d['u'],f=d['f'])
open('www/a/items.bin','wb').write(buf);json.dump(dict(items=J,chars=K),open('www/a/items.json','w'),separators=(',',':'))
for t in 'abcdefghijklmno':cv2.imwrite(f'www/a/t_{t}.webp',cv2.resize(cv2.imread(f'out/raw/{t}.png'),(1536,1536),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
for t in('c1','c2','c3','c4','c5'):cv2.imwrite(f'www/a/t_{t}.webp',cv2.resize(cv2.imread(f'out/raw/{t}.png'),(1536,1536),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
print('面',tot,'MB',len(buf)/1e6,'缺',[i for i in D if i not in T and i not in C])
