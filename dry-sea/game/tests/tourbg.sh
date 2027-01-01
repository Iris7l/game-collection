#!/usr/bin/env bash
# tests/tourbg.sh 日志名 地点,偏x,偏z,转角,远近,几点 …  后台连拍，首帧编译着色器约一分钟
cd "$(dirname "$0")/.."; L=/tmp/claude-0/s/054929613457/scratchpad; n=$1; shift; export T=${T:-420} N=60; nohup bash tests/tour.sh "$@" > $L/w/$n.log 2>&1 &
