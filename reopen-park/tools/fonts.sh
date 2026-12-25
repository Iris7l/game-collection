# 按代码里实际用到的字裁剪字体。用法：bash tools/fonts.sh 字体目录
F=$1; cat dist/src/*.js dist/index.html | python3 -c "import sys;t=sys.stdin.read();print(''.join(sorted({c for c in t if ord(c)>126 or 32<=ord(c)<127})),end='')" > /tmp/_all.txt
python3 - "$F" <<'P'
import re,sys
t=open('/tmp/_all.txt').read();s=open('dist/src/data.js').read()
# 园名可以由玩家输入，标题字体多带常用字
common=''.join(bytes([a,b]).decode('gb2312') for a in range(0xb0,0xd8) for b in range(0xa1,0xff) if not(a==0xd7 and b>0xf9))
open('/tmp/_t.txt','w').write(''.join(sorted(set(t+common))))
open('/tmp/_l.txt','w').write(''.join(sorted(set(s)|set('收好把钥匙读一读　“”')|set(chr(i) for i in range(32,127)))))
P
pyftsubset $F/ZCOOLQingKeHuangYou-Regular.ttf --text-file=/tmp/_t.txt --flavor=woff2 --output-file=dist/fonts/title.woff2 --layout-features=''
pyftsubset $F/wk.ttf --text-file=/tmp/_l.txt --flavor=woff2 --output-file=dist/fonts/letter.woff2 --layout-features=''
rm -f /tmp/_all.txt /tmp/_t.txt /tmp/_l.txt; ls -la dist/fonts
