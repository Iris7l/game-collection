#!/bin/bash
# 并行跑自动验证：tests/run.sh [关卡...]
cd "$(dirname "$0")/.."; L=(${@:-g1 g2 g3 g4 g5 s1 s2 s3 s4 s5 d1 d2 d3 d4 d5 w1 w2 w3 w4 w5}); for k in 0 1 2 3; do A=(); for i in ${!L[@]}; do [ $((i%4)) = $k ] && A+=(${L[$i]}); done; [ ${#A[@]} -gt 0 ] && timeout 100 godot --headless --fixed-fps 60 tests/auto.tscn -- ${A[@]} > /tmp/au$k.log 2>&1 & done; wait
grep -hE "SCRIPT|OK  |FAIL|无草图|^ +-?[0-9]|at: GD|ERROR" /tmp/au?.log | grep -vE "leaked|in use|RID|Pages|clear \(" | awk '!s[$0]++' | cut -c1-620
