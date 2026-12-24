#!/bin/bash
# 改过文案后重跑：只保留游戏里用到的字
cd "$(dirname "$0")/.."; [ -d fonts_src ] || { echo '没有 fonts_src，沿用已有的字体子集'; exit 0; }; python3 - <<'P'
import glob
t=set(''.join(open(f,encoding='utf8').read() for f in glob.glob('project/scripts/*.gd')))|set(map(chr,range(32,127)))|set('，。！？：；、“”‘’（）《》…—·×＋－％～「」')
open('/tmp/chars.txt','w').write(''.join(sorted(t))); open('/tmp/chars2.txt','w').write(''.join(sorted(t-set('0123456789+×.%-'))))
P
pyftsubset fonts_src/ZCOOLKuaiLe-Regular.ttf --text-file=/tmp/chars2.txt --output-file=project/assets/fonts/title.ttf
pyftsubset fonts_src/WenKai-Medium.ttf --text-file=/tmp/chars.txt --output-file=project/assets/fonts/body.ttf
pyftsubset fonts_src/MaShanZheng-Regular.ttf --text-file=/tmp/chars.txt --output-file=project/assets/fonts/brush.ttf
python3 art_src/rename_fonts.py
