# hand-drawn looking chart of the island from the height + biome data
import numpy as np,json
from PIL import Image,ImageFilter,ImageDraw
from scipy.ndimage import gaussian_filter,zoom
D="game/data/";n=1025;h=np.fromfile(D+"height.bin",np.float32).reshape(n,n);b=np.fromfile(D+"biome.bin",np.uint8).reshape(n,n,4)/255.
S=1440;z=lambda a:zoom(a,S/n,order=1)[:S,:S];h=z(h);B=np.dstack([z(b[...,i]) for i in range(4)])
hx=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float)/255
rng=np.random.default_rng(3);nz=gaussian_filter(rng.normal(size=(S,S)),14);nz/=nz.std();fz=gaussian_filter(rng.normal(size=(S,S)),1.2);fz/=fz.std()
paper=hx("f3e6c8");c=np.tile(hx("c9cfa0"),(S,S,1))
for i,k in enumerate(["d9dfae","c4cf86","dba45c","b9b6b0"]): w=np.clip(B[...,i]*1.25,0,1)[...,None];c=c*(1-w)+hx(k)*w
land=h>.3;sea=hx("9cc4bd")
from scipy.ndimage import distance_transform_edt as E
d=E(~land);c[~land]=sea*1.0
for r in(10,22,38): c[(np.abs(d-r-nz*2)<1.1)&~land]=sea*.84
c[(d<7)&~land]=hx("c4ddd0")
gy,gx=np.gradient(gaussian_filter(h,2.));sh=np.clip(1+(-gx-gy)*.16,.62,1.22);c[land]*=sh[land][:,None]
q=h/22;ct=np.abs(q-np.round(q))/(np.hypot(*np.gradient(q))+1e-6);c[(ct<.8)&land&(h>12)]*=.86
i=json.load(open(D+"info.json")) if __import__("os").path.exists(D+"info.json") else {}
L=(h<22.6)&land&((np.mgrid[0:S,0:S][0]*1600/S-800+150)**2+((np.mgrid[0:S,0:S][1]*1600/S-800+75)/1.35)**2<85**2)
c[L]=hx("86b7b6")
edge=(E(land)<2.4)&land;c[edge]=hx("3d4b48")
c=c*(1+nz[...,None]*.018+fz[...,None]*.012);c=c*.9+paper*.1
e=np.minimum.reduce([*np.mgrid[0:S,0:S],S-1-np.mgrid[0:S,0:S][0],S-1-np.mgrid[0:S,0:S][1]])+nz*7;m=np.clip((e-26)/8,0,1)[...,None];c=c*m+hx("f6ead2")*(1-m)
im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8));dr=ImageDraw.Draw(im)
cx,cy=1270,1270
for a in range(8):
    import math;t=a*math.pi/4;r=88 if a%2==0 else 48;p=(cx+math.sin(t)*r,cy-math.cos(t)*r)
    for s,k in((-1,(61,75,72)),(1,(243,230,200))): dr.polygon([p,(cx+math.sin(t+s*.39)*20,cy-math.cos(t+s*.39)*20),(cx,cy)],fill=k,outline=(61,75,72))
im.save("game/assets/tex/map.webp",quality=88);im.resize((700,700)).save("/tmp/map.png")
