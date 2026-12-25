#!/bin/bash
# 把 build/web 打成可分块加载的网页（build/page）
cd "$(dirname "$0")/.."; P=${1:-build/page}; mkdir -p $P; rm -f $P/data?.bin
gzip -9 -c build/web/index.wasm > $P/engine.bin
gzip -6 -c build/web/index.pck | split -b 12M -d -a 1 - $P/data; for f in $P/data?; do mv $f $f.bin; done
cp build/web/index.js build/web/index.audio.worklet.js build/web/index.audio.position.worklet.js $P/
python3 - "$P" <<'P'
from PIL import Image
Image.open('assets/img/key.webp').convert('RGB').resize((1600,900)).save(''+__import__("sys").argv[1]+'/key.jpg',quality=84)
P
pyftsubset fonts_full/mashan.ttf --text="千里上河" --flavor=woff2 --output-file=$P/t.woff2
pyftsubset fonts_full/wenkai.ttf --text-file=tools/web_index.html --flavor=woff2 --output-file=$P/b.woff2
N=$(ls $P/data*.bin | wc -l); A=$(stat -c%s $P/engine.bin); B=$(cat $P/data*.bin | wc -c); W=$(stat -c%s build/web/index.wasm); K=$(stat -c%s build/web/index.pck)
sed "s/@N/$N/;s/@TOTAL/$((A+B))/;s/@W/$W/;s/@K/$K/" tools/web_index.html > $P/index.html; ls -la $P
