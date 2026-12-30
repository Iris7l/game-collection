# GDScript 一行写多个 if 时，下一行的 else 会配到最里面那个。把这种行拆开
import re,glob
def split(a):
    d=0;q=None;i=0
    while i<len(a):
        c=a[i]
        if q:
            if c=='\\': i+=1
            elif c==q: q=None
        elif c in '"\'': q=c
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c==':' and d==0 and a[i+1:i+2]!='=' : return i
        i+=1
    return -1
n=0
for f in glob.glob('/root/tl_game/game/code/*.gd'):
    L=open(f).read().split('\n'); out=[]
    for i,a in enumerate(L):
        if i+1<len(L):
            b=L[i+1]; ia=len(a)-len(a.lstrip('\t')); ib=len(b)-len(b.lstrip('\t'))
            if ia==ib and re.match(r'\t*(else|elif)\b',b) and re.match(r'\t*(if|elif|for|else)\b',a):
                k=split(a); body=a[k+1:].strip()
                if k>0 and body and re.search(r'(^|; )(if|for) ',body) and not body.startswith('#'):
                    out+=[a[:k+1],'\t'*(ia+1)+body]; n+=1; continue
        out.append(a)
    open(f,'w').write('\n'.join(out))
print(n)
