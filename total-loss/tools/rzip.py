# 只读远程 zip 的目录，只下载要的文件：python3 rzip.py ls URL 输出 | get URL 目录 名字…
import sys,struct,zlib,urllib.request,os,re
UA={'User-Agent':'gamedev-asset-check/1.0'}
def rng(u,a,b): return urllib.request.urlopen(urllib.request.Request(u,headers={**UA,'Range':f'bytes={a}-{b}'}),timeout=90).read()
def size(u): return int(urllib.request.urlopen(urllib.request.Request(u,headers=UA,method='HEAD'),timeout=40).headers['Content-Length'])
def cd(u):
    n=size(u); t=rng(u,n-66000,n-1); i=t.rfind(b'PK\5\6'); cn,cs,co=struct.unpack('<HII',t[i+10:i+20])
    j=t.rfind(b'PK\6\6')
    if j>=0: cn,=struct.unpack('<Q',t[j+32:j+40]); cs,co=struct.unpack('<QQ',t[j+40:j+56])
    d=rng(u,co,co+cs-1); o=[];p=0
    while d[p:p+4]==b'PK\1\2':
        m,=struct.unpack('<H',d[p+10:p+12]); c,s,ln,le,lc=struct.unpack('<IIHHH',d[p+20:p+34]); of,=struct.unpack('<I',d[p+42:p+46]); nm=d[p+46:p+46+ln]; ex=d[p+46+ln:p+46+ln+le]
        q=0
        while q+4<=len(ex):
            t2,l2=struct.unpack('<HH',ex[q:q+4]); e=ex[q+4:q+4+l2]
            if t2==1:
                k=0
                if s==0xffffffff: s,=struct.unpack('<Q',e[k:k+8]);k+=8
                if c==0xffffffff: c,=struct.unpack('<Q',e[k:k+8]);k+=8
                if of==0xffffffff: of,=struct.unpack('<Q',e[k:k+8])
            q+=4+l2
        o.append((nm.decode('utf8','replace'),m,c,s,of)); p+=46+ln+le+lc
    return o
if __name__=='__main__':
    if sys.argv[1]=='ls':
        with open(sys.argv[3],'w') as f:
            for r in cd(sys.argv[2]): f.write('\t'.join(map(str,r))+'\n')
    else:
        u,lst,out=sys.argv[2:5]; os.makedirs(out,exist_ok=True); W=set(open(sys.argv[5]).read().split('\n'))
        for l in open(lst):
            nm,m,c,s,of=l.rstrip('\n').split('\t'); m,c,s,of=int(m),int(c),int(s),int(of)
            if nm not in W: continue
            h=rng(u,of,of+29); a,b=struct.unpack('<HH',h[26:30]); st=of+30+a+b; d=rng(u,st,st+c-1); d=zlib.decompress(d,-15) if m==8 else d
            fn=re.sub(r'[^\w\-. ]','_',os.path.basename(nm)); open(os.path.join(out,fn),'wb').write(d); print(fn,len(d)//1024)
