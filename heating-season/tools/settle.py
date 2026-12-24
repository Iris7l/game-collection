# puts every pickup / paper on a real, flat, visible surface -> build/settle.json {id:[x,y,z]} (read by export.py)
from audit2 import *
Lm=json.load(open('dist/a/level.json'))['lib']
MODEL=dict(bandage='bandages',sugar=None)
def hits(x,z,top,bot):
    out=[]
    for nm,t in(('arch',arch),('uni',uni),('p',props)):
        o=top
        for _ in range(60):
            h=t.ray_cast((x,o,z),(0,-1,0),o-bot)
            if h[0] is None: break
            if h[1].y>.7 or (nm=='p' and abs(h[1].y)>.7): out.append((h[0].y,(nm,int(own[h[2]]) if nm=='p' else 0)))
            o=h[0].y-.004
    return out
def clear(a,b):
    d=np.array(b)-np.array(a);L=float(np.linalg.norm(d));d/=L
    for t in(arch,uni,props):
        h=t.ray_cast(tuple(a),tuple(d),L-.015)
        if h[0] is not None: return False
    return True
def blocked(x,z,y):
    for i,p in enumerate(PR):
        if not p['solid']: continue
        C,lo,hi=O[i]
        if hi<y+.15 or lo>y+1.5: continue
        # distance from point to convex quad
        s=[];m=9
        for k in range(4):
            a,b=C[k],C[(k+1)%4];e=b-a;q=np.array([x,z])-a;s.append(e[0]*q[1]-e[1]*q[0]);m=min(m,np.linalg.norm(q-e*np.clip(q@e/(e@e),0,1)))
        if all(v>0 for v in s) or all(v<0 for v in s) or m<.27: return True
    return False
def seen(q,x,y,z,floor,mind=.45,maxd=1.5):
    n=0
    for d in(.6,.8,1.0,1.2,1.4):
        for k in range(16):
            t=k*math.pi/8;ex,ez=x+math.sin(t)*d,z+math.cos(t)*d
            if not(q['x0']+.35<ex<q['x1']-.35 and q['z0']+.35<ez<q['z1']-.35): continue
            fy=rampy(q,ex,ez)
            if blocked(ex,ez,fy): continue
            if all(clear((ex,fy+1.6,ez),(x+ox,y+.05,z+oz)) for ox,oz in((0,0),(.03,0),(-.03,0),(0,.03),(0,-.03))): n+=1
    return n
out={};used=[]
SK=('chart','valve','front','map','code','clock','vent','father','coal','drain','boiler','box','radio','none','projector')
def ok(q,x,z,y,r):
    fl=rampy(q,x,z);
    ys=[]
    for dx in(-r,0,r):
        for dz in(-r,0,r):
            H=[h for h,_ in hits(x+dx,z+dz,y+.12,y-.12)]
            if not H: return None
            ys.append(max(H))
    if max(ys)-min(ys)>.035: return None
    for dx in(-r,0,r):  # head room
        for dz in(-r,0,r):
            for t in(arch,uni,props):
                if t.ray_cast((x+dx,max(ys)+.012,z+dz),(0,1,0),.17)[0] is not None: return None
    return max(ys)
if __name__=='__main__':
  K,N=map(int,sys.argv[1].split('/'))
  for a in ACT:
    if a['kind'] in SK or a['id'] in('doc_valve','k_dir','save4') or list(R).index(a['room'])%N!=K: continue
    q=R[a['room']];fl=rampy(q,a['x'],a['z']);r=.10 if a['kind'] in('doc','record','save','pouch','weapon') or a.get('item') in('kero','film','cutter') else .055
    best=None;isfloor=a['y']-fl<.15
    for rad in np.arange(0,1.3,.05):
        for k in range(max(1,int(rad*40))):
            t=2*math.pi*k/max(1,int(rad*40))+.3;x,z=a['x']+math.sin(t)*rad,a['z']+math.cos(t)*rad
            if not(q['x0']+.2<x<q['x1']-.2 and q['z0']+.2<z<q['z1']-.2): continue
            if any(math.hypot(x-u[0],z-u[2])<r+u[3] and abs(u[1]-a['y'])<.6 for u in used): continue
            L=[] 
            for h in sorted({round(h,3) for h,_ in hits(x,z,min(fl+1.45,span(a['room'])[1]-.1),fl-.05)},key=lambda h:abs(h-a['y'])):
                if (h-fl<.2)!=isfloor: continue
                L.append(h)
            for h in L[:4]:
                y=ok(q,x,z,h,r)
                if y is None: continue
                s=seen(q,x,y,z,fl)
                if s>=2:
                    c=rad+abs(y-a['y'])*.6
                    if best is None or c<best[0]: best=(c,x,y,z,s)
        if best and rad>best[0]: break
    if not best: print('NONE',a['id'],a['room'],a['x'],a['y'],a['z']);continue
    _,x,y,z,s=best;used.append((x,y,z,r));off=.02 if a['kind'] not in('doc','record') else .018
    out[a['id']]=[round(x,3),round(y+off,3),round(z,3)]
    o=surf_at(x,z,y+.05);print('%-10s move %.2f  y %.3f -> %.3f seen %d on %s'%(a['id'],math.hypot(x-a['x'],z-a['z']),a['y'],y+off,s,o[1]))
  json.dump(out,open(f'build/settle{K}.json','w'))
