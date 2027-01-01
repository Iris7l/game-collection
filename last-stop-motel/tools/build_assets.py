import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
OUT=os.environ.get('OUT',ROOT+'out')+'/';os.makedirs(OUT,exist_ok=True)
import json,os,sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R=ROOT+'art_src/';O=ROOT+'assets/'
def load(n):
    a=np.array(Image.open(R+n+'.webp').convert('RGBA')).astype(np.int32)
    a[...,3][a[...,3]<110]=0; return a
def dewhite(a,rows=None,thr=226):
    m=(a[...,:3].min(-1)>thr)&(a[...,3]>0)
    if rows: 
        k=np.zeros_like(m);k[rows[0]:rows[1]]=1;m&=k
    out=a[...,3]==0
    lab,n=nd.label(m)
    # remove near-white blobs touching transparency (or all when rows given)
    if n:
        t=np.unique(lab[nd.binary_dilation(out)&m]);t=t[t>0]
        a[...,3][np.isin(lab,t)]=0
    return a
def despeck(a,minpx=60):
    lab,n=nd.label(a[...,3]>0,np.ones((3,3)))
    if n:
        s=nd.sum(np.ones_like(lab),lab,range(1,n+1))
        a[...,3][np.isin(lab,[i+1 for i,v in enumerate(s) if v<minpx])]=0
    return a
def runs(v,gap=3,minw=12):
    r=[];s=None;z=0
    for i,x in enumerate(list(v)+[False]*(gap+1)):
        if x:
            if s is None:s=i
            z=0;e=i
        elif s is not None:
            z+=1
            if z>gap:
                if e-s>=minw:r.append((s,e+1))
                s=None
    return r
def crop(a,x0,x1,y0,y1):
    s=a[y0:y1,x0:x1];m=s[...,3]>0
    ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0]
    return s[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def scale(s,f):
    im=Image.fromarray(s.astype(np.uint8),'RGBA')
    p=np.array(im).astype(np.float32);p[...,:3]*=p[...,3:]/255
    ch=[Image.fromarray(p[...,i]).resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS) for i in range(4)]
    q=np.stack([np.array(c) for c in ch],-1);al=np.clip(q[...,3:],1,255)
    q[...,:3]=np.clip(q[...,:3]*255/al,0,255);q[...,3]=np.clip((q[...,3]-60)*1.7,0,255)
    return Image.fromarray(q.astype(np.uint8),'RGBA')
def split(a,n,gap=3):
    c=runs((a[...,3]>0).any(0),gap)
    while len(c)>n: # merge closest
        g=[c[i+1][0]-c[i][1] for i in range(len(c)-1)];i=int(np.argmin(g));c[i:i+2]=[(c[i][0],c[i+1][1])]
    if len(c)<n:
        w=a.shape[1]/n;c=[(int(i*w),int((i+1)*w)) for i in range(n)]
    return c
def comps(a,n):
    lab,k=nd.label(a[...,3]>0,np.ones((3,3)));sz=nd.sum(np.ones_like(lab),lab,range(1,k+1));ob=nd.find_objects(lab)
    big=sorted(np.argsort(sz)[::-1][:n],key=lambda i:ob[i][1].start)
    if sz[big].min()<sz.max()*.12: return None
    own={i:j for j,i in enumerate(big)}
    for i in range(k):
        if i in own: continue
        c=(ob[i][1].start+ob[i][1].stop)/2
        own[i]=min(range(n),key=lambda j:max(ob[big[j]][1].start-c,c-ob[big[j]][1].stop,0)+abs(c-(ob[big[j]][1].start+ob[big[j]][1].stop)/2)*.01)
    out=[]
    for j in range(n):
        m=np.isin(lab,[i+1 for i in own if own[i]==j]);b=a.copy();b[...,3][~m]=0
        out.append(crop(b,0,a.shape[1],0,a.shape[0]))
    return out
def poses(n,names,h,ref=0,pre=None,**k):
    a=despeck(load(n));a=pre(a) if pre else a
    cr=comps(a,len(names))
    if cr is None: print('fallback',n);cr=[crop(a,x0,x1,0,a.shape[0]) for x0,x1 in split(a,len(names))]
    f=h/cr[ref].shape[0] if ref is not None else None
    for nm,c in zip(names,cr): scale(c,f or h/c.shape[0]).save(O+nm+'.png')
def walk(n,out,rows,h=120,pre=None,backfix=False):
    a=despeck(load(n));a=pre(a) if pre else a
    rr=runs((a[...,3]>0).any(1),3,60)
    if len(rr)<rows: rr=[(int(i*a.shape[0]/rows),int((i+1)*a.shape[0]/rows)) for i in range(rows)]
    G=[]
    for y0,y1 in rr[:rows]:
        b=a[y0:y1];G.append([crop(b,x0,x1,0,b.shape[0]) for x0,x1 in split(b,4)])
    return G,h
def sheet(G,out,h):
    # cells 150x130 ; feet at bottom, x-centered on torso
    f=h/np.mean([c.shape[0] for r in G for c in r]);cw,chh=190,h+14
    o=Image.new('RGBA',(cw*4,chh*len(G)))
    for j,r in enumerate(G):
        for i,c in enumerate(r):
            s=scale(c,f);al=np.array(s)[...,3]>0;hh=al.shape[0]
            top=al[:int(hh*.45)];xs=np.where(top.any(0))[0];cx=(xs[0]+xs[-1])/2
            o.alpha_composite(s,(max(0,int(i*cw+cw/2-cx)),j*chh+chh-s.height)) if s.width<=cw else None
    o.save(O+out+'.png')
def faces(n,out,h=230,rows=2,cols=3,pre=None):
    a=despeck(load(n));a=pre(a) if pre else a
    rr=runs((a[...,3]>0).any(1),2,80)
    if len(rr)!=rows: rr=[(int(i*a.shape[0]/rows),int((i+1)*a.shape[0]/rows)) for i in range(rows)]
    k=0
    for y0,y1 in rr:
        b=a[y0:y1]
        for x0,x1 in split(b,cols):
            c=crop(b,x0,x1,0,b.shape[0]);scale(c,h/c.shape[0]).save(O+f'face_{out}{k}.png');k+=1
def solo(n,out,h,a=None):
    a=despeck(load(n),200) if a is None else a;c=crop(a,0,a.shape[1],0,a.shape[0]);scale(c,h/c.shape[0]).save(O+out+'.png');return c
def bust(c,out,x0,x1,y0,y1,h=230):
    H,Wd=c.shape[:2];s=crop(c[int(y0*H):int(y1*H),int(x0*Wd):int(x1*Wd)],0,10**6,0,10**6);scale(s,h/s.shape[0]).save(O+f'face_{out}0.png')
P4=['idle','atk','hurt','dead']
for w in ['moxie','grace','flick','buck']:
    poses(w+'_battle',[f'b_{w}_{p}' for p in P4],150 if w!='buck' else 165,pre=(lambda a:dewhite(a,(0,150),215)) if w=='buck' else None)
G,h=walk('moxie_walk','moxie',4,pre=lambda a:dewhite(a,thr=232));sheet([G[0],G[2],G[3]],'w_moxie',120)
G,h=walk('grace_walk','grace',3);sheet(G,'w_grace',120)
G,h=walk('flick_walk','flick',3);G[2]=[G[2][0]]*4;G[0]=[G[0][0],G[0][3],G[0][0],G[0][3]];sheet(G,'w_flick',120)
G,h=walk('buck_walk','buck',3,pre=lambda a:dewhite(a,thr=215));G[0]=[G[0][0]]*2+[G[0][3]]*2;sheet(G,'w_buck',132)
faces('moxie_faces','moxie',pre=lambda a:dewhite(a,thr=235));faces('grace_faces','grace');faces('flick_faces','flick');faces('buck_faces','buck',pre=lambda a:dewhite(a,(0,110),215))
poses('en_a',['e_luggage','e_cone','e_popcorn','e_speaker'],160,None)
poses('en_b',['e_extra','e_balloon','e_horse','e_ducks'],180,None)
poses('en_c',['e_shredder','e_cubicle','e_ticket','e_cabinet'],165,None)
bust(solo('boss_orson','e_orson',330),'orson',0,.78,0,.42)
bust(solo('boss_lucky','e_lucky',320),'lucky',.3,.9,0,.6)
bust(solo('boss_still','e_still',350),'still',.1,.75,0,.42)
solo('boss_truck','e_truck',300)
a=np.array(Image.open(R+'boss_late.webp').convert('RGBA')).astype(np.int32)
dark=a[...,:3].max(-1)<30;lab,n=nd.label(dark);b=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));a[...,3][np.isin(lab,b[b>0])]=0
s=nd.sum(dark,lab,range(1,n+1));a[...,3][np.isin(lab,[i+1 for i,v in enumerate(s) if v>400])]=0
c=solo('','e_late',330,despeck(a,60));bust(c,'late',0.05,.95,0.08,.62)
a=despeck(load('npcs'));cs=comps(a,5)
hs=[150,118,140,112,78]
for nm,c,hh in zip(['madge','vinnie','teen','janitor','frog'],cs,hs):
    scale(c,hh/c.shape[0]*1.5).save(O+f'n_{nm}.png')
    y={'madge':.5,'vinnie':.55,'teen':.5,'janitor':.45,'frog':.62}[nm]
    c2=crop(c,0,c.shape[1],0,int(c.shape[0]*y));scale(c2,230/c2.shape[0]).save(O+f'face_{nm}0.png')
a=load('icons');w=a.shape[1]/6;h=a.shape[0]/4
N='kernel sock cone paper staple duck claw feather lily tag fly reel photo coin heart balloon shoe stamp soda hotdog coffee pie salts popcorn'.split()
for i,nm in enumerate(N):
    x,y=i%6,i//6;c=crop(a,int(x*w),int((x+1)*w),int(y*h),int((y+1)*h));scale(c,48/max(c.shape[:2])).save(O+f'i_{nm}.png')
for f in os.listdir(R):
    n=f[:-5]
    if f.endswith('.webp') and (n.startswith(('map_','bb_','cg_')) or n=='title'):
        im=Image.open(R+f).convert('RGB')
        if not n.startswith('map_'): im=im.resize((960,round(im.height*960/im.width)),Image.LANCZOS)
        im.save(O+n+'.webp',quality=90,method=5)
print(len(os.listdir(O)))
