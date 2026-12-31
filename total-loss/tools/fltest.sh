#!/bin/bash
cd /root/tl_game/game; for p in 0 1 2 3; do timeout ${T:-110} godot --headless --path . -s res://tests/floors.gd -- part=$p of=4 "$@" > /tmp/f$p.txt 2>&1 & done; wait
cat /tmp/f?.txt | grep -E "敌|ERROR|res://code" | sort | uniq -c | sort -k2 | sed 's/^ *1 //' | cut -c1-${C:-200} | head -${H:-110}
