import sys
from PIL import Image
o=sys.argv[1]; im=[Image.open(f'tools/art/51/img/{i}.png').convert('RGB') for i in sys.argv[2:]]
im=[i.crop((0,0,1440,560)) for i in im]
S=Image.new('RGB',(1440,560*len(im)))
for k,i in enumerate(im): S.paste(i,(0,560*k))
S.save(o)
