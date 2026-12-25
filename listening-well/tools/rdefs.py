from rb import *
R={}
def room(f):R[f.__name__]=f;return f
def boards(x0,x1,y0,y1,z,n,m=None,t=.05):
    for i in range(n):
        d=(y1-y0)/n;box((x0+x1)/2,y0+d*(i+.5),z,x1-x0-random.random()*.04,d*.94,t,m or OLD(.9+.2*random.random()),.008)
def woodpile(x,y,n=9):
    k=0
    for row in range(4):
        for i in range(4-row):
            cyl(x-.33+i*.2+row*.1,y,.1+row*.16,.095,.55,texmat('weathered_planks',1.6,(1.0,.78,.6)),9,rx=90,rz=random.uniform(-6,6));k+=1
@room
def kitchen():
    w=8;cave(w,1.3);c=CLAY(1.05)
    box(2.15,3.1,0,2.5,1.1,.78,c,.07);box(2.15,3.62,.7,2.5,.4,.75,c,.07);box(1.35,3.6,1.3,.55,.45,1.8,c,.1)
    for x in(1.55,2.7):
        lathe(x,3.0,.74,[(0.0,.0),(.2,.02),(.33,.10),(.38,.15),(.42,.155),(.42,.13)],IRON);cyl(x,2.60,.24,.2,.2,flat((.012,.008,.006)),20,rx=90);box(x,2.56,0.0,.4,.14,.1,c,.02);ember(x,2.52,.13,.24,.05,.8)
        light(x,2.3,.3,14,(1,.42,.14),.1,0)
    cyl(1.55,3.0,.86,.36,.05,WOOD(1.2),20,r2=.33);cyl(1.55,3.0,.92,.04,.05,WOOD(.8),8)
    P('wooden_table_02',4.9,2.85,0,s=1.0);P('wooden_table_02',6.0,2.85,0,s=1.0);t=.80
    P('wooden_cutting_board',4.75,2.65,t,r=15);P('pot_enamel_01',4.5,3.0,t,s=1.2);P('wooden_bowl_01',5.35,2.75,t);P('sweet_potato',5.3,2.72,t+.03,rx=80,s=1.3);P('sweet_potato',5.42,2.78,t+.04,rx=80,r=60,s=1.3);P('yellow_onion',4.95,2.55,t,s=1.2);P('yellow_onion',5.0,2.95,t,s=1.2)
    P('wooden_bowl_02',5.75,2.65,t,s=1.3);P('wooden_bowl_02',5.95,2.6,t,s=1.3);P('wooden_bowl_02',5.86,2.63,t+.08,s=1.3);P('brass_pot_01',6.25,2.9,t);P('hatchet',4.6,2.6,t,rx=90,r=40)
    P('ceramic_vase_01',7.05,3.2,0,h=.95);P('ceramic_vase_02',6.75,2.95,0,h=.62);P('ceramic_pot',7.25,2.65,0,s=.9)
    P('wicker_basket_02',3.65,2.6,0,s=1.5);P('wicker_basket_01',4.1,2.35,0,s=1.4);woodpile(.9,2.75);P('wooden_bucket_01',3.6,3.25,0)
    shelf(5.3,3.72,1.75,2.9);
    for i,(n,h) in enumerate([('metal_jug',.32),('ceramic_vase_04',.32),('jug_01',.24),('ceramic_vase_02',.34),('wooden_bowl_01',.1),('ceramic_vase_03',.36),('metal_jug',.3)]):P(n,4.1+i*.4,3.7,1.8,h=h,r=i*40)
    box(3.05,3.5,2.05,1.0,.06,.06,OLD(.7),.01)
    for i in range(3):P('brass_pan_01',2.75+i*.3,3.42,1.72,rx=90,s=.9+.1*i)
    for i in range(4):
        for k in range(4):blob(4.3+i*.55,3.55,1.62-k*.09,.035,.035,.045,flat([(.45,.05,.02),(.7,.55,.3)][i%2]),k+i,.1,2,False)
    lamp(3.9,2.3,2.2,p=75);lamp(6.75,3.2,.62+.0,'diya',0.01) if 0 else None;lamp(6.2,3.72,1.8,'candle',22)
    META['work']=[[1.6,2.05,180],[2.7,2.05,180],[5.2,2.0,180]];return w
@room
def hall():
    w=12;cave(w,4.4,tint=(1.4,1.15,.88));rug(6,2.2,4.6,1.7,RED,OCH,2)
    # 正墙
    P('chinese_console_table',6,3.55,0,w=2.3);P('vintage_grandfather_clock_01',8.0,3.6,0);P('horse_statue_01',6,3.5,.88,h=.42);P('brass_candleholders#0',5.3,3.5,.88,h=.35);P('antique_ceramic_vase_01',6.7,3.5,.88,h=.42)
    scroll(6,1.55,1.5,1.1,imgmat('img/scr_hall.png','sh'))
    # 长桌两张
    for x in(3.2,):
        box(x,2.75,.72,2.6,.85,.07,WOOD(),.015)
        for a in(-1.1,1.1):
            for b in(-.3,.3):box(x+a,2.75+b,0,.09,.09,.72,WOOD(.8),.01)
        for b in(-.72,.62):
            box(x,2.75+b,.40,2.4,.3,.06,WOOD(.9),.01)
            for a in(-1,1):box(x+a,2.75+b,0,.07,.24,.4,WOOD(.7),.01)
        for i,xx in enumerate((2.3,2.9,3.5,4.1)):P('wooden_bowl_02',xx,2.55+.35*(i%2),.79,s=1.3)
        P('tea_set_01',3.2,2.8,.79,s=.8);P('brass_pot_01',3.75,2.95,.79,s=.8)
    P('barrel_stove',9.4,3.1,0,s=1.2);cyl(9.4,3.3,1.0,.08,2.2,IRON,12);light(9.4,2.55,.45,20,(1,.42,.14),.1,0);ember(9.4,2.72,.36,.2,.03,.6)
    P('chinese_armchair',10.5,2.9,0,r=-35,h=1.1);P('chinese_stool',8.5,2.7,0,s=.75);P('chinese_stool',10.0,2.25,0,s=.7,r=20);P('throw_pillows_01#0',9.0,2.35,0,s=.8);P('small_wooden_table_01',11.1,3.35,0);P('tea_set_01#0,1,2',11.1,3.35,.53,s=.9)
    P('chinese_screen_panels',1.25,3.35,0,h=1.8,r=12)
    for i,x in enumerate((1.9,3.4,8.9,10.6)):
        panel(x,3.72,1.5,.5,1.1,fabric([RED,BLUE,GREEN,OCH][i],CREAM,3,90))
    for i in range(23):
        x=.9+i*.46;z=2.72-.22*abs(math.sin(i*.46*math.pi/3.4));ob('tri',[(-.12,0,0),(.12,0,0),(0,0,-.24)],[(0,2,1)],flat([RED,OCH,BLUE,GREEN][i%4])).location=(x,2.4,FL+z)
    lamp(3.2,2.4,2.15,p=75);lamp(7.6,2.3,2.2,p=75);lamp(10.9,3.4,.53,'table',26) if 0 else None;lamp(5.3,3.45,1.23,'candle',14)
    META['work']=[[7.0,2.0,180]];META['seats']=[[2.3,1.95,180],[2.9,1.95,180],[3.5,1.95,180],[4.1,1.95,180],[2.6,3.3,0],[3.8,3.3,0],[8.5,2.5,200],[10.0,2.1,160],[10.5,2.6,140]];return w
@room
def bunk():
    w=8;cave(w,2.1,tint=(1.4,1.15,.9));c=CLAY(1.05)
    box(3.9,3.05,0,5.4,1.75,.52,c,.06);box(3.9,2.18,.46,5.4,.1,.08,OLD(),.01)
    for x in(2.2,5.4):cyl(x,2.17,.2,.13,.06,flat((.01,.007,.006)),16,rx=90);ember(x,2.12,.12,.16,.03,.4);light(x,1.95,.2,6,(1,.42,.14),.08,0)
    cols=[(RED,CREAM),(BLUE,CREAM),(GREEN,OCH),(OCH,RED)]
    for i in range(4):bed(1.95+i*1.3,3.0,0,*cols[i],seed=i*5,w=1.0,d=1.6,z=.56,frame=False)
    P('treasure_chest',7.05,3.2,0,s=.8,r=-8);P('small_wooden_table_01',.85,3.45,0,s=.7);lamp(.85,3.4,.38,'table',20);P('wooden_bucket_01',7.1,2.55,0,s=.8)
    box(3.9,3.8,1.9,5.6,.05,.05,OLD(.8),.01)
    for i in range(6):cloth(1.6+i*.95,3.74,1.35,.5,.62,fabric([BLUE,CREAM,RED,GREEN,OCH,(.2,.15,.12)][i],None,6),i,.05,.03,10,12).rotation_euler=(math.radians(90),0,0)
    P('throw_pillows_01#1',5.0,3.65,.58,s=.7)
    lamp(3.9,2.0,2.2,p=62)
    META['beds']=[[1.95+i*1.3,3.0,.62] for i in range(4)];META['work']=[];return w
@room
def cell():
    w=4;cave(w,7.7,tint=(1.4,1.18,.95));bed(1.4,3.1,0,BLUE,CREAM,1,w=1.05,d=1.7);P('small_wooden_table_01',2.7,3.4,0,s=.85);lamp(2.6,3.4,.45,'table',34);P('book_encyclopedia_set_01',2.95,3.45,.45,w=.35);P('chinese_stool',3.05,2.7,0,s=.6);rug(1.9,1.75,1.7,.9,RED,OCH,2)
    shelf(2.75,3.75,1.45,1.0);P('ceramic_vase_03',2.5,3.72,1.5,h=.3);P('horse_statue_01',2.9,3.72,1.5,h=.22);scroll(1.4,1.35,.7,.9,imgmat('img/scr_a.png','sa'))
    META['beds']=[[1.4,3.1,.5]];META['work']=[];return w
@room
def well():
    w=8;cave(w,3.7,'worn_rock_natural_01',.4,(1.0,1.0,.98),'dry_ground_rocks',(.7,.72,.72));st=texmat('clay_block_wall',.7,(1.0,1.0,1.0))
    lathe(3.0,2.75,0,[(1.0,0),(1.0,.62),(1.02,.68),(.98,.72),(.78,.72),(.76,.66),(.76,.1)],st,28);cyl(3.0,2.75,.3,.77,.02,flat((.02,.14,.17),.05),28)
    for x in(1.85,4.15):box(x,2.75,0,.16,.16,1.75,OLD(.9),.02)
    cyl(3.0,2.75,1.62,.13,2.5,OLD(1.1),16,ry=90)
    for i in range(16):cyl(2.62+i*.05,2.75,1.62,.15,.04,flat((.42,.30,.16)),14,ry=90)
    cyl(3.0,2.62,.95,.012,.68,flat((.42,.30,.16)),6);P('wooden_bucket_01',3.0,2.62,.55,s=.75);cyl(4.35,2.75,1.62,.02,.35,IRON,8,ry=90);cyl(4.5,2.75,1.45,.02,.34,IRON,8)
    # 石槽
    box(6.0,3.2,0,2.5,.9,.6,st,.04);box(6.0,3.2,.55,2.2,.62,.06,flat((.015,.12,.15),.05),0)
    P('wooden_bucket_01',4.75,2.45,0);P('wooden_bucket_01',5.2,2.3,0,r=50,s=.9);P('wooden_bucket_02',6.9,2.35,0,s=.8);P('ceramic_vase_01',7.2,3.2,0,h=.8);P('namaqualand_boulder_02',.7,3.4,0,w=1.0);P('rock_07',1.3,2.4,0,s=1.5);P('metal_jug',5.3,2.95,.6)
    for x,y in((.85,2.7),(7.3,2.6),(5.5,3.7)):P('fern_02#0',x,y,0,w=.7)
    lamp(3.0,2.1,2.35,p=48);light(6.1,2.9,1.2,16,(.35,.8,1),.4,0)
    META['work']=[[4.55,2.2,150],[2.2,1.75,180]];META['water']=[[3.0,2.75,.72,.36],[6.0,3.2,.62,1.1]];return w
@room
def cistern():
    w=8;cave(w,5.9,'worn_rock_natural_01',.4,(.95,1.0,1.02),'dry_ground_rocks',(.7,.74,.76));st=texmat('clay_block_wall',.7,(1,1,1))
    box(4,2.15,0,6.6,.28,.85,st,.04);box(.75,3.0,0,.25,1.9,.85,st,.04);box(7.25,3.0,0,.25,1.9,.85,st,.04);box(4,3.05,0,6.4,1.6,.1,flat((.02,.16,.2),.1),0)
    for x in(2.3,5.7):cyl(x,3.2,0,.28,3.0,st,18,bev=.03);box(x,3.2,2.45,.8,.8,.16,st,.03)
    P('modular_industrial_pipes_01#0',7.0,3.6,.9,h=1.2);P('wooden_bucket_01',1.1,2.15,.85,s=.7);P('metal_jug',6.9,2.15,.85)
    lamp(4,2.0,2.25,p=50);light(4,3.1,.75,26,(.3,.8,1),.5,0);META['pool']=[.9,7.1,2.3,3.85];META['work']=[];return w
def mushroom(x,y,z,s,seed=0,c=(.62,.50,.36),glow=0):
    r=random.Random(seed);cyl(x,y,z,.03*s,.11*s,flat((.75,.68,.55)),8,r2=.022*s);lathe(x,y,z+.09*s,[(.012*s,.0),(.09*s,.0),(.085*s,.03*s),(.05*s,.062*s),(0,.072*s)],flat(c,.7,emit=glow),10)
@room
def mush():
    w=8;cave(w,6.6,'excavated_soil_wall',.4,(.95,.92,.9),'brown_mud_dry',(.7,.62,.55));r=random.Random(3)
    for x in(2.1,5.7):
        for k in range(3):
            z=.25+k*.62;box(x,3.2,z,2.5,.7,.05,OLD(.8),.01);box(x,3.2,z+.05,2.35,.6,.10,texmat('brown_mud_dry',1.5,(.45,.36,.3)),.03)
            for i in range(15):mushroom(x-1.1+i*.157+r.uniform(-.03,.03),2.95+r.random()*.4,z+.14,r.uniform(.9,1.9),i,[(.62,.50,.36),(.70,.62,.5),(.42,.22,.12)][k])
        for a in(-1.25,1.25):
            for b in(-.33,.33):box(x+a,3.2+b,0,.07,.07,2.0,OLD(.7),.01)
    for i in range(5):cyl(3.95+(i%3)*.24-.1*(i//3)*1,3.4,.12+.2*(i//3),.11,.9,texmat('weathered_planks',1.5,(.6,.45,.35)),12,rx=90)
    for i in range(9):mushroom(3.8+r.random()*.7,2.92,.12+r.random()*.3,1.2,i,(.25,.62,.58),.7)
    P('watering_can_metal_01',4.0,2.35,0,r=70,s=1.2);P('wicker_basket_01',7.2,2.6,0,s=1.5);P('planter_pot_clay',.85,2.8,0,s=1.3)
    for i in range(4):mushroom(7.1+i*.08,2.6,.1,1.2,i)
    lamp(3.9,2.2,2.25,p=40);light(4.0,2.7,.55,10,(.3,1,.85),.2,0);light(6.8,2.3,2.0,9,(.4,.6,1),.4,0);META['work']=[[2.1,2.35,180],[5.7,2.35,180]];return w
def plant(x,y,z,s,seed,c=(.10,.30,.07)):
    r=random.Random(seed)
    for i in range(7):
        a=i*2.4+r.random();L=s*r.uniform(.6,1);V=[];F=[]
        for k in range(5):
            t=k/4;wd=.09*s*math.sin(math.pi*min(.97,t*.85+.12));rr=L*t*.8;zz=L*(t*1.1-t*t*.6);V+= [(math.cos(a)*rr-math.sin(a)*wd,math.sin(a)*rr+math.cos(a)*wd,zz),(math.cos(a)*rr+math.sin(a)*wd,math.sin(a)*rr-math.cos(a)*wd,zz)]
            if k:F.append((2*k-2,2*k-1,2*k+1,2*k))
        q=r.uniform(.8,1.3);o=ob('leaf',V,F,flat(tuple(round(v*q,2) for v in c),.7));o.location=(x,y,FL+z)
@room
def garden():
    w=8;cave(w,8.8,'clay_plaster',.45,(1.4,1.25,1.0),'brown_mud_dry',(.8,.7,.6))
    for x in(1.95,4.0,6.05):
        box(x,3.0,0,1.8,1.3,.5,WOOD(.95),.02);box(x,3.0,.46,1.68,1.18,.06,texmat('brown_mud_dry',1.4,(.42,.33,.27)),.02)
    r=random.Random(5)
    for k,x in enumerate((1.95,4.0,6.05)):
        for i in range(5):
            for j in range(3):
                c=[(.10,.32,.07),(.20,.36,.06),(.07,.28,.12)][k];plant(x-.68+i*.34,2.6+j*.38,.52,r.uniform(.3,.42)*(1.5 if k==1 else 1),i*7+j+k*31,c)
                if k==2 and (i+j)%2:blob(x-.68+i*.34,2.55+j*.38,.62,.05,.05,.05,flat((.6,.07,.03)),i,.05,2,False)
    for x in(1.95,4.0,6.05):
        box(x,3.0,2.02,1.5,.22,.08,IRON,.02);box(x,3.0,1.99,1.35,.14,.03,flat((1,.80,.55),emit=5),0);light(x,2.9,1.9,34,(1,.80,.62),.3,0);cyl(x,3.0,2.1,.01,.9,IRON,6)
    P('watering_can_metal_01',3.0,2.2,0,r=60,s=1.3);P('rusted_spade_01',7.35,3.2,.0,ry=8);P('wooden_bucket_01',7.2,2.5,0,s=.9);P('wicker_basket_02',.75,2.6,0,s=1.2);P('seeding_tray_01',.8,3.3,0,s=1.6)
    META['work']=[[2.0,2.05,180],[5.0,2.05,180]];return w
@room
def bellows():
    w=8;cave(w,9.2,tint=(1.15,1.1,1.0));
    # 大木风箱
    for x,s in((2.4,1),(5.0,1)):
        box(x,3.0,.25,1.9,1.1,1.05,WOOD(1.0),.03)
        for a in(-.8,.8):box(x+a,3.0,0,.14,1.15,.26,OLD(.7),.01)
        for a in(-.94,0,.94):box(x+a,2.44,.25,.09,.03,1.05,IRON,.005)
        cyl(x-.35,2.2,.8,.03,.55,OLD(1.2),10,rx=90);cyl(x-.35,1.95,.8,.035,.6,OLD(1.2),10,ry=90)
        cyl(x,3.0,1.3,.17,1.75,texmat('patterned_clay_plaster',1.4,(.8,.55,.42)),16);lathe(x,3.0,1.3,[(.24,0),(.24,.1),(.17,.14)],IRON)
    cyl(3.7,3.0,2.62,.16,3.9,texmat('patterned_clay_plaster',1.4,(.8,.55,.42)),16,ry=90)
    P('modular_industrial_pipes_01#0',7.0,3.55,0,h=2.0);P('modular_industrial_pipes_01#2',6.6,3.6,.4,h=1.2);P('wooden_crate_01',.95,3.3,0,s=1.0);P('wooden_stool_01',6.7,2.4,0);P('cross_pein_hammer',.95,3.25,.36,rx=90);P('wooden_broom#0',7.4,2.8,0)
    lamp(3.7,2.05,2.2,p=62);META['fan']=[[2.4,3.0],[5.0,3.0]];META['work']=[[2.0,1.75,180],[4.65,1.75,180]];return w
@room
def furnace():
    w=4;cave(w,10.3,tint=(1.15,.92,.72));c=CLAY(.8)
    lathe(2.0,3.0,0,[(.95,0),(.98,.5),(.85,1.1),(.55,1.6),(.32,1.9),(.28,3.1)],c,26)
    cyl(2.0,2.07,.42,.30,.12,flat((.012,.006,.004)),20,rx=90);lathe(2.0,2.05,.42,[(.3,-.05),(.38,-.05),(.38,.05),(.3,.05)],IRON).rotation_euler=(math.radians(90),0,0);ember(2.0,1.99,.22,.36,.05,1.5);light(2.0,1.75,.45,46,(1,.45,.16),.14,0)
    for i in range(16):blob(3.15+math.sin(i*2.1)*.28,2.75+math.cos(i*1.7)*.3,.0+.09*(i%4),.13,.12,.1,flat((.018,.017,.018),.6),i,.3,2,False)
    P('rusted_spade_01',3.35,3.45,0,ry=-10);P('wooden_bucket_01',.75,2.65,0,s=.9);woodpile(.75,3.35);lamp(3.1,3.3,1.8,'candle',9);shelf(3.1,3.7,1.75,.7);META['work']=[[2.0,1.45,180]];return w
@room
def store():
    w=8;cave(w,11.1,tint=(1.25,1.05,.82))
    P('wooden_barrels_01#0',1.0,3.3,0) if 0 else None
    P('wine_barrel_01',1.05,3.3,0);P('wine_barrel_01',1.85,3.4,0,r=60);P('Barrel_01',1.4,2.6,0,s=.95);P('wine_barrel_01',1.45,3.4,.87,r=20,s=.9)
    P('old_military_crate#0',3.2,3.4,0,w=1.0) if 0 else None
    P('wooden_crate_01',3.1,3.4,0,s=1.25);P('wooden_crate_01',3.2,3.42,.44,s=1.1,r=5);P('wooden_crate_01',3.05,3.4,.83,s=.9,r=-6);P('wooden_military_crate',4.4,3.4,0,r=4);P('wooden_military_crate',4.4,3.42,.46,r=-3,s=.95);P('wooden_crate_02',5.35,3.1,0,s=.9)
    for i in range(3):sack(5.95+i*.48,3.35,0,1,seed=i)
    for i in range(2):sack(6.2+i*.5,2.8,0,.85,(.5,.42,.28),seed=i+4)
    sack(6.45,3.3,.62,1,seed=9,lie=True);sack(3.75,2.5,0,.9,seed=12,lie=True);P('ceramic_vase_01',7.35,2.55,0,h=.8);P('wicker_basket_02',2.35,2.55,0,s=1.4);P('ceramic_pot',4.6,2.55,0,s=.8);P('hand_truck',7.2,3.55,0,s=.95)
    shelf(3.7,3.78,1.75,2.6);shelf(6.2,3.78,1.75,1.9)
    for i in range(6):P(['ceramic_vase_01','ceramic_vase_04','metal_jug','wooden_crate_01','ceramic_vase_02','jug_01'][i],2.6+i*.42,3.75,1.8,h=[.4,.33,.3,.25,.36,.22][i])
    for i in range(4):P(['ceramic_vase_02','ceramic_vase_01','brass_pot_01','ceramic_vase_04'][i],5.5+i*.42,3.75,1.8,h=.33)
    lamp(3.9,2.1,2.2,p=62);META['work']=[[4.0,2.1,180]];return w
@room
def shop():
    w=8;cave(w,12.6,tint=(1.2,1.05,.85))
    box(2.6,3.15,.82,2.9,.8,.09,OLD(1.05),.02)
    for a in(-1.3,1.3):box(2.6+a,3.15,0,.14,.7,.82,OLD(.75),.01)
    box(2.6,3.15,.2,2.6,.6,.05,OLD(.8),.01);t=.91
    P('bench_vice_01',1.55,2.95,t);P('hand_plane_no4',2.2,3.0,t,r=20);P('handsaw_wood',2.95,3.05,t,r=70,rx=0);P('wooden_hammer_01',3.3,2.95,t,rx=90,r=30);P('cross_pein_hammer',2.55,2.95,t,rx=90,r=-40);P('wooden_crate_02',2.0,3.15,.25,s=.5,r=90)
    panel(2.6,3.84,1.35,2.6,1.0,OLD(.7))
    for i,(n,s) in enumerate([('wooden_axe',1),('hatchet',1.2),('sledgehammer_01',.8),('picke_dirty_01',.7),('handsaw_wood',1),('rusted_spade_01',.75)]):P(n,1.6+i*.4,3.76,1.45,s=s,rx=(90 if n=='handsaw_wood' else 0))
    P('old_drill_press',4.75,3.3,.45,s=1.0);box(4.75,3.3,0,.7,.7,.45,OLD(.8),.02)
    cyl(5.85,2.75,0,.27,.5,OLD(.6),14);box(5.85,2.75,.5,.5,.2,.18,IRON,.03);cyl(6.18,2.75,.62,.07,.25,IRON,10,ry=90,r2=.02);P('sledgehammer_01',6.3,2.5,0,s=.9,ry=14)
    lathe(7.0,3.2,0,[(.5,0),(.5,.7),(.42,.72),(.3,.6),(0,.58)],CLAY(.7),18);ember(7.0,3.0,.62,.4,.16,.9);light(7.0,2.7,.95,18,(1,.42,.14),.1,0);P('wooden_bucket_01',6.35,3.45,0);P('wooden_crate_01',.75,3.4,0,s=.8,r=90)
    lamp(3.0,2.2,2.2,p=66);META['work']=[[2.3,2.25,180],[5.7,2.1,180]];return w
@room
def clinic():
    w=8;cave(w,13.4,'clay_plaster',.45,(1.65,1.55,1.38),val=1.1)
    bed(1.6,3.05,0,CREAM,(.45,.55,.5),2,w=1.0,d=1.75,z=.55);bed(3.3,3.05,0,CREAM,(.45,.55,.5),6,w=1.0,d=1.75,z=.55)
    cloth(2.45,3.0,.9,1.6,1.3,fabric((.6,.56,.46),(.52,.48,.38),3),3,.08,.02,16,14).rotation_euler=(math.radians(90),0,math.radians(90))
    # 药柜
    cb=WOOD(.8);box(5.0,3.55,0,1.7,.5,1.95,cb,.02)
    for i in range(6):
        for j in range(6):box(4.32+i*.272,3.29,.22+j*.27,.24,.03,.235,WOOD(1.25),.008);cyl(4.32+i*.272,3.26,.33+j*.27,.018,.03,flat((.55,.38,.12)),8,rx=90)
    P('ceramic_vase_04',4.6,3.5,1.95,h=.3);P('ceramic_vase_03',5.0,3.5,1.95,h=.34);P('ceramic_vase_02',5.4,3.5,1.95,h=.3)
    P('wooden_table_02',6.6,2.95,0);P('vintage_microscope',6.3,2.85,.8,r=200,s=.9);P('medical_box',6.75,3.05,.8,s=.8);P('ceramic_vase_04',7.05,2.8,.8,h=.2);P('chinese_stool',7.3,2.4,0,s=.65);P('brass_pot_02',5.9,2.45,0,s=.9)
    scroll(6.75,1.45,.75,1.05,imgmat('img/scr_med.png','sm'))
    for i in range(6):blob(1.2+i*.42,3.6,1.95-.08*(i%2),.06,.05,.2,flat([(.25,.30,.10),(.40,.28,.12)][i%2]),i,.3,2,False)
    box(2.3,3.6,2.2,2.6,.04,.04,OLD(.8),.005)
    lamp(3.0,2.1,2.25,p=60,);lamp(6.95,3.1,.8,'table',26);META['beds']=[[1.6,3.05,.6],[3.3,3.05,.6]];META['work']=[[6.3,2.15,180],[4.4,2.3,120]];return w
@room
def study():
    w=8;cave(w,14.9,tint=(1.2,1.12,.95));P('wooden_bookshelf_worn',1.35,3.5,0);P('wooden_bookshelf_worn',2.75,3.52,0,s=1.0)
    for x in(1.35,2.75):
        for k in range(4):P('book_encyclopedia_set_01',x-.25+.1*k,3.35,.18+k*.47,w=.7,r=0);P('book_encyclopedia_set_01#0,1,2,3',x+.35,3.35,.18+k*.47,s=.9)
    box(5.1,3.0,.78,2.1,1.0,.06,WOOD(1.1),.015,rx=0)
    for a in(-.9,.9):box(5.1+a,3.0,0,.1,.85,.78,WOOD(.8),.01)
    o=panel(5.1,2.62,.86,1.5,.75,imgmat('img/scr_map.png','mp'));o.rotation_euler=(math.radians(-78),0,math.radians(4))
    P('brass_candleholders#1',5.95,3.2,.84,h=.32);P('office_notepads#0,1,2',4.3,2.75,.845,s=.7);P('WoodenChair_01',5.1,2.2,0,h=1.05,r=170) if 0 else P('SchoolChair_01',6.3,2.5,0,r=-120)
    scroll(5.0,1.35,1.9,1.25,imgmat('img/scr_map.png','mp'));P('vintage_grandfather_clock_01',7.0,3.55,0,s=.95);P('wooden_ladder#0',3.7,3.45,0,h=1.8);rug(5.0,2.0,2.4,.9,GREEN,OCH,3)
    lamp(4.0,2.1,2.25,p=58);lamp(5.6,2.95,.84,'table',30);META['work']=[[4.8,2.15,180],[2.0,2.7,180]];return w
@room
def mural():
    w=8;cave(w,16.2,'clay_plaster',.5,(1.45,1.3,1.1),rough=.45)
    # 壁面留给运行时贴画：画幅区域 x1.3..6.7
    # 天井藻井与边框
    b=flat((.10,.26,.24));g=flat((.60,.40,.13));rd=flat((.40,.09,.05))
    for z,h,m in((2.30,.10,rd),(2.24,.06,g),(.62,.06,g),(.52,.10,b)):box(4,3.72,z,5.9,.08,h,m,.005)
    for x in(1.1,6.9):
        for q,m in((0,rd),(.12,g),(.19,b)):box(x+(q if x<4 else -q),3.74,.52,.1 if m!=g else .05,.08,1.88,m,.005)
    # 脚手架
    for x in(1.0,2.6):box(x,2.95,0,.08,.08,1.05,OLD(),.01);box(x,3.4,0,.08,.08,1.05,OLD(),.01)
    P('small_wooden_table_01',6.6,2.75,0);cols=[(.05,.22,.40),(.10,.42,.34),(.55,.10,.05),(.70,.46,.12),(.8,.74,.6)]
    for i,c in enumerate(cols):
        x=6.27+i*.165;lathe(x,2.72,.53,[(0,0),(.05,.01),(.07,.06),(.06,.06),(0,.045)],flat((.5,.42,.33)),10);cyl(x,2.72,.57,.055,.012,flat(c),10)
    P('wooden_bucket_01',5.6,2.6,0,s=.8);P('ceramic_pot',1.7,2.7,0,s=.7);P('wooden_stool_01',4.6,2.6,0,s=1);rug(4.0,2.1,2.0,.7,OCH,BLUE,5);P('wooden_ladder#1',7.25,3.3,0,h=1.7)
    for x in(3.4,5.9):lathe(x,2.75,0,[(0,0),(.07,0),(.05,.03),(.03,.3),(.09,.34),(.08,.35),(0,.35)],flat((.45,.30,.12)),12);light(x,2.65,.5,14)
    lamp(4.0,2.3,2.35,p=60);META['mural']=[1.45,6.55,.68,2.24,3.70];META['work']=[[3.0,3.0,180],[5.2,3.0,180]];return w
@room
def guard():
    w=4;cave(w,17.5,'rough_plaster_broken',.45,(1.0,.88,.75))
    for j in range(3):
        for i in range(4-j%2):sack(.75+i*.62+(j%2)*.3,2.35,j*.27,1,(.45,.36,.23),i+j*5,True)
    box(3.0,3.55,.0,1.2,.3,.12,OLD(),.01);box(3.0,3.7,1.0,1.2,.08,.1,OLD(),.01)
    for i in range(4):
        x=2.6+i*.27;cyl(x,3.6,.1,.018,.9,IRON,8);box(x,3.6,.12,.05,.07,.45,WOOD(.6),.01)
    lathe(1.2,3.3,1.55,[(.30,0),(.27,.1),(.2,.34),(.1,.44),(0,.46)],flat((.42,.28,.10),.4),20);cyl(1.2,3.3,2.0,.012,1.0,flat((.3,.2,.1)),6);cyl(1.2,3.3,1.3,.03,.3,flat((.3,.2,.1)),6);P('wooden_military_crate',1.2,3.35,0,s=.85);P('wooden_stool_01',3.3,2.75,0)
    lamp(2.4,2.7,2.1,p=44);META['work']=[[2.9,1.9,180]];return w
@room
def relic():
    w=4;cave(w,18.1,'worn_rock_natural_01',.4,(.85,.92,1.0),'dry_ground_rocks',(.7,.75,.8));st=texmat('clay_block_wall',.8,(.95,.95,.98))
    cyl(2,2.95,0,.85,.16,st,28,bev=.02);cyl(2,2.95,.16,.62,.16,st,28,bev=.02);cyl(2,2.95,.32,.28,.6,st,16,r2=.24);cyl(2,2.95,.92,.36,.08,st,20,bev=.015)
    for i in range(7):
        a=math.pi*(1.08+i*.14);x=2+math.cos(a)*.98;y=2.95+math.sin(a)*.9;cyl(x,y,0,.03,.1+.05*(i%3),flat((.8,.72,.55)),8);META.setdefault('lamps',[]).append([round(x,2),round(FL+.18+.05*(i%3),2),round(-y,2),.5])
    for x in(1.2,2.8):light(x,2.1,.35,9,(1,.62,.3),.2,0)
    light(2,2.7,1.5,16,(.45,.85,1),.25,0);P('brass_pot_02',.8,2.9,0);P('horse_statue_01',3.3,3.3,0,h=.5,r=-30);META['relic']=[2,2.95,1.0];META['work']=[[2.0,1.7,180]];return w
@room
def tomb():
    w=8;cave(w,19.4,'worn_rock_natural_01',.42,(.95,.95,1.0),'dirt_floor',(.65,.64,.66));st=texmat('clay_block_wall',.7,(.9,.9,.95))
    for i in range(4):
        x=1.45+i*1.7;box(x,3.45,0,1.35,.9,.5,st,.03);box(x,3.4,.5,1.45,1.0,.1,st,.03);lathe(x,3.35,.6,[(0,0),(.14,.02),(.17,.15),(.11,.27),(.07,.3),(.08,.33),(0,.34)],flat([(.35,.2,.12),(.12,.2,.25),(.4,.32,.2),(.2,.25,.2)][i],.5),14)
        for a in(-.42,.42):cyl(x+a,3.1,.6,.03,.1,flat((.8,.72,.55)),8);light(x+a,3.0,.8,3.5)
        panel(x,3.75,1.1,.55,.95,flat((.32,.27,.2)));panel(x,3.74,1.18,.42,.78,flat((.6,.5,.35)))
    P('brass_diya_lantern',4.0,2.4,0,h=.34);P('wooden_stool_02',5.4,2.4,0,s=1.2);light(4,2.0,1.9,18,(.5,.7,1),.5,0);lamp(4,2.35,2.2,p=30);META['work']=[[4.0,2.1,180]];META['graves']=[[1.45+i*1.7,.92] for i in range(4)];return w
@room
def school():
    w=8;cave(w,20.7,tint=(1.4,1.25,1.0));P('standing_chalkboard_01',1.6,3.2,0,r=15,s=1.15)
    for i in range(3):P('SchoolDesk_01',3.3+i*1.35,2.95,0,r=0);P('SchoolChair_01',3.3+i*1.35,3.45,0,r=180) if 0 else P('wooden_stool_01',3.3+i*1.35,2.35,0,s=.9)
    P('painted_wooden_shelves',7.2,3.5,0,s=1.1);P('book_encyclopedia_set_01',7.2,3.45,.95,w=.45);P('book_encyclopedia_set_01',7.2,3.45,.5,w=.42);P('horse_statue_01',7.2,3.4,1.24,h=.25)
    for i in range(5):panel(3.2+i*.75,3.76,1.45+.06*(i%2),.5,.6,imgmat('img/scr_kid%d.png'%(i%3),'k%d'%(i%3)))
    lamp(4.2,2.1,2.25,p=66);P('office_notepads#0,1',4.65,2.8,.8,s=.5);META['work']=[[2.3,2.3,200]];META['seats']=[[3.3+i*1.35,2.3,180] for i in range(3)];return w
@room
def radio():
    w=4;cave(w,21.9,tint=(1.1,1.08,1.0));P('wooden_table_02',2.0,3.1,0,s=1.1);P('vintage_radio_transceiver',1.9,3.1,.88,maxt=5000);P('SchoolChair_01',2.0,2.35,0,r=180);P('portable_generator',3.15,2.95,0,s=.85,r=-20);P('office_notepads#0,1',2.45,2.85,.88,s=.6)
    for i in range(3):cyl(1.2+i*.12,3.7,1.7,.012,1.6,flat((.04,.04,.04)),6)
    scroll(2.9,1.4,.9,.9,imgmat('img/scr_map.png','mp'));lamp(1.5,3.15,.88,'table',30);lamp(2.7,2.4,2.2,p=30);light(2.1,2.75,1.1,3,(1,.75,.3),.05,0);META['work']=[[2.0,2.0,180]];return w
@room
def goat():
    w=8;cave(w,23.1,tint=(1.25,1.05,.8),floor='dry_ground_rocks',ftint=(1.0,.82,.55))
    for x in(1.2,2.9,4.6,6.3):box(x,2.5,0,.1,.1,1.0,OLD(),.01)
    for z in(.35,.72):box(3.75,2.5,z,5.2,.06,.1,OLD(1.1),.01)
    r=random.Random(2)
    for q in((1.5,3.3,.55),(6.0,3.5,.45)):
        blob(q[0],q[1],0,.7,.5,q[2],STRAW,3,.2)
        for i in range(120):
            a=r.random()*6.28;s=r.random()**.5;cyl(q[0]+math.cos(a)*.7*s,q[1]+math.sin(a)*.5*s,q[2]*(1-s*s)*.9+.03,.008,.35,flat((.75,.55,.24)),3,rx=r.uniform(60,120),rz=r.random()*360)
    box(3.7,3.4,.15,1.6,.45,.3,OLD(.8),.02);box(3.7,3.4,.4,1.45,.3,.04,STRAW,0);P('wooden_bucket_01',6.9,2.8,0);P('wooden_broom#0',7.35,3.2,0);sack(5.1,3.5,0,1,seed=3);P('hand_truck',.8,3.5,0,s=.8)
    lamp(4.2,2.2,2.2,p=60);META['pen']=[1.6,6.4,2.75,3.3];META['work']=[[4.0,2.05,180]];return w
@room
def gate():
    w=8;cave(w,24.8,'rough_plaster_broken',.45,(1.1,.92,.72),'sand_03',(.9,.75,.55))
    for x in(1.2,):
        P('Shelf_01',1.4,3.6,0,h=1.8)
        for k in range(3):P(['wicker_basket_01','wooden_bucket_02','wooden_crate_01'][k],1.4,3.55,.1+k*.5,w=.6)
    for i in range(5):cloth(3.0+i*.48,3.72,1.25,.42,.85,fabric([(.35,.25,.15),BLUE,(.4,.3,.18),RED,GREEN][i],None,7),i,.05,.04,9,12).rotation_euler=(math.radians(90),0,0)
    box(4.0,3.8,1.72,2.7,.07,.08,OLD(.8),.01);P('painted_wooden_bench',4.0,3.2,0,s=.9) if 0 else None
    box(4.0,3.35,.38,2.3,.36,.06,OLD(),.01)
    for a in(-1,1):box(4.0+a,3.35,0,.07,.3,.38,OLD(.8),.01)
    P('hand_truck',6.0,3.5,0);P('wooden_military_crate',6.9,3.3,0,s=.95);P('wooden_lantern_01',6.9,3.25,.44,s=.8);light(6.9,3.05,.75,16);P('picke_dirty_01',2.3,3.65,0,ry=6);P('rusted_spade_01',2.55,3.68,0,ry=-4)
    blob(7.3,2.6,0,.75,.6,.22,texmat('sand_03',.8,(1,.85,.62)),4,.1);blob(.8,2.8,0,.6,.5,.18,texmat('sand_03',.8,(1,.85,.62)),7,.1);sack(5.3,2.6,0,1,seed=1,lie=True);sack(5.9,2.55,0,.95,seed=2,lie=True)
    lamp(3.7,2.1,2.25,p=64);META['work']=[[4.6,2.3,180],[3.2,2.3,180]];return w
@room
def bare():
    w=4;cave(w,25.5,'excavated_soil_wall',.42,(1.0,.88,.72),'dirt_floor',(.8,.7,.55),rough=1.3);P('rock_07',.8,3.1,0,s=1.8);P('namaqualand_boulder_02',3.2,3.4,0,w=.8);P('rock_07',2.7,3.0,0,s=1.2,r=80);lamp(2,2.6,2.2,p=36);META['work']=[];return w
@room
def bare2():
    w=4;cave(w,29.9,'excavated_soil_wall',.42,(1.0,.88,.72),'dirt_floor',(.8,.7,.55),rough=1.3);P('picke_dirty_01',.75,3.5,0,ry=12);P('wooden_crate_01',3.1,3.4,0);P('wicker_basket_01',2.6,3.0,0,s=1.3);
    for x in(.62,3.38):box(x,2.4,0,.16,.16,2.6,OLD(.9),.02)
    box(2,2.4,2.42,3.0,.18,.18,OLD(.9),.02);lamp(2,2.35,2.05,p=36);META['work']=[];return w
@room
def shaft():
    w=4;h=RH;n=40;V=[];F=[];M=24
    light_fill(w)
    # 竖井：背面内凹的竖筒
    for j in range(M+1):
        z=h*j/M
        for i in range(n+1):
            t=i/n;a=math.pi*(1-t);x=2+math.cos(a)*1.62;y=.0+math.sin(a)**.55*3.1;
            d=noise.noise(Vector((x*.9,y*.9,math.sin(z/h*2*math.pi)*.9+40)))*.16+noise.noise(Vector((x*2.8,y*2.8,math.cos(z/h*2*math.pi)*1.3+11)))*.06
            V.append((2+(x-2)*(1+d*.35),max(0,y+d) if 0<i<n else 0,z))
    for j in range(M):
        for i in range(n):a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    o=ob('sh',V,F,texmat('worn_rock_natural_01',.4,(1.2,1.0,.78)));
    for p in o.data.polygons:p.use_smooth=True
    if sum(p.normal.y for p in o.data.polygons)>0:o.data.flip_normals()
    global FL
    for s,(x0,x1) in enumerate(((.15,1.25),(2.75,3.85))):
        for i in range(5):box((x0+x1)/2,.55+i*.42,-.10,x1-x0,.40,.09,OLD(.85+.08*i),.01)
        for y in(.7,2.2):box((x0+x1)/2,y,-.24,x1-x0,.12,.14,OLD(.7),.01)
        xx=x1-.05 if s==0 else x0+.05
        for y in(.42,2.45):box(xx,y,0,.08,.08,.95,OLD(.9),.01)
        cyl(xx,1.43,.86,.02,2.0,flat((.5,.36,.18)),8,rx=90)
    for i in range(2):box(2,.62+i*.3,-.08,1.7,.28,.07,OLD(1.0),.01)
    for x in(1.72,2.28):cyl(x,1.85,-FL,.045,h,OLD(1.2),10)
    for i in range(12):cyl(2,1.82,-FL+.15+i*.3,.028,.6,OLD(1.3),8,ry=90)
    P('wooden_lantern_01',3.35,2.5,1.35,s=.9);box(3.35,2.75,1.85,.06,.6,.06,OLD(),.01);light(3.05,1.9,1.55,15);light(2,1.0,2.0,14);META['work']=[];return w
@room
def river():
    """最底层暗河：三格宽"""
    w=12;cave(w,31.3,'worn_rock_natural_01',.35,(.75,.95,1.05),'dry_ground_rocks',(.6,.75,.8),rough=1.6)
    for i,(x,y,s) in enumerate([(1.2,3.3,1.2),(10.9,3.4,1.3),(7.4,3.6,.9),(4.5,3.65,.8)]):P('namaqualand_boulder_02',x,y,-.1,w=s,r=i*70,tint=(.7,.95,1.05))
    r=random.Random(8)
    for i in range(16):
        x=1+i*.66+r.uniform(-.2,.2);y=r.uniform(3.0,3.7);h=r.uniform(.3,1.0);cyl(x,y,2.62-h+.25,.012,h,texmat('worn_rock_natural_01',.6,(.7,.9,1)),9,r2=.13*h+.04)
    for i in range(14):
        x=.9+r.random()*10.2;y=3.2+r.random()*.5;q=r.uniform(.12,.4);o=cyl(x,y,0,.05,q,flat((.15,.75,.85),.2,emit=.9),6,r2=.012);o.rotation_euler=(r.uniform(-.4,.4),r.uniform(-.4,.4),0)
    for x in(2,5,8,10.6):light(x,2.6,.7,24,(.25,.8,1),.4,0)
    light(6,2,2.3,24,(.5,.8,1),.5,0);META['pool']=[.3,11.7,1.95,3.9];META['work']=[[6,1.6,180]];return w

def dome():
    b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=.75
    l=bpy.data.lights.new('sun','SUN');l.energy=1.6;l.angle=.12;o=bpy.data.objects.new('sun',l);bpy.context.collection.objects.link(o);o.rotation_euler=(math.radians(50),math.radians(12),math.radians(-28))
@room
def house():
    """地面井房：12 米宽，井口在正中 x=6"""
    w=12;dome();c=texmat('rough_plaster_broken',.45,(1.25,1.08,.88),sat=.7);br=texmat('clay_block_wall',.7,(1.2,1.05,.88),sat=.7);sd=texmat('sand_03',.5,(1.1,.98,.8),sat=.8)
    # 井台与井口
    lathe(6,1.7,-FL,[(1.75,0),(1.7,.25),(1.55,.32),(1.15,.33),(1.12,.05)],br,30)
    # 井房：前面敞开
    box(3.55,2.7,-FL,.5,2.9,3.2,c,.08);box(8.45,2.7,-FL,.5,2.9,3.2,c,.08);box(6,4.0,-FL,5.4,.45,3.3,c,.08)
    for x in(3.65,8.35):box(x,1.25,-FL,.62,.5,3.0,br,.05)
    for i in range(9):cyl(3.2+i*.7,2.55,2.95,.085,3.3,OLD(.9),10,rx=90)
    for i in range(26):cyl(3.05+i*.236,2.5,3.05+.03*(i%2),.05,3.4,texmat('weathered_planks',1.6,(1.9,1.5,1.1)),6,rx=90)
    blob(6,2.6,3.05,3.15,1.7,.24,sd,3,.05,4)
    box(5.9,3.72,1.0,.9,.06,.9,flat((.03,.03,.04)),.01);box(5.9,3.7,1.42,.95,.06,.06,OLD(),.01);box(5.9,3.7,1.0,.06,.06,.9,OLD(),.01)
    # 辘轳架
    for x in(4.75,7.25):box(x,1.7,-.05,.16,.16,2.0,OLD(),.02)
    cyl(6,1.7,1.85,.11,2.8,OLD(1.1),14,ry=90)
    for i in range(10):cyl(5.8+i*.045,1.7,1.85,.135,.04,flat((.42,.30,.16)),12,ry=90)
    P('wooden_bucket_01',4.25,1.05,-.34,s=1.0);P('ceramic_vase_01',7.8,1.15,-.34,h=.8);P('wicker_basket_02',7.4,.95,-.34,s=1.3);P('wooden_crate_01',4.2,2.9,-.34,s=1.2)
    # 院墙残段
    for x,h,l in((1.1,1.1,2.0),(2.6,.7,1.1),(10.2,1.3,2.2),(11.6,.8,1.0)):box(x,3.0,-FL,l,.42,h,c,.09,ry=2)
    # 风杆与铃
    cyl(9.7,1.9,-FL,.07,5.2,OLD(1.0),10,r2=.045);box(9.7,1.9,4.55,1.3,.05,.06,OLD(),.01)
    for i,x in enumerate((9.2,9.7,10.25)):lathe(x,1.9,4.2,[(.09,0),(.08,.05),(.05,.18),(0,.2)],flat((.50,.34,.12)),12);cyl(x,1.9,4.38,.006,.2,flat((.2,.15,.1)),5)
    P('dead_quiver_trunk',1.5,1.9,-.34,h=3.4);P('namaqualand_boulder_02',.8,1.2,-.4,w=1.3);P('rock_07',11.2,1.2,-.34,s=2);blob(2.7,2.2,-.36,1.5,.8,.35,sd,2,.1);blob(9.0,3.2,-.36,1.6,.9,.55,sd,5,.1);blob(11.3,2.2,-.36,1.2,.9,.3,sd,8,.1)
    META['work']=[[8.2,1.2,180]];return w
@room
def door():
    """通道木门框：放在两室之间，正面朝 -y"""
    w=1;dome();o=OLD(1.0)
    for y in(.62,2.08):box(.5,y,-.02,.24,.16,2.05,o,.02)
    box(.5,1.35,2.0,.28,1.75,.18,o,.02);return w
@room
def sandgate():
    w=1;dome()
    for i in range(5):box(.5,.72+i*.3,0,.09,.29,1.95,WOOD(1.0),.01)
    for z in(.35,1.5):box(.5,1.32,z,.14,1.5,.12,IRON,.01)
    return w
