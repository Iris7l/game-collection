import bpy,bmesh,sys,os,json,glob,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from proplib import LIB
from PIL import Image,ImageOps
k,n=int(sys.argv[1]),int(sys.argv[2]);only=sys.argv[3:]
def tex(d,uri,out,px,tint=None):
    im=Image.open(os.path.join(d,uri)).convert('RGB');im=im.resize((px,px),Image.LANCZOS)
    if tint: 
        a=np.asarray(im).astype(float)*np.array(tint);im=Image.fromarray(a.clip(0,255).astype('uint8'))
    im.save(out,quality=84,method=5)
for i,(name,(src,ax,size,tri,px,rz,op)) in enumerate(LIB.items()):
    if i%n!=k or (only and name not in only): continue
    f=(glob.glob(f"assets_raw/{src}/{op.get('src',name)}/*.gltf") or [None])[0]
    if not f: print('MISSING',name);continue
    d=os.path.dirname(f);G=json.load(open(f));mats=G.get('materials',[{}])
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f)
    bpy.context.view_layer.update()
    ms=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.polygons)]
    if op.get('only'): ms=[o for o in ms if any(o.name.startswith(q) for q in op['only'])]
    if 'pick' in op: ms=[sorted(ms,key=lambda o:o.name)[op['pick']]]
    for o in list(bpy.data.objects): o.select_set(o in ms)
    bpy.context.view_layer.objects.active=ms[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    for o in ms:
        for m in list(o.modifiers): o.modifiers.remove(m)
        if o.data.uv_layers: o.data.uv_layers[0].name='UV'
        o.data=o.data.copy()
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    me=o.data
    P=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)
    # rotate
    a=math.radians(rz);R=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);P=P@R.T
    lo,hi=P.min(0),P.max(0);dim=hi-lo;s=size/(dim.max() if ax=='max' else dim['xyz'.index(ax)])
    P=(P-np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]]))*s
    me.vertices.foreach_set('co',P.ravel());me.update()
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5*size);nt=len(bm.faces);bm.to_mesh(me);bm.free()
    if nt>tri*1.05:
        m=o.modifiers.new('d','DECIMATE');m.ratio=tri/nt;m.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier='d')
    if not op.get('dyn'):
        bm=bmesh.new();bm.from_mesh(me)
        for _ in range(3):
            E=[e for e in bm.edges if e.calc_length()>.42]
            if not E or len(bm.faces)>tri*2+1500: break
            bmesh.ops.subdivide_edges(bm,edges=E,cuts=1);bmesh.ops.triangulate(bm,faces=bm.faces)
        bm.to_mesh(me);bm.free()
    me.calc_loop_triangles();L=len(me.loops)
    co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    vi=np.empty(L,'i4');me.loops.foreach_get('vertex_index',vi)
    nr=np.empty(L*3,'f4');me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3)
    uv=np.zeros(L*2,'f4')
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',uv)
    uv=uv.reshape(-1,2)
    T=len(me.loop_triangles);tl=np.empty(T*3,'i4');me.loop_triangles.foreach_get('loops',tl);mi=np.empty(T,'i4');me.loop_triangles.foreach_get('material_index',mi);tl=tl.reshape(-1,3)
    parts=[];dd={}
    for m in sorted(set(mi)):
        mt=me.materials[m] if m<len(me.materials) else None;mn=mt.name.split('.')[0] if mt else ''
        gi=next((j for j,x in enumerate(mats) if x.get('name','')==(mt.name if mt else '')),None)
        if gi is None: gi=next((j for j,x in enumerate(mats) if x.get('name','').startswith(mn)),0)
        g=mats[gi] if mats else {}
        l=tl[mi==m].ravel()
        rec=np.concatenate([co[vi[l]],nr[l].round(2),uv[l].round(5)],1)
        u,inv=np.unique(rec,axis=0,return_inverse=True)
        pos=u[:,[0,2,1]]*[1,1,-1];nn=u[:,[3,5,4]]*[1,1,-1];nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
        uu=u[:,6:8].copy();uu[:,1]=1-uu[:,1]
        p=len(parts);dd[f'p{p}']=pos.astype('f4');dd[f'n{p}']=nn.astype('f4');dd[f'u{p}']=uu.astype('f4');dd[f'i{p}']=inv.astype('u4').ravel()
        im=lambda t: G['images'][G['textures'][t['index']].get('source',0)]['uri'].replace('%20',' ') if t else None
        pb=g.get('pbrMetallicRoughness',{});sg=g.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness')
        M=dict(alpha=g.get('alphaMode','OPAQUE'),ds=g.get('doubleSided',False),col=(pb.get('baseColorFactor') or [1,1,1,1]),r=pb.get('roughnessFactor',1),m=pb.get('metallicFactor',1))
        b=im(pb.get('baseColorTexture'));rm=im(pb.get('metallicRoughnessTexture'));no=im(g.get('normalTexture'))
        if sg: b=im(sg.get('diffuseTexture'));M['col']=sg.get('diffuseFactor',[1,1,1,1]);M['r']=1-sg.get('glossinessFactor',.3)*.5;M['m']=0;rm=None
        em=g.get('emissiveTexture');
        q=px if len(l)>600 or len(set(mi))==1 else px//2
        key=f'{name}_{gi}'
        try:
            if b:
                a=Image.open(os.path.join(d,b))
                if M['alpha']!='OPAQUE' and a.mode in('RGBA','LA'):
                    a.convert('RGBA').resize((q,q),Image.LANCZOS).save(f'dist/t/{key}_d.webp',quality=84)
                else: tex(d,b,f'dist/t/{key}_d.webp',q,op.get('tint'))
                M['d']=1
            if no: tex(d,no,f'dist/t/{key}_n.webp',q//2 if q>512 else q);M['n']=1
            if rm: tex(d,rm,f'dist/t/{key}_r.webp',max(256,q//2));M['rm']=1
        except Exception as e: print('TEXERR',name,e)
        if op.get('tint') and not b: M['col']=[c*t for c,t in zip(M['col'],op['tint'])]+[1]
        parts.append(dict(mat=key,**M))
    pos=np.concatenate([dd[f'p{j}'] for j in range(len(parts))])
    np.savez(f'build/lib/{name}.npz',meta=json.dumps(dict(parts=parts,lo=pos.min(0).round(3).tolist(),hi=pos.max(0).round(3).tolist())),**dd)
    print(name,(pos.max(0)-pos.min(0)).round(2),'v',len(pos),'t',T,'of',nt,'parts',len(parts),[p['alpha'][0] for p in parts],flush=True)
