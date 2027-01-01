import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(ROOT+'/.tmp',exist_ok=True)
import sys
from PIL import Image,ImageDraw
H=int(sys.argv[1]);a=[]
for f in sys.argv[3:]:
    im=Image.open(ROOT+f'/art_raw/{f}.webp').convert('RGBA');print(f,im.size)
    bg=Image.new('RGBA',im.size,(150,150,160,255));bg.alpha_composite(im);bg=bg.convert('RGB');s=H/im.height;d=ImageDraw.Draw(bg);st=100
    if sys.argv[2]=='g':
        for x in range(0,im.width,st):d.line([(x,0),(x,im.height)],fill=(255,0,0) if x%500==0 else (230,150,150),width=2);d.text((x+3,3),str(x),fill=(255,0,0),font_size=26)
        for y in range(0,im.height,st):d.line([(0,y),(im.width,y)],fill=(255,0,0) if y%500==0 else (230,150,150),width=2);d.text((3,y+3),str(y),fill=(255,0,0),font_size=26)
    a.append(bg.resize((int(im.width*s),H)))
c=Image.new('RGB',(sum(i.width for i in a),H));x=0
for i in a:c.paste(i,(x,0));x+=i.width
c.save(ROOT+'/art_raw/_c.jpg',quality=85)
