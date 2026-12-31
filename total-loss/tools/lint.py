import sys; sys.path.insert(0,'/root/tl_game/tools')
from own import *
for n,f in S.items():
    g=f()
    if isinstance(g.prog,dict): continue
    for nm,M in(('l',g.mel),('m',g.mel2)):
        if not M: continue
        bad=set()
        L=max(len(M),len(g.prog))
        for b in range(L*2):
            d=g.prog[b%len(g.prog)]; ch=[x%12 for x in chord(g.root,g.sc,d,3)]
            for (i,dd,ln) in M[b%len(M)]:
                if ln<3: continue
                q=deg(g.root,g.sc,dd)%12
                if any((q-c)%12==1 for c in ch) and q not in ch: bad.add((b%L,i,dd,ln,'和弦%d'%d))
        print(n,nm,g.sc,g.prog,sorted(bad))
