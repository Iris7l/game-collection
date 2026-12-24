from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
N={'a':'potato pea strawberry bokchoy carrot tulip tomato corn melon pepper blueberry sunflower pumpkin eggplant sweetp wheat','b':'grape chrys cabbage radish spinach onion snowlotus rice apple orange cherry peach seed wood stone fiber','c':'ore_cu ore_fe ore_au coal cu fe au quartz am ja ru hardwood clay fert fert2 letter','d':'herb bamboo dand mush matsu berry chest cone plum shell conch coral egg milk wool honey','e':'crucian carp grasscarp catfish mandarin trout shrimp loach croaker ribbon bream squid puffer crab grouper koi','f':'d_potato d_tomato d_corn d_cake d_veg d_fish d_fsoup d_pumpkin d_onion d_mush d_dump d_melon d_sweetp d_pie d_laba d_chest','g':'hoe can axe pick rod sickle sword bait jam pickle wine cheese cloth flour ricebowl tea','h':'coin heart bolt clock sun rain snow storm spring summer autumn winter bag map book house'}
import json
S=112;names=[];tiles=[]
for k,v in N.items():
    im=np.asarray(Image.open(f'ic/{k}.webp').convert('RGB')).astype(float);h,w=im.shape[:2];bg=np.median(np.r_[im[:6].reshape(-1,3),im[-6:].reshape(-1,3)],0)
    d=np.abs(im-bg).max(-1);al=np.clip((d-7)/16,0,1)
    # background = low-diff region connected to border; interior whites stay
    solid=d>9;out,_=nd.label(~nd.binary_dilation(solid,iterations=1));bgl=np.unique(np.r_[out[0],out[-1],out[:,0],out[:,-1]]);bgm=np.isin(out,bgl[bgl>0]);near=nd.binary_dilation(bgm,iterations=4);A=np.where(near,al,1.);A[bgm]=0
    A=nd.gaussian_filter(A,.7)
    lb,n=nd.label(A>.3);sz=nd.sum(A>.3,lb,range(1,n+1));cm=nd.center_of_mass(A>.3,lb,range(1,n+1));cell={}
    for i in range(n):
        if sz[i]<40:continue
        cell.setdefault((min(3,int(cm[i][0]/h*4)),min(3,int(cm[i][1]/w*4))),[]).append(i+1)
    for q,nm in enumerate(v.split()):
        m=np.isin(lb,cell.get((q//4,q%4),[]));m=nd.binary_dilation(m,iterations=3);ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        a=(A*m)[y0:y1,x0:x1];c=im[y0:y1,x0:x1];c=np.clip((c-bg*(1-a[...,None]))/np.maximum(a[...,None],.15),0,255);t=Image.fromarray(np.dstack([c,a*255]).astype(np.uint8),'RGBA');t.thumbnail((S-8,S-8),Image.LANCZOS);T=Image.new('RGBA',(S,S));T.paste(t,((S-t.width)//2,(S-t.height)//2));names.append(nm);tiles.append(T)
C=16;R=(len(names)+C-1)//C;at=Image.new('RGBA',(C*S,R*S))
for i,t in enumerate(tiles):at.paste(t,(i%C*S,i//C*S))
at.save('out/a/ui/icons.webp',quality=88,method=6);json.dump(names,open('out/a/ui/icons.json','w'));B=Image.new('RGB',at.size,'#4a6b3c');B.paste(at,(0,0),at);B.resize((1200,600)).save('rend/ic3.jpg');print(len(names),at.size)
P=['pf','pm','shen','qin','luo','tang','tao','wen','jiang','bai','qi','ji','gu'];st=Image.new('RGB',(13*150,190),'#cfe0c0')
import os
print([f for f in os.listdir('con')])
