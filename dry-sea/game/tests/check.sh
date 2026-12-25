#!/usr/bin/env bash
# 导入并检查全部脚本语法。每行：文件:行号 错误。被别的脚本连累的不列。
cd "$(dirname "$0")/.."; { timeout 90 godot --headless --path . --import; timeout 60 godot --headless --path . res://tests/lint.tscn; } 2>&1 | python3 -c "
import sys,re
L=sys.stdin.read().split('\n');s={}
for i,l in enumerate(L):
  if 'Parse Error' in l or 'SHADER ERROR' in l:
    m=next((re.search(r'\((res://[^)]*)\)',x) for x in L[i+1:i+4] if 'at:' in x and 'res://' in x),None); e=l.split('Error: ')[-1]; e=e if m else l
    if re.search('Could not (parse|resolve)|because of a parser|depended',e): continue
    s[(m[1] if m else '?',e)]=1
for k in sorted(s,key=lambda k:(k[0].split(':')[1],int((k[0].split(':')+['0','0'])[2]))): print(k[0],k[1])" | head -${N:-24}
