#!/bin/bash
# grid.sh 输出图 列数 id...
o=$1; c=$2; shift 2; printf '%s\n' "$@" | xargs -P 4 -I{} sh -c 'heavy python3 neutral.py {} 2>&1 | grep -E "tris|Error|malloc|line [0-9]+, in" '
python3 -c "
import sys,os;from PIL import Image
o,c,*ids=sys.argv[1:];c=int(c);W,H=(900,720) if c<3 else (660,528);im=Image.new('RGB',(c*W,-(-len(ids)//c)*H))
for k,i in enumerate(ids):
    f='img/'+i+'.png'
    if os.path.exists(f): im.paste(Image.open(f).convert('RGB').resize((W,H)),(k%c*W,k//c*H))
im.save(o)" $o $c "$@"
