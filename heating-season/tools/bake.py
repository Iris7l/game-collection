# bake.py <group 0|1> <what: arch|vert> <samples>  -> build/bake_{what}{g}.npy
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math,time,json,numpy as np
import geo;from geo import *
import builtins
g=int(sys.argv[1]);what=sys.argv[2];spp=int(sys.argv[3])
random.seed(7);geo.build();geo.pack();A=geo.archmesh()
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=spp;S.cycles.use_denoising=False;S.cycles.max_bounces=7;S.cycles.diffuse_bounces=6;S.cycles.sample_clamp_indirect=6;S.cycles.use_adaptive_sampling=False;S.cycles.caustics_reflective=False
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[1].default_value=0
def b3(P): P=np.asarray(P,'f4');return np.stack([P[:,0],-P[:,2],P[:,1]],1)
def mkmat(name,c,img=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();d=nt.nodes.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*c,1);o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(d.outputs[0],o.inputs[0])
    if img: n=nt.nodes.new('ShaderNodeTexImage');n.image=img;nt.nodes.active=n
    return m
def mkmesh(name,P,N,I,mi=None,uv=None,mats=()):
    me=bpy.data.meshes.new(name);F=np.asarray(I,'i4').reshape(-1,3);me.vertices.add(len(P));me.vertices.foreach_set('co',b3(P).ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype='i4'))
    if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,'i4'))
    if uv is not None: l=me.uv_layers.new(name='LM');l.data.foreach_set('uv',np.asarray(uv,'f4')[F.ravel()].ravel())
    for m in mats: me.materials.append(m)
    me.update();me.validate() if 0 else None
    if N is not None: me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.normals_split_custom_set_from_vertices(b3(N))
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);return o
img=bpy.data.images.new('lm',AT,AT,float_buffer=True,alpha=False) if what=='arch' else None
P=[];N=[];I=[];L=[];MI=[];ms=[];mm={};n=0
for (rm,m),b in A.items():
    if m not in mm: mm[m]=len(ms);ms.append(mkmat(m,ALB[m],img))
    P.append(b['P']);N.append(b['N']);L.append(b['L']);I.append(b['I']+n);n+=len(b['P']);MI+=[mm[m]]*(len(b['I'])//3)
arch=mkmesh('arch',np.concatenate(P),np.concatenate(N),np.concatenate(I),MI,np.concatenate(L),ms)
# vertex mesh: uniques, props, probes. order recorded in build/vorder.json
P=[];N=[];I=[];MI=[];ms=[];mm={};n=0;order=[]
def add(p,nn,i,c,key):
    global n
    k=tuple(round(x,2) for x in c)
    if k not in mm: mm[k]=len(ms);ms.append(mkmat('v%d'%len(ms),k))
    P.append(p);N.append(nn);I.append(np.asarray(i)+n);MI.append(np.full(len(i)//3,mm[k]));order.append((key,n,len(p)));n+=len(p)
for k,b in BOX.items(): add(np.concatenate(b['P']),np.concatenate(b['N']),np.concatenate(b['I']),ALB[k[1]],'u:%s:%s'%(k[0],k[1]))
LB={};avg={}
from PIL import Image
def lib(nm):
    if nm not in LB:
        z=np.load(f'build/lib/{nm}.npz');me=json.loads(str(z['meta']));LB[nm]=[(z[f'p{j}'],z[f'n{j}'],z[f'i{j}'],q) for j,q in enumerate(me['parts'])]
        for *_,q in LB[nm]:
            f=f"dist/t/{q['mat']}_d.webp";c=np.array(q['col'][:3],float)
            if os.path.exists(f): a=np.asarray(Image.open(f).convert('RGB').resize((32,32)),float)/255;c=c*(a**2.2).mean((0,1))
            avg[q['mat']]=c.clip(.02,.8)
    return LB[nm]
for pi,p in enumerate(PR):
    a=math.radians(p['r']);c,s=math.cos(a),math.sin(a);Ry=np.array([[c,0,s],[0,1,0],[-s,0,c]]);b=math.radians(p['rx']);Rx=np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]);M=Ry@Rx
    for j,(vp,vn,vi,q) in enumerate(lib(p['n'])): add((vp@M.T)*p['s']+[p['x'],p['y'],p['z']],vn@M.T,vi,avg[q['mat']],'p:%d:%d'%(pi,j))
nprop=n
PB=[]
for rid,q in R.items():
    w,d=q['x1']-q['x0']-.8,q['z1']-q['z0']-.8;nx,nz=max(1,round(w/1.5))+1,max(1,round(d/1.5))+1
    PB.append(dict(room=rid,x0=q['x0']+.4,z0=q['z0']+.4,dx=w/(nx-1),dz=d/(nz-1),nx=nx,nz=nz,o=n));
    for iz in range(nz):
        for ix in range(nx):
            x,z=q['x0']+.4+ix*w/(nx-1),q['z0']+.4+iz*d/(nz-1);y=q['y']
            if 'ramp' in q: ax,t0,t1,y0,y1=q['ramp'];k=min(1,max(0,((x if ax=='x' else z)-t0)/(t1-t0)));y=y0+(y1-y0)*k
            c=np.array([x,y+1.15,z]);vp=[];vn=[];ii=[]
            for ax in range(3):
                for sg in(1,-1):
                    e=np.zeros(3);e[ax]=sg;u=np.roll(e,1);v=np.cross(e,u);k=len(vp);vp+=[c+e*.03+u*a*.02+v*b*.02 for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];vn+=[e]*4;ii+=[k,k+1,k+2,k,k+2,k+3]
            add(np.array(vp),np.array(vn),ii,(.5,.5,.5),'b')
vm=mkmesh('vert',np.concatenate(P),np.concatenate(N),np.concatenate(I),np.concatenate(MI),None,ms)
if g==0 and what=='vert': json.dump(dict(order=[o for o in order if o[0]!='b'],probes=PB,n=n),open('build/vorder.json','w'))
print('verts',n,flush=True)
# door leaves as blockers
pts=[];ii=[]
for p in OP:
    if p['kind']=='open': continue
    w,h=p['w']/2,p['h'];k=len(pts);t,c,y=p['t'],p['c'],p['y']+.004;w-=.004;h-=.01
    pts+=[(t-w,y,c),(t+w,y,c),(t+w,y+h,c),(t-w,y+h,c)] if p['ax']=='z' else [(c,y,t-w),(c,y,t+w),(c,y+h,t+w),(c,y+h,t-w)];ii+=[k,k+1,k+2,k,k+2,k+3]
mkmesh('doors',np.array(pts,'f4'),None,ii,None,None,[mkmat('door',(.2,.28,.22))])
COL=dict(tung=(1,.62,.30),fluo=(.82,1,.86),cold=(.45,.62,1),fire=(1,.34,.08),red=(1,.12,.06),pool=(.55,1,.92))
def mklight(kind,e,c,loc,**k):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=c;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=(loc[0],-loc[2],loc[1]);return l,o
from mathutils import Vector
for q in LT:
    if q['g']!=g: continue
    s=q['size']
    if q['t']=='area':
        l,o=mklight('AREA',q['e'],COL[q['c']],(q['x'],q['y'],q['z']));l.shape='RECTANGLE';l.size,l.size_y=s
    else: l,o=mklight('POINT',q['e'],COL[q['c']],(q['x'],q['y'],q['z']));l.shadow_soft_size=s
if g==0:
    for w in GLASS:
        nn=V3(*w['n']);c=V3(*w['o'])+V3(*w['U'])*w['w']/2+V3(0,w['h']/2,0);ar=w['w']*w['h']
        l,o=mklight('AREA',ar*5.0,(.42,.6,1),c+nn*.05);l.shape='RECTANGLE';l.size,l.size_y=w['w'],w['h'];o.rotation_euler=Vector((nn[0],-nn[2],nn[1])).to_track_quat('-Z','Y').to_euler();l.cycles.max_bounces=8
        U=V3(*w['U']);d=nn*1.0+V3(0,-.72,0)+U*.35;d/=np.linalg.norm(d);sz=max(w['w'],w['h'])*1.5
        l,o=mklight('AREA',ar*34,(.55,.72,1),c-d*2.6);l.shape='DISK';l.size=sz;l.spread=math.radians(7);o.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('-Z','Y').to_euler()
    W.node_tree.nodes['Background'].inputs[0].default_value=(.3,.42,.7,1);W.node_tree.nodes['Background'].inputs[1].default_value=0.0
B=S.render.bake;B.use_pass_direct=True;B.use_pass_indirect=True;B.use_pass_color=False;B.margin=3;B.use_clear=True
t=time.time()
for o in bpy.data.objects: o.select_set(False)
if what=='arch':
    arch.select_set(True);bpy.context.view_layer.objects.active=arch;bpy.ops.object.bake(type='DIFFUSE',target='IMAGE_TEXTURES')
    a=np.empty(AT*AT*4,'f4');img.pixels.foreach_get(a);a=a.reshape(AT,AT,4)[:,:,:3]
else:
    at=vm.data.color_attributes.new('c','FLOAT_COLOR','POINT');vm.data.color_attributes.active_color=at;vm.select_set(True);bpy.context.view_layer.objects.active=vm;bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS')
    at=vm.data.color_attributes['c'];a=np.empty(len(vm.data.vertices)*4,'f4');at.data.foreach_get('color',a);a=a.reshape(-1,4)[:,:3]
np.save(f'build/bake_{what}{g}.npy',a);print('BAKED',what,g,a.shape,'mean',a.mean(),'p50/p99',np.percentile(a,[50,90,99,99.9]),'sec',round(time.time()-t),flush=True)
