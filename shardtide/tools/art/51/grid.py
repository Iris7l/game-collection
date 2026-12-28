import sys
from PIL import Image
o,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); f=sys.argv[5:]; S=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for k,i in enumerate(f): S.paste(Image.open(f'tools/art/51/img/{i}.png').convert('RGB').resize((w,h)),(k%c*w,k//c*h))
S.save(o)
