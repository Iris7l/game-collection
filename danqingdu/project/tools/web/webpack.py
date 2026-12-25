# 把导出的网页版切成小块并压缩，配上自己的加载页
import gzip,os,re,sys,shutil,json
src,dst=sys.argv[1:3];shutil.rmtree(dst,ignore_errors=True);os.makedirs(dst)
P={};sz={}
for f in('index.wasm','index.pck'):
    raw=open(f'{src}/{f}','rb').read();sz[f]=len(raw);z=gzip.compress(raw,9) if f.endswith('wasm') else raw;n=9_000_000;P[f]=dict(gz=f.endswith('wasm'),len=len(z),raw=len(raw),parts=[])
    for i in range(0,len(z),n):
        q=f"{f.split('.')[1]}{i//n}.bin";open(f'{dst}/{q}','wb').write(z[i:i+n]);P[f]['parts'].append(q)
for f in('index.js','index.audio.worklet.js','index.audio.position.worklet.js'):shutil.copy(f'{src}/{f}',dst)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cover.jpg'),dst)
cfg=json.loads(re.search(r'GODOT_CONFIG = (\{.*?\});',open(f'{src}/index.html').read())[1]);cfg['fileSizes']=sz;cfg['ensureCrossOriginIsolationHeaders']=False
h=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shell.html')).read().replace('__CFG__',json.dumps(cfg)).replace('__PACK__',json.dumps(P))
open(f'{dst}/index.html','w').write(h);print({k:os.path.getsize(f'{dst}/{k}') for k in sorted(os.listdir(dst))})
