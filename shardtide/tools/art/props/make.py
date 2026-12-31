# 布景小物：直接用 numpy 生成网格。格式 nv ni | pos f32x3 | nrm f32x3 | rgba u8x4(线性色, a=随风摆动) | uv(光泽,湿度响应) f32x2 | idx i32
import numpy as np, struct, os
O='game/models/props/'; R=np.random.default_rng(5)
def lin(h): c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
class M:
    def __init__(s): s.p=[];s.n=[];s.c=[];s.u=[];s.i=[];s.k=0
    def add(s,p,n,c,i,a=0,g=0):
        p=np.asarray(p,float);n=np.asarray(n,float);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);c=np.broadcast_to(np.asarray(c,float),(len(p),3));a=np.broadcast_to(np.asarray(a,float),(len(p),))
        s.p.append(p);s.n.append(n);s.c.append(np.c_[np.sqrt(np.clip(c,0,1)),np.clip(a,0,1)]);s.u.append(np.c_[np.full(len(p),g),np.zeros(len(p))]);s.i.append(np.asarray(i).reshape(-1)+s.k);s.k+=len(p)
    def save(s,name):
        p=np.concatenate(s.p);i=np.concatenate(s.i).astype('<i4')
        # 统一成顺时针（Godot 正面）：按法线校正
        n=np.concatenate(s.n);t=i.reshape(-1,3);f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);d=(f*n[t].mean(1)).sum(1)>0;t[d]=t[d][:,[0,2,1]]
        with open(O+name+'.prop','wb') as f: f.write(struct.pack('<ii',len(p),t.size)+p.astype('<f4').tobytes()+n.astype('<f4').tobytes()+(np.concatenate(s.c)*255).astype('u1').tobytes()+np.concatenate(s.u).astype('<f4').tobytes()+t.astype('<i4').tobytes())
        print(name,len(t))
def noise(p,f,s): return sum(np.sin(p[:,0]*f*a+s*1.3+b)*np.sin(p[:,1]*f*a*1.1+s*2.1+b*2)*np.sin(p[:,2]*f*a*.9+s*.7+b*3)/a for a,b in((1,0),(2.1,1.7),(4.3,4.1)))
def grid(nu,nv,wrap=True):
    i=[]
    for v in range(nv-1):
        for u in range(nu if wrap else nu-1):
            a=v*nu+u;b=v*nu+(u+1)%nu;i+=[a,b,a+nu,b,b+nu,a+nu]
    return np.array(i)
def sphere(c,r,sx=1,sy=1,sz=1,nu=12,nv=7,f=0,s=0):
    v=np.linspace(0,np.pi,nv);u=np.linspace(0,2*np.pi,nu,endpoint=False);V,U=np.meshgrid(v,u,indexing='ij');n=np.c_[(np.sin(V)*np.cos(U)).ravel(),np.cos(V).ravel(),(np.sin(V)*np.sin(U)).ravel()]
    k=1+f*noise(n,2.2,s) if f else 1; p=n*np.array([sx,sy,sz])*r*(k[:,None] if f else 1)+c; return p,n/np.array([sx,sy,sz]),grid(nu,nv)
def tube(path,rad,k=7,cap=True):
    path=np.asarray(path,float);T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);x=np.cross(T,[.31,.2,.93]);x/=np.linalg.norm(x,axis=1,keepdims=True);y=np.cross(T,x);a=np.linspace(0,2*np.pi,k,endpoint=False);n=(x[:,None]*np.cos(a)[None,:,None]+y[:,None]*np.sin(a)[None,:,None]);p=path[:,None]+n*np.asarray(rad)[:,None,None];return p.reshape(-1,3),n.reshape(-1,3),grid(k,len(path))
def blade(m,b,d,l,w,c0,c1,sway=1,bend=.5,seg=3,g=0):
    d=np.asarray(d,float);d/=np.linalg.norm(d);h=np.array([d[0],0,d[2]]);hn=np.linalg.norm(h);h=h/hn if hn>.01 else np.array([1,0,0]);s=np.array([-h[2],0,h[0]]);p=[];col=[];a=[]
    for i in range(seg+1):
        t=i/seg;q=np.asarray(b)+d*l*t+h*bend*l*t*t*.6-np.array([0,1,0])*bend*l*t*t*.35;ww=w*(1-t**1.6)*(.6+.8*min(1,t*3)) if i<seg else 0
        p+=[q-s*ww,q+s*ww];col+=[np.asarray(c0)*(1-t)+np.asarray(c1)*t]*2;a+=[sway*t*t]*2
    ii=[];n=np.tile(np.array([0,1,0])+h*.35,(len(p),1))
    for i in range(seg): a0=i*2;ii+=[a0,a0+1,a0+2,a0+1,a0+3,a0+2]
    m.add(p,n,col,ii,a,g)
def ani(p,c,k=.2,f=3,s=1): return np.asarray(c)*(1+k*noise(p,f,s))[:,None]
bark,bark2=lin('5b4636'),lin('7d6852');N0,N1,N2=lin('26392c'),lin('4c6b45'),lin('83965a')
def pine(seed,name,H=4.2):
    r=np.random.default_rng(seed);m=M();t=np.linspace(0,1,12);path=np.c_[t**1.5*1.5*1.1+np.sin(t*5)*.16,t*H*.86,np.sin(t*3.4+seed)*.28];p,n,i=tube(path,.20*(1-t*.78)+.03+.10*np.exp(-t*14),8);m.add(p,n,ani(p,bark,.3,6),i,(p[:,1]/H)**2*.10)
    pads=[]
    for j in range(7):
        q=.40+.6*j/6;b=np.array([np.interp(q,t,path[:,k]) for k in range(3)]);an=j*2.39+seed;L=(1.25-.75*q)*1.15;d=np.array([np.cos(an)+.55,.12,np.sin(an)]);d/=np.linalg.norm(d);e=b+d*L*(0.15 if j==6 else 1)+[0,.18,0];s=np.linspace(0,1,5)[:,None];w=b+(e-b)*s-np.array([0,.10,0])*np.sin(s*np.pi);p,n,i=tube(w,np.linspace(.07,.025,5),5);m.add(p,n,bark,i,(p[:,1]/H)**2*.10);pads.append((e,.62+.42*(1-q)+r.random()*.12))
    for e,R0 in pads:
        sw=(e[1]/H)**2*.12;p,n,i=sphere(e,R0,1.15,.24,1,12,6,.18,seed);m.add(p,n,N0*1.25,i,sw)
        for _ in range(int(170*R0)):
            a=r.random()*6.28;q=np.sqrt(r.random());o=np.array([np.cos(a)*q*1.12,.24*np.sqrt(max(0,1-q*q))-.03,np.sin(a)*q])*R0;d=np.array([o[0]*1.1/R0,.62+r.random()*.5,o[2]*1.1/R0]);k=r.random();ln=.20+.14*r.random();c=(N1*(1-k)+N2*k)*1.25
            pp=e+o;dd=d/np.linalg.norm(d);s=np.cross(dd,r.normal(size=3));s/=np.linalg.norm(s);w=.055;m.add([pp-s*w,pp+s*w,pp+dd*ln],np.tile(d*.4+[0,1,0],(3,1)),[N0*1.1,N0*1.1,c],[0,1,2],[sw,sw,sw+.05])
    m.save(name)
pine(1,'wind_pine_0');pine(4,'wind_pine_1',3.4);pine(9,'wind_pine_2',4.8)
def bush(seed,name,flower,sz=1.):
    r=np.random.default_rng(seed);m=M()
    for j in range(5):
        a=j*1.26+seed;c=np.array([np.cos(a)*.34,.26+.10*r.random(),np.sin(a)*.34])*sz*(0 if j==0 else 1)+([0,.36*sz,0] if j==0 else 0);R0=.36*sz;p,n,i=sphere(c,R0*.86,1,.85,1,9,6,.2,j);m.add(p,n,N0*.85,i,p[:,1]*.10)
        for _ in range(95):
            v=r.normal(size=3);v[1]=abs(v[1])*1.0-.1;v/=np.linalg.norm(v);pp=c+v*R0*.9;s=np.cross(v,r.normal(size=3));s/=np.linalg.norm(s);k=r.random();u=np.cross(v,s);col=(N1*(1-k)+N2*1.05*k);l=.085*sz;q=[pp-u*l*.5,pp+s*l*.45+v*.02,pp+u*l+v*.05,pp-s*l*.45+v*.02];m.add(q,np.tile(v*.5+[0,.9,0],(4,1)),[col*.7,col,col*1.15,col],[0,1,2,0,2,3],pp[1]*.14)
        if flower is not None:
            for _ in range(9):
                v=r.normal(size=3);v[1]=abs(v[1])+.3;v/=np.linalg.norm(v);pp=c+v*R0*1.03;s=np.cross(v,[.3,.1,.9]);s/=np.linalg.norm(s);u=np.cross(v,s);w=.05*sz;m.add([pp-s*w,pp+u*w,pp+s*w,pp-u*w,pp+v*.02],np.tile(v+[0,.6,0],(5,1)),[flower]*4+[lin('f1d27a')],[0,1,4,1,2,4,2,3,4,3,0,4],pp[1]*.14)
    m.save(name)
bush(1,'shrub_0',lin('e9c9c4'));bush(2,'shrub_1',None,.8);bush(3,'shrub_2',lin('e6e0c8'),1.15)
def tuft(seed,name,n,l,w,c0,c1,plume=None,fl=None,sp=.28,lean=.35):
    r=np.random.default_rng(seed);m=M()
    for j in range(n):
        a=r.random()*6.28;q=np.sqrt(r.random())*sp;b=np.array([np.cos(a)*q,0,np.sin(a)*q]);L=l*(.65+.5*r.random());d=np.array([np.cos(a)*lean*(.4+q/sp),1,np.sin(a)*lean*(.4+q/sp)])+r.normal(size=3)*.08;k=r.random()*.35;blade(m,b,d,L,w,c0,np.asarray(c1)*(1-k)+lin('c9b878')*k,1,.55,3)
    if plume is not None:
        for j in range(plume[0]):
            a=r.random()*6.28;b=np.array([np.cos(a),0,np.sin(a)])*sp*.5;d=np.array([np.cos(a)*.22+.12,1,np.sin(a)*.22]);d/=np.linalg.norm(d);L=l*1.35*(.8+.35*r.random());path=b+d*np.linspace(0,1,4)[:,None]*L;p,nn,i=tube(path,[.010]*4,3);m.add(p,nn,c1,i,(p[:,1]/L)**2*.8);e=path[-1]
            for z in range(plume[1]):
                t=z/plume[1];an=z*2.4;o=np.array([np.cos(an),1.4,np.sin(an)]);blade(m,e-d*(1-t)*plume[2],o,.13*(1.2-t*.7)*plume[3],.022*plume[3],plume[4],np.asarray(plume[4])*1.25,1.0,.5,2)
    if fl is not None:
        for j in range(fl[0]):
            a=r.random()*6.28;b=np.array([np.cos(a),0,np.sin(a)])*sp*r.random();h=l*(.75+.4*r.random());p0=b+[0,h,0];p,nn,i=tube([b,b+[0,h*.5,0],p0],[.008]*3,3);m.add(p,nn,c1,i,(p[:,1]/h)**2*.5)
            for z in range(6): an=z*1.047;o=np.array([np.cos(an),.35,np.sin(an)])*.075;s=np.array([-np.sin(an),0,np.cos(an)])*.026;m.add([p0,p0+o*.6-s,p0+o,p0+o*.6+s],np.tile([0,1,0],(4,1)),[lin('e8c25a')]+[fl[1]]*3,[0,1,2,0,2,3],.5)
    m.save(name)
G0,G1=lin('3c4128'),lin('8f8c4e')
tuft(1,'grass_tuft_0',26,.62,.020,G0,G1,sp=.30);tuft(2,'grass_tuft_1',18,.50,.018,G0,lin('7d8c4e'),fl=(7,lin('ddd9ee')),sp=.34);tuft(3,'grass_tuft_2',18,.48,.018,G0,lin('8a9450'),fl=(8,lin('f0e6d2')),sp=.38)
tuft(4,'pampas_0',46,1.05,.022,lin('4a4c2e'),lin('a39a58'),plume=(9,16,.55,1.15,lin('e6d8bb')),sp=.26,lean=.55)
tuft(5,'reed_0',34,1.15,.020,lin('3b4a2c'),lin('8c9a55'),plume=(12,7,.22,.62,lin('7a5638')),sp=.55,lean=.14);tuft(6,'reed_1',26,.95,.020,lin('3b4a2c'),lin('97a05e'),plume=(8,7,.2,.6,lin('86603f')),sp=.42,lean=.16)
clay,clay2,soot=lin('a9684a'),lin('c08a63'),lin('3a2c27')
def saggar(m,c,r0,h,tilt=(0,0),brk=0,seed=0,col=clay):
    r=np.random.default_rng(seed);k=18;a=np.linspace(0,2*np.pi,k,endpoint=False);top=np.full(k,h)
    if brk: top-=brk*h*np.clip(np.sin(a+seed)+.35*np.sin(3*a+seed),0,1)
    prof=[(r0,0*top),(r0*1.02,top*.5),(r0,top-.03),(r0*.97,top),(r0*.86,top),(r0*.85,top*.55),(r0*.84,0*top+.05)];P=[];Nn=[];nd=[(1,0),(1,0),(1,.3),(.2,1),(-.2,1),(-1,0),(-1,.3)]
    for (rr,y),(nx,ny) in zip(prof,nd): P.append(np.c_[np.cos(a)*rr,y,np.sin(a)*rr]);Nn.append(np.c_[np.cos(a)*nx,np.full(k,ny),np.sin(a)*nx])
    P=np.concatenate(P);Nn=np.concatenate(Nn);x,z=tilt;Rx=np.array([[1,0,0],[0,np.cos(x),-np.sin(x)],[0,np.sin(x),np.cos(x)]]);Rz=np.array([[np.cos(z),-np.sin(z),0],[np.sin(z),np.cos(z),0],[0,0,1]]);A=Rx@Rz;Q=P@A.T;Q[:,1]-=min(0,Q[:,1].min()+.02) if (x or z) else 0;c2=ani(Q+np.array(c),col*(1+.18*(r.random()-.5)),.22,5,seed);c2[k*5:]=soot;m.add(Q+c,Nn@A.T,c2,grid(k,7))
m=M()
for j,(x,z,h) in enumerate([(-.55,0,3),(.05,.1,2),(.62,-.05,4),(.25,.72,1),(-.35,.68,1)]):
    for q in range(h): saggar(m,[x+.03*np.sin(j+q),q*.33,z+.03*np.cos(j*2+q)],.30,.32,seed=j*7+q,brk=.55 if q==h-1 and j%2==0 else 0,col=clay if (j+q)%3 else clay2)
saggar(m,[-1.05,.05,.45],.28,.32,(1.35,.4),0,40,clay2);m.save('saggar_heap_0')
m=M()
for x in range(7):
    h=[3,4,4,3,2,3,1][x]
    for q in range(h): saggar(m,[(x-3)*.57+.02*np.sin(q*3+x),q*.31,.04*np.sin(x*2+q)],.29,.31,seed=x*9+q,brk=.5 if q==h-1 and x%2 else 0,col=clay if (x+q)%4 else clay2)
saggar(m,[1.7,.03,.62],.27,.31,(.2,1.4),.4,77);m.save('saggar_wall_0')
# 残窑拱砖
m=M();a=np.linspace(-.15,1.75,8)
for q in range(3):
    for j,t in enumerate(a):
        if q==2 and j>5: continue
        c=np.array([np.cos(t)*1.0-.5,np.sin(t)*1.0,(q-1)*.36]);x=np.array([np.cos(t),np.sin(t),0]);y=np.array([-np.sin(t),np.cos(t),0]);z=np.array([0,0,1]);hx,hy,hz=.12,.125,.17;col=[clay,lin('8c523b'),clay2][(j*2+q)%3]*(.85+.3*R.random())
        for ax,s,(u,hu),(v,hv) in((x,hx,(y,hy),(z,hz)),(y,hy,(x,hx),(z,hz)),(z,hz,(x,hx),(y,hy))):
            for sg in(1,-1): P=[c+ax*s*sg+u*hu*i+v*hv*k for i,k in((-1,-1),(1,-1),(1,1),(-1,1))];m.add(P,np.tile(ax*sg,(4,1)),soot if ax is x and sg<0 else col,[0,1,2,0,2,3])
m.save('kiln_shard_0')
def shards(name,seed,cols,n,sp,g):
    r=np.random.default_rng(seed);m=M()
    for j in range(n):
        a=r.random()*6.28;d=np.sqrt(r.random())*sp;s=.09+.17*r.random();c=np.array([np.cos(a)*d,.01,np.sin(a)*d]);k=6;an=np.sort(r.random(k)*6.28);P=[[0,.09*s*4*.3,0]]+[[np.cos(t)*s*(.6+.4*r.random()),0,np.sin(t)*s*(.6+.4*r.random())] for t in an];P=np.array(P);x=r.normal()*.35;P[:,1]+=P[:,0]*x+.03+abs(x)*s*.6;I=[];[I.extend([0,1+i,1+(i+1)%k]) for i in range(k)];col=cols[j%len(cols)];m.add(P+c,np.tile([-x,1,0],(k+1,1)),col,I,0,g);B=P.copy();B[:,1]-=.03;S=np.concatenate([P[1:],B[1:]]);m.add(S+c,np.r_[P[1:]*[1,0,1],P[1:]*[1,0,1]]+1e-4,lin('d8cfc0'),grid(k,2))
    m.save(name)
shards('potsherd_0',3,[lin('9fc4b4'),lin('dfe6de'),lin('2f56a8')],16,.8,.8);shards('potsherd_1',8,[lin('a9684a'),lin('d4a071'),lin('4a3a34')],14,.8,.3)
# 老木桩与漂木
w0,w1=lin('6b5d4e'),lin('9a8d7a')
def post(name,seed,hs):
    m=M();r=np.random.default_rng(seed)
    for j,h in enumerate(hs):
        x=(j-len(hs)/2+.5)*.62;l=r.normal(size=2)*.10;t=np.linspace(-.3,1,9);P=np.c_[x+l[0]*t*h,t*h,l[1]*t*h+.1*r.normal()];rad=np.full(9,.105)*(1-.15*t);p,n,i=tube(P,rad,8);p+=n*noise(p,7,seed+j)[:,None]*.012;col=ani(p,w0*(1-.0)+0,.3,9,j);k=np.clip((p[:,1]-h*.45)/(h*.4),0,1)[:,None];m.add(p,n,col*(1-k)*.75+col*k*1.5,i);e=P[-1];q=np.linspace(0,6.28,8,endpoint=False);m.add(np.r_[[e+[0,.03,0]],np.c_[e[0]+np.cos(q)*.09,np.full(8,e[1]),e[2]+np.sin(q)*.09]],np.tile([0,1,0],(9,1)),w1*1.1,np.array([[0,1+i,1+(i+1)%8] for i in range(8)]))
        for z in range(16): a=r.random()*6.28;y=h*(.08+.36*r.random());c=[P[0,0]+l[0]*y+np.cos(a)*.11,y,P[0,2]+l[1]*y+np.sin(a)*.11];pp,nn,ii=sphere(c,.028+.018*r.random(),1,1,1,5,4);m.add(pp,nn,lin('cfc8b8'),ii)
    if len(hs)>1: y=min(hs)*.72;s=np.linspace(0,1,8);x0=-(len(hs)/2-.5)*.62;P=np.c_[x0+s*(len(hs)-1)*.62,y-.10*np.sin(s*np.pi*(len(hs)-1))**2,np.full(8,.10)];p,n,i=tube(P,[.022]*8,5);m.add(p,n,lin('a08a5e'),i)
    m.save(name)
post('old_post_0',2,[1.5,1.1,1.35]);post('sunken_post_0',5,[2.2,1.8]);post('sunken_post_1',6,[2.5])
def drift(name,seed):
    m=M();r=np.random.default_rng(seed);t=np.linspace(-1,1,14);P=np.c_[t*1.25,.12+.10*np.sin(t*3+seed),.22*np.sin(t*2+seed)];p,n,i=tube(P,.14*(1-.45*abs(t)**2)*(1-.25*t),8);p+=n*noise(p,5,seed)[:,None]*.025;m.add(p,n,ani(p,w1,.28,8,seed),i)
    for j in range(4): q=-.7+j*.45;b=np.array([q*1.25,.15,.2*np.sin(q*2+seed)]);d=np.array([.4*r.normal(),.5+.3*r.random(),(-1)**j*.8]);s=np.linspace(0,1,5)[:,None];pp,nn,ii=tube(b+d*s*.6+np.array([0,.1,0])*np.sin(s*3),np.linspace(.06,.015,5),5);m.add(pp,nn,ani(pp,w1*1.08,.25,8,j),ii)
    for j in range(14): a=r.random()*6.28;c=np.array([r.normal()*.7,.01,r.normal()*.28]);blade(m,c,[np.cos(a),.12,np.sin(a)],.32,.03,lin('3e3a22'),lin('5d5a2c'),0,.1,3,.4)
    m.save(name)
drift('driftwood_0',1);drift('driftwood_1',5)
m=M()
for j in range(95):
    a=R.random()*6.28;d=np.sqrt(R.random())*1.1;y=.10*(1-(d/1.1)**2);s=.035+.05*R.random();c=np.array([np.cos(a)*d*1.3,y,np.sin(a)*d*.8]);col=[lin('ece4d6'),lin('d9c3ae'),lin('c5a892'),lin('8d8a92')][j%4];k=7;an=np.linspace(-1.2,1.2,k)+R.random()*6;P=np.r_[[[0,.015,0]],np.c_[np.cos(an)*s*1.3,np.full(k,.0)+.02*np.sin(np.arange(k)*3.1),np.sin(an)*s*1.3]];P[1:4:2,1]+=.01;m.add(P+c+[0,.02,0],np.c_[P[:,0]*3,np.full(k+1,1),P[:,2]*3],np.r_[[col*.7],np.tile(col,(k,1))],[[0,1+i,2+i] for i in range(k-1)],0,.35)
m.save('shell_bank_0')
m=M();k=22;a=np.linspace(0,2*np.pi,k,endpoint=False);rr=1+.14*np.sin(a*3)+.08*np.sin(a*5+1);m.add(np.r_[[[0,.05,0]],np.c_[np.cos(a)*rr*1.1,np.full(k,.05),np.sin(a)*rr*.8]],np.tile([0,1,0],(k+1,1)),np.r_[[lin('28494a')],np.tile(lin('4b6a62'),(k,1))],[[0,1+i,1+(i+1)%k] for i in range(k)],0,1)
for j in range(22): t=j/22*6.28;p,n,i=sphere([np.cos(t)*1.16,.02,np.sin(t)*.88],.10+.10*R.random(),1.2,.75,1,7,5,.25,j);m.add(p,n,ani(p,lin('6f675a'),.25,6,j),i)
for j in range(26): t=R.random()*6.28;c=[np.cos(t)*1.0,.06,np.sin(t)*.75];blade(m,c,[-np.cos(t)*.8,.4,-np.sin(t)*.8],.28,.03,lin('3d4a26'),lin('7a8438'),.2,.4,3,.5)
for j in range(4): t=j*1.7;c=np.array([np.cos(t)*.55,.07,np.sin(t)*.38]);an=np.linspace(0,6.28,10,endpoint=False);rad=np.where(np.arange(10)%2,.035,.10);m.add(np.r_[[c+[0,.03,0]],c+np.c_[np.cos(an)*rad,np.zeros(10),np.sin(an)*rad]],np.tile([0,1,0],(11,1)),lin('c4583a'),[[0,1+i,1+(i+1)%10] for i in range(10)],0,.2)
m.save('tide_pool_0')
def patch(m,c,Rm,rad,a0,a1,b0,b1,out,inn,seed,g):
    r=np.random.default_rng(seed);nu,nv=6,5;U,V=np.meshgrid(np.linspace(a0,a1,nu),np.linspace(b0,b1,nv));U=U+r.normal(size=U.shape)*.05*((U==a0)|(U==a1));V=V+r.normal(size=V.shape)*.09*((V==b0)|(V==b1));n=np.c_[(np.sin(V)*np.cos(U)).ravel(),np.cos(V).ravel(),(np.sin(V)*np.sin(U)).ravel()]
    P=n*rad;Q=n*(rad-.030);ctr=P.mean(0);I=grid(nu,nv,False);f=lambda X:(X-ctr)@Rm.T+c
    band=np.abs(V.ravel()-(b0+b1)/2)<.12*(b1-b0)*2;co=np.where(band[:,None],lin('2f56a8') if g>.5 else lin('6e3a26'),out);m.add(f(P),n@Rm.T,co,I,0,g);m.add(f(Q),-n@Rm.T,inn,I,0,g*.4)
    ring=[i for i in range(nu)]+[nu*(j+1)-1 for j in range(1,nv)]+[nu*nv-1-i for i in range(1,nu)]+[nu*j for j in range(nv-2,0,-1)];k=len(ring);nn=(n[ring]@Rm.T);d=(f(P)[ring]-c);m.add(np.r_[f(P)[ring],f(Q)[ring]],np.r_[d,d]+[0,.3,0],inn*1.1,grid(k,2),0,0)
def rot(r):
    q=r.normal(size=4);q/=np.linalg.norm(q);w,x,y,z=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def pile(name,seed,out,inn,g):
    m=M();r=np.random.default_rng(seed)
    t=np.array([[1,0,0],[0,.90,-.42],[0,.42,.90]])  # 半截瓶腹，斜躺
    patch(m,np.array([.02,.20,.0]),t@np.diag([1,-1,-1.]),.34,0,4.4,1.75,2.75,out,inn,seed,g);patch(m,np.array([-.26,.13,.22]),rot(r),.30,0,1.5,.9,1.9,out,inn,seed+1,g)
    for j in range(8):
        a=j*.8+r.random()*.5;d=.30+.28*r.random();patch(m,np.array([np.cos(a)*d,.06+.06*r.random(),np.sin(a)*d]),rot(r),.22+.10*r.random(),0,.7+.5*r.random(),1.1,1.7+.4*r.random(),out*(.85+.3*r.random()),inn,seed*9+j,g)
    m.save(name)
pile('sherd_pile_0',3,lin('9cc4b4'),lin('e9e2d2'),.8);pile('sherd_pile_1',7,lin('b07a55'),lin('caa27d'),.25)
