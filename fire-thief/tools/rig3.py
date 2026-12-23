# 把 Tripo 导出的 T 字站姿人物装上骨架，写成游戏用的 glb。用法 rig3.py id [id...]
import sys,os,json;sys.path.insert(0,'tools')
import numpy as np,bpy
from mathutils import Vector
import people as P
H={'elder':176,'trader':170,'fisher':182,'mirror':186,'choir':196,'hero':178,'husk':172,'gun':176,'monk':186,'shield':184,'blade':174,'brute':236,'b1':300,'b2':330,'b3':290,'ting':166,'manr':166,'manb':164,'manc':162,'wu':168,'mei':160,'zhou':172,'sun':158,'liu':170,'he':163,'meng':174,'ma':175,'qian':150,'ding':161,'kun':178,'guo':177,'o1':171,'o2':162,'o3':165,'o4':157,'o5':160,'o6':174,'o7':152,'chen':170,'me':171,'it':214,'t1':173,'t2':160,'t3':166,'t4':170}
HW=dict(hero=.1,husk=.125,gun=.2,monk=.17,shield=.075,blade=.075,brute=.075,b1=.13,b2=.105,b3=.1,elder=.1,trader=.1,fisher=.12,mirror=.062,choir=.085);HAND={};ID=['']
def load(f):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f)
    ms=[o for o in bpy.data.objects if o.type=='MESH'];bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.object;mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
    m=o.data;m.calc_loop_triangles();n=len(m.vertices);V=np.zeros(n*3);m.vertices.foreach_get('co',V);V=V.reshape(-1,3);L=np.array([t.loops[:] for t in m.loop_triangles]);vi=np.zeros(len(m.loops),int);m.loops.foreach_get('vertex_index',vi);uv=np.zeros(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);N=np.zeros(len(m.loops)*3);m.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3)
    # blender (x,y,z) -> 游戏 (左手 +x, 上 y, 前 z)；原模型面朝 blender +x
    f=lambda a:np.stack([a[:,1],a[:,2],a[:,0]],1)
    return f(V),vi[L],uv[L],f(N)[L]
def down(V):
    hi=V[(V[:,1]>.6)&(V[:,1]<.82)];return abs(V[:,0]).max()<.36
LM=dict(elder=(.81,(.18,.75),(.26,.60),(.265,.47),(.275,.33),(.08,.42),(.09,.22),(.12,.06)),
 trader=(.76,(.185,.70),(.30,.525),(.40,.33),(.40,.17),(.09,.33),(.165,.20),(.20,.07)),
 fisher=(.75,(.16,.71),(.235,.56),(.305,.36),(.29,.23),(.06,.42),(.083,.20),(.12,.05)),
 mirror=(.82,(.17,.79),(.225,.62),(.23,.44),(.22,.33),(.07,.46),(.09,.26),(.10,.07)),
 choir=(.82,(.09,.745),(.155,.58),(.185,.47),(.195,.40),(.045,.50),(.065,.26),(.08,.05)),
 hero=(.865,(.145,.765),(.175,.62),(.195,.50),(.19,.43),(.065,.47),(.095,.27),(.12,.075)),
 gun=(.765,(.11,.685),(.165,.555),(.205,.405),(.215,.32),(.05,.44),(.075,.24),(.09,.06)),
 monk=(.735,(.10,.66),(.14,.55),(.17,.435),(.17,.37),(.045,.45),(.07,.235),(.085,.065)),
 shield=(.80,(.205,.76),(.275,.60),(.32,.405),(.305,.31),(.09,.42),(.105,.235),(.115,.07)),
 brute=(.82,(.22,.80),(.32,.555),(.42,.31),(.41,.13),(.08,.45),(.115,.24),(.125,.07)),
 b1=(.74,(.25,.72),(.33,.50),(.385,.31),(.36,.13),(.08,.33),(.105,.20),(.11,.06)),
 b2=(.71,(.24,.68),(.34,.54),(.40,.42),(.38,.25),(.10,.37),(.14,.20),(.155,.06)),
 b3=(.765,(.105,.715),(.135,.585),(.165,.455),(.15,.385),(.045,.47),(.05,.265),(.038,.07)),
 blade=(.845,(.145,.79),(.195,.655),(.22,.545),(.225,.46),(.09,.52),(.17,.31),(.215,.08),.035,((-.03,.77),(-.065,.64),(-.105,.535),(-.105,.465),(-.01,.52),(-.005,.30),(.0,.075))),
 husk=(.76,(.14,.68),(.22,.56),(.29,.385),(.285,.22),(.08,.47),(.10,.28),(.115,.06)))
def land3(V,L):
    ny,sh,el,wr,tip,hip,kn,an=L[:8];cx=L[8] if len(L)>8 else 0;J={};y=V[:,1]
    def at(x,q,r=.03):
        for k in(1,1.6,2.5,4):
            m=(abs(V[:,0]-x)<r*k)&(abs(y-q)<r*k)
            if m.sum()>6:z=V[m][:,2];return np.array([x,q,(np.percentile(z,8)+np.percentile(z,92))/2])
        return np.array([x,q,0.])
    hy=hip[1]+.03;T=ny-hy
    J['Root']=np.zeros(3);J['pelvis']=at(cx,hy+.01,.05);J['neck_01']=at(cx,ny-.012,.035);J['head']=J['neck_01']+[0,.04,.004]
    for b,k in(('spine_01',.18),('spine_02',.42),('spine_03',.66)):J[b]=J['pelvis']*(1-k)+J['neck_01']*k;J[b][1]=hy+T*k
    for a,s in(('l',1),('r',-1)):
        if a=='r' and len(L)>9:sh,el,wr,tip,hip,kn,an=[(-q[0],q[1]) for q in L[9]]
        J['upperarm_'+a]=at(s*sh[0],sh[1]);J['clavicle_'+a]=np.array([cx+(s*sh[0]-cx)*.25,(sh[1]+ny)/2,J['spine_03'][2]*.5+J['upperarm_'+a][2]*.5])
        for b,q in(('lowerarm_',el),('hand_',wr),('thigh_',hip),('calf_',kn),('foot_',an)):J[b+a]=at(s*q[0],q[1])
        h=J['hand_'+a];t=at(s*tip[0],tip[1]);J['index_01_'+a]=h*.5+t*.5;J['index_02_'+a]=h*.2+t*.8
    for b in P.BN:
        if b not in J:
            q=P.SK['bones'][b]['parent'];J[b]=J[q]+[0,.0,.01] if q in J else np.zeros(3)
    return {b:np.array(J[b],float) for b in P.BN}
def land(V):
    if ID[0] in LM:return land3(V,LM[ID[0]])
    if down(V):return land2(V)
    y=V[:,1];hh=1.;tip=abs(V[:,0]).max();J={};S=lambda c:V[c]
    arm=S((abs(V[:,0])>.24)&(abs(V[:,0])<.34));ay=np.median(arm[:,1]);az=np.median(arm[:,2])
    # 头颈
    w=[(np.ptp(S((abs(y-q)<.006)&(abs(V[:,0])<.12))[:,0]) if ((abs(y-q)<.006)&(abs(V[:,0])<.12)).sum()>4 else 9,q) for q in np.arange(ay+.005,ay+.10,.005)];ny=min(w)[1]
    cz=lambda q:float(np.median(S((abs(y-q)<.015)&(abs(V[:,0])<.10))[:,2]))
    mid=S((abs(V[:,0])<.012)&(y>.3)&(y<.6));cr=mid[:,1].min() if len(mid) else .47;cr=min(max(cr,.42),.52)
    leg=lambda q,s:S((abs(y-q)<.02)&(V[:,0]*s>.004)&(abs(V[:,0])<.2)).mean(0)
    hy=cr+.055;T=(ny-hy)
    J['Root']=(0,0,0);J['pelvis']=(0,hy+.01,cz(hy));J['spine_01']=(0,hy+T*.18,cz(hy+T*.18));J['spine_02']=(0,hy+T*.42,cz(hy+T*.42));J['spine_03']=(0,hy+T*.66,cz(hy+T*.66)*.8+az*.2);J['neck_01']=(0,ny-.012,cz(ny)*.5+az*.5);J['head']=(0,ny+.028,cz(ny)*.6+az*.4)
    for a,s in(('l',1),('r',-1)):
        ar=S((V[:,0]*s>.24)&(V[:,0]*s<.34));sy,sz=np.median(ar[:,1]),np.median(ar[:,2]);wr=S(V[:,0]*s>tip-.10);wy,wz=np.median(wr[:,1]),np.median(wr[:,2])
        J['clavicle_'+a]=(s*.022,sy+.004,sz);J['upperarm_'+a]=(s*.090,sy-.006,sz);wx=tip-.098;J['lowerarm_'+a]=(s*(.09+(wx-.09)*.53),(sy+wy)/2,(sz+wz)/2-.002);J['hand_'+a]=(s*wx,wy,wz);J['index_01_'+a]=(s*(tip-.052),wy,wz);J['index_02_'+a]=(s*(tip-.026),wy,wz);J['thumb_01_'+a]=(s*(wx+.02),wy,wz+.015)
        k,an=leg(.27,s),leg(.075,s);J['thigh_'+a]=(s*max(.048,abs(k[0])*.92),hy,cz(hy));J['calf_'+a]=(k[0],.272,k[2]);J['foot_'+a]=(an[0],.045,an[2]-.004)
        ft=S((y<.03)&(V[:,0]*s>0));J['ball_'+a]=(an[0],.015,ft[:,2].max()-.035)
    for b in P.BN:
        if b not in J:
            q=P.SK['bones'][b]['parent'];J[b]=tuple(np.array(J[q])+[0,.0,.01]) if q in J else (0,0,0)
    return {b:np.array(J[b],float) for b in P.BN}
def land2(V):
    y=V[:,1];J={};S=lambda c:V[c];cz=lambda q:float(np.median(S((abs(y-q)<.015)&(abs(V[:,0])<.09))[:,2]))
    w=[]
    for q in np.arange(.78,.90,.004):
        s=S(abs(y-q)<.005);w.append((np.ptp(s[:,0]) if len(s)>4 else 9,q))
    ny=min(w)[1];mid=S((abs(V[:,0])<.012)&(y>.3)&(y<.6));cr=mid[:,1].min() if len(mid) else .47;cr=min(max(cr,.43),.52);hy=cr+.055;T=ny-hy
    leg=lambda q,s:S((abs(y-q)<.02)&(V[:,0]*s>.004)&(abs(V[:,0])<.16)).mean(0)
    J.update(Root=(0,0,0),pelvis=(0,hy+.01,cz(hy)),spine_01=(0,hy+T*.18,cz(hy+T*.18)),spine_02=(0,hy+T*.42,cz(hy+T*.42)),spine_03=(0,hy+T*.66,cz(hy+T*.66)),neck_01=(0,ny-.012,cz(ny)),head=(0,ny+.026,cz(ny)+.004))
    for a,s in(('l',1),('r',-1)):
        X=V*[s,1,1];
        mxx=np.percentile(X[(X[:,1]>.40)&(X[:,1]<.62)][:,0],99.8);side=X[(X[:,0]>.72*mxx)&(X[:,1]<.62)&(X[:,1]>.33)];ty=np.percentile(side[:,1],.5);tp=side[side[:,1]<ty+.03].mean(0)
        if HAND.get(ID[0]):tp=np.array([HAND[ID[0]][0],HAND[ID[0]][1],np.median(side[side[:,1]<HAND[ID[0]][1]+.06][:,2])])
        sl=S((abs(y-(ny-.085))<.01));sx=np.percentile(abs(sl[:,0]),98)-.036;sh=np.array([max(.07,sx),ny-.075,cz(ny-.09)]);L=np.linalg.norm(tp-sh);d=(tp-sh)/L
        at=lambda k:sh+d*L*k
        def c(k):
            p=at(k);z=X[(np.linalg.norm(X-p,axis=1)<.045)&(X[:,0]>p[0]-.03)];return (z.mean(0)*.6+p*.4) if len(z)>5 else p
        J['clavicle_'+a]=(s*.02,ny-.055,cz(ny-.08));J['upperarm_'+a]=sh*[s,1,1];J['lowerarm_'+a]=c(.43)*[s,1,1];J['hand_'+a]=c(.76)*[s,1,1];J['index_01_'+a]=c(.89)*[s,1,1];J['index_02_'+a]=c(.95)*[s,1,1]
        k,an=leg(.27,s),leg(.075,s);J['thigh_'+a]=(s*max(.045,abs(k[0])*.92),hy,cz(hy));J['calf_'+a]=(k[0],.272,k[2]);J['foot_'+a]=(an[0],.045,an[2]-.004)
    for b in P.BN:
        if b not in J:
            q=P.SK['bones'][b]['parent'];J[b]=tuple(np.array(J[q])+[0,.0,.01]) if q in J else (0,0,0)
    return {b:np.array(J[b],float) for b in P.BN}
SKIP={'Root'}
def weights(V,F,J):
    # 合并贴图接缝处重复的点，再用 Blender 的热扩散算权重
    q=np.round(V/2e-4).astype(int);u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();U=V[ix];G=inv[F];G=G[(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2])]
    B=lambda v:(v[0]*10,-v[2]*10,v[1]*10)
    m=bpy.data.meshes.new('b');m.from_pydata([B(v) for v in U],[],G.tolist());m.update();o=bpy.data.objects.new('b',m);bpy.context.collection.objects.link(o)
    a=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',a);bpy.context.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
    ch={'pelvis':'spine_01','spine_01':'spine_02','spine_02':'spine_03','spine_03':'neck_01','neck_01':'head'}
    for s in'lr':ch.update({f'clavicle_{s}':f'upperarm_{s}',f'upperarm_{s}':f'lowerarm_{s}',f'lowerarm_{s}':f'hand_{s}',f'hand_{s}':f'index_01_{s}',f'index_01_{s}':f'index_02_{s}',f'thigh_{s}':f'calf_{s}',f'calf_{s}':f'foot_{s}'})
    use=[]
    for b in P.BN:
        if b in SKIP or b.startswith('thumb') or b.startswith('ball'):continue
        e=a.edit_bones.new(b);h=J[b];t=J[ch[b]] if b in ch else h+([0,.10,.01] if b=='head' else [0,-.03,.07] if b[:4]=='foot' else [np.sign(h[0])*.022,0,0]);e.head=B(h);e.tail=B(t);use.append(b)
    bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');o.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    W=np.zeros((len(U),len(P.BN)));gi={g.index:P.BI[g.name] for g in o.vertex_groups}
    for v in m.vertices:
        for g in v.groups:W[v.index,gi[g.group]]=g.weight
    bad=W.sum(1)<.01;
    if bad.any():
        good=np.where(~bad)[0]
        if len(good)<100:
            print('  热扩散失败，改用距离权重');D=np.stack([seg(U,J[b],J[ch[b]] if b in ch else J[b]+[0,.1,0] if b=='head' else J[b]+[np.sign(J[b][0])*.022,0,0]) for b in use],1);w=1/np.maximum(D,.004)**5;W[:]=0
            for i,b in enumerate(use):W[:,P.BI[b]]=w[:,i]
        else:
            from scipy.spatial import cKDTree
            W[bad]=W[good[cKDTree(U[good]).query(U[bad])[1]]]
    # 头部整块跟着头走，免得五官变形
    hw=HW.get(ID[0],.1);hx=abs(U[:,0]-J['head'][0])<hw;hd=(U[:,1]>J['head'][1]+.03)&hx;W[~hx,P.BI['head']]=0;W[~hx,P.BI['neck_01']]*=.2;W[hd]=0;W[hd,P.BI['head']]=1
    if ID[0]=='husk':q=(U[:,1]>.70)&hx&(U[:,2]>.06);W[q]=0;W[q,P.BI['head']]=1
    if ID[0]=='trader':q=(U[:,2]<-.10)&(U[:,1]>.4)|(U[:,1]>.74)&~hx;W[q]=0;W[q,P.BI['spine_03']]=1;q=(U[:,1]>.60)&(U[:,2]>.10)&(abs(U[:,0])<.075);W[q]=0;W[q,P.BI['head']]=1
    if ID[0]=='fisher':q=(U[:,1]>.70)&(abs(U[:,0])<.045)&(U[:,2]>.05);W[q]=0;W[q,P.BI['head']]=1
    if ID[0]=='choir':q=(U[:,2]<-.09)&(U[:,1]<.80);W[q]=0;W[q,P.BI['spine_02']]=1
    if ID[0]=='b2':q=(U[:,1]>.80)&~hx;W[q]=0;W[q,P.BI['spine_03']]=1
    if ID[0]=='monk':q=(U[:,1]>.70)&(U[:,2]<-.075);W[q]=0;W[q,P.BI['head']]=1
    # 左右腿互不牵连
    for s,k in((1,'r'),(-1,'l')):
        c=((U[:,0]-J['pelvis'][0])*s>.012)&(U[:,1]<J['pelvis'][1]-.07)
        for b in('thigh_','calf_','foot_'):W[c,P.BI[b+k]]=0
    W/=np.maximum(W.sum(1,keepdims=True),1e-9);E=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]])
    for _ in range(3):
        A=np.zeros_like(W);n=np.zeros(len(U))
        for a0,b0 in((0,1),(1,0)):np.add.at(A,E[:,a0],W[E[:,b0]]);np.add.at(n,E[:,a0],1)
        W=np.where((n>0)[:,None],.5*W+.5*A/np.maximum(n,1)[:,None],W)
    print('  未覆盖点',int(bad.sum()),'/',len(U));return W[inv]
def lower(V,N,F,W,J):
    # 先把平举的手臂放下来再存成初始姿势：绕肩点按权重转角度，肩膀不会塌
    V0=V;V=V.copy();N=N.copy();mk=np.zeros(len(V))
    for s,a in((1,'l'),(-1,'r')):
        c=[b for b in P.BN if b.endswith('_'+a) and b.split('_')[0] in('upperarm','lowerarm','hand','index','thumb')];w=W[:,[P.BI[b] for b in c]].sum(1);w=np.clip(w,0,1);mk=np.maximum(mk,w*(1-w)*4*(w>.02));w=w*w*(3-2*w)
        o=J['upperarm_'+a];d=J['hand_'+a]-o;cur=np.arctan2(d[1],abs(d[0]));th=-(cur+np.radians(77))*s
        # 腋下的点不跟着卷进去
        def rot(X,t):ct,st=np.cos(t),np.sin(t);return np.stack([X[:,0]*ct-X[:,1]*st,X[:,0]*st+X[:,1]*ct,X[:,2]],1)
        V=rot(V-o,th*w)+o;wn=w[F].reshape(-1);N=rot(N.reshape(-1,3),th*wn).reshape(N.shape)
        for b in c:J[b]=rot((J[b]-o)[None],np.array([th]))[0]+o
    # 肩膀和腋下松弛一遍，去掉挤压出来的褶子，再重算这一带的法线
    q=np.round(V0/2e-4).astype(int);_,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();G=inv[F];U=V[ix];z=np.clip(mk[ix]*4,0,1)
    E=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);n=np.maximum(np.bincount(E[:,0],minlength=len(U)),1)[:,None]
    A=lambda X:np.stack([np.bincount(E[:,0],X[E[:,1],k],len(U)) for k in range(X.shape[1])],1)/n
    for _ in range(6):z=np.maximum(z,A(z[:,None])[:,0]*.9)
    for _ in range(45):U=U+.6*z[:,None]*(A(U)-U);U=U-.35*z[:,None]*(A(U)-U)
    V=U[inv];fn=np.cross(U[G[:,1]]-U[G[:,0]],U[G[:,2]]-U[G[:,0]]);vn=np.stack([sum(np.bincount(G[:,c],fn[:,k],len(U)) for c in range(3)) for k in range(3)],1);vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
    zz=z[G][...,None];N=N*(1-zz)+vn[G]*zz;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)
    return V,N,J
def seg(V,a,b):d=b-a;t=np.clip(((V-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(V-a-t[:,None]*d,axis=1)
def go(id):
    ID[0]=id
    V,F,UV,N=load(f'out/prop/p_{id}.glb');lo,hi=V.min(0),V.max(0);s=1/(hi[1]-lo[1]);ax=(V[(V[:,1]>.0)][:,0].min()+hi[0])/2;V=(V-[ax,lo[1],np.median(V[:,2])])*s
    J=land(V);W=weights(V,F,J);V,N,J=(V,N,J) if id in LM or down(V) else lower(V,N,F,W,J);h=H[id]/100
    # 角点去重
    k=np.concatenate([V[F].reshape(-1,3),N.reshape(-1,3).round(2),UV.reshape(-1,2)],1);kk=np.round(np.concatenate([k[:,:3]*1e5,k[:,3:6]*50,k[:,6:]*8192],1)).astype(np.int64);_,ix,inv=np.unique(kk,axis=0,return_index=True,return_inverse=True);w=W[F.ravel()[ix]];ji=np.argsort(-w,1)[:,:4];jw=np.take_along_axis(w,ji,1);jw/=jw.sum(1,keepdims=True)
    uv=UV.reshape(-1,2)[ix].copy();uv[:,1]=1-uv[:,1];m=dict(p=(V[F.ravel()[ix]]*h).astype('f4'),n=N.reshape(-1,3)[ix].astype('f4'),t=uv.astype('f4'),j=ji.astype('u1'),w=jw.astype('f4'),i=inv.reshape(-1,3).astype('u4'))
    P.write(f'out/char/{id}.glb',[('tp',m)],{b:J[b]*h for b in P.BN})
    c=json.load(open('out/char/cast.json'));c[id]=dict(h=H[id],tp=1,sex=c.get(id,{}).get('sex','male'));json.dump(c,open('out/char/cast.json','w'))
    print(id,len(F),'面',{b:J[b].round(3).tolist() for b in('neck_01','upperarm_l','hand_l','thigh_l','foot_l')})
for i in sys.argv[1:]:go(i)
