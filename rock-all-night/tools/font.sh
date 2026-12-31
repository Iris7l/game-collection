# 按游戏里用到的字裁字体：bash tools/font.sh 得意黑.ttf
cd "$(dirname "$0")/.."; cat js/*.js index.html | python3 -c "import sys;print(''.join(sorted({c for c in sys.stdin.read() if ord(c)>31})))" > /tmp/chars.txt
pyftsubset "$1" --text-file=/tmp/chars.txt --flavor=woff2 --output-file=font/smiley.woff2 --layout-features='*' && ls -la font
