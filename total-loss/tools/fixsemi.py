import re,sys
for f in sys.argv[1:]:
    L=open(f).read().split('\n'); out=[]
    for i,l in enumerate(L):
        m=re.match(r'^(\t+); (.*)$',l)
        if m:
            # 上一条若是单行分支，拆开
            p=out[-1]; q=re.match(r'^(\t+)("[^"]+"|if [^:]+):\s(.+)$',p)
            if q and len(q.group(1))+1==len(m.group(1)): out[-1]=q.group(1)+q.group(2)+':'; out.append(m.group(1)+q.group(3))
            out.append(m.group(1)+m.group(2))
        else: out.append(l)
    open(f,'w').write('\n'.join(out))
