#!/usr/bin/env bash
# tests/look.sh 时刻 镜头...  并拼成一张
S=${S:-/tmp/claude-0/s/054929613457/scratchpad/s}; mkdir -p $S; rm -f $S/*.jpg; h=$1; "$(dirname "$0")"/shot.sh $S "$@" 2>&1 | head -${N:-12}
python3 - "$S" "${@:2}" <<'P'
import sys;from PIL import Image
S,*n=sys.argv[1:];c=1 if len(n)==1 else 2;w=1280 if c==1 else 960;h=w*9//16;im=Image.new('RGB',(w*c,h*-(-len(n)//c)))
for i,a in enumerate(n):im.paste(Image.open(f'{S}/{a}.jpg').resize((w,h)),((i%c)*w,i//c*h))
im.save(S+'/_.jpg')
P
