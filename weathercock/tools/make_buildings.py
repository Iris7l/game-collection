import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshlib import *
WHITE=hexc('e9e4d8');SLATE=hexc('45505f');SHAKE=hexc('4a4650');BRICK=hexc('a5533f');WOOD=hexc('8a6547');DWOOD=hexc('5a4234');TRIM=hexc('f6f1e6');GLOW=hexc('ffc56b');STONE=hexc('8c8f96');IRON=hexc('2e333c');RED=hexc('b5392f');COPPER=hexc('b8693f');VERD=hexc('5fa797');GRASS=hexc('6f8f4a')
def clap(m,x,y,z,w,l,h,col,step=.34):
    n=int(h/step)
    for i in range(n):
        k=.0 if i%2 else .035; m.box(x,y,z+(i+.5)*h/n,w+k,l+k,h/n*1.02,jit(col,.035))
def window(m,x,y,z,w,h,face,lit=True,frame=TRIM,arch=False):
    """face: 0 +x,1 -x,2 +y,3 -y"""
    a=face<2;sg=1 if face in(0,2) else -1;o=.05*sg
    B=lambda dx,dz,ww,hh,t,c,e=0:m.box(x+(o if a else dx),y+(dx if a else o),z+dz,t if a else ww,ww if a else t,hh,c,emis=e)
    B(0,0,w,h,.10,GLOW if lit else hexc('39465a'),1. if lit else .0)
    f=.11;B(-w/2,0,f,h+f,.2,frame);B(w/2,0,f,h+f,.2,frame);B(0,h/2,w+f*2,f*1.3,.24,frame);B(0,-h/2,w+f*3,f*1.3,.3,frame);B(0,0,.06,h,.15,frame);B(0,0,w,.06,.15,frame)
    if arch: B(0,h/2+.2,w*.7,.3,.12,GLOW if lit else IRON,1. if lit else 0);B(0,h/2+.4,w*.8,.12,.22,frame)
def door(m,x,y,z,w,h,face,col):
    a=face<2;sg=1 if face in(0,2) else -1;o=.06*sg
    B=lambda dx,dz,ww,hh,t,c:m.box(x+(o if a else dx),y+(dx if a else o),z+dz,t if a else ww,ww if a else t,hh,c)
    B(0,h/2,w,h,.14,col);B(-w/2-.06,h/2,.14,h+.1,.22,TRIM);B(w/2+.06,h/2,.14,h+.1,.22,TRIM);B(0,h+.08,w+.36,.18,.28,TRIM)
    for i in(-1,1): B(i*w*.23,h*.68,w*.32,h*.36,.18,tuple(k*.82 for k in col));B(i*w*.23,h*.26,w*.32,h*.34,.18,tuple(k*.82 for k in col))
def chimney(m,x,y,z,h,w=.8,col=BRICK):
    n=int(h/.3)
    for i in range(n): m.box(x,y,z+(i+.5)*h/n,w*(1 if i%2 else .97),w*(1 if i%2 else .97),h/n*.96,jit(col,.1))
    m.box(x,y,z+h+.08,w*1.25,w*1.25,.2,STONE); m.cyl(x,y,z+h+.15,w*.24,.4,hexc('b56a4a'),8)
def house(name,w,l,h,rise,col,roof,doorc,floors=1,stone=False,porch=False,dorm=True,chim=(.25,.3),lit=.8):
    m=M(); m.box(0,0,.1,w+.3,l+.3,1.4,STONE,bevel=.06); z=.75
    if stone:
        for s_ in range(int(h/.45)):
            for (ax,ln,off) in((0,w,-l/2),(0,w,l/2),(1,l,-w/2),(1,l,w/2)):
                u=-ln/2
                while u<ln/2-.05:
                    b_=min(R.uniform(.45,.95),ln/2-u);p=(u+b_/2,off) if ax==0 else (off,u+b_/2); m.box(p[0],p[1],z+(s_+.5)*.45,(b_*.97 if ax==0 else .34),(.34 if ax==0 else b_*.97),.43,jit(col,.14),bevel=.04); u+=b_
        m.box(0,0,z+h/2,w-.1,l-.1,h,tuple(k*.55 for k in col))
    else:
        clap(m,0,0,z,w,l,h,col)
        for sx in(-1,1):
            for sy in(-1,1): m.box(sx*w/2,sy*l/2,z+h/2,.24,.24,h,TRIM)
    m.gable(0,0,z+h,w,l,rise,roof,wall=col)
    for sy in(-1,1): m.rod((-w/2-.35,sy*(l/2+.3),z+h-.3),(0,sy*(l/2+.3),z+h+rise-.02),.09,TRIM,4);m.rod((w/2+.35,sy*(l/2+.3),z+h-.3),(0,sy*(l/2+.3),z+h+rise-.02),.09,TRIM,4)
    f2=2 if stone else 0;o=.14 if stone else .02
    for f in range(floors):
        zz=z+1.75+f*2.7
        for i in range(max(1,int(l/2.6))):
            yy=-l/2+(i+.5)*l/max(1,int(l/2.6)); window(m,w/2+o,yy,zz,.95,1.25,0,R.random()<lit);window(m,-w/2-o,yy,zz,.95,1.25,1,R.random()<lit)
        for xx in(-w*.28,w*.28):
            if not(f==0 and xx<0): window(m,xx,-l/2-o,zz,.95,1.25,3,R.random()<lit)
            window(m,xx,l/2+o,zz,.95,1.25,2,R.random()<lit)
    if rise>2.2: window(m,0,-l/2-o,z+h+rise*.36,.8,.9,3,True)
    door(m,-w*.2,-l/2-o,z-.1,1.15,2.2,3,doorc); m.box(-w*.2,-l/2-.6,.55,1.7,.9,.5,STONE,bevel=.05);m.box(-w*.2,-l/2-1.1,.3,1.9,.7,.4,STONE,bevel=.05)
    chimney(m,w*chim[0],l*chim[1],z+h+rise*.3,rise*.8+1.0)
    if dorm:
        for s_ in(-1,1):
            dz=z+h+rise*.32; m.box(s_*w*.3,0,dz+.45,1.5,1.5,1.5,col); window(m,s_*(w*.3+.76),0,dz+.55,.8,.9,0 if s_>0 else 1,True); m.gable(s_*w*.3,0,dz+1.2,1.6,1.7,.75,roof,over=.18,t=.12,rot=math.pi/2)
    if porch:
        m.box(0,-l/2-1.2,.55,w,2.2,.22,WOOD)
        for i in range(4): m.box(-w/2+.15+i*(w-.3)/3,-l/2-2.15,1.8,.16,.16,2.5,TRIM)
        m.box(0,-l/2-1.2,3.15,w+.5,2.7,.16,roof,rx=.2);m.box(0,-l/2-2.15,1.35,w,.08,.1,TRIM)
    m.out(name)
WH={"a":(7,8,3.2,3.2,WHITE,SHAKE,hexc('2f6fb0')),"b":(5.6,7.5,5.8,2.8,hexc('5d9c98'),SLATE,hexc('d9a441')),"d":(6.4,9,5.8,3,hexc('c9574a'),SHAKE,hexc('f1e7cf')),"e":(6,7,3.2,3.4,hexc('e2b65b'),SLATE,hexc('355b74')),"f":(5.4,8,5.8,3,hexc('8aa3c4'),SHAKE,hexc('b5392f'))}
def church():
    m=M();m.box(0,3,.0,9.6,17,1.6,STONE,bevel=.08);z=.8;clap(m,0,3,z,9,16,6.2,WHITE)
    for sx in(-1,1):
        for sy in(-5,11): m.box(sx*4.5,sy,z+3.1,.34,.34,6.2,TRIM)
        for i in range(4): window(m,sx*4.52,-2+i*3.6,z+3.3,1.15,2.7,0 if sx>0 else 1,True,arch=True)
    m.gable(0,3,z+6.2,9,16,4.6,SLATE,over=.5,wall=WHITE)
    y=-5.2;clap(m,0,y,z,4.6,4.6,12.4,WHITE)
    for sx in(-1,1):
        for sy in(-1,1): m.box(sx*2.3,y+sy*2.3,z+6.2,.36,.36,12.4,TRIM)
    m.box(0,y,z+8.2,4.95,4.95,.3,TRIM,bevel=.04);m.box(0,y,z+12.5,5.3,5.3,.4,TRIM,bevel=.06)
    door(m,0,y-2.33,z-.1,2,3.2,3,hexc('8e2f2b'));window(m,0,y-2.32,z+5.3,1.2,1.9,3,True,arch=True);m.box(0,y-3.2,.55,3.4,1.6,.5,STONE,bevel=.05);m.box(0,y-4,.25,4,1.4,.4,STONE,bevel=.05)
    for a in range(4): # clock
        c=Matrix.Rotation(a*math.pi/2,4,'Z')@Vector((0,-2.42,0)); m.cyl(c.x,y+c.y,z+10.2-.1,1.05,.2,TRIM,20,rx=math.pi/2,rot=a*math.pi/2); m.cyl(c.x*1.035,y+c.y*1.035,z+10.2-.1,.88,.2,hexc('ffe9b8'),20,rx=math.pi/2,rot=a*math.pi/2,emis=.55)
        for an,ln in((2.1,.55),(1.0,.75)):
            q=Matrix.Rotation(a*math.pi/2,4,'Z');e=q@Vector((math.sin(an)*ln,-2.62,math.cos(an)*ln));o=q@Vector((0,-2.62,0)); m.rod((o.x,y+o.y,z+10.2),(e.x,y+e.y,z+10.2+e.z),.045,IRON,4)
    zz=z+12.7  # belfry
    for sx in(-1,1):
        for sy in(-1,1): m.box(sx*1.65,y+sy*1.65,zz+1.7,.42,.42,3.4,TRIM)
    m.box(0,y,zz+.12,3.9,3.9,.25,TRIM);m.box(0,y,zz+3.5,4.5,4.5,.4,TRIM,bevel=.06)
    for a in range(4):
        q=Matrix.Rotation(a*math.pi/2,4,'Z');p=q@Vector((0,-1.7,.75));m.box(p.x,y+p.y,zz+.75,3.2 if a%2==0 else .1,.1 if a%2==0 else 3.2,.12,TRIM)
    m.cyl(0,y,zz+1.2,.85,1.25,hexc('a87a3a'),14,r2=.42,smooth=True);m.rod((0,y,zz+2.4),(0,y,zz+3.3),.08,IRON)
    z0=zz+3.7;H=13.5;n=26
    for i in range(n):
        r0=2.25*(1-i/n)**1.08+.1;r1=2.25*(1-(i+1)/n)**1.08+.1; m.cyl(0,y,z0+i*H/n,r0*1.06,H/n*1.02,jit(SLATE,.08),8,r2=r1,rot=math.pi/8)
    m.ball(0,y,z0+H+.15,.24,hexc('d6a548'),2); print("steeple tip z",z0+H+.35,"y",y)
    m.out("church")
def mill():
    m=M();n=8
    m.cyl(0,0,-.4,5.2,.9,STONE,8,bevel=.08)
    for i in range(12): r0=4.6-.085*i;m.cyl(0,0,.4+i*.42,r0,.43,jit(BRICK,.1),8)
    for i in range(20): r0=3.7-.082*i;m.cyl(0,0,5.6+i*.42,r0+.07,.44,jit(hexc('b9975c'),.08),8,r2=r0-.02)
    m.cyl(0,0,5.35,5.6,.22,WOOD,16)
    for i in range(16):
        a=i*math.pi/8;m.box(5.4*math.cos(a),5.4*math.sin(a),6.1,.12,.12,1.2,TRIM,rot=a);b=a+math.pi/8;m.rod((5.4*math.cos(a),5.4*math.sin(a),6.65),(5.4*math.cos(b),5.4*math.sin(b),6.65),.06,TRIM,4);m.rod((5.4*math.cos(a),5.4*math.sin(a),5.3),(4*math.cos(a),4*math.sin(a),3.7),.1,DWOOD,4)
    door(m,0,-4.35,.35,1.4,2.4,3,hexc('2f6f5e'))
    for a,z in((3,3.4),(3,9.2),(0,8.4),(1,8.4)): 
        rr=4.0-.0 if z<5 else 2.95; window(m,(rr if a==0 else -rr if a==1 else 0),(-rr if a==3 else 0),z,.85,1.15,a,True)
    m.cyl(0,0,14,2.5,.4,TRIM,8);m.ball(0,.2,14.4,2.35,SLATE,3,sc=(1,1.25,.95),smooth=True);m.rod((0,-1.5,15.2),(0,-4.3,15.4),.28,DWOOD,8)
    m.rod((0,2.6,15),(0,6.5,6.2),.12,DWOOD,5);m.out("mill")
    s=M() # sails, hub at origin, faces -y
    s.cyl(0,-.3,-.5,.55,1.0,IRON,10,rx=math.pi/2)
    for k in range(4):
        q=Matrix.Rotation(k*math.pi/2,4,'Y')
        def bx(x,y,z,sx,sy,sz,c,**kw):
            o=M();o.box(x,y,z,sx,sy,sz,c,**kw);mm=np.array(q.to_3x3())
            for P,N,C,U in o.p: s.p.append((P@mm.T,N@mm.T,C,U))
        bx(0,-.35,5.2,.3,.24,10.4,DWOOD)
        for i in range(11): bx(.85,-.35,1.6+i*.86,1.9,.08,.1,WOOD)
        bx(1.78,-.35,5.9,.1,.1,8.8,WOOD);bx(.95,-.35,5.9,.08,.08,8.8,WOOD)
        for i in range(3): bx(1.0,-.44,3.0+i*2.9,1.62,.04,2.65,jit(hexc('e8d9b8') if i!=1 else hexc('cf5b45'),.04))
    s.out("mill_sails",ground=False)
def light():
    m=M()
    for i in range(24):
        a=i*2.4;r=R.uniform(3.6,6);m.ball(r*math.cos(a),r*math.sin(a),-.3,R.uniform(1,2),jit(STONE,.12),1,nz=.4,smooth=False,seed=i)
    n=30;H=22
    for i in range(n): r0=3.3-1.4*(i/n);m.cyl(0,0,i*H/n,r0,H/n*1.01,jit(RED if (i//5)%2 else WHITE,.025),16,r2=r0-1.4/n)
    door(m,0,-3.3,.1,1.4,2.5,3,hexc('33566e'))
    for z in(6,11,16): window(m,0,-3.35+z*.064,z,.7,1.1,3,True)
    m.cyl(0,0,H,2.9,.35,IRON,16)
    for i in range(12):
        a=i*math.pi/6;b=a+math.pi/6;m.rod((2.75*math.cos(a),2.75*math.sin(a),H+.3),(2.75*math.cos(a),2.75*math.sin(a),H+1.4),.05,IRON,4)
        for zz in(.85,1.4): m.rod((2.75*math.cos(a),2.75*math.sin(a),H+zz),(2.75*math.cos(b),2.75*math.sin(b),H+zz),.045,IRON,4)
    m.cyl(0,0,H+.35,1.55,2.4,hexc('ffe2a0'),10,emis=1)
    for i in range(10): a=(i+.5)*math.pi/5;m.box(1.55*math.cos(a),1.55*math.sin(a),H+1.55,.13,.13,2.4,IRON,rot=a)
    m.cyl(0,0,H+2.75,2.1,1.5,hexc('8e2b27'),10,r2=.2);m.ball(0,0,H+4.35,.25,hexc('d6a548'),2);m.out("lighthouse")
def obs():
    m=M();n=18
    m.cyl(0,0,-1.5,9.2,2.1,STONE,24,bevel=.1)
    for i in range(9):
        for k in range(20):
            a=(k+(i%2)*.5)*2*math.pi/20;m.box(6.9*math.cos(a),6.9*math.sin(a),.9+i*.62,.7,2.12,.6,jit(hexc('b3a28c'),.1),rot=a,bevel=.05)
    m.cyl(0,0,.5,6.7,5.8,hexc('6e6456'),20)
    m.cyl(0,0,6.1,7.5,.5,TRIM,24,bevel=.08)
    for a in range(20): m.cyl(7.1*math.cos(a*math.pi/10),7.1*math.sin(a*math.pi/10),6.6,.14,.7,COPPER,6)
    prof=16
    for k in range(24):
        if k in(17,18,19): continue   # slit toward -y
        for i in range(10):
            t0=i/10*math.pi/2;t1=(i+1)/10*math.pi/2;a0=k*math.pi/12;a1=a0+math.pi/12;r=6.7
            pt=lambda t,a:(r*math.cos(t)*math.cos(a),r*math.cos(t)*math.sin(a),6.6+r*math.sin(t)*.98)
            q=[pt(t0,a0),pt(t0,a1),pt(t1,a1),pt(t1,a0)]; c=jit(VERD if (i+k)%5 else COPPER,.07); s_=[tuple(np.array(p)*np.array([.96,.96,1])-np.array([0,0,.2])) for p in q]
            m.poly(q+s_,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(3,2,6,7)] if i<9 else [(0,1,2),(6,5,4)],c)
        a=k*math.pi/12
    for a in(17,20): a=a*math.pi/12;[m.rod((6.85*math.cos(t*math.pi/20)*math.cos(a),6.85*math.cos(t*math.pi/20)*math.sin(a),6.6+6.75*math.sin(t*math.pi/20)),(6.85*math.cos((t+1)*math.pi/20)*math.cos(a),6.85*math.cos((t+1)*math.pi/20)*math.sin(a),6.6+6.75*math.sin((t+1)*math.pi/20)),.16,COPPER,5) for t in range(10)]
    m.rod((0,1.2,7),(0,-8.6,12.2),.85,hexc('c79a45'),14,r2=1.05);m.rod((0,-7.2,11.45),(0,-8.8,12.3),1.2,hexc('a9762c'),14)
    door(m,0,-7.2,.5,2,3.4,3,hexc('3c5f7d'))
    for a in(0,1): window(m,(7.2 if a==0 else -7.2),0,3.6,1.3,2,a,True)
    m.cyl(0,0,13.1,.5,.5,COPPER,10);m.rod((0,0,13.3),(0,0,16),.09,IRON,6);m.ball(0,0,16.1,.22,hexc('d6a548'),2);m.out("observatory")
def barn():
    m=M();c=hexc('a93b31');m.box(0,0,0,9.4,13.4,1.2,STONE,bevel=.05)
    for i in range(27): m.box(-4.5+i*9/26,0,2.9,.33,13,4.6,jit(c,.05))
    pr=[(-4.9,5.1),(-3.6,7.6),(0,9.4),(3.6,7.6),(4.9,5.1)]
    for (a,b),(d_,e) in zip(pr[:-1],pr[1:]):
        for i in range(6): t=(i+.5)/6;m.box(a+(d_-a)*t,0,b+(e-b)*t+.1,math.hypot(d_-a,e-b)/6*1.12,14,.18,jit(SHAKE,.08),ry=-math.atan2(e-b,d_-a))
    for y in(-6.45,6.45): m.poly([(-4.5,y,5.1),(-3.5,y,7.5),(0,y,9.2),(3.5,y,7.5),(4.5,y,5.1)],[(0,1,2,3,4)] if y>0 else [(4,3,2,1,0)],c)
    for (a,b),(d_,e) in zip(pr[:-1],pr[1:]): [m.rod((a,y,b),(d_,y,e),.16,TRIM,4) for y in(-6.9,6.9)]
    for sx in(-1.4,1.4):
        m.box(sx,-6.62,2.3,2.6,.16,3.6,jit(c,.05));[m.rod((sx-1.2*k,-6.75,.6),(sx+1.2*k,-6.75,4),.09,TRIM,4) for k in(-1,1)]
        for q in(-1.3,1.3): m.box(sx+q,-6.72,2.3,.18,.1,3.7,TRIM)
        for q in(.5,4.1): m.box(sx,-6.72,q,2.7,.1,.18,TRIM)
    window(m,0,-6.55,6.7,1.3,1.3,3,True);m.out("barn")
def boat(name,L,W,col,mast=True,sail=True):
    m=M();n=11;sec=[]
    for i in range(n):
        t=i/(n-1);w=W/2*math.sin(math.pi*min(1,.18+t*.98))**.7 if t<1 else .02;w=W/2*(1-(2*max(t-.45,0)/1.1)**2.4)*(.72+.28*min(1,t*4));k=.35*(2*t-.8)**2;y=-L/2+t*L
        sec.append([(-w*f,y,k*(1-.4*(1-f))+z*(1+k*.3)) for f,z in((1,1),(.93,.5),(.62,.05),(0,-.15))]+[(w*f,y,k*(1-.4*(1-f))+z*(1+k*.3)) for f,z in((.62,.05),(.93,.5),(1,1))])
    v=[p for s_ in sec for p in s_];f=[(i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j) for i in range(n-1) for j in range(6)]
    m.poly(v+[(p[0]*.86,p[1]*.97,p[2]*.95+.05) for p in v],f+[tuple(reversed([a+len(v) for a in q])) for q in f]+[(6,5,4,3,2,1,0)]+[(i*7,(i+1)*7,(i+1)*7+77,i*7+77) for i in range(n-1)]+[(i*7+6,i*7+6+77,(i+1)*7+6+77,(i+1)*7+6) for i in range(n-1)],col,grad=(.62,.7,TRIM))
    for t in(.25,.5,.72): m.box(0,-L/2+t*L,.62+.35*(2*t-.8)**2,W*.8,.32,.09,WOOD)
    if mast:
        m.box(0,L*.02,.3,W*.7,L*.6,.08,WOOD);h=L*1.05;m.rod((0,L*.1,.1),(0,L*.1,h),.09,DWOOD,7,r2=.05);m.rod((0,L*.1,1.5),(0,-L*.42,1.65),.06,DWOOD,6)
        if sail:
            for i in range(6): m.ball(0,L*.04-i*L*.085,1.68+.03*math.sin(i*2),.24,jit(hexc('e9dcc0'),.04),1,sc=(.8,1.5,.8),smooth=True)
        m.rod((0,L*.1,h*.96),(0,L*.48,1.5),.02,IRON,4);m.rod((0,L*.1,h*.96),(0,-L*.46,1.2),.02,IRON,4)
    m.out(name,ground=False)
def sail():
    m=M();n=8;v=[];f=[]
    for i in range(n+1):
        t=i/n
        for j in range(n+1): u=j/n;w=(1-t)*3.4*u;v.append((.55*math.sin(u*3.14)*(1-t)*math.sin(min(1,t+.25)*3),-w,1.6+t*4.6))
    for i in range(n):
        for j in range(n): a=i*(n+1)+j;f+= [(a,a+1,a+n+2,a+n+1)]
    m.poly(v,f,hexc('efe3c8'),smooth=True,sway=lambda x,y,z:-y*.3);m.out("sail",ao=0)
def props():
    m=M();m.cyl(0,0,-.3,.34,.6,IRON,8,r2=.24);m.cyl(0,0,.3,.09,2.5,IRON,8);m.cyl(0,0,2.75,.2,.14,IRON,8);m.box(0,0,3.2,.42,.42,.7,GLOW,emis=1,taper=1.25)
    for sx in(-1,1):
        for sy in(-1,1): m.rod((sx*.23,sy*.23,2.86),(sx*.29,sy*.29,3.56),.03,IRON,4)
    m.cyl(0,0,3.55,.5,.36,IRON,4,r2=.06,rot=math.pi/4);m.ball(0,0,3.96,.07,IRON,1);m.out("lamp")
    m=M()  # vane post: pole + NESW (no figure)
    m.rod((0,0,0),(0,0,1.9),.06,IRON,8);m.ball(0,0,.5,.15,hexc('d6a548'),2);m.ball(0,0,1.25,.1,hexc('d6a548'),2)
    for k in range(4):
        a=k*math.pi/2;e=(math.cos(a)*.85,math.sin(a)*.85,.9);m.rod((0,0,.9),e,.03,IRON,5);m.box(e[0]*1.13,e[1]*1.13,.9,.05 if k%2==0 else .24,.24 if k%2==0 else .05,.26,hexc('d6a548'))
    m.out("vanepost",ground=False)
    m=M();m.rod((-1.05,0,0),(.95,0,0),.035,COPPER,6);m.poly([(1.25,0,0),(.85,0,.2),(.85,0,-.2),(1.25,.05,0),(.85,.05,.2),(.85,.05,-.2)],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],COPPER);m.box(-1.1,0,0,.35,.04,.38,VERD);m.out("vanearrow",ground=False)
    m=M();L=3.0
    for x in(-L/2,0): m.box(x,0,.55,.16,.16,1.35,jit(TRIM,.05),bevel=.02)
    for z in(.45,.9): m.box(-.0,0,z,L,.07,.16,jit(TRIM,.05))
    m.out("fence")
    m=M();u=-1.5
    for row in range(3):
        u=-1.5
        while u<1.45: b=R.uniform(.35,.7);b=min(b,1.5-u);m.box(u+b/2,R.uniform(-.05,.05),.14+row*.28,b*.97,.5-.07*row,.28,jit(STONE,.16),bevel=.05,rot=R.uniform(-.06,.06));u+=b
    m.out("wall")
    m=M()
    for sx in(-1.3,1.3): m.box(sx,0,1.7,.32,.4,3.4,DWOOD,bevel=.04);m.box(sx,0,.12,.5,2,.3,DWOOD,bevel=.04);m.rod((sx,-.8,.2),(sx,0,1.6),.1,DWOOD,5);m.rod((sx,.8,.2),(sx,0,1.6),.1,DWOOD,5)
    m.box(0,0,3.45,3.6,.4,.34,DWOOD,bevel=.04);bz=hexc('a5783c');m.cyl(0,0,1.35,.95,.3,bz,18,r2=.8,smooth=True);m.cyl(0,0,1.65,.8,1.1,bz,18,r2=.5,smooth=True);m.ball(0,0,2.72,.5,bz,2,sc=(1,1,.5));m.ball(0,0,1.3,.18,IRON,1);m.out("bell")
    m=M()
    for i in range(9): m.box(-.9+i*.225,0,1.15,.2,1.1,.08,jit(WOOD,.08))
    for sx in(-.9,.9):
        for sy in(-.5,.5): m.box(sx,sy,1.4,.1,.1,2.7,DWOOD)
    for i in range(8): m.box(-1.02+i*.29,0,2.8,.3,1.6,.06,RED if i%2 else TRIM,rx=.16)
    for i in range(22): m.ball(R.uniform(-.8,.8),R.uniform(-.4,.4),1.32+R.random()*.1,.11,jit(hexc('c8402f') if i%3 else hexc('9cb347'),.1),1)
    m.box(0,0,.6,2,1.1,.08,WOOD);m.out("stall")
    m=M();m.box(0,0,.4,.8,.8,.8,hexc('b08a5b'),bevel=.03)
    for s_ in(-1,1): [m.box(s_*.41,k*.33,.4,.06,.12,.82,WOOD) for k in(-1,1)];[m.box(k*.33,s_*.41,.4,.12,.06,.82,WOOD) for k in(-1,1)]
    m.out("crate")
    m=M()
    for i in range(5): t=i/4;r0=.34+.1*math.sin(math.pi*(i+.5)/5);m.cyl(0,0,i*.21,r0,.21,jit(hexc('9b6f45'),.06),12)
    for z in(.12,.86): m.cyl(0,0,z,.4,.07,IRON,12)
    m.out("barrel")
    m=M();m.rod((0,0,-.2),(0,0,1.5),.045,DWOOD,6);m.out("pinstick")
    m=M();cs=['e4573d','f2b53a','f4ead2','3f8f9e']
    for k in range(4):
        q=Matrix.Rotation(k*math.pi/2,3,'Y');P=[(0,0,0),(.62,-.02,.0),(.62,-.02,.62),(0,-.02,.62),(.16,-.24,.16)];P=[tuple(q@Vector(p)) for p in P];m.poly(P,[(0,1,2),(0,2,4),(2,3,4)],hexc(cs[k]));
    m.ball(0,-.2,0,.09,hexc('d6a548'),1);m.out("pinwheel",ao=.3,ground=False)
    m=M()
    for i in range(10): m.box(0,-2.25+i*.5,0,2.6,.46,.12,jit(hexc('927256'),.09))
    for sx in(-1.2,1.2):
        for sy in(-2,2): m.cyl(sx,sy,-4,.16,4.7,DWOOD,8)
    m.out("pier",ground=False)
    m=M()
    for i in range(13): a=(i-6)/6;m.box(a*5.4,0,1.5*(1-a*a)+.1,.86,3,.16,jit(WOOD,.08),ry=a*.52)
    for sy in(-1.4,1.4):
        for i in range(12): a=(i-6)/6;b=(i-5)/6;m.rod((a*5.4,sy,1.5*(1-a*a)+1.1),(b*5.4,sy,1.5*(1-b*b)+1.1),.07,TRIM,4);m.rod((a*5.4,sy,1.5*(1-a*a)),(a*5.4,sy,1.5*(1-a*a)+1.1),.06,TRIM,4)
    m.out("bridge",ground=False)
    m=M();m.cyl(0,0,0,1.25,1.3,hexc('d9b45a'),14,r2=1.3,smooth=False);m.ball(0,0,1.3,1.28,hexc('e2c06a'),2,sc=(1,1,.75),nz=.12,nf=3);m.out("hay")
    m=M();m.cyl(0,0,-1,1.25,1.8,STONE,14);m.cyl(0,0,.75,1.1,.1,IRON,14)
    for s_ in(-1,1): m.box(s_*1.1,0,1.5,.14,.14,2,DWOOD)
    m.gable(0,0,2.4,2.8,2,.9,SHAKE,rot=math.pi/2);m.out("well")
    m=M();m.rod((0,0,-.3),(0,0,2.6),.09,DWOOD,6)
    for z,a in((2.2,.2),(1.8,2.6),(1.4,4.4)): c=Matrix.Rotation(a,4,'Z')@Vector((.55,0,0));m.box(c.x,c.y,z,1.2,.06,.26,jit(hexc('d9c49a'),.06),rot=a)
    m.out("sign")
    m=M()
    for k in range(3): a=k*2.094;m.rod((0,0,1.4),(.6*math.cos(a),.6*math.sin(a),0),.05,DWOOD,5)
    m.rod((0,.55,1.35),(0,-.5,1.7),.09,hexc('c79a45'),10);m.rod((0,-.3,1.63),(0,-.75,1.78),.12,hexc('a9762c'),10);m.out("scope")
    m=M();m.rod((0,0,0),(0,0,3.6),.07,IRON,6);[m.box(0,-.0-.75,3.1+0*i,.04,1.4,.8,RED) for i in range(1)];m.p[-1]=(m.p[-1][0],m.p[-1][1],m.p[-1][2],np.c_[m.p[-1][3][:,0],np.clip(-m.p[-1][0][:,1],0,2)]);m.out("flag",ao=0)
def basalt():
    for v in range(3):
        m=M();r=random.Random(v+3);
        for i in range(-4,5):
            for j in range(-4,5):
                x=(i+.5*(j%2))*1.74;y=j*1.5;q=math.hypot(x,y)
                if q>6.2+r.uniform(-.8,.6): continue
                h=max(1.2,(7-q)*r.uniform(1.2,2.3)+r.uniform(0,2)); c=jit(hexc('66707f'),.14); m.cyl(x,y,-3,1.0,h+3,c,6,bevel=.05,rot=math.pi/6)
        m.out(f"basalt{v}")
    m=M();N=6
    for k in range(6): # organ pipe with hollow mouth (height 1 unit, scaled in game)
        a=k*math.pi/3;b=a+math.pi/3;ro,ri=3.4,2.3;P=[]
        for rr,z in((ro,-1),(ro,0),(ri,0),(ri,-.35)): P+= [(rr*math.cos(a),rr*math.sin(a),z),(rr*math.cos(b),rr*math.sin(b),z)]
        m.poly(P,[(0,1,3,2),(2,3,5,4),(4,5,7,6)],jit(hexc('5e6878'),.08))
    m.poly([(2.3*math.cos(k*math.pi/3),2.3*math.sin(k*math.pi/3),-.35) for k in range(6)],[tuple(range(6))],hexc('22303c'));m.out("pipe",ao=0)
if __name__=="__main__":
    G=dict(church=church,mill=mill,light=light,obs=obs,barn=barn,props=props,basalt=basalt,sail=sail)
    w=sys.argv[1:] or list(G)+["houses","boats"]
    for k in w:
        if k in G:G[k]()
        elif k=="houses":
            for n,a in WH.items(): house("house_"+n,*a,floors=2 if a[2]>5 else 1,porch=n in"bd",dorm=n in"ae")
            house("house_c",7,8,3.2,3.4,hexc('9a9488'),hexc('b8603f'),hexc('6b4630'),stone=True,dorm=False)
        elif k=="boats": boat("boat",7,2.5,hexc('2f5f9e'));boat("boat_red",6,2.3,hexc('b5392f'));boat("rowboat",3.6,1.5,hexc('4f8f86'),mast=False)
