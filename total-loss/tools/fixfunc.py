import re,sys
for f in sys.argv[1:]:
    L=open(f).read().split('\n'); out=[]
    for i,a in enumerate(L):
        b=L[i+1] if i+1<len(L) else ''
        m=re.match(r'^((?:static )?func [^\n]*?\)(?: -> [\w\[\]]+)?:)\s+(\S.*)$',a)
        if m and b.startswith('\t'): out+=[m.group(1),'\t'+m.group(2)]
        else: out.append(a)
    open(f,'w').write('\n'.join(out))
