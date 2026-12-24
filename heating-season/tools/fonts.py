# subset the four typefaces to the characters the game really uses
import re,glob,io,os
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter,Options
from fontTools.merge import Merger
T=''.join(open(f,encoding='utf8').read() for f in glob.glob('src/*.js')+['tools/film.cjs','dist/index.html'] if os.path.exists(f))
C={ord(c) for c in T}|set(range(32,127))|{ord(c) for c in '，。、；：？！“”‘’（）《》…—·　×○●'}
def go(pkg,css,out,only=None):
    b=f'node_modules/@fontsource/{pkg}/';s=open(b+css).read();fs=[];want=C if only is None else {ord(c) for c in only};left=set(want)
    for m in re.finditer(r'@font-face\s*{(.*?)}',s,re.S):
        u=re.search(r'url\(\./(files/[^)]+\.woff2)\)',m[1]);r=re.search(r'unicode-range:([^;]+)',m[1])
        if not r: continue
        rs=set()
        for x in r[1].split(','):
            x=x.strip()[2:].split('-');rs|=set(range(int(x[0],16),int(x[-1],16)+1))
        k=rs&left
        if not k: continue
        f=TTFont(b+u[1]);have=set(f.getBestCmap());k&=have
        if not k: continue
        left-=k;o=Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;q=Subsetter(o);q.populate(unicodes=k);q.subset(f);f.flavor=None
        for t in('GSUB','GPOS','GDEF','BASE','vhea','vmtx','VORG','STAT','DSIG'):
            if t in f: del f[t]
        p=f'{__import__("tempfile").gettempdir()}/fs{len(fs)}.ttf';f.save(p);fs.append(p)
    g=Merger().merge(fs);g.flavor='woff2';g.save('dist/f/'+out);print(out,len(want)-len(left),len([c for c in left if c>255]),os.path.getsize('dist/f/'+out)//1024,'KB',''.join(chr(c) for c in left if c>0x2000)[:60])
os.makedirs('dist/f',exist_ok=True)
go('noto-serif-sc','400.css','serif.woff2');go('noto-sans-sc','500.css','sans.woff2');go('long-cang','400.css','hand.woff2');go('ma-shan-zheng','400.css','title.woff2')
