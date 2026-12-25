#!/bin/bash
R="$(cd "$(dirname "$0")/.." && pwd)"
# shots.sh "名 参数..." "名 参数..." 并行截图并缩小
cd $R; S=${SC:-res://tests/look.tscn}
for a in "$@"; do n=${a%% *}; r=${a#* }; tools/shot.sh $S -- out=shots/$n.png $r & done; wait
for a in "$@"; do n=${a%% *}; [ -f shots/$n.png ] && python3 -c "from PIL import Image; Image.open('shots/$n.png').convert('RGB').resize((1200,675)).save('shots/$n.jpg',quality=85)"; done
