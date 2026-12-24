#!/bin/bash
# 打包到 ../docs/excess-baggage。字体子集需要 fonttools、brotli 和系统里的思源字体；没有时沿用已有字体
cd "$(dirname "$0")" && O=../docs/excess-baggage && cp src/index.html $O/index.html && node_modules/.bin/esbuild src/main.js --bundle --minify --format=esm --outfile=$O/game.js --log-level=warning --target=es2022 || exit 1
command -v pyftsubset >/dev/null || { echo '未找到 pyftsubset，沿用已有字体'; exit 0; }
python3 - <<'P'
import glob,subprocess,os,tempfile
ch=''.join(sorted(set(''.join(open(p,encoding='utf8').read() for p in glob.glob('src/*.js')+['src/index.html']))));t=tempfile.mktemp();open(t,'w',encoding='utf8').write(ch+''.join(chr(i) for i in range(32,127)))
for s,o in(('NotoSerifCJK-Bold.ttc','ser'),('NotoSansCJK-Medium.ttc','body')):
    f='/usr/share/fonts/opentype/noto/'+s
    if not os.path.exists(f):f=f.replace('Medium','Regular')
    if os.path.exists(f):subprocess.run(['pyftsubset',f,'--text-file='+t,'--flavor=woff2','--font-number=2','--output-file=../docs/excess-baggage/a/'+o+'.woff2'],check=True)
P
