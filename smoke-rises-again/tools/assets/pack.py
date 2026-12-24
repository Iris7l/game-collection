import bpy,sys,os,json,math,random,re,glob,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mb import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector,kdtree
S='../dl/';OG=S+'oga/x/';FP=OG+'fantasy-props-megakit/Exports/glTF/';ND=os.path.dirname(glob.glob(OG+'stylized-nature-megakit/**/CommonTree_1.gltf',recursive=True)[0])+'/';KF=S+'kk/KayKit-Furniture-Bits-1.0/addons/kaykit_furniture_bits/Assets/gltf/'
OUT={};META={};IMG={}
def clear():bpy.ops.wm.read_factory_settings(use_empty=True)
def baseimg(mat):
    if not mat or not mat.use_nodes:return None,(1,1,1)
    b=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b:
        t=next((n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image),None);return (t.image if t else None),(1,1,1)
    i=b.inputs['Base Color'];seen=[i];img=None;q=[i]
    while q:
        x=q.pop()
        for l in x.links:
            n=l.from_node
            if n.type=='TEX_IMAGE' and n.image:img=img or n.image
            else:q+=list(n.inputs)
    if not img:
        e=b.inputs.get('Emission Color')
        if e and e.links and e.links[0].from_node.type=='TEX_IMAGE':img=e.links[0].from_node.image
    c=i.default_value;c=[max(0,v) for v in c[:3]];c=[12.92*v if v<.0031308 else 1.055*v**(1/2.4)-.055 for v in c]
    return img,((1,1,1) if img else c)
def load(f,flt=None,dec=1.,lay=None,kind=0,exc=None,tint=None,keep_xy=False):
    """import file -> M in y-up metres, base centred at ground"""
    clear()
    if f.endswith(('glb','gltf')):bpy.ops.import_scene.gltf(filepath=f)
    elif f.endswith('obj'):bpy.ops.wm.obj_import(filepath=f)
    m=M();dg=bpy.context.evaluated_depsgraph_get()
    for o in list(bpy.data.objects):
        if o.type!='MESH' or 'Icosphere' in o.name or (flt and not re.search(flt,o.name)) or (exc and re.search(exc,o.name)):continue
        if dec<1 and len(o.data.polygons)>60:
            d=o.modifiers.new('d','DECIMATE');d.ratio=dec
        dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles()
        n=len(me.loops)
        if not n:continue
        vi=np.empty(n,int);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
        no=np.empty(n*3);me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.zeros((n,2))
        if me.uv_layers:u=np.empty(n*2);me.uv_layers[0].uv.foreach_get('vector',u);uv=u.reshape(-1,2)
        W=np.array(o.matrix_world);p=co[vi]@W[:3,:3].T+W[:3,3];nn=no@np.linalg.inv(W[:3,:3]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
        lt=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',lt);lt=lt.reshape(-1,3)
        if np.linalg.det(W[:3,:3])<0:lt=lt[:,::-1]
        mi=np.empty(len(me.loop_triangles),int);me.loop_triangles.foreach_get('material_index',mi)
        ca=me.color_attributes[0] if len(me.color_attributes) and False else None
        for k in np.unique(mi):
            mat=o.material_slots[k].material if k<len(o.material_slots) else None;img,c=baseimg(mat);name='white'
            if img:
                name=(lay or {}).get('*') or re.sub(r'\.(png|jpg|jpeg|tga).*','',img.name,flags=re.I);name=re.sub(r'\.\d+$','',name);pre=os.path.basename(f).split('.')[0]
                if f.endswith('glb'):name=pre+'_'+name
                name=(lay or {}).get(name,name)
                if name not in IMG:
                    a=np.empty(img.size[0]*img.size[1]*4,np.float32);img.pixels.foreach_get(a);IMG[name]=(a.reshape(img.size[1],img.size[0],4)[::-1]*255).astype(np.uint8)
            T=lt[mi==k];us,inv=np.unique(T,return_inverse=True)
            m.add(p[us][:,[0,2,1]]*[1,1,-1],nn[us][:,[0,2,1]]*[1,1,-1],uv[us],inv.reshape(-1,3),name,np.array(c)*(np.array(tint) if tint is not None else 1),kind)
        e.to_mesh_clear()
    return m
def fit(m,h=None,w=None,s=None,yaw=0,center=True,base=True,sink=0):
    p=np.concatenate(m.p);R=ry(yaw);p=p@R.T;lo,hi=p.min(0),p.max(0);k=s or (h/(hi[1]-lo[1]) if h else w/max(hi[0]-lo[0],hi[2]-lo[2]));t=np.array([-(lo[0]+hi[0])/2*center,-lo[1]*base,-(lo[2]+hi[2])/2*center])*k;t[1]-=sink
    return M().merge(m,R,t,k)
def ao(a,ground=True,n=28,dist=None,strength=.85):
    p,nr,f=a['p'],a['n'],a['f'];key=np.round(np.concatenate([p,nr*4],1),2);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    bv=BVHTree.FromPolygons([tuple(x) for x in p],[tuple(int(i) for i in t) for t in f]);sz=(p.max(0)-p.min(0)).max();D=dist or min(1.6,sz*.35)
    rng=np.random.default_rng(3);d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1,keepdims=True);o=np.ones(len(ix))
    SK=np.isin(np.array(a['l']),['Plaster','UnevenBrick'])|(a['u'][:,0]>70)
    for q,i in enumerate(ix):
        if SK[i]:o[q]=.97;continue
        P=p[i];N=nr[i];s=0
        dd=np.where((d@N)[:,None]<0,-d,d)*.75+N*.45
        for v in dd:
            h=bv.ray_cast(Vector(P+N*.012*max(1,sz*.3)),Vector(v),D)
            if h[0] is not None:s+=1-(h[3]/D)**.7*1
            elif ground and v[1]<0 and P[1]<D*.6:
                t=-P[1]/v[1] if v[1]<-1e-3 else 9;s+=max(0,1-(t/D))*.8 if t<D else 0
        o[q]=1-strength*min(1,s/n*1.25)
    return o[inv]
def put(name,m,doao=True,meta=None,sway=None,aod=None):
    a=m.arr();nn=np.linalg.norm(a['n'],axis=1,keepdims=True);a['n']=a['n']/np.maximum(nn,1e-6)
    if sway is not None:a['w']=sway(a) if callable(sway) else np.full(len(a['p']),float(sway))
    a['ao']=ao(a,dist=aod) if doao else np.ones(len(a['p']));q=a['u'][:,0]>70;a['u'][q]=0;a['ao']=np.maximum(a['ao'],.3);OUT[name]=a
    if meta:META[name]=meta
def job_nature():
    leafn=0
    def tree(name,src,h,dec,keep,scl,kind,sq=1.0):
        t=load(ND+src+'.gltf');a=t.arr();isl=np.array(['Lea' in l for l in a['l']]);m=M();rng=random.Random(5)
        fb=a['f'][~isl[a['f'][:,0]]];fl=a['f'][isl[a['f'][:,0]]]
        # trunk
        clear();me=bpy.data.meshes.new('t');us,inv=np.unique(fb,return_inverse=True);P=a['p'][us];key=np.round(P,4);uq,i0,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);iv=iv.ravel()
        me.from_pydata([tuple(x) for x in uq],[],[tuple(int(iv[j]) for j in t3) for t3 in inv.reshape(-1,3)]);o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,dec/len(fb));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m2=e.to_mesh();m2.calc_loop_triangles()
        vp=np.array([v.co for v in m2.vertices]);vn=np.array([v.normal for v in m2.vertices]);ff=np.array([t3.vertices for t3 in m2.loop_triangles])
        ang=np.arctan2(vp[:,0],vp[:,2]);uv=np.stack([ang/math.pi*1.0,vp[:,1]*.22],1);m.add(vp,vn,uv,ff,'Bark_NormalTree',(1.25,1.12,1.0),0)
        # leaf cards: connected components
        par=np.arange(len(a['p']))
        def fd(x):
            while par[x]!=x:par[x]=par[par[x]];x=par[x]
            return x
        k2={}
        for i in np.unique(fl):
            q=tuple(np.round(a['p'][i],3));
            if q in k2:par[fd(i)]=fd(k2[q])
            else:k2[q]=i
        for t3 in fl:par[fd(t3[1])]=fd(t3[0]);par[fd(t3[2])]=fd(t3[0])
        rt=np.array([fd(t3[0]) for t3 in fl]);gs=np.unique(rt);P=a['p'][np.unique(fl)];cen=(P.min(0)+P.max(0))/2;rad=(P.max(0)-P.min(0))/2
        for gk in gs:
            if rng.random()>keep:continue
            tf=fl[rt==gk];u2,i2=np.unique(tf,return_inverse=True);p=a['p'][u2];c=p.mean(0);p=c+(p-c)*scl;n=(p-cen)/rad+np.array([0,.35,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)
            hh=np.clip((c[1]-(cen[1]-rad[1]))/(2*rad[1]),0,1);dd=min(1,np.linalg.norm((c-cen)/rad));v=(.62+.45*hh)*(.7+.35*dd)*rng.uniform(.93,1.07)
            m.add(p,n,a['u'][u2],i2.reshape(-1,3),'leafpine' if kind==PINE else 'leafbroad',(v,v,v),kind)
        print(name,len(fb),len(fl),len(gs),m.o)
        m=fit(m,h=h);q=np.concatenate(m.p);
        for p in m.p:p[:,[0,2]]*=sq
        tr=m;H0=h;put(name,tr,False,sway=lambda a:np.where(a['k']>0,.35+.65*np.clip(a['p'][:,1]/H0,0,1),.25*np.clip(a['p'][:,1]/H0,0,1)**2))
    tree('tree1','CommonTree_1',5.2,260,.5,1.42,LEAF,1.2);tree('tree2','CommonTree_4',5.0,260,.5,1.42,LEAF,1.2);tree('tree3','CommonTree_5',5.6,260,.5,1.42,LEAF,1.2)
    tree('pine1','Pine_1',6.2,200,.8,1.12,PINE,1.1);tree('pine2','Pine_4',5.4,200,.8,1.12,PINE,1.1)
    for i,s in((1,'Bush_Common'),(2,'Bush_Common_Flowers')):
        t=load(ND+s+'.gltf');a=t.arr();P=a['p'];cen=(P.min(0)+P.max(0))/2;cen[1]=P[:,1].min();rad=(P.max(0)-P.min(0))/2;m=M();isf=np.array(['Flow' in l for l in a['l']])
        for sel,l,k in((~isf,'leafbroad',LEAF),(isf,'Flowers',0)):
            f=a['f'][sel[a['f'][:,0]]]
            if not len(f):continue
            u2,i2=np.unique(f,return_inverse=True);n=(P[u2]-cen)/rad+[0,.3,0];n/=np.linalg.norm(n,axis=1,keepdims=True);v=(.6+.45*np.clip((P[u2][:,1]-P[:,1].min())/(2*rad[1]),0,1))[:,None]*np.ones(3);m.add(P[u2],n,a['u'][u2],i2.reshape(-1,3),l,v if k else (1,1,1),k)
        put('bush%d'%i,fit(m,h=1.05),False,sway=lambda a:.5*np.clip(a['p'][:,1],0,1))
    for n,s,h in(('rock1','Rock_Medium_1',1.),('rock2','Rock_Medium_2',1.),('rock3','Rock_Medium_3',1.),('pebble1','Pebble_Round_1',.14),('pebble2','Pebble_Square_2',.14)):put(n,fit(load(ND+s+'.gltf',tint=(1.12,1.1,1.08)),h=h),n[0]=='r',aod=.5)
    sw=lambda a:np.clip(a['p'][:,1]*1.2,0,1)
    for n,s,h in(('fern','Fern_1',.5),('flowerA','Flower_3_Group',.62),('flowerB','Flower_4_Group',.6),('flowerA1','Flower_3_Single',.5),('flowerB1','Flower_4_Single',.5),('clover','Clover_1',.16),('plant7','Plant_7',.5),('mush','Mushroom_Common',.34),('grassT','Grass_Common_Tall',.55),('grassW','Grass_Wispy_Tall',.6)):put(n,fit(load(ND+s+'.gltf',kind=CROP if 'mush' not in n else 0),h=h),False,sway=sw)
    for n,s,w in(('path1','RockPath_Round_Wide',2.),('path2','RockPath_Square_Wide',2.),('path3','RockPath_Round_Small_1',.7),('path4','RockPath_Round_Small_2',.7)):put(n,fit(load(ND+s+'.gltf',tint=(1.25,1.2,1.12)),w=w,sink=.02),False)
def job_props():
    L=dict(Anvil_Log=('anvil',.95),Barrel=('barrel',.85),Barrel_Apples=('barrel_a',.95),Bench=('bench',.5),Bookcase_2=('bookcase',1.9),Bed_Twin1=('bed',.95),Cabinet=('cabinet',.95),Cauldron=('cauldron',.7),Chair_1=('chair',.95),Chandelier=('chandelier',.8),Chest_Wood=('chest',.8),Crate_Wooden=('crate',.62),FarmCrate_Apple=('crate_a',.42),FarmCrate_Carrot=('crate_c',.5),FarmCrate_Empty=('crate_e',.36),Lantern_Wall=('lantern_w',1.),Mug=('mug',.16),Nightstand_Shelf=('nightstand',.7),Pot_1=('pot',.4),Rope_1=('rope',.2),Shelf_Simple=('shelf_s',.3),Shelf_Small_Bottles=('shelf_b',.55),Stall_Empty=('stall',2.5),Stall_Cart_Empty=('stallcart',2.3),Stool=('stool',.48),Table_Large=('table',.72),Torch_Metal=('torch',.7),Vase_2=('vase2',.6),Vase_4=('vase4',.55),Workbench=('workbench',.8),Bucket_Wooden_1=('bucket',.34),Bag=('bag',.5),Axe_Bronze=('t_axe',.8),Pickaxe_Bronze=('t_pick',.85),Sword_Bronze=('t_sword',.75),BookGroup_Medium_1=('books1',.26),BookGroup_Medium_2=('books2',.26),Book_Stack_1=('bookstack',.2),CandleStick_Triple=('candle',.45),Scroll_1=('scroll',.1),Weapon=None,Peg_Rack=('pegrack',.3),Table_Plate=('plate',.05),Bottle_1=('bottle',.3),Banner_1_Cloth=('banner',1.4),Whetstone=('whet',.7),Dummy=('dummy',1.5),Coin_Pile=('coins',.18),Cage_Small=('cage',.5))
    for k,v in L.items():
        if not v or not os.path.exists(FP+k+'.gltf'):continue
        m=load(FP+k+'.gltf');nf=sum(len(f) for f in m.f)
        if nf>1300:m=load(FP+k+'.gltf',dec=max(.35,1300/nf))
        put(v[0],fit(m,h=v[1]),True,aod=.35)
    for k,h in dict(rug_rectangle_stripes_A=.03,rug_oval_A=.03,rug_rectangle_B=.03,armchair_pillows=.9,couch_pillows=.9,cactus_medium_A=.6,lamp_standing=1.6,lamp_table=.55,pictureframe_large_A=.8,pictureframe_medium=.6,table_low=.42,table_small=.7,shelf_B_large_decorated=1.0,bed_double_A=1.0,cabinet_medium_decorated=1.2,chair_A_wood=.95,book_set=.25).items():
        put('kf_'+k,fit(load(KF+k+'.gltf',lay={'*':'furniturebits'}),**({'w':2.2} if k.startswith('rug') else {'h':h})),not k.startswith('rug'),aod=.35)
def job_sf():
    put('cottage',fit(load(S+'sf/cottage.glb'),w=6.4),True)
    m=load(S+'sf/house_a.glb',dec=.55);put('inn',fit(m,h=9.2),True)
    m=load(S+'sf/smith.glb');put('smithy',fit(m,w=7.6),True)
    m=load(S+'sf/well.glb',dec=.45);put('well',fit(m,h=2.3),True)
    m=load(S+'sf/fishstall.glb',exc='grass|ground|plane');print([l for l in set(m.l)]);put('fishstall',fit(m,h=2.6),True)
    put('boat',fit(load(S+'sf/rowboat.glb'),w=3.4),True)
    m=load(S+'sf/sheep.glb',dec=.45);put('sheep',fit(m,h=.95),False)
    clear();bpy.ops.import_scene.gltf(filepath=S+'sf/windmill.glb');print('WM',[(o.name,[round(x,2) for x in o.dimensions]) for o in bpy.data.objects if o.type=='MESH'][:40]);print('WMact',[a.name for a in bpy.data.actions])
    clear();bpy.ops.import_scene.gltf(filepath=S+'sf/lighthouse.glb');print('LH',[(o.name,[round(x,1) for x in o.dimensions],len(o.data.polygons),[mm.name for mm in o.data.materials]) for o in bpy.data.objects if o.type=='MESH'])
    F='../dl/sf/farmobj.glb'
    for n,f,h in(('t_hoe','^Hoe',1.0),('t_can','^Watering can',.42),('crate2','^Crate_',.5),('shovel','^Shovel',1.2),('fork','^Fork',1.2)):put(n,fit(load(F,flt=f),h=h),True,aod=.3)
def main():
    j=sys.argv[1];g=globals()['job_'+j];g();save(j)
def save(j):
    np.save(f'pk/{j}.npy',dict(out=OUT,meta=META),allow_pickle=True)
    from PIL import Image
    for k,v in IMG.items():
        im=Image.fromarray(v);im=im if v[...,3].min()<250 else im.convert('RGB');im.save(f'pk/tx_{re.sub("[^A-Za-z0-9_]","_",k)}.png')
    print(j,{k:len(v['f']) for k,v in OUT.items()});print('layers',sorted({re.sub("[^A-Za-z0-9_]","_",l) for v in OUT.values() for l in np.unique(v['l'])}))
if __name__=='__main__':main()
