# 独立核对：每页哈希、Info.plist/CodeResources 封签、资源清单、权限块；与旧包逐字节比较代码
import sys,os,struct,hashlib,plistlib;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from der import slices,blobs
A=sys.argv[1];OLD=sys.argv[2] if len(sys.argv)>2 else None;C=A+'/Contents/';bad=0;n=0
H=lambda b:hashlib.sha256(b).digest()
for r,_,fs in os.walk(A):
    for f in fs:
        p=os.path.join(r,f);d=open(p,'rb').read()
        if d[:4] not in(b'\xca\xfe\xba\xbe',b'\xcf\xfa\xed\xfe'):continue
        old=dict(slices(open(p.replace(A,OLD),'rb').read())) if OLD else {}
        for a,m in slices(d):
            n+=1;B=list(blobs(m));cds=[b for t,g,b in B if g==0xfade0c02];ent=[g for t,g,b in B if g in(0xfade7171,0xfade7172)]
            assert len(cds)==1,(f,'CD 数')
            b=cds[0];v,fl,ho,io,ns,nc,lim=struct.unpack('>7I',b[8:36]);assert b[37]==2 and b[39]==12
            pg=all(b[ho+32*i:ho+32*i+32]==H(m[i*4096:min(lim,(i+1)*4096)]) for i in range(nc)) and (lim+4095)//4096==nc
            sp=''
            if '/MacOS/' in p:
                g=lambda k:b[ho-32*k:ho-32*k+32]
                sp=(g(1)==H(open(C+'Info.plist','rb').read()),g(3)==H(open(C+'_CodeSignature/CodeResources','rb').read()));pg&=all(sp)
            same='-'
            if old:
                o=old[a];k=struct.unpack('<I',m[20:24])[0]+32;ok=struct.unpack('<I',o[20:24])[0]+32;e=min(lim,len(o));q=max(k,ok)
                same=m[q:lim].rstrip(b'\0')[:10**9]==o[q:lim].rstrip(b'\0');pg&=same
            if not pg or ent:bad+=1
            print('OK ' if pg else 'BAD',a,f,'flags',hex(fl),'权限块',len(ent),'封签',sp,'代码与旧包一致',same)
cr=plistlib.load(open(C+'_CodeSignature/CodeResources','rb'));F=cr['files2'];seen=set()
for r,_,fs in os.walk(C):
    for f in fs:
        rel=os.path.relpath(os.path.join(r,f),C)
        if rel.startswith(('_CodeSignature','MacOS/')) or rel in('Info.plist','PkgInfo'):continue
        seen.add(rel);e=F.get(rel)
        if e is None or ('hash2' in e and e['hash2']!=H(open(os.path.join(r,f),'rb').read())):bad+=1;print('清单不符',rel,e)
print('二进制',n,'清单',len(F),'实有',len(seen),'缺',set(F)-seen,[ (k,v) for k,v in F.items() if 'cdhash' in v][:2],'问题',bad)
sys.exit(1 if bad else 0)
