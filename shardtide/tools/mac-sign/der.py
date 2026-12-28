import struct,sys
def slices(d):
    if d[:4]==b'\xca\xfe\xba\xbe':
        for i in range(struct.unpack('>I',d[4:8])[0]):
            ct,cs,off,sz,al=struct.unpack('>5I',d[8+i*20:28+i*20]); yield {0x1000007:'x86_64',0x100000c:'arm64'}.get(ct,hex(ct)),d[off:off+sz]
    elif d[:4]==b'\xcf\xfa\xed\xfe': yield 'thin',d
def blobs(m):
    n=struct.unpack('<I',m[16:20])[0];p=32
    for _ in range(n):
        c,s=struct.unpack('<2I',m[p:p+8])
        if c==0x1d:
            so,ss=struct.unpack('<2I',m[p+8:p+16]);b=m[so:so+ss]
            for q in range(struct.unpack('>I',b[8:12])[0]):
                t,o=struct.unpack('>2I',b[12+q*8:20+q*8]);mg,l=struct.unpack('>2I',b[o:o+8]);yield t,mg,b[o:o+l]
        p+=s
def tlv(b,p):
    t=b[p];l=b[p+1];h=2
    if l&0x80:k=l&0x7f;l=int.from_bytes(b[p+2:p+2+k],'big');h+=k
    return t,h,l
def dump(b,p,e,d=0):
    while p<e:
        t,h,l=tlv(b,p);v=b[p+h:p+h+l];print('  '*d,hex(t),l,v if not t&0x20 else '');
        assert p+h+l<=e,'overrun'
        if t&0x20:dump(b,p+h,p+h+l,d+1)
        p+=h+l
if __name__=='__main__':
    for a,m in slices(open(sys.argv[1],'rb').read()):
        for t,mg,b in blobs(m):
            print(a,hex(t),hex(mg),len(b))
            if mg==0xfade7172: print(b[8:].hex()); dump(b,8,len(b))
