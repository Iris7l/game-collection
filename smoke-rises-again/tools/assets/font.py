import glob,sys,os
from fontTools.ttLib import TTFont
from fontTools import subset,merge
txt=set(open('all.txt',encoding='utf8').read());txt|=set('0123456789:/%×+-.,ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz（）“”‘’…—　·、。，！？；：小满明红丽华伟芳娜静强磊军洋勇艳杰涛超秀霞平刚桂英玉兰梅竹菊雪雨晴晨月星云海山川林森阳光宁安乐欣怡然子涵梓轩宇浩博文思语佳琪瑶婷雅诗梦琳')
want={ord(c) for c in txt if ord(c)>31}
def go(files,out):
    os.makedirs('/tmp/ft',exist_ok=True);L=[];have=set()
    for i,f in enumerate(sorted(files)):
        t=TTFont(f);cm=set(t.getBestCmap())&want-have
        if not cm:continue
        o=subset.Options();o.layout_features=[];o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','VORG','BASE'];o.notdef_outline=True;o.hinting=False;o.glyph_names=False
        s=subset.Subsetter(o);s.populate(unicodes=cm);s.subset(t);p=f'/tmp/ft/{len(L)}.ttf';t.flavor=None;t.save(p);L.append(p);have|=cm
    m=merge.Merger();r=m.merge(L);r.flavor='woff2';r.save(out);print(out,len(have),os.path.getsize(out)//1024,'KB','missing',''.join(chr(c) for c in sorted(want-have))[:80])
go(glob.glob('node/node_modules/lxgw-wenkai-webfont/files/lxgwwenkai-regular-subset-*.woff2'),'out/a/f/wk.woff2')
go(glob.glob('node/node_modules/@fontsource/ma-shan-zheng/files/*.woff2'),'out/a/f/msz.woff2')
