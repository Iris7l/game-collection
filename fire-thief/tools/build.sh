#!/bin/bash
# 打包到 ../docs/fire-thief。需要 Node、Python 3、fonttools[woff] 和 Noto CJK 字体
set -e
cd "$(dirname "$0")/.."
O=../docs/fire-thief; mkdir -p $O/a
npx esbuild src/main.js --bundle --minify --format=esm --outfile=$O/game.js --log-level=warning --target=es2022
cp src/index.html $O/index.html; cp -r assets/ui $O/a/; cp -r licenses $O/
python3 - <<'P'
import glob,os,json,subprocess,tempfile
O='../docs/fire-thief/a/'
ch=set(''.join(open(p,encoding='utf8').read() for p in glob.glob('src/*.js')+['src/index.html']))|{chr(i) for i in range(32,127)}
t=os.path.join(tempfile.mkdtemp(),'ch.txt');open(t,'w',encoding='utf8').write(''.join(sorted(ch)))
for s,o in(('NotoSerifCJK-Bold.ttc','ser'),('NotoSansCJK-Medium.ttc','body')):
    f=os.environ.get('NOTO','/usr/share/fonts/opentype/noto/')+s
    if not os.path.exists(f):f=f.replace('Medium','Regular')
    subprocess.run(['pyftsubset',f,'--text-file='+t,'--flavor=woff2','--font-number=2','--output-file='+O+o+'.woff2'],check=True)
o=0;idx=[]
with open(O+'pack.bin','wb') as f:
    for p in sorted(glob.glob('assets/t/*')+glob.glob('assets/m/*')+['assets/anim.bin']):
        b=open(p,'rb').read();b+=b'\0'*(-len(b)%4) if p.endswith('anim.bin') else b'';f.write(b);idx.append([os.path.relpath(p,'assets').replace(os.sep,'/'),o,len(b)]);o+=len(b)
json.dump(idx,open(O+'pack.json','w'),separators=(',',':'))
print('完成，素材包',round(o/1e6,1),'MB')
P
