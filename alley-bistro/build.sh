#!/bin/bash
# 导出网页版（build/site）和 Windows 版（build/win）
cd "$(dirname "$0")"; bash art_src/subset_fonts.sh; mkdir -p build/web build/site build/win; cd project
godot --headless --import >/dev/null 2>&1; godot --headless --export-release Web ../build/web/index.html 2>&1 | grep "ERROR"
[ "$1" = all ] && godot --headless --export-release Windows "../build/win/巷口小馆.exe" 2>&1 | grep "ERROR"
cd ../build; cp web/index.js web/index.audio.worklet.js web/index.audio.position.worklet.js site/; (gzip -9 -c web/index.wasm > site/engine.wasm.gz)& gzip -9 -c web/index.pck > site/game.pck.gz; wait
s(){ stat -c %s $1; }; sed "s/__WASM__/$(s site/engine.wasm.gz)/;s/__PCK__/$(s site/game.pck.gz)/;s/__PCKRAW__/$(s web/index.pck)/;s/__WASMRAW__/$(s web/index.wasm)/" ../web_shell.html > site/index.html; ls -la site
