# final cast: cleaned GPU models + two hand-built ones (ship, sheep). run: python3 tools/make_cast.py [names]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_hero import *
TEX=dict(v_fox=.62,v_witch=.60,p_raven=.36)
def gnome():
    m=trimesh.load(RT+"art/gen/n_gnome_tex.glb",force="mesh");c=m.triangles_center
    kill=(c[:,0]>.42)&(c[:,1]>.0)          # the second rod behind his shoulder
    b=m.visual.material.baseColorTexture;uv=np.array(m.visual.uv)
    k=trimesh.Trimesh(m.vertices,m.faces[~kill],process=False);k.visual=trimesh.visual.TextureVisuals(uv=uv,material=trimesh.visual.material.PBRMaterial(baseColorTexture=b));k.export(RT+"art/gen/n_gnome1_tex.glb");textured("n_gnome1",.55,name="n_gnome")
def whale2():
    """humpback, head at -x, fused by voxel remesh"""
    L=3.5;n=150;k=96;t=np.linspace(0,1,n);I=lambda x,a:np.interp(x,[0,.02,.07,.16,.28,.42,.56,.70,.82,.92,1],a)
    from scipy.ndimage import gaussian_filter1d as gf
    sm=lambda a:gf(I(t,a),3.,mode="nearest")
    top=sm([.01,.055,.095,.15,.235,.30,.275,.20,.125,.075,.05]);bot=sm([.01,.09,.19,.30,.36,.33,.24,.155,.10,.065,.045]);wd=sm([.01,.10,.185,.26,.335,.335,.255,.155,.085,.045,.03])
    cx=-L/2+L*t;cy=.06*np.cos(t*3.0)+.34*np.clip(t-.45,0,1)**1.7*1.6-.05;V=[]
    for i in range(n):
        for j in range(k):
            a=j/k*2*math.pi;c,s_=math.cos(a),math.sin(a);y=s_*(top[i] if s_>0 else bot[i]);z=c*wd[i]*(1-.10*max(0,s_)*(t[i]<.25));g=1.
            if s_<-.12 and .03<t[i]<.52: g-=.050*(.5+.5*math.cos(a*34))*min(1,(-s_-.12)*5)*min(1,(t[i]-.03)*14)*min(1,(.52-t[i])*8)      # throat pleats
            ml=-.10-.55*max(0,t[i]-.02)*1.0-(.30*max(0,t[i]-.14)*3);q=s_-ml                                                         # jaw line
            if .012<t[i]<.225: g-=.10*math.exp(-(q/.07)**2)*min(1,(.225-t[i])*18); 
            V.append((cx[i],cy[i]+y*g,z*g))
    F=[]
    for i in range(n-1):
        for j in range(k): a,b=i*k+j,i*k+(j+1)%k;F+=[(a,a+k,b),(b,a+k,b+k)]
    c0=len(V);V+=[(cx[0]-.01,cy[0],0),(cx[-1]+.01,cy[-1],0)];F+=[(c0,j,(j+1)%k) for j in range(k)]+[(c0+1,(n-1)*k+(j+1)%k,(n-1)*k+j) for j in range(k)]
    ms=[trimesh.Trimesh(V,F,process=False)]
    def blade(org,ln,chord,sweep,rise,out,knob=0,th=.16):
        v=[];f=[];N=44;K=20
        for i in range(N):
            q=i/(N-1);w=chord(q)*(1+knob*math.sin(q*46)*(q>.15));ct=np.array(org)+np.array([sweep(q),rise(q),out*q*ln])
            for j in range(K): a=j/K*2*math.pi;v.append(ct+np.array([math.cos(a)*w*.5,math.sin(a)*(th*w*.5*(1-.35*math.cos(a))+.007),0]))
        for i in range(N-1):
            for j in range(K): a,b=i*K+j,i*K+(j+1)%K;f+=[(a,a+K,b),(b,a+K,b+K)]
        c0=len(v);v+=[np.mean(v[:K],0),np.mean(v[-K:],0)];f+=[(c0,j,(j+1)%K) for j in range(K)]+[(c0+1,(N-1)*K+(j+1)%K,(N-1)*K+j) for j in range(K)]
        ms.append(trimesh.Trimesh(v,f,process=False))
    yf=np.interp(.33,t,cy)-.15;ye=cy[-1]
    for s_ in(-1,1):
        blade((cx[0]+L*.325,yf,s_*.20),1.22,lambda q:(.17+.19*math.sin(math.pi*min(1,q*.80+.16))**1.2)*(1-.30*q)*(1 if q<.86 else math.sqrt(max(.02,1-((q-.86)/.14)**2))),lambda q:.10*q+.62*q**1.6,lambda q:-.12*q-.34*q**1.5+.10*q**3,s_,.05)
        blade((cx[-1]-.04,ye,s_*-.02),.74,lambda q:.40*(1-q)**.62+.02+.05*math.sin(q*math.pi),lambda q:.05+.34*q**1.45-.05*math.sin(q*math.pi),lambda q:.16*q**1.4,s_,0,.15)
    b=lambda x,y,z,r,sc=(1,1,1):(lambda m:(m.apply_scale([r*q for q in sc]),m.apply_translation([x,y,z]),ms.append(m)))(trimesh.creation.icosphere(3,1.))
    at=lambda u,ang:(np.interp(u,t,cx),np.interp(u,t,cy)+math.sin(ang)*np.interp(u,t,top if ang>0 else bot),math.cos(ang)*np.interp(u,t,wd))
    for q in range(5): x,y,z=at(.60+q*.017,math.pi/2);b(x,y-.01+.030*math.sin((q+.6)/5*math.pi),0,.055,(1.3,.9,.45))      # dorsal
    for q in range(6): x,y,z=at(.70+q*.036,math.pi/2);b(x,y-.004,0,.020,(1.5,.8,.7))
    for sd in(-1,1):
        x,y,z=at(.215,-.34);b(x,y+.02,z*sd*.985,.042,(1.3,.95,.6))
        for q,(u,a) in enumerate(((.03,.9),(.055,.75),(.08,.95),(.105,.7),(.13,.95),(.155,.72),(.05,1.25),(.10,1.25))): x,y,z=at(u,a);b(x,y,z*sd,.018)
    O=[]
    for m in ms:
        me=bpy.data.meshes.new("a");me.from_pydata(np.array(m.vertices).tolist(),[],np.array(m.faces).tolist());O.append(me)
    bm=bmesh.new()
    for me in O: bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new("w");bm.to_mesh(me);o=bpy.data.objects.new("w",me);bpy.context.scene.collection.objects.link(o)
    r=o.modifiers.new("r","REMESH");r.mode="VOXEL";r.voxel_size=.0125;r.adaptivity=0;c=o.modifiers.new("s","SMOOTH");c.factor=.5;c.iterations=2
    d=o.modifiers.new("d","DECIMATE");d.ratio=1.;dg=bpy.context.evaluated_depsgraph_get();cnt=len(o.evaluated_get(dg).data.polygons)*2;d.ratio=15000/cnt;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    m=trimesh.Trimesh([v.co[:] for v in e.vertices],[q.vertices[:] for q in e.loop_triangles],process=False);print("whale",cnt,len(m.faces),len(m.split(only_watertight=False)))
    P=m.triangles.reshape(-1,3);N=corners(m,80);C=np.ones((len(P),4));saveG("w_whale",P,N,C,np.zeros((len(P),2)))
def ship():
    g=G();W=lambda u:.165*(1-max(0,(u-.05)/.95)**2.3)*(1-.28*max(0,-u)**2);K=lambda u:.0+.20*max(0,(u-.45)/.55)**2.2+.05*max(0,-u-.6);R=lambda u:.30+.09*max(0,u)**2+.10*max(0,-u)**1.6
    nu,nv=30,9;V=[];F=[];X=lambda u,q:.56*u+.10*max(0,u)**3*q-.05*max(0,-u)**4*q
    for i in range(nu):
        u=-1+2*i/(nu-1)
        for j in range(-nv,nv+1):
            q=abs(j)/nv;h=1-math.cos(q*math.pi/2);s=math.sin(q*math.pi/2)**.72;h=q**1.7
            V.append((X(u,h),K(u)+(R(u)-K(u))*h,math.copysign(1,j)*(W(u)+.004)*s if j else 0))
    k=2*nv+1
    for i in range(nu-1):
        for j in range(k-1): a=i*k+j;F+=[(a,a+1,a+k),(a+1,a+k+1,a+k)]
    n0=len(V);V.append((X(-1,.5),K(-1)+.15,0));F+=[(n0,j+1,j) for j in range(k-1)];F.append((n0,0,k-1))
    g.tri(V,F,BODY,smooth=True)
    D=[];F=[]                                            # deck
    for i in range(nu):
        u=-1+2*i/(nu-1);y=R(u)-.035+(.05 if u<-.55 else 0);D+=[(X(u,.9),y,-W(u)*.97),(X(u,.9),y,W(u)*.97)]
    for i in range(nu-1):a=2*i;F+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    g.tri(D,F,BRASS)
    def along(f,zf,r,reg,n=26,u0=-1.,u1=.985):
        for sd in(-1,1): g.tube([(X(u,f),K(u)+(R(u)-K(u))*f,sd*zf*(W(u)+.005)*math.sin(f**(1/1.7)*math.pi/2)**.72) for u in np.linspace(u0,u1,n)],[r]*n,reg,6)
    along(1.,1.,.013,BRASS);along(.70,1.02,.008,BRASS);along(.46,1.02,.006,BODY)
    for u in np.linspace(-.72,.55,8):
        for sd in(-1,1):
            f=.84;g.sph((X(u,f),K(u)+(R(u)-K(u))*f,sd*(W(u)+.004)*math.sin(f**(1/1.7)*math.pi/2)**.72),.014,BRASS,1,(1,1,.5))
    g.tube([(-.60,.36,0),(-.56,.30,0),(-.56,.06,0)],[.014,.016,.014],BRASS,6)      # rudder
    g.sph((-.63,.50,0),.030,ENAM,2,(1,1.25,1));g.tube([(-.60,.38,0),(-.63,.47,0)],[.007]*2,BRASS,6)
    bs=(.94,.56,0);g.tube([(.50,.36,0),(.74,.465,0),bs],[.020,.015,.008],BRASS,8)
    g.sph((.655,.335,0),.030,BRASS,2,(1,1.4,.7))                                     # figurehead
    br=math.radians(50);yd=np.array([math.sin(br),0,math.cos(br)]);nm=np.array([math.cos(br),0,-math.sin(br)])
    def sail(c0,c1,w0,w1,bil,reg=BODY):
        n,m=11,9;V=[];F=[]
        for i in range(n):
            q=i/(n-1)
            for j in range(m):
                p=j/(m-1)*2-1;w=w0+(w1-w0)*q;b=bil*math.sin(math.pi*min(1,q*.93+.05))**.8*(1-p*p*.75);dr=.035*(q==1 or q>.85)*(1-p*p)*((q-.85)/.15 if q>.85 else 0)
                V.append(np.array(c0)*(1-q)+np.array(c1)*q+yd*p*w+nm*b+np.array([0,dr,0]))
        for i in range(n-1):
            for j in range(m-1): a=i*m+j;F+=[(a,a+1,a+m),(a+1,a+m+1,a+m)]
        g.tri(V,F,reg,smooth=True)
        for p in(-.5,0,.5): g.tube([np.array(c0)*(1-q)+np.array(c1)*q+yd*p*(w0+(w1-w0)*q)+nm*(bil*math.sin(math.pi*min(1,q*.93+.05))**.8*(1-p*p*.75)+.003) for q in np.linspace(0,.86,8)],[.0028]*8,BRASS,4)
    masts=((.34,1.18,.27),(.03,1.32,.30),(-.29,1.06,.23))
    for x,top,hw in masts:
        b=.30;g.tube([(x,b-.05,0),(x-.01,(b+top)/2,0),(x-.02,top,0)],[.019,.015,.006],BRASS,8);g.sph((x-.02,top+.008,0),.013,BRASS,1)
        h=top-b-.06;ys=[b+.13,b+.13+h*.42,b+.13+h*.70,b+.13+h*.90] if x>-.2 else [b+.13+h*.02,b+.13+h*.46,b+.13+h*.80]
        ws=[hw,hw*.84,hw*.62,hw*.40]
        for i,y in enumerate(ys):
            if i==0: continue
            w=ws[i];c=np.array([x-.008+.018,y,0]);g.tube([c-yd*w*1.08,c,c+yd*w*1.08],[.005,.010,.005],BRASS,6);lo=np.array([x+.010,ys[i-1]+(.022 if i>1 else .0),0]);sail(c+nm*.008,lo+nm*.008,w,ws[i-1]*.97,.085 if i==1 else .06)
        g.tube([(x-.005,b+.55*h,0),(x-.005,b+.55*h+.022,0)],[.034,.040],BRASS,10)
        fl=[];fw=[]                                          # pennant
        for q in np.linspace(0,1,9): fl.append((x-.02-.20*q,top+.0-.012*math.sin(q*7),.018*math.sin(q*6)));fw.append(.026*(1-q)+.002)
        g.plate(fl,fw,[(0,0,1)]*9,th=.002,ridge=.0,reg=ENAM,ew=0)
        for sd in(-1,1):
            for dx in(-.06,-.015,.03): u=(x+dx)/.56;g.tube([(x+dx,R(u)-.01,sd*W(u)*1.0),(x-.008,b+.55*h,sd*.012)],[.0036]*2,BRASS,4)
            for q in(.2,.38,.56,.74):
                A=[];
                for dx in(-.06,.03): u=(x+dx)/.56;A.append(np.array([x+dx,R(u)-.01,sd*W(u)])*(1-q)+np.array([x-.008,b+.55*h,sd*.012])*q)
                g.tube(A,[.0028]*2,BRASS,4)
    def tri3(a,b,c,bil,sg=1):                                  # fore-and-aft sails
        a,b,c=map(np.array,(a,b,c));n=8;V=[];ix={};F=[]
        for i in range(n+1):
            for j in range(n+1-i): u,v=i/n,j/n;w=1-u-v;ix[i,j]=len(V);V.append(a*w+b*u+c*v+np.array([0,0,sg*bil*27*u*v*w*.5+sg*bil*.5*(u*v+v*w+u*w)]))
        for i in range(n):
            for j in range(n-i):
                F.append((ix[i,j],ix[i+1,j],ix[i,j+1]))
                if j<n-i-1: F.append((ix[i+1,j],ix[i+1,j+1],ix[i,j+1]))
        g.tri(V,F,BODY,smooth=True)
    tri3((.90,.56,0),(.36,1.02,0),(.44,.50,.02),.05);tri3((.76,.49,0),(.36,.84,0),(.42,.44,.02),.04)
    tri3((.27,.92,0),(.05,1.20,0),(.07,.72,0),.03)
    sp=[(-.33,.50,0),(-.33,.83,0),(-.66,.56,.05),(-.60,.93,.03)];tri3(sp[0],sp[1],sp[2],.03);tri3(sp[3],sp[2],sp[1],.03)
    g.tube([(-.30,.49,0),(-.69,.545,.05)],[.010,.006],BRASS,6);g.tube([(-.30,.81,0),(-.63,.95,.03)],[.009,.005],BRASS,6)
    for a,b in((bs,(.32,1.17,0)),((.32,1.17,0),(.01,1.31,0)),((.01,1.31,0),(-.31,1.05,0)),((-.31,1.05,0),(-.62,.42,0)),(bs,(.615,.27,0))): g.tube([a,b],[.0036]*2,BRASS,4)
    g.p=[(p[0],)+p[1:] for p in g.p];g.fin("v_ship",dist=.16,pat=.75,seed=4)
def sheep():
    wool=(.97,.91,.78);dk=(.20,.18,.20);g=M();rg=np.random.default_rng(4);ax=np.array([.56,.38,.37]);ce=np.array([-.05,0,.66]);n=74
    g.ball(*ce,1,wool,3,tuple(ax*.96))
    for i in range(n):
        z=1-2*(i+.5)/n;a=i*2.39996;d=np.array([math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z]);p=ce+d*ax*.93;q=rg.uniform(.95,1.02);r=.125*rg.uniform(.85,1.2)*(1.0 if d[0]<.8 else .8);g.ball(*p,r,tuple(k*q for k in wool),2,(1,1,.9),nz=.10,nf=1.6,seed=i)
    hx,hz=.60,.86                                                       # head on a short neck, looking along +x
    g.rod((.36,0,.74),(.60,0,.86),.15,dk,10,.12,smooth=True)
    g.ball(hx+.05,0,hz,.155,dk,3,(1.15,.88,.98));g.ball(hx+.21,0,hz-.055,.105,(.25,.225,.24),3,(1.25,.90,.86));g.ball(hx+.325,0,hz-.03,.030,(.13,.11,.13),2,(.6,1.3,.7))
    for s in(-1,1):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);bmesh.ops.transform(bm,matrix=Matrix.Translation((hx-.02,s*.205,hz+.045))@Matrix.Rotation(s*-.30,4,'X')@Matrix.Rotation(s*.25,4,'Z')@Matrix.Diagonal((.055,.125,.026,1)),verts=bm.verts);g.add(bm,dk,smooth=True)
        g.ball(hx+.135,s*.098,hz+.045,.034,(.98,.95,.86),2);g.ball(hx+.158,s*.110,hz+.046,.019,(.05,.04,.05),2)
        for x in(-.36,.24):
            g.rod((x,s*.19,.0),(x+.01,s*.20,.42),.062,dk,9,.072,smooth=False);g.cyl(x,s*.19,0,.070,.075,(.11,.10,.11),9)
    for i,(a,b,r) in enumerate(((0,0,.105),(-.07,.07,.085),(-.07,-.07,.085),(.06,.055,.07),(.06,-.055,.07),(-.13,0,.09))): g.ball(hx+.0+a,b,hz+.145,r,wool,2,(1,1,.8),nz=.1,nf=1.6,seed=i+90)
    g.ball(-.66,0,.72,.10,wool,2,(1,.9,1.1),nz=.1,seed=7)
    P=np.vstack([p[0] for p in g.p]);N=np.vstack([p[1] for p in g.p]);C=np.vstack([p[2] for p in g.p]).copy();U=np.vstack([p[3] for p in g.p])
    ao=occl(P,N,24,.22);C[:,:3]*=(.50+.55*ao)[:,None]*np.array([1,1,1]);C[:,:3]=np.clip(C[:,:3],0,1);save("p_sheep",P,N,C,U)
if __name__=="__main__":
    for n in sys.argv[1:] or list(TEX)+["n_gnome","w_whale","v_ship","p_sheep"]:
        if n in TEX: textured(n,TEX[n])
        else: {"n_gnome":gnome,"w_whale":whale2,"v_ship":ship,"p_sheep":sheep}[n]()
