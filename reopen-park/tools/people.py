# 把 Quaternius 角色转成游戏用的骨骼动画贴图：合并手指骨、减面、改成略大头身比、烘焙各动作
import bpy,sys,json,math,numpy as np,os
from mathutils import Matrix,Quaternion,Vector
RAW,OUT=sys.argv[1],sys.argv[2]
P=json.loads(sys.argv[3])
KEEP=['Body','Hips','Abdomen','Torso','Chest','Neck','Head','Shoulder.L','UpperArm.L','LowerArm.L','Wrist.L','Shoulder.R','UpperArm.R','LowerArm.R','Wrist.R','UpperLeg.L','LowerLeg.L','UpperLeg.R','LowerLeg.R','Foot.L','Foot.R']
IDX={b:i for i,b in enumerate(KEEP)}
SLOT={'skin':0,'hair':1,'top':2,'bottom':3,'shoe':4,'dark':5,'white':6}
def bname(n): return n
meta=[];blob=bytearray()
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob);blob.extend(a.tobytes());return [o,a.size]
for pid,cfg in P.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'{RAW}/{pid}.glb')
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    ms=[o for o in bpy.data.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers)]
    bpy.ops.object.select_all(action='DESELECT')
    for m in ms: m.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    arm.animation_data_create()
    parent={b.name:(b.parent.name if b.parent else None) for b in arm.data.bones}
    def tgt(n):
        while n and n not in IDX: n=parent.get(n)
        return IDX.get(n,0)
    slots=[SLOT[cfg['mat'].get(m.name.split('.')[0],'top')] for m in o.data.materials]
    # 动作采样
    acts={a.name.split('|')[-1]:a for a in bpy.data.actions}
    sc=bpy.context.scene
    HEAD=cfg.get('head',1.55)
    rest={b:arm.data.bones[b].matrix_local.copy() for b in KEEP}
    AW=arm.matrix_world.copy()
    def snap():
        r=[]
        dg=bpy.context.evaluated_depsgraph_get();ae=arm.evaluated_get(dg)
        for b in KEEP:
            M=ae.pose.bones[b].matrix@rest[b].inverted()
            if b=='Head':
                h=rest[b].translation;S=Matrix.Translation(h)@Matrix.Diagonal((HEAD,HEAD,HEAD,1))@Matrix.Translation(-h);M=M@S
            W=AW@M@AW.inverted()
            r.append(np.array(W,dtype=np.float32)[:3])
        return np.array(r)
    clips={};frames=[]
    def bake(name,act,n,fn=None):
        a=acts[act];arm.animation_data.action=a
        try: arm.animation_data.action_slot=a.slots[0]
        except Exception: pass
        f0,f1=a.frame_range;s=len(frames)
        for i in range(n):
            t=f0+(f1-f0)*i/n;sc.frame_set(int(t),subframe=t-int(t))
            bpy.context.view_layer.update()
            if fn:
                fn(i/n);bpy.context.view_layer.update()
            frames.append(snap())
        clips[name]=[s,n]
    pb=arm.pose.bones
    def rot(b,ax,deg):   # 绕世界轴转动骨骼
        p=pb[b];M=AW@p.matrix;c=M.translation.copy()
        R=Matrix.Translation(c)@Matrix.Rotation(math.radians(deg),4,ax)@Matrix.Translation(-c)
        p.matrix=AW.inverted()@R@M;bpy.context.view_layer.update()
    def aim(b,d):        # 让骨骼指向世界方向 d
        p=pb[b];M=AW@p.matrix;c=M.translation.copy();y=(M.to_3x3()@Vector((0,1,0))).normalized()
        q=y.rotation_difference(Vector(d).normalized())
        p.matrix=AW.inverted()@(Matrix.Translation(c)@q.to_matrix().to_4x4()@Matrix.Translation(-c)@M);bpy.context.view_layer.update()
    # 模型朝向 -Y（Blender），即 glTF 的 +Z
    def legs_sit():
        for s in 'LR':
            aim('UpperLeg.'+s,(0.08 if s=='L' else -0.08,-1,-.05));aim('LowerLeg.'+s,(0,-.12,-1))
            off=rest['LowerLeg.'+s].inverted()@rest['Foot.'+s].translation
            k=AW@(pb['LowerLeg.'+s].matrix@off);p=pb['Foot.'+s];M=(AW@rest['Foot.'+s]).copy();M.translation=k;p.matrix=AW.inverted()@M;bpy.context.view_layer.update()
    def sit(t):
        legs_sit()
        for s,x in (('L',1),('R',-1)):
            aim('UpperArm.'+s,(.28*x,-.35,-1));aim('LowerArm.'+s,(-.05*x,-1,-.15))
    def cheer(t):
        legs_sit();w=math.sin(t*2*math.pi)*.18
        for s,x in (('L',1),('R',-1)):
            aim('UpperArm.'+s,(.45*x+w,-.25,1));aim('LowerArm.'+s,(.12*x+w,-.12,1))
    def eat(t):
        d=.5+.5*math.sin(t*2*math.pi)
        aim('UpperArm.R',(-.25,-.5,-.9));aim('LowerArm.R',(.28,-.75,.35+.65*d))
    def cheer_up(t):
        w=math.sin(t*2*math.pi)*.2
        for s,x in (('L',1),('R',-1)):
            aim('UpperArm.'+s,(.5*x+w,-.1,1));aim('LowerArm.'+s,(.1*x+w,-.1,1))
    def sweep(t):
        w=math.sin(t*2*math.pi)*.45
        aim('UpperArm.R',(-.2+w*.3,-.6,-.8));aim('LowerArm.R',(.25+w,-1,-.35))
        aim('UpperArm.L',(.2+w*.3,-.7,-.7));aim('LowerArm.L',(-.3+w,-1,.05))
    def hold(t):
        aim('UpperArm.R',(-.2,-.35,-.95));aim('LowerArm.R',(.02,-1,.45))
    bake('walk','Walk',20);bake('run','Run',14);bake('idle','Idle_Neutral',12);bake('wave','Wave',16)
    bake('sit','Idle_Neutral',4,sit);bake('cheer','Idle_Neutral',10,cheer);bake('eat','Idle_Neutral',10,eat)
    bake('party','Idle_Neutral',10,cheer_up);bake('sweep','Idle_Neutral',14,sweep);bake('hold','Walk',20,hold);bake('fix','Interact',16)
    print('hip',(AW@rest['UpperLeg.L']).translation.z*.95,'knee',(AW@rest['LowerLeg.L']).translation.z*.95)
    F=np.array(frames)  # f,b,3,4
    # Blender(x,y,z)->three(x,z,-y)
    C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],dtype=np.float32)
    K=np.diag([1.13,.95,1.13,1]).astype(np.float32)
    F4=np.zeros((F.shape[0],F.shape[1],4,4),dtype=np.float32);F4[:,:,:3]=F;F4[:,:,3,3]=1
    F4=K@C@F4@C.T
    boff=put(F4[:,:,:3].astype(np.float32))
    arm.animation_data.action=None
    for m in list(o.modifiers): o.modifiers.remove(m)
    lods=[]
    # 先焊接再减面，否则碎开的棱边会被减出破洞
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=max(max(v.co) for v in bm.verts)*.0006);bm.to_mesh(o.data);bm.free()
    for q in o.data.polygons: q.use_smooth=True
    base=o.data.copy();n0=sum(len(p.vertices)-2 for p in base.polygons)
    for target in (3000,900,300):
        o.data=base.copy();bpy.context.view_layer.objects.active=o
        if target<n0:
            md=o.modifiers.new('d','DECIMATE');md.ratio=target/n0;bpy.ops.object.modifier_apply(modifier='d')
        o.data.set_sharp_from_angle(angle=math.radians(50 if target>300 else 80))
        W=o.matrix_world
        if target>300:   # 统一加上大一点的卡通眼睛
            hv=[W@v.co for v in o.data.vertices if any(o.vertex_groups[g.group].name=='Head' and g.weight>.6 for g in v.groups)]
            hz=(AW@rest['Head']).translation.z;top=max(v.z for v in hv);ez=hz+(top-hz)*cfg.get('eye',.40)
            bm=bmesh.new();bm.from_mesh(o.data);bm.transform(W);from mathutils.bvhtree import BVHTree
            tr=BVHTree.FromBMesh(bm);dl=bm.verts.layers.deform.verify();dark=[i for i,s in enumerate(slots) if s==5]
            if not dark: o.data.materials.append(bpy.data.materials.new('eyeblk'));slots.append(5);dark=[len(slots)-1]
            gi=o.vertex_groups['Head'].index
            for sx in (-1,1):
                hit=tr.ray_cast(Vector((sx*.036,-1,ez)),Vector((0,1,0)))[0]
                if hit is None: print('no eye',pid);continue
                a,b=(8,5) if target>1000 else (5,3)
                r=bmesh.ops.create_uvsphere(bm,u_segments=a,v_segments=b,radius=1,matrix=Matrix.Translation(hit)@Matrix.Diagonal((.0125,.006,.019,1)))
                for v in r['verts']:
                    v[dl][gi]=1
                    for f in v.link_faces: f.material_index=dark[0];f.smooth=True
            bm.transform(W.inverted());bm.to_mesh(o.data);bm.free()
        me=o.data;me.calc_loop_triangles();N=W.to_3x3().inverted().transposed()
        cn=[c.vector for c in me.corner_normals]
        gn={g.index:tgt(g.name) for g in o.vertex_groups}
        key={};pos=[];nor=[];sk=[];wt=[];sl=[];ix=[]
        for t in me.loop_triangles:
            s=slots[t.material_index]
            for li,vi in zip(t.loops,t.vertices):
                n=(N@cn[li]).normalized();k=(vi,s,round(n.x,1),round(n.y,1),round(n.z,1))
                if k not in key:
                    key[k]=len(pos);v=W@me.vertices[vi].co
                    pos.append((v.x,v.z,-v.y));nor.append((n.x,n.z,-n.y))
                    acc={}
                    for g in me.vertices[vi].groups: b=gn[g.group];acc[b]=acc.get(b,0)+g.weight
                    top=sorted(acc.items(),key=lambda x:-x[1])[:2] or [(0,1)]
                    if len(top)<2: top.append((0,0))
                    q=sum(x[1] for x in top) or 1
                    sk.append((top[0][0],top[1][0],s,0));wt.append(top[0][1]/q);sl.append(s)
                ix.append(key[k])
        lods.append(dict(p=put(np.round(np.array(pos)*8192).astype(np.int16)),n=put(np.round(np.array(nor)*127).astype(np.int8)),s=put(np.array(sk,dtype=np.uint8)),w=put(np.round(np.array(wt)*255).astype(np.uint8)),i=put(np.array(ix,dtype=np.uint16)),nv=len(pos)))
    meta.append(dict(id=pid,kind=cfg['kind'],bones=len(KEEP),frames=F.shape[0],clips=clips,b=boff,lods=lods,col=cfg.get('col')))
    print(pid,n0,[l['nv'] for l in lods],F.shape)
open(OUT+'.bin','wb').write(blob);json.dump(meta,open(OUT+'.json','w'),separators=(',',':'));print(len(blob))
