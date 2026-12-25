#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
cd $R; python3 tools/expand.py scripts/*.gd tests/*.gd
timeout 50 godot --headless --import >/dev/null 2>&1
for f in ${@:-scripts/*.gd}; do timeout 30 godot --headless --path . --check-only -s $f 2>&1 | grep -A1 "Parse Error\|Compile Error" | grep -v "^--"; done | head -${LN:-30}
