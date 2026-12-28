#!/bin/bash
# 用法：签名.sh Godot导出的.zip 版本号 输出.zip
# Godot 4.7.2 自带签名写出的 DER 权限块不合规，macOS 27 会直接终止程序。所以每次导出后都要跑这个。
# 需要 rcodesign：cargo install apple-codesign --locked
set -euo pipefail
H=$(cd "$(dirname "$0")" && pwd); IN=$(realpath "$1"); OUT=$(realpath -m "$3"); [ ! -e "$OUT" ] || { echo "输出已存在，不覆盖：$OUT"; exit 1; }
W=$(mktemp -d); mkdir "$W/old" "$W/new"; unzip -q "$IN" -d "$W/old"; cp -a "$W/old/." "$W/new/"
A=$(find "$W/new" -maxdepth 1 -name '*.app'); O="$W/old/$(basename "$A")"
python3 - "$A/Contents/Info.plist" "$2" <<'P'
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
for k in('CFBundleShortVersionString','CFBundleVersion'):s,n=re.subn(r'(<key>%s</key>\s*<string>)[^<]*'%k,r'\g<1>'+sys.argv[2],s);assert n==1
open(sys.argv[1],'w',encoding='utf-8').write(s)
P
rm -r "$A/Contents/_CodeSignature"
python3 "$H/strip.py" "$A" | wc -l
rcodesign sign "$A" 2>&1 | tail -1
python3 "$H/pack.py" "$A" "$W/out.zip"
mkdir "$W/chk"; unzip -q "$W/out.zip" -d "$W/chk"
python3 "$H/verify.py" "$W/chk/$(basename "$A")" "$O" | tee "$W/核对.txt" | tail -1
grep -q '问题 0$' "$W/核对.txt" && ! grep -q '^BAD' "$W/核对.txt" && cp "$W/out.zip" "$OUT" && ls -l "$OUT"
