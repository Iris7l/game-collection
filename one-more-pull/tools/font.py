import glob,re,io
from fontTools import subset;from fontTools.ttLib import TTFont;from fontTools.merge import Merger
import os,sys
T=''.join(open(f,encoding='utf8').read() for f in glob.glob('src/*.js')+['index.html']);ch=set(c for c in T if ord(c)>126)|set(map(chr,range(32,127)))
os.makedirs('font',exist_ok=True);key=''.join(sorted(ch));kf='/tmp/fontkey_'+os.path.basename(os.getcwd())
if os.path.exists(kf) and open(kf).read()==key and os.path.exists('font/hy.woff2'):sys.exit()
def mk(pat,out):
    tmp=[];cov=set()
    for f in sorted(glob.glob(pat)):
        t=TTFont(f);c=set(t.getBestCmap());w=[ord(x) for x in ch if ord(x) in c and ord(x) not in cov]
        if not w:continue
        cov|=set(w);o=subset.Options();o.layout_features=[];o.notdef_outline=True;o.hinting=False;s=subset.Subsetter(o);s.populate(unicodes=w);s.subset(t);t.flavor=None;n=f'/tmp/ff{len(tmp)}.ttf';t.save(n);tmp.append(n)
    if len(tmp)>1:m=Merger().merge(tmp)
    else:m=TTFont(tmp[0])
    m.flavor='woff2';m.save(out);print(out,os.path.getsize(out),'缺',''.join(x for x in ch if ord(x) not in cov and ord(x)>0x2e80))
N='node_modules/@fontsource/'
mk(N+'zcool-kuaile/files/*-400-normal.woff2','font/hy.woff2');mk(N+'noto-sans-sc/files/*-500-normal.woff2','font/ns5.woff2');mk(N+'noto-sans-sc/files/*-800-normal.woff2','font/ns8.woff2');open(kf,'w').write(key)
