import re,glob,subprocess,os,sys
from fontTools import subset,merge
from fontTools.ttLib import TTFont
G='/home/user/mist-isle/';txt=''
for f in glob.glob(G+'js/*.js')+[G+'index.html',G+'style.css',G+'CREDITS.txt']:
    if os.path.exists(f): txt+=open(f).read()
ch={c for c in txt if ord(c)>126}|set(map(chr,range(32,127)))
D='node_modules/lxgw-wenkai-lite-webfont/files/lxgwwenkailite-regular-subset-'
os.makedirs('ft',exist_ok=True);[os.remove(f) for f in glob.glob('ft/*')]
left=set(ch);out=[]
for f in sorted(glob.glob(D+'*.woff2')):
    t=TTFont(f);cm=t.getBestCmap();h={c for c in left if ord(c) in cm}
    if not h: continue
    left-=h;o=subset.Options();o.layout_features=[];o.drop_tables+=['GSUB','GPOS','GDEF','BASE','vhea','vmtx','meta','DSIG'];o.hinting=False;o.glyph_names=False;o.name_IDs=[1,2]
    s=subset.Subsetter(o);s.populate(unicodes=[ord(c) for c in h]);s.subset(t);t.flavor=None;p=f'ft/{len(out)}.ttf';t.save(p);out.append(p)
print(len(ch),'missing',left,len(out))
m=merge.Merger().merge(out);m.flavor='woff2';m.save(G+'a/wk.woff2');print(os.path.getsize(G+'a/wk.woff2'))
