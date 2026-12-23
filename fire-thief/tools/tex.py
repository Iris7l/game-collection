# 三个区域的地面与墙面：手绘感的石板，连同法线
import numpy as np,cv2,sys
N=1024;O='assets/t/'
def fbm(seed,base=4,oct=6,p=.5):
    r=np.random.default_rng(seed);o=np.zeros((N,N),'f4');a=1;s=0
    for k in range(oct):
        n=base*2**k;g=r.random((n,n)).astype('f4');g=np.pad(g,((0,1),(0,1)),'wrap');g=np.pad(g,2,'wrap') if 0 else g
        G=np.tile(g[:-1,:-1],(3,3));q=cv2.resize(G,(N*3,N*3) if n<200 else (N*3,N*3),interpolation=cv2.INTER_CUBIC)[N:2*N,N:2*N];o+=q*a;s+=a;a*=p
    return o/s
def cells(rects):
    """rects: (x0,y0,x1,y1) 0..1，可越界；返回到边缘的距离与编号"""
    d=np.full((N,N),-1.,'f4');ID=np.zeros((N,N),int);yy,xx=np.mgrid[0:N,0:N].astype('f4')/N
    for i,(a,b,c,e) in enumerate(rects):
        for ox in(-1,0,1):
            for oy in(-1,0,1):
                X0,X1,Y0,Y1=[int(np.clip(v*N,0,N)) for v in(a+ox,c+ox,b+oy,e+oy)]
                if X1<=X0 or Y1<=Y0:continue
                x=xx[Y0:Y1,X0:X1];y=yy[Y0:Y1,X0:X1];q=np.minimum(np.minimum(x-a-ox,c+ox-x),np.minimum(y-b-oy,e+oy-y));d[Y0:Y1,X0:X1]=q;ID[Y0:Y1,X0:X1]=i+1
    return d,ID
def flag(seed,n=5):
    r=np.random.default_rng(seed);occ=np.zeros((n*2,n*2),bool);R=[];m=n*2
    for y in range(m):
        for x in range(m):
            if occ[y,x]:continue
            for w,h in r.permutation([(2,2),(3,2),(2,3),(1,2),(2,1),(1,1)]).tolist():
                X=[(x+i)%m for i in range(w)];Y=[(y+j)%m for j in range(h)]
                if x+w<=m and y+h<=m and not occ[np.ix_(Y,X)].any():
                    occ[np.ix_(Y,X)]=1;R.append((x/m,y/m,(x+w)/m,(y+h)/m));break
            else:occ[y,x]=1;R.append((x/m,y/m,(x+1)/m,(y+1)/m))
    return R
def paint(d,ID,pal,seed,gap,bev,crack=.5,rough=1.):
    r=np.random.default_rng(seed);n=fbm(seed+1,4,7);n2=fbm(seed+2,16,5);warp=(fbm(seed+3,8,4)-.5)*.018;d=d+warp;h=np.clip((d-gap)/bev,0,1);h=h*h*(3-2*h)
    tone=r.random(ID.max()+2)[ID];hue=r.random(ID.max()+2)[ID];tilt=(r.random((ID.max()+2,2))-.5)[ID];yy,xx=np.mgrid[0:N,0:N]/N
    c1,c2,c3,mort=[np.array(p,'f4') for p in pal];q=np.clip(.55*tone+.6*n-.1,0,1)[...,None];col=c1*(1-q)+c2*q;col=col*(1-.35*(hue>.72)[...,None])+c3*(.35*(hue>.72))[...,None]
    # 笔触：几档明暗，边缘清楚
    st=np.floor((n2*.6+n*.6)*7)/7;col*=(.80+.42*st)[...,None]
    # 裂纹
    ck=np.abs(fbm(seed+5,5,6,.55)-.5);cm=np.clip(1-ck/.012,0,1)*(fbm(seed+6,3,3)>1-crack)*(h>.6);col*=(1-.62*cm)[...,None];H=h*.8+n2*.10*rough-cm*.35+(tilt[...,0]*(xx*8%1)+tilt[...,1]*(yy*8%1))*.05
    # 受光的棱
    gy,gx=np.gradient(cv2.GaussianBlur(h.astype('f4'),(0,0),1.6));ed=np.clip((-gx-gy*1.3)*26,-1,1);col*=(1+.38*np.clip(ed,0,1)-.3*np.clip(-ed,0,1))[...,None]
    m=np.clip(1-h*1.6,0,1)[...,None]*.8;col=col*(1-m)+mort*m;return np.clip(col,0,1),H.astype('f4'),h
def normal(H,k=5.):
    H=cv2.GaussianBlur(np.tile(H,(3,3))[N-8:2*N+8,N-8:2*N+8],(0,0),1.1)[8:-8,8:-8];gx=(np.roll(H,-1,1)-np.roll(H,1,1))*k;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*k;n=np.stack([-gx,gy,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
def out(n,c,H,k=5.,em=None):
    a=np.concatenate([c,em[...,None] if em is not None else np.ones((N,N,1))],-1)
    cv2.imwrite(O+n+'.webp',(np.clip(c[...,::-1],0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(O+n+'_n.webp',(normal(H,k)[...,::-1]*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88])
    if em is not None:cv2.imwrite(O+n+'_e.webp',(np.clip(em,0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84])
def rows(seed,nr,nc):
    r=np.random.default_rng(seed);R=[];y=0
    hs=r.uniform(.8,1.3,nr);hs/=hs.sum()
    for i in range(nr):
        ws=r.uniform(.6,1.4,nc);ws/=ws.sum();x=r.random()*.2-.1
        for w in ws:R.append((x,y,x+w,y+hs[i]));x+=w
        y+=hs[i]
    return R
# 沉渠：青灰石板，缝里有苔
d,I=cells(flag(3,4));c,H,h=paint(d,I,[(.17,.25,.27),(.38,.47,.46),(.24,.40,.38),(.05,.09,.10)],11,.006,.018)
ms=np.clip((fbm(21,5,6)-.52)*7,0,1)*np.clip(1.25-h*.9,0,1);c=c*(1-ms[...,None]*.8)+np.array([.18,.36,.20])*ms[...,None]*.8*(.7+.6*fbm(22,32,3)[...,None]);H+=ms*.12;out('f0',c,H)
d,I=cells(rows(5,6,4));c,H,h=paint(d,I,[(.13,.20,.23),(.32,.41,.42),(.20,.33,.32),(.03,.06,.07)],31,.005,.016);v=np.clip((fbm(23,6,5)-.5)*5,0,1);c=c*(1-v[...,None]*.5)+np.array([.10,.26,.22])*v[...,None]*.5;out('w0',c,H,6)
# 炉城：铁板与砖，缝里透火
d,I=cells(flag(8,4));c,H,h=paint(d,I,[(.14,.115,.125),(.34,.29,.29),(.36,.235,.18),(.06,.035,.035)],41,.006,.014,.7)
yy,xx=np.mgrid[0:N,0:N]/N
em=np.clip(1-h*2.2,0,1)*np.clip((fbm(43,4,5)-.60)*7,0,1);c=c*(1-em[...,None])+np.array([.95,.34,.06])*em[...,None];out('f1',c,H,5,em)
d,I=cells(rows(9,8,5));c,H,h=paint(d,I,[(.15,.10,.10),(.36,.25,.22),(.28,.20,.19),(.04,.02,.02)],51,.005,.012,.6);em=np.clip(1-h*2.2,0,1)*np.clip((fbm(53,3,5)-.6)*8,0,1);c=c*(1-em[...,None])+np.array([.95,.34,.06])*em[...,None];out('w1',c,H,6,em)
# 无光庭：黑白大理石菱格，嵌金线
g=4;u=(xx+yy)*g/2*1.0;v=(xx-yy)*g/2;u=(xx*g+yy*g)/2*2;v=(xx*g-yy*g)/2*2;fu,fv=u%1,(v+100)%1;d=np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv));k=(np.floor(u)+np.floor(v+100)).astype(int)%2;n=fbm(61,4,7);vein=np.clip(1-np.abs(fbm(62,4,7,.6)-.5)/.014,0,1)*(fbm(63,3,3)>.45)
A=np.array([.105,.095,.15]);B=np.array([.27,.25,.33]);c=np.where(k[...,None]==0,A,B)*(.72+.6*np.floor((n*.7+fbm(64,14,4)*.5)*7)[...,None]/7);c=c*(1-vein[...,None]*.6)+np.where(k[...,None]==0,np.array([.60,.48,.78]),np.array([.16,.13,.22]))*vein[...,None]*.6
gold=np.clip(1-(d-.012)/.010,0,1)*(d>.0);gt=np.clip(.6+.8*(fbm(65,20,4)-.4),.25,1.2);c=c*(1-gold[...,None])+np.array([.80,.58,.24])*(gold*gt)[...,None];H=np.clip(d/.03,0,1)*.4+n*.05;out('f2',c,H,4)
d,I=cells(rows(15,4,3));c,H,h=paint(d,I,[(.10,.09,.17),(.27,.24,.37),(.20,.15,.30),(.03,.02,.05)],71,.004,.012,.3,.5);b=((yy*4)%1);gl=(np.abs(yy-.12)<.012)|(np.abs(yy-.86)<.012);c[gl]=np.array([.72,.50,.20])*(.6+.6*fbm(72,20,4)[gl][:,None]);H[gl]+=.4;out('w2',c,H,6)
import glob,os;print({os.path.basename(p):os.path.getsize(p)//1024 for p in glob.glob(O+'*')})
im=[cv2.resize(cv2.imread(O+n+'.webp'),(512,512)) for n in('f0','f1','f2','w0','w1','w2')];cv2.imwrite('pv/tex.png',np.vstack([np.hstack(im[:3]),np.hstack(im[3:])]))
