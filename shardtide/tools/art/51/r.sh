#!/bin/bash
# r.sh 组1 组2 ：两进程并行，过滤日志
cd tools/art/51
(python3 run.py $1 2>&1 | grep -E "^ny_|Error|error|line|done" | grep -v Draco | grep -v MeshOpt) &
[ -n "$2" ] && (python3 run.py $2 2>&1 | grep -E "^ny_|Error|error|line|done" | grep -v Draco | grep -v MeshOpt) &
wait
