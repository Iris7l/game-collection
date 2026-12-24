import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT=os.environ.get('ASSETS_DIR',ROOT+'/external'); TMP=os.environ.get('TMP_DIR',ROOT+'/tmp')        # EXT 放下载的原始素材
# list loose parts + palette cell of each KayKit body, to know which bits (belts, pouches) can go
import bpy,bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
P=f'{EXT}/kaykit/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/'
for n in ['Rogue','Mage','Knight','Barbarian']:
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=P+n+'.glb')
    for o in [o for o in bpy.data.objects if o not in b and o.type=='MESH']:
        if not any(o.name.startswith(n+'_'+k) for k in ['Head','Body','ArmLeft','LegLeft']): continue
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); uv=bm.loops.layers.uv[0]; seen=set(); print('==',o.name)
        for f in bm.faces:
            if f in seen: continue
            st=[f]; seen.add(f); fs=[]
            while st:
                g=st.pop(); fs.append(g)
                for e in g.edges:
                    for h in e.link_faces:
                        if h not in seen: seen.add(h); st.append(h)
            cells={}
            for g in fs:
                u=sum((l[uv].uv for l in g.loops),start=g.loops[0][uv].uv*0)/len(g.loops); c=(int(u.x*8),int((1-u.y)*4)); cells[c]=cells.get(c,0)+1
            vs=[v.co for g in fs for v in g.verts]; print(len(fs),dict(sorted(cells.items(),key=lambda x:-x[1])),'c',[round((min(v[k] for v in vs)+max(v[k] for v in vs))/2,2) for k in range(3)],'d',[round(max(v[k] for v in vs)-min(v[k] for v in vs),2) for k in range(3)])
