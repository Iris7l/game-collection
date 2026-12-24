from PIL import Image
import numpy as np
P='../project/art/'; U=Image.open('dl/oga2/golden-ui/ui_split.png').convert('RGBA')
def cut(n,b,dark=True):
    a=np.array(U.crop(b)).astype(int)
    if dark:
        g=(abs(a[...,0]-a[...,1])<14)&(abs(a[...,1]-a[...,2])<14)&(a[...,0]<150)&(a[...,3]>0); l=a[...,0]/80.; a[g]=np.stack([26*l,22*l,40*l,np.full_like(l,238)],-1)[g]
    Image.fromarray(a.clip(0,255).astype('u1')).save(P+'ui_'+n+'.png')
cut('panel',(176,183,278,214)); cut('btn',(148,13,180,29),0); cut('btnh',(148,30,180,46),0); cut('btnp',(148,47,180,63),0); cut('slot',(13,140,31,158)); cut('close',(101,102,120,126),0); cut('cursor',(204,31,211,40),0)
sl=np.array(Image.open(P+'ui_slot.png'))
for i in range(1,11):
    im=Image.open(f'dl/oga2/pixel-fx-pack/pixel_effects/{i}.png').convert('RGBA'); n=im.width//100; F=[im.crop((c%n*100,c//n*100,c%n*100+100,c//n*100+100)) for c in range(n*n)]; F=[f for f in F if f.getbbox()]
    S=Image.new('RGBA',(1200,100)); 
    for k in range(12): S.paste(F[min(len(F)-1,int((k+.5)*len(F)/12))],(k*100,0))
    S.save(P+f'fx_{i}.png',optimize=True)
E=Image.open('dl/oga2/explosion-animations/explosion3.png').convert('RGBA'); S=Image.new('RGBA',(920,92)); bg=np.array(E)[5,10]
for k in range(10): S.paste(E.crop((k%5*92,k//5*92,k%5*92+92,k//5*92+92)),(k*92,0))
a=np.array(S); m=(abs(a[...,:3].astype(int)-bg[:3]).sum(-1)<20)|((a[...,0]>170)&(a[...,1]<75)&(a[...,2]<75)); a[m]=0; Image.fromarray(a).save(P+'fx_boom.png',optimize=True)
g=np.mgrid[0:64,0:64]; d=np.hypot(g[0]-31.5,g[1]-31.5)/32; v=(np.clip(1-d,0,1)**2*255).astype('u1'); Image.fromarray(np.dstack([v*0+255]*3+[v])).save(P+'glow.png')
