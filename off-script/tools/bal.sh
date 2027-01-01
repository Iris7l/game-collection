cd "$(dirname "$0")"; rm -f /tmp/b_*; for a in "$@"; do set -- $a; timeout 100 node bot.mjs $1 $2 ${3:-0} > /tmp/b_$2_${3:-0}.txt 2>&1 & done; wait
grep -h "通关\|boss \|目标 \|结束\|选手\|match\|elite" /tmp/b_*.txt | grep -v "^$"
