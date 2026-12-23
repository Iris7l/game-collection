# 只取用到的图标，写进 src/icons.js
import json,re
J=json.load(open('node_modules/@iconify-json/game-icons/icons.json'));M=json.load(open('tools/icon-map.json'));O={}
for k,v in M.items():
    b=J['icons'][v]['body'];p=re.findall(r' d="([^"]+)"',b);assert p and 'transform' not in b,(k,v,b[:80]);O[v]=' '.join(p)
open('src/icons.js','w').write('// 图标：game-icons.net（CC BY 3.0）\nexport const IC='+json.dumps(M,separators=(',',':'))+';\nexport const PATH='+json.dumps(O,separators=(',',':'))+';\n')
print(len(O),sum(map(len,O.values()))//1024,'KB')
