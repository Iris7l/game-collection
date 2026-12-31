# 打包 .app：保留执行权限，中文文件名写 UTF-8 标记
import zipfile,os,sys
app,out=sys.argv[1:3];root=os.path.dirname(os.path.abspath(app))
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for r,ds,fs in os.walk(app):
        ds.sort()
        for f in sorted(fs):
            p=os.path.join(r,f);assert not os.path.islink(p)
            z.write(p,os.path.relpath(os.path.abspath(p),root))
