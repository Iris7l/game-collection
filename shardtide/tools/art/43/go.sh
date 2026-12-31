#!/bin/bash
# go.sh [flags] -- ids... : 四个单位并行
cd tools/art/43; F=${F---shots}; for i in ${@:-xt_worker xt_spear xt_sling xt_heron}; do heavy python3 xt43.py $i $F 2>&1 | grep -v -E '^(Fra|Saved|Time|INFO|ERROR|[0-9:]+ .*\||.*Blender|.*glTF| *$)' & done; wait
