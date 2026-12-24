#!/bin/bash
# 导出网页版到 ../docs/everlit，加 all 同时导出 Windows 版到 build/win
# 需要 Godot 4.7、对应的导出模板，以及 python3 的 fonttools
set -e; cd "$(dirname "$0")"; mkdir -p build/web build/win; D=../docs/everlit
# 字体只保留游戏里出现过的字
cat project/src/*.gd project/CREDITS_short.txt > build/chars.txt
python3 -m fontTools.subset font_src/px12_full.ttf --text-file=build/chars.txt --unicodes="20-7E,A0-FF,2010-2026,3000-303F,FF00-FF5E" --output-file=project/fonts/px12.ttf --layout-features='*'
cd project; godot --headless --import >/dev/null 2>&1 || true
godot --headless --export-release Web ../build/web/index.html 2>&1 | grep -E "^(ERROR|SCRIPT)" || true
if [ "$1" = all ]; then godot --headless --export-release Windows "../build/win/长明.exe" 2>&1 | grep -E "^(ERROR|SCRIPT)" || true; fi
cd ..; cp build/web/index.js build/web/index.audio.worklet.js build/web/index.audio.position.worklet.js $D/
gzip -9 -n -c build/web/index.wasm > $D/engine.wasm.gz & gzip -9 -n -c build/web/index.pck > $D/game.pck.gz; wait
s(){ stat -c %s "$1"; }
sed "s/__WASM__/$(s $D/engine.wasm.gz)/;s/__PCK__/$(s $D/game.pck.gz)/;s/__PCKRAW__/$(s build/web/index.pck)/;s/__WASMRAW__/$(s build/web/index.wasm)/" web_shell.html > $D/index.html
cp CREDITS.md $D/; ls -la $D
