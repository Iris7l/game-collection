import sys,json; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
def sv(n,c,nn): Image.fromarray(c).save(f'spr/{n}.png'); Image.fromarray(nn).save(f'spr/{n}_n.png'); print('@@',n,c.shape)
def go(f,n,yw,h,W,H,el=5,k=2,g=1.25,pitch=0,axis='z'):
    s=reset(8); new=imp(f'dl/tripo/d_{f}.glb'); lo,hi=bbox(new); p=(hi[2]-lo[2])/h; cam_side(yw,el,(lo+hi)/2,p/k,W*k,H*k); c,nn=pixelize(*render(),k=k,gain=g); sv(n,c,nn)
w=sys.argv[2]
if w=='a': go('head','b_wormhead',-90,56,104,72); go('seg','b_wormseg',0,46,72,56); go('hand','b_hand',0,84,64,92); go('hand','b_fist',-45,84,64,92)
if w=='b': go('tower','tower',0,232,120,240,g=1.05)
if w=='c':
    s=reset(8); new=imp('dl/tripo/d_eater.glb'); lo,hi=bbox(new); C=[];N=[]; k=2; h=176; p=(hi[2]-lo[2])/h; ms=[o for o in new if o.type=='MESH']
    for o in ms:
        me=o.data; n=len(me.vertices); a=np.empty(n*3,'f'); me.vertices.foreach_get('co',a); o['b']=0; o_base=a.reshape(-1,3).copy(); ax=int(np.argmax(o_base.max(0)-o_base.min(0))); 
        lo_,hi_=o_base.min(0),o_base.max(0)
        for i in range(8):
            t=i/8*2*math.pi; q=o_base.copy(); z=(q[:,ax]-lo_[ax])/(hi_[ax]-lo_[ax]); oth=[x for x in range(3) if x!=ax]; amp=np.clip(.55-z,0,1)**1.3*.10*(hi_[ax]-lo_[ax])
            for j,x in enumerate(oth): q[:,x]+=amp*np.sin(t+z*7+j*1.6)
            me.vertices.foreach_set('co',q.ravel()); me.update(); cam_side(0,3,(lo+hi)/2,p/k,150*k,184*k); c,nn=pixelize(*render(),k=k,gain=1.45); C.append(c);N.append(nn)
    sv('b_eater',np.concatenate(C,1),np.concatenate(N,1)); json.dump({'size':150,'feet':180,'anims':{'idle':[0,8,8,[]]}},open('spr/b_eater.json','w'))
