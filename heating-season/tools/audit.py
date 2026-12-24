# geometry audit: floors vs. walk height, coplanar overlaps, props in walls / floating / intersecting, item support, decals
import bpy,sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import geo;from geo import *
from mathutils.bvhtree import BVHTree
from collections import defaultdict
random.seed(7);geo.build();geo.pack();A=geo.archmesh()
def bvh(P,I): return BVHTree.FromPolygons([tuple(map(float,p)) for p in P],[tuple(map(int,t)) for t in np.asarray(I).reshape(-1,3)])
P=[];I=[];n=0;tag=[]
for (rm,m),b in A.items(): P.append(b['P']);I.append(b['I']+n);n+=len(b['P']);tag+=[(rm,m)]*(len(b['I'])//3)
AP,AI=np.concatenate(P),np.concatenate(I);arch=bvh(AP,AI)
def rampy(q,x,z):
    if 'ramp' in q: ax,t0,t1,y0,y1=q['ramp'];k=min(1,max(0,((x if ax=='x' else z)-t0)/(t1-t0)));return y0+(y1-y0)*k
    if 'pit' in q:
        a,b,c,d,y=q['pit']
        if a<x<b and c<z<d: return y
    return q['y']
print('== floor vs walk height')
for rid,q in R.items():
    bad=[]
    for x in np.arange(q['x0']+.2,q['x1']-.15,.15):
        for z in np.arange(q['z0']+.2,q['z1']-.15,.3):
            y=rampy(q,x,z);h=arch.ray_cast((x,y+1.2,z),(0,-1,0),9)
            u=arch.ray_cast((x,y+1.2,z),(0,1,0),20)
            if h[0] is None or abs(h[0].y-y)>.2: bad.append((round(x,2),round(z,2),'hole' if h[0] is None else round(h[0].y-y,2)))
            elif u[0] is None or u[0].y-y<1.75: bad.append((round(x,2),round(z,2),'ceil',None if u[0] is None else round(u[0].y-y,2)))
    if bad: print(rid,len(bad),bad[:3],bad[-2:])
print('== coplanar overlaps (z-fighting)')
F=defaultdict(list)
def faces(P,N,I,t):
    for f in np.asarray(I).reshape(-1,3):
        nn=np.cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]]);l=np.linalg.norm(nn)
        if l<1e-7: continue
        nn=nn/l;ax=int(np.argmax(np.abs(nn)))
        if abs(nn[ax])<.9999: continue
        p=P[f];o=[k for k in range(3) if k!=ax];F[(ax,int(np.sign(nn[ax])),round(p[0][ax]/.002))].append((p[:,o].min(0),p[:,o].max(0),t,l/2))
for (rm,m),b in A.items(): faces(b['P'],b['N'],b['I'],('arch',rm,m))
for (rm,m,_),b in BOX.items(): faces(np.concatenate(b['P']),None,np.concatenate(b['I']),('uni',rm,m))
res=defaultdict(lambda:[0,None])
for k,L in F.items():
    mn=np.array([l[0] for l in L]);mx=np.array([l[1] for l in L]);T0=[l[2] for l in L]
    for i in range(len(L)):
        d=np.minimum(mx[i],mx[i+1:])-np.maximum(mn[i],mn[i+1:]);ok=np.where((d>.01).all(1))[0]
        for j in ok:
            j=j+i+1
            if T0[i]==T0[j] : continue
            a=float(np.prod(d[j-i-1]));r=res[(k[0],k[1],T0[i],T0[j])];r[0]+=a/2
            r[1]=(round(k[2]*.002,3),(np.maximum(mn[i],mn[j])).round(2).tolist())
for k,(a,w) in sorted(res.items(),key=lambda t:-t[1][0]):
    if a>.004: print('axis','xyz'[k[0]],'%+d'%k[1],k[2],k[3],'area %.3f'%a,w)
print('== props')
LB={}
def lib(nm):
    if nm not in LB:
        z=np.load(f'build/lib/{nm}.npz');me=json.loads(str(z['meta']));LB[nm]=(np.concatenate([z[f'p{j}'] for j in range(len(me['parts']))]),me)
    return LB[nm]
W=[];pb=[]
for p in PR:
    a=math.radians(p['r']);c,s=math.cos(a),math.sin(a);Ry=np.array([[c,0,s],[0,1,0],[-s,0,c]]);b=math.radians(p['rx']);Rx=np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]])
    w=(lib(p['n'])[0]@(Ry@Rx).T)*p['s']+[p['x'],p['y'],p['z']];W.append(w)
Pp=[];Ip=[];n=0;own=[]
for i,p in enumerate(PR):
    z=np.load(f'build/lib/{p["n"]}.npz');me=json.loads(str(z['meta']));k=0
    for j in range(len(me['parts'])): t=np.asarray(z[f'i{j}'],'i8')+k;k+=len(z[f'p{j}']);Ip.append(t+n);own+=[i]*(len(t)//3)
    Pp.append(W[i]);n+=k
own=np.array(own);props=bvh(np.concatenate(Pp),np.concatenate(Ip))
ub=[];ui=[];n=0
for k,b in BOX.items(): q=np.concatenate(b['P']);ub.append(q);ui.append(np.concatenate(b['I'])+n);n+=len(q)
uni=bvh(np.concatenate(ub),np.concatenate(ui))
def below(x,y,z,skip=None,mx=3):
    best=-99
    for t in(arch,uni):
        h=t.ray_cast((x,y,z),(0,-1,0),mx)
        if h[0] is not None: best=max(best,h[0].y)
    o=y
    for _ in range(12):
        h=props.ray_cast((x,o,z),(0,-1,0),mx)
        if h[0] is None: break
        if own[h[2]]!=skip: best=max(best,h[0].y);break
        o=h[0].y-.002
    return best
for i,p in enumerate(PR):
    q=R[p['room']];w=W[i];lo,hi=w.min(0),w.max(0);sp=span(p['room']);o=[]
    for nm,v in(('x-',q['x0']+T-lo[0]),('x+',hi[0]-q['x1']+T),('z-',q['z0']+T-lo[2]),('z+',hi[2]-q['z1']+T)):
        if v>.06: o.append(f'in wall {nm} {v:.2f}')
    if hi[1]>sp[1]+.05: o.append('in ceiling %.2f'%(hi[1]-sp[1]))
    m=w[w[:,1]<lo[1]+.04];g=max(lo[1]-below(x,lo[1]+.06,z,i) for x,_,z in m[::max(1,len(m)//12)]);gm=min(lo[1]-below(x,lo[1]+.06,z,i) for x,_,z in m[::max(1,len(m)//12)])
    wall=min(lo[0]-q['x0']-T,q['x1']-T-hi[0],lo[2]-q['z0']-T,q['z1']-T-hi[2])<.05;ceil=sp[1]-hi[1]<.06
    if gm>.03 and not wall and not ceil: o.append('floating %.2f'%gm)
    if lo[1]<rampy(q,p['x'],p['z'])-.12 and p.get('solid',1): o.append('sunk %.2f'%(rampy(q,p['x'],p['z'])-lo[1]))
    if o: print(i,p['n'],p['room'],(p['x'],round(p['y'],2),p['z']),p['r'],'; '.join(o))
print('== solid props overlapping')
hull=[]
def obb(i):
    p=PR[i];me=lib(p['n'])[1];lo,hi=np.array(me['lo'])*p['s'],np.array(me['hi'])*p['s'];a=math.radians(p['r']);c,s=math.cos(a),math.sin(a)
    C=np.array([(lo[0],lo[2]),(hi[0],lo[2]),(hi[0],hi[2]),(lo[0],hi[2])]);return np.stack([C[:,0]*c+C[:,1]*s+p['x'],-C[:,0]*s+C[:,1]*c+p['z']],1),lo[1]+p['y'],hi[1]+p['y']
O=[obb(i) for i in range(len(PR))]
def pen(a,b):
    m=9
    for Q in(a,b):
        for k in range(4):
            e=Q[(k+1)%4]-Q[k];nn=np.array([-e[1],e[0]])/(np.linalg.norm(e)+1e-9);x,y=a@nn,b@nn;m=min(m,min(x.max(),y.max())-max(x.min(),y.min()))
    return m
for i in range(len(PR)):
    for j in range(i+1,len(PR)):
        if PR[i]['room']!=PR[j]['room']: continue
        dy=min(O[i][2],O[j][2])-max(O[i][1],O[j][1])
        if dy<.05: continue
        d=pen(O[i][0],O[j][0])
        if d>.08:
            ta=np.where(own==i)[0];
            print(PR[i]['room'],i,PR[i]['n'],'x',j,PR[j]['n'],'pen %.2f dy %.2f'%(d,dy),(PR[i]['x'],PR[i]['z']),(PR[j]['x'],PR[j]['z']))
print('== acts/items support')
for a in ACT:
    if a.get('kind') in('doc','item','key','weapon') or 'item' in a or a['kind'].startswith('pk') or 1:
        y=a['y'];b=below(a['x'],y+.06,a['z']);
        if y-b>.06 or a['room'] not in R: print(a['id'],a['kind'],a['room'],(a['x'],y,a['z']),'gap %.2f'%(y-b))
print('== decals over openings')
for d in DEC:
    q=R[d['room']];sd=d['side']
    if sd not in 'nswe': continue
    ax='z' if sd in 'ns' else 'x';c=q[{'n':'z0','s':'z1','w':'x0','e':'x1'}[sd]]
    for p in OP:
        if d['room'] in(p['a'],p['b']) and p['ax']==ax and abs(p['c']-c)<1e-6 and abs(p['t']-d['t'])<(p['w']+d['w'])/2-.03 and d['y']-d['h']/2<p['y']+p['h']-.02 and d['y']+d['h']/2>p['y']: print(d['tex'],d['room'],sd,d['t'],d['y'],'over',p['id'])
    for w in WIN:
        if w['room']==d['room'] and w['side']==sd and abs(w['t']-d['t'])<(w['w']+d['w'])/2-.03 and d['y']-d['h']/2<q['y']+w['s']+w['h'] and d['y']+d['h']/2>q['y']+w['s']: print(d['tex'],d['room'],sd,d['t'],d['y'],'over window',w['t'])
