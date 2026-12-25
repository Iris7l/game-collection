"""把含单行 else/elif 的紧凑 GDScript 展开为合法的多行写法"""
import sys,re
def scan(s):
    d=0;q=None;i=0
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\': i+=2;continue
            if c==q: q=None
        elif c in '"\'': q=c
        elif c=='#': return
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        yield i,c,d,q
        i+=1
def split(s):
    out=[];l=0
    for i,c,d,q in scan(s):
        if c==';' and d==0 and not q: out.append(s[l:i]);l=i+1
    out.append(s[l:]);return [x.strip() for x in out if x.strip()]
def head(s):
    if not re.match(r'(if|elif|else|for|while|func|static func)\b',s): return None
    for i,c,d,q in scan(s):
        if c==':' and d==0 and not q and s[i:i+2]!=':=':
            if s.startswith('for ') and ' in ' not in s[:i]: continue
            return s[:i+1],s[i+1:].strip()
    return None
def line(l,force=False):
    ind=len(l)-len(l.lstrip('\t'));t=l.strip()
    bad=re.search(r'(;|:)\s*(else\s*:|elif )',t) or re.search(r';\s*else',t)
    if not (bad or force) or t.startswith('#'): return [l]
    out=[];st=[];cur=ind
    for s in split(t):
        while s:
            if s.startswith('else:') or s.startswith('elif '):
                while st and st[-1][1]!='if': st.pop()
                if not st: # 续接上一行的 if
                    cur=ind
                else: cur=st.pop()[0]
                h,r=head(s);out.append('\t'*cur+h);st.append((cur,'if' if s.startswith('elif') else 'x'));cur+=1;s=r;continue
            h=head(s)
            if h:
                out.append('\t'*cur+h[0]);st.append((cur,'if' if s.startswith('if') else 'b'));cur+=1;s=h[1]
            else: out.append('\t'*cur+s);s=''
    return out
for p in sys.argv[1:]:
    L=open(p).read().split('\n');o=[]
    for i,l in enumerate(L):
        if re.match(r'(static )?func ',l) and i+1<len(L) and L[i+1].startswith('\t'):
            h=head(l)
            if h and h[1] and not h[1].startswith('#'): o.append(h[0]);l='\t'+h[1]
        nx=next((x for x in L[i+1:] if x.strip()),'')
        di=lambda x:len(x)-len(x.lstrip('\t'))
        b=re.match(r'(if|elif|else|for|while)\b',l.strip()) or re.search(r'; (if|for|while) ',l)
        opened=l.split('#')[0].rstrip().endswith((':','(','[','{',','))
        el=re.match(r'(else:|elif )',nx.strip()) and di(nx)==di(l) and re.search(r'[;:] *(if|for|while) ',l)
        o+=line(l,bool(b) and not opened and (di(nx)>di(l) or bool(el)) and not l.strip().startswith('#'))
    open(p,'w').write('\n'.join(o))
