# merge pk/*.npy -> pack.bin (gz) + pack.json + layer webps
import numpy as np,json,re,gzip,os,sys
from PIL import Image
J=['nature','props','sf','houses1','houses2','houses3','houses4','misc','found','animals','crops'];OUT={};META={}
for j in J:
    d=np.load(f'pk/{j}.npy',allow_pickle=True).item();OUT.update(d['out']);META.update(d['meta'])
for k in('smithy','sheep'):OUT.pop(k,None)
san=lambda l:re.sub('[^A-Za-z0-9_]','_',l)
V='../dl/oga/x/medieval-village-megakit/Textures/';N=os.path.dirname(os.popen("find ../dl/oga/x/stylized-nature-megakit -name Leaf_Pine.png|head -1").read().strip())+'/'
SRC={'Plaster':V+'T_Plaster_BaseColor.png','WoodTrim':V+'T_WoodTrim_BaseColor.png','UnevenBrick':V+'T_UnevenBrick_BaseColor.png','leafbroad':N+'Leaves_NormalTree.png','leafpine':N+'Leaf_Pine.png','Bark_NormalTree':N+'Bark_NormalTree.png'}
L=['white'];blob=bytearray();mods={}
for k,a in OUT.items():
    p=a['p'];s=float(np.abs(p).max())/32767 or 1;n=len(p);ls=[]
    for l in a['l']:
        l=san(l)
        if l not in L:L.append(l)
        ls.append(L.index(l))
    u=a['u'].copy()
    # recentre tiled uv per vertex-connected triangle set is unnecessary: clamp range
    u=np.clip(u-np.floor(u.min(0)),-15.9,15.9)
    st=np.zeros(n,dtype=[('p','<i2',3),('k','u1'),('l','u1'),('n','i1',3),('w','u1'),('u','<i2',2),('c','u1',3),('a','u1')])
    st['p']=np.round(p/s);st['k']=a['k'];st['l']=ls;st['n']=np.round(a['n']*127);st['w']=np.round(np.clip(a['w'],0,1)*255);st['u']=np.round(u*2048).clip(-32767,32767);st['c']=np.round(np.clip(a['c']*.7,0,1)*255);st['a']=np.round(a['ao']*255)
    f=a['f'].astype('<u2' if n<65536 else '<u4');o=len(blob);blob+=st.tobytes();fo=len(blob);blob+=f.tobytes()
    while len(blob)%4:blob+=b'\0'
    mods[k]=dict(o=o,n=n,f=fo,i=int(f.size),b=f.itemsize,s=s,lo=[round(float(x),3) for x in p.min(0)],hi=[round(float(x),3) for x in p.max(0)],**({'m':META[k]} if k in META else {}))
os.makedirs('out/a/t',exist_ok=True);open('out/a/pack.bin','wb').write(gzip.compress(bytes(blob),9));sz=1024;tot=0
for i,l in enumerate(L):
    f=SRC.get(l) or f'pk/tx_{l}.png'
    if l=='white':im=Image.new('RGB',(8,8),(255,255,255))
    else:im=Image.open(f)
    if l in('Plaster','WoodTrim'):
        a=np.asarray(im.convert('RGB')).astype(float)/255;a=(a/a.mean((0,1))*np.array([.86,.84,.8]) if l=='Plaster' else np.clip(a*1.18,0,1)**.92);im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
    al=im.mode in('RGBA','LA','P') and im.convert('RGBA').getchannel('A').getextrema()[0]<250
    al=al and l in('leafbroad','leafpine','Flowers','Leaves','Mushrooms','Grass')
    if al:
        im=im.convert('RGBA');a=np.array(im).astype(float);m=a[...,3]>128;a[...,:3][~m]=a[...,:3][m].mean(0) if m.any() else 255;im=Image.fromarray(a.astype(np.uint8));im=im.resize((sz,sz),Image.LANCZOS)
    else:im=im.convert('RGB').resize((sz,sz) if l!='white' else (8,8),Image.LANCZOS)
    im.save(f'out/a/t/{i}.webp',quality=84,method=6,exact=True);tot+=os.path.getsize(f'out/a/t/{i}.webp')
json.dump(dict(layers=L,models=mods),open('out/a/pack.json','w'),separators=(',',':'))
print(len(mods),'models',L,'bin',os.path.getsize('out/a/pack.bin')//1024,'KB tex',tot//1024,'KB tris',sum(m['i'] for m in mods.values())//3)
