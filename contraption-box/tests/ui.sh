#!/bin/bash
cd "$(dirname "$0")/.."; timeout 110 xvfb-run -a -s "-screen 0 1600x900x24" godot --rendering-method gl_compatibility --rendering-driver opengl3 --resolution 1600x900 --audio-driver Dummy --fixed-fps 60 tests/ui.tscn -- "$@" 2>&1 | grep -E "^shot|SCRIPT|SHADER|at: |ERROR" | grep -v "leaked\|freed\|GLES\|RID\|gles3\|vsync\|_free_rids" | head -20
