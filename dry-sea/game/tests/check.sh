#!/usr/bin/env bash
# 逐个检查脚本语法
cd "$(dirname "$0")/.."; timeout 60 godot --headless --path . --import 2>&1 | grep -aE 'Parse Error|Compile Error|SHADER ERROR' -A1 | sort -u | head -${N:-24}
