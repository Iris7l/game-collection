import sys
from PIL import Image
o, w, cols = sys.argv[1], int(sys.argv[2]), [c.split(',') for c in sys.argv[3:]]
C = []
for c in cols:
    I = [Image.open(f'tools/art/50/img/ny_{n}.png').convert('RGB') for n in c]; I = [i.resize((w, int(i.height*w/i.width))) for i in I]; S = Image.new('RGB', (w, sum(i.height for i in I))); y = 0
    for i in I: S.paste(i, (0, y)); y += i.height
    C.append(S)
S = Image.new('RGB', (w*len(C), max(c.height for c in C)))
for k, c in enumerate(C): S.paste(c, (k*w, 0))
S.save(o)
