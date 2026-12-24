# 红松岭职工疗养院 level data. metres; x east, y up, z south. Produces surfaces, props, lights, gameplay markers.
import json,math,random,numpy as np,os
T=.12 # half wall thickness
random.seed(7)
R={};OP=[];PR=[];LT=[];ACT=[];EN=[];WIN=[];DEC=[];TUBE=[];PH=[]
def room(id,x0,x1,z0,z1,y,h,zone,fl,wall,ceil,name,**k): R[id]=dict(id=id,x0=x0,x1=x1,z0=z0,z1=z1,y=y,h=h,zone=zone,fl=fl,wall=wall,ceil=ceil,name=name,**k)
# --- rooms
room('lobby',-7,7,-6,6,0,4.0,'hub','terrazzo','dado','ceil','门厅')
room('ecorr',7,31,-1.5,1.5,0,3.0,'E','terrazzo','dado','ceil','住院部走廊')
room('ward1',8,15.15,-8.5,-1.5,0,3.3,'E','wood','dado','ceil','第一病室')
room('ward2',15.15,22.45,-8.5,-1.5,0,3.3,'E','wood','dado','ceil','第二病室')
room('nurse',22.45,30.7,-7.5,-1.5,0,3.0,'E','terrazzo','dado','ceil','护士站')
room('ward3',8,15.15,1.5,8.5,0,3.3,'E','wood','dado','ceil','第三病室')
room('treat',15.15,22.45,1.5,7.5,0,3.0,'E','terrazzo','tile','ceil','处置室')
room('pharm',22.45,30.7,1.5,6.5,0,3.0,'E','terrazzo','dado','ceil','药房',safe=1)
room('estair',31,39,-1.5,1.5,0,3.0,'E','conc','dado','ceil','东侧楼梯',ramp=('x',32,38.2,0,-4.2))
room('wcorr',-29,-7,-1.5,1.5,0,3.0,'W','terrazzo','dado','ceil','西走廊')
room('canteen',-21,-7.2,-12.5,-1.5,0,3.9,'W','terrazzo','dado','ceil','食堂')
room('kitchen',-29,-21,-9.5,-1.5,0,3.2,'W','kfloor','tile','ceil','厨房')
room('coldst',-28.5,-23.5,-13,-9.5,0,2.6,'W','conc','tile','conc','冷库')
room('pool',-24,-7.6,1.5,13,0,4.6,'W','tilef','tile','ceil','水疗池')
room('change',-30,-24,1.5,8,0,2.9,'W','tilef','tile','ceil','更衣室')
room('wstair',-37,-29,-1.5,1.5,0,3.0,'hub','conc','dado','ceil','西侧楼梯',ramp=('x',-30.2,-35.6,0,-3.6))
room('mstair',-3,3,-15,-6,0,7.3,'U','conc','dado','ceil','主楼梯',ramp=('z',-6.6,-13.6,0,4.4))
room('ucorr',-14,14,-18,-15,4.4,2.9,'U','wood','dado','ceil','办公走廊')
room('office',5,14,-15,-7,4.4,3.2,'U','parquet','panelw','ceil','院长室')
room('arch',-14,-5,-15,-7,4.4,3.0,'U','wood','dado','ceil','档案室')
room('screen',-14,-2,-26.5,-18,4.4,3.6,'U','wood','dado','ceil','放映室')
room('dorm',0,12,-25,-18,4.4,3.0,'U','wood','dado','ceil','值班宿舍',safe=1)
room('boiler',-53,-37,-8,6,-3.6,5.6,'hub','conc','brick','conc','锅炉房')
room('duty',-44,-37,6,11,-3.6,2.7,'hub','wood','dado','ceil','锅炉值班室',safe=1)
room('coal',-53,-44,6,13,-3.6,4.2,'hub','conc','brick','conc','煤库')
room('trenA',-37,-6,-9.2,-7.2,-3.6,1.95,'B','conc','concw','conc','暖气沟')
room('valvec',-6,1,-12,-5,-3.6,3.0,'B','conc','brick','conc','阀门井')
room('trenB',1,39,-9.2,-7.2,-3.6,1.95,'B','conc','concw','conc','暖气沟东段')
room('hib',39,59,-11,7,-4.2,5.4,'B','tilef','tile','concw','冬眠病房')
room('ward17',59,65,-5,1,-4.2,3.0,'B','wood','dado','ceil','十七床')
# --- openings: a,b, axis of the wall plane, plane coord, centre along wall, width, height, kind
def op(id,a,b,ax,c,t,w,h,kind,y=None,**k):
    OP.append(dict(id=id,a=a,b=b,ax=ax,c=c,t=t,w=w,h=h,kind=kind,y=R[a]['y'] if y is None else y,**k))
op('d_e','lobby','ecorr','x',7,0,1.9,2.35,'double')
op('d_w','lobby','wcorr','x',-7,0,1.9,2.35,'double')
op('o_u','lobby','mstair','z',-6,0,3.2,3.0,'open')
op('d_w1','ecorr','ward1','z',-1.5,11.6,1.0,2.15,'ward',sign='第一病室')
op('d_w2','ecorr','ward2','z',-1.5,18.8,1.0,2.15,'ward',sign='第二病室')
op('d_ns','ecorr','nurse','z',-1.5,25.0,1.0,2.15,'ward',sign='护士站')
op('d_w3','ecorr','ward3','z',1.5,11.6,1.0,2.15,'ward',sign='第三病室')
op('d_tr','ecorr','treat','z',1.5,18.8,1.0,2.15,'ward',sign='处置室',lock='ice')
op('d_ph','ecorr','pharm','z',1.5,27.0,1.0,2.15,'ward',sign='药房',lock='k_pharm')
op('d_12','ward1','ward2','x',15.15,-5.6,1.0,2.15,'ward')
op('d_tp','treat','pharm','x',22.45,5.2,1.0,2.15,'ward',lock='bolt_pharm')
op('d_es','ecorr','estair','x',31,0,1.5,2.3,'iron',lock='far')
op('d_ca','wcorr','canteen','z',-1.5,-14,1.9,2.35,'double',sign='食堂')
op('d_ki','wcorr','kitchen','z',-1.5,-25,1.0,2.15,'ward',sign='厨房',lock='ice')
op('o_ck','canteen','kitchen','x',-21,-3.6,1.1,2.2,'open')
op('d_cs','kitchen','coldst','z',-9.5,-26,1.1,2.05,'iron',lock='chain')
op('d_po','wcorr','pool','z',1.5,-15.8,1.9,2.35,'double',sign='水疗池')
op('d_ch','wcorr','change','z',1.5,-26.5,1.0,2.15,'ward',sign='更衣室')
op('o_cp','change','pool','x',-24,5,1.2,2.2,'open')
op('d_ws','wcorr','wstair','x',-29,0,1.5,2.3,'iron')
op('o_wb','wstair','boiler','x',-37,0,1.7,2.4,'open',y=-3.6)
op('o_mu','mstair','ucorr','z',-15,0,3.0,2.5,'open',y=4.4)
op('d_of','ucorr','office','z',-15,9.5,1.1,2.2,'dark',sign='院长室',lock='k_seal')
op('d_ar','ucorr','arch','z',-15,-9.5,1.0,2.15,'ward',sign='档案室')
op('d_sc','ucorr','screen','z',-18,-8,1.6,2.3,'double',sign='放映室')
op('d_do','ucorr','dorm','z',-18,6,1.0,2.15,'ward',sign='值班宿舍')
op('d_du','boiler','duty','z',6,-40,1.0,2.1,'ward',sign='值班室')
op('o_co','boiler','coal','z',6,-48.5,2.4,2.8,'open')
op('d_ta','boiler','trenA','x',-37,-8.2+.5,1.1,1.6,'hatch',lock='wrench')
op('o_v1','trenA','valvec','x',-6,-8.2,1.5,1.8,'open')
op('o_v2','valvec','trenB','x',1,-8.2,1.5,1.8,'open')
op('d_hb','trenB','hib','x',39,-8.2,1.4,1.85,'vault',y=-3.6,lock='three')
op('d_eh','estair','hib','x',39,0,1.5,2.3,'iron',y=-4.2,lock='far2')
op('o_17','hib','ward17','x',59,-2,1.6,2.4,'open',y=-4.2)
# windows: room, wall side, centre, width, height, sill
def win(rm,side,t,w=1.5,h=1.7,s=.95,**k): WIN.append(dict(room=rm,side=side,t=t,w=w,h=h,s=s,**k))
for t in(-4.4,4.4): win('lobby','s',t,2.0,2.1,.9)
for t in(9.8,13.2): win('ward1','n',t);win('ward3','s',t)
for t in(17,20.6): win('ward2','n',t)
for t in(24.8,28.4): win('nurse','n',t,1.4,1.5,1.0);
win('treat','s',18.8,1.6,1.5,1.0);win('pharm','s',26.6,1.6,1.3,1.1)
for t in(-18.6,-15.4,-10.4): win('canteen','n',t,1.7,2.1)
win('kitchen','w',-5.4,1.6,1.4,1.1)
for t in(-21.2,-17.6,-14,-10.4): win('pool','s',t,1.9,2.5,1.0)
win('change','w',4.7,1.2,.8,1.7);win('wcorr','n',-28.2,.8,1.3,1.1) if 0 else None
for t in(-13.0,-9.0): win('office','e',t,1.5,1.9,.8)
win('ucorr','e',-16.5,1.2,1.6,.9);win('ucorr','w',-16.5,1.2,1.6,.9)
win('arch','w',-11,1.4,1.6,.9)
for t in(2.6,6.2,9.8): win('dorm','n',t,1.4,1.6,.9)
win('estair','s',0,0,0) if 0 else None
# --- lib bbox
LIBB={}
for f in os.listdir('build/lib'):
    m=json.loads(str(np.load('build/lib/'+f)['meta']));LIBB[f[:-4]]=(m['lo'],m['hi'])
def bb(n,r,s=1):
    lo,hi=LIBB[n];c,sn=math.cos(math.radians(r)),math.sin(math.radians(r));xs=[];zs=[]
    for x in(lo[0],hi[0]):
        for z in(lo[2],hi[2]): xs.append((x*c+z*sn)*s);zs.append((-x*sn+z*c)*s)
    return min(xs),max(xs),min(zs),max(zs),lo[1]*s,hi[1]*s
cur=None
def use(r): global cur;cur=r
def pl(n,x,z,r=0,y=0,solid=1,s=1,rx=0,**k):
    p=dict(n=n,x=round(x,3),y=round(R[cur]['y']+y,3),z=round(z,3),r=r,s=s,rx=rx,room=cur,solid=solid,**k);PR.append(p);return p
def wall(n,side,t,off=.02,y=0,dr=0,**k):
    rm=R[cur];r={'n':0,'s':180,'w':90,'e':-90}[side]+dr;b=bb(n,r,k.get('s',1));sk=.10
    if side=='n': return pl(n,t,rm['z0']+T+off+sk*0-b[2],r,y,**k)
    if side=='s': return pl(n,t,rm['z1']-T-off-b[3],r,y,**k)
    if side=='w': return pl(n,rm['x0']+T+off-b[0],t,r,y,**k)
    return pl(n,rm['x1']-T-off-b[1],t,r,y,**k)
def on(p,n,dx=0,dz=0,r=0,dy=0,**k):
    top=bb(p['n'],p['r'],p['s'])[5];return pl(n,p['x']+dx,p['z']+dz,r,p['y']-R[cur]['y']+top+dy,solid=0,**k)
def light(x,y,z,e,c='tung',g=1,t='point',size=.12,**k): LT.append(dict(x=x,y=round(R[cur]['y']+y,2),z=z,e=e,c=c,g=g,t=t,size=size,room=cur,**k))
def tube(pts,r,mat='pipe',seg=9): TUBE.append(dict(p=[[round(a,3) for a in p] for p in pts],r=r,mat=mat,room=cur,seg=seg))
def act(id,kind,x,z,y=1.0,**k): ACT.append(dict(id=id,kind=kind,x=round(x,3),y=round(R[cur]['y']+y,3),z=round(z,3),room=cur,**k))
def onact(p,id,kind,dx=0,dz=0,**k): act(id,kind,p['x']+dx,p['z']+dz,p['y']-R[cur]['y']+bb(p['n'],p['r'],p['s'])[5]+.03,**k)
def en(id,ch,x,z,r=0,**k): EN.append(dict(id=id,ch=ch,x=x,y=R[cur]['y'],z=z,r=r,room=cur,**k))
def dec(tex,side,t,y,w,h,**k): # wall decal; side 'f' floor uses x,z
    DEC.append(dict(tex=tex,room=cur,side=side,t=t,y=y,w=w,h=h,**k))
def fluo(x,z,r=0,on_=1,e=55,**k):
    h=R[cur]['h'];pl('mounted_fluorescent_lights',x,z,r,h-.045,solid=0,rx=180,em=on_);
    if on_: light(x,h-.12,z,e,'fluo',1,'area',size=[.65,.25] if r%180 else [.25,.65],**k)
def bulb(x,z,e=45,drop=None,on_=1,**k):
    h=R[cur]['h'];n='hanging_industrial_lamp';top=bb(n,0)[5];pl(n,x,z,random.choice([0,40,90]),h-top,solid=0,em=on_)
    if on_: light(x,h-top-.11,z,e*1.7,'tung',1,'point',.09,**k)
def curtainbed(n,x,z,r,no=None,chart=None):
    b=pl(n,x,z,r)
    return b
def rad(side,t): 
    p=wall('radiator',side,t,.05,solid=1,radi=1)
    x,z=p['x'],p['z'];y=R[cur]['y']
    tube([[x+(.42 if side in'ns' else 0),y+.62,z+(0 if side in'ns' else .42)],[x+(.42 if side in'ns' else 0),y+R[cur]['h'],z+(0 if side in'ns' else .42)]],.022)
    tube([[x+(.36 if side in'ns' else 0),y+.62,z+(0 if side in'ns' else .36)],[x+(.42 if side in'ns' else 0),y+.62,z+(0 if side in'ns' else .42)]],.022)
    return p
# =================== LOBBY
use('lobby')
light(0,2.55,0,360,'tung',1,'point',.28);pl('Chandelier_01',0,0,0,4.0-1.1,solid=0,em=1)
fr=pl('metal_office_desk',4.5,-3.4,-90);on(fr,'desklamp',0,-.6,-60);on(fr,'binder_notebook',.05,.1,80);on(fr,'vintage_telephone_wall_clock',0,.7,-90) if 0 else None
onact(fr,'doc_visit','doc',-.12,.25)
pl('chair_sov',5.5,-3.3,-80);wall('cabinet_wood','e',-3.3)
wall('painted_wooden_bench','s',-1.9);wall('painted_wooden_bench','s',1.9);wall('painted_wooden_bench','w',3.9);wall('painted_wooden_bench','w',-3.7)
rad('s',-4.4);rad('s',4.4)
wall('vintage_grandfather_clock_01','n',-4.6) if 0 else None
pl('wheelchair_01',-5.4,-4.9,35);pl('hospack',-4.9,1.7,25,solid=1) if 0 else None
pl('vintage_suitcase',2.9,3.2,20);pl('vintage_suitcase',-2.6,4.6,-65,solid=1)
wall('standing_chalkboard_01','n',4.9,.1);wall('hanging_picture_frame_01','n',-5.2,.0,1.5,solid=0)
wall('wall_clock','n',5.9,.0,2.6,solid=0);pl('ivstand',-6.3,-2.2,10)
pl('chinese_screen_panels',-4.6,-2.6,60);pl('rubber_boots',.55,5.2,170,solid=0);pl('metal_trash_can',-6.2,5.45,90)
dec('slogan1','n',0,3.35,5.6,.62);dec('notice','n',-4.0,1.65,.9,.65);dec('plan','e',2.9,1.65,1.1,.8);dec('quiet','w',2.4,1.75,.4,.55)
dec('stain1','f',2.2,0,2.6,2.6,z=-1.5);dec('stain2','s',5.9,2.6,1.4,2.0);dec('mold','n',6.2,3.2,1.6,1.5)
act('v_E','valve',7-T,-2.2,1.25,side='e',zone='E');act('v_W','valve',-7+T,-2.2,1.25,side='w',zone='W');act('v_U','valve',2.35,-6+T,1.25,side='n',zone='U')
act('front','front',0,6-T,1.2);act('map1','map',7-T,2.9,1.65)
act('pk_n1','item',-2.55,4.6,.52,item='bandage',n=1);en('m_lobby','man',-4.3,2.4,120,pose='sit',when='B2')
# =================== EAST CORRIDOR
use('ecorr')
for i,x in enumerate([9.5,14,18.5,23,27.5]): fluo(x,0,90,[1,1,0,1,1][i],e=38)
pl('stretcher',14.6,.82,2);pl('wheelchair_01',21.3,-.85,150);wall('painted_wooden_bench','s',22.6);pl('ivstand',16.6,-1.0,0)
pl('medcart',29.6,.7,90);wall('metal_trash_can','n',22.9);pl('cardboard_box_01',30.3,-1.0,20)
rad('n',14.2);rad('s',24.2)
dec('slogan2','n',22.0,2.55,3.2,.36);dec('quiet','s',9.6,1.7,.4,.55);dec('stain3','f',12.5,0,2.4,2.4,z=.2);dec('drag','f',19,0,5.5,1.3,z=.2);dec('mold','n',29.4,2.3,1.8,1.4);dec('hand','s',20.6,1.3,.5,.6);dec('stain2','n',9.0,2.0,1.2,1.9)
en('w_ec1','woman',17.6,.5,-90,pose='stand');en('m_ec2','man',24.9,.8,-90,pose='slump',when='nurse')
act('mir','none',0,0)
# =================== WARD 1 (beds 1-5)
use('ward1')
def bedrow(items):
    for n,x,z,r in items: pl(n,x,z,r)
B1=[(1,'bed_a',9.2,-7.35),(2,'bed_b',11.5,-7.3),(3,'bed_a',13.9,-7.35),(4,'old_bed_frame',9.2,-3.0),(5,'bed_b',14.0,-3.3)]
def beds(L,hz):
    for no,n,x,z in L:
        r=-90 if z<hz else 90 # head at -X => rotate so head to wall
        b=pl(n,x,z,r);
        ns=pl(random.choice(['nightstand_sov','painted_wooden_nightstand']),x+.85,(z-.55 if z<hz else z+.55),0 if z<hz else 180)
        if random.random()<.75: on(ns,random.choice(['modified_thermos','vintage_oil_lamp','medical_box','pot_enamel_01']),0,0,random.randint(0,360))
        dec('bed%d'%no,'n' if z<hz else 's',x,1.95,.22,.22)
        act('ch%d'%no,'chart',x-.32,(z+.98 if z<hz else z-.98),.98,bed=no,r=0 if z<hz else 180)
beds(B1,-5)
pl('ivstand',12.6,-7.1,20);pl('overbed',10.3,-6.3,95);pl('wheelchair_01',12.0,-4.4,-140);bulb(11.5,-5,70)
rad('n',11.5) if 0 else None
rad('w',-5.2);wall('wardrobe','e',-3.2) if 0 else None
dec('mold','w',-7.4,2.4,1.8,1.6);dec('stain1','f',10.6,0,1.7,1.7,z=-5.4);dec('slogan3','w',-4.9,2.55,2.2,.34)
act('pk_w1a','item',10.05,-7.86,.80,item='ammo9',n=6);act('pk_w1b','item',10.3,-2.3,.05,item='herb',n=1)
en('m_w1a','man',11.5,-7.2,0,pose='bed');en('w_w1b','woman',9.2,-3.5,180,pose='kneel')
# =================== WARD 2 (6-10)
use('ward2')
B2=[(6,'bed_b',16.5,-7.3),(7,'bed_a',18.8,-7.35),(8,'bed_b',21.1,-7.3),(9,'bed_a',16.6,-3.0),(10,'old_bed_frame',21.3,-3.0)]
beds(B2,-5);bulb(18.8,-5,70);pl('chinese_screen_panels',19.9,-5.2,90);pl('stretcher',17.8,-4.9,8);rad('e',-5.2)
dec('mold','e',-6.8,2.3,2.0,1.7);dec('stain3','f',19,0,2.2,2.2,z=-6);dec('hand','e',-3.4,1.4,.5,.6)
act('doc_diary1','doc',19.65,-7.88,.79);act('pk_w2a','item',21.9,-3.6,.80,item='sugar',n=1);act('rec2','record',16.6,-3.1,.62,no=2)
en('w_w2a','woman',21.1,-7.2,0,pose='bed');en('m_w2b','man',17.0,-5.9,60,pose='stand')
# =================== NURSE STATION
use('nurse')
fluo(26.5,-4.5,0,1,e=60);k=wall('metalcab','e',-5.6);on(k,'cassette_player',0,.1,-90);onact(k,'tape_n','tape',0,-.2)
d=pl('desk_sov',26.4,-3.4,180);on(d,'desklamp',.5,.05,150);on(d,'binder_notebook',-.2,0,170);onact(d,'doc_code','doc',-.1,.1)
pl('chair_sov',26.3,-4.3,10);wall('cabinet_wood','w',-5.8);wall('medcart','n',23.4);wall('wooden_bookshelf_worn','e',-3.4)
kc=wall('power_box_01','n',26.6,.0,1.25,solid=0,id='keybox') ;act('keybox','code',26.6,-7.5+T+.3,1.5)
wall('overbed','n',29.9);rad('n',28.4);wall('wall_clock','s',28.6,0,2.2,solid=0);wall('painted_wooden_bench','s',29.0)
dec('duty','w',-3.3,1.6,1.0,.75);dec('notice','s',23.6,1.6,.9,.65);dec('stain2','n',30.0,2.1,1.1,1.8)
act('pk_n2','item',29.4,-2.05,.63,item='ammo9',n=7);act('pk_n3','item',30.1,-6.0,.99,item='bandage',n=1)
# =================== WARD 3 (11-16)
use('ward3')
B3=[(11,'old_bed_frame',9.2,3.0),(12,'bed_a',13.7,3.0),(13,'bed_b',9.2,7.3),(14,'bed_a',11.4,7.35),(15,'bed_b',13.7,7.3)]
beds(B3,5);bulb(11.5,5,70);rad('w',5.2);pl('stretcher',11.9,4.75,95);dec('mold','e',6.4,2.4,2,1.7);dec('stain1','f',9.6,0,2,2,z=5.1);dec('slogan3','e',4.0,2.55,2.2,.34)
act('pk_w3a','item',9.3,7.2,.60,item='kero',n=1);act('pk_w3b','item',14.55,7.86,.80,item='ammo9',n=5);act('doc_letter1','doc',12.25,7.88,.80);act('k_pharm','item',9.95,2.55,.80,item='k_pharm',n=1)
en('m_w3a','man',11.4,7.2,180,pose='bed');en('w_w3b','woman',13.7,3.1,0,pose='bed');en('c_w3','crawl',10.3,5.6,60,pose='prone')
# =================== TREATMENT
use('treat')
fluo(18.8,4.5,90,1,e=80);pl('exambed',18.7,4.9,0);pl('medcart',17.0,4.2,80);wall('metalcab','w',4.6);wall('metalcab','w',6.2);wall('chemistry_set','s',21.4,.05,.8,solid=0)
t=wall('painted_wooden_table','s',21.3,s=.9);pl('ivstand',20.2,5.6,0);pl('chinese_screen_panels',20.9,3.2,-20);wall('hospack','e',3.0) if 0 else None
wall('ornate_mirror_01','w',3.0,0,1.2,solid=0);pl('metal_trash_can',21.6,1.95,0);rad('s',18.0)
m=on(t,'vintage_microscope',-.5,-.1,170);act('bulb','item',16.7,2.1,.05,item='bulb',n=1);pl('cardboard_box_01',16.4,2.1,30)
act('pk_t1','item',15.62,4.6,1.0,item='bandage',n=1);act('pk_t2','item',15.62,6.2,1.0,item='shell',n=2);act('rec3','record',21.6,6.8,.76,no=3)
dec('stain1','f',18.7,0,2.6,2.6,z=4.9);dec('hand','n',20.6,1.4,.5,.6)
en('nurse','nurse',18.7,3.3,180,pose='hidden')
# =================== PHARMACY (safe)
use('pharm')
light(26.6,1.70,3.6,95,'tung',1,'point',.1);pl('hanging_industrial_lamp',26.6,3.6,0,3.0-1.2,solid=0,em=1)
for x in(24.0,25.4): wall('worn_metal_rack','s',x) if x<25 else None
wall('chinese_cabinet','e',2.6);wall('chinese_cabinet','e',4.2);wall('vintage_wooden_drawer_01','n',29.0);wall('cabinet_wood','e',5.6) if 0 else None
d=pl('metal_office_desk',26.0,5.7,180);on(d,'vintage_oil_lamp',-.6,0,0);on(d,'office_notepads',.1,.05,180);onact(d,'save2','save',.55,0);light(25.4,1.35,5.7,7,'tung',0,'point',.05)
wall('wooden_crate_01','w',2.6,s=1.15,id='box2');act('box2','box',22.9,2.6,.5);wall('sofa_02','s',29.0);rad('n',24.0)
act('pk_p1','item',29.0,2.2,1.04,item='sugar',n=2);act('pk_p2','item',28.6,2.2,1.04,item='ammo9',n=8);act('up1','pouch',29.4,2.2,1.05);act('doc_yao','doc',26.2,5.6,.81)
# =================== EAST STAIR
use('estair');light(35,2.1,0,20,'red',1,'point',.08);dec('stain2','n',33,1.9,1.1,1.8);wall('industrial_wall_lamp','n',32,0,2.2,solid=0,em=1)
# =================== WEST CORRIDOR
use('wcorr')
for i,x in enumerate([-9.5,-14,-18.5,-23,-27]): fluo(x,0,90,[1,0,1,1,1][i],e=38)
wall('locker','n',-19.4);wall('locker','n',-20.1);pl('hand_truck',-11.2,-.95,100);wall('wooden_crate_01','n',-10.3);pl('wheelchair_01',-22.0,.7,70)
wall('painted_wooden_bench','s',-20.4);rad('s',-12);rad('n',-17.4);pl('cement_bag',-22.8,.95,10);pl('cement_bag',-22.75,.93,24,.17,solid=0)
dec('slogan4','s',-20.4,2.5,3.4,.38);dec('stain3','f',-17,0,2.4,2.4,z=-.2);dec('mold','s',-23.6,2.2,2,1.5);dec('stain2','n',-27.5,2,1.2,1.9);dec('drag','f',-24.5,0,5,1.2,z=.1)
act('pk_wc','item',-10.3,-1.15,.38,item='ammo9',n=4);en('m_wc','man',-18.3,-.3,90,pose='stand');en('w_wc2','woman',-25.9,.6,90,pose='slump',when='B1')
# =================== CANTEEN
use('canteen')
for x,z in((-18,-9.6),(-12,-9.6),(-18,-4.8),(-12,-4.8)): bulb(x,z,60,on_=not(x==-12 and z==-9.6))
for i,(x,z,r) in enumerate([(-18.2,-9.8,4),(-14.2,-9.9,-3),(-10.2,-9.6,8),(-17.9,-5.4,-6),(-10.3,-5.6,2)]):
    t=pl('painted_wooden_table',x,z,r)
    for sx,sz,rr in((-.5,-.85,0),(.45,-.9,12),(-.4,.85,180),(.5,.9,170)):
        if random.random()<.7: pl('painted_wooden_chair_01',x+sx+random.uniform(-.15,.15),z+sz+random.uniform(-.1,.15),rr+random.randint(-30,30))
    if i%2==0: on(t,'pot_enamel_01',.3,.1,random.randint(0,360))
    if i==1: on(t,'modified_thermos',-.4,.1,30)
wall('standing_chalkboard_01','e',-9.6);wall('cabinet_wood','e',-3.6);rad('n',-17);rad('n',-12.6);wall('Television_01','e',-6.8,.05,1.18,solid=0);wall('painted_wooden_cabinet','e',-6.8)
dec('slogan5','w',-8.6,3.05,4.6,.5);dec('menu','w',-6.0,1.7,1.0,.75);dec('stain1','f',-14.4,0,2.8,2.8,z=-7.4);dec('mold','n',-20.4,3.1,1.4,1.6)
act('pk_ca1','item',-14.5,-9.8,.82,item='sugar',n=1);act('pk_ca2','item',-7.95,-3.6,1.05,item='ammo9',n=6);act('doc_menu','doc',-10.0,-9.5,.83)
en('m_ca1','man',-12.6,-7.6,200,pose='stand');en('w_ca2','woman',-17.0,-7.4,90,pose='stand');en('m_ca3','man',-19.7,-11.4,40,pose='slump')
# =================== KITCHEN
use('kitchen')
fluo(-25,-5.5,0,1,e=80)
for x in(-23.6,): wall('worn_metal_rack','n',x)
t=pl('painted_wooden_table',-25.2,-5.4,90);on(t,'pot_enamel_01',0,.5,40);on(t,'pot_enamel_01',.1,-.4,200,s=1.4)
wall('barrel_stove','w',-7.6);wall('barrel_stove','w',-8.6) if 0 else None;wall('fridge','e',-8.2) if 0 else None
wall('painted_wooden_cabinet','e',-6.6);wall('painted_wooden_cabinet','e',-8.0);wall('wooden_bucket_01','w',-3.4);wall('metal_trash_can','s',-23.0);wall('fridge','s',-28.0);rad('w',-5.4)
act('pk_k1','item',-21.5,-6.6,1.21,item='kero',n=1);act('pk_k2','item',-25.3,-5.3,.83,item='shell',n=2);act('rec4','record',-21.5,-8.0,1.21,no=4)
dec('stain1','f',-26.4,0,2.4,2.4,z=-7.4);dec('stain3','f',-23,0,2,2,z=-4);en('m_k1','man',-27.4,-6.9,150,pose='kneel');en('m_k2','man',-22.6,-5.4,-60,pose='slump')
# =================== COLD STORE
use('coldst')
wall('worn_metal_rack','w',-11.4);wall('worn_metal_rack','n',-26.4);pl('wooden_crate_01',-24.4,-10.6,80);c=pl('wooden_crate_01',-24.4,-11.9,95);pl('metal_jerrycan',-27.6,-9.9,20)
light(-26,2.3,-11.2,14,'cold',0,'point',.1);wall('industrial_wall_lamp','e',-11.2,0,2.0,solid=0);act('shotgun','weapon',-24.4,-11.9,.40,item='shotgun');act('pk_cs','item',-24.3,-10.6,.38,item='shell',n=4)
# =================== POOL HALL
use('pool')
R['pool']['pit']=[-21.6,-10.0,3.9,10.9,-1.7]
for x in(-20,-15.8,-11.6):
    bulb(x,3.0,55,on_=x!=-11.6)
light(-15.8,3.9,7.4,120,'pool',1,'area',size=[6,3])
wall('painted_wooden_bench','n',-20.4);wall('painted_wooden_bench','n',-11.2);pl('wheelchair_01',-9.0,3.2,-120);pl('ivstand',-22.8,9.8,0);wall('metalcab','e',11.6);wall('sofa_02','w',11.6) if 0 else None
rad('s',-19.4);rad('s',-12.2);pl('hand_truck',-8.6,9.4,-100);pl('wooden_crate_01',-8.5,7.6,85)
dec('slogan6','n',-19.6,3.5,4.6,.48);dec('mold','w',9.5,3.2,2.2,2.0);dec('stain3','f',-13,0,2,2,z=2.7);dec('stain2','e',6,2.6,1.4,2.4)
act('drain','drain',-22.6,11.6,.35);act('k_guard','key',-12.2,8.6,-1.66,item='k_guard');act('pk_po1','item',-8.5,7.6,.38,item='ammo9',n=7);act('ladder1','none',0,0)
act('doc_pool','doc',-20.4,2.0,.62);en('c_po1','crawl',-18.6,6.0,90,pose='prone',pit=1,when='drain');en('c_po2','crawl',-13.8,9.8,200,pose='prone',pit=1,when='drain');en('c_po3','crawl',-17,12.2,30,pose='prone',when='drain');en('w_po','woman',-9.2,5.3,-120,pose='stand')
# =================== CHANGING
use('change')
fluo(-27,4.7,0,1,e=50)
for i in range(4): wall('locker','w',2.4+i*.72) if i!=3 else None
for i in range(3): wall('locker','s',-28.9+i*.72)
pl('painted_wooden_bench',-26.6,5.2,90);wall('ornate_mirror_01','e',2.8,0,1.2,solid=0);rad('n',-28.6);wall('metal_trash_can','e',7.2)
act('cutter','item',-26.6,5.5,.62,item='cutter',n=1);act('pk_c1','item',-29.3,3.1,.06,item='bandage',n=1);act('up2','pouch',-27.75,6.45,.03);dec('stain1','f',-26,0,2,2,z=3);dec('hand','w',5.6,1.4,.5,.6)
en('m_c1','man',-25.2,6.8,-150,pose='slump')
# =================== WEST STAIR
use('wstair');wall('industrial_wall_lamp','n',-31.5,0,1.9,solid=0,em=1);light(-31.5,2.0,-1.1,16,'tung',1);dec('arrow','s',-31.0,1.5,1.2,.4);dec('stain2','s',-33,.6,1.1,1.8)
# =================== MAIN STAIR
use('mstair');pl('hanging_industrial_lamp',0,-12.2,0,7.3-1.2,solid=0,em=1);light(0,6.0,-12.2,80,'tung',1,'point',.1);dec('slogan7','w',-9.5,3.0,3.2,.36);dec('drag','f',.6,0,1.2,1.0,z=-6.35) if 0 else None
# =================== UPPER CORRIDOR
use('ucorr')
for i,x in enumerate([-10.5,-3.6,3.6,10.5]): bulb(x,-16.5,34,on_=i!=1)
wall('painted_wooden_bench','s',-5.4) if 0 else None
wall('metalcab','n',-1.0);wall('hanging_picture_frame_01','n',2.6,0,1.35,solid=0);wall('hanging_picture_frame_01','n',9.4,0,1.35,solid=0);wall('sofa_02','n',11.4) if 0 else None
wall('painted_wooden_bench','n',10.6);rad('s',4.2);rad('s',-12.4);pl('cardboard_box_01',-13.2,-17.4,20);pl('cardboard_box_01',-12.7,-17.5,70);pl('cardboard_box_01',-13.0,-17.4,40,.34,solid=0)
dec('slogan8','s',6.4,2.35,3,.36);dec('stain3','f',-6,0,2.2,2.2,z=-16.6);dec('mold','n',-12,2.1,1.8,1.4)
act('pk_u1','item',-1.0,-17.6,.98,item='ammo9',n=5);en('m_u1','man',-6.8,-16.4,90,pose='stand');en('w_u2','woman',11.9,-16.2,-90,pose='stand')
# =================== OFFICE
use('office')
d=pl('metal_office_desk',9.6,-9.6,180) if 0 else pl('desk_sov',9.8,-9.7,180,s=1.18);on(d,'desklamp',.55,.1,150);on(d,'binder_notebook',-.25,.05,165);onact(d,'doc_dir','doc',-.1,-.1);onact(d,'rec1','record',.3,-.05,no=1)
pl('chinese_armchair',9.8,-8.6,180);light(10.35,1.35,-9.6,14,'tung',1,'point',.06)
wall('vintage_grandfather_clock_01','w',-10.6,id='clock');act('clock','clock',5.55,-10.6,1.5);wall('wooden_bookshelf_worn','w',-13.2);wall('wooden_bookshelf_worn','w',-12.0) if 0 else None
wall('chinese_cabinet','s',12.6);wall('sofa_02','n',12.4);pl('chinese_tea_table',12.3,-13.0,0);wall('hanging_picture_frame_01','s',9.8,0,1.6,solid=0,s=1.25);wall('hanging_picture_frame_01','n',6.4,0,1.5,solid=0)
b=wall('wooden_bookshelf_worn','s',6.5);wall('book_encyclopedia_set_01','s',6.4,.12,1.05,solid=0);wall('book_encyclopedia_set_01','s',6.6,.12,.68,solid=0);bulb(9.5,-11.6,75);rad('e',-11);wall('cassette_player','n',7.6,.1,0,solid=0) if 0 else None
nt=wall('nightstand_sov','s',8.0);on(nt,'cassette_player',0,0,180);onact(nt,'tape_d','tape',0,-.05)
dec('slogan9','s',9.8,2.75,2.6,.42);act('k_dir','key',5.75,-10.6,.02,item='k_dir',hidden=1);act('pk_o1','item',12.4,-13.0,.53,item='ammo9',n=8)
en('m_o1','man',12.9,-10.2,-60,pose='slump')
# =================== ARCHIVES
use('arch')
bulb(-9.5,-11,70)
for x in(-12.6,-11.4): 
    for z in(-12.6,-9.6): pl('worn_metal_rack',x-.1,z,90,s=1.05)
for z in(-13.2,-8.9): pl('wooden_bookshelf_worn',-7.7,z,-90)
wall('metalcab','s',-9.6);wall('metalcab','s',-8.5) if 0 else None
d=pl('desk_sov',-9.3,-11.6,90);on(d,'desklamp',0,.5,60);onact(d,'doc_arch','doc',0,-.1)
for i in range(6): pl('cardboard_box_01',[-13.3,-13.2,-10.4,-10.3,-5.6,-5.7][i],[-8,-8.7,-7.6,-8.2,-7.6,-13.9][i],i*37,solid=1)
rad('w',-13.4);act('film','item',-9.6,-7.35,.98,item='film',n=1);act('rec5','record',-7.55,-13.2,1.10,no=5);act('pk_a1','item',-5.6,-7.6,.37,item='shell',n=2);act('pk_a2','item',-12.6,-9.6,1.05,item='kero',n=1);act('k_seal','item',-9.35,-12.0,.79,item='k_seal',n=1)
dec('mold','e',-10.4,2.2,2.2,1.6);dec('stain1','f',-9.4,0,2,2,z=-13.4);en('w_a1','woman',-8.9,-9.2,150,pose='stand');en('m_a2','man',-12.0,-11.1,0,pose='stand')
# =================== SCREENING
use('screen')
pl('projector_screen',-12.6,-22.2,90,s=1.35,id='pscreen');act('pscreen','none',-12.6,-22.2,1.6)
t=pl('chinese_tea_table',-4.6,-22.2,0,s=1.0);t2=pl('painted_wooden_nightstand',-4.2,-22.2,90,s=1.2);pl('filmstrip_projector_8mm',-4.2,-22.2,-90,.79,solid=0);act('projector','projector',-4.2,-22.2,1.0);PR.remove(t)
for i in range(3):
    for j in range(4):
        if (i,j) in((1,2),(0,0)): continue
        pl('painted_wooden_chair_01',-10.2+i*1.7,-24.3+j*1.35+random.uniform(-.1,.1),-90+random.randint(-12,12))
fluo(-8,-19.2,90,1,e=26);wall('locker','n',-3.4);wall('cabinet_wood','n',-6.2);rad('s',-11.6);dec('mold','n',-10.8,2.6,2.4,1.8);dec('stain3','f',-7.6,0,2,2,z=-22.4)
act('pk_s1','item',-6.2,-25.8,1.08,item='ammo9',n=6);act('up3','pouch',-3.4,-25.6,.12)
for i,(x,z) in enumerate([(-8.5,-21.6),(-10.2,-23.0),(-6.8,-24.3)]): en(f's{i}_sc','man' if i else 'woman',x,z,-90,pose='sit',when='film')
# =================== DORM (safe)
use('dorm')
light(6,1.70,-21,110,'tung',1,'point',.1);pl('hanging_industrial_lamp',6,-21,0,3.0-1.2,solid=0,em=1)
for x in(1.5,4.0): pl('bed_b',x,-23.8,-90)
pl('vintage_day_bed',10.7,-23.6,-90) if 0 else wall('vintage_day_bed','n',10.2)
t=pl('chinese_tea_table',7.0,-22.0,15);on(t,'modified_thermos',.2,.1,0);on(t,'vintage_oil_lamp',-.15,-.1,0);light(6.8,1.1,-22.1,7,'tung',0,'point',.05);pl('folding_wooden_stool',7.9,-21.4,30);pl('folding_wooden_stool',6.0,-22.5,70)
wall('wooden_crate_01','w',-20.2,s=1.15,id='box3');act('box3','box',.55,-20.2,.5);wall('wardrobe','e',-22.4);wall('wardrobe','e',-20.8) if 0 else None;d=wall('desk_sov','e',-20.0);onact(d,'save3','save',0,.3);on(d,'desklamp',0,-.4,-60);rad('n',8);wall('ornate_mirror_01','s',3.4,0,1.2,solid=0)
act('pk_d1','item',10.2,-24.3,.55,item='bandage',n=1);act('pk_d2','item',1.5,-23.6,.62,item='ammo9',n=6);act('doc_ding','doc',7.1,-21.9,.53);dec('poster','w',-22.6,1.7,.9,1.2)
# =================== BOILER ROOM
use('boiler')
for x,z in((-41,-3.5),(-46,3.4),(-50.6,-3.5)): bulb(x,z,60)
light(-43.7,.95,-1.9,75,'fire',1,'point',.2);light(-39.5,2.2,2.8,18,'cold',0,'point',.3)
act('boiler','boiler',-44.1,-1.9,.9);act('v_B','valve',-37-T,-5.6,1.25,side='e',zone='B')
pl('boiler_vic',-48.0,-3.2,90);pl('boiler_vic',-45.2,-4.2,-30);pl('muffle',-44.9,-1.9,90,em=3);wall('coalcart','s',-51.0) if 0 else pl('coalcart',-50.9,2.2,80);pl('gravel',-46.8,-6.6,40,s=.5,solid=0);wall('metal_tool_chest','s',-42.4);wall('utility_box_01','s',-45.2);wall('bench_vice_01','n',-39.6,.2,.82,solid=0);wall('painted_wooden_table','n',-39.4);wall('metal_toolbox','n',-38.9,.3,.81,solid=0)
pl('hand_truck',-38.2,3.6,-120);pl('rusted_spade_01',-46.2,-5.2,20,solid=0,rx=-12) if 0 else None;pl('barrel_stove',-51.8,-6.9,0);pl('barrel_stove',-51.1,-7.0,40);pl('barrel_stove',-51.9,-6.1,80);pl('metal_jerrycan',-50.6,-6.6,30)
pl('wooden_crate_01',-38.4,-2.6,85);pl('cement_bag',-52.2,3.9,0);pl('cement_bag',-52.1,3.8,14,.17,solid=0);pl('wooden_bucket_01',-46.6,4.9,0);wall('locker','w',.8);wall('panel','n',-42.6,0,1.35,solid=0) if 0 else None
dec('slogan10','w',-1.0,3.6,5.2,.56);dec('stain1','f',-44,0,3,3,z=1.8);dec('warn','n',-46.4,2.4,1.4,.7);act('doc_boil','doc',-39.9,-7.45,.83);act('pk_b1','item',-51.8,.8,.06,item='ammo9',n=5);act('wrench','weapon',-38.4,-2.6,.40,item='wrench')
en('m_boil','man',-41.6,3.9,160,pose='slump',tut=1)
# =================== DUTY (safe)
use('duty')
light(-40.6,1.15,8.6,26,'tung',0,'point',.06);light(-40.5,1.40,8.5,80,'tung',1,'point',.1);pl('hanging_industrial_lamp',-40.5,8.5,0,2.7-1.2,solid=0,em=1)
pl('bed_b',-43.0,9.6,90);t=pl('chinese_tea_table',-40.6,8.6,20);on(t,'Lantern_01',0,0,0,em=2);on(t,'modified_thermos',.3,.2,60);pl('folding_wooden_stool',-39.7,8.4,100);pl('folding_wooden_stool',-41.3,9.4,20)
d=wall('desk_sov','e',8.0);onact(d,'save1','save',.0,.35);on(d,'vintage_radio_transceiver',0,-.3,-90);onact(d,'intercom','radio',0,-.3);pl('chair_sov',-38.4,8.0,90)
wall('wooden_crate_01','s',-39.0,s=1.15,id='box1');act('box1','box',-39.0,10.55,.5);wall('wardrobe','w',7.0);wall('wall_clock','s',-41,0,1.9,solid=0);wall('barrel_stove','n',-42.6,.15) if 0 else None;rad('n',-38.2);dec('poster','s',-42.6,1.6,.9,1.2);dec('photo','e',9.2,1.55,.42,.32)
act('pistol','weapon',-43.0,9.8,.64,item='pistol');act('pk_du','item',-42.7,9.1,.64,item='ammo9',n=8);act('doc_father','doc',-40.9,8.4,.53);act('pk_du2','item',-37.7,7.5,.80,item='bandage',n=1)
# =================== COAL
use('coal');light(-48.5,2.8,9.5,30,'tung',1,'point',.1);pl('hanging_industrial_lamp',-48.5,9.5,0,4.2-1.2,solid=0,em=1);pl('hand_truck',-45.4,7.6,-60);pl('rusted_spade_01',-46.6,10.9,30,.35,solid=0,rx=-20);act('coalpile','coal',-47.0,10.4,.7);pl('gravel',-49.0,11.2,0,s=1.0,solid=0);pl('gravel',-51.4,9.4,120,s=.6,solid=0);pl('coalcart',-45.6,11.8,95);act('pk_co','item',-51.9,7.2,.06,item='kero',n=1);en('m_co','man',-51.4,8.8,90,pose='slump',when='B1')
# =================== TRENCH A / VALVE CHAMBER / TRENCH B
use('trenA')
for x in(-33,-25,-17,-9): light(x,1.6,-8.2,9,'red' if x in(-25,-9) else 'tung',1,'point',.06);
for x in(-33,-25,-17,-9): wall('industrial_wall_lamp','s',x,0,1.35,solid=0,em=1,s=.8)
act('pk_ta','item',-20.2,-7.6,.05,item='ammo9',n=6);en('c_ta1','crawl',-23.5,-8.4,-90,pose='prone');en('c_ta2','crawl',-12.4,-8.1,-90,pose='prone');dec('drag','f',-27,0,5,1.2,z=-8.2);dec('stain3','f',-15,0,1.8,1.8,z=-8.2)
use('valvec')
bulb(-2.5,-8.5,40);pl('barrel_stove',.2,-5.7,0);pl('metal_toolbox',-5.2,-5.6,40);wall('utility_box_01','n',-4.6);pl('wooden_crate_01',-.3,-11.4,10);act('pk_v1','item',-.3,-11.4,.38,item='shell',n=3);act('pk_v2','item',-4.75,-5.75,.02,item='sugar',n=1);act('doc_valve','doc',-4.6,-11.2,1.3)
en('m_v1','man',-3.4,-10.6,30,pose='stand');dec('stain1','f',-2.4,0,2.4,2.4,z=-7)
use('trenB')
for x in(6,15,24,33): light(x,1.6,-8.2,9,'red' if x in(15,33) else 'tung',1,'point',.06);wall('industrial_wall_lamp','s',x,0,1.35,solid=0,em=1,s=.8)
act('pk_tb','item',19,-7.6,.05,item='kero',n=1);act('pk_tb2','item',36.3,-7.6,.05,item='ammo9',n=8);act('save4','save',36.6,-8.8,.68);wall('painted_wooden_nightstand','n',36.6);en('c_tb1','crawl',12,-8.3,-90,pose='prone');en('c_tb2','crawl',27.5,-8.1,-90,pose='prone');dec('drag','f',22,0,5,1.2,z=-8.2)
# =================== HIBERNATION WARD
use('hib')
n=17
for i,z in enumerate((-9.3,-5.9,2.0,5.2)):
    for j,x in enumerate((42.4,45.8,52.2,55.6)):
        b=pl('bed_a' if (i+j)%3 else 'bed_b',x,z,90 if z>0 else -90);PH.append(dict(ch=['man','woman'][(i*3+j)%2],x=x,z=z,y=R['hib']['y']+.62,r=0 if z<0 else 180,room='hib',id=f'sl{i}{j}'))
for x,z in((44,-2),(49,-7),(49,3.5),(54,-2)): bulb(x,z,85)
light(49,4.6,-2,40,'cold',0,'area',size=[6,6]);light(41,2.8,-2,16,'cold',0);light(57,2.8,-2,16,'cold',0)
for x in(41.0,49,57.0): pl('ivstand',x,-9.9,0);pl('ivstand',x-.3,6.2,90)
wall('medcart','w',-4.0);wall('metalcab','w',3.4);wall('metalcab','n',49);rad('n',44);rad('n',54);rad('s',44);rad('s',54)
for i,(x,z,s) in enumerate([(49,-11+T,'n'),(49,7-T,'s'),(59-T,4.6,'e')]): act(f'vent{i}','vent',x,z,1.4,side=s)
dec('slogan11','n',49,4.1,7.5,.72);dec('mold','w',-6.5,3.2,2.6,2.2);dec('stain1','f',49,0,4,4,z=-2);dec('stain3','f',44,0,2.6,2.6,z=-1)
act('pk_h1','item',39.9,3.4,1.0,item='shell',n=4);act('pk_h2','item',49,-10.5,1.0,item='ammo9',n=12);act('pk_h3','item',39.9,-4,1.0,item='bandage',n=2);act('pk_h4','item',57.2,-10.4,.05,item='kero',n=2)
en('boss','boss',49,-2,-90,pose='hidden')
use('ward17')
pl('bed_a',62.4,-3.2,180);light(63.3,1.0,-4.2,12,'tung',0,'point',.05);light(62,1.70,-2,70,'tung',1,'point',.1);pl('hanging_industrial_lamp',62,-2,0,1.8,solid=0,em=1);nt=pl('nightstand_sov',63.7,-4.3,-90);on(nt,'Lantern_01',0,0,30,em=2);pl('chair_sov',62.2,-2.0,180);PH.append(dict(ch='woman',x=62.4,z=-3.2,y=R['ward17']['y']+.62,r=90,room='ward17',id='mother'))
en('father','father',61.7,-1.7,160,pose='npc');act('father','father',61.7,-1.7,1.2);rad('s',61);dec('photo','n',61,1.5,.42,.32);wall('wardrobe','e',-.4);dec('bed17','n',62.8,1.95,.22,.22)
GR=[]
def grow(rm,n,x,z,y=0,r=None,s=1,tilt=(0,0,0)): GR.append(dict(room=rm,n=n,x=x,y=round(R[rm]['y']+y,3),z=z,r=random.randint(0,360) if r is None else r,s=s,tilt=tilt))
for rm,pts in dict(ward1=[(8.5,-7.9),(14.8,-1.9),(12.7,-8.1)],ward2=[(22.0,-8.0),(15.6,-1.9),(19.9,-8.1)],ward3=[(8.5,8.1),(14.8,1.9),(12.6,8.1)],treat=[(22.1,6.9),(15.6,1.8)],nurse=[(30.2,-7.0),(22.8,-1.9)],ecorr=[(7.4,1.1),(30.6,1.2),(13.1,1.2),(20.0,-1.2)],wcorr=[(-28.6,-1.1),(-22.2,1.1),(-9.2,1.2),(-12.8,-1.2)],canteen=[(-20.5,-12.0),(-8.1,-11.9),(-7.6,-1.9),(-16.1,-1.9)],kitchen=[(-28.5,-9.0),(-21.4,-1.9),(-21.5,-9.1)],pool=[(-23.5,12.5),(-8,12.4),(-23.5,2),(-14,12.5)],change=[(-29.5,1.9),(-24.4,7.6)],ucorr=[(-13.6,-15.4),(13.5,-15.4),(-3,-17.7)],office=[(13.5,-7.5),(5.5,-14.6)],arch=[(-13.5,-14.6),(-5.4,-10.6)],screen=[(-13.5,-26),(-2.5,-26),(-2.4,-18.5),(-9.4,-18.4)],trenA=[(-30,-7.5),(-19,-7.45),(-10,-7.5)],trenB=[(8,-7.5),(18,-7.5),(30,-7.5)],valvec=[(-5.5,-11),(.5,-9.6)],hib=[(39.6,-10.4),(58.4,6.4),(49.8,-10.5),(39.7,1.2),(58.3,-6),(50.4,6.5),(47,-3.2),(51.3,-.6)],ward17=[(64.5,.4)]).items():
    for x,z in pts:
        grow(rm,'cordy_b',x,z,-.03,s=random.uniform(1.0,1.9))
        for k in range(random.randint(2,4)):
            a=random.random()*6.28;d=random.uniform(.25,.6);gx,gz=x+math.cos(a)*d,z+math.sin(a)*d;q=R[rm]
            if q['x0']+.2<gx<q['x1']-.2 and q['z0']+.2<gz<q['z1']-.2: grow(rm,'cordy_a',round(gx,2),round(gz,2),-.1,s=random.uniform(.7,1.5),tilt=(random.uniform(-14,14),0,random.uniform(-14,14)))
# icicles under pipes & windows, bedding, snow
def ici(rm,x,z,y,r=0,s=1): 
    use(rm);h=bb('icicle',0,s)[5];pl('icicle',x,z,r,y-h,solid=0,s=s,ice=1)
for x in(10.2,16.8,23.4,29.6): ici('ecorr',x,-1.2,2.74,s=random.uniform(.5,.8))
for x in(-8.6,-16,-21.6,-26): ici('wcorr',x,-1.2,2.74,s=random.uniform(.5,.8))
for rm,x,z,y,r in(('ward1',9.8,-8.3,2.68,0),('ward2',20.6,-8.3,2.68,0),('ward3',13.2,8.3,2.68,180),('canteen',-15.4,-12.3,3.05,0),('canteen',-18.6,-12.3,3.05,0),('pool',-17.6,12.8,3.5,180),('pool',-10.4,12.8,3.5,180),('nurse',24.8,-7.3,2.5,0),('coldst',-25,-12.8,2.5,0),('coldst',-27.3,-12.8,2.5,0),('lobby',4.4,5.8,3.0,180),('ucorr',4,-15.3,2.6,0),('ucorr',-7.4,-15.3,2.6,0),('arch',-13.8,-11,2.5,90),('screen',-8,-26.3,3.3,0),('hib',46,-1.98,4.85,0),('hib',53,-1.98,4.85,0),('hib',49.4,-10.7,4.2,0),('trenB',12,-7.5,1.9,0),('trenA',-28,-7.5,1.9,0)): ici(rm,x,z,y,r,random.uniform(.8,1.2))
for rm,x,z,r in(('ward1',12.7,-3.1,30),('ward2',19.9,-4.6,140),('ward3',12.4,4.7,80),('lobby',-2.0,-4.6,20),('screen',-12.6,-19.3,60),('hib',43.9,-5.6,30),('hib',54.2,1.7,110),('change',-28.6,5.6,45),('ucorr',-1.2,-15.7,0),('canteen',-20.2,-8.0,0)): use(rm);pl('sheets',x,z,r,-.02,solid=0)
for rm,x,z,s in(('lobby',5.6,5.2,.7),('coldst',-28,-12.4,.8),('hib',58.2,-10.3,.9),('hib',39.9,6.3,.8),('pool',-22.8,12.2,.7),('canteen',-11.3,-12.0,.6),('boiler',-37.8,5.2,.5)): use(rm);pl('snow_a',x,z,40,-.06,solid=0,s=s)
use('duty');PR.append(dict(n='phone',x=-37.55,y=R['duty']['y']+.76,z=8.55,r=-90,s=1,rx=0,room='duty',solid=0))
use('nurse');pl('phone',25.9,-3.35,190,.765,solid=0);use('office');pl('phone',10.62,-9.98,170,.90,solid=0);use('lobby');pl('phone',4.45,-2.75,-80,.785,solid=0)
# ---- overhead pipe runs (heating mains) with insulation
def run(rm,z=None,x=None,y=None,r=.07,x0=None,x1=None,mats=('lag','pipe')):
    use(rm);q=R[rm];Y=q['y']+(y if y else q['h']-.22)
    for i,(o,rr,m) in enumerate(((0,r,mats[0]),(.2,r*.6,mats[1]))):
        if z is not None: tube([[(x0 or q['x0'])-.0,Y,z+(o if z<(q['z0']+q['z1'])/2 else -o)],[(x1 or q['x1']),Y,z+(o if z<(q['z0']+q['z1'])/2 else -o)]],rr,m)
        else: tube([[x+(o if x<(q['x0']+q['x1'])/2 else -o),Y,q['z0']],[x+(o if x<(q['x0']+q['x1'])/2 else -o),Y,q['z1']]],rr,m)
run('ecorr',z=-1.2);run('wcorr',z=-1.2);run('ucorr',z=-15.32,r=.06)
run('ward1',x=8.35,r=.05);run('ward2',x=22.1,r=.05);run('ward3',x=8.35,r=.05);run('canteen',z=-12.1);run('kitchen',x=-28.65);run('pool',z=12.6,r=.09)
for rm in('trenA','trenB'):
    q=R[rm]
    for k,(y,rr,m) in enumerate(((.42,.16,'lag'),(.85,.13,'lag'),(1.2,.06,'pipe'))): use(rm);tube([[q['x0'],q['y']+y,q['z0']+.34],[q['x1'],q['y']+y,q['z0']+.34]],rr,m)
use('boiler');y=R['boiler']['y']
tube([[-45.2,y+4.2,-4.2],[-45.2,y+4.85,-4.2],[-37.1,y+4.85,-4.2]],.17,'lag',12);tube([[-48,y+4.2,-3.2],[-48,y+5.15,-3.2],[-48,y+5.15,6]],.15,'lag',12);tube([[-46.2,y+1.0,-1.9],[-47.0,y+1.0,-1.9],[-47.0,y+1.0,-3.0]],.16,'rust',12)
tube([[-37.4,y+4.6,-3.9],[-37.4,y+1.25,-5.6],[-37.4,y+.5,-6.6]],.09,'pipe');tube([[-52.7,y+.4,-7],[-52.7,y+.4,5.6]],.1,'pipe');tube([[-52.7,y+3.8,-7],[-52.7,y+3.8,5.6]],.12,'lag')
tube([[-49.4,y+.9,-6.9],[-49.4,y+5.6,-6.9]],.2,'rust',14)
use('valvec');y=R['valvec']['y']
for x in(-5.4,-4.9): tube([[x,y,-11.6],[x,y+3,-11.6]],.12,'lag')
tube([[-6,y+.85,-8.86],[1,y+.85,-8.86]],.13,'lag');tube([[-6,y+.42,-8.86],[1,y+.42,-8.86]],.16,'lag');tube([[-2,y+.85,-8.86],[-2,y+2.4,-8.86],[-2,y+2.4,-5.2]],.1,'pipe')
use('hib');y=R['hib']['y']
for x in(39.6,58.4): tube([[x,y+4.6,-11],[x,y+4.6,7]],.14,'lag',12)
tube([[39,y+4.95,-2],[59,y+4.95,-2]],.12,'pipe',12)
for a in ACT:
    if a['kind']=='valve': # riser at valve station
        s=a['side'];d=.11;x,z=a['x'],a['z'];use(a['room']);q=R[a['room']]
        x+=-d if s=='e' else d if s=='w' else 0;z+=d if s=='n' else 0;a['x']=x;a['z']=z
        tube([[x,q['y'],z],[x,q['y']+q['h'],z]],.055,'pipe',10)
for h in PH: use(h['room']);PR.append(dict(n='sleep_'+h['ch'],x=h['x'],y=round(h['y'],3),z=h['z'],r=h['r'] if h['id']=='mother' else (-90 if h['r']==0 else 90),s=1,rx=0,room=h['room'],solid=0,id=h['id']))
for a in list(ACT):
    if a['kind']=='none' : ACT.remove(a)
if __name__=='__main__': print(len(R),'rooms',len(PR),'props',len(LT),'lights',len(EN),'enemies',len(ACT),'acts',len(TUBE),'tubes',len(DEC),'decals')

# number plates and stains must not hang in a window opening: slide them to the nearest free wall
for d in DEC:
    if d['side'] not in 'nswe': continue
    q=R[d['room']]
    for w in WIN:
        if w['room']!=d['room'] or w['side']!=d['side']: continue
        if d['y']-d['h']/2>=q['y']+w['s']+w['h'] or d['y']+d['h']/2<=q['y']+w['s']: continue
        g=(w['w']+d['w'])/2+.12
        if abs(d['t']-w['t'])<g: d['t']=round(w['t']+(g if d['t']>=w['t'] else -g),3)
