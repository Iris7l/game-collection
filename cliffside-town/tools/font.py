# 把标题字体里游戏用到的字合成一个小文件：python3 tools/font.py 字体分包文件夹 输出.woff2
import sys,glob,os
from fontTools.ttLib import TTFont
from fontTools import subset,merge
src,out=sys.argv[1:3];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t=''.join(open(R+'/'+p).read() for p in ['src/story.js','src/main.js','src/core.js','index.html']);need={ord(c) for c in t if ord(c)>32}|set(range(33,127))
tmp=[]
for f in sorted(glob.glob(src+'/*-400-normal.woff2')):
    F=TTFont(f);h=set(F.getBestCmap())&need
    if not h:continue
    need-=h;o=subset.Options();o.layout_features=[];o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','VORG','BASE'];s=subset.Subsetter(o);s.populate(unicodes=h);s.subset(F);F.flavor=None;p=f'/tmp/_f{len(tmp)}.ttf';F.save(p);tmp.append(p)
m=merge.Merger().merge(tmp);m.flavor='woff2';m.save(out);print(len(tmp),len(m.getBestCmap()),os.path.getsize(out),'仍缺',''.join(chr(c) for c in need if 0x4e00<=c<=0x9fff))
