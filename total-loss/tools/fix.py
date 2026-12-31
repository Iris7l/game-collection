# 整理单行写法：把一行里塞不下的 if/for/while/func 拆开，避免 else 接错对象
import re,sys,glob
def cut(a):
    d=0;q=None
    for i,c in enumerate(a):
        if q: q=None if c==q else q; continue
        if c in '"\'': q=c
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c==':' and d==0 and a[i+1:i+2]==' ': return i
dep=lambda s:len(s)-len(s.lstrip('\t'))
for f in [x for a in sys.argv[1:] for x in glob.glob(a)]:
    L=[]; 
    for l in open(f).read().split('\n'):
        m=re.match(r'^(\t+); (.*)$',l); L.append(m.group(1)+m.group(2) if m else l)
    for _ in range(4):
        out=[]; n=0
        for i,a in enumerate(L):
            b=L[i+1] if i+1<len(L) else ''; ia=dep(a); ib=dep(b); k=None
            head=re.match(r'\t*(while|for|if|elif|else|static func|func|"[^"]*"(, "[^"]*")*:|_:)',a); body=a.rstrip().endswith((':','(',',','[','{'))
            if head and not body:
                if b.strip() and ib==ia+1: k=cut(a)
                elif ia==ib and re.match(r'\t*(elif |else:)',b) and re.search(r':.*[;:]\s*(if|for|while) ',a): k=cut(a)
            if k: out+=[a[:k+1],'\t'*(ia+1)+a[k+2:]]; n+=1
            else: out.append(a)
        L=out
        if not n: break
    s='\n'.join(L)
    if s!=open(f).read(): open(f,'w').write(s); print('fixed',f)
