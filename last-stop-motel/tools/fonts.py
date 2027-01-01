import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
OUT=os.environ.get('OUT',ROOT+'out')+'/';os.makedirs(OUT,exist_ok=True)
import glob,re,os,json
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
G=ROOT+'';S=OUT+''
D=S+'fp/package/dist/'
txt=set(open(G+'index.html').read())
for f in glob.glob(G+'js/*.js'): txt|=set(open(f).read())
txt={ord(c) for c in txt if ord(c)>31}|set(range(32,127))
css=''
for px,fam in((12,'FP12'),(10,'FP10')):
    parts=[];seen=set()
    for i,f in enumerate(sorted(glob.glob(f'{D}{px}px/proportional/zh_hans/*.woff2'))):
        t=TTFont(f);have=(set(t.getBestCmap())&txt)-seen
        if not have: continue
        seen|=have;o=subset.Options();o.layout_features=[];o.notdef_outline=True;o.hinting=False
        s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
        for tb in('GSUB','GPOS','GDEF','vhea','vmtx','BASE'):
            if tb in t: del t[tb]
        p=f'{S}part{px}_{i}.ttf';t.save(p);parts.append(p)
    m=Merger().merge(parts) if len(parts)>1 else TTFont(parts[0]);m.flavor='woff2';m.save(G+f'assets/{fam}.woff2')
    print(fam,len(parts),len(seen),'missing',''.join(chr(c) for c in sorted(txt-seen))[:80],os.path.getsize(G+f'assets/{fam}.woff2'))
    css+=f"@font-face{{font-family:{fam};src:url({fam}.woff2) format('woff2');font-display:block}}\n"
open(G+'assets/fonts.css','w').write(css)
a=sorted(f for f in os.listdir(G+'assets') if f.endswith(('.png','.webp')))
open(G+'js/assets.js','w').write('const ASSETS='+json.dumps(a)+';\n')
