# 把 Godot 网页导出打成可发布的分块压缩包
import gzip,json,os,re,shutil
s='build/web/'; d='build/site/'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d); N=15*2**20
parts={'total':0}
for k in('wasm','pck'):
    z=gzip.compress(open(s+'index.'+k,'rb').read(),9,mtime=0); parts['total']+=len(z); parts[k]=[]
    for i in range(0,len(z),N): n=f'{k}{i//N}.bin'; open(d+n,'wb').write(z[i:i+N]); parts[k].append(n)
cfg=re.search(r'const GODOT_CONFIG = (\{.*?\});',open(s+'index.html').read()).group(1); c=json.loads(cfg); c['ensureCrossOriginIsolationHeaders']=False; c['canvasResizePolicy']=2
h=open('tools/shell.html').read().replace('$PARTS$',json.dumps(parts)).replace('$GODOT_CONFIG',json.dumps(c)); open(d+'index.html','w').write(h)
for f in('index.js','index.audio.worklet.js','index.audio.position.worklet.js'): shutil.copy(s+f,d)
print(parts['total']/2**20)
