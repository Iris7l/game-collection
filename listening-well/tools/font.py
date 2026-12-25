import re,glob,os,sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
S='/home/user/well/site';t=''.join(open(f,encoding='utf8').read() for f in glob.glob(S+'/js/*.js')+[S+'/index.html',S+'/CREDITS.txt'] if os.path.exists(f))
ch=set(c for c in t if ord(c)>0x2000)|set(map(chr,range(32,127)))
os.makedirs(S+'/a/f',exist_ok=True);F='/home/user/well/work/fnt'
def build(name,files,chars):
    parts=[];left=set(chars)
    for f in files:
        try:font=TTFont(f)
        except Exception as e:continue
        have=set(map(chr,font.getBestCmap()))&left
        if not have:continue
        left-=have;o=subset.Options();o.layout_features=[];o.notdef_outline=True;o.name_IDs=[1,2];o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','VORG','BASE','meta','DSIG'];s=subset.Subsetter(o);s.populate(text=''.join(have));s.subset(font);font.flavor=None;p=f'/tmp/fp/{name}{len(parts)}.ttf';os.makedirs('/tmp/fp',exist_ok=True);font.save(p);parts.append(p)
    m=Merger().merge(parts) if len(parts)>1 else TTFont(parts[0]);m.flavor='woff2';m.save(f'{S}/a/f/{name}.woff2');print(name,len(parts),'missing',''.join(sorted(left))[:80],os.path.getsize(f'{S}/a/f/{name}.woff2'))
g=lambda p:sorted(glob.glob(F+'/'+p,recursive=True))
build('wk',[f for f in g('lxgw*/**/*.woff2') if re.search(r'lxgwwenkai-regular|WenKai-Regular',f,re.I)],ch)
build('xw',g('*xiaowei*/**/*.woff2'),ch)
build('ms',g('*ma-shan*/**/*.woff2'),'听风井')
