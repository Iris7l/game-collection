#!/bin/bash
# 把 src 打包成能直接打开的网页，输出到 dist。先运行 npm install 和 pip install fonttools brotli
set -e
cd "$(dirname "$0")"
rm -rf dist; mkdir -p dist/m dist/font
npx esbuild src/main.js --bundle --minify --target=es2020 --outfile=dist/game.js --log-level=error
cp index.html style.css dist/
for f in models/*.glb; do n=$(basename $f .glb); (printf 'GLB_%s="' $n; base64 < $f | tr -d '\n'; printf '";') > dist/m/$n.js; done
python3 tools/font.py; cp font/*.woff2 dist/font/
