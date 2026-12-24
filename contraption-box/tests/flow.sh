#!/bin/bash
cd "$(dirname "$0")/.."; r(){ timeout 110 godot --headless --audio-driver Dummy --fixed-fps 60 tests/flow.tscn -- "$@" 2>&1 | grep -E "PASS|FAIL|DONE|站|SCRIPT|GDScript|at: .*res:" | awk '{c[$0]++; if(c[$0]<3)print}' | sed "s/^/[$1] /" | head -60; }
r camp & r build & r exp 7 & r box & wait
