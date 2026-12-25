import os;os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
"""道路、沟渠、拆除图标"""
from PIL import Image,ImageDraw,ImageFilter
import random,math
random.seed(4);O='assets/icons/';S=896
def iso(x,y): return (S/2+(x-y)*S*.40, S*.52+(x+y)*S*.24)
def base(): im=Image.new('RGBA',(S,S));return im,ImageDraw.Draw(im)
def strip(d,a,b,col,ol,n=1):
    d.polygon([iso(*p) for p in((-1,a),(1,a),(1,b),(-1,b))],fill=col,outline=ol,width=10)
im,d=base();strip(d,-.42,.42,(118,92,58),(60,42,26))
y=-.36
for r in range(4):
    x=-.97+(r%2)*-.1
    while x<.95:
        w=random.uniform(.2,.34);q=[(max(x+.02,-.97),y+.02),(min(x+w-.02,.97),y+.02),(min(x+w-.03,.97),y+.17),(max(x+.03,-.97),y+.17)];c=random.randint(178,208)
        if q[1][0]>q[0][0]: d.polygon([iso(*p) for p in q],fill=(c,c-16,c-48),outline=(88,66,42),width=7)
        x+=w
    y+=.185
im.resize((224,224),3).save(O+'road.png')
im,d=base();strip(d,-.62,.62,(150,120,72),(60,42,26));strip(d,-.40,.40,(70,122,116),(48,60,54))
for i in range(9):
    a=random.uniform(-.8,.5);b=random.uniform(-.3,.3);d.line([iso(a+t*.05,b+.02*math.sin(t)) for t in range(7)],fill=(190,206,180),width=9)
for i in range(16):
    a=random.uniform(-.95,.95);b=random.choice((-1,1))*random.uniform(.46,.6);X,Y=iso(a,b);d.line((X,Y,X+random.randint(-14,14),Y-50),fill=(84,110,52),width=10)
im.resize((224,224),3).save(O+'canal.png')
im,d=base()
d.line((250,740,600,330),fill=(58,38,24),width=74);d.line((250,740,600,330),fill=(150,98,54),width=50);d.line((262,716,596,326),fill=(190,136,82),width=14)
P=[(430,240),(560,110),(800,350),(670,480)];d.polygon(P,fill=(104,112,116),outline=(40,40,42),width=16);d.polygon([(430,240),(560,110),(600,150),(470,280)],fill=(150,158,160),outline=(40,40,42),width=12)
for x,y,r in((620,700,46),(720,760,34),(560,800,30),(780,680,24)): d.polygon([(x+r*math.cos(a)*random.uniform(.8,1.1),y+r*math.sin(a)*random.uniform(.7,1)) for a in [i*1.05 for i in range(6)]],fill=(160,150,132),outline=(60,50,40),width=8)
im.resize((224,224),3).save(O+'demolish.png')
