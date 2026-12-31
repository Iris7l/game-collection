#!/bin/bash
# 四个进程分头测关卡；参数原样传给 tests/levels.gd
cd /root/tl_game/game; for p in 0 1 2 3; do timeout ${T:-100} godot --headless --path . -s res://tests/levels.gd -- part=$p of=4 "$@" > /tmp/l$p.txt 2>&1 & done; wait
cat /tmp/l?.txt | grep -E "敌|ERROR" | sort | uniq -c | sort -k2 | sed 's/^ *1 //' | cut -c1-${C:-230} | head -${H:-40}
