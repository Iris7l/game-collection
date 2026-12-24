#!/bin/bash
# tests/shot.sh 关卡 时间,时间 输出前缀 [yaw,pitch,dist[,f]]
cd "$(dirname "$0")/.."; timeout 100 xvfb-run -a -s "-screen 0 1280x720x24" godot --rendering-method gl_compatibility --rendering-driver opengl3 --resolution 1280x720 --audio-driver Dummy --fixed-fps 60 tests/shot.tscn -- "$@" 2>&1 | grep -E "^shot|SCRIPT|SHADER|ERROR.*hader|at: GD|error" | head -12
