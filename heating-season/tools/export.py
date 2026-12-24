# packs baked data -> dist/a/{lm0,lm1}.webp, level.bin, lib.bin, level.json
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import geo;from geo import *
from PIL import Image
random.seed(7);geo.build();geo.pack();A=geo.archmesh()
os.makedirs('dist/a',exist_ok=True)
import glob
for f in glob.glob('build/settle?.json'): # pickups snapped to real surfaces by settle.py
    for k,v in json.load(open(f)).items():
        for q in ACT:
            if q['id']==k: q['x'],q['y'],q['z']=v
LMAX,VMAX=5.0,5.0
def denoise(a):
    try:
        import pyoidn
        d=pyoidn.Device();d.commit();f=pyoidn.Filter(d,'RTLightmap');h,w,_=a.shape;a=np.ascontiguousarray(a.astype('f4'));o=np.zeros_like(a)
        f.set_image('color',a,pyoidn.OIDN_FORMAT_FLOAT3,w,h);f.set_image('output',o,pyoidn.OIDN_FORMAT_FLOAT3,w,h);f.commit();f.execute();return o
    except Exception as e: print('no oidn',repr(e)[:200]);return a
for g in(0,1):
    a=np.load(f'build/bake_arch{g}.npy');m=a.sum(2)>0
    a=denoise(a);e=np.sqrt(np.clip(a/LMAX,0,1))
    Image.fromarray((e*255+.5+(np.random.RandomState(1).rand(*e.shape)-.5)*.6).clip(0,255).astype('uint8')).save(f'dist/a/lm{g}.webp',lossless=True,quality=60,method=4) # row0 = v0
# ---- binary blocks
blob=[];off=0
def put(a):
    global off
    a=np.ascontiguousarray(a);b=a.tobytes();b+=b'\0'*((-len(b))%4);blob.append(b);o=off;off+=len(b);return [o,int(a.size)]
def qn(N): return (np.concatenate([np.clip(N,-1,1),np.zeros((len(N),1))],1)*127).round().astype('i1')
def enc(c): return (np.sqrt(np.clip(c/VMAX,0,1))*255).round().astype('u1')
out=dict(LMAX=LMAX,VMAX=VMAX,arch=[],uni=[],lib={},props=[],rooms=R,doors=OP,glass=[],probes=[],acts=ACT,enemies=EN,decals=DEC,lights=LT,sleepers=PH,grow=GR,wins=WIN)
for (rm,m),b in A.items():
    out['arch'].append(dict(room=rm,mat=m,p=put(b['P'].astype('f4')),n=put(qn(b['N'])),u=put(b['U'].astype('f4')),l=put((b['L']*65535).round().astype('u2')),i=put(b['I'].astype('u2'))))
VO=json.load(open('build/vorder.json'));v0,v1=[enc(np.load(f'build/bake_vert{g}.npy')) for g in(0,1)];raw=[np.load(f'build/bake_vert{g}.npy') for g in(0,1)]
def vc(o,n): return put(np.concatenate([v0[o:o+n],v1[o:o+n]],1)) # 6 bytes per vertex: rgb cold, rgb warm
od={k:(o,n) for k,o,n in VO['order']}
def ity(I,n): return I.astype('u2') if n<65536 else I.astype('u4')
for (rm,m,_),b in BOX.items():
    P=np.concatenate(b['P']);o,n=od[f'u:{rm}:{m}'];assert n==len(P)
    out['uni'].append(dict(room=rm,mat=m,p=put(P.astype('f4')),n=put(qn(np.concatenate(b['N']))),u=put(np.concatenate(b['U']).astype('f4')),i=put(ity(np.concatenate(b['I']),n)),b32=int(n>=65536),c=vc(o,n)))
names=sorted({p['n'] for p in PR}|{'clipboard','satchel','syringe','cart765','tt33b','shotgun_b','cordy_a','cordy_b','door_hosp','door_double','door_iron','lockkey','oldkey','bandages','shells','filmtin','bulb58','pipe_wrench','Lantern_01','bolt_cutters_01','metal_jerrycan','ammo_box','medical_box','modified_thermos','vintage_flashlight','valve','cassette_player'})
for nm in names:
    if not os.path.exists(f'build/lib/{nm}.npz'): print('no',nm);continue
    z=np.load(f'build/lib/{nm}.npz');me=json.loads(str(z['meta']));parts=[]
    for j,q in enumerate(me['parts']):
        P=z[f'p{j}'];parts.append(dict(q,p=put(P.astype('f4')),nn=put(qn(z[f'n{j}'])),u=put(z[f'u{j}'].astype('f4')),i=put(ity(z[f'i{j}'],len(P))),b32=int(len(P)>=65536)))
    out['lib'][nm]=dict(parts=parts,lo=me['lo'],hi=me['hi'])
for pi,p in enumerate(PR):
    c=[];
    for j in range(len(out['lib'][p['n']]['parts'])): c.append(vc(*od[f'p:{pi}:{j}']))
    out['props'].append(dict(p,c=c))
for w in GLASS: out['glass'].append(dict(o=[round(a,3) for a in w['o']],U=w['U'],w=w['w'],h=w['h'],room=w['room'],n=w['n']))
for pb in VO['probes']:
    k=pb['nx']*pb['nz'];o=pb.pop('o');f=[]
    for g in(0,1): f.append(raw[g][o:o+k*24].reshape(k,6,4,3).mean(2))
    out['probes'].append(dict(pb,d=put(np.concatenate(f,1).astype('f4').ravel())))
# colliders: walls
C=[]
for rid,q in R.items():
    lo,hi=span(rid)
    for sd,ax,c,a,b in(('n','z',q['z0'],q['x0'],q['x1']),('s','z',q['z1'],q['x0'],q['x1']),('w','x',q['x0'],q['z0'],q['z1']),('e','x',q['x1'],q['z0'],q['z1'])):
        hs=sorted((p['t']-p['w']/2,p['t']+p['w']/2) for p in OP if rid in(p['a'],p['b']) and p['ax']==ax and abs(p['c']-c)<1e-6);x=a
        for h0,h1 in hs+[(b,b)]:
            if h0-x>.02: C.append(dict(room=rid,x0=x,x1=h0,z0=c-T,z1=c+T) if ax=='z' else dict(room=rid,x0=c-T,x1=c+T,z0=x,z1=h0))
            x=h1
C.append(dict(room='coal',x0=-51.9,x1=-46.6,z0=10.3,z1=13))
out['walls']=[{k:(round(v,3) if not isinstance(v,str) else v) for k,v in c.items()} for c in C]
open('dist/a/level.bin','wb').write(b''.join(blob))
class E(json.JSONEncoder):
    def default(s,o): return float(o) if isinstance(o,np.floating) else int(o) if isinstance(o,np.integer) else o.tolist()
json.dump(out,open('dist/a/level.json','w'),cls=E,ensure_ascii=False,separators=(',',':'))
print('level.bin',off/1e6,'MB json',os.path.getsize('dist/a/level.json')/1e3,'KB',[os.path.getsize(f'dist/a/lm{g}.webp')/1e6 for g in(0,1)])
