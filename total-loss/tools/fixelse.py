import re,glob,sys
# 单行 if 里再套 if，下一行的 else 会接错对象：把外层拆成多行
def cut(a):
    d=0;q=None
    for i,c in enumerate(a):
        if q: q=None if c==q else q; continue
        if c in '"\'': q=c
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c==':' and d==0 and a[i+1:i+2]==' ': return i
for f in glob.glob(sys.argv[1]):
    L=open(f).read().split('\n'); out=[]; n=0
    for i,a in enumerate(L):
        b=L[i+1] if i+1<len(L) else ''; ia=len(a)-len(a.lstrip('\t')); ib=len(b)-len(b.lstrip('\t'))
        if ia==ib and re.match(r'\t*(elif |else:)',b) and re.match(r'\t*(if|elif|else|for|while)\b.*:\s*\S',a) and re.search(r':.*[;:]\s*(if|for|while) ',a):
            k=cut(a); out+= [a[:k+1],'\t'*(ia+1)+a[k+2:]]; n+=1
        else: out.append(a)
    if n: open(f,'w').write('\n'.join(out)); print(f,n)
