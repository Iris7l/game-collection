#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# 软件渲染截图
cd $R; exec timeout ${TO:-70} xvfb-run -a -s "-screen 0 1600x900x24" godot --path . --rendering-method forward_plus --audio-driver Dummy --resolution ${RES:-1280x720} --windowed "$@" 2>&1 | grep --line-buffered -v -E "^$|Godot Engine|Vulkan|OpenGL|^ +[0-9]+ \||WARNING: lavapipe" | head -${LN:-40}
