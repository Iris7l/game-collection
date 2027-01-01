import sys
from PIL import Image
f=sys.argv[2:];c=2;w=800;im=Image.new("RGB",(c*w,450*-(-len(f)//c)))
for i,p in enumerate(f): im.paste(Image.open(p).convert("RGB").resize((800,450),Image.LANCZOS),(i%c*w,i//c*450))
im.save(sys.argv[1])
