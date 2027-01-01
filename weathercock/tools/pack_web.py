import zlib,os,json,shutil,glob
S="build/web/";O="build/site/";shutil.rmtree(O,ignore_errors=True);os.makedirs(O);P={};Z={}
for k in("index.wasm","index.pck"):
    d=open(S+k,"rb").read();c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(d)+c.flush();Z[k]=len(d);P[k]=[];n=8<<20
    for i in range(0,len(z),n): f=f"{k.split('.')[1]}{i//n}.bin";open(O+f,"wb").write(z[i:i+n]);P[k].append([f,len(z[i:i+n])])
for f in("index.js","index.audio.worklet.js","index.audio.position.worklet.js"): shutil.copy(S+f,O+f)
h=open("web/index.html",encoding="utf8").read().replace("/*PARTS*/{}",json.dumps(P)).replace("/*SIZE*/{}",json.dumps(Z));open(O+"index.html","w",encoding="utf8").write(h);shutil.copy("web/poster.webp",O);shutil.copy("CREDITS.txt",O+"credits.txt")
print({f:os.path.getsize(O+f)>>10 for f in sorted(os.listdir(O))})
