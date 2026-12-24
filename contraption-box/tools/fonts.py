# 按游戏内实际用字裁剪字体
import subprocess,glob
BAD={'title':'回心'} ## 站酷小薇的“回”字形是坏的，留给正文字体补
t=''.join(open(f,encoding='utf8').read() for f in glob.glob('src/*.gd')+['assets/credits.txt'])
base=''.join(chr(c) for c in range(32,127))+'　，。！？；：、“”‘’（）《》…—×·①②③'
open('/tmp/chars.txt','w',encoding='utf8').write(''.join(sorted(set(t+base)-set('\n\t\r'))))
for a,b in [('wk','body'),('ZCOOLXiaoWei-Regular','title'),('MaShanZheng-Regular','logo')]:
    open('/tmp/chars.txt','w',encoding='utf8').write(''.join(sorted(set(t+base)-set('\n\t\r')-set(BAD.get(b,'')))))
    subprocess.run(['pyftsubset',f'/opt/assets/font/{a}.ttf','--text-file=/tmp/chars.txt',f'--output-file=assets/font/{b}.ttf','--no-hinting','--layout-features=*'],check=True)
