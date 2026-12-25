"""字体裁剪：GB2312 + 游戏内用字。原字体放在 fonts_full/（不入包）。"""
import glob,os,shutil
from fontTools import subset
from fontTools.ttLib import TTFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=R+"/assets/fonts";O=R+"/fonts_full";os.makedirs(O,exist_ok=True);open(O+"/.gdignore","w").close()
T=set(chr(c) for c in range(32,127))|set("　、。，；：？！“”‘’（）《》〈〉【】—…·～／％＋－×÷°①②③④⑤")
for a in range(0xA1,0xF8):
    for b in range(0xA1,0xFF):
        try:T.add(bytes([a,b]).decode("gb2312"))
        except UnicodeDecodeError:pass
used=set()
for p in glob.glob(R+"/scripts/*.gd"): used|=set(open(p,encoding="utf8").read())
T|=used
for p in sorted(glob.glob(F+"/*.ttf")):
    n=os.path.basename(p);src=O+"/"+n
    if not os.path.exists(src): shutil.copy(p,src)
    f=TTFont(src);cm=f.getBestCmap()
    for r in f["name"].names:
        if r.nameID in(0,13) and "eserved" in r.toUnicode(): print(n,"RFN:",r.toUnicode()[:160]);break
    miss="".join(sorted(c for c in used if ord(c)>0x2000 and ord(c) not in cm))
    o=subset.Options();o.layout_features=["*"];o.name_IDs=["*"];o.notdef_outline=True
    s=subset.Subsetter(o);s.populate(text="".join(T if n=="wenkai.ttf" else used|set(map(chr,range(32,127)))));s.subset(f);f.save(p);print(n,os.path.getsize(src)//1024,"->",os.path.getsize(p)//1024,"KB 缺字:",miss)
