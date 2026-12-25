#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
cd $R; timeout ${TO:-100} godot --headless --path . -s tests/bot.gd -- "$@" 2>&1 | grep -v "^$\|Godot Engine" | cut -c1-${CW:-430} | head -${LN:-60}
