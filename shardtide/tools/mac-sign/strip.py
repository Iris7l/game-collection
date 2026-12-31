# 去掉 Mach-O（含通用二进制）里的旧签名，好让 rcodesign 从零签，不继承旧权限
import struct,sys,os
def strip(m):
    m=bytearray(m);n,sz=struct.unpack('<2I',m[16:24]);p=32;sig=le=None
    for _ in range(n):
        c,s=struct.unpack('<2I',m[p:p+8])
        if c==0x1d:sig=(p,s)+struct.unpack('<2I',m[p+8:p+16])
        if c==0x19 and m[p+8:p+24].rstrip(b'\0')==b'__LINKEDIT':le=p
        p+=s
    end=p
    if not sig:return bytes(m)
    sp,ss,so,sl=sig;assert sp+ss==end,'签名命令不在最后'
    assert so+sl==len(m) and le
    m[sp:sp+ss]=bytes(ss);m[16:24]=struct.pack('<2I',n-1,sz-ss)
    fo=struct.unpack('<Q',m[le+40:le+48])[0];fs=so-fo
    m[le+48:le+56]=struct.pack('<Q',fs);al=0x4000 if m[4:8]==struct.pack('<I',0x100000c) else 0x1000
    m[le+32:le+40]=struct.pack('<Q',(fs+al-1)//al*al)
    return bytes(m[:so])
def run(p):
    d=open(p,'rb').read()
    if d[:4]==b'\xcf\xfa\xed\xfe':o=strip(d)
    elif d[:4]==b'\xca\xfe\xba\xbe':
        n=struct.unpack('>I',d[4:8])[0];h=bytearray(d[:8+20*n]);o=bytearray(h)
        for i in range(n):
            ct,cs,off,sz,al=struct.unpack('>5I',d[8+i*20:28+i*20]);m=strip(d[off:off+sz]);a=1<<al
            o+=bytes(-len(o)%a);h[8+i*20:28+i*20]=struct.pack('>5I',ct,cs,len(o),len(m),al);o+=m
        o[:len(h)]=h
    else:return
    open(p,'wb').write(o);print('去签名',os.path.basename(p))
for r,_,fs in os.walk(sys.argv[1]):
    for f in fs:run(os.path.join(r,f))
