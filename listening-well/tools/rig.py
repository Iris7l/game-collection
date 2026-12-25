import bpy,sys,math,numpy as np,cv2,os
from mathutils import Vector
sys.path.insert(0,'/home/user/well/work/hy')
J=dict(digger=(14,16.5,11,19.5,18,33,22.5,46,5.5,50,7.5,71,9,91),boss=(14,17,9.5,20.5,17,33,23,46,5,50,6.5,71,8,91),doc=(13.5,16,10,20,17,33,23,47,5,50,7,71,10,92),shep=(14.5,17.5,9,21,15.5,34,19.5,46,5,51,6,71,7,91),porter=(12,14,12,17.5,20,32,24,45,6,47,11,71,13,91),mongol=(15,17,10.5,21,18,34,23.5,47,5.5,50,8,71,9.5,91),survey=(14.5,16.5,10,20.5,16.5,34,20.5,47,5.5,51,7.5,72,8.5,91),gran=(16.5,18.5,11,22.5,18,35,22.5,47,6,53,8,73,9,92),boy=(20,22.5,9,26,16,39,20.5,50,5.5,57,7.5,75,8,91),monk=(12,14.5,10.5,19,18,32,23.5,45,5,50,6.5,71,8,91),sentry=(13,15.5,9,20,15.5,33,20,45,5,49,6.5,71,7,91),bandit=(13.5,16,10.5,19.5,18,32,23,45,5.5,49,8,71,9,91))
n=sys.argv[1];FC=int(sys.argv[2]) if len(sys.argv)>2 else 9000;OUT=f'/home/user/well/work/hy/rig/{n}.glb';os.makedirs(os.path.dirname(OUT),exist_ok=True)
from grid import cut
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'/home/user/well/work/hy/out/{n}.glb')
o=[x for x in bpy.data.objects if x.type=='MESH'][0];bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
me=o.data;v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);lo,hi=v.min(0),v.max(0);print('size',hi-lo,'v',len(v))
# 归一：高 1，脚底 z=0，正面 -y
H=hi[2]-lo[2];im,a=cut(f'/home/user/well/work/cast/{n}.png');ys,xs=np.where(a);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();ih=y1-y0;iw=(x1-x0)/ih
v[:,2]=(v[:,2]-lo[2])/H;mx=(lo[0]+hi[0])/2;v[:,0]=(v[:,0]-mx)/((hi[0]-lo[0]))*iw;v[:,1]=(v[:,1]-(lo[1]+hi[1])/2)/H;me.vertices.foreach_set('co',v.ravel());me.update()
# 去掉碎块、减面
import bmesh
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);seen=set();best=[]
for s in bm.verts:
    if s.index in seen:continue
    st=[s];c=[];seen.add(s.index)
    while st:
        q=st.pop();c.append(q)
        for e in q.link_edges:
            t=e.other_vert(q)
            if t.index not in seen:seen.add(t.index);st.append(t)
    best.append(c)
m=max(map(len,best));bmesh.ops.delete(bm,geom=[q for c in best if len(c)<m*.02 for q in c],context='VERTS');bm.to_mesh(me);bm.free()
sm=o.modifiers.new('s','SMOOTH');sm.factor=.5;sm.iterations=2;bpy.ops.object.modifier_apply(modifier='s')
nf=len(me.polygons);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,FC/nf);bpy.ops.object.modifier_apply(modifier='d');print('faces',nf,len(me.polygons))
bpy.ops.object.shade_smooth()
# 骨架
j=[x/100 for x in J[n]];ch,nk,sx,sy,ex,ey,wx,wy,hx,hy,kx,ky,ax,ay=j;Z=lambda y:1-y
v=np.array([p.co for p in me.vertices])
def dep(x,z,r=.035):
    s=v[(abs(v[:,0]-x)<r)&(abs(v[:,2]-z)<r)];return float((s[:,1].min()+s[:,1].max())/2) if len(s) else 0.
yb=dep(0,Z(hy-.12),.04)
P={'Hips':(0,yb,Z(hy-.015)),'Spine':(0,yb,Z(hy-.07)),'Spine1':(0,yb,Z(hy-.15)),'Spine2':(0,yb,Z((hy-.23+nk+.08)/2)),'Neck':(0,yb+.005,Z(nk)),'Head':(0,dep(0,Z(ch),.03)*.5+yb*.5,Z(ch-.01)),'HeadTop':(0,yb,1.)}
for s,S in((1,'Left'),(-1,'Right')):
    P[S+'Shoulder']=(s*sx*.3,yb,Z(sy-.01));P[S+'Arm']=(s*sx,dep(s*sx,Z(sy+.01)),Z(sy));P[S+'ForeArm']=(s*ex,dep(s*ex,Z(ey)),Z(ey));P[S+'Hand']=(s*wx,dep(s*wx,Z(wy)),Z(wy));t=(wx-ex,wy-ey);l=math.hypot(*t);P[S+'HandTip']=(s*(wx+t[0]/l*.07),P[S+'Hand'][1],Z(wy+t[1]/l*.07))
    P[S+'UpLeg']=(s*hx,yb,Z(hy));P[S+'Leg']=(s*kx,yb-.006,Z(ky));P[S+'Foot']=(s*ax,dep(s*ax,Z(ay-.02),.03),Z(ay));P[S+'ToeBase']=(s*ax*1.12,P[S+'Foot'][1]-.075,.012)
print({k:round(float(q[1]),3) for k,q in P.items()})
A=bpy.data.armatures.new('rig');ar=bpy.data.objects.new('rig',A);bpy.context.collection.objects.link(ar);bpy.context.view_layer.objects.active=ar;bpy.ops.object.mode_set(mode='EDIT')
def B(k,t,p=None):
    b=A.edit_bones.new(k);b.head=P[k];b.tail=P[t];
    if p:b.parent=A.edit_bones[p]
    return b
B('Hips','Spine');B('Spine','Spine1','Hips');B('Spine1','Spine2','Spine');B('Spine2','Neck','Spine1');B('Neck','Head','Spine2');B('Head','HeadTop','Neck')
for S in('Left','Right'):
    B(S+'Shoulder',S+'Arm','Spine2');B(S+'Arm',S+'ForeArm',S+'Shoulder');B(S+'ForeArm',S+'Hand',S+'Arm');B(S+'Hand',S+'HandTip',S+'ForeArm');B(S+'UpLeg',S+'Leg','Hips');B(S+'Leg',S+'Foot',S+'UpLeg');B(S+'Foot',S+'ToeBase',S+'Leg')
bpy.ops.object.mode_set(mode='OBJECT')
# 权重：到骨段的距离，加上左右与手臂身体的隔离，再沿网格平滑
bones=[b for b in A.bones];nb=len(bones);W=np.zeros((len(v),nb),np.float64)
rad={'Hips':1.25,'Spine':1.35,'Spine1':1.4,'Spine2':1.45,'Neck':.9,'Head':1.9,'Shoulder':1.0,'Arm':.95,'ForeArm':.9,'Hand':.9,'UpLeg':1.15,'Leg':.95,'Foot':1.0}
mask=cut(f'/home/user/well/work/cast/{n}.png')[1];icx=(x0+x1)/2
def solid(x,z):
    px=int(icx+x*ih);py=int(y0+(1-z)*ih);return 0<=px<mask.shape[1] and 0<=py<mask.shape[0] and bool(mask[py,px])
ARM={}
for sd in(1,-1):
    pts=[(sd*sx,Z(sy)),(sd*ex,Z(ey)),(sd*wx,Z(wy)),(P[('Left' if sd>0 else 'Right')+'HandTip'][0]*1.1,P['LeftHandTip'][2]-.04)];pts=np.array(pts);best=np.full(len(v),9.);res=np.zeros(len(v),bool);par=np.zeros(len(v))
    for k in range(3):
        a_,b_=pts[k],pts[k+1];d=b_-a_;L=np.hypot(*d);d=d/L;nin=np.array([d[1]*sd,-d[0]*sd]);nin=nin*(1 if nin[0]*sd<0 else -1)
        N_=24;inn=np.zeros(N_)
        for q in range(N_):
            c=a_+d*L*(q+.5)/N_;ou=0.
            while ou<.12 and solid(*(c-nin*ou)):ou+=.002
            iw_=0.
            while iw_<.14 and solid(*(c+nin*iw_)):iw_+=.002
            gap=iw_<.135 and abs(c[0]+nin[0]*iw_)>.02;t_=(k+(q+.5)/N_)
            inn[q]=iw_+.004 if gap and iw_<max(2.6*ou,.05) else (1.05*ou if t_>.5 else ou*(.35+1.3*t_))
        r=v[:,[0,2]]-a_;t=(r@d)/L;off=r@nin;e=np.where((t>-.12 if k==0 else t>-.02)&(t<1.02),np.abs(off),9);w=inn[np.clip((t*N_).astype(int),0,N_-1)]
        hit=e<best;best=np.where(hit,e,best);res=np.where(hit,(off<w)&(off>-.13)&(v[:,0]*sd>0),res)
    ARM[sd]=res
lx=np.interp(1-v[:,2],[sy-.03,sy,ey,wy,wy+.02,wy+.13],[sx*.95,sx*.95,ex,wx-.012,wx-.045,wx-.045]);armv=ARM[1]|ARM[-1]|((np.abs(v[:,0])>lx)&(v[:,2]>Z(wy+.16)))
E0=np.array([q.vertices[:] for q in me.edges])
def comps(M):
    p=np.arange(len(v))
    def f(i):
        while p[i]!=i:p[i]=p[p[i]];i=p[i]
        return i
    for a_,b_ in E0[M[E0[:,0]]&M[E0[:,1]]]:
        a_,b_=f(a_),f(b_)
        if a_!=b_:p[a_]=b_
    return np.array([f(i) if M[i] else -1 for i in range(len(v))])
keep=np.zeros(len(v),bool)
for sd in(1,-1):
    M=armv&(v[:,0]*sd>0);C=comps(M);ids,ct=np.unique(C[C>=0],return_counts=True)
    if len(ids):keep|=C==ids[ct.argmax()]
C=comps(~keep);ids,ct=np.unique(C[C>=0],return_counts=True);big=ids[ct.argmax()]
for i_,k_ in zip(ids,ct):
    if i_!=big and k_<400:
        q=C==i_;nb=E0[q[E0[:,0]]^q[E0[:,1]]]
        if len(nb):keep|=q
armv=keep
# 腋下以下，手臂与身体粘连的三角面剪开
pz=Z(wy)+.03;bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table()
kill=[f for f in bm.faces if len({bool(armv[q.index]) for q in f.verts})>1 and max(q.co.z for q in f.verts)<pz]
print('cut',len(kill));bmesh.ops.delete(bm,geom=kill,context='FACES_ONLY');bm.to_mesh(me);bm.free();me.update()
for i,b in enumerate(bones):
    p,q=np.array(b.head_local),np.array(b.tail_local);d=q-p;t=np.clip(((v-p)@d)/(d@d),0,1);D=np.linalg.norm((v-p-t[:,None]*d)*np.array([1,.75,1]),axis=1)
    k=b.name.replace('Left','').replace('Right','');D=D/rad[k];w=1/np.maximum(D,.004)**4
    sd=1 if 'Left' in b.name else -1 if 'Right' in b.name else 0
    if sd:
        g=np.clip((v[:,0]*sd+.012)/.024,0,1);w*=g if k in('UpLeg','Leg','Foot') else (v[:,0]*sd>-.01)
    # 手臂判定：手臂外沿线
    arm=armv
    if k in('Arm','ForeArm','Hand'):w*=np.where(arm,1,.0008)
    elif k not in('Shoulder',):w*=np.where(arm&(v[:,2]<Z(sy+.04)),.0008,1)
    if k=='Shoulder':w*=.35
    if k in('Head',):w*=np.where(v[:,2]>Z(ch+.01),6,.05)
    elif k not in('Neck',):w*=np.where(v[:,2]>Z(ch-.01),.002,1)
    W[:,i]=w
W/=W.sum(1,keepdims=True)
E=np.array([e.vertices[:] for e in me.edges]);dg=np.bincount(E.ravel(),minlength=len(v))[:,None]
for _ in range(3):
    S=np.zeros_like(W);np.add.at(S,E[:,0],W[E[:,1]]);np.add.at(S,E[:,1],W[E[:,0]]);W=.45*W+.55*S/np.maximum(dg,1)
ix=np.argsort(-W,1)[:,:4];T=np.take_along_axis(W,ix,1);T/=T.sum(1,keepdims=True)
G=[o.vertex_groups.new(name=b.name) for b in bones]
for i in range(len(v)):
    for a_,w_ in zip(ix[i],T[i]):
        if w_>.01:G[a_].add([i],float(w_),'REPLACE')
mod=o.modifiers.new('arm','ARMATURE');mod.object=ar;o.parent=ar
# 贴图：左半正面，右半背面
TS=512;pad=.02;W0=.56
def crop(img,al):
    c=(x0+x1)/2;bx=int(ih*(1+2*pad));s=TS/bx;M=np.float32([[s,0,-(c-bx*W0/2)*s],[0,s,-(y0-pad*ih)*s]]);w=int(TS*W0)
    k=max(1,int(1/s));I=cv2.warpAffine(cv2.GaussianBlur(img,(0,0),.45/s) if s<1 else img,M,(w,TS),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);Q=cv2.warpAffine(al.astype(np.float32),M,(w,TS));return I,Q
al=cv2.erode(a.astype(np.uint8),np.ones((5,5),np.uint8));F,Q=crop(np.ascontiguousarray(im),al)
def bleed(I,Q):
    m=(Q<.98).astype(np.uint8);d,l=cv2.distanceTransformWithLabels(m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(m==0);lut=np.zeros((l.max()+1,2),int);lut[l[yy,xx]]=np.stack([yy,xx],1);r=lut[l];return I[r[...,0],r[...,1]]
F=bleed(F,Q);bp=f'/home/user/well/work/hy/back/{n}.png'
if os.path.exists(bp):
    bi,ba=cut(bp);by,bx_=np.where(ba);sv=(x0,x1,y0,y1,ih);x0,x1,y0,y1=bx_.min(),bx_.max(),by.min(),by.max();ih=y1-y0;BK,BQ=crop(np.ascontiguousarray(bi),cv2.erode(ba.astype(np.uint8),np.ones((5,5),np.uint8)));BK=bleed(BK,BQ);x0,x1,y0,y1,ih=sv;BK=BK[:,::-1]
else:BK=F
tw=F.shape[1];tex=np.concatenate([F,BK],1);cv2.imwrite(f'/home/user/well/work/hy/rig/{n}.png',tex[...,::-1])
_bz=np.clip((v[:,2]*40).astype(int),0,39);MY=[]
for q in range(40):
    m_=(_bz==q)&~armv;MY.append((v[m_,1].min()+v[m_,1].max())/2 if m_.sum()>5 else 0)
uv=me.uv_layers.new(name='u') if not me.uv_layers else me.uv_layers[0]
for p in me.polygons:
    bk=p.normal.y>.12;pc=p.center
    if not armv[p.vertices[0]]:
        zb=min(39,max(0,int(pc.z*40)));dy=pc.y-MY[zb]
        if dy<-.025:bk=False
        elif dy>.03 and abs(p.normal.y)<.6:bk=True
    for li in p.loop_indices:
        c=me.vertices[me.loops[li].vertex_index].co;uu=(c.x/(1+2*pad)/W0+.5);vv=(c.z+pad)/(1+2*pad);uv.data[li].uv=(min(.997,max(.003,uu))*.5+(.5 if bk else 0),vv)
im_=bpy.data.images.load(f'/home/user/well/work/hy/rig/{n}.png');mt=bpy.data.materials.new('m');mt.use_nodes=True;nt=mt.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im_;nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);me.materials.clear();me.materials.append(mt)
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_animations=False,export_image_format='AUTO');print('OK',n,os.path.getsize(OUT))
