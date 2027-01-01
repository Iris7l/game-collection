import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(ROOT+'/.tmp',exist_ok=True)
# split transparent sheets into connected components -> art_raw/cut/<sheet>_<i>.png + contact sheet
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R=ROOT+'/art_raw/';os.makedirs(R+'cut',exist_ok=True);C=[]
for s in sys.argv[1:]:
    im=Image.open(R+s+'.webp').convert('RGBA');a=np.array(im);m=nd.binary_dilation(a[...,3]>24,iterations=3);l,n=nd.label(m);k=0
    for i,sl in enumerate(nd.find_objects(l)):
        if (l[sl]==i+1).sum()<1500:continue
        c=a[sl].copy();c[l[sl]!=i+1]=0;p=Image.fromarray(c);p.save(f'{R}cut/{s}_{k}.png')
        C.append((f'{s}_{k} {p.width}x{p.height}',p));k+=1
W=1900;H=230;x=y=0;rows=[]
out=Image.new('RGB',(W,2600),(140,140,155));d=ImageDraw.Draw(out)
for t,p in C:
    q=p.copy();q.thumbnail((300,H-26));w=max(q.width,170)
    if x+w>W:x=0;y+=H
    out.paste(q,(x,y+24),q);d.text((x+2,y+4),t,fill=(120,0,0),font_size=16);x+=w+8
out.crop((0,0,W,y+H)).save(R+'_c.jpg',quality=85)
