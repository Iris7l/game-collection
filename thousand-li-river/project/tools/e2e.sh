#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# 对导出包做真实键鼠操作
D=/tmp/e2e; rm -rf $D; mkdir -p $D; cd $D; S=$R/shots
export HOME=$D XDG_DATA_HOME=$D; $R/build/linux/QianliShanghe.x86_64 --audio-driver Dummy --resolution 1600x900 > $D/log.txt 2>&1 & P=$!
sleep 9; c(){ xdotool mousemove $1 $2; sleep 0.6; xdotool click ${3:-1}; sleep ${4:-1.5}; }; s(){ import -window root $S/$1.png; }
c 235 424 1 2; c 170 652 1 2; c 595 472 1 9; s e1; c 1223 832 1 3; xdotool key F1; sleep 2; s e2
xdotool mousemove 690 795; sleep 1; xdotool click 1; sleep 1; xdotool mousemove 700 440; sleep 1; xdotool mousedown 1; sleep .5; xdotool mousemove 480 440; sleep 1; s e3; xdotool mouseup 1; sleep 2; c 700 700 3 1; xdotool key F2; sleep 1; s e4
kill $P; wait $P 2>/dev/null; grep -v "^$\|Godot\|Vulkan" $D/log.txt | head
