#!/bin/bash
# 导出 Mac 版：在本文件夹运行 tools/build_mac.sh 版本号。签名脚本在合集的 shardtide/tools/mac-sign，需要 rcodesign
set -euo pipefail
V=$1; SG=${MAC_SIGN:-$(realpath ../shardtide/tools/mac-sign)}; mkdir -p build/mac; W=$(mktemp -d)
godot --headless --path game --export-release macOS "$W/raw.zip" >/dev/null 2>&1
unzip -q "$W/raw.zip" -d "$W/u"; A="$W/u/风信鸡.app"; mv "$W/u/Off the Steeple.app" "$A"
sed -i -E '/<key>CFBundle(Display)?Name<\/key>/{n;s/>[^<]*</>风信鸡</}' "$A/Contents/Info.plist"
python3 "$SG/pack.py" "$A" "$W/app.zip"; bash "$SG/sign.sh" "$W/app.zip" "$V" "build/mac/weathercock-$V-mac.zip"
sha256sum "build/mac/weathercock-$V-mac.zip"
