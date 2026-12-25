#!/bin/bash
# 导出四个平台（顺序执行，避免争用导入缓存）
cd "$(dirname "$0")/.."; godot --headless --path . --import >/dev/null 2>&1
for p in Windows:win/QianliShanghe.exe macOS:mac/QianliShanghe.zip Linux:linux/QianliShanghe.x86_64 Web:web/index.html; do
  godot --headless --path . --export-release ${p%%:*} build/${p#*:} 2>&1 | grep -iE "error|fail"; done; du -h build/*/*  | sort -h | tail -8
