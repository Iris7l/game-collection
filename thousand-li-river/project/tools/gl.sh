#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# 兼容渲染（网页版所用）截图：gl.sh "步骤"
D=/tmp/uhgl; mkdir -p $D; cd $R; HOME=$D XDG_DATA_HOME=$D timeout ${TO:-80} xvfb-run -a -s "-screen 0 1600x900x24" godot --path . --rendering-method gl_compatibility --audio-driver Dummy --resolution 1600x900 res://tests/ut.tscn -- "do=$1" 2>&1 | grep -iE "ERROR" | grep -v "resources still\|Screen space AA" | head
