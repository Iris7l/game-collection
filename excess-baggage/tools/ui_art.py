import sys;sys.path.insert(0,'/home/claude/bag/tools')
from uilib import *
import cairocffi as C
GOLD=[(0,(38,22,10)),(.22,(98,60,26)),(.45,(164,112,48)),(.68,(222,170,86)),(.86,(252,224,150)),(1,(255,250,226))]
F='/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
import os
from PIL import ImageFont,ImageDraw
if not os.path.exists(F):F='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
def rr(c,x,y,w,h,r):
    c.new_sub_path();c.arc(x+w-r,y+r,r,-PI/2,0);c.arc(x+w-r,y+h-r,r,0,PI/2);c.arc(x+r,y+h-r,r,PI/2,PI);c.arc(x+r,y+r,r,PI,1.5*PI);c.close_path()
def notch(c,x,y,w,h,r): # 凹角（车票、铭牌）
    c.new_sub_path();c.arc_negative(x,y,r,PI/2,0);c.line_to(x+w-r,y);c.arc_negative(x+w,y,r,PI,PI/2);c.line_to(x+w,y+h-r);c.arc_negative(x+w,y+h,r,1.5*PI,PI);c.line_to(x+r,y+h);c.arc_negative(x,y+h,r,2*PI,1.5*PI);c.close_path()
def mask(w,h,f):s,c=surf(w,h);f(c);return arr(s)
def mix(b,ba,l,a):return over(b,ba,l,a)
def flat(w,h,rgb):return np.ones((h,w,3),'f4')*np.array(rgb,'f4')
def enamel(w,h,base,seed=1): # 搪瓷底：上亮下暗、微弱橘皮
    y=np.linspace(0,1,h)[:,None];n=noise(w,h,((6,.4),(60,.6)),seed);v=1.14-.36*y+.10*(n-.5);c=flat(w,h,base)*v[...,None];g=np.exp(-((y-.16)/.09)**2)*.16;return c+(255-c)*g[...,None]
def scroll(c,x,y,s,fx=1,fy=1): # 角花：两条卷草加三片叶
    c.save();c.translate(x,y);c.scale(s*fx,s*fy);c.set_line_width(.055);c.set_line_cap(1)
    for t in(0,1):
        c.save()
        if t:c.transform(C.Matrix(0,1,1,0,0,0))
        c.move_to(.12,.12);c.curve_to(.45,-.02,.8,.02,.95,.2);c.curve_to(1.02,.32,.86,.42,.76,.33);c.curve_to(.7,.26,.8,.2,.84,.25);c.stroke()
        for px,py,a,l in((.4,.07,.9,.2),(.62,.05,.7,.16)):
            c.save();c.translate(px,py);c.rotate(a);c.move_to(0,0);c.curve_to(l*.4,-.08,l*.8,-.05,l,0);c.curve_to(l*.7,.07,l*.3,.07,0,0);c.fill();c.restore()
        c.restore()
    c.arc(.2,.2,.075,0,7);c.fill();c.save();c.translate(.24,.24);c.rotate(PI/4);c.move_to(0,-.05);c.curve_to(.14,-.11,.24,-.04,.3,0);c.curve_to(.24,.04,.14,.11,0,.05);c.fill();c.restore();c.restore()
def corners(c,w,h,i,s):
    for a,b,fx,fy in((i,i,1,1),(w-i,i,-1,1),(i,h-i,1,-1),(w-i,h-i,-1,-1)):scroll(c,a,b,s,fx,fy)
# 1 深绿搪瓷面板 + 黄铜框（九宫格 300，切 70）
def panel(n,base,w=300,h=300):
    P=mask(w,h,lambda c:(rr(c,10,10,w-20,h-20,20),c.fill()));c,a=enamel(w,h,base,3),P
    A=mask(w,h,lambda c:(c.set_line_width(9),rr(c,14.5,14.5,w-29,h-29,16),c.stroke()));B=mask(w,h,lambda c:(c.set_line_width(2.4),rr(c,27,27,w-54,h-54,9),c.stroke(),corners(c,w,h,28,40)))
    ins=shadow(A,6,.7,3)*P*(1-A);c=c*(1-ins[...,None]*.8);b,m=relief([(A,1.3),(B,.45)],w,h,GOLD,4,3,wear=.35);s=shadow(P,7,.6,4)
    o,oa=flat(w,h,(4,10,9)),s*.9;o,oa=mix(o,oa,c,a);o,oa=mix(o,oa,b,m);save(n,o,oa)
panel('panel',(20,58,52));panel('panel_r',(116,30,30))
# 2 车票纸（九宫格，切 60）：底纹扭索、双线、凹角
def paper(n,w=320,h=320,tone=(246,234,208),line=(150,52,38),r=20):
    P=mask(w,h,lambda c:(notch(c,8,8,w-16,h-16,r),c.fill()));f=noise(w,h,((2,.35),(9,.3),(70,.35)),9);c=flat(w,h,tone)*(.93+.12*f)[...,None]
    s,x=surf(w,h);x.set_line_width(.8)
    for k in range(-8,40):
        x.move_to(0,k*12)
        for q in range(0,w+8,8):x.line_to(q,k*12+7*math.sin(q/ w*2*PI*4+k*.9))
        x.stroke()
    g=arr(s)*P;c=c*(1-g[...,None]*.07)
    L=mask(w,h,lambda c:(c.set_line_width(2.6),notch(c,17,17,w-34,h-34,r-2),c.stroke(),c.set_line_width(1),notch(c,23,23,w-46,h-46,r-4),c.stroke()));ed=1-cv2.GaussianBlur(P,(0,0),5);c=c*(1-np.clip(ed,0,.5)[...,None]*.5)
    c=c*(1-L[...,None]*.85)+flat(w,h,line)*L[...,None]*.85;s=shadow(P,6,.55,4);o,oa=mix(flat(w,h,(10,8,6)),s,c,P);save(n,o,oa)
paper('paper')
# 3 按钮：搪瓷铭牌 240x84，切 40
def btn(n,base,w=240,h=84,lit=0):
    P=mask(w,h,lambda c:(notch(c,7,6,w-14,h-14,13),c.fill()));c=enamel(w,h,base,5)*(1+lit*.18);A=mask(w,h,lambda c:(c.set_line_width(6.5),notch(c,10.5,9.5,w-21,h-21,12),c.stroke()))
    R=mask(w,h,lambda c:[(c.arc(a,b,2.6,0,7),c.fill()) for a in(27,w-27) for b in(h/2-1,)]);L=mask(w,h,lambda c:(c.set_line_width(1.2),notch(c,19,18,w-38,h-38,9),c.stroke()))
    ins=shadow(A,4,.7,3)*P*(1-A);c=c*(1-ins[...,None]*.6);b,m=relief([(A,1.2),(R,.8),(L,.3)],w,h,GOLD,3,2,wear=.3);s=shadow(P,5,.6,4);o,oa=mix(flat(w,h,(6,6,6)),s,c,P);o,oa=mix(o,oa,b*(1+lit*.12),m);save(n,o,oa)
btn('btn',(26,84,72));btn('btn_h',(38,112,94),lit=1);btn('btn_r',(158,42,34));btn('btn_r_h',(190,58,44),lit=1);btn('btn_d',(74,72,68))
# 4 行李牌（价签）竖孔 150x64
def tag(n,tone,w=170,h=66):
    def sh(c):c.move_to(26,5);c.line_to(w-14,5);c.curve_to(w-6,5,w-6,5,w-6,13);c.line_to(w-6,h-19);c.curve_to(w-6,h-11,w-6,h-11,w-14,h-11);c.line_to(26,h-11);c.line_to(6,h/2+8);c.line_to(6,h/2-14);c.close_path()
    P=mask(w,h,lambda c:(sh(c),c.fill()));H=mask(w,h,lambda c:(c.arc(24,h/2-3,4.5,0,7),c.fill()));K=mask(w,h,lambda c:(c.set_line_width(3),c.arc(24,h/2-3,7,0,7),c.stroke()));f=noise(w,h,((3,.4),(30,.6)),2);c=flat(w,h,tone)*(.92+.14*f)[...,None]
    L=mask(w,h,lambda c:(c.save(),c.translate(w/2,h/2),c.scale(.9,.78),c.translate(-w/2,-h/2-1),c.set_line_width(1.6),sh(c),c.stroke(),c.restore()));c=c*(1-L[...,None]*.5)+flat(w,h,(120,60,30))*L[...,None]*.5
    b,m=relief([(K,1)],w,h,GOLD,2);s=shadow(P,4,.6,3);o,oa=mix(flat(w,h,(8,6,4)),s,c,P);o,oa=mix(o,oa,b,m);oa=oa*(1-H);save(n,o,oa)
tag('tag',(238,212,160));tag('tag_s',(232,120,92))
# 5 圆章：头像框、纪念章底
def medal(n,w,base,ring=11,beads=36):
    q=w/2;P=mask(w,w,lambda c:(c.arc(q,q,q-8,0,7),c.fill()));c=enamel(w,w,base,4);A=mask(w,w,lambda c:(c.set_line_width(ring),c.arc(q,q,q-8-ring/2,0,7),c.stroke()));B=mask(w,w,lambda c:[(c.arc(q+(q-8-ring-5)*math.cos(i*2*PI/beads),q+(q-8-ring-5)*math.sin(i*2*PI/beads),2.6,0,7),c.fill()) for i in range(beads)])
    b,m=relief([(A,1.4),(B,.8)],w,w,GOLD,4,6,wear=.3);s=shadow(P,5,.6,4);o,oa=mix(flat(w,w,(5,5,5)),s,c,P);o,oa=mix(o,oa,b,m);save(n,o,oa)
medal('medal',200,(24,66,60));medal('medal_r',200,(132,34,32))
def ring(n,w=260):
    q=w/2;A=mask(w,w,lambda c:(c.set_line_width(13),c.arc(q,q,q-16,0,7),c.stroke()));B=mask(w,w,lambda c:(c.set_line_width(3),c.arc(q,q,q-28,0,7),c.stroke(),[(c.save(),c.translate(q,q),c.rotate(i*PI/2),c.translate(0,-q+16),c.arc(0,0,9,0,7),c.fill(),c.restore()) for i in range(4)]));b,m=relief([(A,1.4),(B,1)],w,w,GOLD,5,8,wear=.3);s=shadow(m,5,.6,4);o,oa=mix(flat(w,w,(5,5,5)),s,b,m);save(n,o,oa)
ring('ring')
# 6 血条框 420x46，切 26
def bar(n,w=420,h=46):
    A=mask(w,h,lambda c:(c.set_line_width(6),notch(c,8,7,w-16,h-17,9),c.stroke()));I=mask(w,h,lambda c:(notch(c,8,7,w-16,h-17,9),c.fill()));b,m=relief([(A,1.2)],w,h,GOLD,3,4,wear=.3);s=shadow(A,3,.8,2);o,oa=mix(flat(w,h,(4,6,6)),s*(1),b,m);save(n,o,oa)
bar('bar')
# 7 分隔花
w,h=420,34;D=mask(w,h,lambda c:(c.set_line_width(2),[(c.move_to(w/2+k*26,h/2),c.line_to(w/2+k*200,h/2),c.stroke(),scroll(c,w/2+k*20,h/2-3,34,k,-1),scroll(c,w/2+k*20,h/2+3,34,k,1)) for k in(-1,1)],c.save(),c.translate(w/2,h/2),c.rotate(PI/4),c.rectangle(-6,-6,12,12),c.fill(),c.restore()));b,m=relief([(D,1)],w,h,GOLD,3);save('divider',b,m)
# 8 标题：黄铜浮雕字 + 红搪瓷椭圆站牌 + 双翼车轮
def logo():
    w,h=1180,560;q=w/2;cy=300
    def ell(c,rx,ry):c.save();c.translate(q,cy);c.scale(rx,ry);c.arc(0,0,1,0,7);c.restore()
    P=mask(w,h,lambda c:(ell(c,520,196),c.fill()));c=enamel(w,h,(146,34,30),6);A=mask(w,h,lambda c:(ell(c,508,184),c.set_line_width(22),c.stroke()));B=mask(w,h,lambda c:(ell(c,482,160),c.set_line_width(4),c.stroke()))
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im);f=ImageFont.truetype(F,196,index=2);t='超重行李';W=sum(f.getlength(k) for k in t)+3*2;x=q-W/2
    for k in t:d.text((x,cy-10),k,font=f,fill=255,anchor='lm');x+=f.getlength(k)+2
    T=np.asarray(im).astype('f4')/255;fat=cv2.dilate(T,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    # 顶部：带翼车轮
    def wh(c):
        c.save();c.translate(q,96);c.set_line_width(9);c.arc(0,0,46,0,7);c.stroke();c.set_line_width(5)
        for i in range(8):c.move_to(0,0);c.line_to(42*math.cos(i*PI/4),42*math.sin(i*PI/4));c.stroke()
        c.arc(0,0,13,0,7);c.fill()
        for s in(-1,1):
            for i in range(5):
                L=210-i*32;y=-26+i*15;c.save();c.scale(s,1);c.move_to(50,y);c.curve_to(90,y-16,L*.8,y-22,50+L*.86,y-30+i*5);c.curve_to(L*.8,y-4,100,y+9,50,y+10);c.close_path();c.fill();c.restore()
        c.restore()
    Wm=mask(w,h,wh);sh=shadow(np.maximum(P,Wm),14,.75,10);o,oa=flat(w,h,(6,4,3)),sh
    c=c*(1-(shadow(fat,9,.75,6)*P)[...,None]*.8);o,oa=mix(o,oa,c,P);b,m=relief([(A,1.6),(B,.6)],w,h,GOLD,8,3,wear=.3);o,oa=mix(o,oa,b,m)
    b,m=relief([(Wm,1.5)],w,h,GOLD,5,4,wear=.3);o,oa=mix(o,oa,b,m);o,oa=mix(o,oa,flat(w,h,(52,14,10)),fat);b,m=relief([(T,1.7)],w,h,GOLD,9,5,k=2.9,wear=.2);b=np.clip(b*1.12+10,0,255);o,oa=mix(o,oa,b,m)
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im);f=ImageFont.truetype(F,34,index=2);t='夜行列车 · 背包构筑对战';d.text((q,cy+122),t,font=f,fill=255,anchor='mm');T2=np.asarray(im).astype('f4')/255;o,oa=mix(o,oa,flat(w,h,(250,224,164)),T2);save('logo',o,oa,.75)
logo()
# 9 小图标：金币、车票、星、箱、重量
def coin():
    w=96;q=48;P=mask(w,w,lambda c:(c.arc(q,q,40,0,7),c.fill()));A=mask(w,w,lambda c:(c.set_line_width(6),c.arc(q,q,37,0,7),c.stroke()));S=mask(w,w,lambda c:(c.set_line_width(4),c.arc(q,q,16,0,7),c.stroke(),[(c.move_to(q,q),c.line_to(q+16*math.cos(i*PI/3),q+16*math.sin(i*PI/3)),c.stroke()) for i in range(6)],c.arc(q,q,5,0,7),c.fill()))
    b,m=relief([(P,.8),(A,.9),(S,.9)],w,w,GOLD,4,3,wear=.15);b=np.clip(b*1.1+14,0,255);s=shadow(P,4,.6,3);o,oa=mix(flat(w,w,(8,6,4)),s,b,m);save('coin',o,oa)
coin()
def star():
    w=80;q=40
    def f(c,r=34):
        for i in range(10):a=-PI/2+i*PI/5;k=r if i%2==0 else r*.46;c.line_to(q+k*math.cos(a),q+k*math.sin(a))
        c.close_path();c.fill()
    S=mask(w,w,f);b,m=relief([(S,1.8)],w,w,GOLD,14,3,wear=.1);b=np.clip(b*1.2+18,0,255);s=shadow(S,3,.8,2);o,oa=mix(flat(w,w,(20,8,4)),s,b,m);save('star',o,oa)
star()
def ticket(n,tone,dead=0):
    w,h=110,76;P=mask(w,h,lambda c:(notch(c,6,8,w-12,h-20,9),c.fill()));f=noise(w,h,((3,.4),(20,.6)),2);c=flat(w,h,tone)*(.9+.16*f)[...,None];L=mask(w,h,lambda c:(c.set_line_width(2),notch(c,11,13,w-22,h-30,7),c.stroke(),c.set_dash([3,3]),c.move_to(w*.7,14),c.line_to(w*.7,h-16),c.stroke()));im=Image.new('L',(w,h));ImageDraw.Draw(im).text((w*.4,h/2-3),'票',font=ImageFont.truetype(F,30,index=2),fill=255,anchor='mm');L=np.maximum(L,np.asarray(im)/255.);c=c*(1-L[...,None]*.8)+flat(w,h,(120,30,22) if not dead else (60,60,60))*L[...,None]*.8;s=shadow(P,4,.6,3);o,oa=mix(flat(w,h,(6,5,4)),s,c,P);save(n,o,oa*(1 if not dead else .75))
ticket('life',(246,222,170));ticket('life0',(110,108,104),1)
