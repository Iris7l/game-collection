# turn dense one-line GDScript suites into regular blocks
import sys,re
HD=re.compile(r'^(if|elif|else|for|while|match|func|static func)\b')
def scan(s):
    """yield (index,char) at depth 0 outside strings"""
    d=0;q=None;i=0
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\': i+=1
            elif c==q: q=None
        elif c in '"\'': q=c
        elif c=='#': return
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        elif d==0: yield i,c
        i+=1
def depth(s):
    d=0;q=None;i=0
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\': i+=1
            elif c==q: q=None
        elif c in '"\'': q=c
        elif c=='#': break
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        i+=1
    return d
def emit(ind,s,out,inmatch):
    s=s.strip();stack_if=None
    while s:
        hd=HD.match(s); case=inmatch and not hd
        if s.startswith('#') : out.append('\t'*ind+s);return
        if hd or case:
            cut=None
            for i,c in scan(s):
                if c==':' and s[i:i+2]!=':=' : cut=i;break
            if cut is None: out.append('\t'*ind+s);return
            head=s[:cut+1];rest=s[cut+1:].strip()
            out.append('\t'*ind+head)
            if not rest or rest.startswith('#'):
                if rest: out[-1]+=' '+rest
                return
            s=rest;ind+=1;inmatch=False;last_if=ind-1;continue
        cut=None
        for i,c in scan(s):
            if c==';': cut=i;break
        if cut is None: out.append('\t'*ind+s);return
        out.append('\t'*ind+s[:cut].rstrip());s=s[cut+1:].strip()
        if re.match(r'(elif|else)\b',s): ind-=1
def run(f):
    L=open(f,encoding='utf8').read().split('\n');out=[];d=0;mst=[]
    for l in L:
        if d>0 or not l.strip(): out.append(l);d+=depth(l);continue
        ind=len(l)-len(l.lstrip('\t'));mst=[m for m in mst if ind>m];im=bool(mst) and ind==mst[-1]+1
        n=len(out);dd=depth(l)
        if dd>0 and not HD.match(l.strip()) and not im and ';' not in l: out.append(l);d+=dd;continue
        emit(ind,l,out,im);d+=dd
        if l.strip().startswith('match '): mst.append(ind)
    open(f,'w',encoding='utf8').write('\n'.join(out))
for f in sys.argv[1:]: run(f)
