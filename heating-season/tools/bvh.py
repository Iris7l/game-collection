import numpy as np
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);z=np.zeros_like(c);o=np.ones_like(c)
    M={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax]
    return np.moveaxis(np.array(M),2,0)
def load(path):
    t=open(path).read().split('MOTION');tok=t[0].split();J=[];st=[];i=0;end=False
    while i<len(tok):
        w=tok[i]
        if w in('ROOT','JOINT'): J.append(dict(n=tok[i+1],p=st[-1] if st else -1));cur=len(J)-1;i+=2;continue
        if w=='End': J.append(dict(n=J[st[-1]]['n']+'_end',p=st[-1],ch=[]));cur=len(J)-1;i+=2;continue
        if w=='{': st.append(cur)
        elif w=='}': st.pop()
        elif w=='OFFSET': J[st[-1]]['o']=np.array(list(map(float,tok[i+1:i+4])));i+=4;continue
        elif w=='CHANNELS': k=int(tok[i+1]);J[st[-1]]['ch']=tok[i+2:i+2+k];i+=2+k;continue
        i+=1
    L=t[1].split('\n');L=[l for l in L if l.strip()];ft=float(L[1].split(':')[1]);D=np.array([list(map(float,l.split())) for l in L[2:]])
    return J,D,ft
def fk(J,D):
    n=len(D);R=[];P=[];c=0
    for j in J:
        r=np.tile(np.eye(3),(n,1,1));o=np.tile(j['o'],(n,1))
        for ch in j['ch']:
            v=D[:,c];c+=1
            if ch.endswith('position'): o[:, 'XYZ'.index(ch[0])]=v
            else: r=r@rot(ch[0],np.radians(v))
        if j['p']<0: R.append(r);P.append(o)
        else: R.append(R[j['p']]@r);P.append(P[j['p']]+np.einsum('nij,nj->ni',R[j['p']],o))
    return np.array(R),np.array(P) # J,n
