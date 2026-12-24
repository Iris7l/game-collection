# builds architecture surfaces (with packed lightmap rects) + unique static meshes + door library
import numpy as np,math,random,json
from level import *
TILE=dict(terrazzo=2.2,wood=2.4,parquet=2.0,conc=2.6,tilef=1.6,kfloor=1.8,dado=2.4,plaster=2.8,tile=1.6,panelw=1.8,brick=2.2,concw=3.0,ceil=3.2,step=2.0,poolt=1.6,metalg=1.5,metalr=1.2,pipe=.8,lag=.7,rust=1.0,frame=1.2,doorg=1.6,doord=1.6,snow=2.0,coal=1.0,iron=1.5,dark=1)
ALB=dict(terrazzo=(.35,.34,.31),wood=(.26,.17,.10),parquet=(.25,.14,.07),conc=(.27,.27,.26),tilef=(.42,.45,.42),kfloor=(.2,.2,.18),dado=(.2,.31,.25),plaster=(.62,.6,.54),tile=(.62,.62,.55),panelw=(.2,.11,.05),brick=(.3,.26,.22),concw=(.38,.36,.32),ceil=(.6,.58,.53),step=(.36,.35,.33),poolt=(.24,.46,.46),metalg=(.12,.2,.14),metalr=(.35,.2,.12),pipe=(.25,.26,.24),lag=(.5,.47,.4),rust=(.35,.22,.12),frame=(.55,.56,.5),doorg=(.2,.3,.24),doord=(.16,.09,.05),snow=(.8,.82,.86),coal=(.03,.03,.03),iron=(.2,.21,.2),dark=(.02,.02,.02))
DEN=17.;PADPX=3;AT=2048
V3=lambda *a:np.array(a,float)
SURF=[]  # dict(o,U,V,lu,lv,room,rects[(u0,v0,u1,v1,mat)],uvo)
def surf(o,U,V,lu,lv,room,rects,uvo=(0,0),den=1): SURF.append(dict(o=V3(*o),U=V3(*U),V=V3(*V),lu=lu,lv=lv,room=room,rects=rects,uvo=uvo,den=den))
def cut(lu,lv,holes,bands):
    us=sorted({0,lu}|{min(max(h[k],0),lu) for h in holes for k in(0,2)});vs=sorted({0,lv}|{min(max(h[k],0),lv) for h in holes for k in(1,3)}|{b for b,_ in bands if 0<b<lv})
    out=[]
    for j in range(len(vs)-1):
        run=None
        for i in range(len(us)-1):
            cu,cv=(us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2
            hole=any(h[0]<cu<h[2] and h[1]<cv<h[3] for h in holes)
            m=next(mm for b,mm in reversed(bands) if cv>=b)
            if hole: 
                if run: out.append(tuple(run));run=None
            elif run: run[2]=us[i+1]
            else: run=[us[i],vs[j],us[i+1],vs[j+1],m]
        if run: out.append(tuple(run))
    return out
def span(rm):
    q=R[rm]
    if 'ramp' in q:
        a,t0,t1,y0,y1=q['ramp'];lo,hi=min(y0,y1),max(y0,y1);top=(q['h'] if y1>y0 else q['h']);return lo,(top if y1>y0 else y0+q['h'])
    return q['y'],q['y']+q['h']
GLASS=[];BOX={}  # unique meshes by (room,mat)
def addmesh(room,mat,P,N,UV,I,grp='u'):
    k=(room,mat,grp);b=BOX.setdefault(k,dict(P=[],N=[],U=[],I=[],n=0));P=np.asarray(P,float);b['P'].append(P);b['N'].append(np.asarray(N,float));b['U'].append(np.asarray(UV,float));b['I'].append(np.asarray(I,int)+b['n']);b['n']+=len(P)
def boxgeo(c,s,R3=None,tile=1.,seg=.5):
    P=[];N=[];U=[];I=[];n=0;c=np.asarray(c,float);h=np.asarray(s,float)/2
    for ax in range(3):
        for sg in(-1,1):
            a,b=(ax+1)%3,(ax+2)%3;na=max(1,int(np.ceil(2*h[a]/seg)));nb=max(1,int(np.ceil(2*h[b]/seg)))
            for i in range(na+1):
                for j in range(nb+1):
                    p=np.zeros(3);p[ax]=sg*h[ax];p[a]=-h[a]+2*h[a]*i/na;p[b]=-h[b]+2*h[b]*j/nb;nn=np.zeros(3);nn[ax]=sg;P.append(p);N.append(nn)
                    q=p+c;U.append(((q[0] if ax!=0 else q[2])/tile,-(q[1] if ax!=1 else q[2])/tile))
            for i in range(na):
                for j in range(nb):
                    v=n+i*(nb+1)+j;f=[v,v+nb+1,v+nb+2,v,v+nb+2,v+1];I+=f if sg>0 else [f[0],f[2],f[1],f[3],f[5],f[4]]
            n=len(P)
    P=np.array(P);N=np.array(N)
    if R3 is not None: P=P@R3.T;N=N@R3.T
    return P+c,N,np.array(U),np.array(I)
def box(room,mat,c,s,R3=None,grp='u',seg=.5): addmesh(room,mat,*boxgeo(c,s,R3,TILE.get(mat,1),seg),grp)
def tubegeo(pts,r,seg,tile):
    pts=[np.array(p,float) for p in pts];Q=[]
    # resample + rounded corners
    path=[pts[0]]
    for i in range(1,len(pts)-1):
        a,b,c=pts[i-1],pts[i],pts[i+1];d1=(a-b)/np.linalg.norm(a-b);d2=(c-b)/np.linalg.norm(c-b);k=min(r*2.2,np.linalg.norm(a-b)*.45,np.linalg.norm(c-b)*.45)
        for t in np.linspace(0,1,5): path.append((1-t)**2*(b+d1*k)+2*t*(1-t)*b+t*t*(b+d2*k))
    path.append(pts[-1]);out=[path[0]]
    for i in range(1,len(path)):
        L=np.linalg.norm(path[i]-path[i-1]);m=max(1,int(L/.55))
        for j in range(1,m+1): out.append(path[i-1]+(path[i]-path[i-1])*j/m)
    path=out;P=[];N=[];U=[];I=[];L=0;up=None
    for i,p in enumerate(path):
        d=path[min(i+1,len(path)-1)]-path[max(i-1,0)];d/=np.linalg.norm(d)
        if up is None: up=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);
        up=up-d*(up@d);up/=np.linalg.norm(up);w=np.cross(d,up)
        if i: L+=np.linalg.norm(p-path[i-1])
        for k in range(seg+1):
            a=2*math.pi*k/seg;nn=up*math.cos(a)+w*math.sin(a);P.append(p+nn*r);N.append(nn);U.append((k/seg*max(1,round(2*math.pi*r/tile)),L/tile))
    for i in range(len(path)-1):
        for k in range(seg): v=i*(seg+1)+k;I+=[v,v+1,v+seg+2,v,v+seg+2,v+seg+1]
    return P,N,U,I
def build():
    for rid,q in R.items():
        x0,x1,z0,z1=q['x0']+T,q['x1']-T,q['z0']+T,q['z1']-T;lo,hi=span(rid);w,d,h=x1-x0,z1-z0,hi-lo
        wl=q['wall'];dh=1.25
        bands={'dado':[(0,'dado'),(dh,'plaster')],'tile':[(0,'tile'),(2.1,'plaster')],'panelw':[(0,'panelw'),(1.1,'plaster')],'brick':[(0,'brick')],'concw':[(0,'concw')]}[wl]
        if 'ramp' in q: bands=[(0,'plaster')] if wl!='brick' else bands
        # floor
        if 'ramp' in q:
            ax,t0,t1,y0,y1=q['ramp'];n=round(abs(y1-y0)/.165);dt=(t1-t0)/n;dy=(y1-y0)/n
            A,B=(q['x0']+T,q['x1']-T) if ax=='x' else (q['z0']+T,q['z1']-T)
            if t0>t1: A,B=B,A
            def fl(a,b,y,m='step'):
                a,b=min(a,b),max(a,b)
                if ax=='x': surf((a,y,z1),(1,0,0),(0,0,-1),b-a,d,rid,[(0,0,b-a,d,m)],(a,z1))
                else: surf((x0,y,b),(1,0,0),(0,0,-1),w,b-a,rid,[(0,0,w,b-a,m)],(x0,b))
            fl(A,t0,y0,q['fl']);fl(t1,B,y1,q['fl'])
            for i in range(n):
                a,b=t0+dt*i,t0+dt*(i+1);yt=y0+dy*(i+1) if dy>0 else y0+dy*i
                if dy<0 and i==0: yt=y0
                yy=y0+dy*(i+1) if dy>0 else y0+dy*i
                fl(a,b,yy if dy>0 else y0+dy*(i+0),'step') if not(dy<0) else fl(a,b,y0+dy*(i+1),'step')
                yl=min(y0+dy*i,y0+dy*(i+1));H=abs(dy);sgn=1 if dt>0 else -1
                # riser at a facing toward lower side
                if ax=='x':
                    if dy<0: surf((a,yl,z1) ,(0,0,-1),(0,1,0),d,H,rid,[(0,0,d,H,'step')]) if dt>0 else surf((a,yl,z0),(0,0,1),(0,1,0),d,H,rid,[(0,0,d,H,'step')])
                else: surf((x0,yl,a),(1,0,0),(0,1,0),w,H,rid,[(0,0,w,H,'step')])
            # handrail
            for off in((z0+.09),(z1-.09)) if ax=='x' else ((x0+.09),(x1-.09)):
                p=[(t0,y0+.92),(t1,y1+.92)];pts=[[a,y,off] if ax=='x' else [off,y,a] for a,y in p];tb=tubegeo(pts,.025,8,1);addmesh(rid,'doorg',*tb)
        elif 'pit' in q:
            a0,a1,b0,b1,py=q['pit'];surf((x0,q['y'],z1),(1,0,0),(0,0,-1),w,d,rid,cut(w,d,[(a0-x0,z1-b1,a1-x0,z1-b0)],[(0,q['fl'])]),(x0,z1))
            D=q['y']-py;surf((a0,py,b1),(1,0,0),(0,0,-1),a1-a0,b1-b0,rid,[(0,0,a1-a0,b1-b0,'poolt')],(a0,b1))
            surf((a0,py,b0),(1,0,0),(0,1,0),a1-a0,D,rid,[(0,0,a1-a0,D,'poolt')]);surf((a1,py,b1),(-1,0,0),(0,1,0),a1-a0,D,rid,[(0,0,a1-a0,D,'poolt')])
            surf((a0,py,b1),(0,0,-1),(0,1,0),b1-b0,D,rid,[(0,0,b1-b0,D,'poolt')]);surf((a1,py,b0),(0,0,1),(0,1,0),b1-b0,D,rid,[(0,0,b1-b0,D,'poolt')])
            for (cx,cz,sx,sz) in(((a0+a1)/2,b0-.12,a1-a0+.5,.25),((a0+a1)/2,b1+.12,a1-a0+.5,.25),(a0-.12,(b0+b1)/2,.25,b1-b0),(a1+.12,(b0+b1)/2,.25,b1-b0)): box(rid,'tile',(cx,q['y']+.05,cz),(sx,.1,sz))
            for dx in(-.22,.22): addmesh(rid,'pipe',*tubegeo([[a1-2+dx,py,b0+.12],[a1-2+dx,.75,b0+.12],[a1-2+dx,.75,b0-.35],[a1-2+dx,0,b0-.35]],.022,8,1))
            for k in range(6): addmesh(rid,'pipe',*tubegeo([[a1-2.22,py+.25+k*.28,b0+.12],[a1-1.78,py+.25+k*.28,b0+.12]],.016,6,1))
        else: surf((x0,q['y'],z1),(1,0,0),(0,0,-1),w,d,rid,[(0,0,w,d,q['fl'])],(x0,z1))
        surf((x0,hi,z0),(1,0,0),(0,0,1),w,d,rid,[(0,0,w,d,q['ceil'])],(x0,z0),.7)
        # walls: n (z0, faces +z), s, w, e
        S={'n':((x0,lo,z0),(1,0,0),w,lambda t:t-x0,'z',q['z0']),'s':((x1,lo,z1),(-1,0,0),w,lambda t:x1-t,'z',q['z1']),'w':((x0,lo,z1),(0,0,-1),d,lambda t:z1-t,'x',q['x0']),'e':((x1,lo,z0),(0,0,1),d,lambda t:t-z0,'x',q['x1'])}
        for sd,(o,U,L,f,ax,c) in S.items():
            H=[]
            for p in OP:
                if rid in(p['a'],p['b']) and p['ax']==ax and abs(p['c']-c)<1e-6:
                    u=f(p['t']);H.append((u-p['w']/2,p['y']-lo,u+p['w']/2,p['y']-lo+p['h']))
            for wi in WIN:
                if wi['room']==rid and wi['side']==sd:
                    u=f(wi['t']);y=q['y']-lo+wi['s'];H.append((u-wi['w']/2,y,u+wi['w']/2,y+wi['h']));window(wi,rid,o,V3(*U),u,lo+y)
            surf(o,U,(0,1,0),L,h,rid,cut(L,h,H,bands),(0,0))
            if wl in('dado','tile','panelw') and 'ramp' not in q: # skirting + rail
                n=np.cross(V3(*U),[0,1,0]);segs=[(0,L)]
                for a,b,c1,d1 in H:
                    if b<.1: segs=[s for g in segs for s in((g[0],min(g[1],a-.09)),(max(g[0],c1+.09),g[1])) if s[1]-s[0]>.05]
                for a,b in segs:
                    m=V3(*o)+V3(*U)*(a+b)/2+n*.011;sz=np.abs(V3(*U))*(b-a)+np.abs(n)*.022+V3(0,.13,0);box(rid,'doorg' if wl!='panelw' else 'doord',m+V3(0,.065,0),sz,seg=.9)
    for p in OP: opening(p)
    for t in TUBE: addmesh(t['room'],t['mat'],*tubegeo(t['p'],t['r'],t['seg'],TILE.get(t['mat'],1)))
    snow()
def window(wi,rid,o,U,u,y):
    n=np.cross(U,[0,1,0]);D=.2;w,h=wi['w'],wi['h'];c=V3(*o)+U*(u-w/2);c[1]=y;out=-n*D
    surf(c+out,U,n,w,D,rid,[(0,0,w,D,'plaster')]) # sill (faces up): U x n
    surf(c+V3(0,h,0),U,-n,w,D,rid,[(0,0,w,D,'plaster')])
    surf(c+out,n,(0,1,0),D,h,rid,[(0,0,D,h,'plaster')]) if 0 else surf(c,-n,(0,1,0),D,h,rid,[(0,0,D,h,'plaster')])
    surf(c+U*w+out,n,(0,1,0),D,h,rid,[(0,0,D,h,'plaster')])
    g=c+out*.75;GLASS.append(dict(o=(g).tolist(),U=U.tolist(),w=w,h=h,room=rid,n=n.tolist()))
    ab=np.abs(U);an=np.abs(n);nx=2 if w<1.7 else 3
    F=lambda a,b,ww,hh,t=.05:box(rid,'frame',g+U*a+V3(0,b,0)+n*.01,ab*ww+an*t+V3(0,hh,0),seg=.6)
    F(.035,h/2,.07,h);F(w-.035,h/2,.07,h);F(w/2,.035,w,.07);F(w/2,h-.035,w,.07);F(w/2,h*.68,w,.05)
    for i in range(1,nx): F(w*i/nx,h/2,.055,h)
    for i in range(nx): F(w*(i+.5)/nx,h*.34,w/nx,.025,.03)
    box(rid,'frame',c+U*w/2+n*.03+V3(0,-.02,0),ab*(w+.16)+an*.12+V3(0,.04,0))
def opening(p):
    w,h=p['w'],p['h'];y=p['y'];ax=p['ax'];c=p['c'];t=p['t'];rid=p['a'] if p['a']!='mstair' else p['b'];D=2*T
    m='conc' if p['kind'] in('hatch','vault') or R[rid]['wall'] in('brick','concw') else 'plaster'
    if ax=='z':
        surf((t-w/2,y,c+T),(1,0,0),(0,0,-1),w,D,rid,[(0,0,w,D,R[rid]['fl'])],(t-w/2,c+T));surf((t-w/2,y+h,c-T),(1,0,0),(0,0,1),w,D,rid,[(0,0,w,D,m)])
        surf((t-w/2,y,c+T),(0,0,-1),(0,1,0),D,h,rid,[(0,0,D,h,m)]);surf((t+w/2,y,c-T),(0,0,1),(0,1,0),D,h,rid,[(0,0,D,h,m)])
    else:
        surf((c-T,y,t+w/2),(1,0,0),(0,0,-1),D,w,rid,[(0,0,D,w,R[rid]['fl'])],(c-T,t+w/2));surf((c-T,y+h,t-w/2),(1,0,0),(0,0,1),D,w,rid,[(0,0,D,w,m)])
        surf((c+T,y,t-w/2),(-1,0,0),(0,1,0),D,h,rid,[(0,0,D,h,m)]);surf((c-T,y,t+w/2),(1,0,0),(0,1,0),D,h,rid,[(0,0,D,h,m)])
    if p['kind']!='open' or m=='plaster':
        fm={'iron':'iron','vault':'iron','hatch':'metalr','dark':'doord'}.get(p['kind'],'doorg')
        for sg,rr in((-1,p['a'] if 0 else None),(1,None)):
            for (a,b,ww,hh) in((-w/2-.045,h/2,.09,h),(w/2+.045,h/2,.09,h),(0,h+.045,w+.18,.09)):
                cc=(t+a,y+b,c+sg*(T+.012)) if ax=='z' else (c+sg*(T+.012),y+b,t+a);s=(ww,hh,.028) if ax=='z' else (.028,hh,ww)
                # choose room on that side
                ra,rb=R[p['a']],R[p['b']];mid=lambda r:((r['x0']+r['x1'])/2 if ax=='x' else (r['z0']+r['z1'])/2)
                rr=p['a'] if (mid(ra)-c)*sg>0 else p['b'];box(rr,fm,cc,s,seg=.7)
def cyl(room,mat,c,ax,r,L,seg=28,cap=1,seglen=.5):
    c=V3(*c);a=np.zeros(3);a['xyz'.index(ax)]=1
    addmesh(room,mat,*tubegeo([c-a*L/2,c+a*L/2],r,seg,TILE.get(mat,1)))
    if cap:
        b=np.roll(a,1);d=np.cross(a,b)
        for sg in(-1,1):
            P=[];N=[];U=[];I=[];K=4
            for k in range(K+1):
                for i in range(seg+1):
                    t=2*math.pi*i/seg;v=(b*math.cos(t)+d*math.sin(t))*r*k/K;P.append(c+a*sg*L/2+v+a*sg*.12*r*(1-(k/K)**2));N.append(a*sg);U.append((v@b/TILE.get(mat,1),v@d/TILE.get(mat,1)))
            for k in range(K):
                for i in range(seg):
                    q=k*(seg+1)+i;f=[q,q+seg+1,q+seg+2,q,q+seg+2,q+1];I+=f if sg>0 else [f[0],f[2],f[1],f[3],f[5],f[4]]
            addmesh(room,mat,P,N,U,I)
def boiler(): # horizontal fire-tube boiler, front faces +x at x=-44.6
    y=R['boiler']['y'];r='boiler';cz=-2.6
    for x in(-49.4,-46.2): box(r,'brick',(x,y+.35,cz),(1.0,.7,2.3))
    box(r,'brick',(-47.6,y+.16,cz),(6.0,.32,2.7))
    cyl(r,'metalr',(-47.6,y+1.75,cz),'x',1.25,5.6,40)
    for x in(-50.1,-48.4,-46.7,-45.1): cyl(r,'iron',(x,y+1.75,cz),'x',1.285,.12,40,0)
    # front plate & doors
    cyl(r,'iron',(-44.75,y+1.75,cz),'x',1.32,.14,40)
    for k in range(20):
        a=2*math.pi*k/20;box(r,'pipe',(-44.66,y+1.75+1.22*math.sin(a),cz+1.22*math.cos(a)),(.07,.05,.05))
    for dz in(-.42,.42):
        box(r,'iron',(-44.58,y+1.15,cz+dz),(.12,.62,.7));box(r,'dark',(-44.515,y+1.15,cz+dz),(.01,.36,.44));box(r,'pipe',(-44.49,y+1.15,cz+dz*1.75),(.05,.5,.05));
    box(r,'iron',(-44.55,y+.55,cz),(.18,.34,1.5));box(r,'dark',(-44.455,y+.55,cz),(.01,.24,1.36))
    for dz,rr in((-.35,.13),(.02,.17),(.4,.13)): cyl(r,'pipe',(-44.6,y+2.35,cz+dz),'x',rr,.1,20)
    for x in(-48.6,-46.4): cyl(r,'pipe',(x,y+3.05,cz),'y',.16,.5,16)
    cyl(r,'rust',(-49.6,y+3.2,cz-1.4),'y',.34,.6,20) if 0 else None
    addmesh(r,'pipe',*tubegeo([[-44.5,y+.4,cz+1.5],[-44.5,y+2.6,cz+1.5],[-45.6,y+3.4,cz+1.0]],.05,8,1))
    box(r,'iron',(-44.3,y+.02,cz),(1.2,.04,2.4))
def heap(room,mat,cx,cy,cz,rx,rz,h,seed,n=22,rough=.12,tile=1):
    rs=np.random.RandomState(seed);ph=rs.rand(6,3)*6;P=[];U=[];I=[]
    for i in range(n+1):
        for j in range(n+1):
            u,v=2*i/n-1,2*j/n-1;d=math.sqrt(u*u+v*v);k=max(0,1-d);k=k*k*(3-2*k);nz=sum(math.sin((u*(k0+2)*2.1+p[0]))*math.cos((v*(k0+2)*1.9+p[1]))/(k0+1) for k0,p in enumerate(ph))*rough*min(1,k*3)
            P.append((cx+u*rx,cy+max(-.02,h*k+nz*h-.015),cz+v*rz));U.append((P[-1][0]/tile,P[-1][2]/tile))
    P=np.array(P)
    for i in range(n):
        for j in range(n): q=i*(n+1)+j;I+=[q,q+1,q+n+2,q,q+n+2,q+n+1]
    N=np.zeros_like(P);F=np.array(I).reshape(-1,3);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3): np.add.at(N,F[:,k],fn)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);addmesh(room,mat,P,N,U,I)
def coal():
    y=R['coal']['y'];heap('coal','coal',-48.6,y,11.4,4.0,2.4,1.9,3,40,.1);heap('coal','coal',-51.6,y,9.6,1.6,2.2,.9,5,24,.12);heap('boiler','coal',-46.0,R['boiler']['y'],-5.6,1.4,1.0,.45,6,20,.14)
def snow():
    for i,(rm,x,z,rx,rz,h) in enumerate([('lobby',-4.4,5.3,1.5,.9,.22),('lobby',0,5.5,2.4,.9,.35),('ward1',9.8,-7.9,1.2,.8,.2),('canteen',-10.4,-11.9,1.6,1.0,.3),('pool',-21.2,12.3,1.7,.8,.3),('ucorr',13.4,-16.5,.8,1.2,.25),('arch',-13.4,-11,.8,1.2,.22),('ward3',13.2,7.9,1.2,.8,.2),('coldst',-26,-12.4,2.2,.8,.35),('hib',39.8,6.2,1.4,1.2,.35),('hib',57.9,-10.2,1.6,1.2,.4),('estair',38.4,1.0,.9,.7,.2)]):
        q=R[rm];yy=q['y'] if 'ramp' not in q else q['ramp'][4];heap(rm,'snow',x,yy,z,rx,rz,h,20+i,20,.08,2)
def pack():
    it=sorted(range(len(SURF)),key=lambda i:-min(max(SURF[i]['lu'],SURF[i]['lv']),1e9));global DEN
    dn=DEN
    while True:
        x=y=sh=0;ok=True;its=[]
        for i in range(len(SURF)):
            s=SURF[i];w=max(4,int(math.ceil(s['lu']*dn*s['den'])))+1;h=max(4,int(math.ceil(s['lv']*dn*s['den'])))+1;r=h>w;its.append((i,(h if r else w),(w if r else h),r))
        its.sort(key=lambda a:(-a[2],-a[1]))
        for i,w,h,r in its:
            W,H=w+2*PADPX,h+2*PADPX
            if x+W>AT: x=0;y+=sh;sh=0
            if y+H>AT or W>AT: ok=False;break
            SURF[i]['lm']=(x+PADPX+.5,y+PADPX+.5,w-1,h-1,r);x+=W;sh=max(sh,H)
        if ok: break
        dn*=.97
    print('lightmap density',round(dn,2),'texel/m; surfaces',len(SURF),'rows used',y+sh)
def archmesh():
    """dict (room,mat)-> P,N,UV,LM,I"""
    M={}
    for s in SURF:
        n=np.cross(s['U'],s['V']);x,y,w,h,r=s['lm']
        for u0,v0,u1,v1,m in s['rects']:
            b=M.setdefault((s['room'],m),dict(P=[],N=[],U=[],L=[],I=[]));k=len(b['P']);tl=TILE[m]
            for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1)):
                b['P'].append(s['o']+s['U']*u+s['V']*v);b['N'].append(n);b['U'].append(((s['uvo'][0]+u)/tl,-(s['uvo'][1]+v)/tl))
                a,c=u/s['lu'],v/s['lv'];a,c=(c,a) if r else (a,c);b['L'].append(((x+a*w)/AT,(y+c*h)/AT))
            b['I']+=[k,k+1,k+2,k,k+2,k+3]
    return {k:{a:np.array(v,'f4' if a!='I' else 'u4') for a,v in b.items()} for k,b in M.items()}
if __name__=='__main__':
    build();pack();A=archmesh();print(len(A),'arch batches',sum(len(b['P']) for b in A.values()),'verts; unique',len(BOX),sum(b['n'] for b in BOX.values()),'verts; glass',len(GLASS))
