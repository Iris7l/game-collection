import bpy,sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): import audit
from audit import *
def surf_at(x,z,top,mx=6):
    best=(-99,'')
    for nm,t in(('arch',arch),('uni',uni)):
        h=t.ray_cast((x,top,z),(0,-1,0),mx)
        if h[0] is not None and h[0].y>best[0]: best=(h[0].y,nm)
    h=props.ray_cast((x,top,z),(0,-1,0),mx)
    if h[0] is not None and h[0].y>best[0]: best=(h[0].y,PR[own[h[2]]]['n']+'#%d'%own[h[2]])
    return best
if __name__=='__main__':
    for a in ACT:
        if a['kind'] in('chart','valve','front','map','code','clock','vent','father','coal','drain','boiler','save','box','radio'): continue
        r=.05;S=[surf_at(a['x']+dx,a['z']+dz,a['y']+.5) for dx in(-r,0,r) for dz in(-r,0,r)];ys=[s[0] for s in S];c=S[4]
        fl=rampy(R[a['room']],a['x'],a['z'])
        near=sorted((math.hypot(p['x']-a['x'],p['z']-a['z']),i,p['n']) for i,p in enumerate(PR) if p['room']==a['room'])[:2]
        print('%-10s %-7s y=%.3f surf=%.3f d=%+.3f spread=%.2f on %s | near %s'%(a['id'],a.get('item',a['kind']),a['y'],c[0],a['y']-c[0],max(ys)-min(ys),c[1],[(round(d,2),i,n) for d,i,n in near]))
