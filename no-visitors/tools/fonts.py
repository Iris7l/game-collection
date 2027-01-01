# 从 @fontsource 的分片里拼出只含用到的字的字体
import glob,os,sys
from fontTools import subset; from fontTools.ttLib import TTFont; from fontTools.merge import Merger
D=sys.argv[1]; ch=set(open(D+'/ch.txt').read()); O='assets/f/'; os.makedirs(O,exist_ok=True); N=D+'/node_modules/@fontsource/'
def sub(files,out):
    parts=[];have=set()
    for f in files:
        F=TTFont(f); cm=set(map(chr,F.getBestCmap())); w=(ch&cm)-have
        if not w: continue
        have|=w; o=subset.Options(); o.layout_features=['kern'] if len(files)<9 else []; o.hinting=False; o.notdef_outline=True; o.name_IDs=[0,1,2,13,14]; s=subset.Subsetter(o); s.populate(text=''.join(w)); s.subset(F); F.flavor=None; p=f'{D}/p{len(parts)}.ttf'; F.save(p); parts.append(p)
    F=Merger().merge(parts) if len(parts)>1 else TTFont(parts[0]); F.flavor='woff2'; F.save(O+out); print(out,len(have),os.path.getsize(O+out)//1024,'KB 缺',''.join(sorted(ch-have))[:40])
sub(sorted(glob.glob(N+'smiley-sans/files/*.woff2'),key=lambda f:'latin' not in f),'smiley.woff2')
for w,o in((500,'noto5'),(900,'noto9')): sub(sorted(glob.glob(N+f'noto-sans-sc/files/*-{w}-normal.woff2'),key=lambda f:'latin' not in f),o+'.woff2')
sub(sorted(glob.glob(N+'lilita-one/files/*latin-400*.woff2')),'lilita.woff2'); sub(sorted(glob.glob(N+'alfa-slab-one/files/*latin-400*.woff2')),'alfa.woff2')
