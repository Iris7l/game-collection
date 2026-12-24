from audit2 import *
print('== corridor doors');
for p in OP:
    if 'ecorr' in(p['a'],p['b']) or 'wcorr' in(p['a'],p['b']): print(p['id'],p['ax'],p['c'],p['t'],p['w'])
print('== door swing vs props')
for p in OP:
    if p['kind'] in('open','hatch','dark') : continue
    n=2 if p['kind'] in('double',) else 1;L=p['w']/n
    for sg in(-1,1):
        for hg in((-1,1) if n==2 else (-1,)):
            hinge=p['t']+hg*p['w']/2;hit=set()
            for a in np.linspace(.15,1.5,10):
                for rr in np.linspace(.15,L,6):
                    t=hinge-hg*math.cos(a)*rr;c=p['c']+sg*(math.sin(a)*rr+.12);x,z=(t,c) if p['ax']=='z' else (c,t)
                    for i,(C,lo,hi) in enumerate(O):
                        if hi<p['y']+.1 or lo>p['y']+p['h'] or abs(PR[i]['x']-x)>2.5: continue
                        s=[(C[(k+1)%4]-C[k])[0]*(z-C[k][1])-(C[(k+1)%4]-C[k])[1]*(x-C[k][0]) for k in range(4)]
                        if all(v>0 for v in s) or all(v<0 for v in s): hit.add(i)
            for i in hit: print(p['id'],p['kind'],'side',sg,'hinge',hg,'hits',PR[i]['n'],PR[i]['room'],(PR[i]['x'],PR[i]['z']),'y',round(O[i][1],2),round(O[i][2],2))
print('== decals');print([l for l in open('build/audit.log') if 'over' in l][:0])
