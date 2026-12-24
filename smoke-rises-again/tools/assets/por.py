from PIL import Image
import numpy as np
from scipy import ndimage as nd
P=['pf','pm','shen','qin','luo','tang','tao','wen','jiang','bai','qi','ji','gu'];S=256;sh=Image.new('RGBA',(S*5,S*3))
for i,p in enumerate(P):
    im=np.asarray(Image.open(f'con/{p}.png').convert('RGB')).astype(float);h,w=im.shape[:2];bg=np.median(np.r_[im[:8].reshape(-1,3),im[:,:8].reshape(-1,3)],0);d=np.abs(im-bg).max(-1)
    sol=nd.binary_closing(d>16,iterations=2);lb,n=nd.label(~sol);b=np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]);A=(~np.isin(lb,b[b>0])).astype(float);l2,n2=nd.label(A);A=(l2==1+np.argmax(nd.sum(A,l2,range(1,n2+1)))).astype(float);A=nd.gaussian_filter(nd.binary_erosion(A,iterations=1).astype(float),1.0)
    ys,xs=np.where(A>.5);t,bt=ys.min(),ys.max();H=bt-t;hh=H*.5;cx=np.median(xs[(ys<t+H*.4)]);sz=hh*1.12;y0=t-hh*.06;box=(int(cx-sz/2),int(y0),int(cx+sz/2),int(y0+sz))
    o=Image.fromarray(np.dstack([im,A*255]).astype(np.uint8),'RGBA').crop(box).resize((S,S),Image.LANCZOS);sh.paste(o,(i%5*S,i//5*S))
sh.save('out/a/ui/faces.webp',quality=90);B=Image.new('RGB',sh.size,'#dfe8cc');B.paste(sh,(0,0),sh);B.save('rend/por.jpg')
