#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# 逐个脚本语法检查
cd $R; timeout 50 godot --headless --import 2>&1 | grep -A3 -E "SCRIPT ERROR|Parse Error|SHADER ERROR" | head -${LN:-30}
