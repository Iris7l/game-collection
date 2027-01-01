import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(ROOT+'/.tmp',exist_ok=True)
import json,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=ROOT+'/art_raw/';O=ROOT+'/public/a/';C=R+'cut/'
op=lambda n:Image.open(C+n+'.png').convert('RGBA')
trim=lambda i:i.crop(i.getbbox())
# --- hero cut from full figure
h=Image.open(R+'hero_a.webp').convert('RGBA');W,H=h.size
m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);d.rectangle((0,0,W,628),fill=255);d.ellipse((352,325,556,692),fill=255)
head=h.copy();head.putalpha(Image.fromarray(np.minimum(np.array(h)[...,3],np.array(m))));head=head.crop((0,0,W,694))
m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);d.polygon([(150,1100),(330,1100),(330,1235),(312,1240),(315,1375),(376,1400),(380,1501),(150,1501)],fill=255)
leg=h.copy();leg.putalpha(Image.fromarray(np.minimum(np.array(h)[...,3],np.array(m))));leg=leg.crop((150,1095,382,1501))
hp5=op('hero_parts_5');thigh=hp5.crop((60,0,266,222));thigh=trim(thigh)
S={}
def add(pg,n,im,s):
    w,hh=max(1,round(im.width*s)),max(1,round(im.height*s));S.setdefault(pg,{})[n]=(im.resize((w,hh),Image.LANCZOS),s)
add('core','h_head',head,.34);add('core','h_leg',leg,.34);add('core','h_thigh',thigh,.34);add('core','h_body',op('hero_parts_2'),.4);add('core','h_arm',op('hero_parts_1'),.4);add('core','h_fore',op('hero_parts_4'),.4);add('core','h_sword',op('hero_parts_3'),.4)
for i,n in enumerate(['tortoise','bear','spider','piano','mouse']):add('core',n,op(f'npcs_{i}'),.62)
IT='rose needle bell mask ticket thimble metronome crystal compass joker moth key quill ribbon candle mirror gear rope glove anchor spyglass page thread glasses'.split()
for i,n in enumerate(IT):add('core','i_'+n,op(f'items_{i}'),.55)
for i,n in enumerate(['ring','bench','curtain','bellw','cage','gate','boards','chest']):add('core','o_'+n,op(f'objs_{i}'),.62)
KIT={'cellar':dict(floor=6,plat=0,spike=5,lamp=1,d1=3,d2=2,d3=4),'sea':dict(floor=0,plat=2,spike=6,lamp=3,d1=4,d2=1,d3=5),'carnival':dict(floor=6,plat=2,spike=5,lamp=0,d1=3,d2=4,d3=1),'loft':dict(floor=0,plat=2,spike=5,lamp=1,d1=3,d2=6,d3=4),'stage':dict(floor=0,plat=3,spike=6,lamp=1,d1=4,d2=2,d3=5)}
for r,k in KIT.items():
    for n,i in k.items():
        im=op(f'kit_{r}_{i}')
        if r=='loft' and n=='spike':im=im.transpose(Image.FLIP_TOP_BOTTOM)
        add(r,n,im,.6)
f=op('kit_frost_0');add('frost','floor',trim(f.crop((0,0,f.width,112))),.6);add('frost','plat',trim(f.crop((0,112,440,f.height))),.8)
for n,i in dict(spike=5,lamp=1,d1=3,d2=2,d3=4).items():add('frost',n,op(f'kit_frost_{i}'),.6)
for n in('floor','plat','spike','lamp','d1','d2','d3'):
    im,s=S['stage'][n]if n!='d2'else S['stage'][n];S.setdefault('foyer',{})[n]=(im,s)
EN={'cellar':dict(coat='en1_0',moth='en1_1',trunk='en1_2',rat='en1_3'),'sea':dict(gull='en2_0',jelly='en2_1',crab='en2_2',sailor='en2_3'),'carnival':dict(bear2='en3_0',knife='en3_1',jack='en3_2',balloon='en3_3',juggler='en3_4'),'frost':dict(nut='en4_0',dancer='en4_1',owl='en4_2',globe='en4_3'),'loft':dict(bat='en5_0',brute='en5_1',lamp2='en5_2',spider2='en5_3'),'stage':dict(usher='en6_0',critic='en6_1',baton='en6_2',choir='en6_3')}
for r,k in EN.items():
    for n,f in k.items():add(r,'e_'+n,op(f),.5 if n!='critic' else .7)
B={'cellar':('king',['head','fore','torso','arm','leg']),'sea':('cap',['head','arm','torso','fore','tail','leg']),'carnival':('harl',['head','torso','arm','head2','fore','thigh','shin']),'frost':('prima',['head','torso','arm','fore','thigh','shin']),'stage':('dir',['head','head2','torso','arm','glove','fore','page']),'loft':('rig',['head','torso','bag','arm','leg'])}
for r,(b,ns) in B.items():
    for i,n in enumerate(ns):add(r,f'b_{b}_{n}',op(f'boss_{b}_{i}'),.6)
meta={}
for pg,sp in S.items():
    W=2048;it=sorted(sp.items(),key=lambda t:-t[1][0].height);x=y=rh=2;pos={}
    for n,(im,s) in it:
        if x+im.width+4>W:x=2;y+=rh+4;rh=0
        pos[n]=(x,y);x+=im.width+4;rh=max(rh,im.height)
    HH=y+rh+4;out=Image.new('RGBA',(W,HH))
    for n,(im,s) in it:out.paste(im,pos[n]);meta[pg+'/'+n]=[*pos[n],im.width,im.height,round(s,3)]
    out.save(O+pg+'.webp',quality=88,method=5);print(pg,out.size,os.path.getsize(O+pg+'.webp')//1024,'KB')
json.dump(meta,open(ROOT+'/src/atlas.json','w'))
for r in ['cellar','foyer','sea','carnival','frost','loft','stage']:
    b=Image.open(R+f'bg_{r}.webp').convert('RGB')
    if r=='stage':
        w=b.width;rt=b.crop((w//2,0,w,b.height));b=Image.new('RGB',(rt.width*2,b.height));b.paste(rt.transpose(Image.FLIP_LEFT_RIGHT),(0,0));b.paste(rt,(rt.width,0))
    b.resize((1600,900),Image.LANCZOS).save(O+f'bg_{r}.webp',quality=84)
Image.open(R+'title.webp').convert('RGB').resize((1536,1024)).save(O+'title.webp',quality=88)
for t in('wood','stone'):
    a=Image.open(R+f'tex_{t}.webp').convert('RGB').resize((512,512),Image.LANCZOS);a.save(O+f'tex_{t}.webp',quality=85)
# 单独的界面图标
os.makedirs(O+'i',exist_ok=True)
for i,n in enumerate(IT):
    im=op(f'items_{i}');im.thumbnail((128,128),Image.LANCZOS);im.save(O+f'i/{n}.webp',quality=86)
for i,n in enumerate(['tortoise','bear','spider','piano','mouse']):
    im=op(f'npcs_{i}');im.thumbnail((420,420),Image.LANCZOS);im.save(O+f'i/{n}.webp',quality=86)
q=trim(head);q.thumbnail((200,200));q.save(O+'i/hero.webp')
