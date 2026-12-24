import sys;sys.path.insert(0,'/home/user/mist-isle/tools')
from paint import *
T='/home/user/work/dl/tex/';O='/home/user/work/out/tex/'
c=lambda n:T+n+'/'+n+'_1K-JPG_Color.jpg'
L=[(c('Ground037'),(112,138,62),5,.85,.5),(T+'ph_leafy_grass.jpg',(70,88,46),5,.8,.45),(c('Ground003'),(124,100,70),5,.8,.25),(c('Rock030'),(118,122,122),6,1.25,.2),(c('Ground054'),(206,184,140),4,1.5,.8),(c('Snow006'),(226,234,242),6,1.1,.6),(c('Ground048'),(74,66,50),5,1.0,.5),(T+'ph_forest_leaves_02.jpg',(150,92,48),5,.8,.7)]
S=[do(a,b,O+f'g{i}.png',r,con,sat) for i,(a,b,r,con,sat) in enumerate(L)]
cv2.imwrite(O+'ground.webp',np.vstack(S).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
do(c('ThatchedRoof001A'),(186,150,88),O+'thatch.png',3,1.9,.6)
V='/home/user/work/dl/gltf-medieval-village-megakit/glTF/'
im=cv2.cvtColor(cv2.resize(cv2.imread(V+'T_RoundTiles_BaseColor.png'),(512,512),interpolation=cv2.INTER_AREA).astype(np.float32)/255,cv2.COLOR_BGR2HSV)
h,s,v=im[...,0],im[...,1],im[...,2];moss=(h>70)&(h<160)
nh=np.where(moss,95,205);ns=np.where(moss,.38,.26*s/.75);nv=np.where(moss,v*.8,v*.62)
cv2.imwrite(O+'tile.png',cv2.cvtColor(np.dstack([nh,ns,nv]).astype(np.float32),cv2.COLOR_HSV2BGR)*255)
for n in ['WoodTrim','UnevenBrick','Plaster','RockTrim']:
    for k,s in(('BaseColor',1024 if n!='Plaster' else 512),('Normal',512)):cv2.imwrite(O+f'{n}_{k}.png',cv2.resize(cv2.imread(V+f'T_{n}_{k}.png'),(s,s),interpolation=cv2.INTER_AREA))
g=[cv2.resize(cv2.imread(O+f),(256,256)) for f in [f'g{i}.png' for i in range(8)]+['thatch.png','tile.png']]
cv2.imwrite('/home/user/work/sh/gt2.png',np.vstack([np.hstack(g[:5]),np.hstack(g[5:])]))
