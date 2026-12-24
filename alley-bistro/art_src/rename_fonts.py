# 裁剪过的字体不能沿用原字体的保留名称，统一改成自己的名字
import os
from fontTools.ttLib import TTFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../project/assets/fonts/')
for f in ('title','body','brush','num'):
    t=TTFont(D+f+'.ttf'); n='Alley '+f.capitalize()
    for r in t['name'].names:
        if r.nameID in (1,3,4,16,18): r.string=n
        elif r.nameID==6: r.string=n.replace(' ','')
    t.save(D+f+'.ttf'); print(f,t['name'].getDebugName(1),'|',(t['name'].getDebugName(0) or '')[:50])
