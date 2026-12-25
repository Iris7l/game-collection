#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# ui.sh "步骤" "步骤" 并行跑界面测试，每组用独立的用户目录
cd $R; python3 tools/expand.py tests/ut.gd; i=0
for a in "$@"; do i=$((i+1)); d=/tmp/uh$i; mkdir -p $d; (HOME=$d XDG_DATA_HOME=$d XDG_CONFIG_HOME=$d RES=1600x900 TO=${TO:-85} tools/shot.sh res://tests/ut.tscn -- win=1 win $UA "do=$a" | sed "s/^/[$i] /") & done; wait
for a in "$@"; do for n in $(echo "$a"|grep -o 'shot:[a-z0-9]*'|cut -d: -f2); do [ -f shots/$n.png ] && python3 -c "from PIL import Image; Image.open('shots/$n.png').convert('RGB').resize((1280,720)).save('shots/$n.jpg',quality=85)"; done; done
[ -n "$M" ] && python3 - $M <<'P'
import sys;from PIL import Image
L=sys.argv[1:];o=Image.new('RGB',(1840,518*(-(-len(L)//2))))
for i,k in enumerate(L):
    try: a=Image.open(f'shots/{k}.jpg').resize((920,518),3);o.paste(a,(i%2*920,i//2*518))
    except Exception as e: print(e)
o.save('shots/m.jpg',quality=88)
P
