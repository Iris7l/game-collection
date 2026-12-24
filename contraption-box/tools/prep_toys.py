# 把 Poly Pizza 玩具模型归一：合并、材质色转顶点色、居中、统一高度
import bpy,sys,mathutils
SRC='/opt/assets/pp/'; H=dict(sheepb=1.0,anvil=.9,robot=1.7,cube=.95); keep=[]
bpy.ops.wm.read_factory_settings(use_empty=True)
for n,h in H.items():
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=SRC+n+'.glb'); new=[o for o in bpy.data.objects if o not in before]; ms=[o for o in new if o.type=='MESH']
    for o in ms:
        o.data=o.data.copy(); mw=o.matrix_world.copy(); o.parent=None
        for md in list(o.modifiers): o.modifiers.remove(md)
        o.data.transform(mw); o.matrix_world=mathutils.Matrix()
        me=o.data; at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); cols=[]
        for m in me.materials:
            c=(.7,.7,.7,1)
            if m and m.use_nodes:
                for q in m.node_tree.nodes:
                    if q.type=='BSDF_PRINCIPLED':
                        i=q.inputs['Base Color']; c=tuple(i.default_value)
                        if i.is_linked and i.links[0].from_node.type=='TEX_IMAGE':
                            im=i.links[0].from_node.image; px=im.pixels[:]; k=len(px)//4; c=tuple(sum(px[j::4][::max(1,k//2000)])/len(px[j::4][::max(1,k//2000)]) for j in range(3))+(1,)
            cols.append(c)
        for p in me.polygons:
            for l in p.loop_indices: at.data[l].color=cols[p.material_index] if cols else (.7,.7,.7,1)
        me.materials.clear(); mt=bpy.data.materials.get('toy') or bpy.data.materials.new('toy'); me.materials.append(mt)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    o=ms[0]; bb=[mathutils.Vector(v.co) for v in o.data.vertices]; lo=[min(v[i] for v in bb) for i in range(3)]; hi=[max(v[i] for v in bb) for i in range(3)]; s=h/(hi[2]-lo[2]); c=[(a+b)/2 for a,b in zip(lo,hi)]
    o.data.transform(mathutils.Matrix.Scale(s,4)@mathutils.Matrix.Translation([-x for x in c])); o.name=n.replace('sheepb','sheep'); o.data.name=o.name; keep.append(o); print('TOY',n,len(o.data.polygons),[round((b-a)*s,2) for a,b in zip(lo,hi)])
    for q in new:
        if q not in keep:
            try: bpy.data.objects.remove(q)
            except ReferenceError: pass
bpy.ops.object.select_all(action='DESELECT')
for o in keep: o.select_set(True)
bpy.ops.export_scene.gltf(filepath='/home/user/jiguanxia/assets/kit/toys.glb',use_selection=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
